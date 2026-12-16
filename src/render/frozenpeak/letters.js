// Frozen Peak's own letters (2026-12-16, the player: "unique font matching its own area"): a hand made of ice. Every
// stem is an icicle, broad where it hangs from the top of its line and run down to a blunt point, some a little longer
// than others; the bowls are worn round, as a block is once it has begun to melt; the bars are thin shelves.
// Nothing here is a font: each letter's strokes are below.
//   iceWord(P, text, x, y, size, opts)   a word cut into whatever is already painted in P, centred on x, its feet on y
//     c, c2  its colour at the top and at the foot; lip: the light caught on the cut's lower edge (null: painted on, not
//     cut in); max: never wider than this
//   iceWide(text, size)                  how wide it comes out
import { mixHex, rgba, lin } from './paint.js';

// [its width, strokes...]: points 1 tall, the foot at 0, the top at -1. 'i' an icicle from the first point down to the
// second; 'b' a shelf; 'c' a chipped line; 'o' a chipped ring; '.' a drop.
const CUT = {
  A: [0.68, ['i', [0.32, -1], [0.05, 0]], ['i', [0.35, -1], [0.63, 0]], ['b', [0.17, -0.33], [0.52, -0.33]]],
  B: [0.6, ['i', [0.12, -1], [0.12, 0]], ['c', [0.12, -0.94], [0.38, -0.94], [0.5, -0.82], [0.48, -0.64], [0.34, -0.53], [0.14, -0.53]], ['c', [0.3, -0.53], [0.46, -0.45], [0.54, -0.28], [0.46, -0.1], [0.32, -0.04], [0.12, -0.05]]],
  C: [0.6, ['c', [0.54, -0.74], [0.44, -0.92], [0.28, -0.95], [0.12, -0.8], [0.08, -0.5], [0.13, -0.2], [0.3, -0.04], [0.46, -0.08], [0.55, -0.25]]],
  D: [0.64, ['i', [0.12, -1], [0.12, 0]], ['c', [0.12, -0.94], [0.36, -0.93], [0.52, -0.78], [0.57, -0.48], [0.5, -0.2], [0.34, -0.05], [0.12, -0.05]]],
  E: [0.54, ['i', [0.12, -1], [0.12, 0]], ['b', [0.12, -0.94], [0.49, -0.94]], ['b', [0.12, -0.52], [0.4, -0.52]], ['b', [0.11, -0.06], [0.5, -0.06]]],
  F: [0.52, ['i', [0.12, -1], [0.12, 0]], ['b', [0.12, -0.94], [0.49, -0.94]], ['b', [0.12, -0.5], [0.4, -0.5]]],
  G: [0.64, ['c', [0.54, -0.76], [0.44, -0.92], [0.28, -0.95], [0.12, -0.8], [0.08, -0.5], [0.13, -0.2], [0.3, -0.04], [0.46, -0.08], [0.56, -0.22]], ['i', [0.55, -0.46], [0.56, 0]], ['b', [0.36, -0.43], [0.6, -0.43]]],
  H: [0.66, ['i', [0.12, -1], [0.12, 0]], ['i', [0.54, -1], [0.54, 0]], ['b', [0.12, -0.5], [0.54, -0.5]]],
  I: [0.24, ['i', [0.12, -1], [0.12, 0]]],
  K: [0.62, ['i', [0.12, -1], [0.12, 0]], ['c', [0.54, -0.97], [0.36, -0.68], [0.16, -0.46]], ['i', [0.26, -0.58], [0.57, 0]]],
  L: [0.5, ['i', [0.12, -1], [0.12, 0]], ['b', [0.11, -0.06], [0.47, -0.06]]],
  M: [0.8, ['i', [0.12, -1], [0.1, 0]], ['i', [0.14, -1], [0.4, -0.26]], ['i', [0.66, -1], [0.4, -0.26]], ['i', [0.68, -1], [0.7, 0]]],
  N: [0.66, ['i', [0.12, -1], [0.12, 0]], ['c', [0.13, -0.95], [0.33, -0.5], [0.53, -0.08]], ['i', [0.54, -1], [0.54, 0]]],
  O: [0.66, ['o', [0.33, -0.96], [0.15, -0.86], [0.08, -0.5], [0.15, -0.14], [0.33, -0.03], [0.51, -0.14], [0.58, -0.5], [0.51, -0.86]]],
  P: [0.58, ['i', [0.12, -1], [0.12, 0]], ['c', [0.12, -0.94], [0.38, -0.94], [0.51, -0.8], [0.5, -0.58], [0.36, -0.44], [0.14, -0.43]]],
  Q: [0.68, ['o', [0.33, -0.96], [0.15, -0.86], [0.08, -0.5], [0.15, -0.14], [0.33, -0.03], [0.51, -0.14], [0.58, -0.5], [0.51, -0.86]], ['c', [0.38, -0.3], [0.5, -0.1], [0.64, 0.06]]],
  R: [0.62, ['i', [0.12, -1], [0.12, 0]], ['c', [0.12, -0.94], [0.38, -0.94], [0.5, -0.81], [0.49, -0.62], [0.35, -0.49], [0.14, -0.48]], ['i', [0.28, -0.52], [0.57, 0]]],
  S: [0.54, ['c', [0.47, -0.79], [0.37, -0.93], [0.21, -0.94], [0.09, -0.8], [0.12, -0.63], [0.36, -0.46], [0.47, -0.31], [0.43, -0.12], [0.28, -0.04], [0.13, -0.08], [0.06, -0.22]]],
  T: [0.6, ['i', [0.3, -1], [0.3, 0]], ['b', [0.04, -0.94], [0.56, -0.94]]],
  U: [0.64, ['c', [0.12, -0.97], [0.12, -0.6], [0.13, -0.24], [0.32, -0.02], [0.51, -0.24], [0.52, -0.6], [0.52, -0.97]]],
  V: [0.64, ['i', [0.07, -1], [0.32, 0]], ['i', [0.57, -1], [0.33, 0]]],
  W: [0.9, ['i', [0.07, -1], [0.24, 0]], ['i', [0.45, -0.86], [0.26, 0]], ['i', [0.46, -0.86], [0.64, 0]], ['i', [0.83, -1], [0.66, 0]]],
  Y: [0.62, ['c', [0.07, -1], [0.18, -0.7], [0.31, -0.48]], ['c', [0.55, -1], [0.44, -0.7], [0.31, -0.48]], ['i', [0.31, -0.56], [0.31, 0]]],
  0: [0.62, ['o', [0.31, -0.96], [0.15, -0.84], [0.09, -0.5], [0.15, -0.16], [0.31, -0.03], [0.47, -0.16], [0.53, -0.5], [0.47, -0.84]]],
  1: [0.38, ['c', [0.07, -0.78], [0.16, -0.86], [0.24, -0.97]], ['i', [0.25, -1], [0.25, 0]]],
  2: [0.56, ['c', [0.09, -0.76], [0.18, -0.92], [0.34, -0.94], [0.47, -0.8], [0.44, -0.58], [0.1, -0.08]], ['b', [0.08, -0.06], [0.52, -0.06]]],
  3: [0.54, ['c', [0.09, -0.82], [0.2, -0.94], [0.36, -0.92], [0.45, -0.76], [0.38, -0.59], [0.22, -0.52]], ['c', [0.24, -0.52], [0.42, -0.44], [0.47, -0.26], [0.39, -0.1], [0.24, -0.03], [0.07, -0.14]]],
  4: [0.6, ['c', [0.4, -0.97], [0.24, -0.62], [0.06, -0.28]], ['b', [0.05, -0.27], [0.56, -0.27]], ['i', [0.41, -0.98], [0.41, 0]]],
  5: [0.54, ['b', [0.13, -0.94], [0.47, -0.94]], ['c', [0.13, -0.93], [0.11, -0.56], [0.3, -0.6], [0.45, -0.46], [0.47, -0.24], [0.36, -0.07], [0.2, -0.04], [0.06, -0.15]]],
  6: [0.58, ['c', [0.45, -0.92], [0.24, -0.78], [0.11, -0.48], [0.12, -0.18], [0.27, -0.04], [0.42, -0.1], [0.49, -0.28], [0.4, -0.48], [0.25, -0.52], [0.13, -0.38]]],
  7: [0.54, ['b', [0.05, -0.94], [0.49, -0.94]], ['i', [0.46, -0.94], [0.2, 0]]],
  8: [0.58, ['o', [0.29, -0.96], [0.15, -0.88], [0.13, -0.68], [0.29, -0.54], [0.45, -0.68], [0.43, -0.88]], ['o', [0.29, -0.55], [0.11, -0.42], [0.09, -0.17], [0.29, -0.03], [0.49, -0.17], [0.47, -0.42]]],
  9: [0.58, ['c', [0.45, -0.58], [0.32, -0.46], [0.17, -0.5], [0.09, -0.68], [0.14, -0.88], [0.29, -0.95], [0.43, -0.86], [0.48, -0.62], [0.42, -0.28], [0.2, -0.03]]],
  ':': [0.24, ['.', [0.12, -0.7]], ['.', [0.12, -0.2]]],
  ' ': [0.28],
};
const GAP = 0.115;
const cutOf = (ch) => CUT[ch] ?? CUT.O;
export const ICE_LETTERS = Object.keys(CUT);
export const iceWide = (text, size) => [...text].reduce((s, c) => s + cutOf(c)[0] + GAP, -GAP) * size;

