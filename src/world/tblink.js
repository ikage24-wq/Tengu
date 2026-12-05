// Thunder Blink, the Mage's fifth hotbar skill (2026-12-05; the player: "One long zap", "Becomes a
// lightning streak", "It's a utility skill so no dmg", "Can dash on any direction"): she crackles,
// turns into a streak of blue lightning and zips a long way in the direction the arrows hold (any of
// eight; straight ahead with none), through monsters without touching them, and pops back out. On
// the ground or in the air. Never into the ground: aimed at a point under the floor (a wall, a slope,
// a cliff) she comes out standing on it there; aimed up into the air she comes out there and falls.
// Untouchable for a moment as she goes. No damage. A hotbar skill with a cooldown (data/skills.js
// thunderblink); its clock is data/tblink.js, shared with the drawing (render/moves.js mgtblink,
// render/mage-fx.js).
import { TBLINK } from '../data/tblink.js';
import { groundAt } from './physics.js';
import { outgoing } from './melee.js';

// Where she'll come out, from (x, y) aimed `ax`, `ay` (-1, 0, 1 each): along an ellipse (the long
// way sideways), kept inside the map, and never under the ground.
export function blinkTarget(world, x, y, ax, ay, k = 1) {
  const L = Math.hypot(ax, ay) || 1;
  const map = world.map;
  const tx = Math.max(20, Math.min(map.width - 20, x + (ax / L) * TBLINK.side * k));
  let ty = Math.max(40, y + (ay / L) * TBLINK.up * k);
  const g = groundAt(map, tx);
  const grounded = ty >= g - 0.5;
  if (grounded) ty = g;
  return { x: tx, y: ty, grounded };
}

export function startTblink(world, skillId, params) {
  const b = world.body;
  const intent = world.intent ?? {};
  let ax = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
  const ay = (intent.down ? 1 : 0) - (intent.up ? 1 : 0);
  if (!ax && !ay) ax = b.facing < 0 ? -1 : 1;
  if (ax) b.facing = ax;
  const s = { skillId, params, ax, ay, at: world.now, gone: false, fx: null, from: null, to: null };
  world.tblink = s;
  world.pose = { from: outgoing(world), kind: 'mgtblink', t: TBLINK.dur, dur: TBLINK.dur, since: world.now, tblink: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = world.now + TBLINK.free;
  world.recoverKind = 'skill';
  world.attackTimer = 0;
  world.lockTimer = TBLINK.free;
  // (The crackle as she gathers herself.)
  world.fx.push({ kind: 'mgtblinkin', x: b.x, y: b.y, dir: b.facing, t: 0, dur: 0.4, seed: Math.random() });
}

// Every frame (world/world.js): gone into the streak, out of it, and free to go on.
export function tickTblink(world, intent = null) {
  const s = world.tblink;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.tblink === s;
  const e = world.now - s.at;
  const b = world.body;
  // (Knocked out of the crackle before she went: nothing.)
  if (!s.gone && !mine) {
    world.tblink = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, TBLINK.free - e);
  if (!s.gone && e >= TBLINK.go) {
    s.gone = true;
    s.from = { x: b.x, y: b.y };
    const t = blinkTarget(world, b.x, b.y, s.ax, s.ay, s.params.reach ?? 1);
    s.to = t;
    Object.assign(b, { x: t.x, y: t.y, vx: 0, vy: 0, onGround: t.grounded, rope: null });
    world.invuln = Math.max(world.invuln ?? 0, TBLINK.safe);
    world.fx.push({ kind: 'mgtblink', x: s.from.x, y: s.from.y, tx: t.x - s.from.x, ty: t.y - s.from.y, dir: b.facing, t: 0, dur: 0.55, seed: Math.random() });
  }
  if (s.gone && !s.popped && e >= TBLINK.out) {
    s.popped = true;
    world.fx.push({ kind: 'mgtblinkout', x: b.x, y: b.y, dir: b.facing, t: 0, dur: 0.5, seed: Math.random() });
  }
  // (Hanging in the air while she's a streak, so she pops out where the streak ends.)
  if (s.gone && !s.popped) Object.assign(b, { x: s.to.x, y: s.to.y, vx: 0, vy: 0 });
  // Free, walking or jumping cuts the rest of it short (eased out of).
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (e >= TBLINK.dur || (!mine && s.popped)) world.tblink = null;
}

// Hidden, a streak of lightning, between going and popping out (render/scene.js).
export const tblinkHidden = (world) => Boolean(world.tblink?.gone && !world.tblink.popped);
