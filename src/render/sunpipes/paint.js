// What the Crystal Cave is painted with: milky blue rock with a band of agate through it, pale crystal as thick as trees,
// brass, glass, and light in five colours. Every crystal has a second picture of itself for when the lights are out. Its
// words are set in cut crystals.
import { TAU, OWN, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { LETTERS } from '../duskbell/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
// what a line is where nothing else says: a soft dusk blue, never ink. (Everything painted once takes its own fill's deeper shade.)
export const INK = '#626e9a';
// [glint, lit, body, shade, deep, dark]: pale, milky, a little lilac in every shade, so no corner of the cave is black
export const ROCK = ['#eef6fb', '#bcd4ea', '#98b4de', '#8098d2', '#6c80c2', '#5c6cb0'];
export const ICE = ['#ffffff', '#f5fdfb', '#dcf2f2', '#b8dde8', '#94bedc', '#789cc6'];
export const GOLD = ['#fffce8', '#fff0b4', '#ffdb7c', '#f7ba66', '#d08c58', '#a06a5a'];
export const ROSE = ['#fff4f6', '#ffd6de', '#ffaec0', '#f088a6', '#c26a90', '#905680'];
export const MINT = ['#f4fff6', '#d2f7dc', '#a2e8c4', '#6ccaaa', '#509e94', '#487e88'];
export const AQUA = ['#f4feff', '#caf4fa', '#98e2f2', '#68bee0', '#5494c2', '#4e76a6'];
export const VIOLET = ['#fcf6ff', '#e8d8ff', '#cab4fa', '#a68ce2', '#826cbe', '#68589c'];
export const WHITE = ['#ffffff', '#fffcee', '#fff5d0', '#f8dea0', '#cca878', '#96786c'];
export const BRASS = ['#fff9de', '#fce4aa', '#ebc07a', '#ca9662', '#a07a64', '#7c5e70'];
export const WOOD = ['#fbecd8', '#ecd0b6', '#d6b09c', '#b89088', '#967a82', '#776676'];
export const IRON = ['#d8e6ec', '#a8becc', '#8499b0', '#6c809c', '#5c6e8c', '#506084'];
export const CLOTH = ['#fff8f2', '#ffdfd4', '#f8aaa8', '#da8092', '#a8627e', '#7a4e72'];
export const AGATE = ['#fff8e8', '#fde6c4', '#fbc4a4', '#f09cb8', '#98dcd4', '#80b0d0'];
export const LIGHT = { gold: GOLD, rose: ROSE, mint: MINT, aqua: AQUA, violet: VIOLET, white: WHITE, ice: ICE };
// what a crystal of each kind does in the dark: [white-hot, bright, body]
export const NEON = { ice: ['#f4ffff', '#8ff6ff', '#2cc4f4'], rose: ['#fff4fa', '#ff9ad4', '#ff4aa4'], mint: ['#f6ffec', '#a4ff9c', '#3ce88c'], aqua: ['#f0ffff', '#7ce8ff', '#2c9cff'], violet: ['#fdf4ff', '#d8a4ff', '#9a5cff'], gold: ['#fffff0', '#ffec7c', '#ffa83c'] };
export const KINDS = ['ice', 'rose', 'mint', 'aqua', 'violet', 'gold'];
export const O = { out: OWN, lw: 2.2 };
export const NONE = { out: 'rgba(0,0,0,0)', lw: 0 };
export const mod = (v, n) => ((v % n) + n) % n;
export const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };
export const pick = (l, n) => l[Math.floor(hash(n) * l.length) % l.length];

const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);

