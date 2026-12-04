// The guard (2026-12-03, the player: "Yes, add block", after the combat remake's study of the pro
// footage: in all four fighting games half of neutral is blocking). Duel only.
//
// High and low (2026-12-03): with Down held too she crouches behind it, the low guard. A low (a cut
// along the floor, world/melee.js LOWS) goes under a standing guard; a blow from above (anything
// swung in the air, a dive's landing) goes over a crouched one; the rest either guard stops.
// Hold X on the floor and a see-through bubble of her colour goes up round her (Guilty Gear's
// bubble, Smash's shield). Every blow that meets it is stopped: no damage, no reel. Instead she's
// locked a moment in the bubble (`stun`, longer for heavier blows) and slides back a little along the
// floor, and both freeze a few frames while the bubble flashes white where it was struck.
// What beats it: a grab (it goes straight through), and waiting it out, since she can't attack from
// inside it. What she can do from inside it at once: dodge, grab or jump (Smash's out-of-shield
// options). Let go of X and there's a beat (`drop`) before she can attack.
// It can't go up in the air, in a move, in a dodge, or while she's reeling.
// Drawn by render/blow-fx.js drawGuard; blows are checked in world/melee.js (blades) and
// world/world.js (shots in flight).
import { weightClass } from './blow.js';
import { dodging } from './feel.js';

export const GUARD = {
  key: 'KeyX',
  drop: 6 / 60,
  stop: 3 / 60,
  stun: { flurry: 0.1, light: 0.13, solid: 0.18, heavy: 0.26 },
  slide: { flurry: 6, light: 9, solid: 14, heavy: 22 },
  slideFor: 0.14,
  // (Shattered by a crushing blow, Guard Breaker: no guard again for this long.)
  broken: 1.1,
  breakStop: 5 / 60,
  // The perfect guard (the combat remake, 2026-12-03, the player picked it; Guilty Gear's instant
  // block, Smash's perfect shield): raised no more than `perfect` before the blow meets it, the
  // bubble rings bright, she isn't slid back, her lock is only `perfectStun`, and for `punish` after
  // it her attacks come straight out of the guard (no `drop`), so a slow blow guarded perfectly can
  // be punished.
  // Wear (the combat remake, 2026-12-03, the player picked it; Smash's shield): each blow it stops
  // wears it by `wear` (by weight, perfect guards none); worn through (1), it bursts as Guard
  // Breaker bursts it and that blow goes through. It mends `mend` a second while down, `mendUp`
  // while held up. Drawn cracked and dimmer the more worn it is (render/blow-fx.js drawGuard).
  wear: { flurry: 0.06, light: 0.1, solid: 0.15, heavy: 0.22 },
  mend: 0.3,
  mendUp: 0.06,
  perfect: 6 / 60,
  perfectStun: 2 / 60,
  perfectStop: 4 / 60,
  punish: 0.3,
};
const NONE = { held: new Set(), pressed: new Set(), locked: false };
const OUT = ['ShiftLeft', 'ShiftRight', 'KeyC', 'Space'];
// (And Skylark, the up special: Up and the Special key, as Smash's up special comes out of the
// shield. world/melee.js wrskylark.)
export const SPECIAL_KEY = 'KeyA';
const upOut = (input) => input.pressed.has(SPECIAL_KEY) && input.held.has('ArrowUp') && !input.held.has('ArrowDown');
const outKeys = (input) => (upOut(input) ? [...OUT, SPECIAL_KEY] : OUT);
const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

// Her guard coming down: the drawing eases out of its stance (render/scene.js playerPose, the
// settle back to rest; or blended into the move she comes out of it with).
function dropGuard(w) {
  const g = w.guard;
  if (!g) return;
  // (`progress`: how far into its stance it was, as drawn (playerPose: the time held over 4 s), so the
  // settle eases out from there, not from the stance's end: tools/jumpcheck.mjs.)
  if (!w.pose) w.lastPose = { kind: g.low ? 'wrguardlow' : 'wrguard', dur: 4, t: 0, progress: Math.min(1, (w.now - g.at) / 4), endedAt: w.now, hit: null, fin: false };
  w.guard = null;
}

