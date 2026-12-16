// Everything that was out for the holiday in Frozen Peak when the day was stopped, and nobody with it: the lifeguard's
// empty chair, the swan boat, the ice cream cart, the rackets still at their rally, the fire, the hats on the bench, the
// rockets, the signs of ice, the lolly lamps, the washing. Each piece stands with its foot on (0, 0) (or hangs from it);
// index.js puts it where the layout says and moves what moves.
//
// One light, from the upper left: lit there, its own colour in the middle, a cool shade low on the right. The line round a
// thing is its own colour, deeper, never near black.
import { piece } from '../bossart/kit.js';
import { iceWord } from './letters.js';
import { tone, rgba, mixHex, lin, rad, poly, ell, soft, curve, rng, clamp, box, LEMON, WOOD } from './paint.js';

export const WOODLINE = '#946a66';
export const edge = (c) => mixHex(c, '#6a4a80', 0.5);
const hi = (c, k = 0.5) => mixHex(c, '#ffffff', k);
const low = (c, k = 0.34) => mixHex(c, '#8a68ac', k);
// a solid thing: its path, its colour, its box [x0, y0, x1, y1]
function solid(P, path, c, [x0, y0, x1, y1], { lw = 1.4, lc = edge(c), shade = 0.3 } = {}) {
  const w = x1 - x0;
  const h = y1 - y0;
  P.add(path, lin(x0, y0, x0 + w * 0.7, y1, [[0, hi(c)], [0.42, c], [1, low(c)]]), true, { lc, lw });
  if (shade) P.detail(ell(x1 - w * 0.02, y1 - h * 0.04, w * 0.42, h * 0.46), rgba(low(c, 0.6), shade), { clip: path, blur: Math.min(w, h) * 0.09 });
  return path;
}
// a shine on it, along a short line
const shine = (P, clip, pts, w, a = 0.8) => P.band(clip, pts, (u) => w * Math.sin(Math.PI * clamp(u, 0.04, 0.96)), rgba('#ffffff', a), { blur: 0.3 });
// snow lying on it, or drifted at its foot
const snowOn = (P, x0, x1, y, h = 3) => {
  const w = x1 - x0;
  P.detail(curve([[x0, y + 1], [x0 + w * 0.16, y - h * 0.7], [x0 + w * 0.42, y - h], [x0 + w * 0.7, y - h * 0.8], [x0 + w * 0.92, y - h * 0.5], [x1, y + 1], [x0 + w * 0.74, y + h * 0.34], [x0 + w * 0.46, y + h * 0.1], [x0 + w * 0.22, y + h * 0.42]]), lin(0, y - h, 0, y + h * 0.4, [[0, '#ffffff'], [1, '#dfe8fb']]));
};
// a plank
const plank = (P, x0, y0, x1, y1, c = WOOD[0], r = 1.8) => {
  const b = box(x0, y0, x1, y1, r);
  P.add(b, (x1 - x0 > y1 - y0 ? lin(0, y0, 0, y1, [[0, hi(c, 0.34)], [0.5, c], [1, low(c, 0.2)]]) : lin(x0, 0, x1, 0, [[0, hi(c, 0.34)], [0.5, c], [1, low(c, 0.26)]])), true, { lc: WOODLINE, lw: 1.3 });
  return b;
};

// a bent wire or cord through three points
const bend = ([x0, y0], [x1, y1], [x2, y2]) => Array.from({ length: 13 }, (_, i) => {
  const u = i / 12;
  const [cx, cy] = [2 * x1 - (x0 + x2) / 2, 2 * y1 - (y0 + y2) / 2];
  return [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * cx + u * u * x2, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * cy + u * u * y2];
});

// ---------- the beach ----------
export const castlePiece = () => piece('fp:castle', [-27, -46, 27, 4], (P) => {
  const o = { lc: '#a98063', lw: 1.4 };
  P.add(curve([[-27, 2], [-20, -5], [0, -8], [20, -5], [27, 2]]), lin(-20, -8, 20, 4, [[0, '#f4dcae'], [1, '#d3aa80']]), true, o);
  const tower = (x, w, h) => {
    const t = soft([[x - w, -2], [x - w * 0.86, -h], [x + w * 0.86, -h], [x + w, -2]], 3);
    P.add(t, lin(x - w, 0, x + w, 0, [[0, '#fff0c8'], [0.45, '#f0cf98'], [1, '#cf9f78']]), true, o);
    for (const k of [-1, 0, 1]) P.add(box(x + k * w * 0.62 - w * 0.2, -h - 4, x + k * w * 0.62 + w * 0.2, -h + 1, 1.4), k > 0 ? '#e2b888' : '#f8e2b0', true, { ...o, lw: 1.1 });
    P.detail(box(x - 1.7, -h + 6, x + 1.7, -h + 11, 1.6), '#b58466');
    for (const [u, v] of [[-0.5, 0.45], [0.3, 0.62], [-0.1, 0.8]]) P.detail(ell(x + u * w, -h * (1 - v), 1.1, 0.7), rgba('#b98a68', 0.6), { clip: t });
  };
  tower(-13, 7, 20);
  tower(13, 7, 22);
  tower(0, 9, 32);
  P.detail(curve([[-4, -1], [-4, -8], [0, -11], [4, -8], [4, -1]]), '#b07c62');
  for (const [x, y, r] of [[-13, -23.6, 7], [13, -25.6, 7], [0, -35.6, 8.6]]) snowOn(P, x - r, x + r, y, 2.6);
  P.stroke([[0, -34], [0, -45]], '#b98c5c', 1.5);
});
export const CASTLE_FLAG = [0, -45];
// the lifeguard's chair, nobody in it but the snow; his cap hung on its post, his whistle on its arm
export const GUARD = { cap: [14, -82], whistle: [-20, -62] };
export const chairTowerPiece = () => piece('fp:guard', [-36, -88, 36, 4], (P) => {
  const W = (x0, x1) => lin(x0, 0, x1, 0, [[0, '#ffffff'], [0.5, '#eef1fb'], [1, '#c8cfea']]);
  const o = { lc: '#8d93bf', lw: 1.4 };
  const leg = (x0, x1, y1) => P.add(poly([[x0 - 2.8, 2], [x0 + 2.8, 2], [x1 + 2.4, y1], [x1 - 2.4, y1]]), W(x0 - 3, x0 + 3), true, o);
  for (const x of [-14, 14]) P.add(box(x - 2.2, -82, x + 2.2, -48, 1.8), W(x - 2, x + 2), true, o);
  for (const y of [-77, -67]) P.add(box(-16, y - 3.2, 16, y + 3.2, 2), lin(0, y - 3, 0, y + 3, [[0, '#ffffff'], [1, '#d5dbf1']]), true, o);
  leg(-25, -14, -50);
  leg(25, 14, -50);
  for (const [y, w] of [[-7, 23], [-37, 17]]) P.add(box(-w, y - 2.2, w, y + 2.2, 2), lin(0, y - 2, 0, y + 2, [[0, '#ffffff'], [1, '#ccd3ec']]), true, o);
  P.add(box(-21, -53, 21, -47, 2.4), lin(0, -53, 0, -47, [[0, '#ffffff'], [1, '#ccd3ec']]), true, o);
  for (const x of [-20, 20]) {
    P.add(box(x - 1.8, -63, x + 1.8, -50, 1.4), W(x - 2, x + 2), true, o);
    P.add(box(x - 4, -66, x + 4, -62, 1.8), '#f2f4fd', true, o);
  }
  snowOn(P, -18, 18, -53, 6);
  P.add(box(-28, -33, 28, -11, 4), lin(-20, -33, 14, -11, [[0, '#fffaf0'], [1, '#ffdcc4']]), true, { lc: '#c0736e', lw: 1.4 });
  iceWord(P, 'NO RUNNING', 0, -24, 6.8, { c: '#d9604f', lip: null, max: 48 });
  iceWord(P, 'NO MOVING', 0, -14, 6.8, { c: '#d9604f', lip: null, max: 48 });
  for (const x of [-25, 25]) P.detail(ell(x, 0, 7, 2.4), '#ffffff');
});
export const capPiece = () => piece('fp:guard:cap', [-12, -12, 16, 6], (P) => {
  const c = curve([[-10, 1], [-9.6, -6], [-4, -10.6], [3, -10], [8, -5], [8.4, 1], [0, -1]]);
  solid(P, c, '#f2705f', [-10, -11, 9, 2]);
  P.stroke([[-1, -10], [-1.6, -5], [-1, -1.4]], rgba('#b8484e', 0.5), 1, { clip: c });
  solid(P, curve([[-2, -1.4], [8, -2], [15, 1.6], [13.6, 3.6], [5, 1.8], [-1, 1.2]]), '#fff4e8', [-2, -2, 15, 4], { lc: '#c0736e', lw: 1.2, shade: 0.2 });
  shine(P, c, [[-7, -3], [-5, -7], [-1, -8.6]], 1.6, 0.7);
});
export const whistlePiece = () => piece('fp:guard:whistle', [-9, -2, 9, 24], (P) => {
  P.stroke(bend([0, 0], [-2.6, 8], [0, 15]), '#e8924a', 1.4);
  P.stroke(bend([0, 0], [2.6, 8], [0, 15]), '#f7c064', 1.4);
  const w = curve([[-5, 14.6], [0, 13], [6.6, 14], [7, 16.6], [2.6, 17.2], [2, 20.4], [-2, 22.6], [-6, 20.6], [-6.6, 17]]);
  solid(P, w, '#ffd262', [-7, 13, 7, 23], { lw: 1.2 });
  P.detail(ell(-2, 18.4, 1.6, 1.4), '#b98444');
  shine(P, w, [[-4.6, 17], [-2, 15], [3, 15]], 1, 0.9);
});

