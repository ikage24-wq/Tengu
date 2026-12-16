// The springs' own colours and the few helpers every painter here shares.
import { drawPiece, poly, cr, lin, rgba, mixHex, ribbon } from '../bossart/kit.js';

export const C = {
  // the white limestone the springs leave behind
  rock: ['#fff8ee', '#f5e5d4', '#e2c9b6', '#c3a293'],
  // hot water
  water: ['#e2fff6', '#93e8da', '#55c4c0', '#2f8f9c'],
  wood: ['#f2d3a8', '#dcaa7a', '#bb8360', '#96654f'],
  // a bath tile that's cold
  pale: ['#f2f6f3', '#e2ebea', '#d3e0e2', '#b3c6cb'],
  // and one that's warm: the glaze behind, the serpent, the bill's red
  teal: ['#58a9b4', '#3d8fa0', '#2d758a', '#1d5870'],
  jade: ['#a5f0c4', '#5fd3a0', '#36b088', '#1f8272'],
  gold: ['#ffedbe', '#f3c878', '#dca158', '#b97c4c'],
  bill: ['#ffab90', '#ec7a66', '#cc5a58', '#a04654'],
  snow: ['#ffffff', '#eaf2fc', '#c6d6ee', '#8fa4cc'],
  rose: ['#ffdde6', '#fba9c0', '#e27c9c', '#b95a80'],
  sugar: ['#fff0f4', '#ffcddc', '#f3a0be', '#c8769a'],
  lilac: ['#ebe3ff', '#c3b2ec', '#9a87d0', '#7563ac'],
  leaf: ['#b9dca2', '#86bd8c', '#5f9c80', '#467f72'],
};
// Every outline is the thing's own colour, deeper and a touch plum, never dark: only the hero has a dark line.
export const INK = { wood: '#a5735f', stone: '#bb9a8d', gold: '#b27f55', bill: '#b65863', blue: '#7293b8', leaf: '#5f9080', rose: '#c46c8f', snow: '#9dafd2', sugar: '#cf7fa2', lilac: '#8c7ac0', cloth: '#b49aae' };
export const LW = 1.25;

