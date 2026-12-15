// What stands in the Kitchen Garden (render/kitchengarden/), each painted once: her shed and its door, the raised beds,
// tea for two, her signs, the barrow, the shelf and the rack, the root arch, the floor. (What moves: life.js.)
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { BARK, MOSS, hash, mossCarpet, woodLimb } from '../canopydoor/paint.js';
import { mossPad } from '../rootgate/pieces.js';
import { SIZE, WEST, EAST, BEDS } from './layout.js';
import { lostThing, mossCap } from './wall.js';

export const INK = '#3a1e16';
export const WOOD = ['#eab87c', '#c8905a', '#a06c42', '#744a30', '#472a1e'];
export const CREAM = ['#fffdf4', '#fff2d8', '#ead4b4', '#b08a68'];
export const RUST = ['#ffb08a', '#e8764e', '#b84e38', '#742a24'];
const TERRA = ['#f8b080', '#dc8452', '#b0603a', '#6e3424'];
const GREEN = ['#a8d878', '#6ba653', '#447c42', '#234a30'];
const STEEL = ['#f4faf6', '#b4ccc0', '#7c9a90', '#3c524e'];

// a shape with its corners just rounded off
export function rnd(pts, r) {
  const o = [];
  pts.forEach((p, i) => {
    const [a, b] = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]];
    const to = (q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const k = Math.min(r, l / 2) / l;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const [s, e] = [to(a), to(b)];
    for (let j = 0; j <= 4; j++) {
      const u = j / 4;
      o.push([s[0] * (1 - u) ** 2 + 2 * p[0] * u * (1 - u) + e[0] * u * u, s[1] * (1 - u) ** 2 + 2 * p[1] * u * (1 - u) + e[1] * u * u]);
    }
  });
  return poly(o);
}
// a plank, its grain and a knot or two
function plank(P, x0, y0, x1, y1, c, seed, o = {}) {
  const b = rnd([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 2);
  const tall = y1 - y0 > x1 - x0;
  P.add(b, tall ? lin(x0, 0, x1, 0, [[0, c[0]], [0.3, c[1]], [1, c[2]]]) : lin(0, y0, 0, y1, [[0, c[0]], [0.3, c[1]], [1, c[2]]]), true, { lw: 1.5, lc: c[3], ...o });
  const n = Math.max(2, Math.round((tall ? x1 - x0 : y1 - y0) / 6));
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5 + (hash(seed + k) - 0.5) * 0.5) / n;
    const L = tall
      ? [0, 0.3, 0.6, 1].map((v, j) => [x0 + (x1 - x0) * u + (hash(seed + j + k) - 0.5) * 2, y0 + (y1 - y0) * v])
      : [0, 0.25, 0.5, 0.75, 1].map((v, j) => [x0 + (x1 - x0) * v, y0 + (y1 - y0) * u + (hash(seed + j + k) - 0.5) * 1.6]);
    P.stroke(cr(L, false, 4), rgba(c[3], 0.34), 1, { clip: b });
  }
  if (hash(seed * 3) < 0.6) {
    const [kx, ky] = [x0 + (x1 - x0) * (0.3 + 0.4 * hash(seed + 5)), y0 + (y1 - y0) * (0.2 + 0.6 * hash(seed + 9))];
    const r = Math.min(3.4, (tall ? x1 - x0 : y1 - y0) * 0.2);
    P.detail(ell(kx, ky, tall ? r * 0.7 : r * 1.5, tall ? r * 1.4 : r * 0.7), rgba(c[3], 0.5), { clip: b });
  }
  return b;
}
const arch = (hw, h, foot = 0, n = 22) => {
  const o = [[-hw, foot]];
  for (let i = 0; i <= n; i++) o.push([-Math.cos((i / n) * Math.PI) * hw, -(h - hw) - Math.sin((i / n) * Math.PI) * hw]);
  return [...o, [hw, foot]];
};

