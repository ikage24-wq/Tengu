// Sign letters for the painted maps (2026-12-16, the player: "unique font matching its own area"): every area has a hand of
// its own. The bones of the letters are here, drawn with real curves; an area's hand says how they're made, so two areas
// never write alike:
//   thick, thin  how wide the pen is going down and going across (of the letters' height): far apart is a sign painter's
//                brush, the same is a marker
//   lean         how far the letters lean; wide how broad they are; gap the room between them
//   serif        'slab' (a ship's name), 'flare' (strokes that widen at their ends), or null
//   bounce       how unevenly they sit on their line, the way a hand leaves them
//   own          letters of the area's own, in the same form as BONES, in place of these
// Used by: render/harbor/, render/dawnbeach/, render/practicefield/ (nibShapes), render/sunnydock/ (BONES, as rope),
// render/sproutvillage/ (BONES, as clipped hedge), render/petalmeadow/ (BONES, each stroke one long petal),
// render/cloverhills/ (BONES, as tied straw), render/coinbridge/ (BONES, struck into coins), render/lanternlagoon/ (nibShapes, a loaded ink brush),
// render/stonewind/ (BONES, each stroke blown full like a sail), render/hotiron/ (BONES, hammered out of hot bar),
// render/slowmoss/ (BONES, as fern shoots).
//   nibWide(word, size, hand)                 how wide a word comes out
//   nibShapes(word, cx, y, size, hand, seed)  its strokes as outlines { pts, ends }, centred on cx, standing on y
import { cr } from './bossart/kit.js';

