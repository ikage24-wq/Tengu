// Under and round Sunny Dock: the green bank you come in on, the pier, and the sea below it cut open like a tank: its
// piles, its sand, and everything the stuck sailors have dropped overboard in three weeks.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { GRASS, SOIL } from '../practicefield/paint.js';
import { WOOD, GREY, ROPE, RED, CREAM, GOLD, NAVY, LILAC, hash, plank, rope, wound } from './paint.js';
import { fringe } from '../farkit.js';
import { groundY } from './layout.js';

export const STRIP = 560;

// ---------- The bank ----------
// a stone worn round: its foot in the earth, light on its shoulder
const stone = (P, x, y, r, clip, wet = 0) => {
  const b = poly(cr([0, 1, 2, 3, 4, 5, 6].map((i) => [x + Math.cos(i * 0.9) * r * (0.9 + 0.26 * hash(x + i)), y + Math.sin(i * 0.9) * r * 0.72 * (0.9 + 0.26 * hash(y + i))]), true, 7));
  if (clip) P.detail(ell(x + r * 0.12, y + r * 0.24, r * 1.14, r * 0.84), 'rgba(84,40,60,0.26)', { clip, blur: 2 });
  P.detail(b, lin(x - r * 0.6, y - r, x + r * 0.5, y + r, wet ? [[0, '#dce8ec'], [0.5, '#a4bccc'], [1, '#7490ac']] : [[0, '#f4e0d4'], [0.5, '#ccaca8'], [1, '#a08494']]), clip ? { clip } : {});
  P.detail(ell(x - r * 0.28, y - r * 0.34, r * 0.46, r * 0.18, -0.28), 'rgba(255,255,255,0.6)', { clip: b, blur: r * 0.07 });
  P.detail(ell(x + r * 0.2, y + r * 0.52, r * 0.9, r * 0.3), 'rgba(96,72,120,0.3)', { clip: b, blur: r * 0.12 });
};
export const bankPiece = (L) => piece('sd:land', [-20, L.GATE.y - 14, 530, L.H + 30], (P) => {
  const G = (x) => groundY(L, x);
  const top = [];
  for (let x = -30; x <= L.PIER + 8; x += 6) top.push([x, G(x)]);
  // its foot runs out under the pier and down to the sand
  const b = poly([...top, ...cr([[L.PIER + 8, L.GY + 4], [L.PIER + 9, L.GY + 20], [L.PIER + 24, L.GY + 38], [L.PIER + 34, L.GY + 60], [L.PIER + 62, L.GY + 80], [L.PIER + 78, L.GY + 102], [L.PIER + 106, L.BED + 10], [L.PIER + 116, L.H + 40]], false, 8), [-30, L.H + 40]]);
  P.add(b, lin(0, L.GATE.y, 0, L.H + 10, [[0, SOIL[0]], [0.26, SOIL[1]], [0.56, SOIL[2]], [1, '#7c5468']]), true, { lw: 1.6 });
  // soft beds of it, following the slope
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let x = -30; x <= 440; x += 20) pts.push([x, L.GATE.y + 38 + k * 32 + (Math.max(0, x) / 440) ** 1.4 * (24 - k * 3) + 5 * Math.sin(x * 0.014 + k * 2)]);
    P.detail(poly(ribbon(pts, (u) => 9 + 5 * Math.sin(u * 9 + k * 2), { n: 3, caps: false })), k % 2 ? 'rgba(255,224,180,0.22)' : 'rgba(96,48,64,0.15)', { clip: b, blur: 2 });
  }
  // the side the sea has at: darker, wet, blue light on it
  P.detail(poly(ribbon([[L.PIER + 12, L.GY + 6], [L.PIER + 34, L.GY + 46], [L.PIER + 78, L.GY + 98], [L.PIER + 110, L.H + 30]], () => 46, { n: 8, caps: false })), 'rgba(84,124,156,0.4)', { clip: b, blur: 9 });
  for (const [x, y, r, w] of [[70, 872, 10, 0], [88, 879, 6, 0], [196, 852, 7, 0], [L.PIER - 10, L.GY + 70, 8, 0], [L.PIER + 18, L.GY + 100, 13, 1], [L.PIER + 10, L.GY + 72, 9, 1], [L.PIER + 46, L.GY + 112, 20, 1], [L.PIER + 64, L.GY + 92, 21, 1], [L.PIER + 34, L.GY + 64, 17, 1], [L.PIER + 14, L.GY + 38, 13, 1], [L.PIER + 40, L.GY + 84, 9, 1]]) stone(P, x, y, r, w ? null : b, w);
  // weed where it's wet, floating out from between the stones
  for (const [x, y, n, l] of [[L.PIER + 22, L.GY + 26, 4, 17], [L.PIER + 50, L.GY + 52, 5, 22], [L.PIER + 84, L.GY + 80, 4, 20]]) for (let k = 0; k < n; k++) P.detail(poly(ribbon([[x - 4 + k * 3, y + k], [x + 5 + k * 4, y + l * 0.1 - 2], [x + 9 + k * 4, y + l * 0.5], [x + 6 + k * 5, y + l * (0.8 + 0.3 * hash(k + x))]], (u) => 3.6 * (1 - u * 0.8), { n: 6 })), lin(0, y, 0, y + l, [[0, k % 2 ? '#8cdcac' : '#68c4a0'], [1, '#44988c']]));
  // the turf, its blades hanging over
  const hem = fringe(L.PIER + 6, -24, (x) => G(x) + 2, 15, 5);
  const turf = poly([...top, [L.PIER + 8, L.GY + 4], ...hem, [-30, L.GATE.y + 6]]);
  P.detail(turf, 'rgba(84,44,60,0.22)', { clip: b, blur: 1.6 });
  P.detail(turf, lin(0, L.GATE.y, 0, L.GY + 16, [[0, GRASS[1]], [0.5, GRASS[2]], [1, '#58b060']]), { clip: b });
  P.stroke(top.map(([a, c]) => [a, c + 1.9]), GRASS[0], 2.8, { clip: b });
  for (let q = -20; q < L.PIER; q += 7 + hash(q) * 14) {
    const h = 2.4 + hash(q * 13) * 4;
    P.add(poly(ribbon([[q, G(q) + 1], [q + (hash(q) - 0.5) * 5, G(q) - h]], (u) => 2 * (1 - u * 0.7), { n: 4 })), hash(q * 2) > 0.5 ? GRASS[1] : GRASS[2], true, { lw: 0.8 });
  }
}, { out: OWN, lw: 1.6 });

