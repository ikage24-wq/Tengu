// What the Whispering Glade is made of: bluebells in every blue there is, petals with a vein down them, plum-dark stems that
// end in a curl, and words: a vine that grew along the letters, on a petal as pale as breath. Everything in it curls.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, glow } from '../harbor/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, glow };
export const INK = '#2a1c48';
export const BLUE = ['#f0ecff', '#c4bcff', '#938cf6', '#665ed8', '#463a9e', '#2e2268'];
export const GREEN = ['#f6ffc4', '#c8ee80', '#84cf66', '#44a062', '#277260', '#1b4a56'];
export const PLUM = ['#f0c8d4', '#b4849e', '#7e5480', '#573764', '#3a264e', '#261838'];
export const CREAM = ['#ffffff', '#fffaee', '#ffeadc', '#f4c6c4', '#bc829c'];
export const ROSE = ['#fff2ea', '#ffccbe', '#ff9c92', '#ec6a7c', '#b4406c', '#70285a'];
export const GOLD = ['#fffcd4', '#ffe480', '#f8b444', '#bc6c38', '#6c3a3a'];
export const APRI = ['#fff6e2', '#ffdcae', '#ffb878', '#ea8058', '#a84c54', '#642c50'];
export const LILAC = ['#fdf4ff', '#ecd2ff', '#cda2f6', '#9c6cd6', '#6a429e', '#402868'];
export const BUTTER = ['#fffff0', '#fff8c0', '#ffe884', '#eebc50', '#b07a40', '#644032'];
export const EARTH = ['#7c5888', '#573c6c', '#402a58', '#2e1e44', '#221636'];

// a heap of blossom's edge: a ring of soft bumps (`n` of them) round (x, y)
export const fluff = (x, y, r, seed = 1, n = Math.max(7, Math.round(r / 4.6)), sq = 0.86) => {
  const N = n * 7;
  const t = seed * 2.4;
  return poly(Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU + t; const b = r * (0.9 + 0.13 * Math.abs(Math.sin((i / N) * n * Math.PI)) + 0.03 * Math.sin(i * 0.37 + seed)); return [x + Math.cos(a) * b, y + Math.sin(a) * b * sq]; }));
};

// something standing on a floor (its origin its foot); something hung from its top that stands on a floor `h` down
const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// Points every `step` along a line, each with its way out: [x, y, nx, ny, how far along].
export function walk(pts, step = 5) {
  const out = [];
  let d = 0;
  let next = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!l) continue;
    const [tx, ty] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    while (next <= d + l) { const u = next - d; out.push([a[0] + tx * u, a[1] + ty * u, ty, -tx, next]); next += step; }
    d += l;
  }
  return out;
}
// A curl: from (x, y), setting off at angle `a`, winding in `turns` times; `dir` 1 clockwise.
export function curl(x, y, r, a, dir = 1, turns = 1.4, n = 26) {
  // (its middle is off to the side it turns to)
  const c = [x + Math.cos(a + (dir * Math.PI) / 2) * r, y + Math.sin(a + (dir * Math.PI) / 2) * r];
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const q = a - (dir * Math.PI) / 2 + dir * u * turns * TAU;
    const s = r * (1 - 0.86 * u);
    return [c[0] + Math.cos(q) * s, c[1] + Math.sin(q) * s];
  });
}

