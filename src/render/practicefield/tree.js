// The great blossom tree: its trunk with Kuro's straw rope round it, its boughs (each a ledge), Kuro's roost built in it,
// its crown heaped up out of blossom, and the long strands that hang from it.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { BARK, BLOOM, STRAW, RED, WOOD, HONEY, GRASS, hash, bamboo, lash, plank, bloom, flower, paw } from './paint.js';

// a limb of bark along a line, its strands twisting, lit from the upper left
function limb(P, line, w, seed, { lw = 2 } = {}) {
  const b = poly(ribbon(line, w, { n: 12 }));
  const xs = line.map((p) => p[0]);
  const ys = line.map((p) => p[1]);
  const end = line[line.length - 1];
  const tall = Math.abs(line[0][1] - end[1]) > Math.abs(line[0][0] - end[0]);
  const m = w(0.4) / 2;
  P.add(b, tall
    ? lin(Math.min(...xs) - m, 0, Math.max(...xs) + m, 0, [[0, BARK[0]], [0.34, BARK[1]], [0.72, BARK[2]], [1, BARK[3]]])
    : lin(0, Math.min(...ys) - m, 0, Math.max(...ys) + m, [[0, BARK[0]], [0.35, BARK[1]], [1, BARK[3]]]), true, { lw, lc: BARK[4] });
  const pts = cr(line, false, 14);
  for (let k = 0; k < 9; k++) {
    P.stroke(pts.map((p, i) => {
      const u = i / (pts.length - 1);
      const a = pts[Math.max(0, i - 1)];
      const q = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
      const h = (w(u) / 2) * (-0.9 + k * 0.225 + 0.26 * Math.sin(u * 5 + k * 1.3 + seed));
      return [p[0] - ((q[1] - a[1]) / l) * h, p[1] + ((q[0] - a[0]) / l) * h];
    }), k % 2 ? rgba(BARK[0], 0.34) : rgba(BARK[4], 0.4), k % 2 ? 1.8 : 2.4, { clip: b });
  }
  return b;
}

// The trunk, its foot at (0, 0), up into the crown `h` above.
export const trunkPiece = (h) => piece(`pf:trunk${h}`, [-120, -h - 30, 150, 14], (P) => {
  limb(P, [[-4, -h * 0.62], [-40, -h * 0.74], [-92, -h * 0.9]], (u) => 34 - 18 * u, 3);
  limb(P, [[6, -h * 0.58], [52, -h * 0.74], [112, -h * 0.94]], (u) => 34 - 18 * u, 5);
  const W = (u) => (u < 0.16 ? 108 - 270 * u : 64.8 - 34 * (u - 0.16));
  const t = limb(P, [[0, 8], [-7, -h * 0.2], [5, -h * 0.46], [-3, -h * 0.74], [4, -h]], W, 1, { lw: 2.2 });
  // the roots' shoulders at its foot
  for (const [x, l, s] of [[-40, 40, -1], [38, 44, 1], [-12, 30, -1], [17, 28, 1]]) limb(P, [[x * 0.5, -l], [x * 0.94, -l * 0.36], [x + s * 22, 6]], (u) => 22 - 8 * u, x, { lw: 1.6 });
  // a knot, young leaves out of it
  P.detail(ell(13, -h * 0.5, 8, 11, 0.2), rad(13, -h * 0.5, 11, [[0, BARK[4]], [0.6, BARK[3]], [1, BARK[1]]]), { clip: t, stroke: BARK[4], slw: 1.3 });
  for (const [a, r] of [[-0.5, 9], [-1.2, 10], [-1.9, 8]]) P.detail(ell(13 + Math.cos(a) * r, -h * 0.5 + Math.sin(a) * r, 6, 2.8, a), GRASS[1], { stroke: GRASS[4], slw: 1 });
  // honey paws all the way up it, and one long slide back down
  for (const [x, u, a] of [[-13, 0.1, -0.1], [6, 0.145, 0.14], [-12, 0.36, -0.1], [7, 0.41, 0.1]]) paw(P, x, -h * u, 5.4, a);
  for (const dx of [0, 4, 8]) P.stroke(cr([[17 + dx, -h * 0.385], [18 + dx, -h * 0.34], [16 + dx, -h * 0.302 + dx]], false, 5), rgba(HONEY[2], 0.95), 2.3, { clip: t });
  // Kuro's straw rope round it, its folded papers
  const ry = -h * 0.24;
  const half = 31;
  for (const [c, w] of [[STRAW[4], 12.5], [STRAW[2], 9.8]]) P.stroke(cr([[-half - 5, ry - 4], [-12, ry + 4], [12, ry + 4], [half + 2, ry - 5]], false, 6), c, w);
  for (let k = 0; k < 11; k++) {
    const x = -half + k * 6;
    const y = ry + 4.6 - ((x + 1) / half) ** 2 * 8;
    P.stroke([[x - 2.6, y - 4], [x + 2.6, y + 4]], k % 2 ? STRAW[0] : STRAW[3], 1.7);
  }
  for (const x of [-18, 2, 21]) {
    const y = ry + 8;
    P.add(poly([[x - 3, y], [x + 3, y], [x + 3, y + 6], [x + 6.4, y + 6], [x + 3.4, y + 13], [x + 6, y + 13], [x - 0.6, y + 22], [x - 4, y + 14], [x - 1, y + 14], [x - 4.4, y + 7]]), lin(x - 4, 0, x + 6, 0, [[0, '#ffffff'], [1, '#e8d8ec']]), true, { lw: 1.2, lc: '#8c6c8c' });
  }
}, { out: BARK[4], lw: 2.1 });

