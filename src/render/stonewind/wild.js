// The things Windy Canyon plays with (paint.js): what the Tornado carried off, the Kids' wind machine, the kite, the
// windsock, the banner, and the small stuff that still sticks out of the stone.
import { ST, INK, SIGN, SOCK, WOOD, TEAL, BLUE, GOLD, hash, rect, soft, smooth, board, pole, gust, wordWide, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from './paint.js';

// ---------- what the Tornado is holding: each one's left end at x = 0, what you stand on at y = 0 ----------
export const boat = (w) => piece(`sw:boat:${w}`, [-18, -14, w + 18, 38], (P) => {
  const hull = P.add(smooth([[-10, -7], [-2, -1], [w * 0.5, 0.6], [w + 4, -1], [w + 8, 4], [w - 2, 24], [w * 0.5, 30], [12, 24], [-2, 10]], 7), lin(0, 0, 0, 30, [[0, TEAL[1]], [1, TEAL[2]]]), true, { lw: 2.5 });
  P.stroke(cr([[-12, 4], [w * 0.5, 11], [w + 12, 5]], false, 8), '#fffdf0', 4.4, { clip: hull });
  for (const y of [16, 22]) P.stroke(cr([[-12, y - 6], [w * 0.5, y + 2], [w + 12, y - 5]], false, 8), rgba(TEAL[4], 0.45), 1.3, { clip: hull });
  P.stroke(cr([[-9, -6], [-1, 0.6], [w * 0.5, 2], [w + 6, 0.6]], false, 8), WOOD[4], 5);
  P.stroke(cr([[-9, -6], [-1, 0.4], [w * 0.5, 1.6], [w + 6, 0.4]], false, 8), WOOD[0], 3);
  gust(P, 'GUSTY', w * 0.36, 24.4, 8, '#fffdf0', { clip: hull, edge: TEAL[4], streaks: false });
});
export const oar = () => piece('sw:oar', [-8, -4, 8, 62], (P) => {
  pole(P, 0, 0, 0, 40, 3.4, WOOD, { lw: 1.5 });
  P.add(smooth([[-3, 36], [-5, 48], [-3, 58], [3, 58], [5, 48], [3, 36]], 6), SOCK[1], true, { lw: 1.6 });
});
export const bath = (w) => piece(`sw:bath:${w}`, [-12, -30, w + 16, 48], (P) => {
  for (const x of [14, w - 14]) P.add(smooth([[x - 5, 28], [x - 6, 37], [x - 10, 41], [x + 4, 42], [x + 5, 28]], 5), GOLD[2], true, { lw: 1.8 });
  const b = P.add(smooth([[0, 0], [2, 18], [12, 32], [w * 0.5, 35], [w - 12, 32], [w - 2, 18], [w, 0]], 8), lin(0, 0, 0, 35, [[0, '#ffffff'], [0.5, '#f0f2fc'], [1, '#b4bce0']]), true, { lw: 2.5 });
  P.stroke(cr([[9, 8], [12, 20], [20, 27]], false, 6), '#ffffff', 4, { clip: b });
  P.stroke(cr([[w - 6, 6], [w - 10, 22], [w * 0.5, 32]], false, 6), rgba('#8c94cc', 0.4), 5, { clip: b });
  P.add(soft(-6, -2.6, w + 12, 7, 3.5), '#ffffff', true, { lw: 2.2 });
  P.stroke([[-3, 2.4], [w + 3, 2.4]], '#c4cae8', 1.5);
  // the tap that came with it
  const l = [[w + 4, 16], [w + 5, -8], [w + 4, -20], [w - 2, -25], [w - 8, -20], [w - 8, -14]];
  P.add(poly(ribbon(l, (u) => (u > 0.92 ? 6 : 4.6), { n: 8 })), lin(w - 10, 0, w + 8, 0, [[0, GOLD[1]], [0.5, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.8 });
  for (const s of [-1, 1]) P.add(ell(w + 5 + s * 4, -3, 2.6, 2.2), GOLD[1], true, { lw: 1.3 });
  P.add(ell(w + 5, -3, 2.6, 2.6), '#fffdf4', true, { lw: 1.3 });
});
export const duck = () => piece('sw:duck', [-12, -18, 14, 4], (P) => {
  P.add(smooth([[-9, -6], [-10, -10], [-4, -8], [2, -8], [7, -5], [6, 1], [-6, 1]], 6), rad(-1, -6, 10, [[0, '#fff8a8'], [1, '#ffcf48']]), true, { lw: 1.7 });
  P.add(ell(4, -11, 4.6, 4.4), '#ffe878', true, { lw: 1.7 });
  P.add(poly([[7.6, -12], [11.6, -10.4], [7.6, -9]]), SOCK[1], true, { lw: 1.2 });
  P.detail(ell(5.4, -12, 0.9, 1.1), INK);
});
export const bed = (w) => piece(`sw:bed:${w}`, [-12, -44, w + 16, 36], (P) => {
  for (const x of [3, w - 5]) pole(P, x, 31, x, 6, 4.6, GOLD, { lw: 1.6 });
  // the head of it: one brass bar, wound over at the top like everything here
  const l = [[w - 1, 20], [w + 1, -6], [w - 1, -24], ...Array.from({ length: 11 }, (_, i) => [w + 6 - Math.cos(i * 0.55) * (8 - i * 0.5), -28 - Math.sin(i * 0.55) * (8 - i * 0.5)])];
  const b = P.add(poly(ribbon(l, (u) => 5.6 - 2.6 * u ** 2, { n: 8 })), lin(w - 4, 0, w + 10, 0, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[2]]]), true, { lw: 2 });
  void b;
  P.add(soft(-2, 12, w + 6, 8, 3.6), lin(0, 12, 0, 20, [[0, GOLD[1]], [1, GOLD[2]]]), true, { lw: 2 });
  P.stroke([[2, 14], [w, 14]], rgba('#ffffff', 0.7), 1.4);
});
const QUILT = ['#ffb8cc', TEAL[1], '#fff4dc', GOLD[1], SOCK[1], BLUE[1]];
export const mattress = (w) => piece(`sw:mattress:${w}`, [-10, -14, w + 10, 24], (P) => {
  P.add(soft(0, 1, w, 14, 6), '#fffdf4', true, { lw: 2.2 });
  P.add(smooth([[w - 25, 2], [w - 22, -7], [w - 12, -9], [w - 2, -6], [w - 1, 2], [w - 12, 4]], 6), lin(0, -9, 0, 3, [[0, '#ffffff'], [1, '#d4dcf4']]), true, { lw: 1.9 });
  const hem = Array.from({ length: 25 }, (_, i) => [w - 28 - (i / 24) * (w - 24), 15 + 2.4 * Math.sin(i * 0.9)]);
  const q = P.add(poly([[-3, 2], [0, -1.4], [w - 30, -1.6], [w - 27, 2], ...hem]), '#fff4dc', true, { lw: 2.2 });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) P.detail(rect(-4 + i * 11.4, -3 + j * 10.5, 11.4, 10.5), QUILT[(i * 2 + j * 3) % 6], { clip: q });
  for (let i = 1; i < 7; i++) P.stroke([[-4 + i * 11.4, -3], [-4 + i * 11.4, 19]], '#fffdf0', 1.1, { clip: q, dash: [2.2, 1.6] });
  P.stroke([[-4, 7.5], [w, 7.5]], '#fffdf0', 1.1, { clip: q, dash: [2.2, 1.6] });
});
// somebody's front step, with the front door still on it
export const DOORAT = 41; // how far from the step's right end the door is hung
// (`ext`: how much further its slab runs on into the rock)
export const step = (w, ext = 0) => piece(`sw:step:${w}:${ext}`, [-8, -76, w + ext + 12, 24], (P) => {
  const a = P.add(soft(w - 46, -66, 38, 70, 4), '#fffdf4', true, { lw: 2.3 });
  P.detail(rect(w - DOORAT, -61, 28, 62), lin(0, -60, 0, 0, [[0, '#8868a8'], [1, '#e8a4b0']]), { clip: a });
  P.add(soft(w - 50, -71, 46, 7, 3), TEAL[1], true, { lw: 1.9 });
  const s = P.add(poly([[-2, 0], [w + ext, 0], [w + ext, 18], [w - 10, 18], [12, 14], [0, 8]]), lin(0, 0, 0, 18, [[0, '#e4dcf0'], [1, '#a090bc']]), true, { lw: 2.4 });
  P.stroke([[-2, 1.6], [w + ext, 1.6]], '#ffffff', 2.6, { clip: s });
  P.stroke([[w * 0.46, 4], [w * 0.5, 18]], rgba(INK, 0.35), 1.2, { clip: s });
  // the mat
  P.add(poly([[4, -2.2], [26, -2.2], [28, 0.8], [2, 0.8]]), WOOD[2], true, { lw: 1.4 });
});
export const frontdoor = () => piece('sw:frontdoor', [-3, -64, 32, 3], (P) => {
  const b = P.add(soft(0, -61, 28, 61, 2), lin(0, -61, 0, 0, [[0, '#ffb08c'], [1, SOCK[1]]]), true, { lw: 1.8 });
  for (const [y, h] of [[-55, 20], [-29, 22]]) P.add(soft(5, y, 18, h, 2), rgba(SOCK[2], 0.5), true, { lw: 1.2 });
  P.detail(ell(23, -31, 1.9, 1.9), GOLD[0], { clip: b });
  P.add(ell(14, -44, 3.4, 3.4), GOLD[1], true, { lw: 1.2 });
});
// small things stuck in the stone, by kind, each growing out of (0, 0) to the right
const BITS = {
  // an open umbrella: its eight gores, its ferrule, its crook gone into the rock
  umbrella(P) {
    pole(P, -4, 5, 27, -11, 2.8, WOOD, { lw: 1.4 });
    const a = -0.47;
    const q = (x, y) => [24 + x * Math.cos(a) - y * Math.sin(a), -9.4 + x * Math.sin(a) + y * Math.cos(a)];
    const R = 19;
    const edge = [];
    for (let k = 0; k < 5; k++) for (let i = 0; i < 7; i++) { const u = -R + ((k + i / 7) * 2 * R) / 5; edge.push(q(1 + 2.6 * Math.sin((i / 7) * Math.PI), u)); }
    const top = Array.from({ length: 21 }, (_, i) => { const t = -Math.PI / 2 + (i / 20) * Math.PI; return q(Math.cos(t) * 15, Math.sin(t) * R); }).reverse();
    const c = P.add(poly([...edge, ...top]), lin(...q(8, -R), ...q(4, R), [[0, '#ffb8a0'], [0.5, SOCK[1]], [1, SOCK[2]]]), true, { lw: 2 });
    for (const k of [1, 3]) {
      const g = (u) => cr([q(0, u * R), q(9, u * R * 0.84), q(16, 0)], false, 6);
      P.detail(poly([...g(-1 + (2 * k) / 5), ...g(-1 + (2 * k + 2) / 5).reverse()]), '#fff4e8', { clip: c });
    }
    P.detail(poly(ribbon([q(6, -R + 2), q(13, -8), q(15, 2)], () => 3, { n: 6 })), rgba('#ffffff', 0.7), { clip: c, blur: 0.9 });
    P.stroke([q(15, 0), q(20, 0)], WOOD[2], 2.4);
  },
  // somebody's washing, pegged out, still drying
  washing(P) {
    pole(P, 50, 8, 51, -16, 3, WOOD, { lw: 1.4 });
    P.stroke(cr([[0, -8], [24, -1], [50, -13]], false, 8), '#b88c9c', 1.2);
    const shirt = P.add(smooth([[5, -5.4], [10, -3], [18, -2], [24, -2], [27, 5], [22.4, 7], [22, 17], [9, 15], [9, 5], [4, 5], [2, -1]], 3), lin(4, 0, 26, 0, [[0, '#e0f2ff'], [1, BLUE[1]]]), true, { lw: 1.6 });
    for (const y of [8, 12]) P.stroke([[8, y - 1], [23, y + 1]], rgba(BLUE[2], 0.6), 1.6, { clip: shirt });
    const sock = P.add(smooth([[33, -3.4], [39, -5.4], [40, 6], [46, 8], [45, 12.4], [37, 12], [34, 8]], 4), '#fffdf6', true, { lw: 1.6 });
    for (const y of [0, 5]) P.stroke([[32, y], [41, y - 2]], SOCK[1], 2.4, { clip: sock });
    for (const [x, y] of [[8, -5], [21, -3.4], [36, -5.8]]) P.add(soft(x - 1, y - 2.6, 2, 5, 0.8), GOLD[1], true, { lw: 1 });
  },
};
export const BITKINDS = Object.keys(BITS);
export const bit = (kind) => piece(`sw:bit:${kind}`, [-6, -36, 56, 26], (P) => BITS[kind](P));