// ---------- stems and leaves ----------
// A stem along `pts`, `w` wide at its foot and `w1` at its tip: lit down its left, a seam of shade down its right.
export function stem(P, pts, w, w1 = w * 0.6, C = GREEN, { line = true, lw = 2, smoothed = false } = {}) {
  const c = smoothed ? pts : cr(pts, false, 8);
  const wide = (u) => lerp(w, w1, u);
  const b = P.add(poly(ribbon(c, wide, { n: 1 })), C[3], line, { lw, lc: INK });
  const off = (k) => walk(c, 6).map(([x, y, nx, ny, d]) => { const q = lerp(w, w1, clamp(d / (w * 40), 0, 1)) * k; return [x + nx * q, y + ny * q]; });
  P.stroke(off(0.34), rgba(C[5] ?? C[4], 0.42), w * 0.5, { clip: b });
  P.stroke(off(-0.3), C[2], w * 0.42, { clip: b });
  P.stroke(off(-0.44), rgba(C[0], 0.62), Math.max(0.9, w * 0.16), { clip: b });
  return b;
}
// A pointed leaf from (x, y) out along `a`, `l` long and `w` wide, bending by `bend`, its vein down it.
export function leaf(P, x, y, l, w, a, { C = GREEN, bend = 0.3, line = true, lw = 1.8, veins = true, clip = null } = {}) {
  const mid = Array.from({ length: 9 }, (_, i) => { const u = i / 8; const q = a + bend * u; return [x + Math.cos(q) * l * u, y + Math.sin(q) * l * u]; });
  const W = (u) => w * Math.sin(Math.PI * (0.06 + 0.94 * u) ** 0.8) + 0.4;
  const b = P.add(poly(ribbon(mid, W, { n: 2 })), lin(x, y - w, x, y + w + Math.abs(Math.sin(a)) * l * 0.4, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), line, { lw, lc: INK, ...(clip ? { clip } : {}) });
  const half = mid.map(([p, q], i) => { const u = i / 8; const t = a + bend * u; return [p - Math.sin(t) * W(u) * 0.27, q + Math.cos(t) * W(u) * 0.27]; });
  P.band(b, half, (u) => W(u) * 0.52, rgba(C[4], 0.42));
  P.stroke(mid, rgba(C[0], 0.75), 1.1, { clip: b });
  if (veins) for (let i = 2; i < 8; i++) for (const d of [-1, 1]) { const t = a + (bend * i) / 8; const s = W(i / 8) * 0.46; P.stroke([mid[i], [mid[i][0] + Math.cos(t + d * 0.9) * s, mid[i][1] + Math.sin(t + d * 0.9) * s]], rgba(d > 0 ? C[4] : C[0], 0.4), 0.8, { clip: b }); }
  return b;
}

