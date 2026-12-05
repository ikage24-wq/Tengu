// Lightning Rod, the Mage's third hotbar skill (2026-12-05, the player picked it, then "Stays at the
// rod", "Chains to 3" and "Plant it, thunk"): she stabs her giant staff into the floor, THUNK, and a
// little lightning rod springs up out of the floor ahead of her; a storm cloud gathers over it, and
// for a few seconds every so often lightning cracks down onto the rod and jumps from it to the
// nearest monster in reach, and on to two more. She can walk away: it stays where it stands. A
// hotbar skill with a cooldown (data/skills.js lightningrod); its clock is data/rod.js, shared with
// the drawing (render/moves.js mgrod, render/mage-fx.js).
import { ROD } from '../data/rod.js';
import { magicRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// The blow: a little shove away from the bolt and a moment's hitstun (no stun: no hard control).
export const ROD_FEEL = { knock: 14, hs: 10, up: 140, down: 30 };

export function startRod(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  // (A rod already standing goes: its cloud drifts apart as the new one comes.)
  if (world.rod?.fx) endRod(world.rod);
  const s = { skillId, params, dir, at: world.now, planted: false, fx: null, next: 0 };
  world.rod = s;
  world.pose = { from: outgoing(world), kind: 'mgrod', t: ROD.dur, dur: ROD.dur, since: world.now, rod: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = ROD.free;
}

const until = (s) => s.at + ROD.plant + ROD.gather + ROD.life;
function endRod(s) {
  s.fx.t = Math.max(s.fx.t, s.fx.dur - 0.5);
}

// Every frame (world/world.js): the plant, then the cloud's zaps till it's spent.
export function tickRod(world, intent = null) {
  const s = world.rod;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.rod === s;
  const e = world.now - s.at;
  // (Knocked out of it before the staff came down: nothing planted.)
  if (!s.planted && !mine) {
    world.rod = null;
    return;
  }
  if (mine) world.lockTimer = Math.max(0, ROD.free - e);
  if (!s.planted && e >= ROD.plant) plant(world, s);
  if (s.planted && world.now >= s.next && world.now < until(s)) {
    s.next = world.now + ROD.every;
    zap(world, s);
  }
  // Free, walking or jumping cuts the rest of it short (eased out of); the rod stays.
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
  if (s.planted && world.now >= until(s)) world.rod = null;
}

// THUNK: the rod springs up out of the floor ahead (on whatever floor is there), the cloud starts
// to gather over it.
function plant(world, s) {
  s.planted = true;
  const b = world.body;
  s.x = Math.max(20, Math.min(world.map.width - 20, b.x + s.dir * ROD.ahead));
  s.y = footingAt(world.map, s.x, b.y)?.y ?? b.y;
  s.next = world.now + ROD.gather;
  s.fx = { kind: 'mgrod', s, x: s.x, y: s.y, dir: s.dir, from: b.x - s.x, fy: b.y - s.y, t: 0, dur: ROD.gather + ROD.life + 0.5, seed: Math.random(), zaps: [] };
  world.fx.push(s.fx);
}

// What a bolt can reach from where it is: alive, loose, and in reach of the point.
const live = (m) => m.hp > 0 && !m.held && !m.dying;
const mid = (m) => [m.x, m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2];

// The nearest monster in reach of the rod, then the nearest to each in turn (`chain` in all).
export function rodChain(world, s) {
  const r = s.params.reach ?? 150;
  const out = [];
  let at = [s.x, s.y - ROD.tall];
  for (let i = 0; i < (s.params.chain ?? 3); i++) {
    let best = null;
    let bd = Infinity;
    for (const m of world.mobs) {
      if (!live(m) || out.includes(m)) continue;
      const [mx, my] = mid(m);
      const feet = m.y - (m.air ?? 0);
      if (i === 0) {
        if (Math.abs(m.x - s.x) > r + (m.def.w ?? 30) / 2 || feet > s.y + ROD_FEEL.down || feet < s.y - ROD_FEEL.up) continue;
      }
      const d = Math.hypot(mx - at[0], my - at[1]);
      if (i > 0 && d > ROD.chainR) continue;
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    if (!best) break;
    out.push(best);
    at = mid(best);
  }
  return out;
}

// Crack: down from the cloud onto the rod, from the rod to the first and on to the rest.
function zap(world, s) {
  const list = rodChain(world, s);
  if (!list.length) return;
  const pts = [[s.x, s.y - ROD.tall - 2], ...list.map(mid)];
  s.fx.zaps.push({ t: s.fx.t, pts: pts.map(([x, y]) => [x - s.x, y - s.y]), seed: Math.random() });
  if (s.fx.zaps.length > 3) s.fx.zaps.shift();
  list.forEach((m, i) => {
    const pct = (s.params.pct ?? 80) * (ROD.fall[i] ?? 0.5);
    const roll = rollHit(magicRange(world.stats, pct), world.stats, m.def, world.char.level);
    const from = pts[i][0];
    world.pending.push({ at: world.now + 0.04 * i, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'spell', nochain: true, fromX: from, knock: m.def.boss ? 0 : ROD_FEEL.knock, launch: 0, hs: ROD_FEEL.hs, stop: 0.03 });
    world.fx.push({ kind: 'mghitzap', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, t: 0, dur: 0.45, seed: Math.random() });
  });
}