// a tumbleweed, going nowhere: a ball of dry twigs, with a parking ticket. (0, 0) its middle
export const TUMBLE = 19;
export const tumbleweed = () => piece('sw:tumbleweed', [-25, -25, 25, 25], (P) => {
  P.detail(ell(0, 0, TUMBLE - 2, TUMBLE - 2), rgba('#a8643c', 0.4));
  for (let k = 0; k < 34; k++) {
    const a = hash(k) * 6.283;
    const r = TUMBLE * (0.5 + 0.46 * hash(k * 3.1));
    const n = 1.1 + 1.6 * hash(k * 5.7);
    const l = Array.from({ length: 10 }, (_, i) => { const b = a + (i / 9) * n; const q = r * (1 - 0.34 * Math.sin((i / 9) * Math.PI + hash(k * 7) * 2)); return [Math.cos(b) * q, Math.sin(b) * q]; });
    if (k < 22) P.stroke(l, WOOD[4], 3.4);
    P.stroke(l, ['#c88850', '#eec080', '#a8643c', '#ffdca0'][k % 4], k < 22 ? 1.7 : 1.3);
  }
});
// a notice nailed to the Swirl, two boards of it
export const notice = () => piece('sw:notice', [-60, -34, 60, 26], (P) => {
  const a = board(P, -48, -28, 96, 24, GOLD, { seed: 12, planks: 1, lw: 2 });
  gust(P, 'HOLD ON TO', 3, -10.6, 10, SIGN, { clip: a, edge: '#fffdec', streaks: false });
  const b = board(P, -42, -3, 92, 23, ['#ffb48c', SOCK[1], SOCK[2], '#a83a48', SOCK[3]], { seed: 15, planks: 1, lw: 2 });
  gust(P, 'YOUR HATS', 6, 13.6, 10, '#fffdf0', { clip: b, edge: '#b84c64', fat: 0.21, streaks: false });
});

