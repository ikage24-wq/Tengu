// What Moonleaf Grove is made of: silver wood with birch marks round it, round leaves that are silver on one side and
// midnight on the other, moss, moon-blue flagstones, candle light, and words: cut clean through a dark leaf in crescents,
// with a light behind them.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, glow } from '../harbor/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, glow };
export const INK = '#141a40';
export const SILVER = ['#ffffff', '#e8eefc', '#c0cfec', '#8c9ccc', '#5c69a2', '#39437c', '#252c5c'];
export const LIT = ['#ffffff', '#f0fff8', '#c8f0e4', '#92ccd4', '#6098c0', '#4470a4'];
export const DARK = ['#8ea6e0', '#5f79c0', '#42569e', '#313f80', '#252f66', '#1a214c'];
export const MOSS = ['#dcffe6', '#9cf0d0', '#5cd0b4', '#36a09a', '#267480', '#1c4c66'];
export const STONE = ['#f2f7ff', '#ccdaf4', '#a0b3dc', '#7587ba', '#505f94', '#363f70'];
export const SOIL = ['#4c5698', '#363f7c', '#293064', '#1e244e', '#161a3c'];
export const GOLD = ['#fffce0', '#ffeaa0', '#ffc85a', '#e8943e', '#a8583c', '#5c3440'];
export const PLUM = ['#f4d4f4', '#c898dc', '#9264bc', '#683f94', '#472a6c', '#2c1c48'];
export const FOX = ['#fff0dc', '#ffc89a', '#ff9656', '#e0603c', '#9c3c3c', '#5c2840'];
export const ROSE = ['#fff0f4', '#ffc8d8', '#f890b0', '#d05c88', '#8c3a6c', '#502650'];
export const CREAM = ['#ffffff', '#fffaf0', '#f8ead8', '#dcc4c0', '#a08ca8', '#645a88'];
export const OAK = ['#ffe8c8', '#eab888', '#c0845e', '#8c5850', '#5e3a48', '#3a2640'];
export const TEAL = ['#e0fffc', '#a0ecec', '#5cc4d4', '#3890b4', '#2a6090', '#1e3c66'];
export const O = { out: INK, lw: 2.2 };

