// Everything that flies, hangs or dances at the Moth Hall. One wing, drawn once with care, and used at every size: the great
// violet sail, the moths at the lamps, the inlay in the door.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, smoothU, OWN } from '../bossart/kit.js';
import { BRASS, soft } from './paint.js';

// [light, body, shade, deep, edge, ring]
const COATS = {
  sail: ['#d9b8ff', '#a074e6', '#7450c4', '#50349a', '#ffd9c8', '#ff9fb4'],
  cream: ['#fffef6', '#ffeed6', '#f4cfc4', '#c08ca8', '#ffd28c', '#ff9fb4'],
  ice: ['#f8feff', '#d4ecff', '#a8c4f4', '#7c84cc', '#ffffff', '#c8a0ff'],
  rose: ['#fff6fa', '#ffd6e4', '#f0a4c4', '#b0688e', '#fff0c8', '#ffd070'],
  inlay: ['#f4e4ff', '#d4b4ff', '#a47ee0', '#6c4cb0', '#ffe2a0', '#ffd070'],
};
// the wing's own shape, its root at (0, 0), out to the right and down
const FORE = [[0, -3], [16, -12], [38, -16], [58, -11], [74, 1], [81, 12], [77, 22], [70, 31], [66, 42], [55, 49], [47, 59], [34, 60], [22, 56], [10, 40], [2, 18]];
const HIND = [[0, 10], [14, 22], [34, 42], [52, 56], [60, 70], [55, 82], [48, 88], [45, 98], [38, 104], [37, 116], [41, 130], [36, 142], [28, 138], [25, 124], [23, 108], [15, 100], [12, 86], [5, 70], [0, 44]];
const rim = (from, to, src) => cr(src.slice(from, to), false, 6);
const half = (P, which, s, k, C, big) => {
  const src = which === 'fore' ? FORE : HIND;
  const f = (p) => p.map(([x, y]) => [x * s * k, y * k]);
  const w = P.add(poly(cr(f(src), true, 7)), rad(8 * s * k, 4 * k, (which === 'fore' ? 92 : 136) * k, [[0, C[3]], [0.2, C[2]], [0.55, C[1]], [0.86, C[0]], [1, C[0]]]), true, { lw: big ? 2 : 1.1 });
  const c = { clip: w };
  // dusk gathering in the folds near the root, powder toward the edge
  const edge = which === 'fore' ? [4, 13] : [2, 17];
  P.detail(poly(ribbon(f(rim(...edge, src)), () => (big ? 13 : 12) * k, { n: 1 })), rgba(C[5], 0.5), { ...c, blur: big ? 2.6 : 0.6 });
  P.detail(poly(ribbon(f(rim(...edge, src)), () => 5.4 * k, { n: 1 })), C[4], c);
  // veins, from the root, splitting on the way out
  const V = which === 'fore' ? [[74, 2], [78, 20], [66, 42], [46, 58], [24, 54]] : [[58, 68], [47, 90], [32, 124], [14, 90]];
  const y0 = which === 'fore' ? 0 : 14;
  if (big) V.forEach(([x, y]) => {
    const m = [x * 0.46 + (y - 20) * 0.05, lerp(y0, y, 0.4) - 4];
    const [ex, ey] = [lerp(m[0], x, 0.84), lerp(m[1], y, 0.84)];
    P.detail(poly(ribbon(f([[3, y0], m, [ex, ey]]), (u) => 2.4 * (1 - u) + 0.5, { n: 8 })), rgba(C[3], 0.42), c);
  });
  // the moon on the wing: a ring, a crescent of light in it, dark in the middle; never a face's eye
  const [mx, my, r] = which === 'fore' ? [48, 22, 9.6] : [36, 70, 7];
  const at = (dx, dy, rx, ry) => ell((mx + dx) * s * k, (my + dy) * k, rx * k, ry * k, 0.5 * s);
  if (big) P.detail(at(0, 0, r * 1.7, r * 1.5), rgba(C[3], 0.4), { ...c, blur: 2.4 });
  P.detail(at(0, 0, r, r * 0.84), C[4], c);
  P.detail(at(0.6, 0.4, r * 0.8, r * 0.66), C[5], c);
  P.detail(at(1.6, 1, r * 0.62, r * 0.5), C[3], c);
  if (big) P.detail(at(2.6, 1.6, r * 0.34, r * 0.28), mixHex(C[3], '#2c1c58', 0.5), c);
  // the leading edge: a spar the wing is laced to
  if (which === 'fore') P.detail(poly(ribbon(f(rim(0, 6, src)), (u) => (big ? 6 : 7) * k * (1 - 0.7 * u), { n: 1 })), mixHex(C[3], C[2], 0.4), c);
  if (big) P.detail(poly(ribbon(f(which === 'fore' ? [[10, -4], [34, -8], [58, -2]] : [[8, 26], [26, 46], [42, 62]]), (u) => 5 * Math.sin(Math.PI * u) + 0.2, { n: 8 })), rgba('#ffffff', 0.3), { ...c, blur: 1.4 });
};

