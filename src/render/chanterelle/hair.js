// Lady Chanterelle's hair and ears (repainted 2026-12-15, the player: "are you ignoring the hair face eyes mouth all
// face features and hair features?"). The same design she was picked with (a golden curtain fringe from a middle
// part, full back hair curling in at her shoulders, charcoal badger stripes beside her face, small round badger
// ears), every lock drawn anew: full where it grows out of the part, sweeping into one clean soft point; its creases
// thin to nothing at both ends, never a line that just stops; one light from the upper right; one ring of shine
// across the whole head. Painted in her head's own units (its middle at the origin).
import { cr, poly, ell, ribbon, sideOf, swell, rgba, mixHex, lin, rad, hairFill, piece } from '../bossart/kit.js';
import { clump, crownShine } from '../bossart/hair.js';
import { T, LWD } from './headtones.js';

const easeIn = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
// a lock's width: growing out of its root, full, then narrowing into a soft point
const pointed = (w, p = 2.4, q = 0.85, root = 1) => (u) => w * (root + (1 - root) * easeIn(u / 0.34)) * Math.max(0, 1 - u ** p) ** q + 0.12;
// a stretch of a line, from and to a share of its length
const part = (pts, a, b) => pts.slice(Math.round((pts.length - 1) * a), Math.round((pts.length - 1) * b) + 1);
// a stroke that thins to nothing at both ends
export const thin = (pts, w) => poly(ribbon(pts, swell(w, 0.02), { n: 1 }));

// One lock. R its colours; shade: the side turned from the light (+1 the line's left); creases: [across, from, to];
// ring: the height of the shine where it crosses, as a function of x (none: no shine).
function lock(P, R, line, W, { shade = 1, fill, creases = [], ring = null, shine = 1, tipDark = 0.4, edge = 0.6, lw = LWD, outline = true } = {}) {
  const c = cr(line, false, 14);
  const shape = poly(ribbon(c, W, { n: 1 }));
  P.add(shape, fill, outline, { lw });
  const [a, b] = [c[0], c[c.length - 1]];
  const grow = (col, al) => lin(...a, ...b, [[0, rgba(col, 0)], [0.3, rgba(col, al)], [1, rgba(col, al)]]);
  const side = (k) => sideOf(c, W, k, 1);
  // deeper toward its tip; its far side turned away; the light down its near side
  P.detail(shape, lin(...a, ...b, [[0, rgba(R.sh1, 0)], [0.55, rgba(R.sh1, 0)], [1, rgba(R.sh1, tipDark)]]), { clip: shape });
  P.detail(poly(ribbon(side(shade * 0.62), (u) => W(u) * 0.6, { n: 1 })), grow(R.sh1, 0.62), { clip: shape, blur: 0.8 });
  P.detail(poly(ribbon(side(shade * 0.95), (u) => W(u) * 0.2 + 0.1, { n: 1 })), grow(R.sh2, 0.55), { clip: shape, blur: 0.35 });
  P.detail(poly(ribbon(part(side(-shade * 0.5), 0.14, 0.9), (u) => W(0.14 + u * 0.76) * 0.26 * Math.sin(Math.PI * u) + 0.02, { n: 1 })), rgba(R.lt, 0.6), { clip: shape, blur: 0.45 });
  for (const [k, u0, u1, w = 0.4] of creases) P.detail(thin(part(side(k), u0, u1), w), rgba(R.sh2, 0.5), { clip: shape });
  // its own edges, so one lock reads in front of the next
  if (edge) for (const k of [-1, 1]) P.detail(thin(part(side(k), 0.16, 1), k === shade ? 1 : 0.75), rgba(R.deep, edge * (k === shade ? 0.85 : 0.6)), { clip: shape });
  if (ring) {
    for (const [k, len, al] of [[-shade * 0.18, 1, 1], [shade * 0.24, 0.6, 0.6]]) {
      const l = side(k);
      const at = l.findIndex(([x, y]) => y > ring(x));
      if (at < 0) continue;
      const n = Math.round(l.length * 0.1 * len) + 2;
      const seg = l.slice(Math.max(0, at - n), at + n + 1);
      if (seg.length < 4) continue;
      const w = W(at / l.length);
      P.detail(poly(ribbon(seg, swell(w * 0.34 * len, 0.02), { n: 1 })), rgba(R.hi, 0.6 * al * shine), { clip: shape, blur: 0.4 });
      P.detail(poly(ribbon(part(seg, 0.18, 0.82), swell(w * 0.13 * len, 0.02), { n: 1 })), rgba('#ffffff', 0.9 * al * shine), { clip: shape, blur: 0.08 });
    }
  }
  return shape;
}
const goldFill = () => lin(0, -31, 0, 8, [[0, mixHex(T.HR.base, T.HR.hi, 0.34)], [0.45, T.HR.base], [1, mixHex(T.HR.base, T.HR.sh1, 0.3)]]);
const shineAt = (x) => -16.8 + 5.4 * (x / 20) ** 2;

