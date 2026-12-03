// The dash (the combat remake from the pro footage, 2026-12-03). Duel only. In all four fighting
// games a fighter crosses a third of the screen in a few frames to close in: a crouch, a flat low
// lunge with the hair streaming back, a crouch on landing, dust kicked up behind. That's this.
//
// Double-tap an arrow on the floor:
//   toward her  the dash: a low lunge `dist` px, most of it in its first frames; she can attack out
//               of it after `attackAfter`, and keep holding the arrow to run on into the slide cut.
//               Not untouchable (that's the dodge's): a dash into a blow takes it.
//   away        the back hop: a quick hop back `back` px, facing her the whole way.
// Not out of a move, a guard, a grab or a reel. Drawn: render/moves.js wrdash (and the dodge's
// backstep); its dust: render/blow-fx.js drawPuff.
import { dodging, cancelMove } from './feel.js';
import { outgoing, wrCommitted } from './melee.js';

export const DASH = { tap: 0.22, dist: 118, dur: 0.32, move: 0.55, attackAfter: 7 / 60, back: 66, backDur: 0.3, gap: 0.1 };
const SIDES = { ArrowLeft: -1, ArrowRight: 1 };

// Her keys `input` this tick: starts a dash on a double tap. Returns true if one started.
export function dashInput(w, input, fight) {
  if (!fight || w.reel) return false;
  const tap = Object.keys(SIDES).find((k) => input.pressed.has(k));
  if (!tap) return false;
  const again = w.tapKey === tap && w.now - (w.tapAt ?? -9) <= DASH.tap;
  w.tapKey = tap;
  w.tapAt = w.now;
  if (!again) return false;
  const b = w.body;
  // (Out of a move's follow-through, once its last blow is out, as walking cuts it.)
  const busy = (w.attackTimer > 0 || w.lockTimer > 0) && !(w.recoverAt != null && w.now >= w.recoverAt && !wrCommitted(w, 'walk'));
  if (!b.onGround || w.guard || w.grab || dodging(w) || busy || w.now < (w.dashReadyAt ?? 0)) return false;
  w.tapKey = null;
  const dir = SIDES[tap];
  const toward = Math.sign(w.duelFoe.body.x - b.x) || b.facing;
  const forward = dir === toward;
  const from = outgoing(w);
  cancelMove(w);
  b.facing = toward;
  const dist = forward ? DASH.dist : DASH.back;
  const dur = forward ? DASH.dur : DASH.backDur;
  // (Most of the way in the first frames: the lunge eases out over `move` of it.)
  w.lunge = { v: 0, dist: dir * dist, since: w.now, until: w.now + dur * DASH.move, air: !forward };
  w.pose = { from, kind: forward ? 'wrdash' : 'dodgeback', t: dur, dur, since: w.now };
  w.dashing = { at: w.now, dir, forward, until: w.now + dur };
  w.basicReadyAt = w.now + (forward ? DASH.attackAfter : dur * 0.8);
  w.dashReadyAt = w.now + dur + DASH.gap;
  // (Dust kicked up behind her, rolling back the way she came and hanging there.)
  w.fx.push({ kind: 'puff', x: b.x - dir * 6, y: b.y, dir: -dir, n: forward ? 4 : 3, size: forward ? 1 : 0.75, streak: forward, t: 0, dur: 0.95, seed: Math.random() });
  return true;
}

// Each tick: the dash over once its time's up (so a press after it is free again).
// (A back hop keeps her facing the other fighter all the way: the arrow held away would turn her.)
export function dashTick(w) {
  if (w.dashing && (w.now >= w.dashing.until || w.reel)) w.dashing = null;
  if (w.dashing && !w.dashing.forward) w.body.facing = Math.sign(w.duelFoe.body.x - w.body.x) || w.body.facing;
  // (Her feet planting at the end of the lunge skid up a little more, ahead of the first lot: in
  // the close camera that first lot is often already out of the picture.)
  const d = w.dashing;
  if (d && !d.planted && w.now >= d.at + (d.until - d.at) * DASH.move * 0.8) {
    d.planted = true;
    if (w.body.onGround) w.fx.push({ kind: 'puff', x: w.body.x - d.dir * 4, y: w.body.y, dir: -d.dir, n: d.forward ? 3 : 2, size: 0.7, t: 0, dur: 0.8, seed: Math.random() });
  }
}
