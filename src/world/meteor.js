// Meteor Bonk, the Mage's first hotbar skill (2026-12-04, the player picked it, then: "Big dramatic
// summon" (staff raised high in both hands, robes billowing, magic circles in the sky, then it
// drops), "Fixed spot ahead" and "Pops them up + crater"; then "the magic circles needs to be on each
// other", then "just keep 1" (one circle over the spot), and "need to hold down the skill for a
// stronger attack" (this skill alone: the circle grows a ring of light per step held). A hotbar skill with a cooldown (data/skills.js meteorbonk); its clock
// is data/meteor.js, shared with the drawing (render/moves.js mgsummon, render/mage-meteor-fx.js).
import { METEOR, meteorLevel } from '../data/meteor.js';
import { magicRange, rollHit } from '../core/formulas.js';
import { footingAt } from './physics.js';
import { outgoing } from './melee.js';

// How high and low of the spot it reaches, and the blow: everything near pops up out of the boom.
export const METEOR_FEEL = { up: 80, down: 20, knock: 50, launch: 400, hs: 24 };

export function startMeteor(world, skillId, params) {
  const b = world.body;
  const dir = b.facing < 0 ? -1 : 1;
  const x = Math.max(20, Math.min(world.map.width - 20, b.x + dir * METEOR.ahead));
  // (It lands on whatever floor is under the spot at her feet or below them: off a ledge, down there.)
  const foot = footingAt(world.map, x, b.y);
  const s = { skillId, params, dir, x, y: foot.y, at: world.now, held: 0, holding: true, circled: false, dropped: false };
  world.meteor = s;
  world.pose = { from: outgoing(world), kind: 'mgsummon', t: METEOR.dur, dur: METEOR.dur, since: world.now, meteor: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = METEOR.free;
}

const keyHeld = (world, held, skillId) => Boolean(held) && Object.entries(world.char.hotkeys).some(([code, b]) => b?.skill === skillId && held.has(code));

// Every frame (world/world.js): the hold, the circles, the meteor, the boom, and walking out.
export function tickMeteor(world, intent = null, held = null, dt = 1 / 60) {
  const s = world.meteor;
  if (!s) return;
  const pose = world.pose;
  const mine = pose?.meteor === s;
  // (Knocked out of the summon before the meteor came: the circles fizzle, nothing falls.)
  if (!mine && !s.dropped) {
    if (s.ring) s.ring.fizzle = s.ring.t;
    world.meteor = null;
    return;
  }
  // Held up there: the summon's clock stretches (she holds it, trembling), and every `charge`
  // seconds the circle grows another ring. Let go, or at the most, and it goes on from there.
  if (mine && s.holding && world.now - s.at - s.held >= METEOR.raise) {
    const most = METEOR.extra * METEOR.charge + 0.12;
    if (keyHeld(world, held, s.skillId) && s.held < most) {
      s.held += dt;
      pose.t += dt;
      pose.dur += dt;
      if (s.ring) {
        s.ring.dur += dt;
        s.ring.drop += dt;
        const n = meteorLevel(s.held);
        while (s.ring.lv.length < n) s.ring.lv.push(s.ring.t);
      }
    } else s.holding = false;
  }
  // (Its own clock, the hold taken out: every moment past the raise comes that much later.)
  const e = world.now - s.at - s.held;
  if (mine) world.lockTimer = Math.max(0, METEOR.free - e);
  const lvl = meteorLevel(s.held);
  if (!s.circled && e >= METEOR.circle) {
    s.circled = true;
    // (The circle over the spot; `lv` when each ring held on was added: render/mage-meteor-fx.js.)
    s.ring = { kind: 'mgring', x: s.x, y: s.y, dy: -METEOR.high, dir: s.dir, drop: METEOR.drop - METEOR.circle, fall: METEOR.land - METEOR.drop, lv: [], t: 0, dur: METEOR.land - METEOR.circle + 0.7, seed: Math.random() };
    world.fx.push(s.ring);
  }
  if (!s.dropped && e >= METEOR.drop) {
    s.dropped = true;
    world.fx.push({ kind: 'mgrock', x: s.x, y: s.y, dx: 0, dy: -METEOR.high, size: 1 + 0.2 * lvl, lvl, dir: s.dir, t: 0, dur: METEOR.land - METEOR.drop, seed: Math.random() });
  }
  if (e >= METEOR.land) {
    boom(world, s, lvl);
    world.meteor = null;
  }
  // Free, walking or jumping cuts the rest of the summon short (eased out of, as any move is).
  if (mine && world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
  }
}

// Whether a monster is near the boom: within `r` of the spot, on its floor or a little over it.
function near(m, s, r) {
  if (m.hp <= 0 || m.held || m.dying) return false;
  const half = (m.def.w ?? 30) / 2;
  if (Math.abs(m.x - s.x) > r + half) return false;
  const feet = m.y - (m.air ?? 0);
  const top = feet - (m.def.h ?? 30);
  return top <= s.y + METEOR_FEEL.down && feet >= s.y - METEOR_FEEL.up;
}

// BOOM: everything near the spot is hit and popped up (bosses only hit); a scorched crater stays.
// Each extra circle held on hits harder and reaches further.
function boom(world, s, lvl) {
  const F = METEOR_FEEL;
  const r = (s.params.radius ?? 90) * (1 + METEOR.grow * lvl);
  const pct = s.params.pct * (1 + METEOR.power * lvl);
  for (const m of world.mobs.filter((q) => near(q, s, r)).slice(0, s.params.targets ?? 8)) {
    const roll = rollHit(magicRange(world.stats, pct), world.stats, m.def, world.char.level);
    world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'meteor', nochain: true, fromX: s.x, knock: m.def.boss ? 0 : F.knock, launch: m.def.boss ? 0 : F.launch, hs: F.hs, stop: 0.06, big: true, lvl });
  }
  world.fx.push({ kind: 'mgcrater', x: s.x, y: s.y, r, t: 0, dur: 2.4, seed: Math.random() }); // (outlasts the cloud: the fire is seen once it clears)
  world.fx.push({ kind: 'mgboom', x: s.x, y: s.y, r, lvl, dir: s.dir, t: 0, dur: 1.15 + 0.08 * lvl, seed: Math.random() });
}