// ---------- Her shed ----------
export const westPath = () => poly(arch(WEST.hw, WEST.h, 2));
const P1 = [WOOD[0], WOOD[1], WOOD[2], '#5c3624'];
const P2 = ['#dca86e', '#b98250', '#93603c', '#5c3624'];
export const shedPiece = () => piece('kg:shed', [-20, -300, 326, 12], (P) => {
  // the great root it's built in under, coming down round its corner to the floor
  P.detail(poly([[-20, 0], [-20, -262], [280, -262], [296, 0]]), 'rgba(18,6,14,0.5)', { blur: 8 });
  // planks, each its own colour, each a little off
  for (let k = 0; k < 12; k++) plank(P, -10 + k * 23.6, -222, 13.4 + k * 23.6, 2, k % 3 === 1 ? P2 : P1, 60 + k);
  const front = poly([[-12, -222], [274, -222], [274, 2], [-12, 2]]);
  P.detail(front, lin(0, -222, 0, -150, [[0, 'rgba(50,20,24,0.65)'], [1, 'rgba(50,20,24,0)']]), { clip: front });
  P.detail(front, lin(0, -40, 0, 2, [[0, 'rgba(50,20,24,0)'], [1, 'rgba(50,20,24,0.4)']]), { clip: front });
  plank(P, -12, -14, 274, 1, ['#a87850', '#84583a', '#64402c', '#3e2219'], 81);
  // the door's frame of bent root
  const D = arch(WEST.hw + 7, WEST.h + 7, 4).map(([x, y]) => [x + WEST.x, y]);
  P.detail(poly(ribbon(D, () => 26, { n: 1, caps: false })), 'rgba(40,14,18,0.4)', { blur: 3 });
  woodLimb(P, D.filter((_, i) => i % 2 === 0), () => 15, { C: BARK, seed: 5, lines: 3 });
  // its window: the room behind (life.js lights it), curtains, shutters
  const win = poly(cr([[176, -146], [176, -182], [186, -198], [204, -204], [222, -198], [232, -182], [232, -146]], true, 5));
  P.add(win, rad(200, -166, 40, [[0, '#fff6cc'], [0.6, '#ffd884'], [1, '#e8a04e']]), true, { lw: 5, lc: '#6a4028' });
  P.detail(poly([[170, -154], [238, -154], [238, -140], [170, -140]]), '#b06a3e', { clip: win });
  P.stroke([[204, -206], [204, -146]], '#6a4028', 2.6, { clip: win });
  P.stroke([[174, -174], [234, -174]], '#6a4028', 2.6, { clip: win });
  for (const s of [-1, 1]) {
    const cu = poly(cr([[204 + s * 4, -206], [204 + s * 32, -206], [204 + s * 32, -150], [204 + s * 20, -152], [204 + s * 17, -172], [204 + s * 8, -192]], true, 4));
    P.detail(cu, '#fff6ea', { clip: win, stroke: 'rgba(150,70,60,0.6)', slw: 1 });
    for (const [a, b] of [[12, -196], [19, -186], [25, -174], [26, -160], [24, -198]]) P.detail(ell(204 + s * a, b, 1.5, 1.5), '#f08a80', { clip: [win, cu] });
    const x = s < 0 ? 158 : 235;
    plank(P, x, -200, x + 15, -146, [RUST[0], RUST[1], RUST[2], RUST[3]], 70 + s);
    for (let y = -192; y < -150; y += 9) P.stroke([[x + 3, y], [x + 12, y]], rgba(RUST[3], 0.55), 1.4);
    P.detail(poly(cr([[x + 7.5, -169], [x + 4, -173], [x + 5.4, -176], [x + 7.5, -174.4], [x + 9.6, -176], [x + 11, -173]], true, 4)), '#fff2d8');
  }
  // the box under it (its flowers: life.js)
  plank(P, 166, -147, 242, -132, ['#b87c4c', '#8f5c3a', '#6c422c', '#42251b'], 77);
  // her tools on their pegs, biggest to smallest
  plank(P, 4, -158, 50, -152, ['#a87850', '#84583a', '#64402c', '#3e2219'], 83);
  for (const [tx, k, l] of [[13, 0, 42], [27, 1, 36], [41, 0, 30]]) {
    P.detail(ell(tx, -155, 1.8, 1.8), '#f4dca4', { stroke: INK, slw: 0.8 });
    P.add(poly(cr([[tx - 2.4, -152], [tx + 2.4, -152], [tx + 2, -152 + l * 0.45], [tx - 2, -152 + l * 0.45]], true, 3)), lin(tx - 2, 0, tx + 2, 0, [[0, RUST[1]], [1, RUST[2]]]), true, { lw: 1.1 });
    const y = -152 + l * 0.45;
    if (k) {
      P.stroke([[tx, y], [tx, y + 5]], STEEL[3], 3.4);
      for (const d of [-4, 0, 4]) {
        P.stroke(cr([[tx, y + 3], [tx + d, y + 6], [tx + d, y + 17]], false, 4), STEEL[3], 3.2);
        P.stroke(cr([[tx, y + 3], [tx + d, y + 6], [tx + d, y + 17]], false, 4), STEEL[1], 1.6);
      }
    } else {
      P.add(poly(cr([[tx - 3, y], [tx + 3, y], [tx + 5.4, y + 9], [tx + 3.4, y + 17], [tx, y + 21], [tx - 3.4, y + 17], [tx - 5.4, y + 9]], true, 5)), lin(tx - 5, 0, tx + 5, 0, [[0, STEEL[0]], [1, STEEL[2]]]), true, { lw: 1.1, lc: STEEL[3] });
      P.stroke([[tx - 0.6, y + 3], [tx - 0.6, y + 15]], 'rgba(255,255,255,0.9)', 1.2);
    }
  }
  // a sack of leaf-mould under the shelf
  const s = poly(cr([[160, 2], [156, -16], [160, -34], [172, -42], [190, -42], [202, -34], [206, -16], [202, 2]], true, 5));
  P.add(s, rad(174, -26, 40, [[0, '#f6e0b4'], [0.6, '#dcbc88'], [1, '#a8845a']]), true, { lw: 1.7, lc: '#5c4030' });
  P.detail(poly(cr([[166, -38], [181, -45], [196, -38], [181, -34]], true, 5)), '#4a2c22', { stroke: '#5c4030', slw: 1.3 });
  P.stroke(cr([[163, -33], [181, -28], [200, -33]], false, 5), '#a85a44', 2);
  for (const [a, b] of [[[164, -20], [168, -6]], [[198, -22], [195, -8]]]) P.stroke([a, b], 'rgba(120,80,50,0.45)', 1.3, { clip: s });
  P.detail(poly(cr([[181, -8], [174, -15], [176, -21], [181, -18], [186, -21], [188, -15]], true, 4)), 'rgba(168,78,62,0.8)');
  // the corner root, over the planks' ends
  woodLimb(P, [[276, -222], [280, -170], [281, -110], [287, -40], [306, 16]], (u) => 31 + 16 * u * u, { C: BARK, seed: 17, lines: 5 });
  mossPad(P, 284, 312, -1);
  // the roof: two rows of bark shingles, and the garden that's grown on top of them
  for (let r = 1; r >= 0; r--) for (let i = 0; i < 12; i++) {
    const x = -24 + i * 27 + (r ? 12 : 0) + (hash(i + r * 20) - 0.5) * 4;
    const y = -240 + r * 17;
    const c = [['#b98a5c', '#8e5f3e', '#5c3826'], ['#a87a52', '#7c5236', '#503022'], ['#c4986a', '#986a46', '#643e2a']][Math.floor(hash(i * 3 + r) * 3)];
    const b = poly(cr([[x, y], [x + 29, y], [x + 28.4, y + 17], [x + 22, y + 24 + hash(i) * 3], [x + 8, y + 24 + hash(i + 4) * 3], [x + 0.8, y + 17]], true, 4));
    P.add(b, lin(0, y, 0, y + 26, [[0, c[0]], [0.6, c[1]], [1, c[2]]]), true, { lw: 1.6, lc: '#3a2018' });
    for (const u of [9, 19]) P.stroke(cr([[x + u, y + 3], [x + u + 1, y + 12], [x + u - 0.6, y + 20]], false, 4), 'rgba(50,24,16,0.4)', 1.2, { clip: b });
  }
  mossCarpet(P, -24, 298, -240, 23, { drape: 15, lift: 7 });
  for (const [x, c] of [[34, '#ffd66a'], [66, '#ffffff'], [150, '#ffb0c8'], [196, '#ffffff'], [262, '#ffd66a']]) {
    P.stroke([[x, -240], [x + 1, -250]], MOSS[3], 1.5);
    for (let k = 0; k < 5; k++) P.detail(ell(x + 1 + Math.cos(k * 1.257) * 2.8, -251 + Math.sin(k * 1.257) * 2.8, 2, 2), c, { stroke: 'rgba(110,70,70,0.4)', slw: 0.5 });
    P.detail(ell(x + 1, -251, 1.4, 1.4), '#e8973c');
  }
}, { out: INK, lw: 1.6 });
// what's through its door: the Canopy Door's great trunk, sap-light running down it
export const westPeekPiece = () => piece('kg:westpeek', [-WEST.hw - 4, -WEST.h - 4, WEST.hw + 4, 6], (P) => {
  const s = westPath();
  P.detail(s, rad(6, -54, 84, [[0, '#ffe9a8'], [0.35, '#e8a458'], [0.75, '#7a4a30'], [1, '#402420']]));
  for (const [x, w] of [[-26, 7], [-8, 5], [14, 8], [30, 5]]) P.stroke(cr([[x, -110], [x + 4, -70], [x - 3, -34], [x + 2, 4]], false, 6), 'rgba(80,42,28,0.55)', w, { clip: s });
  P.stroke(cr([[4, -108], [1, -60], [5, 4]], false, 6), '#ffca5e', 4, { clip: s });
  P.stroke(cr([[4, -108], [1, -60], [5, 4]], false, 6), '#fff8d0', 1.6, { clip: s });
  P.detail(ell(0, 2, 44, 12), '#5fa656', { clip: s });
}, { lw: 0 });
// the leaf of it, hinged on its left (its left edge at x 0)
export const doorLeafPiece = () => piece('kg:doorleaf', [-4, -WEST.h - 4, WEST.hw * 2 + 4, 6], (P) => {
  const w = WEST.hw;
  const d = poly(arch(w - 1, WEST.h - 1, 1).map(([x, y]) => [x + w, y]));
  P.add(d, lin(0, 0, w * 2, 0, [[0, GREEN[2]], [0.35, GREEN[1]], [0.8, GREEN[1]], [1, GREEN[2]]]), true, { lw: 2, lc: GREEN[3] });
  for (const x of [16, 32, 48, 64]) {
    P.stroke([[x, -110], [x, 4]], rgba(GREEN[3], 0.55), 1.6, { clip: d });
    P.stroke([[x + 1.6, -110], [x + 1.6, 4]], rgba(GREEN[0], 0.5), 1, { clip: d });
  }
  P.detail(d, 'rgba(0,0,0,0)', { clip: d, stroke: rgba(GREEN[0], 0.55), slw: 5 });
  for (const y of [-30, -72]) {
    // (its hinges, curled like ferns)
    const L = cr([[0, y], [26, y - 1], [40, y - 5], [44, y - 11], [39, y - 13]], false, 6);
    P.stroke(L, '#2c2c30', 4.4, { clip: d });
    P.stroke(L, '#8a8a8c', 2, { clip: d });
  }
  P.add(ell(w, -78, 13, 13), rad(w - 3, -81, 16, [[0, '#fffbe0'], [0.6, '#ffdc8c'], [1, '#e0964a']]), true, { lw: 3.4, lc: GREEN[3] });
  P.stroke([[w - 13, -78], [w + 13, -78]], GREEN[3], 2);
  P.stroke([[w, -91], [w, -65]], GREEN[3], 2);
  P.add(ell(w * 2 - 11, -46, 4, 4), rad(w * 2 - 12.4, -47.6, 5, [[0, '#fffbd8'], [1, '#d0902c']]), true, { lw: 1.3, lc: '#5e3a14' });
}, { out: GREEN[3], lw: 2 });
export const matPiece = () => piece('kg:mat', [-36, -5, 36, 9], (P) => {
  const b = poly(cr([[-30, -1.6], [0, -2.6], [30, -1.6], [33, 5], [0, 6.6], [-33, 5]], true, 5));
  P.add(b, lin(0, -3, 0, 7, [[0, '#e8c184'], [1, '#b07c48']]), true, { lw: 1.4, lc: '#5c3420' });
  P.detail(b, 'rgba(0,0,0,0)', { clip: b, stroke: '#c85a4a', slw: 3.4 });
  for (const s of [-1, 1]) {
    P.detail(ell(s * 9, 2.6, 4, 1.7), '#8a3c34');
    for (const d of [-3.6, 0, 3.6]) P.detail(ell(s * 9 + d, 0, 1.3, 0.8), '#8a3c34');
  }
}, { lw: 1.4 });
// a pot, `tip` how far it leans; what's in it goes in with life.js
export const potPiece = (s, v = 0) => piece(`kg:pot${s},${v}`, [-s * 1.3, -s * 2.3, s * 1.3, 3], (P) => {
  P.add(rnd([[-s * 0.86, -s * 1.5], [s * 0.86, -s * 1.5], [s * 0.64, 0], [-s * 0.64, 0]], s * 0.16), lin(-s, 0, s, 0, [[0, TERRA[0]], [0.4, TERRA[1]], [1, TERRA[2]]]), true);
  if (v) P.stroke(cr([[-s * 0.7, -s * 0.7], [-s * 0.3, -s * 0.95], [0, -s * 0.7], [s * 0.3, -s * 0.95], [s * 0.7, -s * 0.7]], false, 4), CREAM[1], 1.6);
  P.add(rnd([[-s * 1.02, -s * 1.95], [s * 1.02, -s * 1.95], [s * 0.98, -s * 1.42], [-s * 0.98, -s * 1.42]], s * 0.15), lin(-s, 0, s, 0, [[0, TERRA[0]], [1, TERRA[2]]]), true);
  P.detail(ell(0, -s * 1.9, s * 0.86, s * 0.14), '#4a2820');
}, { out: TERRA[3], lw: 1.4 });

