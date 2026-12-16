// The farm's smaller things: its two ways out, the straw-lettered boards over them, the scarecrow in the stolen socks, the
// washing, the beehives, the pitchfork lanterns, and what the cellar keeps.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, OWN } from '../bossart/kit.js';
import { hash, rect, plank, rope, strawEnds, hayFill, ear, strawWord, wordWide, wear, peg, WEAR, SOFT, HAY, WOOD, OLDWOOD, IRON, CLOTH, VEG, CLOVER, SLATE } from './paint.js';
import { oldWheel } from './hill.js';

const NONE = 'rgba(0,0,0,0)';

// ---------- the ways out ----------
// one tall sheaf, its foot at (0, 0), tied round the waist, its heads of grain heavy at the top
export const sheaf = (h) => piece(`ch:sheaf:${h}`, [-46, -h - 30, 46, 8], (P) => {
  for (let k = 0; k < 13; k++) {
    const u = (k / 12) * 2 - 1;
    const x = u * 25;
    const y = -h + 30 * u * u + 8 * hash(k);
    const tip = [x * 1.28, y - 4];
    P.stroke(cr([[u * 9, -h * 0.5], [u * 17, -h * 0.76], tip], false, 5), k % 2 ? HAY[2] : HAY[1], 3);
    ear(P, tip[0], tip[1] + 4, -Math.PI / 2 + u * 0.75, 25 + 6 * hash(k + 3), { lw: 1.1 });
  }
  const s = poly(cr([[-25, 6], [-21, -h * 0.2], [-10.5, -h * 0.5], [-19, -h * 0.74], [-24, -h * 0.84], [0, -h * 0.9], [24, -h * 0.84], [19, -h * 0.74], [10.5, -h * 0.5], [21, -h * 0.2], [25, 6]], true, 6));
  strawEnds(P, [[-24, 2], [0, 4], [24, 2]], 14, 5, { a: Math.PI / 2, spread: 0.7, len: 5, w: 4 });
  P.add(s, lin(-25, 0, 25, 0, [[0, HAY[1]], [0.4, mixHex(HAY[1], HAY[0], 0.3)], [1, HAY[2]]]), true, { lw: 1.9 });
  hayFill(P, s, [-26, -h * 0.92, 26, 6], 9, 8, { dir: (x, y) => Math.PI / 2 + x * (y > -h * 0.5 ? -0.018 : 0.016), light: (x) => 0.72 - x * 0.016, len: 40, w: 8 });
  for (let k = 0; k < 3; k++) rope(P, [[-12, -h * 0.5 + k * 4 - 4], [0, -h * 0.5 + k * 4 - 1.6], [12, -h * 0.5 + k * 4 - 4]], 4, ['#ffb0a4', '#f07478', '#c85068', '#984860'], 1.2);
  P.add(poly(cr([[3, -h * 0.5 + 4], [15, -h * 0.5 + 10], [14, -h * 0.5 + 21], [6, -h * 0.5 + 16]], true, 5)), '#f07478', true, { lw: 1.3 });
}, { out: OWN, lw: 1.8 });
// the hay cart stood on its end: its bed a wall of slats with a way through, its shafts in the air
export const cart = () => piece('ch:cart', [-62, -166, 62, 8], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 34, -104], [s * 37, -132], [s * 28, -160]], false, 8), (u) => 8 - 3 * u)), lin(0, -160, 0, -100, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.8 });
  rope(P, [[-33, -146], [0, -136], [33, -146]], 4);
  for (const s of [-1, 1]) {
    plank(P, s > 0 ? 24 : -29, -108, 5, 112, 9 + s, { nails: false, tone: 0.3 });
    plank(P, s > 0 ? 28 : -42, -112, 14, 118, 4 + s, { C: SLATE });
  }
  strawEnds(P, [[-38, -112], [0, -113], [38, -112]], 22, 6, { a: -Math.PI / 2, spread: 1.2, len: 8, w: 4.4 });
  strawEnds(P, [[-26, -87], [0, -86], [26, -87]], 14, 8, { a: Math.PI / 2, spread: 0.6, len: 11, w: 4.4 });
  for (const [y, k] of [[-112, 1], [-98, 2]]) plank(P, -46, y, 92, 12, k + 40, { C: SLATE });
}, { out: OWN, lw: 1.7 });
export const cartWheel = () => oldWheel(30);
// the board over a way out: OWN name of the place in tied straw
export const boardHalf = (words, size) => Math.max(...words.map((w) => wordWide(w, size))) / 2 + size * 1.1;
export const boardTall = (words, size) => words.length * size * 1.72 + size * 0.5;
export const board = (words, size) => {
  const half = boardHalf(words, size);
  const row = size * 1.72;
  const h = boardTall(words, size);
  return piece(`ch:board:${words.join('_')}:${size}`, [-half - 8, -16, half + 8, h + 4], (P) => {
    for (const s of [-1, 1]) rope(P, [[s * half * 0.6, -14], [s * half * 0.62, 4]], 3);
    const C = ['#b0e4c4', '#74bca0', '#5ca494', '#488c88', '#3c7880'];
    words.forEach((w, i) => plank(P, -half + (i % 2) * 3, (i * h) / words.length, half * 2 - (i % 2) * 5, h / words.length - 1.4, i + 80, { C, lw: 1.8 }));
    words.forEach((w, i) => strawWord(P, w, 0, size * 1.4 + i * row, size));
  }, { out: OWN, lw: 1.9 });
};

