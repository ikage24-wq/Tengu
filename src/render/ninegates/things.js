// The things along the Fox Shrine Path: the pilgrims' board, the signpost that fibs, the exchange and whoever's behind its
// counter, the purses, the stone foxes, and the doors: paintings hung on a frame, that you walk into.
import { TAU, piece, poly, ell, cr, ribbon, lin, rgba, mixHex, hash, rect, soft, O, INK, VERM, GOLD, PAPER, STONE, MAPLE, GINKGO, BARK, STRAW, FUR, word, wordWidth, stroke, moss, momiji } from './paint.js';

export const WOOD = ['#f8d8ac', '#d8a678', '#b07c5c', '#86584c', '#5c3c40', '#3a262e'];
export const plank = (P, x, y, w, h) => {
  const s = P.add(soft(x, y, w, h, 2), lin(0, y, 0, y + h, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.1 });
  if (h > 7) for (let k = 0; k < 3; k++) { const q = y + h * (0.3 + 0.24 * k); P.stroke([[x + 3 + w * 0.2 * hash(k + x), q], [x + w - 3 - w * 0.2 * hash(k * 3 + x), q + 0.5]], rgba(WOOD[4], 0.4), 1, { clip: s }); }
  P.stroke([[x + 2, y + 1.7], [x + w - 2, y + 1.7]], rgba(WOOD[0], 0.85), 1.4, { clip: s });
  return s;
};
export const stud = (P, x, y, w, h) => {
  const s = P.add(rect(x, y, w, h), lin(x, 0, x + w, 0, [[0, WOOD[2]], [0.3, WOOD[1]], [1, WOOD[4]]]), true, { lw: 2.1 });
  P.stroke([[x + w * 0.34, y + 3], [x + w * 0.34, y + h - 3]], rgba(WOOD[0], 0.6), 1.3, { clip: s });
  return s;
};
// a sheet of old paper: its edges a bit eaten, its corners a bit brown
export function sheet(P, x, y, w, h, seed = 1) {
  const e = (a, b, n, f) => Array.from({ length: n }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u + f * 1.3 * (hash(seed + i * 3) - 0.5), a[1] + (b[1] - a[1]) * u + (1 - f) * 1.3 * (hash(seed * 2 + i) - 0.5)]; });
  const s = P.add(poly([...e([x, y], [x + w, y], 8, 0), ...e([x + w, y], [x + w, y + h], 5, 1), ...e([x + w, y + h], [x, y + h], 8, 0), ...e([x, y + h], [x, y], 5, 1)]), lin(0, y, 0, y + h, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 1.9 });
  for (const [a, b] of [[x, y], [x + w, y + h], [x, y + h]]) P.detail(ell(a, b, w * 0.2, h * 0.24), rgba(PAPER[3], 0.6), { clip: s, blur: 2.4 });
  return s;
}

// ---------- the board at the foot of the hill ----------
export const board = () => piece('shrine:board', [-64, -146, 64, 8], (P) => {
  for (const x of [-40, 34]) stud(P, x, -118, 7, 121);
  // its little roof
  const r = P.add(poly(cr([[-58, -116], [-50, -124], [-26, -134], [0, -137], [26, -134], [50, -124], [58, -116], [0, -121]], true, 5)), lin(0, -138, 0, -116, [[0, '#7c9c94'], [1, '#3c5c60']]), true, { lw: 2.3 });
  for (let k = -5; k <= 5; k++) P.stroke([[k * 5, -137 + Math.abs(k) * 0.5], [k * 10, -117]], rgba('#24404a', 0.5), 1.4, { clip: r });
  P.stroke(cr([[-50, -122], [-26, -132], [0, -135], [26, -132], [50, -122]], false, 5), rgba('#cfe4d4', 0.8), 1.6, { clip: r });
  plank(P, -50, -115, 100, 70);
  const s = sheet(P, -46, -111, 92, 60, 4);
  word(P, 'NINE GATES', 0, -90, 11.4, { seed: 3, clip: s });
  word(P, 'NINE TAILS', 0, -66, 11.4, { seed: 8, clip: s, c: VERM[3] });
  stroke(P, [[-34, -59], [0, -57], [35, -60]], 2.6, INK, 6, { sweep: true, clip: s });
  plank(P, -44, -42, 88, 5);
  for (const x of [-40, 34]) moss(P, [[x - 3, 0], [x + 4, -3], [x + 11, 0]], { r: 3.2, seed: x });
}, O);
// wishes hung under it
export const tag = (k) => piece(`shrine:tag${k}`, [-10, -3, 10, 24], (P) => {
  P.stroke([[0, -2], [0, 5]], VERM[3], 1.6);
  const s = P.add(poly([[-7.4, 8], [0, 4], [7.4, 8], [7.4, 20], [-7.4, 20]]), lin(0, 4, 0, 20, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lw: 1.7 });
  if (k === 0) P.detail(momiji(0, 15, 5), VERM[2], { clip: s });
  else if (k === 1) for (const y of [11, 14, 17]) P.stroke([[-4.4, y], [4 - (y % 3), y]], INK, 1.2, { clip: s });
  else {
    P.stroke(cr([[-3.6, 12], [0, 17], [3.6, 12]], false, 4), INK, 1.4, { clip: s });
    P.stroke([[-4, 9.6], [-3, 12]], INK, 1.2, { clip: s });
    P.stroke([[4, 9.6], [3, 12]], INK, 1.2, { clip: s });
  }
}, O);

