// The farm's smaller things: its two ways out, the straw-lettered boards over them, the scarecrow in the stolen socks, the
// washing, the beehives, the pitchfork lanterns, and what the cellar keeps.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon } from '../bossart/kit.js';
import { hash, rect, plank, rope, strawEnds, hayFill, ear, strawWord, wordWide, wear, peg, WEAR, HAY, WOOD, OLDWOOD, IRON, CLOTH, VEG, CLOVER, SLATE } from './paint.js';
import { oldWheel } from './hill.js';

const NONE = 'rgba(0,0,0,0)';

// ---------- the ways out ----------
// one tall sheaf, its foot at (0, 0), tied round the waist, its heads of grain heavy at the top
export const sheaf = (h) => piece(`ch:sheaf:${h}`, [-46, -h - 30, 46, 8], (P) => {
  for (let k = 0; k < 26; k++) {
    const u = (k / 25) * 2 - 1;
    const x = u * 25;
    const y = -h + 30 * u * u + 8 * hash(k);
    const tip = [x * 1.28, y - 4];
    P.stroke(cr([[u * 9, -h * 0.5], [u * 17, -h * 0.76], tip], false, 5), k % 2 ? HAY[2] : HAY[1], 2);
    ear(P, tip[0], tip[1] + 4, -Math.PI / 2 + u * 0.75, 18 + 5 * hash(k + 3), { lw: 0.9 });
  }
  const s = poly(cr([[-25, 6], [-21, -h * 0.2], [-10.5, -h * 0.5], [-19, -h * 0.74], [-24, -h * 0.84], [0, -h * 0.9], [24, -h * 0.84], [19, -h * 0.74], [10.5, -h * 0.5], [21, -h * 0.2], [25, 6]], true, 6));
  strawEnds(P, [[-24, 2], [0, 4], [24, 2]], 22, 5, { a: Math.PI / 2, spread: 1.4, len: 7 });
  P.add(s, lin(-25, 0, 25, 0, [[0, HAY[1]], [0.4, mixHex(HAY[1], HAY[0], 0.3)], [1, HAY[2]]]), true, { lw: 2, lc: HAY[4] });
  hayFill(P, s, [-26, -h * 0.92, 26, 6], 420, 8, { dir: (x, y) => Math.PI / 2 + x * (y > -h * 0.5 ? -0.018 : 0.016), light: (x) => 0.66 - x * 0.016, len: 26, w: 1.7 });
  for (let k = 0; k < 3; k++) rope(P, [[-12, -h * 0.5 + k * 4 - 4], [0, -h * 0.5 + k * 4 - 1.6], [12, -h * 0.5 + k * 4 - 4]], 4, ['#ff9080', '#e04858', '#a82848', '#601830'], 1.2);
  P.add(poly(cr([[3, -h * 0.5 + 4], [15, -h * 0.5 + 10], [14, -h * 0.5 + 21], [6, -h * 0.5 + 16]], true, 5)), '#e04858', true, { lw: 1.3, lc: '#601830' });
}, { out: HAY[4], lw: 1.8 });
// the hay cart stood on its end: its bed a wall of slats with a way through, its shafts in the air
export const cart = () => piece('ch:cart', [-62, -166, 62, 8], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 34, -104], [s * 37, -132], [s * 28, -160]], false, 8), (u) => 8 - 3 * u)), lin(0, -160, 0, -100, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.8, lc: WOOD[4] });
  rope(P, [[-33, -146], [0, -136], [33, -146]], 4);
  for (const s of [-1, 1]) {
    plank(P, s > 0 ? 24 : -29, -108, 5, 112, 9 + s, { nails: false, tone: 0.3 });
    plank(P, s > 0 ? 28 : -42, -112, 14, 118, 4 + s, { C: SLATE });
  }
  strawEnds(P, [[-38, -112], [0, -113], [38, -112]], 34, 6, { a: -Math.PI / 2, spread: 2, len: 10 });
  strawEnds(P, [[-26, -87], [0, -86], [26, -87]], 18, 8, { a: Math.PI / 2, spread: 0.9, len: 13 });
  for (const [y, k] of [[-112, 1], [-98, 2]]) plank(P, -46, y, 92, 12, k + 40, { C: SLATE });
}, { out: WOOD[4], lw: 1.7 });
export const cartWheel = () => oldWheel(30);
// the board over a way out: the name of the place in tied straw
export const boardHalf = (words, size) => Math.max(...words.map((w) => wordWide(w, size))) / 2 + size * 1.1;
export const boardTall = (words, size) => words.length * size * 1.72 + size * 0.5;
export const board = (words, size) => {
  const half = boardHalf(words, size);
  const row = size * 1.72;
  const h = boardTall(words, size);
  return piece(`ch:board:${words.join('_')}:${size}`, [-half - 8, -16, half + 8, h + 4], (P) => {
    for (const s of [-1, 1]) rope(P, [[s * half * 0.6, -14], [s * half * 0.62, 4]], 3);
    const C = ['#5c9c74', '#347058', '#205048', '#143838', '#0c2028'];
    words.forEach((w, i) => plank(P, -half + (i % 2) * 2, (i * h) / words.length, half * 2 - (i % 2) * 3, h / words.length - 1, i + 80, { C, lw: 2 }));
    words.forEach((w, i) => strawWord(P, w, 0, size * 1.4 + i * row, size));
  }, { out: '#0c2028', lw: 2 });
};