// ---------- Her beds: `part` 0 the soil, 1 the boards in front ----------
export const bedW = (t) => BEDS.x1 - BEDS.x0 - 2 * BEDS.tiers[t][0];
export const bedPiece = (t, part) => piece(`kg:bed${t},${part}`, [-16, -24, bedW(t) + 16, 44], (P) => {
  const w = bedW(t);
  if (!part) {
    const pts = [[6, 6]];
    for (let x = 8; x <= w - 8; x += 12) pts.push([x, -3.4 - 3.4 * hash(x + t * 7) - 2 * Math.sin((x / w) * Math.PI)]);
    const b = poly([...cr([...pts, [w - 6, -4]], false, 5), [w - 5, 6]]);
    P.add(b, lin(0, -9, 0, 5, [[0, '#8a5a3c'], [1, '#46281f']]), true, { lw: 1.8, lc: '#341a16' });
    for (let k = 0; k < w / 15; k++) P.detail(ell(8 + hash(k * 3 + t) * (w - 16), -4 + hash(k * 7) * 5, 1.8 + hash(k), 1.1), k % 3 ? 'rgba(40,18,16,0.5)' : 'rgba(224,170,120,0.5)', { clip: b });
    return;
  }
  P.detail(poly([[0, 34], [w, 34], [w + 4, 40], [-4, 40]]), 'rgba(24,8,14,0.4)', { blur: 2 });
  const n = Math.round(w / 130);
  for (const [r, y] of [[0, 0], [1, 17]]) for (let k = 0; k < n; k++) plank(P, (w * k) / n + (k ? 0 : -2), y, (w * (k + 1)) / n + (k === n - 1 ? 2 : 0), y + 17, (k + r) % 2 ? P1 : P2, t * 31 + k * 5 + r * 9);
  for (const x of [...Array(n - 1)].map((_, k) => (w * (k + 1)) / n)) for (const y of [5, 12, 22, 29]) for (const d of [-4, 4]) P.detail(ell(x + d, y, 1.1, 1.1), '#5a4a48');
  P.stroke([[0, 1.6], [w, 1.6]], 'rgba(255,238,200,0.6)', 1.6);
  for (const x of [-5, w + 5]) {
    plank(P, x - 6, -9, x + 6, 36, ['#c48c58', '#9a673f', '#70472e', '#42251b'], 91 + t);
    P.add(ell(x, -10.5, 6.6, 3.6), lin(0, -14, 0, -7, [[0, '#f2cb94'], [1, '#a8764a']]), true, { lw: 1.4, lc: '#42251b' });
  }
  mossPad(P, w * (0.2 + 0.2 * t), w * (0.2 + 0.2 * t) + 26, 1);
  if (t < 2) mossPad(P, w * 0.72, w * 0.72 + 20, 1.4);
}, { out: INK, lw: 1.5 });
// a stake with a board on it (its word carved by index.js), and its sample of what it means
export const stakePiece = (w) => piece(`kg:stake${w}`, [-w / 2 - 6, -40, w / 2 + 6, 6], (P) => {
  plank(P, -2.4, -24, 2.4, 4, ['#c48c58', '#9a673f', '#70472e', '#42251b'], w);
  const b = poly(cr([[-w / 2, -36], [w / 2 - 1, -37], [w / 2 + 1, -30], [w / 2 - 0.6, -21], [-w / 2 + 1, -20.4], [-w / 2 - 1, -28]], true, 4));
  P.add(b, lin(0, -37, 0, -20, [[0, '#ffe6b8'], [1, '#d6a368']]), true, { lw: 1.6, lc: '#5c3420' });
  for (const y of [-33, -25]) P.stroke(cr([[-w / 2 + 2, y], [0, y + 1], [w / 2 - 2, y - 0.6]], false, 4), 'rgba(140,84,44,0.28)', 1, { clip: b });
}, { lw: 1.5 });

