// Grapple Arrow, the Archer's third hotbar skill (2026-12-05, the player picked it from the trick
// arrows): she snaps her bow up and looses a rope arrow the way the arrows hold (up and ahead with
// none; straight up with Up; low ahead with forward alone); it bites in at the end of its reach,
// she yanks the rope and is reeled in along it, then it lets go and she's flung on past, free in the
// air to land on a ledge or drop. On the ground or in the air. Movement only, no damage, and no
// cooldown (the player's rule for getaways, like Thunder Blink). Its clock is data/grapple.js,
// shared with the drawing (render/moves.js qvgrapple, render/archer-fx.js).
import { GRAPPLE } from '../data/grapple.js';
import { groundAt } from './physics.js';
import { outgoing } from './melee.js';

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Where the arrow bites: along the aim from her bow, kept inside the map and over the ground.
export function grappleAnchor(world, x, y, ux, uy, reach = GRAPPLE.reach) {
  const map = world.map;
  const ax = Math.max(20, Math.min(map.width - 20, x + ux * reach));
  const ay = Math.max(30, Math.min(groundAt(map, ax) - 34, y + uy * reach));
  return { x: ax, y: ay };
}

export function startGrapple(world, skillId, params) {
  const b = world.body;
  const intent = world.intent ?? {};
  const side = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
  if (side) b.facing = side;
  const dir = b.facing < 0 ? -1 : 1;
  const A = GRAPPLE.aims;
  const deg = intent.up ? (side ? A.upFwd : A.up) : side ? A.fwd : A.none;
  const r = (deg * Math.PI) / 180;
  const s = { skillId, params, dir, ux: Math.cos(r) * dir, uy: -Math.sin(r), deg, at: world.now, stage: 'aim' };
  world.grapple = s;
  world.pose = { from: outgoing(world), kind: 'qvgrapple', t: GRAPPLE.dur, dur: GRAPPLE.dur, since: world.now, grapple: s, aim: deg };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = GRAPPLE.arrive;
}

// Her bow hand, about where the rope ties on (chest high, out in front).
const hand = (b, s) => ({ x: b.x + s.dir * 12, y: b.y - 24 });

// Every frame (world/world.js): the loose, the bite, the reel-in and the fling.
export function tickGrapple(world, intent = null) {
  const s = world.grapple;
  if (!s) return;
  const b = world.body;
  const pose = world.pose;
  const mine = pose?.grapple === s;
  const e = world.now - s.at;
  // (Knocked out of it before she's reeled in: the rope goes slack and falls away.)
  if (!mine && s.stage !== 'free') {
    if (s.fx) Object.assign(s.fx, { cut: s.fx.t, dur: s.fx.t + 0.35 });
    world.grapple = null;
    return;
  }
  if (s.stage === 'aim' && e >= GRAPPLE.loose) {
    s.stage = 'fly';
    const h = hand(b, s);
    s.anchor = grappleAnchor(world, h.x, h.y, s.ux, s.uy, s.params.reach ?? GRAPPLE.reach);
    s.fx = { kind: 'qvgrapple', x: s.anchor.x, y: s.anchor.y, hx: h.x, hy: h.y, ox: h.x, oy: h.y, dir: s.dir, born: world.now, t: 0, dur: 1e6, seed: Math.random() };
    world.fx.push(s.fx);
  }
  if (s.fx) {
    s.fx.k = Math.min(1, (e - GRAPPLE.loose) / (GRAPPLE.stick - GRAPPLE.loose));
    s.fx.stuck = e >= GRAPPLE.stick;
    s.fx.taut = e >= GRAPPLE.zip;
  }
  if (s.stage === 'fly' && e >= GRAPPLE.zip) {
    s.stage = 'zip';
    s.from = { x: b.x, y: b.y };
    // (Reeled in so her bow hand ends right at the arrow.)
    s.to = { x: s.anchor.x - s.dir * 12, y: s.anchor.y + 24 };
    world.invuln = Math.max(world.invuln ?? 0, GRAPPLE.safe);
  }
  if (s.stage === 'zip') {
    const k = easeInOut(Math.min(1, (e - GRAPPLE.zip) / (GRAPPLE.arrive - GRAPPLE.zip)));
    Object.assign(b, { x: s.from.x + (s.to.x - s.from.x) * k, y: s.from.y + (s.to.y - s.from.y) * k, vx: 0, vy: 0, onGround: false, rope: null });
    if (k >= 1) {
      // Let go: flung on along the rope's way, free (a jump's fall from here).
      s.stage = 'free';
      const L = Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y) || 1;
      const f = GRAPPLE.fling;
      Object.assign(b, { vx: ((s.to.x - s.from.x) / L) * f * 0.8, vy: ((s.to.y - s.from.y) / L) * f });
      Object.assign(s.fx, { cut: s.fx.t, dur: s.fx.t + 0.35 });
      world.fx.push({ kind: 'qvgrapplepop', x: s.anchor.x, y: s.anchor.y, dir: s.dir, t: 0, dur: 0.5, seed: Math.random() });
    }
  }
  if (s.fx && s.stage !== 'free') {
    const h = hand(b, s);
    Object.assign(s.fx, { hx: h.x, hy: h.y });
  }
  if (mine) world.lockTimer = Math.max(0, GRAPPLE.arrive - e);
  // Free, walking or jumping cuts the rest of her tumble short (eased out of).
  if (mine && s.stage === 'free' && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.stage === 'free' && (e >= GRAPPLE.dur || !mine)) world.grapple = null;
}
