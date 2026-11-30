// The room pieces' shared paints and helpers (render/roompieces/; placed in Tengu Studio, docs/studio.md):
// material ramps (lit to deep, the soft own-colour ink is the deepest), wood grain, nails and brackets, a soft
// contact shadow, and hand-painted sign lettering drawn as strokes (no font: a font not loaded yet would bake
// a stand-in into the cached picture for good).
import { cr, poly, ell, rgba, lin, rad, mixHex } from '../bossart/kit.js';
// (colour ramps edited or added in Tengu Studio: data/pieces/colours/palettes.js)
import { PALETTE_EDITS } from '../../data/pieces/colours/palettes.js';

export const RAMP = {
  // woods: furniture walnut, warm oak, the old tree's heartwood, its bark
  walnut: ['#c8966a', '#a0704a', '#7a5034', '#563722', '#352014'],
  oak: ['#e8bc84', '#cc9a62', '#a87648', '#7c5432', '#4e321c'],
  heart: ['#9a6c56', '#7e5644', '#644236', '#4a302a', '#2e1e1c'],
  bark: ['#a88464', '#86644a', '#664a36', '#463224', '#2a1c14'],
  // metals
  brass: ['#fff2c0', '#ffd68a', '#e8a848', '#b07a28', '#6e4614'],
  iron: ['#b8b4c8', '#8c88a0', '#66627a', '#46425a', '#2a2838'],
  // cloth and paper
  cream: ['#fffdf4', '#f6ecd8', '#e0cca8', '#b89c74', '#7c6448'],
  paper: ['#fbf3df', '#efe2c4', '#dcc9a2', '#b09872', '#76603e'],
  plum: ['#d8b4e8', '#b48ccc', '#8c64a8', '#644480', '#3e2a56'],
  indigo: ['#b8b8f0', '#8c8cd8', '#6464b0', '#444488', '#2a2a5a'],
  rose: ['#ffd0dc', '#f4a8bc', '#d87e98', '#a85a74', '#6e3a50'],
  sage: ['#d8e8c4', '#b4cc98', '#8ca870', '#647c4e', '#3e5030'],
  lavender: ['#e4d4ff', '#c8b0f4', '#a488dc', '#7c62b4', '#4e3c7c'],
  moss: ['#d4ecaa', '#a8d078', '#7aa852', '#507a36', '#2e4c20'],
  wax: ['#fffaf0', '#f8ecd4', '#e8d4b0', '#c4a880', '#8a7050'],
  night: ['#e8e4ff', '#a8a0e0', '#5a5498', '#2e2a5a', '#16142e'],
  // stone and the outdoors (for the studio's generators: rocks, plants, skies)
  stone: ['#ece4dc', '#cdc1b6', '#a8998e', '#7a6c64', '#4c403c'],
  slate: ['#dce2ee', '#b2bad0', '#8a92ae', '#626a86', '#3c405a'],
  sand: ['#fcefcc', '#f2d8a4', '#dab87e', '#aa885c', '#6e5438'],
  leaf: ['#e2f6ba', '#bae68a', '#8ac662', '#5c9644', '#345c2c'],
  sky: ['#ecf8ff', '#c2e4fa', '#8ec6ee', '#5e96c6', '#38628c'],
  peach: ['#ffe6d2', '#ffcaaa', '#f6a684', '#c67c5e', '#804c3a'],
  butter: ['#fffacc', '#ffee9a', '#fad666', '#caa242', '#806426'],
  coral: ['#ffdad2', '#ffaca2', '#f27e7a', '#ba565c', '#76363e'],
};
for (const [k, v] of Object.entries(PALETTE_EDITS)) if (Array.isArray(v) && v.length === 5) RAMP[k] = v;
export const PALETTES = Object.keys(RAMP);
export const ramp = (name) => RAMP[name] ?? RAMP.walnut;
// the soft ink a material is outlined in (never near-black: the art standard)
export const inkOf = (name) => mixHex(ramp(name)[4], '#3a2030', 0.3);