// ---------- Tea for two ----------
const chair = (P, x, s) => {
  const c = ['#d8a066', '#b27a48', '#885634', '#4e2c1e'];
  for (const d of [-9, 8]) plank(P, x + d - 1.8, -22, x + d + 1.8, 1, c, x + d);
  const bx = x + s * 10;
  P.add(poly(cr([[bx - 2.4, -22], [bx - 3.4 + s * 1.5, -44], [bx + s * 2, -58], [bx + 3.4 + s * 1.5, -44], [bx + 2.4, -22]], true, 4)), lin(bx - 4, 0, bx + 4, 0, [[0, c[0]], [1, c[2]]]), true, { lw: 1.5, lc: c[3] });
  P.add(rnd([[x - 12, -25], [x + 12, -25], [x + 11, -20], [x - 11, -20]], 1.6), lin(0, -25, 0, -20, [[0, c[0]], [1, c[2]]]), true, { lw: 1.5, lc: c[3] });
  P.add(poly(cr([[x - 11, -25], [x - 9, -30], [x, -31.4], [x + 9, -30], [x + 11, -25], [x, -23.6]], true, 5)), lin(0, -31, 0, -24, [[0, '#ffc4c4'], [1, '#e07c88']]), true, { lw: 1.4, lc: '#7c3448' });
  P.detail(ell(x, -28.4, 1.5, 1.1), '#a84a5e');
};
export const teaPiece = (part) => piece(`kg:tea${part}`, [-64, -70, 64, 6], (P) => {
  if (!part) {
    P.detail(ell(0, 1, 58, 4), 'rgba(24,8,14,0.4)', { blur: 2 });
    chair(P, -43, -1);
    chair(P, 43, 1);
    plank(P, -3.4, -30, 3.4, 0, ['#c48c58', '#9a673f', '#70472e', '#42251b'], 12);
    return;
  }
  // the cloth, hanging to just off the floor (who's under it: folk.js), rust checks round its hem
  const c = poly(cr([[-29, -35], [-32, -20], [-34, -8], [-27, -5.4], [-21, -8.6], [-14, -5], [-7, -8.6], [0, -5], [7, -8.6], [14, -5], [21, -8.6], [27, -5.4], [34, -8], [32, -20], [29, -35]], true, 5));
  P.add(c, lin(-32, 0, 32, 0, [[0, '#ffffff'], [0.5, '#fff4e4'], [1, '#e4ccc4']]), true, { lw: 1.6, lc: '#8c6260' });
  for (const [x0, x1] of [[-21, -22.6], [-7, -7.6], [7, 7.6], [21, 22.6]]) P.stroke(cr([[x0 * 0.94, -33], [x0, -20], [x1, -9]], false, 4), 'rgba(170,120,120,0.45)', 1.6, { clip: c });
  P.stroke(cr([[-33, -14], [-14, -11], [0, -11.4], [14, -11], [33, -14]], false, 6), '#e8806e', 3.4, { clip: c });
  P.stroke(cr([[-33, -18.4], [-14, -15.4], [0, -15.8], [14, -15.4], [33, -18.4]], false, 6), 'rgba(232,128,110,0.6)', 1.3, { clip: c });
  P.add(ell(0, -35.4, 30, 5), lin(0, -40, 0, -30, [[0, '#ffffff'], [1, '#f4e2d8']]), true, { lw: 1.5, lc: '#8c6260' });
  // the pot, and a plate of caps made of biscuit
  P.stroke(cr([[8, -44], [14, -46], [17, -53]], false, 5), RUST[3], 5.4);
  P.stroke(cr([[8, -44], [14, -46], [17, -53]], false, 5), RUST[1], 3);
  P.stroke(cr([[-8, -50], [-14, -48], [-13, -42], [-8, -40]], false, 5), RUST[3], 4.4);
  P.stroke(cr([[-8, -50], [-14, -48], [-13, -42], [-8, -40]], false, 5), RUST[1], 2.2);
  const t = ell(0, -45, 10.4, 9);
  P.add(t, rad(-4, -49, 15, [[0, RUST[0]], [0.5, RUST[1]], [1, RUST[2]]]), true, { lw: 1.5, lc: RUST[3] });
  for (const [x, y] of [[-5, -43], [0, -41], [5, -43]]) P.detail(ell(x, y, 1.3, 1.3), CREAM[1], { clip: t });
  P.detail(ell(-4, -49.6, 2.8, 1.4, -0.5), 'rgba(255,255,255,0.65)', { clip: t });
  P.add(poly(cr([[-6, -52.4], [0, -56], [6, -52.4], [0, -51]], true, 5)), RUST[1], true, { lw: 1.3, lc: RUST[3] });
  P.add(ell(0, -57.4, 2, 2), CREAM[1], true, { lw: 1.1, lc: RUST[3] });
  // the two cups: hers half drunk, and the other, full and polished
  for (const s of [-1, 1]) {
    const x = s * 21;
    P.add(ell(x, -36.4, 7, 2), CREAM[0], true, { lw: 1.1, lc: '#8c6260' });
    P.stroke(cr([[x + s * 4, -43.4], [x + s * 8, -42.6], [x + s * 4.4, -39]], false, 5), '#8c6260', 2.6);
    P.stroke(cr([[x + s * 4, -43.4], [x + s * 8, -42.6], [x + s * 4.4, -39]], false, 5), CREAM[0], 1.1);
    P.add(poly(cr([[x - 4.8, -45], [x + 4.8, -45], [x + 4, -39.6], [x + 2, -37.4], [x - 2, -37.4], [x - 4, -39.6]], true, 4)), lin(x - 5, 0, x + 5, 0, [[0, '#ffffff'], [1, '#e8d4cc']]), true, { lw: 1.3, lc: '#8c6260' });
    P.detail(ell(x, -45, 4, 1.1), '#b4632c');
    P.detail(poly(cr([[x, -39], [x - 2, -41.4], [x - 0.8, -42.6], [x, -41.8], [x + 0.8, -42.6], [x + 2, -41.4]], true, 3)), s < 0 ? '#e8806e' : '#e8a43c');
  }
}, { out: INK, lw: 1.5 });