// ---------- the Kids' wind machine ----------
// A seesaw on a barrel between two sock-cloth bags; a pipe from each into one old brass horn, pointing up.
export const MACHINE = { plank: 84, pivot: [0, -33], bag: 50, horn: [0, -134], tilt: 0.19 };
export const machine = () => piece('sw:machine', [-100, -150, 100, 8], (P) => {
  // the pipes, up from under each bag, then one old horn: round once, and out wide
  const tube = (pts, r) => {
    const l = cr(pts, false, 8);
    P.stroke(l, '#b87c54', r + 2);
    P.stroke(l, GOLD[2], r);
    P.stroke(l.map(([x, y]) => [x - r * 0.14, y - r * 0.12]), GOLD[1], r * 0.6);
    P.stroke(l.map(([x, y]) => [x - r * 0.22, y - r * 0.2]), '#fffce4', r * 0.2, { blur: 0.4 });
  };
  for (const s of [-1, 1]) tube([[s * 46, -2], [s * 29, -3], [s * 19, -12], [s * 17, -40], [s * 12, -58], [0, -66]], 8);
  const ring = (a0, a1) => Array.from({ length: 13 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 12; return [Math.cos(a) * 14, -84 + Math.sin(a) * 14]; });
  tube([[0, -62], ...ring(Math.PI / 2, -Math.PI)], 8);
  tube([...ring(Math.PI, Math.PI / 2), ...ring(Math.PI / 2, 0).slice(1), [11, -98], [2, -108], [0, -118]], 8);
  P.add(soft(-8, -67, 16, 7, 3), GOLD[1], true, { lw: 1.6 });
  const b = P.add(poly(ribbon([[0, -104], [0, -114], [0, -124], [0, -135]], (u) => 8.6 + 48 * u ** 2.3, { n: 10, caps: false })), lin(-28, 0, 28, 0, [[0, GOLD[2]], [0.28, GOLD[0]], [0.5, GOLD[1]], [1, '#e09c50']]), true, { lw: 2.2 });
  P.detail(poly(ribbon([[-5, -112], [-9, -123], [-21, -132]], () => 3, { n: 6 })), rgba('#ffffff', 0.85), { clip: b, blur: 0.9 });
  P.add(ell(0, -135, 29, 6), lin(0, -141, 0, -129, [[0, '#fff0b0'], [1, GOLD[2]]]), true, { lw: 2.2 });
  P.detail(ell(0, -134.6, 24, 4), lin(0, -139, 0, -130, [[0, '#a86458'], [1, '#e8ac64']]));
  // the barrel in the middle
  const k = P.add(smooth([[-15, 8], [-19, -10], [-15, -27], [15, -27], [19, -10], [15, 8]], 7), lin(-18, 0, 18, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.3 });
  for (const x of [-9, -1, 8]) P.stroke([[x, -27], [x * 1.25, -10], [x, 8]], rgba(WOOD[3], 0.5), 1.1, { clip: k });
  for (const y of [-20, -1]) P.stroke(cr([[-20, y - 1], [0, y + 2], [20, y - 1]], false, 6), TEAL[3], 3.4, { clip: k });
  P.add(poly([[-8, -26], [0, -37], [8, -26]]), WOOD[2], true, { lw: 1.9 });
  // the sign, propped on the pipes
  const s = board(P, -35, -62, 70, 17, WOOD, { seed: 5, planks: 1, lw: 1.9 });
  gust(P, 'HOMEMADE WIND', 0, -50.4, 5.8, SOCK[2], { clip: s, fat: 0.21, streaks: false });
});
// one bag, full; squashed live by scaling
export const bag = (k) => piece(`sw:bag:${k}`, [-33, -36, 33, 8], (P) => {
  const b = P.add(smooth([[-24, 1], [-29, -12], [-20, -27], [0, -31], [20, -27], [29, -12], [24, 1], [0, 4]], 7), lin(0, -31, 0, 3, [[0, '#ffffff'], [1, '#e4d0dc']]), true, { lw: 2.4 });
  for (const x of [-21, -2, 17]) P.stroke(cr([[x * 0.5, -32], [x * 1.25, -14], [x, 5]], false, 8), SOCK[1], 9, { clip: b });
  P.stroke(cr([[-26, -5], [0, 1], [26, -5]], false, 6), rgba(SOCK[3], 0.22), 7, { clip: b });
  const [x, y] = k ? [9, -15] : [-11, -13];
  P.add(poly([[x - 7, y - 5], [x + 6, y - 6], [x + 7, y + 6], [x - 6, y + 7]]), TEAL[1], true, { lw: 1.3 });
  for (const [a, c] of [[-8, -2], [-1, -7], [8, 0], [0, 8]]) P.stroke([[x + a * 0.72 - 1.2, y + c * 0.7 - 0.8], [x + a * 0.72 + 1.2, y + c * 0.7 + 0.8]], '#fffdf0', 1.1);
});
export const plank = () => piece('sw:plank', [-94, -7, 94, 7], (P) => {
  const b = P.add(soft(-88, -3.6, 176, 7.2, 3), lin(0, -4, 0, 4, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 2.2 });
  for (const x of [-60, -20, 34, 60]) P.stroke([[x, -1], [x + 16, -0.4]], rgba(WOOD[3], 0.5), 1, { clip: b });
  for (const s of [-1, 1]) P.stroke([[s * 78, -4], [s * 78, 4]], SOCK[1], 6, { clip: b });
});

