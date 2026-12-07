// Healing Wave, the Mage's sixth hotbar skill (2026-12-05, the player: "let's give her a healing
// skill since that's the thing we're missing", "Healing for her party so she can be a support",
// then "it should be a traditional heal, that you can cast not something you place, it just heals
// people around you"): she heaves the giant staff up and taps it down, and a wave of healing water
// rolls out round her. Everyone around her, her and her party (world/dungeon.js groupOf: party
// members on this map, friends in a shared run), is healed once, there and then. Nothing is left
// behind. A hotbar skill with a cooldown (data/skills.js healingwave); its clock is data/hwave.js,
// shared with the drawing (render/moves.js mghwave, render/mage-fx.js).
import { HWAVE } from '../data/hwave.js';
import { outgoing } from './melee.js';
import { groupOf, isUp, hpOf, maxHpOf, healMember } from './dungeon.js';

export function startHwave(world, skillId, params) {
  const s = { skillId, params, at: world.now, cast: false };
  world.hwave = s;
  world.pose = { from: outgoing(world), kind: 'mghwave', t: HWAVE.dur, dur: HWAVE.dur, since: world.now, hwave: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = world.now + HWAVE.free;
  world.recoverKind = 'skill';
  world.attackTimer = 0;
  world.lockTimer = HWAVE.free;
  // (The crystal gathering water as she heaves the staff up: render/mage-fx.js healGather.)
  const b = world.body;
  s.gather = { kind: 'mghwgather', x: b.x, y: b.y, body: b, dir: b.facing < 0 ? -1 : 1, t: 0, dur: HWAVE.tap + 0.35, seed: Math.random() };
  world.fx.push(s.gather);
}

// Everyone of her group around her (x, y her feet).
export function inWave(world, x, y, reach) {
  return groupOf(world).filter((g) => {
    if (!isUp(world, g) || !g.body) return false;
    const b = g.body;
    return Math.abs(b.x - x) <= reach && b.y <= y + 40 && b.y >= y - HWAVE.up;
  });
}

// Every frame (world/world.js): the wave as the staff taps down.
export function tickHwave(world, intent = null) {
  const s = world.hwave;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.hwave === s;
  // (Knocked out of it before the tap: nothing.)
  if (!mine) {
    if (!s.cast && s.gather) s.gather.t = s.gather.dur;
    world.hwave = null;
    return;
  }
  const e = world.now - s.at;
  const b = world.body;
  world.lockTimer = Math.max(0, HWAVE.free - e);
  if (!s.cast && e >= HWAVE.tap) {
    s.cast = true;
    const reach = s.params.reach ?? 150;
    const seed = Math.random();
    for (const kind of ['mghwburst', 'mghwfront']) world.fx.push({ kind, x: b.x, y: b.y, R: reach, dir: b.facing < 0 ? -1 : 1, t: 0, dur: 0.9, seed });
    // (A companion's wave heals your group, you and her among them: world/companions/twin.js.)
    const host = world.ally?.host ?? world;
    const by = world.ally ? world.ally.id : 'you';
    for (const g of inWave(host, b.x, b.y, reach)) {
      if (hpOf(host, g) >= maxHpOf(host, g)) continue;
      // (A share of their Life and a little of her Attack, then her Healing power: the rules remake, 2026-12-07.)
      healMember(host, g, (maxHpOf(host, g) * (s.params.healPct ?? 0.3) + (world.stats?.attack ?? 0) * 0.4) * (1 + (world.stats?.healBoost ?? 0)), by, { fx: false });
      world.fx.push({ kind: 'mghwheal', x: g.body.x, y: g.body.y, body: g.body, h: g.body.h ?? 40, t: 0, dur: 0.9, seed: Math.random() });
    }
  }
  // Free, walking or jumping cuts the rest of it short (eased out of).
  if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    world.hwave = null;
    return;
  }
  if (e >= HWAVE.dur) world.hwave = null;
}