// ---------- Her sign ----------
export const signPiece = () => piece('kg:sign', [-46, -82, 46, 6], (P) => {
  P.detail(ell(0, 1, 40, 3.4), 'rgba(24,8,14,0.4)', { blur: 2 });
  for (const x of [-27, 27]) plank(P, x - 3.4, -40, x + 3.4, 2, ['#c48c58', '#9a673f', '#70472e', '#42251b'], x + 60);
  const b = poly(cr([[-40, -70], [-38, -74], [0, -76.6], [38, -74], [40, -70], [41, -52], [39, -34], [36, -31], [0, -29.6], [-36, -31], [-39, -34], [-41, -52]], true, 5));
  P.add(b, lin(0, -76, 0, -30, [[0, '#ffe8bc'], [1, '#d29c60']]), true, { lw: 2, lc: '#5c3420' });
  P.detail(b, 'rgba(0,0,0,0)', { clip: b, stroke: 'rgba(168,104,56,0.5)', slw: 6 });
  for (const y of [-68, -56, -42]) P.stroke(cr([[-38, y], [-12, y + 1.6], [14, y - 0.6], [38, y + 1]], false, 5), 'rgba(140,84,44,0.25)', 1.1, { clip: b });
  for (const x of [-34, 34]) for (const y of [-68, -37]) P.detail(ell(x, y, 1.6, 1.6), '#8c7468', { stroke: '#4a3028', slw: 0.8 });
  mossPad(P, -40, -14, -76);
}, { lw: 1.5 });

