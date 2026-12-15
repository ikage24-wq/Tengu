// Words cut into the tree (the player, 2026-12-15: "Need to change the font to wood carving, you understand what i
// mean? Wood carvings."): no font at all, but letters made of straight knife cuts. Each cut is a V-shaped groove, pointed
// where the blade went in and came out, its upper wall in shadow, its lower wall catching the light, a bright lip of
// wood along its lower edge. Every letter sits a little crooked, as a hand leaves it.
import { hash } from './paint.js';

// each letter: how wide it is, and its cuts [x0, y0, x1, y1] (1 tall, the foot at y 0)
const L = {
  A: [0.74, [[0.02, 0, 0.36, -1], [0.34, -1, 0.72, 0], [0.16, -0.34, 0.6, -0.36]]],
  B: [0.62, [[0.1, -1, 0.1, 0], [0.08, -0.98, 0.52, -0.78], [0.52, -0.8, 0.1, -0.52], [0.1, -0.54, 0.58, -0.26], [0.58, -0.28, 0.08, -0.02]]],
  C: [0.64, [[0.6, -0.86, 0.3, -0.98], [0.32, -0.99, 0.05, -0.56], [0.05, -0.6, 0.28, -0.02], [0.26, -0.03, 0.62, -0.14]]],
  D: [0.68, [[0.1, -1, 0.1, 0], [0.06, -0.98, 0.5, -0.8], [0.48, -0.84, 0.62, -0.4], [0.62, -0.44, 0.06, -0.01]]],
  E: [0.58, [[0.1, -1, 0.1, 0], [0.08, -0.95, 0.56, -0.98], [0.1, -0.5, 0.46, -0.53], [0.08, -0.04, 0.58, -0.06]]],
  F: [0.56, [[0.1, -1, 0.1, 0], [0.08, -0.95, 0.56, -0.98], [0.1, -0.5, 0.46, -0.53]]],
  G: [0.7, [[0.62, -0.86, 0.3, -0.98], [0.32, -0.99, 0.05, -0.56], [0.05, -0.6, 0.28, -0.02], [0.26, -0.03, 0.64, -0.14], [0.64, -0.06, 0.64, -0.5], [0.66, -0.48, 0.38, -0.46]]],
  H: [0.72, [[0.1, -1, 0.1, 0], [0.62, -1, 0.62, 0], [0.1, -0.48, 0.62, -0.54]]],
  I: [0.2, [[0.1, -1, 0.1, 0]]],
  J: [0.6, [[0.5, -1, 0.5, -0.26], [0.51, -0.28, 0.25, 0], [0.28, 0, 0.03, -0.22]]],
  K: [0.66, [[0.1, -1, 0.1, 0], [0.58, -0.98, 0.12, -0.46], [0.24, -0.56, 0.64, 0]]],
  L: [0.54, [[0.1, -1, 0.1, 0], [0.07, -0.04, 0.54, -0.08]]],
  M: [0.88, [[0.12, -1, 0.06, 0], [0.12, -1, 0.44, -0.34], [0.44, -0.34, 0.76, -1], [0.76, -1, 0.84, 0]]],
  N: [0.74, [[0.1, -1, 0.1, 0], [0.1, -1, 0.64, 0], [0.64, -1, 0.64, 0]]],
  O: [0.78, [[0.38, -1, 0.06, -0.54], [0.06, -0.56, 0.36, 0], [0.34, 0, 0.72, -0.46], [0.72, -0.44, 0.36, -1]]],
  P: [0.6, [[0.1, -1, 0.1, 0], [0.07, -0.98, 0.56, -0.74], [0.56, -0.76, 0.1, -0.46]]],
  Q: [0.8, [[0.38, -1, 0.06, -0.54], [0.06, -0.56, 0.36, 0], [0.34, 0, 0.72, -0.46], [0.72, -0.44, 0.36, -1], [0.46, -0.3, 0.8, 0.06]]],
  R: [0.66, [[0.1, -1, 0.1, 0], [0.07, -0.98, 0.56, -0.74], [0.56, -0.76, 0.1, -0.46], [0.24, -0.52, 0.64, 0]]],
  S: [0.58, [[0.54, -0.9, 0.2, -0.97], [0.22, -0.99, 0.07, -0.66], [0.07, -0.68, 0.54, -0.36], [0.54, -0.38, 0.36, -0.02], [0.38, -0.02, 0.04, -0.12]]],
  T: [0.7, [[0.02, -0.92, 0.7, -0.97], [0.36, -0.96, 0.36, 0]]],
  U: [0.7, [[0.08, -1, 0.14, -0.22], [0.12, -0.26, 0.36, 0], [0.34, 0, 0.58, -0.28], [0.58, -0.24, 0.62, -1]]],
  V: [0.72, [[0.03, -1, 0.36, 0], [0.36, 0, 0.7, -1]]],
  W: [0.98, [[0.04, -1, 0.26, 0], [0.26, 0, 0.5, -0.72], [0.5, -0.72, 0.74, 0], [0.74, 0, 0.96, -1]]],
  X: [0.7, [[0.04, -1, 0.68, 0], [0.64, -1, 0.04, 0]]],
  Y: [0.7, [[0.03, -1, 0.36, -0.46], [0.68, -1, 0.36, -0.46], [0.36, -0.52, 0.36, 0]]],
  Z: [0.66, [[0.06, -0.95, 0.62, -0.97], [0.62, -0.97, 0.06, -0.03], [0.04, -0.04, 0.64, -0.06]]],
  '!': [0.2, [[0.12, -1, 0.09, -0.32], [0.08, -0.13, 0.1, -0.01]]],
  '.': [0.08, [[0.02, -0.11, 0.06, -0.03]]],
  ' ': [0.36, []],
};
// (the cuts of each letter, for words laid in something else: the beach's shells, render/dawnbeach/)
export const LETTERS = L;
const GAP = 0.16;
const gapOf = (c) => (c === '.' ? 0.18 : GAP);
const letters = (word) => word.replace(/…/g, '...').toUpperCase().split('');
export const carvedWidth = (word, size) => letters(word).reduce((w, c) => w + (L[c][0] + gapOf(c)) * size, -0.12 * size);

