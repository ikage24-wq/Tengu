// Mother Alder's hair, ears and crown (repainted 2026-12-15, the player: "are you ignoring the hair face eyes mouth all
// face features and hair features?"). The same design she was picked with, inside the same outline: moss green from a side
// part, a fringe sweeping across her forehead to her far temple, long locks either side past her shoulders, long soft
// waves down her back paling to sage, a slim flower braid, ivy, lichen and blossoms caught in it, leaf ears, a circlet of
// woven twigs. Every lock is drawn anew: full where it grows and ending in one clean soft point, its creases thinning to
// nothing; one band of light across the whole head (it was a row of white strip lights). Painted in the head's own units
// (its middle at the origin); drawn NX as wide (headtones.js).
import { TAU, lerp, cr, poly, smooth, ell, ribbon, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';
import { crownShine } from '../bossart/hair.js';
import { lock, pointed, thin, halo } from '../bossart/locks.js';
import { T, LWD } from './headtones.js';

// moss green down from the roots, paling to sage at the ends
const paleFill = (y0, y1) => lin(0, y0, 0, y1, [[0, mixHex(T.HR.base, T.HR.hi, 0.12)], [0.4, T.HR.base], [0.75, mixHex(T.HR.base, T.HR.lt, 0.6)], [1, '#d4ecd8']]);
const capFill = () => lin(0, -31, 0, 2, [[0, mixHex(T.HR.base, T.HR.hi, 0.24)], [0.46, T.HR.base], [0.82, mixHex(T.HR.base, T.HR.sh1, 0.36)], [1, mixHex(T.HR.base, T.HR.lt, 0.2)]]);
const shineAt = (x) => -17 + 5.4 * (x / 20) ** 2;

// ---------- Small things that grow in it ----------
// A blossom: five round petals blushing to the middle, each with its own edge, a gold heart.
export function blossom(P, x, y, r, rot = 0) {
  const { BLOOM } = T;
  for (let k = 0; k < 5; k++) {
    const an = rot + (k / 5) * TAU;
    const c = Math.cos(an);
    const s = Math.sin(an);
    const M = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r];
    const pt = poly(cr([M(0.08, 0), M(0.5, -0.42), M(0.98, -0.36), M(1.06, -0.04), M(0.98, 0.36), M(0.5, 0.42)], true, 4));
    P.add(pt, rad(x, y, r * 1.1, [[0, BLOOM[2]], [0.5, BLOOM[1]], [1, BLOOM[0]]]), true, { lc: '#a8506a', lw: LWD * 0.5, stroke: rgba(BLOOM[3], 0.8), slw: r * 0.08 });
  }
  P.detail(ell(x, y, r * 0.28, r * 0.28), rad(x - r * 0.08, y - r * 0.1, r * 0.34, [[0, '#fff0a8'], [0.6, '#f6c450'], [1, '#d08a28']]));
}
// A leaf: lit along its upper half, a pale midrib, side veins.
export function leaf(P, x, y, len, ang, w = 1) {
  const { LEAF } = T;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const L = (u, v) => [x + c * u * len - s * v * len * w, y + s * u * len + c * v * len * w];
  const up = cr([L(0, 0), L(0.16, -0.17), L(0.42, -0.28), L(0.74, -0.18), L(1, 0)], false, 5);
  const dn = cr([L(1, 0), L(0.7, 0.19), L(0.4, 0.27), L(0.15, 0.15), L(0, 0)], false, 5);
  const sh = poly([...up, ...dn]);
  P.add(sh, LEAF[2], true, { lc: '#2e5420', lw: LWD * 0.6, stroke: rgba('#2e5420', 0.7), slw: 0.16 });
  P.detail(poly([...up, L(0.5, 0.02), L(0, 0)]), LEAF[1], { clip: sh });
  P.detail(thin(cr([L(0.04, 0), L(0.5, 0.015), L(0.96, 0)], false, 5), len * 0.06), rgba(LEAF[0], 0.95), { clip: sh });
  for (const u of [0.3, 0.52, 0.72]) P.detail(thin([L(u, 0), L(u + 0.1, 0.1), L(u + 0.17, 0.18)], len * 0.035), rgba(LEAF[3], 0.7), { clip: sh });
}

