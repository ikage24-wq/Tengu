// What Moonleaf Grove is made of: silver wood with a few birch marks round it, round leaves with a small point that are
// moonlight on one side and dusk on the other, moss, moon-blue flagstones, candle light, and words: cut through a dusky
// leaf in crescents, with a light behind them. Each thing's outline is its own colour, deeper (bossart/kit.js OWN).
import { TAU, OWN, piece as anyPiece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, glow } from '../harbor/paint.js';
import { crown as heap } from '../farkit.js';

export { TAU, OWN, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, glow, heap };
export const piece = (key, box, build, o = {}) => anyPiece(key, box, build, { lw: 2, ...o, out: OWN });
// (a soft violet, for what's written small and the edge of a thin line: never round a thing)
export const INK = '#6f6ca8';
export const SILVER = ['#ffffff', '#f5f4ff', '#dedff5', '#bcc0e4', '#989ccd', '#797cb4', '#63649a'];
export const LIT = ['#fffff6', '#f3fbea', '#d5f0e0', '#acdad4', '#88bacb', '#6c98b8'];
export const DARK = ['#c8d0f6', '#a0abe6', '#808bd0', '#686fb8', '#565ba0', '#4b4d8c'];
export const MOSS = ['#f0fbd2', '#c6ebc0', '#98d6b4', '#6cbaa8', '#519a9c', '#427c8c'];
export const STONE = ['#ffffff', '#edecfb', '#d0d1ee', '#afb2da', '#8c8fbe', '#6e70a0'];
export const SOIL = ['#a6a2d2', '#8c88bd', '#7874a9', '#676397', '#5a5686'];
export const GOLD = ['#fffde6', '#fff0b6', '#ffda8a', '#f2ae68', '#c98466', '#94626a'];
export const PLUM = ['#fbeafc', '#e7caf3', '#c6a0e1', '#a27fc8', '#7f62a6', '#665088'];
export const FOX = ['#fff4e6', '#ffddba', '#ffba88', '#f0926e', '#c57068', '#8e5668'];
export const ROSE = ['#fff4f6', '#ffdce5', '#ffb6c9', '#ea8ca9', '#b86c92', '#845478'];
export const CREAM = ['#ffffff', '#fffbf5', '#fdf1e6', '#eedadb', '#c4aac5', '#8e7ca8'];
export const OAK = ['#fff1de', '#f5d3b0', '#deae8c', '#b6847a', '#8e6672', '#6c5064'];
export const TEAL = ['#ecfffc', '#c2f3f0', '#90dae1', '#6cb6cd', '#5692b5', '#467498'];
export const O = { lw: 2.2 };

// a colour's own deep edge, and a thin thing drawn as one line: its edge, its colour, a little light down it
export const own = (c) => mixHex(c, '#57508c', 0.5);
export function thread(P, pts, w, C, o = {}) {
  P.stroke(pts, own(C), w + 1.6, o);
  P.stroke(pts, C, w, o);
  if (w > 1.6) P.stroke(pts.map(([x, y]) => [x - w * 0.2, y - w * 0.16]), rgba(mixHex(C, '#ffffff', 0.6), 0.7), w * 0.3, o);
}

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
  const b = P.add(poly(ribbon(c, W, { n: 1 })), mixHex(C[1], C[2], 0.7), line, { lw, ...(clip ? { clip } : {}) });
  const N = c.length;
  const side = (k) => c.map(([x, y], i) => {
    const [a, d] = [c[Math.max(0, i - 1)], c[Math.min(N - 1, i + 1)]];
    const l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1;
    let [nx, ny] = [-(d[1] - a[1]) / l, (d[0] - a[0]) / l];
    // (always to the left, or up where it lies flat)
    if (nx * 0.9 + ny * 0.5 > 0) { nx = -nx; ny = -ny; }
    return [x + nx * W(i / (N - 1)) * k, y + ny * W(i / (N - 1)) * k];
  });
  // (light and shade melt into each other round it: nothing on it has an edge)
  const cl = (blur) => ({ clip: clip ? [b, clip] : b, blur });
  P.stroke(side(-0.34), rgba(C[3], 0.85), w * 0.42, cl(w * 0.1));
  P.stroke(side(-0.5), rgba(C[4], 0.7), w * 0.2, cl(w * 0.07));
  P.stroke(side(0.3), C[0], w * 0.26, cl(w * 0.09));
  if (marks) {
    let d = 0;
    let k = 0;
    const [L, R] = [side(0.5), side(-0.5)];
    for (let i = 2; i < N - 1; i++) {
      d += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
      if (d < Math.min(w * 0.4 + 12, 38)) continue;
      d = 0; k++;
      const h = hash(seed * 3.1 + k * 1.7);
      if (h < 1 - 0.8 * marks) continue;
      const from = h > 0.6 ? -0.04 : 0.36 * hash(seed + k);
      const to = from + (0.2 + 0.3 * hash(seed * 2 + k * 3)) * (w > 60 ? 0.6 : 1);
      const off = w > 60 ? 0.34 * hash(seed * 4 + k * 2.3) : 0;
      const q = (v) => { const u = v + off; return [lerp(L[i][0], R[i][0], u), lerp(L[i][1], R[i][1], u) + 1.4 * Math.sin(Math.PI * u)]; };
      P.band(b, [q(from), q((from + to) / 2), q(to)], (u) => (1 + Math.min(w, 60) * 0.026) * Math.sin(Math.PI * (0.06 + 0.88 * u)), rgba(C[4], 0.6));
    }
  }
  return b;
}
// A little hollow in the wood with a light on inside (never a dark hole).
export function knot(P, x, y, rx, ry, clip) {
  P.detail(ell(x, y, rx * 1.5, ry * 1.4), rgba(SILVER[4], 0.4), { clip, blur: rx * 0.2 });
  P.detail(ell(x - rx * 0.06, y - ry * 0.06, rx * 1.18, ry * 1.16), SILVER[0], { clip });
  P.detail(ell(x, y, rx, ry), rad(x, y + ry * 0.4, ry * 1.5, [[0, GOLD[0]], [0.4, GOLD[1]], [0.8, '#f4bfa0'], [1, '#c496b0']]), { clip });
}

