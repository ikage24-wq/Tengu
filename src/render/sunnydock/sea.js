// Under and round Sunny Dock: the green bank you come in on, the pier, and the sea below it cut open like a tank: its
// piles, its sand, and everything the stuck sailors have dropped overboard in three weeks.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { GRASS, SOIL } from '../practicefield/paint.js';
import { WOOD, GREY, ROPE, RED, CREAM, MINT, GOLD, NAVY, LILAC, hash, plank, rope, wound } from './paint.js';
import { groundY } from './layout.js';

export const STRIP = 560;

// ---------- The bank ----------
export const bankPiece = (L) => piece('sd:land', [-20, L.GATE.y - 14, 530, L.H + 30], (P) => {
  const G = (x) => groundY(L, x);
  const top = [];
  for (let x = -30; x <= L.PIER + 8; x += 6) top.push([x, G(x)]);
  // its foot runs out under the pier and down to the sand
  const b = poly([...top, ...cr([[L.PIER + 8, L.GY + 4], [L.PIER + 22, L.GY + 22], [L.PIER + 34, L.GY + 48], [L.PIER + 62, L.GY + 76], [L.PIER + 78, L.GY + 100], [L.PIER + 104, L.BED + 12], [L.PIER + 112, L.H + 40]], false, 6), [-30, L.H + 40]]);
  P.add(b, lin(0, L.GATE.y, 0, L.H, [[0, SOIL[0]], [0.24, SOIL[1]], [0.55, '#a0746c'], [1, '#584864']]), true, { lw: 1.8, lc: '#443450' });
  for (let k = 0; k < 5; k++) {
    const pts = [];
    for (let x = -30; x <= 440; x += 22) pts.push([x, L.GATE.y + 32 + k * 25 + (x / 440) * (14 + k * 5) + 3.4 * Math.sin(x * 0.021 + k * 2)]);
    P.stroke(cr(pts, false, 3), k % 2 ? 'rgba(255,228,190,0.2)' : 'rgba(80,44,70,0.2)', k % 2 ? 2.6 : 6, { clip: b });
  }
  // boulders set in its face, where the sea has washed the earth away
  for (const [x, y, r] of [[L.PIER + 4, L.GY + 34, 20], [L.PIER + 36, L.GY + 66, 17], [L.PIER - 34, L.GY + 52, 15], [L.PIER + 66, L.GY + 100, 22], [L.PIER - 8, L.GY + 92, 24], [150, 862, 13], [60, 840, 11], [98, 900, 17], [214, 908, 15]]) {
    const s = poly(cr([0, 1, 2, 3, 4, 5, 6].map((i) => [x + Math.cos(i * 0.9) * r * (0.9 + 0.3 * hash(x + i)), y + Math.sin(i * 0.9) * r * 0.74 * (0.9 + 0.3 * hash(y + i))]), true, 5));
    P.detail(s, lin(x - r, y - r, x + r, y + r, [[0, '#e8dce4'], [0.45, '#a898b4'], [1, '#605478']]), { stroke: '#443450', slw: 1.5 });
    P.stroke(cr([[x - r * 0.6, y - r * 0.3], [x - r * 0.1, y - r * 0.56], [x + r * 0.4, y - r * 0.4]], false, 5), 'rgba(255,255,255,0.5)', 2, { clip: s });
  }
  // weed where it's wet
  for (const [x, y, s] of [[L.PIER + 18, L.GY + 26, 1], [L.PIER + 48, L.GY + 60, 1.2], [L.PIER + 72, L.GY + 84, 0.9]]) for (let k = 0; k < 4; k++) P.detail(poly(ribbon([[x + k * 4, y], [x + k * 5 + 4, y + 8 * s], [x + k * 4 + 1, y + (14 + k * 2) * s]], (u) => 3.4 * (1 - u * 0.7), { n: 5 })), k % 2 ? MINT[2] : '#3c9c7c', { stroke: '#1c5c5c', slw: 0.9 });
  // the turf, hanging over
  const hem = [];
  let x = L.PIER + 8;
  for (let k = 0; x > -24; k++) {
    const w = 12 + hash(k * 3.3) * 18;
    const d = 7 + 10 * hash(k * 7.1);
    hem.push([x, G(x) + 6], [x - w * 0.3, G(x) + d], [x - w * 0.7, G(x) + d * 0.94]);
    x -= w;
  }
  const turf = poly([...top, ...cr([[L.PIER + 8, L.GY + 3], ...hem, [-30, L.GATE.y + 5]], false, 4)]);
  P.detail(turf, lin(0, L.GATE.y, 0, L.GY + 14, [[0, GRASS[1]], [0.6, GRASS[2]], [1, '#54ac5c']]), { clip: b, stroke: rgba(GRASS[4], 0.7), slw: 1.2 });
  P.stroke(top.map(([a, c]) => [a, c + 1.9]), GRASS[0], 2.8, { clip: b });
  for (let q = -20; q < L.PIER; q += 6 + hash(q) * 12) {
    const h = 2.4 + hash(q * 13) * 4;
    P.add(poly(ribbon([[q, G(q) + 1], [q + (hash(q) - 0.5) * 5, G(q) - h]], (u) => 2 * (1 - u * 0.7), { n: 4 })), hash(q * 2) > 0.5 ? GRASS[1] : GRASS[2], true, { lw: 1, lc: GRASS[4] });
  }
}, { out: '#443450', lw: 1.8 });

