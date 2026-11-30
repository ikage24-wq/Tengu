// Effects made in Tengu Studio's effects editor (docs/studio.md, "Effects"): data (data/fx/<id>.js), layers on a
// timeline, each a soft shape of its own (a glow, a soft ring, sparkles, a screen flash) or one of the game's own
// effect shapes (render/fxkit.js: a star flash, a bloom, a smear, shards, puffs, sparks, ground spikes), growing,
// turning and fading by its own ease. A world effect { kind: 'made', id or data, x, y, t, dur, dir } is drawn here
// (render/effects.js). Cheap: gradients and a few paths a layer, no filters.
import { starFlash, bloom, shardRing, puff, crescent, crown, needle } from './fxkit.js';
import { MADE_FX } from '../data/fx/index.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, u) => a + (b - a) * u;
const rgba = (hex, a) => {
  const n = parseInt(String(hex).slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
// How a layer moves through its time: out (fast, then easing: most effects), smooth, linear, in, pop (a touch
// past and back).
export const FX_EASES = {
  out: (u) => 1 - (1 - u) ** 3,
  smooth: (u) => u * u * (3 - 2 * u),
  linear: (u) => u,
  in: (u) => u ** 3,
  pop: (u) => {
    const v = u - 1;
    return 1 + 2.4 * v ** 3 + 1.4 * v ** 2;
  },
};
export const FX_KINDS = ['glow', 'ring', 'sparkles', 'star', 'bloom', 'smear', 'shards', 'puffs', 'needles', 'spikes', 'flash', 'petals', 'bubbles', 'embers', 'motes', 'feathers'];
// A seeded random: each layer's scatter the same every time it plays.
function rng(seed) {
  let s = (Math.floor(seed * 9973) ^ 0x2c1b3c6d) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
// A sparkle: a soft four-pointed star with a white heart and a faint glow (sparkles, never specks).
function sparkle(ctx, x, y, r, rot, col, core) {
  if (r < 0.3) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.5);
  g.addColorStop(0, rgba(col, 0.45));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, TAU);
  ctx.fill();
  const star = (R, w) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      const d = i % 2 ? R * w : R;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = col;
  star(r, 0.26);
  ctx.fillStyle = core;
  star(r * 0.55, 0.3);
}

// The particles (petals, bubbles, embers, motes, feathers): each its own start, way out, size and spin from the
// layer's seed; they fly out to `spread1`, rise by `rise` (or fall by `fall`), sway by `sway`, and fade at the end.
function particles(ctx, L, u, cx, cy, s, dir, sq, col, core, draw) {
  const r = rng(L.seed ?? 1);
  const n = L.n ?? 8;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + (r() - 0.5) * 1.2;
    const delay = r() * (L.stagger ?? 0.3);
    const size = 0.65 + r() * 0.55;
    const ph = r() * TAU;
    const v = clamp01((u - delay) / (1 - delay));
    if (v <= 0) continue;
    const d = lerp(L.spread0 ?? 2, L.spread1 ?? 30, FX_EASES.out(v)) * (0.7 + r() * 0.5);
    const sway = Math.sin(v * TAU * (L.swayHz ?? 1.4) + ph) * (L.sway ?? 0);
    const px = cx + (Math.cos(ang) * d + sway) * dir;
    const py = cy + Math.sin(ang) * d * sq - (L.rise ?? 0) * v + (L.fall ?? 0) * v * v;
    const fade = v > 0.75 ? 1 - (v - 0.75) / 0.25 : 1;
    ctx.save();
    ctx.globalAlpha *= fade;
    draw(px, py, s * size, v, ph, i);
    ctx.restore();
  }
}
// A petal: a soft teardrop, turning over as it drifts (its width shows its turn).
function petal(ctx, x, y, r, turn, rot, col, core) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(Math.max(0.42, Math.abs(Math.cos(turn))), 1);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.9, -r * 0.5, r * 0.75, r * 0.7, 0, r);
  ctx.bezierCurveTo(-r * 0.75, r * 0.7, -r * 0.9, -r * 0.5, 0, -r);
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, core);
  g.addColorStop(1, col);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}