// ---------- the scarecrow ----------
// Nobody ever gave it a head. A sunflower grew up its pole, out through its collar and into its hat, and has done the job
// ever since: it turns to face you as it would the sun.
export const crowBody = () => piece('ch:crow', [-52, -84, 52, 8], (P) => {
  plank(P, -4, -60, 8, 66, 3, { nails: false });
  P.add(poly(ribbon([[-40, -64], [40, -66]], () => 6, { n: 2 })), WOOD[1], true, { lw: 1.5 });
  for (const s of [-1, 1]) strawEnds(P, [[s * 30, -68], [s * 31, -58]], 9, 4 + s, { a: s > 0 ? 0.2 : Math.PI - 0.2, spread: 0.6, len: 8, w: 4 });
  strawEnds(P, [[-14, -28], [0, -26], [14, -28]], 15, 9, { a: Math.PI / 2, spread: 0.5, len: 12, w: 4.6 });
  const c = P.add(poly(cr([[-11, -74], [0, -71], [11, -74], [33, -72], [37, -64], [35, -56], [18, -53], [19, -30], [0, -24], [-19, -30], [-18, -53], [-35, -55], [-37, -63], [-33, -71]], true, 6)), lin(-30, -74, 34, -26, [[0, '#dcc8f8'], [0.5, '#b89ce4'], [1, '#947cc4']]), true);
  P.detail(ell(14, -40, 9, 18), rgba('#7c64b0', 0.3), { clip: c, blur: 5 });
  // soft folds from the pole, a patch on its belly
  for (const s of [-1, 1]) P.detail(poly(ribbon(cr([[s * 8, -68], [s * 18, -62], [s * 30, -62]], false, 6), (u) => 3.4 * Math.sin(Math.PI * u) + 0.2, { n: 1 })), rgba('#7c64b0', 0.34), { clip: c, blur: 0.6 });
  P.add(poly(cr([[-12, -48], [-3, -50], [-1.6, -40], [-11, -38]], true, 3)), CLOTH[3][1], true, { lw: 1.2 });
  for (let k = 0; k < 3; k++) P.stroke([[-11 + k * 3.4, -51 + k * -0.4], [-10.6 + k * 3.4, -47]], '#fffdf0', 1.3);
  rope(P, [[-18, -36], [0, -32], [18, -36]], 4);
  // its neck: the flower's own stem, a leaf over the collar on either side
  P.add(poly(ribbon(cr([[0, -66], [1, -78]], false, 3), () => 6, { n: 2 })), CLOVER[2], true, { lw: 1.4 });
  for (const s of [-1, 1]) P.add(poly(cr([[0, -70], [s * 8, -80], [s * 21, -76], [s * 15, -68], [s * 6, -66]], true, 6)), lin(0, -80, 0, -66, [[0, CLOVER[0]], [1, CLOVER[2]]]), true, { lw: 1.5 });
}, SOFT);
// the flower in its hat, its stem at (0, 0)
export const crowHead = () => piece('ch:crowhead', [-30, -58, 30, 8], (P) => {
  const [cx, cy] = [0, -15];
  for (const [n, r, w, c0, c1, a0] of [[13, 23, 9.4, '#ffd468', '#f8a44c', 0.24], [11, 20.5, 9.6, '#fff0a0', '#ffc458', 0]]) for (let k = 0; k < n; k++) {
    const a = a0 + (k / n) * TAU;
    const R = r * (0.94 + 0.12 * hash(k * 3 + n));
    const q = (u, v) => [cx + Math.cos(a) * u * R - Math.sin(a) * v * w, cy + Math.sin(a) * u * R + Math.cos(a) * v * w];
    P.add(poly(cr([q(0.3, -0.2), q(0.62, -0.5), q(0.9, -0.3), q(1.02, 0), q(0.9, 0.3), q(0.62, 0.5), q(0.3, 0.2)], true, 5)), rad(cx, cy, R, [[0.4, c1], [1, c0]]), true, { lw: 1.3 });
  }
  const d = P.add(ell(cx, cy, 10.4, 10), rad(cx - 2, cy - 3, 12, [[0, '#d89c64'], [0.7, '#b47850'], [1, '#98604c']]), true, { lw: 1.4 });
  // (one soft cushion, its rim lit: never a field of seeds)
  P.detail(ell(cx + 1, cy + 1.6, 5.6, 5.2), rgba('#7c4c44', 0.4), { clip: d, blur: 2.4 });
  P.stroke(cr([[cx - 7.4, cy + 1], [cx - 6.6, cy - 4], [cx - 2, cy - 7.2]], false, 6), rgba('#ffe0a0', 0.6), 2, { clip: d });
  // its straw hat, pushed back, the brim over its top petals
  const t = P.add(poly(cr([[-13, -30], [-11.6, -44], [-5, -53], [6, -53], [12, -44], [14.6, -31], [1, -27]], true, 6)), lin(-13, -50, 14, -28, [[0, HAY[0]], [0.5, HAY[1]], [1, HAY[2]]]), true);
  P.detail(poly(ribbon(cr([[-14, -35.4], [0, -32], [15, -36.4]], false, 6), () => 6, { n: 1 })), '#f07478', { clip: t });
  P.detail(ell(-5, -45, 3, 5, 0.3), rgba('#ffffff', 0.6), { clip: t, blur: 1 });
  const b = P.add(poly(cr([[-29, -24], [-22, -31], [-9, -32.6], [2, -31], [14, -33.4], [25, -32], [29, -26], [17, -24], [2, -25.4], [-15, -22.6]], true, 7)), lin(0, -33, 0, -22, [[0, HAY[0]], [0.5, HAY[1]], [1, HAY[2]]]), true);
  for (const k of [0.34, 0.68]) P.stroke(cr([[-27, -24 - k * 4], [-8, -24.6 - k * 7], [4, -25.6 - k * 5], [27, -25 - k * 6]], false, 6), rgba(HAY[3], 0.36), 1.2, { clip: b });
}, SOFT);
export const garment = (kind, c, n = 0) => {
  const [w, h] = WEAR[kind];
  return piece(`ch:wear:${kind}:${c}:${n}`, [-w - 5, -8, w + 5, h + 6], (P) => {
    wear(P, kind, c, n);
    for (const x of kind === 'sock' ? [0] : [-w * 0.42, w * 0.42]) peg(P, x, 0);
  }, SOFT);
};
export const sockOnly = (c) => piece(`ch:sock:${c}`, [-9, -4, 15, 28], (P) => wear(P, 'sock', c), SOFT);
export const onePeg = () => piece('ch:peg', [-4, -7, 4, 6], (P) => peg(P, 0, 0), { ...SOFT, lw: 1.4 });
// a washing post, its crosspiece up at `h`
export const washPost = (h) => piece(`ch:washpost:${h}`, [-17, -h - 10, 17, 6], (P) => {
  plank(P, -4, -h - 6, 8, h + 11, 12, { nails: false });
  plank(P, -15, -h - 1, 30, 6, 13);
}, { out: OWN, lw: 1.6 });

