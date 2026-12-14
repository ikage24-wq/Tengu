// Earthsplitter, the Warrior's one big blow (2026-12-04, the player picked "Big single hit", then:
// "Can't be knocked out" (she still takes the damage, but the wind-up and the chop always land),
// "Crater + little shockwave" (the one in front takes nearly all of it, the others next to the
// crater a small bump and a little damage) and "Sword stuck, tugs it out" (walking or jumping cuts
// that short)). A hotbar skill with a cooldown (data/skills.js earthsplitter); its clock is
// data/split.js, shared with the drawing (render/moves.js wrsplit).
import { SPLIT } from '../data/split.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

// Where the blade comes down (px ahead of her), how far it reaches for the one it's meant for, the
// blow (a pop up out of the crater), and the shockwave round the crater.
export const SPLIT_FEEL = { at: 24, reach: 78, up: 70, down: 14, hs: 34, knock: 110, launch: 190, stop: 0.11, wave: 72, waveKnock: 80, waveLaunch: 120 };

export function startSplit(world, skillId, params) {
  const dir = world.body.facing < 0 ? -1 : 1;
  const s = { skillId, params, dir, landed: false, yanked: false };
  world.split = s;
  world.pose = { from: outgoing(world), kind: 'wrsplit', t: SPLIT.dur, dur: SPLIT.dur, since: world.now, split: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = SPLIT.free;
}

// Nothing knocks her back through the wind-up and the chop (world.js hurtPlayer).
export function splitArmored(world) {
  const s = world.split;
  const pose = world.pose;
  return Boolean(s && pose?.split === s && pose.dur - pose.t < SPLIT.armor);
}

// Every frame (world/world.js): lands the chop, pops the sword out, ends it.
export function tickSplit(world, intent = null) {
  const s = world.split;
  if (!s) return;
  const pose = world.pose;
  if (!pose || pose.split !== s) {
    world.split = null;
    return;
  }
  const e = pose.dur - pose.t;
  world.lockTimer = Math.max(0, SPLIT.free - e);
  // (The glint on the blade's tip as it gets up over her head: render/effects.js drawGlint.)
  if (!s.glint && e >= SPLIT.glint && e < SPLIT.plant) {
    s.glint = true;
    const cut = SPLIT.plant - e;
    world.fx.push({ kind: 'glint', x: world.body.x, y: world.body.y, body: world.body, move: 'wrsplit', moveDur: SPLIT.dur, lead: e, owner: world, at: world.now, cut, dir: s.dir, side: 0, t: 0, dur: cut + 0.5 });
  }
  // The blade goes in: a crack in the floor, and flame starting to lick up out of it till it blows.
  if (!s.planted && e >= SPLIT.plant) {
    s.planted = true;
    const { body } = world;
    if (body.onGround) {
      const at = body.x + s.dir * SPLIT_FEEL.at;
      s.crater = { kind: 'wrcrater', x: at, y: body.y, dir: s.dir, t: 0, dur: SPLIT.dur - SPLIT.plant + 0.5, seed: Math.random() };
      world.fx.push(s.crater);
      world.fx.push({ kind: 'wrsplitvent', x: at, y: body.y, dir: s.dir, t: 0, dur: SPLIT.chop - SPLIT.plant + 0.06, seed: Math.random() });
    }
  }
  if (!s.landed && e >= SPLIT.chop) {
    s.landed = true;
    chop(world, s);
  }
  if (!s.yanked && e >= SPLIT.yank) {
    s.yanked = true;
    yanked(world, s);
  }
  // Stuck, walking or jumping yanks it straight out (eased out of, as walking out of any move is).
  if (s.landed && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    if (!s.yanked) yanked(world, s);
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    world.split = null;
    return;
  }
  if (pose.t <= 1 / 120) world.split = null;
}

function blow(world, m, pct, extra) {
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, pct), world.stats, m.def, world.char.level);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, ...extra });
}

// Whether a monster stands on her floor (its feet near hers), within `reach` of `x`.
function near(world, m, x, reach) {
  if (m.hp <= 0 || m.held || m.dying) return false;
  const half = (m.def.w ?? 30) / 2;
  if (Math.abs(m.x - x) > reach + half) return false;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return top <= world.body.y + SPLIT_FEEL.down && feet >= world.body.y - SPLIT_FEEL.up;
}

// CHOP. The nearest one in front takes the blow and pops up out of the crater; everything else next
// to the crater takes a little bump from the shockwave.
function chop(world, s) {
  const { body } = world;
  const F = SPLIT_FEEL;
  const at = body.x + s.dir * F.at;
  const ahead = world.mobs
    .filter((m) => near(world, m, body.x + (s.dir * F.reach) / 2, F.reach / 2 + 6) && (m.x - body.x) * s.dir > 4)
    .sort((p, q) => Math.abs(p.x - body.x) - Math.abs(q.x - body.x));
  const main = ahead[0] ?? null;
  if (main) {
    blow(world, main, s.params.pct, { fromX: body.x, knock: F.knock, launch: main.def.boss ? 0 : F.launch, hs: F.hs, big: true, stop: F.stop });
    world.fx.push({ kind: 'wrhitbig', x: main.x, y: main.y - (main.air ?? 0) - (main.def.h ?? 30) / 2, dir: s.dir, t: 0, dur: 0.32, seed: Math.random() });
  }
  const others = world.mobs.filter((m) => m !== main && near(world, m, at, F.wave)).slice(0, s.params.targets ?? 6);
  for (const m of others) {
    blow(world, m, s.params.wavePct ?? s.params.pct * 0.1, { fromX: at, knock: F.waveKnock, launch: m.def.boss ? 0 : F.waveLaunch, hs: 18, stop: 0 });
    world.fx.push({ kind: 'wrhit', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: Math.sign(m.x - at) || s.dir, t: 0, dur: 0.25, seed: Math.random() });
  }
  // (The explosion only where there's floor under the blade.)
  if (body.onGround) world.fx.push({ kind: 'wrsplitboom', x: at + s.dir * 14, y: body.y, dir: s.dir, r: F.wave, t: 0, dur: 0.62, seed: Math.random() });
}

// Out it pops: a few clods flung up and a little puff; the crater starts to fade.
function yanked(world, s) {
  s.yanked = true;
  if (!s.crater) return;
  s.crater.out = s.crater.t;
}