// ---------- the scarecrow ----------
export const crowBody = () => piece('ch:crow', [-50, -84, 50, 8], (P) => {
  plank(P, -3.5, -78, 7, 84, 3, { nails: false });
  P.add(poly(ribbon([[-40, -64], [40, -66]], () => 5.4, { n: 2 })), WOOD[1], true, { lw: 1.5, lc: WOOD[4] });
  for (const s of [-1, 1]) strawEnds(P, [[s * 30, -66], [s * 31, -58]], 9, 4 + s, { a: s > 0 ? 0.3 : Math.PI - 0.3, spread: 1.1, len: 9 });
  strawEnds(P, [[-14, -28], [0, -26], [14, -28]], 20, 9, { a: Math.PI / 2, spread: 0.8, len: 13 });
  const c = P.add(poly(cr([[-11, -74], [0, -71], [11, -74], [33, -71], [35, -57], [16, -54], [17, -28], [0, -25], [-17, -28], [-16, -54], [-35, -56], [-33, -70]], true, 4)), lin(-30, 0, 34, 0, [[0, '#b89ce4'], [0.5, '#8c68c4'], [1, '#5c4494']]), true, { lw: 2, lc: '#2c2050' });
  for (const [x, y, w, h, C] of [[-12, -47, 11, 11, CLOTH[3]], [7, -40, 9, 8, CLOTH[4]]]) {
    P.add(poly([[x, y], [x + w, y - 1], [x + w + 1, y + h], [x + 0.6, y + h + 0.6]]), C[1], true, { lw: 1.2, lc: C[4] });
    for (let k = 0; k < 3; k++) P.stroke([[x + 1 + k * (w / 3), y - 2], [x + 1.6 + k * (w / 3), y + 2]], C[4], 1);
  }
  P.stroke([[0, -71], [0, -26]], rgba('#2c2050', 0.5), 1.3, { clip: c });
  rope(P, [[-17, -37], [0, -33], [17, -37]], 3.4);
  P.add(poly(cr([[-13, -76], [0, -68], [13, -76], [7, -64], [0, -62], [-7, -64]], true, 5)), '#f46c60', true, { lw: 1.5, lc: '#601830' });
}, { out: '#2c2050', lw: 1.9 });
// its head, the neck at (0, 0): a sack with stitches and odd buttons, a hat that has been rained on for years
export const crowHead = () => piece('ch:crowhead', [-28, -50, 28, 5], (P) => {
  strawEnds(P, [[-12, -5], [-14, -20]], 8, 3, { a: Math.PI * 0.9, spread: 0.8, len: 9 });
  strawEnds(P, [[12, -5], [14, -20]], 8, 5, { a: 0.3, spread: 0.8, len: 9 });
  const h = P.add(poly(cr([[-9, 0], [-15, -12], [-12, -26], [0, -31], [12, -26], [15, -12], [9, 0], [0, 3]], true, 6)), rad(-4, -18, 26, [[0, '#fff4d4'], [0.6, '#f0cc98'], [1, '#cc9868']]), true, { lw: 1.9, lc: '#5c3424' });
  for (const s of [-1, 1]) P.detail(ell(s * 8.6, -8.4, 3.4, 2.2), rgba('#fc8c7c', 0.7), { clip: h });
  for (const [x, C] of [[-5.6, CLOTH[2]], [5.8, CLOTH[1]]]) {
    P.add(ell(x, -14, 3.2, 3.2), C[1], true, { lw: 1.2, lc: C[4] });
    for (const q of [-1, 1]) P.detail(ell(x + q, -14, 0.6, 0.6), C[4]);
  }
  P.stroke(cr([[-7, -6], [0, -3], [7.4, -7]], false, 6), '#5c3424', 1.5);
  for (let k = 0; k < 4; k++) P.stroke([[-5 + k * 3.4, -7.4 + (k === 1 || k === 2 ? 1.4 : 0)], [-5 + k * 3.4 + 0.4, -2.4 + (k === 1 || k === 2 ? 1 : -1)]], '#5c3424', 1.2);
  const t = P.add(poly(cr([[-13, -24], [-11, -38], [-4, -46], [5, -44], [8, -37], [13, -25], [0, -22]], true, 5)), lin(-12, 0, 12, 0, [[0, HAY[0]], [0.5, HAY[1]], [1, HAY[2]]]), true, { lw: 1.8, lc: HAY[4] });
  for (let k = 0; k < 7; k++) P.stroke([[-11 + k * 3.8, -24], [-4 + k * 1.6, -44]], rgba(HAY[3], 0.5), 1, { clip: t });
  P.stroke(cr([[-13, -29], [0, -27], [13, -30]], false, 5), '#e04858', 4, { clip: t });
  const b = P.add(poly(cr([[-26, -22], [-12, -27], [0, -24], [14, -28], [27, -25], [14, -19], [0, -18], [-14, -18]], true, 6)), lin(0, -28, 0, -18, [[0, HAY[1]], [1, HAY[3]]]), true, { lw: 1.8, lc: HAY[4] });
  for (let k = 0; k < 18; k++) P.stroke([[-24 + k * 2.9, -28], [-22 + k * 2.6, -17]], rgba(HAY[k % 2 ? 0 : 3], 0.5), 1, { clip: b });
}, { out: '#5c3424', lw: 1.8 });
export const garment = (kind, c, n = 0) => {
  const [w, h] = WEAR[kind];
  return piece(`ch:wear:${kind}:${c}:${n}`, [-w - 5, -8, w + 5, h + 6], (P) => {
    wear(P, kind, c, n);
    for (const x of kind === 'sock' ? [0] : [-w * 0.42, w * 0.42]) peg(P, x, 0);
  }, { lw: 1.7 });
};
export const sockOnly = (c) => piece(`ch:sock:${c}`, [-9, -4, 15, 28], (P) => wear(P, 'sock', c), { lw: 1.6 });
export const onePeg = () => piece('ch:peg', [-4, -7, 4, 6], (P) => peg(P, 0, 0), { lw: 1 });
// a washing post, its crosspiece up at `h`
export const washPost = (h) => piece(`ch:washpost:${h}`, [-17, -h - 10, 17, 6], (P) => {
  plank(P, -4, -h - 6, 8, h + 11, 12, { nails: false });
  plank(P, -15, -h - 1, 30, 6, 13);
}, { out: WOOD[4], lw: 1.6 });