const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
// something standing on a floor (its origin its foot); something hung from its top whose foot is `h` down
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// ---------- wood ----------
// A silver trunk or limb along `pts`, w wide at its first point and w1 at its last: light down its left (or its top),
// shade down the other side, birch marks round it. `joined`: no ink (it grows out of something that has its own).
export function wood(P, pts, w, w1 = w * 0.6, { seed = 1, line = true, lw = 2.2, marks = 1, flare = 0, clip = null, C = SILVER } = {}) {
  const c = cr(pts, false, 10);
  const W = (u) => lerp(w, w1, u) * (1 + flare * Math.max(0, 1 - u * 5) ** 2);
  const b = P.add(poly(ribbon(c, W, { n: 1 })), C[2], line, { lw, lc: INK, ...(clip ? { clip } : {}) });
  const N = c.length;
  const side = (k) => c.map(([x, y], i) => {
    const [a, d] = [c[Math.max(0, i - 1)], c[Math.min(N - 1, i + 1)]];
    const l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1;
    let [nx, ny] = [-(d[1] - a[1]) / l, (d[0] - a[0]) / l];
    // (always to the left, or up where it lies flat)
    if (nx * 0.9 + ny * 0.5 > 0) { nx = -nx; ny = -ny; }
    return [x + nx * W(i / (N - 1)) * k, y + ny * W(i / (N - 1)) * k];
  });
  const cl = { clip: clip ? [b, clip] : b };
  P.stroke(side(-0.16), rgba(C[3], 0.6), w * 0.62, cl);
  P.stroke(side(-0.34), rgba(C[4], 0.62), w * 0.36, cl);
  P.stroke(side(-0.47), rgba(C[5], 0.5), w * 0.16, cl);
  P.stroke(side(0.26), C[1], w * 0.3, cl);
  P.stroke(side(0.36), C[0], w * 0.1, cl);
  if (marks) {
    let d = 0;
    let k = 0;
    const [L, R] = [side(0.5), side(-0.5)];
    for (let i = 2; i < N - 1; i++) {
      d += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
      if (d < Math.min(w * 0.24 + 5, 17)) continue;
      d = 0; k++;
      const h = hash(seed * 3.1 + k * 1.7);
      if (h < 1 - 0.8 * marks) continue;
      const from = h > 0.6 ? -0.04 : 0.36 * hash(seed + k);
      const to = from + (0.22 + 0.4 * hash(seed * 2 + k * 3)) * (w > 60 ? 0.62 : 1);
      const off = w > 60 ? 0.34 * hash(seed * 4 + k * 2.3) : 0;
      const q = (v) => { const u = v + off; return [lerp(L[i][0], R[i][0], u), lerp(L[i][1], R[i][1], u) + 1.4 * Math.sin(Math.PI * u)]; };
      P.band(b, [q(from), q((from + to) / 2), q(to)], (u) => (1.1 + Math.min(w, 60) * 0.028) * Math.sin(Math.PI * (0.12 + 0.76 * u)), rgba(C[5], 0.72));
    }
  }
  return b;
}
// A round hollow or a knot: a dark eye of bark with its rolled lip.
export function knot(P, x, y, rx, ry, clip) {
  P.detail(ell(x, y, rx * 1.4, ry * 1.4), rgba(SILVER[4], 0.6), { clip });
  P.detail(ell(x - rx * 0.1, y - ry * 0.14, rx * 1.2, ry * 1.2), SILVER[1], { clip });
  P.detail(ell(x, y, rx, ry), rad(x, y + ry * 0.4, rx * 1.4, [[0, '#3c3a7c'], [1, SILVER[6]]]), { clip });
}

// ---------- leaves ----------
// One moonleaf: round as a coin, and lit like a little moon, a crescent of shade down its far side. Its stalk end at (x, y),
// pointing along `a`. `at` which way the light comes from.
export function moonleaf(P, x, y, r, a, C = LIT, { line = true, lw = 1.8, vein = r > 7.5 } = {}) {
  const [cx, cy] = [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9];
  const pts = Array.from({ length: 18 }, (_, i) => { const q = (i / 18) * TAU; const k = i === 0 ? 1.12 : i === 1 || i === 17 ? 1.03 : 1; return [cx + Math.cos(a + q) * r * k, cy + Math.sin(a + q) * r * k]; });
  const b = P.add(poly(cr(pts, true, 3)), C[3], line, { lw, lc: INK });
  P.detail(ell(cx - r * 0.2, cy - r * 0.24, r * 0.94, r * 0.94), C[2], { clip: b });
  P.detail(ell(cx - r * 0.34, cy - r * 0.4, r * 0.76, r * 0.74), C[1], { clip: b });
  if (vein) { P.stroke([[x, y], [cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5]], rgba(C[4], 0.55), Math.max(0.8, r * 0.09), { clip: b }); }
  P.detail(ell(cx - r * 0.42, cy - r * 0.5, r * 0.26, r * 0.17, -0.7), rgba(C[0], 0.95), { clip: b });
  return b;
}
// A bank of moonleaves filling a circle: shaded underneath, bright on top, each leaf its own. Drawn low ones first.
export function leaves(P, x, y, R, seed = 1, C = LIT, { r = 10, sq = 0.82, lw = 2, dense = 1 } = {}) {
  P.detail(ell(x, y, R * 0.94, R * sq * 0.94), C[4]);
  const n = Math.round(((R * R * sq) / (r * r)) * 1.5 * dense);
  const all = Array.from({ length: n }, (_, i) => { const q = i * 2.39996 + seed; const d = Math.sqrt((i + 0.5) / n) * R * 0.95; return [Math.cos(q) * d, Math.sin(q) * d * sq, i]; }).sort((a, b) => b[1] - a[1]);
  for (const [dx, dy, i] of all) {
    const u = clamp((dy / (R * sq)) * 0.5 + (dx / R) * 0.2 + 0.5, 0, 1); // 0 the bright side, 1 the dark
    const k = u + 0.16 * (hash(seed * 5 + i) - 0.5);
    const T = k < 0.34 ? C : k < 0.66 ? [C[1], C[2], C[3], C[4], C[4], C[5]] : [C[2], C[3], C[4], C[5], C[5], C[5]];
    const a = Math.PI / 2 + (dx / R) * -0.9 + 0.7 * (hash(seed * 3 + i * 1.7) - 0.5);
    const s = r * (0.82 + 0.4 * hash(seed + i * 2.1));
    moonleaf(P, x + dx - Math.cos(a) * s, y + dy - Math.sin(a) * s, s, a, T, { lw });
  }
}

