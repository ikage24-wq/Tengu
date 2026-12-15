// What stands on the Practice Field, each a thing Kuro tied together out of bamboo, straw and whatever the sea left, and
// what the cubs have done with it: the gates, the dojo gate, the target, the mat, the dummy, the swing, the tower, the jar.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { STRAW, RED, WOOD, HONEY, GRASS, YARD, BLOOM, hash, bamboo, lash, plank, honeyRun, paw, stickWord } from './paint.js';

// ---------- The bamboo gates ----------
// the way through: what you see the place beyond in
export const gatePath = () => poly(cr([[-27, 3], [-29, -30], [-26, -58], [-13, -76], [0, -81], [13, -76], [26, -58], [29, -30], [27, 3]], true, 7));
export const gatePiece = (word) => piece(`pf:gate:${word}`, [-58, -124, 58, 10], (P) => {
  // two bundles of young bamboo a side, bent over till they meet, tied with cord
  for (const s of [-1, 1]) {
    bamboo(P, [[s * 40, 8], [s * 43, -34], [s * 34, -68], [s * 10, -88], [-s * 14, -92]], (u) => 8 - 3 * u, s * 3 + 5, { joints: 19 });
    bamboo(P, [[s * 32, 8], [s * 34, -32], [s * 28, -60], [s * 10, -80], [-s * 6, -84]], (u) => 9 - 3 * u, s * 5 + 9, { joints: 21 });
    for (const y of [-12, -44]) lash(P, s * 37.6, y, 19, 4, s * 0.05, 2.2);
    // leaves still growing out of it
    for (const [x, y, a] of [[43, -50, -0.5], [40, -62, -1.1], [45, -30, 0.3]]) P.add(poly(ribbon([[s * x, y], [s * (x + 8 * Math.cos(a)), y + 8 * Math.sin(a)], [s * (x + 15 * Math.cos(a)), y + 15 * Math.sin(a) + 2]], (u) => 5 * Math.sin(Math.PI * (0.16 + 0.8 * u)), { n: 6 })), a < -1 ? GRASS[1] : GRASS[2], true, { lw: 1.2, lc: GRASS[4] });
  }
  // its board
  const half = word.length * 5.6 + 8;
  plank(P, -half, -110, half, -88, 7, { c: ['#b47c60', '#94604c', '#744440', '#54303c', '#3c2030'], lw: 1.8 });
  stickWord(P, word, 0, -93.4, 12, 3);
  for (const s of [-1, 1]) lash(P, s * (half - 4), -99, 5, 5, Math.PI / 2 * 0, 2);
}, { out: '#3c5834', lw: 1.7 });
export const tasselPiece = () => piece('pf:tassel', [-7, -3, 7, 25], (P) => {
  P.stroke([[0, -2], [0, 6]], RED[2], 1.6);
  P.add(poly(cr([[-2.4, 5], [2.4, 5], [4.8, 21], [2, 19.6], [0, 22], [-2, 19.6], [-4.8, 21]], true, 4)), lin(-4, 0, 5, 0, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), true, { lw: 1.2, lc: RED[3] });
  P.stroke([[-2.6, 7], [2.6, 7]], HONEY[1], 1.8);
}, { lw: 1.2 });
// Dawnlight Beach through the west gate: its sand, its sea, the arch in it
export const beachPeek = () => piece('pf:peek:beach', [-42, -90, 42, 8], (P) => {
  const all = poly([[-42, -90], [42, -90], [42, 10], [-42, 10]]);
  P.detail(all, lin(0, -90, 0, -34, [[0, '#a8c4ee'], [0.6, '#ffd8c4'], [1, '#fff2cc']]));
  P.detail(ell(-14, -52, 8, 8), '#fffbe4');
  P.detail(poly([[-42, -38], [42, -38], [42, 10], [-42, 10]]), lin(0, -38, 0, -8, [[0, '#9cdcdc'], [0.4, '#58c8d0'], [1, '#b4f4e4']]));
  P.detail(poly(cr([[4, -36], [5, -52], [13, -60], [23, -54], [27, -36], [21, -36], [18, -47], [12, -47], [10, -36]], true, 5)), lin(4, 0, 27, 0, [[0, '#dc9c8c'], [1, '#f8c8a8']]));
  P.detail(poly([...cr([[-42, -14], [-16, -12], [10, -17], [42, -13]], false, 6), [42, 10], [-42, 10]]), lin(0, -16, 0, 6, [[0, '#fff8e4'], [1, '#f3cf98']]));
  P.stroke(cr([[-42, -15], [-16, -13], [10, -18], [42, -14]], false, 6), '#ffffff', 2);
}, { lw: 0 });
// Sunny Dock through the east one: its planks running out, its lighthouse
export const dockPeek = () => piece('pf:peek:dock', [-42, -90, 42, 8], (P) => {
  const all = poly([[-42, -90], [42, -90], [42, 10], [-42, 10]]);
  P.detail(all, lin(0, -90, 0, -34, [[0, '#8cccf4'], [0.7, '#d8f4f4'], [1, '#fff8dc']]));
  P.detail(poly([[-42, -36], [42, -36], [42, 10], [-42, 10]]), lin(0, -36, 0, 0, [[0, '#7cd0e0'], [1, '#3c9cc4']]));
  for (let k = 0; k < 8; k++) P.stroke([[-38 + hash(k) * 64, -32 + k * 3], [-30 + hash(k) * 64, -32 + k * 3]], 'rgba(255,255,255,0.7)', 1);
  P.detail(poly([[9, -34], [11.6, -66], [20.4, -66], [23, -34]]), '#fffaf0');
  for (const [a, b] of [[-40, -46], [-54, -60]]) P.detail(poly([[9 + (-34 - a) * 0.08, a], [23 - (-34 - a) * 0.08, a], [23 - (-34 - b) * 0.08, b], [9 + (-34 - b) * 0.08, b]]), '#f08078');
  P.detail(poly([[11.6, -66], [11.6, -73], [20.4, -73], [20.4, -66]]), '#ffe9a0');
  P.detail(poly(cr([[9.6, -73], [16, -81], [22.4, -73]], false, 4)), '#d86068');
  P.detail(poly([[-34, 10], [-12, -24], [0, -24], [26, 10]]), lin(0, -24, 0, 8, [[0, '#e8c098'], [1, '#c48c68']]));
  for (let k = 0; k < 6; k++) P.stroke([[-13 - k * k * 0.75, -22 + k * 5], [1 + k * k * 0.9, -22 + k * 5]], 'rgba(116,68,64,0.6)', 1.2);
}, { lw: 0 });

