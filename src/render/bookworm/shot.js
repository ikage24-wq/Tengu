// The Bedtime Bookworm's flying letter (2026-12-15): a big gold letter jumped out of the story (the dungeon's 'spit' vfx,
// render/dreamfx.js dreamShot), tumbling as it flies in its own warm light, a few small ones hurrying after it. `p` 0..1
// along its flight, `d` the way it flies.
import { drawLetter } from './head.js';

export function storyLetterShot(ctx, shot, x, y, p, d) {
  if (shot !== 'storyletter') return false;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 14);
  g.addColorStop(0, 'rgba(255,240,176,0.6)');
  g.addColorStop(1, 'rgba(255,240,176,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 14, y - 14, 28, 28);
  for (let i = 3; i >= 1; i--) {
    const al = Math.min(1, Math.max(0, p * 9 - i)) * (1 - i / 4.6);
    drawLetter(ctx, i, x - d * (5 + i * 6), y + Math.sin(p * 11 - i * 1.5) * 4, 0.66 - i * 0.1, d * (p * 6 + i), al);
  }
  drawLetter(ctx, 1, x, y, 1.35 * Math.min(1, Math.max(0, p - 0.04) * 7), d * Math.sin(p * 12) * 0.5, 1);
  return true;
}