// ---------- words ----------
// Letters cut in crescents and straight nicks, each stroke thin at its ends and full in its middle. [width, [stroke, ...]],
// points from the foot (y 0) to the top (y -1).
export const CUTS = {
  A: [0.66, [[[0.03, 0.02], [0.33, -1.02]], [[0.33, -1.02], [0.63, 0.02]], [[0.12, -0.34], [0.54, -0.34]]]],
  B: [0.56, [[[0.06, 0.02], [0.06, -1.02]], [[0.08, -0.98], [0.44, -0.92], [0.42, -0.6], [0.08, -0.53]], [[0.08, -0.53], [0.54, -0.46], [0.52, -0.08], [0.06, -0.01]]]],
  C: [0.58, [[[0.56, -0.9], [0.2, -0.98], [0.02, -0.5], [0.2, -0.02], [0.57, -0.12]]]],
  D: [0.62, [[[0.06, 0.02], [0.06, -1.02]], [[0.06, -0.98], [0.5, -0.88], [0.62, -0.5], [0.5, -0.12], [0.06, -0.01]]]],
  E: [0.52, [[[0.06, 0.02], [0.06, -1.02]], [[0.04, -0.98], [0.52, -0.97]], [[0.06, -0.52], [0.44, -0.52]], [[0.04, -0.02], [0.53, -0.03]]]],
  F: [0.5, [[[0.06, 0.03], [0.06, -1.02]], [[0.04, -0.98], [0.5, -0.97]], [[0.06, -0.52], [0.42, -0.52]]]],
  G: [0.64, [[[0.57, -0.9], [0.2, -0.98], [0.02, -0.5], [0.2, -0.02], [0.58, -0.1]], [[0.58, 0.02], [0.58, -0.48]], [[0.34, -0.45], [0.64, -0.45]]]],
  H: [0.62, [[[0.06, 0.02], [0.06, -1.02]], [[0.56, 0.02], [0.56, -1.02]], [[0.06, -0.52], [0.56, -0.52]]]],
  I: [0.14, [[[0.07, 0.02], [0.07, -1.02]]]],
  J: [0.44, [[[0.38, -1.02], [0.4, -0.3], [0.2, 0], [0, -0.16]]]],
  K: [0.58, [[[0.06, 0.02], [0.06, -1.02]], [[0.54, -1], [0.1, -0.46]], [[0.2, -0.58], [0.58, 0.02]]]],
  L: [0.48, [[[0.06, 0.02], [0.06, -1.02]], [[0.04, -0.02], [0.49, -0.03]]]],
  M: [0.8, [[[0.05, 0.02], [0.1, -1.02]], [[0.1, -1.02], [0.4, -0.22]], [[0.4, -0.22], [0.7, -1.02]], [[0.7, -1.02], [0.75, 0.02]]]],
  N: [0.64, [[[0.06, 0.02], [0.06, -1.02]], [[0.06, -1.02], [0.58, 0.02]], [[0.58, 0.02], [0.58, -1.02]]]],
  O: [0.7, [[[0.33, -1], [0.06, -0.82], [0.02, -0.5], [0.06, -0.18], [0.33, 0]], [[0.37, -1], [0.64, -0.82], [0.68, -0.5], [0.64, -0.18], [0.37, 0]]]],
  P: [0.54, [[[0.06, 0.02], [0.06, -1.02]], [[0.08, -0.98], [0.52, -0.9], [0.5, -0.52], [0.08, -0.44]]]],
  Q: [0.72, [[[0.33, -1], [0.06, -0.82], [0.02, -0.5], [0.06, -0.18], [0.33, 0]], [[0.37, -1], [0.64, -0.82], [0.68, -0.5], [0.64, -0.18], [0.37, 0]], [[0.4, -0.28], [0.74, 0.1]]]],
  R: [0.58, [[[0.06, 0.02], [0.06, -1.02]], [[0.08, -0.98], [0.5, -0.9], [0.48, -0.54], [0.08, -0.48]], [[0.24, -0.5], [0.58, 0.02]]]],
  S: [0.54, [[[0.5, -0.9], [0.2, -1], [0.02, -0.76], [0.2, -0.54], [0.3, -0.5]], [[0.22, -0.52], [0.36, -0.46], [0.54, -0.24], [0.34, 0], [0.02, -0.1]]]],
  T: [0.6, [[[0, -0.98], [0.6, -0.98]], [[0.3, -0.98], [0.3, 0.03]]]],
  U: [0.62, [[[0.06, -1.02], [0.06, -0.3], [0.18, -0.04], [0.31, 0]], [[0.31, 0], [0.45, -0.04], [0.56, -0.3], [0.56, -1.02]]]],
  V: [0.62, [[[0.02, -1.02], [0.31, 0.02]], [[0.31, 0.02], [0.6, -1.02]]]],
  W: [0.86, [[[0.02, -1.02], [0.22, 0.02]], [[0.22, 0.02], [0.43, -0.78]], [[0.43, -0.78], [0.64, 0.02]], [[0.64, 0.02], [0.84, -1.02]]]],
  X: [0.58, [[[0.03, -1.02], [0.55, 0.02]], [[0.55, -1.02], [0.03, 0.02]]]],
  Y: [0.6, [[[0.02, -1.02], [0.3, -0.46]], [[0.58, -1.02], [0.3, -0.46]], [[0.3, -0.48], [0.3, 0.03]]]],
  Z: [0.56, [[[0.03, -0.98], [0.54, -0.98]], [[0.54, -0.98], [0.02, -0.02]], [[0.02, -0.02], [0.56, -0.02]]]],
  0: [0.6, [[[0.29, -1], [0.05, -0.8], [0.02, -0.5], [0.05, -0.2], [0.29, 0]], [[0.31, -1], [0.55, -0.8], [0.58, -0.5], [0.55, -0.2], [0.31, 0]]]],
  1: [0.32, [[[0.02, -0.78], [0.2, -1.02]], [[0.2, -1.02], [0.2, 0.02]]]],
  2: [0.54, [[[0.03, -0.78], [0.2, -1], [0.5, -0.84], [0.4, -0.5], [0.03, -0.02]], [[0.02, -0.02], [0.54, -0.02]]]],
  3: [0.52, [[[0.03, -0.9], [0.3, -1], [0.48, -0.78], [0.2, -0.54]], [[0.2, -0.54], [0.52, -0.36], [0.4, -0.02], [0.02, -0.08]]]],
  4: [0.58, [[[0.4, -1.02], [0.02, -0.3]], [[0.02, -0.3], [0.58, -0.3]], [[0.42, -0.7], [0.42, 0.02]]]],
  5: [0.52, [[[0.48, -0.98], [0.08, -0.98]], [[0.08, -0.98], [0.06, -0.54]], [[0.06, -0.54], [0.46, -0.6], [0.54, -0.24], [0.34, 0], [0.02, -0.08]]]],
  6: [0.56, [[[0.46, -0.98], [0.1, -0.74], [0.04, -0.3], [0.28, 0]], [[0.06, -0.4], [0.34, -0.6], [0.55, -0.32], [0.3, 0]]]],
  7: [0.52, [[[0.02, -0.98], [0.52, -0.98]], [[0.52, -0.98], [0.2, 0.02]]]],
  8: [0.54, [[[0.26, -1], [0.06, -0.78], [0.27, -0.54], [0.5, -0.24], [0.27, 0]], [[0.28, -1], [0.48, -0.78], [0.27, -0.54], [0.04, -0.24], [0.27, 0]]]],
  9: [0.56, [[[0.5, -0.56], [0.2, -0.42], [0.02, -0.7], [0.28, -1]], [[0.28, -1], [0.52, -0.7], [0.44, -0.24], [0.12, 0]]]],
  '!': [0.16, [[[0.08, -1.02], [0.08, -0.28]], [[0.08, -0.06], [0.08, 0.02]]]],
  '?': [0.46, [[[0.03, -0.82], [0.2, -1], [0.46, -0.82], [0.3, -0.52], [0.23, -0.28]], [[0.23, -0.06], [0.23, 0.02]]]],
  "'": [0.12, [[[0.09, -1.04], [0.04, -0.76]]]],
  '-': [0.34, [[[0.02, -0.48], [0.32, -0.48]]]],
  '(': [0.22, [[[0.2, -1.1], [0.03, -0.5], [0.2, 0.1]]]],
  ')': [0.22, [[[0.02, -1.1], [0.19, -0.5], [0.02, 0.1]]]],
  ' ': [0.28, []],
};
const GAP = 0.2;
const fit = (t) => [...t.toUpperCase()].filter((c) => CUTS[c]);
export const wordWidth = (t, size) => fit(t).reduce((w, c) => w + (CUTS[c][0] + GAP) * size, -GAP * size);
// Words, their middle at x, their foot at y: a glow behind, then the cuts. `C`: [the cut, its bright middle, its glow].
export function word(P, text, x, y, size, { C = [GOLD[1], GOLD[0], GOLD[2]], w = 0.21, halo = 0.55 } = {}) {
  let q = x - wordWidth(text, size) / 2;
  const all = [];
  for (const c of fit(text)) {
    for (const s of CUTS[c][1]) all.push(s.length > 2 ? cr(s.map(([a, b]) => [q + a * size, y + b * size]), false, 7) : s.map(([a, b]) => [q + a * size, y + b * size]));
    q += (CUTS[c][0] + GAP) * size;
  }
  const hw = Math.max(1.5, size * w);
  const full = (u) => 0.5 + 0.5 * Math.sin(Math.PI * u) ** 0.8;
  if (halo) for (const s of all) P.stroke(s, rgba(C[2], halo), hw * 1.5, { blur: size * 0.16 });
  for (const s of all) P.detail(poly(ribbon(s, (u) => hw * full(u), { n: s.length > 2 ? 1 : 6 })), C[0]);
  for (const s of all) P.detail(poly(ribbon(s, (u) => hw * 0.4 * full(u), { n: s.length > 2 ? 1 : 6 })), C[1]);
}
// What words are cut in: one long dark leaf, lacquered, a silver edge to it, its stalk at one end. Its middle at (x, y).
export function plaque(P, x, y, w, h, { C = DARK, rim = SILVER[2], lw = 2.2, stalk = true, dir = 1 } = {}) {
  const [a, b] = [w / 2, h / 2];
  const e = Math.min(h * 0.62, 14);
  const shape = (k) => { const [A, B] = [a - k, b - k]; return cr([[A + e * 0.9, 0], [A + e * 0.1, B * 0.62], [A - e * 0.9, B * 0.98], [0, B * 1.04], [-A + e * 0.9, B * 0.98], [-A - e * 0.1, B * 0.62], [-A - e * 0.9, 0], [-A - e * 0.1, -B * 0.62], [-A + e * 0.9, -B * 0.98], [0, -B * 1.04], [A - e * 0.9, -B * 0.98], [A + e * 0.1, -B * 0.62]].map(([p, q]) => [x + p, y + q]), true, 5); };
  if (stalk) { const s = [[x - dir * (a + e * 0.6), y], [x - dir * (a + e + 5), y - 1], [x - dir * (a + e + 9), y - 6]]; P.stroke(cr(s, false, 6), INK, 5.4); P.stroke(cr(s, false, 6), SILVER[2], 2.6); }
  const f = P.add(poly(shape(0)), lin(0, y - b, 0, y + b, [[0, rim], [1, SILVER[4]]]), true, { lw, lc: INK });
  const inn = P.detail(poly(shape(2.4)), lin(0, y - b, 0, y + b, [[0, C[3]], [0.5, C[4]], [1, C[5]]]), { clip: f });
  P.stroke([[x - a - e, y], [x + a + e, y]], rgba(C[1], 0.26), 1.4, { clip: inn });
  for (let k = -4; k <= 4; k++) for (const d of [-1, 1]) P.stroke([[x + (k * w) / 9, y], [x + (k * w) / 9 + dir * h * 0.4, y + d * b]], rgba(C[1], 0.17), 1.1, { clip: inn });
  P.stroke(cr([[x - a * 0.9, y - b * 0.7], [x, y - b * 0.84], [x + a * 0.9, y - b * 0.7]], false, 6), rgba(C[0], 0.5), 1.5, { clip: inn });
  return f;
}

