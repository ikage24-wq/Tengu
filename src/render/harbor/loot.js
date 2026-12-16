// The small things: what's in the net that nobody has stolen, what you see through a port before the curtain goes across, the
// signal flags, the fleet's own colours, a famous crown, a hook after a doubloon. Small is no excuse: each is
// modelled like the big things are, one light from the upper left, edges in its own colour. And nobody is ever made up here:
// a person in a picture or a window is one of the game's own, drawn by the game (drawHero), or there is no person (2026-12-16).
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, OWN } from '../bossart/kit.js';
import { TAR, PAINTS, BRASS, RAW, VIOLET, rect, soft, smooth, daisy } from './paint.js';

const gild = (x0, y0, x1, y1) => lin(x0, y0, x1, y1, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[2]]]);
const enam = (C, x0, y0, x1, y1) => lin(x0, y0, x1, y1, [[0, C[0]], [0.38, C[1]], [1, C[2]]]);
const tube = (P, pts, w, fill, o = {}) => P.add(poly(ribbon(pts, typeof w === 'function' ? w : () => w, { n: 8 })), fill, true, { lw: 1.4, ...o });

// ---------- the net ----------
export const SITTER = { w: 27, h: 29 };
export const loot = (n) => piece(`hb:loot:${n}`, [-26, -28, 26, 24], (P) => {
  if (n === 0) {
    // a palm from somebody's front room, still in its pot
    const leaf = (a, l, C) => {
      const tip = [Math.cos(a) * l, -2 + Math.sin(a) * l + l * 0.22];
      const mid = [Math.cos(a) * l * 0.5, -2 + Math.sin(a) * l * 0.72];
      const b = P.add(poly(ribbon(cr([[0, 0], mid, tip], false, 7), (u) => 1 + 7.4 * Math.sin(Math.PI * u ** 0.8) ** 0.9 * (1 - 0.3 * u), { n: 9 })), enam(C, mid[0] - 5, mid[1] - 6, mid[0] + 5, mid[1] + 7), true, { lw: 1.4 });
      P.stroke(cr([[0, 0], mid, [lerp(mid[0], tip[0], 0.8), lerp(mid[1], tip[1], 0.8)]], false, 6), rgba(C[0], 0.75), 1, { clip: b });
    };
    const G = ['#c8f0b0', '#84d094', '#4ca88c'];
    const E = ['#a4dca4', '#60b48c', '#3c8c80'];
    for (const [a, l, C] of [[-2.75, 21, E], [-0.4, 21, E], [-2.2, 24, G], [-0.95, 24, G], [-1.5, 20, E], [-2.95, 15, G], [-0.2, 15, G]]) leaf(a, l, C);
    const p = P.add(smooth([[-9, 1], [9, 1], [7.4, 12], [5, 18], [-5, 18], [-7.4, 12]], 6), enam(PAINTS.coral, -9, 0, 9, 16), true, { lw: 1.6 });
    P.detail(poly(cr([[-12, 7], [0, 9], [12, 7], [12, 11], [0, 13], [-12, 11]], true, 4)), PAINTS.cream[1], { clip: p });
    P.add(soft(-10.4, -1.6, 20.8, 4.6, 2), enam(PAINTS.coral, -10, -2, 10, 3), true, { lw: 1.4 });
  } else if (n === 1) {
    // somebody's best chair: velvet, buttons, gilt legs
    const legs = [[-9, 8, -1], [9, 8, 1]];
    for (const [x, y, s] of legs) tube(P, [[x, y], [x + s * 3.4, y + 5], [x + s * 0.4, y + 9], [x + s * 3.6, y + 13]], (u) => 4.4 - 2 * u, gild(x - 3, y, x + 3, y + 12));
    const b = P.add(smooth([[-11, 4], [-13, -8], [-11, -19], [-5, -22], [0, -25], [5, -22], [11, -19], [13, -8], [11, 4]], 7), gild(-12, -24, 12, 4), true, { lw: 1.6 });
    const v = P.add(smooth([[-8.4, 4], [-10, -8], [-8.4, -16.4], [0, -20], [8.4, -16.4], [10, -8], [8.4, 4]], 7), rad(-3, -12, 20, [[0, PAINTS.pink[1]], [0.5, PAINTS.pink[2]], [1, PAINTS.pink[3]]]), true, { lw: 1.1 });
    for (const [x, y] of [[0, -13], [-5, -7.6], [5, -7.6], [0, -2.4]]) { P.detail(ell(x, y, 1.3, 1.2), PAINTS.pink[0]); for (const [dx, dy] of [[-4, 3], [4, 3]]) P.stroke([[x, y], [x + dx, y + dy]], rgba(PAINTS.pink[4], 0.3), 0.9, { clip: v }); }
    P.add(smooth([[-14, 4], [-9, 0.6], [0, -0.4], [9, 0.6], [14, 4], [13, 9], [0, 11], [-13, 9]], 7), enam(PAINTS.pink, 0, -1, 0, 12), true, { lw: 1.5 });
    P.stroke(cr([[-12, 8.6], [0, 10], [12, 8.6]], false, 6), BRASS[1], 1.6);
    void b;
  } else if (n === 2) {
    // the frame of a portrait. Who's in it is drawn by the game itself (index.js), never made up here
    const W = SITTER.w / 2;
    const H = SITTER.h / 2;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.add(ell(x * (W + 3.6), y * (H + 3.6), 4, 4), gild(x * W - 4, y * H - 4, x * W + 8, y * H + 8), true, { lw: 1.4 });
    for (const y of [-1, 1]) P.add(smooth([[-7, y * (H + 4)], [-3.4, y * (H + 8)], [0, y * (H + 9)], [3.4, y * (H + 8)], [7, y * (H + 4)]], 5), gild(-6, y * H - 8, 6, y * H + 8), true, { lw: 1.4 });
    P.add(soft(-W - 5, -H - 5, SITTER.w + 10, SITTER.h + 10, 3), gild(-W, -H, W, H), true, { lw: 1.6 });
    P.stroke([[-W - 2.6, H + 2], [-W - 2.6, -H - 2.6], [W + 2, -H - 2.6]], rgba('#ffffff', 0.6), 1.2);
    P.add(soft(-W, -H, SITTER.w, SITTER.h, 1.4), rad(-3, -5, 24, [[0, '#b4d4dc'], [1, '#6c80b4']]), true, { lw: 1.3 });
  } else if (n === 3) {
    // a gramophone, its horn fluted like a flower
    P.add(soft(-13, 8, 24, 10, 2.4), lin(0, 8, 0, 18, [[0, RAW[0]], [0.4, RAW[1]], [1, RAW[2]]]), true, { lw: 1.5 });
    P.stroke([[-10, 15], [8, 15]], rgba(RAW[3], 0.45), 1);
    P.add(ell(-1, 7.4, 10.4, 2.6), '#5a4a78', true, { lw: 1.2 });
    P.detail(ell(-1, 7.2, 3, 0.9), PAINTS.coral[1]);
    tube(P, [[9, 13], [13.6, 13], [13.6, 9.4]], 1.8, gild(8, 8, 14, 14), { lw: 1.1 });
    tube(P, [[1, 7], [8, 4], [8.4, -3], [4, -7]], (u) => 2.6 + 2.4 * u, gild(0, -8, 10, 6));
    const N = 8;
    const rim = [];
    const [ox, oy] = [-4, -14];
    const q = (a, r) => [ox + Math.cos(a) * 13.4 * r * 0.8 + Math.sin(a) * 3 * r, oy + Math.sin(a) * 10.8 * r - Math.cos(a) * 2.6 * r];
    for (let k = 0; k < N * 6; k++) { const a = (k / (N * 6)) * TAU; rim.push(q(a, 0.94 + 0.1 * Math.abs(Math.sin((a * N) / 2)))); }
    P.add(poly([[6.4, -3.6], q(0.5, 0.9), q(-0.7, 0.9), [3, -8.4]]), gild(-6, -20, 8, -4), true, { lw: 1.4 });
    const bell = P.add(poly(rim), rad(ox + 2.4, oy + 2, 14, [[0, '#8c4a58'], [0.3, BRASS[2]], [0.75, BRASS[1]], [1, BRASS[0]]]), true, { lw: 1.6 });
    for (let k = 0; k < N; k++) P.stroke(cr([[ox + 2, oy + 1.6], q((k / N) * TAU, 0.55), q((k / N) * TAU, 0.98)], false, 4), rgba(BRASS[3], 0.45), 1, { clip: bell });
  } else if (n === 4) {
    // a signpost, pointing both ways at once
    tube(P, [[0, 20], [0.8, 0], [0, -22]], 4.6, lin(-3, 0, 3, 0, [[0, RAW[0]], [0.5, RAW[1]], [1, RAW[2]]]));
    P.add(ell(0, -23, 3.4, 3), gild(0, -26, 0, -20), true, { lw: 1.2 });
    const arm = (y, s, C, r) => {
      const f = (p) => p.map(([a, b]) => [s * a, y + b + a * r]);
      const b = P.add(poly(cr(f([[-8, -5], [4, -5.4], [14, -5], [20, 0], [14, 5], [4, 5.2], [-8, 5]]), true, 3)), enam(C, 0, y - 6, 0, y + 6), true, { lw: 1.5 });
      P.stroke(f([[-5, 0], [3, 0.4], [13, 0]]), rgba(C[4], 0.5), 1.7, { clip: b });
      P.stroke(f([[-6, -3.2], [12, -3.2]]), rgba('#ffffff', 0.7), 1, { clip: b });
    };
    arm(-13, 1, PAINTS.cream, -0.06);
    arm(-1, -1, PAINTS.mint, 0.05);
  } else {
    // a bath duck, ransom unpaid
    const Y = ['#fffbd4', '#ffe27c', '#f8bc54'];
    const body = P.add(smooth([[-14, 3], [-13, 11], [-5, 16], [7, 15.6], [15, 9], [18.6, -2], [14, -1], [9, 1.4], [3, 0.4], [-2, -1], [-9, -2]], 8), rad(-4, 2, 24, [[0, Y[0]], [0.4, Y[1]], [1, Y[2]]]), true, { lw: 1.6 });
    P.detail(smooth([[-1, 4], [8, 3], [13.6, 3], [10, 9], [2, 10]], 6), rgba('#f0a03c', 0.35), { clip: body });
    P.stroke(cr([[-1, 4], [1, 9], [8, 9.6], [13, 4]], false, 6), rgba('#d8883c', 0.65), 1.1, { clip: body });
    P.add(smooth([[-13.6, -10], [-19, -9.6], [-22, -7], [-18, -5.6], [-12.6, -5.4]], 6), enam(PAINTS.coral, 0, -10, 0, -5), true, { lw: 1.2 });
    const h = P.add(ell(-7.6, -10, 8.4, 8), rad(-10, -13, 14, [[0, Y[0]], [0.45, Y[1]], [1, Y[2]]]), true, { lw: 1.6 });
    P.add(smooth([[-8, -17], [-6, -22], [-3, -21], [-5, -17]], 4), Y[1], true, { lw: 1.2 });
    P.detail(ell(-10.8, -11.6, 1.5, 2), '#4c3454');
    P.detail(ell(-11.3, -12.5, 0.6, 0.7), '#ffffff');
    P.detail(ell(-7.4, -7.4, 2, 1.2), rgba('#ff9078', 0.5), { clip: h });
    P.detail(ell(-5, -15, 2.6, 1.2, 0.5), rgba('#ffffff', 0.85), { clip: h });
  }
}, { out: OWN });

