// What Twilight Ruins is made of: warm stone with the last of the sun on it, plum shadow, ivy and red creeper, brass, the
// Moon Guard's blue; and the castle as it remembers itself, drawn in moonlight. Its words are cut into slabs with a chisel,
// and the slabs have cracked.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
export const INK = '#34203e';
// [glint, lit, body, shade, deep, dark]
export const STONE = ['#fff6dc', '#ffe0b4', '#e8b890', '#b98478', '#855a6a', '#573c56'];
// the slabs the words are cut in: a paler, colder stone than the walls
export const SLATE = ['#ffffff', '#eee8ee', '#d0c6d4', '#a296b0', '#75698a', '#4a3f60'];
export const ROOM = ['#c49088', '#a06e74', '#7e5466', '#614258', '#48324a', '#33233a'];
export const IVY = ['#d8f09c', '#9ccc6c', '#5c9c5c', '#3a7456', '#28544c', '#1c3a3c'];
export const CREEP = ['#ffd890', '#ff9c5c', '#e85c48', '#b43c4c', '#742c48'];
export const BLUE = ['#d4ecff', '#86b8e8', '#4c80c0', '#34589a', '#283c72', '#1e2850'];
export const BRASS = ['#fffbd8', '#ffe08c', '#eeb04c', '#b87438', '#7c4838', '#4c2c38'];
export const STEEL = ['#ffffff', '#dce4ec', '#a8b4c8', '#74809c', '#4c5474', '#303450'];
export const OAK = ['#f0c890', '#c48c60', '#946250', '#6c4448', '#4a2e3c'];
export const CLOTH = ['#fff8ec', '#f4dcc8', '#d4a8a0', '#a0747c', '#6c4c60'];
export const SOIL = ['#8c5c64', '#6a4456', '#4e3248', '#38243a', '#281a2e'];
export const MEM = ['#ffffff', '#d4f0ff', '#8ccaff', '#5a94ec'];
export const O = { out: INK, lw: 2.2 };
export const mod = (v, n) => ((v % n) + n) % n;
export const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
// something whose origin is its top, its foot `h` down
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// ---------- stone ----------
// Courses of blocks laid over the box (x0, y0)-(x1, y1), kept inside `clip`: each its own colour, light along its top, its
// joints sunk. `dim` 0 in the sun, 1 in a room.
export function blocks(P, clip, x0, y0, x1, y1, { C = STONE, row = 22, wide = 40, seed = 1, worn = 0.14, joints = 0.55, light = 0.6 } = {}) {
  for (let y = y0, j = 0; y < y1; y += row, j++) {
    let x = x0 - wide * hash(seed * 3 + j * 1.7);
    for (let i = 0; x < x1; i++) {
      const w = wide * (0.7 + 0.7 * hash(seed + j * 7.1 + i * 2.3));
      const h = hash(seed * 1.3 + j * 5.9 + i * 3.7);
      if (h < 0.3) P.detail(soft(x + 1, y + 1, w - 2, row - 2, 3), rgba(C[3], 0.1 + 0.5 * h), { clip });
      else if (h > 0.72) P.detail(soft(x + 1, y + 1, w - 2, row - 2, 3), rgba(C[1], (h - 0.6) * light), { clip });
      P.stroke([[x + 3, y + 1.9], [x + w - 3, y + 1.9]], rgba(C[0], light * (0.3 + 0.5 * h)), 1.4, { clip });
      P.stroke([[x + w, y + 1], [x + w, y + row]], rgba(C[4], joints), 1.5, { clip });
      if (hash(seed * 9 + j + i * 11) < worn) { const [a, b] = [x + w * 0.3, y + row * 0.3]; P.stroke(cr([[a, b], [a + 5, b + 5], [a + 3, b + 9], [a + 9, b + 14]], false, 3), rgba(C[4], 0.6), 1.4, { clip }); }
      x += w;
    }
    P.stroke([[x0, y + row], [x1, y + row]], rgba(C[4], joints), 1.5, { clip });
  }
}
// The top of something broken, west to east: whole blocks gone, so it goes in steps, every corner worn round.
export function broken(x0, x1, y, { deep = 40, step = 24, seed = 1, row = 20 } = {}) {
  const out = [];
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / step));
  for (let i = 0; i < n; i++) {
    const [a, b] = [lerp(x0, x1, i / n), lerp(x0, x1, (i + 1) / n)];
    const h = y + Math.round((deep * hash(seed * 2.7 + i * 1.9)) / row) * row;
    const s = Math.sign(b - a) * 3;
    out.push([a, h + 4], [a + s, h + 0.6], [(a + b) / 2, h - 1 + 2 * hash(seed + i)], [b - s, h + 0.6], [b, h + 4]);
  }
  return out;
}
// A wall: `line` its outline (points), lit from the left, coursed. Returns its path.
export function wall(P, line, box, { C = STONE, seed = 1, lw = 2.6, ink = true, from = [-1, 0], ...o } = {}) {
  const [x0, y0, x1, y1] = box;
  void from;
  const b = P.add(poly(line), lin(x0, 0, x1, 0, [[0, C[1]], [0.22, mixHex(C[1], C[2], 0.5)], [0.6, C[2]], [1, mixHex(C[2], C[3], 0.6)]]), ink, { lw, lc: INK });
  blocks(P, b, x0, y0, x1, y1, { C, seed, ...o });
  return b;
}
export const shadeDown = (P, clip, x0, x1, y0, y1, c, a) => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(c, 0)], [1, rgba(c, a)]]), { clip });