// ---------- bits of a house ----------
// A window with a light on: round-topped, its middle at (x, y).
export function pane(P, x, y, w, h, { C = GOLD, bars = true, lw = 1.8, frame = SILVER, clip = null } = {}) {
  const arch = (k) => { const [a, b] = [w / 2 + k, h / 2 + k]; return cr([[-a, b], [-a, -b * 0.3], [-a * 0.7, -b * 0.86], [0, -b * 1.06], [a * 0.7, -b * 0.86], [a, -b * 0.3], [a, b]].map(([p, q]) => [x + p, y + q]), false, 5); };
  P.add(poly(arch(2.6)), lin(x - w / 2, 0, x + w / 2, 0, [[0, frame[1]], [1, frame[3]]]), true, { lw, lc: INK, ...(clip ? { clip } : {}) });
  const g = P.detail(poly(arch(0)), rad(x, y + h * 0.1, Math.max(w, h) * 0.8, [[0, C[0]], [0.45, C[1]], [1, C[2]]]));
  if (bars) { P.stroke([[x, y - h], [x, y + h]], rgba(C[4], 0.8), 1.5, { clip: g }); P.stroke([[x - w, y], [x + w, y]], rgba(C[4], 0.8), 1.5, { clip: g }); }
  P.stroke([[x - w * 0.32, y + h * 0.1], [x - w * 0.1, y - h * 0.34]], rgba('#ffffff', 0.7), 1.6, { clip: g });
  P.detail(rect(x - w / 2 - 4, y + h / 2 + 1.6, w + 8, 3.4), frame[2]);
  P.detail(rect(x - w / 2 - 4, y + h / 2 + 1.6, w + 8, 1.2), frame[0]);
  return g;
}
// A door, its foot at (x, y): round-topped, boarded, a knob. `C` its wood.
export function door(P, x, y, w, h, { C = OAK, frame = SILVER, knob = GOLD, lw = 2, dir = 1 } = {}) {
  const arch = (k) => [[-w / 2 - k, 3], [-w / 2 - k, -h * 0.6], [-w * 0.38 - k * 0.7, -h * 0.88 - k * 0.6], [0, -h - k], [w * 0.38 + k * 0.7, -h * 0.88 - k * 0.6], [w / 2 + k, -h * 0.6], [w / 2 + k, 3]].map(([p, q]) => [x + p, y + q]);
  P.add(poly(cr(arch(4), false, 6)), lin(x - w / 2, 0, x + w / 2, 0, [[0, frame[0]], [0.4, frame[1]], [1, frame[3]]]), true, { lw, lc: INK });
  const d = P.detail(poly(cr(arch(0), false, 6)), lin(x - w / 2, 0, x + w / 2, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]));
  P.stroke(cr(arch(0), false, 6), rgba(INK, 0.6), 1.3);
  for (const k of [-0.25, 0, 0.25]) P.stroke([[x + k * w, y + 3], [x + k * w, y - h]], rgba(C[4], 0.6), 1.3, { clip: d });
  for (const v of [0.24, 0.7]) { P.stroke([[x - w / 2, y - h * v], [x + w * 0.22, y - h * v]], rgba(C[5], 0.8), 3, { clip: d }); P.stroke([[x - w / 2, y - h * v - 0.8], [x + w * 0.22, y - h * v - 0.8]], rgba(C[1], 0.7), 1, { clip: d }); }
  P.detail(ell(x + dir * w * 0.3, y - h * 0.42, 2.2, 2.2), INK); P.detail(ell(x + dir * w * 0.3, y - h * 0.42 - 0.3, 1.6, 1.6), knob[1]);
  return d;
}
// Boards laid side by side: from (x, y), w long and h deep, the light along their top.
export function boards(P, x, y, w, h, { C = SILVER, lw = 2.2, seed = 1, step = 28, line = true } = {}) {
  const b = P.add(soft(x, y, w, h, 3), lin(0, y, 0, y + h, [[0, C[1]], [0.4, C[2]], [1, C[4]]]), line, { lw, lc: INK });
  P.stroke([[x, y + 1], [x + w, y + 1]], C[0], 2, { clip: b });
  for (let q = x + step * (0.4 + 0.6 * hash(seed)), k = 0; q < x + w - 6; q += step * (0.7 + 0.6 * hash(seed + k * 1.9)), k++) P.stroke([[q, y], [q, y + h]], rgba(C[5], 0.6), 1.3, { clip: b });
  for (let k = 0; k < w / 34; k++) { const q = x + w * hash(seed * 3 + k); P.stroke([[q, y + h * 0.55], [q + 10 + 8 * hash(k), y + h * 0.55]], rgba(C[4], 0.5), 1, { clip: b }); }
  return b;
}
// Roof shingles that are leaves, in rows, between two sides: at(u, v) the roof's own point, u across and v down.
export function shingles(P, at2, rows, per, C, clip, { r = 8, seed = 1 } = {}) {
  for (let j = rows - 1; j >= 0; j--) for (let i = -1; i <= per; i++) {
    const u = (i + 0.5 + (j % 2 ? 0.5 : 0)) / per;
    const [x, y] = at2(u, (j + 0.6) / rows);
    const h = hash(seed + j * 7.1 + i * 2.3);
    const t = clamp(u * 0.7 + 0.2 * h, 0, 0.99);
    const [c, d] = [mixHex(C[1], C[3], t), mixHex(C[3], C[4], t)];
    P.detail(ell(x, y + r * 0.26, r, r * 0.96), rgba(C[5], 0.75), { clip });
    P.detail(ell(x, y, r * 0.97, r * 0.92), c, { clip });
    P.detail(ell(x + r * 0.26, y + r * 0.2, r * 0.62, r * 0.6), rgba(d, 0.5), { clip });
    P.stroke([[x - r * 0.5, y - r * 0.3], [x - r * 0.1, y - r * 0.62], [x + r * 0.3, y - r * 0.6]], rgba(C[0], 0.5 * (1 - t)), 1.2, { clip });
  }
}
// a tuft of moss at a thing's foot
export function mossfoot(P, x, y, w, seed = 1) {
  for (let i = 0; i < w / 4; i++) { const q = x - w / 2 + i * 4 + 2 * hash(seed + i); const l = 4 + 6 * hash(seed * 2 + i); P.stroke([[q, y + 2], [q + 3 * (hash(seed + i * 3) - 0.5), y - l]], [MOSS[1], MOSS[2], MOSS[3]][i % 3], 1.8); }
}
