// Juniper's bar in the Gilded Kettle: one long pipe from the great kettle feeds every tap on it. Room units, as room.js;
// what's on the shelves stands on (0, 0).
import { piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon } from '../bossart/kit.js';
import { SOFT, COPPER, GOLD, WOOD, PLASTER, rect, soft, smooth } from '../coinbridge/paint.js';
import { PANEL } from './room.js';

export const BAR = { x0: 424, top: 285, pipe: 254, taps: [465, 524, 556], whistle: 612 };
export const DRESSER = { x: 513, w: 80, pane: [513, 132, 24], shelves: [186, 235] };

export const dresser = () => piece('gk:dresser', [426, 76, 600, 290], (P) => {
  const { x, w, shelves } = DRESSER;
  // its round top, `e` out from the edge, from left to right
  const top = (e) => Array.from({ length: 41 }, (_, k) => [x - (w + e) * Math.cos((Math.PI * k) / 40), 152 - (64 + e) * Math.sin((Math.PI * k) / 40)]);
  const o = P.add(poly([[x - w, 290], ...top(0), [x + w, 290]]), lin(x - w, 88, x + w, 250, [[0, WOOD[0]], [0.3, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.9 });
  // its back, a deep wine so glass stands out on it
  const inn = poly([[x - w + 8, 290], ...top(-8), [x + w - 8, 290]]);
  P.detail(inn, lin(0, 96, 0, 290, [[0, '#8e5060'], [0.5, '#7c4458'], [1, '#5e3850']]), { clip: o });
  for (let k = -4; k <= 3; k++) P.stroke([[x + k * 16 + 8, 90], [x + k * 16 + 8, 290]], rgba('#4e2e4a', 0.4), 1.2, { clip: inn });
  P.detail(ell(x, 132, 58, 58), rad(x, 132, 58, [[0, rgba('#ffc890', 0.5)], [1, rgba('#ffc890', 0)]]), { clip: inn });
  P.stroke([[x - w + 8, 290], ...top(-8), [x + w - 8, 290]], rgba('#3c2440', 0.5), 5, { clip: inn });
  P.stroke([[x - w + 2.4, 272], ...top(-2.4).slice(0, 25)], rgba('#fff0cc', 0.75), 1.6, { clip: o });
  for (const y of shelves) {
    P.detail(rect(x - w + 8, y + 5, w * 2 - 16, 7), lin(0, y + 5, 0, y + 12, [[0, rgba('#35203c', 0.55)], [1, rgba('#35203c', 0)]]));
    const s = P.detail(rect(x - w + 8, y, w * 2 - 16, 5.4), lin(0, y, 0, y + 5.4, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]));
    P.stroke([[x - w + 8, y + 1], [x + w - 8, y + 1]], rgba('#fff0cc', 0.7), 1.1, { clip: s });
  }
}, SOFT);

const shine = (P, s, pts, w = 1.6, a = 0.8) => P.stroke(cr(pts, false, 4), rgba('#ffffff', a), w, { clip: s });
const side = (x, C) => lin(-x, 0, x, 0, [[0, C[0]], [0.34, C[1]], [1, C[2]]]);
const WARES = {
  flask: (P) => { // a round-bellied bottle of something blue
    const s = P.add(smooth([[-2.8, -27], [2.8, -27], [2.8, -20], [7, -15], [8.6, -8], [6.6, -1], [4, 0], [-4, 0], [-6.6, -1], [-8.6, -8], [-7, -15], [-2.8, -20]], 5), side(9, ['#c4f4f4', '#6cc4d4', '#3c8cb0']), true, { lw: 1.4 });
    P.detail(rect(-10, -11, 20, 12), rgba('#2c6c9c', 0.4), { clip: s });
    P.add(soft(-2.6, -31, 5.2, 5.2, 1.4), WOOD[0], true, { lw: 1.2 });
    shine(P, s, [[-5.4, -5], [-5.6, -10], [-3, -15]]);
  },
  tall: (P, C = ['#cdeab0', '#7cb87c', '#4c8468']) => {
    const s = P.add(smooth([[-2.2, -34], [2.2, -34], [2.4, -24], [5.4, -19], [5.6, -2], [4.6, 0], [-4.6, 0], [-5.6, -2], [-5.4, -19], [-2.4, -24]], 5), side(6, C), true, { lw: 1.4 });
    P.detail(soft(-6, -14.4, 12, 8.6, 0.6), '#fff0d4', { clip: s });
    P.stroke([[-2.6, -10], [2.6, -10]], '#c86c6c', 1.4, { clip: s });
    P.detail(rect(-3, -35, 6, 6), GOLD[1], { clip: s });
    shine(P, s, [[-3.6, -3], [-3.6, -17]], 1.3);
  },
  jar: (P) => { // honey, under a cloth cap
    const s = P.add(smooth([[-7, -15], [7, -15], [8, -11], [8, -3], [6, 0], [-6, 0], [-8, -3], [-8, -11]], 5), side(8, ['#fff0a8', '#ffc04c', '#e08c38']), true, { lw: 1.4 });
    shine(P, s, [[-5.2, -3], [-5.4, -11]]);
    P.add(smooth([[-8, -14], [-6.4, -18.4], [0, -20], [6.4, -18.4], [8, -14], [4, -15.4], [0, -14], [-4, -15.4]], 4), '#f4909c', true, { lw: 1.2 });
  },
  jug: (P) => { // a stoneware jug, one rose stripe
    const h = cr([[5, -20], [11, -19], [11.4, -11], [7, -7]], false, 5);
    P.stroke(h, PLASTER.cream[3], 4.6);
    P.stroke(h, PLASTER.cream[1], 2.6);
    const s = P.add(smooth([[-4, -25], [4.4, -25], [4.4, -20], [8, -13], [8, -4], [5.4, 0], [-5.4, 0], [-8, -4], [-8, -13], [-4.4, -20]], 5), side(8, ['#ffffff', '#fdeacb', '#d8b094']), true, { lw: 1.4 });
    P.detail(rect(-10, -13, 20, 3.4), '#e0788c', { clip: s });
    shine(P, s, [[-5.4, -4], [-5.4, -12]], 1.4);
  },
  pot: (P, C = ['#ffe0dc', '#f0909a', '#c05c78']) => { // a teapot
    const h = cr([[9, -15], [16, -15.6], [16.4, -8], [9, -4.6]], false, 5);
    P.stroke(h, mixHex(C[2], '#6a3a58', 0.3), 4.8);
    P.stroke(h, C[1], 2.8);
    P.add(poly(ribbon([[-7, -6], [-13, -9], [-17, -16]], (u) => 6.6 - 3 * u, { n: 5 })), C[1], true, { lw: 1.3 });
    const s = P.add(smooth([[-6, -18], [6, -18], [11, -11], [10, -4], [6, 0], [-6, 0], [-10, -4], [-11, -11]], 5), rad(-4, -13, 17, [[0, C[0]], [0.45, C[1]], [1, C[2]]]), true, { lw: 1.4 });
    P.add(poly(cr([[-7, -17], [-4, -20.4], [4, -20.4], [7, -17]], true, 4)), C[1], true, { lw: 1.2 });
    P.add(ell(0, -22, 2.2, 2), GOLD[1], true, { lw: 1 });
    P.stroke(cr([[-12, -7], [0, -4.6], [12, -7]], false, 4), rgba('#fff4dc', 0.85), 1.6, { clip: s });
    shine(P, s, [[-7, -8], [-5.6, -13], [-2, -15.6]]);
  },
  tin: (P) => { // a tea tin
    const s = P.add(soft(-7, -17, 14, 17, 1.6), side(7, ['#b4e4d4', '#58a89c', '#3c7a84']), true, { lw: 1.4 });
    P.detail(ell(0, -8, 4.2, 4.2), GOLD[1], { clip: s });
    P.stroke(cr([[-2.2, -6.8], [-1.6, -9.4], [0, -10.4], [1.6, -9.4], [2.2, -6.8]], false, 3), GOLD[3], 1.1);
    shine(P, s, [[-5, -2], [-5, -15]], 1.2, 0.6);
    P.add(soft(-7.8, -20.4, 15.6, 5, 1.6), GOLD[1], true, { lw: 1.3 });
  },
};
export const ware = (kind, tone = null) => piece(`gk:ware:${kind}:${tone ? tone[1] : ''}`, [-22, -38, 22, 3], (P) => WARES[kind](P, tone ?? undefined), { ...SOFT, lw: 1.5 });
// [x, which shelf, what, its colours]
export const ON = [
  [453, 0, 'jug'], [471, 0, 'tall'], [513, 0, 'jar'], [554, 0, 'tall', ['#ffd0d0', '#e07c84', '#a84c68']], [572, 0, 'flask'],
  [466, 1, 'pot'], [513, 1, 'tin'], [562, 1, 'pot', ['#ffffff', '#fdeccc', '#d0a890']],
];
export const PEGS = [[474, '#f0909a', '#c05c78'], [496, '#fff2dc', '#d8b094'], [531, '#8cd4c4', '#4c9498'], [553, '#ffd878', '#dc9444']];
// a cup hung up by its handle, so it lies on its side: (0, 0) the hook it's on
export const cup = (c, d) => piece(`gk:cup:${c}`, [-10, -6, 10, 18], (P) => {
  P.stroke(cr([[0, -5], [0.4, -1], [2, 0.6], [2.8, -1.2]], false, 5), GOLD[2], 1.5);
  const h = cr([[-3.4, 6], [-3, 1.6], [0.6, 0], [3.6, 1.8], [3.8, 6]], false, 6);
  P.stroke(h, d, 3.2);
  P.stroke(h, c, 1.8);
  const s = P.add(poly([...cr([[-6.4, 4.6], [0, 4.4], [5.4, 5.6], [7.2, 8], [7.2, 11], [5.4, 13.4], [0, 14.8], [-6.4, 14.8]], false, 6)]), lin(0, 4, 0, 15, [[0, mixHex(c, '#ffffff', 0.6)], [0.4, c], [1, d]]), true, { lw: 1.3 });
  P.stroke([[-2.4, 6.4], [3.4, 7]], rgba('#ffffff', 0.85), 1.2, { clip: s });
  P.add(ell(-6.4, 9.7, 2.3, 5.2), mixHex(c, '#ffffff', 0.45), true, { lw: 1.2 });
  P.detail(ell(-6.5, 9.7, 1.4, 4), mixHex(d, '#5e3850', 0.45));
}, SOFT);

export const counter = () => piece('gk:counter', [410, 278, 640, 328], (P) => {
  const { x0, top } = BAR;
  P.detail(rect(x0, 317, 234, 8), lin(0, 317, 0, 325, [[0, rgba('#5e3a4a', 0.5)], [1, rgba('#5e3a4a', 0)]]));
  const f = P.add(rect(x0, top + 4, 232, 33), lin(0, top, 0, 321, [[0, mixHex(WOOD[1], WOOD[2], 0.5)], [1, mixHex(WOOD[2], WOOD[3], 0.5)]]), true, { lw: 1.8 });
  // panels in the house teal
  for (let k = 0; k < 4; k++) {
    const x = x0 + 8 + k * 54;
    const p = P.detail(soft(x, top + 11, 46, 17, 2.4), lin(0, top + 11, 0, top + 28, [[0, PANEL[1]], [1, PANEL[2]]]), { clip: f });
    P.stroke([[x + 1, top + 27.6], [x + 1, top + 12], [x + 45, top + 12]], rgba('#5e3a4a', 0.5), 1.6, { clip: p });
    P.stroke([[x + 3, top + 27.2], [x + 45, top + 27.2]], rgba(PANEL[0], 0.7), 1.3, { clip: p });
  }
  P.detail(rect(x0, top + 5, 232, 6), lin(0, top + 5, 0, top + 11, [[0, rgba('#4e2e44', 0.6)], [1, rgba('#4e2e44', 0)]]), { clip: f });
  // the rail for your feet
  P.stroke([[x0 - 2, 315], [646, 315]], COPPER[3], 4);
  P.stroke([[x0 - 2, 314.4], [646, 314.4]], COPPER[1], 2.4);
  P.stroke([[x0, 313.6], [646, 313.6]], rgba(COPPER[0], 0.9), 0.9);
  // the top: one long board, its edge rubbed round by elbows
  const t = P.add(soft(x0 - 9, top - 4, 250, 9.6, 4), lin(0, top - 4, 0, top + 5.6, [[0, '#ffe6b8'], [0.42, '#f0b478'], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
  P.stroke([[x0 - 5, top - 2.2], [646, top - 2.2]], rgba('#ffffff', 0.6), 1.3, { clip: t });
  for (const [a, b] of [[444, 500], [530, 606]]) P.stroke(cr([[a, top + 0.4], [(a + b) / 2, top - 0.4], [b, top + 0.5]], false, 5), rgba(WOOD[3], 0.3), 1, { clip: t });
}, SOFT);

// the pipe: out of the kettle's side, through the chimney, along the bar on two posts, up into a whistle
export const pipe = () => piece('gk:pipe', [350, 226, 624, 292], (P) => {
  const { pipe: y, whistle: wx } = BAR;
  const C = ['#ffe8cc', '#f4a07a', '#cc6a58', '#98485a'];
  for (const x of [445, 588]) {
    const p = P.add(poly([[x - 2.2, y], [x + 2.2, y], [x + 2.8, 278], [x + 6, 284], [x - 6, 284], [x - 2.8, 278]]), lin(x - 4, 0, x + 4, 0, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.4 });
    P.stroke([[x - 1.2, y + 3], [x - 1.4, 277]], rgba('#ffffff', 0.6), 0.9, { clip: p });
  }
  const tube = [...cr([[357, 248.6], [363, 250.4], [371, y], [384, y]], false, 6), ...cr([[wx - 12, y], [wx - 3, y - 2.4], [wx, y - 11]], false, 6)];
  const p = P.add(poly(ribbon(tube, () => 5.6, { n: 1 })), C[1], true, { lw: 1.5 });
  P.stroke(tube.map(([a, b]) => [a, b + 1.8]), rgba(C[3], 0.75), 2, { clip: p });
  P.stroke(tube.map(([a, b]) => [a - 0.4, b - 1.3]), C[0], 1.3, { clip: p });
  // joints where one length meets the next, and the plate on the chimney
  P.add(ell(356, 248.4, 3.4, 6.4, 0.2), lin(0, 242, 0, 255, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.3 });
  for (const [x, h] of [[391, 13], [445, 9], [588, 9]]) P.add(soft(x - 2.8, y - h / 2, 5.6, h, 1.8), lin(0, y - h / 2, 0, y + h / 2, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.2 });
  // the whistle
  const w = P.add(poly(cr([[wx - 4, y - 10], [wx + 4, y - 10], [wx + 4.6, y - 14], [wx + 4, y - 23], [wx, y - 26], [wx - 4, y - 23], [wx - 4.6, y - 14]], true, 4)), lin(wx - 4, 0, wx + 4, 0, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.4 });
  P.detail(soft(wx - 2.8, y - 17.4, 5.6, 2.4, 1), '#7a4048', { clip: w });
  P.stroke([[wx - 2, y - 12.4], [wx - 2, y - 22]], rgba('#ffffff', 0.7), 1.1, { clip: w });
}, SOFT);
// a tap on it, (0, 0) the pipe's middle; its lever turns about (0, -3)
export const tap = () => piece('gk:tap', [-7, -6, 7, 17], (P) => {
  const b = P.add(poly(cr([[-4, -4], [4, -4], [4, 3], [2.8, 7], [2.6, 13], [-2.6, 13], [-2.8, 7], [-4, 3]], true, 4)), lin(-4, 0, 4, 0, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.3 });
  P.stroke([[-1.8, -1], [-1.5, 11]], rgba('#ffffff', 0.7), 1.1, { clip: b });
  P.add(soft(-3.8, 11, 7.6, 3, 1.2), GOLD[2], true, { lw: 1.1 });
}, SOFT);
export const lever = (c, d) => piece(`gk:lever:${c}`, [-6, -22, 6, 2], (P) => {
  P.stroke([[0, 0], [0, -9]], GOLD[3], 3);
  P.stroke([[-0.4, 0], [-0.4, -9]], GOLD[1], 1.6);
  const s = P.add(poly(cr([[-2, -8], [2, -8], [3.6, -15], [2.4, -19], [0, -20], [-2.4, -19], [-3.6, -15]], true, 4)), lin(-4, 0, 4, 0, [[0, mixHex(c, '#ffffff', 0.5)], [0.4, c], [1, d]]), true, { lw: 1.3 });
  P.stroke([[-1.6, -11], [-1.8, -16]], rgba('#ffffff', 0.8), 1, { clip: s });
}, SOFT);
// a mug of cocoa on the bar; (0, 0) its foot
export const mug = (c, d) => piece(`gk:mug:${c}`, [-9, -14, 12, 3], (P) => {
  const h = cr([[5, -9], [9.4, -8.6], [9, -4], [5, -2.4]], false, 4);
  P.stroke(h, d, 3.6);
  P.stroke(h, c, 2);
  const s = P.add(poly(cr([[-6, -11], [6, -11], [5.8, -3], [4.4, 0], [-4.4, 0], [-5.8, -3]], true, 3)), lin(-6, 0, 6, 0, [[0, mixHex(c, '#ffffff', 0.7)], [0.4, c], [1, d]]), true, { lw: 1.3 });
  P.stroke([[-3.8, -2.6], [-4, -8]], rgba('#ffffff', 0.8), 1.2, { clip: s });
  P.add(ell(0, -11, 6, 1.9), mixHex(c, '#ffffff', 0.5), true, { lw: 1.1 });
  P.detail(ell(0, -10.8, 4.8, 1.2), '#a8644c');
}, SOFT);

// ---------- lamps ----------
// a teacup hung upside down on a cord, (0, 0) its rim's middle, `l` up to the rib it hangs from
export const cuplamp = (l) => piece(`gk:cuplamp:${l}`, [-16, -l - 3, 20, 8], (P) => {
  P.stroke([[0, -l], [0, -13]], WOOD[3], 1.9);
  P.stroke([[-0.5, -l], [-0.5, -13]], rgba(WOOD[0], 0.6), 0.7);
  P.add(ell(0, 0.4, 4.6, 4.4), rad(0, 0, 5, [[0, '#ffffff'], [0.6, '#fff0a8'], [1, '#ffc45c']]), true, { lw: 1 });
  const h = cr([[9, -9], [16, -9.4], [16.4, -3.6], [11, -2]], false, 5);
  P.stroke(h, '#d8b0a8', 4);
  P.stroke(h, '#fff2e0', 2.3);
  const s = P.add(poly([...cr([[-13, 0.6], [-11.6, -6], [-7, -11], [-4, -12.6]], false, 5), ...cr([[4, -12.6], [7, -11], [11.6, -6], [13, 0.6]], false, 5)]), lin(-13, 0, 13, 0, [[0, '#ffffff'], [0.4, '#fff2e0'], [1, '#e4bcb0']]), true, { lw: 1.5 });
  P.stroke(cr([[-12, -3.2], [0, -2.2], [12, -3.2]], false, 4), '#e0687c', 1.9, { clip: s });
  P.add(soft(-4.6, -15, 9.2, 3.4, 1.4), '#fff2e0', true, { lw: 1.2 });
}, SOFT);
// a small oil lamp at the end of the bar, for doing the sums by
export const oillamp = () => piece('gk:oillamp', [-11, -32, 11, 3], (P) => {
  const b = P.add(poly(cr([[-7, 0], [-8, -5], [-4, -9], [4, -9], [8, -5], [7, 0]], true, 4)), lin(-8, 0, 8, 0, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.4 });
  P.stroke(cr([[-5.4, -3], [-4.6, -6], [-2, -7.4]], false, 3), rgba('#ffffff', 0.85), 1.3, { clip: b });
  const g = P.add(poly(cr([[-3.6, -10], [3.6, -10], [6.4, -16], [3.2, -23], [3, -29], [-3, -29], [-3.2, -23], [-6.4, -16]], true, 4)), rad(0, -15, 12, [[0, '#ffffff'], [0.4, '#fff0a8'], [1, '#ffd486']]), true, { lw: 1.3 });
  P.detail(poly(cr([[-2, -13], [-2.2, -16], [0, -21], [2.2, -16], [2, -13]], true, 5)), '#ff9c40', { clip: g });
  P.detail(poly(cr([[-1.1, -13], [-1.2, -15], [0, -18], [1.2, -15], [1.1, -13]], true, 5)), '#fff8d0', { clip: g });
  P.stroke(cr([[-4.4, -15], [-2.6, -21], [-2.2, -27]], false, 3), '#ffffff', 1.1, { clip: g });
  P.add(soft(-5, -12, 10, 3.4, 1.2), GOLD[2], true, { lw: 1.2 });
}, SOFT);
