// Leap Slam, the Warrior's big hop (2026-12-04, the player picked it for getting up onto ledges and
// the tall map zones; then: the arrow keys steer it (Up held leaps high, forward held leaps far,
// neither a middle arc, and she drifts a little in the air), the landing pops everything near it up
// into the air, and a cannonball pose on the way down). A hotbar skill with a cooldown
// (data/skills.js leapslam); its clock is data/leap.js, shared with the drawing (render/moves.js
// wrleap, wrleapfall, wrleapland). The arc rides her own body's physics: gravity, floors, ledges and
// walls all work as for a jump (world/world.js passes `carry` so her walk doesn't drag the arc).
import { LEAP } from '../data/leap.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

export const LEAP_FEEL = { up: 60, down: 20, knock: 40, launch: 400, hs: 26 };

export function startLeap(world, skillId, params) {
  const dir = world.body.facing < 0 ? -1 : 1;
  const it = world.intent ?? {};
  const fwd = dir > 0 ? it.right : it.left;
  const arc = it.up ? 'high' : fwd ? 'far' : 'mid';
  const s = { skillId, params, dir, arc, air: false, drift: 0 };
  world.leap = s;
  world.pose = { from: outgoing(world), kind: 'wrleap', t: LEAP.rise, dur: LEAP.rise, since: world.now, leap: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = LEAP.crouch;
  // (Already in the air: no crouch, straight up off nothing.)
  if (!world.body.onGround) {
    world.pose.t = LEAP.rise - LEAP.crouch;
    takeoff(world, s);
  }
}

// Whether she's up in the air on it (world/world.js: her walk and jump keys don't move her; the arc does).
export const leaping = (world) => Boolean(world.leap?.air);

function takeoff(world, s) {
  const [vx, vy] = LEAP.arcs[s.arc];
  const b = world.body;
  s.air = true;
  s.at = world.now;
  s.vx = s.dir * vx;
  b.vx = s.vx;
  b.vy = -vy;
  b.onGround = false;
  b.y -= 1;
  world.lockTimer = 0;
  world.fx.push({ kind: 'wrsplash', x: b.x, y: b.y + 1, dir: -s.dir, size: 0.8, t: 0, dur: 0.45, seed: Math.random() });
}

// Every frame, before her body steps (world/world.js): the crouch, the arc, the landing.
export function tickLeap(world, intent = null, dt = 1 / 60) {
  const s = world.leap;
  if (!s) return;
  const b = world.body;
  const pose = world.pose;
  // (Knocked out of it, or into anything else: the leap's over, she just falls.)
  if (!pose || pose.leap !== s) {
    world.leap = null;
    return;
  }
  if (!s.air) {
    const e = pose.dur - pose.t;
    world.lockTimer = Math.max(0, LEAP.crouch - e);
    if (e >= LEAP.crouch) takeoff(world, s);
    return;
  }
  // Landed (on the floor, a ledge, anything): THUD.
  if (b.onGround && world.now - s.at > 0.08) {
    land(world, s);
    return;
  }
  // The arrows nudge her a little either way.
  const move = intent ? (intent.right ? 1 : 0) - (intent.left ? 1 : 0) : 0;
  const want = move * LEAP.drift;
  s.drift += Math.sign(want - s.drift) * Math.min(Math.abs(want - s.drift), 400 * dt);
  b.vx = s.vx + s.drift;
  b.facing = s.dir;
  // Over the top: curled up into a cannonball, dropping like a stone.
  if (b.vy > 0) b.vy = Math.min(LEAP.most, b.vy + LEAP.dive * dt);
  // (Curled up from the top of the arc, or as the spring's pose runs out on a high leap.)
  if (b.vy > -60 || pose.t < 2 / 60) {
    if (pose.kind === 'wrleap') world.pose = { from: outgoing(world), kind: 'wrleapfall', t: LEAP.fall, dur: LEAP.fall, since: world.now, leap: s };
  }
  // (A very long fall: the cannonball held on.)
  if (world.pose.kind === 'wrleapfall' && world.pose.t < 0.2) world.pose.t = 0.2;
}

// Whether a monster stands near where she came down (its feet near hers), within `r`.
function near(world, m, r) {
  if (m.hp <= 0 || m.held || m.dying) return false;
  const half = (m.def.w ?? 30) / 2;
  if (Math.abs(m.x - world.body.x) > r + half) return false;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return top <= world.body.y + LEAP_FEEL.down && feet >= world.body.y - LEAP_FEEL.up;
}

// THUD: everything near the landing pops up into the air (a boss only takes the hit), a ring of dust.
function land(world, s) {
  const b = world.body;
  const F = LEAP_FEEL;
  const r = s.params.radius ?? 80;
  for (const m of world.mobs.filter((q) => near(world, q, r)).slice(0, s.params.targets ?? 8)) {
    const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
    world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, fromX: b.x, knock: m.def.boss ? 0 : F.knock, launch: m.def.boss ? 0 : F.launch, hs: F.hs, stop: 0.06 });
    world.fx.push({ kind: 'wrhit', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: Math.sign(m.x - b.x) || s.dir, t: 0, dur: 0.25, seed: Math.random() });
  }
  world.fx.push({ kind: 'wrthud', x: b.x, y: b.y, r, t: 0, dur: 0.6, seed: Math.random() });
  b.vx = 0;
  world.leap = null;
  world.pose = { from: outgoing(world), kind: 'wrleapland', t: LEAP.land, dur: LEAP.land, since: world.now, landing: true };
  world.lockTimer = LEAP.landFree;
}

// Walking or jumping out of the landing once she's free ends it at once.
export function landWalk(world, intent) {
  const pose = world.pose;
  if (!pose?.landing || world.lockTimer > 0 || !intent || !(intent.left || intent.right || intent.jump)) return;
  world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
  world.pose = null;
}
