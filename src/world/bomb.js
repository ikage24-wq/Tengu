// Bomb Arrow, the Archer's first hotbar skill (2026-12-05, the player picked it from the trick
// arrows): she plucks an arrow with a round cartoon bomb on its tip, its little fuse already lit,
// and lobs it ahead in a lazy arc. It sticks in the first monster it meets (riding along on it) or
// in the floor where it lands, fizzes and blinks for a beat, and POPS: everything round it is
// knocked away and up. She is free to move once it's away. A hotbar skill with a cooldown
// (data/skills.js bombarrow); its clock is data/bomb.js, shared with the drawing (render/moves.js
// qvbomb, render/archer-fx.js).
import { BOMB } from '../data/bomb.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// The blows: the pop knocks them away and up (the one it's stuck in goes along the arrow's way).
export const BOMB_FEEL = { knock: 150, launch: 380, hs: 12 };

const live = (m) => m.hp > 0 && !m.held && !m.dying;

export function startBomb(world, skillId, params) {
  // (One still fizzing pops at once: a new one's on its way.)
  if (world.bomb?.arrow) pop(world, world.bomb);
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, at: world.now, loosed: false, arrow: null };
  world.bomb = s;
  world.pose = { from: outgoing(world), kind: 'qvbomb', t: BOMB.dur, dur: BOMB.dur, since: world.now, bomb: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = BOMB.free;
}

// Every frame (world/world.js): the draw, the flight, the fuse and the pop.
export function tickBomb(world, intent = null) {
  const s = world.bomb;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.bomb === s;
  const e = world.now - s.at;
  // (Knocked out of the draw before the loose: no arrow.)
  if (!s.loosed && !mine) {
    world.bomb = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, BOMB.free - e);
  if (!s.loosed && e >= BOMB.loose) loose(world, s);
  if (s.arrow) fly(world, s);
  // Free, walking or jumping cuts the rest of the wait short (eased out of).
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.loosed && !s.arrow) world.bomb = null;
}

// TWANG: off the string, chest high, a little up.
function loose(world, s) {
  s.loosed = true;
  const b = world.body;
  // (Its head leaves a little way out past the bow, so its shaft and wake never lie across her face.)
  const x = b.x + s.dir * 30;
  const y = b.y - 21;
  s.arrow = { x, y, vx: s.dir * BOMB.speed, vy: BOMB.rise, stuck: null, last: world.now };
  s.fx = { kind: 'qvbombarrow', x, y, ox: x, dir: s.dir, ang: Math.atan2(BOMB.rise, s.dir * BOMB.speed), stuck: false, fuse: 0, t: 0, dur: 1e6, seed: Math.random() };
  world.fx.push(s.fx);
  world.fx.push({ kind: 'qvloose', x: x + s.dir * 4, y, dir: s.dir, t: 0, dur: 0.6, seed: Math.random() });
}

// In flight: a lob under gravity until it meets a monster or the floor; then stuck, fizzing.
function fly(world, s) {
  const a = s.arrow;
  const dt = Math.min(0.05, world.now - a.last);
  a.last = world.now;
  if (!a.stuck) {
    a.vy += BOMB.gravity * dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    const into = world.mobs.find((m) => live(m) && touching(m, a));
    const floor = footingAt(world.map, a.x, a.y - 4 - a.vy * dt).y;
    const edge = a.x < 10 || a.x > world.map.width - 10;
    if (into) {
      const feet = into.y - (into.air ?? 0);
      a.stuck = { mob: into, dx: a.x - into.x, dy: a.y - feet, since: world.now };
    } else if (a.y >= floor || edge) {
      a.y = Math.min(a.y, floor);
      a.stuck = { floor: true, since: world.now };
    }
    s.fx.ang = Math.atan2(a.vy, a.vx);
    if (a.stuck) world.fx.push({ kind: 'qvbombthunk', x: a.x, y: a.y, dir: s.dir, t: 0, dur: 0.4, seed: Math.random() });
  } else if (a.stuck.mob) {
    // Riding along on the one it's stuck in (dropped where it was if that one's gone).
    const m = a.stuck.mob;
    if (live(m)) {
      a.x = m.x + a.stuck.dx;
      a.y = m.y - (m.air ?? 0) + a.stuck.dy;
    } else a.stuck = { floor: true, since: a.stuck.since };
  }
  Object.assign(s.fx, { x: a.x, y: a.y, stuck: Boolean(a.stuck), fuse: a.stuck ? Math.min(1, (world.now - a.stuck.since) / BOMB.fuse) : 0 });
  if (a.stuck && world.now - a.stuck.since >= BOMB.fuse) pop(world, s);
}

// The bomb touching a monster's body.
function touching(m, a) {
  const half = (m.def.w ?? 30) / 2;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return Math.abs(m.x - a.x) <= half + BOMB.r && a.y >= top - BOMB.r && a.y <= feet + BOMB.r;
}

// POP: everything round it (bodies within the reach) knocked away and up.
function pop(world, s) {
  const a = s.arrow;
  s.fx.t = s.fx.dur;
  s.arrow = null;
  const r = s.params.radius ?? BOMB.radius;
  world.fx.push({ kind: 'qvbombpop', x: a.x, y: a.y, r, dir: s.dir, t: 0, dur: 1.1, seed: Math.random() });
  const stuckIn = a.stuck?.mob;
  const near = world.mobs.filter((m) => {
    if (!live(m)) return false;
    const cy = m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2;
    const dx = Math.max(0, Math.abs(m.x - a.x) - (m.def.w ?? 30) / 2);
    const dy = Math.max(0, Math.abs(cy - a.y) - (m.def.h ?? 30) / 2);
    return m === stuckIn || Math.hypot(dx, dy) <= r;
  });
  for (const m of near.slice(0, s.params.targets ?? 8)) {
    const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
    // Away from the bomb (the one it's in, or one right on it, along the arrow's way).
    const fromX = Math.abs(m.x - a.x) < 6 || m === stuckIn ? m.x - s.dir * 10 : a.x;
    world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'shot', weapon: world.stats.weaponType, nochain: true, fromX, knock: m.def.boss ? 0 : BOMB_FEEL.knock, launch: m.def.boss ? 0 : BOMB_FEEL.launch, hs: BOMB_FEEL.hs, stop: 0.06, big: true });
  }
}