// ---------- the signpost ----------
export const signpost = () => piece('shrine:signpost', [-14, -100, 14, 8], (P) => {
  stud(P, -4, -92, 8, 95);
  P.add(poly(cr([[-7, -91], [0, -98], [7, -91]], true, 3)), '#5c7c7c', true, { lw: 1.9 });
  moss(P, [[-6, 0], [0, -3], [7, 0]], { r: 3.4, seed: 2 });
}, O);
export const arrow = (d) => piece(`shrine:arrow${d}`, [-48, -22, 48, 22], (P) => {
  const X = (x) => x * d;
  const s = P.add(poly([[X(-38), -14], [X(24), -13], [X(26), -18], [X(43), 0], [X(26), 18], [X(24), 13], [X(-38), 14], [X(-34), 0]]), lin(0, -16, 0, 16, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.3 });
  for (const y of [-7, 4]) P.stroke([[-34, y], [34, y + 1]], rgba(WOOD[3], 0.4), 1.1, { clip: s });
  word(P, 'SHRINE', X(-3), 5, 11, { seed: 12, clip: s, paper: WOOD[1] });
}, O);

// ---------- the exchange ----------
export const EX = { scale: [-44, -42], paw: 12 };
export const exchange = (h, w) => piece(`shrine:exchange:${h}:${w}`, [-w / 2 - 22, -h - 12, w / 2 + 22, 8], (P) => {
  const r = w / 2;
  // inside: drawers to the ceiling, a leaf on every one
  const back = P.add(rect(-66, -h + 18, 132, h - 18), lin(0, -h, 0, 0, [[0, '#3c2636'], [1, '#6c4244']]), true, { lw: 2.2 });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
    const [x, y] = [-60 + i * 20.4, -h + 52 + j * 18];
    P.add(soft(x, y, 18, 15, 2), lin(0, y, 0, y + 15, [[0, '#8c5c54'], [1, '#64404a']]), true, { lw: 1.4, lc: '#2c1a28', clip: back });
    P.detail(momiji(x + 9, y + 10, 4.4, 0.2 * (i % 3)), [GINKGO[2], MAPLE[1], MAPLE[2]][(i + j) % 3], { clip: back });
  }
  for (const x of [-72, 62]) stud(P, x, -h + 10, 10, h - 7);
  // the roof: a good thick thatch, trimmed level
  const t = P.add(poly(cr([[-r - 4, -h + 2], [-r + 8, -h - 0.4], [r - 8, -h - 0.4], [r + 4, -h + 2], [r + 13, -h + 15], [r + 8, -h + 20], [0, -h + 15], [-r - 8, -h + 20], [-r - 13, -h + 15]], true, 4)), lin(0, -h, 0, -h + 20, [[0, STRAW[1]], [0.5, STRAW[2]], [1, STRAW[4]]]), true, { lw: 2.5 });
  P.detail(rect(-r, -h - 1, w, 3.6), STRAW[0], { clip: t });
  for (let x = -r - 8; x < r + 8; x += 5) P.stroke([[x, -h + 4], [x + (x / r) * 5, -h + 18]], rgba(STRAW[4], 0.55), 1.2, { clip: t });
  for (const x of [-r * 0.6, 0, r * 0.6]) P.stroke([[x - 2, -h], [x + (x / r) * 4, -h + 17]], VERM[3], 2.4, { clip: t });
  // what it's worth: one coin is one leaf
  plank(P, -59, -h + 11, 118, 33);
  const s = sheet(P, -55, -h + 14, 110, 27, 9);
  const y = -h + 36;
  word(P, '1', -41, y, 17, { seed: 2, clip: s, w: 0.22 });
  P.add(ell(-23, y - 8, 8.4, 8.4), lin(0, y - 16, 0, y, [[0, GOLD[0]], [0.5, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1.8 });
  P.stroke(cr(Array.from({ length: 10 }, (_, k) => [-23 + Math.cos((k / 10) * TAU) * 5.4, y - 8 + Math.sin((k / 10) * TAU) * 5.4]), true, 3), rgba(GOLD[4], 0.7), 1.1);
  for (const q of [-11.4, -5]) stroke(P, [[-6, y + q], [9, y + q - 0.8]], 3, INK, q, { clip: s });
  word(P, '1', 21, y, 17, { seed: 5, clip: s, w: 0.22 });
  P.add(momiji(39, y - 5, 10.4, 0.1), lin(0, y - 16, 0, y, [[0, MAPLE[1]], [1, MAPLE[2]]]), true, { lw: 1.7 });
}, O);
export const counter = () => piece('shrine:counter', [-86, -66, 86, 8], (P) => {
  const b = P.add(rect(-72, -36, 144, 39), lin(0, -36, 0, 3, [[0, VERM[2]], [1, VERM[4]]]), true, { lw: 2.3 });
  for (let k = 0; k < 6; k++) { const x = -72 + k * 24; P.stroke([[x, -34], [x, 2]], rgba(VERM[5], 0.6), 1.6, { clip: b }); P.stroke([[x + 2, -34], [x + 2, 2]], rgba(VERM[0], 0.35), 1.2, { clip: b }); }
  word(P, 'HONEST', 0, -9, 15, { c: PAPER[1], seed: 21, clip: b, paper: VERM[3] });
  plank(P, -78, -42, 156, 8);
  // a pile that's been stamped already
  for (let k = 0; k < 9; k++) P.add(momiji(46 + 13 * (hash(k) - 0.5), -43 - k * 1.9, 6, TAU * hash(k * 3)), [MAPLE[1], MAPLE[2], GINKGO[2]][k % 3], true, { lw: 1.3 });
}, O);
export const noren = (k) => piece(`shrine:noren${k}`, [-15, -3, 15, 32], (P) => {
  const s = P.add(poly([[-12, 0], [12, 0], [12.6, 17], [4, 19], [-12.6, 17]]), lin(0, 0, 0, 19, [[0, VERM[3]], [1, VERM[2]]]), true, { lw: 1.9 });
  P.stroke([[-4, 2], [-5, 17]], rgba(VERM[4], 0.5), 2.4, { clip: s });
  if (k === 1) P.detail(momiji(0, 12, 6), PAPER[1], { clip: s });
}, O);
// what can be seen of who's working there: two ears over the counter, two paws on it, and a stamp
export const ears = () => piece('shrine:ears', [-26, -30, 26, 12], (P) => {
  for (const s of [-1, 1]) {
    const b = P.add(poly(cr([[s * 4, 4], [s * 8, -10], [s * 17, -24], [s * 20.4, -8], [s * 20, 5]], true, 4)), lin(0, -26, 0, 4, [[0, '#5c3038'], [0.3, FUR[3]], [1, FUR[2]]]), true, { lw: 2.1 });
    P.detail(poly(cr([[s * 9, 2], [s * 12, -8], [s * 16, -17], [s * 18, -5], [s * 17, 3]], true, 4)), '#ffe8d0', { clip: b });
  }
  P.add(poly(cr([[-21, 10], [-19, -2], [0, -8], [19, -2], [21, 10]], true, 5)), lin(0, -8, 0, 10, [[0, FUR[1]], [1, FUR[2]]]), true, { lw: 2.1 });
  P.detail(rect(-19, 4, 38, 6), FUR[2]);
}, O);
export const paw = () => piece('shrine:paw', [-9, -8, 9, 12], (P) => {
  const b = P.add(poly(cr([[-6, 9], [-6.6, 1], [-4, -5], [4, -5], [6.6, 1], [6, 9]], true, 4)), lin(0, -5, 0, 9, [[0, FUR[1]], [0.5, FUR[2]], [0.56, '#5c3440'], [1, '#48283a']]), true, { lw: 1.9 });
  for (const x of [-2, 2]) P.stroke([[x, 5.4], [x, 9]], '#2c1828', 1.1, { clip: b });
}, O);
export const stamp = () => piece('shrine:stamp', [-8, -18, 8, 4], (P) => {
  P.add(soft(-2.6, -16, 5.2, 10, 2.4), lin(-3, 0, 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.7 });
  P.add(soft(-5.4, -7, 10.8, 5, 1.4), WOOD[2], true, { lw: 1.7 });
  P.detail(rect(-4.6, -2.6, 9.2, 2.6), VERM[2]);
}, O);
export const scales = () => piece('shrine:scales', [-6, -28, 6, 3], (P) => {
  P.stroke([[0, 0], [0, -25]], INK, 4.4);
  P.stroke([[0, 0], [0, -25]], GOLD[2], 2);
  P.add(ell(0, -25, 2.8, 2.8), GOLD[1], true, { lw: 1.6 });
  P.add(soft(-4.6, -2, 9.2, 3, 1), GOLD[3], true, { lw: 1.6 });
}, O);

// ---------- the purses ----------
export const rack = () => piece('shrine:rack', [-40, -108, 40, 8], (P) => {
  for (const s of [-1, 1]) {
    const b = P.add(poly(ribbon([[s * 29, 3], [s * 27, -36], [s * 25, -70]], () => 6.4, { n: 5 })), lin(0, -70, 0, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 2.1 });
    P.stroke([[s * 28 - 1.4, -2], [s * 25 - 1.4, -66]], rgba(BARK[0], 0.7), 1.3, { clip: b });
  }
  P.add(poly(ribbon([[-34, -69], [0, -67], [34, -70]], () => 6, { n: 5 })), lin(0, -72, 0, -64, [[0, BARK[0]], [1, BARK[2]]]), true, { lw: 2.1 });
  for (const s of [-1, 1]) for (const d of [-2.4, 0.4, 3.2]) P.stroke([[s * 25 - 4.4, -70 + d], [s * 25 + 4.4, -67 + d]], STRAW[2], 1.7);
  for (const x of [-18, 18]) P.stroke([[x, -70], [x, -78]], INK, 1.6);
  plank(P, -33, -101, 66, 24);
  const s = sheet(P, -30, -98.4, 60, 18.6, 14);
  word(P, 'FOUND!', 0, -83.6, 11.4, { seed: 17, clip: s });
  for (const x of [-31, 28]) moss(P, [[x - 4, 0], [x + 3, -2]], { r: 3, seed: x });
}, O);
const PURSE = [['#f4a0b0', '#c85c80'], ['#8cc4cc', '#447c98'], ['#f0cc74', '#bc8440'], ['#b8a4e4', '#6c5ca8'], ['#9ccc94', '#4c8468']];
export const PURSES = [[-21, 0], [-10.6, 8], [0.4, 2], [11.4, 10], [21.6, 3]];
export const purse = (k) => piece(`shrine:purse${k}`, [-11, -4, 11, 30], (P) => {
  const [a, b] = PURSE[k];
  P.stroke([[0, -3], [0, 8]], INK, 1.6);
  const s = P.add(poly(cr([[-3.6, 9], [3.6, 9], [7.6, 17], [6.4, 25], [0, 27], [-6.4, 25], [-7.6, 17]], true, 4)), lin(-6, 8, 6, 26, [[0, a], [1, b]]), true, { lw: 1.9 });
  P.detail(ell(-3, 15, 1.8, 3, 0.4), rgba('#ffffff', 0.55), { clip: s });
  P.stroke([[-4.4, 10.4], [4.4, 10.4]], GOLD[2], 2);
  for (const d of [-1, 1]) P.add(poly(cr([[0, 9], [d * 5, 5], [d * 6, 9]], true, 3)), a, true, { lw: 1.4 });
  if (k % 2 === 0) P.add(momiji(0, 8, 6, k - 1), MAPLE[1 + (k % 3)], true, { lw: 1.4 });
}, O);

// ---------- the stone foxes ----------
export const foxbody = (k) => piece(`shrine:foxbody${k}`, [-32, -78, 32, 8], (P) => {
  const C = STONE;
  const base = P.add(poly([[-19, -19], [19, -19], [20, 3], [-20, 3]]), lin(-22, 0, 22, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, { lw: 2.3 });
  P.add(soft(-21, -23, 42, 7, 2), lin(0, -23, 0, -16, [[0, C[0]], [1, C[3]]]), true, { lw: 2.2 });
  for (const [x, y] of [[-10, -8], [8, -4]]) P.stroke(cr([[x, y], [x + 4, y + 4], [x + 3, y + 9]], false, 3), rgba(C[4], 0.7), 1.2, { clip: base });
  // sitting up straight, tail up its back
  const t = P.add(poly(ribbon([[10, -24], [21, -30], [24, -46], [17, -60], [21, -70]], (u) => 5 + 12 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.06)), { n: 7 })), lin(0, -70, 0, -24, [[0, C[0]], [0.5, C[2]], [1, C[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[14, -28], [25, -40], [21, -58]], false, 6), rgba(C[4], 0.5), 2, { clip: t });
  const b = P.add(poly(cr([[-12, -23], [-13, -34], [-10, -48], [-3, -55], [5, -52], [12, -42], [16, -30], [15, -23]], true, 5)), lin(-12, 0, 16, 0, [[0, C[0]], [0.4, C[1]], [1, C[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[4, -24], [3, -33], [9, -38], [14, -33]], false, 5), rgba(C[4], 0.65), 1.5, { clip: b });
  P.stroke([[-6, -23], [-6, -34]], rgba(C[4], 0.65), 1.4, { clip: b });
  const bib = P.add(poly(cr([[-12, -50], [2, -52], [5, -44], [-3, -37], [-12, -40]], true, 4)), lin(0, -52, 0, -38, [[0, VERM[1]], [1, VERM[3]]]), true, { lw: 1.9 });
  P.stroke(cr([[-11, -42], [-4, -39.6], [3, -44]], false, 4), PAPER[1], 1.3, { clip: bib });
  moss(P, [[k ? 6 : -18, -23], [k ? 13 : -11, -25], [k ? 19 : -5, -23]], { r: 3, seed: k + 2 });
}, O);
// its head, looking along the path (0) or at you (1); `on`: awake, and pleased about it
export const foxhead = (v, on) => piece(`shrine:foxhead${v}:${on ? 1 : 0}`, [-22, -28, 22, 14], (P) => {
  const C = STONE;
  const eye = (x, y) => (on ? P.stroke(cr([[x - 2.6, y + 1], [x, y - 1.4], [x + 2.6, y + 1]], false, 4), VERM[3], 1.8) : P.stroke(cr([[x - 2.6, y - 0.6], [x, y + 1], [x + 2.6, y - 0.6]], false, 4), C[5], 1.5));
  const ear = (x, w, l) => {
    const e = P.add(poly(cr([[x - w, -7], [x + l * 0.2, -22], [x + w, -7]], true, 4)), lin(0, -23, 0, -6, [[0, C[1]], [1, C[2]]]), true, { lw: 2.1 });
    P.detail(poly(cr([[x - w * 0.4, -8], [x + l * 0.2, -17], [x + w * 0.5, -8]], true, 4)), VERM[2], { clip: e });
  };
  if (v) {
    ear(-8.6, 5, -4);
    ear(8.6, 5, 4);
    const h = P.add(poly(cr([[-12.6, -5], [-6, -11], [6, -11], [12.6, -5], [10, 4], [4, 9], [0, 10.4], [-4, 9], [-10, 4]], true, 4)), lin(0, -11, 0, 10, [[0, C[0]], [0.6, C[1]], [1, C[2]]]), true, { lw: 2.2 });
    eye(-5.6, -0.6);
    eye(5.6, -0.6);
    P.detail(ell(0, 6, 1.9, 1.4), C[5], { clip: h });
    for (const s of [-1, 1]) P.detail(ell(s * 8, 4, 2.4, 1.4), rgba(VERM[1], on ? 0.8 : 0.4), { clip: h });
  } else {
    ear(2, 5, 5);
    ear(8.6, 4, 5);
    const h = P.add(poly(cr([[12, -4], [5, -11], [-4, -8], [-9, -2], [-18, 3.4], [-17, 6.4], [-8, 8.6], [3, 9], [11, 5]], true, 4)), lin(0, -11, 0, 9, [[0, C[0]], [0.6, C[1]], [1, C[2]]]), true, { lw: 2.2 });
    eye(-3.4, -0.6);
    P.detail(ell(-17, 3.8, 1.9, 1.6), C[5]);
    P.stroke(cr([[-14, 6.4], [-8, 6], [-5, 3.6]], false, 4), rgba(C[5], 0.8), 1.2, { clip: h });
    P.detail(ell(0.6, 4, 2.6, 1.5), rgba(VERM[1], on ? 0.8 : 0.4), { clip: h });
  }
}, O);

// ---------- up on the shrine's roof ----------
export const cups = () => piece('shrine:cups', [-24, -22, 24, 6], (P) => {
  const t = P.add(soft(-18, -4, 36, 5.4, 1.6), lin(0, -4, 0, 2, [[0, VERM[2]], [1, VERM[4]]]), true, { lw: 2 });
  P.stroke([[-16, -2.8], [16, -2.8]], VERM[0], 1.2, { clip: t });
  for (const [x, c] of [[-10, '#8cb8b0'], [0.6, '#e8b0a0']]) {
    const b = P.add(poly(cr([[x - 4.4, -12], [x + 4.4, -12], [x + 3.6, -4], [x - 3.6, -4]], true, 2)), lin(x - 4, 0, x + 4, 0, [[0, '#ffffff'], [0.4, c], [1, mixHex(c, INK, 0.4)]]), true, { lw: 1.8 });
    P.detail(ell(x, -11.4, 3.6, 1.2), '#7c9444', { clip: b });
  }
  P.stroke([[8, -3], [17, -17]], STRAW[4], 1.6);
  ['#f8b8c0', '#ffffff', '#b4d08c'].forEach((c, k) => P.add(ell(10.4 + k * 2.6, -7 - k * 4, 2.9, 2.9), c, true, { lw: 1.5 }));
}, O);

// ---------- the doors ----------
// A painting on a frame, as tall as a door, hung so its foot's on the floor; its name on a banner over it.
export const WAY_UP = 136;
const PIC = [38, 104];
const VIEW = {
  // the castle in its sunset, and its bell
  ruins: (P, c) => {
    P.detail(rect(-40, -106, 80, 110), lin(0, -106, 0, 0, [[0, '#7c7cb4'], [0.45, '#eeaaa4'], [0.75, '#ffd8a0'], [1, '#e8a884']]), { clip: c });
    P.detail(ell(6, -52, 13, 13), '#fff4cc', { clip: c });
    stroke(P, [[-40, -40], [-14, -48], [14, -38], [40, -46]], 20, '#b87c8c', 3, { clip: c, dry: 0 });
    for (const [x, w, h] of [[-30, 13, 52], [-14, 10, 34], [22, 17, 60]]) {
      P.detail(poly([[x - w / 2, 4], [x - w / 2, -h], [x - w / 4, -h + 4], [x, -h - 2], [x + w / 4, -h + 3], [x + w / 2, -h], [x + w / 2, 4]]), lin(x - w / 2, 0, x + w / 2, 0, [[0, '#f0bc94'], [1, '#a86c74']]), { clip: c });
      P.detail(rect(x - 2, -h + 12, 4, 8), '#6c4460', { clip: c });
    }
    P.detail(poly(cr([[19, -74], [25, -74], [28, -65], [16, -65]], true, 3)), GOLD[2], { clip: c });
    P.stroke([[12, -76], [32, -76]], '#6c4460', 2, { clip: c });
    for (const x of [13, 31]) P.stroke([[x, -76], [x, -60]], '#a86c74', 2.6, { clip: c });
    stroke(P, [[-40, -8], [0, -14], [40, -6]], 17, '#6c4460', 6, { clip: c, dry: 0 });
  },
  // a big top that nobody put up, its lights just coming on
  carnival: (P, c) => {
    P.detail(rect(-40, -106, 80, 110), lin(0, -106, 0, 0, [[0, '#3c3c7c'], [0.5, '#a870ac'], [0.85, '#ffb890'], [1, '#f49c7c']]), { clip: c });
    for (let k = 0; k < 9; k++) P.detail(ell(-34 + 70 * hash(k), -96 + 34 * hash(k * 3), 1.2, 1.2), '#fff8d8', { clip: c });
    const tent = (x, w, h, a, b) => {
      for (let i = 0; i < 6; i++) {
        const side = (q) => { const u = x - w / 2 + (w * q) / 6; return cr([[x, -h], [x + (u - x) * 0.5, -h * 0.62], [u, -h * 0.4], [u, 4]], false, 4); };
        P.detail(poly(side(i).concat(side(i + 1).reverse())), i % 2 ? a : b, { clip: c });
      }
      P.stroke([[x, -h], [x, -h - 9]], INK, 1.6, { clip: c });
      P.detail(poly([[x, -h - 9], [x + 8, -h - 6.5], [x, -h - 4]]), GOLD[2], { clip: c });
    };
    tent(-20, 44, 54, '#f46c6c', '#fff2dc');
    tent(22, 38, 42, '#5cb0b8', '#fff2dc');
    P.stroke(cr([[-40, -78], [-12, -64], [14, -66], [40, -80]], false, 6), INK, 1.4, { clip: c });
    for (let k = 0; k < 8; k++) { const u = k / 7; P.detail(ell(-38 + 76 * u, -77 + 13 * Math.sin(Math.PI * u) + 2, 2.2, 2.2), ['#ffe694', '#ff9c8c', '#9ce4e0'][k % 3], { clip: c }); }
    stroke(P, [[-40, -2], [0, -6], [40, -1]], 15, '#5c3c64', 4, { clip: c, dry: 0 });
  },
};
export const screen = (to) => piece(`shrine:screen:${to}`, [-62, -128, 62, 8], (P) => {
  const [w, h] = PIC;
  for (const x of [-52, 44]) { stud(P, x, -118, 8, 121); P.add(ell(x + 4, -119, 5.4, 4.4), GOLD[2], true, { lw: 1.8 }); }
  // silk round it, and the picture in the middle
  const silk = P.add(rect(-w - 4, -h - 8, (w + 4) * 2, h + 11), lin(0, -h, 0, 0, [[0, '#4c7c7c'], [1, '#2c5460']]), true, { lw: 2.3 });
  for (let k = 0; k < 26; k++) P.detail(momiji(-w - 4 + 88 * hash(k), -h - 6 + 112 * hash(k * 2.3), 3.2, k), rgba('#a8d0b8', 0.34), { clip: silk });
  const c = P.add(rect(-w, -h, w * 2, h + 3), PAPER[2], true, { lw: 1.6 });
  VIEW[to]?.(P, c);
  P.detail(rect(-w, -h, w * 2, 5), rgba(PAPER[3], 0.4), { clip: c });
  // the roller it hangs from
  P.add(soft(-w - 18, -h - 14, (w + 18) * 2, 8, 4), lin(0, -h - 14, 0, -h - 6, [[0, WOOD[1]], [1, WOOD[4]]]), true, { lw: 2.1 });
}, O);
const H = 12.5;
export const nameHalf = (s) => Math.max(...s.split(' ').map((q) => wordWidth(q, H))) / 2 + 9;
export const banner = (s) => piece(`shrine:banner:${s}`, [-nameHalf(s) - 14, -26, nameHalf(s) + 14, 28], (P) => {
  const w = nameHalf(s);
  const rows = s.split(' ');
  const p = sheet(P, -w, -18, w * 2, 37, s.length);
  rows.forEach((q, i) => word(P, q, 0, (rows.length > 1 ? -2.4 : 6) + i * 17, H, { seed: s.length + i * 5, clip: p }));
  for (const y of [-21, 17]) P.add(soft(-w - 7, y, w * 2 + 14, 5, 2.5), lin(0, y, 0, y + 5, [[0, WOOD[1]], [1, WOOD[4]]]), true, { lw: 2 });
}, O);

export const thingPieces = (L) => [
  board(), ...[0, 1, 2].map((k) => tag(k)), signpost(), arrow(1), arrow(-1),
  ...(L.EXCHANGE && L.ROOF ? [exchange(L.EXCHANGE.y - L.ROOF.y, L.ROOF.w)] : []), counter(), noren(0), noren(1), ears(), paw(), stamp(), scales(),
  rack(), ...PURSES.map((_, k) => purse(k)), foxbody(0), foxbody(1), foxhead(0, 0), foxhead(0, 1), foxhead(1, 0), foxhead(1, 1), cups(),
  ...Object.values(L.DOORS).filter((d) => d.kind === 'screen').flatMap((d) => [screen(d.peek), banner(d.label.toUpperCase())]),
];