// the sand the sea has laid up against its foot (drawn over it, so it has no hard end down there)
export const driftPiece = (L) => piece('sd:back:drift', [L.PIER + 20, L.BED - 24, L.PIER + 260, L.H + 30], (P) => {
  P.detail(poly(cr([[L.PIER + 50, L.H + 50], [L.PIER + 62, L.BED + 10], [L.PIER + 88, L.BED - 5], [L.PIER + 118, L.BED - 4], [L.PIER + 158, L.BED + 5], [L.PIER + 204, L.BED + 14], [L.PIER + 250, L.H + 50]], true, 7)), lin(0, L.BED - 6, 0, L.H + 10, [[0, '#f8ecbc'], [0.3, '#d8d4ac'], [1, '#78a8a4']]));
  P.stroke(cr([[L.PIER + 64, L.BED + 8], [L.PIER + 88, L.BED - 3], [L.PIER + 118, L.BED - 2], [L.PIER + 156, L.BED + 7]], false, 6), 'rgba(255,255,232,0.8)', 2.2);
}, { lw: 0 });

// ---------- The bottom of the sea ----------
const coral = (P, x, y, s, C) => {
  for (const [a, l] of [[-0.7, 15], [-0.2, 22], [0.3, 18], [0.8, 13]]) {
    const tip = [x + Math.sin(a) * l * s, y - Math.cos(a) * l * s];
    P.detail(poly(ribbon([[x, y + 3], [(x + tip[0]) / 2 + 1, (y + tip[1]) / 2], tip], (u) => (5 - u * 1.4) * s, { n: 6, caps: true })), lin(0, y - 20 * s, 0, y, [[0, C[0]], [1, C[1]]]), { stroke: rgba(C[2], 0.8), slw: 1.1 });
  }
};
const weed = (P, x, y, h, v) => {
  for (let k = 0; k < 3; k++) {
    const q = x + (k - 1) * 5;
    P.detail(poly(ribbon([[q, y + 2], [q + (k - 1) * 4 + 4, y - h * 0.35], [q + (k - 1) * 6 - 4, y - h * 0.7], [q + (k - 1) * 8 + 2, y - h * (0.8 + 0.3 * hash(v + k))]], (u) => 5 * (1 - u * 0.75), { n: 7 })), lin(0, y - h, 0, y, [[0, '#8ce4b4'], [1, '#348c88']]), { stroke: 'rgba(28,84,96,0.7)', slw: 1 });
  }
};
export const bedPiece = (L, x0) => piece(`sd:back:bed${x0}`, [x0, L.GY + 30, Math.min(x0 + STRIP, L.W + 30), L.H + 30], (P) => {
  const X1 = L.W + 40;
  const B = (x) => L.BED + 5 * Math.sin(x * 0.011) + 2.4 * Math.sin(x * 0.037 + 1);
  const near = (x, r = 40) => x + r > x0 && x - r < x0 + STRIP;
  // far rocks standing in the haze
  for (let k = 0; k < 12; k++) {
    const x = 380 + k * 186 + hash(k * 3) * 70;
    if (!near(x, 100)) continue;
    const [w, h] = [40 + hash(k * 5) * 44, 22 + hash(k * 7) * 34];
    P.detail(poly(cr([[x - w, L.BED + 12], [x - w * 0.7, L.BED - h * 0.5], [x - w * 0.2, L.BED - h], [x + w * 0.35, L.BED - h * 0.74], [x + w, L.BED + 12]], true, 7)), lin(0, L.BED - h, 0, L.BED, [[0, 'rgba(64,164,184,0.5)'], [1, 'rgba(84,180,188,0.15)']]));
  }
  const top = [];
  for (let x = 280; x <= X1; x += 10) top.push([x, B(x)]);
  const b = poly([...top, [X1, L.H + 40], [280, L.H + 40]]);
  P.detail(b, lin(0, L.BED, 0, L.H + 10, [[0, '#f8ecbc'], [0.3, '#d8d4ac'], [1, '#78a8a4']]));
  P.stroke(top.map(([x, y]) => [x, y + 1.5]), 'rgba(255,255,232,0.85)', 2.4, { clip: b });
  for (let k = 0; k < 3; k++) P.stroke(top.map(([x, y]) => [x, y + 9 + k * 8 + 1.6 * Math.sin(x * 0.12 + k * 2)]), 'rgba(116,148,136,0.4)', 1.6, { clip: b });
  for (let k = 0; k < 70; k++) {
    const x = 300 + hash(k * 3.7) * (X1 - 300);
    if (near(x, 10)) P.detail(ell(x, B(x) + 4 + hash(k * 5) * 20, 1.6 + 2.6 * hash(k), 1 + 1.2 * hash(k), 0), k % 3 ? 'rgba(124,140,128,0.5)' : 'rgba(255,252,236,0.9)');
  }
  for (const [x, h] of [[470, 34], [620, 22], [905, 40], [1170, 26], [1330, 38], [1520, 24], [1800, 42], [1985, 28], [2420, 36]]) if (near(x)) weed(P, x, B(x), h, x);
  for (const [x, s, C] of [[560, 0.9, ['#ffb8c8', '#f07c9c', '#a43c6c']], [1005, 1, ['#ffd48c', '#f49c5c', '#a8543c']], [1450, 1.1, ['#ffb8c8', '#f07c9c', '#a43c6c']], [1600, 0.8, ['#d8c0ff', '#a084dc', '#5c4494']], [2080, 1, ['#ffd48c', '#f49c5c', '#a8543c']], [2330, 0.9, ['#d8c0ff', '#a084dc', '#5c4494']]]) if (near(x)) coral(P, x, B(x), s, C);

  // ---------- what's gone overboard ----------
  const O = { stroke: 'rgba(44,64,100,0.85)', slw: 1.4 };
  if (near(726)) {
    // a washtub, on its side, one sock still in it
    const [x, y] = [726, B(726) - 8];
    P.detail(poly(cr([[x - 17, y - 7], [x + 8, y - 12], [x + 12, y + 8], [x - 14, y + 10]], true, 4)), lin(0, y - 12, 0, y + 10, [[0, '#e4ecf0'], [1, '#8ca4b8']]), O);
    P.detail(ell(x + 10, y - 2, 4.4, 10.4, -0.1), '#587088', O);
    P.detail(poly(cr([[x + 9, y + 2], [x + 18, y + 4], [x + 26, y + 9], [x + 24, y + 13], [x + 12, y + 10]], true, 4)), GOLD[1], O);
  }
  if (near(846)) {
    // a bar of soap
    P.detail(poly(cr([[838, B(846) - 6], [856, B(846) - 8], [857, B(846) + 1], [839, B(846) + 2]], true, 3)), '#ffc8dc', O);
  }
  if (near(1244)) {
    // spoons: seven of them, all dropped off the same plank
    for (let k = 0; k < 7; k++) {
      const a = (hash(k * 3) - 0.5) * 2.4;
      const [x, y] = [1222 + k * 7, B(1240) - 1 + hash(k * 5) * 10];
      P.stroke([[x, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 4]], 'rgba(44,64,100,0.85)', 2.8);
      P.stroke([[x, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 4]], '#dce8f0', 1.5);
      P.detail(ell(x, y, 3, 2.2, a), '#f0f8fc', { ...O, slw: 1 });
    }
  }
  if (near(1706)) {
    // a ship's wheel, half in the sand
    const [x, y] = [1706, B(1706) - 4];
    for (const [c, w] of [['rgba(60,44,72,0.9)', 6.6], ['#b08468', 4]]) {
      P.stroke(Array.from({ length: 14 }, (_, i) => [x + Math.cos(Math.PI + i * 0.2417 * 1) * 17, y + Math.sin(Math.PI + i * 0.2417) * 17]), c, w);
      for (const a of [-2.6, -2.05, -1.5, -0.95, -0.4]) P.stroke([[x, y], [x + Math.cos(a) * 24, y + Math.sin(a) * 24]], c, w * 0.62);
    }
  }
  if (near(1942)) {
    // somebody's hat, on a rock
    const y = B(1942);
    P.detail(poly(cr([[1924, y + 4], [1928, y - 9], [1942, y - 14], [1955, y - 8], [1960, y + 4]], true, 5)), lin(0, y - 14, 0, y + 4, [[0, '#b8d4d8'], [1, '#7498a8']]), O);
    P.detail(ell(1942, y - 14, 15, 3.6, 0.08), CREAM[1], O);
    P.detail(poly(cr([[1934, y - 15], [1936, y - 24], [1949, y - 23], [1950, y - 14]], true, 4)), CREAM[1], O);
    P.stroke([[1935, y - 17], [1950, y - 16]], NAVY[1], 2.6);
  }
}, { lw: 0 });
// the teapot somebody dropped, and who lives in it now
export const teapotPiece = () => piece('sd:back:teapot', [-26, -28, 28, 8], (P) => {
  const O = { stroke: '#4c3c70', slw: 1.7 };
  P.detail(poly(ribbon([[10, -8], [20, -10], [23, -18]], (u) => 6 - u * 2.4, { n: 6 })), LILAC[1], O);
  P.stroke(cr([[-12, -16], [-22, -14], [-21, -4], [-12, -4]], false, 6), '#4c3c70', 5);
  P.stroke(cr([[-12, -16], [-22, -14], [-21, -4], [-12, -4]], false, 6), LILAC[1], 2.4);
  P.detail(ell(0, -8, 15, 12.6), rad(0, -8, 17, [[0, LILAC[0]], [0.55, LILAC[1]], [1, LILAC[2]]], -5, -13), O);
  for (let k = 0; k < 5; k++) P.detail(ell(Math.cos(k * 1.257) * 4.4 + 1, -7 + Math.sin(k * 1.257) * 4.4, 2.5, 2.5), CREAM[0]);
  P.detail(ell(1, -7, 2, 2), GOLD[1]);
  P.detail(ell(0, -18.6, 9, 2.6), '#443468', O);
}, { lw: 0 });
export const lidPiece = () => piece('sd:back:lid', [-12, -11, 12, 4], (P) => {
  const O = { stroke: '#4c3c70', slw: 1.6 };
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
    P.detail(b, lin(-w / 2, 0, w / 2, 0, [[0, GREY[1]], [0.4, GREY[2]], [1, GREY[3]]]), { stroke: GREY[4], slw: 1.8 });
    for (const q of [-0.24, 0.14]) P.stroke(cr([[q * w, 8], [q * w + lean * 0.5 + 1, h * 0.5], [q * w + lean, h]], false, 5), rgba(GREY[4], 0.36), 1.2, { clip: b });
    wound(P, lean * 0.14, 14, w + 1.5, 3, 0, 2.6);
    // green from the waterline down, and what's grown on it
    P.detail(b, lin(0, 20, 0, h, [[0, 'rgba(84,188,156,0)'], [0.1, 'rgba(84,188,156,0.6)'], [0.6, 'rgba(64,148,160,0.5)'], [1, 'rgba(64,132,160,0.4)']]));
    for (let i = 0; i < 9; i++) {
      const y = 28 + i * 9.4 + hash(i + k) * 5;
      const s = hash(i * 3 + k) > 0.5 ? 1 : -1;
      if (hash(i * 7 + k * 3) < 0.45) continue;
      const bx = lean * (y / h) + s * w * 0.42;
      P.detail(ell(bx, y, 3, 2.5), CREAM[1], { stroke: 'rgba(84,84,116,0.8)', slw: 1 });
      P.detail(ell(bx, y - 0.4, 1.2, 0.9), 'rgba(84,84,116,0.8)');
    }
    for (let i = 0; i < 3; i++) P.detail(poly(ribbon([[lean * 0.2 + (i - 1) * 4, 21], [(i - 1) * 6 + 2, 28], [(i - 1) * 5, 34 + 5 * hash(k + i)]], (u) => 3.6 * (1 - u * 0.7), { n: 5 })), i % 2 ? '#58bc94' : '#389c84', { stroke: 'rgba(24,84,92,0.7)', slw: 0.8 });
    // the sand drawn up round its foot
    P.detail(poly(cr([[lean - 17, h + 8], [lean - 10, h - 1], [lean, h - 4], [lean + 11, h - 1], [lean + 18, h + 8]], true, 5)), '#e8e0b4');
  }, { lw: 0 }) };
};
export const pileCount = (L) => PILES(L).length;

