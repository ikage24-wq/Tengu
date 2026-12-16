// Clover Hills' own paints: hay laid straw by straw, words tied out of straw, boards a farmer nailed up crooked, washing,
// and vegetables far bigger than they let on.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, drawPiece, drawPlanted, lerp, OWN } from '../bossart/kit.js';
import { BONES } from '../nibletters.js';

// (every outline is the thing's own deeper colour, thin: the player, 2026-12-16, "there is to much ugly dark outlines")
// [light, body, shade, deep, deepest]
export const HAY = ['#fff3b4', '#ffdc74', '#f9bc4c', '#e49248', '#b86e4a'];
export const CLOVER = ['#dcf48c', '#9cd868', '#5cb86c', '#389074', '#2c7270'];
export const SOIL = ['#e2a06c', '#bc764e', '#985848', '#764454', '#563c5e'];
export const WOOD = ['#ffdca0', '#e6a666', '#bc7648', '#8e5648', '#68444c'];
export const OLDWOOD = ['#fbf2e0', '#e4d2b8', '#bea894', '#948080', '#706470'];
export const RED = ['#ffb094', '#f4705c', '#d8505c', '#a83e5a', '#803654'];
export const CREAM = ['#ffffff', '#fff9ea', '#f8e6cc', '#dcbcac', '#b08e90'];
export const SLATE = ['#c8eee4', '#8eced0', '#62a8b8', '#4a84a0', '#3e6886'];
export const IRON = ['#eef6fa', '#bccad8', '#8c9cb4', '#66728e', '#505878'];
export const VEG = {
  carrot: ['#ffe2ac', '#ffb460', '#fa8a48', '#de6844', '#ac4a40'],
  turnip: ['#ffffff', '#fff6f2', '#eeb6dc', '#c27cb8', '#8e5a9a'],
  beet: ['#ffbcd4', '#e868a0', '#c24484', '#94346c', '#703058'],
  onion: ['#fff9e0', '#fedc94', '#ecb264', '#ca8854', '#9c644c'],
  radish: ['#ffd8dc', '#ff8498', '#e85874', '#bc4464', '#8c3c58'],
  daikon: ['#ffffff', '#fbfef0', '#dff0c8', '#b0d0a6', '#7caa8e'],
};
export const CLOTH = [
  ['#ffffff', '#fffaf0', '#e8e2f2', '#bcb4d4', '#8c86ac'],
  ['#ffe0d4', '#ff9c8c', '#e87078', '#b45068', '#883e5c'],
  ['#e0f6ff', '#98d4f4', '#68b0e0', '#4c84b8', '#3e6494'],
  ['#fff8cc', '#ffe07c', '#f0b858', '#c88850', '#986450'],
  ['#ecffd8', '#b4e498', '#7cc488', '#54987c', '#427470'],
  ['#f8e8ff', '#d4b4f0', '#ac88d8', '#8064b0', '#60508c'],
];
// soft outline for every piece of the farm
export const SOFT = { out: OWN, lw: 1.8 };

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
// how lit a bit of hay is, 0..1, as a colour
export const hayTone = (t) => (t > 0.6 ? mixHex(HAY[1], HAY[0], (t - 0.6) * 2.5) : t > 0.25 ? mixHex(HAY[2], HAY[1], (t - 0.25) / 0.35) : mixHex(mixHex(HAY[2], HAY[3], 0.7), HAY[2], t * 4));
// One straw from (x, y) along `a`, `l` long, a little bent; `t` 0..1 how lit.
export function straw(P, x, y, a, l, t, o = {}) {
  const b = (o.bend ?? 0) * l;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  P.stroke(cr([[x, y], [x + c * l * 0.5 - s * b, y + s * l * 0.5 + c * b], [x + c * l, y + s * l]], false, 4), o.a == null ? hayTone(t) : rgba(hayTone(t), o.a), o.w ?? 1.5, { clip: o.clip });
}
// A lock of hay: many straws lying together, read as one soft tapering hank, dark where it comes out from under the next
// one and light at its tip. Everything made of hay is laid in these, never straw by straw.
export function lock(P, x, y, a, l, w, t, { clip, bend = 0, alpha = 1, line = false, lw = 1.3 } = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const q = (u, v) => [x + c * u * l - s * v, y + s * u * l + c * v];
  const l0 = cr([q(0, 0), q(0.5, bend * l), q(1, bend * l * 0.4)], false, 6);
  const p = poly(ribbon(l0, (u) => w * Math.min(1, 0.55 + u * 1.4) * (u > 0.42 ? (1 - ((u - 0.42) / 0.58) ** 1.5) : 1) + 0.5, { n: 1, caps: false }));
  P.add(p, lin(...q(0, 0), ...q(1, 0), [[0, hayTone(t - 0.3)], [0.4, hayTone(t)], [1, hayTone(t + 0.16)]]), line, { clip, lineClip: undefined, alpha, lw });
  if (w > 5) for (const [k, col, al] of w > 9 ? [[-0.22, HAY[0], 0.55], [0.02, HAY[3], 0.3], [0.24, HAY[3], 0.38]] : [[-0.12, HAY[0], 0.5]]) {
    const in0 = l0.slice(1, Math.ceil(l0.length * (k < 0 ? 0.9 : 0.74)));
    P.stroke(in0.map(([px, py], i) => { const h = w * k * (1 - (0.7 * i) / in0.length); return [px - s * h, py + c * h]; }), rgba(col, al * alpha), Math.min(1.6, w * 0.09 + 0.3), { clip });
  }
  return p;
}
// Hay filling a shape: soft locks laid row over row, the lower rows first, each lying the way `dir(x, y)` says; `light(x, y)` 0..1.
export function hayFill(P, shape, [x0, y0, x1, y1], step, seed, { dir, light, len = 34, w = 11, alpha = 0.85 }) {
  for (let y = y1 + len * 0.3, r = 0; y > y0 - len * 0.7; y -= step * 1.5, r++) for (let x = x0 - step + (r % 2) * step * 0.5; x < x1 + step; x += step) {
    const k = seed + r * 31.3 + x * 0.77;
    const [px, py] = [x + (hash(k) - 0.5) * step * 0.9, y + (hash(k + 1) - 0.5) * step];
    lock(P, px, py - len * 0.5, dir(px, py) + (hash(k + 2) - 0.5) * 0.5, len * (0.75 + 0.6 * hash(k + 3)), w * (0.75 + 0.5 * hash(k + 4)), Math.max(0, Math.min(1, light(px, py) + (hash(k + 5) - 0.5) * 0.2)), { clip: shape, bend: (hash(k + 6) - 0.5) * 0.2, alpha });
  }
}
// Loose ends sticking out of an edge, drawn before the shape they grow from.
export function strawEnds(P, pts, n, seed, { a = Math.PI / 2, spread = 1, len = 12, w = 3 } = {}) {
  const c = cr(pts, false, 6);
  const m = Math.max(3, Math.round(n * 0.55));
  for (let k = 0; k < m; k++) {
    const i = Math.floor(((k + hash(seed + k * 1.7)) / m) * (c.length - 1));
    const f = hash(seed + k * 2.9);
    const [x, y] = [lerp(c[i][0], c[i + 1][0], f), lerp(c[i][1], c[i + 1][1], f)];
    const an = (typeof a === 'function' ? a(x, y) : a) + (hash(seed + k * 5.3) - 0.5) * spread;
    lock(P, x - Math.cos(an) * 8, y - Math.sin(an) * 8, an, 8 + len * (0.6 + 0.8 * hash(seed + k * 3.1)), Math.max(3, w * 1.5) * (0.8 + 0.5 * hash(seed + k)), 0.45 + 0.35 * hash(seed + k * 4), { line: true, bend: (hash(k + seed * 2) - 0.5) * 0.24 });
  }
}
// An ear of wheat at the end of a stalk: from (x, y) up along `a`.
export function ear(P, x, y, a, l, { lw = 1, C = HAY } = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const n = Math.max(3, Math.round(l / 5.4));
  for (let k = 0; k < n; k += 2) for (const q of [-1, 1]) {
    const u = (k + 0.6) / n;
    const [ex, ey] = [x + c * l * u, y + s * l * u];
    P.stroke([[ex, ey], [ex + Math.cos(a + q * 0.42) * 12, ey + Math.sin(a + q * 0.42) * 12]], rgba(C[2], 0.7), 0.8);
  }
  for (let k = 0; k < n; k++) for (const q of [-1, 1]) {
    const u = (k + 0.4) / n;
    const r = (1 - 0.5 * u) * 2.5;
    P.add(ell(x + c * l * u - s * q * r, y + s * l * u + c * q * r, 3.9, 2.2, a + q * 0.46), mixHex(C[0], C[2], 0.15 + 0.5 * (q > 0 ? 1 : 0) + 0.15 * (1 - u)), true, { lw });
  }
  P.add(ell(x + c * l, y + s * l, 3.6, 1.9, a), C[0], true, { lw });
}

