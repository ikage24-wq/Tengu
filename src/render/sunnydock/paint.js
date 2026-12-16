// Sunny Dock's own paints: colours, rope, paper pinwheels, washing, and words laid in mooring rope (no font: what
// there is most of on a dock, as the beach's words are shells and the field's are bamboo).
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, TAU, OWN } from '../bossart/kit.js';
import { hash } from '../canopydoor/paint.js';
import { BONES } from '../nibletters.js';
import { plank as plankOf } from '../practicefield/paint.js';

export { hash, at, glow } from '../canopydoor/paint.js';
export const INK = '#4a3450';
export const WOOD = ['#ffe8c0', '#ecc496', '#c8946c', '#a4746a', '#946860'];
export const GREY = ['#f4ecdc', '#d8c8b8', '#ac988c', '#948488', '#8c7c88'];
export const ROPE = ['#fff6d8', '#f4dca4', '#d4a870', '#b48c64'];
export const RED = ['#ff9c88', '#f05c54', '#cc4450', '#b04450'];
export const CREAM = ['#fffef6', '#fff4dc', '#f0dcc8', '#c8a89c'];
export const MINT = ['#d8fcec', '#98e4cc', '#58b8ac', '#449ca0', '#3c8890'];
export const LILAC = ['#f4e8ff', '#ccb8f0', '#9884cc', '#7c6cb4', '#7c6cac'];
export const NAVY = ['#90b4e4', '#5478b8', '#4864a4', '#54689c'];
export const GOLD = ['#fff8c8', '#ffdc6c', '#f4b04c', '#bc7c3c'];
export const LEAF = ['#e0f4a0', '#98d46c', '#50a864', '#3c8c5c', '#4c9468'];
export const FLUFF = ['#fffafc', '#ffe0ee', '#ffb8d6', '#f09cc4', '#d078a4'];

export const plank = (P, x0, y0, x1, y1, seed, o = {}) => plankOf(P, x0, y0, x1, y1, seed, { c: WOOD, ...o });
// a shape with straight sides and rounded corners (a curve through four points bulges and pinches: this doesn't)
export function soft(pts, r = 4, n = 4) {
  const out = [];
  pts.forEach((c, i) => {
    const ends = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]].map((p) => {
      const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1;
      const k = Math.min(r, d / 2) / d;
      return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];
    });
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      out.push([0, 1].map((q) => (1 - t) ** 2 * ends[0][q] + 2 * t * (1 - t) * c[q] + t * t * ends[1][q]));
    }
  });
  return out;
}
// a rope along a line: dark edge, body, light, and its twist
export function rope(P, pts, w = 2.8, o = {}) {
  const l = cr(pts, false, 8);
  P.stroke(l, ROPE[3], w + 1.6, o);
  P.stroke(l, ROPE[1], w, o);
  let run = 0;
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    run += d;
    if (run < w * 1.05) continue;
    run = 0;
    const [dx, dy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    P.stroke([[b[0] - (dx + dy) * w * 0.4, b[1] - (dy - dx) * w * 0.4], [b[0] + (dx + dy) * w * 0.4, b[1] + (dy - dx) * w * 0.4]], rgba(ROPE[2], 0.95), Math.max(0.6, w * 0.24), o);
  }
}
// rope wound round something at (x, y), `w` wide, n turns, lying at angle a
export function wound(P, x, y, w, n = 3, a = 0, t = 2.4) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (const [col, k] of [[ROPE[3], t + 1.5], [ROPE[1], t]]) for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * t * 1.08;
    P.stroke([[x - (w / 2) * c - o * s, y - (w / 2) * s + o * c + 0.6], [x - o * s, y + o * c - 0.6], [x + (w / 2) * c - o * s, y + (w / 2) * s + o * c + 0.6]], col, k);
  }
  P.stroke([[x - (w / 3) * c, y - (w / 3) * s - n * t * 0.34], [x, y - n * t * 0.36]], ROPE[0], t * 0.36);
}