// ---------- Her fringe, from her side part (over her near eye): swept across her forehead to her far temple, three locks
// falling the other way; two fine ones lying over them ----------
// [line root..tip, width, shade side, main?, creases]
export const FRINGE_LOCKS = [
  [[[10.6, -26.8], [15, -19], [18, -11], [19, -2.6]], pointed(8, 3.2, 1, 0.5), 1, true, [[-0.1, 0.36, 0.92]]],
  [[[8.6, -27.4], [11.4, -19], [13.8, -11], [14.8, -3.2]], pointed(9, 3.2, 1.05, 0.5), 1, true, [[0.2, 0.42, 0.94], [-0.2, 0.56, 0.9]]],
  [[[7.2, -27.6], [8.2, -18], [8.8, -10], [8, -2.4]], pointed(8.4, 3, 1.05, 0.5), 1, true, [[0.06, 0.38, 0.92]]],
  [[[1.2, -28.4], [-5.2, -20.4], [-12.8, -12], [-19, -0.8]], pointed(8.8, 3.4, 1, 0.5), -1, true, [[0.1, 0.36, 0.94], [-0.26, 0.5, 0.9]]],
  [[[3, -28.4], [-1.4, -19.4], [-9, -11], [-15.2, -2.8]], pointed(9.6, 3.2, 1.05, 0.5), -1, true, [[-0.14, 0.4, 0.94]]],
  [[[4.6, -28.2], [1.8, -18.4], [-4.2, -9.6], [-9.6, -2]], pointed(9.8, 3.2, 1.05, 0.5), -1, true, [[0.16, 0.36, 0.92], [-0.24, 0.54, 0.95]]],
  [[[6, -28], [5, -18], [2.2, -9], [-1.6, -1.2]], pointed(9.2, 3.2, 1.05, 0.5), -1, true, [[-0.06, 0.4, 0.94]]],
  [[[3.6, -27.4], [0.6, -17.6], [-6, -7.4]], pointed(2.3, 2.6, 0.9, 0.3), -1, false, []],
  [[[8.2, -27], [11, -18], [12, -7]], pointed(2.2, 2.6, 0.9, 0.3), 1, false, []],
];
export function fringeLockPiece(i) {
  return piece(`al:fr:${i}`, [-28, -40, 28, 8], (P) => {
    const [line, w, sd, main, creases] = FRINGE_LOCKS[i];
    const shape = lock(P, T.HR, line, w, { shade: sd, fill: capFill(), creases, outline: main, lw: LWD * 0.72, edge: main ? 0.7 : 0.5, tipDark: 0 });
    halo(P, T.HR, shape, line, w, sd, shineAt, main ? 0.9 : 0.7);
  }, { out: T.HR.out, lw: LWD });
}
// The crown of her head: every lock grows out from the part; lit from above, its sides turning away
const CROWN = [[23.6, -4], [24.2, -13.4], [20.6, -22.8], [12.4, -29.2], [0, -31.8], [-12.4, -29.2], [-20.6, -22.8], [-24.2, -13.4], [-23.6, -4]];
const EDGE = [[-20.2, 1], [-17.6, -6.4], [-12.8, -13], [-7.2, -16.8], [0, -18], [7.2, -16.8], [12.8, -13], [17.6, -6.4], [20.2, 1]];
export function topPiece() {
  const { HR } = T;
  return piece('al:top', [-28, -40, 28, 8], (P) => {
    const cap = poly([...cr(EDGE, false, 10), ...cr(CROWN, false, 14)]);
    P.add(cap, capFill());
    for (const s of [-1, 1]) P.detail(thin(cr([[s * 23.6, -6], [s * 22.8, -14], [s * 19, -22]], false, 10), 5.4), rgba(HR.sh1, s < 0 ? 0.55 : 0.38), { clip: cap, blur: 1.4 });
    for (const [x1, y1, x2, y2, al] of [[-5, -29, -16, -21.6, 0.42], [-8, -27, -21, -14, 0.38], [-10, -23.6, -22.6, -7, 0.34], [13, -27.4, 19.4, -19.6, 0.42], [15.6, -24, 22.6, -10, 0.36]]) P.detail(thin(cr([[6, -30.4], [x1, y1], [x2, y2]], false, 10), 0.5), rgba(HR.sh2, al), { clip: cap });
    crownShine(P, HR, cap, -24, CROWN.slice(1, 5).map(([x, y]) => [x - 1.6, y + 1.3]).reverse());
    // (the part itself)
    P.detail(thin(cr([[6.6, -31.6], [6.2, -28.6], [5.4, -25.4]], false, 6), 0.9), rgba(HR.sh2, 0.75), { clip: cap });
  }, { out: T.HR.out, lw: LWD });
}

