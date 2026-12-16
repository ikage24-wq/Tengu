// What the Crystal Cave is painted with: teal slate with agate running through it, pale crystal as thick as trees, brass,
// glass, and light in five colours. Every crystal has a second picture of itself for when the lights are out. Its words are
// set in cut crystals.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { LETTERS } from '../duskbell/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
export const INK = '#142338';
// [glint, lit, body, shade, deep, dark]
export const ROCK = ['#b4e0e0', '#6fa9b4', '#467d92', '#2f5a76', '#203f5c', '#142a44'];
export const ICE = ['#ffffff', '#f0fbf4', '#cdeae8', '#9ccad6', '#6a9cba', '#3f688a'];
export const GOLD = ['#fffbe0', '#ffe89a', '#ffc94a', '#ef9c34', '#a8602c', '#5a3428'];
export const ROSE = ['#fff0f2', '#ffc0cc', '#ff86a4', '#e05484', '#93355f', '#511f42'];
export const MINT = ['#f0fff0', '#b8f6c8', '#6ee0a0', '#36b084', '#1f7264', '#12424a'];
export const AQUA = ['#effeff', '#aef2fb', '#5cd4f0', '#2ca0d0', '#1f6498', '#163c66'];
export const VIOLET = ['#fbf0ff', '#dcc2ff', '#b08cf8', '#8058d4', '#52369a', '#30215e'];
export const WHITE = ['#ffffff', '#fffbe6', '#fff0b8', '#f6d07c', '#b08a54', '#5c4638'];
export const BRASS = ['#fff6c8', '#f8d47c', '#d89c48', '#a66a38', '#6c4230', '#3c2630'];
export const WOOD = ['#f0d4b0', '#cfa07c', '#a4745c', '#7a5248', '#54383c', '#34242e'];
export const IRON = ['#b8ccd4', '#748e9c', '#4a6474', '#334a5a', '#223444', '#16222e'];
export const CLOTH = ['#fff4ee', '#ffd0c4', '#f08c8c', '#c45a70', '#843a58', '#4c2440'];
export const AGATE = ['#fff6e2', '#f4d8ac', '#ec9c70', '#c8607c', '#5cb0ac', '#2c6c80'];
export const LIGHT = { gold: GOLD, rose: ROSE, mint: MINT, aqua: AQUA, violet: VIOLET, white: WHITE, ice: ICE };
// what a crystal of each kind does in the dark: [white-hot, bright, body]
export const NEON = { ice: ['#f4ffff', '#8ff6ff', '#2cc4f4'], rose: ['#fff4fa', '#ff9ad4', '#ff4aa4'], mint: ['#f6ffec', '#a4ff9c', '#3ce88c'], aqua: ['#f0ffff', '#7ce8ff', '#2c9cff'], violet: ['#fdf4ff', '#d8a4ff', '#9a5cff'], gold: ['#fffff0', '#ffec7c', '#ffa83c'] };
export const KINDS = ['ice', 'rose', 'mint', 'aqua', 'violet', 'gold'];
export const O = { out: INK, lw: 2.2 };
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
// One crystal growing from (x, y): `w` thick, `h` long, pointing `a` round from straight up. Three faces and a cut point.
// `neon` paints it as it looks with the lights out instead.
export function crystal(P, x, y, w, h, a, C = ICE, { seed = 1, neon = null, lw = 1.7, clip = null, line = true } = {}) {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const at2 = (u, v) => [x + u * w * c + v * s, y + u * w * s - v * c];
  const o = clip ? { clip } : {};
  const th = Math.min(h * 0.6, w * (0.62 + 0.34 * hash(seed)));
  const ax = 0.3 * (hash(seed + 3) - 0.5);
  const [m0, m1] = [-0.2 + 0.14 * hash(seed + 5), 0.16 + 0.14 * hash(seed + 7)];
  const sh = [h - th, h - th * (0.62 + 0.2 * hash(seed + 9)), h - th * (0.72 + 0.2 * hash(seed + 11)), h - th * 1.06];
  const us = [-0.5, m0, m1, 0.5];
  const all = poly([at2(-0.52, -2), at2(-0.48, sh[0]), at2(ax, h), at2(0.48, sh[3]), at2(0.52, -2)]);
  const faces = [0, 1, 2].map((i) => poly([at2(us[i] * 1.04, -2), at2(us[i] * 0.96, sh[i]), at2(ax, h), at2(us[i + 1] * 0.96, sh[i + 1]), at2(us[i + 1] * 1.04, -2)]));
  const [b, t] = [at2(0, 0), at2(0, h)];
  if (neon) {
    const N = NEON[neon];
    P.detail(all, lin(b[0], b[1], t[0], t[1], [[0, rgba(N[2], 0.1)], [0.6, rgba(N[2], 0.5)], [1, rgba(N[1], 0.95)]]), o);
    P.detail(faces[1], lin(b[0], b[1], t[0], t[1], [[0, rgba(N[2], 0)], [1, rgba(N[0], 0.7)]]), o);
    const e = Math.max(0.8, Math.min(1.8, w * 0.07));
    P.stroke([at2(-0.5, h * 0.12), at2(-0.48, sh[0]), at2(ax, h), at2(0.48, sh[3]), at2(0.5, h * 0.2)], rgba(N[1], 0.95), e, o);
    P.stroke([at2(m0, h * 0.2), at2(m0 * 0.96, sh[1]), at2(ax, h), at2(m1 * 0.96, sh[2])], rgba(N[0], 0.8), e * 0.7, o);
    return all;
  }
  P.add(all, C[2], line, { lw, lc: mixHex(INK, C[5], 0.45), ...o });
  const g = (q) => lin(b[0], b[1], t[0], t[1], q);
  const k = clip ? [].concat(clip, all) : all;
  P.detail(faces[0], g([[0, C[3]], [0.5, C[2]], [1, C[1]]]), { clip: k });
  P.detail(faces[1], g([[0, C[2]], [0.45, C[1]], [1, C[0]]]), { clip: k });
  P.detail(faces[2], g([[0, C[4]], [0.5, C[3]], [1, C[2]]]), { clip: k });
  const e = Math.max(0.7, Math.min(1.6, w * 0.06));
  for (const i of [1, 2]) P.stroke([at2(us[i], 0), at2(us[i] * 0.96, sh[i]), at2(ax, h)], rgba(C[0], 0.8), e, { clip: k });
  if (h > 16) for (let n = 0; n < Math.min(6, h / 18); n++) { const v = h * (0.12 + 0.7 * hash(seed + n * 2.3)); const u = -0.3 + 0.5 * hash(seed + n * 5.1); P.stroke([at2(u, v), at2(u + 0.2, v + w * 0.16), at2(u + 0.3, v + w * 0.1)], rgba(n % 2 ? C[0] : C[4], 0.4), e * 0.8, { clip: k }); }
  P.stroke([at2(-0.36, h * 0.2), at2(-0.35, sh[0] * 0.92)], rgba('#ffffff', 0.75), Math.max(0.8, w * 0.07), { clip: k });
  return all;
}
// a handful of them out of one root, the tallest in the middle: r how wide, h how tall, `a` which way the lot leans
export function cluster(P, x, y, r, h, a, { seed = 1, n = 5, kind = null, neon = false, clip = null, lw = 1.6 } = {}) {
  const kinds = kind ? [kind] : [pick(KINDS, seed), pick(KINDS, seed + 1)];
  const list = Array.from({ length: n }, (_, i) => { const q = n === 1 ? 0 : (i / (n - 1)) * 2 - 1; return { q, h: h * (1 - 0.55 * Math.abs(q)) * (0.8 + 0.4 * hash(seed + i * 3.3)), k: kinds[i % kinds.length], s: seed + i * 1.7 }; }).sort((i, j) => Math.abs(j.q) - Math.abs(i.q));
  for (const q of list) crystal(P, x + q.q * r * Math.cos(a), y + q.q * r * Math.sin(a), Math.max(4, (r * 1.7) / n + 2.4 * hash(q.s)), q.h, a + q.q * 0.5, LIGHT[q.k], { seed: q.s, neon: neon ? q.k : null, clip, lw });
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
export function word(P, s, x, y, h, { C = ICE, ink = INK, t = 0.2, clip = null, neon = null } = {}) {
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
  for (const r of rods) { P.detail(r.all, C[3], o); P.detail(r.up, C[1], o); P.stroke(r.ridge, C[0], Math.max(0.6, h * 0.045), o); }
}
// A slate let into a brass frame, with a word or two on it (`rows`, a list): its middle at (0, y0..y1)
export function slate(P, rows, w, y0, y1, h, { C = ICE, lw = 2 } = {}) {
  P.add(soft(-w / 2 - 4, y0 - 4, w + 8, y1 - y0 + 8, 7), lin(0, y0 - 4, 0, y1 + 4, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw });
  const s = soft(-w / 2, y0, w, y1 - y0, 4);
  P.detail(s, lin(0, y0, 0, y1, [[0, '#24405c'], [1, '#1a2c48']]));
  P.stroke([[-w / 2 + 2, y0 + 1.4], [w / 2 - 2, y0 + 1.4]], rgba('#0c1628', 0.7), 2, { clip: s });
  P.stroke([[-w / 2 - 2, y0 - 2.6], [w / 2 + 2, y0 - 2.6]], rgba('#ffffff', 0.7), 1.1);
  const step = (y1 - y0) / rows.length;
  rows.forEach((r, i) => word(P, r, 0, y0 + step * (i + 0.5) + h / 2, h, { C }));
  for (const q of [-1, 1]) P.add(ell(q * (w / 2 + 0.6), y0 - 0.6, 1.8, 1.8), BRASS[0], true, { lw: 0.9, lc: BRASS[4] });
}

// ---------- glass and brass ----------
// a glass thing: pale rim of light inside its edge, a long window of shine; hollow (what's in it is drawn live behind)
export function glass(P, shape, [x0, y0, x1, y1], { lw = 2.2, body = 0.16, shine = 1, lc = INK } = {}) {
  const [w, h] = [x1 - x0, y1 - y0];
  P.add(shape, rgba('#d8f6ff', body), true, { lw, lc });
  P.detail(shape, lin(x0, 0, x1, 0, [[0, rgba('#eaffff', 0.5)], [0.14, rgba('#eaffff', 0.06)], [0.8, rgba('#8cc8e0', 0.02)], [1, rgba('#5c9cc0', 0.42)]]));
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
  P.detail(ell(x - r * 0.7, y - r * 0.74, r * 0.09, r * 0.12), INK);
  P.detail(ell(x - r * 0.4, y - r * 0.96, r * 0.16, r * 0.08, -0.3), rgba('#ffffff', 0.9));
}