// what's stopped in the blocks and cubes, the waterline of the block on (0, 0)
export const swanPiece = () => piece('fp:held:swan', [-72, -108, 62, 12], (P) => {
  const o = { lc: '#8d93bf', lw: 1.5 };
  // its little awning behind the neck, and the bench sunk in its back
  for (const x of [-12, 18]) P.add(box(x - 1.5, -74, x + 1.5, -26, 1.2), lin(x - 2, 0, x + 2, 0, [[0, '#ffffff'], [1, '#cfd5ee']]), true, { ...o, lw: 1.1 });
  solid(P, box(-16, -48, 22, -22, 6), '#ff9d8c', [-16, -48, 22, -22], { lw: 1.2 });
  P.stroke([[-11, -43], [16, -43]], rgba('#ffffff', 0.6), 1.8);
  const top = curve([[-24, -70], [-18, -82], [3, -88], [24, -82], [30, -70], [20, -67.6], [12, -70.4], [3, -67.6], [-6, -70.4], [-14, -67.6]]);
  P.add(top, '#fff6e4', true, { lc: '#c0736e', lw: 1.3 });
  for (const [a, b, t0, t1] of [[-23, -13, -10, -5], [-3, 9, -1, 6], [19, 29, 11, 16]]) P.detail(curve([[t0, -89], [t1, -89], [b, -78], [b + 1, -64], [a - 1, -64], [a, -78]]), '#ff9d8c', { clip: top });
  P.detail(curve([[-26, -66], [-10, -71], [12, -70], [32, -66], [32, -76], [10, -75], [-12, -76]]), rgba('#8a5a8c', 0.16), { clip: top, blur: 1.5 });
  const neck = curve([[-44, -16], [-51, -34], [-47, -52], [-38, -66], [-36, -76], [-42, -84], [-50, -84], [-56, -88], [-54, -95], [-45, -99], [-33, -96], [-25, -85], [-25, -71], [-33, -56], [-36, -44], [-30, -28], [-22, -16]]);
  P.add(neck, lin(-56, 0, -22, 0, [[0, '#ffffff'], [0.55, '#f6f6ff'], [1, '#c9cfee']]), true, o);
  P.band(neck, [[-30, -88], [-28, -72], [-38, -50], [-30, -22]], () => 5, rgba('#9aa2d4', 0.4), { blur: 2 });
  // its beak and the dark knob over it, a painted eye shut like a figurehead's
  solid(P, curve([[-53, -93.6], [-60, -91], [-69, -84.4], [-67, -81.6], [-59, -83], [-52, -85]]), '#ffab5a', [-69, -94, -52, -82], { lw: 1.2 });
  P.detail(curve([[-55, -94], [-51, -95], [-49, -90], [-51, -85.4], [-54, -86]]), '#6f6596');
  P.stroke([[-48, -90.4], [-45.4, -88.6], [-42.6, -90.2]], '#6f6596', 1.4);
  const hull = curve([[-53, -18], [-32, -25], [6, -27], [38, -32], [52, -42], [60, -50], [60, -32], [52, -10], [32, 4], [-20, 6], [-45, -2]]);
  P.add(hull, lin(-50, -50, 40, 8, [[0, '#ffffff'], [0.5, '#f5f5ff'], [1, '#c3c9ea']]), true, o);
  P.detail(curve([[-52, -4], [-20, 0], [24, -2], [56, -18], [56, 10], [-50, 10]]), rgba('#8f98cf', 0.34), { clip: hull, blur: 3 });
  // its wing, three rows of feathers one over another
  for (const [dx, dy, k, f] of [[10, -2, 1, '#d9def4'], [3, 3, 0.86, '#ecedfb'], [-5, 7, 0.68, '#ffffff']]) {
    const q = (x, y) => [dx + x * k, dy - 24 + y * k];
    P.add(curve([q(-26, 2), q(-12, -13), q(12, -18), q(34, -25), q(44, -33), q(43, -22), q(36, -14), q(38, -10), q(28, -4), q(27, 1), q(14, 5), q(-6, 8), q(-20, 8)]), lin(0, dy - 46, 12, dy - 12, [[0, '#ffffff'], [1, f]]), true, { lc: '#a3a9d3', lw: 1.1 });
  }
  solid(P, ell(-33, -9, 8, 6.6), '#fff2d2', [-41, -16, -25, -2], { lc: '#c49a68', lw: 1.1 });
  iceWord(P, '1', -33.6, -5, 8, { c: '#d9604f', lip: null });
});
export const swimRingPiece = () => piece('fp:held:ring', [-27, -12, 27, 12], (P) => {
  const p = new Path2D();
  p.ellipse(0, 0, 25, 10, 0, 0, Math.PI * 2);
  P.add(p, lin(-14, -10, 12, 10, [[0, '#ffffff'], [0.5, '#fff3ea'], [1, '#e2c4d8']]), true, { lc: '#c0708a', lw: 1.4 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    const t = (d, r) => [Math.cos(a + d) * 25 * r, Math.sin(a + d) * 10 * r];
    P.detail(curve([t(-0.34, 1.1), t(0, 1.14), t(0.34, 1.1), t(0.3, 0.4), t(0, 0.36), t(-0.3, 0.4)]), '#ff8b98', { clip: p });
  }
  P.detail(curve([[-25, 2], [-12, 8], [8, 8.6], [25, 1], [24, 12], [-24, 12]]), rgba('#9a5a8c', 0.2), { clip: p, blur: 1.4 });
  P.add(ell(0, -0.6, 12.4, 4.2), '#8ad6da', true, { lc: '#c0708a', lw: 1.2 });
  P.stroke([[-18, -5], [-10, -7.4], [0, -8.2]], rgba('#ffffff', 0.95), 1.8);
});
// the hats: 0 the one left over the splash, 1 and 2 the two on the sunset's bench
const HATS = [['#f8dc9c', '#7fd0b4', 18, 8.6, 10], ['#ffd5d6', '#f07f94', 20, 9.6, 10.4], ['#fbe3ae', '#7d95dc', 17, 9, 8.8]];
export const hatPiece = (k = 0) => piece(`fp:held:hat:${k}`, [-22, -14, 22, 8], (P) => {
  const [c, band, w, r, h] = HATS[k];
  const brim = curve([[-w, 1.4], [-w * 0.7, -2.6], [0, -4], [w * 0.7, -2.6], [w, 1.4], [w * 0.62, 4.6], [0, 5.6], [-w * 0.62, 4.6]]);
  solid(P, brim, c, [-w, -4, w, 6], { lw: 1.3 });
  for (const s of [0.82, 0.62]) P.stroke([0, 1, 2, 3, 4, 5, 6].map((i) => [-Math.cos((i / 6) * Math.PI) * w * s, 1 + Math.sin((i / 6) * Math.PI) * 4.6 * s]), rgba(low(c, 0.7), 0.35), 0.8, { clip: brim });
  P.detail(ell(1.6, 0.6, r * 1.12, 2.6), rgba(low(c, 0.9), 0.4), { clip: brim, blur: 0.8 });
  const crown = k === 2 ? soft([[-r, 0.6], [-r * 0.92, -h], [r * 0.92, -h], [r, 0.6], [0, 2.6]], 2.4) : curve([[-r, 0.6], [-r * 0.9, -h * 0.66], [-r * 0.36, -h], [r * 0.36, -h], [r * 0.9, -h * 0.66], [r, 0.6], [0, 2.8]]);
  solid(P, crown, c, [-r, -h, r, 3], { lw: 1.3 });
  P.band(crown, [[-r - 1, -1.6], [0, 0.4], [r + 1, -1.6]], () => 2.2, band, { n: 4 });
  shine(P, crown, [[-r * 0.6, -h * 0.3], [-r * 0.5, -h * 0.66], [-r * 0.1, -h * 0.84]], 1.3, 0.7);
  if (k === 1) solid(P, curve([[r - 1, -1], [r + 5, -5], [r + 8, -1.6], [r + 5, 0.4], [r + 8, 4.4], [r + 2, 3.6]]), band, [r - 1, -5, r + 8, 5], { lw: 1 });
});
// the cubes': a bucket and spade, a beach ball, a pair of flip-flops (held in the ice, off the floor: never planted in it)
export const heldSmall = (kind) => Object.assign(heldIn(kind), { plant: false });
const heldIn = (kind) => piece(`fp:held:${kind}`, [-30, -28, 30, 28], (P) => {
  if (kind === 'bucket') {
    P.add(box(5, -22, 8.4, 4, 1.6), lin(5, 0, 9, 0, [[0, hi(LEMON)], [1, low(LEMON)]]), true, { lc: edge('#f0c050'), lw: 1.2 });
    P.add(box(1, -26, 12.4, -21.4, 2.2), lin(0, -26, 0, -21, [[0, hi('#ffd262')], [1, low('#ffd262')]]), true, { lc: edge('#f0c050'), lw: 1.2 });
    P.add(ell(-1, -5, 17, 5), '#e8b888', true, { lc: edge('#f2705f'), lw: 1.3 });
    P.detail(curve([[-16, -4], [-9, -10], [0, -12], [9, -9], [14, -4], [0, -1]]), lin(-10, -12, 8, 0, [[0, '#fbe6b8'], [1, '#dfb487']]));
    const b = curve([[-18, -5], [-9, -1.6], [0, -0.8], [8, -1.6], [16, -5], [13, 21], [8, 24.6], [-10, 24.6], [-15, 21]]);
    solid(P, b, '#f27f6c', [-18, -5, 16, 25]);
    P.band(b, [[-17, 3], [-1, 7.4], [16, 3]], () => 2.6, '#fff1dc', { n: 5 });
    shine(P, b, [[-12.6, 4], [-11, 12], [-9.6, 20]], 2.6, 0.7);
    for (const [w, c] of [[3.2, edge('#f2d8b8')], [1.8, '#fff1dc']]) P.stroke(bend([-17, -4], [-6, 15.4], [14, -4]), c, w, { clip: b });
  } else if (kind === 'ball') {
    const b = ell(0, 0, 23, 23);
    P.add(b, '#fffaf2', true, { lc: '#a98bb4', lw: 1.5 });
    // three painted panels between three white, meeting off its middle and bowed round it
    const c = [-5, -7];
    const rim = (a, r = 24) => [Math.cos(a) * r, Math.sin(a) * r];
    const bow = (a, d) => {
      const p = rim(a);
      return [(c[0] + p[0]) / 2 - Math.sin(a) * d, (c[1] + p[1]) / 2 + Math.cos(a) * d];
    };
    ['#ff8f84', '#ffd66a', '#7cc9e6'].forEach((col, i) => {
      const a = i * 2.09 + 0.2;
      P.detail(poly([c, bow(a, 2.6), rim(a), rim(a + 0.35, 28), rim(a + 0.7, 28), rim(a + 1.05), bow(a + 1.05, 2.6)]), col, { clip: b });
    });
    P.detail(ell(c[0], c[1], 3.6, 3), '#fffaf2');
    P.detail(b, rad(-8, -10, 37, [[0, rgba('#ffffff', 0.55)], [0.42, rgba('#ffffff', 0)], [1, rgba('#7a5aa0', 0.42)]]));
    P.detail(ell(-11, -13, 4.4, 2.8, -0.7), rgba('#ffffff', 0.9));
  } else {
    for (const [x, y, a, d] of [[-12, 3, -0.3, 1], [12, -2, 0.26, -1]]) {
      const t = (px, py) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
      const sole = (o) => curve([t(-5 * d + o, -17 + o), t(2 * d + o, -20 + o), t(8 * d + o, -14 + o), t(8 * d + o, -4 + o), t(5.6 * d + o, 5 + o), t(6.6 * d + o, 14 + o), t(d + o, 19 + o), t(-5.4 * d + o, 15 + o), t(-5 * d + o, 4 + o), t(-8 * d + o, -6 + o)]);
      solid(P, sole(1.8), '#e89a52', [x - 10, y - 20, x + 10, y + 22], { lw: 1.3, shade: 0 });
      const s = sole(0);
      P.detail(s, lin(x - 8, y - 18, x + 8, y + 18, [[0, '#ffeab0'], [0.5, '#ffd470'], [1, '#f0b060']]));
      P.detail(ell(...t(0, 11), 3.6, 4.4, a), rgba('#c98a4a', 0.3), { clip: s });
      for (const [w, c] of [[4.4, edge('#f27f94')], [2.6, '#f99aa8']]) {
        P.stroke([t(0, -12), t(-4.4, -6), t(-7, 2)], c, w);
        P.stroke([t(0, -12), t(4.6, -6), t(6.4, 2)], c, w);
      }
      P.detail(ell(...t(0, -12), 1.5, 1.5), '#ffffff');
    }
  }
});

// ---------- noon on the roof ----------
export const CART = { wheel: [24, -15, 15], bell: [-58, -75] };
export const cartPiece = () => piece('fp:cart', [-68, -106, 68, 4], (P) => {
  const o = { lc: '#a0729a', lw: 1.5 };
  P.add(ell(-30, -13, 13, 13), '#c98aa8', true, { lc: '#a0729a', lw: 1.2 });
  P.detail(ell(-30, -13, 8.6, 8.6), '#8f7ab0');
  for (const x of [-47, 47]) P.add(box(x - 2.2, -86, x + 2.2, -44, 1.6), lin(x - 2, 0, x + 2, 0, [[0, '#ffffff'], [1, '#d6cdea']]), true, { ...o, lw: 1.2 });
  // its tubs, heaped, and a glass front over them
  for (const [x, c] of [[-32, '#ffc4d2'], [-11, '#fff0c4'], [10, '#cdb9f6'], [31, '#bfe8d4']]) {
    const s = curve([[x - 10, -51], [x - 9, -58], [x - 4, -63.6], [x + 2, -62], [x + 7, -59], [x + 10, -51]]);
    solid(P, s, c, [x - 10, -64, x + 10, -50], { lw: 1.1 });
    P.stroke([[x - 6, -57], [x - 1, -59.6], [x + 5, -57]], rgba('#ffffff', 0.75), 1.5, { clip: s });
  }
  P.detail(box(-45, -68, 45, -50, 3), lin(-45, -68, 30, -50, [[0, rgba('#ffffff', 0.55)], [0.5, rgba('#ffffff', 0.12)], [1, rgba('#ffffff', 0.3)]]));
  P.stroke([[-45, -68], [45, -68]], '#ffffff', 1.6);
  const b = box(-52, -46, 52, -12, 7);
  solid(P, b, '#a9e2cf', [-52, -46, 52, -12], { lc: '#6f9fa6' });
  for (const x of [-34, -17, 0, 17, 34]) P.stroke([[x, -43], [x, -14]], rgba('#6f9fa6', 0.28), 1.1, { clip: b });
  P.add(box(-57, -52, 57, -44.6, 3.4), lin(0, -52, 0, -44, [[0, '#ffffff'], [1, '#e4d8ee']]), true, o);
  P.add(box(-46, -41, 6, -17, 5), lin(-46, -41, 0, -17, [[0, '#fffdf6'], [1, '#ffe6d8']]), true, { lc: '#c0736e', lw: 1.2 });
  iceWord(P, 'ICES', -20, -27.6, 10.4, { c: '#e0607c', lip: null });
  iceWord(P, 'OUT OF ICE', -20, -20, 5.4, { c: '#7a6cb4', lip: null, max: 45 });
  // its push bar, and the leg it stands on
  P.stroke([[52, -36], [63, -38], [64, -32]], edge('#f2a35e'), 4);
  P.stroke([[52, -36], [63, -38], [64, -32]], '#f7c08a', 2.2);
  plank(P, -44, -13, -39, 1, WOOD[1]);
  // its awning: striped cloth between its poles, scalloped, its right side in shade
  const n = 8;
  const at = (i) => -60 + (i / n) * 120;
  const A = new Path2D();
  A.moveTo(-60, -81);
  A.bezierCurveTo(-56, -96, -34, -103, 0, -103);
  A.bezierCurveTo(34, -103, 56, -96, 60, -81);
  for (let i = n; i > 0; i--) A.quadraticCurveTo((at(i) + at(i - 1)) / 2, -68, at(i - 1), -81);
  A.closePath();
  P.add(A, '#fffaf2', true, { lc: '#b8708e', lw: 1.5 });
  for (let i = 0; i < n; i += 2) P.detail(poly([[at(i) * 0.8, -105], [at(i + 1) * 0.8, -105], [at(i + 1), -84], [at(i + 1), -68], [at(i), -68], [at(i), -84]]), '#ff9fb2', { clip: A });
  P.detail(curve([[-62, -84], [0, -86], [62, -84], [62, -70], [-62, -70]]), rgba('#8a4a86', 0.14), { clip: A, blur: 1.2 });
  P.detail(curve([[20, -106], [62, -96], [64, -72], [40, -74]]), rgba('#8a4a86', 0.14), { clip: A, blur: 4 });
  snowOn(P, -44, 30, -99, 4.4);
  P.stroke([[-47, -84], [-58, -82], [-58, -76]], '#a0729a', 1.5);
});
// its bell, hung from (0, 0)
export const bellPiece = () => piece('fp:cart:bell', [-7, -2, 7, 15], (P) => {
  P.add(ell(0, 11.4, 1.9, 1.9), '#d99a4a', true, { lc: edge('#e0a04a'), lw: 1 });
  const b = curve([[-1.4, 0], [1.4, 0], [4, 4], [4.6, 8], [6.2, 10.4], [0, 11.6], [-6.2, 10.4], [-4.6, 8], [-4, 4]]);
  solid(P, b, '#ffce5e', [-6, 0, 6, 12], { lw: 1.2 });
  shine(P, b, [[-2.8, 8.4], [-2.4, 5], [-1, 2.6]], 1.4, 0.95);
});
export const wheelPiece = () => piece('fp:cart:wheel', [-17, -17, 17, 17], (P) => {
  const p = new Path2D();
  p.arc(0, 0, 14.8, 0, Math.PI * 2);
  p.arc(0, 0, 10.8, 0, Math.PI * 2, true);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    P.stroke([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], WOODLINE, 2.8);
    P.stroke([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], i < 4 ? WOOD[1] : WOOD[0], 1.5);
  }
  P.add(p, lin(-11, -12, 10, 12, [[0, '#ffd3de'], [0.5, '#ff9fb2'], [1, '#cf7aa4']]), true, { lc: '#a8628c', lw: 1.3 });
  solid(P, ell(0, 0, 3.8, 3.8), '#ffe6b0', [-4, -4, 4, 4], { lw: 1.1 });
});
// the reel the kite is tied to, pegged down in the snow, nobody holding it; its drum turns on REEL
export const REEL = [0, -19];
export const reelStand = () => piece('fp:reel:stand', [-20, -26, 20, 4], (P) => {
  for (const [a, b, c] of [[-14, -2, WOOD[2]], [14, 2, WOOD[1]]]) P.add(poly([[a - 2.2, 2], [a + 2.2, 2], [b + 2.6, -22], [b - 1.6, -22]]), lin(a - 4, 0, a + 4, 0, [[0, hi(c, 0.35)], [1, c]]), true, { lc: WOODLINE, lw: 1.3 });
  snowOn(P, -19, 19, 1.4, 4);
});
export const reelPiece = () => piece('fp:reel', [-12, -12, 12, 12], (P) => {
  solid(P, ell(0, 0, 9.6, 9.6), '#f2a35e', [-10, -10, 10, 10]);
  P.add(ell(0, 0, 7, 7), lin(-5, -6, 5, 7, [[0, '#fffaf0'], [1, '#e3c9d8']]), true, { lc: '#b78a94', lw: 1 });
  for (const [r, a] of [[5.6, 0.3], [4.2, 1.4], [2.8, 2.2]]) P.stroke([0, 1, 2, 3, 4, 5].map((i) => [Math.cos(a + i * 0.6) * r, Math.sin(a + i * 0.6) * r]), rgba('#b78a94', 0.6), 0.9);
  solid(P, ell(0, 0, 2, 2), '#ffd88a', [-2, -2, 2, 2], { lw: 0.9, shade: 0 });
  P.stroke([[0, -8], [5, -8.6]], WOODLINE, 2.6);
});
export const kitePiece = () => piece('fp:kite', [-30, -38, 30, 40], (P) => {
  // four panes of cloth over two spars, bellied by the wind: the upper left lit, the lower right in shade
  const b = curve([[0, -36], [8, -27], [19, -16], [26, -8], [19, 6], [9, 22], [0, 36], [-9, 22], [-19, 6], [-26, -8], [-19, -16], [-8, -27]]);
  P.add(b, '#ffd98e', true, { lc: '#bd6f80', lw: 1.5 });
  P.detail(poly([[0, -40], [0, -8], [-34, -8]]), lin(-20, -30, 0, -8, [[0, '#fff0b8'], [1, '#ffcf7c']]), { clip: b });
  P.detail(poly([[0, -40], [34, -8], [0, -8]]), lin(0, -34, 20, -8, [[0, '#ffa7ac'], [1, '#f07f92']]), { clip: b });
  P.detail(poly([[0, 42], [-34, -8], [0, -8]]), lin(-20, -8, 0, 30, [[0, '#a6e4e6'], [1, '#6cbfd4']]), { clip: b });
  P.detail(poly([[0, 42], [34, -8], [0, -8]]), lin(0, -8, 12, 26, [[0, '#ffbf6e'], [1, '#e48f66']]), { clip: b });
  for (const x of [-13, 14]) P.band(b, [[0, 4], [x, -3], [x * 1.9, -9]], () => 5, rgba('#7a4a86', 0.16), { blur: 1.6 });
  P.stroke([[0, -34], [0.8, -6], [0, 34]], '#fff6e6', 2, { clip: b });
  P.stroke([[-25, -8], [0, -10], [25, -8]], '#fff6e6', 2, { clip: b });
  shine(P, b, [[-18, -12], [-11, -21], [-4, -28]], 2.4, 0.75);
});
export const KITE_BOWS = ['#ff9fae', '#ffd06c', '#8fd2ea', '#bda0f0'];
export const bowPiece = (k) => piece(`fp:kite:bow:${k}`, [-11, -8, 11, 9], (P) => {
  const c = KITE_BOWS[k];
  solid(P, curve([[0, 0], [-4, -5.4], [-9.4, -5.4], [-10, 0], [-8, 5], [-3.4, 3.6]]), c, [-10, -6, 0, 5], { lw: 1.1 });
  solid(P, curve([[0, 0], [4, -5.4], [9, -4.6], [10, 0.6], [7.4, 5.2], [3.4, 3.4]]), c, [0, -6, 10, 5], { lw: 1.1 });
  solid(P, ell(0, -0.2, 2.5, 2.7), hi(c, 0.3), [-2.5, -3, 2.5, 3], { lw: 1 });
});

