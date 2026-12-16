// The rest of the fleet: the Moth Hall in the one ship that never would be painted, THE HONEST MAIDEN half painted over,
// the boat Marlowe lives in and is always about to finish, and a very large hull turned over on something.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp } from '../bossart/kit.js';
import { INK, TAR, PAINTS, BRASS, RAW, ROPE, IRON, SAIL, VIOLET, hash, rect, soft, smooth, seams, enamel, brushEdge, drip, board, rope, brushWord, sign, porthole, daisy, posy } from './paint.js';

const SNUG = 30;
const arch = (x, r, top, bot) => {
  const p = new Path2D();
  p.moveTo(x - r, bot);
  p.lineTo(x - r, top + r);
  p.arc(x, top + r, r, Math.PI, 0);
  p.lineTo(x + r, bot);
  p.closePath();
  return p;
};

// ---------- the Moth Hall: a black ship's bow, seen from right in front ----------
export const MOTH = { window: [0, -124, 27], lamps: [[-41, -46], [41, -46]], wing: 126 };
export const mothhall = () => piece('hb:mothhall', [-118, -226, 118, SNUG], (P) => {
  const half = [[58, SNUG], [60, 0], [66, -44], [78, -96], [92, -150], [100, -196]];
  const b = poly([...half.map(([x, y]) => [-x, y]), [-62, -190], [-26, -198], [0, -212], [26, -198], [62, -190], ...half.slice().reverse()]);
  P.add(b, lin(-100, 0, 100, 0, [[0, TAR[2]], [0.3, TAR[1]], [0.5, TAR[2]], [0.52, TAR[3]], [1, TAR[4]]]), true, { lw: 3, lc: '#0e0820' });
  // her strakes sweep up from the stem on both sides
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
    const y0 = 14 - k * 22;
    const l = cr([[0, y0], [s * 40, y0 - 7], [s * 76, y0 - 21], [s * 104, y0 - 40]], false, 8);
    P.stroke(l, rgba('#0e0820', 0.6), 1.6, { clip: b });
    P.stroke(l.map(([x, y]) => [x, y + 1.6]), rgba(TAR[0], s < 0 ? 0.6 : 0.3), 1.1, { clip: b });
  }
  P.detail(poly(ribbon([[-54, 10], [-70, -80], [-90, -186]], (u) => 12 * Math.sin(Math.PI * Math.min(1, u + 0.08)), { n: 8 })), rgba(VIOLET[0], 0.2), { clip: b, blur: 3 });
  // the rail along her head, silver and violet
  for (const s of [-1, 1]) P.add(poly(ribbon(cr([[0, -213], [s * 26, -199], [s * 62, -191], [s * 103, -198]], false, 8), () => 7, { n: 1 })), lin(0, -214, 0, -190, [[0, VIOLET[0]], [1, VIOLET[2]]]), true, { lw: 1.8, lc: '#0e0820' });
  // the stem, and on it a moth with its wings flat: her figurehead
  P.add(poly([[-5, -96], [5, -96], [6, -62], [-6, -62]]), lin(-6, 0, 6, 0, [[0, TAR[0]], [1, TAR[3]]]), true, { lw: 1.6, lc: '#0e0820' });
  // the round window, lit violet from inside; who dances in it is index.js's
  const [wx, wy, wr] = MOTH.window;
  P.add(ell(wx, wy, wr + 7, wr + 7), lin(-30, -150, 30, -100, [[0, '#ffffff'], [0.4, VIOLET[0]], [1, VIOLET[2]]]), true, { lw: 2.1, lc: '#0e0820' });
  for (let k = 0; k < 12; k++) P.detail(ell(wx + Math.cos((k * TAU) / 12) * (wr + 3.6), wy + Math.sin((k * TAU) / 12) * (wr + 3.6), 1.5, 1.5), VIOLET[3]);
  P.add(ell(wx, wy, wr, wr), rad(wx, wy + 6, wr * 1.2, [[0, '#ffe8f8'], [0.45, '#e0a0f8'], [1, '#7c48c8']]), true, { lw: 1.7, lc: '#0e0820' });
  // the door: two leaves, a wing on each
  P.add(arch(0, 23, -62, SNUG), lin(0, -62, 0, 0, [[0, VIOLET[1]], [1, VIOLET[3]]]), true, { lw: 2, lc: '#0e0820' });
  const d = P.add(arch(0, 18, -56, SNUG), lin(0, -56, 0, 0, [[0, VIOLET[3]], [1, VIOLET[4]]]), true, { lw: 1.6, lc: '#0e0820' });
  for (const s of [-1, 1]) {
    P.add(smooth([[s * 2, -22], [s * 6, -38], [s * 15, -42], [s * 14, -28], [s * 9, -20], [s * 13, -12], [s * 6, -7], [s * 2, -14]], 5), lin(0, -42, 0, -6, [[0, VIOLET[0]], [1, VIOLET[1]]]), true, { lw: 1.2, lc: VIOLET[4], clip: d });
    P.add(ell(s * 10, -33, 2.4, 2.6), BRASS[1], true, { lw: 1, lc: VIOLET[4] });
  }
  P.stroke([[0, -54], [0, SNUG]], '#0e0820', 1.8, { clip: d });
  // her own name for the place, done once, slowly, by somebody good at it
  const w = 126;
  P.add(smooth([[-w / 2, -91], [-w / 2 + 12, -97], [0, -100], [w / 2 - 12, -97], [w / 2, -91], [w / 2 - 12, -78], [0, -75], [-w / 2 + 12, -78]], 5), lin(0, -100, 0, -75, [[0, VIOLET[2]], [1, VIOLET[3]]]), true, { lw: 2.2, lc: '#0e0820' });
  brushWord(P, 'MOTH HALL', 0, -80.4, 14.5, '#fff4d8', { seed: 2, drips: 0, fat: 0.19, edge: VIOLET[4], hi: '#ffffff' });
}, { out: INK });
// one half of her great violet sail, folded like a moth's wing under the yard; hangs from (0, 0); s its side
export const mothwing = (s) => piece(`hb:mothwing:${s}`, [-40, -6, 40, 138], (P) => {
  const f = (p) => p.map(([x, y]) => [x * s, y]);
  const a = P.add(smooth(f([[-30, 0], [0, 4], [28, 0], [34, 30], [30, 70], [16, 104], [4, 128], [-4, 104], [-16, 72], [-28, 36]]), 7), lin(0, 0, 0, 128, [[0, VIOLET[3]], [0.5, VIOLET[2]], [1, VIOLET[1]]]), true, { lw: 2.3, lc: '#150c2c' });
  for (const [x0, x1] of [[-20, -2], [-8, 1], [6, 4], [20, 9]]) P.stroke(cr(f([[x0, 2], [(x0 + x1) / 2 + 3, 60], [x1, 122]]), false, 7), rgba(VIOLET[4], 0.5), 2, { clip: a });
  for (const [x0, x1] of [[-14, 0], [13, 6]]) P.stroke(cr(f([[x0, 4], [(x0 + x1) / 2 + 3, 60], [x1, 112]]), false, 7), rgba(VIOLET[0], 0.45), 2.4, { clip: a });
  for (const [y, w] of [[96, 24], [110, 16]]) P.stroke(cr(f([[-w, y - 12], [2, y], [w, y - 16]]), false, 6), rgba('#ffe8b0', 0.75), 2, { clip: a });
  // the eye on the wing
  P.add(ell(8 * s, 50, 12, 14), VIOLET[4], true, { lw: 1.4, lc: '#150c2c', clip: a });
  P.add(ell(8 * s, 50, 8.4, 10), rad(6 * s, 47, 11, [[0, '#fff8d8'], [0.6, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.2, lc: VIOLET[4] });
  P.detail(ell(8 * s, 51, 3.8, 4.8), VIOLET[4]);
  P.detail(ell(6.4 * s, 48.6, 1.5, 1.8), '#ffffff');
}, { out: INK });
// a lantern with two paper wings
export const mothlamp = () => piece('hb:mothlamp', [-22, -16, 22, 20], (P) => {
  for (const s of [-1, 1]) {
    P.add(smooth([[s * 3, -4], [s * 11, -14], [s * 19, -9], [s * 15, 1], [s * 5, 3]], 5), lin(0, -14, 0, 2, [[0, '#ffffff'], [1, VIOLET[0]]]), true, { lw: 1.4, lc: VIOLET[4] });
    P.add(smooth([[s * 3, 2], [s * 12, 4], [s * 11, 13], [s * 4, 10]], 5), VIOLET[0], true, { lw: 1.4, lc: VIOLET[4] });
  }
  P.add(ell(0, 2, 6, 9), rad(0, 0, 9, [[0, '#ffffff'], [0.5, '#fff0b0'], [1, '#ffbe60']]), true, { lw: 1.6, lc: BRASS[4] });
  P.add(soft(-4, -9, 8, 4, 1.6), BRASS[1], true, { lw: 1.2, lc: BRASS[4] });
}, { out: INK });

// ---------- THE HONEST MAIDEN ----------
// Her near side, from her own x 0 (stern) to `g.w` (bow); `decks` [[x0, x1, y]] stern, main, fore, on the street's floor.
export const galleon = (g) => piece(`hb:galleon:${g.key}`, [-34, -190, g.w + 70, 24], (P) => {
  const [a, b, c] = g.decks;
  const W = g.w;
  const K = PAINTS.pink;
  const top = [[-14, a[2] - 3], [a[0], a[2]], [a[1], a[2]], [a[1] + 9, b[2]], [b[1] - 9, b[2]], [c[0], c[2]], [c[1], c[2]]];
  const bow = cr([[c[1], c[2]], [W - 14, c[2] - 5], [W + 14, c[2] - 20], [W + 6, -84], [W - 12, -40], [W - 40, 4], [W - 50, 22]], false, 6);
  const stern = cr([[16, 22], [8, -10], [-2, -44], [-14, -84], [-18, -118], [-14, a[2] - 3]], false, 6);
  const hull = poly([...top, ...bow, ...stern]);
  P.add(hull, lin(0, -150, 0, 20, [[0, TAR[1]], [0.5, TAR[2]], [1, TAR[3]]]), true, { lw: 3, lc: TAR[4] });
  // the paint, stern first: it stops halfway up her bow, where they ran out of pink or of nerve
  const px = c[0] + 22;
  const edge = [];
  for (let k = 0; k <= 34; k++) {
    const y = -150 + k * 5.2;
    edge.push([px + 16 * Math.sin(k * 0.5) + 10 * Math.sin(k * 1.3) + (k % 2 ? 1 : -1) * 8 * hash(k * 3.1) - (y + 60) * 0.2, y]);
  }
  const low = brushEdge(-20, px + 30, -14, 8, { amp: 4 });
  const coat = poly([[-30, -160], ...edge.filter(([, y]) => y < -16), ...low.slice().reverse(), [-30, -14]]);
  enamel(P, coat, K, [-20, -146, px, -14], { seed: 77, line: false, clip: hull, marks: 60, shine: 0 });
  // the last strokes, reaching out over the tar
  for (let k = 0; k < 7; k++) {
    const y = -112 + k * 14;
    const l = 24 + 26 * hash(k * 5.7);
    const x = px - (y + 60) * 0.2;
    P.detail(poly(ribbon(cr([[x - 16, y], [x + l * 0.5, y + 1.5], [x + l, y - 1]], false, 5), (u) => 8.4 * (1 - 0.65 * u * u), { n: 1 })), k % 2 ? K[1] : mixHex(K[1], K[0], 0.4), { clip: hull });
  }
  P.stroke(low, rgba(K[3], 0.6), 1.5, { clip: hull });
  for (let k = 0; k < 10; k++) {
    const q = low[Math.floor(hash(k * 2.9) * low.length)];
    drip(P, q[0], q[1], 7 + 12 * hash(k), 4.2, K, { clip: hull });
  }
  const wale = (d) => [[-30, a[2] + 16 + d], [a[1], a[2] + 30 + d * 0.9], [b[0] + 60, b[2] + 10 + d * 0.8], [b[1] - 40, b[2] + 10 + d * 0.8], [c[0] + 20, c[2] + 26 + d * 0.86], [W + 30, c[2] + 6 + d]];
  const ws = [0, 15, 30, 45, 60, 76, 92].map((d) => cr(wale(d), false, 8));
  seams(P, hull, ws, [K[0], K[1], K[2], mixHex(K[3], TAR[2], 0.35), TAR[3]], { seed: 3 });
  // gilded rails, one at each deck's edge, and one the length of her
  const gilt = (l, w) => {
    P.add(poly(ribbon(l, () => w, { n: 1 })), lin(0, -150, 0, -40, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.6, lc: BRASS[4], clip: hull, lineClip: hull });
  };
  gilt(cr(wale(8), false, 8), 4.4);
  P.detail(rect(W - 70, -170, 120, 200), lin(W - 60, 0, W + 10, 0, [[0, rgba('#0e0820', 0)], [1, rgba('#0e0820', 0.4)]]), { clip: hull });
  // her great cabin's windows in the stern
  for (let k = 0; k < 4; k++) {
    const x = a[0] + 22 + k * 32;
    const y = a[2] + 12;
    P.add(soft(x - 11, y, 22, 24, 7), BRASS[1], true, { lw: 1.7, lc: BRASS[4] });
    const g2 = P.add(soft(x - 8, y + 3, 16, 18, 5), lin(0, y, 0, y + 22, [[0, '#fff8c8'], [1, '#f8b060']]), true, { lw: 1.2, lc: BRASS[4] });
    P.stroke([[x, y], [x, y + 24]], '#ffffff', 1.7, { clip: g2 });
    P.stroke([[x - 10, y + 12], [x + 10, y + 12]], '#ffffff', 1.7, { clip: g2 });
  }
  porthole(P, c[0] + 26, c[2] + 27, 8.4, {});
  mended(P, a[0], b[2]);
  // the skull on her bow nobody has got to yet
  daisy(P, W - 34, c[2] + 30, 0.01, { peek: false });
  const [sx, sy, r] = [W - 26, c[2] + 34, 12];
  P.detail(smooth([[sx - r, sy - r * 0.3], [sx - r * 0.62, sy - r], [sx + r * 0.62, sy - r], [sx + r, sy - r * 0.3], [sx + r * 0.6, sy + r * 0.4], [sx + r * 0.44, sy + r], [sx - r * 0.44, sy + r], [sx - r * 0.6, sy + r * 0.4]]), '#fff6e4', { clip: hull });
  for (const q of [-1, 1]) {
    P.stroke([[sx - q * r * 1.5, sy + r * 0.8], [sx + q * r * 1.5, sy + r * 1.9]], '#fff6e4', 3.4, { clip: hull });
    P.detail(ell(sx + q * r * 0.4, sy - r * 0.12, r * 0.27, r * 0.32), TAR[3], { clip: hull });
  }
  P.detail(poly([[sx - 1.6, sy + r * 0.44], [sx, sy + r * 0.16], [sx + 1.6, sy + r * 0.44]]), TAR[3], { clip: hull });
  // ...but somebody has started: a bow on top of it
  for (const q of [-1, 1]) P.add(smooth([[sx, sy - r], [sx + q * 8, sy - r - 6], [sx + q * 9, sy - r + 3]], 5), K[1], true, { lw: 1.2, lc: K[4] });
  P.add(ell(sx, sy - r, 2.4, 2.2), K[2], true, { lw: 1, lc: K[4] });
  // her name, over her name
  brushWord(P, g.was, g.nameX + 4, -41, 24, rgba(TAR[3], 0.22), { seed: 8, drips: 0, wet: false, clip: hull });
  brushWord(P, g.name, g.nameX, -44, 23, '#ffffff', { seed: 31, drips: 5, fat: 0.21, edge: K[4], clip: hull });
  // the decks' own edges
  for (const [x0, x1, y] of g.decks) {
    P.add(soft(x0 - 3, y - 1, x1 - x0 + 6, 9, 3), lin(0, y - 1, 0, y + 8, [[0, RAW[0]], [0.4, RAW[1]], [1, RAW[2]]]), true, { lw: 1.9, lc: TAR[4] });
    for (let x = x0 + 8; x < x1; x += 14) P.stroke([[x, y + 1], [x, y + 7]], rgba(RAW[3], 0.6), 1);
  }
}, { out: INK });
// every hole anybody ever shot in her, boarded over nicely: the last one with a heart
function mended(P, x0, y0) {
  for (const [x, y, n] of [[26, 12, 1], [101, 34, 2]]) {
    P.detail(ell(x0 + x, y0 + y, 13, 12), TAR[3]);
    board(P, x0 + x - 18, y0 + y - 11, 36, 10, n + 20, RAW);
    board(P, x0 + x - 16, y0 + y + 1, 33, 10, n + 30, RAW);
  }
  const [x, y] = [x0 + 62, y0 + 24];
  const h = new Path2D();
  h.moveTo(x, y + 17);
  h.bezierCurveTo(x - 30, y - 2, x - 18, y - 21, x, y - 9);
  h.bezierCurveTo(x + 18, y - 21, x + 30, y - 2, x, y + 17);
  P.add(h, lin(0, y - 14, 0, y + 17, [[0, PAINTS.butter[0]], [0.4, PAINTS.butter[1]], [1, PAINTS.butter[2]]]), true, { lw: 1.9, lc: PAINTS.butter[4] });
  for (const [dx, dy] of [[-13, -6], [13, -6], [0, 10], [-7, 4], [7, 4], [0, -4]]) P.detail(ell(x + dx, y + dy, 1.2, 1.2), PAINTS.butter[4]);
}
// the sneaky eel she was named for, at her bow, in a wig: honest lady, one
export const eel = () => piece('hb:eel', [-30, -50, 40, 34], (P) => {
  const E = ['#d8fff0', '#74d4b8', '#3c9c94', '#206474', '#123c50'];
  const body = P.add(poly(ribbon(cr([[-24, 26], [-12, 14], [-6, -2], [2, -16], [14, -24]], false, 8), (u) => 17 - 3 * u, { n: 1 })), lin(-16, 0, 16, 0, [[0, E[1]], [1, E[2]]]), true, { lw: 2.1, lc: E[4] });
  P.detail(poly(ribbon(cr([[-18, 26], [-5, 14], [2, -2], [10, -14]], false, 6), () => 5, { n: 1 })), E[0], { clip: body });
  // the wig, all ringlets
  const G = ['#fff8c8', '#ffdc70', '#eca838', '#a8642c', '#5c3028'];
  for (const [x, y, q] of [[-4, -16, 6], [-7, -7, 6], [-7, 3, 5.4], [-2, -27, 7]]) P.add(ell(x, y, q + 1, q), lin(0, y - q, 0, y + q, [[0, G[0]], [0.5, G[1]], [1, G[2]]]), true, { lw: 1.6, lc: G[4] });
  const h = P.add(smooth([[0, -26], [6, -36], [18, -36], [28, -28], [35, -20], [28, -14], [14, -13], [3, -17]], 6), lin(0, -36, 0, -13, [[0, E[1]], [1, E[2]]]), true, { lw: 2.1, lc: E[4] });
  P.detail(smooth([[8, -18], [22, -18], [33, -19], [26, -13], [12, -12]], 5), E[0], { clip: h });
  for (const [x, y, q] of [[3, -35, 7], [12, -40, 7.4], [20, -38, 5.4]]) P.add(ell(x, y, q + 1, q), lin(0, y - q, 0, y + q, [[0, G[0]], [0.5, G[1]], [1, G[2]]]), true, { lw: 1.6, lc: G[4] });
  // one eye, sliding sideways; the lips somebody painted on
  P.add(ell(19, -27, 4.4, 4), '#ffffff', true, { lw: 1.3, lc: E[4] });
  P.detail(ell(21, -26.6, 2, 2.6), '#2c1c38');
  P.stroke(cr([[13.6, -31], [19, -32.6], [24.6, -30]], false, 4), E[4], 2.4);
  for (const x of [13, 16]) P.stroke([[x, -30.6], [x - 2.6, -34]], E[4], 1.2);
  P.add(smooth([[29, -19], [32, -21.6], [36, -20], [34, -15.6], [30, -15.6]], 4), '#f0406c', true, { lw: 1.3, lc: '#7c1c44' });
  P.detail(ell(20, -19.6, 3.4, 2.2), rgba('#ff80a0', 0.7), { clip: h });
  // a bow under her chin
  for (const s of [-1, 1]) P.add(smooth([[6, -9], [6 + s * 9, -15], [6 + s * 10, -3]], 5), PAINTS.pink[1], true, { lw: 1.4, lc: PAINTS.pink[4] });
  P.add(ell(6, -9, 2.8, 2.6), PAINTS.pink[2], true, { lw: 1.2, lc: PAINTS.pink[4] });
}, { out: INK });
export const bowsprit = () => piece('hb:bowsprit', [-20, -70, 110, 14], (P) => {
  P.add(poly([[-16, 6], [-12, -4], [98, -56], [101, -50]]), lin(0, -50, 20, 0, [[0, TAR[0]], [1, TAR[2]]]), true, { lw: 2, lc: TAR[4] });
  for (const u of [0.3, 0.62, 0.9]) P.add(ell(lerp(-14, 99, u), lerp(1, -53, u), 3.6, 6 - 3 * u, 0.5), ROPE[1], true, { lw: 1.4, lc: ROPE[4] });
}, { out: INK });
// the far side's rail, behind whoever is on a deck
export const bulwark = (w, painted) => piece(`hb:bulwark:${w}:${painted}`, [-6, -34, w + 6, 4], (P) => {
  const s = P.add(soft(0, -22, w, 25, 2), lin(0, -22, 0, 3, [[0, TAR[2]], [1, TAR[3]]]), true, { lw: 1.8, lc: TAR[4] });
  if (painted) enamel(P, poly([[-4, -30], ...(painted < 1 ? [[w * painted + 8, -30], [w * painted - 6, -18], [w * painted + 10, -8], [w * painted - 2, 6]] : [[w + 4, -30], [w + 4, 6]]), [-4, 6]]), PAINTS.lilac, [0, -22, w, 3], { clip: s, line: false, marks: Math.round(w / 12), shine: 0 });
  for (let x = 22; x < w - 8; x += 44) P.add(soft(x - 6, -14, 12, 10, 2), TAR[4], true, { lw: 1.3, lc: TAR[4] });
  P.add(soft(-3, -27, w + 6, 8, 3.4), lin(0, -27, 0, -19, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.6, lc: BRASS[4] });
}, { out: INK });
// ratlines: two shrouds and the rungs tied across, `h` tall
export const ratlines = (h) => piece(`hb:ratlines:${h}`, [-22, -8, 22, h + 4], (P) => {
  for (let y = 12, k = 0; y < h - 4; y += 15, k++) rope(P, [[-12 - 4 * (y / h), y], [0, y + 2.4], [12 + 4 * (y / h), y]], 2.6, ROPE, 1);
  for (const s of [-1, 1]) rope(P, [[s * 11, -4], [s * 16, h + 2]], 3.6);
}, { out: INK });
// the painter's plank, let down on two lines
export const cradle = () => piece('hb:cradle', [-40, -4, 40, 62], (P) => {
  for (const x of [-30, 30]) rope(P, [[x * 0.86, 0], [x, 44]], 2.4, ROPE, 1);
  board(P, -38, 44, 76, 7, 4, RAW);
  for (const [x, c] of [[-20, 'pink'], [4, 'pink'], [22, 'lilac']]) {
    P.add(poly([[x - 7, 30], [x + 7, 30], [x + 6, 44], [x - 6, 44]]), lin(x - 7, 0, x + 7, 0, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.5, lc: IRON[4] });
    P.add(ell(x, 30, 7, 2.4), PAINTS[c][1], true, { lw: 1.3, lc: PAINTS[c][4] });
  }
  drip(P, -16, 32, 9, 3.2, PAINTS.pink);
  P.stroke([[4, 28], [12, 14]], RAW[1], 3);
  P.stroke([[4, 28], [12, 14]], RAW[0], 1);
}, { out: INK });
// the pink flower pot on her deck. It is not a cannon.
export const flowerpot = () => piece('hb:flowerpot', [-46, -54, 46, 6], (P) => {
  const K = PAINTS.pink;
  const n = P.items.length;
  posy(P, 5, 10, 3);
  for (const it of P.items.slice(n)) {
    const p = new Path2D();
    p.addPath(it.path, new DOMMatrix().translate(0, -18));
    it.path = p;
  }
  P.add(poly(cr([[-25, -20], [-22, -6], [-14, 2], [14, 2], [22, -6], [25, -20]], false, 5)), lin(-25, 0, 25, 0, [[0, K[0]], [0.35, K[1]], [1, K[3]]]), true, { lw: 2.2, lc: K[4] });
  for (const s of [-1, 1]) P.add(ell(s * 25, -9, 5, 5), BRASS[1], true, { lw: 1.6, lc: BRASS[4] });
  P.add(soft(-29, -25, 58, 9, 4), lin(-29, 0, 29, 0, [[0, '#ffffff'], [0.4, K[1]], [1, K[3]]]), true, { lw: 2, lc: K[4] });
  P.stroke(cr([[18, -22], [24, -32], [20, -37]], false, 4), ROPE[1], 2.4);
  sign(P, 'FLOWER POT', 0, -8, 7.6, { C: PAINTS.cream, c: K[4], seed: 3, pad: 3, drips: 0 });
}, { out: INK });

// ---------- Slick's night market ----------
export const nightmarket = () => piece('hb:nightmarket', [-46, -78, 46, 6], (P) => {
  for (const x of [-34, 34]) P.add(poly([[x - 2, 3], [x - 2, -58], [x + 2, -58], [x + 2, 3]]), TAR[1], true, { lw: 1.6, lc: TAR[4] });
  P.detail(rect(-32, -52, 64, 34), rgba('#170e30', 0.5));
  const c = [VIOLET, PAINTS.lilac, VIOLET, PAINTS.lilac, VIOLET];
  for (let k = 0; k < 5; k++) P.add(poly([[lerp(-30, 30, k / 5), -68], [lerp(-30, 30, (k + 1) / 5), -68], [lerp(-42, 42, (k + 1) / 5), -50], [lerp(-42, 42, (k + 0.5) / 5), -44], [lerp(-42, 42, k / 5), -50]]), lin(0, -68, 0, -46, [[0, c[k][1]], [1, c[k][2]]]), true, { lw: 1.5, lc: VIOLET[4] });
  const b = P.add(soft(-38, -20, 76, 22, 3), lin(0, -20, 0, 2, [[0, TAR[1]], [1, TAR[3]]]), true, { lw: 2, lc: TAR[4] });
  for (const x of [-18, 0, 18]) P.stroke([[x, -18], [x, 2]], rgba(TAR[4], 0.5), 1.2, { clip: b });
  P.add(soft(-41, -23, 82, 6, 2.4), VIOLET[2], true, { lw: 1.6, lc: VIOLET[4] });
  // spoons, chocolate doubloons, a map still wet
  for (let k = 0; k < 4; k++) {
    P.add(poly(ribbon([[-31 + k * 5, -23], [-31 + k * 5, -31]], () => 1.6, { n: 2 })), IRON[0], true, { lw: 1, lc: IRON[4] });
    P.add(ell(-31 + k * 5, -33, 2.1, 2.9), IRON[0], true, { lw: 1, lc: IRON[4] });
  }
  for (const [x, y] of [[-4, -25], [2, -25], [-1, -28]]) P.add(ell(x, y, 3.6, 2.2), BRASS[1], true, { lw: 1.1, lc: BRASS[4] });
  P.add(poly(cr([[12, -25], [13, -36], [32, -38], [31, -25]], true, 3)), '#fff0c8', true, { lw: 1.3, lc: RAW[4] });
  P.stroke(cr([[16, -28], [20, -33], [25, -29]], false, 4), RAW[3], 1);
  for (const q of [-1, 1]) P.stroke([[26 - q * 2, -35], [26 + q * 2, -31]], '#e04060', 1.5);
}, { out: INK });

// ---------- Marlowe's house: the boat that will be ready someday ----------
export const SOMEDAY = { mast: -40, sail: [-40, -176] };
export const someday = () => piece('hb:someday', [-92, -112, 96, SNUG], (P) => {
  // chocks under her
  for (const x of [-46, 44]) P.add(poly([[x - 14, SNUG], [x - 8, -12], [x + 8, -12], [x + 14, SNUG]]), lin(x - 12, 0, x + 12, 0, [[0, RAW[1]], [1, RAW[3]]]), true, { lw: 1.9, lc: RAW[4] });
  // the cabin
  const cab = P.add(poly([[-40, -50], [-36, -90], [38, -90], [44, -50]]), lin(0, -90, 0, -50, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 2.2, lc: TAR[4] });
  for (const y of [-80, -70, -60]) P.stroke([[-42, y], [46, y]], rgba(PAINTS.cream[3], 0.5), 1.1, { clip: cab });
  for (const [x, l] of [[-18, 1], [20, 0]]) porthole(P, x, -70, 8.6, { lit: l });
  // a ship in a bottle on the sill of one, because of course
  P.add(poly(cr([[-47, -90], [-40, -99], [0, -103], [44, -99], [52, -90]], false, 5)), lin(0, -103, 0, -88, [[0, PAINTS.coral[1]], [1, PAINTS.coral[2]]]), true, { lw: 2.1, lc: PAINTS.coral[4] });
  P.add(soft(-50, -93, 104, 6, 3), '#ffffff', true, { lw: 1.6, lc: TAR[4] });
  // the hull: half new yellow planks, half old, the whole of it his own work
  const h = poly([[-74, -56], ...cr([[-74, -56], [-40, -50], [10, -49], [52, -54], [86, -68]], false, 6), ...cr([[86, -68], [74, -36], [52, -10], [40, 2]], false, 6), [-50, 2], ...cr([[-50, 2], [-68, -14], [-76, -36], [-74, -56]], false, 5)]);
  enamel(P, h, PAINTS.lilac, [-76, -68, 86, 2], { seed: 61, marks: 20, lw: 2.6 });
  seams(P, h, [[[-78, -42], [0, -35], [84, -50]], [[-76, -28], [0, -21], [78, -34]], [[-70, -13], [0, -8], [68, -18]]], PAINTS.lilac, { seed: 11 });
  for (const [x, y, w, n] of [[-66, -37, 34, 1], [-58, -10, 26, 3], [44, -48, 26, 4]]) board(P, x, y, w, 10, n, RAW);
  P.add(poly(ribbon(cr([[-77, -57], [-40, -50.6], [10, -49.6], [52, -54.6], [89, -70]], false, 6), () => 5.4, { n: 1 })), '#ffffff', true, { lw: 1.7, lc: TAR[4] });
  // the front door, cut in her side: a sailor never has to climb
  P.add(arch(0, 18, -52, SNUG), '#ffffff', true, { lw: 1.8, lc: TAR[4] });
  const d = arch(0, 14, -48, SNUG);
  enamel(P, d, PAINTS.sky, [-14, -48, 14, 0], { a: 1, marks: 7, lw: 1.6, shine: 0 });
  P.stroke(cr([[-6.4, -22], [-5, -16], [0, -14], [5, -16], [6.4, -22]], false, 5), '#ffffff', 2.2, { clip: d });
  P.stroke([[0, -33], [0, -14]], '#ffffff', 2.2, { clip: d });
  P.stroke([[-4, -28], [4, -28]], '#ffffff', 2, { clip: d });
  P.detail(ell(0, -35, 2.2, 2.2), '#ffffff', { clip: d });
  P.add(ell(9, -13, 1.9, 1.9), BRASS[1], true, { lw: 1, lc: BRASS[4] });
  brushWord(P, 'SOMEDAY', 43, -22, 8, '#ffffff', { seed: 12, drips: 1, fat: 0.2, edge: PAINTS.lilac[4] });
}, { out: INK });
// his sail: thirty patches and, as he will tell you, only three holes. Hangs from its gaff at (0, 0)
export const patched = () => piece('hb:patched', [-40, -8, 44, 92], (P) => {
  const holes = [[-12, 26, 5], [14, 48, 4.4], [-4, 66, 4]];
  const s = cr([[-32, 0], [0, 2], [34, -2], [33, 24], [30, 50], [32, 78], [10, 74], [-8, 80], [-30, 76], [-28, 48], [-31, 24]], true, 5);
  const p = poly(s);
  for (const [x, y, r] of holes) {
    p.moveTo(x + r * Math.cos(0.4), y + r * Math.sin(0.4));
    p.ellipse(x, y, r, r * 0.86, 0.4, 0, TAU, true);
  }
  P.add(p, lin(-32, 0, 34, 0, [[0, SAIL[0]], [0.5, SAIL[1]], [1, SAIL[2]]]), true, { lw: 1.9, lc: SAIL[4], rule: 'evenodd' });
  const C = [PAINTS.coral, PAINTS.sky, PAINTS.butter, PAINTS.mint, PAINTS.pink];
  for (let k = 0; k < 15; k++) {
    const x = -24 + 12.5 * (k % 5) + 5 * hash(k * 7.3);
    const y = 11 + 24 * Math.floor(k / 5) + 9 * hash(k * 5.7 + 4);
    if (holes.some(([hx, hy, r]) => Math.hypot(hx - x, hy - y) < r + 8)) continue;
    const q = 5 + 3 * hash(k);
    const a = (hash(k + 3) - 0.5) * 0.7;
    const pt = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    const c = C[k % 5];
    P.add(poly([pt(-q, -q), pt(q, -q * 0.9), pt(q * 0.9, q), pt(-q, q)]), c[1], true, { lw: 1.1, lc: c[4], clip: p, lineClip: p });
    for (const [u, v] of [[-q, 0], [q, 0], [0, -q], [0, q]]) P.stroke([pt(u * 0.75, v * 0.75), pt(u * 1.25, v * 1.25)], '#ffffff', 1.1, { clip: p });
  }
  for (const x of [-18, 4, 24]) P.stroke(cr([[x, 2], [x + 3, 40], [x - 2, 76]], false, 5), rgba(SAIL[3], 0.5), 1.6, { clip: p });
  P.add(poly(ribbon([[-36, 1], [38, -3]], () => 5, { n: 2 })), RAW[1], true, { lw: 1.6, lc: RAW[4] });
}, { out: INK });

// ---------- the warehouse (definitely empty) ----------
export const STORE = { doors: -70, half: 112 };
export const warehouse = () => piece('hb:warehouse', [-146, -172, 146, SNUG], (P) => {
  const C = PAINTS.coral;
  const b = poly([[-112, SNUG], ...cr([[-112, 0], [-118, -40], [-116, -82], [-104, -124], [-86, -160]], false, 6), ...cr([[86, -160], [104, -124], [116, -82], [118, -40], [112, 0]], false, 6), [112, SNUG]]);
  P.add(b, TAR[2], true, { lw: 3, lc: TAR[4] });
  const e = brushEdge(-130, 130, -146, 51, { amp: 5, up: 1 });
  enamel(P, poly([...e, [140, SNUG], [-140, SNUG]]), C, [-118, -146, 118, 0], { seed: 52, clip: b, line: false, marks: 44, shine: 0 });
  P.stroke(e, rgba(C[0], 0.85), 1.7, { clip: b });
  seams(P, b, [-130, -112, -94, -62, -44, -26, -8].map((y) => [[-124, y - 4], [0, y + 4], [124, y - 4]]), C, { seed: 23 });
  P.detail(rect(70, -170, 80, 220), lin(70, 0, 124, 0, [[0, rgba(C[4], 0)], [1, rgba(C[4], 0.42)]]), { clip: b });
  for (const x of [-88, 88]) porthole(P, x, -44, 9.6, {});
  // nothing is sticking out of it
  P.stroke([[94, -124], [124, -136]], TAR[4], 6);
  P.stroke([[94, -124], [124, -136]], RAW[1], 3);
  const cn = (p) => p.map(([x, y]) => [116 + x * 0.96 + y * 0.26, -134 + y * 0.96 - x * 0.26]);
  P.add(poly(cn([[-14, 8], [-17, -12], [-8, -2], [0, -17], [8, -2], [17, -12], [14, 8]])), lin(102, 0, 132, 0, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.9, lc: BRASS[4] });
  P.add(poly(cn([[-14.6, 4], [14.6, 4], [14, 10], [-14, 10]])), BRASS[2], true, { lw: 1.5, lc: BRASS[4] });
  for (const [x, c] of [[-8, '#f05070'], [0, '#58b4f0'], [8, '#f05070']]) P.add(ell(...cn([[x, 7]])[0], 2, 2), c, true, { lw: 1, lc: BRASS[4] });
  for (const [x, y] of [[-17, -13], [0, -18], [17, -13]]) P.add(ell(...cn([[x, y]])[0], 2.6, 2.6), BRASS[0], true, { lw: 1.2, lc: BRASS[4] });
  sign(P, 'WAREHOUSE', 0, -128, 17, { C: PAINTS.cream, c: C[4], seed: 40, was: 'PLUNDER', pad: 10, drips: 3 });
  // the doorway: dark, and not at all crowded
  const d = P.add(rect(-58, STORE.doors, 116, 100), lin(0, -70, 0, 0, [[0, '#1c1230'], [1, '#3c2444']]), true, { lw: 2.6, lc: TAR[4] });
  const gold = (x, y, r) => P.add(ell(x, y, r * 1.3, r * 0.7), BRASS[1], true, { lw: 1.2, lc: BRASS[4], clip: d });
  // (a hill of gold, higher in the middle where the gap between the doors shows it, and a goblet on top)
  P.add(poly(cr([[-58, 6], [-36, -12], [-14, -34], [0, -40], [14, -34], [36, -12], [58, 6]], false, 5)), lin(0, -40, 0, 4, [[0, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.7, lc: BRASS[4], clip: d });
  for (let k = 0; k < 64; k++) {
    const x = -46 + 92 * ((k * 0.618) % 1);
    const top = 40 * Math.max(0, 1 - Math.abs(x) / 52);
    gold(x, 1 - top * (1 - (Math.floor(k / 8) / 8)), 3.6);
  }
  P.add(poly(cr([[-7, -62], [-6, -52], [-1.6, -47], [-1.6, -41], [-5, -38], [5, -38], [1.6, -41], [1.6, -47], [6, -52], [7, -62]], false, 3)), lin(-7, 0, 7, 0, [[0, PAINTS.coral[0]], [0.4, PAINTS.coral[1]], [1, PAINTS.coral[2]]]), true, { lw: 1.6, lc: PAINTS.coral[4], clip: d });
  P.add(rect(-66, -78, 132, 9), PAINTS.cream[0], true, { lw: 1.8, lc: TAR[4] });
  // the keel along the top, planed flat by people lying on it to keep watch
  P.add(soft(-90, -163, 180, 11, 4), lin(0, -163, 0, -152, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 2, lc: TAR[4] });
}, { out: INK });
// one leaf of its doors, hung from its outer edge at x 0, `s` the way it lies
export const storedoor = (s) => piece(`hb:storedoor:${s}`, [-64, -74, 64, SNUG], (P) => {
  const x = (a) => a * s;
  const K = PAINTS.sky;
  const b = poly([[x(0), -70], [x(57), -70], [x(57), SNUG], [x(0), SNUG]]);
  enamel(P, b, K, [Math.min(0, x(57)), -70, Math.max(0, x(57)), 1], { a: 1, seed: 8 + s, marks: 14, lw: 2, shine: 0 });
  for (const q of [11, 23, 34, 46]) P.stroke([[x(q), -70], [x(q), 1]], rgba(K[3], 0.6), 1.4, { clip: b });
  P.add(poly([[x(2), -66], [x(9), -66], [x(55), -5], [x(48), -5]]), '#ffffff', true, { lw: 1.6, lc: K[4], clip: b, lineClip: b });
  for (const y of [-66, -9]) P.add(rect(Math.min(x(1), x(56)), y, 55, 8), '#ffffff', true, { lw: 1.6, lc: K[4] });
  for (const y of [-56, -18]) P.add(soft(Math.min(x(0), x(16)), y, 16, 5, 2), IRON[1], true, { lw: 1.3, lc: IRON[4] });
}, { out: INK });
export const gallery = (w) => piece(`hb:gallery:${w}`, [-w / 2 - 10, -34, w / 2 + 10, 24], (P) => {
  for (const s of [-1, 1]) P.add(poly([[s * (w / 2 - 4), 7], [s * (w / 2 - 10), 7], [s * (w / 2 - 25), 17], [s * (w / 2 - 25), 23]]), TAR[1], true, { lw: 1.5, lc: TAR[4] });
  for (let x = -w / 2 + 6; x <= w / 2; x += (w - 12) / 8) P.add(poly([[x - 2, 1], [x - 2, -24], [x + 2, -24], [x + 2, 1]]), '#ffffff', true, { lw: 1.4, lc: TAR[4] });
  P.add(soft(-w / 2, -29, w, 6.4, 3), PAINTS.sky[1], true, { lw: 1.7, lc: PAINTS.sky[4] });
  P.add(soft(-w / 2 - 4, -1, w + 8, 10, 3), lin(0, -1, 0, 9, [[0, RAW[0]], [0.4, RAW[1]], [1, RAW[2]]]), true, { lw: 2, lc: TAR[4] });
  for (let x = -w / 2 + 8; x < w / 2; x += 14) P.stroke([[x, 1], [x, 8]], rgba(RAW[3], 0.6), 1);
}, { out: INK });