// ---------- Kuro's dojo gate: driftwood posts, a straw rope, the board ----------
export const dojoPiece = () => piece('pf:dojo', [-66, -118, 66, 10], (P) => {
  for (const s of [-1, 1]) {
    const post = poly(ribbon([[s * 39, 8], [s * 37.4, -40], [s * 35, -98]], (u) => 11 - 2 * u, { n: 8 }));
    P.add(post, lin(s * 37 - 6, 0, s * 37 + 6, 0, [[0, RED[0]], [0.4, RED[1]], [1, RED[2]]]), true, { lw: 1.9, lc: RED[3] });
    P.stroke([[s * 38 - 2.4, 2], [s * 35.4 - 2, -92]], 'rgba(255,220,190,0.5)', 1.6, { clip: post });
    // (paint worn off near the ground)
    P.detail(poly(cr([[s * 39 - 7, 8], [s * 39 - 7, -7], [s * 39 - 2, -11], [s * 39 + 3, -6], [s * 39 + 8, -9], [s * 39 + 8, 8]], true, 4)), '#a46c5c', { clip: post });
  }
  const low = poly(ribbon([[-49, -76], [0, -77.4], [49, -76]], () => 8, { n: 6 }));
  P.add(low, lin(0, -81, 0, -72, [[0, RED[0]], [0.4, RED[1]], [1, RED[2]]]), true, { lw: 1.9, lc: RED[3] });
  const top = poly(cr([[-60, -104], [-30, -100], [0, -99], [30, -100], [60, -104], [57, -92], [30, -89], [0, -88], [-30, -89], [-57, -92]], true, 6));
  P.add(top, lin(0, -104, 0, -88, [[0, '#7c5c7c'], [0.35, '#54405c'], [1, '#38284c']]), true, { lw: 1.9, lc: '#241838' });
  P.stroke(cr([[-56, -101], [-30, -97.4], [0, -96.4], [30, -97.4], [56, -101]], false, 6), 'rgba(220,190,230,0.6)', 1.8);
  // the board between them
  plank(P, -31, -71, 31, -46, 12, { c: ['#b47c60', '#94604c', '#744440', '#54303c', '#3c2030'], lw: 1.8 });
  stickWord(P, 'DOJO', 0, -51.6, 14.5, 5);
  for (const s of [-1, 1]) P.stroke([[s * 22, -78], [s * 22, -68]], STRAW[1], 2.4);
}, { out: RED[3], lw: 1.9 });
export const lanternPiece = () => piece('pf:lantern', [-11, -4, 11, 26], (P) => {
  P.stroke([[0, -3], [0, 3]], WOOD[4], 1.5);
  const b = poly(cr([[-5, 3], [5, 3], [8.4, 11], [5, 20], [-5, 20], [-8.4, 11]], true, 5));
  P.add(b, rad(0, 12, 12, [[0, '#fffbe0'], [0.5, '#ffe0a0'], [1, '#f49c6c']]), true, { lw: 1.5, lc: RED[3] });
  for (const y of [7.4, 11.6, 15.8]) P.stroke(cr([[-8, y - 0.6], [0, y + 1], [8, y - 0.6]], false, 4), 'rgba(190,80,70,0.5)', 0.9, { clip: b });
  P.detail(poly([[-4.6, 1.6], [4.6, 1.6], [4.6, 4], [-4.6, 4]]), RED[3]);
  P.detail(poly([[-4.6, 19], [4.6, 19], [4.6, 21.4], [-4.6, 21.4]]), RED[3]);
}, { lw: 1.5 });

