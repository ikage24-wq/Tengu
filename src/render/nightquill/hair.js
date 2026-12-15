// Warden Nightquill's hair and ear tufts (repainted 2026-12-15, the player: "are you ignoring the hair face eyes mouth all
// face features and hair features?"). The same design they were picked with: straight bangs just past the brows, two locks
// either side to the jaw, a soft bob behind paling to cream like an owl's breast, a slim braid, ear tufts growing in the
// hair. Every lock is drawn anew: the bangs fall out of one crown instead of hanging in flat strips, uneven in width like
// real hair; one band of light runs across the whole head, dripping a little into each lock (it was nine white strip
// lights); creases thin to nothing. Painted in the head's own units (its middle at the origin).
import { TAU, lerp, cr, poly, ell, ribbon, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';
import { crownShine } from '../bossart/hair.js';
import { lock, pointed, thin } from '../bossart/locks.js';
import { plume } from './plumes.js';
import { T, LWD } from './headtones.js';

// tawny chestnut from the roots, paling to cream at the ends
const paleFill = (y0, y1) => lin(0, y0, 0, y1, [[0, mixHex(T.HR.base, T.HR.hi, 0.12)], [0.4, T.HR.base], [0.74, mixHex(T.HR.base, T.HR.lt, 0.7)], [1, '#f8e6ca']]);
const capFill = () => lin(0, -32, 0, 4, [[0, mixHex(T.HR.base, T.HR.hi, 0.24)], [0.46, T.HR.base], [0.8, mixHex(T.HR.base, T.HR.sh1, 0.3)], [1, mixHex(T.HR.base, T.HR.lt, 0.34)]]);
const shineAt = (x) => -15.6 + 5.2 * (x / 20) ** 2;

// The band of light where it crosses one lock: a soft lens across its width, hanging a little lower in its middle
function halo(P, R, shape, line, W, shade, al = 1) {
  const c = cr(line, false, 14);
  const i0 = c.findIndex(([x, y]) => y > shineAt(x));
  if (i0 < 1) return;
  const q = c[i0];
  const d = [c[i0 + 1][0] - c[i0 - 1][0], c[i0 + 1][1] - c[i0 - 1][1]];
  const l = Math.hypot(...d) || 1;
  const [tx, ty] = [d[0] / l, d[1] / l];
  const w = W(i0 / c.length);
  const at = (k, v) => [q[0] - ty * k * w + tx * v, q[1] + tx * k * w + ty * v];
  for (const [g, h, col, a2, blur] of [[0.46, 2.9, R.lt, 0.6, 0.5], [0.36, 1.5, R.hi, 0.62, 0.22]]) {
    const s = -shade * 0.05;
    const up = cr([at(s - g, 0), at(s - g * 0.5, -h * 0.55), at(s, -h * 0.72), at(s + g * 0.5, -h * 0.5), at(s + g, 0.1)], false, 6);
    const dn = cr([at(s + g, 0.1), at(s + g * 0.5, h * 0.62), at(s + g * 0.08, h * 1), at(s - g * 0.42, h * 0.56), at(s - g, 0)], false, 6);
    P.detail(poly([...up, ...dn]), rgba(col, a2 * al), { clip: shape, blur });
  }
}

// ---------- The bangs ----------
// [line root..tip, width, shade side, main?, creases]; left to right, then two fine ones lying over them
export const FRINGE_LOCKS = (() => {
  const main = [[-18.2, 1.8, 7.8], [-12.8, 3, 9.2], [-6.8, 1.8, 8.2], [-0.8, 3.3, 9.4], [5, 1.9, 8], [11, 2.9, 9.2], [16.8, 1.3, 7.8]];
  const out = main.map(([x, y, w], i) => {
    const s = x < 1 ? -1 : 1;
    return [[[x * 0.3, -30.2], [x * 0.72, -24], [x * 0.93, -15], [x * 0.99, -6], [x * 1.01 + (i % 2 ? 0.3 : -0.2), y]], pointed(w, 3.3, 1.02, 0.42), s, true, i % 2 ? [[-s * 0.16, 0.34, 0.9], [s * 0.3, 0.5, 0.94]] : [[s * 0.06, 0.4, 0.92]]];
  });
  out.push([[[-1.4, -29], [-3.2, -21], [-4, -12], [-3.4, -2.6]], pointed(2.1, 2.6, 0.9, 0.3), -1, false, []]);
  out.push([[[3.2, -29], [7, -21], [8.1, -12], [7.7, -3.2]], pointed(2.1, 2.6, 0.9, 0.3), 1, false, []]);
  return out;
})();
export function fringeLockPiece(i) {
  return piece(`nq:fr:${i}`, [-28, -40, 28, 8], (P) => {
    const [line, w, sd, main, creases] = FRINGE_LOCKS[i];
    const shape = lock(P, T.HR, line, w, { shade: sd, fill: capFill(), creases, outline: main, lw: LWD * 0.72, edge: main ? 0.7 : 0.5, tipDark: 0 });
    halo(P, T.HR, shape, line, w, sd, main ? 1 : 0.8);
  }, { out: T.HR.out, lw: LWD });
}
// The crown: every lock grows out of one soft whorl at the top; lit from above, its sides turning away
const CROWN = [[23.4, -4], [24, -13.4], [20.4, -22.6], [12.2, -29], [0, -31.6], [-12.2, -29], [-20.4, -22.6], [-24, -13.4], [-23.4, -4]];
const EDGE = [[-20.4, 1], [-17.8, -6.4], [-13, -13], [-7.4, -16.8], [0, -18], [7.4, -16.8], [13, -13], [17.8, -6.4], [20.4, 1]];
export function topPiece() {
  const { HR } = T;
  return piece('nq:top', [-28, -40, 28, 8], (P) => {
    const cap = poly([...cr(EDGE, false, 10), ...cr(CROWN, false, 14)]);
    P.add(cap, capFill());
    for (const s of [-1, 1]) {
      P.detail(thin(cr([[s * 23.4, -6], [s * 22.6, -14], [s * 18.8, -22]], false, 10), 5.4), rgba(HR.sh1, s < 0 ? 0.55 : 0.38), { clip: cap, blur: 1.4 });
      for (const [x1, y1, x2, y2, al] of [[9, -28.6, 18.4, -21], [13, -26.6, 22, -14.6], [15.6, -23, 22.8, -8]].map((q, k) => [...q, 0.42 - k * 0.04])) P.detail(thin(cr([[s * 2, -30], [s * x1, y1], [s * x2, y2]], false, 10), 0.5), rgba(HR.sh2, al), { clip: cap });
    }
    crownShine(P, HR, cap, -24, CROWN.slice(1, 5).map(([x, y]) => [x - 1.6, y + 1.3]).reverse());
  }, { out: T.HR.out, lw: LWD });
}

// ---------- Either side of the face, under the crown to the jaw, the ends turning in ----------
export const SIDE_LOCKS = (s) => [
  [[[s * 18, -14], [s * 20.2, -2], [s * 20, 9], [s * 18.6, 16], [s * 15.6, 21]], (u) => pointed(6.6, 5, 0.75)(u) * (1 - 0.34 * u), -s],
  [[[s * 16.4, -12], [s * 17.6, -1], [s * 17, 8], [s * 15, 14.4]], (u) => pointed(4.3, 4.4, 0.8)(u) * (1 - 0.3 * u), -s],
];
export function sidePiece(s) {
  return piece(`nq:side:${s}`, [-28, -20, 28, 26], (P) => {
    SIDE_LOCKS(s).forEach(([line, w, sh], i) => lock(P, T.HR, line, w, { shade: sh, fill: paleFill(-12, 21), creases: i ? [[0, 0.24, 0.88]] : [[s * 0.14, 0.16, 0.9], [-s * 0.3, 0.36, 0.96]], ring: () => -1.5 + i * 2, shine: 0.6, tipDark: 0, edge: 0.62, lw: LWD * 0.8 }));
  }, { out: T.HR.out, lw: LWD });
}

// ---------- The bob behind the head: a deep mass in shadow, three full locks a side curling in under at the neck -------
const BACK = 40;
// [side, line root..tip, width, creases]
export const BACK_LOCKS = [-1, 1].flatMap((s) => [
  [s, [[s * 10, -26], [s * 22, -12], [s * 26.4, 4], [s * 26, 16.4], [s * 21.6, 25], [s * 16.6, 25.8]], 10.4, [[s * 0.18, 0.2, 0.93], [-s * 0.26, 0.42, 0.97]]],
  [s, [[s * 15, -22], [s * 25.6, -6], [s * 28.6, 9], [s * 27.4, 20.4], [s * 23.4, 27.4], [s * 19, 28]], 9.2, [[-s * 0.1, 0.2, 0.93], [s * 0.3, 0.46, 0.97]]],
  [s, [[s * 19, -16], [s * 27.8, 0], [s * 29.6, 12.4], [s * 28.2, 22.8], [s * 24, 29]], 7.2, [[0, 0.16, 0.92]]],
]);
// each lock's own outer edge, sagging to its point, one after another from right to left
const LOW = () => [[24.6, 14, 18.6, 28], [18.6, 28, 9.4, 28.6], [9.4, 28.6, -1.6, 29.6], [-1.6, 29.6, -11, 28.5], [-11, 28.5, -19.4, 27.8], [-19.4, 27.8, -24.6, 14]].flatMap(([x0, y0, x1, y1], i) => {
  if (i === 0) return cr([[x0, y0], [23.4, 23], [x1, y1]], false, 6);
  if (i === 5) return cr([[x0, y0], [-23.4, 23], [x1, y1]], false, 6);
  // (up from the last point to where this lock comes out from under it, then down its long side to its own)
  return cr([[x0, y0], [lerp(x0, x1, 0.16), Math.min(y0, y1) - 1.7], [lerp(x0, x1, 0.6), lerp(y0, y1, 0.6) - 0.7], [x1, y1]], false, 6);
});
export function backPiece() {
  const { HR } = T;
  return piece('nq:back', [-40, -46, 40, BACK], (P) => {
    // (its lower edge behind her neck: a few broad locks ending in soft points, uneven, never a straight line nor a frill)
    const top = cr([[-24.6, 14], [-26.4, 6], [-22.6, -6], [-21.6, -22], [-12.2, -30.6], [0, -32.4], [12.2, -30.6], [21.6, -22], [22.6, -6], [26.4, 6], [24.6, 14]], false, 10);
    const back = poly([...top, ...LOW()]);
    P.add(back, lin(0, -32, 0, 29, [[0, mixHex(HR.base, HR.sh1, 0.4)], [0.6, mixHex(HR.sh1, HR.sh2, 0.5)], [1, mixHex(HR.sh2, HR.sh1, 0.4)]]), true, { lw: LWD * 0.8 });
    P.detail(ell(0, 20, 17, 6), rgba(HR.deep, 0.6), { clip: back, blur: 1.6 });
  }, { out: T.HR.out, lw: LWD });
}
export function backLockPiece(i) {
  const [sd, line, w, creases] = BACK_LOCKS[i];
  return piece(`nq:back:${i}`, [-40, -46, 40, BACK], (P) => {
    lock(P, T.HR, line, (u) => pointed(w, 5, 0.75)(u) * (1 - 0.46 * u), { shade: -sd, fill: paleFill(-24, 28), creases, ring: () => -4 + (i % 3) * 2.6, shine: 0.6, edge: 0.6, tipDark: 0 });
  }, { out: T.HR.out, lw: LWD });
}

// ---------- The slim braid by the far temple: plaits folding over one another, a cream bow, a gold moon ----------
export function braidPiece() {
  const { HR } = T;
  return piece('nq:braid', [-28, -12, -10, 30], (P) => {
    const n = 8;
    const at = (k) => [lerp(-20.2, -18.9, k / n) + Math.sin(k * 0.7) * 0.25, lerp(-4.4, 17, k / n)];
    for (let k = 0; k < n; k++) {
      const [x, y] = at(k);
      const s = k % 2 ? 1 : -1;
      const w = 1 - k * 0.035;
      const M = (px, py) => [x + s * px * w, y + py];
      const pl = poly([...cr([M(-1.25, 2.5), M(-0.7, 0.5), M(0.7, -0.5), M(1.75, 0.1)], false, 6), ...cr([M(1.75, 0.1), M(1.85, 1.6), M(0.8, 3), M(-0.5, 3.5), M(-1.25, 2.5)], false, 6)]);
      P.add(pl, lin(x - 1.6, y + 2.8, x + 1.4, y - 0.4, [[0, HR.sh1], [0.5, HR.base], [1, mixHex(HR.base, HR.hi, 0.4)]]), true, { lw: LWD * 0.66, stroke: rgba(HR.deep, 0.6), slw: 0.24 });
      P.detail(thin(cr([M(-0.7, 2), M(0.3, 0.8), M(1.4, 0.7)], false, 6), 0.55), rgba(HR.hi, 0.75), { clip: pl });
      P.detail(thin(cr([M(-0.5, 2.9), M(0.6, 1.9), M(1.6, 1.4)], false, 6), 0.26), rgba(HR.deep, 0.6), { clip: pl });
    }
    const [ex, ey] = at(n);
    const tail = poly(ribbon(cr([[ex, ey - 0.4], [ex + 0.1, ey + 1.8], [ex + 0.7, ey + 4.2]], false, 8), pointed(2, 2.4, 0.9), { n: 1 }));
    P.add(tail, lin(0, ey, 0, ey + 4, [[0, HR.base], [1, '#f8e6ca']]), true, { lw: LWD * 0.6 });
    const o = { lc: '#7a5c44', lw: LWD * 0.55, stroke: rgba('#7a5c44', 0.7), slw: 0.2 };
    for (const s of [-1, 1]) {
      const loop = poly(cr([[ex, ey - 0.2], [ex + s * 1.3, ey - 1.5], [ex + s * 2.4, ey - 1.1], [ex + s * 2.3, ey + 0.6], [ex + s * 1.1, ey + 0.7]], true, 8));
      P.add(loop, lin(0, ey - 1.5, 0, ey + 0.8, [[0, '#fffdf6'], [1, '#dcc8aa']]), true, o);
      P.detail(thin(cr([[ex + s * 0.5, ey - 0.3], [ex + s * 1.5, ey - 0.4]], false, 5), 0.3), rgba('#8a6c4e', 0.7), { clip: loop });
    }
    P.add(ell(ex, ey - 0.2, 0.66, 0.74), rad(ex + 0.2, ey - 0.5, 1, [[0, '#fffdf6'], [1, '#dcc8aa']]), true, o);
    const [mx, my] = [ex + 0.1, ey + 1.7];
    const h = 0.7;
    const moon = poly([...Array.from({ length: 21 }, (_, i) => { const q = h + ((TAU - 2 * h) * i) / 20 - 0.5; return [mx + Math.cos(q) * 1.15, my + Math.sin(q) * 1.15]; }), [mx - 0.1, my - 0.1]]);
    P.add(moon, lin(mx - 1, my - 1, mx + 1, my + 1, [[0, '#fff2b8'], [0.5, '#f0c860'], [1, '#b87f22']]), true, { lc: '#7a5214', lw: LWD * 0.45, stroke: '#8a5e18', slw: 0.16 });
  }, { out: T.HR.out, lw: LWD });
}

// ---------- The ear tufts: three soft owl plumes a side, the middle one longest, leaning well out (never thin spikes or
// antlers); barred like her wings, their roots under the crown ----------
export function tuftPiece(s) {
  const { HD } = T;
  return piece(`nq:tuft:${s}`, [-46, -66, 46, -14], (P) => {
    const C = [T.DISC[0], HD.hi, HD.lt, HD.base, HD.sh2];
    for (const [ang, len, w, bow] of [[1.16, 14.6, 6.2, 0.9], [0.4, 14.4, 6, -0.6], [0.8, 20, 7.4, 0.6]]) plume(P, len, w, C, { x: s * 13.2, y: -23.6, turn: Math.PI + s * ang, bend: -s * bow, bars: 2, barCol: HD.base, tip: '#fff6e6', root: 0.62, round: 0.3, point: 0.95, splits: false, shaft: 0.7, edge: 0.5 });
    // (a puff of down where they grow)
    for (const [x, y, a2] of [[10.6, -26.6, 0.15], [13.6, -26.6, 0.75], [16, -24.4, 1.2]]) plume(P, 6, 4.4, [HD.hi, HD.hi, HD.lt, HD.base, HD.sh2], { x: s * x, y: y + 3, turn: Math.PI + s * a2, bars: 0, tip: T.DISC[0], root: 0.9, round: 0.3, point: 0.8, splits: false, shaft: 0.3, edge: 0.36 });
  }, { out: T.HR.out, lw: LWD });
}


