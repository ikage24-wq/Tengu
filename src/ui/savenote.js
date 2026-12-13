// The note in play when saving fails (save safety, 2026-12-13): a patch of night felt hung on two gold threads under
// the clock, as the night look hangs things over the world. "Couldn't save!", why, and that the last save is safe
// and the game keeps trying. It stays while saves fail (core/save.js saveHealth), then turns to "Saved!" for a
// moment when one works again, and goes. It swings in on its threads and settles; nothing else moves.
import { saveHealth } from '../core/save.js';
import { icon } from './kit.js';
import { NIGHT, felt, T, serif, twinkle } from './night.js';

const W = 176;
const H = 34;
const TOP = 30; // under the clock (ui/clock.js CLOCK_BOX ends at 21)
const SAVED_FOR = 2.4;
const WHY = {
  QuotaExceededError: 'The storage is full.',
  SecurityError: 'This browser won’t let the game save.',
};

let failing = false;
let since = 0;
let okAt = -99;

// `now` in seconds. Returns true while the note shows (for tests).
export function drawSaveNote(ctx, now = performance.now() / 1000) {
  if (!saveHealth.ok) {
    if (!failing) since = now;
    failing = true;
  } else if (failing) {
    failing = false;
    okAt = now;
    since = now;
  }
  const saved = !failing && now - okAt < SAVED_FOR + 0.4;
  if (!failing && !saved) return false;
  const age = now - since;
  const a = Math.min(1, age / 0.25) * (saved ? Math.min(1, (SAVED_FOR + 0.4 - (now - okAt)) / 0.4) : 1);
  // (A small damped swing as it's hung up.)
  const swing = Math.sin(age * 7) * Math.exp(-age * 3) * 0.05;
  const x = 320 - W / 2;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(320, TOP - 8);
  ctx.rotate(swing);
  ctx.translate(-320, -(TOP - 8));
  ctx.strokeStyle = NIGHT.gold2;
  ctx.lineWidth = 0.8;
  for (const px of [x + 22, x + W - 22]) {
    ctx.beginPath();
    ctx.moveTo(px, TOP - 8);
    ctx.lineTo(px, TOP + 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, TOP - 8, 1.4, 0, 7);
    ctx.fillStyle = NIGHT.gold;
    ctx.fill();
  }
  felt(ctx, x, TOP, W, saved ? 24 : H, 6, { shadow: true, stitchCol: saved ? NIGHT.gold2 : 'rgba(255,143,184,0.6)' });
  if (saved) {
    twinkle(ctx, x + 18, TOP + 12, 5.5);
    T(ctx, 'Saved!', x + 30, TOP + 15.5, serif(10, NIGHT.gold));
    T(ctx, 'Everything’s safe again.', x + 66, TOP + 15, { size: 7, wt: 700, color: NIGHT.text });
  } else {
    icon(ctx, 'scroll', x + 17, TOP + 17, 12, NIGHT.pink);
    T(ctx, 'Couldn’t save!', x + 30, TOP + 12.5, serif(9.5, NIGHT.pink));
    T(ctx, WHY[saveHealth.why] ?? 'Saving isn’t working right now.', x + 30, TOP + 22, { size: 6.5, wt: 700, color: NIGHT.text, max: W - 36 });
    T(ctx, 'Your last save is safe, and the game keeps trying.', x + 30, TOP + 30, { size: 6.5, wt: 700, color: NIGHT.mute, max: W - 36 });
  }
  ctx.restore();
  return true;
}
