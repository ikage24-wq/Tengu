// The springs' own colours and the few helpers every painter here shares.
import { drawPiece, poly, cr, lin, rgba, mixHex } from '../bossart/kit.js';

export const C = {
  // the white limestone the springs leave behind
  rock: ['#fff6ea', '#f3dfca', '#dcbda3', '#b48c7c', '#8a635c'],
  // hot water
  water: ['#e2fff6', '#93e8da', '#55c4c0', '#2f8f9c'],
  wood: ['#f4d3a4', '#d9a26c', '#a8704a', '#74483a'],
  // a bath tile that's cold
  pale: ['#f2f6f3', '#e2ebea', '#d3e0e2', '#b3c6cb'],
  // and one that's warm: the glaze behind, the serpent, the bill's red
  teal: ['#58a9b4', '#3d8fa0', '#2d758a', '#1d5870'],
  jade: ['#a5f0c4', '#5fd3a0', '#36b088', '#1f8272'],
  gold: ['#fff0b8', '#ffd66e', '#f0ac48', '#b87434'],
  bill: ['#ff9a78', '#ee6a50', '#c94a44', '#8e3440'],
  snow: ['#ffffff', '#eaf2fc', '#c6d6ee', '#8fa4cc'],
  rose: ['#ffd9e4', '#ff9dbb', '#e0668e', '#a03e66'],
  sugar: ['#fff0f4', '#ffc4d8', '#f58fb4', '#b85a84'],
  lilac: ['#e6dcff', '#b7a3e6', '#8571c0', '#534586'],
};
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
export const up = (y0, y1, [a, b, c]) => lin(0, y0, 0, y1, [[0, a], [0.5, b], [1, c]]);
// a plank or post of cypress with its grain along it
export function plank(P, x0, y0, x1, y1, { r = 1.5, c = C.wood, line = true, seed = 1 } = {}) {
  const b = box(x0, y0, x1, y1, r);
  const wide = x1 - x0 > y1 - y0;
  P.add(b, wide ? up(y0, y1, c) : lin(x0, 0, x1, 0, [[0, c[0]], [0.45, c[1]], [1, c[2]]]), line);
  const n = Math.max(1, Math.round((wide ? y1 - y0 : x1 - x0) / 5));
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5 + (hash(seed, k) - 0.5) * 0.4) / n;
    const a = 0.06 + hash(k, seed) * 0.3;
    const e = 0.7 + hash(seed + 3, k) * 0.25;
    P.stroke(wide ? [[x0 + (x1 - x0) * a, y0 + (y1 - y0) * u], [x0 + (x1 - x0) * e, y0 + (y1 - y0) * u]] : [[x0 + (x1 - x0) * u, y0 + (y1 - y0) * a], [x0 + (x1 - x0) * u, y0 + (y1 - y0) * e]], rgba(c[2], 0.35), 0.6, { clip: b });
  }
  return b;
}
export { poly, cr, lin, rgba, mixHex };