// ---------- through a port ----------
export const berthview = (n) => piece(`hb:berth:${n}:peek`, [-10, -10, 10, 10], (P) => {
  const o = P.detail(ell(0, 0, 9.6, 9.6), rad(1, -3, 14, [[0, '#ffe9b4'], [0.5, '#f0ac74'], [1, '#9c5464']]));
  const c = { clip: o };
  const put = (path, fill) => P.add(path, fill, true, { ...c, lineClip: o, lw: 0.9 });
  const sill = () => P.detail(rect(-11, 5.4, 22, 6), lin(0, 5, 0, 10, [[0, '#b87868'], [1, '#7c4860']]), c);
  if (n === 0) {
    // a silver jug and a goblet, lately acquired
    sill();
    put(smooth([[-6.4, 5.6], [-7, 0.6], [-4.8, -2.6], [-5, -5], [-1.6, -5.6], [-1.6, -2.6], [0.4, 0.6], [-0.4, 5.6]], 6), lin(-7, 0, 1, 0, [[0, '#ffffff'], [0.5, '#d4d8f0'], [1, '#9c98c8']]));
    P.stroke(cr([[-0.8, -2.6], [2.4, -2], [1, 2.6]], false, 5), '#b4b0d8', 1.2, c);
    put(poly(cr([[3, -1.4], [3.4, 2.2], [5, 3.4], [4.8, 5], [3.4, 5.8], [8, 5.8], [6.4, 5], [6.2, 3.4], [7.8, 2.2], [8.2, -1.4]], true, 3)), gild(3, 0, 8, 0));
  } else if (n === 1) {
    // a very famous crown on a cushion
    sill();
    put(smooth([[-8, 3.6], [-6, 1.4], [0, 2.4], [6, 1.4], [8, 3.6], [6.6, 6.6], [0, 6], [-6.6, 6.6]], 6), enam(PAINTS.pink, 0, 1, 0, 7));
    put(poly(cr([[-5.4, 2.4], [-6.4, -4], [-3, -1.2], [0, -6], [3, -1.2], [6.4, -4], [5.4, 2.4], [0, 3.4]], true, 2)), gild(-5, -5, 5, 3));
    for (const [x, q] of [[-3.2, '#f4708c'], [0, '#70c0f0'], [3.2, '#f4708c']]) P.detail(ell(x, 1, 0.9, 0.9), q, c);
  } else if (n === 2) {
    // a candle in a bottle
    sill();
    P.detail(ell(0, -4, 8, 7), rad(0, -5, 8, [[0, rgba('#fffce0', 0.9)], [1, rgba('#fffce0', 0)]]), c);
    put(smooth([[-3.2, 6.4], [-3.4, 1.8], [-1.3, -0.6], [-1.2, -2], [1.2, -2], [1.3, -0.6], [3.4, 1.8], [3.2, 6.4]], 6), enam(PAINTS.mint, -3, 0, 4, 2));
    put(soft(-1.1, -5, 2.2, 3.6, 0.8), '#fff6e0');
    P.detail(smooth([[0, -9.6], [1.4, -6.6], [0, -5.2], [-1.4, -6.6]], 5), '#fff4a0', c);
  } else if (n === 3) {
    // a hammock, the pillow still warm
    put(smooth([[4, -0.6], [5, -4.6], [9, -5.6], [9.6, -1.4], [7, 1.4]], 6), lin(4, -5, 9, 1, [[0, '#ffffff'], [1, '#e0d4f0']]));
    put(smooth([[-10.4, -4], [-5, 1], [4.6, 1.6], [10.4, -4], [6, 5.6], [-5.6, 5.6]], 7), enam(PAINTS.sky, 0, -3, 0, 6));
    put(smooth([[-6.4, 0.4], [-2, -0.6], [3, 0.8], [3.4, 3], [2.6, 7], [-1, 6], [-4.4, 7.4], [-6, 4]], 6), enam(PAINTS.pink, 0, -1, 0, 7));
    for (const x of [-3.4, 0]) P.stroke(cr([[x - 0.6, 0.6], [x, 3.4], [x - 0.4, 6]], false, 4), '#ffffff', 0.9, c);
  } else if (n === 4) {
    // a ship in a bottle, the only one under sail
    sill();
    const b = put(smooth([[-8, 5.4], [-8.4, 0.4], [-6, -3.4], [1.4, -3.4], [4.4, -0.6], [8.8, -0.4], [8.8, 2.8], [4.4, 3], [1.4, 5.4]], 7), lin(0, -4, 0, 6, [[0, '#e8fcff'], [1, '#9cd0e4']]));
    void b;
    P.detail(poly(cr([[-7.8, 2.8], [-5, 2], [-2, 2.8], [2, 2.2], [3, 3.4], [1, 5], [-7.4, 5]], true, 4)), '#5c9cd0', c);
    put(smooth([[-6, 1], [0.4, 1], [-0.8, 3.2], [-4.8, 3.2]], 4), enam(PAINTS.coral, 0, 1, 0, 3));
    P.stroke([[-2.8, 1], [-2.8, -2.8]], '#8c6458', 0.8, c);
    put(smooth([[-2.4, -2.6], [0.6, -0.6], [-2.4, 0.4]], 4), '#ffffff');
    put(smooth([[-3.2, -2.2], [-5.4, -0.2], [-3.2, 0.4]], 4), '#fff0dc');
    put(soft(8, -1, 2.6, 4.4, 0.8), '#c89468');
    P.detail(poly(ribbon([[-6.6, -2], [-2, -2.6], [1, -2.2]], () => 0.8, { n: 4 })), '#ffffff', c);
  } else {
    // pots of pink paint, ready for next week
    sill();
    for (const [x, y, q, C] of [[-4.4, 6, 1, PAINTS.pink], [4.4, 6, 1.05, PAINTS.butter], [0, 0.8, 0.95, PAINTS.mint]]) {
      put(soft(x - 3.4 * q, y - 5 * q, 6.8 * q, 5.4 * q, 1), lin(x - 4, 0, x + 4, 0, [[0, '#ffffff'], [1, '#b8bcdc']]));
      put(ell(x, y - 5 * q, 3.4 * q, 1.2 * q), C[1]);
      P.detail(soft(x - 2.4 * q, y - 5 * q, 1.7 * q, 3 * q, 0.8), C[1], c);
    }
  }
}, { out: OWN, lw: 1 });

