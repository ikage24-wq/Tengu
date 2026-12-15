// Soft effects: the brushes the Hollow's bosses paint their casts with (Lady Chanterelle, Warden Nightquill, Mother
// Alder: their looks.js), and the timing helpers those looks run on. Everything here is round and flowing: solid
// clouds that shrink away instead of going see-through, pops that curl open like a flower, round glints, strokes that
// swell and taper like a brush's. Never a spike, a ray, a star or a zigzag (the player, 2026-12-03: "it needs to be
// smooth and fluid and flowing").
import { glow, pen, ell, sstep, clamp, TAU, mix, hexRgb } from './marigold/fx.js';

// ---------- Timing ----------
export const W = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
export const S = (p, a, b) => sstep((p - a) / (b - a));
// up over a..b, held, down over c..d
export const band = (p, a, b, c, d) => S(p, a, b) * (1 - S(p, c, d));
// a dying wobble t seconds after a knock (f its rate, k how fast it dies)
export const twang = (t, f, k) => (t <= 0 ? 0 : Math.sin(t * f) * Math.exp(-t * k));
export const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
export const easeIn = (u) => clamp(u, 0, 1) ** 2;
export const sinp = (v) => Math.sin(Math.PI * clamp(v, 0, 1));
// a spring that overshoots and settles (0 to 1)
export const springy = (u) => {
  const v = clamp(u, 0, 1);
  return 1 - Math.cos(v * 9) * Math.exp(-v * 5.2);
};
export const rgbaH = (hex, a) => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};

// ---------- Brushes ----------
// A brush stroke along a line of points, swelling and tapering: `wd` (0..1 along it) its width there.
export function brush(ctx, pts, wd, col) {
  const n = pts.length - 1;
  if (n < 1) return;
  const l = [];
  const r = [];
  for (let i = 0; i <= n; i++) {
    const A = pts[Math.max(0, i - 1)];
    const B = pts[Math.min(n, i + 1)];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const h = wd(i / n) / 2;
    const nx = (-(B[1] - A[1]) / d) * h;
    const ny = ((B[0] - A[0]) / d) * h;
    l.push([pts[i][0] + nx, pts[i][1] + ny]);
    r.push([pts[i][0] - nx, pts[i][1] - ny]);
  }
  ctx.beginPath();
  ctx.moveTo(...l[0]);
  for (let i = 1; i <= n; i++) ctx.lineTo(...l[i]);
  for (let i = n; i >= 0; i--) ctx.lineTo(...r[i]);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
  // (a round head where it ends wide)
  const e = wd(1);
  if (e > 0.5) {
    ell(ctx, pts[n][0], pts[n][1], e / 2, e / 2);
    ctx.fill();
  }
}
// points round part of an ellipse
export const arcPts = (x, y, rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
  const a = mix(a0, a1, i / n);
  return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
});

// A cloud (spores, dust, mist): five rounds in one shape, shaded below, lit on top. As `al` runs out it draws in on
// itself and only goes pale at the very end, so clouds lying over each other never show through one another.
const LOBES = [[-0.64, 0.14, 0.5], [0.62, 0.12, 0.54], [0, 0.2, 0.7], [-0.28, -0.24, 0.6], [0.3, -0.2, 0.55]];
export function cloud(ctx, x, y, r, al, pal) {
  const v = clamp(al, 0, 1);
  if (v <= 0.01 || r <= 0.1) return;
  const q = r * (0.5 + 0.5 * Math.min(1, v * 1.5));
  ctx.save();
  ctx.globalAlpha *= Math.min(1, v * 1.5);
  const lay = (list, dx, dy, k, c) => {
    ctx.beginPath();
    for (const [lx, ly, lr] of list) {
      const cx = x + (lx + dx) * q;
      const cy = y + (ly + dy) * q * 0.9;
      ctx.moveTo(cx + lr * k * q, cy);
      ctx.ellipse(cx, cy, lr * k * q, lr * k * q * 0.92, 0, 0, TAU);
    }
    ctx.fillStyle = c;
    ctx.fill();
  };
  lay(LOBES, 0, 0.06, 1, pal[2]);
  lay(LOBES, -0.03, -0.05, 0.86, pal[1]);
  if (q > 2) lay(LOBES.slice(3), -0.06, -0.14, 0.6, pal[0]);
  ctx.restore();
}
// The same cloud in two colours (light, deep): dust off the floor.
export const dust = (ctx, x, y, r, al, c0 = '#f0dcc0', c1 = '#c8a27e') => cloud(ctx, x, y, r * 1.25, al, [c0, c0, c1]);

