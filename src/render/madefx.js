// Effects made in Tengu Studio's effects editor (docs/studio.md, "Effects"): data (data/fx/<id>.js), layers on a
// timeline, each a soft shape of its own (a glow, a soft ring, sparkles, a screen flash) or one of the game's own
// effect shapes (render/fxkit.js: a star flash, a bloom, a smear, shards, puffs, sparks, ground spikes), growing,
// turning and fading by its own ease. A world effect { kind: 'made', id or data, x, y, t, dur, dir } is drawn here
// (render/effects.js). Cheap: gradients and a few paths a layer, no filters.
import { starFlash, bloom, shardRing, puff, crescent, crown, needle, deep, dusk, inked } from './fxkit.js';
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
export const FX_KINDS = ['glow', 'ring', 'sparkles', 'star', 'bloom', 'smear', 'shards', 'puffs', 'needles', 'spikes', 'flash', 'petals', 'bubbles', 'embers', 'motes', 'feathers',
  // (the art library's kinds, 2026-11-30: drawn at the end of this file)
  'glyph', 'icons', 'emit', 'drift', 'orbit', 'trail', 'comet', 'bolt', 'beam', 'slash', 'thrust', 'streaks', 'ribbon', 'rune', 'ripples', 'chomp', 'swirl', 'dome', 'halo', 'wisps', 'rays', 'text'];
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

// One layer at its progress u (0..1, eased), its anchor (x, y), facing `dir` (p: its progress before easing).
function layer(ctx, L, u, x, y, dir, p = u) {
  const s = lerp(L.s0 ?? 10, L.s1 ?? L.s0 ?? 10, u);
  let a = clamp01(lerp(L.a0 ?? 1, L.a1 ?? 0, u));
  // (the library's soft entrance and exit: `fadeIn` / `fadeOut` shares of the layer's own time, whatever its ease)
  if (L.fadeIn || L.fadeOut) a *= Math.min(L.fadeIn ? smooth01(p / L.fadeIn) : 1, L.fadeOut ? smooth01((1 - p) / L.fadeOut) : 1);
  if (a <= 0.003 || s <= 0.05) return;
  const rot = lerp(L.r0 ?? 0, L.r1 ?? L.r0 ?? 0, u) * DEG * dir;
  let cx = x + (L.x ?? 0) * dir;
  let cy = y + (L.y ?? 0);
  // (a layer that travels: `dx`, `dy` over its time, lobbed `lob` high, done by `go` of its time; a trail lays its
  // own path; layers without them stay put, as every effect before the library did)
  if ((L.dx || L.dy || L.lob) && L.kind !== 'trail') {
    const k = (FX_EASES[L.tease] ?? FX_EASES.linear)(clamp01(p / (L.go ?? 1)));
    cx += (L.dx ?? 0) * k * dir;
    cy += (L.dy ?? 0) * k - (L.lob ?? 0) * 4 * k * (1 - k);
  }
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
    default: {
      const draw = LIB_KINDS[L.kind];
      if (draw) draw(ctx, L, { u, p, cx, cy, s, rot, dir, sq, col, core, ink: inked(ctx) });
      break;
    }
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
    const p = clamp01((T - t0) / (t1 - t0));
    const u = (FX_EASES[L.ease] ?? FX_EASES.out)(p);
    layer(ctx, L, u, x, y, dir, p);
  }
}

// =====================================================================================================================
// The art library's kinds (docs/library.md "Effects", 2026-11-30). Additions only: every kind above draws exactly as
// it did. A set of cute icons (hearts, notes, stars, drops, flakes, flames, leaves, coins, gems...) and the kinds that
// carry them (one popping glyph, a burst of icons, a looping emitter, a drifting field for weather, an orbit, a
// trail), and the shapes the painter lacked: comets, lightning bolts, beams, weapon slashes and jabs, streaks (rain,
// sleet, wind), ribbons (aurora), magic circles, ripples, a chomp, a swirl, a shield bubble, a breathing halo, mist,
// light shafts, words. Soft ink in each shape's own deeper colour (fxkit deep()), on the full-size canvas only, as the
// game's own effects do. Seeded, never an unseeded random. Loops: whatever repeats inside a layer goes round a whole number of
// times (`cycles`, `spin`, `swayK`...), so a looping effect's last frame meets its first.
// =====================================================================================================================
const frac = (v) => v - Math.floor(v);
const TEXT_WIDTHS = new Map();
const smooth01 = (v) => FX_EASES.smooth(clamp01(v));
const pick = (v, i) => (Array.isArray(v) ? v[i % v.length] : v);
// A particle's life (0..1) as its alpha: popped in, held, faded out.
const lifeAlpha = (a, fin, fout) => (a < fin ? smooth01(a / fin) : a > 1 - fout ? smooth01((1 - a) / fout) : 1);
// A turning coin or confetti: its width as it turns (never quite edge-on).
const flipOf = (ang) => {
  const c = Math.cos(ang);
  return (c < 0 ? -1 : 1) * Math.max(0.16, Math.abs(c));
};
const oval = (ctx, x, y, rx, ry, rot = 0) => {
  ctx.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
};
const disc = (ctx, x, y, r) => {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, TAU);
};
function roundRect(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}
const starPath = (ctx, n, R, r0, rot = -Math.PI / 2) => {
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const d = i % 2 ? r0 : R;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
};
const heartPath = (ctx, r, ox = 0, oy = 0) => {
  ctx.moveTo(ox, oy + r * 0.9);
  ctx.bezierCurveTo(ox - r * 1.3, oy, ox - r * 0.75, oy - r * 1.1, ox, oy - r * 0.45);
  ctx.bezierCurveTo(ox + r * 0.75, oy - r * 1.1, ox + r * 1.3, oy, ox, oy + r * 0.9);
  ctx.closePath();
};
// Fills the path just built over a soft ink rim (its own deeper colour); `rule` 'evenodd' for a hole.
function inkFill(ctx, col, ink, r, rule) {
  if (ink) {
    ctx.strokeStyle = deep(col);
    ctx.lineWidth = Math.max(1, r * 0.2);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.fillStyle = col;
  if (rule) ctx.fill(rule);
  else ctx.fill();
}
// The same with its corners rounded off (a star's points, an arrow's): stroked round in its colour, then filled.
function roundFill(ctx, col, ink, lw, rule) {
  ctx.lineJoin = 'round';
  if (ink) {
    ctx.strokeStyle = deep(col);
    ctx.lineWidth = lw + 1.6;
    ctx.stroke();
  }
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.fillStyle = col;
  if (rule) ctx.fill(rule);
  else ctx.fill();
}
// A stroked shape (a snowflake's arms, a Z, a swirl, a tick): ink under, colour over, round ends.
function inkLine(ctx, col, ink, lw) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (ink) {
    ctx.strokeStyle = deep(col);
    ctx.lineWidth = lw + 1.5;
    ctx.stroke();
  }
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.stroke();
}
// A little shine (the gloss on a heart, a coin, a bubble).
function shine(ctx, x, y, rx, ry, core, a = 0.85, rot = -0.6) {
  if (rx < 0.35) return;
  ctx.fillStyle = rgba(core, a);
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fill();
}
// A soft round glow (a light, a mote, a comet's head).
function softDot(ctx, x, y, R, col, core, a = 1) {
  if (R < 0.3) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, rgba(core, 0.95 * a));
  g.addColorStop(0.3, rgba(col, 0.6 * a));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, TAU);
  ctx.fill();
}