// ---------- the afternoon ----------
export const netPiece = () => piece('fp:net', [-20, -50, 16, 4], (P) => {
  // (seen a little from one side: its far pole, the mesh sagging, its near pole)
  P.add(box(10, -45, 12.8, -2, 1.2), lin(10, 0, 13, 0, [[0, '#f4f2fd'], [1, '#c5c8e4']]), true, { lc: '#9a9cc6', lw: 1.1 });
  const n = poly([[-9, -43], [0, -40.6], [11, -42], [11, -22], [0, -20.6], [-9, -19]]);
  P.detail(n, rgba('#ffffff', 0.5));
  for (let i = 1; i <= 5; i++) P.stroke([[-9 + i * 3.4, -43], [-9 + i * 3.4, -18]], rgba('#9a9cc6', 0.55), 0.8, { clip: n });
  for (let i = 1; i <= 4; i++) P.stroke([[-9, -43 + i * 5], [0, -41 + i * 4.6], [11, -42 + i * 4.2]], rgba('#9a9cc6', 0.55), 0.8, { clip: n });
  P.stroke([[-9, -42.6], [0, -40.4], [11, -41.6]], '#e8776e', 3.6);
  P.stroke([[-9, -43.2], [0, -41], [11, -42.2]], '#ffb0a2', 1.4);
  P.add(box(-12, -48, -8, 2, 1.8), lin(-12, 0, -8, 0, [[0, '#ffffff'], [0.5, '#ece9fa'], [1, '#bfc3e2']]), true, { lc: '#9a9cc6', lw: 1.3 });
  snowOn(P, -19, 2, 1.4, 4);
  snowOn(P, -13, -7, -47, 2.2);
});
// a racket stood in the snow by its handle; its face's middle on RACKET
export const RACKET = [0, -41];
export const racketPiece = (k) => piece(`fp:racket:${k}`, [-12, -56, 12, 3], (P) => {
  const c = ['#7fd0c0', '#ffc46a'][k];
  const e = edge(c);
  P.stroke([[0, -14], [0, -29]], '#8c83b4', 3);
  P.stroke([[-0.4, -14], [-0.4, -29]], '#e4e1f4', 1.5);
  for (const [w, q] of [[3.6, e], [1.8, c]]) for (const d of [-5, 5]) P.stroke([[0, -22], [d, -32]], q, w);
  const f = ell(0, -41, 8.4, 11.6);
  P.detail(f, rgba('#ffffff', 0.34));
  for (let x = -6; x <= 6; x += 3) P.stroke([[x, -54], [x, -28]], rgba('#ffffff', 0.95), 0.8, { clip: f });
  for (let y = -51; y <= -31; y += 3.2) P.stroke([[-9, y], [9, y]], rgba('#ffffff', 0.95), 0.8, { clip: f });
  const ring = new Path2D();
  ring.ellipse(0, -41, 9.6, 12.8, 0, 0, Math.PI * 2);
  ring.closePath();
  ring.moveTo(7.2, -41);
  ring.ellipse(0, -41, 7.2, 10.2, 0, 0, Math.PI * 2, true);
  P.add(ring, lin(-9, -53, 9, -29, [[0, hi(c, 0.7)], [0.5, c], [1, low(c, 0.5)]]), true, { lc: e, lw: 1.1 });
  const g = box(-2.4, -16, 2.4, 2, 2);
  solid(P, g, '#b98ad0', [-2.4, -16, 2.4, 2], { lw: 1.2 });
  for (const y of [-12, -8, -4]) P.stroke([[-3, y + 1.4], [3, y - 1.4]], rgba('#ffffff', 0.5), 0.9, { clip: g });
});
export const shuttlePiece = () => piece('fp:shuttle', [-8, -12, 8, 7], (P) => {
  // five feathers fanned from its cork
  for (const [a, f] of [[0.5, '#cfd4ee'], [-0.5, '#f4f4ff'], [0.27, '#e2e5f7'], [-0.27, '#ffffff'], [0, '#ffffff']]) {
    const t = (x, y) => [x * Math.cos(a) - y * Math.sin(a), 2 + x * Math.sin(a) + y * Math.cos(a)];
    P.add(curve([t(-0.8, 0), t(-2.2, -8), t(0, -12), t(2.2, -8), t(0.8, 0)]), f, true, { lc: '#a0a2cc', lw: 0.9 });
  }
  P.stroke([[-3.6, -3.4], [0, -2.6], [3.6, -3.4]], '#ff9d8c', 1.4);
  solid(P, curve([[-3, 1], [0, 0], [3, 1], [2.6, 4.4], [0, 6], [-2.6, 4.4]]), '#f2b48a', [-3, 0, 3, 6], { lw: 1 });
});
export const poolToyBack = () => piece('fp:paddling:back', [-46, -24, 46, 3], (P) => {
  P.add(ell(0, -14, 41, 7.4), lin(-40, 0, 40, 0, [[0, '#f29fb8'], [1, '#ffd4de']]), true, { lc: '#b8688c', lw: 1.4 });
  P.detail(ell(0, -12.6, 36, 5), lin(0, -18, 0, -8, [[0, '#74c9dc'], [1, '#c8f2f2']]));
  P.detail(ell(-12, -13.4, 14, 1.3), rgba('#ffffff', 0.7));
});
export const poolToyFront = () => piece('fp:paddling:front', [-46, -24, 46, 5], (P) => {
  // two fat rings of it, one on the other
  for (const [y0, y1, c] of [[-7, -1, '#fff0e2'], [-13, -6, '#ffa9be']]) {
    const f = new Path2D();
    f.moveTo(-42, y0);
    f.quadraticCurveTo(0, y0 + 11, 42, y0);
    f.quadraticCurveTo(46, (y0 + y1) / 2, 40, y1);
    f.quadraticCurveTo(0, y1 + 8, -40, y1);
    f.quadraticCurveTo(-46, (y0 + y1) / 2, -42, y0);
    P.add(f, lin(-40, y0, 34, y1 + 8, [[0, hi(c, 0.6)], [0.4, c], [1, low(c, 0.42)]]), true, { lc: '#b8688c', lw: 1.3 });
    shine(P, f, [[-39, y0 + 3], [-20, y0 + 7], [2, y0 + 8.4]], 1.8, 0.85);
    P.band(f, [[-30, y1 + 2], [4, y1 + 4.6], [40, y1]], () => 3, rgba('#8a4a86', 0.16), { blur: 1 });
  }
});
// what went up out of the paddling pool, with nobody under it: a bowl of water and one tall tongue
export const plopPiece = () => piece('fp:paddling:plop', [-34, -62, 34, 6], (P) => {
  const o = { lc: '#5fa3bc', lw: 1.3 };
  const b = curve([[-18, 3], [-21, -8], [-29, -20], [-23, -18], [-13, -13], [-10, -24], [-15, -38], [-8, -31], [-3, -22], [-2, -40], [2, -56], [6, -40], [6, -22], [12, -29], [20, -34], [15, -23], [14, -12], [23, -15], [29, -17], [21, -7], [18, 3], [0, 6]]);
  P.add(b, lin(-16, -52, 14, 6, [[0, '#ffffff'], [0.5, '#c9f0f2'], [1, '#6cc0d4']]), true, o);
  P.band(b, [[0, 0], [0, -24], [1.4, -50]], (u) => 3.4 * (1 - u * 0.7), rgba('#ffffff', 0.85), { blur: 0.6 });
  P.band(b, [[-10, 0], [-15, -10], [-24, -18]], () => 2.4, rgba('#ffffff', 0.8), { blur: 0.6 });
  P.band(b, [[8, 2], [12, -10], [22, -14]], () => 3, rgba('#4aa2c4', 0.35), { blur: 1 });
  for (const [x, y, r] of [[-27, -32, 2.6], [-12, -46, 2], [13, -44, 2.4], [26, -28, 2]]) {
    P.add(ell(x, y, r, r * 1.2), '#d8f5f7', true, { ...o, lw: 1 });
    P.detail(ell(x - r * 0.3, y - r * 0.4, r * 0.34, r * 0.4), '#ffffff');
  }
});