// ---------- The fringe: from the middle part, each side sweeping out round her face in three locks, the longest
// outermost, its tip turning out; a fine one over them ----------
// [line root to tip, width, shade side, main?, creases]
export const FRINGE_LOCKS = [-1, 1].flatMap((s) => [
  [[[s * 1, -27.2], [s * 9.6, -23.8], [s * 16.4, -15.8], [s * 19.6, -6.4], [s * 20.3, 1.2], [s * 22, 6]], pointed(9.6, 2.6, 0.9, 0.35), s, true, [[-s * 0.2, 0.16, 0.8], [s * 0.35, 0.3, 0.92]]],
  [[[s * 0.8, -26.4], [s * 6.8, -20.8], [s * 11.6, -13], [s * 14, -5.8], [s * 16.3, -0.2]], pointed(7.8, 2.6, 0.9, 0.35), s, true, [[-s * 0.15, 0.2, 0.86]]],
  [[[s * 0.5, -25.6], [s * 4, -19.6], [s * 6.8, -12.8], [s * 8, -7.8], [s * 10.2, -3.6]], pointed(5.9, 2.5, 0.9, 0.35), s, true, [[s * 0.1, 0.24, 0.88]]],
  [[[s * 0.8, -25.4], [s * 5.8, -19.4], [s * 9.6, -12.4], [s * 10.9, -6.8], [s * 12.9, -2.6]], pointed(2.5, 2.2, 0.9, 0.3), s, false, []],
]);
// (the fringe's main locks, for the shadow they cast on her face)
export const FRINGE = () => FRINGE_LOCKS.filter((l) => l[3]).map(([line, w, sh]) => clump(line, w, sh));
export function fringeLockPiece(i) {
  return piece(`ch:fr:${i}`, [-30, -40, 30, 10], (P) => {
    const [line, w, sd, main, creases] = FRINGE_LOCKS[i];
    lock(P, T.HR, line, w, { shade: sd, fill: goldFill(), creases, ring: shineAt, shine: main ? 1 : 0.7, outline: main, lw: LWD * 0.72, edge: main ? 0.62 : 0.4, tipDark: main ? 0.36 : 0.1 });
  }, { out: T.hairOut, lw: LWD });
}
// The crown: lit from above, the hair fanning out of a soft middle part, a ring of shine and a rim of light.
const EDGE = [[-21, -1], [-18.4, -9], [-13.6, -15.4], [-7.4, -20.4], [0, -26.4], [7.4, -20.4], [13.6, -15.4], [18.4, -9], [21, -1]];
const CROWN = [[23.4, -4], [24, -13.4], [20.4, -22.6], [12.2, -29], [0, -31.6], [-12.2, -29], [-20.4, -22.6], [-24, -13.4], [-23.4, -4]];
export function topPiece() {
  const { HR } = T;
  return piece('ch:top', [-28, -40, 28, 8], (P) => {
    const cap = poly([...cr(EDGE, false, 10), ...cr(CROWN, false, 14)]);
    P.add(cap, goldFill());
    for (const s of [-1, 1]) {
      P.detail(thin(cr([[s * 23, -8], [s * 22.2, -15], [s * 18.6, -22]], false, 10), 5), rgba(HR.sh1, s < 0 ? 0.5 : 0.34), { clip: cap, blur: 1.4 });
      for (const [x1, y1, x2, y2, al] of [[9, -29.4, 18.4, -22.4, 0.3], [12.6, -27.4, 21.6, -16.4, 0.36]]) P.detail(thin(cr([[s * 1, -30.4], [s * x1, y1], [s * x2, y2]], false, 10), 0.36), rgba(HR.sh2, al), { clip: cap });
    }
    crownShine(P, HR, cap, -24, CROWN.slice(1, 5).map(([x, y]) => [x - 1.6, y + 1.3]).reverse());
    // (the part: a soft dip where the two sides fall away from each other)
    P.detail(thin(cr([[0.3, -33], [0.2, -30.6], [0, -28]], false, 10), 2), rgba(HR.sh1, 0.5), { clip: cap, blur: 0.6 });
    P.detail(thin(cr([[0.4, -32.6], [0.2, -30.4], [0, -28.2]], false, 10), 0.45), rgba(HR.sh2, 0.7), { clip: cap });
  }, { out: T.hairOut, lw: LWD });
}