// ---------- the kite: a box one, its top flat, `w` long ----------
export const kite = (w) => piece(`sw:kite:${w}`, [-12, -8, w + 12, 44], (P) => {
  for (const x of [5, w - 5]) P.stroke([[x, 2], [x, 38]], WOOD[4], 4.2);
  for (const x of [5, w - 5]) P.stroke([[x, 2], [x, 38]], WOOD[1], 2.2);
  P.stroke([[6, 36], [w - 6, 8]], WOOD[4], 2.8);
  P.stroke([[6, 36], [w - 6, 8]], WOOD[1], 1.4);
  const cell = (x0, x1, C, n) => {
    const b = P.add(poly([[x0, 3], [x1, 3], [x1, 36], [x0, 36]]), lin(0, 3, 0, 36, [[0, '#fffdf4'], [1, '#f4dcd8']]), true, { lw: 2.1 });
    for (let k = -2; k < n + 3; k += 2) P.detail(poly([[x0 + k * 9, 36], [x0 + k * 9 + 9, 36], [x0 + k * 9 + 23, 3], [x0 + k * 9 + 14, 3]]), lin(0, 3, 0, 36, [[0, C[1]], [1, C[2]]]), { clip: b });
    P.detail(rect(x0, 27, x1 - x0, 10), rgba(ST.deep, 0.14), { clip: b });
  };
  cell(-2, w * 0.36, TEAL, 5);
  cell(w * 0.64, w + 2, SOCK, 5);
  P.add(soft(-6, -2.4, w + 12, 6, 3), WOOD[0], true, { lw: 2 });
});
export const bow = (k) => piece(`sw:bow:${k}`, [-9, -6, 9, 6], (P) => {
  const C = [SOCK[1], TEAL[1], GOLD[1], '#ffb8cc'][k % 4];
  for (const s of [-1, 1]) P.add(poly([[0, 0], [s * 6.4, -3.8], [s * 6.4, 3.8]]), C, true, { lw: 1.4 });
  P.detail(ell(0, 0, 1.5, 1.7), INK);
});