// ---------- flowers ----------
// One bluebell hanging from (x, y), `h` deep: a cap, a bell that nips in and flares, its hem curling back in points.
export function bluebell(P, x, y, h, { C = BLUE, a = 0, line = true, lw = 1.4, open = 1, stamens = true } = {}) {
  const w = h * 0.42;
  const R = ([px, py]) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
  const side = (d) => [[d * w * 0.3, 0], [d * w * 0.94, h * 0.2], [d * w * 0.92, h * 0.5], [d * w * 0.86, h * 0.72], [d * w * (1.06 + 0.34 * open), h * 0.94]];
  const hem = [];
  for (let k = 0; k < 4; k++) { const u0 = 1 - k / 2; const u1 = 1 - (k + 1) / 2; const W = w * (1.06 + 0.34 * open); if (k) hem.push([u0 * W, h * 0.86]); hem.push([((u0 + u1) / 2) * W * 1.02, h * (1.04 + 0.02 * (k % 2))]); }
  if (stamens) for (const d of [-0.3, 0.1, 0.42]) { const [p, q] = [R([d * w, h * 0.8]), R([d * w * 1.2, h * 1.16])]; P.stroke([p, q], GOLD[1], 1.2); P.detail(ell(...q, 1.3, 1.3), GOLD[2]); }
  const b = P.add(poly([...cr([...side(1)].map(R), false, 6), ...hem.map(R), ...cr([...side(-1)].reverse().map(R), false, 6)]), lin(x, y, ...R([0, h]), [[0, C[3]], [0.45, C[2]], [1, C[1]]]), line, { lw, lc: INK });
  P.band(b, [[w * 0.62, h * 0.06], [w * 0.7, h * 0.5], [w * 0.8, h]].map(R), w * 0.62, rgba(C[4], 0.5));
  P.band(b, [[-w * 0.5, h * 0.1], [-w * 0.56, h * 0.5], [-w * 0.72, h]].map(R), w * 0.3, rgba(C[0], 0.62));
  for (const d of [-0.16, 0.3]) P.stroke([[d * w * 0.5, h * 0.1], [d * w, h * 0.6], [d * w * 1.3, h]].map(R), rgba(C[4], 0.45), 0.9, { clip: b });
  P.add(smooth([[-w * 0.4, 1], [0, -h * 0.1], [w * 0.4, 1], [w * 0.2, h * 0.12], [0, h * 0.06], [-w * 0.2, h * 0.12]].map(R)), PLUM[2], line, { lw: lw * 0.8, lc: INK });
  return b;
}
// A trumpet, pointing up from its neck at (0, 0): `l` long, its mouth `r` across and turned a little to you, with `n`
// lobes. `C` its colour, `D` its throat's. Its back petals first, the throat, then its front wall.
export function trumpet(P, l, r, { C = CREAM, D = ROSE, n = 7, neck = 5, flare = 1, lw = 2, spots = true, seed = 1 } = {}) {
  const my = -l; // the mouth's middle
  const ry = r * 0.36;
  const rim = (k) => Array.from({ length: n * 4 }, (_, i) => { const q = (i / (n * 4)) * TAU; const b = 1 + 0.1 * flare * Math.cos(q * n) + 0.03 * Math.sin(q * 3 + seed); return [Math.cos(q) * r * b * k, my + Math.sin(q) * ry * b * k]; });
  const wall = [[-neck, 2], [-neck * 1.1, -l * 0.34], [-r * 0.4, -l * 0.68], [-r * 0.98, my + ry * 0.1]];
  const cone = P.add(poly([...cr(wall, false, 8), ...cr(wall.map(([x, y]) => [-x, y]).reverse(), false, 8)]), lin(-r * 0.7, 0, r * 0.7, 0, [[0, C[1]], [0.36, C[0]], [0.7, C[2]], [1, C[3]]]), true, { lw, lc: INK });
  P.band(cone, [[neck * 0.6, 2], [neck, -l * 0.34], [r * 0.36, -l * 0.7], [r * 0.9, my]], (u) => 3 + r * 0.5 * u, rgba(C[4] ?? C[3], 0.34));
  for (const d of [-0.62, -0.2, 0.3, 0.7]) P.stroke(cr([[d * neck, 0], [d * neck * 1.2, -l * 0.36], [d * r * 0.5, -l * 0.72], [d * r, my]], false, 6), rgba(D[3], 0.34), 1.2, { clip: cone });
  P.detail(rect(-neck - 3, -l * 0.16, neck * 2 + 6, l * 0.2), rgba(GREEN[2], 0.5), { clip: cone });
  const lip = P.add(smooth(rim(1), 3), lin(0, my - ry, 0, my + ry, [[0, C[2]], [0.5, C[0]], [1, C[1]]]), true, { lw, lc: INK });
  for (let k = 0; k < n; k++) { const q = ((k + 0.5) / n) * TAU; P.stroke([[Math.cos(q) * r * 0.5, my + Math.sin(q) * ry * 0.5], [Math.cos(q) * r * 0.9, my + Math.sin(q) * ry * 0.9]], rgba(D[2], 0.5), 1.4, { clip: lip }); }
  const throat = smooth(rim(0.56), 3);
  P.detail(throat, rad(0, my + ry * 0.14, r * 0.6, [[0, D[5] ?? D[4]], [0.5, D[4]], [0.82, D[3]], [1, D[2]]]), { clip: lip });
  if (spots) for (let k = 0; k < 9; k++) { const q = (k / 9) * TAU + seed; P.detail(ell(Math.cos(q) * r * 0.62, my + Math.sin(q) * ry * 0.62, 1.5, 1), rgba(D[4], 0.6), { clip: lip }); }
  P.stroke(Array.from({ length: 12 }, (_, i) => { const q = Math.PI * (1.12 + (0.76 * i) / 11); return [Math.cos(q) * r * 0.86, my + Math.sin(q) * ry * 0.84]; }), rgba('#ffffff', 0.85), 1.5, { clip: lip });
  return { cone, lip };
}