// ---------- leaves ----------
// One moonleaf: round as a coin, and lit like a little moon, a crescent of shade down its far side. Its stalk end at (x, y),
// pointing along `a`. `at` which way the light comes from.
export function moonleaf(P, x, y, r, a, C = LIT, { line = true, lw = 1.6, vein = r > 7.5 } = {}) {
  const [cx, cy] = [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9];
  const pts = Array.from({ length: 18 }, (_, i) => { const q = (i / 18) * TAU; const [u, v] = [Math.cos(q) * (i === 0 ? 1.5 : i === 1 || i === 17 ? 1.16 : 1) * r, Math.sin(q) * r * (Math.cos(q) > 0 ? 0.8 - 0.14 * Math.cos(q) ** 2 : 0.8)]; return [cx + Math.cos(a) * u - Math.sin(a) * v, cy + Math.sin(a) * u + Math.cos(a) * v]; });
  const b = P.add(poly(cr(pts, true, 4)), lin(cx - r * 0.7, cy - r * 0.8, cx + r * 0.7, cy + r * 0.9, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), line, { lw });
  P.detail(ell(cx + r * 0.36, cy + r * 0.5, r * 0.9, r * 0.7), rgba(C[4], 0.34), { clip: b, blur: r * 0.24 });
  P.detail(ell(cx - r * 0.34, cy - r * 0.42, r * 0.5, r * 0.36, -0.7), rgba(C[0], 0.85), { clip: b, blur: r * 0.14 });
  if (vein) P.stroke([[x, y], [cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66]], rgba(C[4], 0.45), Math.max(0.7, r * 0.07), { clip: b });
  return b;
}
// A head of moonleaves: one soft heap with light on its shoulders, real leaves standing out round its edge and a few more
// lying in the light (never hundreds of them side by side: that reads as scales).
export function leaves(P, x, y, R, seed = 1, C = LIT, { r = 10, sq = 0.82, lw = 1.8 } = {}) {
  const n = Math.max(5, Math.round(R / 6));
  for (let i = 0; i < n; i++) {
    const q = Math.PI * (0.06 + (1.9 * i) / n) + 0.4 * hash(seed + i) + seed;
    const s = r * (0.8 + 0.3 * hash(seed * 3 + i));
    moonleaf(P, x + Math.cos(q) * (R * 0.94 - s * 0.6), y + Math.sin(q) * (R * sq * 0.94 - s * 0.4), s, q + 0.5 * (hash(seed * 5 + i) - 0.5), Math.sin(q) > 0.2 ? C.map((c, k) => C[Math.min(5, k + 1)]) : C, { lw });
  }
  heap(P, x, y, R * 0.64, R * sq * 0.6, R > 40 ? 15 : 9, R * 0.36, [C[1], mixHex(C[1], C[2], 0.8), C[3]], seed, { line: true, shade: C[4], gloss: 0.55 });
  const T = [C[0], C[1], mixHex(C[1], C[2], 0.5), C[2], C[3], C[3]];
  for (let i = 0; i < R / 20; i++) { const q = seed * 1.7 + i * 2.4; const d = 0.5 + 0.35 * hash(seed * 2 + i); moonleaf(P, x + Math.cos(q) * R * d * 0.8, y + Math.sin(q) * R * sq * d * 0.66 - R * 0.08, r * 0.74, Math.PI / 2 + 1.6 * (hash(seed + i * 3) - 0.5), T, { line: false, vein: false }); }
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
export function word(P, text, x, y, size, { C = [GOLD[1], GOLD[0], GOLD[2]], w = 0.24, halo = 0.5 } = {}) {
  let q = x - wordWidth(text, size) / 2;
  const all = [];
  for (const c of fit(text)) {
    for (const s of CUTS[c][1]) all.push(s.length > 2 ? cr(s.map(([a, b]) => [q + a * size, y + b * size]), false, 7) : s.map(([a, b]) => [q + a * size, y + b * size]));
    q += (CUTS[c][0] + GAP) * size;
  }
  const hw = Math.max(1.5, size * w);
  // (each stroke a sliver of moon: a point at either end, full in its middle)
  const full = (u) => 0.3 + 0.7 * Math.sin(Math.PI * u) ** 0.8;
  if (halo) for (const s of all) P.stroke(s, rgba(C[2], halo), hw * 1.5, { blur: size * 0.16 });
  for (const s of all) P.detail(poly(ribbon(s, (u) => hw * full(u), { n: s.length > 2 ? 1 : 6 })), C[0]);
  for (const s of all) P.detail(poly(ribbon(s, (u) => hw * 0.4 * full(u), { n: s.length > 2 ? 1 : 6 })), C[1]);
}
// What words are cut in: one long dark leaf, lacquered, a silver edge to it, its stalk at one end. Its middle at (x, y).
export function plaque(P, x, y, w, h, { C = DARK, rim = SILVER[1], lw = 2, stalk = true, dir = 1 } = {}) {
  const [a, b] = [w / 2, h / 2];
  const e = Math.min(h * 0.62, 14);
  const shape = (k) => { const [A, B] = [a - k, b - k]; return cr([[A + e * 0.9, 0], [A + e * 0.1, B * 0.62], [A - e * 0.9, B * 0.98], [0, B * 1.04], [-A + e * 0.9, B * 0.98], [-A - e * 0.1, B * 0.62], [-A - e * 0.9, 0], [-A - e * 0.1, -B * 0.62], [-A + e * 0.9, -B * 0.98], [0, -B * 1.04], [A - e * 0.9, -B * 0.98], [A + e * 0.1, -B * 0.62]].map(([p, q]) => [x + p, y + q]), true, 5); };
  if (stalk) { const s = [[x - dir * (a + e * 0.6), y], [x - dir * (a + e + 5), y - 1], [x - dir * (a + e + 9), y - 6]]; P.stroke(cr(s, false, 6), INK, 4.4); P.stroke(cr(s, false, 6), SILVER[2], 2.6); }
  const f = P.add(poly(shape(0)), lin(0, y - b, 0, y + b, [[0, rim], [1, SILVER[3]]]), true, { lw });
  const inn = P.detail(poly(shape(2.2)), lin(0, y - b, 0, y + b, [[0, C[3]], [0.6, C[4]], [1, C[5]]]), { clip: f });
  P.stroke([[x - a - e, y], [x + a + e, y]], rgba(C[1], 0.2), 1.3, { clip: inn });
  for (const k of [-3, -1, 1, 3]) for (const d of [-1, 1]) P.stroke([[x + (k * w) / 8, y], [x + (k * w) / 8 + dir * h * 0.4, y + d * b]], rgba(C[1], 0.13), 1.1, { clip: inn });
  P.stroke(cr([[x - a * 0.9, y - b * 0.72], [x, y - b * 0.86], [x + a * 0.9, y - b * 0.72]], false, 6), rgba(C[0], 0.42), 2, { clip: inn, blur: 1 });
  return f;
}

// ---------- bits of a house ----------
// A window with a light on: round-topped, its middle at (x, y).
export function pane(P, x, y, w, h, { C = GOLD, bars = true, lw = 1.8, frame = SILVER, clip = null } = {}) {
  const arch = (k) => { const [a, b] = [w / 2 + k, h / 2 + k]; return cr([[-a, b], [-a, -b * 0.3], [-a * 0.7, -b * 0.86], [0, -b * 1.06], [a * 0.7, -b * 0.86], [a, -b * 0.3], [a, b]].map(([p, q]) => [x + p, y + q]), false, 5); };
  P.add(poly(arch(2.6)), lin(x - w / 2, 0, x + w / 2, 0, [[0, frame[1]], [1, frame[3]]]), true, { lw, ...(clip ? { clip } : {}) });
  const g = P.detail(poly(arch(0)), rad(x, y + h * 0.1, Math.max(w, h) * 0.8, [[0, C[0]], [0.45, C[1]], [1, C[2]]]));
  if (bars) { P.stroke([[x, y - h], [x, y + h]], rgba(C[4], 0.55), 1.4, { clip: g }); P.stroke([[x - w, y], [x + w, y]], rgba(C[4], 0.55), 1.4, { clip: g }); }
  P.stroke([[x - w * 0.32, y + h * 0.1], [x - w * 0.1, y - h * 0.34]], rgba('#ffffff', 0.7), 1.6, { clip: g });
  P.detail(rect(x - w / 2 - 4, y + h / 2 + 1.6, w + 8, 3.4), frame[2]);
  P.detail(rect(x - w / 2 - 4, y + h / 2 + 1.6, w + 8, 1.2), frame[0]);
  return g;
}
// A door, its foot at (x, y): round-topped, boarded, a knob. `C` its wood.
export function door(P, x, y, w, h, { C = OAK, frame = SILVER, knob = GOLD, lw = 2, dir = 1 } = {}) {
  const arch = (k) => [[-w / 2 - k, 3], [-w / 2 - k, -h * 0.6], [-w * 0.38 - k * 0.7, -h * 0.88 - k * 0.6], [0, -h - k], [w * 0.38 + k * 0.7, -h * 0.88 - k * 0.6], [w / 2 + k, -h * 0.6], [w / 2 + k, 3]].map(([p, q]) => [x + p, y + q]);
  P.add(poly(cr(arch(4), false, 6)), lin(x - w / 2, 0, x + w / 2, 0, [[0, frame[0]], [0.4, frame[1]], [1, frame[3]]]), true, { lw });
  const d = P.detail(poly(cr(arch(0), false, 6)), lin(x - w / 2, 0, x + w / 2, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]));
  P.stroke(cr(arch(0), false, 6), rgba(C[4], 0.7), 1.2);
  for (const k of [-0.25, 0, 0.25]) P.stroke([[x + k * w, y + 3], [x + k * w, y - h]], rgba(C[4], 0.35), 1.2, { clip: d });
  for (const v of [0.24, 0.7]) { P.stroke([[x - w / 2, y - h * v], [x + w * 0.22, y - h * v]], rgba(C[4], 0.75), 2.6, { clip: d }); P.stroke([[x - w / 2, y - h * v - 0.8], [x + w * 0.22, y - h * v - 0.8]], rgba(C[1], 0.7), 1, { clip: d }); }
  P.detail(ell(x + dir * w * 0.3, y - h * 0.42, 2.4, 2.4), knob[4]); P.detail(ell(x + dir * w * 0.3, y - h * 0.42 - 0.3, 1.8, 1.8), knob[1]);
  return d;
}
// Boards laid side by side: from (x, y), w long and h deep, the light along their top.
export function boards(P, x, y, w, h, { C = SILVER, lw = 2.2, seed = 1, step = 28, line = true } = {}) {
  const b = P.add(soft(x, y, w, h, 3), lin(0, y, 0, y + h, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), line, { lw });
  P.stroke([[x, y + 1], [x + w, y + 1]], C[0], 2, { clip: b });
  for (let q = x + step * (0.4 + 0.6 * hash(seed)), k = 0; q < x + w - 6; q += step * (0.7 + 0.6 * hash(seed + k * 1.9)), k++) P.stroke([[q, y], [q, y + h]], rgba(C[4], 0.55), 1.2, { clip: b });
  for (let k = 0; k < w / 60; k++) { const q = x + w * hash(seed * 3 + k); P.stroke([[q, y + h * 0.55], [q + 10 + 8 * hash(k), y + h * 0.55]], rgba(C[4], 0.5), 1, { clip: b }); }
  return b;
}
// Roof shingles that are leaves, in rows, between two sides: at(u, v) the roof's own point, u across and v down.
export function shingles(P, at2, rows, per, C, clip, { r = 8, seed = 1 } = {}) {
  for (let j = rows - 1; j >= 0; j--) for (let i = -1; i <= per; i++) {
    const u = (i + 0.5 + (j % 2 ? 0.5 : 0)) / per;
    const [x, y] = at2(u, (j + 0.6) / rows);
    const t = clamp(u * 0.7 + 0.24 * hash(seed + j * 7.1 + i * 2.3), 0, 0.99);
    P.detail(ell(x, y + r * 0.2, r, r * 0.94), rgba(C[4], 0.3), { clip });
    P.detail(ell(x, y, r * 0.98, r * 0.92), lin(x, y - r, x, y + r, [[0, mixHex(C[2], C[3], t)], [1, mixHex(C[1], C[3], t * 0.9)]]), { clip });
  }
}
// a tuft of moss at a thing's foot
export function mossfoot(P, x, y, w, seed = 1) {
  for (let i = 0; i < w / 6; i++) { const q = x - w / 2 + i * 6 + 2 * hash(seed + i); const l = 4 + 6 * hash(seed * 2 + i); P.stroke([[q, y + 2], [q + 3 * (hash(seed + i * 3) - 0.5), y - l]], [MOSS[1], MOSS[2], MOSS[3]][i % 3], 1.8); }
}