// A seeded random, so a piece looks the same every time it's painted.
export function rng(seed) {
  let s = (Math.floor(seed * 9973) ^ 0x5bd1e995) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

// A material's body fill: lit from above, its shade gathering toward the foot.
export const bodyFill = (R, y0, y1) => lin(0, y0, 0, y1, [[0, R[1]], [0.55, R[2]], [1, mixHex(R[2], R[3], 0.6)]]);

// Wood grain: a few long soft streaks across a board, each wavering, clipped to it; knots now and then.
export function grain(P, clip, x0, y0, x1, y1, R, seed, { n = 4, along = 'x', knots = 1, a = 0.5 } = {}) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const pts = [];
    const steps = 7;
    if (along === 'x') {
      const y = y0 + (y1 - y0) * ((i + 0.5 + (r() - 0.5) * 0.6) / n);
      const amp = (y1 - y0) * 0.06;
      for (let k = 0; k <= steps; k++) pts.push([x0 + ((x1 - x0) * k) / steps, y + Math.sin(k * 1.3 + r() * 6) * amp]);
    } else {
      const x = x0 + (x1 - x0) * ((i + 0.5 + (r() - 0.5) * 0.6) / n);
      const amp = (x1 - x0) * 0.06;
      for (let k = 0; k <= steps; k++) pts.push([x + Math.sin(k * 1.3 + r() * 6) * amp, y0 + ((y1 - y0) * k) / steps]);
    }
    P.stroke(cr(pts, false, 4), rgba(i % 2 ? R[3] : R[0], a * (i % 2 ? 0.5 : 0.35)), 0.6 + r() * 0.5, { clip });
  }
  for (let k = 0; k < knots; k++) {
    if (r() > 0.7) continue;
    const kx = x0 + (x1 - x0) * (0.2 + r() * 0.6);
    const ky = y0 + (y1 - y0) * (0.25 + r() * 0.5);
    const kr = Math.min(x1 - x0, y1 - y0) * (0.08 + r() * 0.06);
    P.detail(ell(kx, ky, kr * 1.5, kr), rgba(R[3], 0.55), { clip });
    P.detail(ell(kx - kr * 0.2, ky - kr * 0.2, kr * 0.7, kr * 0.45), rgba(R[0], 0.35), { clip });
  }
}

// A nail head, a tack, a peg: a small round with its glint.
export function nail(P, x, y, r = 1.6, R = RAMP.iron) {
  P.add(ell(x, y, r, r), rad(x - r * 0.3, y - r * 0.3, r * 1.2, [[0, R[0]], [0.6, R[2]], [1, R[3]]]), true, { lw: 0.6, lc: R[4] });
  P.detail(ell(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.3), rgba('#ffffff', 0.7));
}

// A soft contact shadow on the surface under a piece (everything rests on something: the art standard).
export function contact(P, x, y, w, h = 3, a = 0.32) {
  P.detail(ell(x, y, w / 2, h), rad(x, y, w / 2, [[0, rgba('#1a0e16', a)], [0.7, rgba('#1a0e16', a * 0.5)], [1, rgba('#1a0e16', 0)]]), { blur: 0.6 });
}

