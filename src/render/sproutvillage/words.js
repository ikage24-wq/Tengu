// Sprout Village's words: no font, they're grown. Each sign is a window box of earth with the word coming up out of it,
// every letter a green vine with its two seed leaves at the tips (as the beach's words are shells, the field's bamboo and
// the dock's rope). Walk up and the tips flower (index.js drawWordBlooms).
//   plantedWord(P, word, cx, y, size, o)  the whole sign: a pale board, the letters, their box (its earth's top at y)
//   vineWord(P, word, cx, y, size, o)     the letters alone, their feet on y
//   tipsOf(word, cx, y, size, seed)       where its flowers open
import { lin, poly, rgba, ell, TAU } from '../bossart/kit.js';
import { LETTERS } from '../canopydoor/carve.js';
import { hash } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { OUT, WOOD } from './ground.js';

export const VINE = ['#e6fbaa', '#93d95f', '#4fae5c', '#1f5a4c'];
export const THORN = ['#e6d0ff', '#b48cf0', '#7a4cc0', '#341c58'];
const GAP = 0.26;
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + LETTERS[c][0] + GAP, 0) - GAP) * size;

function strokesOf(word, cx, y, size, seed) {
  let px = cx - wordWide(word, size) / 2;
  const out = [];
  [...word].forEach((ch, i) => {
    const [w, list] = LETTERS[ch];
    const r = (hash(seed + i * 3.1) - 0.5) * 0.1;
    const dy = (hash(seed + i * 5.7) - 0.5) * 0.05 * size;
    for (const [x0, y0, x1, y1] of list) out.push([[x0, y0], [x1, y1]].map(([a, b]) => [px + a * size - b * size * r, y + dy + b * size]));
    px += (w + GAP) * size;
  });
  return out;
}
// the upper ends of its strokes, one for each letter or so: where the seed leaves sit, and the flowers open
export function tipsOf(word, cx, y, size, seed = 1) {
  let px = cx - wordWide(word, size) / 2;
  const tips = [];
  [...word].forEach((ch, i) => {
    const [w, list] = LETTERS[ch];
    const r = (hash(seed + i * 3.1) - 0.5) * 0.1;
    const dy = (hash(seed + i * 5.7) - 0.5) * 0.05 * size;
    const ends = list.flatMap(([a, b, c, d]) => [[a, b], [c, d]]).filter(([, b]) => b < -0.7);
    if (ends.length) {
      const [a, b] = ends.reduce((m, e) => (e[1] < m[1] || (e[1] === m[1] && (i % 2 ? e[0] > m[0] : e[0] < m[0])) ? e : m));
      tips.push([px + a * size - b * size * r, y + dy + b * size, i]);
    }
    px += (w + GAP) * size;
  });
  return tips;
}
const leaf = (P, x, y, l, a, c) => {
  const q = (u, v) => [x + Math.cos(a) * u * l - Math.sin(a) * v * l, y + Math.sin(a) * u * l + Math.cos(a) * v * l];
  const p = poly([q(0, 0), q(0.3, -0.34), q(0.72, -0.3), q(1, 0), q(0.7, 0.3), q(0.3, 0.3)]);
  P.add(p, lin(...q(0.5, -0.4), ...q(0.5, 0.4), [[0, c[0]], [1, c[1]]]), true, { lw: 1, lc: c[3] });
};
export function vineWord(P, word, cx, y, size, { seed = 1, c = VINE, thorns = false, t = size * 0.2 } = {}) {
  const L = strokesOf(word, cx, y, size, seed);
  for (const l of L) P.stroke(l, c[3], t * 1.95);
  for (const l of L) P.stroke(l, c[2], t * 1.1);
  for (const l of L) P.stroke(l.map(([a, b]) => [a - t * 0.16, b - t * 0.16]), c[1], t * 0.6);
  if (thorns) {
    for (const [k, [a, b]] of L.entries()) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [dx, dy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
      const s = k % 2 ? 1 : -1;
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      P.detail(poly([[m[0] - dx * t * 0.6, m[1] - dy * t * 0.6], [m[0] + dx * t * 0.6, m[1] + dy * t * 0.6], [m[0] - dy * t * 1.5 * s, m[1] + dx * t * 1.5 * s]]), c[3]);
    }
    return;
  }
  for (const [x, yy, i] of tipsOf(word, cx, y, size, seed)) {
    const l = Math.max(2.6, size * 0.34);
    leaf(P, x, yy, l, -0.5 + (i % 3) * 0.12, c);
    leaf(P, x, yy, l, Math.PI + 0.5 - (i % 2) * 0.16, c);
  }
}
export function plantedWord(P, word, cx, y, size, { seed = 1, board = ['#fffdf2', '#ffeecb'], box = WOOD, pad = size * 0.75, c = VINE, thorns = false } = {}) {
  const w = wordWide(word, size) / 2 + pad;
  const up = size * 1.5;
  const b = poly(soft([[cx - w, y - up], [cx + w, y - up], [cx + w, y + 1], [cx - w, y + 1]], Math.min(5, size * 0.4)));
  P.add(b, lin(0, y - up, 0, y, [[0, board[0]], [1, board[1]]]), true, { lw: 1.6, lc: OUT });
  vineWord(P, word, cx, y - size * 0.1, size, { seed, c, thorns });
  // the window box, its earth heaped a little along the top
  const h = Math.max(5, size * 0.5);
  const earth = [];
  for (let k = 0; k <= 12; k++) earth.push([cx - w - 1 + (k / 12) * (w * 2 + 2), y - 0.4 - 1.2 * Math.abs(Math.sin(k * 2.1 + seed))]);
  P.add(poly([...earth, [cx + w + 1, y + 3], [cx - w - 1, y + 3]]), '#7c4a48', true, { lw: 1 });
  const bx = poly(soft([[cx - w - 3, y + 0.6], [cx + w + 3, y + 0.6], [cx + w + 1, y + h], [cx - w - 1, y + h]], 2));
  P.add(bx, lin(0, y, 0, y + h, [[0, box[1]], [1, box[3]]]), true, { lw: 1.5 });
  P.band(bx, [[cx - w - 1, y + 1.8], [cx + w + 1, y + 1.8]], 1.1, rgba(box[0], 0.9));
}
// One flower opening at a tip (`u` 0 shut .. 1 open).
export function bloom(ctx, x, y, u, i, time, size = 12) {
  if (u <= 0.02) return;
  const r = Math.min(2.1, size * 0.17) * u;
  ctx.save();
  ctx.translate(x, y - 2.4);
  ctx.rotate(i + 0.12 * Math.sin(time * 1.6 + i));
  ctx.fillStyle = ['#ffffff', '#ffb4d4', '#ffe27c'][i % 3];
  ctx.strokeStyle = rgba('#8c3c6c', 0.85);
  ctx.lineWidth = 0.8;
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, r * 0.8, r * 0.62, a, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = i % 3 === 2 ? '#f08850' : '#ffc83c';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, TAU);
  ctx.fill();
  ctx.restore();
}
export const dot = (P, x, y, r, c) => P.detail(ell(x, y, r, r), c);