// ---------- what grew over it ----------
// One ivy leaf, its stalk at (x, y), pointing along `a`.
export function leaf(P, x, y, r, a, C, lw = 1.5) {
  const R = (p, q) => [x + (p * Math.cos(a) - q * Math.sin(a)) * r, y + (p * Math.sin(a) + q * Math.cos(a)) * r];
  const b = P.add(poly(cr([R(0.1, 0), R(-0.1, 0.6), R(0.5, 0.8), R(0.9, 0.62), R(1.7, 0), R(0.9, -0.62), R(0.5, -0.8), R(-0.1, -0.6)], true, 3)), C[2], lw > 0, { lw, lc: INK });
  P.detail(poly(cr([R(0.1, 0), R(-0.1, -0.6), R(0.5, -0.8), R(0.9, -0.62), R(1.7, 0)], true, 3)), C[1], { clip: b });
  P.stroke([R(0.1, 0), R(1.3, 0)], rgba(C[3], 0.8), r * 0.16, { clip: b });
}
// A bank of leaves along a line of points: thick where it hangs, with loose ends.
export function growth(P, pts, { C = IVY, r = 6.5, seed = 1, thick = 14, hang = 0.4, gap = 6 } = {}) {
  const c = cr(pts, false, 10);
  const all = [];
  let d = 0;
  for (let i = 1; i < c.length; i++) {
    d += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    while (d > gap) {
      d -= gap;
      const n = all.length;
      const tail = hash(seed * 5 + n * 1.3) < hang ? 1.9 : 1;
      all.push([c[i][0] + thick * 0.5 * (hash(seed + n * 2.1) - 0.5), c[i][1] + thick * tail * hash(seed * 2 + n * 3.3), n]);
    }
  }
  all.sort((a, b) => b[1] - a[1]);
  for (const [x, y, n] of all) { const h = hash(seed * 7 + n); leaf(P, x, y, r * (0.75 + 0.5 * h), 0.6 + 1.9 * hash(seed * 3 + n * 1.1), h > 0.6 ? C : [C[1], C[2], C[3], C[4] ?? C[3], C[4] ?? C[3]]); }
}
// A strand hanging down from (x, y).
export function strand(P, x, y, len, seed = 1, C = IVY) {
  const c = cr([[x, y], [x + 4 * Math.sin(seed), y + len * 0.4], [x - 3 * Math.cos(seed * 2), y + len * 0.75], [x + 2, y + len]], false, 8);
  P.stroke(c, INK, 3.4); P.stroke(c, C[3], 1.6);
  for (let k = 1; k < len / 8; k++) { const q = c[Math.min(c.length - 1, Math.round((k / (len / 8)) * (c.length - 1)))]; leaf(P, q[0], q[1], 4.2 + 1.6 * hash(seed + k) - 1.4 * (k / (len / 8)), k % 2 ? 0.5 : 2.6, hash(seed * 3 + k) > 0.5 ? C : [C[1], C[2], C[3], C[4] ?? C[3], C[4] ?? C[3]], 1.4); }
}
export function tuft(P, x, y, seed = 1, C = IVY, s = 1) {
  for (let k = 0; k < 5; k++) { const h = hash(seed * 3.3 + k); P.stroke(cr([[x + (k - 2) * 2 * s, y + 2], [x + (k - 2) * 2.4 * s, y - 5 * s], [x + ((k - 2) * 3.6 + 2 * (h - 0.5)) * s, y - (7 + 7 * h) * s]], false, 4), h > 0.5 ? C[1] : C[2], 1.9 * s); }
}