// Each letter: its width, then its strokes. A stroke is its points (1 tall, the foot at 0, the top at -1), curved through
// them unless it starts with 's' (straight). Stems that take a slab: 'S' straight, slabs at both ends; 'T' a slab at its
// top only; 'B' at its foot only.
export const BONES = {
  A: [0.78, ['B', [0.36, -1], [0.07, 0]], ['B', [0.38, -1], [0.71, 0]], ['s', [0.18, -0.32], [0.6, -0.32]]],
  B: [0.68, ['S', [0.14, -1], [0.14, 0]], ['c', [0.14, -0.96], [0.4, -0.95], [0.55, -0.76], [0.4, -0.55], [0.14, -0.54]], ['c', [0.16, -0.54], [0.45, -0.53], [0.62, -0.28], [0.45, -0.04], [0.14, -0.04]]],
  C: [0.74, ['c', [0.66, -0.76], [0.54, -0.94], [0.36, -0.97], [0.14, -0.78], [0.08, -0.48], [0.16, -0.17], [0.38, -0.02], [0.57, -0.07], [0.68, -0.24]]],
  D: [0.76, ['S', [0.14, -1], [0.14, 0]], ['c', [0.14, -0.96], [0.42, -0.94], [0.64, -0.74], [0.69, -0.48], [0.62, -0.22], [0.4, -0.05], [0.14, -0.04]]],
  E: [0.64, ['S', [0.14, -1], [0.14, 0]], ['s', [0.14, -0.96], [0.57, -0.96]], ['s', [0.14, -0.52], [0.46, -0.52]], ['s', [0.14, -0.04], [0.59, -0.04]]],
  F: [0.6, ['S', [0.14, -1], [0.14, 0]], ['s', [0.14, -0.96], [0.56, -0.96]], ['s', [0.14, -0.5], [0.45, -0.5]]],
  G: [0.8, ['c', [0.68, -0.77], [0.56, -0.94], [0.37, -0.97], [0.14, -0.78], [0.08, -0.48], [0.16, -0.17], [0.4, -0.02], [0.6, -0.08], [0.7, -0.2]], ['s', [0.7, -0.44], [0.7, -0.03]], ['s', [0.46, -0.44], [0.75, -0.44]]],
  H: [0.8, ['S', [0.14, -1], [0.14, 0]], ['S', [0.66, -1], [0.66, 0]], ['s', [0.14, -0.51], [0.66, -0.51]]],
  I: [0.28, ['S', [0.14, -1], [0.14, 0]]],
  J: [0.6, ['T', [0.44, -1], [0.44, -0.34]], ['c', [0.44, -0.36], [0.42, -0.12], [0.26, -0.02], [0.11, -0.08], [0.06, -0.24]]],
  K: [0.74, ['S', [0.14, -1], [0.14, 0]], ['T', [0.62, -1], [0.18, -0.44]], ['B', [0.3, -0.58], [0.66, 0]]],
  L: [0.6, ['S', [0.14, -1], [0.14, 0]], ['s', [0.14, -0.04], [0.56, -0.04]]],
  M: [0.98, ['S', [0.14, -1], [0.12, 0]], ['s', [0.15, -0.96], [0.49, -0.24]], ['s', [0.49, -0.24], [0.83, -0.96]], ['S', [0.84, -1], [0.86, 0]]],
  N: [0.82, ['S', [0.14, -1], [0.14, 0]], ['s', [0.15, -0.96], [0.67, -0.04]], ['T', [0.68, -1], [0.68, 0]]],
  O: [0.82, ['o', [0.41, -0.98], [0.15, -0.8], [0.07, -0.5], [0.15, -0.19], [0.41, -0.01], [0.67, -0.19], [0.75, -0.5], [0.67, -0.8]]],
  P: [0.66, ['S', [0.14, -1], [0.14, 0]], ['c', [0.14, -0.96], [0.44, -0.95], [0.61, -0.7], [0.44, -0.44], [0.14, -0.43]]],
  Q: [0.82, ['o', [0.41, -0.98], [0.15, -0.8], [0.07, -0.5], [0.15, -0.19], [0.41, -0.01], [0.67, -0.19], [0.75, -0.5], [0.67, -0.8]], ['c', [0.46, -0.24], [0.6, -0.06], [0.78, 0.08]]],
  R: [0.74, ['S', [0.14, -1], [0.14, 0]], ['c', [0.14, -0.96], [0.43, -0.95], [0.59, -0.73], [0.43, -0.5], [0.14, -0.49]], ['B', [0.34, -0.5], [0.66, 0]]],
  S: [0.64, ['c', [0.55, -0.8], [0.43, -0.95], [0.25, -0.95], [0.1, -0.78], [0.18, -0.59], [0.42, -0.46], [0.56, -0.27], [0.44, -0.06], [0.22, -0.03], [0.07, -0.2]]],
  T: [0.72, ['B', [0.36, -0.98], [0.36, 0]], ['e', [0.05, -0.95], [0.67, -0.95]]],
  U: [0.78, ['T', [0.14, -1], [0.14, -0.36]], ['c', [0.14, -0.38], [0.18, -0.12], [0.39, -0.02], [0.6, -0.12], [0.64, -0.38]], ['T', [0.64, -1], [0.64, -0.36]]],
  V: [0.76, ['T', [0.07, -1], [0.37, -0.02]], ['T', [0.69, -1], [0.39, -0.02]]],
  W: [1.08, ['T', [0.07, -1], [0.3, -0.02]], ['s', [0.31, -0.04], [0.54, -0.82]], ['s', [0.54, -0.82], [0.77, -0.04]], ['T', [1.01, -1], [0.78, -0.02]]],
  X: [0.74, ['S', [0.1, -1], [0.64, 0]], ['S', [0.62, -1], [0.1, 0]]],
  Y: [0.74, ['T', [0.07, -1], [0.37, -0.46]], ['T', [0.67, -1], [0.37, -0.46]], ['B', [0.37, -0.48], [0.37, 0]]],
  Z: [0.68, ['s', [0.1, -0.95], [0.6, -0.95]], ['s', [0.58, -0.94], [0.1, -0.05]], ['s', [0.08, -0.04], [0.62, -0.04]]],
  0: [0.72, ['o', [0.36, -0.98], [0.14, -0.78], [0.08, -0.5], [0.14, -0.2], [0.36, -0.01], [0.58, -0.2], [0.64, -0.5], [0.58, -0.78]]],
  1: [0.44, ['s', [0.08, -0.78], [0.26, -0.97]], ['B', [0.27, -0.98], [0.27, 0]]],
  2: [0.66, ['c', [0.1, -0.74], [0.2, -0.93], [0.36, -0.97], [0.54, -0.82], [0.5, -0.56], [0.1, -0.06]], ['s', [0.08, -0.04], [0.6, -0.04]]],
  3: [0.64, ['c', [0.1, -0.82], [0.28, -0.97], [0.5, -0.86], [0.48, -0.62], [0.26, -0.53]], ['c', [0.28, -0.53], [0.54, -0.44], [0.54, -0.14], [0.32, -0.01], [0.08, -0.14]]],
  4: [0.72, ['s', [0.46, -0.97], [0.07, -0.3]], ['s', [0.06, -0.28], [0.66, -0.28]], ['s', [0.48, -0.98], [0.48, 0]]],
  5: [0.64, ['s', [0.54, -0.95], [0.16, -0.95]], ['s', [0.16, -0.95], [0.13, -0.56]], ['c', [0.12, -0.54], [0.36, -0.62], [0.56, -0.42], [0.5, -0.12], [0.28, -0.01], [0.07, -0.12]]],
  6: [0.68, ['c', [0.54, -0.92], [0.28, -0.8], [0.1, -0.48], [0.12, -0.16], [0.34, -0.01], [0.57, -0.16], [0.54, -0.46], [0.32, -0.56], [0.13, -0.4]]],
  7: [0.62, ['s', [0.06, -0.95], [0.56, -0.95]], ['c', [0.55, -0.94], [0.34, -0.5], [0.24, 0]]],
  8: [0.68, ['o', [0.34, -0.98], [0.14, -0.86], [0.16, -0.64], [0.34, -0.53], [0.52, -0.64], [0.54, -0.86]], ['o', [0.34, -0.53], [0.1, -0.38], [0.1, -0.14], [0.34, -0.01], [0.58, -0.14], [0.58, -0.38]]],
  9: [0.68, ['c', [0.14, -0.08], [0.4, -0.2], [0.58, -0.52], [0.56, -0.84], [0.34, -0.99], [0.11, -0.84], [0.14, -0.54], [0.36, -0.44], [0.55, -0.6]]],
  "'": [0.2, ['s', [0.12, -1], [0.07, -0.74]]],
  '!': [0.26, ['s', [0.14, -1], [0.12, -0.34]], ['.', [0.12, -0.07]]],
  '?': [0.6, ['c', [0.08, -0.78], [0.26, -0.97], [0.5, -0.84], [0.46, -0.62], [0.28, -0.5], [0.27, -0.32]], ['.', [0.27, -0.07]]],
  '.': [0.2, ['.', [0.1, -0.07]]],
  '-': [0.5, ['s', [0.08, -0.45], [0.42, -0.45]]],
  '&': [0.82, ['c', [0.74, -0.04], [0.2, -0.66], [0.24, -0.92], [0.42, -0.96], [0.52, -0.78], [0.2, -0.46], [0.07, -0.22], [0.22, -0.02], [0.5, -0.1], [0.72, -0.42]]],
  ' ': [0.36],
};
const WRONG = BONES['?'];
const bonesOf = (ch, hand) => hand.own?.[ch] ?? BONES[ch] ?? WRONG;
const letters = (word) => [...word.toUpperCase()];
export const nibWide = (word, size, hand) => letters(word).reduce((s, c) => s + bonesOf(c, hand)[0] * (hand.wide ?? 1) + (hand.gap ?? 0.1), -(hand.gap ?? 0.1)) * size;