// A bough you can stand on: its top at y 0, from x 0 to w; `from`: which end grows out of the trunk (-1 its left end)
export const boughPiece = (w, from, v) => piece(`pf:bough${w},${from},${v}`, [-40, -26, w + 40, 64], (P) => {
  const m = (x) => (from < 0 ? x : w - x);
  limb(P, [[-34, 46], [-12, 30], [w * 0.16, 15], [w * 0.5, 10], [w * 0.8, 9.5], [w + 8, 5]].map(([x, y]) => [m(x), y]), (u) => 27 - 13 * u, v);
  limb(P, [[w * 0.68, 12], [w * 0.8, 24], [w * 0.88, 31]].map(([x, y]) => [m(x), y]), (u) => 9 - 5 * u, v + 3, { lw: 1.6 });
  // moss worn flat along the top, where everybody walks
  const hem = [];
  let x = w + 6;
  let k = 0;
  while (x > 4) {
    const s = 12 + hash(v * 5 + k) * 18;
    const d = 5 + 8 * hash(v + k * 3);
    hem.push([x, 4], [x - s * 0.3, d], [x - s * 0.7, d * 0.94]);
    x -= s;
    k++;
  }
  P.add(poly([...cr([[-6, 3], [4, -0.6], [w * 0.5, -1], [w, -0.4], [w + 8, 4]], false, 6), ...cr([...hem, [-6, 5]], false, 4)]), lin(0, -2, 0, 14, [[0, GRASS[0]], [0.35, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.5, lc: GRASS[4] });
  // blossom at its tip
  const tip = m(w * 0.9);
  bloom(P, [[tip - 12, 36, 15], [tip + 10, 40, 16], [tip, 30, 14]], v * 3, { flowers: 3, dabs: 26, lw: 1.6 });
  flower(P, m(w * 0.3), 10, 5.6, v);
}, { out: BARK[4], lw: 2 });

// Kuro's roost: a deck of planks on two limbs, the post their line runs from, a little house like a nest box
export const roostPiece = (w) => piece(`pf:roost${w}`, [-16, -92, w + 16, 78], (P) => {
  // (braced to the trunk behind it, and tied there)
  bamboo(P, [[40, 8], [142, 66]], 8, 4, { joints: 19 });
  bamboo(P, [[w - 10, 8], [w - 58, 66]], 8, 7, { joints: 17 });
  lash(P, 139, 63, 11, 3, -1, 2);
  lash(P, w - 56, 63, 11, 3, 0.7, 2);
  for (let k = 0; k < 8; k++) plank(P, (k * w) / 8 + 0.6, 0, ((k + 1) * w) / 8 - 0.6, 11 + 2 * hash(k), k + 3);
  P.stroke([[1, 1.4], [w - 1, 1.4]], 'rgba(255,246,216,0.9)', 2);
  bamboo(P, [[-6, 14], [w + 6, 14]], 7, 2, { joints: 34 });
  for (const x of [14, w * 0.5, w - 14]) lash(P, x, 14, 9, 3, Math.PI / 2, 2);
  // the post the line runs from, its arm out over the edge
  bamboo(P, [[36, 4], [36, -62]], 7.6, 5, { joints: 18 });
  bamboo(P, [[46, -50], [10, -47]], 6, 6, { joints: 15 });
  lash(P, 36, -50, 9, 4, 0, 2);
  // the house
  const cx = 136;
  const wall = plank(P, cx - 33, -44, cx + 33, 0.6, 21, { c: ['#f0c08c', '#d09468', '#a46850', '#784848', '#482c38'], lw: 1.8 });
  for (const x of [-22, -11, 11, 22]) P.stroke([[cx + x, -42], [cx + x + 0.6, -2]], 'rgba(96,52,56,0.4)', 1.2, { clip: wall });
  const door = poly(cr([[cx - 15, 0.6], [cx - 16, -18], [cx - 10, -31], [cx, -35], [cx + 10, -31], [cx + 16, -18], [cx + 15, 0.6]], false, 6));
  P.detail(door, lin(0, -35, 0, 0, [[0, '#3c2448'], [1, '#7c4048']]), { stroke: WOOD[4], slw: 1.8 });
  P.glow(door, cx, -8, 20, '#ffc860', 0.8);
  // its cloth: two halves, a feather painted on
  for (const s of [-1, 1]) P.detail(poly(cr([[cx + s * 0.8, -34], [cx + s * 14, -27], [cx + s * 15.6, -14], [cx + s * 8, -12], [cx + s * 1.4, -13.6]], true, 4)), lin(0, -34, 0, -12, [[0, '#5c74c8'], [1, '#3c4c98']]), { clip: door, stroke: '#282c5c', slw: 1.2 });
  P.stroke(cr([[cx - 4, -17], [cx + 1, -23], [cx + 6, -29]], false, 5), '#ffffff', 2.4, { clip: door });
  // straw thatch, thick and shaggy
  const roof = poly(cr([[cx - 46, -36], [cx - 34, -54], [cx - 12, -74], [cx, -80], [cx + 12, -74], [cx + 34, -54], [cx + 46, -36], [cx + 30, -38], [cx + 14, -35], [cx, -38], [cx - 15, -35], [cx - 30, -38]], true, 5));
  P.add(roof, lin(cx - 40, -70, cx + 40, -36, [[0, STRAW[0]], [0.4, STRAW[1]], [1, STRAW[2]]]), true, { lw: 1.9, lc: STRAW[4] });
  for (let k = 0; k < 26; k++) {
    const u = (k / 25) * 2 - 1;
    P.stroke(cr([[cx + u * 8, -76 + Math.abs(u) * 3], [cx + u * 25, -58], [cx + u * 43, -38 - hash(k) * 4]], false, 5), k % 3 ? rgba(STRAW[3], 0.45) : rgba('#fffbe0', 0.7), 1.3, { clip: roof });
  }
  lash(P, cx, -76, 15, 3, 0, 2.4);
  // a cushion by the door
  P.add(poly(cr([[w - 36, 1], [w - 37, -5], [w - 27, -8], [w - 16, -5.4], [w - 16, 1]], true, 5)), lin(0, -8, 0, 0, [[0, '#f08c84'], [1, '#b04058']]), true, { lw: 1.4, lc: RED[3] });
}, { out: WOOD[4], lw: 1.9 });

// The top: a few planks tied into the last fork
export const topPiece = (w) => piece(`pf:top${w}`, [-14, -8, w + 14, 60], (P) => {
  // (one brace, down to the limb that carries it)
  bamboo(P, [[w - 16, 8], [34, 46]], 6.6, 6, { joints: 17 });
  lash(P, 38, 44, 10, 3, 1.1, 2);
  bamboo(P, [[-5, 12], [w + 5, 12]], 6.4, 9, { joints: 30 });
  for (let k = 0; k < 5; k++) plank(P, (k * w) / 5 + 0.6, 0, ((k + 1) * w) / 5 - 0.6, 10 + 2 * hash(k + 9), k + 31);
  P.stroke([[1, 1.4], [w - 1, 1.4]], 'rgba(255,246,216,0.9)', 2);
  for (const x of [16, w - 18]) lash(P, x, 8, 13, 3, Math.PI / 2, 2.2);
}, { out: WOOD[4], lw: 1.8 });

// ---------- The crown ----------
const HEAPS = [
  [[-52, 14, 18], [50, 12, 18], [-36, -8, 22], [34, -12, 23], [-4, -30, 24], [-18, 20, 21], [20, 22, 20], [2, 0, 26]],
  [[-60, 16, 17], [60, 14, 17], [-42, -4, 21], [42, -8, 22], [-16, -24, 23], [18, -26, 22], [-30, 22, 18], [28, 24, 18], [0, 4, 26]],
  [[-32, 10, 17], [32, 12, 16], [-14, -10, 20], [14, -12, 19], [0, 12, 20]],
];
export const heapPiece = (v, dim) => piece(`pf:heap${v}${dim ? 'd' : ''}`, [-82, -62, 84, 58], (P) => bloom(P, HEAPS[v], v * 17 + 3, { dim, flowers: 6, dabs: 170, lw: 2 }), { out: dim ? '#8c3c74' : '#a84880', lw: 2 });
// [from the trunk, over the ground, which heap, its size, dim]: back to front
export const CROWN = [
  [-150, 300, 1, 1.3, 1], [140, 296, 1, 1.3, 1], [-50, 330, 1, 1.5, 1], [60, 340, 1, 1.5, 1], [0, 270, 1, 1.4, 1], [-110, 250, 0, 1.2, 1], [130, 240, 0, 1.2, 1], [20, 390, 0, 1.4, 1],
  [-236, 262, 1, 1.12, 0], [244, 250, 1, 1.12, 0], [-196, 330, 0, 1.25, 0], [206, 326, 0, 1.25, 0], [-122, 392, 1, 1.25, 0], [140, 392, 1, 1.25, 0], [-34, 430, 0, 1.3, 0], [62, 434, 1, 1.15, 0],
  [-286, 218, 2, 1, 0], [296, 208, 2, 1.05, 0],
];
// a long strand of blossom hanging straight down, `n` clusters long: petals all round the stem, fewer and smaller to the tip
export const strandPiece = (n) => piece(`pf:strand${n}`, [-13, -4, 13, n * 11 + 14], (P) => {
  P.stroke(cr([[0, -3], [1, n * 5], [0, n * 11]], false, 6), BARK[2], 1.5);
  for (let k = 0; k < n * 2; k++) {
    const u = k / (n * 2);
    const r = 5.4 - u * 2.9;
    const y = 3 + k * 5.5;
    for (const [a, c] of [[2.5, 2], [0.64, 1], [1.57, 0]]) {
      const t = a + (hash(k * 3 + a) - 0.5) * 0.6;
      P.add(ell(Math.cos(t) * r * 0.8, y + Math.sin(t) * r * 0.5, r * 0.86, r * 0.54, t), c === 2 ? BLOOM[3] : lin(0, y - r, 0, y + r, [[0, BLOOM[c]], [1, BLOOM[c + 1]]]), true, { lw: 1.1, lc: '#a84880' });
    }
  }
  flower(P, 0.6, 4, 5.2, 0.4, 0.5);
  flower(P, -0.6, n * 5.2, 4.4, 1, 0.5);
}, { out: '#a84880', lw: 1.1 });