// The icons: each drawn round the origin within about r, in `col`, lit by `core`, with a second colour `alt` where it
// has one (a flower's heart, a hilt, a wrapper, sand), `turn` (0..1) for what moves inside (a clock's hands, a petal's
// turn). Round, chubby and soft; nothing with eyes, legs or teeth but the chomp's.
const ICONS = {
  sparkle: (ctx, r, col, core) => sparkle(ctx, 0, 0, r, 0, col, core),
  mote: (ctx, r, col, core) => softDot(ctx, 0, 0, r, col, core, 0.9),
  firefly: (ctx, r, col, core) => {
    softDot(ctx, 0, 0, r * 2.2, col, core, 0.75);
    ctx.fillStyle = rgba(core, 0.95);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, TAU);
    ctx.fill();
  },
  ember: (ctx, r, col, core) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2);
    g.addColorStop(0, rgba(col, 0.55));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.55, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.55, 0);
    ctx.closePath();
    ctx.fill();
  },
  petal: (ctx, r, col, core, ink, turn) => petal(ctx, 0, 0, r, turn * TAU, 0, col, core),
  feather: (ctx, r, col, core) => feather(ctx, 0, 0, r, 0, col, core),
  heart: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    heartPath(ctx, r);
    inkFill(ctx, col, ink, r * 0.8);
    shine(ctx, -r * 0.42, -r * 0.38, r * 0.22, r * 0.14, core);
  },
  star: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    starPath(ctx, 5, r * 0.84, r * 0.42);
    roundFill(ctx, col, ink, r * 0.3);
    shine(ctx, -r * 0.16, -r * 0.26, r * 0.15, r * 0.09, core);
  },
  twinkle: (ctx, r, col, core, ink) => {
    // (a fuller four-pointed glint than a sparkle: holy light, a rare thing's shine)
    ctx.beginPath();
    starPath(ctx, 4, r, r * 0.34);
    roundFill(ctx, col, ink, r * 0.12);
    ctx.fillStyle = core;
    ctx.beginPath();
    starPath(ctx, 4, r * 0.55, r * 0.2);
    ctx.fill();
  },
  note: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    oval(ctx, -r * 0.3, r * 0.52, r * 0.44, r * 0.32, -0.45);
    ctx.rect(0, -r * 0.95, r * 0.2, r * 1.45);
    ctx.moveTo(r * 0.2, -r * 0.95);
    ctx.bezierCurveTo(r * 0.55, -r * 0.72, r * 0.8, -r * 0.45, r * 0.58, -r * 0.05);
    ctx.bezierCurveTo(r * 0.58, -r * 0.38, r * 0.42, -r * 0.5, r * 0.2, -r * 0.55);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.7);
    shine(ctx, -r * 0.42, r * 0.42, r * 0.14, r * 0.08, core);
  },
  notes: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    oval(ctx, -r * 0.52, r * 0.62, r * 0.34, r * 0.25, -0.45);
    oval(ctx, r * 0.5, r * 0.42, r * 0.34, r * 0.25, -0.45);
    ctx.rect(-r * 0.3, -r * 0.6, r * 0.16, r * 1.2);
    ctx.rect(r * 0.72, -r * 0.8, r * 0.16, r * 1.2);
    ctx.moveTo(-r * 0.3, -r * 0.6);
    ctx.lineTo(r * 0.88, -r * 0.8);
    ctx.lineTo(r * 0.88, -r * 0.52);
    ctx.lineTo(-r * 0.3, -r * 0.32);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.6);
  },
  drop: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.3, -r * 0.5, r * 0.8, -r * 0.05, r * 0.8, r * 0.3);
    ctx.bezierCurveTo(r * 0.8, r * 0.78, r * 0.42, r, 0, r);
    ctx.bezierCurveTo(-r * 0.42, r, -r * 0.8, r * 0.78, -r * 0.8, r * 0.3);
    ctx.bezierCurveTo(-r * 0.8, -r * 0.05, -r * 0.3, -r * 0.5, 0, -r);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.8);
    shine(ctx, -r * 0.34, r * 0.18, r * 0.12, r * 0.24, core, 0.85, 0.3);
  },
  flake: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      ctx.moveTo(0, 0);
      ctx.lineTo(c * r, s * r);
      if (r > 4.5) {
        for (const t of [-0.8, 0.8]) {
          ctx.moveTo(c * r * 0.52, s * r * 0.52);
          ctx.lineTo(c * r * 0.52 + Math.cos(a + t) * r * 0.32, s * r * 0.52 + Math.sin(a + t) * r * 0.32);
        }
      }
    }
    inkLine(ctx, col, ink, Math.max(0.9, r * 0.2));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, TAU);
    ctx.fill();
  },
  crystal: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.42, -r * 0.55);
    ctx.lineTo(r * 0.42, r * 0.6);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.42, r * 0.6);
    ctx.lineTo(-r * 0.42, -r * 0.55);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.1);
    ctx.fillStyle = rgba(core, 0.5);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(-r * 0.42, -r * 0.55);
    ctx.lineTo(-r * 0.42, r * 0.6);
    ctx.lineTo(0, r);
    ctx.closePath();
    ctx.fill();
    shine(ctx, -r * 0.2, -r * 0.35, r * 0.06, r * 0.26, core, 0.9, 0);
  },
  flame: (ctx, r, col, core, ink) => {
    const body = (k, oy) => {
      ctx.beginPath();
      ctx.moveTo(0, oy + r * 0.95 * k);
      ctx.bezierCurveTo(-r * 0.78 * k, oy + r * 0.95 * k, -r * 0.92 * k, oy + r * 0.2 * k, -r * 0.5 * k, oy - r * 0.25 * k);
      ctx.bezierCurveTo(-r * 0.28 * k, oy - r * 0.48 * k, -r * 0.06 * k, oy - r * 0.62 * k, r * 0.06 * k, oy - r * 1.05 * k);
      ctx.bezierCurveTo(r * 0.3 * k, oy - r * 0.6 * k, r * 0.86 * k, oy - r * 0.22 * k, r * 0.8 * k, oy + r * 0.3 * k);
      ctx.bezierCurveTo(r * 0.74 * k, oy + r * 0.76 * k, r * 0.42 * k, oy + r * 0.95 * k, 0, oy + r * 0.95 * k);
      ctx.closePath();
    };
    body(1, 0);
    inkFill(ctx, col, ink, r * 0.8);
    body(0.5, r * 0.42);
    ctx.fillStyle = core;
    ctx.fill();
  },
  leaf: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.bezierCurveTo(-r * 0.5, -r * 0.72, r * 0.45, -r * 0.62, r, 0);
    ctx.bezierCurveTo(r * 0.45, r * 0.62, -r * 0.5, r * 0.72, -r, 0);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.7);
    if (r > 2.5) {
      ctx.strokeStyle = rgba(core, 0.7);
      ctx.lineWidth = Math.max(0.6, r * 0.1);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, 0);
      ctx.quadraticCurveTo(0, -r * 0.1, r * 0.7, 0);
      ctx.stroke();
    }
  },
  flower: (ctx, r, col, core, ink, turn, alt) => {
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 5;
      disc(ctx, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.44);
    }
    inkFill(ctx, col, ink, r * 0.7);
    ctx.fillStyle = alt;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32, 0, TAU);
    ctx.fill();
    shine(ctx, -r * 0.1, -r * 0.12, r * 0.1, r * 0.06, core);
  },
  coin: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    disc(ctx, 0, 0, r);
    inkFill(ctx, col, ink, r * 0.8);
    ctx.strokeStyle = dusk(col);
    ctx.lineWidth = Math.max(0.6, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.7, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = rgba(core, 0.85);
    ctx.beginPath();
    starPath(ctx, 5, r * 0.42, r * 0.2);
    ctx.fill();
    shine(ctx, -r * 0.48, -r * 0.42, r * 0.18, r * 0.1, core);
  },
  gem: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.62);
    ctx.lineTo(r * 0.5, -r * 0.62);
    ctx.lineTo(r * 0.95, -r * 0.12);
    ctx.lineTo(0, r * 0.95);
    ctx.lineTo(-r * 0.95, -r * 0.12);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.12);
    ctx.fillStyle = rgba(core, 0.55);
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.62);
    ctx.lineTo(r * 0.5, -r * 0.62);
    ctx.lineTo(r * 0.3, -r * 0.12);
    ctx.lineTo(-r * 0.3, -r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(core, 0.25);
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, -r * 0.12);
    ctx.lineTo(-r * 0.3, -r * 0.12);
    ctx.lineTo(0, r * 0.95);
    ctx.closePath();
    ctx.fill();
    shine(ctx, -r * 0.22, -r * 0.42, r * 0.14, r * 0.07, core, 0.95, -0.3);
  },
  zz: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, -r * 0.6);
    ctx.lineTo(r * 0.58, -r * 0.6);
    ctx.lineTo(-r * 0.58, r * 0.6);
    ctx.lineTo(r * 0.58, r * 0.6);
    inkLine(ctx, col, ink, Math.max(1.1, r * 0.34));
  },
  swirl: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const a = t * TAU * 1.2;
      const d = r * (0.1 + 0.9 * t);
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    inkLine(ctx, col, ink, Math.max(1, r * 0.24));
  },
  question: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.arc(0, -r * 0.36, r * 0.44, Math.PI * 1.02, Math.PI * 2.32);
    ctx.lineTo(0, r * 0.28);
    inkLine(ctx, col, ink, Math.max(1, r * 0.28));
    ctx.beginPath();
    disc(ctx, 0, r * 0.78, r * 0.19);
    inkFill(ctx, col, ink, r * 0.5);
  },
  exclaim: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.82);
    ctx.quadraticCurveTo(0, -r * 1.08, r * 0.3, -r * 0.82);
    ctx.lineTo(r * 0.14, r * 0.3);
    ctx.quadraticCurveTo(0, r * 0.42, -r * 0.14, r * 0.3);
    ctx.closePath();
    disc(ctx, 0, r * 0.76, r * 0.2);
    inkFill(ctx, col, ink, r * 0.6);
    shine(ctx, -r * 0.1, -r * 0.6, r * 0.06, r * 0.18, core, 0.85, 0.1);
  },
  check: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, 0);
    ctx.lineTo(-r * 0.2, r * 0.52);
    ctx.lineTo(r * 0.74, -r * 0.58);
    inkLine(ctx, col, ink, Math.max(1.1, r * 0.36));
  },
  cross: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.6);
    ctx.lineTo(r * 0.6, r * 0.6);
    ctx.moveTo(r * 0.6, -r * 0.6);
    ctx.lineTo(-r * 0.6, r * 0.6);
    inkLine(ctx, col, ink, Math.max(1.1, r * 0.32));
  },
  plus: (ctx, r, col, core, ink) => {
    const a = r * 0.32;
    const b = r * 0.88;
    ctx.beginPath();
    ctx.moveTo(-a, -b);
    ctx.lineTo(a, -b);
    ctx.lineTo(a, -a);
    ctx.lineTo(b, -a);
    ctx.lineTo(b, a);
    ctx.lineTo(a, a);
    ctx.lineTo(a, b);
    ctx.lineTo(-a, b);
    ctx.lineTo(-a, a);
    ctx.lineTo(-b, a);
    ctx.lineTo(-b, -a);
    ctx.lineTo(-a, -a);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.22);
    shine(ctx, -r * 0.1, -r * 0.5, r * 0.07, r * 0.2, core, 0.8, 0);
  },
  up: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.78, -r * 0.1);
    ctx.lineTo(r * 0.3, -r * 0.1);
    ctx.lineTo(r * 0.3, r * 0.88);
    ctx.lineTo(-r * 0.3, r * 0.88);
    ctx.lineTo(-r * 0.3, -r * 0.1);
    ctx.lineTo(-r * 0.78, -r * 0.1);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.2);
    shine(ctx, -r * 0.12, r * 0.3, r * 0.06, r * 0.32, core, 0.75, 0);
  },
  down: (ctx, r, col, core, ink) => {
    ctx.rotate(Math.PI);
    ICONS.up(ctx, r, col, core, ink);
  },
  zap: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(r * 0.3, -r);
    ctx.lineTo(-r * 0.55, r * 0.12);
    ctx.lineTo(-r * 0.02, r * 0.12);
    ctx.lineTo(-r * 0.3, r);
    ctx.lineTo(r * 0.62, -r * 0.22);
    ctx.lineTo(r * 0.06, -r * 0.22);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.14);
    shine(ctx, r * 0.02, -r * 0.5, r * 0.06, r * 0.2, core, 0.85, 0.5);
  },
  shield: (ctx, r, col, core, ink, turn, alt) => {
    const path = (k) => {
      ctx.moveTo(0, -r * 0.95 * k);
      ctx.bezierCurveTo(r * 0.35 * k, -r * 0.72 * k, r * 0.68 * k, -r * 0.8 * k, r * 0.86 * k, -r * 0.82 * k);
      ctx.bezierCurveTo(r * 0.92 * k, -r * 0.05 * k, r * 0.66 * k, r * 0.62 * k, 0, r * k);
      ctx.bezierCurveTo(-r * 0.66 * k, r * 0.62 * k, -r * 0.92 * k, -r * 0.05 * k, -r * 0.86 * k, -r * 0.82 * k);
      ctx.bezierCurveTo(-r * 0.68 * k, -r * 0.8 * k, -r * 0.35 * k, -r * 0.72 * k, 0, -r * 0.95 * k);
      ctx.closePath();
    };
    ctx.beginPath();
    path(1);
    inkFill(ctx, col, ink, r * 0.8);
    ctx.strokeStyle = rgba(core, 0.7);
    ctx.lineWidth = Math.max(0.6, r * 0.09);
    ctx.beginPath();
    path(0.72);
    ctx.stroke();
    ctx.fillStyle = alt;
    ctx.beginPath();
    heartPath(ctx, r * 0.3, 0, -r * 0.08);
    ctx.fill();
  },
  sword: (ctx, r, col, core, ink, turn, alt) => {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.2, -r * 0.74);
    ctx.lineTo(r * 0.2, r * 0.28);
    ctx.lineTo(-r * 0.2, r * 0.28);
    ctx.lineTo(-r * 0.2, -r * 0.74);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.08);
    ctx.beginPath();
    ctx.rect(-r * 0.55, r * 0.26, r * 1.1, r * 0.18);
    ctx.rect(-r * 0.12, r * 0.44, r * 0.24, r * 0.34);
    disc(ctx, 0, r * 0.86, r * 0.14);
    roundFill(ctx, alt, ink, r * 0.08);
    ctx.strokeStyle = rgba(core, 0.85);
    ctx.lineWidth = Math.max(0.5, r * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.06, -r * 0.7);
    ctx.lineTo(-r * 0.06, r * 0.18);
    ctx.stroke();
  },
  wing: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, r * 0.35);
    ctx.bezierCurveTo(-r * 0.7, -r * 0.6, r * 0.2, -r, r * 0.95, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.78, -r * 0.32, r * 0.52, -r * 0.2);
    ctx.quadraticCurveTo(r * 0.55, r * 0.15, r * 0.14, r * 0.16);
    ctx.quadraticCurveTo(r * 0.06, r * 0.52, -r * 0.3, r * 0.5);
    ctx.quadraticCurveTo(-r * 0.62, r * 0.76, -r * 0.9, r * 0.35);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.7);
    ctx.strokeStyle = rgba(core, 0.75);
    ctx.lineWidth = Math.max(0.5, r * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.2);
    ctx.quadraticCurveTo(-r * 0.1, -r * 0.35, r * 0.6, -r * 0.62);
    ctx.moveTo(-r * 0.4, r * 0.38);
    ctx.quadraticCurveTo(0, 0, r * 0.4, -r * 0.08);
    ctx.stroke();
  },
  moon: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(r * 0.25, -r * 0.95);
    ctx.bezierCurveTo(-r * 1.2, -r * 0.85, -r * 1.05, r * 1.15, r * 0.5, r * 0.82);
    ctx.bezierCurveTo(-r * 0.4, r * 0.55, -r * 0.42, -r * 0.6, r * 0.25, -r * 0.95);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.8);
    shine(ctx, -r * 0.55, -r * 0.15, r * 0.08, r * 0.22, core, 0.8, 0.3);
  },
  clock: (ctx, r, col, core, ink, turn) => {
    ctx.beginPath();
    disc(ctx, 0, 0, r);
    inkFill(ctx, col, ink, r * 0.8);
    ctx.fillStyle = rgba(core, 0.92);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = dusk(col);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.6, r * 0.11);
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
      ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
    }
    const m = -Math.PI / 2 + turn * TAU;
    const hh = -Math.PI / 2 + 1.9 + (turn * TAU) / 12;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(m) * r * 0.5, Math.sin(m) * r * 0.5);
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(hh) * r * 0.32, Math.sin(hh) * r * 0.32);
    ctx.stroke();
  },
  hourglass: (ctx, r, col, core, ink, turn, alt) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.78);
    ctx.lineTo(r * 0.55, -r * 0.78);
    ctx.quadraticCurveTo(r * 0.55, -r * 0.15, r * 0.1, 0);
    ctx.quadraticCurveTo(r * 0.55, r * 0.15, r * 0.55, r * 0.78);
    ctx.lineTo(-r * 0.55, r * 0.78);
    ctx.quadraticCurveTo(-r * 0.55, r * 0.15, -r * 0.1, 0);
    ctx.quadraticCurveTo(-r * 0.55, -r * 0.15, -r * 0.55, -r * 0.78);
    ctx.closePath();
    if (ink) {
      ctx.strokeStyle = deep(col);
      ctx.lineWidth = Math.max(1, r * 0.16);
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.fillStyle = rgba(core, 0.9);
    ctx.fill();
    ctx.fillStyle = alt === core ? col : alt;
    ctx.beginPath();
    ctx.moveTo(-r * 0.32, -r * 0.42);
    ctx.lineTo(r * 0.32, -r * 0.42);
    ctx.lineTo(0, -r * 0.06);
    ctx.closePath();
    ctx.moveTo(-r * 0.46, r * 0.72);
    ctx.quadraticCurveTo(0, r * 0.18, r * 0.46, r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    roundRect(ctx, -r * 0.72, -r * 0.98, r * 1.44, r * 0.24, r * 0.1);
    roundRect(ctx, -r * 0.72, r * 0.74, r * 1.44, r * 0.24, r * 0.1);
    inkFill(ctx, col, ink, r * 0.5);
  },
  gear: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = ((i - 0.5) / 32) * TAU;
      const d = i % 4 < 2 ? r : r * 0.74;
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.closePath();
    disc(ctx, 0, 0, r * 0.28);
    roundFill(ctx, col, ink, r * 0.12, 'evenodd');
    ctx.strokeStyle = rgba(core, 0.65);
    ctx.lineWidth = Math.max(0.5, r * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, Math.PI * 0.9, Math.PI * 1.6);
    ctx.stroke();
  },
  candy: (ctx, r, col, core, ink, turn, alt) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, 0);
    ctx.lineTo(-r, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.84, 0, -r, r * 0.46);
    ctx.closePath();
    ctx.moveTo(r * 0.42, 0);
    ctx.lineTo(r, r * 0.46);
    ctx.quadraticCurveTo(r * 0.84, 0, r, -r * 0.46);
    ctx.closePath();
    roundFill(ctx, alt, ink, r * 0.12);
    ctx.beginPath();
    disc(ctx, 0, 0, r * 0.56);
    inkFill(ctx, col, ink, r * 0.7);
    ctx.strokeStyle = rgba(core, 0.9);
    ctx.lineWidth = Math.max(0.6, r * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, -2.5, 0.8);
    ctx.stroke();
  },
  rock: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, r * 0.32);
    ctx.lineTo(-r * 0.62, -r * 0.52);
    ctx.lineTo(r * 0.05, -r * 0.86);
    ctx.lineTo(r * 0.78, -r * 0.42);
    ctx.lineTo(r * 0.88, r * 0.3);
    ctx.lineTo(r * 0.28, r * 0.8);
    ctx.lineTo(-r * 0.48, r * 0.72);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.3);
    ctx.fillStyle = rgba(core, 0.42);
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.42);
    ctx.lineTo(r * 0.04, -r * 0.72);
    ctx.lineTo(r * 0.14, -r * 0.18);
    ctx.lineTo(-r * 0.42, r * 0.06);
    ctx.closePath();
    ctx.fill();
  },
  orb: (ctx, r, col, core, ink) => {
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.08, 0, 0, r);
    g.addColorStop(0, core);
    g.addColorStop(0.55, col);
    g.addColorStop(1, dusk(col));
    ctx.beginPath();
    disc(ctx, 0, 0, r);
    if (ink) {
      ctx.strokeStyle = deep(col);
      ctx.lineWidth = Math.max(1, r * 0.16);
      ctx.stroke();
    }
    ctx.fillStyle = g;
    ctx.fill();
    shine(ctx, -r * 0.36, -r * 0.42, r * 0.22, r * 0.13, core);
  },
  bubble: (ctx, r, col, core) => {
    const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
    g.addColorStop(0, rgba(col, 0.12));
    g.addColorStop(0.8, rgba(col, 0.45));
    g.addColorStop(1, rgba(col, 0.9));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    shine(ctx, -r * 0.35, -r * 0.4, r * 0.28, r * 0.18, core, 0.9);
  },
  cloud: (ctx, r, col, core, ink) => {
    // (a dust puff: a shaded lump, a lit lump up-left of it, soft ink round it, so it reads on any ground)
    const lump = (k, ox, oy) => {
      ctx.beginPath();
      disc(ctx, ox - r * 0.45 * k, oy + r * 0.12 * k, r * 0.55 * k);
      disc(ctx, ox + r * 0.42 * k, oy + r * 0.14 * k, r * 0.5 * k);
      disc(ctx, ox, oy - r * 0.22 * k, r * 0.64 * k);
    };
    lump(1, 0, 0);
    inkFill(ctx, col, ink, r * 0.55);
    lump(0.78, -r * 0.1, -r * 0.12);
    ctx.fillStyle = core;
    ctx.fill();
  },
  mist: (ctx, r, col, core) => {
    // (a soft cloud of steam or smoke: no ink, its edge melting away)
    const g = ctx.createRadialGradient(-r * 0.2, -r * 0.4, r * 0.1, 0, 0, r * 1.15);
    g.addColorStop(0, rgba(core, 0.95));
    g.addColorStop(0.55, rgba(col, 0.8));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    disc(ctx, -r * 0.45, r * 0.12, r * 0.55);
    disc(ctx, r * 0.42, r * 0.14, r * 0.5);
    disc(ctx, 0, -r * 0.22, r * 0.64);
    ctx.fill();
  },
  splash: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.3);
    ctx.quadraticCurveTo(-r * 0.86, -r * 0.35, -r * 0.7, -r * 0.62);
    ctx.quadraticCurveTo(-r * 0.56, -r * 0.14, -r * 0.3, -r * 0.08);
    ctx.quadraticCurveTo(-r * 0.16, -r * 0.78, 0, -r * 0.95);
    ctx.quadraticCurveTo(r * 0.16, -r * 0.78, r * 0.3, -r * 0.08);
    ctx.quadraticCurveTo(r * 0.56, -r * 0.14, r * 0.7, -r * 0.62);
    ctx.quadraticCurveTo(r * 0.86, -r * 0.35, r, r * 0.3);
    ctx.quadraticCurveTo(0, r * 0.58, -r, r * 0.3);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.6);
    shine(ctx, -r * 0.3, r * 0.12, r * 0.22, r * 0.07, core, 0.8, 0);
  },
  fluff: (ctx, r, col, core) => {
    // (a dandelion seed: a soft fan over a fine stem, the seed below)
    ctx.strokeStyle = rgba(col, 0.9);
    ctx.lineWidth = Math.max(0.5, r * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.3);
    ctx.lineTo(0, r * 0.7);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.8, r * 0.1, r * 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rgba(core, 0.8);
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.5;
      oval(ctx, Math.cos(a) * r * 0.45, -r * 0.3 + Math.sin(a) * r * 0.45, r * 0.4, r * 0.11, a);
    }
    ctx.fill();
    softDot(ctx, 0, -r * 0.55, r * 0.6, col, core, 0.5);
  },
  spore: (ctx, r, col, core) => {
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r);
    g.addColorStop(0, rgba(core, 0.95));
    g.addColorStop(0.45, rgba(col, 0.75));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
  },
  ash: (ctx, r, col, core) => {
    ctx.fillStyle = rgba(col, 0.9);
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, -r * 0.2);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.75, r * 0.72, -r * 0.35);
    ctx.quadraticCurveTo(r * 0.92, r * 0.25, r * 0.3, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.5, r * 0.62, -r * 0.8, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    shine(ctx, -r * 0.1, -r * 0.2, r * 0.32, r * 0.1, core, 0.45, -0.3);
  },
  pellet: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    roundRect(ctx, -r, -r * 0.46, r * 2, r * 0.92, r * 0.46);
    inkFill(ctx, col, ink, r * 0.6);
    shine(ctx, -r * 0.15, -r * 0.18, r * 0.45, r * 0.09, core, 0.85, 0);
  },
  blade: (ctx, r, col, core, ink, turn, alt) => {
    // (a thrown knife pointing ahead, +x: a leaf of a blade, a little grip and ring)
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.42, -r * 0.32, -r * 0.2);
    ctx.lineTo(-r * 0.32, r * 0.2);
    ctx.quadraticCurveTo(r * 0.2, r * 0.42, r, 0);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.06);
    ctx.beginPath();
    ctx.rect(-r * 0.72, -r * 0.11, r * 0.42, r * 0.22);
    disc(ctx, -r * 0.86, 0, r * 0.15);
    roundFill(ctx, alt, ink, r * 0.06);
    shine(ctx, r * 0.25, -r * 0.08, r * 0.38, r * 0.05, core, 0.85, 0);
  },
  arrow: (ctx, r, col, core, ink, turn, alt) => {
    // (an arrow pointing ahead, +x: its shaft in `alt`, its head in `col`, its fletching in `core`)
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, 0);
    ctx.lineTo(r * 0.55, 0);
    inkLine(ctx, alt, ink, Math.max(0.8, r * 0.12));
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(r * 0.5, -r * 0.24);
    ctx.lineTo(r * 0.58, 0);
    ctx.lineTo(r * 0.5, r * 0.24);
    ctx.closePath();
    roundFill(ctx, col, ink, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, 0);
    ctx.quadraticCurveTo(-r * 0.8, -r * 0.32, -r * 1.05, -r * 0.3);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, -r * 0.95, 0);
    ctx.quadraticCurveTo(-r * 0.9, r * 0.1, -r * 1.05, r * 0.3);
    ctx.quadraticCurveTo(-r * 0.8, r * 0.32, -r * 0.55, 0);
    ctx.closePath();
    inkFill(ctx, core, ink, r * 0.4);
  },
  pow: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    starPath(ctx, 9, r, r * 0.68, -Math.PI / 2 + 0.2);
    roundFill(ctx, col, ink, r * 0.18);
    ctx.fillStyle = core;
    ctx.beginPath();
    starPath(ctx, 9, r * 0.56, r * 0.4, -Math.PI / 2 + 0.2);
    ctx.fill();
  },
  sun: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      ctx.moveTo(Math.cos(a - 0.2) * r * 0.62, Math.sin(a - 0.2) * r * 0.62);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + 0.2) * r * 0.62, Math.sin(a + 0.2) * r * 0.62);
      ctx.closePath();
    }
    disc(ctx, 0, 0, r * 0.56);
    roundFill(ctx, col, ink, r * 0.12);
    softDot(ctx, 0, 0, r * 0.45, col, core);
  },
  wisp: (ctx, r, col, core, ink) => {
    // (a little spirit flame: a round body drawn up into a tail whose tip curls over; a curse's wisp, no face, nothing
    // grim; one soft shape, a light inside)
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, r * 0.32);
    ctx.bezierCurveTo(-r * 0.62, -r * 0.12, -r * 0.12, -r * 0.3, r * 0.06, -r * 0.62);
    ctx.bezierCurveTo(r * 0.18, -r * 0.84, r * 0.02, -r * 1.02, -r * 0.2, -r * 0.92);
    ctx.bezierCurveTo(r * 0.3, -r * 1.12, r * 0.72, -r * 0.62, r * 0.56, -r * 0.12);
    ctx.bezierCurveTo(r * 0.78, r * 0.18, r * 0.62, r * 0.86, 0, r * 0.86);
    ctx.bezierCurveTo(-r * 0.44, r * 0.86, -r * 0.62, r * 0.6, -r * 0.58, r * 0.32);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.75);
    softDot(ctx, -r * 0.04, r * 0.36, r * 0.46, col, core, 0.8);
  },
  mute: (ctx, r, col, core, ink) => {
    // (a speech bubble crossed out: silenced)
    ctx.beginPath();
    roundRect(ctx, -r, -r * 0.78, r * 2, r * 1.3, r * 0.45);
    ctx.moveTo(-r * 0.05, r * 0.52);
    ctx.lineTo(-r * 0.62, r * 0.95);
    ctx.lineTo(-r * 0.42, r * 0.5);
    ctx.closePath();
    inkFill(ctx, core, ink, r * 0.7);
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.22);
    ctx.lineTo(r * 0.55, -r * 0.48);
    inkLine(ctx, col, ink, Math.max(1, r * 0.2));
  },
  bag: (ctx, r, col, core, ink, turn, alt) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.48);
    ctx.bezierCurveTo(-r, -r * 0.1, -r * 0.95, r * 0.95, 0, r * 0.95);
    ctx.bezierCurveTo(r * 0.95, r * 0.95, r, -r * 0.1, r * 0.3, -r * 0.48);
    ctx.lineTo(r * 0.52, -r * 0.86);
    ctx.quadraticCurveTo(0, -r * 0.66, -r * 0.52, -r * 0.86);
    ctx.closePath();
    inkFill(ctx, col, ink, r * 0.8);
    ctx.strokeStyle = alt === core ? dusk(col) : alt;
    ctx.lineWidth = Math.max(0.8, r * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, -r * 0.46);
    ctx.quadraticCurveTo(0, -r * 0.36, r * 0.34, -r * 0.46);
    ctx.stroke();
    shine(ctx, -r * 0.42, r * 0.05, r * 0.14, r * 0.26, core, 0.6, 0.35);
  },
  scroll: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    ctx.rect(-r * 0.6, -r * 0.72, r * 1.2, r * 1.44);
    inkFill(ctx, core, ink, r * 0.6);
    ctx.strokeStyle = rgba(col, 0.75);
    ctx.lineWidth = Math.max(0.5, r * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const yy of [-0.3, 0, 0.3]) {
      ctx.moveTo(-r * 0.36, r * yy);
      ctx.lineTo(r * (yy > 0.2 ? 0.1 : 0.36), r * yy);
    }
    ctx.stroke();
    ctx.beginPath();
    roundRect(ctx, -r * 0.78, -r * 0.98, r * 1.56, r * 0.3, r * 0.15);
    roundRect(ctx, -r * 0.78, r * 0.68, r * 1.56, r * 0.3, r * 0.15);
    inkFill(ctx, col, ink, r * 0.5);
  },
  medal: (ctx, r, col, core, ink, turn, alt) => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r);
    ctx.lineTo(-r * 0.12, -r);
    ctx.lineTo(r * 0.15, -r * 0.2);
    ctx.lineTo(-r * 0.2, -r * 0.2);
    ctx.closePath();
    ctx.moveTo(r * 0.5, -r);
    ctx.lineTo(r * 0.2, -r * 0.2);
    ctx.lineTo(-r * 0.15, -r * 0.2);
    ctx.lineTo(r * 0.12, -r);
    ctx.closePath();
    roundFill(ctx, alt === core ? '#f4a3c2' : alt, ink, r * 0.08);
    ctx.beginPath();
    disc(ctx, 0, r * 0.3, r * 0.6);
    inkFill(ctx, col, ink, r * 0.8);
    ctx.save();
    ctx.translate(0, r * 0.3);
    ctx.fillStyle = rgba(core, 0.9);
    ctx.beginPath();
    starPath(ctx, 5, r * 0.32, r * 0.15);
    ctx.fill();
    ctx.restore();
    shine(ctx, -r * 0.28, r * 0.05, r * 0.12, r * 0.07, core);
  },
  confetti: (ctx, r, col, core, ink) => {
    ctx.beginPath();
    roundRect(ctx, -r, -r * 0.42, r * 2, r * 0.84, r * 0.3);
    inkFill(ctx, col, ink, r * 0.5);
    shine(ctx, -r * 0.35, -r * 0.12, r * 0.35, r * 0.07, core, 0.6, 0);
  },
};
// Every icon's name (the library's effects and the studio pick from these).
export const FX_SHAPES = Object.keys(ICONS);

