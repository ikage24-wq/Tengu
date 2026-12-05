// Arrow Rain, the Archer's second hotbar skill (2026-12-05, the player picked it from the trick
// arrows): she swings her bow up steep at the sky and looses one arrow; high over the spot ahead
// it bursts in a puff into a little cloud, and a shower of arrows rains down out of it over a wide
// stretch of floor, nicking everything under it again and again. She is free to move once it's
// away. A hotbar skill with a cooldown (data/skills.js arrowrain); its clock is data/rain.js,
// shared with the drawing (render/moves.js qvrain, render/archer-fx.js).
import { RAIN } from '../data/rain.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// The nicks: a little push each, no launch (the shower keeps them stumbling where they stand).
export const RAIN_FEEL = { knock: 8, hs: 6 };

const live = (m) => m.hp > 0 && !m.held && !m.dying;

export function startRain(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, at: world.now, loosed: false, hits: 0 };
  world.arrowRain = s;
  world.pose = { from: outgoing(world), kind: 'qvrain', t: RAIN.dur, dur: RAIN.dur, since: world.now, rain: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = RAIN.free;
}

// Every frame (world/world.js): the draw, the loose, and the shower's hits.
export function tickRain(world, intent = null) {
  const s = world.arrowRain;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.rain === s;
  const e = world.now - s.at;
  // (Knocked out of the draw before the loose: no arrow.)
  if (!s.loosed && !mine) {
    world.arrowRain = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, RAIN.free - e);
  if (!s.loosed && e >= RAIN.loose) loose(world, s);
  if (s.loosed) shower(world, s);
  // Free, walking or jumping cuts the rest of the watching short (eased out of).
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.done && !mine) world.arrowRain = null;
}

// TWANG: one arrow up at the sky, to burst high over the spot ahead.
function loose(world, s) {
  s.loosed = true;
  s.since = world.now;
  const b = world.body;
  const want = b.x + s.dir * (s.params.ahead ?? RAIN.ahead);
  const cx = Math.max(20, Math.min(world.map.width - 20, want));
  const floor = footingAt(world.map, cx, b.y - 40).y;
  s.cx = cx;
  s.floor = floor;
  s.w = s.params.width ?? RAIN.width;
  s.fx = { kind: 'qvrain', x: cx, y: floor, ox: b.x + s.dir * 14, oy: b.y - 30, top: floor - RAIN.high, w: s.w, dir: s.dir, t: 0, dur: RAIN.up + RAIN.fall + RAIN.shower + 0.6, seed: Math.random() };
  world.fx.push(s.fx);
}

// While it rains: everything under the shower is nicked every so often.
function shower(world, s) {
  const e = world.now - s.since;
  const first = RAIN.up + RAIN.fall;
  const n = Math.floor((Math.min(e, first + RAIN.shower) - first) / RAIN.every) + 1;
  while (s.hits < n && e >= first) {
    s.hits++;
    const under = world.mobs.filter((m) => live(m) && Math.abs(m.x - s.cx) <= s.w / 2 + (m.def.w ?? 30) / 2 && m.y - (m.air ?? 0) <= s.floor + 20 && m.y >= s.floor - RAIN.high);
    for (const m of under.slice(0, s.params.targets ?? 8)) {
      const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, s.params.pct), world.stats, m.def, world.char.level);
      world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'shot', weapon: world.stats.weaponType, nochain: true, fromX: m.x - s.dir * 10, knock: m.def.boss ? 0 : RAIN_FEEL.knock, launch: 0, hs: RAIN_FEEL.hs, stop: 0.02 });
    }
  }
  if (e >= first + RAIN.shower) s.done = true;
}
