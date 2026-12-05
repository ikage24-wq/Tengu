// Shadow Dash, the Thief's fourth hotbar skill (2026-12-05; the player picked it: an 8-way dash, in
// the air too, after-images, no damage, no cooldown). Not a blink: she's seen the whole way, a quick
// low zip in the direction the arrows hold (any of eight; straight ahead with none), through
// monsters without touching them, leaving a row of her after-images; then a skid on the floor, a
// flip in the air, or a stomp landing if she came down. Never into the ground or out of the map.
// Untouchable for a moment as she goes. A hotbar skill without a cooldown (data/skills.js
// shadowdash); its clock is data/sdash.js, shared with the drawing (render/moves.js tfsdash,
// tfsdashair, tfsdashdown).
import { SDASH } from '../data/sdash.js';
import { groundAt } from './physics.js';
import { outgoing } from './melee.js';

// Where she'll end up, from (x, y) aimed `ax`, `ay` (-1, 0, 1 each): along an ellipse (the long way
// sideways), inside the map, never under the ground.
export function dashTarget(world, x, y, ax, ay, k = 1) {
  const L = Math.hypot(ax, ay) || 1;
  const map = world.map;
  const tx = Math.max(20, Math.min(map.width - 20, x + (ax / L) * SDASH.side * k));
  let ty = Math.max(40, y + (ay / L) * SDASH.up * k);
  const g = groundAt(map, tx);
  const grounded = ty >= g - 0.5;
  if (grounded) ty = g;
  return { x: tx, y: ty, grounded };
}

export function startSdash(world, skillId, params) {
  const b = world.body;
  const intent = world.intent ?? {};
  let ax = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
  let ay = (intent.down ? 1 : 0) - (intent.up ? 1 : 0);
  // (Straight down standing on the floor goes nowhere: ahead instead.)
  if (ay > 0 && !ax && b.onGround) ay = 0;
  if (!ax && !ay) ax = b.facing < 0 ? -1 : 1;
  if (ax) b.facing = ax;
  const to = dashTarget(world, b.x, b.y, ax, ay, params.reach ?? 1);
  // (Her move by how it ends: skidding on the floor, landing on it from above, or out in the air.)
  const kind = !to.grounded ? 'tfsdashair' : ay > 0 && !b.onGround ? 'tfsdashdown' : 'tfsdash';
  const s = { skillId, params, ax, ay, kind, at: world.now, from: { x: b.x, y: b.y }, to, off: false, done: false, images: 0 };
  world.sdash = s;
  world.pose = { from: outgoing(world), kind, t: SDASH.dur, dur: SDASH.dur, since: world.now, sdash: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = world.now + SDASH.free;
  world.recoverKind = 'skill';
  world.attackTimer = 0;
  world.lockTimer = SDASH.free;
}

// Every frame (world/world.js): off, along the way, and free to go on.
export function tickSdash(world, intent = null) {
  const s = world.sdash;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.sdash === s;
  const e = world.now - s.at;
  const b = world.body;
  // (Knocked out of it before she's off: nothing.)
  if (!s.off && !mine) {
    world.sdash = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, SDASH.free - e);
  if (!s.off && e >= SDASH.go) {
    s.off = true;
    s.from = { x: b.x, y: b.y };
    world.invuln = Math.max(world.invuln ?? 0, SDASH.safe);
    world.fx.push({ kind: 'tfpoof', x: b.x, y: b.y - 16, t: 0, dur: 0.4, seed: Math.random(), small: true });
  }
  if (s.off && !s.done) {
    // (Fast out of the blocks, easing in to where she stops.)
    const u = Math.min(1, (e - SDASH.go) / SDASH.zip);
    const k = 1 - (1 - u) ** 3;
    Object.assign(b, { x: s.from.x + (s.to.x - s.from.x) * k, y: s.from.y + (s.to.y - s.from.y) * k, vx: 0, vy: 0, onGround: u >= 1 && s.to.grounded, rope: null });
    // (Her after-images, left evenly along the way, each a still of her at that moment.)
    while (s.images < SDASH.images && u >= (s.images + 0.5) / SDASH.images) {
      s.images++;
      if (mine) (world.shadows ??= []).push({ x: b.x, y: b.y, lift: 0, facing: b.facing, move: s.kind, hold: 1 - pose.t / pose.dur, moveDur: pose.dur, since: world.now, until: world.now + 0.24 });
    }
    if (u >= 1) {
      s.done = true;
      const dir = Math.sign(s.ax);
      // (Sliding on along the floor in her skid; popped up a touch out in the air.)
      if (s.to.grounded) b.vx = s.kind === 'tfsdash' ? dir * SDASH.slide : 0;
      else Object.assign(b, { vx: dir * SDASH.slide * 0.6, vy: s.ay < 0 ? -SDASH.float : -SDASH.float * 0.5 });
    }
  }
  // Free, walking or jumping cuts the rest of it short (eased out of).
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (e >= SDASH.dur || (!mine && s.done)) world.sdash = null;
}
