// Painting one lock of hair (2026-12-15, split out of Lady Chanterelle's hair.js when Warden Nightquill's was repainted the
// same way): full where it grows, narrowing into one clean soft point, its creases thinning to nothing at both ends.
import { cr, poly, ribbon, sideOf, swell, rgba, lin } from './kit.js';

const easeIn = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
// a lock's width: growing out of its root, full, then narrowing into a soft point
export const pointed = (w, p = 2.4, q = 0.85, root = 1) => (u) => w * (root + (1 - root) * easeIn(u / 0.34)) * Math.max(0, 1 - u ** p) ** q + 0.12;
// a stretch of a line, from and to a share of its length
export const part = (pts, a, b) => pts.slice(Math.round((pts.length - 1) * a), Math.round((pts.length - 1) * b) + 1);
// a stroke that thins to nothing at both ends
export const thin = (pts, w) => poly(ribbon(pts, swell(w, 0.02), { n: 1 }));

// One lock. R its colours; shade: the side turned from the light (+1 the line's left); creases: [across, from, to];
// ring: the height of the shine where it crosses, as a function of x (none: no shine).
export function lock(P, R, line, W, { shade = 1, fill, creases = [], ring = null, shine = 1, tipDark = 0.4, edge = 0.6, lw, outline = true } = {}) {
  const c = cr(line, false, 14);
  const shape = poly(ribbon(c, W, { n: 1 }));
  P.add(shape, fill, outline, { lw });
  const [a, b] = [c[0], c[c.length - 1]];
  const grow = (col, al) => lin(...a, ...b, [[0, rgba(col, 0)], [0.3, rgba(col, al)], [1, rgba(col, al)]]);
  const side = (k) => sideOf(c, W, k, 1);
  // deeper toward its tip; its far side turned away; the light down its near side
  P.detail(shape, lin(...a, ...b, [[0, rgba(R.sh1, 0)], [0.55, rgba(R.sh1, 0)], [1, rgba(R.sh1, tipDark)]]), { clip: shape });
  P.detail(poly(ribbon(side(shade * 0.62), (u) => W(u) * 0.6, { n: 1 })), grow(R.sh1, 0.62), { clip: shape, blur: 0.8 });
  P.detail(poly(ribbon(side(shade * 0.95), (u) => W(u) * 0.2 + 0.1, { n: 1 })), grow(R.sh2, 0.55), { clip: shape, blur: 0.35 });
  P.detail(poly(ribbon(part(side(-shade * 0.5), 0.14, 0.9), (u) => W(0.14 + u * 0.76) * 0.26 * Math.sin(Math.PI * u) + 0.02, { n: 1 })), rgba(R.lt, 0.6), { clip: shape, blur: 0.45 });
  for (const [k, u0, u1, w = 0.4] of creases) P.detail(thin(part(side(k), u0, u1), w), rgba(R.sh2, 0.5), { clip: shape });
  // its own edges, so one lock reads in front of the next
  if (edge) for (const k of [-1, 1]) P.detail(thin(part(side(k), 0.16, 1), k === shade ? 1 : 0.75), rgba(R.deep, edge * (k === shade ? 0.85 : 0.6)), { clip: shape });
  if (ring) {
    for (const [k, len, al] of [[-shade * 0.18, 1, 1], [shade * 0.24, 0.6, 0.6]]) {
      const l = side(k);
      const at = l.findIndex(([x, y]) => y > ring(x));
      if (at < 0) continue;
      const n = Math.round(l.length * 0.1 * len) + 2;
      const seg = l.slice(Math.max(0, at - n), at + n + 1);
      if (seg.length < 4) continue;
      const w = W(at / l.length);
      P.detail(poly(ribbon(seg, swell(w * 0.34 * len, 0.02), { n: 1 })), rgba(R.hi, 0.6 * al * shine), { clip: shape, blur: 0.4 });
      P.detail(poly(ribbon(part(seg, 0.18, 0.82), swell(w * 0.13 * len, 0.02), { n: 1 })), rgba('#ffffff', 0.9 * al * shine), { clip: shape, blur: 0.08 });
    }
  }
  return shape;
}

// The band of light where it crosses one lock: a soft lens across its width, hanging a little lower in its middle.
// `shineAt(x)`: the band's height across the whole head, so every lock's share of it lines up
export function halo(P, R, shape, line, W, shade, shineAt, al = 1) {
  const c = cr(line, false, 14);
  const i0 = c.findIndex(([x, y]) => y > shineAt(x));
  if (i0 < 1) return;
  const q = c[i0];
  const d = [c[i0 + 1][0] - c[i0 - 1][0], c[i0 + 1][1] - c[i0 - 1][1]];
  const l = Math.hypot(...d) || 1;
  const [tx, ty] = [d[0] / l, d[1] / l];
  const w = W(i0 / c.length);
  const at = (k, v) => [q[0] - ty * k * w + tx * v, q[1] + tx * k * w + ty * v];
  for (const [g, h, col, a2, blur] of [[0.46, 2.9, R.lt, 0.6, 0.5], [0.36, 1.5, R.hi, 0.62, 0.22]]) {
    const s = -shade * 0.05;
    const up = cr([at(s - g, 0), at(s - g * 0.5, -h * 0.55), at(s, -h * 0.72), at(s + g * 0.5, -h * 0.5), at(s + g, 0.1)], false, 6);
    const dn = cr([at(s + g, 0.1), at(s + g * 0.5, h * 0.62), at(s + g * 0.08, h * 1), at(s - g * 0.42, h * 0.56), at(s - g, 0)], false, 6);
    P.detail(poly([...up, ...dn]), rgba(col, a2 * al), { clip: shape, blur });
  }
}
