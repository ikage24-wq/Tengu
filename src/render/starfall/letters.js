// Starfall Heights' own letters, made of starlight (the player, 2026-12-16: "unique font matching its own area"): each one is
// a little constellation, a star at every corner and end, joined up by a thin bright line, pinned on a pane of night. Not a
// font: every letter's stars are below. A letter's corners are stars, so there are no curves, only the way between two stars.
//   starWord(P, text, x, y, size, opts)   a word on whatever is painted in P, centred on x, its feet on y
//   starWide(text, size)                  how wide it comes out
//   starsOf(text, x, y, size, max)        where its stars are (the live twinkle: index.js)
import { ell, rad, rgba, rnd } from './paint.js';

// [its width, [strokes: stars on a square 1 tall, the foot at 0, the top at -1]]
const SKYLIT = {
  A: [0.66, [[[0, 0], [0.33, -1], [0.66, 0]], [[0.12, -0.36], [0.54, -0.36]]]],
  B: [0.56, [[[0, 0], [0, -1], [0.44, -0.8], [0.06, -0.53]], [[0.06, -0.53], [0.56, -0.26], [0, 0]]]],
  C: [0.58, [[[0.58, -0.84], [0.24, -1], [0, -0.5], [0.24, 0], [0.58, -0.16]]]],
  D: [0.6, [[[0, 0], [0, -1], [0.42, -0.86], [0.6, -0.46], [0.4, -0.08], [0, 0]]]],
  E: [0.5, [[[0.5, -1], [0, -1], [0, 0], [0.5, 0]], [[0, -0.52], [0.38, -0.52]]]],
  F: [0.5, [[[0.5, -1], [0, -1], [0, 0]], [[0, -0.5], [0.38, -0.5]]]],
  G: [0.62, [[[0.58, -0.84], [0.24, -1], [0, -0.5], [0.24, 0], [0.62, -0.1], [0.62, -0.46], [0.36, -0.46]]]],
  H: [0.58, [[[0, 0], [0, -1]], [[0.58, -1], [0.58, 0]], [[0, -0.52], [0.58, -0.52]]]],
  I: [0.06, [[[0.03, 0], [0.03, -1]]]],
  J: [0.44, [[[0.44, -1], [0.44, -0.2], [0.2, 0], [0, -0.2]]]],
  K: [0.58, [[[0, 0], [0, -1]], [[0.54, -1], [0, -0.46], [0.58, 0]]]],
  L: [0.48, [[[0, -1], [0, 0], [0.48, 0]]]],
  M: [0.76, [[[0, 0], [0.08, -1], [0.38, -0.36], [0.68, -1], [0.76, 0]]]],
  N: [0.6, [[[0, 0], [0, -1], [0.6, 0], [0.6, -1]]]],
  O: [0.66, [[[0.33, -1], [0, -0.64], [0.1, -0.12], [0.33, 0], [0.56, -0.12], [0.66, -0.64], [0.33, -1]]]],
  P: [0.54, [[[0, 0], [0, -1], [0.54, -0.76], [0, -0.46]]]],
  Q: [0.68, [[[0.33, -1], [0, -0.64], [0.1, -0.12], [0.33, 0], [0.56, -0.12], [0.66, -0.64], [0.33, -1]], [[0.4, -0.26], [0.68, 0.06]]]],
  R: [0.56, [[[0, 0], [0, -1], [0.52, -0.76], [0.04, -0.48], [0.56, 0]]]],
  S: [0.54, [[[0.52, -0.86], [0.2, -1], [0, -0.74], [0.54, -0.32], [0.32, 0], [0, -0.14]]]],
  T: [0.6, [[[0, -1], [0.6, -1]], [[0.3, -1], [0.3, 0]]]],
  U: [0.58, [[[0, -1], [0.02, -0.24], [0.29, 0], [0.56, -0.24], [0.58, -1]]]],
  V: [0.64, [[[0, -1], [0.32, 0], [0.64, -1]]]],
  W: [0.86, [[[0, -1], [0.2, 0], [0.43, -0.66], [0.66, 0], [0.86, -1]]]],
  X: [0.6, [[[0, -1], [0.6, 0]], [[0.6, -1], [0, 0]]]],
  Y: [0.6, [[[0, -1], [0.3, -0.5], [0.6, -1]], [[0.3, -0.5], [0.3, 0]]]],
  Z: [0.56, [[[0, -1], [0.56, -1], [0, 0], [0.56, 0]]]],
  ' ': [0.2, []],
};
export const STAR_LETTERS = Object.keys(SKYLIT);
const GAP = 0.24;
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
    for (const line of strokes) for (const [a, b] of line) {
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
      const q = line.map(([a, b]) => [px + a * s, y + b * s]);
      if (!flat) P.stroke(q, rgba(halo, 0.28), s * w * 2.3);
      P.stroke(q, c, s * w);
    }
    px += (wide + GAP) * s;
  }
  starsOf(text, x, y, size, max).forEach(([a, b], i) => {
    // (one star in three is a bright one; the rest only just thicker than the line, so the word reads before its stars do)
    const big = !flat && rnd(i * 3.7 + s) > 0.66;
    const r = s * (big ? 0.15 : 0.1);
    if (big) P.detail(ell(a, b, r * 2.4, r * 2.4), rad(a, b, r * 2.4, [[0, rgba(halo, 0.65)], [1, rgba(halo, 0)]]));
    P.detail(ell(a, b, r, r), flat ? c : '#ffffff');
  });
  return s;
}