// an arrow stuck in something: its tip in at (0, 0), the rest standing out along -x
export const arrowPiece = (v) => piece(`pf:arrow${v}`, [-30, -7, 4, 7], (P) => {
  P.stroke([[-24, 0], [1, 0]], WOOD[4], 3.6);
  P.stroke([[-24, 0], [1, 0]], WOOD[0], 1.8);
  const c = [['#ffffff', '#ff9c84'], ['#ffe9a0', '#f8ac28'], ['#d8f0ff', '#74a8e0']][v % 3];
  for (const s of [-1, 1]) P.add(poly(cr([[-25, 0], [-27.6, s * 4.4], [-20, s * 4.2], [-15, 0]], true, 4)), c[s > 0 ? 1 : 0], true, { lw: 1.1, lc: WOOD[4] });
}, { out: WOOD[4], lw: 1.1 });
// the target: straw rope coiled flat on three legs, its rings still clean, the board under it
export const targetPiece = () => piece('pf:target', [-44, -82, 44, 10], (P) => {
  for (const l of [[[-8, -52], [-28, 8]], [[8, -52], [28, 8]]]) bamboo(P, l, 6, l[1][0] + 40, { joints: 17 });
  P.add(ell(0, -46, 29, 30), STRAW[2], true, { lw: 2, lc: STRAW[4] });
  const c = [['#fffaf0', 25], ['#78b4e8', 19.5], ['#fffaf0', 14], ['#e8504c', 8.6]];
  P.detail(ell(0, -46, 29, 30), rad(0, -46, 40, [[0, STRAW[0]], [1, STRAW[2]]], -9, -58));
  for (let k = 0; k < 30; k++) {
    const a = (k / 30) * 6.283;
    P.stroke([[Math.cos(a) * 26, -46 + Math.sin(a) * 27], [Math.cos(a + 0.16) * 29, -46 + Math.sin(a + 0.16) * 30]], rgba(STRAW[3], 0.8), 1.3);
  }
  for (const [col, r] of c) P.detail(ell(0, -46, r, r * 1.03), col, { stroke: 'rgba(90,50,60,0.5)', slw: 1.1 });
  P.detail(ell(-8, -56, 10, 6, -0.6), 'rgba(255,255,255,0.3)');
  // the board, hung off its legs
  for (const s of [-1, 1]) P.stroke([[s * 19, -20], [s * 22, -14]], STRAW[1], 2);
  plank(P, -31, -18, 31, 0, 31, { c: ['#b47c60', '#94604c', '#744440', '#54303c', '#3c2030'], lw: 1.7 });
  stickWord(P, 'NO HITS', 0, -4.6, 9.2, 9);
}, { out: STRAW[4], lw: 1.8 });

