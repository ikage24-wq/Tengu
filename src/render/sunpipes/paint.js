// What the Crystal Cave is painted with: teal slate with agate running through it, pale crystal as thick as trees, brass,
// glass, and light in five colours. Every crystal has a second picture of itself for when the lights are out. Every outline
// is its own thing's deeper colour (kit.js OWN). Its words are blown out of glass pipe, with sunlight running in them.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted, OWN, ownLine } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
// small strokes, strings and wires: a soft slate blue; and what's hollow
export const INK = '#48648a';
export const HOLE = '#25426a';
export const edge = ownLine;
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
export const O = { out: OWN, lw: 2 };
// what grows on one ledge keeps to two colours that sit next to each other
export const PAIRS = [['ice', 'aqua'], ['violet', 'ice'], ['rose', 'violet'], ['mint', 'aqua'], ['gold', 'rose'], ['aqua', 'violet']];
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
// One crystal growing from (x, y): `w` thick, `h` long, pointing `a` round from straight up. Three faces and a cut point,
// clearest at its tip and milky where it leaves the rock. `neon` paints it as it looks with the lights out instead.
export function crystal(P, x, y, w, h, a, C = ICE, { seed = 1, neon = null, lw = 1.5, clip = null, line = true } = {}) {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const at2 = (u, v) => [x + u * w * c + v * s, y + u * w * s - v * c];
  const o = clip ? { clip } : {};
  const th = Math.min(h * 0.5, w * (0.7 + 0.5 * hash(seed)));
  const ax = 0.5 * (hash(seed + 3) - 0.5);
  const [m0, m1] = [-0.22 + 0.16 * hash(seed + 5), 0.14 + 0.18 * hash(seed + 7)];
  const sh = [h - th, h - th * (0.5 + 0.25 * hash(seed + 9)), h - th * (0.62 + 0.25 * hash(seed + 11)), h - th * 1.12];
  const us = [-0.5, m0, m1, 0.5];
  const g0 = 0.42 + 0.05 * hash(seed + 13); // (a little narrower where it leaves the rock)
  const all = poly([at2(-g0, -2), at2(-0.5, sh[0]), at2(ax, h), at2(0.5, sh[3]), at2(g0, -2)]);
  const faces = [0, 1, 2].map((i) => poly([at2(us[i] * 0.9, -2), at2(us[i], sh[i]), at2(ax, h), at2(us[i + 1], sh[i + 1]), at2(us[i + 1] * 0.9, -2)]));
  const [b, t] = [at2(0, 0), at2(0, h)];
  if (neon) {
    const N = NEON[neon];
    P.detail(all, lin(b[0], b[1], t[0], t[1], [[0, rgba(N[2], 0.06)], [0.6, rgba(N[2], 0.46)], [1, rgba(N[1], 0.9)]]), o);
    P.detail(faces[1], lin(b[0], b[1], t[0], t[1], [[0, rgba(N[2], 0)], [1, rgba(N[0], 0.6)]]), o);
    const e = Math.max(0.7, Math.min(1.5, w * 0.06));
    P.stroke([at2(-0.47, h * 0.2), at2(-0.5, sh[0]), at2(ax, h), at2(0.5, sh[3]), at2(0.48, h * 0.3)], rgba(N[1], 0.8), e, o);
    P.stroke([at2(m0, h * 0.4), at2(m0, sh[1]), at2(ax, h), at2(m1, sh[2])], rgba(N[0], 0.7), e * 0.7, o);
    return all;
  }
  P.add(all, C[2], line, { lw, lc: mixHex(C[3], C[4], 0.55), ...o });
  const g = (q) => lin(b[0], b[1], t[0], t[1], q);
  const k = clip ? [].concat(clip, all) : all;
  P.detail(faces[0], g([[0, C[3]], [0.5, C[2]], [1, C[1]]]), { clip: k });
  P.detail(faces[1], g([[0, C[3]], [0.4, C[1]], [1, C[0]]]), { clip: k });
  P.detail(faces[2], g([[0, C[4]], [0.5, mixHex(C[3], C[2], 0.4)], [1, C[2]]]), { clip: k });
  // (light let in at the tip and held there)
  if (h > 14) P.detail(poly([at2(m0, h * 0.5), at2(m0, sh[1]), at2(ax, h), at2(lerp(m0, m1, 0.45), sh[1] * 0.96)]), rgba('#ffffff', 0.5), { clip: k });
  const e = Math.max(0.6, Math.min(1.3, w * 0.05));
  for (const i of [1, 2]) P.stroke([at2(us[i] * 0.96, h * 0.3), at2(us[i], sh[i]), at2(ax, h)], rgba(C[0], i === 1 ? 0.8 : 0.45), e, { clip: k });
  if (h > 44) { const v = h * (0.24 + 0.2 * hash(seed + 2.3)); P.detail(poly([at2(-0.4, v), at2(0.1, v + w * 0.5), at2(0.34, v + w * 0.3), at2(-0.06, v - w * 0.12)]), rgba(C[0], 0.28), { clip: k }); }
  return all;
}
// a handful of them out of one root: one that leads, the rest shorter the further out: r how wide, h how tall, `a` which
// way the lot leans, `fam` the (two) colours they keep to
export function cluster(P, x, y, r, h, a, { seed = 1, n = 5, kind = null, fam = null, neon = false, clip = null, lw = 1.4 } = {}) {
  const kinds = kind ? [kind] : fam ?? pick(PAIRS, seed);
  const lead = 0.5 * (hash(seed + 1.3) - 0.5);
  const list = Array.from({ length: n }, (_, i) => { const q = n === 1 ? 0 : (i / (n - 1)) * 2 - 1; const d = Math.abs(q - lead); return { q, h: h * Math.max(0.26, 1 - 0.78 * d ** 0.8) * (0.86 + 0.28 * hash(seed + i * 3.3)), w: 1.2 - 0.5 * d, k: kinds[d > 0.5 ? 1 % kinds.length : 0], s: seed + i * 1.7 }; }).sort((i, j) => Math.abs(j.q - lead) - Math.abs(i.q - lead));
  for (const q of list) crystal(P, x + q.q * r * Math.cos(a), y + q.q * r * Math.sin(a), Math.max(4, ((r * 2) / n) * q.w + 2 * hash(q.s)), q.h, a + (q.q - lead) * 0.46, LIGHT[q.k], { seed: q.s, neon: neon ? q.k : null, clip, lw });
}