// Her guard is up (or she's locked in it from a blow).
export const guarding = (w) => Boolean(w?.guard);

// What she may do this tick, given her keys `input`; puts her guard up or down.
export function guardInput(w, input, fight) {
  if (!fight || w.reel) {
    dropGuard(w);
    return input;
  }
  const b = w.body;
  const now = w.now;
  // (Locked in it by a blow: nothing gets out but the lock running out.)
  // (Keys pressed in it are kept for the moment it ends: a punish pressed early still comes.)
  if (w.guard && now < (w.guardUntil ?? -9) - 1e-6) {
    if (input.pressed.size) w.guardKept = new Set([...(w.guardKept ?? []), ...input.pressed]);
    return NONE;
  }
  if (w.guardKept) {
    if (w.guard) input = { ...input, pressed: new Set([...input.pressed, ...w.guardKept]) };
    w.guardKept = null;
  }
  const out = OUT.some((k) => input.pressed.has(k)) || upOut(input);
  const holding = input.held.has(GUARD.key);
  // (Just after a perfect guard: an attack pressed comes straight out of it.)
  if (w.guard && now < (w.guardPerfectUntil ?? -9) && [...input.pressed].some((k) => !ARROWS.includes(k) && k !== GUARD.key)) {
    dropGuard(w);
    w.guardPerfectUntil = 0;
    return { held: new Set([...input.held].filter((k) => k !== GUARD.key)), pressed: input.pressed, locked: false };
  }
  const canRaise = b.onGround && now >= (w.guardBrokenUntil ?? -9) && !w.grab && !dodging(w) && !(w.attackTimer > 0) && !(w.lockTimer > 0);
  if (holding && !out && (w.guard || canRaise)) {
    if (!w.guard) {
      w.guard = { at: now };
      b.facing = Math.sign(w.duelFoe.body.x - b.x) || b.facing;
      b.vx = 0;
    }
    // (Down held: crouched behind it, the low guard. She can switch any time it's up.)
    const low = input.held.has('ArrowDown');
    if (low !== Boolean(w.guard.low)) Object.assign(w.guard, { low, switchedAt: now });
    return NONE;
  }
  if (w.guard) {
    dropGuard(w);
    // (Out through a dodge, a grab or a jump: straight away, with the arrows for its direction.)
    if (out) return { held: new Set([...input.held].filter((k) => ARROWS.includes(k))), pressed: new Set([...input.pressed].filter((k) => outKeys(input).includes(k))), locked: false };
    if (now >= (w.guardPerfectUntil ?? -9)) w.guardDropUntil = now + GUARD.drop;
  }
  if (now < (w.guardDropUntil ?? -9)) return { held: new Set([...input.held].filter((k) => ARROWS.includes(k))), pressed: new Set([...input.pressed].filter((k) => outKeys(input).includes(k))), locked: false };
  return input;
}

// Blow `s` (a blade's strike or a shot's hit) from the fighter in `world` meeting her guard: locked
// and slid back, both frozen, the bubble struck where it was hit. True if it was guarded.
export function guardBlow(world, s, m) {
  const w = m?.duel?.world;
  if (!guarding(w)) return false;
  if (s.crush) return breakGuard(world, w);
  // (The wrong way up: a low against her standing guard, or a blow from above against her
  // crouched one, goes under or over it.)
  if (wrongWay(world, s, w)) {
    const st = w.duel.stats;
    st.wrongGuard ??= [0, 0];
    st.wrongGuard[w === w.duel.a ? 0 : 1] += 1;
    return false;
  }
  if (w.now - w.guard.at <= GUARD.perfect && w.guard.hitAt == null) return perfectGuard(world, w);
  const cls = weightClass(s);
  // (Worn through: it bursts, and this blow goes on through.)
  w.guardWear = (w.guardWear ?? 0) + GUARD.wear[cls];
  if (w.guardWear >= 1 - 1e-6) {
    w.guardWear = 0.5;
    const st = w.duel.stats;
    st.wornThrough ??= [0, 0];
    st.wornThrough[w === w.duel.a ? 0 : 1] += 1;
    return breakGuard(world, w);
  }
  w.guardUntil = w.now + GUARD.stun[cls];
  const away = Math.sign(w.body.x - world.body.x) || -w.body.facing;
  w.guardSlide = { v: (away * GUARD.slide[cls]) / GUARD.slideFor, until: w.now + GUARD.slideFor };
  w.guard.hitAt = w.now;
  w.guard.hits = (w.guard.hits ?? 0) + 1;
  for (const o of [world, w]) o.hitstop = Math.max(o.hitstop ?? 0, GUARD.stop);
  const side = w === w.duel.a ? 0 : 1;
  // (The bubble's struck point: on its edge facing the blow, about her middle.)
  w.fx.push({ kind: 'guardhit', x: w.body.x - away * 27, y: w.body.y - (w.guard.low ? 16 : 24), dir: -away, side, cls, t: 0, dur: 0.3, seed: Math.random() });
  if (w.duel.stats.blocks) w.duel.stats.blocks[side] += 1;
  // (The blow counts as having met something: no whiff's punish window on a guarded string.)
  return true;
}

