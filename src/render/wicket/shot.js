// Wicket the Watch Bat's Ping in flight (2026-12-01; the dungeon's 'spit' vfx, render/dreamfx.js dreamShot): three
// soft rings of sound, pale moon-blue, rippling toward you, each a little wider than the one before. `p` 0..1 along its
// flight, `d` the way it flies. Returns true if it drew.
export function pingShot(ctx, shot, x, y, p, d) {
  if (shot !== 'ping') return false;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const k = (p * 3 + i / 3) % 1;
    const r = 2.6 + i * 1.8 + Math.sin((p * 6 + i) * Math.PI) * 0.4;
    ctx.globalAlpha = 0.95 - i * 0.22;
    ctx.beginPath();
    ctx.arc(x - d * i * 2.2, y, r, d > 0 ? -0.8 : Math.PI - 0.8, d > 0 ? 0.8 : Math.PI + 0.8);
    ctx.strokeStyle = '#7e9ad0';
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.strokeStyle = '#dceaff';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    void k;
  }
  ctx.restore();
  return true;
}
