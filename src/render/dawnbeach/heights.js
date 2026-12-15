// Dawnlight Beach's climbs and what's at the top of them (render/dawnbeach/), each painted once about its own foot: the
// jetty, the rope and the net, Kuro's lookout, the limp windsock, the signpost, the whale-rib arch on to the meadow.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { ROCK, WOOD, CORAL, hash, fan, whelk, drift, plank, shellWord } from './paint.js';
import { rope, CANVAS } from './things.js';

export const jettyPiece = (w) => piece(`db:jetty${w}`, [-26, -34, w + 14, 96], (P) => {
  // its legs, green where the sea has been
  for (const [x, l, lean] of [[10, 84, -4], [66, 86, 2], [124, 66, -2], [180, 40, 2]]) {
    drift(P, [[x, -2], [x + lean, l]], 8, x, { lw: 1.6 });
    P.stroke([[x + lean * 0.3, 18], [x + lean * 0.5, 30]], 'rgba(84,160,128,0.7)', 7);
  }
  P.stroke([[12, 8], [64, 44]], WOOD[4], 5.4);
  P.stroke([[12, 8], [64, 44]], WOOD[2], 3);
  // the mooring post, and the end of a rope that let go
  drift(P, [[16, 6], [14, -26]], 9, 21, { lw: 1.6 });
  for (const y of [-14, -10.4, -6.8]) rope(P, [[9, y], [15, y + 1.6], [21, y]], 2);
  rope(P, [[20, -8], [28, 2], [25, 14], [29, 26]], 2);
  P.stroke([[29, 26], [26.6, 31]], '#e8cfa4', 1);
  P.stroke([[29, 26], [31, 31.4]], '#e8cfa4', 1);
  // its boards: some sprung, the last one broken off short
  for (let x = -8, k = 0; x < w - 2; x += 14, k++) {
    const r = [0.04, -0.02, 0.01, -0.03, 0.02][k % 5] + (k === 0 ? 0.2 : 0);
    const [c, s] = [Math.cos(r), Math.sin(r)];
    const q = (a, b) => [x + 6.6 + a * c - b * s, 4 + a * s + b * c];
    P.add(poly(cr([q(-6.6, -4), q(6.4, -4), q(6.8, 3.4), q(-6.4, 3.8)], true, 2)), lin(0, 0, 0, 8, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.5, lc: WOOD[4] });
    for (const d of [-3.6, 3.6]) P.detail(ell(...q(d, 0), 1, 1), '#7c6470');
  }
}, { out: WOOD[4], lw: 1.6 });
export const ropePiece = (h) => piece(`db:rope${h}`, [-16, -14, 16, h + 8], (P) => {
  drift(P, [[-11, -3], [11, -4]], 6, 8, { lw: 1.4 });
  rope(P, [[0, -2], [0.8, h * 0.3], [-0.6, h * 0.66], [0, h - 4]], 4);
  for (let y = 22; y < h - 8; y += 26) {
    P.add(ell(0, y, 4.8, 4), rad(0, y, 6, [[0, '#fff0cc'], [1, '#cc9c74']], -1.6, y - 2), true, { lw: 1.4, lc: '#6c4a40' });
    P.stroke([[-3.4, y - 1.6], [3.2, y + 1.6]], 'rgba(140,98,72,0.7)', 1);
  }
  for (const a of [-2.4, 0, 2.4]) P.stroke([[a * 0.4, h - 6], [a, h + 2]], '#e8cfa4', 1.4);
}, { out: '#6c4a40', lw: 1.4 });
// an old fishing net let down the skylight
export const netPiece = (h) => piece(`db:net${h}`, [-22, -12, 22, h + 8], (P) => {
  const X = (s, y) => s * (13 + 1.6 * Math.sin(y * 0.05));
  for (let y = 10, k = 0; y < h - 4; y += 15, k++) {
    const l = cr([[X(-1, y), y], [0, y + 3.6], [X(1, y), y]], false, 5);
    P.stroke(l, '#4c5c6c', 4);
    P.stroke(l, '#d4e8d8', 2.4);
  }
  for (const s of [-1, 1]) {
    const pts = [];
    for (let y = -2; y <= h; y += 14) pts.push([X(s, y), y]);
    rope(P, pts, 2.8);
  }
  for (let y = 25, k = 0; y < h - 10; y += 60, k++) {
    const x = X(k % 2 ? -1 : 1, y);
    P.add(ell(x, y, 4.8, 4.8), rad(x, y, 6, [[0, '#ffe0c0'], [1, CORAL[1]]], x - 1.6, y - 1.6), true, { lw: 1.3, lc: CORAL[3] });
  }
}, { out: '#4c5c6c', lw: 1.5 });