// ---------- words ----------
// The letters, each the way a vine would go: [width, [stroke, ...]], points from the foot (y 0) to the top (y -1).
const O = [[0.34, -1], [0.1, -0.84], [0.02, -0.46], [0.13, -0.1], [0.35, 0], [0.59, -0.13], [0.68, -0.52], [0.58, -0.87], [0.34, -1]];
const P0 = [[[0.08, 0], [0.07, -1]], [[0.07, -1], [0.43, -0.98], [0.56, -0.75], [0.42, -0.5], [0.1, -0.46]]];
export const VINES = {
  A: [0.7, [[[0, 0], [0.17, -0.52], [0.34, -1]], [[0.34, -1], [0.52, -0.52], [0.69, 0]], [[0.12, -0.33], [0.56, -0.33]]]],
  B: [0.6, [[[0.08, 0], [0.07, -1]], [[0.07, -1], [0.4, -0.98], [0.5, -0.77], [0.36, -0.56], [0.1, -0.54]], [[0.1, -0.54], [0.45, -0.5], [0.58, -0.27], [0.43, -0.03], [0.08, 0]]]],
  C: [0.62, [[[0.6, -0.8], [0.42, -0.99], [0.16, -0.9], [0.02, -0.5], [0.14, -0.1], [0.4, 0], [0.61, -0.17]]]],
  D: [0.66, [[[0.08, 0], [0.07, -1]], [[0.07, -1], [0.42, -0.93], [0.62, -0.5], [0.42, -0.07], [0.08, 0]]]],
  E: [0.56, [[[0.54, -1], [0.16, -0.99], [0.07, -0.88], [0.07, -0.5], [0.07, -0.12], [0.16, -0.01], [0.55, 0]], [[0.1, -0.52], [0.45, -0.52]]]],
  F: [0.54, [[[0.54, -1], [0.16, -0.99], [0.07, -0.88], [0.07, -0.5], [0.07, 0]], [[0.1, -0.53], [0.43, -0.53]]]],
  G: [0.66, [[[0.6, -0.82], [0.42, -0.99], [0.16, -0.9], [0.02, -0.5], [0.14, -0.1], [0.4, 0], [0.6, -0.14], [0.61, -0.42]], [[0.38, -0.43], [0.66, -0.43]]]],
  H: [0.65, [[[0.07, 0], [0.07, -1]], [[0.58, 0], [0.58, -1]], [[0.08, -0.52], [0.57, -0.52]]]],
  I: [0.2, [[[0.1, 0], [0.1, -1]]]],
  J: [0.48, [[[0.42, -1], [0.42, -0.6], [0.41, -0.22], [0.28, -0.01], [0.1, -0.03], [0, -0.2]]]],
  K: [0.6, [[[0.07, 0], [0.07, -1]], [[0.55, -1], [0.32, -0.66], [0.09, -0.46]], [[0.22, -0.56], [0.4, -0.3], [0.59, 0]]]],
  L: [0.5, [[[0.07, -1], [0.07, -0.5], [0.07, -0.12], [0.16, -0.01], [0.5, 0]]]],
  M: [0.84, [[[0.04, 0], [0.09, -0.5], [0.15, -1]], [[0.15, -1], [0.28, -0.6], [0.42, -0.28]], [[0.42, -0.28], [0.56, -0.6], [0.69, -1]], [[0.69, -1], [0.75, -0.5], [0.8, 0]]]],
  N: [0.65, [[[0.07, 0], [0.07, -1]], [[0.07, -1], [0.32, -0.5], [0.58, 0]], [[0.58, 0], [0.58, -1]]]],
  O: [0.7, [O]],
  P: [0.58, P0],
  Q: [0.72, [O, [[0.42, -0.28], [0.72, 0.06]]]],
  R: [0.62, [...P0, [[0.28, -0.47], [0.44, -0.25], [0.6, 0]]]],
  S: [0.57, [[[0.52, -0.84], [0.33, -1], [0.1, -0.92], [0.06, -0.7], [0.27, -0.54], [0.48, -0.41], [0.54, -0.2], [0.36, 0], [0.12, -0.03], [0, -0.2]]]],
  T: [0.6, [[[0, -0.97], [0.3, -1], [0.6, -0.97]], [[0.3, -1], [0.3, 0]]]],
  U: [0.66, [[[0.07, -1], [0.07, -0.6], [0.08, -0.24], [0.2, -0.03], [0.34, 0], [0.48, -0.03], [0.59, -0.24], [0.6, -0.6], [0.6, -1]]]],
  V: [0.64, [[[0.02, -1], [0.17, -0.5], [0.32, 0]], [[0.32, 0], [0.47, -0.5], [0.62, -1]]]],
  W: [0.88, [[[0.02, -1], [0.13, -0.5], [0.24, 0]], [[0.24, 0], [0.34, -0.36], [0.44, -0.7]], [[0.44, -0.7], [0.54, -0.36], [0.64, 0]], [[0.64, 0], [0.75, -0.5], [0.86, -1]]]],
  X: [0.62, [[[0.04, -1], [0.31, -0.5], [0.58, 0]], [[0.58, -1], [0.31, -0.5], [0.04, 0]]]],
  Y: [0.64, [[[0.02, -1], [0.16, -0.7], [0.32, -0.46]], [[0.62, -1], [0.47, -0.7], [0.32, -0.46], [0.31, 0]]]],
  Z: [0.6, [[[0.05, -0.98], [0.56, -0.98]], [[0.56, -0.98], [0.04, -0.01]], [[0.04, -0.01], [0.6, -0.01]]]],
  '!': [0.2, [[[0.1, -1], [0.1, -0.32]], [[0.1, -0.03], [0.1, -0.01]]]],
  '?': [0.5, [[[0.03, -0.78], [0.14, -0.97], [0.38, -0.96], [0.47, -0.75], [0.3, -0.52], [0.24, -0.3]], [[0.24, -0.03], [0.24, -0.01]]]],
  "'": [0.14, [[[0.1, -1.02], [0.05, -0.78]]]],
  ' ': [0.28, []],
};
const GAP = 0.2;
const fit = (text) => [...text.toUpperCase()].filter((c) => VINES[c]);
export const wordWidth = (text, size) => fit(text).reduce((w, c) => w + (VINES[c][0] + GAP) * size, -GAP * size);
// Words of vine, their middle at (x, y) (the foot of the letters), with a flourish off each end.
export function word(P, text, x, y, size, seed = 1, { C = [LILAC[1], BLUE[3], BLUE[4], INK], w = 0.19, flourish = true, leaves = true } = {}) {
  let q = x - wordWidth(text, size) / 2;
  const all = [];
  const ch = fit(text);
  ch.forEach((c, i) => {
    const lift = (hash(seed + i * 2.9) - 0.5) * size * 0.08;
    for (const s of VINES[c][1]) all.push(cr(s.map(([a, b]) => [q + a * size, y + b * size + lift]), false, 5));
    q += (VINES[c][0] + GAP) * size;
  });
  const hw = Math.max(1.3, size * w);
  if (flourish) for (const d of [-1, 1]) {
    const ex = x + d * (wordWidth(text, size) / 2 + size * 0.22);
    all.push([[ex - d * size * 0.02, y - size * 0.1], ...curl(ex + d * size * 0.2, y - size * 0.12, size * 0.28, d > 0 ? 0 : Math.PI, -d, 1.2, 14)]);
  }
  for (const s of all) P.stroke(s, C[3], hw + 1.1);
  for (const s of all) P.stroke(s, C[1], hw - 0.2);
  for (const s of all) P.stroke(s.map(([a, b]) => [a - hw * 0.16, b - hw * 0.18]), rgba(C[0], 0.72), hw * 0.3);
  if (leaves && size > 7) all.forEach((s, k) => {
    if (hash(seed * 1.7 + k * 3.1) < 0.6) return;
    const [a, b] = s.at(hash(seed + k) > 0.5 ? 0 : -1);
    const t = hash(seed + k * 5) * TAU;
    leaf(P, a, b, size * 0.3, size * 0.17, t, { lw: 0.9, veins: false, bend: 0.5 });
  });
}
// What words are written on: a long pale petal, its two ends curling. Its middle at (x, y), `w` by `h`.
export function petal(P, x, y, w, h, { C = CREAM, lw = 2, sag = 0, seed = 1, curls = true } = {}) {
  const X = (u) => x - w / 2 + w * u;
  const S = (u) => sag * 4 * u * (1 - u) + 1.4 * Math.sin(u * 7 + seed);
  const N = 10;
  const top = Array.from({ length: N + 1 }, (_, i) => [X(i / N), y - h / 2 + S(i / N)]);
  const bot = Array.from({ length: N + 1 }, (_, i) => [X(1 - i / N), y + h / 2 + S(1 - i / N) * 0.8]);
  if (curls) for (const d of [-1, 1]) {
    const c = curl(x + d * (w / 2 - 2), y + h / 2 - 1 + S(d < 0 ? 0 : 1), h * 0.3, d > 0 ? 0 : Math.PI, -d, 0.9, 18);
    P.add(poly(ribbon(c, (u) => h * 0.5 * (1 - 0.7 * u), { n: 1 })), d < 0 ? C[2] : C[3], true, { lw: lw * 0.9, lc: INK });
  }
  const b = P.add(poly([...cr(top, false, 3), [x + w / 2 + h * 0.16, y + S(1)], ...cr(bot, false, 3), [x - w / 2 - h * 0.16, y + S(0)]]), lin(0, y - h / 2, 0, y + h / 2, [[0, C[0]], [0.6, C[1]], [1, C[2]]]), true, { lw, lc: INK });
  for (let k = 0; k < 4; k++) { const v = (k + 0.7) / 4.6; P.stroke(Array.from({ length: 9 }, (_, i) => [X(i / 8), y - h / 2 + h * v + S(i / 8) + Math.sin(i + k)]), rgba(C[3], 0.28), 0.9, { clip: b }); }
  P.stroke(bot.map(([a, c]) => [a, c - 1.4]), rgba(C[3], 0.75), 2.4, { clip: b });
  return b;
}