// the crash mat: straw tied up in sacking, with a dent the shape of somebody in it
export const matPiece = () => piece('pf:mat', [-42, -28, 42, 10], (P) => {
  const b = poly(cr([[-35, 6], [-38, -6], [-34, -17], [-22, -20], [-10, -15], [0, -12], [11, -15], [23, -20], [34, -17], [38, -6], [35, 6]], true, 6));
  P.add(b, lin(0, -20, 0, 6, [[0, STRAW[0]], [0.4, STRAW[1]], [1, STRAW[2]]]), true, { lw: 1.8, lc: STRAW[4] });
  for (let k = 0; k < 34; k++) {
    const x = -34 + hash(k * 3) * 68;
    const y = -15 + hash(k * 7) * 19;
    P.stroke([[x, y], [x + 6 + 5 * hash(k), y - 2 + 4 * hash(k * 5)]], k % 2 ? rgba(STRAW[3], 0.5) : 'rgba(255,252,224,0.8)', 1.1, { clip: b });
  }
  for (const s of [-1, 1]) for (const [c, w] of [[RED[3], 4.6], [RED[1], 2.8]]) P.stroke(cr([[s * 22, -20.4], [s * 24.6, -7], [s * 22, 6]], false, 5), c, w);
  // straws sticking out of it
  for (const [x, y, a] of [[-36, -10, 3.5], [-30, -18, 4.1], [36, -11, -0.4], [29, -19, -1], [4, -12, -1.3], [-5, -12, -1.9]]) P.stroke([[x, y], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], STRAW[2], 1.5);
}, { out: STRAW[4], lw: 1.8 });