const area = (p) => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);
// a line given a width at each of its points, its corners kept as cut
function cutLine(pts, width, closed) {
  const n = pts.length;
  const L = [];
  const R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)];
    const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const h = width(Math.abs(dy), i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * h, pts[i][1] + dx * h]);
    R.push([pts[i][0] + dy * h, pts[i][1] - dx * h]);
  }
  return [L, R];
}
// its corners worn round, twice over
function worn(pts, closed) {
  let p = pts;
  for (let k = 0; k < 2; k++) {
    const out = closed ? [] : [p[0]];
    for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    if (!closed) out.push(p.at(-1));
    p = out;
  }
  return p;
}
const jot = (n) => {
  const s = Math.sin(n * 78.2 + 3.1) * 9631.7;
  return s - Math.floor(s);
};
export function iceWord(P, text, x, y, size, { c = '#d9604f', c2 = mixHex(c, '#8a4a86', 0.4), lip = '#ffffff', max = 999, clip } = {}) {
  const s = Math.min(size, (size * max) / iceWide(text, size));
  const path = new Path2D();
  const put = (poly, dir = 1) => {
    const p = area(poly) * dir < 0 ? poly.slice().reverse() : poly;
    p.forEach(([a, b], i) => (i ? path.lineTo(a, b) : path.moveTo(a, b)));
    path.closePath();
  };
  let px = x - iceWide(text, s) / 2;
  [...text].forEach((ch, k) => {
    const [w, ...strokes] = cutOf(ch);
    const q = ([a, b]) => [px + a * s, y + b * s];
    strokes.forEach(([kind, ...pts], j) => {
      const r = jot(k * 5.3 + j * 2.1 + text.length);
      if (kind === '.') {
        const [a, b] = q(pts[0]);
        put(Array.from({ length: 10 }, (_, i) => [a + Math.cos((i / 10) * 6.2832) * s * 0.1, b + Math.sin((i / 10) * 6.2832) * s * 0.115]));
        return;
      }
      if (kind === 'i') {
        // broad at the top, waisted, run down to a blunt point; a shelf's drip if it reaches the foot
        const [a, b] = [q(pts[0]), q(pts[1])];
        const drop = pts[1][1] === 0 ? (r - 0.25) * 0.07 * s : 0;
        const line = [0, 0.12, 0.4, 0.75, 1].map((u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] + drop - a[1]) * u]);
        const [l, rr] = cutLine(line, (_, u) => s * [0.2, 0.19, 0.165, 0.13, 0.08][Math.round(u * 4)], false);
        put([...l, [line[4][0], line[4][1] + s * 0.025], ...rr.reverse()]);
        return;
      }
      const line = kind === 'b' ? pts.map(q) : worn(pts.map(q), kind === 'o');
      if (kind === 'o') {
        const [l, rr] = cutLine(line, (v) => s * (0.1 + 0.08 * v), true);
        const [o, i] = Math.abs(area(l)) > Math.abs(area(rr)) ? [l, rr] : [rr, l];
        put(o);
        put(i, -1);
        return;
      }
      const [l, rr] = cutLine(line, kind === 'b' ? (_, u) => s * (0.12 - 0.02 * u) : (v) => s * (0.1 + 0.08 * v), false);
      put([...l, ...rr.reverse()]);
    });
    px += (w + GAP) * s;
  });
  if (lip) P.detail(shift(path, s * 0.035, s * 0.085), rgba(lip, 0.95), { clip });
  // (its edge melted a little: the same colour once more round it, every corner round)
  P.detail(path, lin(0, y - s, 0, y, [[0, c], [1, c2]]), { clip, stroke: mixHex(c, c2, 0.5), slw: s * 0.045 });
  return path;
}
function shift(path, dx, dy) {
  if (typeof DOMMatrix === 'undefined') return path;
  const p = new Path2D();
  p.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  return p;
}