// ---------- the evening ----------
export const firePiece = () => piece('fp:fire:logs', [-28, -18, 28, 4], (P) => {
  // three logs laid across each other, lit warm from over them, snow banked round
  const log = (x0, y0, x1, y1, r, c) => {
    const l = Math.hypot(x1 - x0, y1 - y0);
    const [nx, ny] = [-(y1 - y0) / l, (x1 - x0) / l];
    const b = poly([[x0 + nx * r, y0 + ny * r], [x1 + nx * r * 0.9, y1 + ny * r * 0.9], [x1 - nx * r * 0.9, y1 - ny * r * 0.9], [x0 - nx * r, y0 - ny * r]]);
    P.add(b, lin(0, (y0 + y1) / 2 - r, 0, (y0 + y1) / 2 + r, [[0, '#ffc98e'], [0.4, c], [1, '#8a5a66']]), true, { lc: '#85586a', lw: 1.3 });
    for (const k of [-0.3, 0.25]) P.stroke([[x0 + nx * r * k, y0 + ny * r * k], [(x0 + x1) / 2 + nx * r * (k + 0.16), (y0 + y1) / 2 + ny * r * (k + 0.16)], [x1 + nx * r * k, y1 + ny * r * k]], rgba('#7a4a5e', 0.35), 0.9, { clip: b });
    const a = Math.atan2(y1 - y0, x1 - x0);
    P.add(ell(x0, y0, r * 0.62, r, a), lin(0, y0 - r, 0, y0 + r, [[0, '#ffe6bc'], [1, '#e0aa80']]), true, { lc: '#85586a', lw: 1.1 });
    P.detail(ell(x0, y0, r * 0.3, r * 0.5, a), '#c98c68');
  };
  log(14, -11, -12, -6, 4, '#b57a5c');
  log(-20, -8, 14, -3, 4.6, '#c98c66');
  log(21, -7, -12, -2, 4.6, '#c08060');
  for (const [x, w] of [[-21, 8], [-8, 7], [7, 8], [20, 8]]) P.detail(ell(x, 1, w, 3.6), lin(0, -3, 0, 4, [[0, '#fff3e6'], [1, '#cdd2f2']]));
});
// the fire stopped like amber glass: tongues of it one behind another, palest at the wood and deepest at their tips, the
// light running up inside along the way each one leans. 0 the back ones, 1 the great one, 2 the small one in front.
const TONGUES = [
  [[[-15, 0], [-19, -10], [-17, -20], [-21, -31], [-12, -27], [-7, -19], [-3, -9], [-2, 0]], [[2, 0], [5, -12], [8, -22], [7, -32], [15, -40], [15.6, -29], [19, -20], [18, -9], [14, 0]]],
  [[[-9, 0], [-12.6, -9], [-11, -20], [-5.6, -29], [-4.4, -39], [-8, -50], [2.4, -44], [6.4, -33], [6, -25], [10, -17], [11, -8], [8, 0]]],
  [[[-6, 0], [-8, -7], [-5, -14], [-5.4, -22], [1.6, -17], [4, -10], [8, -13], [8.4, -5], [6, 0]]],
];
const FLAMES = [['#ffd08c', '#f58a62', '#dc5f74'], ['#ffeeb0', '#ffae62', '#ee7064'], ['#fffbe2', '#ffd97e', '#ffa95e']];
export const flamePiece = (k) => piece(`fp:flame:${k}`, [-24, -54, 22, 4], (P) => {
  const [pale, mid, deep] = FLAMES[k];
  for (const pts of TONGUES[k]) {
    const xs = pts.map((p) => p[0]);
    const top = Math.min(...pts.map((p) => p[1]));
    const tip = pts.find((p) => p[1] === top);
    const m = (Math.min(...xs) + Math.max(...xs)) / 2;
    const f = curve([...pts, [m, 3]]);
    P.add(f, lin(m, 0, tip[0], top, [[0, pale], [0.42, mid], [1, deep]]), true, { lc: ['#d0707c', '#d97062', '#f0945c'][k], lw: k === 2 ? 1 : 1.3 });
    // the light up the inside of it, and the shade down its right
    P.band(f, [[m - 1, 2], [m - 2, top * 0.4], [tip[0] * 0.7 + m * 0.3, top * 0.82]], (u) => (Math.max(...xs) - Math.min(...xs)) * 0.2 * (1 - u * 0.8), rgba(k === 2 ? '#ffffff' : '#fff3c4', 0.75), { blur: 2 });
    P.band(f, [[Math.max(...xs) - 1, 0], [Math.max(...xs) - 2, top * 0.4], [tip[0] + 5, top * 0.8]], () => 3.4, rgba(deep, 0.4), { blur: 1.6 });
    shine(P, f, pts.slice(1, 4).map(([x, y]) => [x + 2.6, y]), k === 1 ? 2.2 : 1.5, 0.8);
  }
});
// a stump to sit on; 1 has a blanket left over it
export const stoolPiece = (k = 0) => piece(`fp:stool:${k}`, [-20, -19, 20, 4], (P) => {
  const b = curve([[-13, -12], [-13.4, -5], [-16, 2], [16, 2], [13.4, -5], [13, -12], [0, -9]]);
  P.add(b, lin(-14, 0, 14, 0, [[0, '#d8a07a'], [0.4, '#b57c5e'], [1, '#85586a']]), true, { lc: '#85586a', lw: 1.4 });
  for (const x of [-8, -2, 5, 10]) P.stroke([[x, -9], [x * 1.06, -4], [x * 1.18, 2]], rgba('#7a4a5e', 0.35), 1, { clip: b });
  P.add(ell(0, -12.4, 13.4, 4), lin(-10, -15, 10, -9, [[0, '#ffe9c2'], [1, '#e2b088']]), true, { lc: '#85586a', lw: 1.2 });
  if (!k) for (const r of [9, 5.4, 2]) P.items.push({ path: ell(0, -12.4, r, r * 0.3), line: false, strokeOnly: rgba('#b57c5e', 0.6), slw: 0.8 });
  else {
    const c = curve([[-15, -14.4], [-6, -17.6], [6, -17.4], [14.6, -14], [16.4, -6], [15.6, 0.4], [9, -0.8], [4, 1.2], [-1, -1], [-6, 0], [-9, -6]]);
    solid(P, c, '#f2a05c', [-15, -18, 17, 1], { lw: 1.3 });
    for (const l of [[[-13, -12], [-2, -12.4], [9, -11.6], [16, -9.6]], [[-9, -5], [2, -6], [17, -3.6]]]) P.band(c, l, () => 1.6, '#fff0da');
    for (const x of [1, 9]) P.band(c, [[x - 3, -17], [x, -9], [x - 0.6, 1]], () => 1.4, rgba('#d8605a', 0.75));
    P.band(c, [[5, -12], [6.4, -5], [5, 1]], () => 1.6, rgba('#8a3a6a', 0.2), { blur: 0.8 });
  }
  snowOn(P, -19, 19, 1.6, 3);
});
// a stick pushed into the snow, leaning over the fire to the right, its marshmallow on MALLOW
export const MALLOW = [32, -25];
export const stickPiece = () => piece('fp:fire:stick', [-7, -28, 36, 3], (P) => {
  const l = [[0, 2], [8, -7], [19, -16], [32, -24.4]];
  for (const [w, c] of [[3.4, '#85586a'], [1.8, '#d8a07a']]) P.stroke(l, c, w);
  for (const [w, c] of [[2.4, '#85586a'], [1.2, '#d8a07a']]) P.stroke([[13, -11.4], [14, -17]], c, w);
  snowOn(P, -7, 7, 1.4, 3);
});
export const mallowPiece = () => piece('fp:fire:mallow', [-8, -8, 8, 9], (P) => {
  const m = soft([[-6, -5], [5.6, -6], [6.4, 5], [-5.4, 6]], 3.4);
  P.add(m, lin(-5, -6, 5, 6, [[0, '#ffffff'], [0.5, '#fff3ea'], [1, '#eec8b4']]), true, { lc: '#c99a94', lw: 1.2 });
  P.detail(curve([[6.8, -5], [4, -2], [4.6, 3], [0, 4], [-4, 6.6], [8, 8]]), '#d89a6c', { clip: m, blur: 0.6 });
  P.detail(ell(-2.4, -2.8, 2, 1.2, -0.3), '#ffffff');
});
export const benchPiece = () => piece('fp:bench', [-42, -27, 42, 3], (P) => {
  for (const x of [-30, 30]) plank(P, x - 2.8, -20, x + 2.8, 2, WOOD[2]);
  plank(P, -36, -11, 36, -7, WOOD[2]);
  const s = plank(P, -39, -23.6, 39, -17, '#e2b384', 2.6);
  for (const y of [-21.6, -19.4]) P.stroke([[-34, y], [-8, y + 0.6], [14, y - 0.3], [35, y + 0.2]], rgba('#9a6a5c', 0.35), 0.8, { clip: s });
  P.detail(box(-38, -17.2, 38, -14.4, 1), rgba('#6a3a6a', 0.14));
  for (const x of [-30, 30]) snowOn(P, x - 7, x + 7, 1.4, 3);
});

