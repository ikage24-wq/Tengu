// Rufus the Toadstool's Spore Puff in flight (2026-12-01; the dungeon's 'spit' vfx, render/dreamfx.js dreamShot):
// a soft little cloud of golden spores tumbling toward you, a trail of loose spores behind it. `p` 0..1 along its
// flight, `d` the way it flies. Returns true if it drew.
const TAU = Math.PI * 2;
function blob(ctx, x, y, r, fill, edge, al) {
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(0.6, r * 0.22);
  ctx.strokeStyle = edge;
  ctx.stroke();
  ctx.restore();
}
export function sporeShot(ctx, shot, x, y, p, d) {
  if (shot !== 'spore') return false;
  const spin = p * 9;
  // the trail: loose spores falling behind, fading
  for (let i = 1; i <= 5; i++) blob(ctx, x - d * i * 3, y + Math.sin(spin + i) * 1.2 + i * 0.3, 1.1 - i * 0.12, '#fff2b8', '#e8c060', 0.7 * (1 - i / 6));
  // the cloud: a few soft rounds tumbling round each other, a warm glow in the middle
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 7);
  glow.addColorStop(0, 'rgba(255,236,160,0.55)');
  glow.addColorStop(1, 'rgba(255,236,160,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 7, y - 7, 14, 14);
  for (let i = 0; i < 4; i++) {
    const an = spin + (i * TAU) / 4;
    blob(ctx, x + Math.cos(an) * 1.8, y + Math.sin(an) * 1.4, 2.1 - (i % 2) * 0.4, i % 2 ? '#ffe08a' : '#fff0b8', '#e8b84a', 0.95);
  }
  blob(ctx, x, y, 1.6, '#fff6d0', '#f0c860', 1);
  return true;
}