// One icon at (x, y), `r` round, turned `rot`, `flip` its width as it turns (a coin, confetti).
function icon(ctx, name, x, y, r, rot, col, core, ink, flip = 1, turn = 0, alt = core) {
  if (!(r >= 0.35)) return;
  const f = ICONS[name] ?? ICONS.sparkle;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip !== 1) ctx.scale(flip, 1);
  f(ctx, r, col, core, ink && r > 1.6, turn, alt);
  ctx.restore();
}

// A spray of particles flying out from the anchor (the library's bursts): each its own way out (all round, or within
// `cone` degrees of `aim`), delay (`stagger`), size and spin; out to `spread1` (`glide` its ease: 'in' to gather
// inward), rising by `rise`, falling by `fall`, swaying by `sway`; popped in, faded out.
function spray(ctx, L, u, sq, draw) {
  const r = rng(L.seed ?? 1);
  const n = L.n ?? 8;
  const A = ctx.globalAlpha;
  const cone = L.cone != null ? L.cone * DEG : 0;
  const aim = (L.aim ?? -90) * DEG;
  const glide = FX_EASES[L.glide] ?? FX_EASES.out;
  const st = L.stagger ?? 0.25;
  for (let i = 0; i < n; i++) {
    const j = r();
    const d0 = r();
    const sz = r();
    const ph = r() * TAU;
    const dl = r();
    const ang = cone ? aim + (n > 1 ? i / (n - 1) - 0.5 : 0) * cone + ((j - 0.5) * cone) / Math.max(1, n) : (i / n) * TAU + (j - 0.5) * 1.1;
    const delay = dl * st;
    const v = clamp01((u - delay) / (1 - delay));
    if (v <= 0) continue;
    const d = lerp(L.spread0 ?? 2, L.spread1 ?? 30, glide(v)) * (0.75 + d0 * 0.45);
    const sway = Math.sin(v * TAU * (L.swayHz ?? 1.2) + ph) * (L.sway ?? 0);
    const px = Math.cos(ang) * d + sway;
    const py = Math.sin(ang) * d * sq - (L.rise ?? 0) * v + (L.fall ?? 0) * v * v;
    const k = (0.78 + sz * 0.42) * (v < 0.12 ? FX_EASES.pop(v / 0.12) : 1);
    ctx.globalAlpha = A * (v > 0.66 ? 1 - (v - 0.66) / 0.34 : 1);
    draw(px, py, k, v, ph, i, ang);
  }
  ctx.globalAlpha = A;
}

