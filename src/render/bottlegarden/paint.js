// The Sky Garden's paint box: soft cloud, the garden's greens, its earth, its glass. One light, from the upper left.
import { TAU, piece, poly, ell, lin, rad, rgba, mixHex, clamp, smoothU, lerp, ribbon, cr, OWN, drawPiece } from '../bossart/kit.js';
import { plant as plantPiece } from '../paintedprops.js';

export { TAU, poly, ell, lin, rad, rgba, mixHex, clamp, smoothU, lerp, ribbon, cr, OWN, drawPiece, plantPiece };

export const CLOUD = ['#fffefb', '#f3f4fd', '#dde3f8', '#c2cbf0', '#a7b1e4'];
export const CLINE = '#aeb8e6';
export const GREEN = ['#dcf5a6', '#a9de80', '#74bf72', '#519a72', '#3f7c6a'];
export const LEAFY = ['#c8ee9a', '#86cd78', '#57a373'];
export const EARTH = ['#d9b096', '#bb8c76', '#98706a', '#785862'];
export const TWIG = ['#ecd2b0', '#c9a282', '#9b7668'];
export const CLAY = ['#ffc9a8', '#ee9a7c', '#c3705f'];
export const PAPER = ['#fffdf4', '#fbf0dc', '#e6d3bd'];
export const INKGREEN = ['#4a9a6c', '#2f7462'];
export const CORAL = ['#ffc4b4', '#ff8f84', '#dc6570'];
export const BUTTER = ['#fff3b8', '#ffd66c', '#eda950'];
export const LILAC = ['#e8dcff', '#bda2f2', '#8f78cf'];
export const ROSE = ['#ffdbe8', '#ff9fc2', '#dd6f9c'];
export const MILK = ['#ffffff', '#fbf6ff', '#d9d2ee'];
export const BLOOMS = [CORAL, BUTTER, LILAC, ROSE, MILK];
export const GLASSY = { tint: ['#c9f4ee', '#8fd8da'], edge: '#5fb4bd', light: '#f4fffd' };

// the same number for the same place, always (0..1)
export const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const soft = (pts, n = 6) => poly(cr(pts, true, n));
// a board: straight sides, its ends just eased off
export const bar = (x0, y0, x1, y1, r = 1.6) => {
  const p = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -TAU / 4], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, TAU / 4], [x0 + r, y0 + r, TAU / 2]]) for (let i = 0; i <= 4; i++) p.push([cx + Math.cos(a + (i * TAU) / 16) * r, cy + Math.sin(a + (i * TAU) / 16) * r]);
  return poly(p);
};
// a piece of this map: its outline is its own colour, deeper and thin
export const pc = (key, box, build, o = {}) => piece(`bg:${key}`, box, build, { out: OWN, ...o });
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
// a leaf from (x, y) pointing along `a`, `l` long and `w` wide
export function leafAt(P, x, y, a, l, w, [hi, mid, lo], line = true) {
  const q = (u, v) => [x + Math.cos(a) * l * u - Math.sin(a) * w * v, y + Math.sin(a) * l * u + Math.cos(a) * w * v];
  const p = poly(cr([q(0, 0), q(0.22, -0.4), q(0.55, -0.5), q(0.85, -0.22), q(1, 0), q(0.82, 0.26), q(0.5, 0.48), q(0.2, 0.36)], true, 5));
  P.add(p, lin(...q(0.4, -0.5), ...q(0.5, 0.5), [[0, hi], [0.5, mid], [1, lo]]), line, { lw: 1.7 });
  P.stroke([q(0.06, 0), q(0.5, 0.03), q(0.86, 0)], rgba(lo, 0.55), Math.max(0.5, w * 0.07));
  return p;
}
// cloud: many puffs run together under one outline, lit from the upper left. puffs: [x, y, r]; `more`: a run of points joined in.
export function cloudHeap(P, puffs, more = null, { tones = CLOUD, line = true, y0 = null, y1 = null, dark = 0.3, warm = 0.16 } = {}) {
  const all = new Path2D();
  for (const [x, y, r] of puffs) all.addPath(ell(x, y, r * 1.12, r));
  if (more) {
    // (wound the same way as the puffs, or where they overlap would be a hole)
    const turn = more.reduce((s, [x, y], i) => s + x * more[(i + 1) % more.length][1] - more[(i + 1) % more.length][0] * y, 0);
    all.addPath(poly(turn < 0 ? [...more].reverse() : more));
  }
  const a = y0 ?? Math.min(...puffs.map((q) => q[1] - q[2]));
  const b = y1 ?? Math.max(...puffs.map((q) => q[1] + q[2]));
  P.add(all, lin(0, a, 0, b, [[0, tones[0]], [0.35, tones[1]], [0.72, tones[2]], [1, tones[3]]]), line, { lc: CLINE, lw: 1.3 });
  for (const [x, y, r] of puffs) {
    P.detail(ell(x + r * 0.34, y + r * 0.5, r * 1.15, r * 0.92), rad(x + r * 0.4, y + r * 0.55, r * 1.15, [[0, rgba(tones[4], dark)], [1, rgba(tones[4], 0)]]), { clip: all });
    P.detail(ell(x - r * 0.24, y - r * 0.26, r * 0.95, r * 0.82), rad(x - r * 0.34, y - r * 0.4, r * 0.95, [[0, 'rgba(255,255,252,0.75)'], [1, 'rgba(255,255,252,0)']]), { clip: all });
  }
  if (warm) P.detail(all, lin(0, lerp(a, b, 0.55), 0, b, [[0, 'rgba(255,214,206,0)'], [1, `rgba(255,214,206,${warm * 2})`]]));
  return all;
}