// the dummy: a post and crossbar, a sack stuffed with fluff, a pot on its head. Its face is Kuro's best drawing.
export const dummyPiece = () => piece('pf:dummy', [-36, -84, 36, 10], (P) => {
  bamboo(P, [[0, 8], [0, -30]], 8, 3, { joints: 14 });
  bamboo(P, [[-30, -40], [30, -42]], 7, 8, { joints: 16 });
  const b = poly(cr([[-14, -16], [-17, -30], [-14, -47], [0, -51], [14, -47], [17, -30], [14, -16], [0, -13]], true, 6));
  P.add(b, lin(-17, 0, 17, 0, [[0, '#fff0d4'], [0.5, '#e8cca4'], [1, '#bc9478']]), true, { lw: 1.9, lc: WOOD[4] });
  for (let k = 0; k < 7; k++) P.stroke([[-16 + k * 5, -50], [-17 + k * 5.4, -14]], 'rgba(150,106,90,0.28)', 1.1, { clip: b });
  // a patch, stitches, fluff coming out of it
  P.detail(poly(cr([[3, -27], [13, -29], [14, -19], [4, -18]], true, 2)), '#88b4dc', { stroke: '#3c5484', slw: 1.2, clip: b });
  for (const [x, y, r] of [[-11, -22, 5], [-15, -18, 4.4], [-8, -18, 4]]) P.add(ell(x, y, r, r * 0.9), rad(x, y, r * 1.5, [[0, '#fffafc'], [0.6, '#ffc8de'], [1, '#ee8ab8']], x - 1.4, y - 2), true, { lw: 1.2, lc: '#a84c82' });
  lash(P, 0, -40, 20, 3, 0.02, 2.2);
  // the head, the pot on it
  const h = poly(cr([[-12, -52], [-14, -62], [-10, -71], [10, -71], [14, -62], [12, -52], [0, -48.6]], true, 5));
  P.add(h, rad(0, -60, 20, [[0, '#fff4dc'], [0.7, '#f0d4ac'], [1, '#d0a484']], -4, -64), true, { lw: 1.8, lc: WOOD[4] });
  P.stroke([[-8, -62.6], [-3.4, -61]], '#4c2c3c', 1.9);
  P.stroke([[8, -62.6], [3.4, -61]], '#4c2c3c', 1.9);
  P.stroke(cr([[-4, -55.4], [-1.6, -57], [0.8, -55.6], [3.6, -57]], false, 4), '#4c2c3c', 1.6);
  const pot = poly(cr([[-17, -66], [-15, -77], [-8, -82], [8, -82], [15, -77], [17, -66]], false, 5));
  P.add(pot, lin(-17, 0, 17, 0, [[0, '#a8bcd4'], [0.3, '#7890b4'], [1, '#485478']]), true, { lw: 1.9, lc: '#2c3050' });
  P.add(poly(ribbon([[-19, -66], [0, -64.6], [19, -66]], () => 4.4, { n: 5 })), '#90a8c8', true, { lw: 1.5, lc: '#2c3050' });
  P.stroke(cr([[-11, -70], [-10, -76], [-6, -79]], false, 4), 'rgba(255,255,255,0.8)', 2);
  P.add(poly(ribbon([[17, -72], [27, -74], [33, -73]], () => 4, { n: 5 })), '#5c6c94', true, { lw: 1.5, lc: '#2c3050' });
}, { out: WOOD[4], lw: 1.8 });

// the swing's seat and the last of its ropes, `l` long, hung from (0, 0)
export const swingPiece = (l) => piece(`pf:swing${l}`, [-30, -4, 30, l + 12], (P) => {
  for (const s of [-1, 1]) {
    for (const [c, w] of [[STRAW[4], 4.4], [STRAW[1], 2.6]]) P.stroke([[s * 19, -2], [s * 20, l + 2]], c, w);
    for (let y = 5; y < l; y += 5.4) P.stroke([[s * 19.4 - 1.2, y - 1.2], [s * 19.6 + 1.2, y + 1.2]], 'rgba(150,96,50,0.7)', 1);
    for (let k = 0; k < 3; k++) P.add(ell(s * 19.5 + (k % 2 ? 2.6 : -2.6), l * (0.25 + k * 0.16), 3.6, 2, k % 2 ? 0.6 : -0.6), GRASS[1 + (k % 2)], true, { lw: 1, lc: GRASS[4] });
  }
  plank(P, -27, l, 27, l + 7, 4, { lw: 1.7 });
}, { out: WOOD[4], lw: 1.6 });

