// Behind Lantern Lagoon: the hour before the lamps, which here goes on most of the day. A sky like the inside of a shell,
// clouds that haven't moved since the wind stopped, tall sea rocks standing on their own reflections with a few houses on
// stilts at their feet, and the paper fish the town lets go in the evening, each on its little boat with a light in it.
// Every piece has a night side too (`n`), so nothing has to be shaded over the sky.
// Layers and how much each moves with you: layout.js BACK.
import { TAU, OWN, piece, poly, ell, cr, lin, rad, rgba, mixHex, clamp, ribbon } from '../bossart/kit.js';
import { cloudTower, crown, house } from '../farkit.js';
import { DYE, hash, rect, soft, smooth, both, glow } from './paint.js';
import { BACK } from './layout.js';
import { phase } from '../phase.js';

const F = BACK.map((b) => b.f);
const NONE = { lw: 0.01 };
const THIN = { out: OWN, lw: 1.1 };
// the night laid over what's already painted in a piece
const dusk = (P, n, [x0, y0, x1, y1], k = 0.66) => n && P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba('#343c8c', k)], [1, rgba('#48509c', k * 0.9)]]), { comp: 'source-atop' });
const air = (P, [x0, y0, x1, y1], k0, k1, c0 = '#e4d4f4', c1 = '#ffe2d4') => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(c0, k0)], [1, rgba(c1, k1)]]), { comp: 'source-atop' });