// ---------- flags ----------
// light falling across hanging cloth: soft pillars of it, not lines
const folds = (P, clip, xs, y0, y1, deep, w = 5) => {
  for (const [x, k] of xs) {
    P.detail(poly(ribbon([[x, y0], [x + k, (y0 + y1) / 2], [x - k * 0.4, y1]], (u) => w * (0.5 + 0.5 * u), { n: 6 })), rgba(deep, 0.3), { clip, blur: 1 });
    P.detail(poly(ribbon([[x + w * 0.75, y0], [x + k + w * 0.8, (y0 + y1) / 2], [x - k * 0.4 + w * 0.9, y1]], (u) => w * 0.6 * (0.4 + 0.6 * u), { n: 6 })), rgba('#ffffff', 0.4), { clip, blur: 0.8 });
  }
};
// a signal flag, hung by its top corners: between them they spell a message nobody sober has read
export const pennant = (n) => piece(`hb:pennant:${n}`, [-14, -5, 14, 28], (P) => {
  const a = [PAINTS.coral, PAINTS.sky, PAINTS.butter, PAINTS.mint, PAINTS.lilac][n % 5];
  const b = [PAINTS.cream, PAINTS.butter, PAINTS.pink, PAINTS.cream, PAINTS.butter][n % 5];
  const hem = [];
  for (let k = 0; k <= 12; k++) hem.push([10.6 - (21.2 * k) / 12, 22 + 1.5 * Math.sin((k / 12) * Math.PI * 3 + n)]);
  const s = P.add(poly([...cr([[-11, 0], [-5, 1.5], [0, 1.9], [5, 1.5], [11, 0]], false, 4), ...cr([[11, 0], [10.2, 11], hem[0]], false, 4), ...cr(hem, false, 2), ...cr([hem.at(-1), [-10.2, 11], [-11, 0]], false, 4)]), lin(0, 0, 0, 24, [[0, a[1]], [1, mixHex(a[1], a[2], 0.55)]]), true, { lw: 1.6 });
  const c = { clip: s };
  const f = lin(0, 0, 0, 24, [[0, b[1]], [1, mixHex(b[1], b[2], 0.55)]]);
  if (n % 5 === 0) P.detail(poly(cr([[-13, 7], [0, 8.6], [13, 7], [13, 14.6], [0, 16], [-13, 14.6]], true, 4)), f, c);
  else if (n % 5 === 1) P.detail(ell(0, 11.6, 5.6, 5.8), f, c);
  else if (n % 5 === 2) P.detail(poly([[-12, -1], [12, 25], [12, -2]]), f, c);
  else if (n % 5 === 3) { P.detail(rect(-12, -2, 12, 13.4), f, c); P.detail(rect(0, 11.4, 12, 14), f, c); } else for (const q of [-1, 1]) P.detail(poly([[-12 * q - 2.6, 0], [-12 * q + 2.6, 0], [12 * q + 2.6, 24], [12 * q - 2.6, 24]]), f, c);
  folds(P, s, [[-5.6, 0.8], [4.4, -0.8]], 0, 24, a[3], 4);
  for (const q of [-1, 1]) P.add(ell(q * 10.4, 0.8, 1.5, 1.5), BRASS[1], true, { lw: 0.9 });
}, { out: OWN });
// the fleet's flag, hanging in folds for want of wind: black velvet, a daisy on it
export const flag = () => piece('hb:flag', [-8, -6, 42, 64], (P) => {
  const hem = cr([[31, 46], [28, 55], [24, 58], [20, 52], [16, 55], [12, 60], [8, 54], [4, 47]], false, 6);
  const f = P.add(poly([...cr([[0, 0], [8, 3.4], [18, 4], [27, 8], [32, 18], [30, 32], [31, 46]], false, 7), ...hem, ...cr([[4, 47], [1, 32], [2.6, 16], [0, 0]], false, 7)]), lin(0, 0, 34, 0, [[0, TAR[2]], [0.24, TAR[1]], [0.46, TAR[3]], [0.7, TAR[1]], [1, TAR[3]]]), true, { lw: 1.9 });
  daisy(P, 16.4, 25, 10, { clip: f, seed: 0.7 });
  folds(P, f, [[7, 1.5], [21, -1.5]], 3, 60, TAR[4], 6);
  P.stroke(hem.map(([x, y]) => [x * 0.96 + 0.6, y - 2.6]), rgba(VIOLET[0], 0.6), 1.1, { clip: f });
}, { out: OWN });
// ...and the same one once the wind is back, flying; n 0..7 round one ripple
export const flagfly = (n) => piece(`hb:flagfly:${n}`, [-8, -18, 60, 48], (P) => {
  const w = (u) => Math.sin(u * 5.4 - (n / 8) * TAU) * 6 * Math.min(1, u * 1.8);
  const row = (v, k0 = 0) => Array.from({ length: 23 }, (_, k) => [(k / 22) * (50 + 1.6 * w(k / 22 + 0.2) * 0.2), v + k0 + w(k / 22) + 3 * (k / 22)]);
  const f = P.add(poly([...row(0), ...row(28).reverse()]), lin(0, 0, 50, 0, Array.from({ length: 9 }, (_, k) => [k / 8, mixHex(TAR[1], TAR[3], 0.5 + 0.5 * Math.cos((k / 8) * 5.4 - (n / 8) * TAU))])), true, { lw: 1.9 });
  daisy(P, 24, 15.5 + w(0.48), 9.6, { clip: f, seed: 0.7 });
  P.stroke(row(2.4), rgba(VIOLET[0], 0.6), 1.1, { clip: f });
  P.stroke(row(25.6), rgba(VIOLET[0], 0.6), 1.1, { clip: f });
}, { out: OWN });

