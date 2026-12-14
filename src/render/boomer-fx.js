// The Warrior's sword boomerang in flight (world/boomer.js, the player's pick 2026-12-04): her own
// sword, exactly as she holds it, whirling end over end about its middle, in a soft blur of its
// spin and trailing a soft ribbon of wind in her colour along the way it came.
import { weaponSprite, weaponScale } from './hero.js';
import { drawWarriorBoomer } from './warrior-blow-fx.js';

export function drawBoomer(ctx, f, x, y, weapon, time) {
  const trail = f.trail ?? [];
  ctx.save();
  const spr = weapon ? weaponSprite(weapon, time) : null;
  const ws = weapon ? weaponScale(weapon.type) : 1;
  const len = spr ? Math.max(spr.cw, spr.ch) * ws : 40;
  const spin = f.spin ?? 0;
  const turn = Math.sign(f.dir ?? 1) || 1;
  // (Remade 2026-12-14 on the heat field, as water: a tail of it along the way it came and a ring
  // of it flung round by the spin. render/warrior-blow-fx.js drawWarriorBoomer.)
  drawWarriorBoomer(ctx, trail.map(([tx, ty]) => [x + tx - f.x, y + ty - f.y]).reverse(), x, y, len, spin, turn);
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