const noise = (n) => {
  const s = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return s - Math.floor(s);
};
// a pen stroke along `line`: as wide as the way it's going asks for, round at its ends
function penned(line, size, hand, closed) {
  const { thick = 0.2, thin = 0.12, serif = null } = hand;
  const N = line.length;
  const L = [];
  const R = [];
  const at = (i) => {
    const a = line[closed ? (i - 1 + N - 1) % (N - 1) : Math.max(0, i - 1)];
    const b = line[closed ? (i + 1) % (N - 1) : Math.min(N - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const u = i / (N - 1);
    // (a stroke going up and to the right is the light one, as a brush leaves it)
    const down = Math.abs(dy) * (dx * dy < -0.1 ? 0.82 : 1);
    const flare = serif === 'flare' && !closed ? 1 + 0.34 * Math.abs(2 * u - 1) ** 3 : 1;
    return [dx, dy, (size * (thin + (thick - thin) * down ** 1.4) * flare) / 2];
  };
  for (let i = 0; i < N; i++) {
    const [dx, dy, h] = at(i);
    L.push([line[i][0] - dy * h, line[i][1] + dx * h]);
    R.push([line[i][0] + dy * h, line[i][1] - dx * h]);
  }
  if (closed) return [L, R];
  const cap = (i, s) => {
    const [dx, dy, h] = at(i);
    return [0.2, 0.4, 0.6, 0.8].map((k) => {
      const a = k * Math.PI;
      const [n, f] = [Math.cos(a) * h * s, Math.sin(a) * h * s * (hand.blunt ?? 0.7)];
      return [line[i][0] - dy * n + dx * f, line[i][1] + dx * n + dy * f];
    });
  };
  return [[...L, ...cap(N - 1, 1), ...R.reverse(), ...cap(0, -1)]];
}
// The strokes of a word: each { pts, hole } a closed outline (`hole`: the inner edge of a ring, whose outer edge came just
// before it), and where its strokes end at the foot (`foot`: wet paint runs from there).
export function nibShapes(word, cx, y, size, hand, seed = 1) {
  const out = [];
  const foot = [];
  const { wide = 1, gap = 0.1, lean = 0, serif = null, bounce = 0.04, thin = 0.12 } = hand;
  let px = cx - nibWide(word, size, hand) / 2;
  letters(word).forEach((ch, n) => {
    const [w, ...strokes] = bonesOf(ch, hand);
    const [dy, r] = [(noise(seed + n * 3.7) - 0.5) * 2 * bounce * size, (noise(seed + n * 5.1) - 0.5) * bounce];
    const q = ([x, yy]) => [px + (x * wide - yy * lean) * size - yy * size * r, y + yy * size + dy + x * size * r];
    for (const [kind, ...pts] of strokes) {
      if (kind === '.') {
        const [x, yy] = q(pts[0]);
        const k = size * (hand.thick ?? 0.2) * 0.56;
        out.push({ pts: Array.from({ length: 14 }, (_, i) => [x + Math.cos((i / 14) * Math.PI * 2) * k, yy + Math.sin((i / 14) * Math.PI * 2) * k]) });
        continue;
      }
      const world = pts.map(q);
      if (kind === 'o') {
        const ring = cr(world, true, 7);
        const [a, b] = penned([...ring, ring[0]], size, hand, true);
        // (which of the two is the outer edge)
        const big = (o) => o.reduce((s, [x, yy], i) => s + x * o[(i + 1) % o.length][1] - o[(i + 1) % o.length][0] * yy, 0);
        const [o, i] = Math.abs(big(a)) > Math.abs(big(b)) ? [a, b] : [b, a];
        out.push({ pts: o, inner: i });
        continue;
      }
      const l = kind === 'c' ? cr(world, false, 7) : Array.from({ length: 9 }, (_, i) => [world[0][0] + ((world[1][0] - world[0][0]) * i) / 8, world[0][1] + ((world[1][1] - world[0][1]) * i) / 8]);
      out.push({ pts: penned(l, size, hand, false)[0] });
      const last = Math.max(...pts.map((p) => p[1]));
      if (last > -0.06 && kind !== 's') foot.push(q(pts.find((p) => p[1] === last)));
      if (serif === 'slab') {
        const slab = ([x, yy], s) => {
          const c = q([x, yy]);
          const k = size * (hand.slab ?? 0.17);
          out.push({ pts: penned(Array.from({ length: 7 }, (_, i) => [c[0] - k + (k * 2 * i) / 6, c[1] + s * size * thin * 0.42]), size, { ...hand, thick: thin * 1.04, thin: thin * 1.04 }, false)[0] });
        };
        if ('ST'.includes(kind)) slab(pts[0], 1);
        if ('SB'.includes(kind)) slab(pts[1], -1);
        if (kind === 'e') for (const p of pts) {
          const c = q(p);
          out.push({ pts: penned([0, 1, 2, 3].map((i) => [c[0], c[1] - size * thin * 0.5 + i * size * 0.075]), size, { ...hand, thick: thin * 1.15, thin: thin * 1.15 }, false)[0] });
        }
      }
    }
    px += (w * wide + gap) * size;
  });
  return { shapes: out, foot };
}
