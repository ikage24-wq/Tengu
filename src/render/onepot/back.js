// The far view of the Tea Terraces: you are inside a cup. The sky is white glaze with a gold rim at the very top of it, and
// somebody has painted it in cobalt, wash over wash: clouds, mountains, a pagoda, a bridge and a willow. At night the glaze
// goes cobalt and the painting goes white. Nearer than that the hills are really there.
import { drawPiece } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { dot, star } from '../livekit.js';
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, COBALT, GOLD, leaf, glow, mod } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const NONE = { out: 'rgba(0,0,0,0)', lw: 0 };
// a wash `a` strong: cobalt thinned over the white by day, white thinned over the cobalt by night
const wash = (n, a) => (n ? mixHex('#2c4790', '#e4edff', a * 0.8) : mixHex('#eaf3ee', a > 0.7 ? COBALT[3] : '#4a72c4', a > 0.7 ? a : a * 1.15));

export const glaze = (w) => piece(`tea:far:glaze:${w}`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#c6e0e8'], [0.36, '#e2f0ee'], [0.72, '#f6f8ec'], [1, '#fdf4dc']]));
  // the light sliding round the inside of the cup
  P.detail(poly(cr([[w * 0.08, -20], [w * 0.2, -20], [w * 0.15, 130], [w * 0.17, 300], [w * 0.09, 300], [w * 0.05, 130]], true, 8)), rgba('#ffffff', 0.4), { blur: 14 });
  P.detail(poly(cr([[w * 0.235, -20], [w * 0.255, -20], [w * 0.21, 130], [w * 0.225, 260], [w * 0.21, 260], [w * 0.19, 130]], true, 8)), rgba('#ffffff', 0.34), { blur: 5 });
}, NONE);
const RIM = 34;
export const rim = (w) => piece(`tea:far:rim:${w}`, [0, -90, w, 76], (P) => {
  // (round, the way a cup's mouth is from inside it: highest in the middle)
  const at = (y) => Array.from({ length: 41 }, (_, i) => { const u = i / 40; return [w * u, y + RIM * (2 * u - 1) ** 2]; });
  const band = (y0, y1) => poly([...at(y0), ...at(y1).reverse()]);
  P.detail(band(22, -2), rgba('#5c84a0', 0.2), { blur: 8 });
  P.detail(poly([[0, -90], [w, -90], ...at(0).reverse()]), lin(0, -60, 0, RIM, [[0, '#ffffff'], [1, '#e6f1fa']]));
  P.detail(band(-25, -23.4), '#5c82d0'); P.detail(band(-19, -13), '#5c82d0');
  P.detail(band(-2, 1.4), GOLD[0]); P.detail(band(1.2, 5), GOLD[2]); P.detail(band(5, 7), GOLD[3]);
}, NONE);
const rimNight = (w) => piece(`tea:far:rimnight:${w}`, [0, -90, w, 76], (P) => { P.detail(poly([[0, -90], [w, -90], ...Array.from({ length: 41 }, (_, i) => { const u = 1 - i / 40; return [w * u, 7 + RIM * (2 * u - 1) ** 2]; })]), rgba('#18245c', 0.62)); }, NONE);