// ---------- The long locks either side of her face, from under the crown past her jaw to her shoulders ----------
export const SIDE_LOCKS = (s) => [
  [[[s * 18.4, -14], [s * 20.8, 0], [s * 21, 12], [s * 20, 24], [s * 17.8, 35]], (u) => pointed(7.2, 4.4, 0.8)(u) * (1 - 0.2 * u), -s],
  [[[s * 16.6, -12], [s * 18.2, 2], [s * 17.8, 14], [s * 16, 25]], (u) => pointed(4.6, 4, 0.8)(u) * (1 - 0.2 * u), -s],
];
export function sidePiece(s) {
  const { HR } = T;
  return piece(`al:side:${s}`, [-30, -20, 30, 40], (P) => {
    SIDE_LOCKS(s).forEach(([line, w, sh], i) => lock(P, HR, line, w, { shade: sh, fill: paleFill(-14, 36), creases: i ? [[0, 0.2, 0.9]] : [[s * 0.16, 0.14, 0.9], [-s * 0.26, 0.34, 0.96]], ring: () => -2 + i * 3, shine: 0.6, tipDark: 0, edge: 0.62, lw: LWD * 0.8 }));
    // an ivy vine winding down the long lock from under her crown, small heart-shaped leaves along it
    const c = cr(SIDE_LOCKS(s)[0][0], false, 14);
    const n = c.length - 1;
    const ivy = Array.from({ length: 31 }, (_, k) => {
      const u = 0.16 + (k / 30) * 0.7;
      const [x, y] = c[Math.round(u * n)];
      return [x + Math.sin(u * Math.PI * 5.4) * 1.7 * s, y];
    });
    P.detail(thin(ivy.map(([x, y]) => [x + 0.14, y + 0.2]), 0.8), rgba(HR.deep, 0.5), { blur: 0.2 });
    P.stroke(ivy, '#3e6a2a', 0.4);
    P.stroke(ivy.map(([x, y]) => [x - 0.08, y - 0.06]), '#86b458', 0.16);
    for (let k = 3; k < 30; k += 5) {
      const [x, y] = ivy[k];
      const d = (k % 2 ? 0.5 : -0.5) * s;
      const r = 1.5 - k * 0.012;
      const C = Math.cos(d);
      const S = Math.sin(d);
      const M = (u, v) => [x + (C * u - S * v) * r, y + (S * u + C * v) * r];
      const hp = poly(cr([M(0, 1.25), M(-0.72, 0.5), M(-1.04, -0.24), M(-0.66, -0.84), M(0, -0.46), M(0.66, -0.84), M(1.04, -0.24), M(0.72, 0.5)], true, 4));
      P.add(hp, lin(x, y - r, x, y + r, [[0, '#c4e28a'], [0.5, '#82b850'], [1, '#54882e']]), true, { lc: '#2e5420', lw: LWD * 0.5, stroke: rgba('#2e5420', 0.7), slw: 0.14 });
      P.detail(thin([M(0, -0.4), M(0.02, 0.3), M(0, 1)], 0.2), rgba('#f0fad0', 0.9), { clip: hp });
    }
    if (s < 0) blossom(P, -22.6, 15.6, 1.5, 0.4);
    else blossom(P, 21.2, 27.4, 1.35, 0.9);
  }, { out: HR.out, lw: LWD });
}