export const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
export const at = (ctx, pc, x, y, r = 0, sx = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1) ctx.scale(sx, 1);
  both(ctx, pc);
  ctx.restore();
};
export const fillAt = (ctx, pc, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
};
// a number 0..1 for a place, the same every time
export const hash = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const box = (x0, y0, x1, y1, r = 0) => {
  const p = new Path2D();
  if (r) p.roundRect(x0, y0, x1 - x0, y1 - y0, r);
  else p.rect(x0, y0, x1 - x0, y1 - y0);
  return p;
};
export const ell = (x, y, a, b = a, r = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, a, b, r, 0, Math.PI * 2);
  return p;
};
export const up = (y0, y1, [a, b, c]) => lin(0, y0, 0, y1, [[0, a], [0.5, b], [1, c]]);
// a round thing standing up: lit on its left, its shade on the right with a little light coming back at the edge
export const round = (x0, x1, [a, b, c]) => lin(x0, 0, x1, 0, [[0, b], [0.22, a], [0.55, b], [0.9, c], [1, mixHex(c, b, 0.5)]]);
// soft shade where a thing meets the floor, inside `clip`
export const foot = (P, clip, x0, x1, y = 0, h = 11, a = 0.26) => P.detail(box(x0 - 4, y - h, x1 + 4, y + 4), lin(0, y - h, 0, y, [[0, rgba('#7c4d58', 0)], [1, rgba('#7c4d58', a)]]), { clip });
// a plank or post of cypress: one smooth board, its light along the top (or left), a single long vein in it
export function plank(P, x0, y0, x1, y1, { r = 2, c = C.wood, line = true, seed = 1 } = {}) {
  const b = box(x0, y0, x1, y1, r);
  const wide = x1 - x0 > y1 - y0;
  const t = Math.min(x1 - x0, y1 - y0);
  P.add(b, wide ? up(y0, y1, c) : lin(x0, 0, x1, 0, [[0, c[0]], [0.45, c[1]], [1, c[2]]]), line);
  if (t > 5) {
    const u = 0.46 + hash(seed, 3) * 0.2;
    const q = wide ? [[x0 + (x1 - x0) * 0.1, y0 + t * u], [x0 + (x1 - x0) * 0.5, y0 + t * (u + 0.07)], [x0 + (x1 - x0) * 0.88, y0 + t * u]] : [[x0 + t * u, y0 + (y1 - y0) * 0.1], [x0 + t * (u + 0.08), y0 + (y1 - y0) * 0.5], [x0 + t * u, y0 + (y1 - y0) * 0.88]];
    P.detail(poly(ribbon(q, (k) => 0.2 + Math.sin(k * Math.PI) * Math.min(1.6, t * 0.13), { n: 6 })), rgba(c[2], 0.4), { clip: b });
  }
  return b;
}
// a mass of leaves: a soft lobed shape
export function leafy(x, y, rx, ry, seed = 1, n = 9) {
  const q = [];
  for (let k = 0; k < n * 2; k++) {
    const a = (k / (n * 2)) * Math.PI * 2 + hash(seed, 1);
    const r = (k % 2 ? 0.87 : 1) * (0.93 + hash(seed, k + 2) * 0.13);
    q.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]);
  }
  return poly(cr(q, true, 5));
}
// a shape with straight sides and soft corners
export function soft(pts, r) {
  const p = new Path2D();
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  p.moveTo(...mid(pts[n - 1], pts[0]));
  for (let k = 0; k < n; k++) p.arcTo(...pts[k], ...mid(pts[k], pts[(k + 1) % n]), r);
  p.closePath();
  return p;
}
// one leaf, its stem end at (x, y), `l` long, pointing along `a`: a blunt tip, one half in its own shade
export function leaf(P, x, y, l, a, [lit, mid, dark], line = true) {
  const at2 = (u, v) => [x + Math.cos(a) * l * u - Math.sin(a) * l * v, y + Math.sin(a) * l * u + Math.cos(a) * l * v];
  const s = poly(cr([at2(0, 0), at2(0.3, -0.27), at2(0.7, -0.22), at2(0.98, -0.04), at2(0.98, 0.04), at2(0.7, 0.22), at2(0.3, 0.27)], true, 4));
  P.add(s, lin(...at2(0.4, -0.3), ...at2(0.5, 0.3), [[0, lit], [0.5, mid], [1, dark]]), line, { lc: INK.leaf });
  return s;
}
// a bush: a soft dark heart, and leaves laid over it from the back to the front, the ones up on the left in the light
export function bush(P, x, y, rx, ry, seed, c = C.leaf) {
  P.add(leafy(x, y, rx * 0.8, ry * 0.8, seed, 7), lin(x, y - ry, x, y + ry, [[0, c[2]], [1, c[3]]]), true, { lc: INK.leaf });
  const all = [];
  for (const [ring, n] of [[0.66, Math.max(7, Math.round((rx + ry) * 0.36))], [0.36, Math.max(5, Math.round((rx + ry) * 0.2))], [0.05, 3]]) for (let k = 0; k < n; k++) {
    const a = ((k + hash(seed, k + ring * 9) * 0.5) / n) * Math.PI * 2;
    all.push([x + Math.cos(a) * rx * ring, y + Math.sin(a) * ry * ring, a + (hash(k, seed) - 0.5) * 0.7, 7 + hash(seed + 2, k) * 2.4]);
  }
  all.sort((p, q) => q[1] - p[1]);
  for (const [lx, ly, a, l] of all) {
    const s = Math.max(0, Math.min(1, 0.46 + ((lx - x) / rx) * 0.3 + ((ly - y) / ry) * 0.46));
    const t = (u) => (u < 0.5 ? mixHex(c[0], c[1], u * 2) : mixHex(c[1], c[2], u * 2 - 1));
    leaf(P, lx, ly, l, a, [t(s * 0.8), t(Math.min(1, s * 0.8 + 0.22)), t(Math.min(1, s * 0.8 + 0.46))]);
  }
}
export { poly, cr, lin, rgba, mixHex, ribbon };