// Whether blow `s` from the fighter in `world` gets past her guard the wrong way up: a low past a
// standing guard; a blow from above (swung in the air, or a dive landing) past a crouched one.
export function wrongWay(world, s, w) {
  const over = s.over || !world.body.onGround;
  return w.guard.low ? over : Boolean(s.low);
}

// Raised just as the blow met it: no slide, hardly any lock, a bright ring, and her punish window.
function perfectGuard(world, w) {
  const away = Math.sign(w.body.x - world.body.x) || -w.body.facing;
  w.guardUntil = w.now + GUARD.perfectStun;
  w.guardSlide = null;
  w.guard.hitAt = w.now;
  w.guard.perfectAt = w.now;
  w.guardPerfectUntil = w.now + GUARD.punish;
  for (const o of [world, w]) o.hitstop = Math.max(o.hitstop ?? 0, GUARD.perfectStop);
  const side = w === w.duel.a ? 0 : 1;
  w.fx.push({ kind: 'guardperfect', x: w.body.x, y: w.body.y - (w.guard.low ? 17 : 25), low: Boolean(w.guard.low), dir: -away, side, t: 0, dur: 0.45, seed: Math.random() });
  const st = w.duel.stats;
  st.perfects ??= [0, 0];
  st.perfects[side] += 1;
  return true;
}

// Her slide back off a guarded blow, each tick (world/duel.js).
export function guardSlide(w, dt) {
  // (And the bubble's wear mending, a little while it's up, faster while it's down.)
  if (w.guardWear > 0 && !(w.guardSlide || w.now < (w.guardUntil ?? -9))) w.guardWear = Math.max(0, w.guardWear - dt * (w.guard ? GUARD.mendUp : GUARD.mend));
  const sl = w.guardSlide;
  if (!sl) return;
  if (w.now >= sl.until) {
    w.guardSlide = null;
    return;
  }
  w.body.x = Math.max(8, Math.min(w.map.width - 8, w.body.x + sl.v * dt));
}

// A crushing blow (Guard Breaker) meeting her guard: the bubble shatters, both freeze a long beat,
// and she can't put it up again for a while. The blow goes on through (returns false: not guarded).
function breakGuard(world, w) {
  const away = Math.sign(w.body.x - world.body.x) || -w.body.facing;
  dropGuard(w);
  w.guardUntil = 0;
  w.guardSlide = null;
  w.guardBrokenUntil = w.now + GUARD.broken;
  // (Her blow goes through at full weight: world/melee.js `plain`.)
  world.crushAt = world.now;
  for (const o of [world, w]) o.hitstop = Math.max(o.hitstop ?? 0, GUARD.breakStop);
  const side = w === w.duel.a ? 0 : 1;
  w.fx.push({ kind: 'guardbreak', x: w.body.x, y: w.body.y - 25, dir: away, side, t: 0, dur: 0.75, seed: Math.random() });
  const st = w.duel.stats;
  st.guardBreaks ??= [0, 0];
  st.guardBreaks[side] += 1;
  return false;
}