// A round glint: a soft light with a bright heart, and two short round strokes crossing in it.
export function sparkle(ctx, x, y, s, al = 1, col = '#fff6c8') {
  if (al <= 0.01 || s <= 0.05) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, al);
  glow(ctx, x, y, s * 1.7, col, 0.55);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.36, s * 0.36, 0, 0, TAU);
  ctx.moveTo(x + s * 0.15, y);
  ctx.ellipse(x, y, s * 0.15, s * 0.86, 0, 0, TAU);
  ctx.moveTo(x + s * 0.86, y);
  ctx.ellipse(x, y, s * 0.86, s * 0.15, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// A pop, where something lands or opens: a warm light, a soft round bubble of it swelling and thinning, and round drops
// flung out of it on a curve, each with a short tail. `al` runs up and down again over it: they fly out as it goes.
export function burst(ctx, x, y, r, al, col = '#fff6dc', n = 8, rot = 0) {
  const v = clamp(al, 0, 1);
  if (v <= 0.01 || r <= 0.5) return;
  const out = 1 - v;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, v * 1.6);
  glow(ctx, x, y, r * 1.3, col, 0.75);
  const R = r * (0.5 + 0.5 * out);
  const g = ctx.createRadialGradient(x, y, R * 0.25 * (1 + out), x, y, R);
  g.addColorStop(0, `rgba(255,255,255,${0.95 * v * v})`);
  g.addColorStop(0.72, rgbaH(col, 0.55 * v));
  g.addColorStop(0.9, `rgba(255,255,250,${0.85 * v})`);
  g.addColorStop(1, 'rgba(255,255,250,0)');
  ell(ctx, x, y, R, R);
  ctx.fillStyle = g;
  ctx.fill();
  const m = Math.max(6, n);
  for (let i = 0; i < m; i++) {
    const k = [1, 0.72, 0.88][i % 3];
    const far = (0.62 + 0.62 * out) * k;
    const pts = [];
    for (let j = 0; j <= 6; j++) {
      const u = j / 6;
      const d = r * (far - 0.26 * (1 - u) * (0.4 + out));
      const a = rot + (i / m) * TAU + d * (0.35 / r);
      pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    brush(ctx, pts, (u) => r * 0.13 * k * (0.5 + 0.5 * v) * u ** 0.8, i % 2 ? rgbaH(col, 1) : '#fffdf6');
  }
  ctx.restore();
}

// A ripple rolling out over the floor round (x, y): a soft band of colour inside a bright rim, thicker toward you.
export function shock(ctx, x, y, r, al, w, col, hi = '#fff2dc') {
  if (al <= 0.01 || r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const r0 = Math.max(0, r - w * 6);
  const g = ctx.createRadialGradient(0, 0, r0, 0, 0, r);
  g.addColorStop(0, rgbaH(col, 0));
  g.addColorStop(1, rgbaH(col, 0.5));
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  // (two rounds, the inner set a little back, so the near side is the thick one)
  const rim = (k, c) => {
    ctx.beginPath();
    ctx.ellipse(x, y, r + k * 0.5, (r + k * 0.5) * 0.24, 0, 0, TAU);
    ctx.ellipse(x, y - k * 0.22, Math.max(0.1, r - k * 0.5), Math.max(0.1, (r - k * 0.5) * 0.24 - k * 0.12), 0, 0, TAU);
    ctx.fillStyle = c;
    ctx.fill('evenodd');
  };
  rim(w * 1.9, rgbaH(col, 0.9));
  rim(w * 0.8, hi);
  ctx.restore();
}

// Draw `fn` at a share of full strength.
export function faded(ctx, al, fn) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  fn();
  ctx.restore();
}
// A ring laid on the floor round (x, y): one brush stroke drawn from its back both ways to the front as g goes 0..1, broad
// where it comes toward you; a pale light along it.
export function floorRing(ctx, x, y, r, g, al, [hi, mid, lo], w = 4) {
  if (al <= 0.01 || g <= 0.01) return;
  // (all the way round: one closed shape, so there's no join to see when it's faint)
  if (g >= 1) {
    faded(ctx, al, () => {
      for (const [k, c, dy] of [[1.5, lo, 0.5], [1, mid, 0], [0.38, hi, -0.7]]) {
        const h = w * k;
        ctx.beginPath();
        ctx.ellipse(x, y + dy + h * 0.035, r + h * 0.2, r * 0.24 + h * 0.48, 0, 0, TAU);
        ctx.ellipse(x, y + dy - h * 0.035, Math.max(0.1, r - h * 0.2), Math.max(0.1, r * 0.24 - h * 0.48), 0, 0, TAU);
        ctx.fillStyle = c;
        ctx.fill('evenodd');
      }
    });
    return;
  }
  faded(ctx, al, () => {
    for (const [k, c, dy] of [[1.5, lo, 0.5], [1, mid, 0], [0.38, hi, -0.7]]) for (const sd of [-1, 1]) {
      const pts = arcPts(x, y + dy, r, r * 0.24, -Math.PI / 2, -Math.PI / 2 + sd * Math.PI * g, 24);
      brush(ctx, pts, (u) => {
        const a = -Math.PI / 2 + sd * Math.PI * g * u;
        return w * k * (0.4 + 0.42 * Math.abs(Math.sin(a)) + (Math.sin(a) > 0 ? 0.28 : 0));
      }, c);
    }
  });
}
// A soft round of colour lying on the floor.
export function floorPool(ctx, x, y, r, al, c0, c1, ky = 0.24) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.scale(1, ky);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, c0);
    g.addColorStop(0.75, c1);
    g.addColorStop(1, c1.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
  });
}