// Each kind: (ctx, layer, { u, p, cx, cy, s, rot, dir, sq, col, core, ink }).
const LIB_KINDS = {
  // One icon (`shape`), popped in (give it `ease: 'pop'`), bobbing `bob` px `bobK` times, rocking `wobble` degrees,
  // a coin's turn `flip` times.
  glyph(ctx, L, o) {
    const bob = (L.bob ?? 0) * Math.sin(o.u * TAU * (L.bobK ?? 1));
    const wob = (L.wobble ?? 0) * DEG * Math.sin(o.u * TAU * (L.wobK ?? 1));
    icon(ctx, L.shape ?? 'star', o.cx, o.cy + bob, o.s, o.rot + wob, o.col, o.core, o.ink, L.flip ? flipOf(o.u * TAU * L.flip) : 1, o.u * (L.turn ?? 0), L.alt ?? o.core);
  },
  // A burst of icons (`shape`: one, or a list taken in turn; `colors` likewise) flying out as `spray` says; `aimed`
  // (degrees): turned to the way each flies, `spin` turns, `flip` turns of a coin.
  icons(ctx, L, o) {
    const { cx, cy, s, dir, col, core, ink } = o;
    spray(ctx, L, o.u, o.sq, (px, py, k, v, ph, i, ang) => {
      const rot = L.aimed != null ? Math.atan2(Math.sin(ang), Math.cos(ang) * dir) + L.aimed * DEG : (L.tilt ?? 20) * DEG * Math.sin(ph) + v * TAU * (L.spin ?? 0) * (i % 2 ? -1 : 1);
      icon(ctx, pick(L.shape ?? 'sparkle', i), cx + px * dir, cy + py, s * k, rot, pick(L.colors ?? col, i), core, ink, L.flip ? flipOf(ph + v * TAU * L.flip) : 1, v * (L.turn ?? 1), L.alt ?? core);
    });
  },
  // A looping emitter: `n` icons each born again `cycles` times over the layer (so a loop meets itself), anywhere in a
  // `w` x `h` patch, rising `rise` (falling `fall`), drifting `drift`, swaying `sway`, growing from s0 to s1 over each
  // life; `once`: born only after the layer starts; `stop`: no births after that share of the layer.
  emit(ctx, L, o) {
    const { u, cx, cy, dir, col, core, ink } = o;
    const r = rng(L.seed ?? 1);
    const n = L.n ?? 8;
    const cyc = L.cycles ?? 1;
    const w = L.w ?? 20;
    const h = L.h ?? 4;
    const s0 = L.s0 ?? 4;
    const s1 = L.s1 ?? s0;
    const A = ctx.globalAlpha;
    for (let i = 0; i < n; i++) {
      const ph0 = (i + r() * 0.85) / n;
      const ox = (r() - 0.5) * w;
      const oy = (r() - 0.5) * h;
      const sz = r();
      const ph = r() * TAU;
      const jx = r() - 0.5;
      const born = u * cyc + ph0;
      const a = frac(born);
      if (L.once && born < 1) continue;
      if (L.stop != null && (Math.floor(born) - ph0) / cyc > L.stop) continue;
      const life = lifeAlpha(a, L.fin ?? 0.14, L.fout ?? 0.4);
      if (life <= 0.01) continue;
      const sway = Math.sin(a * TAU * (L.swayHz ?? 1) + ph) * (L.sway ?? 0);
      const px = ox + ((L.drift ?? 0) + jx * (L.jit ?? 0)) * a + sway;
      const py = oy - (L.rise ?? 24) * a + (L.fall ?? 0) * a * a;
      ctx.globalAlpha = A * life;
      const rot = (L.tilt ?? 15) * DEG * Math.sin(ph + a * TAU * (L.wobK ?? 0)) + a * TAU * (L.spin ?? 0) * (jx < 0 ? -1 : 1);
      icon(ctx, pick(L.shape ?? 'mote', i), cx + px * dir, cy + py, lerp(s0, s1, a) * (0.8 + sz * 0.4), rot, pick(L.colors ?? col, i), core, ink, L.flip ? flipOf(ph + a * TAU * L.flip) : 1, a, L.alt ?? core);
    }
    ctx.globalAlpha = A;
  },
  // A field of icons drifting through a `w` x `h` area round the anchor (weather, ambient life): each crosses it
  // `cycles` times a loop downward (negative: upward) and `xcycles` times across, sways `sway` px `swayK` times,
  // wanders `wander` px, turns `spin` whole turns, twinkles (`twinkle`, `twK` times); fading at the area's edges so the
  // wrap never shows. `pair`: a second, smaller light circling each at that distance, blinking out of step (fireflies).
  drift(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink } = o;
    const r = rng(L.seed ?? 1);
    const n = L.n ?? 16;
    const w = L.w ?? 320;
    const h = L.h ?? 180;
    const edge = L.edge ?? 0.12;
    const A = ctx.globalAlpha;
    const spin = Math.round(L.spin ?? 0);
    const twK = Math.round(L.twK ?? 2);
    const wanK = Math.round(L.wanderK ?? 1);
    for (let i = 0; i < n; i++) {
      const x0 = r();
      const y0 = r();
      const sz = r();
      const ph = r();
      const sway = (L.sway ?? 0) * Math.sin(TAU * (u * Math.round(L.swayK ?? 1) + ph));
      const wan = L.wander ?? 0;
      const wx = wan ? wan * Math.sin(TAU * (u * wanK + ph * 2.3)) : 0;
      const wy = wan ? wan * 0.6 * Math.cos(TAU * (u * wanK + ph * 1.7)) : 0;
      const vx = frac(x0 + u * Math.round(L.xcycles ?? 0) + (sway + wx) / w);
      const vy = frac(y0 + u * Math.round(L.cycles ?? 1) + wy / h);
      const e = Math.min(vx, 1 - vx, vy, 1 - vy);
      const f = e < edge ? smooth01(e / edge) : 1;
      const tw = L.twinkle ? 1 - L.twinkle * (0.5 + 0.5 * Math.sin(TAU * (u * twK + ph * 3))) : 1;
      if (f * tw <= 0.02) continue;
      const px = cx + (vx - 0.5) * w * dir;
      const py = cy + (vy - 0.5) * h;
      const size = s * (0.72 + sz * 0.5);
      const rot = ph * TAU + u * TAU * spin * (sz < 0.5 ? -1 : 1);
      const c = pick(L.colors ?? col, i);
      const shp = pick(L.shape ?? 'mote', i);
      ctx.globalAlpha = A * f * tw;
      icon(ctx, shp, px, py, size, rot, c, core, ink, L.flip ? flipOf(TAU * (ph + u * Math.round(L.flip))) : 1, frac(ph + u), L.alt ?? core);
      if (L.pair) {
        // (the partner stays above or below, swinging a little: never side by side, so a pair never looks like eyes)
        const pa = Math.sin(TAU * (u * Math.round(L.pairK ?? 1) + ph * 5)) * 0.75;
        const side = i % 2 ? 1 : -1;
        const tw2 = L.twinkle ? 1 - L.twinkle * (0.5 - 0.5 * Math.sin(TAU * (u * twK + ph * 3))) : 1;
        ctx.globalAlpha = A * f * tw2;
        icon(ctx, shp, px + Math.sin(pa) * L.pair, py + side * Math.cos(pa) * L.pair, size * 0.7, rot, c, core, ink, 1, 0, L.alt ?? core);
      }
    }
    ctx.globalAlpha = A;
  },
  // Icons circling the anchor on a flat ellipse (`spread1` across, `squash` flat), `spin` turns over the layer (a
  // loop: whole turns, or whole steps of 1/n), bobbing `bob`; the far side drawn first, smaller and fainter.
  orbit(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink, sq } = o;
    const n = L.n ?? 3;
    const R = L.spread1 ?? 14;
    const turns = L.spin ?? 1;
    const A = ctx.globalAlpha;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + u * turns * TAU * dir;
        const z = Math.sin(ang);
        if ((z >= 0) !== (pass === 1)) continue;
        const bob = (L.bob ?? 0) * Math.sin(TAU * (u * Math.round(L.bobK ?? 2) + i / n));
        ctx.globalAlpha = A * (0.6 + 0.2 * (z + 1));
        icon(ctx, pick(L.shape ?? 'star', i), cx + Math.cos(ang) * R, cy + z * R * sq + bob, s * (0.82 + 0.18 * z), (L.tilt ?? 0) * DEG * Math.sin(ang) + u * TAU * Math.round(L.selfSpin ?? 0), pick(L.colors ?? col, i), core, ink, 1, u, L.alt ?? core);
      }
    }
    ctx.globalAlpha = A;
  },
  // Icons left along a travelling path (`dx`, `dy`, `lob`, done by `go` of the layer's time, as a comet with the same
  // numbers flies) as its head passes, each fading over `life` of the layer, drifting `rise` / `fall`, scattered
  // `spread1` across the path.
  trail(ctx, L, o) {
    const { p, cx, cy, s, dir, col, core, ink } = o;
    const n = L.n ?? 8;
    const go = L.go ?? 1;
    const life = L.life ?? 0.35;
    const r = rng(L.seed ?? 1);
    const A = ctx.globalAlpha;
    const dx = L.dx ?? 0;
    const dy = L.dy ?? 0;
    const lob = L.lob ?? 0;
    for (let i = 0; i < n; i++) {
      const at = (i + 0.2 + r() * 0.6) / n;
      const jit = r() - 0.5;
      const sz = r();
      const ph = r() * TAU;
      const age = (p - at * go) / life;
      if (age < 0 || age >= 1) continue;
      const ty = dy - lob * 4 * (1 - 2 * at);
      const tl = Math.hypot(dx, ty) || 1;
      const off = jit * (L.spread1 ?? 6);
      const px = dx * at - (ty / tl) * off;
      const py = dy * at - lob * 4 * at * (1 - at) + (dx / tl) * off - (L.rise ?? 0) * age + (L.fall ?? 0) * age * age;
      ctx.globalAlpha = A * (age > 0.45 ? 1 - (age - 0.45) / 0.55 : 1);
      const k = (0.78 + sz * 0.42) * (age < 0.15 ? FX_EASES.pop(age / 0.15) : 1) * (1 - age * 0.45);
      icon(ctx, pick(L.shape ?? 'sparkle', i), cx + px * dir, cy + py, s * k, ph + age * TAU * (L.spin ?? 0), pick(L.colors ?? col, i), core, ink, 1, age, L.alt ?? core);
    }
    ctx.globalAlpha = A;
  },
  // A travelling head with a soft tapering tail (a magic shot, an arrow, a falling star): it flies by the layer's
  // `dx`, `dy`, `lob`, `go`; `len` its tail; `shape` an icon at its head (`head` its size, `tint` its colour), turned
  // the way it flies (plus `aimed` degrees) or spun `spin` turns; `glow` its halo.
  comet(ctx, L, o) {
    const { p, cx, cy, s, dir, col, core, ink } = o;
    const go = L.go ?? 1;
    const k = clamp01(p / go);
    let vx = (L.dx ?? 1) * dir;
    let vy = (L.dy ?? 0) - (L.lob ?? 0) * 4 * (1 - 2 * k);
    const vl = Math.hypot(vx, vy) || 1;
    vx /= vl;
    vy /= vl;
    const ang = Math.atan2(vy, vx);
    const tail = (L.len ?? s * 5) * Math.min(1, k * 5) * (p > go ? Math.max(0, 1 - (p - go) / Math.max(0.05, 1 - go)) : 1);
    if (tail > 0.6) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      const w = s * 0.9;
      const g = ctx.createLinearGradient(-tail, 0, 0, 0);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.65, rgba(col, 0.5));
      g.addColorStop(1, rgba(col, 0.9));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-tail, 0);
      ctx.quadraticCurveTo(-tail * 0.45, -w, 0, -w);
      ctx.arc(0, 0, w, -Math.PI / 2, Math.PI / 2);
      ctx.quadraticCurveTo(-tail * 0.45, w, -tail, 0);
      ctx.fill();
      const g2 = ctx.createLinearGradient(-tail * 0.7, 0, 0, 0);
      g2.addColorStop(0, rgba(core, 0));
      g2.addColorStop(1, rgba(core, 0.95));
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.moveTo(-tail * 0.7, 0);
      ctx.quadraticCurveTo(-tail * 0.3, -w * 0.42, 0, -w * 0.42);
      ctx.arc(0, 0, w * 0.42, -Math.PI / 2, Math.PI / 2);
      ctx.quadraticCurveTo(-tail * 0.3, w * 0.42, -tail * 0.7, 0);
      ctx.fill();
      ctx.restore();
    }
    softDot(ctx, cx, cy, s * (L.glow ?? 1.7), col, core);
    if (L.shape) {
      const rot = L.upright ? 0 : L.spin ? p * TAU * L.spin * dir : ang + (L.aimed ?? 0) * DEG;
      icon(ctx, L.shape, cx, cy, s * (L.head ?? 1), rot, L.tint ?? col, core, ink, 1, p, L.alt ?? core);
    }
  },
  // Lightning: a zigzag from the anchor `s` long at angle r0 (90: straight down; mirrored by facing), `segs` segments
  // `w` wide, `fork` side branches, `thick`; `n` bolts (fanned over `cone` degrees, or all round); drawn afresh `flick`
  // times over the layer (a flicker); soft round corners, a glow, soft ink, a white heart.
  bolt(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink } = o;
    const flick = Math.max(1, Math.round(L.flick ?? 3));
    const frame = u >= 1 ? 0 : Math.floor(u * flick);
    const n = L.n ?? 1;
    const th = L.thick ?? 2.6;
    const segs = Math.max(2, L.segs ?? 6);
    const base = dir > 0 ? o.rot : Math.PI + o.rot;
    const A = ctx.globalAlpha;
    ctx.globalAlpha = A * (frame % 2 ? 0.8 : 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let b = 0; b < n; b++) {
      const r = rng((L.seed ?? 1) * 31 + b * 7 + frame * 113);
      const ang = n === 1 ? base : L.cone != null ? base + (b / Math.max(1, n - 1) - 0.5) * L.cone * DEG : base + (b / n) * TAU;
      const len = s * (n > 1 ? 0.75 + r() * 0.25 : 1);
      const jag = L.w ?? len * 0.16;
      const main = [[0, 0]];
      for (let i = 1; i <= segs; i++) main.push([(i / segs) * len, i === segs ? 0 : (i % 2 ? 1 : -1) * jag * (0.35 + r() * 0.65)]);
      const forks = [];
      for (let f = 0; f < (L.fork ?? 1); f++) {
        const [fx, fy] = main[1 + Math.floor(r() * (segs - 1))];
        const side = r() < 0.5 ? -1 : 1;
        const fl = len * (0.25 + r() * 0.15);
        forks.push([[fx, fy], [fx + fl * 0.5, fy + side * fl * 0.42], [fx + fl, fy + side * fl * 0.55 + (r() - 0.5) * jag]]);
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      const path = (pts) => {
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      };
      const strokeAll = (style, wMain, wFork) => {
        ctx.strokeStyle = style;
        ctx.lineWidth = wMain;
        ctx.beginPath();
        path(main);
        ctx.stroke();
        if (forks.length) {
          ctx.lineWidth = wFork;
          ctx.beginPath();
          for (const f of forks) path(f);
          ctx.stroke();
        }
      };
      strokeAll(rgba(col, 0.3), th * 3.4, th * 2.2);
      if (ink) strokeAll(deep(col), th + 1.6, th * 0.6 + 1.4);
      strokeAll(col, th, th * 0.6);
      strokeAll(core, th * 0.4, th * 0.25);
      ctx.restore();
    }
    ctx.globalAlpha = A;
  },
  // A beam from the anchor along r0 (0: ahead, -90: straight up; mirrored by facing), `s` long, `thick` wide: it
  // widens in, ripples (`wave`, `speed`), pulses (`pulse`) and narrows out by the layer's own time (not its ease); a
  // soft glow round it, soft ink edges, a white heart, a glowing root and tip.
  beam(ctx, L, o) {
    const { p, cx, cy, s, dir, col, core, ink } = o;
    const ang = dir > 0 ? o.rot : Math.PI + o.rot;
    let th = L.thick ?? 8;
    th *= p < 0.12 ? FX_EASES.out(p / 0.12) : p > 0.72 ? Math.max(0, 1 - FX_EASES.smooth((p - 0.72) / 0.28)) : 1;
    th *= 1 + 0.07 * Math.sin(p * TAU * (L.pulse ?? 7));
    if (th < 0.3 || s < 1) return;
    const wav = L.wave ?? 0.12;
    const ph = p * TAU * (L.speed ?? 3);
    const N = 12;
    // (`taper`: its width at the tip, a share of the root's; `twist`: two light strands winding round it, half-turns
    // along its length, climbing as it plays)
    const tap = L.taper ?? 1;
    const wAt = (t) => 1 + (tap - 1) * t;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    const band = (k) => {
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        ctx.lineTo(t * s, -th * k * wAt(t) * (1 + wav * Math.sin(t * 11 - ph)));
      }
      ctx.arc(s, 0, th * k * tap, -Math.PI / 2, Math.PI / 2);
      for (let i = N; i >= 0; i--) {
        const t = i / N;
        ctx.lineTo(t * s, th * k * wAt(t) * (1 + wav * Math.sin(t * 11 - ph + 1.7)));
      }
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(0, -th * 1.9, 0, th * 1.9);
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(0.5, rgba(col, 0.42));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    band(1.9);
    ctx.fill();
    band(1);
    if (ink) {
      ctx.strokeStyle = rgba(deep(col), 0.55);
      ctx.lineWidth = 1.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.fill();
    band(0.45);
    ctx.fillStyle = core;
    ctx.fill();
    if (L.twist) {
      ctx.lineCap = 'round';
      for (const j of [1, 0]) {
        ctx.beginPath();
        for (let i = 0; i <= N * 2; i++) {
          const t = i / (N * 2);
          ctx.lineTo(t * s, Math.sin(t * Math.PI * L.twist - ph * 1.5 + j * Math.PI) * th * 0.62 * wAt(t));
        }
        ctx.strokeStyle = j ? rgba(deep(col), 0.35) : rgba(core, 0.9);
        ctx.lineWidth = Math.max(0.8, th * 0.2);
        ctx.stroke();
      }
    }
    ctx.restore();
    softDot(ctx, cx, cy, th * 2, col, core);
    softDot(ctx, cx + Math.cos(ang) * s, cy + Math.sin(ang) * s, th * 1.5 * tap, col, core, 0.9);
  },
  // A weapon's swing: `n` arcs (`gap` apart) on an ellipse `s` round (`squash` flat), swept from `from` to `to` degrees
  // (mirrored by facing, tilted by r0), the head running ahead (`sweep`: how fast) with the trail `len` behind it; each
  // a blade-like band, fullest near the head, pointed at both ends; a light edge, soft ink, a soft wash (`soft`).
  slash(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink, sq } = o;
    const m = (deg) => (dir > 0 ? deg : 180 - deg) * DEG + o.rot;
    const sweep = L.sweep ?? 1.8;
    const hv = clamp01(u * sweep);
    const tv = clamp01(u * sweep - (L.len ?? 0.7));
    if (hv - tv < 0.004) return;
    const from = L.from ?? -70;
    const to = L.to ?? 70;
    const n = L.n ?? 1;
    const th = L.thick ?? 6;
    const gap = L.gap ?? th * 0.9;
    const K = 18;
    // (fullest at seven tenths along, toward the head; a point at either end)
    const prof = (v) => Math.max(0, Math.sin(Math.PI * Math.min(1, v) ** 1.94)) ** 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    const band = (R, w, v0 = 0, v1 = 1, off = 0) => {
      ctx.beginPath();
      for (let i = 0; i <= K; i++) {
        const v = v0 + ((v1 - v0) * i) / K;
        const a = m(lerp(from, to, lerp(tv, hv, v)));
        const rr = R + off + w * prof(v);
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * sq);
      }
      for (let i = K; i >= 0; i--) {
        const v = v0 + ((v1 - v0) * i) / K;
        const a = m(lerp(from, to, lerp(tv, hv, v)));
        const rr = R + off - w * prof(v);
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * sq);
      }
      ctx.closePath();
    };
    if (L.soft) {
      band(s - ((n - 1) * gap) / 2, th * 0.5 + (n - 1) * gap * 0.6 + 2.5);
      ctx.fillStyle = rgba(col, L.soft);
      ctx.fill();
    }
    // (`marks`: every arc as strong as the first, each with its ink and light edge: claw marks; else the inner arcs are
    // fainter echoes of the blade's)
    for (let j = n - 1; j >= 0; j--) {
      const R = s - j * gap;
      const w = th * 0.5 * (L.marks ? 1 : 1 - j * 0.2);
      if (ink && (j === 0 || L.marks) && w > 1) {
        band(R, w + 1);
        ctx.fillStyle = deep(col);
        ctx.fill();
      }
      band(R, w);
      ctx.fillStyle = j === 0 || L.marks ? col : rgba(col, Math.max(0.35, 0.75 - j * 0.15));
      ctx.fill();
      if (L.marks && j > 0) {
        band(R, th * 0.12, 0.3, 1, th * 0.3);
        ctx.fillStyle = core;
        ctx.fill();
      }
    }
    band(s, th * 0.12, 0.3, 1, th * 0.3);
    ctx.fillStyle = core;
    ctx.fill();
    ctx.restore();
  },
  // Straight jabs and speed lines: `n` tapered wedges (`gap` apart, staggered) from the anchor along r0 (0: ahead,
  // 180: behind; mirrored by facing), `s` long, `thick` at their fullest; shooting out (`sweep`) and drawn in from the
  // back (`len`), pointed at the front.
  thrust(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink } = o;
    const ang = dir > 0 ? o.rot : Math.PI + o.rot;
    const n = L.n ?? 1;
    const gap = L.gap ?? 5;
    const th = L.thick ?? 4;
    const sweep = L.sweep ?? 1.6;
    const lag = L.len ?? 0.6;
    const r = rng(L.seed ?? 1);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    for (let i = 0; i < n; i++) {
      const k = r();
      const k2 = r();
      const off = n > 1 ? (i - (n - 1) / 2) * gap + (k - 0.5) * gap * 0.35 : 0;
      const Lk = s * (n > 1 ? 0.62 + k2 * 0.38 : 1);
      const back = n > 1 ? (k2 - 0.5) * s * 0.3 : 0;
      const del = n > 1 ? k * 0.15 : 0;
      const uu = clamp01((u - del) / (1 - del));
      const h = back + Lk * clamp01(uu * sweep);
      const t = back + Lk * clamp01(uu * sweep - lag);
      if (h - t < 0.6) continue;
      const w = th * 0.5 * (n > 1 ? 0.55 + k2 * 0.45 : 1);
      const shape = (W) => {
        ctx.beginPath();
        ctx.moveTo(t, off);
        ctx.quadraticCurveTo(lerp(t, h, 0.5), off - W, lerp(t, h, 0.8), off - W * 0.85);
        ctx.lineTo(h, off);
        ctx.lineTo(lerp(t, h, 0.8), off + W * 0.85);
        ctx.quadraticCurveTo(lerp(t, h, 0.5), off + W, t, off);
        ctx.closePath();
      };
      if (ink && w > 0.9) {
        shape(w + 0.9);
        ctx.fillStyle = deep(col);
        ctx.fill();
      }
      shape(w);
      ctx.fillStyle = col;
      ctx.fill();
      if (w > 1) {
        shape(w * 0.4);
        ctx.fillStyle = core;
        ctx.fill();
      }
    }
    ctx.restore();
  },
  // Rain, sleet and wind: `n` soft streaks `len` long and `thick`, travelling along `angle` degrees (90: straight down;
  // mirrored by facing) through a `w` (across) x `h` (along) area, `cycles` trips a loop, shortened to nothing at the
  // area's ends so the wrap never shows; `curl`: wind lines that bend, some curling at the front.
  streaks(ctx, L, o) {
    const { u, cx, cy, dir, col, core } = o;
    const r = rng(L.seed ?? 1);
    const n = L.n ?? 30;
    const W = L.w ?? 320;
    const H = L.h ?? 200;
    const ang = (L.angle ?? 100) * DEG;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const cyc = Math.round(L.cycles ?? 2);
    const len = L.len ?? 10;
    const th = L.thick ?? 1.3;
    const curl = L.curl ?? 0;
    const P = [];
    for (let i = 0; i < n; i++) {
      const x0 = r();
      const y0 = r();
      const k = r();
      const along = frac(y0 + u * cyc);
      const kk = Math.min(1, Math.min(along, 1 - along) / 0.1, Math.min(x0, 1 - x0) / 0.08);
      if (kk <= 0.02) continue;
      const a2 = (along - 0.5) * H;
      const b2 = (x0 - 0.5) * W;
      P.push(cx + (a2 * ca - b2 * sa) * dir, cy + a2 * sa + b2 * ca, len * (0.7 + k * 0.6) * kk, k);
    }
    const dx = ca * dir;
    const dy = sa;
    let nx = -dy;
    let ny = dx;
    if (ny > 0 || (ny === 0 && nx > 0)) {
      nx = -nx;
      ny = -ny;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const pass = (k0, style, lw) => {
      ctx.beginPath();
      for (let i = 0; i < P.length; i += 4) {
        const x = P[i];
        const y = P[i + 1];
        const l = P[i + 2];
        const k = P[i + 3];
        if (curl) {
          const tx = x - dx * l;
          const ty = y - dy * l;
          const bend = (k - 0.5) * l * 0.25;
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo((tx + x) / 2 + nx * bend, (ty + y) / 2 + ny * bend, x, y);
          if (k > 0.55) {
            const rr = l * 0.1 * curl;
            const ccx = x + nx * rr;
            const ccy = y + ny * rr;
            const a0 = Math.atan2(y - ccy, x - ccx);
            ctx.arc(ccx, ccy, rr, a0, a0 + (dx >= 0 ? -4.6 : 4.6), dx >= 0);
          }
        } else {
          ctx.moveTo(x - dx * l * k0, y - dy * l * k0);
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = style;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    if (curl) {
      pass(1, rgba(col, 0.75), th);
      pass(1, rgba(core, 0.55), th * 0.45);
    } else {
      pass(1, rgba(col, 0.5), th);
      pass(0.45, rgba(core, 0.85), th * 0.8);
    }
  },
  // A ribbon of light `w` long across the anchor, waving (`amp`, `waves`, moving `cycles` times a loop), `s` thick;
  // `curtain`: an aurora's curtain hanging up from its lower edge, bright at the edge and fading upward; else a band
  // tapering at both ends with a light heart. `colors`: its second colour.
  ribbon(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core } = o;
    const W = L.w ?? 240;
    const amp = L.amp ?? 10;
    const waves = L.waves ?? 1.5;
    const ph = u * TAU * Math.round(L.cycles ?? 1);
    const c2 = Array.isArray(L.colors) ? L.colors[1 % L.colors.length] : L.colors ?? col;
    const N = 28;
    const yAt = (t) => Math.sin(t * TAU * waves + ph) * amp + Math.sin(t * TAU * waves * 2.3 - 2 * ph + 1.3) * amp * 0.3;
    ctx.save();
    ctx.translate(cx, cy);
    if (dir < 0) ctx.scale(-1, 1);
    ctx.lineCap = 'round';
    if (L.curtain) {
      const top = (t) => yAt(t) - s * Math.sin(Math.PI * t) ** 0.6 * (0.8 + 0.2 * Math.sin(t * TAU * 3.1 + 2 * ph));
      ctx.beginPath();
      for (let i = 0; i <= N; i++) ctx.lineTo((i / N - 0.5) * W, yAt(i / N));
      for (let i = N; i >= 0; i--) ctx.lineTo((i / N - 0.5) * W, top(i / N));
      ctx.closePath();
      const g = ctx.createLinearGradient(0, amp, 0, -s - amp);
      g.addColorStop(0, rgba(col, 0.85));
      g.addColorStop(0.35, rgba(c2, 0.45));
      g.addColorStop(1, rgba(c2, 0));
      ctx.fillStyle = g;
      ctx.fill();
      const g2 = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
      g2.addColorStop(0, rgba(core, 0));
      g2.addColorStop(0.5, rgba(core, 0.8));
      g2.addColorStop(1, rgba(core, 0));
      ctx.strokeStyle = g2;
      ctx.lineWidth = Math.max(1, s * 0.02);
      ctx.beginPath();
      for (let i = 2; i <= N - 2; i++) ctx.lineTo((i / N - 0.5) * W, yAt(i / N));
      ctx.stroke();
    } else {
      const half = (t) => s * 0.5 * Math.sin(Math.PI * t) ** 0.7 * (0.75 + 0.25 * Math.sin(t * TAU * 2 + ph));
      ctx.beginPath();
      for (let i = 0; i <= N; i++) ctx.lineTo((i / N - 0.5) * W, yAt(i / N) - half(i / N));
      for (let i = N; i >= 0; i--) ctx.lineTo((i / N - 0.5) * W, yAt(i / N) + half(i / N));
      ctx.closePath();
      const g = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.3, rgba(col, 0.85));
      g.addColorStop(0.7, rgba(c2, 0.85));
      g.addColorStop(1, rgba(c2, 0));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = rgba(core, 0.75);
      ctx.lineWidth = Math.max(0.8, s * 0.12);
      ctx.beginPath();
      for (let i = 3; i <= N - 3; i++) ctx.lineTo((i / N - 0.5) * W, yAt(i / N));
      ctx.stroke();
    }
    ctx.restore();
  },
  // A magic circle `s` round (`squash` flat on the ground): a soft glow, two rings, turning dashes (`n`), a figure
  // (`figure`: flower, star, square, tri, hex or none) turning the other way, and `slots` icons (`shape`) round it;
  // `spin` and `spin2` turns over the layer; or, for a loop, `steps` and `steps2`: whole slots (or dashes) and whole
  // figure points over the layer, exactly, so the last frame meets the first.
  rune(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink, sq } = o;
    const FOLD = { flower: 6, star: 6, hex: 6, square: 4, tri: 3 };
    const sp = u * TAU * (L.steps != null ? L.steps / (L.slots || L.n || 12) : L.spin ?? 0.15) * dir;
    const sp2 = -u * TAU * (L.steps2 != null ? L.steps2 / (FOLD[L.figure ?? 'flower'] ?? 1) : L.spin2 ?? 0.1) * dir;
    const lw = Math.max(1.1, s * 0.055);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, sq);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.15);
    g.addColorStop(0, rgba(col, 0.32));
    g.addColorStop(0.75, rgba(col, 0.2));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.15, 0, TAU);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, TAU);
    ctx.moveTo(s * 0.78, 0);
    ctx.arc(0, 0, s * 0.78, 0, TAU);
    ctx.stroke();
    const n = L.n ?? 12;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = sp + (i / n) * TAU;
      ctx.moveTo(Math.cos(a) * s * 0.89, Math.sin(a) * s * 0.89);
      ctx.arc(0, 0, s * 0.89, a, a + (TAU / n) * 0.42);
    }
    ctx.strokeStyle = core;
    ctx.lineWidth = lw * 1.25;
    ctx.stroke();
    const fig = L.figure ?? 'flower';
    ctx.strokeStyle = rgba(col, 0.95);
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    if (fig === 'flower') {
      for (let k = 0; k < 6; k++) {
        const a = sp2 + (k / 6) * TAU;
        const px = Math.cos(a) * s * 0.36;
        const py = Math.sin(a) * s * 0.36;
        ctx.moveTo(px + s * 0.36, py);
        ctx.arc(px, py, s * 0.36, 0, TAU);
      }
    } else if (fig !== 'none') {
      const polys = fig === 'star' ? [[3, 0], [3, Math.PI / 3]] : fig === 'tri' ? [[3, 0]] : fig === 'square' ? [[4, 0]] : [[6, 0]];
      for (const [k, off] of polys) {
        for (let i = 0; i <= k; i++) {
          const a = sp2 + off - Math.PI / 2 + (i / k) * TAU;
          ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s * 0.74, Math.sin(a) * s * 0.74);
        }
        ctx.closePath();
      }
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.22, 0, TAU);
    ctx.strokeStyle = core;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();
    const slots = L.slots ?? 0;
    if (slots && L.shape) {
      for (let k = 0; k < slots; k++) {
        const a = sp + (k / slots) * TAU;
        icon(ctx, pick(L.shape, k), cx + Math.cos(a) * s * 1.18, cy + Math.sin(a) * s * 1.18 * sq, Math.max(1.6, s * 0.15), 0, pick(L.colors ?? col, k), core, ink, 1, u, L.alt ?? core);
      }
    }
  },
  // Rings spreading on water or the ground (`squash` flat): `n` of them, staggered (`stagger`), or born `cycles` times
  // a loop; scattered over `w`; thinning as they grow, a light near rim.
  ripples(ctx, L, o) {
    const { u, cx, cy, s, col, core, sq } = o;
    const r = rng(L.seed ?? 1);
    const n = L.n ?? 3;
    const W = L.w ?? 0;
    const cyc = L.cycles;
    const st = L.stagger ?? 0.2;
    const A = ctx.globalAlpha;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const ox = (r() - 0.5) * W;
      const oy = (r() - 0.5) * W * sq * 0.5;
      const ph = r();
      const age = cyc ? frac(u * Math.round(cyc) + (i + ph * 0.7) / n) : (u - i * st) / Math.max(0.05, 1 - (n - 1) * st);
      if (age <= 0 || age >= 1) continue;
      const R = lerp(s * 0.12, s, FX_EASES.out(age));
      ctx.globalAlpha = A * (1 - age) * (age < 0.08 ? age / 0.08 : 1);
      const lw = Math.max(0.8, (L.thick ?? 2) * (1 - age * 0.55));
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, R, R * sq, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = rgba(core, 0.85);
      ctx.lineWidth = lw * 0.5;
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, R, R * sq, 0, 0.35, Math.PI - 0.35);
      ctx.stroke();
    }
    ctx.globalAlpha = A;
  },
  // A bite: two jaws of round little teeth snapping shut at `bite` of the layer, a bounce, then holding (fade it out).
  chomp(ctx, L, o) {
    const { u, cx, cy, s, col, core, ink } = o;
    const at = L.bite ?? 0.4;
    const k = u < at ? FX_EASES.in(u / at) : 1;
    const after = u >= at ? (u - at) / (1 - at) : 0;
    const bounce = Math.sin(after * Math.PI * 2) * 0.1 * (1 - after);
    const gap = s * (0.7 * (1 - k) + 0.04 + bounce * 0.5);
    const teeth = Math.max(2, L.n ?? 3);
    ctx.save();
    ctx.translate(cx, cy);
    for (const side of [-1, 1]) {
      const y0 = side * gap;
      ctx.beginPath();
      ctx.moveTo(-s, y0);
      ctx.bezierCurveTo(-s, y0 + side * s * 0.72, s, y0 + side * s * 0.72, s, y0);
      ctx.quadraticCurveTo(0, y0 + side * s * 0.26, -s, y0);
      ctx.closePath();
      inkFill(ctx, col, ink, s * 0.4);
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const x = lerp(-s * 0.78, s * 0.78, (i + (side < 0 ? 0.25 : 0.75)) / teeth);
        const bw = (s * 0.62) / teeth;
        const yb = y0 + side * s * 0.12;
        ctx.moveTo(x - bw, yb);
        ctx.quadraticCurveTo(x - bw * 0.4, yb - side * s * 0.3, x, yb - side * s * 0.34);
        ctx.quadraticCurveTo(x + bw * 0.4, yb - side * s * 0.3, x + bw, yb);
        ctx.closePath();
      }
      inkFill(ctx, core, ink, s * 0.3);
    }
    ctx.restore();
  },
  // A swirl of `n` arms (`turns` round, `thick`), turning `spin` times over the layer, `squash` flat (a portal, a
  // confused swirl, a whirlwind); the arms thin at the heart, fullest outside, with a light line.
  swirl(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core, ink, sq } = o;
    const arms = Math.max(1, L.n ?? 2);
    const turns = L.turns ?? 1;
    const th = L.thick ?? s * 0.22;
    const sp = u * TAU * (L.spin ?? 1) * dir;
    const K = 20;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, sq);
    for (let b = 0; b < arms; b++) {
      const base = sp + (b / arms) * TAU;
      const path = (k, add) => {
        ctx.beginPath();
        for (let i = 0; i <= K; i++) {
          const t = i / K;
          const a = base - t * turns * TAU * dir;
          const R = s * (0.1 + 0.9 * t) + (th * 0.5 * t ** 0.7 * (1 - 0.65 * t ** 6) * k + add);
          ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        }
        for (let i = K; i >= 0; i--) {
          const t = i / K;
          const a = base - t * turns * TAU * dir;
          const R = s * (0.1 + 0.9 * t) - (th * 0.5 * t ** 0.7 * (1 - 0.65 * t ** 6) * k + add);
          ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        }
        ctx.closePath();
      };
      if (ink && th > 2) {
        path(1, 0.9);
        ctx.fillStyle = deep(col);
        ctx.fill();
      }
      path(1, 0);
      ctx.fillStyle = col;
      ctx.fill();
      path(0.35, 0);
      ctx.fillStyle = rgba(core, 0.85);
      ctx.fill();
    }
    ctx.restore();
  },
  // A shield bubble `s` round (`squash` for a dome): clear in the middle, coloured toward a light rim, a curved shine,
  // wobbling `wobble` `wobK` times.
  dome(ctx, L, o) {
    const { u, cx, cy, s, col, core, ink, sq } = o;
    const wob = 1 + (L.wobble ?? 0.03) * Math.sin(u * TAU * Math.round(L.wobK ?? 2));
    const rx = s * wob;
    const ry = (s * sq) / wob;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(-rx * 0.2, -rx * 0.3, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, rgba(col, 0.05));
    g.addColorStop(0.68, rgba(col, 0.2));
    g.addColorStop(0.92, rgba(col, 0.55));
    g.addColorStop(1, rgba(core, 0.8));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = rgba(ink ? deep(col) : col, 0.45);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = rgba(core, 0.9);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, rx * 0.07);
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.8, Math.PI * 1.1, Math.PI * 1.42);
    ctx.stroke();
    ctx.fillStyle = rgba(core, 0.85);
    ctx.beginPath();
    ctx.ellipse(rx * 0.5, rx * 0.42, rx * 0.07, rx * 0.04, -0.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  // A soft glow that breathes (`pulse`, `cycles` times a loop), `squash`ed; `rim`: brightest at its edge (a ring of
  // light on the ground, a save point's halo); rim 'soft': a faint colour round a body, clear over it (an aura).
  halo(ctx, L, o) {
    const { u, cx, cy, s, col, core, sq } = o;
    const R = s * (1 + (L.pulse ?? 0.08) * Math.sin(u * TAU * Math.round(L.cycles ?? 1)));
    if (R < 0.3) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, sq);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    if (L.rim === 'soft') {
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.55, rgba(col, 0.1));
      g.addColorStop(0.84, rgba(col, 0.38));
      g.addColorStop(1, rgba(col, 0));
    } else if (L.rim) {
      g.addColorStop(0, rgba(col, 0.08));
      g.addColorStop(0.7, rgba(col, 0.3));
      g.addColorStop(0.88, rgba(core, 0.75));
      g.addColorStop(1, rgba(col, 0));
    } else {
      g.addColorStop(0, rgba(core, 0.75));
      g.addColorStop(0.35, rgba(col, 0.45));
      g.addColorStop(1, rgba(col, 0));
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  // Mist and fog: `n` soft wide blobs (`stretch` wide) drifting `xcycles` times across a `w` x `h` band a loop,
  // breathing, bobbing `bob`; fading at the band's ends.
  wisps(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core } = o;
    const r = rng(L.seed ?? 1);
    const n = L.n ?? 6;
    const W = L.w ?? 320;
    const H = L.h ?? 60;
    const xc = Math.round(L.xcycles ?? 1);
    const st = L.stretch ?? 2.4;
    const A = ctx.globalAlpha;
    for (let i = 0; i < n; i++) {
      const x0 = r();
      const y0 = r();
      const sz = r();
      const ph = r();
      const vx = frac(x0 + u * xc);
      const e = Math.min(vx, 1 - vx);
      const f = e < 0.22 ? smooth01(e / 0.22) : 1;
      const R = s * (0.7 + sz * 0.6) * (0.85 + 0.15 * Math.sin(TAU * (u * Math.round(L.k ?? 1) + ph)));
      const px = cx + (vx - 0.5) * W * dir;
      const py = cy + (y0 - 0.5) * H + Math.sin(TAU * (u + ph)) * (L.bob ?? 3);
      ctx.globalAlpha = A * f * (0.55 + 0.45 * sz);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(st, 1);
      const g = ctx.createRadialGradient(0, -R * 0.15, 0, 0, 0, R);
      g.addColorStop(0, rgba(core, 0.5));
      g.addColorStop(0.5, rgba(col, 0.3));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = A;
  },
  // Shafts of light slanting down from above (`angle` degrees from flat, mirrored by facing) across a `w` x `h` area,
  // `s` wide, breathing `cycles` times a loop (sunbeams, a holy light).
  rays(ctx, L, o) {
    const { u, cx, cy, s, dir, col, core } = o;
    const r = rng(L.seed ?? 1);
    const n = L.n ?? 4;
    const W = L.w ?? 220;
    const H = L.h ?? 180;
    const ang = (L.angle ?? 70) * DEG;
    const ux = Math.cos(ang) * dir;
    const uy = Math.sin(ang);
    const len = H / Math.max(0.2, uy);
    const A = ctx.globalAlpha;
    for (let i = 0; i < n; i++) {
      const x0 = r();
      const wd = r();
      const ph = r();
      const br = 0.5 + 0.5 * Math.sin(TAU * (u * Math.round(L.cycles ?? 1) + ph));
      const bw = s * (0.6 + wd * 0.8);
      ctx.save();
      ctx.translate(cx + (x0 - 0.5) * W * dir - ux * len * 0.5, cy - H / 2);
      ctx.rotate(Math.atan2(uy, ux));
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, rgba(core, 0.5));
      g.addColorStop(0.45, rgba(col, 0.28));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      // (nested, fainter toward the edges: a soft shaft, never a hard bar)
      for (const k of [1, 0.7, 0.4]) {
        ctx.globalAlpha = A * (0.35 + 0.65 * br) * 0.3;
        ctx.beginPath();
        ctx.moveTo(0, -bw * 0.35 * k);
        ctx.lineTo(len, -bw * 0.7 * k);
        ctx.lineTo(len, bw * 0.7 * k);
        ctx.lineTo(0, bw * 0.35 * k);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha = A;
  },
  // Words or numbers (`text`) in the game's round bold letters (or `font`), `s` px tall, soft ink, lit at the top;
  // `wave`: each letter hopping in turn (`waveK` times).
  text(ctx, L, o) {
    const { u, cx, cy, s, col, core, ink } = o;
    const str = String(L.text ?? '');
    if (!str || s < 2) return;
    const fam = L.font ?? 'Nunito, "Trebuchet MS", system-ui, sans-serif';
    const wave = L.wave ?? 0;
    const letters = wave ? [...str] : [str];
    // (each letter's width measured once, at 100 px, and scaled: words that pop in grow every frame)
    const key = `${fam}|${wave ? 1 : 0}|${str}`;
    let base = TEXT_WIDTHS.get(key);
    if (!base) {
      ctx.font = `900 100px ${fam}`;
      base = letters.map((c) => ctx.measureText(c)?.width || 60 * c.length);
      if (TEXT_WIDTHS.size > 256) TEXT_WIDTHS.clear();
      TEXT_WIDTHS.set(key, base);
    }
    ctx.font = `900 ${Math.round(s * 10) / 10}px ${fam}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, cy - s * 0.5, 0, cy + s * 0.5);
    g.addColorStop(0, core);
    g.addColorStop(0.55, col);
    g.addColorStop(1, col);
    const widths = base.map((w) => (w * s) / 100);
    let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
    for (let i = 0; i < letters.length; i++) {
      const y = cy - (wave ? wave * Math.max(0, Math.sin(u * TAU * (L.waveK ?? 2) - i * 0.55)) : 0);
      if (ink) {
        ctx.strokeStyle = deep(col);
        ctx.lineWidth = Math.max(1.2, s * 0.22);
        ctx.strokeText(letters[i], x, y);
      }
      ctx.fillStyle = g;
      ctx.fillText(letters[i], x, y);
      x += widths[i];
    }
  },
};
