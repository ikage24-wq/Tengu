// Sword Boomerang, the Warrior's ranged attack (2026-12-04, the player: "Need a ranged attack";
// picked: the sword boomerang, cutting through everything on the way out and back, free to run
// while it's out (it curves back to wherever she is), and a cool catch that now and then bonks her
// on the head first, just for looks). A hotbar skill with a cooldown (data/skills.js swordboomerang);
// its clock is data/boomer.js, shared with the drawing (render/moves.js wrthrow, wrcatch,
// wrcatchbonk; render/boomer-fx.js). Until she has it back she can't attack with it (combat.js
// castBlocker) and she's drawn empty-handed (render/scene.js `noWeapon`).
import { BOOMER, HAND_Y } from '../data/boomer.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

export function startBoomer(world, skillId, params) {
  const dir = world.body.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, away: false, back: false, hit: new Set(), hitBack: new Set(), spin: 0 };
  world.boomer = s;
  world.pose = { from: outgoing(world), kind: 'wrthrow', t: BOOMER.dur, dur: BOOMER.dur, since: world.now, boomer: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = BOOMER.free;
}

// Whether her sword is out of her hand.
export const swordAway = (world) => Boolean(world.boomer?.away);

// (Thrown from her sword hand; it homes in on her chest, so it never flies through her to reach the
// hand on her far side.)
const hand = (world) => [world.body.x + (world.body.facing < 0 ? -1 : 1) * 8, world.body.y - HAND_Y];
const chest = (world) => [world.body.x, world.body.y - HAND_Y];

// Every frame (world/world.js): the throw, the flight out and back, the catch.
export function tickBoomer(world, intent = null) {
  const s = world.boomer;
  if (!s) return;
  const { now } = world;
  const pose = world.pose;
  // The throw: let go at its moment, and free to walk out of the follow-through.
  if (!s.away) {
    if (!pose || pose.boomer !== s) {
      world.boomer = null;
      return;
    }
    const e = pose.dur - pose.t;
    world.lockTimer = Math.max(0, BOOMER.free - e);
    if (e < BOOMER.release) return;
    const [hx, hy] = hand(world);
    Object.assign(s, { away: true, at: now, last: now, x0: hx, y0: hy, x: hx, y: hy, vx: 0, vy: 0 });
    s.fx = { kind: 'wrboomer', s, x: hx, y: hy, dir: s.dir, t: 0, dur: 1e6, trail: [] };
    world.fx.push(s.fx);
  }
  if (pose?.boomer === s) {
    const e = pose.dur - pose.t;
    world.lockTimer = Math.max(0, BOOMER.free - e);
    if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
      world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: now };
      world.pose = null;
    }
  }
  fly(world, s);
  cut(world, s);
  const [hx, hy] = chest(world);
  if ((s.back && Math.hypot(s.x - hx, s.y - hy) < BOOMER.catchR + Math.hypot(s.vx, s.vy) / 60) || now - s.at > BOOMER.late) caught(world, s);
}

// Out: thrown straight ahead, fast and slowing to a hang, on a shallow rise. Back: it turns and
// homes in on her hand wherever she's got to, picking up speed.
function fly(world, s) {
  const { now } = world;
  const dt = Math.min(0.05, now - s.last);
  s.last = now;
  const u = (now - s.at) / BOOMER.out;
  const px = s.x;
  const py = s.y;
  if (u < 1) {
    const g = 1 - (1 - u) ** 2;
    s.x = s.x0 + s.dir * s.params.reach * g;
    s.y = s.y0 - 16 * Math.sin(Math.PI * u);
  } else {
    if (!s.back) {
      s.back = true;
      s.backAt = now;
    }
    const [hx, hy] = chest(world);
    const dx = hx - s.x;
    const dy = hy - s.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = BOOMER.speed * Math.min(1, 0.15 + (now - s.backAt) / BOOMER.ramp);
    // (Swung round in a curve: it turns toward her rather than snapping onto her.)
    const k = Math.min(1, dt * 9);
    s.vx += ((dx / d) * sp - s.vx) * k;
    s.vy += ((dy / d) * sp - s.vy) * k;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
  }
  if (dt > 0 && u < 1) {
    s.vx = (s.x - px) / dt;
    s.vy = (s.y - py) / dt;
  }
  s.spin += BOOMER.spin * Math.PI * 2 * dt * s.dir;
  Object.assign(s.fx, { x: s.x, y: s.y, spin: s.spin, back: s.back });
  s.fx.trail.push([s.x, s.y]);
  if (s.fx.trail.length > 8) s.fx.trail.shift();
}

// Each monster it passes through takes a cut, once on the way out and once on the way back.
function cut(world, s) {
  const R = BOOMER.hitR;
  const seen = s.back ? s.hitBack : s.hit;
  for (const m of world.mobs) {
    if (seen.has(m) || m.hp <= 0 || m.held || m.dying) continue;
    const half = (m.def.w ?? 30) / 2;
    const feet = m.y - (m.air ?? 0);
    const top = feet - (m.def.h ?? 30);
    if (Math.abs(m.x - s.x) > R + half || s.y < top - R || s.y > feet + R) continue;
    seen.add(m);
    const along = Math.sign(s.vx) || s.dir;
    const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
    world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, fromX: m.x - along * 10, knock: m.def.boss ? 0 : 40, launch: 0, hs: 10, stop: 0.04 });
    world.fx.push({ kind: 'wrhit', x: m.x, y: Math.max(top, Math.min(feet, s.y)), dir: along, t: 0, dur: 0.25, seed: Math.random() });
  }
}

// Back in her hand: a cool spin-catch, or now and then it bonks her on the head first (just looks:
// she's free to walk out of either at once).
function caught(world, s) {
  const { now } = world;
  s.fx.t = s.fx.dur;
  world.boomer = null;
  // (Mid another move, it's simply back in her hand.)
  if (world.pose && world.pose.boomer !== s) return;
  // (She turns to snatch it from the side it came in on.)
  if (Math.abs(s.vx) > 30 && !world.pose) world.body.facing = s.vx > 0 ? -1 : 1;
  const bonk = Math.random() < BOOMER.bonk;
  const dur = bonk ? BOOMER.bonkDur : BOOMER.catchDur;
  // (A bonk snaps straight in, no easing out of what she was doing: it's a smack on the head.)
  world.pose = { from: bonk ? null : outgoing(world), kind: bonk ? 'wrcatchbonk' : 'wrcatch', t: dur, dur, since: bonk ? now - 1 : now, catch: true };
  world.lockTimer = 0;
  world.attackTimer = 0;
  // (The catch: a small splash of water off her hand where the blade smacks home.)
  if (!bonk) world.fx.push({ kind: 'wrsplash', x: world.body.x + world.body.facing * 12, y: world.body.y - 30, dir: -world.body.facing, size: 0.5, t: 0, dur: 0.35, seed: Math.random() });
  if (bonk) world.fx.push({ kind: 'wrhit', x: world.body.x, y: world.body.y - 46, dir: 0, t: 0, dur: 0.28, seed: Math.random() });
}

// Walking or jumping out of a catch ends it at once (no sliding along standing still).
export function catchWalk(world, intent) {
  const pose = world.pose;
  if (!pose?.catch || !intent || !(intent.left || intent.right || intent.jump)) return;
  world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
  world.pose = null;
}