// ---------- The charcoal badger stripes beside her face, ending at her jaw (the player: "The arms are overlapping
// the black parts") ----------
export const SIDE = (s) => [[s * 18.6, -12], [s * 20.4, -1], [s * 20.2, 8.6], [s * 19, 15.6], [s * 17.2, 20.4], [s * 15.2, 23.4]];
// (the outline her head was approved with: it frames her jaw)
export const SIDE_W = (u) => (u < 0.55 ? 7.4 - 1.2 * (u / 0.55) : 6.2 * Math.cos(((u - 0.55) / 0.45) * Math.PI * 0.5) ** 0.85 + 0.35);
export function sidePiece(s) {
  const { HC } = T;
  return piece(`ch:side:${s}`, [-30, -20, 30, 40], (P) => {
    const fill = lin(0, -12, 0, 24, [[0, HC.sh1], [0.3, HC.base], [0.7, mixHex(HC.base, HC.sh1, 0.45)], [1, HC.sh1]]);
    const shape = lock(P, HC, SIDE(s), SIDE_W, { shade: -s, fill, creases: [[s * 0.15, 0.12, 0.94, 0.45], [-s * 0.4, 0.3, 0.9]], ring: () => 2.6, shine: 0.42, edge: 0.5, lw: LWD * 0.86 });
    P.detail(ell(s * 20, -8, 7, 5.4), rgba(HC.sh2, 0.7), { clip: shape, blur: 1.2 });
    if (s > 0) bow(P);
  }, { out: T.HC.out, lw: LWD });
}
// On her near stripe (2026-11-29, "rich, never plain"): a rust ribbon tied round it in a little bow like the one at her
// throat, two notched tails hanging, an acorn on one of them.
function bow(P) {
  const R = ['#f39a78', '#d2603f', '#a23c26', '#6a2416'];
  const o = { lc: R[3], lw: LWD * 0.6, stroke: rgba(R[3], 0.75), slw: 0.28 };
  const red = (x0, y0, x1, y1) => lin(x0, y0, x1, y1, [[0, R[0]], [0.45, R[1]], [1, R[2]]]);
  const wrap = poly(ribbon(cr([[17.7, 10.2], [21, 11.5], [24.6, 10.3]], false, 10), () => 2.1, { n: 1, caps: false }));
  P.add(wrap, red(20, 9.6, 20, 12.8), true, o);
  for (const [tx, ty, k] of [[19.4, 18.8, -1], [23, 18.2, 1]]) {
    const t = poly([...cr([[21, 11.6], [21 + k * 0.4, 14.6], [tx - 1.1, ty]], false, 8), [tx, ty - 1], ...cr([[tx + 1.1, ty + 0.1], [21 + k * 1.9, 14.4], [21.6, 11.6]], false, 8)]);
    P.add(t, red(21, 11, tx, ty), true, o);
  }
  P.stroke([[23, 17.4], [23.1, 19.4]], R[3], 0.3);
  P.add(poly(cr([[21.9, 19.9], [23.1, 22.6], [24.3, 19.9], [23.1, 19.3]], true, 8)), rad(22.8, 20.2, 2.4, [[0, '#e6b87c'], [1, '#8a5a30']]), true, { lc: '#4e3018', lw: LWD * 0.5 });
  P.add(poly(cr([[21.5, 20], [21.9, 18.9], [23.1, 18.5], [24.3, 18.9], [24.7, 20], [23.1, 20.4]], true, 8)), lin(0, 18.5, 0, 20.4, [[0, '#8e6238'], [1, '#5e3a20']]), true, { lc: '#4e3018', lw: LWD * 0.5 });
  for (const k of [-1, 1]) {
    const loop = poly(cr([[21, 11.2], [21 + k * 2.2, 8.9], [21 + k * 4.5, 8.7], [21 + k * 4.9, 11], [21 + k * 4.1, 13], [21 + k * 1.9, 12.4]], true, 10));
    P.add(loop, red(21, 8.6, 21, 13.2), true, o);
    P.detail(ell(21 + k * 1.2, 11.2, 1.5, 1), rgba(R[2], 0.75), { clip: loop, blur: 0.35 });
    P.detail(thin(cr([[21 + k * 0.9, 11], [21 + k * 2.3, 10.7], [21 + k * 3.7, 10.9]], false, 8), 0.34), rgba(R[3], 0.6), { clip: loop });
    P.detail(thin(cr([[21 + k * 1.8, 9.8], [21 + k * 3.3, 9.2], [21 + k * 4.4, 9.8]], false, 8), 0.55), rgba('#ffd2bc', 0.75), { clip: loop, blur: 0.12 });
  }
  const knot = ell(21, 11.3, 1.2, 1.35);
  P.add(knot, rad(21.2, 10.8, 1.9, [[0, R[0]], [0.6, R[1]], [1, R[2]]]), true, o);
}