// A feather: a plain soft vane round a quill, rocking as it floats (never anything with legs).
function feather(ctx, x, y, r, rock, col, core) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rock);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.3);
  ctx.bezierCurveTo(r * 0.55, -r * 0.8, r * 0.5, r * 0.6, 0, r * 1.1);
  ctx.bezierCurveTo(-r * 0.5, r * 0.6, -r * 0.55, -r * 0.8, 0, -r * 1.3);
  ctx.fillStyle = col;
  ctx.fill();
  ctx.strokeStyle = rgba(core, 0.85);
  ctx.lineWidth = Math.max(0.5, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.1);
  ctx.lineTo(0, r * 1.35);
  ctx.stroke();
  ctx.restore();
}

// One layer at its progress u (0..1, eased), its anchor (x, y), facing `dir`.
function layer(ctx, L, u, x, y, dir) {
  const s = lerp(L.s0 ?? 10, L.s1 ?? L.s0 ?? 10, u);
  const a = clamp01(lerp(L.a0 ?? 1, L.a1 ?? 0, u));
  if (a <= 0.003 || s <= 0.05) return;
  const rot = lerp(L.r0 ?? 0, L.r1 ?? L.r0 ?? 0, u) * DEG * dir;
  const cx = x + (L.x ?? 0) * dir;
  const cy = y + (L.y ?? 0);
  const col = L.color ?? '#ffe9a8';
  const core = L.core ?? '#ffffff';
  const sq = L.squash ?? 1;
  ctx.save();
  ctx.globalAlpha *= a;
  if (L.add) ctx.globalCompositeOperation = 'lighter';
  switch (L.kind) {
    case 'glow': {
      ctx.translate(cx, cy);
      ctx.scale(1, sq);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
      g.addColorStop(0, rgba(core, 0.9));
      g.addColorStop(0.28, rgba(col, 0.65));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, TAU);
      ctx.fill();
      break;
    }
    case 'ring': {
      // (a soft ring that thins as it grows)
      const th = Math.max(0.6, (L.thick ?? 6) * (1 - 0.65 * u));
      ctx.translate(cx, cy);
      ctx.scale(1, sq);
      const g = ctx.createRadialGradient(0, 0, Math.max(0, s - th), 0, 0, s + th);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.45, rgba(col, 0.9));
      g.addColorStop(0.55, rgba(core, 0.75));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s + th, 0, TAU);
      ctx.fill();
      break;
    }
    case 'sparkles': {
      const r = rng(L.seed ?? 1);
      const n = L.n ?? 8;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + (r() - 0.5) * 1.1;
        const delay = r() * 0.35;
        const size = 0.6 + r() * 0.6;
        const v = clamp01((u - delay) / (1 - delay));
        if (v <= 0) continue;
        const d = lerp(L.spread0 ?? 2, L.spread1 ?? 36, FX_EASES.out(v));
        const tw = 0.65 + 0.35 * Math.sin((v * 6 + i) * 2.3);
        sparkle(ctx, cx + Math.cos(ang) * d * dir, cy + Math.sin(ang) * d * sq - (L.rise ?? 0) * v, s * size * tw * (1 - v * 0.45), rot + i * 0.7, col, core);
      }
      break;
    }
    case 'star':
      starFlash(ctx, cx, cy, s, L.n ?? 6, rot, col, core);
      break;
    case 'bloom':
      bloom(ctx, cx, cy, s, L.n ?? 6, rot, col, core, 1 + u * (L.open ?? 0.6));
      break;
    case 'smear': {
      // (an arc swept from one angle to the other; faced the other way, mirrored)
      const m = (deg) => (dir > 0 ? deg : 180 - deg) * DEG + rot;
      const from = L.from ?? -70;
      const to = lerp(from, L.to ?? 70, clamp01(u * 1.6));
      crescent(ctx, cx, cy, s, m(from), m(to), L.thick ?? s * 0.35, col, core);
      break;
    }
    case 'shards':
      shardRing(ctx, cx, cy, s, Math.max(0.8, (L.thick ?? 4) * (1 - 0.6 * u)), L.n ?? 9, L.seed ?? 1, rot, col);
      break;
    case 'puffs': {
      const r = rng(L.seed ?? 1);
      const n = L.n ?? 5;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + (r() - 0.5);
        const d = lerp(L.spread0 ?? 2, L.spread1 ?? 24, u) * (0.6 + r() * 0.5);
        puff(ctx, cx + Math.cos(ang) * d * dir, cy + Math.sin(ang) * d * sq - (L.rise ?? 0) * u, s * (0.7 + r() * 0.5), col, core, u * 0.85, (L.seed ?? 1) + i);
      }
      break;
    }
    case 'needles': {
      const r = rng(L.seed ?? 1);
      const n = L.n ?? 7;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + (r() - 0.5) * 0.6 + rot;
        const d = lerp(L.spread0 ?? 4, L.spread1 ?? 34, u) * (0.7 + r() * 0.4);
        needle(ctx, cx + Math.cos(ang) * d * dir, cy + Math.sin(ang) * d * sq, dir > 0 ? ang : Math.PI - ang, s * (1 - u * 0.6), Math.max(0.6, (L.thick ?? 2.2) * (1 - u * 0.5)), col, core);
      }
      break;
    }
    case 'spikes':
      crown(ctx, cx, cy, s, L.w ?? s * 0.9, L.n ?? 5, col, core);
      break;
    case 'petals':
      particles(ctx, L, u, cx, cy, s, dir, sq, col, core, (px, py, r, v, ph) => petal(ctx, px, py, r, ph + v * TAU * (L.spin ?? 1.5), ph + v * (L.spin ?? 1.5), col, core));
      break;
    case 'bubbles':
      particles(ctx, L, u, cx, cy, s, dir, sq, col, core, (px, py, r, v) => {
        // (a clear round bubble: a soft rim, a light inside, a shine; it swells a little before it pops)
        const R = r * (1 + (v > 0.85 ? (v - 0.85) * 2 : 0));
        const g = ctx.createRadialGradient(px, py, R * 0.55, px, py, R);
        g.addColorStop(0, rgba(col, 0.12));
        g.addColorStop(0.8, rgba(col, 0.45));
        g.addColorStop(1, rgba(col, 0.9));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, R, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(core, 0.9);
        ctx.beginPath();
        ctx.ellipse(px - R * 0.35, py - R * 0.4, R * 0.28, R * 0.18, -0.6, 0, TAU);
        ctx.fill();
      });
      break;
    case 'embers':
      particles(ctx, L, u, cx, cy, s, dir, sq, col, core, (px, py, r, v, ph) => {
        // (a warm glowing spark that flickers as it rises: a soft glow, a hot little diamond)
        const fl = 0.7 + 0.3 * Math.sin(v * 40 + ph * 3);
        const g = ctx.createRadialGradient(px, py, 0, px, py, r * 2.2);
        g.addColorStop(0, rgba(col, 0.55 * fl));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r * 2.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.moveTo(px, py - r * fl);
        ctx.lineTo(px + r * 0.5, py);
        ctx.lineTo(px, py + r * fl);
        ctx.lineTo(px - r * 0.5, py);
        ctx.closePath();
        ctx.fill();
      });
      break;
    case 'motes':
      particles(ctx, L, u, cx, cy, s, dir, sq, col, core, (px, py, r, v, ph) => {
        // (dust in the light: soft round glows, slowly breathing)
        const k = 0.6 + 0.4 * Math.sin(v * 9 + ph);
        const g = ctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, rgba(core, 0.85 * k));
        g.addColorStop(0.45, rgba(col, 0.5 * k));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fill();
      });
      break;
    case 'feathers':
      particles(ctx, L, u, cx, cy, s, dir, sq, col, core, (px, py, r, v, ph) => feather(ctx, px, py, r, Math.sin(v * TAU * 1.2 + ph) * 0.7, col, core));
      break;
    case 'flash':
      // (the whole view lit for a moment: around the anchor, as far as any view reaches)
      ctx.fillStyle = col;
      ctx.fillRect(cx - 1400, cy - 900, 2800, 1800);
      break;
    default:
      break;
  }
  ctx.restore();
}

// Draws a made effect at (x, y) (the world effect's place on screen) at its own time f.t.
export function drawMadeFx(ctx, f, x, y) {
  const data = f.data ?? MADE_FX[f.id];
  if (!data) return;
  const T = f.t ?? 0;
  const dir = (f.dir ?? 1) < 0 ? -1 : 1;
  for (const L of data.layers ?? []) {
    if (L.hidden) continue;
    const t0 = L.t0 ?? 0;
    const t1 = Math.max(t0 + 0.01, L.t1 ?? data.dur ?? 1);
    if (T < t0 || T > t1) continue;
    const u = (FX_EASES[L.ease] ?? FX_EASES.out)(clamp01((T - t0) / (t1 - t0)));
    layer(ctx, L, u, x, y, dir);
  }
}
