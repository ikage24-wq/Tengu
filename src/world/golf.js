// Fireball Golf, the Mage's second hotbar skill (2026-12-05, the player picked it, then: "Bounces
// along" (three big bounces along the floor, a fire splash on each landing, hitting everything it
// passes), "Proper golf swing" (a waggle, a big backswing, the swing, and a follow-through pose
// shading her eyes to watch it go) and "Big burst at the end" (through everything, then a fire pop
// that knocks them up)). A hotbar skill with a cooldown (data/skills.js fireballgolf); its clock is
// data/golf.js, shared with the drawing (render/moves.js mggolf, render/mage-fx.js).
import { GOLF } from '../data/golf.js';
import { magicRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// The blows: a bump as it bowls into one, a splash where it lands, and the burst popping them all up.
export const GOLF_FEEL = { knock: 30, bump: 150, splashKnock: 40, burstKnock: 60, burstLaunch: 390, hs: 12 };

export function startGolf(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, at: world.now, struck: false, ball: null, hit: new Set() };
  world.golf = s;
  // (The ball sizzling up on the floor in front of her as she steps up to it.)
  s.tee = { kind: 'mggolftee', x: b.x + dir * GOLF.tee, y: b.y, dir, t: 0, dur: GOLF.impact + 0.02, seed: Math.random() };
  world.fx.push(s.tee);
  world.pose = { from: outgoing(world), kind: 'mggolf', t: GOLF.dur, dur: GOLF.dur, since: world.now, golf: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = GOLF.free;
}

// Every frame (world/world.js): the swing, the ball's bounces, its hits and the burst.
export function tickGolf(world, intent = null) {
  const s = world.golf;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.golf === s;
  const e = world.now - s.at;
  // (Knocked out of the swing before it struck: the ball fizzles on the tee.)
  if (!s.struck && !mine) {
    s.tee.t = s.tee.dur;
    world.golf = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, GOLF.free - e);
  if (!s.struck && e >= GOLF.impact) strike(world, s);
  if (s.ball) roll(world, s);
  // Free, walking or jumping cuts the rest of the follow-through short (eased out of).
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.done && !s.ball) world.golf = null;
}

// THWACK: the ball leaves the tee on its first hop.
function strike(world, s) {
  s.struck = true;
  s.tee.t = s.tee.dur;
  const reach = s.params.reach ?? 300;
  const x = s.tee.x;
  const y = s.tee.y;
  s.ball = { x, y, gy: y, hop: 0, speed: GOLF.speed, from: x, fy: y, to: null, ty: y, last: world.now };
  nextHop(world, s, reach);
  s.fx = { kind: 'mggolfball', s, x, y: y - GOLF.r, dir: s.dir, t: 0, dur: 1e6, seed: Math.random(), trail: [] };
  world.fx.push(s.fx);
  world.fx.push({ kind: 'mggolfsplash', x, y, dir: s.dir, small: true, t: 0, dur: 0.5, seed: Math.random() });
}

// Where the next hop lands: its share of the reach ahead, on whatever floor is there (off a ledge,
// down there); stopped short at the map's edge.
function nextHop(world, s, reach) {
  const b = s.ball;
  const [share, high] = GOLF.hops[b.hop];
  let to = b.x + s.dir * reach * share;
  const edge = Math.max(20, Math.min(world.map.width - 20, to));
  b.short = edge !== to;
  to = edge;
  Object.assign(b, { from: b.x, fy: b.gy, to, ty: footingAt(world.map, to, b.gy)?.y ?? b.gy, high, k: 0, len: Math.abs(to - b.x) || 1 });
}

