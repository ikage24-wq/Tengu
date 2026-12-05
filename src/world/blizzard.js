// Blizzard, the Mage's fourth hotbar skill (2026-12-05, the player picked it, then "Slow walk" and
// "Up to 3 seconds"; remade the same day, the player: "holding the staff up and casting blizzard",
// then "No cloud it's a blizzard needs bigger range it, it doesn't pull monsters just hits and
// slow"): she holds the giant staff up high and a snowstorm howls round her, wide, snow driven
// sideways on the wind, for as long as the key is held (up to three seconds), strolling slowly
// along with the arrows. Every so often it chips at everything in it and chills it: chilled, a
// monster walks at half its pace for a moment (a boss at three quarters). No pull, no knock: only
// the short flinch any blow gives (a slow is not a hard control: no stun, freeze or root). Let go
// and the storm blows itself out. A hotbar skill with a cooldown (data/skills.js blizzard); its
// clock is data/blizzard.js, shared with the drawing (render/moves.js mgblizz, render/mage-fx.js).
import { BLIZZ, blizzDur, blizzStop, blizzSize } from '../data/blizzard.js';
import { magicRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

// Her pace casting (a share of her walk), the storm's height round her, and the chill: how slow
// (a share of its pace) and for how long after each chip.
export const BLIZZ_FEEL = { walk: 0.38, up: 110, down: 30, hs: 10, slow: 0.5, bossSlow: 0.75, chill: 1.2 };

export function startBlizzard(world, skillId, params) {
  const dur = blizzDur(BLIZZ.tap);
  const b = world.body;
  const s = { skillId, params, letGo: false, drift: true, next: BLIZZ.up + 0.05, fx: [] };
  world.blizz = s;
  world.pose = { from: outgoing(world), kind: 'mgblizz', t: dur, dur, since: world.now, blizz: s };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = dur - BLIZZ.end;
  // The storm: its far half drawn behind her (and the monsters), the near half in front.
  for (const kind of ['mgblizzback', 'mgblizz']) {
    const f = { kind, s, dir: b.facing < 0 ? -1 : 1, x: b.x, y: b.y, e: 0, D: dur, R: params.reach ?? 170, t: 0, dur: 60, seed: Math.random() };
    s.fx.push(f);
    world.fx.push(f);
  }
}

const keyHeld = (world, held, skillId) => Boolean(held) && Object.entries(world.char.hotkeys).some(([code, b]) => b?.skill === skillId && held.has(code));

// Every frame (world/world.js): keeps a held blizzard going, chips, the end.
export function tickBlizzard(world, held, intent = null) {
  const s = world.blizz;
  if (!s) return;
  const pose = world.pose;
  // (Cut short: a blow taken, a dodge. Nothing more lands.)
  if (!pose || pose.blizz !== s) {
    endBlizzard(world);
    return;
  }
  const e = pose.dur - pose.t;
  if (!s.letGo) {
    // (Held, the stop kept just out ahead, so it never ends the frame she's still holding it.)
    const need = blizzDur(e + BLIZZ.catch);
    if (keyHeld(world, held, s.skillId) && e < BLIZZ.most && need > pose.dur) {
      pose.t += need - pose.dur;
      pose.dur = need;
    } else if (!keyHeld(world, held, s.skillId) || e >= BLIZZ.most) s.letGo = true;
  }
  world.lockTimer = Math.max(0, pose.t - BLIZZ.end);
  // From the settle on, walking or jumping ends it at once (eased out of).
  if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    endBlizzard(world);
    return;
  }
  const T = blizzStop(pose.dur);
  s.drift = e < T;
  const size = blizzSize(Math.min(e, T));
  for (const f of s.fx) Object.assign(f, { x: world.body.x, y: world.body.y, e, D: pose.dur, size, dir: world.body.facing < 0 ? -1 : 1 });
  while (e >= s.next && e < T) {
    s.next += BLIZZ.every;
    chip(world, s, size);
  }
  if (pose.t <= 1 / 120) endBlizzard(world);
}

export function endBlizzard(world) {
  const s = world.blizz;
  if (!s) return;
  world.blizz = null;
  for (const f of s.fx) f.t = f.dur;
}

// The monsters in the storm round her, nearest first.
function inReach(world, reach) {
  const { body } = world;
  const out = [];
  for (const m of world.mobs) {
    if (m.hp <= 0 || m.held || m.dying) continue;
    if (Math.abs(m.x - body.x) > reach + (m.def.w ?? 30) / 2) continue;
    const feet = m.y - (m.air ?? 0);
    const top = feet - (m.def.h ?? 30);
    if (top > body.y + BLIZZ_FEEL.down || feet < body.y - BLIZZ_FEEL.up) continue;
    out.push(m);
  }
  return out.sort((p, q) => Math.abs(p.x - body.x) - Math.abs(q.x - body.x));
}

// A chip of the storm: everything in it nicked and chilled.
function chip(world, s, size) {
  const { body } = world;
  for (const m of inReach(world, (s.params.reach ?? 170) * size).slice(0, s.params.targets ?? 10)) {
    const roll = rollHit(magicRange(world.stats, s.params.pct ?? 50), world.stats, m.def, world.char.level);
    world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'spell', nochain: true, fromX: body.x, knock: 0, hs: BLIZZ_FEEL.hs, stop: 0 });
    world.fx.push({ kind: 'mghitice', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, dir: Math.sign(m.x - body.x) || 1, t: 0, dur: 0.4, seed: Math.random() });
    chill(world, m);
  }
}

// Chilled: it walks slower for a moment (world/mobs.js slowK), the frost on it drawn for as long as
// it lasts (render/mage-fx.js mgchill), each chip topping it up.
export function chill(world, m) {
  m.chillUntil = world.now + BLIZZ_FEEL.chill;
  m.chillSlow = m.def.boss ? BLIZZ_FEEL.bossSlow : BLIZZ_FEEL.slow;
  const f = m.chillFx;
  if (f && world.fx.includes(f) && f.t < f.dur) f.dur = f.t + BLIZZ_FEEL.chill;
  else {
    m.chillFx = { kind: 'mgchill', x: m.x, y: m.y, mob: m, h: m.def.h ?? 30, w: m.def.w ?? 30, t: 0, dur: BLIZZ_FEEL.chill, seed: Math.random() };
    world.fx.push(m.chillFx);
  }
}
