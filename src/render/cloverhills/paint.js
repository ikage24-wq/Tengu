// Clover Hills' own paints: hay laid straw by straw, words tied out of straw, boards a farmer nailed up crooked, washing,
// and vegetables far bigger than they let on.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, drawPiece, drawPlanted, lerp } from '../bossart/kit.js';
import { LETTERS } from '../canopydoor/carve.js';

export const INK = '#5a2c1c';
export const INKG = '#1c4a38';
// [light, body, shade, deep, ink]
export const HAY = ['#fff2a8', '#fbd35a', '#e8a432', '#b46c22', '#74401a'];
export const CLOVER = ['#d0ee7c', '#86cc4c', '#48a044', '#23744a', '#164c40'];
export const SOIL = ['#c07848', '#96523c', '#6c3838', '#4a2838', '#30202e'];
export const WOOD = ['#ffd89c', '#dc9c5c', '#a8683c', '#6c4030', '#402424'];
export const OLDWOOD = ['#f0e0c4', '#ccb090', '#98785c', '#644c44', '#3c2c34'];
export const RED = ['#ff9070', '#e44c40', '#b82c3c', '#801c3c', '#501430'];
export const CREAM = ['#ffffff', '#fff2d4', '#eccca0', '#b88c78', '#6c4844'];
export const SLATE = ['#a8dcd8', '#5ca0ac', '#387488', '#244c6c', '#18304c'];
export const IRON = ['#d4e0e8', '#8c9cac', '#566478', '#363c54', '#20243c'];
export const VEG = {
  carrot: ['#ffd48c', '#ff9838', '#ec6420', '#b43c1c', '#6c2018'],
  turnip: ['#ffffff', '#ffeef0', '#dc90c8', '#9c4890', '#54285c'],
  beet: ['#ff9cc0', '#d43c78', '#9c1c58', '#641444', '#3c0c30'],
  onion: ['#fff4c8', '#f8c468', '#d88c38', '#a05c28', '#603418'],
  radish: ['#ffc0c8', '#fc4c70', '#d02450', '#901c40', '#541428'],
  daikon: ['#ffffff', '#f8fce8', '#d4e4b4', '#98b48c', '#4c6c5c'],
};
export const CLOTH = [
  ['#ffffff', '#fff8ec', '#dcd8ec', '#a4a0c4', '#54507c'],
  ['#ffd0c0', '#fc7c6c', '#d84c58', '#98304c', '#581c38'],
  ['#d0f0ff', '#74c0f0', '#4890d0', '#305c9c', '#1c3460'],
  ['#fff4b0', '#fcd450', '#e0a030', '#a46824', '#603818'],
  ['#e0ffc8', '#94d47c', '#58a860', '#34744c', '#1c4838'],
  ['#f0d8ff', '#bc90e8', '#8c5cc4', '#5c3c8c', '#342454'],
];