// ---------- crystal ----------
// a cut shape with its corners worn off: `r` how far back from each corner the curve starts
export function worn(pts, r, n = 4) {
  const out = [];
  pts.forEach((p, i) => {
    const [a, b] = [pts.at(i - 1), pts[(i + 1) % pts.length]];
    const k = typeof r === 'function' ? r(i) : r;
    const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const u = Math.min(0.45, k / l); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
    const [s, e] = [to(a), to(b)];
    for (let j = 0; j <= n; j++) { const u = j / n; const v = 1 - u; out.push([v * v * s[0] + 2 * u * v * p[0] + u * u * e[0], v * v * s[1] + 2 * u * v * p[1] + u * u * e[1]]); }
  });
  return out;
}
// One crystal growing from (x, y): `w` thick, `h` long, pointing `a` round from straight up. Two broad faces and a narrow
// one turning away, every corner worn round, light gathering toward its tip.
// `neon` paints it as it looks with the lights out instead.
export function crystal(P, x, y, w, h, a, C = ICE, { seed = 1, neon = null, lw = 1.7, clip = null, line = true } = {}) {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const at2 = (u, v) => [x + u * w * c + v * s, y + u * w * s - v * c];
  const o = clip ? { clip } : {};
  const th = Math.min(h * 0.5, w * (0.5 + 0.24 * hash(seed)));
  const ax = 0.24 * (hash(seed + 3) - 0.5);
  const m = -0.16 + 0.2 * hash(seed + 5); // where the ridge between its two broad faces runs
  const [l, r] = [h - th, h - th * 1.08];
  const r0 = w * 0.17;
  const all = poly(worn([at2(-0.5, -3), at2(-0.5, l), at2(ax, h), at2(0.5, r), at2(0.5, -3)], (i) => (i === 0 || i === 4 ? 0.1 : r0)));
  const ridge = [at2(m, -3), at2(m, h - th * 1.5), at2(ax, h - r0 * 0.4)];
  const left = poly([at2(-0.6, -3), at2(-0.6, l), at2(ax, h + 2), ...ridge.slice().reverse()]);
  const far = poly([at2(0.3, -3), at2(0.3, r - th * 0.2), at2(ax, h), at2(0.7, r), at2(0.6, -3)]);
  const [b, t] = [at2(0, 0), at2(0, h)];
  if (neon) {
    const N = NEON[neon];
    P.detail(all, lin(b[0], b[1], t[0], t[1], [[0, rgba(N[2], 0.06)], [0.5, rgba(N[2], 0.34)], [1, rgba(N[1], 0.85)]]), o);
    P.detail(left, lin(b[0], b[1], t[0], t[1], [[0, rgba(N[1], 0)], [1, rgba(N[0], 0.55)]]), { clip: clip ? [].concat(clip, all) : all });
    const e = Math.max(0.8, Math.min(1.7, w * 0.07));
    P.stroke(worn([at2(-0.5, h * 0.2), at2(-0.5, l), at2(ax, h), at2(0.5, r), at2(0.5, h * 0.26)], (i) => (i === 0 || i === 4 ? 0.1 : r0)).slice(2, -2), rgba(N[1], 0.9), e, o);
    return all;
  }
  P.add(all, lin(b[0], b[1], t[0], t[1], [[0, C[3]], [0.5, C[2]], [1, C[1]]]), line, { lw, ...o });
  const k = clip ? [].concat(clip, all) : all;
  P.detail(left, lin(b[0], b[1], t[0], t[1], [[0, rgba(C[1], 0.12)], [0.55, rgba(C[1], 0.8)], [1, C[0]]]), { clip: k });
  P.detail(far, lin(b[0], b[1], t[0], t[1], [[0, rgba(C[4], 0.5)], [1, rgba(C[3], 0.5)]]), { clip: k });
  P.stroke(ridge, rgba('#ffffff', 0.55), Math.max(0.6, Math.min(1.5, w * 0.05)), { clip: k });
  if (h > 14) P.stroke([at2(-0.3, h * 0.34), at2(-0.3, l * 0.9)], rgba('#ffffff', 0.7), Math.max(0.9, w * 0.09), { clip: k });
  return all;
}
// a few of them out of one root, a big one and its small ones: r how wide, h how tall, `a` which way the lot leans
// (one, two or three of them, close together, the tall one never quite in the middle: no two lots alike)
export function cluster(P, x, y, r, h, a, { seed = 1, n = 0, kind = null, neon = false, clip = null, lw = 1.6, C = null } = {}) {
  const k = kind ?? pick(KINDS, seed); const d = hash(seed + 8) < 0.5 ? -1 : 1;
  const m = n || 1 + Math.floor(2.99 * hash(seed * 1.9 + 4));
  const list = [[0.62 * d, 0.6 + 0.16 * hash(seed + 3), 0.3 * d, 0.74], [-0.6 * d, 0.4 + 0.14 * hash(seed + 5), -0.22 * d, 0.62], [-0.04 * d, 1, (0.1 * (hash(seed + 6) - 0.5)) - 0.05 * d, 1]].slice(3 - Math.min(3, m));
  if (m === 2) list.unshift([0.62 * d, 0.62, 0.24 * d, 0.76]), list.splice(1, 1);
  for (const [q, l, t, w] of list) crystal(P, x + q * r * Math.cos(a), y + q * r * Math.sin(a), Math.max(6, r * w), h * l, a + t, C ?? LIGHT[k], { seed: seed + q, neon: neon ? k : null, clip, lw });
}