// ---------- the windsock ----------
export const sockpole = () => piece('sw:sockpole', [-8, -98, 18, 8], (P) => {
  pole(P, 0, 8, 0, -88, 5, ['#ffffff', '#d4dcf0', '#98a4cc', '#5c6898', '#2c3060']);
  P.add(ell(0, -90, 4, 4), GOLD[1], true, { lw: 1.6 });
  P.add(soft(0, -86, 13, 4, 2), '#98a4cc', true, { lw: 1.4 });
});

// ---------- the banner across the cloud park ----------
export const BANNER = { sag: 34, h: 25 };
export const banner = (w) => piece(`sw:banner:${w}`, [-8, -8, w + 8, BANNER.sag + BANNER.h + 16], (P) => {
  const { sag, h } = BANNER;
  const dip = (x) => sag * 4 * (x / w) * (1 - x / w);
  const xs = Array.from({ length: 41 }, (_, i) => (w * i) / 40);
  P.stroke(xs.map((x) => [x, dip(x)]), '#b8849c', 1.8);
  const [a, c] = [16, w - 16];
  const top = xs.filter((x) => x >= a && x <= c).map((x) => [x, dip(x) + 1]);
  const low = top.map(([x, y]) => [x, y + h + 1.4 * Math.sin(x * 0.11)]);
  const b = P.add(poly([...top, ...[...low].reverse()]), lin(0, 0, 0, sag + h, [[0, '#ffffff'], [1, '#ffeedd']]), true, { lw: 2.1 });
  for (const q of [3, h - 2.4]) P.stroke(top.map(([x, y]) => [x, y + q]), SOCK[1], 2.6, { clip: b });
  for (let k = 1; k < 8; k++) P.stroke([[a + ((c - a) * k) / 8, 0], [a + ((c - a) * k) / 8 + 3, sag + h]], rgba(ST.plum, 0.1), 4, { clip: b });
  const word = 'WINDIEST SPOT ON THE ISLAND!';
  const size = Math.min(11, (c - a - 30) / wordWide(word, 1));
  gust(P, word, w / 2 - 2, h * 0.5 + size * 0.5 + 1, size, SOCK[2], { clip: b, bow: (x) => dip(w / 2 + x), fat: 0.2, tail: 0.14, streaks: false });
});