// ---------- the painting ----------
// one shape of colour, laid on wet: pale in the middle, the colour gathered along its top edge, gone at its foot
const laid = (P, s, n, a, y0, y1) => {
  P.detail(s, lin(0, y0, 0, y1, [[0, wash(n, a)], [0.55, rgba(wash(n, a * 0.62), 0.9)], [1, rgba(wash(n, a * 0.3), 0)]]));
};
const CLOUDS = [
  [[0, 0], [14, -9], [34, -7], [46, -22], [72, -28], [94, -17], [112, -21], [132, -11], [150, -9], [176, 0]],
  [[0, 0], [18, -7], [40, -12], [58, -25], [82, -22], [96, -12], [128, -8], [150, 0]],
  [[0, 0], [20, -6], [44, -8], [58, -20], [80, -18], [98, -33], [128, -30], [144, -15], [168, -14], [186, -5], [216, 0]],
];
export const cloud = (k, n) => piece(`tea:far:cloud${k}:${n}`, [-40, -44, CLOUDS[k].at(-1)[0] + 46, 22], (P) => {
  const l = CLOUDS[k]; const w = l.at(-1)[0];
  const s = poly([...cr(l, false, 8), ...cr([[w, 0], [w + 30, 3], [w * 0.7, 7], [w * 0.3, 6], [-28, 4], [0, 0]], false, 8)]);
  P.detail(s, lin(0, -34, 0, 8, n ? [[0, wash(1, 0.74)], [0.5, wash(1, 0.44)], [1, wash(1, 0.24)]] : [[0, '#ffffff'], [0.5, '#f2f8fa'], [1, wash(0, 0.3)]]));
  P.detail(poly([...cr(l.map(([x, y]) => [x + 5, y + 10]), false, 8), [w + 6, 8], [0, 8]]), lin(0, -20, 0, 8, [[0, rgba(wash(n, 0.36), 0.75)], [1, rgba(wash(n, 0.2), 0)]]), { clip: s, blur: 2 });
  for (const [a, b, y, h] of [[-0.1, 0.5, 11, 2], [0.4, 1.12, 14, 1.6]]) P.detail(poly(ribbon([[w * a, y], [w * (a + b) / 2, y - 1], [w * b, y]], (u) => h * 2 * Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, u))), { n: 8 })), rgba(wash(n, 0.42), 0.6));
}, NONE);
const MW = 780;
const PEAKS = [[96, 74, 150, 0.2], [318, 104, 178, 0.24], [560, 70, 150, 0.19], [716, 92, 140, 0.22], [206, 50, 120, 0.36], [442, 70, 144, 0.42], [640, 48, 126, 0.36]];
export const mountains = (n) => piece(`tea:far:mount:${n}`, [-190, -130, MW + 190, 110], (P) => {
  for (const [j, [x, h, w, a]] of PEAKS.entries()) {
    const q = (k) => 0.9 + 0.2 * hash(j * 3 + k);
    const l = [[x - w, 34], [x - w * 0.62, -h * 0.2 * q(1)], [x - w * 0.36, -h * 0.5 * q(2)], [x - w * 0.14, -h * 0.9], [x + w * 0.03, -h], [x + w * 0.18, -h * 0.76], [x + w * 0.38, -h * 0.52 * q(3)], [x + w * 0.62, -h * 0.2 * q(4)], [x + w, 34]];
    const s = poly(cr(l, false, 8));
    if (j > 3) P.detail(s, lin(0, -h, 0, 34, [[0, wash(n, a * 0.2)], [0.6, rgba(wash(n, a * 0.2), 0.5)], [1, rgba(wash(n, 0.1), 0)]]));
    laid(P, s, n, a, -h, 34);
    // the side away from the light, one broad brush of it
    P.detail(poly(cr([[x + w * 0.03, -h - 2], [x + w * 0.2, -h * 0.76], [x + w * 0.4, -h * 0.5], [x + w * 0.66, -h * 0.16], [x + w * 0.36, 10], [x + w * 0.2, -h * 0.24], [x + w * 0.09, -h * 0.5]], true, 7)), lin(0, -h, 0, 10, [[0, wash(n, a * 1.5)], [1, rgba(wash(n, a * 1.2), 0)]]), { clip: s, blur: 1.6 });
    // and a paler brush down the near side
    P.detail(poly(cr([[x - w * 0.02, -h * 0.94], [x - w * 0.12, -h * 0.6], [x - w * 0.3, -h * 0.26], [x - w * 0.16, -h * 0.2], [x - w * 0.03, -h * 0.5]], true, 7)), rgba(n ? '#e8f0ff' : '#ffffff', 0.2), { clip: s, blur: 4 });
  }
}, NONE);
export const boat = (n) => piece(`tea:far:boat:${n}`, [-28, -40, 30, 12], (P) => {
  P.detail(poly(cr([[-20, -4], [0, -1], [22, -6], [13, 3], [-12, 3]], true, 6)), wash(n, 0.8));
  P.detail(poly(cr([[2, -36], [13, -27], [17, -15], [15, -6], [2, -5]], true, 5)), lin(0, -36, 0, -5, [[0, wash(n, 0.3)], [1, wash(n, 0.5)]]));
  for (const y of [-28, -20, -12]) P.stroke([[2, y], [15, y + 2]], rgba(wash(n, 0.66), 0.8), 1);
  P.stroke([[1, -1], [1, -38]], wash(n, 0.8), 1.5);
  for (const [y, w] of [[6, 20], [9, 12]]) P.detail(ell(0, y, w, 0.8), rgba(wash(n, 0.5), 0.5));
}, NONE);
const BW = 860;
// an island with a pagoda on it, a bridge over to a willow
const SPAN = [[262, 8], [296, -10], [340, -19], [384, -19], [424, -8], [452, 8]];
const pine = (P, n, x, y, h, s = 1) => { P.detail(poly(ribbon([[x, y], [x + 3 * s, y - h * 0.5], [x - 2 * s, y - h]], (u) => lerp(4, 1.8, u), { n: 6 })), wash(n, 0.74)); for (const [dx, dy, w] of [[-9, 0.5, 13], [10, 0.66, 14], [-5, 0.88, 13], [3, 1.08, 10]]) P.detail(poly(cr([[x + (dx - w) * s, y - h * dy + 2], [x + (dx - w * 0.4) * s, y - h * dy - 6], [x + (dx + w * 0.5) * s, y - h * dy - 5], [x + (dx + w) * s, y - h * dy + 2], [x + dx * s, y - h * dy + 4]], true, 5)), lin(0, y - h * dy - 6, 0, y - h * dy + 4, [[0, wash(n, 0.52)], [1, wash(n, 0.76)]])); };
export const scene = (n) => piece(`tea:far:scene:${n}`, [-10, -170, BW + 10, 70], (P) => {
  const isle = (x0, x1, d = 0) => { const s = poly([...cr([[x0, 13 + d], [lerp(x0, x1, 0.16), 4 + d], [lerp(x0, x1, 0.46), 0 + d], [lerp(x0, x1, 0.84), 4 + d], [x1, 13 + d]], false, 8), ...cr([[x1, 13 + d], [lerp(x0, x1, 0.6), 22 + d], [lerp(x0, x1, 0.3), 21 + d], [x0, 13 + d]], false, 6)]); P.detail(s, lin(0, d, 0, 22 + d, [[0, wash(n, 0.34)], [0.5, wash(n, 0.5)], [1, wash(n, 0.66)]])); };
  for (let k = 0; k < 15; k++) { const x = BW * hash(k * 1.9); const y = 22 + 34 * hash(k * 2.7); const w = 24 + 34 * hash(k); P.detail(poly(ribbon([[x, y], [x + w / 2, y + 1.4], [x + w, y]], (u) => 2.4 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, u))), { n: 6 })), rgba(wash(n, 0.4), 0.6)); }
  isle(56, 284); isle(434, 628); isle(690, 806, 7);
  // the pagoda: each roof one dark stroke turned up at its ends
  for (let k = 0; k < 4; k++) {
    const [x, y, w] = [150, 3 - k * 25, 34 - k * 5.2];
    P.detail(rect(x - w * 0.6, y - 19, w * 1.2, 19), lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, wash(n, 0.14)], [1, wash(n, 0.36)]]));
    for (const d of [-0.28, 0.28]) P.detail(poly(cr([[x + d * w - 3, y], [x + d * w - 3, y - 9], [x + d * w, y - 13], [x + d * w + 3, y - 9], [x + d * w + 3, y]], false, 3)), wash(n, 0.66));
    P.detail(poly([...cr([[x - w - 10, y - 25], [x - w * 0.55, y - 20], [x - 4, y - 33], [x + 4, y - 33], [x + w * 0.55, y - 20], [x + w + 10, y - 25]], false, 6), ...cr([[x + w + 4, y - 17.6], [x, y - 16.4], [x - w - 4, y - 17.6]], false, 5)]), lin(0, y - 33, 0, y - 16, [[0, wash(n, 0.62)], [1, wash(n, 0.84)]]));
  }
  P.detail(poly(ribbon([[150, -98], [150, -126]], (u) => lerp(5, 1, u), { n: 4 })), wash(n, 0.82)); for (const y of [-108, -114]) P.detail(ell(150, y, 4, 1.5), wash(n, 0.82));
  pine(P, n, 226, 5, 38); pine(P, n, 88, 6, 28, -1); pine(P, n, 748, 11, 34);
  // the bridge
  const b = cr(SPAN, false, 8);
  P.detail(poly([...b, ...b.slice().reverse().map(([x, y]) => [x, y + 7])]), lin(0, -20, 0, 14, [[0, wash(n, 0.46)], [1, wash(n, 0.7)]]));
  for (const x of [306, 360, 412]) P.detail(poly([[x - 4, -10], [x + 4, -10], [x + 5, 26], [x - 5, 26]]), lin(0, -10, 0, 26, [[0, wash(n, 0.6)], [1, rgba(wash(n, 0.5), 0)]]));
  P.stroke(b.map(([x, y]) => [x, y - 11]), wash(n, 0.6), 1.7); for (let k = 2; k < b.length; k += 5) P.stroke([b[k], [b[k][0], b[k][1] - 13]], wash(n, 0.6), 1.5);
}, NONE);
// the willow stands by itself, so the wind can have it: its foot at (0, 0)
export const willow = (n) => piece(`tea:far:willow:${n}`, [-96, -150, 104, 8], (P) => {
  const limb = (l, w0, w1) => P.detail(poly(ribbon(l, (u) => lerp(w0, w1, u), { n: 8 })), wash(n, 0.78));
  // a fall of it: from a branch, over, and down to a point, drawn in one stroke that thins as it goes
  const hang = (x, y, out, l, w, t, seed) => {
    const bend = 5 * (hash(seed * 2.7) - 0.5);
    P.detail(poly(ribbon([[x, y], [x + out * 0.6, y + 2], [x + out, y + l * 0.3], [x + out * 1.06 + bend, y + l * 0.68], [x + out + bend * 1.6, y + l]], (u) => w * Math.sin(Math.PI * (u < 0.3 ? 0.04 + 1.4 * u : 0.46 + 0.525 * ((u - 0.3) / 0.7))) ** 0.9 + 0.2, { n: 10 })), lin(0, y, 0, y + l, [[0, wash(n, t)], [0.6, wash(n, t * 0.9)], [1, rgba(wash(n, t * 0.7), 0.5)]]));
  };
  const crown = (u) => -100 - 30 * Math.sin(u * Math.PI) ** 0.8;
  // the round of its head, in one wash; the far side of it, then the branches, then the near side
  P.detail(poly([...cr([[-72, -78], [-71, -97], [-59, -111], [-46, -114], [-34, -126], [-14, -128], [2, -135], [22, -130], [36, -129], [50, -117], [66, -112], [79, -97], [82, -78]], false, 8), ...cr([[80, -78], [64, -92], [44, -84], [26, -98], [6, -92], [-16, -99], [-34, -86], [-54, -93], [-70, -78]], false, 6)]), lin(0, -137, 0, -78, [[0, wash(n, 0.3)], [0.55, wash(n, 0.36)], [1, rgba(wash(n, 0.3), 0.5)]]));
  for (let k = 0; k < 22; k++) { const u = k / 21; const d = (u - 0.5) * 2; hang(d * 62 + 6, crown(u) + 8 * hash(k), d * 24, 46 + 34 * hash(k * 2.3) + 14 * Math.abs(d), 8, 0.22 + 0.1 * hash(k), k + 40); }
  limb([[4, 4], [-4, -36], [10, -72], [0, -104]], 15, 6); limb([[4, -60], [28, -90], [56, -98], [72, -94]], 7, 1.6); limb([[2, -80], [-22, -108], [-50, -108], [-64, -98]], 6, 1.6); limb([[2, -94], [14, -116], [32, -120]], 5, 1.6);
  for (let k = 0; k < 24; k++) { const u = (k + 0.5 * hash(k * 5.1)) / 24; const d = (u - 0.5) * 2; const gap = Math.abs(d + 0.06) < 0.2; hang(d * 60 + 5, crown(u) - 3 + 14 * hash(k * 3.1), d * 26, gap ? 20 + 10 * hash(k) : 50 + 44 * hash(k * 1.7), gap ? 6 : 5 + 3 * hash(k * 4.4), 0.36 + 0.22 * hash(k * 2.9), k); }
}, NONE);
// ---------- the hills that are really there ----------
const HW = 620;
export const jade = (k, n = 0) => piece(`tea:far:jade${k}:${n}`, [0, -190, HW, 320], (P) => {
  const ridge = (x) => -60 - 52 * Math.sin((x / HW) * TAU + k * 2.4) - 26 * Math.sin((x / HW) * TAU * 2 + k);
  const top = k ? (x) => ridge(x) * 0.8 + 26 : ridge;
  const xs = Array.from({ length: 63 }, (_, i) => i * 10);
  const s = poly([...xs.map((x) => [x, top(x)]), [HW, 330], [0, 330]]);
  P.detail(s, lin(0, -150, 0, 200, n ? (k ? [[0, '#2f6480'], [0.5, '#25506e'], [1, '#2c5078']] : [[0, '#3f659a'], [0.5, '#33568c'], [1, '#3a5c96']]) : k ? [[0, '#a4d0ae'], [0.5, '#88bba4'], [1, '#b4d4c6']] : [[0, '#c2e0cc'], [0.5, '#aed2c6'], [1, '#cfe3da']]));
  const [hi, lo, lit] = n ? (k ? ['#4f8c98', '#173a58', '#a8dcdc'] : ['#5c86b4', '#2a4a80', '#a8c8ec']) : k ? ['#c8e4a4', '#5f9c88', '#f6ffdc'] : ['#dcefc6', '#8cbcac', '#f6ffdc'];
  // tea going round it, row after row
  for (let m = 0; m < 10; m++) {
    const y = (x) => top(x) * (1 - m * 0.045) + 8 + m * 21 + 4 * Math.sin((x / HW) * TAU * 3 + m);
    const a = 1 - m * 0.07;
    P.detail(poly([...xs.map((x) => [x, y(x) + 8]), ...xs.slice().reverse().map((x) => [x, y(x) + 17])]), rgba(lo, 0.4 * a), { clip: s });
    P.detail(poly([...xs.map((x) => [x, y(x) - 1.5 * Math.abs(Math.sin(x * 0.0861 + m))]), ...xs.slice().reverse().map((x) => [x, y(x) + 8])]), rgba(hi, 0.5 * a), { clip: s });
    P.detail(poly([...xs.map((x) => [x, y(x) - 1.5 * Math.abs(Math.sin(x * 0.0861 + m))]), ...xs.slice().reverse().map((x) => [x, y(x) + 2.6])]), rgba(lit, 0.34 * a), { clip: s });
  }
  P.detail(poly([...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, top(x) + 5])]), rgba(lit, k ? 0.5 : 0.7), { clip: s });
  // groves in the folds of it
  if (k) for (const [u, z, m] of [[0.13, 1.1, 5], [0.46, 0.7, 3], [0.8, 0.9, 4]]) for (let i = 0; i < m; i++) { const x = u * HW + (i - (m - 1) / 2) * 17 * z; const y = top(x) + 8; const h = (17 + 13 * hash(u * 9 + i * 2.1)) * z; const w = (8 + 4 * hash(u * 7 + i)) * z; const H = h * 1.35; const tier = (v, q) => [[x - w * q, y - H * v + 4], [x - w * q * 0.5, y - H * v - H * 0.13], [x - w * q * 0.16, y - H * v - H * 0.25]]; const side = [...tier(0.1, 0.98), ...tier(0.34, 0.76), ...tier(0.58, 0.5)]; const t = poly([...side, [x, y - H], ...side.slice().reverse().map(([a, b]) => [2 * x - a, b])]); P.detail(rect(x - 1.4, y - 5, 2.8, 9), n ? '#234e66' : '#6f9a86'); const g = P.detail(t, lin(x - w, 0, x + w, 0, n ? [[0, '#4c8494'], [0.5, '#316478'], [1, '#234e66']] : [[0, '#a4d09c'], [0.5, '#82b996'], [1, '#68a08a']])); for (const [v, q] of [[0.1, 0.9], [0.34, 0.7], [0.58, 0.46]]) P.stroke([[x - w * q, y - H * v + 3], [x - w * q * 0.45, y - H * v - H * 0.12]], n ? rgba('#8cc4cc', 0.5) : rgba('#e4f4c0', 0.75), 1.6, { clip: g }); }
}, NONE);
export const sunny = (n) => piece(`tea:far:disc:${n}`, [-80, -80, 80, 80], (P) => {
  if (n) { P.detail(ell(0, 0, 78, 78), rad(0, 0, 78, [[0, rgba('#e8f0ff', 0.46)], [0.5, rgba('#c4d6ff', 0.2)], [1, rgba('#c4d6ff', 0)]])); const s = P.detail(ell(0, 0, 31, 31), lin(-20, -26, 20, 28, [[0, '#ffffff'], [1, '#d6e2fa']])); for (const [x, y, r] of [[-9, -8, 8], [10, 4, 10], [-6, 14, 5]]) P.detail(ell(x, y, r, r * 0.82), rgba('#a8bdea', 0.34), { clip: s, blur: 1.6 }); return; }
  // gold leaf, rubbed on
  P.detail(ell(0, 0, 76, 76), rad(0, 0, 76, [[0, rgba('#ffe9a8', 0.7)], [0.45, rgba('#ffe9a8', 0.34)], [1, rgba('#ffe9a8', 0)]]));
  const s = P.detail(ell(0, 0, 29, 29), lin(-20, -22, 20, 24, [[0, '#fff3bc'], [0.5, '#f9d878'], [1, '#eebc60']]));
  P.detail(ell(-8, -9, 17, 12, -0.6), rgba('#fffbe0', 0.6), { clip: s, blur: 5 });
}, NONE);
export const farPieces = () => [0, 1].flatMap((n) => [cloud(0, n), cloud(1, n), cloud(2, n), mountains(n), scene(n), willow(n), boat(n), sunny(n), jade(0, n), jade(1, n)]);