// ---------- Words in rope ----------
// A mooring rope laid out in round letters and tacked down: one even thickness, its lay showing, the foot of each letter
// whipped in red so it can't come undone.
const HAND = { wide: 1.02, gap: 0.15, bounce: 0.03 };
const boneOf = (c) => BONES[c] ?? BONES['?'];
export const ropeWide = (word, size) => ([...word].reduce((s, c) => s + boneOf(c)[0] * HAND.wide + HAND.gap, 0) - HAND.gap) * size;
// (its middle at cx, its feet on y)
export function ropeWord(P, word, cx, y, size, seed = 1, { c = ROPE, whip = RED[1] } = {}) {
  let px = cx - ropeWide(word, size) / 2;
  const laid = [];
  const ends = [];
  [...word].forEach((ch, i) => {
    const [w, ...strokes] = boneOf(ch);
    const r = (hash(seed + i * 3.1) - 0.5) * 2 * HAND.bounce;
    const dy = (hash(seed + i * 5.7) - 0.5) * 2 * HAND.bounce * size;
    const q = ([a, b]) => [px + a * HAND.wide * size - b * size * r, y + dy + (b * 0.9 - 0.05) * size + a * size * r];
    strokes.forEach(([kind, ...pts], k) => {
      const l = pts.map(q);
      laid.push(kind === 'o' ? cr([...l, l[0], l[1]], false, 7).slice(0, -6) : cr(l, false, 8));
      if (k === 0 && kind !== 'o') ends.push(l[0][1] > l.at(-1)[1] ? [l[0], l[1]] : [l.at(-1), l.at(-2)]);
    });
    px += (w * HAND.wide + HAND.gap) * size;
  });
  const t = size * 0.17;
  for (const l of laid) P.stroke(l.map(([a, b]) => [a + t * 0.15, b + t * 0.4]), 'rgba(72,36,60,0.42)', t * 1.5);
  for (const l of laid) P.stroke(l, 'rgba(124,76,64,0.8)', t * 1.34);
  for (const l of laid) P.stroke(l, c[1], t);
  // (the lay of the rope: short slanting lines along it)
  for (const l of laid) {
    let run = t * 0.4;
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 0.01) continue;
      const [dx, dy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
      while (run < d) {
        const [x, z] = [a[0] + dx * run, a[1] + dy * run];
        P.stroke([[x - (dx + dy) * t * 0.3, z - (dy - dx) * t * 0.3], [x + (dx + dy) * t * 0.3, z + (dy - dx) * t * 0.3]], rgba(c[2], 0.75), Math.max(0.45, t * 0.2));
        run += t * 0.86;
      }
      run -= d;
    }
  }
  for (const l of laid) P.stroke(l.map(([a, b]) => [a - t * 0.14, b - t * 0.2]), rgba(c[0], 0.75), t * 0.26);
  for (const [a, b] of ends) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    P.stroke([a, [a[0] + ((b[0] - a[0]) / d) * t * 0.7, a[1] + ((b[1] - a[1]) / d) * t * 0.7]], whip, t * 1.04);
  }
}

// ---------- Pinwheels ----------
// folded paper, pinned in the middle: five sails, red and cream, each curling over itself. Drawn round (0, 0).
const PAPER = [[RED, CREAM], [CREAM, RED], [RED, GOLD]];
export const wheelPiece = (v) => piece(`sd:wheel${v}`, [-18, -18, 18, 18], (P) => {
  const n = 6;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    const C = PAPER[v][k % 2];
    const q = (r, t) => [Math.cos(a + t) * r, Math.sin(a + t) * r];
    const b = poly([[0, 0], ...cr([q(9, -0.1), q(16, 0.12), q(15.4, 0.5), q(11, 0.86)], false, 5), q(5, 0.95)]);
    P.add(b, lin(...q(3, 0.9), ...q(15, 0.1), [[0, C[2]], [0.4, C[1]], [1, C[0]]]), true, { lw: 1.4 });
    P.detail(poly([[0, 0], ...cr([q(11, 0.86), q(9.4, 0.5), q(8, 0.2)], false, 4)]), rgba(C[2], 0.55), { clip: b });
  }
  P.add(ell(0, 0, 3, 3), rad(0, 0, 3.4, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]], -1, -1), true, { lw: 1.3 });
}, { out: OWN, lw: 1.5 });
export const stickPiece = (h) => piece(`sd:stick${h}`, [-9, -h - 4, 9, 8], (P) => {
  P.add(poly(ribbon([[0, 5], [0.6, -h * 0.5], [0, -h]], () => 3, { n: 5 })), lin(-2, 0, 2, 0, [[0, CREAM[0]], [1, WOOD[1]]]), true, { lw: 1.4 });
  // (stripes of red paper up it, and the knot that holds it to the rail)
  for (let y = -10; y > -h + 12; y -= 10) P.stroke([[-1.2, y], [1.4, y - 3]], RED[1], 1.7);
}, { out: OWN, lw: 1.4 });