// ---------- The barrow ----------
export const barrowPiece = (part) => piece(`kg:barrow${part}`, [-50, -44, 54, 6], (P) => {
  if (!part) {
    P.detail(ell(2, 1, 44, 3.6), 'rgba(24,8,14,0.4)', { blur: 2 });
    return;
  }
  for (const [a, b] of [[[-30, -14], [-46, -26]], [[-20, -12], [-26, 0]]]) {
    P.stroke([a, b], '#42251b', 7);
    P.stroke([a, b], '#b27a48', 4);
  }
  const t = rnd([[-36, -30], [42, -30], [31, -8], [-25, -8]], 6);
  P.add(t, lin(0, -30, 0, -8, [[0, STEEL[1]], [0.5, STEEL[2]], [1, '#55706a']]), true, { lw: 1.9, lc: STEEL[3] });
  P.stroke([[-36, -29], [42, -29]], STEEL[3], 5);
  P.stroke([[-35, -29.4], [41, -29.4]], STEEL[0], 2.2);
  P.detail(ell(-12, -18, 4, 6, 0.4), 'rgba(255,255,255,0.3)', { clip: t });
  P.detail(ell(16, -15, 4, 2.4), 'rgba(184,90,56,0.45)', { clip: t });
  P.add(ell(36, -9.4, 9.6, 9.6), lin(0, -18, 0, 0, [[0, '#d8a066'], [1, '#885634']]), true, { lw: 1.9, lc: '#42251b' });
  P.detail(ell(36, -9.4, 6, 6), '#5c3826', { stroke: '#42251b', slw: 1 });
  for (let k = 0; k < 3; k++) P.stroke([[36 - Math.cos(k * 1.05) * 6, -9.4 - Math.sin(k * 1.05) * 6], [36 + Math.cos(k * 1.05) * 6, -9.4 + Math.sin(k * 1.05) * 6]], '#d8a066', 1.8);
  P.add(ell(36, -9.4, 2.2, 2.2), STEEL[1], true, { lw: 1 });
}, { out: INK, lw: 1.6 });

// ---------- The shelf by her window, and the drying rack ----------
export const shelfPiece = (w) => piece(`kg:shelf${w}`, [-8, -6, w + 8, 46], (P) => {
  for (const x of [w * 0.16, w * 0.84]) {
    const L = cr([[x - 8, 8], [x - 8, 36], [x - 2, 30], [x + 8, 18], [x + 12, 9]], true, 5);
    P.add(poly(L), lin(x - 8, 0, x + 10, 0, [[0, '#c48c58'], [1, '#70472e']]), true, { lw: 1.7, lc: '#42251b' });
    P.detail(poly(cr([[x - 4, 13], [x - 4, 26], [x + 4, 14]], true, 4)), '#4a2a20');
  }
  plank(P, -2, 0, w + 2, 11, P1, 44, { lw: 1.9, lc: '#42251b' });
  P.stroke([[2, 1.8], [w - 2, 1.8]], 'rgba(255,240,204,0.75)', 1.6);
}, { out: INK, lw: 1.7 });
export const rackPiece = (w, legs) => piece(`kg:rack${w},${legs}`, [-10, -8, w + 10, legs + 6], (P) => {
  const c = ['#c48c58', '#9a673f', '#70472e', '#42251b'];
  P.detail(ell(w / 2, legs + 1, w * 0.5, 4), 'rgba(24,8,14,0.4)', { blur: 2 });
  for (const [a, b] of [[[18, 12], [w * 0.5, legs * 0.6]], [[w - 18, 12], [w * 0.5, legs * 0.6]]]) {
    P.stroke([a, b], '#42251b', 6.6);
    P.stroke([a, b], '#8a5a3a', 4);
  }
  plank(P, 10, legs * 0.6, w - 10, legs * 0.6 + 8, c, 51);
  for (const x of [8, w - 18]) plank(P, x, 6, x + 11, legs + 2, c, x + 20);
  plank(P, -4, 0, w + 4, 11, P1, 53, { lw: 1.9, lc: '#42251b' });
  P.stroke([[-2, 1.8], [w + 2, 1.8]], 'rgba(255,240,204,0.75)', 1.6);
  for (let x = 10; x < w - 4; x += 15) P.stroke([[x, 4], [x, 10]], 'rgba(66,37,27,0.55)', 1.3);
}, { out: INK, lw: 1.7 });

