// Starfall Heights' paint box: moon, dust, brass, wet night. One light, from the upper left; every outline is a thing's own
// colour, deeper and thin.
import { TAU, piece, poly, ell, lin, rad, rgba, mixHex, clamp, smoothU, lerp, ribbon, cr, OWN, drawPiece } from '../bossart/kit.js';
import { plant as plantPiece } from '../paintedprops.js';

export { TAU, poly, ell, lin, rad, rgba, mixHex, clamp, smoothU, lerp, ribbon, cr, OWN, drawPiece, plantPiece };

export const MOON = ['#fffbe6', '#fdeec6', '#f1d6b4', '#cfaeb4', '#a98dae'];
export const DARK = ['#6a62b6', '#4a4596', '#37337c', '#2a2766'];
export const DUST = ['#f1ebff', '#d9d0f4', '#b9aee2', '#978ccb', '#776db0'];
export const BRASS = ['#fff0bd', '#f7cf80', '#d99a5c', '#a96f56'];
export const TEAL = ['#bfeae0', '#84c8c4', '#579fae', '#42788f'];
export const PLUM = ['#e6bfd0', '#c48fb2', '#95658f', '#6d4a74'];
export const CORAL = ['#ffd0c4', '#ff9d96', '#d96c7c'];
export const SLATE = ['#5a62ac', '#434a92', '#333a7c'];
export const STARRY = ['#fffbe0', '#ffe594', '#f6bd62'];
// the old moons, each the colour the sky was the night it went up: [lit, body, shade, deep]
export const TINTS = [
  ['#fff3d2', '#f6d9a4', '#d9a98a', '#b38488'],
  ['#ffe9e2', '#f5c2bc', '#d594a8', '#a9739c'],
  ['#eafbf0', '#bfe6d6', '#8fc0c2', '#6c93ae'],
  ['#f6ecff', '#d8c5f4', '#ac98da', '#8575b8'],
  ['#eef6ff', '#c3daf6', '#93aede', '#7285c0'],
  ['#fff0d8', '#fac9a0', '#dd9a80', '#b27484'],
];

// the same number for the same place, always (0..1)
export const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const soft = (pts, n = 6) => poly(cr(pts, true, n));
// a board: straight sides, its corners just eased off
export const bar = (x0, y0, x1, y1, r = 1.6) => {
  const p = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -TAU / 4], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, TAU / 4], [x0 + r, y0 + r, TAU / 2]]) for (let i = 0; i <= 4; i++) p.push([cx + Math.cos(a + (i * TAU) / 16) * r, cy + Math.sin(a + (i * TAU) / 16) * r]);
  return poly(p);
};
export const pc = (key, box, build, o = {}) => piece(`sf:${key}`, box, build, { out: OWN, ...o });
export const both = (ctx, p) => {
  drawPiece(ctx, p, 'line');
  drawPiece(ctx, p, 'fill');
};
export const at = (ctx, p, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, p);
  ctx.restore();
};
// a tapered line: `w` px at its foot, `t` at its tip
export const limb = (line, w, t = 0.3) => poly(ribbon(line, (u) => w + (t - w) * u, { n: 7 }));
// a swelling stroke: nothing at its ends, `w` in its middle
export const swell = (line, w, n = 7) => poly(ribbon(line, (u) => w * Math.sin(Math.PI * clamp(u, 0.05, 0.95)), { n }));
// a fallen star: five fat soft lobes, no points
export const starPts = (r, a = 0, dip = 0.66) => Array.from({ length: 10 }, (_, i) => {
  const q = a + (i * TAU) / 10 - TAU / 4;
  const l = i % 2 ? r * dip : r;
  return [Math.cos(q) * l, Math.sin(q) * l];
});
export function starOn(P, x, y, r, a = 0, [hi, mid, lo] = STARRY, line = true) {
  const p = soft(starPts(r, a).map(([u, v]) => [x + u, y + v]), 5);
  P.add(p, rad(x - r * 0.3, y - r * 0.35, r * 1.5, [[0, hi], [0.5, mid], [1, lo]]), line, { lw: 1.5 });
  P.detail(ell(x - r * 0.28, y - r * 0.34, r * 0.24, r * 0.16, -0.5), 'rgba(255,255,255,0.85)');
  return p;
}
// moon rock: pits of every size, each lit on the side away from the light. pits: [x, y, r]
export function pitted(P, clip, pits, [hi, , lo, deep], a = 1) {
  for (const [x, y, r, k = 0.72] of pits) {
    P.detail(ell(x + r * 0.08, y + r * 0.1, r * 1.12, r * 1.12 * k), rgba(hi, 0.6 * a), { clip });
    P.detail(ell(x, y, r, r * k), lin(x - r, y - r * k, x + r, y + r * k, [[0, rgba(deep, 0.62 * a)], [0.5, rgba(lo, 0.5 * a)], [1, rgba(hi, 0.5 * a)]]), { clip });
  }
}
// a brass rod or rail along `line`, `w` thick
export function brassRod(P, line, w, o = {}) {
  const p = poly(ribbon(line, () => w, { n: 8 }));
  const xs = line.map((q) => q[0]);
  const ys = line.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const fill = x1 - x0 > y1 - y0
    ? lin(0, y0 - w / 2, 0, y1 + w / 2, [[0, BRASS[0]], [0.45, BRASS[1]], [1, BRASS[2]]])
    : lin(x0 - w / 2, 0, x1 + w / 2, 0, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[2]]]);
  P.add(p, fill, true, { lw: 1.5, ...o });
  return p;
}
export function knob(P, x, y, r) {
  P.add(ell(x, y, r, r), rad(x - r * 0.35, y - r * 0.4, r * 1.5, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.4 });
  P.detail(ell(x - r * 0.32, y - r * 0.36, r * 0.26, r * 0.2), 'rgba(255,255,255,0.9)');
}
// a pane of night in a thin brass frame, for the letters
export function pane(P, x0, y0, x1, y1) {
  P.add(bar(x0, y0, x1, y1, 5), lin(x0, y0, x1, y1, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.6 });
  const n = bar(x0 + 2.6, y0 + 2.6, x1 - 2.6, y1 - 2.6, 3.4);
  P.detail(n, lin(x0, y0, x0 + 10, y1, [[0, SLATE[1]], [1, SLATE[2]]]));
  P.detail(poly([[x0 + 2, y0 + 2], [x0 + (x1 - x0) * 0.42, y0 + 2], [x0 + (x1 - x0) * 0.2, y1], [x0 + 2, y1]]), 'rgba(160,172,255,0.16)', { clip: n });
  return n;
}