// ---------- words ----------
const GAP = 0.16;
const SPACE = 0.42;
const bone = (c) => BONES[c] ?? null;
export const wordWidth = (s, h) => [...String(s)].reduce((w, c) => w + (c === ' ' ? SPACE : (bone(c)?.[0] ?? 0.4) + GAP), -GAP) * h;
// the strokes of `s` as bent pipe, its middle at (x, y) (y its foot), `h` high: [points, closed, a dot]
function tubesOf(s, x, y, h) {
  let u = x - wordWidth(s, h) / 2;
  const out = [];
  for (const q of String(s)) {
    if (q === ' ') { u += SPACE * h; continue; }
    const g = bone(q);
    if (!g) { u += 0.4 * h; continue; }
    for (const [kind, ...pts] of g.slice(1)) {
      const l = pts.map(([a, b]) => [u + a * h, y + (b * 0.94 - 0.03) * h]);
      out.push(kind === '.' ? [l, false, true] : kind === 'o' ? [cr([...l, l[0]], false, 8), true] : kind === 'c' ? [cr(l, false, 7), false] : [l, false]);
    }
    u += (g[0] + GAP) * h;
  }
  return out;
}
// `s` in glass pipe: the glass, the light running in it, a window of shine along its upper side. `flat`: written small with a pen instead (a label). `neon`: only its light
export function word(P, s, x, y, h, { C = GOLD, t = 0.2, clip = null, neon = null, flat = null } = {}) {
  const o = clip ? { clip } : {};
  const w = h * t;
  const l = tubesOf(s, x, y, h);
  const run = (c, k, [dx, dy] = [0, 0]) => { for (const [p, , dot] of l) { if (dot) P.detail(ell(p[0][0] + dx, p[0][1] + dy, (k * 1.25) / 2, (k * 1.25) / 2), c, o); else P.stroke(p.map(([a, b]) => [a + dx, b + dy]), c, k, o); } };
  if (flat) { run(flat, h * 0.17); return; }
  if (neon) { const N = NEON[neon]; run(rgba(N[2], 0.3), w * 2.1); run(N[1], w); run(N[0], w * 0.5); return; }
  run(rgba(C[2], 0.22), w * 2.3);
  run(mixHex(C[3], C[2], 0.4), w * 1.12);
  run(C[1], w * 0.84);
  run(C[0], w * 0.4, [-w * 0.1, -w * 0.12]);
}
// A slate let into a brass frame, with a word or two on it (`rows`, a list): its middle at (0, y0..y1)
export function slate(P, rows, w, y0, y1, h, { C = GOLD, lw = 1.8 } = {}) {
  P.add(soft(-w / 2 - 3.4, y0 - 3.4, w + 6.8, y1 - y0 + 6.8, 8), lin(0, y0 - 4, 0, y1 + 4, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[2]]]), true, { lw });
  const s = soft(-w / 2, y0, w, y1 - y0, 5.4);
  P.detail(s, lin(0, y0, 0, y1, [[0, '#2f5278'], [1, '#274468']]));
  P.stroke([[-w / 2 + 2, y0 + 1], [w / 2 - 2, y0 + 1]], rgba('#16304e', 0.5), 2.4, { clip: s });
  P.detail(poly([[-w * 0.5, y1], [-w * 0.2, y0], [-w * 0.02, y0], [-w * 0.32, y1]]), rgba('#9cd4ec', 0.07), { clip: s });
  const step = (y1 - y0) / rows.length;
  rows.forEach((r, i) => word(P, r, 0, y0 + step * (i + 0.5) + h / 2, h, { C }));
}

