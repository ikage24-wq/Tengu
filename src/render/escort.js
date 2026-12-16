// Draws the little Mochi you're bringing home (world/escort.js): hiding behind a bush in the meadow
// (peeking over it now and then, a "?" bobbing over it), waddling after you, or asleep on its cushion
// in Sprout Village once it's home.

import { drawMochiAnim } from './mochi-anim.js';

// How far up it is, peeking over its bush every few seconds and ducking back down between (0 down .. 1 up).
export function peekOf(time) {
  const cyc = (time % 4.5) / 4.5;
  const up = cyc < 0.15 ? cyc / 0.15 : cyc < 0.55 ? 1 : cyc < 0.7 ? 1 - (cyc - 0.55) / 0.15 : 0;
  return up * up * (3 - 2 * up);
}
// The little one behind its bush, drawn by the meadow just before the bush itself (render/petalmeadow/), so the bush
// hides it: `top` is how high the bush stands over (x, y).
export function drawHiding(ctx, s, x, y, top, time) {
  s.m.dir = -1;
  drawMochiAnim(ctx, s.m, x, y - top + 22 - peekOf(time) * 15, time);
}

export function drawEscort(ctx, world, cam, time) {
  const s = world.escort;
  if (!s || s.phase === 'arriving') return;
  const x = s.x - cam.x;
  const y = s.y - cam.y;
  if (x < -40 || x > 700) return;
  if (s.phase === 'hiding') {
    // (it and its bush are the meadow's to draw; here only the "?" over it)
    const ease = peekOf(time);
    if (ease > 0.6) {
      ctx.save();
      ctx.globalAlpha = (ease - 0.6) / 0.4;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#c9a6ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(x + 12, y - 78 + Math.sin(time * 5) * 1.2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8a6ad8';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', x + 12, y - 75 + Math.sin(time * 5) * 1.2);
      ctx.restore();
    }
    return;
  }
  drawMochiAnim(ctx, s.m, x, y - (s.lift ?? 0), time);
}