// ---------- the night ----------
export const cratePiece = () => piece('fp:crate', [-35, -28, 35, 4], (P) => {
  // the dark inside, the front's three boards, its corner posts; painted on the boards, which way up it goes
  P.add(poly([[-27, -26], [27, -26], [30, -21], [-30, -21]]), '#8c6274', true, { lc: WOODLINE, lw: 1.3 });
  for (const y of [-22, -14, -6]) plank(P, -29, y, 29, y + 7.4, WOOD[0]);
  for (const x of [-26, 26]) plank(P, x - 4, -23.6, x + 4, 2, '#e2b384');
  for (const x of [-26, 26]) for (const y of [-19, -10.6, -2.6]) P.detail(ell(x, y, 1, 1), '#9a6a5c');
  iceWord(P, 'THIS WAY', -5, -7.6, 6.6, { c: '#c8605e', lip: null, max: 32 });
  P.stroke([[16.6, -5.6], [16.6, -15.6]], '#c8605e', 2);
  P.stroke([[13, -12], [16.6, -16], [20.2, -12]], '#c8605e', 2);
  for (const x of [-27, 27]) snowOn(P, x - 8, x + 6, 1.4, 3);
});
export const rocketPiece = (k) => piece(`fp:rocket:${k}`, [-9, -52, 9, 6], (P) => {
  const c = ['#f58091', '#ffc95c', '#7fc4ee', '#b594ec'][k];
  P.stroke([[2.6, -20], [2.6, 5]], WOODLINE, 2.8);
  P.stroke([[2.4, -20], [2.4, 5]], WOOD[0], 1.5);
  const b = box(-5.6, -37, 5.6, -9, 2);
  P.add(b, lin(-6, 0, 6, 0, [[0, hi(c, 0.35)], [0.3, hi(c, 0.7)], [0.6, c], [1, low(c, 0.46)]]), true, { lc: edge(c), lw: 1.3 });
  if (k % 2) for (const y of [-32, -23, -14]) P.band(b, [[-7, y + 2], [0, y], [7, y - 2.6]], () => 1.7, rgba('#ffffff', 0.85));
  else for (const [x, y] of [[-2.6, -31], [2.4, -27], [-2, -22], [2.8, -17.6], [-2.6, -13]]) P.detail(ell(x, y, 1.4, 1.4), rgba('#ffffff', 0.9), { clip: b });
  P.detail(box(2.6, -38, 6.4, -8, 1), rgba(low(c, 0.7), 0.35), { clip: b, blur: 0.8 });
  const cone = curve([[-8, -35.6], [-4.4, -42], [0, -50], [4.4, -42], [8, -35.6], [0, -33.8]]);
  solid(P, cone, hi(c, 0.15), [-8, -50, 8, -34], { lw: 1.3, lc: edge(c) });
  shine(P, cone, [[-4.6, -37.4], [-2.6, -42], [-0.6, -46]], 1.4, 0.8);
  P.add(curve([[-3.4, -9.4], [3.4, -9.4], [2, -5.6], [-2, -5.6]]), '#cdbad6', true, { lc: edge('#c8b0d4'), lw: 1 });
});
// the match left burning in the snow, its head on MATCH; and the ear muffs somebody should be wearing
export const MATCH = [7, -33];
export const matchPiece = () => piece('fp:match', [-9, -38, 13, 4], (P) => {
  const b = poly([[-2, 2], [2, 2], [8.4, -30], [5.2, -30.8]]);
  P.add(b, lin(-2, 0, 6, 2, [[0, '#ffe9c4'], [1, '#dca67e']]), true, { lc: WOODLINE, lw: 1.3 });
  P.detail(poly([[3.4, -20], [7.8, -20], [10, -32], [4, -32]]), lin(0, -32, 0, -20, [[0, '#8a5a66'], [1, rgba('#b07a6a', 0)]]), { clip: b });
  solid(P, ell(7, -32, 3.4, 4.2, 0.2), '#e0655e', [3, -36, 11, -28], { lw: 1.2 });
  snowOn(P, -8, 8, 1.4, 4);
});
export const muffsPiece = () => piece('fp:muffs', [-16, -18, 16, 6], (P) => {
  const c = Array.from({ length: 21 }, (_, i) => [-Math.cos((i / 20) * Math.PI) * 10, -2 - Math.sin((i / 20) * Math.PI) * 12.4]);
  P.stroke(c, edge('#f2a35e'), 4);
  P.stroke(c, '#ffc98a', 2.2);
  for (const x of [-10, 10]) {
    const f = new Path2D();
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * Math.PI * 2;
      f.moveTo(x + Math.cos(t) * 2.8 + 2.8, Math.sin(t) * 3.2);
      f.ellipse(x + Math.cos(t) * 2.8, Math.sin(t) * 3.2, 2.8, 2.8, 0, 0, Math.PI * 2);
    }
    P.add(f, lin(x - 5, -5, x + 4, 5, [[0, '#ffffff'], [0.5, '#ffe3ea'], [1, '#e2a8c4']]), true, { lc: '#c0789c', lw: 1.1 });
    P.detail(ell(x - 1.4, -1.8, 1.7, 1.4), '#ffffff');
  }
});

