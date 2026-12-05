// Ricochet Arrow, the Archer's fifth hotbar skill (2026-12-05, the player picked it from the second
// round of trick arrows): she looses a quick, level arrow with a round pink rubber ball for a tip.
// It bonks the first monster it meets, and BOING, hops off in a little arc onto the nearest monster
// it hasn't hit yet, and on again, up to five hits in all, a star at each bonk. With no one new in
// reach it bounces off, boings along the floor and lies still. She is free to move once it's away.
// A hotbar skill with a cooldown (data/skills.js ricochetarrow); its clock is data/ricochet.js,
// shared with the drawing (render/moves.js qvricochet, render/archer-fx.js).
import { RICOCHET } from '../data/ricochet.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// Each bonk: a small nudge along the way it was going, a short stagger.
export const RICOCHET_FEEL = { knock: 24, hs: 8 };

const live = (m) => m.hp > 0 && !m.held && !m.dying;
const centre = (m) => [m.x, m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2];

export function startRicochet(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, at: world.now, loosed: false, arrow: null, hit: [] };
  world.ricochet = s;
  world.pose = { from: outgoing(world), kind: 'qvricochet', t: RICOCHET.dur, dur: RICOCHET.dur, since: world.now, ricochet: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = RICOCHET.free;
}

// Every frame (world/world.js): the draw, the flight, the hops and the last boings on the floor.
export function tickRicochet(world, intent = null) {
  const s = world.ricochet;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.ricochet === s;
  const e = world.now - s.at;
  if (!s.loosed && !mine) {
    world.ricochet = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, RICOCHET.free - e);
  if (!s.loosed && e >= RICOCHET.loose) loose(world, s);
  if (s.arrow) fly(world, s);
  if (mine && s.loosed && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.loosed && !s.arrow) world.ricochet = null;
}

function loose(world, s) {
  s.loosed = true;
  const b = world.body;
  // (It leaves a little way out past the bow, so neither it nor its wake ever lies across her face.)
  const x = b.x + s.dir * 36;
  const y = b.y - 21;
  s.arrow = { stage: 'fly', x, y, from: x, last: world.now, rest: -1 };
  s.fx = { kind: 'qvricochet', x, y, ox: x, dir: s.dir, ang: s.dir < 0 ? Math.PI : 0, bonk: -1, rest: -1, n: 0, t: 0, dur: 1e6, seed: Math.random() };
  world.fx.push(s.fx);
}

function fly(world, s) {
  const a = s.arrow;
  const dt = Math.min(0.05, world.now - a.last);
  a.last = world.now;
  const px = a.x;
  const py = a.y;
  if (a.stage === 'fly') {
    a.x += s.dir * RICOCHET.speed * dt;
    const into = world.mobs.find((m) => live(m) && touching(m, a));
    if (into) bonk(world, s, into, s.dir);
    else if (Math.abs(a.x - a.from) >= RICOCHET.range || a.x < 10 || a.x > world.map.width - 10) drop(s, s.dir);
  } else if (a.stage === 'hop') {
    const m = a.to;
    if (!live(m)) {
      drop(s, Math.sign(a.x - a.sx) || s.dir);
    } else {
      // An arc from where it bonked to the middle of the next one (followed as that one moves).
      const k = Math.min(1, (world.now - a.t0) / a.dur);
      const [tx, ty] = centre(m);
      a.x = a.sx + (tx - a.sx) * k;
      a.y = a.sy + (ty - a.sy) * k - a.arc * 4 * k * (1 - k);
      if (k >= 1) bonk(world, s, m, Math.sign(tx - a.sx) || s.dir);
    }
  } else if (a.stage === 'drop') {
    // Spent: off it boings, onto the floor, a couple of smaller boings, and it lies still.
    if (a.rest < 0) {
      a.vy += 900 * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      const floor = footingAt(world.map, a.x, a.y - 6 - a.vy * dt).y - 2;
      if (a.y >= floor && a.vy > 0) {
        a.y = floor;
        a.floors++;
        a.vy = -a.vy * 0.45;
        a.vx *= 0.55;
        if (a.floors >= 3 || Math.abs(a.vy) < 60) {
          a.rest = world.now;
          s.fx.rest = s.fx.t;
        }
      }
      a.x = Math.max(4, Math.min(world.map.width - 4, a.x));
    } else if (world.now - a.rest >= 0.4) {
      s.fx.t = s.fx.dur;
      s.arrow = null;
      return;
    }
  }
  if (a.rest < 0 && (a.x !== px || a.y !== py)) s.fx.ang = Math.atan2(a.y - py, a.x - px);
  Object.assign(s.fx, { x: a.x, y: a.y, stage: a.stage });
}

function touching(m, a) {
  const half = (m.def.w ?? 30) / 2;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return Math.abs(m.x - a.x) <= half + 4 && a.y >= top - 6 && a.y <= feet + 4;
}

// BONK: the hit, a star, and a hop on to the nearest one it hasn't hit (or off, spent).
function bonk(world, s, m, way) {
  const a = s.arrow;
  s.hit.push(m);
  s.fx.n = s.hit.length;
  s.fx.bonk = s.fx.t;
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'shot', weapon: world.stats.weaponType, nochain: true, fromX: m.x - way * 10, knock: m.def.boss ? 0 : RICOCHET_FEEL.knock, launch: 0, hs: RICOCHET_FEEL.hs, stop: 0.035 });
  const [cx, cy] = centre(m);
  const hx = cx - way * Math.min(10, (m.def.w ?? 30) / 3);
  world.fx.push({ kind: 'qvricochetping', x: hx, y: cy, dir: way, n: s.hit.length, t: 0, dur: 0.5, seed: Math.random() });
  a.x = hx;
  a.y = cy;
  const reach = s.params.jump ?? RICOCHET.jump;
  const next = s.hit.length >= (s.params.bounces ?? RICOCHET.bounces) ? null
    : world.mobs
      .filter((o) => live(o) && !s.hit.includes(o))
      .map((o) => ({ o, d: Math.hypot(centre(o)[0] - cx, centre(o)[1] - cy) }))
      .filter((c) => c.d <= reach)
      .sort((p, q) => p.d - q.d)[0];
  if (!next) {
    drop(s, -way);
    return;
  }
  const [hmin, hmax] = RICOCHET.hop;
  Object.assign(a, { stage: 'hop', to: next.o, sx: hx, sy: cy, t0: world.now, dur: hmin + (hmax - hmin) * Math.min(1, next.d / reach), arc: RICOCHET.arc + next.d * 0.12 });
}

// Spent (or nothing to hit): it boings up and back the way `way` says, and falls.
function drop(s, way) {
  Object.assign(s.arrow, { stage: 'drop', vx: way * 110, vy: -240, floors: 0, rest: -1 });
}