// the two halves of her great violet sail; hung from its root at (0, 0)
export const WING = { out: 92, k: 0.94 };
export const sailfore = (s) => piece(`hb:sailfore:${s}`, [s > 0 ? -8 : -84, -22, s > 0 ? 84 : 8, 66], (P) => half(P, 'fore', s, WING.k, COATS.sail, true), { out: OWN });
export const sailhind = (s) => piece(`hb:sailhind:${s}`, [s > 0 ? -8 : -70, 0, s > 0 ? 70 : 8, 142], (P) => half(P, 'hind', s, WING.k, COATS.sail, true), { out: OWN });
// one side of a small moth, its body at (0, 0); the other side is its mirror
export const mothhalf = (n) => piece(`hb:mothhalf:${n}`, [-2, -10, 16, 22], (P) => {
  const C = [COATS.cream, COATS.ice, COATS.rose][n % 3];
  half(P, 'hind', 1, 0.14, C, false);
  half(P, 'fore', 1, 0.17, C, false);
}, { out: OWN });
export const mothbody = (n) => piece(`hb:mothbody:${n}`, [-6, -10, 6, 8], (P) => {
  const C = [COATS.cream, COATS.ice, COATS.rose][n % 3];
  for (const s of [-1, 1]) P.stroke(cr([[s * 0.6, -3.4], [s * 2, -6.2], [s * 4.4, -7.4]], false, 4), C[3], 0.6);
  P.add(ell(0, 1.8, 1.5, 4), lin(0, -2, 0, 6, [[0, C[0]], [1, C[2]]]), true, { lw: 1 });
  P.add(ell(0, -1.6, 2.1, 2.3), C[0], true, { lw: 1 });
}, { out: OWN });
// the pair laid in the door's two leaves
export const inlay = (P, x, y, clip) => {
  for (const s of [-1, 1]) {
    const f = (src, k) => cr(src.map(([a, b]) => [x + s * (1.6 + a * k), y + b * k]), true, 6);
    const C = COATS.inlay;
    for (const [src, k, n] of [[HIND, 0.175, 0], [FORE, 0.19, 1]]) {
      const w = P.add(poly(f(src, k)), lin(0, y - 4, 0, y + 24, [[0, C[0]], [1, n ? C[1] : C[2]]]), true, { lw: 1.3, lc: BRASS[2], clip });
      const [mx, my, r] = n ? [48, 22, 10] : [36, 70, 8];
      P.detail(ell(x + s * (1.6 + mx * k), y + my * k, r * k, r * k * 0.84), BRASS[1], { clip: w });
      P.detail(ell(x + s * (1.6 + (mx + 2) * k), y + (my + 1) * k, r * k * 0.55, r * k * 0.5), C[3], { clip: w });
      for (const [a, b] of n ? [[72, 8], [60, 44], [30, 56]] : [[54, 72], [32, 120]]) P.stroke(cr([[x + s * 2, y + (n ? 0 : 3)], [x + s * (2 + a * k * 0.5), y + b * k * 0.4], [x + s * (1.6 + a * k), y + b * k]], false, 5), rgba(C[3], 0.45), 0.8, { clip: w });
    }
  }
};

// a lantern like a cocoon: paper over a spiral of cane, hung by its thread from (0, 0)
export const cocoon = () => piece('hb:cocoon', [-14, -2, 14, 48], (P) => {
  P.stroke([[0, 0], [0, 9]], BRASS[3], 1.6);
  const b = P.add(poly(cr([[0, 10], [6, 13], [9.6, 21], [8.6, 30], [3.6, 37], [0, 39], [-3.6, 37], [-8.6, 30], [-9.6, 21], [-6, 13]], true, 6)), rad(0, 25, 17, [[0, '#fffdf0'], [0.45, '#ffeab4'], [0.8, '#ffc488'], [1, '#f09c84']]), true, { lw: 1.7 });
  for (let k = 0; k < 6; k++) {
    const y = 14 + k * 4.6;
    P.stroke(cr([[-11, y + 1.6], [0, y + 4], [11, y - 0.6]], false, 6), rgba('#d8826c', 0.55), 1, { clip: b });
  }
  P.detail(poly(ribbon([[-5.6, 16], [-6.8, 23], [-5, 31]], (u) => 2.6 * Math.sin(Math.PI * u) + 0.1, { n: 6 })), rgba('#ffffff', 0.75), { clip: b });
  P.add(soft(-4.4, 8, 8.8, 4.4, 2), lin(0, 8, 0, 12, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
  P.add(ell(0, 39.6, 2, 1.7), BRASS[1], true, { lw: 1.1 });
  P.stroke(cr([[0, 41], [0.6, 44], [0, 47]], false, 4), BRASS[2], 1.4);
}, { out: OWN });
// the arm it hangs from: a curl of wrought brass out of her side
export const arm = () => piece('hb:moth:arm', [-14, -14, 14, 8], (P) => {
  P.add(poly(ribbon([[-9, 5], [-7, -5], [0, -9], [5, -5], [2, -1.6], [-0.4, -4]], (u) => 3.2 - 1.6 * u, { n: 8 })), lin(0, -10, 0, 5, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.4 });
  P.add(ell(-9, 5, 3, 3), BRASS[1], true, { lw: 1.3 });
}, { out: OWN });

// the turn itself, in threes: ONE goes a long way round, two and three rise and drift; `t` in beats
export function bar(t) {
  const b = Math.floor(t / 3);
  const u = t / 3 - b;
  const go = smoothU(clamp(u / 0.72, 0, 1));
  return { a: ((b + go) * TAU) / 3, lean: Math.sin(Math.PI * clamp(u / 0.72, 0, 1)) * (u < 0.72 ? 1 : 0) - 0.3 * Math.sin(Math.PI * clamp((u - 0.72) / 0.28, 0, 1)), rise: Math.sin(Math.PI * clamp((u - 0.2) / 0.8, 0, 1)) ** 2 };
}