export const deckPiece = (L, x0) => piece(`sd:land:deck${x0}`, [Math.max(x0, L.PIER - 10), L.GY - 5, Math.min(x0 + STRIP, L.W + 30), L.GY + 26], (P) => {
  const X1 = L.W + 40;
  // the long beam under it, and the cross beams' ends
  const beam = poly([[L.PIER - 2, L.GY + 9], [X1, L.GY + 9], [X1, L.GY + 18], [L.PIER - 2, L.GY + 18]]);
  P.add(beam, lin(0, L.GY + 8, 0, L.GY + 18, [[0, WOOD[3]], [0.5, WOOD[2]], [1, '#784c54']]), true, { lw: 1.8, lc: WOOD[4] });
  for (let x = L.PIER + 10; x < X1; x += 88) P.stroke([[x, L.GY + 13 + hash(x) * 2], [x + 56, L.GY + 13.4]], rgba(WOOD[4], 0.4), 1.2, { clip: beam });
  for (let k = 0; L.PIER + 26 + k * 46 < X1; k++) {
    const x = L.PIER + 26 + k * 46;
    if (x < x0 - 10 || x > x0 + STRIP + 10) continue;
    P.add(poly(cr([[x - 5, L.GY + 8], [x + 5, L.GY + 8], [x + 5, L.GY + 16.5], [x - 5, L.GY + 16.5]], true, 2)), rad(x, L.GY + 12, 7, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.4, lc: WOOD[4] });
    P.detail(ell(x, L.GY + 12.2, 2.2, 2), 'rgba(0,0,0,0)', { stroke: rgba(WOOD[3], 0.7), slw: 0.9 });
  }
  // the boards, laid across it, seen on their ends: no two the same width, a few newer than the rest
  let x = L.PIER - 4;
  for (let k = 0; x < X1; k++) {
    const w = 15 + hash(k * 3.1) * 11;
    if (x + w > x0 - 8 && x < x0 + STRIP + 8) {
      const c = hash(k * 7.7) > 0.86 ? [CREAM[0], WOOD[0], WOOD[1], WOOD[3], WOOD[4]] : hash(k * 5.5) > 0.8 ? GREY : WOOD;
      const dy = (hash(k * 9) - 0.5) * 1;
      const b = poly(cr([[x + 0.4, L.GY + 0.2], [x + w - 0.6, L.GY + 0.2], [x + w - 0.2, L.GY + 9.6 + dy], [x + 0.2, L.GY + 9.4 + dy]], true, 2));
      P.add(b, lin(0, L.GY, 0, L.GY + 10, [[0, c[0]], [0.34, c[1]], [1, c[2]]]), true, { lw: 1.4, lc: c[4] });
      P.stroke([[x + 2, L.GY + 1.6], [x + w - 2, L.GY + 1.6]], 'rgba(255,255,244,0.75)', 1.5);
      for (const q of [0.28, 0.72]) P.detail(ell(x + w * q, L.GY + 5.4, 0.9, 0.9), rgba(c[4], 0.75));
    }
    x += w;
  }
}, { out: WOOD[4], lw: 1.6 });