// ---------- lanterns ----------
export const FORK = { hook: [19, -62] };
export const lampFork = () => piece('ch:lampfork', [-14, -86, 26, 8], (P) => {
  P.add(poly(ribbon(cr([[0, -56], [10, -68], [19, -64]], false, 6), () => 3.4)), IRON[1], true, { lw: 1.4 });
  P.add(poly(ribbon([[-0.6, 6], [0, -60]], () => 5.4, { n: 4 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  for (const x of [-9, 0, 9]) P.add(poly(ribbon(cr([[0, -57], [x, -63], [x * 1.04, -82]], false, 6), (u) => 3.4 - 1.6 * u)), lin(0, -82, 0, -57, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.4 });
  P.add(poly(cr([[-9, 5], [-6, -2], [0, -4], [6, -2], [9, 5]], true, 4)), HAY[1], true, { lw: 1.3 });
}, { out: OWN, lw: 1.5 });
// a turnip hollowed out, a star cut in it, hung by a string at (0, 0)
export const turnipLamp = () => piece('ch:turniplamp', [-17, -3, 17, 42], (P) => {
  P.stroke(cr([[0, 0], [-7, 7], [-9, 13]], false, 5), '#c09068', 1.8);
  P.stroke(cr([[0, 0], [7, 7], [9, 13]], false, 5), '#c09068', 1.8);
  for (const [a, l] of [[-0.5, 9], [0.5, 9], [0, 11]]) P.add(poly(ribbon([[0, 13], [Math.sin(a) * l, 13 - Math.cos(a) * l]], (u) => 4 * (1 - u) + 0.8, { n: 3 })), CLOVER[2], true, { lw: 1.1 });
  const t = P.add(poly(cr([[0, 11], [9, 12], [14.6, 21], [10, 31], [2, 35], [0, 40], [-2, 35], [-10, 31], [-14.6, 21], [-9, 12]], true, 7)), lin(0, 11, 0, 36, [[0, VEG.turnip[2]], [0.45, '#ffe0c0'], [1, '#ffd08c']]), true, { lw: 1.8 });
  const st = [];
  for (let k = 0; k < 10; k++) st.push([Math.sin((k / 10) * TAU) * (k % 2 ? 3 : 7), 22.5 - Math.cos((k / 10) * TAU) * (k % 2 ? 3 : 7)]);
  P.detail(poly(st), '#fffbc0', { stroke: '#f0a060', slw: 1.4 });
  P.band(t, cr([[-10, 17], [-11.6, 22], [-9, 28]], false, 5), 2, rgba('#ffffff', 0.7));
}, { out: OWN, lw: 1.6 });

// ---------- here and there ----------
export const skep = (s) => piece(`ch:skep:${s}`, [-22, -38, 22, 5], (P) => {
  const b = P.add(poly(cr([[-18, 2], [-18, -14], [-12, -28], [0, -35], [12, -28], [18, -14], [18, 2]], true, 6)), lin(-18, 0, 18, 0, [[0, HAY[0]], [0.4, HAY[1]], [1, HAY[2]]]), true, { lw: 1.9 });
  for (let k = 0; k < 6; k++) {
    const y = -1 - k * 6.2;
    P.stroke(cr([[-20, y - 3], [0, y + 1], [20, y - 3]], false, 6), rgba(HAY[3], 0.6), 1.8, { clip: b });
    P.stroke(cr([[-20, y - 5], [0, y - 1.4], [12, y - 3.4]], false, 6), rgba('#fffbe0', 0.7), 1.8, { clip: b });
  }
  P.add(poly(cr([[-5, 3], [-5, -4], [0, -8], [5, -4], [5, 3]], true, 4)), '#a0685c', true, { lw: 1.5 });
}, { out: OWN, lw: 1.8 });
export const bench = (w) => piece(`ch:bench:${w}`, [-w / 2 - 4, -4, w / 2 + 4, 14], (P) => {
  for (const s of [-1, 1]) plank(P, s * w * 0.34 - 4, 4, 8, 10, s + 5, { nails: false, tone: 0.2 });
  plank(P, -w / 2, -1, w, 7, 21);
}, { out: OWN, lw: 1.5 });
export const log = (n) => piece(`ch:log:${n}`, [-12, -12, 12, 12], (P) => {
  P.add(poly(cr([[-9.6, 0], [-7, -7.4], [1, -9.6], [8, -6], [9.8, 1], [6, 8], [-2, 9.4], [-8, 6]], true, 5)), WOOD[3], true, { lw: 1.8 });
  P.detail(ell(0, 0, 7.4, 7.2), lin(0, -7, 0, 7, [[0, WOOD[0]], [1, WOOD[1]]]));
  for (const r of [5, 2.8]) P.detail(ell(0.3, 0.2, r, r * 0.95), NONE, { stroke: rgba(WOOD[2], 0.8), slw: 1.1 });
  P.stroke([[0, 0], [5, 3 + (n % 2) * 2]], rgba(WOOD[3], 0.7), 1);
}, { out: OWN, lw: 1.6 });

// ---------- the cellar's stores ----------
// harvest crates two deep, `w` long from 0, `h` high under the top: you walk along their lids
export const crates = (w, h, n) => piece(`ch:crates:${w}:${h}:${n}`, [-6, -4, w + 6, h + 4], (P) => {
  const cols = 3;
  const cw = w / cols;
  const ch = (h - 3) / 2;
  const kinds = [['carrot', 'turnip', 'onion'], ['beet', 'radish', 'turnip'], ['onion', 'carrot', 'radish']];
  for (let r = 1; r >= 0; r--) for (let k = 0; k < cols; k++) {
    const x = k * cw + (hash(n + k + r * 3) - 0.5) * 3;
    const y = 4 + r * ch;
    const C = r ? OLDWOOD : WOOD;
    const inn = P.add(rect(x + 2, y, cw - 4, ch), '#b87c74', true, { lw: 1.6 });
    const veg = kinds[(r + n) % 3][k];
    const V = VEG[veg];
    // three or four big ones, their shoulders up over the slat
    const m = veg === 'onion' || veg === 'radish' ? 4 : 3;
    for (let row = 1; row >= 0; row--) for (let j = 0; j < m - row; j++) {
      const vr = (cw - 12) / (m * 2) * 1.16;
      const vx = x + cw / 2 + (j - (m - row - 1) / 2) * vr * 1.8;
      const vy = y + ch * 0.62 - row * vr * 0.9 + 1.4 * hash(j + n + row);
      for (const a of [-0.5, 0, 0.5]) P.stroke([[vx, vy - vr * 0.7], [vx + a * 7, vy - vr * 1.3]], veg === 'onion' ? V[2] : CLOVER[a ? 2 : 1], 2.8, { clip: inn });
      const s = P.add(ell(vx, vy, vr, vr * 0.94), veg === 'turnip' ? lin(0, vy - vr, 0, vy + vr, [[0, V[3]], [0.4, V[2]], [0.66, V[1]], [1, V[0]]]) : rad(vx - vr * 0.3, vy - vr * 0.36, vr * 1.5, [[0, mixHex(V[1], V[0], 0.6)], [0.55, V[1]], [1, V[2]]]), true, { lw: 1.4, clip: inn, lineClip: inn });
      P.detail(ell(vx - vr * 0.36, vy - vr * 0.4, vr * 0.26, vr * 0.16, -0.5), rgba('#ffffff', 0.7), { clip: s });
      if (veg === 'onion') for (const q of [-0.5, 0.5]) P.stroke(cr([[vx, vy - vr], [vx + q * vr, vy], [vx, vy + vr]], false, 5), rgba(V[3], 0.4), 1.2, { clip: s });
    }
    plank(P, x + 1, y + ch * 0.6, cw - 2, ch * 0.36, k + r * 5 + 3, { C, lw: 1.4 });
    for (const s of [0, 1]) plank(P, x + (s ? cw - 9 : 1), y, 8, ch, k * 3 + s + r, { C, lw: 1.4, tone: 0.06, nails: false });
  }
  for (let k = 0; k < cols * 2; k++) plank(P, (k * w) / (cols * 2) + 0.5, -1, w / (cols * 2) - 1, 6.6, k + 90 + n, { lw: 1.4 });
}, { out: OWN, lw: 1.6 });
// the carrot that grew sideways, `l` long from its shoulder at 0, its top edge dead level at y 0
export const longCarrot = (l) => piece(`ch:longcarrot:${l}`, [-30, -34, l + 26, 72], (P) => {
  const C = VEG.carrot;
  const r = 29;
  // its green stubs, bent over where they met the roof
  for (const [a, h, w] of [[-2.2, 26, 8], [-1.75, 30, 9], [-2.7, 22, 7]]) P.add(poly(ribbon(cr([[2, 18], [2 + Math.cos(a) * h * 0.5, 18 + Math.sin(a) * h * 0.6], [2 + Math.cos(a) * h, 18 + Math.sin(a) * h]], false, 6), (u) => w * (1 - 0.4 * u))), lin(0, -14, 0, 18, [[0, CLOVER[0]], [1, CLOVER[2]]]), true, { lw: 1.6 });
  const deep = (u) => Math.max(8, 2 * r * Math.max(0, 1 - u * 0.94) ** 0.62) + 1.6 * Math.sin(u * 25);
  for (let k = 0; k < 9; k++) {
    const x = 40 + (k * (l - 60)) / 9;
    const y = deep(x / l);
    P.add(poly(ribbon(cr([[x, y - 5], [x + 3, y + 6], [x - 2 + 8 * hash(k), y + 11 + 9 * hash(k + 2)]], false, 5), (u) => 3 * (1 - u) + 0.5)), C[1], true, { lw: 1.2 });
  }
  const under = [];
  for (let k = 12; k >= 1; k--) under.push([(l * k) / 12 + 2, deep(k / 12)]);
  const s = P.add(poly([...cr([[26, 53], [8, 53], [-5, 46], [-12, 33], [-13, 18], [-6, 5], [12, 0]], false, 6), [l - 2, 0], ...cr([[l + 14, 2], [l + 22, 5], ...under.slice(0, -1), [26, 53]], false, 5)]), lin(0, 0, 0, 58, [[0, mixHex(C[1], C[0], 0.5)], [0.22, C[1]], [0.7, C[2]], [1, C[3]]]), true, { lw: 1.9 });
  P.detail(poly(ribbon(cr([[0, 60], [l * 0.3, 48], [l * 0.7, 32], [l, 10]], false, 8), () => 16, { n: 1 })), rgba(C[4], 0.24), { clip: s, blur: 6 });
  for (let k = 0; k < 10; k++) {
    const x = 20 + (k * (l - 30)) / 10;
    const t = deep(x / l);
    const y = k % 2 ? t * 0.22 : t * 0.74;
    P.stroke(cr([[x, y - t * 0.14], [x + 3, y], [x + 1, y + t * (0.1 + 0.16 * hash(k))]], false, 4), rgba(C[3], 0.42), 2.6, { clip: s });
  }
  P.stroke([[8, 3], [l, 3]], rgba(C[0], 0.9), 2, { clip: s });
  P.band(s, [[20, 11], [l * 0.56, 8.4]], (u) => 5 * Math.sin(Math.PI * u) + 0.4, rgba('#ffffff', 0.55), { blur: 0.7 });
}, { out: OWN, lw: 1.9 });
// the hoard: every left sock anybody ever missed
export const sockHeap = () => piece('ch:sockheap', [-58, -58, 58, 6], (P) => {
  const put = (x, y, a, c, s = 1) => {
    const C = CLOTH[c];
    const [co, si] = [Math.cos(a) * s, Math.sin(a) * s];
    const q = ([u, v]) => [x + u * co - v * si, y + u * si + v * co];
    const sh = P.add(poly(cr([[-4.5, -12], [4.5, -12], [4.8, 0], [10, 4], [10.5, 9], [5, 11.5], [-1, 10], [-4.6, 4]].map(q), true, 5)), lin(...q([-6, 0]), ...q([8, 2]), [[0, mixHex(C[1], C[0], 0.4)], [1, C[2]]]), true, { lw: 1.5 });
    for (const v of [-8, -3]) P.stroke([q([-6, v]), q([7, v])], C[3], 2.6 * s, { clip: sh });
    P.detail(ell(...q([9.4, 7]), 4 * s, 5 * s, a), rgba(C[0], 0.9), { clip: sh });
  };
  P.detail(poly(cr([[-44, 3], [-30, -18], [-8, -38], [8, -40], [28, -22], [44, 3]], true, 6)), '#b094b8');
  for (let r = 0; r < 5; r++) {
    const m = Math.round(8 - r * 1.6);
    for (let k = 0; k < m; k++) {
      const u = m < 2 ? 0 : (k / (m - 1)) * 2 - 1;
      put(u * (36 - r * 7.4) + 5 * (hash(k + r * 9) - 0.5), -7 - r * 8.6 + 3 * u * u, (hash(k * 3 + r) - 0.5) * 3.6, Math.floor(hash(k * 5 + r * 2) * 6), 1.04);
    }
  }
}, { out: OWN, lw: 1.5 });
