// Backflip Shot, the Archer's sixth hotbar skill (2026-12-05, the player picked it from the second
// round of trick arrows): a quick crouch, and she springs up and back in a backflip, away from them;
// whipped nearly round by the top of it, leaned back, she looses three arrows fanned down at where she
// was, and eases round to land on her feet a good way back. A getaway, so no cooldown (like Thunder Blink and the Grapple
// Arrow, the player's rule for getaways) and untouchable through the flip. Works on the ground or in
// the air; a flip off a ledge just falls on from where it lands. Its clock is data/backflip.js, shared
// with the drawing (render/moves.js qvbackflip, render/archer-fx.js qvfliparrow).
import { BACKFLIP } from '../data/backflip.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// Each arrow: a little nudge away, a short stagger.
export const BACKFLIP_FEEL = { knock: 60, hs: 8 };

const live = (m) => m.hp > 0 && !m.held && !m.dying;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function startBackflip(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, at: world.now, from: { x: b.x, y: b.y }, x: b.x, stage: 'crouch', loosed: false, arrows: [] };
  world.backflip = s;
  world.pose = { from: outgoing(world), kind: 'qvbackflip', t: BACKFLIP.dur, dur: BACKFLIP.dur, since: world.now, backflip: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = BACKFLIP.land;
  world.invuln = Math.max(world.invuln ?? 0, BACKFLIP.safe);
}

// Every frame (world/world.js): the flip carrying her, the loose, and the arrows in flight.
export function tickBackflip(world, intent = null) {
  const s = world.backflip;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.backflip === s;
  const e = world.now - s.at;
  const b = world.body;
  // (Knocked out of it: she falls from wherever she is; arrows already away fly on.)
  if (!mine && s.stage !== 'done') s.stage = 'done';
  if (mine) world.lockTimer = Math.max(0, BACKFLIP.land - e);
  if (s.stage === 'crouch') {
    Object.assign(b, { vx: 0 });
    if (e >= BACKFLIP.takeoff) {
      s.stage = 'flip';
      s.from = { x: b.x, y: b.y };
    }
  }
  if (s.stage === 'flip') {
    const k = Math.min(1, (e - BACKFLIP.takeoff) / (BACKFLIP.land - BACKFLIP.takeoff));
    const want = s.from.x - s.dir * BACKFLIP.back * easeInOut(k);
    const y = s.from.y - BACKFLIP.high * 4 * k * (1 - k);
    // (Never off the map's ends.)
    s.x = Math.max(10, Math.min(world.map.width - 10, want));
    Object.assign(b, { x: s.x, y, vx: 0, vy: 0, onGround: false, facing: s.dir, rope: null });
    if (!s.loosed && e >= BACKFLIP.loose) loose(world, s);
    if (k >= 1) {
      s.stage = 'done';
      const floor = footingAt(world.map, b.x, b.y - 4).y;
      if (floor > b.y + 2) Object.assign(b, { vx: -s.dir * 40, vy: 60, onGround: false });
      else Object.assign(b, { y: floor, vx: 0, vy: 0, onGround: true });
    }
  }
  s.arrows = s.arrows.filter((a) => fly(world, s, a));
  // Landed, walking or jumping cuts her skid short (eased out of).
  if (mine && s.stage === 'done' && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.stage === 'done' && !s.arrows.length && (!mine || e >= BACKFLIP.dur)) world.backflip = null;
}

// TWANG, at the top: three arrows fanned down at them.
function loose(world, s) {
  s.loosed = true;
  const b = world.body;
  // (Out past the bow, so neither the arrows, their wakes nor the puff ever lie across her face.)
  const x = b.x + s.dir * 32;
  const y = b.y - 14;
  for (const a of BACKFLIP.spread) {
    const vx = s.dir * Math.cos(a) * BACKFLIP.speed;
    const vy = Math.sin(a) * BACKFLIP.speed;
    const fx = { kind: 'qvfliparrow', x, y, ox: x, oy: y, dir: s.dir, ang: Math.atan2(vy, vx), stuck: -1, t: 0, dur: 1e6, seed: Math.random() };
    world.fx.push(fx);
    s.arrows.push({ x, y, vx, vy, from: { x, y }, last: world.now, fx, stuck: null });
  }
  world.fx.push({ kind: 'qvflippuff', x, y, dir: s.dir, t: 0, dur: 0.45, seed: Math.random() });
}

// One arrow: straight on until it meets one (a hit) or the floor (stuck a beat, fading) or its reach.
function fly(world, s, a) {
  if (a.stuck != null) {
    if (world.now - a.stuck >= 0.35) {
      a.fx.t = a.fx.dur;
      return false;
    }
    return true;
  }
  const dt = Math.min(0.05, world.now - a.last);
  a.last = world.now;
  a.x += a.vx * dt;
  a.y += a.vy * dt;
  Object.assign(a.fx, { x: a.x, y: a.y });
  const into = world.mobs.find((m) => live(m) && touching(m, a));
  if (into) {
    const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, into.def, world.char.level);
    world.pending.push({ at: world.now, mob: into, miss: false, damage: roll.damage, crit: roll.crit, via: 'shot', weapon: world.stats.weaponType, nochain: true, fromX: into.x - s.dir * 10, knock: into.def.boss ? 0 : BACKFLIP_FEEL.knock, launch: 0, hs: BACKFLIP_FEEL.hs, stop: 0.035 });
    world.fx.push({ kind: 'qvhit', x: into.x, y: into.y, mob: into, h: into.def.h ?? 30, dir: s.dir, t: 0, dur: 0.5, seed: Math.random() });
    a.fx.t = a.fx.dur;
    return false;
  }
  const floor = footingAt(world.map, a.x, a.y - 4 - a.vy * dt).y;
  if (a.y >= floor) {
    a.y = floor;
    a.stuck = world.now;
    Object.assign(a.fx, { y: floor, stuck: a.fx.t });
    return true;
  }
  if (Math.hypot(a.x - a.from.x, a.y - a.from.y) >= BACKFLIP.range || a.x < 4 || a.x > world.map.width - 4) {
    a.fx.t = a.fx.dur;
    return false;
  }
  return true;
}

function touching(m, a) {
  const half = (m.def.w ?? 30) / 2;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return Math.abs(m.x - a.x) <= half + 4 && a.y >= top - 4 && a.y <= feet + 4;
}