// ---------- The hair behind her head (the player's pick, B of four: fluffy, the ends curling in at her shoulders) ----
const BACK = 40;
// [side, line root to tip, width, creases]
export const BACK_LOCKS = [-1, 1].flatMap((s) => [
  [s, [[s * 10, -26], [s * 22, -12], [s * 27.6, 6], [s * 26, 22], [s * 20, 30], [s * 16, 28.6]], 10, [[s * 0.2, 0.2, 0.92]]],
  [s, [[s * 15, -22], [s * 26, -6], [s * 30, 12], [s * 28, 26], [s * 22.6, 33], [s * 18.4, 32.2]], 9, [[-s * 0.1, 0.2, 0.92], [s * 0.4, 0.4, 0.96]]],
  [s, [[s * 19, -16], [s * 28.6, 0], [s * 31.4, 16], [s * 29.6, 28], [s * 25, 33]], 7, [[0, 0.16, 0.9]]],
]);
const deepFill = () => hairFill(T.HR, -40, 46, 0.04);
export function backPiece() {
  const { HR } = T;
  return piece('ch:back', [-40, -46, 40, BACK], (P) => {
    // (its lower edge in soft points hanging behind her neck, in shadow: never one straight cut line under her chin)
    const top = cr([[-24, 12], [-25, 4], [-23, -8], [-21.6, -22], [-12.2, -30.6], [0, -32.4], [12.2, -30.6], [21.6, -22], [23, -8], [25, 4], [24, 12]], false, 10);
    const low = [];
    for (const [x0, y0, x1, y1] of [[22, 33, 16.4, 31.6], [12.6, 34.6, 8.4, 32.4], [4.4, 35, 0, 32.8], [-4.4, 35, -8.4, 32.4], [-12.6, 34.6, -16.4, 31.6], [-22, 33, -24, 12]]) low.push([x0, y0], [x1, y1]);
    const back = poly([...top, ...cr([[24, 12], ...low], false, 6)]);
    P.add(back, lin(0, -32, 0, 34, [[0, mixHex(HR.base, HR.sh1, 0.4)], [0.6, mixHex(HR.sh1, HR.sh2, 0.45)], [1, mixHex(HR.sh2, HR.sh1, 0.35)]]), true, { lw: LWD * 0.8 });
    P.detail(ell(0, 25, 17, 6), rgba(HR.deep, 0.6), { clip: back, blur: 1.6 });
  }, { out: T.hairOut, lw: LWD });
}
export function backLockPiece(i) {
  const { HR } = T;
  const [sd, line, w, creases] = BACK_LOCKS[i];
  return piece(`ch:back:${i}`, [-42, -46, 42, BACK], (P) => {
    lock(P, HR, line, (u) => pointed(w, 4, 0.8)(u) * (1 - 0.42 * u), { shade: -sd, fill: deepFill(), creases, ring: () => 2 + (i % 3) * 2.4, shine: 0.7, edge: 0.6, tipDark: 0.5 });
  }, { out: T.hairOut, lw: LWD });
}