// ---------- signs, lamps ----------
// A slab sawn from the ice and stood in the snow: the hour it was, and the least that needed saying about it, in the
// peak's own letters (letters.js).
const SAYS = {
  summer: ['SUMMER', 'PAUSED'], swan: ['10:02', 'A NICE SIT'], splash: ['10:06', 'NOT ME'], hatch: ['KEEP', 'SHUT'], match: ['3:15', 'MATCH POINT'],
  fire: ['8:10', 'QUITE SAFE'], sunset: ['7:42', 'NOT YET'], bang: ['9:00', 'STAND BACK'], star: ['TAIL STAR', ''],
};
export const SIGN_SAYS = Object.keys(SAYS);
export const SIGN_WORDS = SAYS;
export const signPiece = (say, y) => piece(`fp:sign:${say}:${Math.round(y)}`, [-33, -50, 33, 4], (P) => {
  const [a, b] = SAYS[say];
  const T = tone(y);
  const r = rng(say.length * 13 + say.charCodeAt(0));
  const w = 28;
  const t = -41;
  const s = soft([[-w, t + 2 + r() * 4], [-w * 0.2, t + r() * 2], [w * 0.5, t + r() * 3], [w, t + 4 + r() * 3], [w - 1, 2], [-w + 1, 2]], 6);
  P.add(s, lin(-w, t, w * 0.6, 4, [[0, '#ffffff'], [0.5, mixHex(T.hi, '#ffffff', 0.5)], [1, mixHex(T.hi, T.base, 0.75)]]), true, { lc: mixHex(T.ink, T.deep, 0.35), lw: 1.5 });
  P.detail(poly([[w - 5, t], [w + 4, t], [w + 4, 6], [w - 7, 6]]), rgba(T.deep, 0.34), { clip: s, blur: 1 });
  P.stroke([[-w + 3.6, t + 10], [-w + 4.4, -8]], rgba('#ffffff', 0.95), 1.8, { clip: s });
  const c = y > 1250 ? '#d05a5e' : '#b8487c';
  const n = mixHex(T.ink, '#3f5f9e', 0.5);
  if (say === 'summer') {
    iceWord(P, a, 0, -23, 11.5, { c, max: 47 });
    iceWord(P, b, 4.6, -9.6, 8.4, { c: n, max: 34 });
    for (const x of [-20, -16]) P.detail(box(x - 1.3, -17.6, x + 1.3, -9.6, 1), n);
  } else if (say === 'star') {
    iceWord(P, a, 0, -23.6, 8.4, { c, max: 47 });
    for (const [q, x] of [[0.8, '#ffffff'], [0, n]]) {
      P.stroke([[q, -19], [q, -8]], x, 2.6);
      P.stroke([[-5 + q, -12.6], [q, -7], [5 + q, -12.6]], x, 2.6);
    }
  } else {
    iceWord(P, a, 0, say === 'hatch' ? -23 : -22, say === 'hatch' ? 11 : 13, { c: say === 'hatch' ? c : n, max: 44 });
    iceWord(P, b, 0, -8.4, say === 'hatch' ? 11 : 8.2, { c, max: 46 });
  }
  snowOn(P, -w - 0.6, w * 0.9, t + 4, 5);
  snowOn(P, -w - 3, w + 3, 1.4, 4.4);
});
// the ice lollies stood in the snow with a light in them: 0 plain, 1 three colours and a point, 2 one somebody had started
export const LOLLY = { h: 46, mid: -32 };
export const lollyPiece = (c, y, k = 0) => piece(`fp:lolly:${c}:${Math.round(y)}:${k}`, [-13, -52, 13, 4], (P) => {
  const e = edge(c);
  plank(P, -2, -20, 2, 2, WOOD[0], 1.6);
  const b = k === 1 ? curve([[-7, -18], [-8.4, -24], [-8, -38], [-4.6, -45], [0, -50], [4.6, -45], [8, -38], [8.4, -24], [7, -18], [0, -16.6]]) : k === 2 ? curve([[-8, -18], [-9, -26], [-8.8, -40], [-3, -46.4], [1.6, -46], [1, -42], [4.6, -41.4], [4.4, -37.4], [8.6, -36.4], [9, -26], [8, -18], [0, -16.6]]) : box(-9, -46, 9, -17, 8.4);
  P.add(b, lin(-7, -48, 8, -17, [[0, hi(c, 0.82)], [0.45, hi(c, 0.32)], [1, mixHex(c, '#b070b0', 0.28)]]), true, { lc: e, lw: 1.4 });
  if (k === 1) {
    P.detail(curve([[-10, -28], [0, -25.6], [10, -28], [10, -14], [-10, -14]]), rgba(mixHex(c, '#ff7f9c', 0.6), 0.55), { clip: b });
    P.detail(curve([[-10, -39], [0, -36.6], [10, -39], [10, -52], [-10, -52]]), rgba('#fffdf0', 0.6), { clip: b });
  } else for (const x of [-3.6, 3.6]) {
    const y0 = k === 2 && x > 0 ? -32 : -40;
    P.band(b, [[x, y0], [x, -23]], () => 2.2, rgba(mixHex(c, '#8a5aa0', 0.4), 0.3));
    P.band(b, [[x - 1, y0], [x - 1, -23]], () => 0.9, rgba('#ffffff', 0.7));
  }
  shine(P, b, [[-6.4, -24], [-6.4, -34], [-4, -41]], 2, 0.9);
  // run a little at its foot, and stopped there
  P.detail(curve([[2, -19], [3.2, -13.6], [4.6, -12.4], [6, -14], [6.4, -19.6]]), hi(c, 0.2));
  snowOn(P, -9, 9, 1.4, 3.4);
});

