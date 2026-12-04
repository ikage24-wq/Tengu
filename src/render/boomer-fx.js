// The Warrior's sword boomerang in flight (world/boomer.js, the player's pick 2026-12-04): her own
// sword, exactly as she holds it, whirling end over end about its middle, in a soft blur of its
// spin and trailing a soft ribbon of wind in her colour along the way it came.
import { weaponSprite, weaponScale } from './hero.js';
import { BLOW_INK } from './blow-fx.js';

export function drawBoomer(ctx, f, x, y, weapon, time) {
  const col = BLOW_INK[f.side ?? 0] ?? BLOW_INK[0];
  const trail = f.trail ?? [];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The ribbon: thick and soft right behind it, tapering away along the trail.
  for (let i = trail.length - 1; i > 0; i--) {
    const [ax, ay] = trail[i];
    const [bx, by] = trail[i - 1];
    const k = i / trail.length;
    ctx.globalAlpha = 0.5 * k;
    for (const [w, c] of [[9 * k + 1.5, col.body], [4 * k + 0.6, col.hot]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x + ax - f.x, y + ay - f.y);
      ctx.lineTo(x + bx - f.x, y + by - f.y);
      ctx.stroke();
    }
  }
  const spr = weapon ? weaponSprite(weapon, time) : null;
  const ws = weapon ? weaponScale(weapon.type) : 1;
  const len = spr ? Math.max(spr.cw, spr.ch) * ws : 40;
  const spin = f.spin ?? 0;
  const turn = Math.sign(f.dir ?? 1) || 1;
  // The blur of its spin: two soft sweeps chasing the blade round.
  ctx.globalAlpha = 0.42;
  for (const off of [0, Math.PI]) {
    for (const [w, c] of [[5, col.body], [2, col.hot]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      const a0 = spin + off - Math.PI / 2;
      ctx.arc(x, y, len * 0.44, a0 - turn * 1.5, a0 - turn * 0.15, turn < 0);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (spr) {
    const at = [-(spr.grip[0] + 1) * ws, -(spr.grip[1] + 1) * ws, spr.cw * ws, spr.ch * ws];
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(spin);
    ctx.translate(-(at[0] + at[2] / 2), -(at[1] + at[3] / 2));
    ctx.drawImage(spr.canvas, ...at);
  }
  ctx.restore();
}