// ---------- words ----------
const GAP = 0.2;
const SPACE = 0.44;
export const wordWidth = (s, h) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : (LETTERS[c]?.[0] ?? 0.4) + GAP), -GAP) * h;
// the strokes of `s`, each a straight run from one point to another, its middle at (x, y) (y its foot), `h` high
function strokesOf(s, x, y, h) {
  let u = x - wordWidth(s, h) / 2;
  const out = [];
  for (const q of s) {
    if (q === ' ') { u += SPACE * h; continue; }
    const g = LETTERS[q];
    if (!g) { u += 0.4 * h; continue; }
    for (const k of g[1]) {
      const raw = (k.c ?? [[k[0], k[1]], [k[2], k[3]]]).map(([a, b]) => [u + a * h, y + b * h]);
      const l = raw.length > 2 ? cr(raw, false, 4) : raw;
      // (a curve is cut into three or four crystals end to end)
      const n = raw.length > 2 ? Math.max(3, Math.round(raw.length * 0.9)) : 1;
      for (let i = 0; i < n; i++) out.push([l[Math.round((i * (l.length - 1)) / n)], l[Math.round(((i + 1) * (l.length - 1)) / n)]]);
    }
    u += (g[0] + GAP) * h;
  }
  return out;
}
// `s` in cut crystals: each stroke a six-sided rod, light on its upper face, a cut point at each end
export function word(P, s, x, y, h, { C = ICE, ink = '#5f6cab', t = 0.2, clip = null, neon = null } = {}) {
  const o = clip ? { clip } : {};
  const rods = strokesOf(s, x, y, h).map(([a, b]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let [nx, ny] = [-dy, dx];
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; } // (the lit side: up, or left)
    const w = h * t * 0.5;
    const e = Math.min(l * 0.3, w * 0.9);
    const q = (d, n) => [a[0] + dx * d + nx * n * w, a[1] + dy * d + ny * n * w];
    return { all: poly([q(-e * 0.7, 0), q(e * 0.5, 1), q(l - e * 0.5, 1), q(l + e * 0.7, 0), q(l - e * 0.5, -1), q(e * 0.5, -1)]), up: poly([q(-e * 0.7, 0), q(e * 0.5, 1), q(l - e * 0.5, 1), q(l + e * 0.7, 0)]), ridge: [q(-e * 0.4, 0.06), q(l + e * 0.4, 0.06)] };
  });
  if (neon) { const N = NEON[neon]; for (const r of rods) P.detail(r.all, rgba(N[1], 0.95), o); for (const r of rods) P.stroke(r.ridge, N[0], h * 0.05, o); return; }
  for (const r of rods) P.add(r.all, C[2], true, { lw: Math.max(1.4, h * 0.11), lc: ink, ...o });
  for (const r of rods) { P.detail(r.all, C[2], o); P.detail(r.up, C[1], o); P.stroke(r.ridge, C[0], Math.max(0.6, h * 0.045), o); }
}
// A pane of dusk-blue slate let into a brass frame, with a word or two on it (`rows`, a list): its middle at (0, y0..y1)
export function slate(P, rows, w, y0, y1, h, { C = ICE, lw = 2 } = {}) {
  P.add(soft(-w / 2 - 4, y0 - 4, w + 8, y1 - y0 + 8, 8), lin(0, y0 - 4, 0, y1 + 4, [[0, BRASS[0]], [0.3, BRASS[1]], [0.7, BRASS[2]], [1, BRASS[3]]]), true, { lw });
  const s = soft(-w / 2, y0, w, y1 - y0, 5);
  P.detail(s, lin(0, y0, 0, y1, [[0, '#7f8fcc'], [1, '#9aa6da']]));
  P.stroke([[-w / 2 + 2, y0 + 0.8], [w / 2 - 2, y0 + 0.8]], rgba('#5a66a6', 0.5), 2, { clip: s });
  const step = (y1 - y0) / rows.length;
  rows.forEach((r, i) => word(P, r, 0, y0 + step * (i + 0.5) + h / 2, h, { C }));
}