// ---------- Washing ----------
// hung by its pegs from (0, 0)
const pegs = (P, xs) => xs.forEach((x) => P.add(poly([[x - 1.2, -3.4], [x + 1.2, -3.4], [x + 1.6, 3], [x - 1.6, 3]]), GOLD[1], true, { lw: 0.9 }));
export const washPiece = (v) => piece(`sd:wash${v}`, [-24, -6, 24, 52], (P) => {
  const cloth = (pts, C, n = 5) => {
    const b = poly(cr(pts, true, n));
    P.add(b, lin(-14, 0, 14, 20, [[0, C[0]], [0.55, C[1]], [1, C[2]]]), true, { lw: 1.5 });
    return b;
  };
  if (v === 0) {
    // a sailor's striped shirt, upside down by its tails
    const b = cloth([[-11, 0], [0, 1.6], [11, 0], [11, 18], [20, 30], [16, 35], [10, 28], [6, 30], [0, 28], [-6, 30], [-10, 28], [-16, 35], [-20, 30], [-11, 18]], CREAM);
    for (let y = 5; y < 36; y += 6) P.stroke(cr([[-22, y - 0.6], [0, y + 1], [22, y - 0.6]], false, 4), NAVY[1], 2.5, { clip: b });
    pegs(P, [-9, 9]);
  } else if (v === 1) {
    // a pair of very large long johns
    const b = cloth([[-13, 0], [0, 1.4], [13, 0], [14, 14], [12, 34], [13, 42], [4, 43], [3, 32], [1, 17], [-1, 17], [-3, 32], [-4, 43], [-13, 42], [-12, 34], [-14, 14]], RED);
    for (const x of [-8.4, 8.4]) P.stroke([[x - 4, 39], [x + 4, 39.6]], RED[0], 2.6, { clip: b });
    for (const y of [5, 10, 15]) P.detail(ell(0, y, 1.1, 1.1), CREAM[0]);
    P.detail(poly(cr([[-9, 6], [-3, 6.4], [-3, 13], [-9, 13]], true, 3)), '#fff0b0', { stroke: RED[3], slw: 0.9 });
    pegs(P, [-11, 0, 11]);
  } else if (v === 2) {
    // socks: two that don't match
    for (const [x, C, s] of [[-6, MINT, 1], [8, GOLD, -1]]) {
      const b = poly(cr([[x - 4, 0], [x + 4, 0], [x + 4, 13], [x + 4 + (s > 0 ? 7 : 0), 18], [x + 4 + (s > 0 ? 6 : -1), 22], [x - 3 - (s > 0 ? 0 : 7), 22], [x - 4 - (s > 0 ? 0 : 6), 17], [x - 4, 13]], true, 4));
      P.add(b, lin(x - 5, 0, x + 6, 0, [[0, C[0]], [1, C[1]]]), true, { lw: 1.4 });
      for (const y of [3, 7]) P.stroke([[x - 5, y], [x + 5, y]], C[2], 1.6, { clip: b });
    }
    pegs(P, [-6, 8]);
  } else if (v === 3) {
    // a sheet with a patch, sagging in the middle
    const b = cloth([[-20, 0], [0, 2.4], [20, 0], [19.4, 20], [20, 33], [8, 35.6], [-8, 34], [-20, 34], [-19.4, 18]], [...LILAC.slice(0, 3), LILAC[3]]);
    for (const x of [-11, -2, 9]) P.stroke(cr([[x, 2], [x + 2, 18], [x - 1, 34]], false, 5), rgba(LILAC[2], 0.4), 1.8, { clip: b });
    P.detail(poly([[4, 12], [14, 13], [13, 23], [4, 22]]), '#ffd8e4', { clip: b, stroke: LILAC[3], slw: 1 });
    pegs(P, [-17, 0, 17]);
  } else {
    // a sea-green dress, two cream bands round its hem
    const b = cloth([[-7, 0], [-3, 4], [3, 4], [7, 0], [8, 12], [15, 34], [0, 37], [-15, 34], [-8, 12]], MINT);
    for (const y of [26, 31]) P.stroke(cr([[-18, y - 0.6], [0, y + 1.2], [18, y - 0.6]], false, 4), CREAM[0], y > 28 ? 2.6 : 1.4, { clip: b });
    P.stroke(cr([[-9, 12], [0, 14], [9, 12]], false, 4), MINT[3], 2, { clip: b });
    pegs(P, [-6, 6]);
  }
}, { out: OWN, lw: 1.5 });