// ---------- The hair behind her: a deep mass from the crown, three long waves a side down past her shoulder blades ------
const BACK = 78;
// [side, line root..tip, width, creases]
export const BACK_LOCKS = [-1, 1].flatMap((s) => [
  [s, [[s * 10, -26], [s * 21, -10], [s * 25.6, 10], [s * 23.4, 32], [s * 25.2, 52], [s * 19.6, 72]], 11, [[s * 0.2, 0.18, 0.92], [-s * 0.24, 0.36, 0.97]]],
  [s, [[s * 15, -22], [s * 25, -6], [s * 28.4, 14], [s * 26, 36], [s * 27.4, 56], [s * 23, 76]], 10, [[-s * 0.1, 0.18, 0.92], [s * 0.3, 0.4, 0.97]]],
  [s, [[s * 19, -16], [s * 27.4, 0], [s * 29.8, 18], [s * 27.8, 40], [s * 28.8, 58], [s * 26.6, 73]], 7.6, [[0, 0.14, 0.93]]],
]);
export function backPiece() {
  const { HR } = T;
  return piece('al:back', [-40, -46, 40, BACK], (P) => {
    const pts = [[22.8, -6], [27, 10], [27.6, 30], [25.4, 52], [20, 66], [13, 72.6], [8.6, 67.6], [1.6, 74], [-5, 67.8], [-11.6, 73], [-20, 66], [-25.4, 52], [-27.6, 30], [-27, 10], [-22.8, -6], [-21.8, -22], [-12.4, -30.8], [0, -32.6], [12.4, -30.8], [21.8, -22]];
    const back = smooth(pts, 5);
    P.add(back, lin(0, -32, 0, 72, [[0, mixHex(HR.base, HR.sh1, 0.4)], [0.6, mixHex(HR.sh1, HR.sh2, 0.45)], [1, mixHex(HR.sh1, HR.base, 0.3)]]));
    P.detail(ell(0, 24, 17, 8), rgba(HR.deep, 0.5), { clip: back, blur: 2 });
    // (seen between her arm and her side: long falling strands, dark and light)
    for (const [x, d, w] of [[-18, 1, 1], [-13, 0, 0.8], [-8, 1, 1.1], [-3, 0, 0.8], [3, 1, 1], [8, 0, 0.9], [13, 1, 1.1], [18, 0, 0.9]]) P.detail(thin(cr([[x * 0.8, 10], [x, 34], [x * 0.94, 54], [x * 1.02, 70]], false, 10), w), d ? rgba(HR.deep, 0.5) : rgba(HR.lt, 0.34), { clip: back, blur: 0.2 });
  }, { out: T.HR.out, lw: LWD });
}
export function backLockPiece(i) {
  const { HR, LICHEN } = T;
  const [sd, line, w, creases] = BACK_LOCKS[i];
  return piece(`al:back:${i}`, [-40, -46, 40, BACK + 2], (P) => {
    lock(P, HR, line, (u) => pointed(w, 5, 0.75)(u) * (1 - 0.44 * u), { shade: -sd, fill: paleFill(-28, 76), creases, ring: () => -3 + (i % 3) * 2.8, shine: 0.6, edge: 0.6, tipDark: 0 });
    // (blossoms caught in it, and lichen: small pale rosettes of round frills)
    if (i === 2) blossom(P, -28.4, 23, 1.7, 0.3);
    if (i === 5) blossom(P, 27.4, 45, 1.5, 1);
    const lich = { 1: [-27, 41, 1.8], 4: [27.4, 59, 1.6] }[i];
    if (!lich) return;
    const [x, y, r] = lich;
    P.detail(ell(x + 0.3, y + 0.6, r * 1.3, r), rgba(HR.deep, 0.45), { blur: 0.4 });
    for (const [n, q, k0] of [[6, 1, 0], [4, 0.5, 1]]) for (let k = 0; k < n; k++) {
      const an = (k / n) * TAU + q;
      P.detail(ell(x + Math.cos(an) * r * 0.66 * q, y + Math.sin(an) * r * 0.54 * q, r * 0.46, r * 0.38), lin(x, y - r, x, y + r, [[0, LICHEN[k0 ? 0 : 1]], [1, LICHEN[2]]]), { stroke: rgba('#7c9474', 0.6), slw: 0.12 });
    }
  }, { out: T.HR.out, lw: LWD });
}

