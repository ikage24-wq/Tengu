// Starfall Heights' own letters, made of starlight (the player, 2026-12-16: "unique font matching its own area"): each one is
// drawn in one clean bright line the way you'd join up stars, with one real star caught on its end. Not a font: every letter's
// points are below.
//   starWord(P, text, x, y, size, opts)   a word on whatever is painted in P, centred on x, its feet on y
//   starWide(text, size)                  how wide it comes out
//   starsOf(text, x, y, size, max)        where its stars are (the live twinkle: index.js)
import { cr, ell, poly, rad, rgba } from './paint.js';

// [its width, [strokes: points on a square 1 tall, the foot at 0, the top at -1]]; a stroke that starts with a 1 is a curve
// through its points, like the tail of something falling
const SKYLIT = {
  A: [0.7, [[[0, 0], [0.35, -1], [0.7, 0]], [[0.14, -0.34], [0.56, -0.34]]]],
  B: [0.56, [[[0, 0], [0, -1]], [1, [0, -1], [0.34, -0.97], [0.47, -0.77], [0.33, -0.56], [0, -0.53]], [1, [0, -0.53], [0.4, -0.5], [0.56, -0.27], [0.4, -0.03], [0, 0]]]],
  C: [0.64, [[1, [0.64, -0.84], [0.38, -1], [0.08, -0.82], [0, -0.5], [0.08, -0.18], [0.38, 0], [0.64, -0.16]]]],
  D: [0.64, [[[0, 0], [0, -1]], [1, [0, -1], [0.36, -0.95], [0.6, -0.72], [0.64, -0.46], [0.56, -0.2], [0.34, -0.04], [0, 0]]]],
  E: [0.5, [[[0.5, -1], [0, -1], [0, 0], [0.5, 0]], [[0, -0.52], [0.4, -0.52]]]],
  F: [0.5, [[[0.5, -1], [0, -1], [0, 0]], [[0, -0.5], [0.4, -0.5]]]],
  G: [0.68, [[1, [0.64, -0.84], [0.38, -1], [0.08, -0.82], [0, -0.5], [0.08, -0.18], [0.36, 0], [0.66, -0.14]], [[0.66, -0.14], [0.66, -0.46], [0.4, -0.46]]]],
  H: [0.6, [[[0, 0], [0, -1]], [[0.6, -1], [0.6, 0]], [[0, -0.52], [0.6, -0.52]]]],
  I: [0.06, [[[0.03, 0], [0.03, -1]]]],
  J: [0.46, [[1, [0.46, -1], [0.46, -0.4], [0.4, -0.1], [0.2, 0], [0, -0.16]]]],
  K: [0.58, [[[0, 0], [0, -1]], [[0.54, -1], [0, -0.44]], [[0.17, -0.6], [0.58, 0]]]],
  L: [0.48, [[[0, -1], [0, 0], [0.48, 0]]]],
  M: [0.8, [[[0, 0], [0.06, -1], [0.4, -0.3], [0.74, -1], [0.8, 0]]]],
  N: [0.62, [[[0, 0], [0, -1], [0.62, 0], [0.62, -1]]]],
  O: [0.76, [[1, [0.38, -1], [0.11, -0.86], [0, -0.5], [0.11, -0.14], [0.38, 0], [0.65, -0.14], [0.76, -0.5], [0.65, -0.86], [0.38, -1]]]],
  P: [0.54, [[[0, 0], [0, -1]], [1, [0, -1], [0.36, -0.97], [0.54, -0.73], [0.38, -0.49], [0, -0.45]]]],
  Q: [0.78, [[1, [0.38, -1], [0.11, -0.86], [0, -0.5], [0.11, -0.14], [0.38, 0], [0.65, -0.14], [0.76, -0.5], [0.65, -0.86], [0.38, -1]], [[0.48, -0.26], [0.78, 0.06]]]],
  R: [0.58, [[[0, 0], [0, -1]], [1, [0, -1], [0.36, -0.97], [0.52, -0.74], [0.36, -0.51], [0, -0.48]], [[0.24, -0.48], [0.58, 0]]]],
  S: [0.56, [[1, [0.54, -0.85], [0.3, -1], [0.05, -0.87], [0.07, -0.64], [0.29, -0.52], [0.52, -0.37], [0.53, -0.13], [0.27, 0], [0, -0.14]]]],
  T: [0.62, [[[0, -1], [0.62, -1]], [[0.31, -1], [0.31, 0]]]],
  U: [0.62, [[1, [0, -1], [0, -0.42], [0.08, -0.12], [0.31, 0], [0.54, -0.12], [0.62, -0.42], [0.62, -1]]]],
  V: [0.66, [[[0, -1], [0.33, 0], [0.66, -1]]]],
  W: [0.94, [[[0, -1], [0.22, 0], [0.47, -0.7], [0.72, 0], [0.94, -1]]]],
  X: [0.62, [[[0, -1], [0.62, 0]], [[0.62, -1], [0, 0]]]],
  Y: [0.62, [[[0, -1], [0.31, -0.48], [0.62, -1]], [[0.31, -0.48], [0.31, 0]]]],
  Z: [0.58, [[[0, -1], [0.58, -1], [0, 0], [0.58, 0]]]],
  ' ': [0.26, []],
};
export const STAR_LETTERS = Object.keys(SKYLIT);
const GAP = 0.27;
const of = (ch) => SKYLIT[ch] ?? SKYLIT.O;
export const starWide = (text, size) => [...text].reduce((s, c) => s + of(c)[0] + GAP, -GAP) * size;
const fit = (text, size, max) => (max && starWide(text, size) > max ? (size * max) / starWide(text, size) : size);