// Along its hop: a parabola from where it bounced to where it lands, at its speed along the floor.
function roll(world, s) {
  const b = s.ball;
  const dt = Math.min(0.05, world.now - b.last);
  b.last = world.now;
  b.k = Math.min(1, b.k + (b.speed * dt) / b.len);
  const k = b.k;
  b.x = b.from + (b.to - b.from) * k;
  const floor = b.fy + (b.ty - b.fy) * k;
  b.y = floor - b.high * 4 * k * (1 - k);
  Object.assign(s.fx, { x: b.x, y: b.y - GOLF.r, hop: b.hop, k });
  s.fx.trail.push([b.x, b.y - GOLF.r]);
  if (s.fx.trail.length > 16) s.fx.trail.shift();
  bowl(world, s);
  if (k < 1) return;
  // Landed: a splash, and on to the next hop, or the big burst on the last (or at the map's edge).
  b.gy = b.ty;
  const last = b.hop >= GOLF.hops.length - 1 || b.short;
  if (last) {
    burst(world, s);
    s.fx.t = s.fx.dur;
    s.ball = null;
    s.done = true;
    return;
  }
  splash(world, s);
  b.hop++;
  b.speed *= GOLF.slow;
  nextHop(world, s, s.params.reach ?? 300);
}

// A monster in reach of a point on the floor: within `r` of it, standing on that floor or a little
// over it.
function near(m, x, y, r, up = 70) {
  if (m.hp <= 0 || m.held || m.dying) return false;
  const half = (m.def.w ?? 30) / 2;
  if (Math.abs(m.x - x) > r + half) return false;
  const feet = m.y - (m.air ?? 0);
  return feet <= y + 20 && feet >= y - up;
}

function hit(world, s, m, pct, { knock, launch, big = false, stop = 0.03 }) {
  const roll = rollHit(magicRange(world.stats, pct), world.stats, m.def, world.char.level);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'spell', nochain: true, fromX: m.x - s.dir * 10, knock: m.def.boss ? 0 : knock, launch: m.def.boss ? 0 : launch, hs: GOLF_FEEL.hs, stop, big });
}

// Bowling through: each monster the ball touches is bumped once (along the way and in its splashes).
function bowl(world, s) {
  const b = s.ball;
  const by = b.y - GOLF.r;
  for (const m of world.mobs) {
    if (s.hit.has(m) || m.hp <= 0 || m.held || m.dying) continue;
    const half = (m.def.w ?? 30) / 2;
    const feet = m.y - (m.air ?? 0);
    const top = feet - (m.def.h ?? 30);
    if (Math.abs(m.x - b.x) > GOLF.r + half || by < top - GOLF.r || by > feet + GOLF.r) continue;
    s.hit.add(m);
    hit(world, s, m, s.params.pct, { knock: GOLF_FEEL.knock, launch: GOLF_FEEL.bump });
    world.fx.push({ kind: 'mggolfbump', x: m.x, y: by, dir: s.dir, t: 0, dur: 0.45, seed: Math.random() });
  }
}

function splash(world, s) {
  const b = s.ball;
  world.fx.push({ kind: 'mggolfsplash', x: b.x, y: b.gy, dir: s.dir, t: 0, dur: 0.7, seed: Math.random() });
  for (const m of world.mobs) {
    if (s.hit.has(m) || !near(m, b.x, b.gy, GOLF.splash)) continue;
    s.hit.add(m);
    hit(world, s, m, s.params.pct, { knock: GOLF_FEEL.splashKnock, launch: GOLF_FEEL.bump });
  }
}

// The last landing: a big fire pop that knocks everything round it up (each hit again, whatever the
// ball already did to it).
function burst(world, s) {
  const b = s.ball;
  const r = s.params.radius ?? 80;
  world.fx.push({ kind: 'mggolfburst', x: b.x, y: b.gy, r, dir: s.dir, t: 0, dur: 1.2, seed: Math.random() });
  for (const m of world.mobs.filter((q) => near(q, b.x, b.gy, r, 90)).slice(0, s.params.targets ?? 8)) {
    hit(world, s, m, s.params.burstPct, { knock: GOLF_FEEL.burstKnock, launch: GOLF_FEEL.burstLaunch, big: true, stop: 0.06 });
  }
}