// the sand the sea has laid up against its foot (drawn over it, so it has no hard end down there)
export const driftPiece = (L) => piece('sd:back:drift', [L.PIER + 20, L.BED - 24, L.PIER + 260, L.H + 30], (P) => {
  P.detail(poly(cr([[L.PIER + 50, L.H + 50], [L.PIER + 62, L.BED + 10], [L.PIER + 88, L.BED - 5], [L.PIER + 118, L.BED - 4], [L.PIER + 158, L.BED + 5], [L.PIER + 204, L.BED + 14], [L.PIER + 250, L.H + 50]], true, 7)), lin(0, L.BED - 6, 0, L.H + 10, [[0, '#f8ecbc'], [0.3, '#d8d4ac'], [1, '#78a8a4']]));
  P.stroke(cr([[L.PIER + 64, L.BED + 8], [L.PIER + 88, L.BED - 3], [L.PIER + 118, L.BED - 2], [L.PIER + 156, L.BED + 7]], false, 6), 'rgba(255,255,232,0.8)', 2.2);
}, { lw: 0 });

// ---------- The bottom of the sea ----------
// coral with many round-tipped fingers; a fan of lace; a dome, folded like a brain
const fingers = (P, x, y, s, C) => {
  const arm = (a, b, w, d) => {
    const m = [(a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.16, (a[1] + b[1]) / 2 + 1];
    P.detail(poly(ribbon([a, m, b], (u) => w * (1 - u * 0.24), { n: 6, caps: true })), lin(0, y - 32 * s, 0, y, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
    P.detail(ell(b[0] - w * 0.1, b[1] - w * 0.1, w * 0.3, w * 0.26), 'rgba(255,255,255,0.65)');
    if (d) for (const q of [-1, 1]) arm([a[0] + (b[0] - a[0]) * (0.5 + 0.08 * q), a[1] + (b[1] - a[1]) * (0.5 + 0.08 * q)], [b[0] + q * 6.4 * s, b[1] + (2 + 3 * hash(x + b[0] + q)) * s], w * 0.72, 0);
  };
  for (const [dx, h] of [[-15, 15], [14, 17], [-6, 25], [6, 29]]) arm([x + dx * 0.2 * s, y + 3], [x + dx * s, y - h * s], 4.6 * s, 1);
};
const fan = (P, x, y, s, C) => {
  const b = poly(cr([[x - 2, y + 2], [x - 17 * s, y - 13 * s], [x - 15 * s, y - 28 * s], [x - 2 * s, y - 35 * s], [x + 13 * s, y - 30 * s], [x + 18 * s, y - 15 * s], [x + 3, y + 2]], true, 7));
  P.detail(b, lin(0, y - 34 * s, 0, y, [[0, rgba(C[0], 0.92)], [1, rgba(C[1], 0.95)]]));
  for (let k = 0; k < 7; k++) {
    const a = -1.05 + k * 0.35;
    P.stroke(cr([[x, y + 2], [x + Math.sin(a) * 15 * s, y - Math.cos(a) * 17 * s], [x + Math.sin(a * 1.1) * 26 * s, y - Math.cos(a) * 36 * s]], false, 6), rgba(C[2], 0.7), 1.5 * s, { clip: b });
  }
  for (const r of [12, 19, 26]) P.stroke(Array.from({ length: 11 }, (_, i) => [x + Math.sin(-1.2 + i * 0.24) * r * s * 0.94, y - Math.cos(-1.2 + i * 0.24) * r * s]), rgba(C[2], 0.4), 0.9, { clip: b });
};
const dome = (P, x, y, s, C) => {
  const b = poly(cr([[x - 15 * s, y + 4], [x - 14 * s, y - 7 * s], [x - 5 * s, y - 14 * s], [x + 7 * s, y - 13 * s], [x + 15 * s, y - 5 * s], [x + 16 * s, y + 4]], true, 7));
  P.detail(b, rad(x - 5 * s, y - 9 * s, 24 * s, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  for (let k = 0; k < 5; k++) P.stroke(cr(Array.from({ length: 8 }, (_, i) => [x - 18 * s + i * 5.2 * s, y - 13 * s + k * 4 * s + (i % 2 ? 1.5 : -1.5) * s]), false, 5), rgba(C[2], 0.5), 1.2, { clip: b });
};
// a bed of ribbon grass, all leaning the one way
const meadow = (P, x, y, w, h, v) => {
  const n = Math.round(w / 4.4);
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1);
    const q = x - w / 2 + w * u + 2 * hash(v + k);
    const t = h * (0.5 + 0.5 * Math.sin(Math.PI * (0.12 + 0.76 * u))) * (0.7 + 0.4 * hash(v * 2 + k));
    P.detail(poly(ribbon([[q, y + 3], [q + 2, y - t * 0.34], [q - 1 + 3 * hash(k), y - t * 0.7], [q + 6 + 4 * hash(k + v), y - t]], (r) => 3.5 * (1 - r * 0.82), { n: 8 })), lin(0, y - t, 0, y, [[0, k % 3 ? '#a4ecbc' : '#c8f4bc'], [0.5, k % 3 ? '#64c4a4' : '#84d0a4'], [1, '#48a09c']]));
  }
};
const PINKS = ['#ffd4dc', '#fc9cb4', '#d8749c'];
const AMBER = ['#ffe8b4', '#fcb87c', '#dc8c6c'];
const VIOLET = ['#ecdcff', '#bca0ec', '#9078c8'];
export const bedPiece = (L, x0) => piece(`sd:back:bed${x0}`, [x0, L.GY + 30, Math.min(x0 + STRIP, L.W + 30), L.H + 30], (P) => {
  const X1 = L.W + 40;
  const B = (x) => L.BED + 5 * Math.sin(x * 0.011) + 2.4 * Math.sin(x * 0.037 + 1);
  const near = (x, r = 60) => x + r > x0 && x - r < x0 + STRIP;
  // hills of the sea floor going off into the blue (kept to this stretch exactly: two see-through edges would show)
  const own = poly([[x0, L.GY], [x0 + STRIP, L.GY], [x0 + STRIP, L.H + 60], [x0, L.H + 60]]);
  for (const [k, c0, c1, h] of [[0, 'rgba(92,192,212,0.5)', 'rgba(112,208,212,0.1)', 46], [1, 'rgba(68,168,192,0.5)', 'rgba(112,204,204,0.16)', 26]]) {
    const pts = [];
    for (let x = x0 - 40; x <= x0 + STRIP + 40; x += 14) pts.push([x, L.BED - h * (0.4 + 0.34 * Math.sin(x * (0.0068 + k * 0.004) + k * 2) + 0.2 * Math.sin(x * 0.019 + k))]);
    P.detail(poly([...pts, [x0 + STRIP + 40, L.BED + 16], [x0 - 40, L.BED + 16]]), lin(0, L.BED - h, 0, L.BED + 8, [[0, c0], [1, c1]]), { clip: own, blur: 1.4 });
  }
  const top = [];
  for (let x = 280; x <= X1; x += 10) top.push([x, B(x)]);
  const b = poly([...top, [X1, L.H + 40], [280, L.H + 40]]);
  P.detail(b, lin(0, L.BED - 4, 0, L.H + 16, [[0, '#fff4cc'], [0.3, '#e8dcb4'], [1, '#8cb8b0']]));
  P.stroke(top.map(([x, y]) => [x, y + 1.4]), 'rgba(255,255,240,0.8)', 2.4, { clip: b });
  // the sand, combed into long low ripples
  for (let k = 0; k < 3; k++) for (let x = 290 + k * 40; x < X1; x += 110 + 50 * hash(x)) if (near(x, 80)) P.detail(poly(ribbon([[x - 46, B(x) + 10 + k * 8], [x, B(x) + 7.6 + k * 8], [x + 46, B(x) + 10.4 + k * 8]], (u) => 0.1 + 3.4 * Math.sin(Math.PI * u), { n: 8 })), 'rgba(140,164,148,0.4)', { clip: b, blur: 0.7 });
  // gardens, with clear sand between them
  for (const [x, w, h] of [[478, 54, 36], [920, 64, 42], [1352, 50, 34], [1640, 40, 28], [1930, 66, 42], [2388, 70, 40]]) if (near(x)) meadow(P, x, B(x), w, h, x);
  for (const [x, f, s, C] of [[526, dome, 0.8, PINKS], [566, fingers, 0.9, AMBER], [982, fan, 0.9, PINKS], [1014, dome, 0.8, VIOLET], [1404, fingers, 1, PINKS], [1440, dome, 0.7, AMBER], [1600, fan, 0.8, VIOLET], [1996, dome, 0.9, AMBER], [2034, fingers, 0.95, VIOLET], [2300, fan, 1, AMBER], [2334, dome, 0.8, PINKS]]) if (near(x)) f(P, x, B(x), s, C);

  // ---------- what's gone overboard: three things, each with sand drawn up round it ----------
  const drift = (x, w) => P.detail(poly(cr([[x - w, B(x) + 8], [x - w * 0.6, B(x) + 1], [x, B(x) - 1.6], [x + w * 0.6, B(x) + 1.4], [x + w, B(x) + 8]], true, 6)), lin(0, B(x) - 2, 0, B(x) + 8, [[0, '#fff0c4'], [1, '#e4d8b0']]));
  if (near(738)) {
    // the washing boat's other tub, on its side, a striped sock still in it
    const [x, y] = [738, B(738) - 9];
    const t = poly(cr([[x - 20, y - 8], [x - 4, y - 12], [x + 12, y - 14], [x + 15, y + 11], [x - 2, y + 12], [x - 18, y + 11]], true, 6));
    P.detail(t, lin(0, y - 14, 0, y + 12, [[0, '#fff0d4'], [0.5, '#dcbc9c'], [1, '#a88c90']]));
    for (const q of [-12, -5, 2]) P.stroke(cr([[x + q, y - 14], [x + q - 1.6, y], [x + q + 0.4, y + 14]], false, 5), 'rgba(148,104,104,0.4)', 1, { clip: t });
    for (const q of [-13, 7]) P.stroke(cr([[x + q, y - 15], [x + q - 2.4, y], [x + q + 0.6, y + 14]], false, 5), '#7ca4c0', 2.6, { clip: t });
    P.detail(ell(x + 13, y - 1.4, 5.4, 12.6, -0.08), lin(x + 8, 0, x + 18, 0, [[0, '#7c94b0'], [1, '#a8bccc']]));
    const k = poly(cr([[x + 10, y + 1], [x + 20, y + 3], [x + 24, y + 6], [x + 33, y + 8], [x + 34, y + 13], [x + 24, y + 13.4], [x + 10, y + 9]], true, 5));
    P.detail(k, lin(0, y, 0, y + 14, [[0, '#ffe49c'], [1, '#f4b860']]));
    for (const q of [14, 19, 24]) P.stroke([[x + q, y - 1], [x + q - 1, y + 15]], '#f08878', 2, { clip: k });
    drift(734, 25);
  }
  if (near(1714)) {
    // a ship's wheel, leaning where it landed
    const [x, y] = [1714, B(1714) - 15];
    const c = lin(x - 24, y - 24, x + 20, y + 20, [[0, '#f8dcb4'], [0.5, '#d0a07c'], [1, '#987078']]);
    const on = (r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.94];
    const up = poly([[x - 40, y - 40], [x + 40, y - 40], [x + 40, B(x) + 4], [x - 40, B(x) + 4]]); // (what's under the sand doesn't show)
    for (let k = 0; k < 8; k++) P.detail(poly(ribbon([on(3, 0.3 + k * 0.785), on(17, 0.3 + k * 0.785), on(23, 0.3 + k * 0.785), on(28, 0.3 + k * 0.785)], (u) => 2.4 + 1.4 * Math.max(0, u - 0.6) * 2.5, { n: 3, caps: true })), c, { clip: up });
    P.detail(ell(x, y, 18, 17), 'rgba(0,0,0,0)', { stroke: '#b88c78', slw: 5, clip: up });
    P.detail(ell(x, y, 18.4, 17.4), 'rgba(0,0,0,0)', { stroke: '#f0cca4', slw: 2, clip: up });
    P.detail(ell(x, y, 5.4, 5.2), rad(x - 1, y - 1, 6, [[0, '#fff0b8'], [1, '#e0ac6c']]));
    drift(1714, 34);
  }
  if (near(2160)) {
    // somebody's best hat, on a rock
    const y = B(2160);
    stone(P, 2160, y - 3, 17, null, 1);
    P.detail(ell(2160, y - 15, 16, 4, 0.08), lin(0, y - 19, 0, y - 11, [[0, '#fffaf0'], [1, '#e0ccc4']]));
    const h = poly(cr([[2151, y - 15], [2152, y - 25], [2159, y - 27], [2167, y - 25], [2169, y - 14], [2160, y - 12.6]], true, 6));
    P.detail(h, lin(2151, 0, 2169, 0, [[0, '#fffdf4'], [0.6, '#fff0dc'], [1, '#dcc8c4']]));
    P.stroke(cr([[2150, y - 17.4], [2160, y - 15.4], [2170, y - 16.4]], false, 5), '#7c9cd4', 3, { clip: h });
    drift(2160, 24);
  }
}, { lw: 0 });
// who swims down here: the body, its tail, its fin, each drawn by itself so they can move
export const FISH = [['#fff0b8', '#ffcc74', '#f49c5c'], ['#ffe8ec', '#ffb4c4', '#f0849c'], ['#f0fff0', '#b8ecd8', '#6cc8bc']];
export const fishPiece = (v) => piece(`sd:back:fish${v}`, [-11, -9, 12, 9], (P) => {
  const C = FISH[v];
  P.detail(poly(cr([[-5, -4.6], [0, -8.2], [4, -5], [0, -3]], true, 5)), C[2]);
  const b = poly(cr([[-9, 0], [-4, -4.6], [2, -5.6], [7.6, -3], [10, 0.4], [7, 3.6], [1, 5.2], [-5, 3.8]], true, 6));
  P.detail(b, lin(0, -6, 0, 5, [[0, C[1]], [0.45, C[0]], [1, C[1]]]));
  for (const x of [-4, 0.6]) P.detail(poly(ribbon([[x + 1, -8], [x - 0.6, 0], [x + 1, 7]], () => 2, { n: 5 })), rgba(C[2], 0.75), { clip: b });
  P.detail(ell(6, -1.2, 1.5, 1.7), '#4c5878');
  P.detail(ell(6.4, -1.8, 0.5, 0.5), '#ffffff');
}, { lw: 0 });
export const fishTailPiece = (v) => piece(`sd:back:fishtail${v}`, [-9, -7, 3, 7], (P) => {
  P.detail(poly(cr([[1.4, 0], [-3, -2.4], [-7.6, -5.8], [-6, 0], [-7.6, 5.8], [-3, 2.4]], true, 5)), lin(-8, 0, 1, 0, [[0, FISH[v][1]], [1, FISH[v][2]]]));
}, { lw: 0 });
export const fishFinPiece = (v) => piece(`sd:back:fishfin${v}`, [-6, -2, 2, 4], (P) => P.detail(poly(cr([[0, -1], [-4.6, 0.6], [-4, 2.8], [-0.4, 1.4]], true, 5)), FISH[v][2]), { lw: 0 });
// the teapot somebody dropped, and who lives in it now
export const teapotPiece = () => piece('sd:back:teapot', [-26, -28, 28, 8], (P) => {
  const O = { stroke: 'rgba(124,108,172,0.8)', slw: 1 };
  P.detail(poly(ribbon([[10, -8], [20, -10], [23, -18]], (u) => 6 - u * 2.4, { n: 6 })), LILAC[1], O);
  P.stroke(cr([[-12, -16], [-22, -14], [-21, -4], [-12, -4]], false, 6), '#8878b4', 5);
  P.stroke(cr([[-12, -16], [-22, -14], [-21, -4], [-12, -4]], false, 6), LILAC[1], 2.4);
  P.detail(ell(0, -8, 15, 12.6), rad(0, -8, 17, [[0, LILAC[0]], [0.55, LILAC[1]], [1, LILAC[2]]], -5, -13), O);
  for (let k = 0; k < 5; k++) P.detail(ell(Math.cos(k * 1.257) * 4.4 + 1, -7 + Math.sin(k * 1.257) * 4.4, 2.5, 2.5), CREAM[0]);
  P.detail(ell(1, -7, 2, 2), GOLD[1]);
  P.detail(ell(-5, -13, 5, 3, -0.5), 'rgba(255,255,255,0.7)', { blur: 0.8 });
  P.detail(ell(0, -18.6, 9, 2.6), '#6c5c9c', O);
  P.detail(poly(cr([[-20, 8], [-12, 2.4], [0, 1.2], [12, 2.2], [21, 8]], true, 6)), lin(0, 1, 0, 8, [[0, '#fff0c4'], [1, '#e4d8b0']]));
}, { lw: 0 });
export const lidPiece = () => piece('sd:back:lid', [-12, -11, 12, 4], (P) => {
  const O = { stroke: 'rgba(124,108,172,0.8)', slw: 1 };
  P.detail(poly(cr([[-9.4, 1], [-7, -4], [0, -6], [7, -4], [9.4, 1], [0, 2.6]], true, 5)), LILAC[1], O);
  P.detail(ell(0, -7.4, 2.4, 2.2), LILAC[0], O);
}, { lw: 0 });

// ---------- The pier ----------
// its piles: [x, how thick, which way it leans]
const PILES = (L) => Array.from({ length: 16 }, (_, k) => [L.PIER + 64 + k * 140 + (hash(k * 3) - 0.5) * 22, 12 + hash(k * 5) * 4, (hash(k * 7) - 0.5) * 7]).filter(([x]) => x < L.W + 20);
export const pilePiece = (L, k) => {
  const [x, w, lean] = PILES(L)[k];
  const h = L.BED - L.GY + 8;
  return { x, pc: piece(`sd:back:pile${k}`, [-24, 4, 24, h + 14], (P) => {
    const b = poly(ribbon([[0, 6], [lean * 0.5, h * 0.5], [lean, h]], (u) => w * (1 + u * 0.08), { n: 8, caps: false }));
    P.detail(b, lin(-w / 2, 0, w / 2, 0, [[0, GREY[1]], [0.4, GREY[2]], [1, GREY[3]]]), { stroke: 'rgba(120,108,128,0.7)', slw: 1.1 });
    for (const q of [-0.24, 0.14]) P.stroke(cr([[q * w, 8], [q * w + lean * 0.5 + 1, h * 0.5], [q * w + lean, h]], false, 5), rgba(GREY[4], 0.36), 1.2, { clip: b });
    wound(P, lean * 0.14, 14, w + 1.5, 3, 0, 2.6);
    // green from the waterline down, and a limpet or two sat on it (closed shells, well apart: never a crowd of little holes)
    P.detail(b, lin(0, 20, 0, h, [[0, 'rgba(112,208,176,0)'], [0.12, 'rgba(112,208,176,0.6)'], [0.6, 'rgba(92,184,188,0.56)'], [1, 'rgba(100,188,200,0.6)']]));
    for (let i = 0; i < 2; i++) {
      if (hash(i * 7 + k * 3) < 0.3) continue;
      const y = h * (0.42 + i * 0.3 + 0.1 * hash(i + k));
      const s = (i + k) % 2 ? 1 : -1;
      const at = (d, q) => [lean * (y / h) + s * (w * 0.4 + d), y + q];
      P.detail(poly(cr([at(-1.6, -4.4), at(3.6, -0.6), at(-1.4, 4.2), at(-2.4, 0)], true, 5)), lin(0, y - 4, 0, y + 4, [[0, CREAM[0]], [1, '#e8c0c0']]), { stroke: 'rgba(148,128,150,0.6)', slw: 0.8 });
      for (const q of [-2, 1.8]) P.stroke([at(2.6, -0.5), at(-1.4, q)], 'rgba(190,140,150,0.6)', 0.8);
    }
    for (let i = 0; i < 3; i++) P.detail(poly(ribbon([[lean * 0.2 + (i - 1) * 4, 21], [(i - 1) * 6 + 2, 28], [(i - 1) * 5, 34 + 5 * hash(k + i)]], (u) => 3.6 * (1 - u * 0.7), { n: 5 })), i % 2 ? '#8cdcac' : '#5cbc9c');
    // the sand drawn up round its foot
    P.detail(poly(cr([[lean - 17, h + 8], [lean - 10, h - 1], [lean, h - 4], [lean + 11, h - 1], [lean + 18, h + 8]], true, 5)), lin(0, h - 4, 0, h + 8, [[0, '#fff0c4'], [1, '#e8dcb4']]));
  }, { lw: 0 }) };
};
export const pileCount = (L) => PILES(L).length;

export const deckPiece = (L, x0) => piece(`sd:land:deck${x0}`, [Math.max(x0, L.PIER - 10), L.GY - 5, Math.min(x0 + STRIP, L.W + 30), L.GY + 26], (P) => {
  const X1 = L.W + 40;
  // the long beam under it, and the cross beams' ends
  const beam = poly([[L.PIER - 2, L.GY + 9], [X1, L.GY + 9], [X1, L.GY + 18], [L.PIER - 2, L.GY + 18]]);
  P.add(beam, lin(0, L.GY + 8, 0, L.GY + 18, [[0, WOOD[3]], [0.5, WOOD[2]], [1, '#946860']]), true, { lw: 1.8 });
  for (let x = L.PIER + 10; x < X1; x += 88) P.stroke([[x, L.GY + 13 + hash(x) * 2], [x + 56, L.GY + 13.4]], rgba(WOOD[4], 0.4), 1.2, { clip: beam });
  for (let k = 0; L.PIER + 26 + k * 46 < X1; k++) {
    const x = L.PIER + 26 + k * 46;
    if (x < x0 - 10 || x > x0 + STRIP + 10) continue;
    P.add(poly(cr([[x - 5, L.GY + 8], [x + 5, L.GY + 8], [x + 5, L.GY + 16.5], [x - 5, L.GY + 16.5]], true, 2)), rad(x, L.GY + 12, 7, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.4 });
    P.stroke([[x - 2.6, L.GY + 12.6], [x + 2.4, L.GY + 12]], rgba(WOOD[3], 0.6), 1);
  }
  // the boards, laid across it, seen on their ends: no two the same width, a few newer than the rest
  let x = L.PIER - 4;
  for (let k = 0; x < X1; k++) {
    const w = 15 + hash(k * 3.1) * 11;
    if (x + w > x0 - 8 && x < x0 + STRIP + 8) {
      const c = hash(k * 7.7) > 0.86 ? [CREAM[0], WOOD[0], WOOD[1], WOOD[3], WOOD[4]] : hash(k * 5.5) > 0.8 ? GREY : WOOD;
      const dy = (hash(k * 9) - 0.5) * 1;
      const b = poly(cr([[x + 0.4, L.GY + 0.2], [x + w - 0.6, L.GY + 0.2], [x + w - 0.2, L.GY + 9.6 + dy], [x + 0.2, L.GY + 9.4 + dy]], true, 2));
      P.add(b, lin(0, L.GY, 0, L.GY + 10, [[0, c[0]], [0.34, c[1]], [1, c[2]]]), true, { lw: 1.4 });
      P.stroke([[x + 2, L.GY + 1.6], [x + w - 2, L.GY + 1.6]], 'rgba(255,255,244,0.75)', 1.5);
      if (k % 3 === 0) P.detail(ell(x + w * 0.5, L.GY + 5.4, 1, 0.9), rgba(c[4], 0.6)); // (a nail here and there, not a dotted line)
    }
    x += w;
  }
}, { out: OWN, lw: 1.6 });

// ---------- What stands along its edge ----------
export const bollardPiece = () => piece('sd:bollard', [-14, -22, 14, 6], (P) => {
  const b = poly(cr([[-6, 4], [-5.4, -9], [-9, -13], [-8, -18], [0, -20], [8, -18], [9, -13], [5.4, -9], [6, 4]], true, 5));
  P.add(b, lin(-9, 0, 9, 0, [[0, NAVY[0]], [0.4, NAVY[1]], [1, NAVY[2]]]), true, { lw: 1.7 });
  P.stroke(cr([[-6, -15.6], [0, -17.4], [4, -16.6]], false, 4), 'rgba(255,255,255,0.6)', 1.6);
  wound(P, 0, -3.4, 13.4, 3, 0.05, 2.5);
}, { out: OWN, lw: 1.7 });
export const coilPiece = () => piece('sd:coil', [-20, -16, 24, 6], (P) => {
  for (const [y, w] of [[1, 16], [-4, 14.4], [-9, 12]]) {
    for (const [c, t] of [[ROPE[3], 7], [ROPE[1], 5]]) P.stroke(cr([[-w, y - 1], [-w * 0.5, y + 1.6], [w * 0.5, y + 1.6], [w, y - 1]], false, 6), c, t);
    for (let x = -w + 2; x < w; x += 4) P.stroke([[x, y - 1.4], [x + 2.4, y + 2.8]], ROPE[2], 1.1);
  }
  rope(P, [[15, 1], [20, 1.6], [23, 0]], 3.4);
}, { out: OWN, lw: 1.5 });
// a paper lantern on a bent pole
export const polePiece = () => piece('sd:pole', [-10, -78, 26, 8], (P) => {
  P.add(poly(ribbon([[0, 6], [0, -50], [3, -68], [12, -73], [19, -69]], (u) => 5 - u * 1.8, { n: 8 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
  wound(P, 0, -22, 6.6, 3, 0.04, 2.2);
}, { out: OWN, lw: 1.6 });
// the stout post the signal flags are tied down to
export const postPiece = () => piece('sd:post', [-12, -58, 12, 8], (P) => {
  P.add(poly(ribbon([[0, 6], [-0.6, -26], [0, -48]], () => 8, { n: 5 })), lin(-4, 0, 4, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  P.add(ell(0, -49, 5.4, 3.6), RED[1], true, { lw: 1.6 });
  wound(P, 0, -40, 11, 4, 0, 2.5);
  wound(P, 0, -6, 10.4, 2, 0, 2.4);
}, { out: OWN, lw: 1.7 });
export const lampPiece = () => piece('sd:lamp', [-12, -3, 12, 30], (P) => {
  const b = poly(cr([[-7, 4], [-10, 12], [-7, 21], [7, 21], [10, 12], [7, 4]], true, 6));
  P.add(b, rad(0, 12, 14, [[0, '#fffbe0'], [0.6, '#ffe4a4'], [1, '#f4b070']]), true, { lw: 1.5 });
  for (const y of [8, 12.6, 17]) P.stroke(cr([[-10, y - 0.6], [0, y + 0.8], [10, y - 0.6]], false, 4), 'rgba(200,120,84,0.55)', 1, { clip: b });
  for (const y of [3, 21.6]) P.add(poly([[-5.4, y - 1.6], [5.4, y - 1.6], [5.4, y + 1.4], [-5.4, y + 1.4]]), RED[1], true, { lw: 1.3 });
  P.stroke([[0, 23], [0, 27]], RED[1], 1.8);
}, { out: OWN, lw: 1.5 });
export const plankOfPier = plank;
