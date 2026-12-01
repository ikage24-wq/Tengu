// Lucette the Lullaby Firefly's Glow Seed in flight (2026-12-01; the dungeon's 'spit' vfx, render/dreamfx.js
// dreamShot): a little seed of warm light floating at you on a soft wavy path, a trail of fading motes behind it.
// `p` 0..1 along its flight, `d` the way it flies. Returns true if it drew.
export function glowSeedShot(ctx, shot, x, y, p, d) {
  if (shot !== 'glowseed') return false;
  const wy = y + Math.sin(p * Math.PI * 4) * 2;
  ctx.save();
  // the trail of motes
  for (let i = 1; i <= 5; i++) {
    const px = x - d * i * 2.6;
    const py = y + Math.sin((p - i * 0.04) * Math.PI * 4) * 2;
    ctx.globalAlpha = 0.7 * (1 - i / 6);
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(px, py, 1.1 - i * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // the glow round it
  const g = ctx.createRadialGradient(x, wy, 0, x, wy, 8);
  g.addColorStop(0, 'rgba(255,236,150,0.75)');
  g.addColorStop(1, 'rgba(255,236,150,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 8, wy - 8, 16, 16);
  // the seed: a soft warm drop of light, a bright heart
  ctx.beginPath();
  ctx.ellipse(x, wy, 2.6, 2.2, d > 0 ? 0.3 : -0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd250';
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = '#e8a030';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 0.6, wy - 0.6, 1.1, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbe0';
  ctx.fill();
  ctx.restore();
  return true;
}