// ---------- The way on ----------
export const eastPath = () => poly(arch(EAST.hw, EAST.h, 2));
// the dark behind its twisted roots, so no wall shows between them and the way through
export const eastBackPiece = () => piece('kg:eastback', [-60, -122, 60, 6], (P) => P.detail(poly(arch(EAST.hw + 11, EAST.h + 11, 2)), '#24131f'), { lw: 0 });
export const eastPeekPiece = () => piece('kg:eastpeek', [-EAST.hw - 4, -EAST.h - 4, EAST.hw + 4, 6], (P) => {
  // the Bramble Tunnels: blackberry dusk, stems arching over, a glowcap
  const s = eastPath();
  P.detail(s, rad(0, -40, 74, [[0, '#e0b4f0'], [0.35, '#9a6cc0'], [0.75, '#4c3478'], [1, '#291c48']]));
  P.detail(ell(0, 4, 40, 14), '#3c2a5c', { clip: s });
  for (const [k, a] of [[0.7, 0.5], [0.95, 0.9]]) P.stroke(arch(EAST.hw * k, EAST.h * k, 4), `rgba(38,24,66,${a})`, 6 + 5 * k, { clip: s });
  P.stroke([[-9, -4], [-9, -24]], '#e8dcff', 4.4, { clip: s });
  P.detail(poly(cr([[-21, -22], [-18, -32], [-9, -37], [0, -32], [3, -22], [-9, -20]], true, 6)), lin(0, -37, 0, -20, [[0, '#c8fff4'], [1, '#4cc0c0']]), { clip: s, stroke: '#245a70', slw: 1.4 });
  for (const [x, y] of [[14, -50], [20, -24], [-16, -62]]) P.detail(ell(x, y, 3.4, 3.4), '#6a2c86', { clip: s, stroke: '#2a1440', slw: 1 });
}, { lw: 0 });
export const eastArchPiece = () => piece('kg:eastarch', [-74, -138, 74, 14], (P) => {
  const A = arch(EAST.hw + 12, EAST.h + 12, 8);
  const [a, b] = [A[1][1], A.length - 1];
  const leg = (x) => [0, 0.25, 0.5, 0.75].map((u) => [x, 8 + (a - 8) * u]);
  const L = [...leg(A[0][0]), ...A.slice(1, -1), ...leg(A[b][0]).reverse()];
  P.detail(poly(ribbon(L, () => 38, { n: 1 })), 'rgba(18,6,14,0.45)', { blur: 6 });
  for (const s of [1, -1]) {
    const T = L.map(([x, y], i) => {
      const l = Math.hypot(x, Math.min(0, y + EAST.h - EAST.hw)) || 1;
      const h = s * 6 * Math.cos(i * 0.42);
      return [x + (x / l) * h, y + (Math.min(0, y + EAST.h - EAST.hw) / l) * h];
    });
    woodLimb(P, T.filter((_, i) => i % 2 === 0 || i === T.length - 1), (u) => 12 + 8 * (Math.abs(u - 0.5) * 2) ** 3, { C: BARK, seed: 31 + s, lines: 3 });
  }
  mossCap(P, L, () => 15, 0.4, 0.6, 8, 9);
  for (const x of [-60, 36]) mossPad(P, x, x + 24, 0);
}, { lw: 0 });
const BARS = [[[-44, -80], [-8, -64], [44, -72]], [[-44, -16], [4, -34], [44, -20]], [[-34, 8], [-18, -40], [-24, -104]], [[30, 8], [22, -46], [10, -104]], [[-44, -48], [0, -46], [44, -50]]];
export const BAR_N = BARS.length;
export const barPiece = (v) => piece(`kg:bar${v}`, [-54, -114, 54, 18], (P) => {
  woodLimb(P, BARS[v], (u) => 9.4 + 2 * Math.sin(u * 8 + v), { C: BARK, seed: 60 + v, lines: 2 });
}, { lw: 0 });