// ---------- the kite Kid face on, as it comes round (render/pebblet/ only has a side) ----------
const GOAT = { ink: '#8c6a70', fur: '#fbf2e6', shade: '#e6d4c4', deep: '#cdb7a4', horn: '#f0c47c', poncho: '#ee7d55', teal: '#3c9c9a', pink: '#d9507a', gold: '#f6c24c' };
export const kidBody = () => piece('sw:kid:front', [-13, -22, 13, 3], (P) => {
  const lw = 2.4;
  for (const s of [-1, 1]) P.add(soft(s * 4.6 - 1.9, -9, 3.8, 8.4, 1.6), GOAT.deep, true, { lw });
  P.add(ell(0, -12.4, 8.6, 7.6), lin(0, -20, 0, -5, [[0, GOAT.fur], [1, GOAT.shade]]), true, { lw });
  for (const s of [-1, 1]) {
    P.add(soft(s * 3.3 - 1.9, -10, 3.8, 9.8, 1.4), lin(0, -10, 0, 0, [[0, GOAT.shade], [0.5, GOAT.fur]]), true, { lw });
    P.detail(soft(s * 3.3 - 1.9, -2.4, 3.8, 2.4, 0.9), '#a88480');
  }
  // the poncho, hanging to a point in front
  const b = P.add(smooth([[-7.6, -19], [0, -20.6], [7.6, -19], [9.4, -11], [5, -8.4], [0, -6], [-5, -8.4], [-9.4, -11]], 5), lin(0, -20, 0, -6, [[0, '#ffa77a'], [0.6, GOAT.poncho], [1, '#d8684a']]), true, { lw });
  for (const [y, c, t] of [[-12.6, '#fff0d2', 1], [-11, GOAT.teal, 2.2], [-9.2, GOAT.pink, 1]]) P.stroke(cr([[-11, y - 2.4], [-5, y - 0.4], [0, y + 1.8], [5, y - 0.4], [11, y - 2.4]], false, 4), c, t, { clip: b });
  for (const [x, y] of [[-6, -8], [0, -5.6], [6, -8]]) P.stroke([[x, y], [x, y + 2.2]], GOAT.gold, 1.2);
  P.add(ell(0, -15.6, 1.8, 2), GOAT.gold, true, { lw: 1.2 });
}, { out: GOAT.ink, lw: 2.4 });
export const kidHead = (shut) => piece(`sw:kid:head:${shut}`, [-17, -37, 17, -13], (P) => {
  const lw = 2.4;
  for (const s of [-1, 1]) {
    P.add(smooth([[s * 6, -28], [s * 11, -28.6], [s * 14.6, -25], [s * 12.4, -22.6], [s * 7, -23.6]], 5), lin(0, -29, 0, -22, [[0, GOAT.fur], [1, GOAT.shade]]), true, { lw });
    P.detail(smooth([[s * 8, -26.6], [s * 11.4, -26.8], [s * 13, -25], [s * 9, -24.4]], 5), '#f6c0bc');
    P.add(smooth([[s * 2, -31], [s * 2.6, -34.6], [s * 4.2, -35.4], [s * 4.8, -31]], 4), GOAT.horn, true, { lw: 1.6 });
  }
  const h = P.add(smooth([[0, -32.6], [6, -31], [8, -25.6], [6, -20], [2.8, -17.4], [0, -14.6], [-2.8, -17.4], [-6, -20], [-8, -25.6], [-6, -31]], 6), lin(0, -33, 0, -15, [[0, '#ffffff'], [0.6, GOAT.fur], [1, GOAT.shade]]), true, { lw });
  for (const s of [-1, 1]) {
    P.detail(ell(s * 5.4, -21.6, 2.2, 1.4), rgba('#ffa0a6', 0.7), { clip: h, blur: 0.8 });
    if (shut) P.stroke(cr([[s * 4 - 1.8, -25], [s * 4, -23.9], [s * 4 + 1.8, -25]], false, 5), '#6c4650', 0.8);
    else {
      P.detail(ell(s * 4, -25, 1.8, 2.1), lin(0, -27, 0, -23, [[0, '#8a4a12'], [0.5, '#e0962e'], [1, '#ffe08a']]));
      P.detail(ell(s * 4, -24.9, 1.2, 0.7), '#3a2412');
      P.detail(ell(s * 4 - 0.6, -25.8, 0.6, 0.6), '#ffffff');
      P.stroke(cr([[s * 4 - 1.9, -25.4], [s * 4, -27.3], [s * 4 + 1.9, -25.4]], false, 5), '#6c4650', 0.7);
    }
  }
  P.detail(ell(0, -20.8, 1.2, 0.8), '#eca6a2');
  P.stroke(cr([[-1.6, -19], [0, -18.1], [1.6, -19]], false, 5), '#8c3c4c', 0.6);
}, { out: GOAT.ink, lw: 2.4 });