// ---------- odds ----------
// a very famous crown, caught on a hook at the corner of the warehouse on its way in; `cn` places it
export const crown = (P, cn) => {
  const hoop = (p, y0 = 0) => cr(cn(p.map(([x, y]) => [x, y + y0])), false, 7);
  P.add(poly(cr(cn([[-11, 4], [-12, -6], [-6, -12], [0, -13.6], [6, -12], [12, -6], [11, 4]]), true, 6)), lin(102, -150, 130, -120, [[0, PAINTS.pink[1]], [1, PAINTS.pink[3]]]), true, { lw: 1.4 });
  const pts = [[-14, 7], [-17.4, -9], [-12.6, -3.6], [-8.4, -1.8], [-4.4, -6], [0, -17], [4.4, -6], [8.4, -1.8], [12.6, -3.6], [17.4, -9], [14, 7]];
  const b = P.add(poly([...cr(cn(pts), false, 3), ...hoop([[14, 7], [0, 9.6], [-14, 7]])]), lin(100, -150, 132, -122, [[0, BRASS[0]], [0.45, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.8 });
  P.detail(poly([...hoop([[-13, -2.4], [-8.4, 0.6], [0, -10]]), ...hoop([[0, -6.6], [-8, 3], [-13, 1]])]), rgba('#ffffff', 0.5), { clip: b });
  P.add(poly([...hoop([[-15, 3], [0, 6], [15, 3]]), ...hoop([[14.4, 9.4], [0, 12.6], [-14.4, 9.4]])]), lin(102, 0, 132, 0, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.5 });
  for (const [x, y, c, r] of [[-9.4, 7.2, ['#ffc0cc', '#ec5078'], 2], [0, 8.8, ['#c8ecff', '#4c98e0'], 2.6], [9.4, 7.2, ['#ffc0cc', '#ec5078'], 2]]) {
    const [gx, gy] = cn([[x, y]])[0];
    P.add(ell(gx, gy, r, r), rad(gx - r * 0.3, gy - r * 0.4, r * 1.2, [[0, c[0]], [1, c[1]]]), true, { lw: 1 });
  }
  for (const [x, y] of [[-17.6, -10.6], [0, -18.6], [17.6, -10.6]]) {
    const [gx, gy] = cn([[x, y]])[0];
    P.add(ell(gx, gy, 2.5, 2.5), rad(gx - 0.8, gy - 0.8, 3, [[0, '#ffffff'], [1, '#e8cfe4']]), true, { lw: 1.1 });
  }
};
// the boat hook that comes out after it; (0, 0) the point of the hook, the pole running back to the left
export const boathook = () => piece('hb:boathook', [-92, -9, 6, 6], (P) => {
  P.add(poly(ribbon([[-90, -4], [-10, -4]], () => 4, { n: 4 })), lin(0, -6, 0, -2, [[0, RAW[0]], [0.5, RAW[1]], [1, RAW[2]]]), true, { lw: 1.4 });
  for (const x of [-34, -62]) P.add(poly(ribbon([[x, -4], [x + 7, -4]], () => 4.2, { n: 3 })), enam(PAINTS.coral, 0, -6, 0, -2), true, { lw: 1.2 });
  P.add(smooth([[-12, -6.6], [-4, -6.4], [3.6, -5.6], [4, -4], [-1, -2.8], [1.4, -0.6], [1.2, 3.6], [-0.6, 4.4], [-1.6, 1.4], [-5, -1.2], [-12, -1.6]], 7), gild(-8, -6, 3, 3), true, { lw: 1.4 });
  P.add(soft(-14, -7.4, 5, 6.8, 1.6), gild(0, -7, 0, 0), true, { lw: 1.2 });
}, { out: OWN });
// what comes up out of the ROCK; (0, 0) is inside it, the head looks right
export const periscope = () => piece('hb:periscope', [-7, -26, 14, 14], (P) => {
  P.add(soft(-2.6, -18, 5.2, 30, 1.4), gild(-3, 0, 3, 0), true, { lw: 1.4 });
  P.add(soft(-3.8, -9, 7.6, 3.4, 1.4), gild(-4, 0, 4, 0), true, { lw: 1.2 });
  P.add(smooth([[-3.4, -16], [-3.6, -21], [0, -24], [6, -23.6], [6, -16.6], [2.8, -15]], 6), gild(-4, -24, 6, -15), true, { lw: 1.4 });
  P.add(soft(5, -25, 4.6, 9.8, 1.6), gild(5, -25, 9, -15), true, { lw: 1.3 });
  P.add(ell(9.4, -20.1, 1.9, 3.9), rad(8.8, -22, 5, [[0, '#c4ecff'], [0.5, '#4c6cb0'], [1, '#34285c']]), true, { lw: 1 });
}, { out: OWN });
// a spyglass put through the gap in a curtain, end on
export const spylens = () => piece('hb:spylens', [-7, -7, 7, 7], (P) => {
  P.add(ell(0, 0, 5.4, 5.4), gild(-4, -5, 4, 5), true, { lw: 1.3 });
  P.add(ell(0, 0, 3.7, 3.7), rad(-1.2, -1.4, 5.6, [[0, '#9cd4f0'], [0.5, '#4c6cb0'], [1, '#34285c']]), true, { lw: 0.9 });
}, { out: OWN });
// the doubloon: a moth struck on it
export const doubloon = () => piece('hb:doubloon', [-9, -9, 9, 9], (P) => {
  P.add(ell(0, 0, 6.8, 6.8), gild(-5, -6, 5, 6), true, { lw: 1.5 });
  P.detail(ell(0, 0, 5, 5), rgba(BRASS[2], 0.6));
  P.detail(ell(0, 0.4, 4.5, 4.5), BRASS[1]);
  for (const s of [-1, 1]) P.detail(smooth([[s * 0.4, -1], [s * 3.4, -2.8], [s * 3.2, 0.4], [s * 2.2, 2.6], [s * 0.6, 1.2]], 5), rgba(BRASS[3], 0.75));
}, { out: OWN });
// the lookout's nap: a basket with a cushion in it, under a parasol that was never paid for
export const squintkit = () => piece('hb:squintkit', [-26, -36, 26, 6], (P) => {
  tube(P, [[12, 2], [11, -14], [4, -30]], 2.4, gild(4, 0, 12, 0), { lw: 1.2 });
  const c = [5, -31];
  const rim = [[-20, -17], [-12.6, -19.4], [-4, -20], [5, -19], [13, -16.6], [19, -12.6]];
  for (let k = 0; k < 5; k++) {
    const [a, b] = [rim[k], rim[k + 1]];
    const m = [(a[0] + b[0]) / 2 + 0.6, (a[1] + b[1]) / 2 + 2.6];
    const top = (p) => [lerp(p[0], c[0], 0.5) + (p[0] - c[0]) * 0.12, lerp(p[1], c[1], 0.5) - 3.4];
    P.add(poly([...cr([c, top(a), a], false, 5), ...cr([a, m, b], false, 4), ...cr([b, top(b), c], false, 5)]), k % 2 ? enam(PAINTS.cream, 0, -32, 0, -14) : enam(PAINTS.coral, 0, -34, 0, -12), true, { lw: 1.4 });
  }
  P.add(ell(c[0] + 0.6, c[1] - 1.6, 1.8, 2), BRASS[1], true, { lw: 1.1 });
  P.add(smooth([[-16, -5], [-9, -9.4], [0, -9], [6, -5], [4, 0], [-14, 0]], 6), enam(PAINTS.pink, 0, -9, 0, 1), true, { lw: 1.4 });
  const b = P.add(smooth([[-18, -5], [-5, -4.4], [7, -5], [6.4, 0], [2, 3], [-13, 3], [-17.4, 0]], 7), lin(0, -5, 0, 4, [[0, RAW[0]], [0.5, RAW[1]], [1, RAW[2]]]), true, { lw: 1.5 });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) P.stroke(cr([[-17 + k * 3.2 + r * 1.6, -2.6 + r * 3], [-15.4 + k * 3.2 + r * 1.6, -3.8 + r * 3], [-13.8 + k * 3.2 + r * 1.6, -2.6 + r * 3]], false, 3), rgba(RAW[3], 0.45), 0.9, { clip: b });
}, { out: OWN });