// ---------- Her ears: small and round, charcoal, their roots in her hair; a plush rim lit along its top, the bowl
// warm and deep, ivory fluff growing up out of it in soft points ----------
export function earPiece(sd) {
  const { HC } = T;
  return piece(`ch:ear:${sd}`, [-32, -48, 32, -18], (P) => {
    const E = (dx, dy) => [sd * 16.2 + sd * dx * 1.12, -30.6 + dy * 1.12];
    const rim = [];
    for (let k = 0; k <= 44; k++) {
      const an = Math.PI * (1.02 + (k / 44) * 0.96);
      // (plush and smooth, one soft tuft at its outer shoulder)
      const r = 5.75 + 0.45 * Math.exp(-(((k - 34) / 2.4) ** 2));
      rim.push(E(Math.cos(an) * r, Math.sin(an) * r * 0.97 + 0.6));
    }
    const ear = poly([...cr([E(-5.2, 9), E(-5.6, 5), rim[0]], false, 6), ...rim, ...cr([rim[44], E(5.6, 5), E(5.2, 9)], false, 6)]);
    P.add(ear, lin(0, -37.4, 0, -25, [[0, HC.lt], [0.4, HC.base], [1, HC.sh2]]), true, { lc: HC.out, lw: LWD * 0.9 });
    const bowlPts = cr([E(-3.5, 5), E(-3.8, 0.8), E(-2.4, -2.4), E(0, -3.5), E(2.4, -2.5), E(3.8, 0.6), E(3.5, 5)], true, 10);
    const bowl = poly(bowlPts);
    P.detail(bowl, lin(0, -35, 0, -26, [[0, '#d8a898'], [0.5, '#eec8b6'], [1, '#c89a88']]), { clip: ear });
    P.detail(thin(cr([E(-3.6, 1.2), E(-2.3, -2.2), E(0, -3.3), E(2.3, -2.3), E(3.6, 1)], false, 10), 1.5), rgba('#8a5a58', 0.6), { clip: [ear, bowl], blur: 0.4 });
    const tufts = [[-3.1, -2.9, -0.4], [3.1, 2.9, -0.2], [-1.7, -1.7, -1.9], [1.8, 1.8, -1.7], [0, 0.1, -2.5]];
    for (const [x0, x1, y1] of tufts) {
      const l = cr([E(x0 * 0.8, 6.4), E(x0 * 1.02, 2.4), E(x1, y1)], false, 10);
      const f = poly(ribbon(l, pointed(3.3, 1.7, 0.9), { n: 1 }));
      P.detail(f, lin(0, -33.4, 0, -25.4, [[0, '#fffefa'], [0.5, '#f8eedc'], [1, '#d8c4a6']]), { clip: ear, stroke: rgba('#b49a78', 0.55), slw: 0.22 });
      P.detail(thin(part(l, 0.35, 0.92), 0.3), rgba('#c8b08c', 0.6), { clip: [ear, f] });
    }
    P.detail(ell(...E(0, 5.4), 5.6, 2.4), rgba(HC.sh2, 0.55), { clip: ear, blur: 0.8 });
    P.detail(thin(cr([E(-4.7, 0), E(-3.4, -3.3), E(0, -4.8), E(3.2, -3.5), E(4.6, -0.6)], false, 10), 0.9), rgba(HC.hi, 0.85), { clip: ear, blur: 0.25 });
  }, { out: T.HC.out, lw: LWD * 0.9 });
}