const sky = (w, h) => piece(`ll:sky:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h, [[0, '#7cb8ec'], [0.28, '#a8ccf4'], [0.52, '#dccef0'], [0.74, '#ffd0d8'], [0.92, '#ffe0c4'], [1, '#ffecca']]));
}, NONE);
const sea = (w, h) => piece(`ll:sea:${w}:${h}:far`, [0, 0, w, h], (P) => {
  P.detail(rect(0, 0, w, h), lin(0, 0, 0, h, [[0, '#ffe8cc'], [0.07, '#ffd6d4'], [0.2, '#dcceee'], [0.42, '#a8ccf0'], [1, '#68acdc']]));
}, NONE);
const sun = () => piece('ll:sun:far', [-170, -170, 170, 170], (P) => {
  P.detail(ell(0, 0, 168, 168), rad(0, 0, 168, [[0, rgba('#fff6d0', 0.95)], [0.2, rgba('#ffe8b4', 0.5)], [0.55, rgba('#ffd8c0', 0.2)], [1, rgba('#ffd0c8', 0)]]));
  P.detail(ell(0, 0, 20, 20), rad(-4, -4, 28, [[0, '#ffffff'], [0.7, '#fffae0'], [1, '#ffeebc']]));
}, NONE);

// ---------- the clouds ----------
const HEAPS = [
  [150, 96, [-0.42, 0.7, 0.3], [0.1, 1, 0.32], [0.56, 0.5, 0.3]],
  [112, 58, [-0.36, 1, 0.34], [0.36, 0.66, 0.34]],
  [176, 70, [-0.6, 0.6, 0.26], [-0.12, 0.8, 0.3], [0.4, 1, 0.3]],
];
const heap = (k, n) => piece(`ll:heap:${k}:${n}:far`, [-HEAPS[k][0] * 1.3, -HEAPS[k][1] * 1.24, HEAPS[k][0] * 1.3, 16], (P) => {
  if (n) cloudTower(P, HEAPS[k], k + 5, { tones: ['#8c94dc', '#7078c4', '#5860ac', '#484c98'], shade: '50,48,120', light: '196,204,255', thin: 0.42, dark: 0.2, lit: 0.34 });
  else cloudTower(P, HEAPS[k], k + 5, { tones: ['#fffaf2', '#fff0ea', '#fcd6dc', '#e6cef0'], shade: '190,150,214', light: '255,248,230', thin: 0.42, dark: 0.15, lit: 0.55 });
}, NONE);
// a long wisp, high up
const wisp = (k) => piece(`ll:wisp:${k}:far`, [-130, -16, 130, 16], (P) => {
  for (const [x, y, w, t] of [[-20, 0, 92, 4.4], [38, -5, 62, 3], [-56, 6, 48, 2.4]]) P.detail(poly(ribbon(cr([[x - w, y + 2], [x - w * 0.3, y - 1.5 - k], [x + w * 0.4, y + 1], [x + w, y - 2]], false, 8), (u) => t * Math.sin(Math.PI * u) ** 0.8, { n: 10 })), rgba('#fffaf6', 0.8), { blur: 1.6 });
}, NONE);

// ---------- the sea rocks ----------
// A company of them: [x, half as wide, how tall]. Each rises straight out of the water, its foot worn in by it, its head
// soft with trees that have got down its sides wherever they could hold on. (0, 0) the middle of the waterline.
const ROCKS = [
  [[-62, 17, 46], [34, 19, 62], [-16, 31, 106], [64, 12, 26]],
  [[-40, 24, 68], [18, 15, 42], [52, 20, 84]],
  [[-58, 13, 30], [58, 26, 72], [2, 36, 58]],
  [[-48, 18, 78], [-8, 22, 46], [40, 28, 96], [76, 11, 30]],
];
// where the houses on stilts stand, per company
const HUTS = [[[-39, 0], [-92, 1]], [[-8, 0], [84, 1], [-76, 0]], [[-33, 1], [98, 0]], [[12, 1], [-78, 0]]];
const stackOf = (x, w, h, v) => {
  const j = (k) => 0.86 + 0.28 * hash(v * 3.1 + k);
  return smooth([[x - w * 0.8, 2], [x - w * 0.84 * j(1), -5], [x - w * j(2), -h * 0.2], [x - w * 0.9 * j(3), -h * 0.52], [x - w * 0.8 * j(4), -h * 0.82], [x - w * 0.34, -h * 0.98], [x + w * 0.24, -h], [x + w * 0.74 * j(5), -h * 0.84], [x + w * 0.88 * j(6), -h * 0.5], [x + w * j(7), -h * 0.2], [x + w * 0.84 * j(8), -5], [x + w * 0.8, 2]], 6);
};
const rocks = (k, n, far) => piece(`ll:rocks:${k}:${n}:${far ? 1 : 0}:far`, [-124, -134, 124, 4], (P) => {
  const C = far ? ['#f0daf0', '#d0c0ea', '#c0b0e2'] : ['#fbe0e4', '#cdb8e8', '#a89ad8'];
  const G = far ? ['#d8eee0', '#b8dcd8', '#a8c4dc'] : ['#d4f2c8', '#98d8bc', '#78b4c0'];
  ROCKS[k].forEach(([x, w, h], i) => {
    const v = k * 5 + i;
    const s = stackOf(x, w, h, v);
    P.detail(s, lin(x + w, 0, x - w, 0, [[0, C[0]], [0.42, C[1]], [1, C[2]]]));
    // it has come apart down its length: soft clefts, a lit face beside each
    for (let j = 0; j < 4; j++) {
      const cx = x - w * 0.62 + w * 1.3 * ((j + 0.5 * hash(v + j)) / 3.4);
      const d = 0.2 + 0.4 * hash(v * 2 + j);
      P.detail(poly(ribbon(cr([[cx, -h * 0.92], [cx + w * 0.07, -h * d - h * 0.2], [cx - w * 0.04, -h * d * 0.5]], false, 6), (u) => w * 0.13 * Math.sin(Math.PI * (0.1 + 0.85 * u)), { n: 6 })), rgba('#8878c4', far ? 0.16 : 0.3), { clip: s, blur: w * 0.05 });
      P.detail(poly(ribbon(cr([[cx + w * 0.17, -h * 0.9], [cx + w * 0.24, -h * d - h * 0.16], [cx + w * 0.12, -h * d * 0.6]], false, 6), (u) => w * 0.09 * Math.sin(Math.PI * (0.1 + 0.85 * u)), { n: 6 })), rgba('#fff4ea', far ? 0.3 : 0.5), { clip: s, blur: w * 0.05 });
    }
    P.detail(rect(x - w * 1.3, -h * 0.34, w * 2.6, h * 0.4), lin(0, -h * 0.34, 0, 2, [[0, rgba('#ffe4d8', 0)], [1, rgba('#ffe4d8', 0.7)]]), { clip: s });
    P.detail(rect(x - w * 1.3, -2.6, w * 2.6, 5), rgba('#8c7cc4', 0.4), { clip: s });
    // green wherever it could hold on: over the shoulders and down the clefts, thinning as it goes
    for (let j = 0; j < 16; j++) {
      const d = 0.04 + hash(v * 1.7 + j) ** 3;
      const e = (hash(v * 2.9 + j * 3) - 0.5) * 2;
      const r = w * (0.26 - 0.17 * d) * (0.8 + 0.4 * hash(j));
      P.detail(ell(x + e * w * 0.95, -h * (0.97 - 0.5 * d), r * 1.1, r * 0.8), lin(0, -h * (0.97 - 0.5 * d) - r, 0, -h * (0.97 - 0.5 * d) + r, [[0, G[0]], [1, G[2]]]), { clip: s });
    }
    crown(P, x, -h * 0.965, w * 0.6, w * 0.07 + 1, 17, w * 0.17, G, v, { gloss: 0.3 });
    // one tree that stands up out of it, bent by a wind there used to be
    if (w > 16) {
      const tx = x + w * (v % 2 ? 0.3 : -0.26);
      P.stroke(cr([[tx, -h * 0.98], [tx + 2, -h - w * 0.2], [tx + 5, -h - w * 0.36]], false, 4), '#a88cbc', 1.5);
      for (const [dx, dy, k] of [[5, -0.4, 0.3], [-1, -0.3, 0.2], [10, -0.32, 0.2]]) P.detail(ell(tx + dx, -h + w * dy, w * k, w * k * 0.42), lin(0, -h + w * (dy - k * 0.4), 0, -h + w * (dy + k * 0.4), [[0, G[0]], [1, G[1]]]));
    }
  });
  if (!far) for (const [i, [x, t]] of HUTS[k].entries()) hut(P, x, t, k * 3 + i);
  air(P, [-124, -134, 124, 4], far ? 0.34 : 0.1, far ? 0.5 : 0.26);
  dusk(P, n, [-124, -134, 124, 4], far ? 0.7 : 0.66);
}, NONE);
// a house on stilts over the water, a lantern at its door
function hut(P, x, side, v) {
  for (const q of [-8, -2, 4, 10]) P.detail(rect(x + q - 0.8, -7, 1.6, 9), '#9c80b4');
  P.detail(soft(x - 12, -8, 26, 2.6, 1.2), '#e0b8bc');
  house(P, x, -9.6, 15, ['#f0948c', '#8ca8e4', '#f4b47c', '#b494dc'][v % 4], side);
  P.detail(ell(x + 11, -11, 2.2, 2.6), '#ffc070');
}

// ---------- the paper fish on their way home ----------
// Each rides a little boat by itself; the tide knows the way. (0, 0) the middle of the waterline.
const KIND = ['koi', 'turtle', 'whale', 'jelly'];
const HULL = [['#f8b48c', '#c8708c'], ['#8cd0d4', '#6484c0'], ['#f8d08c', '#d08878'], ['#d0b0f0', '#8c74c4']];
const lamp = (C, x, y, r) => rad(x, y, r, [[0, '#fffdf0'], [0.34, mixHex(C[0], C[1], 0.4)], [0.72, C[1]], [1, mixHex(C[1], C[2], 0.7)]]);
const dotEye = (P, x, y, r) => {
  P.detail(ell(x, y, r, r * 1.08), '#54407c');
  P.detail(ell(x - r * 0.3, y - r * 0.36, r * 0.36, r * 0.36), '#ffffff');
};
const boat = (v, n) => piece(`ll:fleet:${v}:${n}:mid`, [-60, -74, 60, 9], (P) => {
  const H = HULL[v % 4];
  // two bent canes hold it up
  for (const s of [-1, 1]) P.stroke(cr([[s * 18, -5], [s * 13, -16], [s * 6, -24]], false, 5), '#dcae7c', 2.2);
  const ribs = (s, L, c) => L.forEach((l) => {
    P.stroke(cr(l, false, 6), rgba(c, 0.34), 1.3, { clip: s });
    P.stroke(cr(l, false, 6).map(([x, y]) => [x + 1.1, y + 0.5]), rgba('#ffffff', 0.5), 1, { clip: s });
  });
  if (v % 4 === 0) {
    // a carp, jumping
    const C = DYE.red;
    P.add(smooth([[26, -33], [34, -42], [46, -48], [45, -36], [51, -24], [38, -25], [28, -27]], 5), lin(26, 0, 50, 0, [[0, C[0]], [1, C[2]]]), true);
    P.add(smooth([[-8, -54], [4, -66], [16, -62], [12, -50]], 5), lin(0, -66, 0, -50, [[0, C[2]], [1, C[1]]]), true);
    const s = P.add(smooth([[-40, -33], [-32, -46], [-12, -54], [10, -52], [26, -40], [30, -30], [20, -27], [0, -25], [-22, -22], [-37, -25]], 7), lamp(C, -8, -36, 46), true);
    P.detail(poly(cr([[-20, -56], [-2, -50], [6, -40], [18, -38], [26, -44], [10, -58]], true, 5)), rgba(C[2], 0.75), { clip: s, blur: 0.8 });
    ribs(s, [[[-14, -54], [-9, -38], [-14, -22]], [[2, -54], [7, -40], [3, -24]], [[17, -50], [20, -38], [16, -26]]], C[3]);
    dotEye(P, -30, -35, 2.8);
    P.detail(ell(-25, -30, 3.4, 2), rgba(C[2], 0.5), { clip: s, blur: 0.6 });
    P.add(smooth([[-12, -28], [0, -27], [4, -16], [-8, -18]], 5), C[1], true);
  } else if (v % 4 === 1) {
    const C = DYE.teal;
    for (const [x, y, rx, a] of [[-22, -22, 13, -0.5], [20, -20, 11, 0.6], [-28, -44, 10, 0.5]]) P.add(ell(x, y, rx, 5.4, a), lin(x - 10, 0, x + 10, 0, [[0, C[0]], [1, C[1]]]), true);
    const h = P.add(ell(-36, -36, 10.4, 8.6), lamp(C, -37, -36, 13), true);
    dotEye(P, -39.6, -37, 2.5);
    P.detail(ell(-36, -32, 3, 1.7), rgba('#ff9c9c', 0.6), { clip: h });
    const s = P.add(smooth([[-30, -26], [-26, -44], [-8, -56], [14, -54], [30, -38], [32, -26], [8, -20], [-18, -21]], 7), lamp(DYE.gold, 0, -34, 40), true);
    for (const [x, y, r] of [[-12, -42, 8], [4, -48, 8], [2, -33, 8.6], [18, -40, 7.6], [-16, -29, 7], [17, -27, 7]]) P.detail(poly(cr(Array.from({ length: 6 }, (_, j) => [x + Math.cos(j * 1.047) * r, y + Math.sin(j * 1.047) * r * 0.8]), true, 2)), rgba(C[2], 0.42), { clip: s });
    P.stroke(cr([[-30, -25], [-18, -20], [8, -19], [32, -25]], false, 6), rgba('#ffffff', 0.7), 2, { clip: s });
  } else if (v % 4 === 2) {
    const C = DYE.indigo;
    P.add(smooth([[26, -34], [36, -44], [34, -56], [42, -52], [47, -56], [54, -50], [48, -42], [38, -28]], 5), lin(26, -30, 50, -54, [[0, C[1]], [1, C[2]]]), true);
    const s = P.add(smooth([[-40, -32], [-38, -48], [-20, -58], [6, -54], [26, -40], [37, -31], [24, -22], [-4, -18], [-30, -20]], 7), lamp(C, -10, -36, 48), true);
    P.detail(poly(cr([[-44, -28], [-18, -28], [10, -24], [34, -28], [20, -14], [-30, -12]], true, 6)), rgba('#fffdf0', 0.85), { clip: s, blur: 0.8 });
    for (let j = 0; j < 4; j++) P.stroke(cr([[-34 + j * 4, -25 + j * 2], [-14, -24 + j * 2.2], [8, -24 + j * 2]], false, 5), rgba(C[2], 0.3), 1, { clip: s });
    ribs(s, [[[-16, -58], [-10, -42], [-14, -28]], [[4, -56], [9, -40], [4, -26]]], C[3]);
    dotEye(P, -29, -33, 2.6);
    P.add(smooth([[-6, -26], [6, -24], [10, -14], [-2, -16]], 5), C[1], true);
    for (const s2 of [-1, 1]) P.stroke(cr([[-18, -58], [-18 + s2 * 2, -66], [-18 + s2 * 8, -68]], false, 5), '#c8ecff', 2.2);
  } else {
    const C = DYE.violet;
    for (let j = 0; j < 5; j++) P.stroke(cr([[-18 + j * 9, -32], [-21 + j * 10, -22], [-16 + j * 8, -12]], false, 5), j % 2 ? '#ffc4d8' : '#dcc4f8', 2.6);
    const s = P.add(smooth([[-29, -32], [-28, -50], [-13, -64], [13, -64], [28, -50], [29, -32], [20, -29], [10, -32], [0, -28], [-10, -32], [-20, -29]], 6), lamp(C, 0, -42, 38), true);
    P.detail(ell(0, -30, 32, 7), rgba('#ff9cc0', 0.5), { clip: s, blur: 2 });
    ribs(s, [[[-20, -30], [-18, -50], [-4, -66]], [[0, -28], [0, -46], [0, -66]], [[20, -30], [18, -50], [4, -66]]], C[3]);
    for (const [x, y] of [[-15, -51], [0, -56], [15, -51]]) P.detail(ell(x, y, 3.6, 3), rgba('#ffffff', 0.85), { clip: s });
  }
  const b = P.add(poly(cr([[-46, -14], [-34, -7], [0, -5], [34, -7], [46, -14], [36, 1], [0, 3], [-36, 1]], true, 5)), lin(0, -13, 0, 3, [[0, H[0]], [1, H[1]]]), true);
  P.stroke(cr([[-44, -12], [-34, -6], [0, -4], [34, -6], [44, -12]], false, 6), rgba('#fff4dc', 0.9), 1.8, { clip: b });
  air(P, [-60, -74, 60, 9], 0.24, 0.3);
  if (n) P.detail(rect(-60, -16, 120, 26), rgba('#343c8c', 0.55), { comp: 'source-atop' });
}, THIN);
const GLOW = ['#ffa878', '#ffd888', '#90ccff', '#d0a8ff'];

// ---------- the strings of lanterns ----------
// Poles the boats steer by, a rope from each to the next, a lantern hung in the middle of every rope.
const LINE = { w: 198, poles: [0, 64, 132, 198] };
const poleTop = (n, k) => -42 - 12 * hash(n * 3 + k);
const lampAt = (n, k) => [(LINE.poles[k] + LINE.poles[k + 1]) / 2, (poleTop(n, k) + poleTop(n, k + 1)) / 2 + 14];
const poles = (v, n) => piece(`ll:poles:${v}:${n}:mid`, [-8, -66, LINE.w + 8, 4], (P) => {
  LINE.poles.forEach((x, k) => {
    const y = poleTop(v, k);
    P.detail(poly(ribbon(cr([[x, 3], [x + 1.4, y * 0.5], [x, y]], false, 5), () => 2.6, { n: 1 })), lin(x - 3, 0, x + 3, 0, [[0, '#b49cd8'], [0.6, '#f0d0dc'], [1, '#fff0e8']]));
    P.detail(ell(x, y - 1, 3.6, 3), '#ffd0a0');
    P.detail(rect(x - 4, -4, 8, 8), rgba('#8c84c8', 0.5), { comp: 'source-atop' });
    if (k < 3) {
      const [mx, my] = lampAt(v, k);
      P.stroke(cr([[x, y + 3], [mx, my], [LINE.poles[k + 1], poleTop(v, k + 1) + 3]], false, 8), '#c0a0d0', 1.5);
    }
  });
  dusk(P, n, [-8, -66, LINE.w + 8, 4]);
}, NONE);
const farlamp = (k) => piece(`ll:farlamp:${k}:mid`, [-12, -3, 12, 21], (P) => {
  const C = DYE[['gold', 'rose', 'teal', 'red', 'violet'][k % 5]];
  P.stroke([[0, -2], [0, 3]], '#b898cc', 1.4);
  const b = P.add(ell(0, 10, 8.4, 7.8), rad(0, 11, 12, [[0, '#fffdf0'], [0.4, C[0]], [1, C[1]]]), true);
  for (const y of [6.6, 10, 13.4]) P.stroke(cr([[-9, y - 0.8], [0, y + 1], [9, y - 0.8]], false, 4), rgba(C[2], 0.5), 0.9, { clip: b });
  P.detail(soft(-3.4, 1.6, 6.8, 2, 1), C[3]);
}, THIN);

const STARS = Array.from({ length: 90 }, (_, k) => [hash(k * 1.3), hash(k * 2.9), 0.5 + 0.9 * hash(k * 4.7), hash(k * 7.7) * TAU]);
const FLEET = [[0.08, 0], [0.3, 1], [0.49, 2], [0.7, 3], [0.89, 0]];

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, sx = 1, sy = sx) => {
    ctx.save();
    ctx.translate(x, y);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    both(ctx, pc);
    ctx.restore();
  };
  // a thing and its night side, one showing through the other as it gets dark
  const put2 = (pc, x, y, sx = 1, sy = sx) => {
    if (night < 0.99) put(pc(0), x, y, sx, sy);
    if (night > 0.01) {
      ctx.save();
      ctx.globalAlpha *= night;
      put(pc(1), x, y, sx, sy);
      ctx.restore();
    }
  };
  // something on the water and its picture in it
  const twice = (pc, x, y, s = 1, a = 0.5, dx = 0) => {
    ctx.save();
    ctx.globalAlpha *= a;
    put2(pc, x + dx, y, s, -s * 0.86);
    ctx.restore();
    put2(pc, x, y, s);
  };
  const W = Math.ceil(width);
  const HZ = height * 0.36 + rise * F[1];
  const hz = Math.ceil(HZ);
  put(sky(W, 190), 0, 0, 1, hz / 190);
  // the water goes on past the bottom of the view, however high you are
  put(sea(W, 260), 0, hz, 1, Math.max(0.2, (height - hz + 4) / 260));
  const sx = width * 0.67 - cam.x * F[0];
  const sy = HZ - 30;
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, HZ);
    ctx.clip();
    put(sun(), sx, sy);
    ctx.restore();
    ctx.restore();
  }
  // high wisps, hardly moving
  const drift = phase(map, 'lagoon:clouds', time, 0.5 + 8 * wind);
  const span = width + 320;
  const round = (x, m = span) => (((x % m) + m) % m) - 160;
  for (let k = 0; k < 4; k++) {
    const x = round(k * 251 + drift * (0.6 + 0.3 * hash(k)) - cam.x * F[0] * 2);
    const up = 78 + 40 * hash(k * 1.7);
    ctx.save();
    ctx.globalAlpha *= (1 - 0.9 * night) * 0.8;
    put(wisp(k % 2), x, HZ - up, 0.8 + 0.4 * hash(k * 3));
    ctx.globalAlpha *= 0.4;
    put(wisp(k % 2), x, HZ + up * 0.7, 0.8 + 0.4 * hash(k * 3), -0.7);
    ctx.restore();
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    for (const [u, c, a] of [[0, '24,28,96', 0.86], [0.3, '44,44,124', 0.74], [0.4, '70,62,146', 0.62], [0.6, '34,40,116', 0.74], [1, '22,30,96', 0.84]]) g.addColorStop(u, `rgba(${c},${a * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      const a = night * (0.4 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.1 + p)));
      const [x, y] = [u * width, v * (HZ - 14)];
      ctx.fillStyle = `rgba(255,250,228,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      // every star twice
      if (v > 0.3) {
        ctx.fillStyle = `rgba(220,232,255,${a * 0.6})`;
        ctx.fillRect(x - 1 + Math.sin(time * 1.3 + p) * 0.8, HZ + (HZ - y) * 0.8, 2 + r, 1);
      }
    }
    const mx = width * 0.3;
    const my = Math.max(34, HZ - 92);
    glow(ctx, mx, my, 70, '#c8d4ff', 0.6 * night);
    ctx.fillStyle = `rgba(255,252,236,${night})`;
    ctx.beginPath();
    ctx.arc(mx, my, 16, 0, TAU);
    ctx.fill();
    for (const [dx, dy, r] of [[-5, 3, 3.4], [5, -4, 2.4], [2, 7, 2]]) {
      ctx.fillStyle = `rgba(226,222,236,${0.8 * night})`;
      ctx.beginPath();
      ctx.arc(mx + dx, my + dy, r, 0, TAU);
      ctx.fill();
    }
    map.skyLights = [{ x: mx, y: my, r: 16, hole: 1.15, glow: false }];
  } else map.skyLights = null;
  // the great clouds, standing on the sea where the wind left them
  const cw = width + 620;
  for (let k = 0; k < 4; k++) {
    const x = ((((k * 331 + 120 + drift * 0.4 - cam.x * F[0] * 2.4) % cw) + cw) % cw) - 310;
    const s = 0.86 + 0.34 * hash(k * 4.3);
    ctx.save();
    ctx.globalAlpha *= 0.5;
    put2((n) => heap(k % 3, n), x, HZ - 1, s, -s * 0.8);
    ctx.restore();
    put2((n) => heap(k % 3, n), x, HZ + 1, s);
  }
  const lamps = clamp(night * 1.4, 0, 1);
  // the sea rocks: a far company, faint, and a nearer one with houses at its feet
  for (const [far, n, f] of [[1, 6, F[1] * 0.55], [0, 5, F[1]]]) {
    const iw = L.WIDTH * f + width + 160;
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.2 + 0.4 * hash(k * 5.1 + far)) / n) * iw - 40 - cam.x * f;
      if (x < -140 || x > width + 140) continue;
      const v = (k * 3 + far) % 4;
      const s = far ? 0.52 + 0.16 * hash(k * 2.2) : 0.82 + 0.22 * hash(k * 2.9);
      const y = HZ + (far ? 1 : 4);
      twice((q) => rocks(v, q, far), x, y, s, far ? 0.4 : 0.5, Math.sin(time * 0.7 + k) * 0.6);
      if (far) continue;
      HUTS[v].forEach(([h], j) => {
        const on = 0.2 + 0.8 * clamp(lamps * 5 - hash(k * 3 + j) * 4, 0, 1);
        glow(ctx, x + (h + 4) * s, y - 14 * s, 12, '#ffc868', 0.8 * on);
        glow(ctx, x + (h + 11) * s, y - 11 * s, 9, '#ffb060', 0.9 * on);
        glow(ctx, x + (h + 6) * s + Math.sin(time * 1.6 + j) * 0.8, y + 11, 6, '#ffb860', 0.6 * on, 11);
      });
    }
  }
  // the sun's road across the water, or the moon's
  const glitter = phase(map, 'lagoon:glitter', time, 0.9 + wind);
  for (let k = 0; k < 22; k++) {
    const y = HZ + 3 + k * k * 0.21 + k * 1.6;
    const w = (9 + k * 1.6) * (0.6 + 0.4 * Math.sin(glitter + k * 1.7));
    const dx = Math.sin(time * 0.6 + k * 2.1) * (1 + k * 0.22) * (1 + 2 * wind);
    for (const [x, c, a] of [[sx, '255,250,224', 1 - night], [width * 0.3, '236,240,255', night]]) {
      if (a < 0.02) continue;
      ctx.fillStyle = `rgba(${c},${(0.8 - k * 0.032) * a})`;
      ctx.beginPath();
      ctx.ellipse(x + dx, y, w, 0.8 + k * 0.05, 0, 0, TAU);
      ctx.fill();
    }
  }
  // long slow gleams, far out, where the sea turns over in its sleep
  const slide = phase(map, 'lagoon:gleam', time, 2 + 9 * wind);
  for (let k = 0; k < 15; k++) {
    const v = hash(k * 3.3);
    const y = HZ + 26 + v * v * (height - HZ);
    if (y > height) continue;
    const x = ((((hash(k * 8.1) * (width + 200) + slide * (0.4 + v) - cam.x * (0.06 + 0.2 * v)) % (width + 200)) + width + 200) % (width + 200)) - 100;
    const a = Math.sin(time * 0.35 + k * 1.9);
    if (a < 0.05) continue;
    ctx.fillStyle = `rgba(255,244,236,${a * (0.34 - 0.14 * night)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, (20 + 40 * v) * (0.6 + 0.4 * a), 0.7 + 0.8 * v, 0, 0, TAU);
    ctx.fill();
  }
  // a mist lies along the far water
  const mist = ctx.createLinearGradient(0, HZ - 14, 0, HZ + 18);
  mist.addColorStop(0, 'rgba(255,238,228,0)');
  mist.addColorStop(0.5, `rgba(255,238,228,${0.46 * (1 - 0.8 * night)})`);
  mist.addColorStop(1, 'rgba(255,238,228,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, HZ - 14, width, 32);
  // the paper fish, going home on their own
  const fy = HZ + 24 + rise * (F[2] - F[1]) * 0.4;
  const fw = L.WIDTH * F[2] + width + 200;
  const row = phase(map, 'lagoon:fleet', time, 3.4);
  FLEET.forEach(([u, n], k) => {
    const x = ((((u * fw - row * (0.8 + 0.2 * (k % 2))) % fw) + fw) % fw) - 100 - cam.x * F[2];
    if (x < -80 || x > width + 80) return;
    const y = fy + (k % 2) * 12;
    const b = Math.sin(time * 0.9 + k * 2) * 0.8;
    const s = 0.8 + (k % 2) * 0.16;
    glow(ctx, x, y - 34 * s, 56 * s, GLOW[n], 0.2 + 0.5 * lamps);
    twice((q) => boat(n, q), x, y + b, s, 0.46);
    glow(ctx, x - 4 * s, y - 36 * s, 26 * s, '#fff4d0', 0.16 + 0.4 * lamps);
    glow(ctx, x + Math.sin(time * 1.4 + k), y + 26 * s, 18 * s, GLOW[n], 0.12 + 0.5 * lamps, 30 * s);
    // the crease it leaves behind it
    for (const q of [0, 1]) {
      ctx.strokeStyle = `rgba(255,255,255,${0.6 - 0.25 * q})`;
      ctx.lineWidth = 1.3 - 0.4 * q;
      ctx.beginPath();
      ctx.moveTo(x + (34 + 10 * q) * s, y + 2 + 2 * q);
      ctx.quadraticCurveTo(x + (60 + 10 * q) * s, y + 4 + 2 * q, x + (84 + 22 * q + 5 * Math.sin(time + k)) * s, y + 3 + 3 * q);
      ctx.stroke();
    }
  });
  // the strings of lanterns they steer by
  const ty = HZ + 62 + rise * (F[3] - F[1]) * 0.5;
  const tw = L.WIDTH * F[3] + width;
  for (let k = 0; k < Math.ceil(tw / 430); k++) {
    const x = k * 430 + 90 * hash(k * 3.1) - cam.x * F[3];
    if (x < -LINE.w - 20 || x > width + 20) continue;
    const y = ty + 10 * (k % 2);
    const v = k % 4;
    twice((q) => poles(v, q), x, y, 1, 0.36, Math.sin(time * 0.9 + k) * 0.8);
    for (let j = 0; j < 3; j++) {
      const [px, py] = lampAt(v, j);
      const sw = Math.sin(time * 1.1 + k * 2 + j) * (0.07 + 0.2 * wind);
      ctx.save();
      ctx.translate(x + px, y + py + 1);
      ctx.rotate(sw);
      both(ctx, farlamp(k + j));
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= 0.34;
      put(farlamp(k + j), x + px + Math.sin(time * 1.5 + j) * 1.2, y - py * 0.86, 1, -0.86);
      ctx.restore();
      glow(ctx, x + px, y + py + 11, 24, '#ffd080', 0.26 + 0.6 * lamps);
      glow(ctx, x + px + Math.sin(time * 1.5 + j) * 1.6, y - py * 0.86 - 9, 12, '#ffc870', 0.16 + 0.5 * lamps, 20);
    }
  }
}