// ---------- Her flower braid, in front of her far side lock: plaits folding over one another, blossoms woven in, a rose
// ribbon at its end ----------
export function braidPiece() {
  const { HR } = T;
  return piece('al:braid', [-28, -16, -6, 42], (P) => {
    const n = 10;
    const at = (k) => [lerp(-17.4, -15.6, k / n) + Math.sin(k * 0.7) * 0.35, lerp(-7, 28.6, k / n)];
    for (let k = 0; k < n; k++) {
      const [x, y] = at(k);
      const s = k % 2 ? 1 : -1;
      const w = 1.12 - k * 0.03;
      const M = (px, py) => [x + s * px * w, y + py * 1.36];
      const pl = poly([...cr([M(-1.25, 2.5), M(-0.7, 0.5), M(0.7, -0.5), M(1.75, 0.1)], false, 6), ...cr([M(1.75, 0.1), M(1.85, 1.6), M(0.8, 3), M(-0.5, 3.5), M(-1.25, 2.5)], false, 6)]);
      P.add(pl, lin(x - 1.6, y + 3.6, x + 1.4, y - 0.4, [[0, HR.sh1], [0.5, HR.base], [1, mixHex(HR.base, HR.hi, 0.4)]]), true, { lw: LWD * 0.66, stroke: rgba(HR.deep, 0.7), slw: 0.26 });
      P.detail(thin(cr([M(-0.7, 2), M(0.3, 0.8), M(1.4, 0.7)], false, 6), 0.6), rgba(HR.hi, 0.75), { clip: pl });
      P.detail(thin(cr([M(-0.5, 2.9), M(0.6, 1.9), M(1.6, 1.4)], false, 6), 0.28), rgba(HR.deep, 0.6), { clip: pl });
    }
    for (const [k, dx] of [[1.4, -1.3], [4.4, 1.1], [7.4, -1]]) {
      const [x, y] = at(k);
      blossom(P, x + dx, y + 1, 1.35, k);
    }
    const [ex, ey] = at(n);
    const tail = poly(ribbon(cr([[ex, ey - 0.4], [ex + 0.1, ey + 2], [ex + 0.8, ey + 5.4]], false, 8), pointed(2.5, 2.4, 0.9), { n: 1 }));
    P.add(tail, lin(0, ey, 0, ey + 5, [[0, HR.base], [1, '#d4ecd8']]), true, { lw: LWD * 0.6 });
    P.detail(thin(cr([[ex, ey + 0.4], [ex + 0.2, ey + 2.4], [ex + 0.7, ey + 4.6]], false, 6), 0.4), rgba(HR.sh2, 0.6), { clip: tail });
    const o = { lc: '#9c405e', lw: LWD * 0.55, stroke: rgba('#9c405e', 0.75), slw: 0.2 };
    for (const s of [-1, 1]) {
      const end = poly(cr([[ex, ey], [ex + s * 0.9, ey + 1.6], [ex + s * 1.5, ey + 3.2], [ex + s * 0.7, ey + 2.9], [ex + s * 0.1, ey + 1.2]], true, 5));
      P.add(end, lin(0, ey, 0, ey + 3, [[0, '#d66a8a'], [1, '#f49ab2']]), true, o);
      const loop = poly(cr([[ex, ey - 0.2], [ex + s * 1.3, ey - 1.6], [ex + s * 2.6, ey - 1.1], [ex + s * 2.5, ey + 0.6], [ex + s * 1.1, ey + 0.7]], true, 8));
      P.add(loop, lin(0, ey - 1.6, 0, ey + 0.8, [[0, '#ffd2dc'], [0.5, '#f49ab2'], [1, '#d66a8a']]), true, o);
      P.detail(thin(cr([[ex + s * 0.5, ey - 0.3], [ex + s * 1.6, ey - 0.5]], false, 5), 0.34), rgba('#9c405e', 0.75), { clip: loop });
    }
    P.add(ell(ex, ey - 0.2, 0.7, 0.8), rad(ex + 0.2, ey - 0.5, 1, [[0, '#ffd2dc'], [1, '#d66a8a']]), true, o);
  }, { out: T.HR.out, lw: LWD });
}

// ---------- Her leaf ears: long, out and up from under her hair, her skin turning new-leaf green toward the tip ---------
export function earPiece(s) {
  const { SK, LEAF } = T;
  return piece(`al:ear:${s}`, [-34, -14, 34, 16], (P) => {
    const M = (x, y) => [s * x, y];
    const tip = M(31, -10.4);
    const ear = poly([...cr([M(18.6, 8), M(23.4, 6.4), M(27.8, 1.2), tip], false, 8), ...cr([tip, M(26.4, -5.8), M(22.2, -3.8), M(18.6, -1.6)], false, 8)]);
    P.add(ear, lin(s * 19, 2, tip[0], tip[1], [[0, SK.base], [0.45, mixHex(SK.base, LEAF[0], 0.45)], [0.8, mixHex(LEAF[0], LEAF[1], 0.55)], [1, mixHex(LEAF[1], LEAF[2], 0.35)]]), true, { lc: T.out, lw: LWD * 0.9 });
    // the fold of it: its inner hollow in warm shade, its rim standing up round that, a fine vein, a light along its back
    const hollow = poly([...cr([M(20, 5.4), M(23.8, 3.4), M(26.8, -0.6), M(28.4, -5.6)], false, 7), ...cr([M(28.4, -5.6), M(25, -2.6), M(22, -0.8), M(20, 0.8)], false, 7)]);
    P.detail(hollow, lin(s * 20, 0, s * 28, -5, [[0, rgba(SK.sh2, 0.9)], [0.55, rgba(SK.sh1, 0.85)], [1, rgba(LEAF[2], 0.4)]]), { clip: ear, blur: 0.35 });
    P.detail(thin(cr([M(20, 1), M(24.6, -2), M(28.8, -6.8)], false, 8), 0.8), rgba(SK.deep, 0.5), { clip: ear, blur: 0.2 });
    P.detail(thin(cr([M(20.4, 3.6), M(24.8, 0.2), M(29.4, -7.6)], false, 8), 0.5), rgba('#fbffe0', 0.95), { clip: ear });
    for (const [x, y] of [[23, 1.8], [25.6, -0.8], [27.6, -3.8]]) P.detail(thin([M(x, y), M(x + 0.9, y + 0.7), M(x + 1.5, y + 1.8)], 0.26), rgba(LEAF[2], 0.6), { clip: ear });
    P.detail(thin(cr([M(21, 6.6), M(26.4, 2.4), M(30, -6.8)], false, 8), 0.9), rgba('#ffffff', 0.7), { clip: ear, blur: 0.2 });
  }, { out: T.out, lw: LWD });
}