export const hash = (n) => {
  const s = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return s - Math.floor(s);
};
export const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
export const at = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, pc);
  ctx.restore();
};
// something standing in the ground: cut off just under its own floor line, so no pole shows its end on the grass
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, 1.5);
  ctx.restore();
};
const GLOWS = new Map();
export function glow(ctx, x, y, r, c, a, ry = r) {
  if (a <= 0.005 || r <= 0.5) return;
  let s = GLOWS.get(c);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = 96;
    const g = s.getContext('2d');
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [o, k] of [[0, 1], [0.3, 0.6], [0.6, 0.22], [1, 0]]) gr.addColorStop(o, rgba(c, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 96, 96);
    GLOWS.set(c, s);
  }
  const k = ctx.globalAlpha;
  ctx.globalAlpha = k * Math.min(1, a);
  ctx.drawImage(s, x - r, y - ry, r * 2, ry * 2);
  ctx.globalAlpha = k;
}
export const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---------- straw ----------
// One straw from (x, y) along `a`, `l` long, a little bent; `t` 0..1 how lit.
export function straw(P, x, y, a, l, t, o = {}) {
  const b = (o.bend ?? 0) * l;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const col = t > 0.66 ? mixHex(HAY[1], HAY[0], (t - 0.66) * 3) : t > 0.33 ? mixHex(HAY[2], HAY[1], (t - 0.33) * 3) : mixHex(HAY[3], HAY[2], t * 3);
  P.stroke([[x, y], [x + c * l * 0.5 - s * b, y + s * l * 0.5 + c * b], [x + c * l, y + s * l]], o.a == null ? col : rgba(col, o.a), o.w ?? 1.3, { clip: o.clip });
}
// Hay filling a shape: shade first, light on top, each straw lying the way `dir(x, y)` says; `light(x, y)` 0..1.
export function hayFill(P, shape, [x0, y0, x1, y1], n, seed, { dir, light, len = 15, w = 1.4 }) {
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, hash(seed + k * 1.31));
    const y = lerp(y0, y1, hash(seed + k * 2.17 + 5));
    const u = k / n;
    const t = light(x, y) * 0.7 + 0.45 * (hash(seed + k * 3.7) - 0.4) + 0.14 * u;
    straw(P, x, y, dir(x, y) + (hash(seed + k * 4.1) - 0.5) * 1.1, len * (0.6 + 0.8 * hash(seed + k)), Math.max(0, Math.min(1, t)), { clip: shape, bend: (hash(k + seed * 3) - 0.5) * 0.3, w: w * (0.7 + 0.6 * hash(k * 1.9 + seed)) });
  }
}
// Loose ends sticking out of an edge, drawn before the shape they grow from.
export function strawEnds(P, pts, n, seed, { a = Math.PI / 2, spread = 1, len = 12, w = 2 } = {}) {
  const c = cr(pts, false, 6);
  for (let k = 0; k < n; k++) {
    const i = Math.floor(hash(seed + k * 1.7) * (c.length - 1));
    const f = hash(seed + k * 2.9);
    const [x, y] = [lerp(c[i][0], c[i + 1][0], f), lerp(c[i][1], c[i + 1][1], f)];
    const an = (typeof a === 'function' ? a(x, y) : a) + (hash(seed + k * 5.3) - 0.5) * spread;
    const l = len * (0.5 + 0.8 * hash(seed + k * 3.1));
    const bx = x - Math.cos(an) * 6;
    const by = y - Math.sin(an) * 6;
    P.add(poly(ribbon([[bx, by], [x + Math.cos(an) * l, y + Math.sin(an) * l]], (u) => w * (1 - 0.45 * u), { n: 2 })), mixHex(HAY[1], HAY[k % 3 ? 2 : 0], 0.55), true, { lw: 1.1, lc: HAY[4] });
  }
}
// An ear of wheat at the end of a stalk: from (x, y) up along `a`.
export function ear(P, x, y, a, l, { lw = 0.9, C = HAY } = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const n = Math.max(3, Math.round(l / 4.4));
  for (let k = 0; k < n; k++) for (const q of [-1, 1]) {
    const u = (k + 0.4) / n;
    const r = (1 - 0.5 * u) * 2.2;
    const [ex, ey] = [x + c * l * u - s * q * r, y + s * l * u + c * q * r];
    P.stroke([[ex, ey], [ex + Math.cos(a + q * 0.5) * 9, ey + Math.sin(a + q * 0.5) * 9]], rgba(C[1], 0.8), 0.6);
    P.add(ell(ex, ey, 3, 1.7, a + q * 0.5), mixHex(C[0], C[2], 0.2 + 0.5 * (q > 0 ? 1 : 0)), true, { lw, lc: C[4] });
  }
  P.add(ell(x + c * l, y + s * l, 2.8, 1.5, a), C[0], true, { lw, lc: C[4] });
}

