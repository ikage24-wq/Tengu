// Balloon Arrow, the Archer's fourth hotbar skill (2026-12-05, the player picked it from the trick
// arrows): she looses a quick, level arrow with a flat balloon tied on its tail; it sticks in the
// first monster it meets, the balloon puffs up round, and up the monster goes, dangling, then drifts
// slowly down, bobbing, until the balloon pops and it drops the rest. A launch she can juggle (hit
// it up there as she likes), never a hold: it rises and falls the whole time. Too heavy (a boss) and
// the balloon just strains and pops. A hotbar skill with a cooldown (data/skills.js balloonarrow);
// its clock is data/balloon.js, shared with the drawing (render/moves.js qvballoon,
// render/archer-fx.js).
// (Since 2026-12-12 a monster only flinches, never goes up or down (world/mobs.js onlyFlinches): the balloon puffs
// up and tugs at it just as long, but it stays on its feet, slowed hard (BALLOON.slow) till the pop. Only the
// duel's fighter is still carried up.)
import { BALLOON } from '../data/balloon.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';
import { onlyFlinches } from './mobs.js';

const live = (m) => m.hp > 0 && !m.held && !m.dying;
const easeOut = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;

export function startBalloon(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, at: world.now, loosed: false, arrow: null };
  world.balloonShot = s;
  world.pose = { from: outgoing(world), kind: 'qvballoon', t: BALLOON.dur, dur: BALLOON.dur, since: world.now, balloon: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = BALLOON.free;
}

// Every frame (world/world.js): the shot, and every balloon carrying a monster.
export function tickBalloon(world, intent = null) {
  const s = world.balloonShot;
  if (s) shot(world, s, intent);
  world.balloons = (world.balloons ?? []).filter((bl) => carry(world, bl));
}

function shot(world, s, intent) {
  const pose = world.pose;
  const mine = pose?.balloon === s;
  const e = world.now - s.at;
  if (!s.loosed && !mine) {
    world.balloonShot = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, BALLOON.free - e);
  if (!s.loosed && e >= BALLOON.loose) {
    s.loosed = true;
    const b = world.body;
    const x = b.x + s.dir * 24;
    const y = b.y - 21;
    s.arrow = { x, y, from: x, last: world.now };
    s.fx = { kind: 'qvballoonarrow', x, y, ox: x, dir: s.dir, t: 0, dur: 1e6, seed: Math.random() };
    world.fx.push(s.fx);
  }
  const a = s.arrow;
  if (a) {
    const dt = Math.min(0.05, world.now - a.last);
    a.last = world.now;
    a.x += s.dir * BALLOON.speed * dt;
    s.fx.x = a.x;
    const into = world.mobs.find((m) => live(m) && touching(m, a));
    if (into) {
      s.fx.t = s.fx.dur;
      s.arrow = null;
      tie(world, s, into, a);
    } else if (Math.abs(a.x - a.from) >= BALLOON.range || a.x < 10 || a.x > world.map.width - 10) {
      // A miss: the balloon puffs up anyway and floats off on its own.
      s.fx.t = s.fx.dur;
      s.arrow = null;
      world.fx.push({ kind: 'qvballoonaway', x: a.x, y: a.y, dir: s.dir, t: 0, dur: 2, seed: s.fx.seed });
    }
  }
  if (mine && s.loosed && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.loosed && !s.arrow && (!mine || world.now - s.at >= BALLOON.dur)) world.balloonShot = null;
}

function touching(m, a) {
  const half = (m.def.w ?? 30) / 2;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return Math.abs(m.x - a.x) <= half + 4 && a.y >= top - 6 && a.y <= feet + 4;
}

// Stuck in: the hit, and its balloon starts to puff up.
function tie(world, s, m, a) {
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'shot', weapon: world.stats.weaponType, nochain: true, fromX: m.x - s.dir * 10, knock: 0, launch: 0, hs: 10, stop: 0.04 });
  // (Where on it the arrow sits, from its feet: it rides along wherever it's knocked.)
  const feet = m.y - (m.air ?? 0);
  const bl = { mob: m, dir: s.dir, at: world.now, dx: Math.max(-8, Math.min(8, a.x - m.x)), dy: Math.max(-(m.def.h ?? 30) + 6, a.y - feet), heavy: Boolean(m.def.boss), from: m.air ?? 0 };
  // (A monster stays on its feet, tugged and slowed till the pop.)
  if (!bl.heavy && onlyFlinches(m)) {
    bl.grounded = true;
    m.balloonUntil = world.now + BALLOON.inflate + BALLOON.rise + BALLOON.float;
  }
  bl.fx = { kind: 'qvballoon', x: m.x, y: m.y, mob: m, dir: s.dir, bl, h: m.def.h ?? 30, t: 0, dur: 1e6, seed: s.fx.seed };
  world.fx.push(bl.fx);
  world.balloons = [...(world.balloons ?? []).filter((o) => o.mob !== m), bl];
  // (A new balloon on one already carried replaces the old: that one pops.)
  for (const o of world.fx) if (o.kind === 'qvballoon' && o.mob === m && o !== bl.fx) o.t = o.dur;
}

// Its height on the balloon at `e` seconds since it stuck (null before it lifts, or when it's done).
export function balloonAir(bl, e) {
  const B = BALLOON;
  const u = e - B.inflate;
  if (u < 0) return null;
  const start = Math.max(bl.from, 0);
  if (u < B.rise) return start + (B.lift - start) * easeOut(u / B.rise);
  const f = (u - B.rise) / B.float;
  // (A slow start: it hangs near the top, then drifts lower; the bob fades as the balloon goes soft.)
  if (f < 1) return B.lift - (B.lift - B.low) * f * f * (1.6 - 0.6 * f) + 4 * Math.sin(f * Math.PI * 4) * (1 - f);
  return null;
}

// One balloon: the monster held to its height through the rise and the float (it can still be
// hit and knocked sideways), then POP.
function carry(world, bl) {
  const m = bl.mob;
  const e = world.now - bl.at;
  const end = BALLOON.inflate + (bl.heavy ? 0.6 : BALLOON.rise + BALLOON.float);
  const sx = m.x + bl.dx;
  const sy = m.y - (m.air ?? 0) + bl.dy;
  Object.assign(bl.fx, { x: m.x, y: m.y, sx, sy, e });
  if (!live(m)) {
    m.balloonUntil = 0;
    bl.fx.t = bl.fx.dur;
    world.fx.push({ kind: 'qvballoonaway', x: sx, y: sy, dir: bl.dir, t: 0, dur: 2, seed: bl.fx.seed });
    return false;
  }
  if (e >= end) {
    bl.fx.t = bl.fx.dur;
    world.fx.push({ kind: 'qvballoonpop', x: sx, y: sy - 30 - (m.def.h ?? 30) * 0.4, dir: bl.dir, t: 0, dur: 0.9, seed: bl.fx.seed });
    if (!bl.heavy && m.air > 0) m.airV = 60;
    return false;
  }
  const h = bl.heavy || bl.grounded ? null : balloonAir(bl, e);
  if (h != null) {
    const h2 = balloonAir(bl, e + 1 / 60) ?? h;
    m.air = h;
    m.airV = (h2 - h) * 60;
    m.state = 'idle';
  }
  return true;
}