// ---------- What stands along its edge ----------
export const bollardPiece = () => piece('sd:bollard', [-14, -22, 14, 6], (P) => {
  const b = poly(cr([[-6, 4], [-5.4, -9], [-9, -13], [-8, -18], [0, -20], [8, -18], [9, -13], [5.4, -9], [6, 4]], true, 5));
  P.add(b, lin(-9, 0, 9, 0, [[0, NAVY[0]], [0.4, NAVY[1]], [1, NAVY[2]]]), true, { lw: 1.7, lc: NAVY[3] });
  P.stroke(cr([[-6, -15.6], [0, -17.4], [4, -16.6]], false, 4), 'rgba(255,255,255,0.6)', 1.6);
  wound(P, 0, -3.4, 13.4, 3, 0.05, 2.5);
}, { out: NAVY[3], lw: 1.7 });
export const coilPiece = () => piece('sd:coil', [-20, -16, 24, 6], (P) => {
  for (const [y, w] of [[1, 16], [-4, 14.4], [-9, 12]]) {
    for (const [c, t] of [[ROPE[3], 7], [ROPE[1], 5]]) P.stroke(cr([[-w, y - 1], [-w * 0.5, y + 1.6], [w * 0.5, y + 1.6], [w, y - 1]], false, 6), c, t);
    for (let x = -w + 2; x < w; x += 4) P.stroke([[x, y - 1.4], [x + 2.4, y + 2.8]], ROPE[2], 1.1);
  }
  rope(P, [[15, 1], [20, 1.6], [23, 0]], 3.4);
}, { out: ROPE[3], lw: 1.5 });
// a paper lantern on a bent pole
export const polePiece = () => piece('sd:pole', [-10, -78, 26, 8], (P) => {
  P.add(poly(ribbon([[0, 6], [0, -50], [3, -68], [12, -73], [19, -69]], (u) => 5 - u * 1.8, { n: 8 })), lin(-3, 0, 3, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
  wound(P, 0, -22, 6.6, 3, 0.04, 2.2);
}, { out: WOOD[4], lw: 1.6 });
// the stout post the signal flags are tied down to
export const postPiece = () => piece('sd:post', [-12, -58, 12, 8], (P) => {
  P.add(poly(ribbon([[0, 6], [-0.6, -26], [0, -48]], () => 8, { n: 5 })), lin(-4, 0, 4, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7, lc: WOOD[4] });
  P.add(ell(0, -49, 5.4, 3.6), RED[1], true, { lw: 1.6, lc: RED[3] });
  wound(P, 0, -40, 11, 4, 0, 2.5);
  wound(P, 0, -6, 10.4, 2, 0, 2.4);
}, { out: WOOD[4], lw: 1.7 });
export const lampPiece = () => piece('sd:lamp', [-12, -3, 12, 30], (P) => {
  const b = poly(cr([[-7, 4], [-10, 12], [-7, 21], [7, 21], [10, 12], [7, 4]], true, 6));
  P.add(b, rad(0, 12, 14, [[0, '#fffbe0'], [0.6, '#ffe4a4'], [1, '#f4b070']]), true, { lw: 1.5, lc: '#8c4c44' });
  for (const y of [8, 12.6, 17]) P.stroke(cr([[-10, y - 0.6], [0, y + 0.8], [10, y - 0.6]], false, 4), 'rgba(200,120,84,0.55)', 1, { clip: b });
  for (const y of [3, 21.6]) P.add(poly([[-5.4, y - 1.6], [5.4, y - 1.6], [5.4, y + 1.4], [-5.4, y + 1.4]]), RED[1], true, { lw: 1.3, lc: RED[3] });
  P.stroke([[0, 23], [0, 27]], RED[1], 1.8);
}, { out: '#8c4c44', lw: 1.5 });
export const plankOfPier = plank;