// ---------- boards ----------
// One plank [x, y, w, h], its ends sawn a bit crooked, grain along its long side, a nail at each end.
export function plank(P, x, y, w, h, n, { C = WOOD, lw = 1.5, nails = true, tone = 0 } = {}) {
  const j = (k) => (hash(n * 7 + k) - 0.5) * Math.min(2.4, Math.min(w, h) * 0.12);
  const b = poly([[x + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]]);
  const long = w >= h;
  const t = (hash(n * 3.3) - 0.5) * 0.22 + tone;
  const c = (a, q) => (t < 0 ? mixHex(a, q, -t) : mixHex(a, C[3], t));
  P.add(b, long ? lin(0, y, 0, y + h, [[0, c(mixHex(C[1], C[0], 0.35), C[0])], [0.55, c(C[1], C[0])], [1, c(mixHex(C[1], C[2], 0.7), C[0])]]) : lin(x, 0, x + w, 0, [[0, c(mixHex(C[1], C[0], 0.3), C[0])], [0.5, c(C[1], C[0])], [1, c(mixHex(C[1], C[2], 0.75), C[0])]]), true, { lw, lc: C[4] });
  for (let k = 0; k < 3; k++) {
    const u = 0.22 + 0.28 * k + 0.1 * (hash(n + k) - 0.5);
    const q = (k2) => (hash(n * 2 + k * 5 + k2) - 0.5) * 1.6;
    P.stroke(long ? cr([[x + w * 0.04, y + h * u + q(1)], [x + w * 0.4, y + h * u + q(2)], [x + w * 0.96, y + h * u + q(3)]], false, 5) : cr([[x + w * u + q(1), y + h * 0.04], [x + w * u + q(2), y + h * 0.4], [x + w * u + q(3), y + h * 0.96]], false, 5), rgba(C[3], 0.35), 0.8, { clip: b });
  }
  P.stroke(long ? [[x + 1, y + 1.2], [x + w - 1, y + 1.2]] : [[x + 1.2, y + 1], [x + 1.2, y + h - 1]], rgba(C[0], 0.7), 1, { clip: b });
  if (nails) for (const u of [0, 1]) P.detail(long ? ell(x + 4 + (w - 8) * u, y + h * 0.5, 1.1, 1.1) : ell(x + w * 0.5, y + 4 + (h - 8) * u, 1.1, 1.1), C[4]);
  return b;
}
// a rope, twisted, along points
export function rope(P, pts, w = 3.2, C = ['#fff0c4', '#e4bc7c', '#a87848', '#6c4430'], lw = 1.3) {
  const l = cr(pts, false, 10);
  const b = poly(ribbon(l, () => w, { n: 1 }));
  P.add(b, C[1], true, { lw, lc: C[3] });
  let d = 0;
  for (let i = 1; i < l.length; i++) {
    d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    if (d > w * 1.1) {
      d = 0;
      const a = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]) + 0.8;
      P.stroke([[l[i][0] - Math.cos(a) * w, l[i][1] - Math.sin(a) * w], [l[i][0] + Math.cos(a) * w, l[i][1] + Math.sin(a) * w]], rgba(C[2], 0.85), 0.8, { clip: b });
    }
  }
  return b;
}

// ---------- words of straw ----------
const GAP = 0.26;
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + LETTERS[c][0] + GAP, 0) - GAP) * size;
// Each stroke of a letter a little bundle: three straws laid side by side and tied with red twine near its ends.
export function strawWord(P, word, cx, y, size) {
  let px = cx - wordWide(word, size) / 2;
  const list = [];
  for (const ch of word) {
    const [w, strokes] = LETTERS[ch];
    for (const [x0, y0, x1, y1] of strokes) list.push([px + x0 * size, y + y0 * size, px + x1 * size, y + y1 * size]);
    px += (w + GAP) * size;
  }
  const r = size * 0.115;
  const line = (q, off, ext) => {
    const a = Math.atan2(q[3] - q[1], q[2] - q[0]);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [[q[0] - c * ext - s * off, q[1] - s * ext + c * off], [q[2] + c * ext - s * off, q[3] + s * ext + c * off]];
  };
  for (const q of list) P.stroke(line(q, 0, r * 0.7), '#2c1418', r * 2 + 2.6);
  list.forEach((q, i) => {
    for (const [k, c] of [[1, HAY[2]], [-1, HAY[0]], [0, HAY[1]]]) P.stroke(line(q, k * r * 0.72, r * (0.5 + 0.5 * hash(i * 3 + k))), c, r * 0.86);
  });
  for (const q of list) {
    const d = Math.hypot(q[2] - q[0], q[3] - q[1]);
    if (d < size * 0.34) continue;
    const a = Math.atan2(q[3] - q[1], q[2] - q[0]);
    for (const u of d > size * 0.8 ? [0.2, 0.8] : [0.5]) {
      const [x, yy] = [lerp(q[0], q[2], u), lerp(q[1], q[3], u)];
      P.stroke([[x + Math.sin(a) * r * 1.25, yy - Math.cos(a) * r * 1.25], [x - Math.sin(a) * r * 1.25, yy + Math.cos(a) * r * 1.25]], '#d8344c', size * 0.07);
    }
  }
}