// One cut's paths: the whole groove, its lit lower wall, and the lip of wood along that side. (`u` 0..1 how far the
// knife has come along it)
function groove(into, x0, y0, x1, y1, hw, u = 1) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [dx, dy] = [(x1 - x0) / l, (y1 - y0) / l];
  // (a little past each end, so cuts that meet cross)
  const [ax, ay] = [x0 - dx * hw * 0.8, y0 - dy * hw * 0.8];
  const len = (l + hw * 1.6) * u;
  if (len < 0.4) return;
  const [bx, by] = [ax + dx * len, ay + dy * len];
  // the side away from the light (which comes from the upper left)
  let [nx, ny] = [-dy, dx];
  if (nx * 0.6 + ny < 0) [nx, ny] = [-nx, -ny];
  const s = Math.min(len * 0.36, hw * 2.4);
  const [p, q] = [[ax + dx * s, ay + dy * s], [bx - dx * s * 0.8, by - dy * s * 0.8]];
  const side = (path, k) => {
    path.moveTo(ax, ay);
    path.lineTo(p[0] + nx * hw * k, p[1] + ny * hw * k);
    path.lineTo(q[0] + nx * hw * k, q[1] + ny * hw * k);
    path.lineTo(bx, by);
  };
  side(into.lip, 1.75);
  into.lip.closePath();
  side(into.cut, 1);
  into.cut.lineTo(q[0] - nx * hw, q[1] - ny * hw);
  into.cut.lineTo(p[0] - nx * hw, p[1] - ny * hw);
  into.cut.closePath();
  side(into.lit, 0.94);
  into.lit.lineTo(q[0], q[1]);
  into.lit.lineTo(p[0], p[1]);
  into.lit.closePath();
  into.tip = [bx, by];
}
const blank = () => ({ cut: new Path2D(), lit: new Path2D(), lip: new Path2D(), tip: null });
function cutWord(word, size, k = 1) {
  const g = blank();
  const C = letters(word);
  const total = C.reduce((n, c) => n + L[c][1].length, 0) * k;
  let n = 0;
  let x = -carvedWidth(word, size) / 2;
  const hw = size * 0.092;
  C.forEach((c, i) => {
    const [w, cuts] = L[c];
    // (a hand's unevenness)
    const r = c === '.' ? 0 : (hash(i * 3.1 + word.length) - 0.5) * 0.11;
    const dy = (hash(i * 5.3 + word.length * 2) - 0.5) * 0.09 * size;
    const [cs, sn] = [Math.cos(r), Math.sin(r)];
    const at = (px, py) => {
      const [a, b] = [(px - w / 2) * size, (py + 0.5) * size];
      return [x + (w / 2) * size + a * cs - b * sn, -size / 2 + dy + a * sn + b * cs];
    };
    for (const [x0, y0, x1, y1] of cuts) {
      const u = Math.min(1, total - n++);
      if (u > 0) groove(g, ...at(x0, y0), ...at(x1, y1), hw * (c === '.' ? 0.8 : 1), u);
    }
    x += (w + gapOf(c)) * size;
  });
  return g;
}
const WORDS = new Map();
const CUTS = {
  // in the pale end of a cut branch: the groove is dark
  ring: { lip: 'rgba(255,248,222,0.85)', cut: '#4a1f0e', lit: '#a35a2a', rim: 'rgba(84,38,16,0.75)' },
  // in the wall's dark wood: the knife lays the pale wood bare
  wall: { lip: 'rgba(255,220,170,0.3)', cut: '#5a2d18', lit: '#f0c48a', rim: 'rgba(30,12,10,0.85)' },
  // run full of sap
  sap: { lip: 'rgba(255,226,150,0.45)', cut: '#e0862a', lit: '#fff0ae', rim: 'rgba(70,26,8,0.9)' },
  // full of sap in pale wood: burning bright, a dark scorched edge to tell it from the wood
  ember: { lip: 'rgba(122,44,8,0.6)', cut: '#ff9420', lit: '#fff6c0', rim: '#6e2408', edge: 0.17 },
};
// A word cut into the wood, its middle at x, its feet on y. `k` 0..1: how much of it is cut so far (returns where the
// knife is, while it's cutting).
export function drawCarved(ctx, word, x, y, size, look = 'ring', k = 1) {
  let g;
  if (k >= 1) {
    const key = `${word}|${size}`;
    g = WORDS.get(key);
    if (!g) WORDS.set(key, (g = cutWord(word, size)));
  } else g = cutWord(word, size, k);
  const C = CUTS[look];
  ctx.save();
  ctx.translate(x, y);
  for (const p of ['lip', 'cut', 'lit']) {
    if (p === 'cut') {
      // (the bruised edge of the cut)
      ctx.strokeStyle = C.rim;
      ctx.lineWidth = size * (C.edge ?? 0.07);
      ctx.lineJoin = 'round';
      ctx.stroke(g.cut);
    }
    ctx.fillStyle = C[p];
    ctx.fill(g[p]);
  }
  ctx.restore();
  return g.tip && [x + g.tip[0], y + g.tip[1]];
}
