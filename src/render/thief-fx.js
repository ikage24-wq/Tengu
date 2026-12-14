// The Thief's effects (2026-12-05, the remake: a speedy shadow with two big daggers): soft shadow
// violet, round and smooth, never spiky. Her cuts' trails are render/effects.js tfTrail (TF_TRAIL);
// here are the tiny pops they leave on what they hit, and the smoke her shadows step out of. Drawn from progress `p` (0-1) and a seed; (x, y) is a monster's feet for marks on it.

import { drawThiefHit, drawThiefPoof } from './thief-blow-fx.js';
import { weaponSprite, weaponScale } from './hero.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;
const easeOutBack = (t) => {
  const u = clamp01(t) - 1;
  return 1 + 2.4 * u ** 3 + 1.4 * u ** 2;
};
const smooth = (t) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
const rnd = (seed, i) => {
  const v = Math.sin(seed * 9301 + i * 49.297) * 233280;
  return v - Math.floor(v);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${clamp01(a)})`;
// (A mark rides on the monster it hit, thrown up or knocked back.)
const onMob = (f, x, y) => (f.mob ? [x + (f.mob.x - f.x), y + (f.mob.y - (f.mob.air ?? 0)) - f.y] : [x, y]);

// Her colours: white, lilac, shadow violet, the deep of it.
const C = { core: hex('#ffffff'), light: hex('#eee6ff'), mid: hex('#b9a2f0'), deep: hex('#7d66c9') };

function glow(ctx, x, y, r, col, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
// A puff of her smoke: a violet ball lit lilac at its top, melting at the edge.
function shade(ctx, x, y, r) {
  if (r <= 0.4) return;
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, rgba(C.light, 0.9));
  g.addColorStop(0.5, rgba(C.mid, 0.8));
  g.addColorStop(1, rgba(C.deep, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
export function drawThiefFx(ctx, f, x, y, p) {
  const dir = f.dir || 1;
  const seed = f.seed ?? 0.5;
  switch (f.kind) {
    case 'tfhit':
    case 'tfhitbig': {
      // (Remade 2026-12-14 on the heat field, still very small: render/thief-blow-fx.js.)
      drawThiefHit(ctx, f, x, y, p, f.kind === 'tfhitbig');
      return true;
    }
    case 'tfhitold': {
      // Very minimal (player, 2026-12-05): just a small white pop where the cut lands, gone in a blink.
      const [mx, my] = onMob(f, x, y);
      const cy = my - (f.h ?? 40) * 0.52;
      const k = (f.kind === 'tfhitbig' ? 1.4 : 1) * (f.crit ? 1.2 : 1);
      const q = clamp01(p / 0.35);
      if (q >= 1) return true;
      ctx.fillStyle = rgba(C.core, 0.9 * (1 - q));
      ctx.beginPath();
      ctx.arc(mx, cy, 6 * k * (1 - q * q), 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    case 'tfpoof':
      // (Remade 2026-12-14 as ink in water: render/thief-blow-fx.js.)
      drawThiefPoof(ctx, f, x, y, p);
      return true;
    case 'tfpoofold': {
      // A shadow stepping out of (or melting back into) the air: a soft round cloud of violet smoke
      // that blooms, rolls up a little and thins away; smaller as it goes.
      const k = f.small ? 0.7 : 1;
      glow(ctx, x, y, 18 * k, C.mid, 0.3 * (1 - smooth(p / 0.35)));
      ctx.save();
      ctx.globalAlpha *= 0.75;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + seed * 5;
        const d = (8 + 12 * easeOut(p / 0.5)) * k * (0.8 + 0.4 * rnd(seed, i));
        const r = (4.6 - 2 * smooth(p)) * k * (0.8 + 0.4 * rnd(seed, i + 5)) * easeOutBack(p / 0.16) * (1 - smooth((p - 0.25) / 0.6));
        shade(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75 - 8 * smooth(p), r);
      }
      ctx.restore();
      return true;
    }
    default:
      return false;
  }
}

// Twin Boomerang's daggers in flight (world/twinboom.js, 2026-12-05): her own dagger exactly as she
// holds it, whirling about its middle, with just a thin soft ribbon of lilac along the way it came.
// (Whirl Dance's thrown ones too, `small`: drawn smooth and unsnapped, growing in out of her hand
// (`grow`), a soft blur of their last turn behind them, shrinking as they fade (`fade`).)
export function drawTwinDagger(ctx, f, x, y, weapon) {
  const trail = f.trail ?? [];
  const fade = clamp01(f.fade ?? 0);
  ctx.save();
  ctx.globalAlpha *= 1 - fade;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (f.small && trail.length > 2) {
    // (A smooth ribbon through the trail, thinning to nothing at its tail.)
    for (let i = trail.length - 1; i > 1; i--) {
      const k = i / trail.length;
      const [ax, ay] = trail[i];
      const [bx, by] = trail[i - 1];
      const [cx, cy] = trail[i - 2];
      ctx.strokeStyle = rgba(C.mid, 0.34 * k * k);
      ctx.lineWidth = 0.6 + 2.6 * k;
      ctx.beginPath();
      ctx.moveTo(x + (ax + bx) / 2 - f.x, y + (ay + by) / 2 - f.y);
      ctx.quadraticCurveTo(x + bx - f.x, y + by - f.y, x + (bx + cx) / 2 - f.x, y + (by + cy) / 2 - f.y);
      ctx.stroke();
    }
  } else {
    for (let i = trail.length - 1; i > 0; i--) {
      const [ax, ay] = trail[i];
      const [bx, by] = trail[i - 1];
      const k = i / trail.length;
      ctx.strokeStyle = rgba(C.mid, 0.4 * k);
      ctx.lineWidth = 0.8 + 3.2 * k;
      ctx.beginPath();
      ctx.moveTo(x + ax - f.x, y + ay - f.y);
      ctx.lineTo(x + bx - f.x, y + by - f.y);
      ctx.stroke();
    }
  }
  const spr = weapon ? weaponSprite(weapon, 0) : null;
  if (spr) {
    const grow = f.small ? 0.55 + 0.45 * easeOutBack(f.grow ?? 1) : 1;
    const ws = weaponScale(weapon.type) * (f.small ? 0.6 * grow * (1 - 0.35 * fade) : 1);
    const at = [-(spr.grip[0] + 1) * ws, -(spr.grip[1] + 1) * ws, spr.cw * ws, spr.ch * ws];
    const blade = (spin, alpha) => {
      ctx.save();
      ctx.globalAlpha *= alpha;
      if (f.small) ctx.translate(x, y);
      else ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(spin);
      ctx.translate(-(at[0] + at[2] / 2), -(at[1] + at[3] / 2));
      ctx.drawImage(spr.canvas, ...at);
      ctx.restore();
    };
    ctx.imageSmoothingEnabled = Boolean(f.small);
    // (Its last moment's turn, softly, behind it.)
    if (f.small) {
      const way = (f.dir ?? 1) < 0 ? -1 : 1;
      blade((f.spin ?? 0) - way * 0.5, 0.16);
      blade((f.spin ?? 0) - way * 0.25, 0.3);
    }
    blade(f.spin ?? 0, 1);
  }
  ctx.restore();
}