// ---------- Her crown: a circlet of two twigs woven round each other, leaves leaning along it, three short twigs rising
// with a pair of young leaves each (never antlers), blossoms at its front ----------
export function crownPiece() {
  const { WOOD } = T;
  return piece('al:crown', [-30, -50, 30, -4], (P) => {
    const arc = cr([[-20.6, -19.4], [-16.6, -25.6], [-9.6, -30], [0, -31.8], [9.6, -30], [16.6, -25.6], [20.6, -19.4]], false, 12);
    for (const [x0, y0, x1, y1] of [[-9, -29.6, -11, -38], [0.6, -31.6, 1.2, -40.4], [9.6, -29.6, 12, -37.6]]) {
      const l = cr([[x0, y0], [lerp(x0, x1, 0.5) + 0.7, lerp(y0, y1, 0.5)], [x1, y1]], false, 8);
      const tw = poly(ribbon(l, (u) => 1.5 - u * 0.7, { n: 1 }));
      P.add(tw, lin(x0 - 1, 0, x0 + 1, 0, [[0, WOOD.sh], [0.5, WOOD.base], [1, WOOD.hi]]), true, { lc: WOOD.out, lw: LWD * 0.8 });
      // (a knot where an old shoot was)
      P.detail(ell(l[5][0] + 0.1, l[5][1], 0.34, 0.24), rgba(WOOD.out, 0.7), { clip: tw });
      leaf(P, x1, y1 + 0.4, 4.2, -Math.PI / 2 - 0.62, 1.25);
      leaf(P, x1, y1 + 0.4, 3.9, -Math.PI / 2 + 0.66, 1.25);
    }
    // (the circlet: each twig goes over where the other goes under)
    const n = arc.length - 1;
    const turns = 5;
    const run = (ph) => arc.map(([x, y], i) => [x, y + Math.sin((i / n) * Math.PI * turns + ph) * 0.95]);
    const twig = (pts) => {
      const tw = poly(ribbon(pts, () => 1.5, { n: 1 }));
      P.add(tw, lin(0, -33, 0, -18, [[0, WOOD.lt], [1, WOOD.base]]), true, { lc: WOOD.out, lw: LWD * 0.8, stroke: rgba(WOOD.out, 0.7), slw: 0.2 });
      P.detail(thin(pts.map(([x, y]) => [x + 0.1, y - 0.4]), 0.44), rgba(WOOD.hi, 0.9), { clip: tw });
      P.detail(thin(pts.map(([x, y]) => [x, y + 0.42]), 0.4), rgba(WOOD.sh, 0.8), { clip: tw });
    };
    const A = run(0);
    const B = run(Math.PI);
    twig(A);
    twig(B);
    for (let k = 0; k < turns; k += 2) twig(A.slice(Math.round(((k + 0.12) / turns) * n), Math.round(((k + 0.88) / turns) * n) + 1));
    [[-18.6, -22.4, -2.6], [-13.6, -27.6, -2.2], [-4.6, -31.2, -1.9], [5, -31.2, -1.2], [14, -27.6, -0.9], [19, -22.2, -0.5]].forEach(([x, y, a], i) => leaf(P, x, y, 4.8 - (i % 2) * 0.5, a, 1.1));
    blossom(P, -15.2, -25.6, 2.5, 0.3);
    blossom(P, 3.4, -31.6, 2.3, 0.9);
    blossom(P, 16.8, -24.6, 2, 0.1);
    blossom(P, -21.2, -10.4, 2.1, 0.6);
  }, { out: WOOD.out, lw: LWD });
}