// ---------- vegetables ----------
// A little top, the part you see in the field: a few leaves out of the soil at (0, 0).
export function sprout(P, kind, h) {
  const G = CLOVER;
  if (kind === 'carrot' || kind === 'daikon') {
    for (const [a, l] of [[-0.55, 0.8], [0.6, 0.82], [-0.2, 1], [0.24, 0.96]]) {
      const tip = [Math.sin(a) * h * l, -Math.cos(a) * h * l];
      const line = cr([[0, 2], [tip[0] * 0.35, tip[1] * 0.6], tip], false, 8);
      const wide = kind === 'daikon';
      if (wide) P.add(poly(ribbon(line, (u) => 2 + 9 * Math.sin(Math.PI * Math.min(1, u * 0.86)) ** 1.3, { n: 1 })), lin(0, -h, 0, 0, [[0, G[0]], [0.5, G[1]], [1, G[2]]]), true, { lw: 1.3, lc: G[4] });
      else for (let k = 4; k < line.length; k += 2) for (const s of [-1, 1]) {
        const r = 6.5 * (1 - 0.55 * (k / line.length));
        P.add(ell(line[k][0] + s * r * 0.7, line[k][1] - r * 0.3, r * 0.78, r * 0.36, s * -0.7), mixHex(G[1], G[s < 0 ? 0 : 2], 0.4), true, { lw: 1, lc: G[4] });
      }
      P.stroke(line, wide ? G[0] : G[2], wide ? 1.4 : 1.6);
    }
  } else if (kind === 'onion') {
    for (const [a, l] of [[-0.4, 0.8], [0.44, 0.78], [-0.1, 1], [0.16, 0.92]]) P.add(poly(ribbon(cr([[0, 2], [Math.sin(a) * h * 0.3, -h * l * 0.6], [Math.sin(a) * h * l, -Math.cos(a) * h * l]], false, 6), (u) => 5 * (1 - u) + 0.8)), lin(-6, 0, 6, 0, [[0, G[0]], [1, G[2]]]), true, { lw: 1.2, lc: G[4] });
  } else {
    const rib = kind === 'beet' ? VEG.beet[1] : G[0];
    for (const [a, l] of [[-0.8, 0.74], [0.82, 0.72], [-0.3, 0.98], [0.34, 1]]) {
      const tip = [Math.sin(a) * h * l, -Math.cos(a) * h * l];
      const line = cr([[0, 2], [tip[0] * 0.4, tip[1] * 0.5], tip], false, 8);
      P.add(poly(ribbon(line, (u) => (u < 0.28 ? 2.4 : 2.4 + 12 * Math.sin(Math.PI * ((u - 0.28) / 0.76)) ** 0.8), { n: 1 })), lin(0, -h, 0, 0, [[0, G[0]], [0.5, G[1]], [1, G[2]]]), true, { lw: 1.3, lc: G[4] });
      P.stroke(line, rib, 1.5);
    }
  }
}
// The root of it, hanging from its crown at (0, 0): how far down each one goes, for its box
export const rootLong = (kind, r) => ({ carrot: r * 4.2, daikon: r * 4.6, turnip: r * 2.7, beet: r * 2.9, onion: r * 2.4, radish: r * 2.9 })[kind];
export function root(P, kind, r) {
  const C = VEG[kind];
  const len = rootLong(kind, r);
  const hair = (x, y, a, l, w = 1.6) => P.add(poly(ribbon(cr([[x, y], [x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], false, 5), (u) => w * (1 - u) + 0.4)), mixHex(C[1], C[2], 0.5), true, { lw: 1.1, lc: C[4] });
  let shape;
  if (kind === 'carrot' || kind === 'daikon') {
    const w = (u) => r * 2 * (kind === 'daikon' ? (1 - u ** 3.2) ** 0.6 : (1 - u) ** 0.62 * (1 - 0.1 * u)) * (u < 0.06 ? 0.86 + u * 2.3 : 1);
    const line = cr([[0, -4], [r * 0.08, len * 0.4], [-r * 0.1, len * 0.76], [r * 0.12, len * 0.94]], false, 14);
    for (let k = 0; k < 7; k++) {
      const u = 0.24 + k * 0.1;
      const s = k % 2 ? 1 : -1;
      hair(s * w(u) * 0.46, len * u, s > 0 ? 0.5 : Math.PI - 0.5, r * 0.5);
    }
    hair(r * 0.1, len * 0.9, 1.5, len * 0.1, 3);
    shape = poly(ribbon(line, w, { n: 1 }));
  } else {
    const squash = kind === 'turnip' ? 0.86 : kind === 'radish' ? 1.12 : 1;
    const bot = r * 2 * squash;
    for (const [x, a, l] of [[0, 1.5, len - bot + 4], [-r * 0.3, 2, r * 0.4], [r * 0.32, 1.1, r * 0.44]]) hair(x, bot - 6, a, l + 4, kind === 'onion' ? 1.4 : x ? 1.8 : r * 0.2);
    if (kind === 'onion') for (let k = 0; k < 6; k++) hair((k - 2.5) * r * 0.1, bot - 4, 1.5 + (2.5 - k) * 0.22, r * 0.5, 1.2);
    shape = poly(cr([[0, -r * 0.08], [r * 0.5, 0], [r * 0.96, r * 0.5 * squash], [r * 0.94, r * 1.16 * squash], [r * 0.5, r * 1.76 * squash], [0, bot], [-r * 0.5, r * 1.76 * squash], [-r * 0.94, r * 1.16 * squash], [-r * 0.96, r * 0.5 * squash], [-r * 0.5, 0]], true, 8));
  }
  const tip = kind === 'carrot' || kind === 'daikon' ? len * 0.8 : r * 2;
  const R = kind === 'daikon' ? r * 1.5 : r;
  if (kind === 'turnip') P.add(shape, lin(0, 0, 0, tip, [[0, C[3]], [0.22, C[2]], [0.46, mixHex(C[2], C[1], 0.7)], [0.62, C[1]], [1, '#f4e0e0']]), true, { lw: 2.4, lc: C[4] });
  else if (kind === 'daikon') P.add(shape, lin(0, 0, 0, len, [[0, '#a8cc70'], [0.16, C[2]], [0.4, C[1]], [1, C[0]]]), true, { lw: 2.4, lc: C[4] });
  else P.add(shape, lin(-R, 0, R, 0, [[0, mixHex(C[1], C[0], 0.25)], [0.45, C[1]], [1, C[2]]]), true, { lw: 2.4, lc: C[4] });
  // round: deep down its right side, light down its left, a soft shine high up
  P.detail(poly(ribbon([[R * 0.98, 0], [R * 1.0, tip * 0.4], [R * 0.6, tip * 0.96]], () => R * 0.8, { n: 8 })), rgba(C[3], 0.5), { clip: shape, blur: R * 0.16 });
  P.detail(poly(ribbon([[R * 1.1, tip * 0.1], [R * 1.12, tip * 0.5], [R * 0.4, tip * 1.04]], () => R * 0.4, { n: 8 })), rgba(C[4], 0.34), { clip: shape, blur: R * 0.1 });
  if (kind === 'onion') for (let k = -3; k <= 3; k++) P.stroke(cr([[k * r * 0.06, 0], [k * r * 0.32, r * 0.9], [k * r * 0.08, r * 2]], false, 8), rgba(C[3], 0.5), 1.1, { clip: shape });
  if (kind === 'carrot' || kind === 'daikon') for (let k = 0; k < 11; k++) {
    const y = tip * (0.1 + k * 0.095);
    const s = hash(k * 3.1 + r) > 0.5 ? 1 : -1;
    const x = s * r * (0.9 - 0.06 * k);
    P.stroke(cr([[x, y], [x - s * r * (0.3 + 0.35 * hash(k)), y + 3], [x - s * r * (0.5 + 0.5 * hash(k)), y + 1.6]], false, 4), rgba(C[3], 0.55), 1.4, { clip: shape });
  }
  if (kind === 'beet') for (let k = 0; k < 3; k++) P.stroke(cr([[-r * 0.8, r * (0.7 + k * 0.36)], [0, r * (0.92 + k * 0.38)], [r * 0.8, r * (0.68 + k * 0.36)]], false, 8), rgba(C[4], 0.22), 1.3, { clip: shape });
  P.detail(poly(ribbon([[-R * 0.6, tip * 0.16], [-R * 0.72, tip * 0.36], [-R * 0.6, tip * 0.58]], (u) => R * 0.2 * Math.sin(Math.PI * Math.min(1, u + 0.06)) + 0.3, { n: 8 })), rgba('#ffffff', kind === 'daikon' || kind === 'turnip' ? 0.7 : 0.55), { clip: shape, blur: R * 0.03 });
  P.detail(ell(-R * 0.5, tip * 0.09, R * 0.11, R * 0.07, -0.5), rgba('#ffffff', 0.8), { clip: shape });
}

// ---------- washing ----------
// Each hangs from its line at (0, 0): [half width, how long]
export const WEAR = { shirt: [23, 42], quilt: [34, 46], sock: [9, 25], apron: [17, 38], drawers: [17, 40], towel: [13, 34] };
export function wear(P, kind, c, n = 0) {
  const C = CLOTH[c];
  const [w, h] = WEAR[kind];
  const fill = lin(-w, 0, w, 0, [[0, mixHex(C[1], C[0], 0.5)], [0.5, C[1]], [1, C[2]]]);
  const folds = (s) => {
    for (let k = -1; k <= 1; k++) P.band(s, cr([[k * w * 0.45, 2], [k * w * 0.5 + 1.5, h * 0.5], [k * w * 0.42, h]], false, 6), w * 0.14, rgba(C[3], 0.2), { blur: 1 });
    P.band(s, [[w * 0.82, 0], [w * 0.8, h]], w * 0.3, rgba(C[3], 0.25), { blur: 1.4 });
  };
  const add = (pts, k = 5) => P.add(poly(cr(pts, true, k)), fill, true, { lw: 1.7, lc: C[4] });
  if (kind === 'shirt') {
    const s = P.add(poly(cr([[-11, 0], [0, 4], [11, 0], [15, 2], [24, 17], [17, 21], [12, 15], [12.5, 41], [-12.5, 41], [-12, 15], [-17, 21], [-24, 17], [-15, 2]], true, 3)), fill, true, { lw: 1.7, lc: C[4] });
    folds(s);
    P.stroke(cr([[-9, 1], [0, 7], [9, 1]], false, 5), C[3], 1.3, { clip: s });
    for (const y of [13, 21, 29]) P.detail(ell(0, y, 1.3, 1.3), C[4]);
  } else if (kind === 'quilt') {
    const s = add([[-w, 0], [0, 1.5], [w, 0], [w + 1, h * 0.5], [w - 1, h], [0, h + 2], [-w + 1, h], [-w - 1, h * 0.5]], 3);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      const q = CLOTH[[1, 3, 2, 4, 5, 0][(i * 2 + j * 3 + n) % 6]];
      const [x, y] = [-w + (i * 2 * w) / 5, (j * h) / 4];
      P.detail(rect(x + 0.9, y + 0.9, (2 * w) / 5 - 1.8, h / 4 - 1.6), mixHex(q[1], q[0], 0.25), { clip: s });
      P.detail(ell(x + w / 5, y + h / 8, 2, 2), rgba(q[3], 0.5), { clip: s });
    }
    folds(s);
  } else if (kind === 'sock') {
    const s = P.add(poly(cr([[-4.5, 0], [4.5, 0], [4.8, 12], [10, 16], [10.5, 21], [5, 23.5], [-1, 22], [-4.6, 16]], true, 5)), fill, true, { lw: 1.6, lc: C[4] });
    for (const y of [4, 9]) P.detail(rect(-7, y, 14, 2.6), C[3], { clip: s });
    P.detail(ell(9.4, 19, 4, 5), rgba(C[0], 0.9), { clip: s });
    P.detail(ell(-3.4, 19, 3.6, 4), rgba(C[0], 0.9), { clip: s });
  } else if (kind === 'apron') {
    const s = add([[-8, 0], [8, 0], [9, 11], [16, 15], [17, 34], [10, 38], [-10, 38], [-17, 34], [-16, 15], [-9, 11]], 4);
    folds(s);
    P.add(poly(cr([[-8, 19], [8, 19], [7, 29], [-7, 29]], true, 3)), C[1], true, { lw: 1, lc: C[3] });
  } else if (kind === 'drawers') {
    const s = P.add(poly(cr([[-14, 0], [14, 0], [16, 18], [17, 37], [5, 39], [1, 18], [-1, 18], [-5, 39], [-17, 37], [-16, 18]], true, 3)), fill, true, { lw: 1.7, lc: C[4] });
    folds(s);
    for (const q of [-11, 11]) P.stroke([[q - 5, 33], [q + 5, 33]], C[3], 1.6, { clip: s });
    for (let k = 0; k < 8; k++) P.detail(ell(-11 + hash(k) * 22, 5 + hash(k + 3) * 25, 1.4, 1.4), CLOTH[1][1], { clip: s });
  } else {
    const s = add([[-w, 0], [w, 0], [w, h], [-w, h]], 2);
    folds(s);
    for (const y of [h - 9, h - 5]) P.stroke([[-w, y], [w, y]], C[3], 1.8, { clip: s });
  }
}
export function peg(P, x, y) {
  P.add(poly([[x - 1.7, y - 5], [x + 1.7, y - 5], [x + 1.5, y + 4], [x - 1.5, y + 4]]), WOOD[0], true, { lw: 1, lc: WOOD[4] });
}