// ---------- the castle as it remembers itself ----------
// Closed outlines in moonlight: a soft wide line, a bright thin one, hardly anything between them.
export function ghostly(P, shapes, { fill = 0.16, w = 2 } = {}) {
  for (const s of shapes) {
    const open = s.open;
    const pts = open ? s.open : [...s, s[0]];
    if (!open && fill) P.detail(poly(s), lin(0, Math.min(...s.map((q) => q[1])), 0, Math.max(...s.map((q) => q[1])), [[0, rgba(MEM[1], fill * 1.7)], [1, rgba(MEM[2], fill * 0.6)]]));
    P.stroke(pts, rgba(MEM[2], 0.34), w * 4.6, { blur: 3 });
    P.stroke(pts, rgba(MEM[1], 0.96), w);
  }
}

// ---------- words ----------
// Each letter by its strokes, 1 high: [how wide, [line, line...]], a line of two points straight and of more a curve. The
// first stroke of a pair is the thick one, as a chisel does it.
const LET = {
  A: [0.74, [[0.02, 0, 0.35, -1, 0.5], [0.35, -1, 0.72, 0, 1], [0.15, -0.34, 0.58, -0.34, 0.5]]],
  B: [0.58, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.42, -0.96], [0.5, -0.76], [0.4, -0.55], [0.1, -0.53]], w: 0.8 }, { c: [[0.1, -0.53], [0.46, -0.5], [0.57, -0.27], [0.44, -0.03], [0.1, -0.02]], w: 0.9 }]],
  C: [0.72, [{ c: [[0.68, -0.84], [0.42, -1], [0.12, -0.82], [0.04, -0.5], [0.12, -0.18], [0.42, 0], [0.69, -0.16]], w: 0.95 }]],
  D: [0.74, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.46, -0.95], [0.7, -0.74], [0.72, -0.5], [0.7, -0.26], [0.46, -0.04], [0.1, -0.02]], w: 0.9 }]],
  E: [0.54, [[0.1, 0, 0.1, -1, 1], [0.1, -0.98, 0.5, -0.98, 0.6], [0.1, -0.52, 0.42, -0.52, 0.6], [0.1, -0.02, 0.52, -0.02, 0.6]]],
  F: [0.52, [[0.1, 0, 0.1, -1, 1], [0.1, -0.98, 0.5, -0.98, 0.6], [0.1, -0.52, 0.42, -0.52, 0.6]]],
  G: [0.76, [{ c: [[0.68, -0.84], [0.42, -1], [0.12, -0.82], [0.04, -0.5], [0.12, -0.18], [0.42, 0], [0.68, -0.12]], w: 0.95 }, [0.68, -0.04, 0.68, -0.44, 0.9], [0.48, -0.44, 0.76, -0.44, 0.5]]],
  H: [0.74, [[0.1, 0, 0.1, -1, 1], [0.64, 0, 0.64, -1, 1], [0.1, -0.52, 0.64, -0.52, 0.6]]],
  I: [0.2, [[0.1, 0, 0.1, -1, 1]]],
  J: [0.4, [{ c: [[0.3, -1], [0.3, -0.24], [0.22, 0.02], [0.02, 0.06]], w: 1 }]],
  K: [0.66, [[0.1, 0, 0.1, -1, 1], [0.58, -1, 0.14, -0.46, 0.55], [0.24, -0.56, 0.66, 0, 1]]],
  L: [0.52, [[0.1, 0, 0.1, -1, 1], [0.1, -0.02, 0.5, -0.02, 0.6]]],
  M: [0.88, [[0.08, 0, 0.14, -1, 0.6], [0.14, -1, 0.44, -0.12, 1], [0.44, -0.12, 0.74, -1, 0.6], [0.74, -1, 0.8, 0, 1]]],
  N: [0.76, [[0.1, 0, 0.1, -1, 0.6], [0.1, -1, 0.66, 0, 1], [0.66, 0, 0.66, -1, 0.6]]],
  O: [0.8, [{ c: [[0.4, -1], [0.12, -0.84], [0.04, -0.5], [0.12, -0.16], [0.4, 0], [0.68, -0.16], [0.76, -0.5], [0.68, -0.84], [0.4, -1]], w: 0.9 }]],
  P: [0.56, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.44, -0.96], [0.55, -0.72], [0.44, -0.47], [0.1, -0.46]], w: 0.9 }]],
  Q: [0.8, [{ c: [[0.4, -1], [0.12, -0.84], [0.04, -0.5], [0.12, -0.16], [0.4, 0], [0.68, -0.16], [0.76, -0.5], [0.68, -0.84], [0.4, -1]], w: 0.9 }, [0.44, -0.2, 0.8, 0.14, 0.8]]],
  R: [0.66, [[0.1, 0, 0.1, -1, 1], { c: [[0.1, -0.98], [0.44, -0.96], [0.54, -0.74], [0.44, -0.5], [0.1, -0.48]], w: 0.9 }, [0.3, -0.48, 0.66, 0, 1]]],
  S: [0.54, [{ c: [[0.47, -0.86], [0.26, -1], [0.06, -0.86], [0.1, -0.62], [0.42, -0.42], [0.49, -0.18], [0.28, 0], [0.04, -0.14]], w: 0.95 }]],
  T: [0.64, [[0.32, 0, 0.32, -1, 1], [0.02, -0.98, 0.62, -0.98, 0.6]]],
  U: [0.72, [{ c: [[0.1, -1], [0.1, -0.3], [0.2, -0.04], [0.36, 0], [0.54, -0.06], [0.62, -0.3], [0.62, -1]], w: 0.9 }]],
  V: [0.72, [[0.02, -1, 0.37, 0, 1], [0.37, 0, 0.7, -1, 0.5]]],
  W: [1.02, [[0.02, -1, 0.28, 0, 1], [0.28, 0, 0.52, -0.9, 0.5], [0.52, -0.9, 0.76, 0, 1], [0.76, 0, 1, -1, 0.5]]],
  X: [0.68, [[0.04, -1, 0.64, 0, 1], [0.62, -1, 0.04, 0, 0.5]]],
  Y: [0.66, [[0.02, -1, 0.33, -0.48, 1], [0.64, -1, 0.33, -0.48, 0.5], [0.33, -0.48, 0.33, 0, 1]]],
  Z: [0.6, [[0.06, -0.98, 0.56, -0.98, 0.6], [0.56, -0.98, 0.04, -0.02, 1], [0.04, -0.02, 0.58, -0.02, 0.6]]],
  0: [0.66, [{ c: [[0.33, -1], [0.08, -0.8], [0.04, -0.5], [0.08, -0.2], [0.33, 0], [0.58, -0.2], [0.62, -0.5], [0.58, -0.8], [0.33, -1]], w: 0.9 }]],
  1: [0.36, [[0.22, 0, 0.22, -1, 1], [0.22, -0.98, 0.04, -0.82, 0.6]]],
  2: [0.58, [{ c: [[0.05, -0.8], [0.26, -1], [0.5, -0.78], [0.4, -0.46], [0.05, -0.02]], w: 0.9 }, [0.05, -0.02, 0.56, -0.02, 0.7]]],
  3: [0.56, [{ c: [[0.06, -0.88], [0.3, -1], [0.48, -0.78], [0.24, -0.54]], w: 0.85 }, { c: [[0.24, -0.54], [0.52, -0.34], [0.46, -0.06], [0.2, 0], [0.03, -0.12]], w: 0.95 }]],
  4: [0.64, [[0.46, 0, 0.46, -1, 1], [0.46, -1, 0.04, -0.32, 0.6], [0.04, -0.3, 0.62, -0.3, 0.6]]],
  5: [0.56, [[0.12, -0.98, 0.5, -0.98, 0.7], [0.12, -0.98, 0.09, -0.56, 0.8], { c: [[0.09, -0.56], [0.4, -0.6], [0.53, -0.32], [0.4, -0.04], [0.05, -0.04]], w: 0.95 }]],
  6: [0.6, [{ c: [[0.46, -0.98], [0.16, -0.72], [0.05, -0.34], [0.2, -0.02], [0.44, -0.06], [0.55, -0.32], [0.4, -0.56], [0.14, -0.46]], w: 0.9 }]],
  7: [0.56, [[0.03, -0.98, 0.54, -0.98, 0.7], [0.54, -0.98, 0.2, 0, 1]]],
  8: [0.6, [{ c: [[0.3, -0.54], [0.09, -0.76], [0.3, -1], [0.5, -0.76], [0.3, -0.54], [0.05, -0.27], [0.3, 0], [0.55, -0.27], [0.3, -0.54]], w: 0.85 }]],
  9: [0.6, [{ c: [[0.46, -0.54], [0.2, -0.44], [0.05, -0.68], [0.16, -0.94], [0.4, -0.98], [0.55, -0.66], [0.44, -0.28], [0.14, -0.02]], w: 0.9 }]],
  '!': [0.2, [[0.1, -1, 0.1, -0.32, 1.1], [0.1, -0.05, 0.11, -0.02, 1.3]]],
  '?': [0.5, [{ c: [[0.04, -0.82], [0.22, -1], [0.46, -0.8], [0.36, -0.54], [0.22, -0.32]], w: 0.95 }, [0.22, -0.05, 0.23, -0.02, 1.3]]],
  "'": [0.16, [[0.1, -1, 0.06, -0.76, 0.8]]],
  '.': [0.18, [[0.09, -0.05, 0.1, -0.02, 1.2]]],
  ':': [0.18, [[0.09, -0.05, 0.1, -0.02, 1.2], [0.09, -0.6, 0.1, -0.57, 1.2]]],
  ',': [0.18, [[0.1, -0.04, 0.05, 0.14, 0.9]]],
};
export const LETTERS = LET;
const GAP = 0.13;
const SPACE = 0.36;
export const wordWidth = (s, h) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : (LET[c]?.[0] ?? 0.4) + GAP), -GAP) * h;
// `s` cut into stone, its middle at (x, y) (y its foot), `h` high. A chisel cut: one side of it in shadow, the other in
// light. `lit`: full of moonlight instead.
export function word(P, s, x, y, h, { lit = false, clip = null } = {}) {
  let u = x - wordWidth(s, h) / 2;
  const o = clip ? { clip } : {};
  const W = h * 0.165;
  const run = (f) => { let q = u; for (const c of s) { if (c === ' ') { q += SPACE * h; continue; } const g = LET[c]; if (!g) { q += 0.4 * h; continue; } for (const k of g[1]) f(k.c ? cr(k.c.map(([a, b]) => [q + a * h, y + b * h]), false, 6) : [[q + k[0] * h, y + k[1] * h], [q + k[2] * h, y + k[3] * h]], (k.c ? k.w : k[4]) * W, !k.c); q += (g[0] + GAP) * h; } };
  if (lit) {
    run((p, w) => P.stroke(p, rgba(MEM[2], 0.6), w + h * 0.34, { blur: 3, ...o }));
    run((p, w) => P.stroke(p, MEM[0], w * 1.02, o));
    return;
  }
  const e = h * 0.055;
  run((p, w) => P.stroke(p.map(([a, b]) => [a + e * 1.4, b + e * 1.4]), '#ffffff', w + e * 0.8, o));
  run((p, w, straight) => { P.stroke(p, '#4a2a40', w + e * 0.5, o); if (straight && w > W * 0.8) for (const q of p) P.stroke([[q[0] - w * 0.72, q[1]], [q[0] + w * 0.72, q[1]]], '#4a2a40', Math.max(0.9, w * 0.4), o); });
  run((p, w) => P.stroke(p.map(([a, b]) => [a + w * 0.2, b + w * 0.2]), '#8a6484', w * 0.34, o));
}
// A slab with a crack through it: `w` by `h`, its middle at (x, y). `gap` how far the crack has opened (1 as found, 0
// whole). The crack runs at `cut` (0..1 along it), so it can miss the words.
export function slab(P, x, y, w, h, { seed = 1, cut = 0.72, gap = 1, moss = true } = {}) {
  const [X0, X1, Y0, Y1] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
  const c = X0 + w * cut;
  const zig = [[c + 5, Y0], [c - 2, Y0 + h * 0.28], [c + 4, Y0 + h * 0.5], [c - 4, Y0 + h * 0.74], [c + 1, Y1]];
  const g = 2.6 * gap;
  const side = (pts, dx, dy, r) => {
    const R = pts.map(([a, b]) => [a + dx + (b - y) * r, b + dy - (a - x) * r * 0.5]);
    P.add(poly(R.map(([a, b]) => [a + 1.5, b + 6])), SLATE[4], true, { lw: 2.4, lc: INK });
    const b = P.add(poly(R), lin(X0, Y0, X1, Y1, [[0, SLATE[1]], [0.5, mixHex(SLATE[1], SLATE[2], 0.6)], [1, mixHex(SLATE[2], SLATE[3], 0.35)]]), true, { lw: 2.4, lc: INK });
    P.stroke(R.slice(0, 3).map(([a, e]) => [a + 1.5, e + 2.2]), '#ffffff', 2, { clip: b });
    // pits and chips, and a hair crack or two
    for (let k = 0; k < w / 9; k++) { const [px, py, r] = [X0 + w * hash(seed * 3 + k), Y0 + h * hash(seed * 5 + k * 1.7), 0.8 + 0.9 * hash(k + seed)]; P.detail(ell(px + 0.7, py + 0.7, r, r), rgba('#ffffff', 0.8), { clip: b }); P.detail(ell(px, py, r, r), rgba(SLATE[4], 0.45), { clip: b }); }
    for (const [px, py, s] of [[X0 + 1, Y0 + h * 0.4, 1], [X1 - 1, Y0 + h * 0.62, -1]]) P.stroke([[px, py], [px + s * 5, py + 3], [px + s * 7, py + 8]], rgba(SLATE[5], 0.6), 1.2, { clip: b });
    return b;
  };
  const a = side([[X0 + 4, Y0 + 3], [X0 + 9, Y0], [(X0 + c) / 2, Y0 + 1.4], zig[0], ...zig.slice(1), [X0 + w * 0.3, Y1 - 1], [X0 + 5, Y1], [X0, Y1 - 7], [X0 + 1.6, y]], -g * 0.5, 0, 0);
  const b = side([zig[0], [X1 - 12, Y0 + 1], [X1 - 3, Y0 + 6], [X1, y], [X1 - 1, Y1 - 5], [X1 - 7, Y1], ...zig.slice(1).reverse()], g, g * 0.8, 0.012 * gap);
  if (moss) { growth(P, [[X0 + 2, Y1 - 4], [X0 + w * 0.14, Y1 + 1]], { r: 4.6, seed, thick: 7, gap: 5 }); }
  return [a, b];
}