// ---------- lanterns ----------
export const FORK = { hook: [19, -62] };
export const lampFork = () => piece('ch:lampfork', [-14, -86, 26, 8], (P) => {
  P.add(poly(ribbon(cr([[0, -56], [10, -68], [19, -64]], false, 6), () => 3.4)), IRON[1], true, { lw: 1.4, lc: IRON[4] });
  P.add(poly(ribbon([[-0.6, 6], [0, -60]], () => 5.4, { n: 4 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
  for (const x of [-9, 0, 9]) P.add(poly(ribbon(cr([[0, -57], [x, -63], [x * 1.04, -82]], false, 6), (u) => 3.4 - 1.6 * u)), lin(0, -82, 0, -57, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.4, lc: IRON[4] });
  P.add(poly(cr([[-9, 5], [-6, -2], [0, -4], [6, -2], [9, 5]], true, 4)), HAY[1], true, { lw: 1.3, lc: HAY[4] });
}, { out: WOOD[4], lw: 1.5 });
// a turnip hollowed out, a star cut in it, hung by a string at (0, 0)
export const turnipLamp = () => piece('ch:turniplamp', [-17, -3, 17, 42], (P) => {
  P.stroke(cr([[0, 0], [-7, 7], [-9, 13]], false, 5), WOOD[4], 1.8);
  P.stroke(cr([[0, 0], [7, 7], [9, 13]], false, 5), WOOD[4], 1.8);
  for (const [a, l] of [[-0.5, 9], [0.5, 9], [0, 11]]) P.add(poly(ribbon([[0, 13], [Math.sin(a) * l, 13 - Math.cos(a) * l]], (u) => 4 * (1 - u) + 0.8, { n: 3 })), CLOVER[2], true, { lw: 1.1, lc: CLOVER[4] });
  const t = P.add(poly(cr([[0, 11], [9, 12], [14.6, 21], [10, 31], [2, 35], [0, 40], [-2, 35], [-10, 31], [-14.6, 21], [-9, 12]], true, 7)), lin(0, 11, 0, 36, [[0, VEG.turnip[2]], [0.45, '#ffe0c0'], [1, '#ffd08c']]), true, { lw: 1.8, lc: VEG.turnip[4] });
  const st = [];
  for (let k = 0; k < 10; k++) st.push([Math.sin((k / 10) * TAU) * (k % 2 ? 3 : 7), 22.5 - Math.cos((k / 10) * TAU) * (k % 2 ? 3 : 7)]);
  P.detail(poly(st), '#fff6a0', { stroke: '#d87838', slw: 1.3 });
  P.band(t, cr([[-10, 17], [-11.6, 22], [-9, 28]], false, 5), 2, rgba('#ffffff', 0.7));
}, { out: VEG.turnip[4], lw: 1.6 });

// ---------- here and there ----------
export const skep = (s) => piece(`ch:skep:${s}`, [-22, -38, 22, 5], (P) => {
  const b = P.add(poly(cr([[-18, 2], [-18, -14], [-12, -28], [0, -35], [12, -28], [18, -14], [18, 2]], true, 6)), lin(-18, 0, 18, 0, [[0, HAY[0]], [0.4, HAY[1]], [1, HAY[2]]]), true, { lw: 1.9, lc: HAY[4] });
  for (let k = 0; k < 6; k++) {
    const y = -1 - k * 6.2;
    P.stroke(cr([[-20, y - 3], [0, y + 1], [20, y - 3]], false, 6), rgba(HAY[4], 0.55), 1.6, { clip: b });
    for (let j = 0; j < 9; j++) P.stroke([[-18 + j * 4.4, y - 1], [-16 + j * 4.4, y - 6]], rgba(HAY[3], 0.55), 1, { clip: b });
  }
  P.add(poly(cr([[-5, 3], [-5, -4], [0, -8], [5, -4], [5, 3]], true, 4)), '#4c2430', true, { lw: 1.5, lc: HAY[4] });
}, { out: HAY[4], lw: 1.8 });
export const bench = (w) => piece(`ch:bench:${w}`, [-w / 2 - 4, -4, w / 2 + 4, 14], (P) => {
  for (const s of [-1, 1]) plank(P, s * w * 0.34 - 4, 4, 8, 10, s + 5, { nails: false, tone: 0.2 });
  plank(P, -w / 2, -1, w, 7, 21);
}, { out: WOOD[4], lw: 1.5 });
export const log = (n) => piece(`ch:log:${n}`, [-12, -12, 12, 12], (P) => {
  P.add(poly(cr([[-9.6, 0], [-7, -7.4], [1, -9.6], [8, -6], [9.8, 1], [6, 8], [-2, 9.4], [-8, 6]], true, 5)), WOOD[3], true, { lw: 1.8, lc: WOOD[4] });
  P.detail(ell(0, 0, 7.4, 7.2), lin(0, -7, 0, 7, [[0, WOOD[0]], [1, WOOD[1]]]));
  for (const r of [5, 2.8]) P.detail(ell(0.3, 0.2, r, r * 0.95), NONE, { stroke: rgba(WOOD[2], 0.8), slw: 1.1 });
  P.stroke([[0, 0], [5, 3 + (n % 2) * 2]], rgba(WOOD[3], 0.7), 1);
}, { out: WOOD[4], lw: 1.6 });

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
    const inn = P.add(rect(x + 2, y, cw - 4, ch), '#4c2038', true, { lw: 1.8, lc: WOOD[4] });
    const veg = kinds[(r + n) % 3][k];
    for (let j = 0; j < 8; j++) {
      const [vx, vy, vr] = [x + 9 + (j % 4) * ((cw - 16) / 3.4), y + 15 + Math.floor(j / 4) * 14 + 3 * hash(j + n), 9.6];
      const C = VEG[veg];
      P.add(ell(vx, vy, vr, vr * (veg === 'carrot' ? 0.6 : 0.95), veg === 'carrot' ? 0.5 * (j % 2 ? 1 : -1) : 0), rad(vx - 3, vy - 3, vr * 1.5, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.4, lc: C[4], clip: inn, lineClip: inn });
      if (veg === 'carrot') continue;
      // a blush on its shoulders and the stubs of its leaves, or it's an egg
      if (veg === 'turnip') P.detail(ell(vx, vy - 5.4, 8.6, 5.4), lin(0, vy - 10, 0, vy, [[0, '#a83c9c'], [1, 'rgba(216,108,200,0)']]), { clip: inn });
      for (const a of [-0.5, 0, 0.5]) P.stroke([[vx, vy - 7.6], [vx + a * 7, vy - 12.5]], veg === 'onion' ? C[3] : CLOVER[a ? 2 : 1], 2.4, { clip: inn });
    }
    for (const [u, t] of [[0.36, 0.28], [0.72, 0.28]]) plank(P, x + 1, y + ch * u, cw - 2, ch * t, k + r * 5 + u * 10, { C: r ? OLDWOOD : WOOD, lw: 1.4 });
    for (const s of [0, 1]) plank(P, x + (s ? cw - 9 : 1), y, 8, ch, k * 3 + s + r, { C: r ? OLDWOOD : WOOD, lw: 1.4, tone: 0.06 });
  }
  for (let k = 0; k < cols * 2; k++) plank(P, (k * w) / (cols * 2) + 0.5, -1, w / (cols * 2) - 1, 6.6, k + 90 + n, { lw: 1.4 });
}, { out: WOOD[4], lw: 1.6 });
// the carrot that grew sideways, `l` long from its shoulder at 0, its top edge dead level at y 0
export const longCarrot = (l) => piece(`ch:longcarrot:${l}`, [-30, -34, l + 26, 72], (P) => {
  const C = VEG.carrot;
  const r = 29;
  // its green stubs, bent over where they met the roof
  for (const [a, h, w] of [[-2.2, 26, 8], [-1.75, 30, 9], [-2.7, 22, 7]]) P.add(poly(ribbon(cr([[2, 18], [2 + Math.cos(a) * h * 0.5, 18 + Math.sin(a) * h * 0.6], [2 + Math.cos(a) * h, 18 + Math.sin(a) * h]], false, 6), (u) => w * (1 - 0.4 * u))), lin(0, -14, 0, 18, [[0, CLOVER[0]], [1, CLOVER[2]]]), true, { lw: 1.6, lc: CLOVER[4] });
  const deep = (u) => Math.max(8, 2 * r * Math.max(0, 1 - u * 0.94) ** 0.62) + 1.6 * Math.sin(u * 25);
  for (let k = 0; k < 9; k++) {
    const x = 40 + (k * (l - 60)) / 9;
    const y = deep(x / l);
    P.add(poly(ribbon(cr([[x, y - 5], [x + 3, y + 6], [x - 2 + 8 * hash(k), y + 11 + 9 * hash(k + 2)]], false, 5), (u) => 3 * (1 - u) + 0.5)), C[1], true, { lw: 1.2, lc: C[4] });
  }
  const under = [];
  for (let k = 12; k >= 1; k--) under.push([(l * k) / 12 + 2, deep(k / 12)]);
  const s = P.add(poly([...cr([[4, 56], [-8, 40], [-13, 22], [-6, 4], [12, 0]], false, 6), [l - 2, 0], ...cr([[l + 14, 2], [l + 22, 5], ...under, [4, 56]], false, 5)]), lin(0, 0, 0, 58, [[0, mixHex(C[1], C[0], 0.5)], [0.22, C[1]], [0.7, C[2]], [1, C[3]]]), true, { lw: 2.4, lc: C[4] });
  P.detail(poly(ribbon(cr([[0, 60], [l * 0.3, 48], [l * 0.7, 32], [l, 10]], false, 8), () => 16, { n: 1 })), rgba(C[4], 0.3), { clip: s, blur: 4 });
  for (let k = 0; k < 18; k++) {
    const x = 14 + (k * (l - 30)) / 18;
    const t = deep(x / l);
    const y = k % 2 ? t * 0.22 : t * 0.74;
    P.stroke(cr([[x, y - t * 0.14], [x + 3, y], [x + 1, y + t * (0.1 + 0.16 * hash(k))]], false, 4), rgba(C[3], 0.6), 1.6, { clip: s });
  }
  P.stroke([[8, 3], [l, 3]], rgba(C[0], 0.9), 2, { clip: s });
  P.band(s, [[20, 11], [l * 0.56, 8.4]], (u) => 5 * Math.sin(Math.PI * u) + 0.4, rgba('#ffffff', 0.55), { blur: 0.7 });
}, { out: VEG.carrot[4], lw: 2.2 });
// the hoard: every left sock anybody ever missed
export const sockHeap = () => piece('ch:sockheap', [-58, -58, 58, 6], (P) => {
  const put = (x, y, a, c, s = 1) => {
    const C = CLOTH[c];
    const [co, si] = [Math.cos(a) * s, Math.sin(a) * s];
    const q = ([u, v]) => [x + u * co - v * si, y + u * si + v * co];
    const sh = P.add(poly(cr([[-4.5, -12], [4.5, -12], [4.8, 0], [10, 4], [10.5, 9], [5, 11.5], [-1, 10], [-4.6, 4]].map(q), true, 5)), lin(...q([-6, 0]), ...q([8, 2]), [[0, mixHex(C[1], C[0], 0.4)], [1, C[2]]]), true, { lw: 1.5, lc: C[4] });
    for (const v of [-8, -3]) P.stroke([q([-6, v]), q([7, v])], C[3], 2.6 * s, { clip: sh });
    P.detail(ell(...q([9.4, 7]), 4 * s, 5 * s, a), rgba(C[0], 0.9), { clip: sh });
  };
  P.detail(poly(cr([[-44, 3], [-30, -18], [-8, -38], [8, -40], [28, -22], [44, 3]], true, 6)), '#4c2444');
  for (let r = 0; r < 5; r++) {
    const m = Math.round(8 - r * 1.6);
    for (let k = 0; k < m; k++) {
      const u = m < 2 ? 0 : (k / (m - 1)) * 2 - 1;
      put(u * (36 - r * 7.4) + 5 * (hash(k + r * 9) - 0.5), -7 - r * 8.6 + 3 * u * u, (hash(k * 3 + r) - 0.5) * 3.6, Math.floor(hash(k * 5 + r * 2) * 6), 1.04);
    }
  }
}, { out: '#54507c', lw: 1.5 });