// ---------- The lookout ----------
export const lookoutPiece = (w, h) => piece(`db:lookout${w},${h}`, [-14, -62, w + 16, h + 8], (P) => {
  for (const [x, t, s] of [[8, 14, 2], [w - 8, w - 14, 5], [w * 0.5, w * 0.5, 7]]) drift(P, [[x, 0], [t, h + 4]], 7, s, { lw: 1.6 });
  drift(P, [[w * 0.5, h - 12], [w - 12, 20]], 4.4, 9, { lw: 1.4 });
  // the posts and the old sail stretched over them
  drift(P, [[w - 8, 2], [w - 6, -50]], 5.4, 13, { lw: 1.5 });
  drift(P, [[w * 0.42, 2], [w * 0.43, -46]], 5, 14, { lw: 1.5 });
  const a = poly(cr([[w * 0.28, -40], [w * 0.46, -50], [w * 0.72, -48], [w + 4, -56], [w + 9, -46], [w * 0.8, -38], [w * 0.56, -41], [w * 0.36, -32]], true, 6));
  P.add(a, lin(0, -54, 0, -34, [[0, CANVAS[0]], [1, CANVAS[2]]]), true, { lw: 1.6, lc: '#8c6474' });
  for (let k = 0; k < 5; k++) P.stroke([[w * (0.36 + k * 0.15), -60], [w * (0.32 + k * 0.15), -28]], 'rgba(255,138,120,0.85)', 6, { clip: a });
  // the floor, and a rail round its east side
  for (let x = -4, k = 0; x < w; x += 12, k++) plank(P, x, -0.6 + (hash(k) - 0.5), Math.min(w + 4, x + 11.6), 7.4, k + 30, { lw: 1.4 });
  drift(P, [[w * 0.42, -18], [w - 2, -19]], 4, 17, { lw: 1.4 });
}, { out: WOOD[4], lw: 1.6 });
export const ladderPiece = (h) => piece(`db:ladder${h}`, [-16, -14, 16, h + 8], (P) => {
  for (let y = 8; y < h; y += 13) drift(P, [[-10, y + (hash(y) - 0.5) * 2], [10, y + (hash(y + 1) - 0.5) * 2]], 4.4, y, { lw: 1.3 });
  for (const s of [-1, 1]) drift(P, [[s * 8.6, -10], [s * 9.4, h * 0.5], [s * 8.6, h + 3]], 4.8, 40 + s, { lw: 1.5 });
}, { out: WOOD[4], lw: 1.5 });
export const spyglassPiece = () => piece('db:spyglass', [-26, -12, 16, 10], (P) => {
  const seg = (x0, x1, r, c) => P.add(poly(cr([[x0, -r], [x1, -r * 1.08], [x1, r * 1.08], [x0, r]], true, 2)), lin(0, -r, 0, r, [[0, '#fff2c0'], [0.4, c], [1, '#8c5440']]), true, { lw: 1.4, lc: '#54303c' });
  seg(2, 13, 3, '#e0a860');
  seg(-9, 3, 4.2, '#4cbcc0');
  seg(-21, -8, 5.4, '#e8b468');
  P.detail(ell(-21.4, 0, 1.8, 5), '#d4f8ff', { stroke: '#54303c', slw: 1.2 });
}, { out: '#54303c', lw: 1.4 });
export const standPiece = () => piece('db:stand', [-14, -30, 14, 6], (P) => {
  for (const [a, b] of [[-9, 3], [9, 3], [0, 4]]) drift(P, [[0, -22], [a, b]], 3.2, 5 + a, { lw: 1.3 });
  P.add(ell(0, -23, 3.6, 3), '#e0a860', true, { lw: 1.2, lc: '#54303c' });
}, { out: WOOD[4], lw: 1.3 });
// a lantern out of one big whelk, hung by its top
export const lampPiece = () => piece('db:lamp', [-9, -2, 9, 26], (P) => {
  P.stroke([[0, 0], [0, 6]], '#54405c', 1.4);
  P.add(poly(cr([[0, 5], [5.6, 9], [7, 16], [3, 22], [-3, 22], [-7, 16], [-5.6, 9]], true, 5)), rad(0, 14, 9, [[0, '#fff8d0'], [0.6, '#ffd894'], [1, '#e89c74']]), true, { lw: 1.4, lc: '#7c4848' });
  P.stroke(cr([[-5, 10], [0, 12.4], [5.4, 10.4]], false, 4), 'rgba(160,90,80,0.7)', 1.2);
  P.stroke(cr([[-6, 15], [0, 17.6], [6.6, 15.4]], false, 4), 'rgba(160,90,80,0.7)', 1.2);
}, { out: '#7c4848', lw: 1.4 });