// ---------- The cubs' tower ----------
// [what, its height]: each drawn standing on (0, 0), piled up by index.js
export const TOWER = [['barrel', 32], ['drum', 23], ['stool', 18], ['pot', 14]];
export const pilePiece = (kind) => piece(`pf:pile:${kind}`, [-30, -40, 30, 8], (P) => {
  if (kind === 'barrel') {
    const b = poly(cr([[-19, 6], [-23, -14], [-19, -32], [19, -32], [23, -14], [19, 6]], true, 5));
    P.add(b, lin(-23, 0, 23, 0, [[0, WOOD[0]], [0.35, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.9, lc: WOOD[4] });
    for (const x of [-12, -4, 5, 13]) P.stroke(cr([[x * 0.9, 6], [x * 1.1, -14], [x * 0.9, -32]], false, 5), rgba(WOOD[3], 0.55), 1.2, { clip: b });
    for (const y of [-26, -4]) P.stroke(cr([[-23, y - 1], [0, y + 1.6], [23, y - 1]], false, 5), '#5c6c8c', 3.6, { clip: b });
    paw(P, 3, -14, 5.4, 0.2);
  } else if (kind === 'drum') {
    const b = poly(cr([[-18, 0], [-21, -11], [-18, -23], [18, -23], [21, -11], [18, 0]], true, 5));
    P.add(b, lin(-21, 0, 21, 0, [[0, RED[0]], [0.4, RED[1]], [1, RED[2]]]), true, { lw: 1.9, lc: RED[3] });
    for (const y of [-20, -3]) for (let k = 0; k < 6; k++) P.detail(ell(-15 + k * 6, y, 1.6, 1.6), HONEY[1], { stroke: RED[3], slw: 0.7 });
    // (three commas chasing each other, as on every drum)
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * 6.283 + 0.4;
      P.detail(ell(Math.cos(a) * 3.2, -11.5 + Math.sin(a) * 3.2, 2.6, 2), '#fff0d4');
      P.stroke(cr([[Math.cos(a) * 3.2, -11.5 + Math.sin(a) * 3.2], [Math.cos(a + 0.8) * 5.4, -11.5 + Math.sin(a + 0.8) * 5.4], [Math.cos(a + 1.5) * 6, -11.5 + Math.sin(a + 1.5) * 6]], false, 4), '#fff0d4', 1.5);
    }
  } else if (kind === 'stool') {
    for (const s of [-1, 1]) bamboo(P, [[s * 12, 0], [s * 9, -13]], 4.6, s + 4, { joints: 8, lw: 1.3 });
    bamboo(P, [[-12, -5], [12, -5]], 3.4, 6, { joints: 9, lw: 1.2 });
    plank(P, -17, -18, 17, -12, 15, { lw: 1.6 });
  } else {
    const b = poly(cr([[-9, 0], [-14, -6], [-11, -13], [11, -13], [14, -6], [9, 0]], true, 5));
    P.add(b, lin(-14, 0, 14, 0, [[0, '#f4a888'], [0.4, '#d87860'], [1, '#984450']]), true, { lw: 1.8, lc: '#54243c' });
    P.add(poly(ribbon([[-13, -13.4], [13, -13.4]], () => 3.8, { n: 3 })), '#e89078', true, { lw: 1.4, lc: '#54243c' });
    honeyRun(P, -10, 10, -14.4, [4, 10, 3, 7]);
  }
}, { lw: 1.8 });

// ---------- The honey jar ----------
// hung by its neck from (0, 0), as big as a cub, running over
export const jarPiece = () => piece('pf:jar', [-34, -8, 34, 66], (P) => {
  for (const [c, w] of [[STRAW[4], 4], [STRAW[1], 2.3]]) for (const s of [-1, 1]) P.stroke([[0, -4], [s * 15, 12]], c, w);
  const b = poly(cr([[-15, 13], [-25, 24], [-27, 40], [-18, 54], [0, 57], [18, 54], [27, 40], [25, 24], [15, 13]], true, 6));
  P.add(b, rad(0, 36, 34, [[0, '#f4b088'], [0.5, '#d88464'], [1, '#98485c']], -9, 24), true, { lw: 2, lc: '#54243c' });
  P.detail(poly(cr([[-28, 46], [0, 50], [28, 46], [28, 60], [-28, 60]], true, 3)), 'rgba(116,48,76,0.35)', { clip: b });
  P.stroke(cr([[-20, 26], [-21.4, 36], [-17, 46]], false, 5), 'rgba(255,240,220,0.75)', 2.6);
  // Kuro's label
  const l = poly([[-20, 27], [20, 25.4], [21, 42.4], [-19.4, 44]]);
  P.add(l, '#fff4d8', true, { lw: 1.3, lc: '#8c5848' });
  // (the word in sticks would never fit a jar: brushed, a bee's worth)
  P.detail(ell(0, 35, 7.4, 5), HONEY[1], { stroke: '#54243c', slw: 1.4 });
  for (const x of [-2.4, 2.2]) P.stroke([[x, 30.6], [x, 39.4]], '#54243c', 2);
  for (const s of [-1, 1]) P.detail(ell(s * 3 - 1, 28.6, 4, 2.6, s * 0.6), 'rgba(255,255,255,0.95)', { stroke: '#54243c', slw: 1 });
  // the mouth, honey over its lip
  P.add(poly(cr([[-17, 14], [-18, 9], [0, 7.4], [18, 9], [17, 14], [0, 16]], true, 4)), lin(0, 7, 0, 16, [[0, '#f8c8a4'], [1, '#c86c58']]), true, { lw: 1.8, lc: '#54243c' });
  honeyRun(P, -15, 16, 9.4, [5, 16, 7, 12, 30, 6]);
}, { out: '#54243c', lw: 1.9 });

// a flag off somebody's boat, on a pole that was an arrow: what the cubs fly over their den
export const flagPiece = () => piece('pf:flag', [-4, -44, 26, 4], (P) => {
  bamboo(P, [[0, 3], [0, -40]], 3.6, 2, { joints: 12, lw: 1.3 });
  const f = poly(cr([[1, -39], [7, -37], [9, -28], [13, -20], [8, -16], [4, -19], [1, -22]], true, 5));
  P.add(f, lin(0, -39, 12, -18, [[0, '#fffaf0'], [1, '#ffd8b4']]), true, { lw: 1.4, lc: WOOD[4] });
  paw(P, 5, -28, 3.6, 0.3);
}, { out: WOOD[4], lw: 1.4 });
// the little target at the very top, and the one arrow that ever hit it
export const hitPiece = () => piece('pf:hit', [-26, -46, 26, 6], (P) => {
  bamboo(P, [[0, 4], [0, -20]], 4.6, 3, { joints: 9, lw: 1.4 });
  P.add(ell(0, -27, 11.5, 12), STRAW[1], true, { lw: 1.7, lc: STRAW[4] });
  for (const [c, r] of [['#fffaf0', 9.6], ['#78b4e8', 7], ['#fffaf0', 4.6], ['#e8504c', 2.8]]) P.detail(ell(0, -27, r, r * 1.04), c, { stroke: 'rgba(90,50,60,0.4)', slw: 0.7 });
}, { out: STRAW[4], lw: 1.6 });

// ---------- The crate from Sunny Dock ----------
// the next honey jar, sent up from the dock packed in straw. The cubs found it first: the lid is off, the jar is gone.
const CLAY = ['#f4b088', '#d88464', '#98485c', '#54243c'];
export const cratePiece = () => piece('pf:crate', [-46, -54, 34, 10], (P) => {
  // the straw it was packed in, heaped over the top
  const s = poly(cr([[-24, -26], [-27, -36], [-19, -41], [-9, -45], [1, -42], [12, -45], [21, -39], [25, -33], [22, -26]], true, 6));
  P.add(s, lin(0, -44, 0, -26, [[0, STRAW[0]], [0.5, STRAW[1]], [1, STRAW[2]]]), true, { lw: 1.6, lc: STRAW[4] });
  for (let k = 0; k < 22; k++) {
    const x = -22 + hash(k * 3.3) * 42;
    const y = -40 + hash(k * 7.1) * 12;
    P.stroke([[x, y], [x + 5 + 4 * hash(k), y - 2 + 5 * hash(k * 5)]], k % 2 ? rgba(STRAW[3], 0.55) : 'rgba(255,252,224,0.85)', 1.1, { clip: s });
  }
  for (const [x, y, a] of [[-24, -36, 3.7], [-12, -44, -2], [8, -43, -1.1], [23, -36, -0.5]]) P.stroke([[x, y], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], STRAW[2], 1.5);
  // the box: three boards between two posts
  for (const [i, y] of [[0, -29], [1, -18.6], [2, -8.2]]) plank(P, -24, y, 24, y + 10.8, 30 + i, { lw: 1.6 });
  P.detail(poly([[-24, -4], [24, -4], [24, 8], [-24, 8]]), 'rgba(96,56,64,0.28)');
  for (const x of [-25, 18]) {
    P.add(poly(cr([[x, 6], [x, -31], [x + 7, -31], [x + 7, 6]], true, 1)), lin(x, 0, x + 7, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
    for (const y of [-25, -13.4, -3]) P.detail(ell(x + 3.5, y, 1.2, 1.2), WOOD[4]);
  }
  // what it says it is, branded on: a bee, and the dock's anchor under it
  P.detail(ell(0, -16, 6.4, 4.3), HONEY[2], { stroke: WOOD[4], slw: 1.4 });
  for (const x of [-1.8, 2]) P.stroke([[x, -19.6], [x, -12.4]], WOOD[4], 1.8);
  for (const s of [-1, 1]) P.detail(ell(s * 2.6 - 0.8, -21.4, 3.4, 2.2, s * 0.6), '#fffaf0', { stroke: WOOD[4], slw: 1 });
  // honey all down one corner, and paws
  honeyRun(P, 4, 21, -30, [7, 15, 5, 22]);
  paw(P, -13, -24, 4.6, -0.3);
  paw(P, -12, -5, 4.2, 0.4);
  // the lid, pulled off and dropped against its side
  P.add(poly(cr([[-40, 6], [-31, -26], [-26.4, -25], [-34.4, 7]], true, 1)), lin(-40, 0, -27, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
  for (const t of [0.24, 0.72]) P.stroke([[-39.4 + t * 9, 3 - t * 32], [-34.6 + t * 8, 4.4 - t * 32]], RED[1], 2.6);
}, { out: WOOD[4], lw: 1.8 });
// the jar that was in it: emptied, on its side, its mouth to the east
export const emptyPiece = () => piece('pf:empty', [-20, -18, 24, 18], (P) => {
  const b = poly(cr([[14, -9], [5, -14], [-7, -13.4], [-15, -7], [-16.4, 0], [-15, 7], [-7, 13.4], [5, 14], [14, 9]], true, 6));
  P.add(b, lin(0, -14, 0, 15, [[0, '#fcc8a0'], [0.5, '#e89c74'], [1, '#b0605c']]), true, { lw: 1.8, lc: CLAY[3] });
  P.stroke(cr([[-11, -8], [-3, -11], [5, -11]], false, 5), 'rgba(255,240,220,0.8)', 2);
  // (Kuro's label, half torn off, the bee on its side with the jar)
  P.add(poly([[-9, -8.6], [5, -9], [5.4, 7], [1, 9.6], [-3, 6.4], [-8.4, 8.8]]), '#fff4d8', true, { lw: 1.2, lc: '#8c5848' });
  P.detail(ell(-1.4, 0, 3.2, 5), HONEY[2], { stroke: CLAY[3], slw: 1.1 });
  for (const q of [-1.8, 1.4]) P.stroke([[-4.2, q], [1.4, q]], CLAY[3], 1.5);
  for (const s of [-1, 1]) P.detail(ell(3.4, s * 2.4, 1.9, 2.9, -s * 0.5), '#ffffff', { stroke: CLAY[3], slw: 0.8 });
  P.add(ell(15, 0, 4.4, 10.4), '#f0a880', true, { lw: 1.7, lc: CLAY[3] });
  P.detail(ell(15.6, 0, 2.8, 7.8), '#4c2438');
}, { out: CLAY[3], lw: 1.8 });

// honey dropped on the ground, shining: the trail they leave
export const dropPiece = (v) => piece(`pf:drop${v}`, [-13, -6, 13, 5], (P) => {
  const w = 5 + v * 1.8;
  P.add(poly(cr([[-w, 0.8], [-w * 0.6, -2.2], [0, -3.2 - v * 0.2], [w * 0.7, -2], [w, 0.8], [w * 0.4, 2.6], [-w * 0.5, 2.4]], true, 5)), lin(0, -3, 0, 3, [[0, HONEY[1]], [1, HONEY[2]]]), true, { lw: 1.2, lc: HONEY[4] });
  P.detail(ell(-w * 0.3, -1.4, w * 0.3, 0.7, -0.1), '#fffbe0');
}, { out: HONEY[4], lw: 1.2 });
export const petalColours = [BLOOM[2], BLOOM[1], '#ff9cc0'];
export const strawColours = [YARD[1], STRAW[1], STRAW[2]];