export function starsOf(text, x, y, size, max = null) {
  const s = fit(text, size, max);
  const out = [];
  let px = x - starWide(text, s) / 2;
  for (const ch of text) {
    const [w, strokes] = of(ch);
    const seen = new Set();
    for (const line of strokes) for (const [a, b] of line.filter(Array.isArray)) {
      const k = `${a},${b}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push([px + a * s, y + b * s]);
    }
    px += (w + GAP) * s;
  }
  return out;
}
export function starWord(P, text, x, y, size, { c = '#fff6d0', halo = '#b9c4ff', max = null, w = 0.16, flat = false } = {}) {
  const s = fit(text, size, max);
  let px = x - starWide(text, s) / 2;
  for (const ch of text) {
    const [wide, strokes] = of(ch);
    for (const line of strokes) {
      const pts = line.filter(Array.isArray).map(([a, b]) => [px + a * s, y + b * s]);
      const q = line[0] === 1 ? cr(pts, false, 6) : pts;
      if (!flat) P.stroke(q, rgba(halo, 0.2), s * w * 1.9);
      P.stroke(q, c, s * w);
    }
    px += (wide + GAP) * s;
  }
  // a star where the first letter starts, and every fourth after it: few, so the word reads before its stars do
  px = x - starWide(text, s) / 2;
  [...text].forEach((ch, i) => {
    const [wide, strokes] = of(ch);
    const end = strokes[0]?.find(Array.isArray);
    if (end && i % 4 === 0 && !flat) {
      const [a, b, r] = [px + end[0] * s, y + end[1] * s, s * 0.3];
      P.detail(ell(a, b, r * 1.3, r * 1.3), rad(a, b, r * 1.3, [[0, rgba(halo, 0.6)], [1, rgba(halo, 0)]]));
      P.detail(poly([[0, -1], [0.22, -0.22], [1, 0], [0.22, 0.22], [0, 1], [-0.22, 0.22], [-1, 0], [-0.22, -0.22]].map(([u, v]) => [a + u * r, b + v * r])), '#ffffff');
    }
    px += (wide + GAP) * s;
  });
  return s;
}