// A streak from a fine tail at (x0, y0) to a round head at (x1, y1).
export function streak(ctx, x0, y0, x1, y1, w, col, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push([mix(x0, x1, i / 6), mix(y0, y1, i / 6)]);
  brush(ctx, pts, (u) => w * u ** 0.6, col);
  ctx.restore();
}

// A curl of air lifting off the floor and winding in on itself (v 0..1 through its life), one brush stroke.
export function wisp(ctx, x, y, s, al, dir, v, col = 'rgba(250,236,214,0.8)') {
  if (al <= 0.01 || s <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const pts = [];
  for (let i = 0; i <= 22; i++) {
    const k = i / 22;
    // up a lazy stem, then round into a curl
    const a = -Math.PI / 2 + dir * Math.max(0, k - 0.35) * (6.4 + v * 1.4);
    const d = (s * 0.34) * (1 - Math.max(0, k - 0.35) * 0.9);
    const p = pts[i - 1] ?? [x, y];
    pts.push([p[0] + Math.cos(a) * d + Math.sin(k * 5) * s * 0.04 * dir, p[1] + Math.sin(a) * d]);
  }
  brush(ctx, pts, (u) => s * 0.34 * Math.sin(Math.PI * (0.08 + u * 0.88)) ** 0.8, col);
  ctx.restore();
}

// A word drawn letter by letter at their true places (the whole word's spacing), each letter moved by fn(j):
// { dx, dy, rot, al, sc }. `face` its font family.
export function letters(ctx, word, x, y, size, col, fill, fn, face = '"Trebuchet MS", sans-serif') {
  ctx.save();
  ctx.font = `900 ${size}px ${face}`;
  const total = ctx.measureText(word).width;
  const marks = [];
  let acc = 0;
  for (let j = 0; j < word.length; j++) {
    const w = ctx.measureText(word[j]).width;
    const cx = x - total / 2 + acc + w / 2;
    acc += w;
    if (word[j] === ' ') continue;
    const m = fn(j, cx);
    if ((m.al ?? 1) > 0.01) marks.push([word[j], cx, m]);
  }
  ctx.restore();
  // (every letter's outline first, then every letter's fill: no outline over the letter before it)
  for (const pass of ['stroke', 'fill']) {
    for (const [ch, cx, m] of marks) {
      ctx.save();
      ctx.globalAlpha *= m.al ?? 1;
      const sz = size * (m.sc ?? 1);
      ctx.translate(cx + (m.dx ?? 0), y + (m.dy ?? 0));
      ctx.rotate(m.rot ?? 0);
      ctx.font = `900 ${sz}px ${face}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      if (pass === 'stroke') {
        ctx.strokeStyle = fill;
        ctx.lineWidth = sz * 0.38;
        ctx.strokeText(ch, 0, 0);
      } else {
        ctx.fillStyle = col;
        ctx.fillText(ch, 0, 0);
      }
      ctx.restore();
    }
  }
}
