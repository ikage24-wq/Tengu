// Phantom Rush, the Thief's first hotbar skill (2026-12-05, the player picked it): a flick of a
// crouch, and she zips through the group ahead in a blur, skids round past the last of them, zips
// back through past the first, and round and through once more, cutting everything she passes on
// every pass (the last pass harder, knocking them back the way she came, away from her), leaving a couple of after-images each pass
// (her shadows, render/scene.js). She ends past them, back to them, skidding to a stop. Untouchable
// while she runs. Its clock is data/phantom.js, shared with the drawing (render/moves.js tfphantom).
import { PHANTOM, PHANTOM_DUR, PHANTOM_RUN, passAt } from '../data/phantom.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// Each cut: a little nudge and a short stagger, so they stay put for the next pass; the last pass
// knocks them away and up.
export const PHANTOM_FEEL = { knock: 12, hs: 10, lastKnock: 220, lastLaunch: 260 };

const live = (m) => m.hp > 0 && !m.held && !m.dying;
const smooth = (t) => t * t * (3 - 2 * t);

export function startPhantom(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const ahead = world.mobs.filter((m) => live(m) && (m.x - b.x) * dir > -10 && Math.abs(m.x - b.x) <= PHANTOM.reach && Math.abs(m.y - b.y) < 80);
  const d = ahead.map((m) => (m.x - b.x) * dir);
  const near = d.length ? Math.min(...d) : 0;
  const far = d.length ? Math.max(...d) : 0;
  const clampX = (x) => Math.max(10, Math.min(world.map.width - 10, x));
  // (The ends she turns round at: past the far one, and back past the near one (never behind where
  // she started by more than a step).)
  const R = clampX(b.x + dir * Math.max(PHANTOM.span, far + PHANTOM.past));
  const L = clampX(b.x + dir * Math.max(-PHANTOM.past / 2, near - PHANTOM.past));
  const ends = [b.x];
  for (let i = 0; i < PHANTOM.passes; i++) ends.push(i % 2 ? L : R);
  const s = { skillId, params, dir, at: world.now, y: b.y, ends, pass: -1, x: b.x, hit: new Set(), images: 0 };
  world.phantom = s;
  world.pose = { from: outgoing(world), kind: 'tfphantom', t: PHANTOM_DUR, dur: PHANTOM_DUR, since: world.now, phantom: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = PHANTOM_RUN;
  world.invuln = Math.max(world.invuln ?? 0, PHANTOM_RUN + 0.05);
}

// Every frame (world/world.js): the passes carrying her and the cuts on what she passes.
export function tickPhantom(world, intent = null) {
  const s = world.phantom;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.phantom === s;
  // (Knocked out of it: she stops where she is.)
  if (!mine) {
    world.phantom = null;
    return;
  }
  const e = world.now - s.at;
  const b = world.body;
  world.lockTimer = Math.max(0, PHANTOM_RUN - e);
  for (let i = 0; i < PHANTOM.passes; i++) {
    const t0 = passAt(i);
    if (e < t0 || s.pass > i) continue;
    if (s.pass < i) {
      s.pass = i;
      s.hit = new Set();
      s.images = 0;
      // (Each end she spins round at leaves a little puff of her smoke.)
      if (i > 0) world.fx.push({ kind: 'tfpoof', small: true, x: s.ends[i], y: s.y - 18, t: 0, dur: 0.4, seed: Math.random() });
    }
    const u = Math.min(1, (e - t0) / PHANTOM.pass);
    const x0 = s.ends[i];
    const x1 = s.ends[i + 1];
    const face = Math.sign(x1 - x0) || s.dir;
    let x = x0 + (x1 - x0) * smooth(u);
    // (Never off a ledge: the pass stops where the floor does.)
    const floor = footingAt(world.map, x, s.y - 4).y;
    if (Math.abs(floor - s.y) > 20) {
      x = s.x;
      s.ends = s.ends.map((v, n) => (n > i ? x : v));
    }
    // Every one she passed this pass, cut (once a pass).
    const lo = Math.min(s.x, x) - 6;
    const hi = Math.max(s.x, x) + 6;
    for (const m of world.mobs) {
      if (!live(m) || s.hit.has(m) || m.x < lo || m.x > hi || Math.abs(m.y - (m.air ?? 0) - s.y) > 90) continue;
      s.hit.add(m);
      cut(world, s, m, face, i === PHANTOM.passes - 1);
    }
    // (Two after-images a pass, stills of her zipping, fading where she was.)
    while (s.images < 2 && u >= 0.3 + 0.35 * s.images) {
      const k = 0.3 + 0.35 * s.images;
      const ix = x0 + (x1 - x0) * smooth(k);
      const hold = (t0 + k * PHANTOM.pass) / PHANTOM_DUR;
      (world.shadows ??= []).push({ x: ix, y: s.y, lift: 0, facing: face, move: 'tfphantom', hold, moveDur: PHANTOM_DUR, since: world.now, until: world.now + 0.2 });
      s.images++;
    }
    s.x = x;
    Object.assign(b, { x, y: s.y, vx: 0, vy: 0, onGround: true, facing: face, rope: null });
  }
  // Done running: moving or jumping cuts her skid short (eased out of).
  if (e >= PHANTOM_RUN && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (e >= PHANTOM_DUR) world.phantom = null;
}

function cut(world, s, m, face, last) {
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct * (last ? PHANTOM.last : 1)), world.stats, m.def, world.char.level);
  const boss = Boolean(m.def.boss);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, fromX: last ? m.x + face * 10 : m.x - face * 10, knock: boss ? 0 : last ? PHANTOM_FEEL.lastKnock : PHANTOM_FEEL.knock, launch: boss || !last ? 0 : PHANTOM_FEEL.lastLaunch, hs: PHANTOM_FEEL.hs, stop: last ? 0.05 : 0.03, big: last || undefined });
  world.fx.push({ kind: last ? 'tfhitbig' : 'tfhit', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, dir: face, t: 0, dur: 0.5, seed: Math.random() });
}