// ---------- The floor ----------
export const floorPiece = () => piece('kg:floor', [0, -14, SIZE.w, 84], (P) => {
  const all = poly([[0, 0], [SIZE.w, 0], [SIZE.w, 84], [0, 84]]);
  P.detail(all, lin(0, 0, 0, 76, [[0, '#8e6242'], [0.4, '#6a4430'], [1, '#3c2220']]));
  // her path: flagstones swept clean, every one cut to fit the next, moss in between
  P.detail(poly([[0, 0], [SIZE.w, 0], [SIZE.w, 31], [0, 31]]), '#4e5a38', { clip: all });
  const row = (y0, y1, seed, w0) => {
    let x = -10 - hash(seed) * 20;
    let k = 0;
    while (x < SIZE.w) {
      const w = w0 * (0.72 + 0.62 * hash(seed + k * 3.7));
      const j = (n) => (hash(seed * 5 + k * 9 + n) - 0.5) * 3;
      const b = poly(cr([[x + 2.4, y0 + 2], [x + 6, y0 + j(1) * 0.3], [x + w - 7, y0 + j(2) * 0.3], [x + w - 2.4, y0 + 2], [x + w - 1.6 + j(3) * 0.5, (y0 + y1) / 2], [x + w - 3, y1 - 2.4], [x + w - 8, y1 - 0.4], [x + 7, y1 - 0.4], [x + 2.6, y1 - 2.4], [x + 1.4 + j(4) * 0.5, (y0 + y1) / 2]], true, 4));
      const c = [['#f0dcc0', '#c8ac8e', '#93765f'], ['#e4d4c8', '#b8a498', '#857068'], ['#ecd0ac', '#c09c78', '#8a6850']][Math.floor(hash(seed + k) * 3)];
      P.add(b, lin(0, y0, 0, y1, [[0, c[0]], [0.35, c[1]], [1, c[2]]]), true, { lw: 1.5, lc: '#4a342c' });
      P.stroke([[x + 7, y0 + 2], [x + w - 9, y0 + 2]], 'rgba(255,252,236,0.6)', 1.4, { clip: b });
      if (hash(k * 3 + seed) < 0.4) P.stroke(cr([[x + w * 0.3, y0], [x + w * 0.38, (y0 + y1) / 2], [x + w * 0.3, y1]], false, 4), 'rgba(90,64,52,0.4)', 1.1, { clip: b });
      for (let q = 0; q < 3; q++) P.detail(ell(x + w * hash(k + q * 7 + seed), y0 + (y1 - y0) * (0.3 + 0.5 * hash(k * 2 + q)), 1.4, 0.8), 'rgba(110,84,70,0.3)', { clip: b });
      x += w;
      k++;
    }
  };
  row(2, 14, 3, 50);
  row(14.6, 31, 8, 66);
  // the earth under it: roots, and what's growing down into it from above
  P.detail(poly([[0, 31], [SIZE.w, 31], [SIZE.w, 40], [0, 40]]), lin(0, 31, 0, 40, [[0, 'rgba(30,12,14,0.6)'], [1, 'rgba(30,12,14,0)']]), { clip: all });
  for (let k = 0; k < 46; k++) {
    const [x, y] = [hash(k * 2.3) * SIZE.w, 40 + hash(k * 5.9) * 34];
    P.detail(ell(x, y, 3 + 5 * hash(k), 2 + 3 * hash(k + 3), hash(k) - 0.5), k % 3 ? 'rgba(168,122,94,0.5)' : 'rgba(40,18,20,0.4)', { clip: all, stroke: 'rgba(36,16,18,0.4)', slw: 1 });
  }
  for (const [y, w, c] of [[66, 7, 2], [54, 8, 1]]) {
    const L = [];
    for (let x = -20; x <= SIZE.w + 20; x += 20) L.push([x, y + 6 * Math.sin(x / 91 + w) + 3 * Math.sin(x / 37 + y)]);
    P.stroke(L, '#2c1614', w + 3, { clip: all });
    P.stroke(L, c > 1 ? '#5c3c2c' : '#744c34', w, { clip: all });
    P.stroke(L.map(([a, b]) => [a, b - 1.8]), 'rgba(206,152,108,0.5)', 1.6, { clip: all });
  }
  for (const t of [[214, 46, 2, 0.2], [468, 64, 4, 0], [702, 44, 1, 0.4], [905, 63, 0, 0.9], [1140, 45, 3, -1.2], [1306, 60, 2, 2.7]]) lostThing(P, t, all);
  // a lip of clipped grass along the wall side
  const top = [];
  for (let x = -4; x <= SIZE.w + 4; x += 3.5) top.push([x, 0.6 - (2.6 + 3.4 * hash(x * 1.7)) * (0.7 + 0.3 * Math.sin(x / 37))]);
  const gr = poly([...top, [SIZE.w + 4, 4], [-4, 4]]);
  P.add(gr, lin(0, -6, 0, 4, [[0, MOSS[0]], [0.5, MOSS[2]], [1, MOSS[3]]]), false);
  P.stroke(top, MOSS[4], 1.2);
  for (const [x, w, y] of [[34, 26, 14], [196, 18, 31], [318, 34, 14], [505, 20, 31], [590, 24, 14], [742, 17, 14], [836, 30, 31], [1004, 22, 14], [1168, 32, 31], [1240, 18, 14], [1366, 26, 31]]) mossPad(P, x, x + w, y);
}, { lw: 0 });
export const daisyPiece = (v) => piece(`kg:daisy${v}`, [-18, -24, 18, 4], (P) => {
  for (const [x, a, l] of [[-7, -0.8, 12], [-3, -0.3, 15], [3, 0.3, 14], [7, 0.8, 12]]) P.add(poly(cr([[x * 0.3 - 2, 1], [x + a * l * 0.3 - 1.4, -l * 0.6], [x + a * 6, -l], [x + a * 4 + 2, -l * 0.5], [x * 0.3 + 2, 1]], true, 4)), lin(0, -l, 0, 0, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.2, lc: MOSS[4] });
  const c = [['#ffffff', '#ffc84a'], ['#ffc2d4', '#fff0a8'], ['#fff0a0', '#e88a3a']][v];
  for (const [x, y, r] of [[-5, -15, 3.8], [4, -19, 4.4], [9, -10, 3.2]]) {
    P.stroke(cr([[x * 0.3, 0], [x * 0.8, y * 0.5], [x, y]], false, 4), MOSS[3], 1.5);
    for (let k = 0; k < 7; k++) P.detail(ell(x + Math.cos((k / 7) * TAU) * r * 0.66, y + Math.sin((k / 7) * TAU) * r * 0.6, r * 0.42, r * 0.36, (k / 7) * TAU), c[0], { stroke: 'rgba(120,70,80,0.5)', slw: 0.7 });
    P.detail(ell(x, y, r * 0.38, r * 0.36), c[1]);
  }
}, { lw: 1.2 });