export const MOON = 0.27;
export const moonAt = (rise) => 62 + rise * 0.028;

export function drawFar(ctx, cam, width, height, time, map, L) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y;
  const W = Math.ceil(width);
  const put = (pc, x, y, s = 1, a = 1) => { if (a < 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (s !== 1) ctx.scale(s, s); drawPiece(ctx, pc, 'fill'); ctx.restore(); };
  // a thing by day, and the same thing by night over it
  const m = Math.min(1, night / 0.92);
  const both = (fn, x, y, s = 1) => { if (m < 0.99) put(fn(0), x, y, s, 1); if (m > 0.01) put(fn(1), x, y, s, m); };
  ctx.save(); ctx.scale(1, height / 360); drawPiece(ctx, glaze(W), 'fill'); ctx.restore();
  if (night > 0.01) { const g = ctx.createLinearGradient(0, 0, 0, height); g.addColorStop(0, `rgba(22,34,92,${0.97 * m})`); g.addColorStop(0.6, `rgba(38,62,142,${0.95 * m})`); g.addColorStop(1, `rgba(72,106,180,${0.92 * m})`); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
  if (night > 0.02) for (let k = 0; k < 40; k++) { const [x, y] = [mod(k * 83.7, width), 8 + 190 * hash(k * 2.9)]; const r = 0.7 + 0.7 * hash(k * 5); dot(ctx, x, y, r, r, rgba('#ffffff', night * (0.35 + 0.55 * Math.abs(Math.sin(time * 0.7 + k))))); }
  // how far the rim of the cup has come down into view (from the top of the hill)
  const ry = Math.min(30, -311 + rise * 0.3);
  const under = Math.max(0, ry + 44);
  put(sunny(0), width * 0.72, 84 + rise * 0.03, 1, 1 - m); put(sunny(1), width * MOON, moonAt(rise), 1, m);
  // painted clouds, going round the cup
  const blow = map.live?.wind ? 3 : 1;
  for (let k = 0; k < 5; k++) { const go = phase(map, `tea:cloud${k}`, time, (3 + 2 * hash(k)) * blow); const x = mod(k * 271 + go, width + 320) - 270; both((n) => cloud(k % 3, n), x, [46, 118, 26, 164, 84][k] + rise * 0.02 + under, 0.6 + 0.4 * hash(k * 3 + 1)); }
  // painted mountains, and a painted boat along the foot of them
  {
    const go = cam.x * F[1]; const y = 206 + rise * 0.045;
    for (let i = Math.floor((go - 190) / MW); i * MW - go < width + 190; i++) both(mountains, i * MW - go, y);
    both(boat, mod(time * 5 - go, width + 120) - 60, y + 26 + Math.sin(time * 0.9));
  }
  // the bridge, and the willow leaning about in the wind
  {
    const go = cam.x * F[2]; const y = 214 + rise * 0.085;
    const sw = phase(map, 'tea:willow', time, 0.8 * blow);
    for (let i = Math.floor(go / BW); i * BW - go < width; i++) {
      const x = i * BW - go; both(scene, x, y);
      ctx.save(); ctx.translate(x + 530, y + 5); ctx.transform(1, 0, 0.035 * Math.sin(sw + i) + 0.014 * Math.sin(sw * 2.3) - (blow > 1 ? 0.12 : 0), 1, 0, 0); both(willow, 0, 0); ctx.restore();
    }
  }
  // the real hills, the mist in them, and the light catching on the tea
  const haze = mixHex('#f8faec', '#4c6cb4', Math.round(m * 8) / 8);
  for (const k of [0, 1]) {
    const f = k ? F[3] : F[3] * 0.72; const go = cam.x * f; const y = (k ? 262 : 226) + rise * f * 0.5;
    if (y - 190 < height) for (let i = Math.floor(go / HW); i * HW - go < width; i++) both((n) => jade(k, n), i * HW - go - 0.5, y, 1.002);
    const go2 = phase(map, `tea:mist${k}`, time, (k ? 6 : -4) * blow);
    for (let n = 0; n < 5; n++) { const r = 160; const x = mod((n * (width + 2 * r)) / 5 + go2, width + 2 * r) - r; glow(ctx, x, y + 34 + 7 * Math.sin(time * 0.3 + n), r, haze, (0.56 - 0.1 * k) * (1 - 0.5 * m), 46); }
    if (night < 0.6) for (let n = 0; n < 6; n++) { const u = mod(time * 0.35 + hash(n * 3 + k), 1); const x = mod(hash(n * 7 + k) * width * 2 - go, width); star(ctx, x, y - 22 + 64 * hash(n * 5 + Math.floor(time * 0.35 + hash(n * 3 + k))), 3.4 * Math.sin(u * Math.PI), 0.7 * (1 - night)); }
  }
  // and over all of it, when you're high enough up to see it, the rim of the cup
  if (ry > -44) { put(rim(W), 0, ry); if (m > 0.01) put(rimNight(W), 0, ry, 1, m); }
}