// ---------- glass and brass ----------
// a glass thing: pale rim of light inside its edge, a long window of shine; hollow (what's in it is drawn live behind)
export function glass(P, shape, [x0, y0, x1, y1], { lw = 2, body = 0.16, shine = 1, lc = '#6f9dbc' } = {}) {
  const [w, h] = [x1 - x0, y1 - y0];
  P.add(shape, rgba('#d8f6ff', body), true, { lw, lc });
  P.detail(shape, lin(x0, 0, x1, 0, [[0, rgba('#eaffff', 0.5)], [0.14, rgba('#eaffff', 0.06)], [0.8, rgba('#8cc8e0', 0.02)], [1, rgba('#5c9cc0', 0.42)]]));
  P.stroke(cr([[x0 + w * 0.17, y0 + h * 0.2], [x0 + w * 0.12, y0 + h * 0.45], [x0 + w * 0.15, y0 + h * 0.74]], false, 6), rgba('#ffffff', 0.85 * shine), Math.max(1.4, w * 0.05), { clip: shape });
  P.stroke([[x0 + w * 0.26, y0 + h * 0.24], [x0 + w * 0.24, y0 + h * 0.4]], rgba('#ffffff', 0.6 * shine), Math.max(1, w * 0.025), { clip: shape });
}
export function brass(P, shape, [x0, y0, x1, y1], { lw = 1.8, across = false, clip = null, C = BRASS } = {}) {
  const o = clip ? { clip } : {};
  P.add(shape, across ? lin(x0, 0, x1, 0, [[0, C[2]], [0.25, C[1]], [0.4, C[0]], [0.62, C[2]], [1, C[3]]]) : lin(0, y0, 0, y1, [[0, C[1]], [0.22, C[0]], [0.55, C[2]], [1, C[3]]]), true, { lw, ...o });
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