// ---------- The limp windsock, the signpost, the arch ----------
export const polePiece = (h) => piece(`db:pole${h}`, [-8, -h - 10, 8, 10], (P) => {
  drift(P, [[0, 6], [0.6, -h * 0.5], [0, -h]], (u) => 5.6 - 2 * u, 3, { lw: 1.5 });
  P.add(ell(0, -h - 3, 3.8, 3.6), rad(0, -h - 3, 5, [[0, '#fff8e8'], [1, '#e0a860']]), true, { lw: 1.3, lc: WOOD[4] });
}, { out: WOOD[4], lw: 1.5 });
export const sockPiece = () => piece('db:sock', [-8, -4, 16, 48], (P) => {
  const b = poly(cr([[1, 0], [10, 1], [11.4, 14], [9, 28], [8.6, 42], [4, 44], [2.4, 30], [-0.6, 15]], true, 5));
  P.add(b, lin(0, 0, 11, 0, [[0, '#fffaf0'], [1, '#ecccc4']]), true, { lw: 1.5, lc: '#7c5058' });
  for (const y of [8, 24, 39]) P.stroke(cr([[-4, y - 2], [4, y + 1], [14, y - 2]], false, 4), CORAL[1], 7.4, { clip: b });
  P.stroke(cr([[5, 2], [6.6, 18], [5.4, 40]], false, 5), 'rgba(140,80,100,0.4)', 1.3, { clip: b });
}, { out: '#7c5058', lw: 1.5 });
export const postPiece = () => piece('db:post', [-18, -90, 18, 10], (P) => {
  drift(P, [[0, 8], [1, -36], [-1, -76]], 8, 25, { lw: 1.6 });
  fan(P, -1, -76, 7, 0, 0, 1.2);
}, { out: WOOD[4], lw: 1.6 });
export const arrowPiece = (k) => piece(`db:arrow${k}`, [-36, -12, 36, 12], (P) => {
  const s = k ? 1 : -1;
  const b = poly(cr([[-s * 27, -8], [s * 19, -8.4], [s * 24, -8], [s * 33, 0], [s * 24, 8], [s * 19, 8.4], [-s * 27, 8], [-s * 24, 0]], true, 2));
  P.add(b, lin(0, -9, 0, 9, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
  for (const y of [-3, 4]) P.stroke(cr([[-30, y], [0, y + 1.2], [30, y - 0.4]], false, 4), rgba(WOOD[3], 0.4), 1, { clip: b });
  shellWord(P, k ? 'FIELD' : 'LOOK', 0, 4.8, 9.6, 3 + k);
}, { out: WOOD[4], lw: 1.6 });

export const archPath = () => poly(cr([[-27, 3], [-32, -26], [-28, -56], [-13, -78], [0, -86], [13, -78], [28, -56], [32, -26], [27, 3]], true, 7));
export const peekPiece = () => piece('db:gate:peek', [-40, -92, 40, 8], (P) => {
  // the meadow beyond: its morning, its hills, the huge blossom tree, the path to it
  P.detail(poly([[-42, -94], [42, -94], [42, 10], [-42, 10]]), lin(0, -90, 0, -24, [[0, '#bfe0ff'], [0.6, '#ffe0e8'], [1, '#fff6dc']]));
  P.detail(poly([...cr([[-42, -34], [-20, -42], [4, -36], [42, -44]], false, 6), [42, 10], [-42, 10]]), lin(0, -44, 0, -10, [[0, '#c8ecc8'], [1, '#a4dc9c']]));
  P.stroke([[10, -30], [12, -54]], '#a8747c', 5);
  for (const [x, y, r] of [[2, -56, 9], [22, -56, 9], [12, -64, 11], [12, -54, 10]]) P.detail(ell(x, y, r, r * 0.86), rad(x, y, r * 1.3, [[0, '#fff4f8'], [1, '#ffa8cc']], x - 3, y - 4));
  P.detail(poly([...cr([[-42, -22], [-10, -28], [16, -23], [42, -26]], false, 6), [42, 10], [-42, 10]]), lin(0, -28, 0, 4, [[0, '#a8e08c'], [1, '#5cb070']]));
  P.detail(poly(cr([[-9, 8], [-3, -12], [6, -25], [9, -25], [6, -11], [13, 8]], true, 5)), '#ffeec4');
  for (let k = 0; k < 22; k++) P.detail(ell(-34 + hash(k * 3) * 70, -20 + hash(k * 7) * 24, 1.7, 1.5), ['#ffffff', '#ffb4d0', '#fff0a0'][k % 3]);
}, { lw: 0 });
export const ribsPiece = () => piece('db:ribs', [-54, -112, 54, 10], (P) => {
  const BONE = ['#fffdf4', '#f8ead8', '#d8bcb0', '#8c6c78'];
  for (const s of [-1, 1]) {
    const l = [[s * 36, 8], [s * 40, -26], [s * 34, -60], [s * 16, -84], [-s * 5, -95]];
    const b = poly(ribbon(l, (u) => 14 - 8 * u, { n: 10 }));
    P.add(b, lin(s * 40 - 9, 0, s * 40 + 9, 0, [[0, BONE[0]], [0.5, BONE[1]], [1, BONE[2]]]), true, { lw: 1.8, lc: BONE[3] });
    P.stroke(cr(l.map(([x, y]) => [x + s * 3, y]), false, 8), 'rgba(190,150,156,0.5)', 3, { clip: b, blur: 0.8 });
    for (let k = 0; k < 5; k++) P.stroke([[s * 38 - 3 + hash(k) * 4, -10 - k * 15], [s * 38 + 1 + hash(k) * 4, -17 - k * 15]], 'rgba(150,110,124,0.45)', 1.1, { clip: b });
  }
  // lashed where they cross, a great shell over it
  for (const y of [-96, -92, -88]) rope(P, [[-7, y + 2], [0, y], [7, y + 2]], 2.4);
  fan(P, 0, -97, 9, 0, 0, 1.4);
  for (const s of [-1, 1]) {
    P.add(poly(cr([[s * 24, 8], [s * 27, -4], [s * 36, -9], [s * 47, -5], [s * 51, 8]], true, 5)), lin(0, -9, 0, 6, [[0, ROCK[0]], [1, ROCK[2]]]), true, { lw: 1.6, lc: ROCK[4] });
    whelk(P, s * 43, -8, 4, s > 0 ? 2 : 3, 1.1);
  }
}, { out: '#8c6c78', lw: 1.8 });
// shells on a thread: `n` of them
export const stringPiece = (n, v) => piece(`db:string${n},${v}`, [-8, -3, 8, n * 9 + 8], (P) => {
  P.stroke([[0, -1], [0, n * 9]], '#e8d8c0', 1.1);
  for (let k = 0; k < n; k++) {
    if (hash(v * 5 + k) < 0.6) fan(P, 0, 6 + k * 9, 3.6, Math.PI, v + k, 1);
    else whelk(P, 0, 6 + k * 9, 3.4, v + k, 1);
  }
}, { lw: 1 });
