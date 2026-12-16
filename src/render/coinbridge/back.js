// Behind Coinbridge: the gorge at that hour of the afternoon when everything in it is worth more. Lilac mountains with falls
// coming off them, a town climbing the far bank, its cliffs joined up by small bridges that did get finished, the river with
// its trading barges, and at the east end, across the gap, the half of this bridge that somebody else built to meet it.
// Everything back here is cool and airy, so the warm stone in front of it stands clear.
// Layers and how much each moves with you: layout.js BACK. `rise` is how far the camera has climbed from the street.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, clamp, ribbon } from '../bossart/kit.js';
import { cloudTower, wood, house, crown } from '../farkit.js';
import { GOLD, hash, rect, smooth, both, glow } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';

const F = BACK.map((b) => b.f);
const VIEW = 640;
const NONE = { lw: 0.01 };
const span = (L, f) => Math.ceil(L.WIDTH * f + VIEW + 40);
// the air between here and there, laid over what's already painted in a piece: `k` how much at its top and at its foot
const air = (P, [x0, y0, x1, y1], k0, k1, c0 = '#dccdf0', c1 = '#ffe6cc') => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(c0, k0)], [1, rgba(c1, k1)]]), { comp: 'source-atop' });

// ---------- the sky ----------
const sky = (w, h) => piece(`cb:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h * 0.5, [[0, '#86b4ee'], [0.3, '#b4c6f4'], [0.56, '#e6d0ee'], [0.78, '#ffd8c8'], [1, '#ffe8b4']]));
}, NONE);
const SUN = { u: 0.3, up: 40, r: 20 };
const sun = () => piece('cb:sun:far', [-190, -190, 190, 190], (P) => {
  P.detail(ell(0, 0, 188, 188), rad(0, 0, 188, [[0, rgba('#fff2b4', 0.95)], [0.22, rgba('#ffe29c', 0.5)], [0.55, rgba('#ffd0a4', 0.2)], [1, rgba('#ffc8b0', 0)]]));
  P.detail(ell(0, 0, SUN.r, SUN.r), rad(-4, -4, SUN.r * 1.4, [[0, '#ffffff'], [0.7, '#fffbe0'], [1, '#fff0b0']]));
}, NONE);
const TOWERS = [
  [150, 112, [-0.5, 0.5, 0.3], [0.04, 1, 0.34], [0.58, 0.6, 0.28]],
  [120, 66, [-0.46, 0.8, 0.3], [0.24, 1, 0.34]],
  [86, 42, [-0.3, 1, 0.4], [0.5, 0.6, 0.34]],
];
const cloud = (n) => piece(`cb:cloud:${n}:far`, [-TOWERS[n][0] * 1.3, -TOWERS[n][1] * 1.24, TOWERS[n][0] * 1.3, 16], (P) => {
  cloudTower(P, TOWERS[n], n + 21, { tones: ['#fffef4', '#fff2e6', '#f4d4e2', '#dcc4ec'], shade: '176,148,214', light: '255,250,226', thin: 0.36, dark: 0.16, lit: 0.55 });
}, NONE);

// ---------- the mountains ----------
const ridge = (u, k) => 46 + 30 * Math.sin(u * 7 + k * 2) + 15 * Math.sin(u * 17 + k * 5) + 5 * Math.sin(u * 41 + k);
const FALLS = [0.16, 0.47, 0.8]; // seen through the arches of the far bank's small bridges
const FALLTOP = -34;
const crest = (u, k) => 24 * k - 40 - ridge(u, k) * (1 - k * 0.24);
const hills = (w) => piece(`cb:hills:${w}:far`, [-4, -150, w + 4, 40], (P) => {
  const T = [['#a9aee6', '#dcc8ee'], ['#9ba6dc', '#e2c4de'], ['#9cbcc8', '#e6d2cc']];
  for (let k = 0; k < 3; k++) {
    const top = [];
    for (let x = -4; x <= w + 4; x += 6) top.push([x, crest(x / w, k)]);
    const s = poly([[-4, 40], ...top, [w + 4, 40]]);
    P.detail(s, lin(0, -110 + 24 * k, 0, 24, [[0, T[k][0]], [1, T[k][1]]]));
    // its shoulders: every so often a spur comes down toward you, broad, one face to the sun and the other in its own shade
    for (let x = 30 * k, j = 0; x < w + 60; j++) {
      const wd = 70 + 70 * hash(j * 1.7 + k * 9);
      const y = crest(x / w, k);
      const l = 54 + 30 * hash(j * 3 + k);
      const tip = [x + (hash(j * 5 + k) - 0.5) * 34, y + l];
      const face = (dx, c, a) => P.detail(poly(cr([[x, y - 2], [x + dx * 0.3, y + l * 0.16], [x + dx * 0.55, y + l * 0.5], [x + dx, y + l * 0.94], tip, [x + dx * 0.06, y + l * 0.5]], true, 5)), lin(0, y, 0, y + l, [[0, rgba(c, a)], [1, rgba(c, a * 0.1)]]), { clip: s, blur: 1.6 });
      face(-wd * 0.62, '#fff2e0', 0.5);
      face(wd * 0.56, '#7a7ecc', 0.3);
      x += wd;
    }
    // woods in its dips
    if (k === 2) for (let x0 = -10; x0 < w; x0 += 150) {
      const x1 = x0 + 70 + 60 * hash(x0);
      const l = [];
      for (let x = x0; x <= x1; x += 10) l.push([x, crest(x / w, k) + 3]);
      wood(P, l, 7, '#b4d4c0', '#94b8c4', x0, { light: '#fff6d0', shade: '#7c80c0', foot: 8 });
    }
  }
  for (const u of FALLS) {
    const x = u * w;
    const y = FALLTOP;
    // the cleft it has cut, then the water, widening as it comes
    P.detail(poly(ribbon([[x, y], [x + 2, 16]], (q) => 11 + 13 * q, { n: 2 })), lin(0, y, 0, 10, [[0, rgba('#7c84cc', 0)], [0.5, rgba('#7c84cc', 0.45)]]), { blur: 3 });
    P.detail(poly(ribbon([[x, y + 4], [x + 1, -14], [x + 2, 18]], (q) => 1.6 + 6.4 * q * q, { n: 2 })), lin(0, y, 0, 18, [[0, rgba('#ffffff', 0)], [0.35, rgba('#f6f8ff', 0.7)], [1, rgba('#f4f6ff', 0.9)]]), { blur: 1 });
  }
  P.detail(rect(-4, -30, w + 8, 70), lin(0, -30, 0, 30, [[0, rgba('#ffe4cc', 0)], [1, rgba('#ffe4cc', 0.75)]]));
}, NONE);

// ---------- the far bank ----------
// One stretch of it, `STEP` wide: a cliff with a town climbing it, then a small bridge to the next. (0, 0) the water's edge
const STEP = 340;
const CLIFF = 196;
const bankH = (n) => 60 + 14 * hash(n * 2.3);
const ROOFC = ['#f09a86', '#e8848c', '#f4b47c', '#8cc4c4', '#a89cdc'];
// where its houses stand, the back rows first: [x, how far above the edge, how wide, its roof, gable or side]
const HOUSES = (n) => {
  const out = [];
  for (const [row, count, up] of [[0, 4, 40], [1, 6, 22], [2, 8, 4]]) for (let j = 0; j < count; j++) {
    const u = (j + 0.5 + (hash(j * 3 + n * 7 + row) - 0.5) * 0.5) / count;
    const in1 = lerp(0.5 - 0.17 * (row + 1), 0.5 + 0.17 * (row + 1), u);
    const hump = Math.sin(Math.PI * clamp(in1, 0, 1));
    out.push([6 + in1 * (CLIFF - 12), up * hump, 14 + 7 * hash(j * 2 + n + row * 3), ROOFC[Math.floor(hash(j * 5.3 + n * 2.1 + row) * 5)], hash(j * 7 + n + row) > 0.5]);
  }
  return out;
};
const bank = (n) => piece(`cb:farbank:${n}:mid`, [-34, -190, STEP + 12, -1], (P) => {
  const h = bankH(n);
  const y0 = -h + 6;
  const S = ['#fff0dc', '#f0ccc4', '#cfa4c0', '#a48ac0'];
  // the small bridge, finished long ago: two arches or three, each with its own thickness to it
  const a = 2 + (n % 2);
  const W = (STEP - CLIFF) / a;
  const deck = rect(CLIFF - 14, y0 - 6, STEP - CLIFF + 26, 8 - y0 + 6);
  P.detail(deck, lin(0, y0 - 6, 0, 6, [[0, S[0]], [0.2, S[1]], [1, S[2]]]));
  for (let j = 0; j < a; j++) {
    const c = CLIFF + W * (j + 0.5);
    const r = W * 0.37;
    const arch = (dx, dy, q) => {
      const o = new Path2D();
      o.moveTo(c - q + dx, 14);
      o.lineTo(c - q + dx, y0 + 12 + r);
      o.ellipse(c + dx, y0 + 12 + r + dy, q, q, 0, Math.PI, 0);
      o.lineTo(c + q + dx, 14);
      o.closePath();
      return o;
    };
    P.detail(arch(0, 0, r + 4), rgba(S[0], 0.7));
    P.detail(arch(0, 0, r), lin(0, y0, 0, 8, [[0, S[3]], [1, S[2]]]));
    P.detail(arch(-4, 2.5, r - 4), '#000000', { comp: 'destination-out' });
  }
  P.detail(rect(CLIFF - 14, y0 - 7.5, STEP - CLIFF + 26, 3), '#fff6e4');
  P.detail(rect(CLIFF - 14, y0 + 2.4, STEP - CLIFF + 26, 1.6), rgba(S[3], 0.4));
  // the hill the town climbs, a wood along its back
  const hill = [];
  for (let k = 0; k <= 16; k++) hill.push([-6 + (k / 16) * (CLIFF + 6), -h - 46 * Math.sin((Math.PI * k) / 16) ** 0.8]);
  wood(P, hill, 9, '#b8dcb0', '#84b8ac', n * 5 + 1, { light: '#fff8d0', shade: '#7c80bc', foot: 60 });
  // the cliff: tall rounded buttresses of rock leaning on each other, lit down their west sides
  const foot = cr([[-30, 12], [-24, -h * 0.2], [-13, -h * 0.5], [-12, -h * 0.86], [-4, -h - 3], [CLIFF * 0.3, -h - 1], [CLIFF * 0.66, -h - 4], [CLIFF + 1, -h], [CLIFF + 7, -h * 0.6], [CLIFF + 5, -h * 0.3], [CLIFF + 11, 12]], false, 6);
  const c = poly(foot);
  P.detail(c, lin(0, -h, 0, 8, [[0, '#f8d4c0'], [0.5, '#dcaec4'], [1, '#a898cc']]));
  // (big weathered blocks, stood on end and leaning, each with a lit face, a shaded side and a worn top)
  for (let r = 0; r < 3; r++) for (let x = -34 + (r % 2) * 16, j = 0; x < CLIFF + 10; j++) {
    const bw = 24 + 22 * hash(j * 3 + n * 5 + r);
    const t = -h * [1.02, 0.7, 0.36][r] - 7 * hash(j * 5 + n + r) + 4;
    const e = t + h * (0.4 + 0.14 * hash(j * 7 + r));
    const q = 5 * (hash(j + r * 3 + n) - 0.5);
    const b = poly(cr([[x + 3, t + 4], [x + bw * 0.5, t - 1 + q], [x + bw - 3, t + 3], [x + bw - 1 + q, lerp(t, e, 0.5)], [x + bw - 4, e], [x + bw * 0.4, e + 3 - q], [x + 2, e - 1], [x + q, lerp(t, e, 0.5)]], true, 4));
    const k = hash(j * 2.3 + r + n);
    P.detail(b, lin(x, t, x + bw, e, [[0, rgba(mixHex('#ffeed4', '#f8d0c0', k), 0.8)], [0.6, rgba('#ecbcc4', 0.55)], [1, rgba('#a88cc4', 0.6)]]), { clip: c, blur: 0.6 });
    P.stroke(cr([[x + bw - 2, t + 8], [x + bw + q, lerp(t, e, 0.5)], [x + bw - 4, e + 1], [x + bw * 0.4, e + 4]], false, 4), rgba('#9078b8', 0.42), 2.4, { clip: c, blur: 0.8 });
    x += bw;
  }
  // a ledge or two with grass on it, and green hanging over the top
  for (let j = 0; j < 3; j++) {
    const [x, y, r] = [20 + j * 62 + 24 * hash(j * 7 + n), -h * (0.28 + 0.34 * hash(j * 3 + n * 5)), 13 + 8 * hash(j + n)];
    crown(P, x, y, r, 3, 7, 4.4, ['#d8ecb4', '#a4ccac', '#7ca8b4'], j + n, { gloss: 0.3 });
  }
  for (let j = 0; j < 15; j++) crown(P, 2 + j * 13.4 + 6 * hash(j + n), -h + 3 * hash(j * 3 + n), 7, 3 + 5 * hash(j * 5 + n), 5, 4.6, ['#dcf0b4', '#a8d4a8', '#7cb0b0'], j * 3 + n, { gloss: 0.3 });
  // the town, row over row
  for (const [x, up, w, roof, side] of HOUSES(n)) house(P, x, -h - up, w, roof, side);
  // ...and what it's proud of: a bell tower, a dome, two poplars and a chapel
  const [tx, ty] = [CLIFF * [0.5, 0.36, 0.62, 0.44, 0.56][n % 5], -h - 38];
  const wall = lin(tx - 9, 0, tx + 9, 0, [[0, '#e0c0d4'], [0.5, '#fff0e0'], [1, '#fffaf0']]);
  if (n % 3 === 0) {
    P.detail(rect(tx - 7, ty - 52, 14, 62), wall);
    P.detail(rect(tx - 9, ty - 54, 18, 4), '#fff6e4');
    P.detail(rect(tx - 6, ty - 68, 12, 15), wall);
    P.detail(smooth([[tx - 2.6, ty - 54], [tx - 2.6, ty - 61], [tx, ty - 64], [tx + 2.6, ty - 61], [tx + 2.6, ty - 54]], 3), '#b088b4');
    P.detail(poly(cr([[tx - 9, ty - 67], [tx - 4, ty - 76], [tx, ty - 90], [tx + 4, ty - 76], [tx + 9, ty - 67]], false, 5)), lin(tx - 9, 0, tx + 9, 0, [[0, '#5ca4b0'], [1, '#a8e0d0']]));
    P.detail(ell(tx, ty - 36, 4.6, 4.6), '#ffe08c');
    P.detail(ell(tx, ty - 36, 2.8, 2.8), '#fff8dc');
  } else if (n % 3 === 1) {
    P.detail(rect(tx - 16, ty - 18, 32, 26), wall);
    for (const q of [-9, 0, 9]) P.detail(smooth([[tx + q - 2, ty + 4], [tx + q - 2, ty - 8], [tx + q, ty - 11], [tx + q + 2, ty - 8], [tx + q + 2, ty + 4]], 3), '#e0a4ac');
    P.detail(rect(tx - 18, ty - 20, 36, 4), '#fff6e4');
    P.detail(poly(cr([[tx - 15, ty - 19], [tx - 14, ty - 32], [tx, ty - 43], [tx + 14, ty - 32], [tx + 15, ty - 19]], false, 6)), lin(tx - 15, 0, tx + 15, 0, [[0, '#d8905c'], [0.5, '#ffcc70'], [1, '#fff0b0']]));
    P.detail(rect(tx - 1, ty - 52, 2, 10), '#e8a860');
    P.detail(ell(tx, ty - 53, 2.6, 2.6), '#fff0b0');
  } else {
    for (const [q, z] of [[-15, 34], [15, 28]]) P.detail(smooth([[tx + q - 5, ty + 4], [tx + q - 5.5, ty - z * 0.4], [tx + q, ty - z], [tx + q + 5.5, ty - z * 0.4], [tx + q + 5, ty + 4]], 5), lin(tx + q - 5, 0, tx + q + 5, 0, [[0, '#6ca4a8'], [1, '#b8dcac']]));
    house(P, tx, ty + 4, 22, '#a89cdc', false);
    P.detail(rect(tx - 3, ty - 34, 6, 12), wall);
    P.detail(poly([[tx - 5, ty - 33], [tx, ty - 47], [tx + 5, ty - 33]]), '#9890d4');
  }
  air(P, [-34, -190, STEP + 12, 12], 0.22, 0.2);
  // the water's light along its foot
  P.detail(rect(-34, -16, STEP + 50, 28), lin(0, -16, 0, 6, [[0, rgba('#fff0d8', 0)], [1, rgba('#fff0d8', 0.7)]]), { comp: 'source-atop' });
}, { lw: 0.01, fade: null });
// a covered cart going over, for who knows how long: (0, 0) the road
const wagon = () => piece('cb:wagon:mid', [-13, -16, 13, 3], (P) => {
  P.detail(poly([[-10, -6], [10, -6], [8.6, -1.6], [-8.6, -1.6]]), '#d08c94');
  P.detail(smooth([[-10, -6], [-9.6, -12], [-4, -14.6], [4, -14.6], [9.6, -12], [10, -6]], 5), lin(-10, 0, 10, 0, [[0, '#ecd4dc'], [0.6, '#fff8ec'], [1, '#ffffff']]));
  for (const q of [-3.4, 3.4]) P.stroke(cr([[q, -6], [q * 1.1, -14]], false, 2), rgba('#c8a0b8', 0.5), 1);
  for (const q of [-5.4, 5.4]) {
    P.detail(ell(q, -1, 3, 3), '#b07c98');
    P.detail(ell(q, -1, 1.4, 1.4), '#f4d0c0');
  }
}, NONE);

// ---------- the river ----------
const river = (w, h) => piece(`cb:river:${w}:${h}:far`, [0, -1, w, h], (P) => {
  P.detail(rect(0, -1, w, h + 2), lin(0, 0, 0, h, [[0, '#fff0d4'], [0.04, '#f4dcdc'], [0.13, '#c0cdea'], [0.3, '#86c0de'], [0.6, '#52a0c8'], [1, '#3c84b4']]));
  // long lazy bands of light and deep lying over one another
  for (let k = 0; k < 46; k++) {
    const u = hash(k * 2.3) ** 1.4;
    const y = 6 + u * (h - 12);
    const l = (40 + 130 * hash(k)) * (0.5 + u * 1.5);
    const x = w * hash(k * 3.1);
    P.detail(poly(ribbon(cr([[x - l / 2, y + 1], [x - l * 0.1, y - 1], [x + l / 2, y + 1]], false, 5), (q) => (1 + 5 * u) * Math.sin(Math.PI * clamp(q, 0, 1)) ** 0.8, { n: 2 })), rgba(k % 3 ? '#e4fbff' : '#3c78b8', k % 3 ? 0.24 : 0.14), { blur: 0.6 + u });
  }
}, NONE);
// A river barge: a fat round-bellied hull, one sail full of wind with the town's coin sewn on it, its cargo under an awning
const SAILC = [['#fffaf0', '#ffd0b4', '#f0948c'], ['#fff0d0', '#ffd884', '#f0a45c'], ['#f0fff6', '#a8e4d8', '#68b8bc'], ['#fff4f4', '#f4b4c8', '#c47ca8']];
const barge = (n) => piece(`cb:barge:${n}:far`, [-58, -78, 60, 10], (P) => {
  const C = SAILC[n % 4];
  // mast, and a long pennant at the top of it
  P.detail(poly(ribbon([[-5, -8], [-4, -74]], (u) => 1.7 - 0.6 * u, { n: 2 })), '#b88878');
  P.detail(poly(cr([[-4, -75], [-16, -73], [-28, -76], [-16, -69.6], [-4, -71]], true, 5)), '#f08c94');
  // the sail: broad stripes following its belly
  const sail = poly(cr([[-21, -66], [0, -64], [20, -67], [27, -52], [28, -36], [21, -20], [2, -16], [-18, -20], [-13, -36], [-14, -52]], true, 6));
  P.detail(sail, lin(-20, 0, 28, 0, [[0, C[1]], [0.45, C[0]], [1, mixHex(C[1], C[2], 0.5)]]));
  for (const x of [-11, 4, 19]) P.detail(poly(ribbon(cr([[x, -68], [x + 7, -44], [x, -14]], false, 6), () => 3.2, { n: 2 })), rgba(C[2], 0.55), { clip: sail });
  P.detail(ell(6, -43, 10, 10.6), lin(-4, 0, 16, 0, [[0, GOLD[0]], [0.6, GOLD[1]], [1, GOLD[2]]]), { clip: sail });
  P.stroke(cr([[0, -39], [2, -44], [6, -47], [10, -44], [12, -39]], false, 4), rgba('#c87c44', 0.8), 2.2, { clip: sail });
  P.detail(poly(cr([[-20, -22], [2, -17], [24, -22], [22, -14], [-18, -14]], true, 4)), rgba('#a870a0', 0.22), { clip: sail });
  P.stroke(cr([[-23, -66], [0, -64.4], [22, -67.4]], false, 5), '#b88878', 2.4);
  // the cargo: sacks and a coop before the mast, a striped awning aft
  for (const [x, r, c] of [[14, 6, '#f4d4a8'], [24, 6.6, '#e8bc98'], [19, 5.4, '#fbe4c0']]) P.detail(smooth([[x - r, -7], [x - r * 0.8, -12 - r * 0.4], [x - 2, -12 - r], [x + 2, -12 - r], [x + r * 0.8, -12 - r * 0.4], [x + r, -7]], 4), lin(x - r, 0, x + r, 0, [[0, mixHex(c, '#ffffff', 0.4)], [1, mixHex(c, '#b07c98', 0.34)]]));
  for (const x of [-37, -18]) P.stroke([[x, -8], [x, -22]], '#b88878', 1.6);
  const aw = poly(cr([[-42, -20], [-38, -26], [-18, -26], [-13, -20], [-17, -17.4], [-21, -20], [-26, -17.4], [-31, -20], [-36, -17.4]], true, 4));
  P.detail(aw, '#fff6e6');
  for (const x of [-36, -26, -16]) P.detail(poly([[x - 2, -28], [x + 3, -28], [x + 3, -14], [x - 4, -14]]), rgba('#ec7c8c', 0.85), { clip: aw });
  // the hull
  const hull = poly(cr([[-54, -17], [-46, -10], [-30, -7], [30, -7], [46, -11], [55, -20], [53, -8], [44, 2], [28, 6], [-28, 6], [-44, 2], [-52, -7]], true, 5));
  P.detail(hull, lin(0, -14, 0, 6, [[0, '#e8a47c'], [0.5, '#c87c70'], [1, '#946084']]));
  P.detail(poly(ribbon(cr([[-53, -14], [-44, -7.6], [-28, -4.6], [30, -4.6], [45, -8], [54, -16]], false, 6), () => 1.9, { n: 2 })), '#ffdc84', { clip: hull });
  P.detail(poly(ribbon(cr([[-48, -4], [-28, 1], [30, 1], [48, -4]], false, 6), () => 1.1, { n: 2 })), rgba('#7c4c78', 0.4), { clip: hull });
  P.detail(poly(ribbon(cr([[-40, -2.6], [-20, -0.6], [10, -0.6]], false, 6), (u) => 1.6 * Math.sin(Math.PI * u), { n: 2 })), rgba('#ffe8cc', 0.6), { clip: hull });
  air(P, [-58, -78, 60, 10], 0.12, 0.1);
}, NONE);

// ---------- the other half ----------
// (0, 0) the water under its unfinished west end; the rest of it goes off to the east
const OTHER = { w: 680, h: 150 };
// its houses, the tall ones behind: [x, how tall, how wide, its roof]
const SLATE = ['#8c94d4', '#a08cd0', '#7ca0d0', '#b094cc'];
const THEIRS = [0, 1].flatMap((row) => Array.from({ length: row ? 15 : 12 }, (_, j) => [row ? 78 + j * 41 + 12 * hash(j * 3) : 92 + j * 52 + 18 * hash(j * 7 + 1), row ? 18 + 13 * hash(j * 2.9) : 46 + 22 * hash(j * 4.1), row ? 25 + 8 * hash(j) : 22 + 7 * hash(j + 3), SLATE[Math.floor(hash(j * 5 + row) * 4)]]));
const other = () => piece('cb:other:mid', [-34, -OTHER.h - 122, OTHER.w, -1], (P) => {
  const H = OTHER.h;
  const S = ['#fbf4ff', '#dcd6f2', '#b4b0de', '#8c8cc8'];
  // thin houses shoulder to shoulder, steep roofs, a lamp in every window; they like theirs narrow and tall
  const tall = ([x, h, w, roof]) => {
    const y = -H + 2;
    const wall = rect(x - w / 2, y - h, w, h);
    P.detail(wall, lin(x - w / 2, 0, x + w / 2, 0, [[0, '#cfc8ea'], [0.4, '#f4eefc'], [1, '#fffaf4']]));
    const roofs = h > 60 ? poly(cr([[x - w / 2 - 2.6, y - h + 1.6], [x - w * 0.26, y - h - w * 0.5], [x, y - h - w * 1.3], [x + w * 0.26, y - h - w * 0.5], [x + w / 2 + 2.6, y - h + 1.6]], false, 4)) : hash(x) > 0.5 ? poly([[x - w / 2 - 3, y - h + 1.6], [x, y - h - w * 0.8], [x + w / 2 + 3, y - h + 1.6]]) : poly(cr([[x - w / 2 - 3, y - h + 1.6], [x - w / 2 + 2, y - h - 11], [x - w * 0.3, y - h - 15], [x + w * 0.3, y - h - 15], [x + w / 2 - 2, y - h - 11], [x + w / 2 + 3, y - h + 1.6]], false, 2));
    P.detail(roofs, lin(x - w / 2, 0, x + w / 2, 0, [[0, mixHex(roof, '#6468b0', 0.3)], [0.5, roof], [1, mixHex(roof, '#ffffff', 0.4)]]));
    for (let q = y - h + 11, i = 0; q < y - 5; q += 15, i++) for (const e of [-0.22, 0.22]) if ((i + (e > 0 ? 1 : 0)) % 2 || h < 30) P.detail(smooth([[x + e * w - 2, q + 4], [x + e * w - 2, q - 2], [x + e * w, q - 4.4], [x + e * w + 2, q - 2], [x + e * w + 2, q + 4]], 3), '#ffd8a0');
  };
  THEIRS.slice(0, 12).forEach(tall);
  // a great church of theirs, two spires and a round window
  const X = 330;
  const base = -H + 2;
  P.detail(rect(X - 20, base - 62, 40, 62), lin(X - 20, 0, X + 20, 0, [[0, '#d8d0f0'], [1, '#fffaf6']]));
  P.detail(poly([[X - 22, base - 61], [X, base - 86], [X + 22, base - 61]]), '#9c90d4');
  P.detail(ell(X, base - 50, 8, 8), '#c8b4e4');
  P.detail(ell(X, base - 50, 6, 6), '#ffe0a4');
  P.detail(ell(X, base - 50, 2.2, 2.2), '#f4b4b4');
  for (const q of [-1, 1]) {
    P.detail(rect(X + q * 26 - 7.5, base - 78, 15, 78), lin(X + q * 26 - 7, 0, X + q * 26 + 7, 0, [[0, '#cfc8ea'], [1, '#fffaf6']]));
    P.detail(poly(cr([[X + q * 26 - 10, base - 77], [X + q * 26 - 4, base - 92], [X + q * 26, base - 116], [X + q * 26 + 4, base - 92], [X + q * 26 + 10, base - 77]], false, 4)), lin(X + q * 26 - 9, 0, X + q * 26 + 9, 0, [[0, '#7c80c8'], [1, '#b8b4ec']]));
    P.detail(smooth([[X + q * 26 - 2.6, base - 56], [X + q * 26 - 2.6, base - 66], [X + q * 26, base - 70], [X + q * 26 + 2.6, base - 66], [X + q * 26 + 2.6, base - 56]], 3), '#ffd8a0');
  }
  THEIRS.slice(12).forEach(tall);
  // the bridge itself: the same idea in a paler stone, with pointed arches where this side has round ones
  const teeth = [];
  for (let y = -H + 8, k = 0; y < 14; y += 17, k++) teeth.push([k % 2 ? -14 - 5 * hash(k) : -2 + 5 * hash(k), y], [k % 2 ? -14 - 5 * hash(k) : -2 + 5 * hash(k), y + 17]);
  const body = poly([[-20, -H], [OTHER.w, -H], [OTHER.w, 16], ...teeth.slice().reverse()]);
  P.detail(body, lin(0, -H, 0, 10, [[0, S[0]], [0.16, S[1]], [0.7, S[2]], [1, '#9cb4dc']]));
  for (let j = 0; j < 20; j++) {
    const [x, y] = [OTHER.w * hash(j * 3.1), -H + 18 + (H - 40) * hash(j * 1.7)];
    P.detail(poly(cr([[x, y], [x + 20, y - 1], [x + 21, y + 9], [x, y + 10]], true, 3)), rgba(j % 2 ? '#ffffff' : S[3], 0.2), { clip: body, blur: 0.8 });
  }
  for (let j = 0; j < 5; j++) {
    const c = 78 + j * 118;
    const point = (dx, dy, r) => {
      const o = new Path2D();
      o.moveTo(c - r + dx, 20);
      o.lineTo(c - r + dx, -H + 76);
      o.bezierCurveTo(c - r + dx, -H + 48, c - r * 0.5 + dx, -H + 32 + dy, c + dx, -H + 22 + dy);
      o.bezierCurveTo(c + r * 0.5 + dx, -H + 32 + dy, c + r + dx, -H + 48, c + r + dx, -H + 76);
      o.lineTo(c + r + dx, 20);
      o.closePath();
      return o;
    };
    P.detail(point(0, -5, 48), rgba(S[0], 0.8));
    P.detail(point(0, 0, 43), lin(0, -H + 20, 0, 10, [[0, S[3]], [1, '#a4b0dc']]));
    P.detail(point(-6, 4, 37), '#000000', { comp: 'destination-out' });
    // a slim pillar up each pier, a little flower of stone on top
    const px = c - 59;
    P.detail(rect(px - 4, -H + 18, 8, H + 4), lin(px - 4, 0, px + 4, 0, [[0, S[0]], [1, S[2]]]));
    for (let q = 0; q < 4; q++) P.detail(ell(px + [0, 4, 0, -4][q], -H + 14 + [-4, 0, 4, 0][q], 3.2, 3.2), S[0]);
  }
  P.detail(poly(cr([[-24, -H - 6], [OTHER.w, -H - 6], [OTHER.w, -H + 3], [-24, -H + 3]], true, 1)), '#ffffff');
  P.detail(rect(-20, -H + 3, OTHER.w + 20, 2.4), rgba(S[3], 0.5));
  // their own notice, facing this way. Nobody here has ever been able to read it
  for (const x of [9, 31]) P.detail(rect(x - 1.6, -H - 24, 3.2, 20), '#a89cc8');
  P.detail(poly(cr([[2, -H - 41], [38, -H - 43], [39, -H - 22], [1, -H - 20]], true, 2)), lin(0, -H - 42, 0, -H - 20, [[0, '#ffffff'], [1, '#ece0f0']]));
  for (const [y, l] of [[-36, 25], [-30.5, 27], [-25, 16]]) P.stroke(cr([[7, -H + y], [7 + l * 0.3, -H + y - 1.4], [7 + l * 0.6, -H + y + 0.6], [7 + l, -H + y - 1]], false, 4), '#c08cb0', 1.9);
  // the lamp on the edge
  P.detail(poly(ribbon([[-12, -H - 4], [-12, -H - 28]], () => 1.5, { n: 1 })), '#9088c0');
  P.detail(ell(-12, -H - 32, 4.6, 5.4), '#fff2b4');
  P.detail(poly(cr([[-18, -H - 35], [-12, -H - 41], [-6, -H - 35]], false, 4)), '#9088c0');
  air(P, [-34, -H - 122, OTHER.w, 16], 0.16, 0.3, '#e0d4f4', '#ffeadc');
}, NONE);

const STARS = Array.from({ length: 80 }, (_, k) => [hash(k * 1.3), hash(k * 2.7) ** 1.3, 0.6 + 0.9 * hash(k * 5.9), hash(k * 7.1) * 9]);
// [which, its heap, where along the sky, how far above the water, how big], the far low ones first
const CLOUDS = [[0, 1, 0.02, 96, 0.7], [1, 2, 0.24, 120, 0.7], [2, 1, 0.5, 104, 0.8], [3, 2, 0.74, 132, 0.8], [4, 0, 0.14, 150, 0.95], [5, 2, 0.42, 188, 0.8], [6, 0, 0.68, 176, 1.1], [7, 1, 0.9, 200, 0.7]];
const GLINT = Array.from({ length: 40 }, (_, k) => [hash(k * 3.3), hash(k * 1.9 + 2), hash(k * 4.7)]);

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const street = L.DECK?.y ?? L.TERRAIN[0][1];
  const rise = street - height * 0.62 - cam.y;
  const yOf = (base, f) => base + rise * f;
  const put = (pc, x, y, sx = 1, sy = sx) => {
    ctx.save();
    ctx.translate(x, y);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    both(ctx, pc);
    ctx.restore();
  };
  const W = Math.ceil(width);
  const H = Math.ceil(height);
  const HZ = yOf(height * 0.48, F[2]); // the far water's edge
  put(sky(W, H), 0, 0);
  const sx = width * SUN.u - cam.x * F[0];
  const sy = yOf(height * 0.48, F[1]) - 92 - SUN.up;
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    put(sun(), sx, sy);
    ctx.restore();
  }
  if (night > 0.01) {
    ctx.fillStyle = `rgba(22,24,86,${0.72 * night})`;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      ctx.fillStyle = `rgba(255,250,226,${night * (0.45 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.1 + p)))})`;
      ctx.beginPath();
      ctx.arc(u * width, v * (HZ - 70), r, 0, TAU);
      ctx.fill();
    }
    const mx = width * 0.74;
    const my = Math.max(36, HZ - 138);
    glow(ctx, mx, my, 64, '#c8d4ff', 0.6 * night);
    ctx.fillStyle = `rgba(255,252,236,${night})`;
    ctx.beginPath();
    ctx.arc(mx, my, 16, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(206,208,236,${0.9 * night})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(mx, my, 12.6, 0, TAU);
    ctx.stroke();
    map.skyLights = [{ x: mx, y: my, r: 16, hole: 1.15, glow: false }];
  } else map.skyLights = null;
  // clouds: hardly moving, till the wind is back
  const drift = phase(map, 'coinbridge:clouds', time, 1.1 + 7 * wind);
  for (const [k, n, u, y, s] of CLOUDS) {
    const l = width + 460;
    const x = (((u * l + drift * s - cam.x * F[0] * (0.6 + s)) % l) + l) % l - 230;
    ctx.save();
    ctx.globalAlpha *= 1 - 0.72 * night;
    put(cloud(n), x, HZ - y + rise * (F[0] - F[2]) * 0.5, k % 2 ? -s : s, s);
    ctx.restore();
  }
  // the hills and their falls
  const hw = span(L, F[1]);
  const hy = yOf(height * 0.48, F[1]) - 4;
  const hx = -cam.x * F[1];
  put(hills(hw), hx, hy);
  for (const u of FALLS) {
    const x = hx + u * hw;
    if (x < -20 || x > width + 20) continue;
    const y0 = FALLTOP;
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const v = (time * 0.42 + k / 6 + hash(k)) % 1;
      const [a, b] = [lerp(y0, 14, v), lerp(y0, 14, Math.min(1, v + 0.16))];
      ctx.strokeStyle = `rgba(168,188,240,${0.7 * Math.sin(v * Math.PI)})`;
      ctx.lineWidth = 1 + v;
      ctx.beginPath();
      ctx.moveTo(x + (hash(k * 3) - 0.5) * (3 + 6 * v), hy + a);
      ctx.lineTo(x + 1 + (hash(k * 3) - 0.5) * (4 + 6 * v), hy + b);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) glow(ctx, x + (k - 1) * 9 + 3 * Math.sin(time * 0.6 + k), hy + 13, 15, '#ffffff', 0.5 + 0.14 * Math.sin(time * 0.8 + k * 2), 8);
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, hy - 150, 0, hy - 40);
    g.addColorStop(0, 'rgba(24,28,92,0)');
    g.addColorStop(1, `rgba(24,28,92,${0.5 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, hy - 150, width, height);
  }
  // the river first, then the bank's foot on it
  put(river(W, Math.max(H, 360) + 300), 0, HZ - 1);
  const bx = -cam.x * F[2];
  const n = Math.ceil(span(L, F[2]) / STEP) + 1;
  for (let k = 0; k < n; k++) {
    const x = bx + k * STEP - 60;
    if (x < -STEP - 10 || x > width + 10) continue;
    // itself upside down in the water
    ctx.save();
    ctx.globalAlpha *= 0.34;
    put(bank(k % 5), x, HZ + 1, 1, -0.6);
    ctx.restore();
    put(bank(k % 5), x, HZ);
    // a covered cart crossing to the next
    const u = (time * 0.03 + hash(k * 3.7)) % 1;
    const way = k % 2 ? 1 : -1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + CLIFF, HZ - 130, STEP - CLIFF - 20, 130);
    ctx.clip();
    put(wagon(), x + lerp(CLIFF - 14, STEP - 6, way > 0 ? u : 1 - u), HZ - bankH(k % 5) - 1.4 + 0.4 * Math.sin(time * 5 + k), way, 1);
    ctx.restore();
  }
  // the sun's road across the water
  const gx = lerp(sx, width * 0.74, night);
  for (const [a, b, c] of GLINT) {
    const y = HZ + 3 + b * b * 150;
    const k = Math.abs(Math.sin(time * (0.5 + a) + c * 20));
    ctx.fillStyle = `rgba(255,${night > 0.5 ? 250 : 246},${night > 0.5 ? 240 : 196},${0.7 * (0.25 + 0.75 * k) * (1 - b * 0.5)})`;
    ctx.beginPath();
    ctx.ellipse(gx + (a - 0.5) * (20 + 120 * b), y, (5 + 20 * c) * (0.5 + b) * (0.6 + 0.4 * k), 0.7 + 1.5 * b, 0, 0, TAU);
    ctx.fill();
  }
  // barges, each at its own pace; faster with the wind behind them
  const rw = span(L, F[3]);
  const go = phase(map, 'coinbridge:barges', time, 5 + 9 * wind);
  const lit = [];
  for (let k = 0; k < 7; k++) {
    const way = k % 2 ? -1 : 1;
    const l = rw + 160;
    const d = (k % 3) / 3;
    const x = ((((k * l) / 7 + way * go * (0.7 + d) ) % l) + l) % l - 80 - cam.x * F[3];
    if (x < -70 || x > width + 70) continue;
    const y = HZ + 16 + 26 * d + rise * (F[3] - F[2]) * (0.3 + d);
    const s = 0.62 + 0.42 * d;
    const bob = Math.sin(time * 0.8 + k * 2) * 0.8;
    ctx.save();
    ctx.globalAlpha *= 0.3;
    put(barge(k), x, y + 4 - bob * 0.5, s * way, -s * 0.6);
    ctx.restore();
    put(barge(k), x, y + bob, s * way, s);
    lit.push([x + way * 40 * s, y - 14 * s + bob, s]);
    ctx.strokeStyle = 'rgba(255,255,240,0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - way * 44 * s, y + 4);
    ctx.lineTo(x - way * (66 + 6 * Math.sin(time + k)) * s, y + 6);
    ctx.stroke();
  }
  // the other half, off past the end of this one (the moon goes behind it: nothing shines through its towers)
  const ox = L.ENDX * F[4] + width * 0.16 + 4 - cam.x * F[4];
  const oy = yOf(height * 0.48 + 92, F[4]);
  const at = ox;
  if (map.skyLights?.[0]?.x > at + 60 && map.skyLights[0].y > oy - 96) map.skyLights = null;
  if (at < width + 40) {
    ctx.save();
    ctx.globalAlpha *= 0.32;
    put(other(), at, oy + 2, 1, -0.6);
    ctx.restore();
    put(other(), at, oy);
  }
  // the near water: long ripples sliding down the river, longer and brighter the nearer they are
  const slide = phase(map, 'coinbridge:ripples', time, 9 + 16 * wind);
  ctx.lineCap = 'round';
  for (let r = 0; r < 12; r++) {
    const y = HZ + 78 + r * 17 + rise * (0.5 - F[2]) * (0.5 + r * 0.05);
    if (y > height + 4) break;
    const gap = 118 + (r * 37) % 60;
    const f = 0.42 + r * 0.012;
    for (let k = -1; k < width / gap + 2; k++) {
      const x = k * gap + ((((slide * (0.7 + r * 0.06) * (r % 2 ? 1 : 0.6) + r * 71 - cam.x * f) % gap) + gap) % gap);
      const u = 0.5 + 0.5 * Math.sin(time * 0.9 + r * 2.1 + k * 1.7);
      const l = (16 + r * 2.4) * (0.5 + 0.5 * u);
      ctx.strokeStyle = `rgba(${night > 0.5 ? '170,190,255' : '244,255,236'},${(0.16 + 0.34 * u) * (1 + 0.5 * night)})`;
      ctx.lineWidth = 1.3 + r * 0.07;
      ctx.beginPath();
      ctx.moveTo(x - l, y);
      ctx.quadraticCurveTo(x, y + 1.6 + 1.8 * u, x + l, y);
      ctx.stroke();
    }
  }
  // two or three barges near enough to go under the arches
  for (let k = 0; k < 4; k++) {
    const way = k % 2 ? 1 : -1;
    const f = 0.5;
    const l = L.WIDTH * f + VIEW + 260;
    const x = ((((k * l) / 4 + 120 + way * go * 1.9) % l) + l) % l - 130 - cam.x * f;
    if (x < -90 || x > width + 90) continue;
    const y = HZ + 168 + 14 * (k % 2) + rise * (f - F[2]);
    const bob = Math.sin(time * 0.9 + k * 3) * 1.1;
    ctx.save();
    ctx.globalAlpha *= 0.28;
    put(barge(k + 1), x, y + 8, 1.25 * way, -0.6);
    ctx.restore();
    put(barge(k + 1), x, y + bob, 1.25 * way, 1.25);
    lit.push([x + way * 50, y - 18 + bob, 1.25]);
    ctx.strokeStyle = 'rgba(240,255,244,0.7)';
    ctx.lineWidth = 1.6;
    for (const q of [0, 1]) {
      ctx.beginPath();
      ctx.moveTo(x - way * (50 + q * 16), y + 6 + q * 3);
      ctx.lineTo(x - way * (86 + q * 22 + 6 * Math.sin(time + k)), y + 9 + q * 5);
      ctx.stroke();
    }
  }
  // mist lying on the water, sliding about
  for (let k = 0; k < 6; k++) {
    const l = width + 400;
    const x = (((k * 190 + time * (3 + k) * (1 + wind) - cam.x * 0.28) % l) + l) % l - 200;
    const y = HZ + 22 + k * 17 + rise * 0.06;
    ctx.globalAlpha = 0.2 * (0.7 + 0.3 * Math.sin(time * 0.3 + k));
    glow(ctx, x, y, 150, '#fff8e0', 1, 11);
    ctx.globalAlpha = 1;
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, HZ - 120, 0, HZ - 20);
    g.addColorStop(0, 'rgba(22,24,86,0)');
    g.addColorStop(1, `rgba(22,24,86,${0.5 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    // a lamp at every bow, and its long wobbling twin in the water
    for (const [x, y, s] of lit) {
      glow(ctx, x, y, 20 * s, '#f0a850', 0.95 * night);
      glow(ctx, x, y, 7 * s, '#fff0c0', night);
      glow(ctx, x + Math.sin(time * 1.6 + x * 0.1), y + 34 * s, 7 * s, '#e09040', 0.5 * night, 18 * s);
    }
    for (let k = 0; k < n; k++) {
      const x = bx + k * STEP - 60;
      if (x < -STEP - 10 || x > width + 10) continue;
      const q = k % 5;
      const h = bankH(q);
      for (const [j, [wx, up, w]] of HOUSES(q).entries()) if (hash(j * 5 + k) > 0.25) {
        glow(ctx, x + wx + w * 0.22, HZ - h - up - w * 0.3, 8, '#ffb850', 0.85 * night);
        if (j % 2) glow(ctx, x + wx + w * 0.22, HZ + (h + up) * 0.6, 7, '#e09040', 0.3 * night, 12);
      }
      for (let j = 0; j < 4; j++) glow(ctx, x + CLIFF + 12 + j * 38, HZ - h - 5, 8, '#ffe090', 0.8 * night);
    }
    if (at < width + 40) {
      for (const [x, h] of THEIRS) glow(ctx, at + x, oy - OTHER.h - h * 0.6, 11, '#b8c0ff', 0.6 * night);
      glow(ctx, at + 330, oy - OTHER.h - 48, 20, '#ffd890', 0.7 * night);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // its one lamp: two blinks, a wait. Two blinks, a wait
  if (at < width + 40) {
    const q = time % 5;
    const on = Math.max(0, Math.sin(clamp(q, 0, 0.6) / 0.6 * Math.PI)) + Math.max(0, Math.sin(clamp(q - 0.8, 0, 0.6) / 0.6 * Math.PI));
    glow(ctx, at - 12, oy - OTHER.h - 32, 15 + 10 * on, '#fff0a0', 0.2 + 0.8 * on);
  }
}
