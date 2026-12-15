// Nightquill's corner of the Watch Loft (render/watchloft/): the limb her bed is built on, the nest, the patchwork quilt,
// her other nightcap, her slippers; what's hung from the beam; and the low branch under it all, which you can stand on.
import { TAU, cr, poly, ell, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { hash, woodLimb } from '../canopydoor/paint.js';
import { mossCap } from '../kitchengarden/wall.js';
import { inked } from './wall.js';
import { BRASS, NIGHT, CREAM, LOG, P0, moon, star, feather, mug, cushion } from './pieces.js';

// ---------- Her bed ----------
const LIMB = [[1430, 384], [1364, 398], [1290, 408], [1200, 412], [1120, 404], [1062, 388]];
export const roostLimbPiece = () => piece('wl:roostlimb', [1030, 340, 1420, 440], (P) => {
  P.detail(poly(ribbon(LIMB.map(([x, y]) => [x, y + 12]), (u) => 32 - 14 * u, { n: 16 })), 'rgba(16,8,20,0.4)', { blur: 5 });
  // (a side shoot, three leaves on it)
  woodLimb(P, [[1104, 402], [1086, 388], [1078, 372]], (u) => 8 - 4 * u, { C: LOG, seed: 83, lines: 1 });
  woodLimb(P, LIMB, (u) => 34 - 18 * u, { C: LOG, seed: 81, lines: 5 });
  for (const [x, y, a] of [[1066, 380, -2], [1074, 370, -0.9], [1083, 368, 0.5]]) {
    const q = ([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
    inked(P, poly(cr([[0, 1], [-5, -4], [-4, -11], [0, -14], [4, -11], [5, -4]].map(q), true, 5)), lin(0, y - 12, 0, y + 4, [[0, '#a8d88a'], [1, '#5a9a5c']]), '#274a38', 1.4);
    P.stroke([[0, 0], [0, -10]].map(q), 'rgba(236,255,214,0.8)', 1.1);
  }
  mossCap(P, LIMB, (u) => 34 - 18 * u, 0.1, 0.28, 7, 10, 6);
}, { lw: 0 });
export const nestPiece = (front) => piece(`wl:nest${front}`, [-96, -46, 96, 34], (P) => {
  if (!front) {
    const b = poly(cr([[-80, -6], [-60, -18], [0, -24], [60, -18], [80, -6], [0, 6]], true, 6));
    inked(P, b, '#4a3234', '#2c1c22', 1.8);
    // her pillow against the back of it
    const p = poly(cr([[34, -8], [32, -28], [38, -36], [56, -40], [72, -36], [77, -26], [74, -8]], true, 5));
    inked(P, p, lin(34, -40, 76, -8, [[0, '#ffffff'], [1, '#cfc6ee']]), '#4c4690', 1.7);
    P.stroke(cr([[38, -30], [54, -34], [70, -31]], false, 4), 'rgba(122,114,196,0.45)', 1.4, { clip: p });
    moon(P, 66, -20, 5.4, BRASS[1], BRASS[3], 1.1);
    return;
  }
  // twigs wound round and round, a stray end or two
  const b = poly(cr([[-86, -8], [-70, -5], [-34, -1], [0, 0], [34, -1], [70, -5], [86, -8], [84, 8], [62, 22], [22, 29], [-22, 29], [-62, 22], [-84, 8]], true, 6));
  inked(P, b, lin(0, -8, 0, 30, [[0, '#9a6e54'], [1, '#4c3230']]), '#2c1c22', 2);
  for (let i = 0; i < 30; i++) {
    const y = -6 + 34 * ((i * 0.618) % 1);
    const x = -88 + 150 * hash(i * 2.9);
    const w = 34 + 30 * hash(i * 5.3);
    const d = 6 + 5 * hash(i * 7.7);
    const L = cr([[x, y - 3], [x + w * 0.5, y + d * 0.5], [x + w, y - 1 + 4 * hash(i)]], false, 5);
    P.stroke(L, '#37221f', 4.4, { clip: b });
    P.stroke(L, ['#c8966c', '#a87658', '#8a5e4a', '#dcae80'][i % 4], 2.4, { clip: b });
  }
  P.detail(b, 'rgba(0,0,0,0)', { clip: b, stroke: 'rgba(44,28,34,0.35)', slw: 4 });
  // down tucked in along the rim
  for (const [x, y, r] of [[-70, -6, 7], [-58, -4, 6], [66, -6, 7], [78, -8, 5.4]]) {
    inked(P, poly(cr([...Array(7)].map((_, k) => [x + Math.cos((k / 7) * TAU) * r * (0.85 + 0.3 * hash(k + x)), y + Math.sin((k / 7) * TAU) * r * 0.6]), true, 5)), '#fff4e2', '#8a6a5c', 1.2);
  }
  feather(P, -80, 2, 18, 1);
  feather(P, 84, 4, 16, -0.8);
}, { lw: 0 });
// the patchwork quilt, over whoever's in it
export const quiltPiece = () => piece('wl:quilt', [-74, -40, 60, 16], (P) => {
  const b = poly(cr([[-68, -6], [-62, -20], [-40, -29], [-8, -31], [22, -28], [42, -20], [46, -8], [38, 2], [24, 8], [10, 4], [-6, 10], [-24, 5], [-42, 9], [-60, 4]], true, 6));
  inked(P, b, '#8478c8', '#33264c', 1.8);
  const C = ['#e8d4bc', '#6a62b4', '#c88a9c', '#c8b4f0', '#8ab0d8', '#f0c0a0', '#a08ad0'];
  const at = (c, r) => [-70 + c * 15 + r * 3, -34 + r * 12 + 9 * ((c * 15 - 58) / 58) ** 2 * (r ? 0.5 : 1)];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    const q = poly([at(c, r), at(c + 1, r), at(c + 1, r + 1), at(c, r + 1)]);
    P.detail(q, C[(c * 2 + r * 3) % 7], { clip: b });
    P.stroke([at(c, r), at(c + 1, r), at(c + 1, r + 1)], 'rgba(255,255,255,0.75)', 1, { clip: b, dash: [2, 2] });
    if ((c + r) % 4 === 1) {
      const [x, y] = [at(c, r)[0] + 8, at(c, r)[1] + 6];
      P.detail(ell(x, y, 2.4, 2.4), 'rgba(255,255,255,0.65)', { clip: b });
    }
  }
  // its turned-down edge
  const E = cr([[24, -29], [44, -22], [49, -8], [40, 3]], false, 5);
  P.stroke(E, '#33264c', 8.4);
  P.stroke(E, '#fff6ea', 5.4);
  P.stroke(cr([[-56, -18], [-30, -26], [0, -27]], false, 5), 'rgba(255,255,255,0.35)', 3, { clip: b, blur: 1 });
}, { lw: 0 });
// her other nightcap, hung by its cuff: the back of the opening, and the rest
export const capPiece = (front) => piece(`wl:cap${front}`, [-30, -2, 30, 78], (P) => {
  if (!front) {
    for (const s of [-1, 1]) for (const [c, w] of [['#4a2c1c', 3], ['#d8b078', 1.3]]) P.stroke([[0, 0], [s * 17, 24]], c, w);
    inked(P, ell(0, 25, 20, 5), '#2c2658', NIGHT[4], 1.5);
    return;
  }
  const b = poly(cr([[-20, 26], [-19, 38], [-12, 52], [-3, 62], [8, 66], [13, 60], [11, 54], [17, 42], [20, 26], [0, 31]], true, 6));
  inked(P, b, lin(-18, 24, 14, 66, [[0, '#a498ec'], [0.6, '#6a60b8'], [1, '#463e88']]), NIGHT[4], 1.8);
  for (const [y, d] of [[42, 0], [54, 3]]) P.stroke(cr([[-22, y], [d, y + 6], [22, y - 1]], false, 5), 'rgba(232,222,255,0.8)', 4, { clip: b });
  inked(P, ell(14, 68, 6.4, 6.2), rad(12, 66, 9, [[0, '#ffffff'], [1, '#cfc6ee']]), NIGHT[3], 1.5);
  const c = poly(cr([[-22, 24], [-12, 28], [0, 29.4], [12, 28], [22, 24], [22, 32], [12, 36], [0, 37.4], [-12, 36], [-22, 32]], true, 5));
  inked(P, c, lin(0, 24, 0, 37, [[0, '#ffffff'], [1, '#d4ccf2']]), NIGHT[3], 1.6);
  for (let k = -3; k <= 3; k++) P.stroke([[k * 5.6, 30 + (3 - Math.abs(k)) * 0.7], [k * 5.6 + 0.4, 33 + (3 - Math.abs(k)) * 0.8]], 'rgba(122,114,196,0.5)', 1.4, { clip: c });
}, { lw: 0 });
export const slippersPiece = () => piece('wl:slippers', [-26, -20, 30, 4], (P) => {
  P.detail(ell(2, 0, 24, 2.6), 'rgba(16,8,20,0.5)', { blur: 1.6 });
  for (const x of [11, -9]) {
    const b = poly(cr([[x - 12, 0.6], [x - 13, -6], [x - 9, -8], [x - 4, -7.4], [x + 1, -11], [x + 8, -10.4], [x + 12.6, -5], [x + 12, 0.6], [x, 1.4]], true, 5));
    // (with the faces of owls)
    for (const s of [-1, 1]) inked(P, poly(cr([[x + 5.6 + s * 2.4, -9], [x + 5.6 + s * 4.6, -14], [x + 5.6 + s * 6.8, -8]], true, 4)), '#9488dc', NIGHT[4], 1.4);
    inked(P, b, lin(0, -11, 0, 1, [[0, '#b4a8f0'], [1, '#7a6ec4']]), NIGHT[4], 1.6);
    P.detail(ell(x - 8, -6.4, 4, 2), '#4a4290', { clip: b });
    for (const s of [-1, 1]) {
      P.detail(ell(x + 5.6 + s * 2.8, -6.6, 2.7, 2.7), '#fffaf0', { stroke: NIGHT[3], slw: 0.9 });
      P.detail(ell(x + 5.6 + s * 2.6, -6.4, 1.2, 1.2), '#2a2658');
    }
    P.detail(poly(cr([[x + 4.4, -5], [x + 6.8, -5], [x + 5.6, -2.6]], true, 3)), BRASS[2], { stroke: BRASS[4], slw: 0.7 });
  }
}, { lw: 0 });

// ---------- Hung up ----------
export const charmPiece = (len, v) => piece(`wl:charm${len},${v}`, [-14, -2, 14, len + 42], (P) => {
  P.stroke([[0, -2], [0, len]], '#5c4438', 2.4);
  P.stroke([[0, -2], [0, len]], '#e8d4b4', 1);
  feather(P, 3.4, len + 12, 17, -0.3);
  feather(P, -1.6, len + 12, 23, 0.14);
  inked(P, ell(0, len + 13, 2.3, 2.3), '#b48cd8', '#4a2c54', 1);
  if (v) star(P, 0, len + 5, 7.4);
  else moon(P, 1.6, len + 5, 7.4);
}, { lw: 0 });
export const lavenderPiece = (len) => piece(`wl:lavender${len}`, [-16, -2, 16, len + 42], (P) => {
  P.stroke([[0, -2], [0, len + 2]], '#4a2c1c', 2.8);
  P.stroke([[0, -2], [0, len + 2]], '#d8b078', 1.2);
  for (const [dx, h] of [[-9, 30], [9, 29], [-4.6, 34], [4.6, 33], [0, 36]]) {
    const L = cr([[dx * 0.16, len], [dx * 0.3, len + 8], [dx, len + h - 14]], false, 5);
    P.stroke(L, '#2f5a40', 2.4);
    P.stroke(L, '#7fb878', 1.1);
    for (let k = 0; k < 4; k++) for (const s of k === 3 ? [0] : [-1.7, 1.7]) inked(P, ell(dx * (1 + 0.05 * k) + s, len + h - 13 + k * 4, 2.4, 2.5), k % 2 ? '#9a84e4' : '#b8a4f4', '#463a8c', 1);
  }
  inked(P, P0(-3.4, len + 1, 6.8, 5, 1.6), '#e8c088', '#5c3c2c', 1.2);
}, { lw: 0 });
export const scarfPiece = () => piece('wl:scarf', [-16, -10, 16, 92], (P) => {
  for (const [a, b, h, s] of [[-2, 7, 66, 1], [-8, 2, 80, 0]]) {
    const t = poly(cr([[a - 1, 4], [a + 2, -1], [b + 1, -1], [b + 3, 5], [b + 2, h * 0.5], [b + 3, h], [a - 1, h], [a - 2, h * 0.5]], true, 5));
    for (let k = 0; k < 4; k++) {
      const x = a + 0.6 + (k * (b - a + 1)) / 3;
      P.stroke([[x, h - 1], [x, h + 6]], '#4e2440', 3.2);
      P.stroke([[x, h - 1], [x, h + 5.6]], '#ffe8d8', 1.5);
    }
    inked(P, t, '#c46a8c', '#4e2440', 1.6);
    for (let y = 8 + s * 5; y < h - 4; y += 14) P.detail(poly(cr([[a - 5, y], [(a + b) / 2, y + 2], [b + 6, y], [b + 6, y + 6], [(a + b) / 2, y + 8], [a - 5, y + 6]], true, 3)), '#ffe8d8', { clip: t });
    P.stroke(cr([[a + 3, 4], [a + 2, h * 0.5], [a + 3, h - 2]], false, 4), 'rgba(255,255,255,0.3)', 2, { clip: t });
  }
  inked(P, P0(-3, -8, 6, 11, 2), LOG[1], LOG[4], 1.4);
}, { lw: 0 });

// ---------- The low branch ----------
export const perchPiece = (w) => piece(`wl:perch${w}`, [-16, -32, w + 34, 48], (P) => {
  // (grown out of the arch over the way on: it thickens into it)
  const L = [[w + 8, 12], [w - 4, 8], [w * 0.82, 6], [w * 0.5, 8], [w * 0.2, 7], [0, 8]];
  const W = (u) => 17 + 7 * (1 - Math.min(1, u * 6)) ** 2 - 2 * u;
  P.detail(poly(ribbon(L.map(([x, y]) => [x, y + 10]), W, { n: 16 })), 'rgba(16,8,20,0.4)', { blur: 4 });
  // her cushions
  cushion(P, w * 0.58, 1, 40, 16, ['#b4a8f0', '#7266bc'], NIGHT[4]);
  star(P, w * 0.58 - 3, -8, 4, BRASS[1], BRASS[3], 0.9);
  cushion(P, w * 0.71, 1, 30, 14, ['#f0a8b8', '#c06484'], '#5a2440');
  // her late cup
  inked(P, ell(w - 25, -1, 10, 2.4), CREAM[0], CREAM[3], 1.2);
  mug(P, w - 27, -1.6, 5.2, ['#f4b8a4', '#d07c70'], '#5c2c34');
  woodLimb(P, L, W, { C: LOG, seed: 88, lines: 4 });
  // its cut end, ringed
  inked(P, ell(-2, 8, 5.4, 8), rad(-2, 8, 8, [[0, '#ffe2b8'], [1, '#d09a6c']]), LOG[4], 1.7);
  for (const r of [0.66, 0.34]) P.detail(ell(-2, 8, 5.4 * r, 8 * r), 'rgba(0,0,0,0)', { stroke: 'rgba(130,76,50,0.65)', slw: 1.1 });
  mossCap(P, L, W, 0.6, 0.78, 12, 7, 6);
}, { lw: 0 });