// ---------- The hairpin by her far temple: a little red mushroom on a brass pin, a leaf behind it, slid into the
// fringe and riding the lock it's slid into ----------
export function pinPiece() {
  return piece('ch:pin', [-26, -24, -10, -6], (P) => {
    const dark = '#7a2a20';
    P.detail(thin(cr([[-16.6, -14.6], [-18.8, -11.8], [-21, -9.2]], false, 8), 0.95), '#8a5a1e');
    P.detail(thin(cr([[-16.7, -14.8], [-18.9, -12], [-21, -9.5]], false, 8), 0.5), '#f0cc70');
    const leaf = poly(cr([[-16.4, -15.4], [-14.2, -17.2], [-11.8, -16.6], [-13.4, -14.4]], true, 10));
    P.add(leaf, lin(-16, -17, -13, -14, [[0, '#a2c062'], [1, '#54782e']]), true, { lc: '#34501c', lw: LWD * 0.5 });
    P.detail(thin(cr([[-16, -15.5], [-14, -16], [-12.2, -16.4]], false, 6), 0.3), rgba('#e2eeb0', 0.8), { clip: leaf });
    const stem = poly(cr([[-18.4, -16.2], [-16.4, -15.6], [-16.5, -13.6], [-17.6, -13], [-18.7, -13.8]], true, 10));
    P.add(stem, lin(-18.6, 0, -16.2, 0, [[0, '#d8c4a0'], [0.6, '#fff6e2'], [1, '#e8d6b4']]), true, { lc: dark, lw: LWD * 0.5 });
    const capP = poly(cr([[-20.6, -16], [-20, -18.4], [-17.8, -20], [-15.2, -19.2], [-13.9, -16.8], [-14.6, -15.4], [-17.2, -15.1], [-19.8, -15.2]], true, 10));
    P.add(capP, rad(-16.6, -18.6, 5, [[0, '#ff9a84'], [0.5, '#e4523e'], [1, '#a82e24']]), true, { lc: dark, lw: LWD * 0.6 });
    P.detail(thin(cr([[-20, -15.7], [-17.2, -15.3], [-14.3, -15.9]], false, 8), 0.7), rgba('#7a1e18', 0.6), { clip: capP });
    for (const [x, y, r] of [[-18.7, -17.5, 0.62], [-16.7, -18.7, 0.5], [-15.4, -17, 0.6], [-17.2, -16.5, 0.42]]) P.detail(ell(x, y, r, r * 0.82, 0.2), '#fff6ea', { clip: capP });
    P.detail(ell(-17.8, -19, 1, 0.34, -0.4), rgba('#ffffff', 0.75), { clip: capP, blur: 0.1 });
  }, { out: T.hairOut, lw: LWD });
}
export const sideClumps = () => [-1, 1].map((sd) => clump(SIDE(sd), SIDE_W, -sd));