// a clover leaf of three hearts, each with its pale band, on (x, y)
export function trefoil(P, x, y, r, a, { lw = 1, C = CLOVER } = {}) {
  for (let k = 0; k < 3; k++) {
    const b = a + (k / 3) * TAU;
    const q = (d, v) => [x + Math.cos(b) * d * r - Math.sin(b) * v * r, y + Math.sin(b) * d * r * 0.8 + Math.cos(b) * v * r * 0.8];
    const s = poly(cr([q(0, 0), q(0.5, -0.5), q(0.98, -0.44), q(0.92, 0), q(0.98, 0.44), q(0.5, 0.5)], true, 5));
    P.add(s, rad(x, y, r, [[0, C[2]], [1, C[1]]]), true, { lw, lc: C[4] });
    P.stroke(cr([q(0.38, -0.42), q(0.62, 0), q(0.38, 0.42)], false, 5), rgba('#f4ffd0', 0.8), r * 0.13, { clip: s });
  }
}
// a clover's round flower
export function cloverHead(P, x, y, r, c = ['#fff0f4', '#fca4c4', '#dc5c98', '#6c2c54']) {
  for (let k = 0; k < 11; k++) {
    const a = Math.PI * (0.94 + (k / 10) * 1.12);
    P.add(ell(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, r * 0.22, a), k % 2 ? c[1] : c[2], true, { lw: 0.9, lc: c[3] });
  }
  for (let k = 0; k < 8; k++) {
    const a = -Math.PI * (0.06 + (k / 7) * 0.88);
    P.detail(ell(x + Math.cos(a) * r * 0.36, y - r * 0.1 + Math.sin(a) * r * 0.4, r * 0.34, r * 0.16, a), k % 2 ? c[0] : c[1]);
  }
}