// ---------- boards ----------
// One plank [x, y, w, h], its ends sawn a bit crooked, grain along its long side, a nail at each end.
export function plank(P, x, y, w, h, n, { C = WOOD, lw = 1.5, nails = true, tone = 0 } = {}) {
  const j = (k) => (hash(n * 7 + k) - 0.5) * Math.min(2, Math.min(w, h) * 0.12);
  const r = Math.min(3, Math.min(w, h) * 0.26);
  const q = [[x + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]];
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const [p, a, c] = [q[i], q[(i + 3) % 4], q[(i + 1) % 4]];
    const to = (o) => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1; return [p[0] + ((o[0] - p[0]) / d) * r, p[1] + ((o[1] - p[1]) / d) * r]; };
    const [m0, m1] = [to(a), to(c)];
    pts.push(m0, [(m0[0] + m1[0] + p[0]) / 3, (m0[1] + m1[1] + p[1]) / 3], m1);
  }
  const b = poly(pts);
  const long = w >= h;
  const t = (hash(n * 3.3) - 0.5) * 0.16 + tone;
  const c = (a, k) => (t < 0 ? mixHex(a, k, -t) : mixHex(a, C[3], t));
  P.add(b, long ? lin(0, y, 0, y + h, [[0, c(mixHex(C[1], C[0], 0.5), C[0])], [0.5, c(C[1], C[0])], [1, c(mixHex(C[1], C[2], 0.7), C[0])]]) : lin(x, 0, x + w, 0, [[0, c(mixHex(C[1], C[0], 0.5), C[0])], [0.5, c(C[1], C[0])], [1, c(mixHex(C[1], C[2], 0.75), C[0])]]), true, { lw });
  const thick = Math.min(w, h);
  if (thick > 6) for (let k = 0; k < 2; k++) {
    const u = 0.34 + 0.34 * k + 0.1 * (hash(n + k) - 0.5);
    const [s0, s1] = [0.06 + 0.3 * hash(n * 2 + k), 0.6 + 0.34 * hash(n * 3 + k)];
    P.detail(poly(ribbon(long ? [[x + w * s0, y + h * u], [x + w * s1, y + h * (u + 0.04)]] : [[x + w * u, y + h * s0], [x + w * (u + 0.04), y + h * s1]], (v) => Math.min(1.8, thick * 0.12) * Math.sin(Math.PI * v) + 0.2, { n: 8 })), rgba(C[3], 0.28), { clip: b });
  }
  P.stroke(long ? [[x + 2, y + 1.6], [x + w - 2, y + 1.6]] : [[x + 1.6, y + 2], [x + 1.6, y + h - 2]], rgba(C[0], 0.75), Math.min(1.6, thick * 0.2), { clip: b });
  if (nails && thick > 6) for (const u of [0, 1]) P.detail(long ? ell(x + 5 + (w - 10) * u, y + h * 0.5, 1.2, 1.2) : ell(x + w * 0.5, y + 5 + (h - 10) * u, 1.2, 1.2), rgba(C[4], 0.8));
  return b;
}
// a rope, twisted, along points
export function rope(P, pts, w = 3.2, C = ['#fff6d8', '#f4d6a0', '#d0a070', '#a87c64'], lw = 1.2) {
  const l = cr(pts, false, 10);
  const b = poly(ribbon(l, () => w, { n: 1 }));
  P.add(b, C[1], true, { lw });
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
// The farm's own letters: every stroke is a little sheaf of straw, gathered in the middle with a turn of red twine and
// fanning out at both ends; a round letter is a sheaf bent into a loop. Nothing else in the game is lettered like it.
const HAND = { wide: 1.1, gap: 0.3, bounce: 0.045 };
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + BONES[c][0] * HAND.wide + HAND.gap, 0) - HAND.gap) * size;
export function strawWord(P, word, cx, y, size) {
  let px = cx - wordWide(word, size) / 2;
  const list = [];
  [...word].forEach((ch, i) => {
    const [w, ...strokes] = BONES[ch];
    const r = (hash(i * 3.7 + w) - 0.5) * 2 * HAND.bounce;
    const dy = (hash(i * 5.1 + w) - 0.5) * 2 * HAND.bounce * size;
    const q = ([a, b]) => [px + a * HAND.wide * size - b * size * r, y + dy + b * size + a * size * r];
    for (const [kind, ...pts] of strokes) {
      const l = pts.map(q);
      if (kind === 'o') {
        const ring = cr(l, true, 7);
        const h = Math.round(ring.length / 2);
        list.push(ring.slice(0, h + 2), [...ring.slice(h), ring[0], ring[1]]);
      } else if (kind === '.') list.push([l[0], [l[0][0], l[0][1] + size * 0.1]]);
      else list.push(cr(l, false, 7));
    }
    px += (w * HAND.wide + HAND.gap) * size;
  });
  const long = (l) => l.reduce((d, p, i) => (i ? d + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
  const r = size * 0.235;
  const one = (l, g) => poly(ribbon(l, (u) => r * (0.82 + 0.5 * Math.abs(2 * u - 1) ** 2.4) + g * 2, { n: 1, caps: false }));
  for (const l of list) P.detail(one(l.map(([a, b]) => [a + size * 0.03, b + size * 0.09]), size * 0.03), rgba('#2c6460', 0.36), { blur: size * 0.05 });
  for (const l of list) P.detail(one(l, 0), '#94583c', { stroke: '#94583c', slw: size * 0.13 });
  for (const l of list) {
    const p = one(l, 0);
    P.detail(p, lin(0, y - size, 0, y, [[0, '#fffce0'], [0.5, '#ffeca4'], [1, '#fcce70']]));
    // (the straws in it, fanning with it)
    for (const k of [-0.28, 0.24]) {
      const side = l.map((q, i) => {
        const [a, c] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
        const d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
        const h = r * k * (0.7 + 0.6 * Math.abs((2 * i) / (l.length - 1) - 1) ** 2);
        return [q[0] + ((c[1] - a[1]) / d) * h, q[1] - ((c[0] - a[0]) / d) * h];
      });
      P.stroke(side, rgba('#e0a464', 0.7), size * 0.034, { clip: p });
    }
    const d = long(l);
    if (d < size * 0.5) continue;
    const i = Math.round((l.length - 1) * 0.5);
    const [a, c] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
    const e = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const [nx, ny] = [((c[1] - a[1]) / e) * r * 0.52, (-(c[0] - a[0]) / e) * r * 0.52];
    P.stroke([[l[i][0] - nx, l[i][1] - ny], [l[i][0] + nx, l[i][1] + ny]], '#f06c6c', size * 0.12);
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
      if (wide) P.add(poly(ribbon(line, (u) => 2 + 9 * Math.sin(Math.PI * Math.min(1, u * 0.86)) ** 1.3, { n: 1 })), lin(0, -h, 0, 0, [[0, G[0]], [0.5, G[1]], [1, G[2]]]), true, { lw: 1.3 });
      else for (let k = 4; k < line.length; k += 2) for (const s of [-1, 1]) {
        const r = 6.5 * (1 - 0.55 * (k / line.length));
        P.add(ell(line[k][0] + s * r * 0.7, line[k][1] - r * 0.3, r * 0.78, r * 0.36, s * -0.7), mixHex(G[1], G[s < 0 ? 0 : 2], 0.4), true, { lw: 1 });
      }
      P.stroke(line, wide ? G[0] : G[2], wide ? 1.4 : 1.6);
    }
  } else if (kind === 'onion') {
    for (const [a, l] of [[-0.4, 0.8], [0.44, 0.78], [-0.1, 1], [0.16, 0.92]]) P.add(poly(ribbon(cr([[0, 2], [Math.sin(a) * h * 0.3, -h * l * 0.6], [Math.sin(a) * h * l, -Math.cos(a) * h * l]], false, 6), (u) => 5 * (1 - u) + 0.8)), lin(-6, 0, 6, 0, [[0, G[0]], [1, G[2]]]), true, { lw: 1.2 });
  } else {
    const rib = kind === 'beet' ? VEG.beet[1] : G[0];
    for (const [a, l] of [[-0.8, 0.74], [0.82, 0.72], [-0.3, 0.98], [0.34, 1]]) {
      const tip = [Math.sin(a) * h * l, -Math.cos(a) * h * l];
      const line = cr([[0, 2], [tip[0] * 0.4, tip[1] * 0.5], tip], false, 8);
      P.add(poly(ribbon(line, (u) => (u < 0.28 ? 2.4 : 2.4 + 12 * Math.sin(Math.PI * ((u - 0.28) / 0.76)) ** 0.8), { n: 1 })), lin(0, -h, 0, 0, [[0, G[0]], [0.5, G[1]], [1, G[2]]]), true, { lw: 1.3 });
      P.stroke(line, rib, 1.5);
    }
  }
}
// The root of it, hanging from its crown at (0, 0): how far down each one goes, for its box
export const rootLong = (kind, r) => ({ carrot: r * 4.2, daikon: r * 4.6, turnip: r * 2.7, beet: r * 2.9, onion: r * 2.4, radish: r * 2.9 })[kind];
export function root(P, kind, r) {
  const C = VEG[kind];
  const len = rootLong(kind, r);
  const hair = (x, y, a, l, w = 1.6) => P.add(poly(ribbon(cr([[x, y], [x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], false, 5), (u) => w * (1 - u) + 0.4)), mixHex(C[1], C[2], 0.5), true, { lw: 1.1 });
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
  if (kind === 'turnip') P.add(shape, lin(0, 0, 0, tip, [[0, C[3]], [0.22, C[2]], [0.46, mixHex(C[2], C[1], 0.7)], [0.62, C[1]], [1, '#fbeaea']]), true, { lw: 1.9 });
  else if (kind === 'daikon') P.add(shape, lin(0, 0, 0, len, [[0, '#c0e08c'], [0.16, C[2]], [0.4, C[1]], [1, C[0]]]), true, { lw: 1.9 });
  else P.add(shape, lin(-R, 0, R, 0, [[0, mixHex(C[1], C[0], 0.25)], [0.45, C[1]], [1, C[2]]]), true, { lw: 1.9 });
  // round: deep down its right side, light down its left, a soft shine high up
  P.detail(poly(ribbon([[R * 0.98, 0], [R * 1.0, tip * 0.4], [R * 0.6, tip * 0.96]], () => R * 0.8, { n: 8 })), rgba(C[3], 0.5), { clip: shape, blur: R * 0.16 });
  P.detail(poly(ribbon([[R * 1.1, tip * 0.1], [R * 1.12, tip * 0.5], [R * 0.4, tip * 1.04]], () => R * 0.4, { n: 8 })), rgba(C[4], 0.22), { clip: shape, blur: R * 0.14 });
  if (kind === 'onion') for (let k = -3; k <= 3; k++) P.stroke(cr([[k * r * 0.06, 0], [k * r * 0.32, r * 0.9], [k * r * 0.08, r * 2]], false, 8), rgba(C[3], 0.5), 1.1, { clip: shape });
  if (kind === 'carrot' || kind === 'daikon') for (let k = 0; k < 6; k++) {
    const y = tip * (0.12 + k * 0.15);
    const s = hash(k * 3.1 + r) > 0.5 ? 1 : -1;
    const x = s * r * (0.9 - 0.06 * k);
    P.stroke(cr([[x, y], [x - s * r * (0.3 + 0.35 * hash(k)), y + 3], [x - s * r * (0.5 + 0.5 * hash(k)), y + 1.6]], false, 4), rgba(C[3], 0.4), 2, { clip: shape });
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
  const add = (pts, k = 5) => P.add(poly(cr(pts, true, k)), fill, true, { lw: 1.7 });
  if (kind === 'shirt') {
    const s = P.add(poly(cr([[-11, 0], [0, 4], [11, 0], [15, 2], [24, 17], [17, 21], [12, 15], [12.5, 41], [-12.5, 41], [-12, 15], [-17, 21], [-24, 17], [-15, 2]], true, 3)), fill, true, { lw: 1.7 });
    folds(s);
    P.stroke(cr([[-9, 1], [0, 7], [9, 1]], false, 5), C[3], 1.3, { clip: s });
    for (const y of [13, 21, 29]) P.detail(ell(0, y, 1.3, 1.3), C[4]);
  } else if (kind === 'quilt') {
    const s = add([[-w, 0], [0, 1.5], [w, 0], [w + 1, h * 0.5], [w - 1, h], [0, h + 2], [-w + 1, h], [-w - 1, h * 0.5]], 3);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      const q = CLOTH[[1, 3, 2, 4, 5, 0][(i * 2 + j * 3 + n) % 6]];
      const [x, y] = [-w + (i * 2 * w) / 5, (j * h) / 4];
      P.detail(rect(x + 0.9, y + 0.9, (2 * w) / 5 - 1.8, h / 4 - 1.6), mixHex(q[1], q[0], 0.25), { clip: s });
      P.detail(ell(x + w / 5, y + h / 11, w / 7, h / 22), rgba(q[0], 0.7), { clip: s, blur: 1.4 }); // (puffed up, never a dot in each)
    }
    folds(s);
  } else if (kind === 'sock') {
    const s = P.add(poly(cr([[-4.5, 0], [4.5, 0], [4.8, 12], [10, 16], [10.5, 21], [5, 23.5], [-1, 22], [-4.6, 16]], true, 5)), fill, true, { lw: 1.6 });
    for (const y of [4, 9]) P.detail(rect(-7, y, 14, 2.6), C[3], { clip: s });
    P.detail(ell(9.4, 19, 4, 5), rgba(C[0], 0.9), { clip: s });
    P.detail(ell(-3.4, 19, 3.6, 4), rgba(C[0], 0.9), { clip: s });
  } else if (kind === 'apron') {
    const s = add([[-8, 0], [8, 0], [9, 11], [16, 15], [17, 34], [10, 38], [-10, 38], [-17, 34], [-16, 15], [-9, 11]], 4);
    folds(s);
    P.add(poly(cr([[-8, 19], [8, 19], [7, 29], [-7, 29]], true, 3)), C[1], true, { lw: 1 });
  } else if (kind === 'drawers') {
    const s = P.add(poly(cr([[-14, 0], [14, 0], [16, 18], [17, 37], [5, 39], [1, 18], [-1, 18], [-5, 39], [-17, 37], [-16, 18]], true, 3)), fill, true, { lw: 1.7 });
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
  P.add(poly([[x - 1.7, y - 5], [x + 1.7, y - 5], [x + 1.5, y + 4], [x - 1.5, y + 4]]), WOOD[0], true, { lw: 1 });
}

// a clover leaf of three hearts, each with its pale band, on (x, y)
export function trefoil(P, x, y, r, a, { lw = 1, C = CLOVER } = {}) {
  for (let k = 0; k < 3; k++) {
    const b = a + (k / 3) * TAU;
    const q = (d, v) => [x + Math.cos(b) * d * r - Math.sin(b) * v * r, y + Math.sin(b) * d * r * 0.84 + Math.cos(b) * v * r * 0.84];
    const s = poly(cr([q(0.02, 0), q(0.42, -0.5), q(0.86, -0.52), q(1.06, -0.24), q(0.94, 0), q(1.06, 0.24), q(0.86, 0.52), q(0.42, 0.5)], true, 6));
    P.add(s, rad(x, y, r * 1.1, [[0, C[3]], [0.5, C[2]], [1, C[1]]]), true, { lw });
    if (r > 8) P.stroke(cr([q(0.46, -0.44), q(0.7, -0.14), q(0.7, 0.14), q(0.46, 0.44)], false, 5), rgba('#f6ffd4', 0.75), r * 0.13, { clip: s });
  }
}
// a clover's round flower: one soft ball, its florets in two rings
export function cloverHead(P, x, y, r, c = ['#fff0f6', '#ffbcd8', '#f48cbc', '#c86ca0']) {
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (0.96 + (k / 8) * 1.08);
    P.add(ell(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.62, r * 0.52, r * 0.27, a), k % 2 ? c[1] : mixHex(c[1], c[2], 0.5), true, { lw: 1 });
  }
  P.detail(ell(x, y - r * 0.2, r * 0.7, r * 0.56), rad(x, y - r * 0.3, r * 0.8, [[0, c[1]], [1, rgba(c[2], 0.5)]]));
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI * (0.1 + (k / 4) * 0.8);
    P.detail(ell(x + Math.cos(a) * r * 0.36, y - r * 0.16 + Math.sin(a) * r * 0.4, r * 0.34, r * 0.17, a), c[0], { alpha: 0.85 });
  }
}