// ---------- Sign lettering ----------
// Hand-painted capitals and figures, as strokes in a box 1 high (y down), each glyph [width, strokes].
const arc = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
const sm = (pts) => cr(pts, false, 3);
const GLYPHS = {
  A: [0.62, [[[0, 1], [0.31, 0], [0.62, 1]], [[0.13, 0.64], [0.49, 0.64]]]],
  B: [0.58, [[[0, 0], [0, 1]], [[0, 0], [0.3, 0], ...arc(0.3, 0.24, 0.22, 0.24, -90, 90), [0, 0.48]], [[0, 0.48], [0.34, 0.48], ...arc(0.34, 0.74, 0.24, 0.26, -90, 90), [0, 1]]]],
  C: [0.62, [arc(0.34, 0.5, 0.32, 0.5, -42, -318, 16)]],
  D: [0.62, [[[0, 0], [0, 1]], [[0, 0], [0.22, 0], ...arc(0.22, 0.5, 0.38, 0.5, -90, 90, 14), [0, 1]]]],
  E: [0.54, [[[0.54, 0], [0, 0], [0, 1], [0.54, 1]], [[0, 0.5], [0.42, 0.5]]]],
  F: [0.52, [[[0.52, 0], [0, 0], [0, 1]], [[0, 0.5], [0.4, 0.5]]]],
  G: [0.64, [[...arc(0.34, 0.5, 0.32, 0.5, -42, -320, 16), [0.62, 0.56], [0.4, 0.56]]]],
  H: [0.6, [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.5], [0.6, 0.5]]]],
  I: [0.2, [[[0.1, 0], [0.1, 1]]]],
  J: [0.5, [[[0.48, 0], [0.48, 0.7], ...arc(0.26, 0.7, 0.22, 0.3, 0, 180, 8)]]],
  K: [0.58, [[[0, 0], [0, 1]], [[0.56, 0], [0, 0.6]], [[0.18, 0.42], [0.58, 1]]]],
  L: [0.5, [[[0, 0], [0, 1], [0.5, 1]]]],
  M: [0.78, [[[0, 1], [0, 0], [0.39, 0.64], [0.78, 0], [0.78, 1]]]],
  N: [0.62, [[[0, 1], [0, 0], [0.62, 1], [0.62, 0]]]],
  O: [0.7, [arc(0.35, 0.5, 0.35, 0.5, 0, 360, 22)]],
  P: [0.56, [[[0, 1], [0, 0], [0.3, 0], ...arc(0.3, 0.26, 0.24, 0.26, -90, 90), [0, 0.52]]]],
  Q: [0.7, [arc(0.35, 0.5, 0.35, 0.5, 0, 360, 22), [[0.42, 0.72], [0.7, 1.04]]]],
  R: [0.58, [[[0, 1], [0, 0], [0.3, 0], ...arc(0.3, 0.26, 0.24, 0.26, -90, 90), [0, 0.52]], [[0.26, 0.52], [0.58, 1]]]],
  S: [0.56, [sm([[0.54, 0.14], [0.42, 0.02], [0.22, 0], [0.06, 0.1], [0.04, 0.27], [0.18, 0.42], [0.42, 0.55], [0.56, 0.72], [0.52, 0.9], [0.34, 1], [0.13, 0.98], [0, 0.86]])]],
  T: [0.6, [[[0, 0], [0.6, 0]], [[0.3, 0], [0.3, 1]]]],
  U: [0.6, [[[0, 0], [0, 0.68], ...arc(0.3, 0.68, 0.3, 0.32, 180, 0, 10), [0.6, 0]]]],
  V: [0.62, [[[0, 0], [0.31, 1], [0.62, 0]]]],
  W: [0.82, [[[0, 0], [0.19, 1], [0.41, 0.32], [0.63, 1], [0.82, 0]]]],
  X: [0.58, [[[0, 0], [0.58, 1]], [[0.58, 0], [0, 1]]]],
  Y: [0.6, [[[0, 0], [0.3, 0.5], [0.6, 0]], [[0.3, 0.5], [0.3, 1]]]],
  Z: [0.56, [[[0, 0], [0.56, 0], [0, 1], [0.56, 1]]]],
  0: [0.56, [arc(0.28, 0.5, 0.28, 0.5, 0, 360, 20)]],
  1: [0.4, [[[0.06, 0.18], [0.24, 0], [0.24, 1]], [[0.04, 1], [0.42, 1]]]],
  2: [0.56, [[...sm([[0.03, 0.22], [0.13, 0.06], [0.3, 0], [0.47, 0.07], [0.54, 0.23], [0.48, 0.42]]), [0, 1], [0.56, 1]]]],
  3: [0.54, [sm([[0.03, 0.09], [0.22, 0], [0.42, 0.04], [0.52, 0.2], [0.45, 0.38], [0.24, 0.48]]), sm([[0.24, 0.48], [0.47, 0.56], [0.55, 0.76], [0.47, 0.94], [0.26, 1], [0.03, 0.92]])]],
  4: [0.58, [[[0.42, 1], [0.42, 0], [0, 0.68], [0.58, 0.68]]]],
  5: [0.54, [[[0.52, 0], [0.08, 0], [0.04, 0.44], ...sm([[0.04, 0.44], [0.26, 0.38], [0.46, 0.44], [0.55, 0.64], [0.51, 0.86], [0.32, 1], [0.1, 0.98], [0, 0.9]])]]],
  6: [0.56, [sm([[0.5, 0.04], [0.32, 0], [0.12, 0.12], [0.02, 0.4], [0.02, 0.7], [0.12, 0.92], [0.3, 1], [0.48, 0.92], [0.56, 0.74], [0.5, 0.55], [0.3, 0.47], [0.12, 0.53], [0.02, 0.68]])]],
  7: [0.54, [[[0, 0], [0.54, 0], [0.18, 1]]]],
  8: [0.56, [arc(0.28, 0.25, 0.22, 0.25, 0, 360, 16), arc(0.28, 0.73, 0.27, 0.27, 0, 360, 16)]],
  9: [0.56, [sm([[0.54, 0.32], [0.46, 0.47], [0.27, 0.53], [0.09, 0.45], [0.02, 0.26], [0.1, 0.07], [0.28, 0], [0.46, 0.07], [0.56, 0.3], [0.54, 0.6], [0.44, 0.86], [0.24, 1], [0.06, 0.96]])]],
  '.': [0.16, [[[0.07, 0.95], [0.08, 0.97]]]],
  ',': [0.18, [[[0.09, 0.92], [0.05, 1.1]]]],
  ':': [0.16, [[[0.07, 0.34], [0.08, 0.36]], [[0.07, 0.95], [0.08, 0.97]]]],
  '-': [0.42, [[[0.04, 0.55], [0.38, 0.55]]]],
  '/': [0.42, [[[0.4, 0], [0.02, 1]]]],
  '!': [0.16, [[[0.08, 0], [0.08, 0.68]], [[0.08, 0.95], [0.09, 0.97]]]],
  '?': [0.5, [[...sm([[0.02, 0.18], [0.14, 0.03], [0.3, 0], [0.46, 0.08], [0.48, 0.26], [0.26, 0.44], [0.24, 0.66]])], [[0.24, 0.95], [0.25, 0.97]]]],
  "'": [0.14, [[[0.07, 0], [0.05, 0.26]]]],
  '>': [0.62, [[[0, 0.55], [0.6, 0.55]], [[0.4, 0.36], [0.6, 0.55], [0.4, 0.74]]]],
  ' ': [0.36, []],
};
// Every character the lettering can paint (anything else paints as a space).
export const GLYPH_CHARS = Object.keys(GLYPHS).join('');
// How wide `text` is at `size` (cap height), with `track` (a fraction of the size) between letters.
export function lettersWidth(text, size, track = 0.16) {
  let w = 0;
  for (const ch of String(text).toUpperCase()) w += ((GLYPHS[ch] ?? GLYPHS[' '])[0] + track) * size;
  return Math.max(0, w - track * size);
}
// Paints `text` as hand lettering, its top-left (or top-centre: align 'center') at (x, y), `size` high, in
// `col`; a little wobble per letter (seeded) so it reads painted, not typed.
export function letters(P, text, x, y, size, col, { w = null, track = 0.16, align = 'left', wobble = 0.04, seed = 3, clip } = {}) {
  const lw = w ?? Math.max(0.6, size * 0.13);
  const total = lettersWidth(text, size, track);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const r = rng(seed + String(text).length);
  for (const ch of String(text).toUpperCase()) {
    const [gw, strokes] = GLYPHS[ch] ?? GLYPHS[' '];
    const dy = (r() - 0.5) * wobble * size;
    const sl = (r() - 0.5) * wobble;
    for (const s of strokes) {
      const pts = s.map(([gx, gy]) => [cx + gx * size + gy * sl * size, y + dy + gy * size]);
      P.stroke(pts, col, lw, clip ? { clip } : {});
    }
    cx += (gw + track) * size;
  }
  return total;
}
export { cr, poly, ell, rgba, lin, rad, mixHex };