// ---------- glass and brass ----------
// a glass thing: pale rim of light inside its edge, a long window of shine; hollow (what's in it is drawn live behind)
export function glass(P, shape, [x0, y0, x1, y1], { lw = 1.7, body = 0.16, shine = 1, lc = '#84a6c8' } = {}) {
  const [w, h] = [x1 - x0, y1 - y0];
  P.add(shape, rgba('#d8f6ff', body), true, { lw, lc });
  P.detail(shape, lin(x0, 0, x1, 0, [[0, rgba('#eaffff', 0.5)], [0.14, rgba('#eaffff', 0.06)], [0.8, rgba('#a8d8ea', 0.02)], [1, rgba('#84b8d8', 0.4)]]));
  P.stroke(cr([[x0 + w * 0.17, y0 + h * 0.2], [x0 + w * 0.12, y0 + h * 0.45], [x0 + w * 0.15, y0 + h * 0.74]], false, 6), rgba('#ffffff', 0.85 * shine), Math.max(1.4, w * 0.05), { clip: shape });
  P.stroke([[x0 + w * 0.26, y0 + h * 0.24], [x0 + w * 0.24, y0 + h * 0.4]], rgba('#ffffff', 0.6 * shine), Math.max(1, w * 0.025), { clip: shape });
}
export function brass(P, shape, [x0, y0, x1, y1], { lw = 1.8, across = false, clip = null, C = BRASS } = {}) {
  const o = clip ? { clip } : {};
  P.add(shape, across ? lin(x0, 0, x1, 0, [[0, C[2]], [0.25, C[1]], [0.4, C[0]], [0.6, C[2]], [1, C[4]]]) : lin(0, y0, 0, y1, [[0, C[1]], [0.22, C[0]], [0.5, C[2]], [1, C[4]]]), true, { lw, ...o });
  return shape;
}
// a round-bellied outline turned on a lathe: prof = [[half width, y]…] from the top down
export const lathe = (prof, n = 8) => { const r = cr(prof.map(([w, y]) => [w, y]), false, n); return poly([...r, ...r.slice().reverse().map(([x, y]) => [-x, y])]); };
export const lathePts = (prof, n = 8) => { const r = cr(prof.map(([w, y]) => [w, y]), false, n); return [...r, ...r.slice().reverse().map(([x, y]) => [-x, y])]; };
// how wide a lathed thing is at y
export const wideAt = (prof, y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], clamp((y - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1] || 1), 0, 1)); return prof.at(-1)[0]; };

// a rubber duck, its middle at (0, 0), about 2r long, looking left
export function duck(P, x, y, r, { C = GOLD, lw = 1.5, flat = null } = {}) {
  const b = poly(cr([[x - r * 0.9, y + r * 0.1], [x - r * 0.5, y - r * 0.2], [x + r * 0.3, y - r * 0.12], [x + r * 1.12, y - r * 0.56], [x + r * 1.02, y + r * 0.3], [x + r * 0.4, y + r * 0.72], [x - r * 0.5, y + r * 0.68]], true, 6));
  const h = ell(x - r * 0.52, y - r * 0.66, r * 0.54, r * 0.5);
  const k = poly(cr([[x - r * 0.96, y - r * 0.74], [x - r * 1.5, y - r * 0.64], [x - r * 1.48, y - r * 0.46], [x - r * 0.94, y - r * 0.44]], true, 4));
  if (flat) { for (const s of [b, h, k]) P.detail(s, flat); return; }
  P.add(k, '#ff9a4a', true, { lw });
  P.add(b, lin(0, y - r * 0.5, 0, y + r * 0.7, [[0, C[1]], [0.6, C[2]], [1, C[3]]]), true, { lw });
  P.add(h, rad(x - r * 0.66, y - r * 0.86, r, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw });
  P.detail(ell(x - r * 0.46, y - r * 0.28, r * 0.4, r * 0.2), C[2]);
  P.stroke(cr([[x + r * 0.02, y + r * 0.04], [x + r * 0.4, y + r * 0.34], [x + r * 0.8, y + r * 0.02]], false, 5), rgba(C[4], 0.6), r * 0.1);
  P.detail(ell(x - r * 0.7, y - r * 0.74, r * 0.1, r * 0.13), '#5c5078');
  P.detail(ell(x - r * 0.4, y - r * 0.96, r * 0.16, r * 0.08, -0.3), rgba('#ffffff', 0.9));
}