// ---------- the washing line ----------
export const WASH = ['towel', 'sock', 'shorts', 'sun', 'sock2', 'towel2'];
export const washPiece = (kind) => piece(`fp:wash:${kind}`, [-21, -5, 21, 46], (P) => {
  const peg = (x) => {
    P.add(box(x - 1.6, -4.4, x + 1.6, 4.4, 1), lin(x - 2, 0, x + 2, 0, [[0, '#ffe9c4'], [1, '#d6a478']]), true, { lc: WOODLINE, lw: 1 });
    P.stroke([[x - 1.6, -0.4], [x + 1.6, -0.4]], '#b7aed0', 1);
  };
  // frozen stiff: folds that stay where they were, ice along its hem
  const stiff = (p, folds, hem) => {
    for (const [pts, w] of folds) {
      P.band(p, pts, () => w, rgba('#6a4a8c', 0.17), { blur: 1 });
      P.band(p, pts.map(([x, y]) => [x - w * 0.8, y]), () => w * 0.6, rgba('#ffffff', 0.5), { blur: 0.6 });
    }
    for (const [x, y, l] of hem) P.add(curve([[x - 2, y - 1.4], [x + 2, y - 1.4], [x + 1.1, y + l * 0.6], [x, y + l], [x - 1.1, y + l * 0.6]]), lin(0, y, 0, y + l, [[0, '#ffffff'], [1, '#bfe2f2']]), true, { lc: '#93b8d6', lw: 0.8 });
  };
  if (kind === 'towel' || kind === 'towel2' || kind === 'sun') {
    const c = kind === 'towel' ? ['#fff3e4', '#ff9d8c'] : kind === 'towel2' ? ['#e9f7f0', '#74c8be'] : ['#ffe08a', '#ffb04e'];
    const p = curve([[-16, 0], [-8, 0.6], [0, -0.4], [8, 0.8], [16, 0], [16.6, 12], [15.4, 24], [17, 36], [9, 34.8], [2, 37], [-6, 35], [-16, 37], [-15.2, 22], [-16.8, 11]]);
    solid(P, p, c[0], [-16, 0, 17, 37], { lc: edge(c[1]), shade: 0.22 });
    if (kind === 'sun') {
      P.detail(ell(0, 18, 7, 7), c[1], { clip: p });
      for (let i = 0; i < 8; i++) P.band(p, [[Math.cos(i * 0.785) * 9.6, 18 + Math.sin(i * 0.785) * 9.6], [Math.cos(i * 0.785) * 14, 18 + Math.sin(i * 0.785) * 14]], () => 1.5, c[1]);
    } else for (const y of [8, 18, 28]) P.band(p, [[-18, y], [-6, y + 0.8], [6, y - 0.6], [18, y + 0.4]], () => 2.4, c[1]);
    stiff(p, [[[[-6, 0], [-5, 16], [-8, 37]], 2.4], [[[8, 0], [7, 18], [10, 36]], 2.6]], [[-12, 36, 7], [1, 36, 9], [13, 35, 6]]);
    peg(-12);
    peg(12);
  } else if (kind === 'shorts') {
    const p = curve([[-11, 0], [0, 0.8], [11, 0], [12.6, 10], [15, 23], [9, 25.4], [3.4, 24.6], [1.4, 18], [0, 13], [-1.6, 18], [-3.6, 25], [-9, 25.6], [-15, 23], [-12.6, 10]]);
    solid(P, p, '#8fbdf0', [-14, 0, 15, 26]);
    for (const [x, y] of [[-7.4, 8], [6, 7], [9, 17], [-9, 18]]) for (let i = 0; i < 5; i++) P.detail(ell(x + Math.cos(i * 1.257) * 1.7, y + Math.sin(i * 1.257) * 1.7, 1.2, 1.2), '#fff4c4', { clip: p });
    P.band(p, [[-12, 2], [0, 2.8], [12, 2]], () => 1.6, '#fffaf0');
    stiff(p, [[[[-4, 4], [-6, 14], [-5, 25]], 1.8], [[[7, 4], [7, 14], [9, 25]], 2]], [[-10, 25, 6], [8, 25, 7]]);
    peg(-8);
    peg(8);
  } else {
    const c = kind === 'sock' ? ['#ffd2dc', '#ef7f98'] : ['#dccdf8', '#9a7cd8'];
    const p = curve([[-5.4, 0], [0, 0.6], [5.4, 0], [5, 8], [5.6, 15], [9, 19], [14, 21.4], [14.4, 26.4], [10, 29], [2, 28.4], [-5, 24], [-6, 14]]);
    solid(P, p, c[0], [-6, 0, 14, 29], { lc: edge(c[1]), lw: 1.3 });
    for (const y of [4, 10]) P.band(p, [[-8, y], [0, y + 0.8], [8, y]], () => 1.5, c[1]);
    P.detail(ell(13, 25, 4.6, 5), c[1], { clip: p });
    P.detail(ell(-4.6, 23, 4, 4.4), c[1], { clip: p });
    stiff(p, [[[[1.6, 1], [1, 12], [5, 20]], 1.5]], [[9, 28, 6]]);
    peg(0);
  }
});

export const propPieces = (L) => [
  castlePiece(), chairTowerPiece(), capPiece(), whistlePiece(), swanPiece(), swimRingPiece(), ...[0, 1, 2].map(hatPiece), ...['bucket', 'ball', 'flipflops'].map(heldSmall),
  cartPiece(), bellPiece(), wheelPiece(), reelStand(), reelPiece(), kitePiece(), ...KITE_BOWS.map((_, k) => bowPiece(k)), netPiece(), racketPiece(0), racketPiece(1), shuttlePiece(),
  poolToyBack(), plopPiece(), poolToyFront(), firePiece(), ...[0, 1, 2].map(flamePiece), stoolPiece(0), stoolPiece(1), stickPiece(), mallowPiece(), benchPiece(), cratePiece(), ...[0, 1, 2, 3].map(rocketPiece),
  matchPiece(), muffsPiece(), ...L.SIGNS.map((s) => signPiece(s.say, s.y)), ...L.LOLLIES.map((l, i) => lollyPiece(l.c, l.foot, i % 3)), ...WASH.map(washPiece),
];
