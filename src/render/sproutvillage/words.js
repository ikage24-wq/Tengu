// Sprout Village's words: no font, they're grown. Each sign is a window box of earth with the word standing in it as a
// little clipped hedge, round and leafy, light on its shoulders (as the beach's words are shells, the field's honey and
// the dock's one long rope). Walk up and it flowers (index.js drawWordBlooms). Malvina's are brambles.
//   plantedWord(P, word, cx, y, size, o)  the whole sign: a pale board, the letters, their box (its earth's top at y)
//   vineWord(P, word, cx, y, size, o)     the letters alone, their feet on y
//   tipsOf(word, cx, y, size, seed)       where its flowers open
import { cr, lin, poly, ribbon, rgba, ell, TAU } from '../bossart/kit.js';
import { BONES } from '../nibletters.js';
import { hash } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { WOOD } from './ground.js';

export const VINE = ['#dcf49c', '#8cd468', '#58b46c', '#3c8c70'];
export const THORN = ['#e6d0ff', '#b48cf0', '#8c64cc', '#644898'];
const HAND = { wide: 1.04, gap: 0.22, bounce: 0.045 };
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + BONES[c][0] * HAND.wide + HAND.gap, 0) - HAND.gap) * size;

// each letter of the word: its strokes, smooth, where it stands
function grown(word, cx, y, size, seed) {
  let px = cx - wordWide(word, size) / 2;
  return [...word].map((ch, i) => {
    const [w, ...strokes] = BONES[ch];
    const r = (hash(seed + i * 3.1) - 0.5) * 2 * HAND.bounce;
    const dy = (hash(seed + i * 5.7) - 0.5) * 2 * HAND.bounce * size;
    const q = ([a, b]) => [px + a * HAND.wide * size - b * size * r, y + dy + (b * 0.86 - 0.08) * size + a * size * r];
    const lines = strokes.map(([kind, ...pts]) => {
      const l = pts.map(q);
      if (kind === '.') return [l[0], [l[0][0] + 0.1, l[0][1]]];
      return kind === 'o' ? cr([...l, l[0], l[1]], false, 7).slice(0, -6) : cr(l, false, 7);
    });
    px += (w * HAND.wide + HAND.gap) * size;
    return lines;
  });
}
// the top of each letter: where the flowers open
export function tipsOf(word, cx, y, size, seed = 1) {
  const tips = [];
  grown(word, cx, y, size, seed).forEach((lines, i) => {
    const pts = lines.flat();
    if (!pts.length) return;
    const top = pts.reduce((m, p) => (p[1] < m[1] - 0.01 ? p : m));
    tips.push([top[0], top[1] - size * 0.1, i]);
  });
  return tips;
}
export function vineWord(P, word, cx, y, size, { seed = 1, c = VINE, thorns = false, t = size * (thorns ? 0.15 : 0.2) } = {}) {
  const L = grown(word, cx, y, size, seed).flat();
  if (thorns) {
    for (const l of L) P.stroke(l, c[3], t * 1.15);
    for (const l of L) P.stroke(l.map(([a, b]) => [a - t * 0.14, b - t * 0.2]), c[2], t * 0.6);
    // a hooked thorn here and there along it
    for (const [k, l] of L.entries()) if (l.length > 2) for (const u of l.length > 12 ? [0.3, 0.72] : [0.5]) {
      const i = Math.max(1, Math.min(l.length - 2, Math.round(u * (l.length - 1))));
      const [a, b] = [l[i - 1], l[i + 1]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [dx, dy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
      const s = (k + Math.round(u * 10)) % 2 ? 1 : -1;
      P.detail(poly(ribbon([[l[i][0], l[i][1]], [l[i][0] - dy * t * 1.1 * s, l[i][1] + dx * t * 1.1 * s], [l[i][0] - dy * t * 1.7 * s - dx * t * 0.7, l[i][1] + dx * t * 1.7 * s - dy * t * 0.7]], (v) => t * 0.8 * (1 - v) + 0.06, { n: 3 })), c[3]);
    }
    return;
  }
  // the hedge: its own shade on the board, its deep inside, then leaves all along it, the light ones on top
  for (const l of L) P.stroke(l.map(([a, b]) => [a + t * 0.3, b + t * 0.34]), 'rgba(120,108,84,0.3)', t * 1.5);
  const at = (l, step, fn) => {
    let run = 0;
    let k = 0;
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 0.001) continue;
      while (run <= d) {
        fn([a[0] + ((b[0] - a[0]) * run) / d, a[1] + ((b[1] - a[1]) * run) / d], [(b[0] - a[0]) / d, (b[1] - a[1]) / d], k++);
        run += step;
      }
      run -= d;
    }
  };
  const puffs = (w, r, col) => {
    const p = new Path2D();
    for (const l of L) at(l, t * 0.52, ([x, yy], [dx, dy], k) => {
      const s = k % 2 ? 1 : -1;
      p.addPath(ell(x - dy * s * w, yy + dx * s * w, r, r));
    });
    P.detail(p, col);
  };
  puffs(t * 0.28, t * 0.64, c[3]);
  for (const l of L) P.stroke(l, c[2], t * 1.16);
  puffs(t * 0.24, t * 0.48, c[2]);
  for (const l of L) P.stroke(l.map(([a, b]) => [a - t * 0.14, b - t * 0.18]), c[1], t * 0.72);
  const lit = new Path2D();
  for (const l of L) at(l, t * 0.95, ([x, yy], d, k) => lit.addPath(ell(x - t * (0.2 + 0.16 * (k % 2)), yy - t * 0.32, t * 0.24, t * 0.15, -0.5)));
  P.detail(lit, c[0]);
}
export function plantedWord(P, word, cx, y, size, { seed = 1, board = ['#fffdf2', '#ffeecb'], box = WOOD, pad = size * 0.7, c = VINE, thorns = false } = {}) {
  const w = wordWide(word, size) / 2 + pad;
  const up = size * 1.42;
  // the board: its top a soft bow
  const b = poly(soft([[cx - w, y - up + size * 0.1], [cx - w * 0.5, y - up - size * 0.06], [cx, y - up - size * 0.12], [cx + w * 0.5, y - up - size * 0.06], [cx + w, y - up + size * 0.1], [cx + w, y + 1], [cx - w, y + 1]], Math.min(5, size * 0.4)));
  P.add(b, lin(0, y - up, 0, y, [[0, board[0]], [1, board[1]]]), true, { lw: 1.5 });
  P.stroke([[cx - w + 2, y - up + size * 0.24], [cx - w + 2, y - 2]], 'rgba(255,255,255,0.8)', 1.2, { clip: b });
  vineWord(P, word, cx, y, size, { seed, c, thorns });
  // the window box, its earth heaped a little along the top
  const h = Math.max(5, size * 0.46);
  const earth = [];
  for (let k = 0; k <= 14; k++) earth.push([cx - w - 1 + (k / 14) * (w * 2 + 2), y - 0.4 - 1.1 * Math.abs(Math.sin(k * 2.1 + seed))]);
  P.detail(poly([...cr(earth, false, 3), [cx + w + 1, y + 3], [cx - w - 1, y + 3]]), '#a87868');
  const bx = poly(soft([[cx - w - 3, y + 0.6], [cx + w + 3, y + 0.6], [cx + w + 1, y + h], [cx - w - 1, y + h]], 2));
  P.add(bx, lin(0, y, 0, y + h, [[0, box[1]], [1, box[2]]]), true, { lw: 1.4 });
  P.band(bx, [[cx - w - 1, y + 1.7], [cx + w + 1, y + 1.7]], 1.2, rgba(box[0], 0.95));
}
// One flower opening at a tip (`u` 0 shut .. 1 open).
export function bloom(ctx, x, y, u, i, time, size = 12) {
  if (u <= 0.02) return;
  const r = Math.min(1.5, size * 0.135) * u;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(i + 0.12 * Math.sin(time * 1.6 + i));
  for (const [grow, c] of [[1.16, ['#e4b8d4', '#e87cac', '#e8b050'][i % 3]], [0.94, ['#ffffff', '#ffbcd8', '#ffe68c'][i % 3]]]) {
    ctx.fillStyle = c;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, r * 0.78 * grow, r * 0.62 * grow, a, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = i % 3 === 2 ? '#f49c68' : '#ffcc50';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.52, 0, TAU);
  ctx.fill();
  ctx.restore();
}
