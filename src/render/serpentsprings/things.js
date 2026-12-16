// The things that stand on the springs: signs, doors, taps, Grandma's bathhouse and what's in and round it. Each is
// drawn round the middle of its own foot, lit from the upper left, outlined in its own colour. Where they stand is the
// map's (layout.js).
import { piece } from '../bossart/kit.js';
import { C, INK, LW, hash, box, ell, up, round, foot, bush, soft, poly, cr, lin, rgba, mixHex, ribbon } from './paint.js';
import { write, wide } from './letters.js';

const R = C.rock;
const W = C.wood;
const WOOD = { out: INK.wood, lw: LW };
const STONE = { out: INK.stone, lw: LW };
const BRASS = [C.gold[0], C.gold[1], C.gold[2]];
const loose = (pc) => {
  pc.plant = false;
  return pc;
};
// a thing with feet of its own: they go down into the floor, which is painted after it
const footed = loose;
// a soft light along a thing, coming to nothing at both ends
const shine = (P, clip, pts, w = 1.6, a = 0.7) => P.detail(poly(ribbon(pts, (u) => w * Math.sin(Math.PI * Math.min(1, u + 0.06)) + 0.15, { n: 6 })), rgba('#ffffff', a), clip ? { clip } : {});
// the staves of something a cooper made, between two lines: each board a little lighter or darker than the next
function staves(P, clip, n, x0, x1, X0, X1, y0, y1, seed) {
  for (let k = 0; k < n; k++) {
    const u = k / n;
    const v = (k + 1) / n;
    const b = poly([[x0 + (x1 - x0) * u, y0], [x0 + (x1 - x0) * v, y0], [X0 + (X1 - X0) * v, y1], [X0 + (X1 - X0) * u, y1]]);
    P.detail(b, hash(k, seed) > 0.5 ? rgba('#ffffff', 0.05 + hash(seed, k) * 0.1) : rgba(W[3], 0.05 + hash(seed, k) * 0.1), { clip });
    P.detail(poly(ribbon([[x0 + (x1 - x0) * v, y0], [X0 + (X1 - X0) * v, y1]], () => 0.9, { n: 2 })), rgba(W[3], 0.24), { clip });
  }
}
// a brass hoop round it, bent the way a round thing bends it
const hoop = (P, clip, x0, x1, y, h, sag) => {
  P.detail(poly(ribbon([[x0, y], [(x0 + x1) / 2, y + sag], [x1, y]], () => h, { n: 8, caps: false })), round(x0, x1, [C.gold[0], C.gold[1], C.gold[3]]), { clip });
  P.detail(poly(ribbon([[x0, y + h * 0.7], [(x0 + x1) / 2, y + sag + h * 0.7], [x1, y + h * 0.7]], () => h * 0.4, { n: 8, caps: false })), rgba(W[3], 0.2), { clip });
};

// ---------- signs: one board of cypress, brushed letters ----------
const PAINT = { plain: '#4d6699', cave: '#7a64b4', peak: '#5c7fba', candy: '#bd5f88', grotto: '#b4557a' };
const LH = 9.4;
const ROW = 13;
export const signSize = (say) => {
  const rows = say.split('|');
  return { w: Math.round(Math.max(...rows.map((r) => wide(r, LH))) + 17), h: rows.length * ROW + 6 };
};
export function signPiece(say, ink = 'plain') {
  const { w, h } = signSize(say);
  const rows = say.split('|');
  return loose(piece(`ss:sign:${say}:${ink}`, [-w / 2 - 4, -h / 2 - 5, w / 2 + 4, h / 2 + 5], (P) => {
    const [a, b] = [w / 2, h / 2];
    // (a slab cut along the log: its edges follow the tree)
    const s = poly([...cr([[-a, -b + 2.4], [-a * 0.5, -b - 0.6], [a * 0.2, -b + 0.8], [a, -b + 1.6]], false, 6), ...cr([[a + 1.4, -b * 0.2], [a - 0.4, b - 1.8]], false, 3), ...cr([[a * 0.4, b + 0.6], [-a * 0.3, b - 0.6], [-a + 0.6, b - 1]], false, 6), [-a - 1, b * 0.2]]);
    P.add(s, up(-b, b, ['#fbe9c8', '#f3d6a8', '#e3b98a']));
    P.detail(poly(ribbon([[-a, -b * 0.34], [-a * 0.2, -b * 0.5], [a, -b * 0.28]], () => 1.3, { n: 8 })), rgba(W[2], 0.16), { clip: s });
    P.detail(poly(ribbon([[-a, b * 0.62], [a * 0.1, b * 0.46], [a, b * 0.7]], () => 1.5, { n: 8 })), rgba(W[2], 0.16), { clip: s });
    shine(P, s, [[-a + 4, -b + 3], [a * 0.3, -b + 2.6]], 1.4, 0.8);
    rows.forEach((row, j) => write(P, 0, (j - (rows.length - 1) / 2) * ROW, row, LH, PAINT[ink]));
    for (const x of [-a + 4, a - 4]) P.detail(ell(x, 0, 1.3), C.gold[2]);
  }, WOOD));
}
// the round post a sign stands on, `h` up to its board's middle
export const signPostPiece = (h) => footed(piece(`ss:signpost:${h}`, [-12, -h - 26, 12, 8], (P) => {
  const b = box(-4, -h - 19, 4, 5, 2.4);
  P.add(b, round(-4, 4, [W[0], W[1], W[2]]));
  P.add(box(-5.2, -h - 23, 5.2, -h - 18.4, 2), up(-h - 23, -h - 18, BRASS), true, { lc: INK.gold });
  const s = poly(cr([[-10.6, 6], [-9.4, -4], [-4, -7.6], [4, -7.4], [9, -4.4], [10.6, 6]], true, 4));
  P.add(s, lin(-9, -8, 8, 1, [[0, R[0]], [1, R[2]]]), true, { lc: INK.stone });
}, WOOD));

// ---------- the HOT taps ----------
export const tapPiece = (say, h) => footed(piece(`ss:tap:${say}:${h}`, [-40, -h - 6, 36, 8], (P) => {
  const c = [C.gold[0], C.gold[1], C.gold[3]];
  // its long neck bent over, its swelling body, its foot
  P.add(poly(cr([[3, -h + 13], [9, -h + 7], [18, -h + 7], [25.4, -h + 12], [28.4, -h + 22], [21, -h + 22], [19, -h + 16.4], [14, -h + 14.6], [5, -h + 18]], true, 5)), lin(2, -h + 5, 26, -h + 22, [[0, c[0]], [0.5, c[1]], [1, c[2]]]));
  P.add(box(19.4, -h + 20, 30, -h + 24, 1.8), up(-h + 20, -h + 24, BRASS));
  const b = poly(cr([[-5, -h + 6], [5, -h + 6], [5.4, -h + 11], [8.4, -h + 17], [7, -7], [-7, -7], [-8.4, -h + 17], [-5.4, -h + 11]], true, 5));
  P.add(b, round(-8.4, 8.4, c));
  P.add(box(-12, -7.4, 12, 6, 3), round(-12, 12, c));
  P.add(box(-6.6, -h + 2, 6.6, -h + 7, 2), round(-6.6, 6.6, c));
  shine(P, b, [[-4, -h + 14], [-4.6, -8]], 1.7, 0.8);
  shine(P, null, [[8, -h + 9], [16, -h + 8.6], [23, -h + 12]], 1.4, 0.75);
  // its name on a drop of red enamel
  const e = box(-38, -19, -11, -5, 6.4);
  P.add(e, lin(-38, -19, -14, -5, [[0, C.bill[0]], [0.4, C.bill[1]], [1, C.bill[2]]]), true, { lc: INK.bill });
  write(P, -24.5, -12, say, 7.4, '#fff4e6', { fat: 1.8, max: 21 });
  shine(P, e, [[-34, -17.2], [-20, -17.4]], 1.2, 0.6);
}, { out: INK.gold, lw: LW }));
// the red wheel you hop on, its top at 0, `f` 0..3 its turn (a quarter of a spoke's way each)
export const handlePiece = (f) => loose(piece(`ss:taphandle:${f}`, [-21, -3, 21, 14], (P) => {
  const c = [C.bill[0], C.bill[1], C.bill[2]];
  P.add(box(-3.4, 5, 3.4, 13, 1.4), round(-3.4, 3.4, [C.gold[0], C.gold[1], C.gold[3]]), true, { lc: INK.gold });
  // seen from a little above: four spokes to a fat round rim
  for (let k = 0; k < 4; k++) {
    const a = ((k + f / 4) / 4) * Math.PI * 2;
    P.add(poly(ribbon([[0, 4.6], [Math.cos(a) * 14, 5 + Math.sin(a) * 3.2]], () => 3, { n: 2 })), up(0, 9, c));
  }
  const ring = new Path2D();
  ring.ellipse(0, 5, 18.4, 6, 0, 0, Math.PI * 2);
  ring.ellipse(0, 4.4, 12.4, 2.6, 0, 0, Math.PI * 2);
  P.add(ring, lin(-17, 0, 14, 11, [[0, C.bill[0]], [0.45, C.bill[1]], [1, C.bill[2]]]), true, { rule: 'evenodd' });
  shine(P, null, [[-15.4, 5.8], [-9, 8.6], [1, 9.4]], 1.5, 0.75);
  P.add(ell(0, 3.4, 5, 3.2), lin(-5, 0, 5, 7, [[0, C.gold[0]], [0.5, C.gold[1]], [1, C.gold[2]]]), true, { lc: INK.gold });
  P.detail(ell(-1.4, 2.3, 1.9, 0.9), rgba('#ffffff', 0.75));
}, { out: INK.bill, lw: LW }));

// ---------- doors ----------
// an arch of big smooth stones round a doorway `w` either side and `h` high
function arch(P, { w, h, t, stones, c, seed, inner }) {
  const hole = poly([[-w, 2], ...cr([[-w, -h * 0.5], [-w * 0.82, -h * 0.84], [0, -h], [w * 0.82, -h * 0.84], [w, -h * 0.5]], false, 8), [w, 2]]);
  P.detail(hole, inner);
  // (it's deep: the wall's own shade inside its left and top)
  P.detail(poly(ribbon([[-w, 2], [-w, -h * 0.5], [-w * 0.8, -h * 0.84], [0, -h], [w * 0.8, -h * 0.84]], (u) => 15 - u * 6, { n: 8 })), rgba(c[3], 0.4), { clip: hole, blur: 2 });
  const q = w + t / 2;
  const pts = cr([[-q, 2], [-q, -h * 0.5], [-q * 0.8, -h * 0.88 - t * 0.2], [0, -h - t / 2], [q * 0.8, -h * 0.88 - t * 0.2], [q, -h * 0.5], [q, 2]], false, 10);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = len[len.length - 1];
  const on = (s) => {
    let i = len.findIndex((l) => l >= s);
    if (i < 1) i = s <= 0 ? 1 : pts.length - 1;
    const u = (s - len[i - 1]) / (len[i] - len[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
  };
  for (let k = 0; k < stones; k++) {
    const a = (tot * k) / stones;
    const b = (tot * (k + 1)) / stones;
    const wd = t * (0.94 + hash(seed, k) * 0.3);
    const ln = [0.02, 0.5, 0.98].map((u) => on(a + (b - a) * u));
    const q4 = ribbon(ln, () => wd, { n: 3, caps: false });
    const m4 = q4.length / 2;
    const s = soft([q4[0], q4[Math.floor(m4 / 2)], q4[m4 - 1], q4[m4], q4[m4 + Math.floor(m4 / 2)], q4[q4.length - 1]], 4.5);
    const [mx, my] = ln[1];
    P.add(s, lin(mx - t * 0.5, my - t * 0.7, mx + t * 0.5, my + t * 0.7, [[0, c[0]], [0.5, mixHex(c[1], c[0], hash(k, seed) * 0.5)], [1, c[2]]]));
    P.detail(ell(mx - t * 0.16, my - t * 0.24, t * 0.28, t * 0.15, -0.5), rgba('#ffffff', 0.4), { clip: s, blur: 0.8 });
  }
  return hole;
}
// a rose: wide outer petals, smaller ones standing up inside them, the deep heart; no lines, only light on each petal
export function rose(P, x, y, r, s = 0) {
  const petal = (a, d, k, c0, c1) => {
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.9;
    return [ell(px, py, r * k, r * k * 0.8, a + Math.PI / 2), lin(px - r * 0.5, py - r * 0.5, px + r * 0.4, py + r * 0.5, [[0, c0], [1, c1]])];
  };
  for (let k = 0; k < 5; k++) P.add(...petal(s + k * 1.257, r * 0.52, 0.56, mixHex(C.rose[0], C.rose[1], 0.25), C.rose[2]), true, { lc: INK.rose });
  P.detail(ell(x, y, r * 0.62, r * 0.56), C.rose[2]);
  for (let k = 0; k < 4; k++) P.detail(...petal(s + 0.6 + k * 1.571, r * 0.27, 0.38, C.rose[0], C.rose[1]));
  P.detail(ell(x + r * 0.04, y + r * 0.06, r * 0.28, r * 0.25), C.rose[2]);
  P.detail(ell(x - r * 0.05, y - r * 0.04, r * 0.2, r * 0.16, 0.6), C.rose[1]);
}
const DOORS = {
  cave(P) {
    // one cluster of crystal grows behind its left foot, a small one on its right shoulder
    for (const [x, y, l, a, w] of [[-52, 0, 58, -0.34, 10], [-46, -56, 28, -0.6, 7], [34, -84, 34, 0.42, 8], [57, 0, 34, 0.36, 9]]) {
      const tip = [x + Math.sin(a) * l, y - Math.cos(a) * l];
      const n = [Math.cos(a) * w, Math.sin(a) * w];
      const m = (u) => [(tip[0] - x) * u, (tip[1] - y) * u];
      const g = poly(cr([[x - n[0], y - n[1]], [x - n[0] + m(0.74)[0], y - n[1] + m(0.74)[1]], [tip[0] - n[0] * 0.2, tip[1] - n[1] * 0.2], [tip[0] + n[0] * 0.3, tip[1] + n[1] * 0.3], [x + n[0] + m(0.66)[0], y + n[1] + m(0.66)[1]], [x + n[0], y + n[1]]], true, 2));
      P.add(g, lin(x - w, 0, x + w, 0, [[0, '#f2eaff'], [0.5, '#cdbcf6'], [1, '#a591de']]));
      P.detail(poly([[x + n[0] * 0.1, y], [x + m(0.8)[0] + n[0] * 0.1, y + m(0.8)[1]], [tip[0], tip[1]], [x + n[0] * 1.2 + m(0.66)[0], y + n[1] + m(0.66)[1]], [x + n[0] * 1.2, y + n[1]]]), rgba('#8e79cc', 0.3), { clip: g });
    }
    arch(P, { w: 36, h: 84, t: 19, stones: 9, c: C.lilac, seed: 4, inner: lin(0, -84, 0, 0, [[0, '#6a58a6'], [0.6, '#8b78c6'], [1, '#b7a6e6']]) });
  },
  peak(P) {
    const hole = arch(P, { w: 30, h: 80, t: 17, stones: 8, c: ['#f8fbff', '#dae5f6', '#b6c7e6', '#8ca2cc'], seed: 9, inner: lin(0, -80, 0, 0, [[0, '#a9c8ee'], [0.55, '#d9e9fb'], [1, '#ffffff']]) });
    P.detail(poly([[-32, 4], [-32, -14], ...cr([[-32, -16], [-10, -27], [8, -18], [32, -30]], false, 5), [32, 4]]), '#ffffff', { clip: hole });
    for (const [x, y, l, w] of [[-21, -72, 24, 3.8], [-13, -79, 13, 2.8]]) P.add(poly(cr([[x - w, y], [x - w * 0.5, y + l * 0.66], [x - 0.6, y + l], [x + 0.6, y + l], [x + w * 0.5, y + l * 0.66], [x + w, y]], true, 4)), lin(x - w, y, x + w, y, [[0, '#ffffff'], [1, '#bcd8f6']]), true, { lw: 1 });
    const s = poly(cr([[-54, -54], [-50, -82], [-24, -105], [12, -109], [42, -94], [55, -60], [47, -53], [38, -66], [27, -73], [19, -84], [5, -80], [-5, -89], [-17, -79], [-27, -81], [-35, -63], [-45, -57]], true, 5));
    P.add(s, up(-107, -56, [C.snow[0], C.snow[1], C.snow[2]]));
    P.detail(poly(ribbon([[-44, -68], [-22, -90], [6, -93], [34, -80], [46, -62]], () => 7, { n: 6 })), rgba(C.snow[3], 0.2), { clip: s, blur: 2 });
  },
  candy(P) {
    arch(P, { w: 32, h: 82, t: 18, stones: 8, c: C.sugar, seed: 6, inner: lin(0, -82, 0, 0, [[0, '#c8768a'], [0.5, '#eda682'], [1, '#ffe0ae']]) });
    // sugar has settled on its back
    const s = poly(cr([[-52, -60], [-42, -84], [-16, -102], [16, -103], [42, -86], [52, -62], [42, -70], [26, -86], [4, -92], [-18, -89], [-34, -76]], true, 5));
    P.add(s, up(-102, -64, ['#ffffff', '#fff6f8', '#ffe2ea']));
    const t = poly([[-31, 2], ...cr([[-27, -5], [-8, -9], [12, -6], [28, -4], [33, 2]], false, 5)]);
    P.add(t, up(-9, 2, ['#ffdca0', '#f3b572', '#dd965c']), true, { lc: '#c98a5e' });
    shine(P, t, [[-22, -5], [-8, -7], [4, -6]], 1.4, 0.7);
  },
  grotto(P, open) {
    arch(P, { w: 34, h: 84, t: 20, stones: 9, c: ['#f4e2e2', '#dcbcc2', '#b794a2', '#8a6478'], seed: 2, inner: lin(0, -84, 0, 0, [[0, '#a45a80'], [0.6, '#d0789c'], [1, '#fab6c8']]) });
    if (!open) {
      for (let k = 0; k < 4; k++) {
        const s = k % 2 ? 1 : -1;
        const y = -12 - k * 19;
        P.add(poly(ribbon([[-38 * s, y + 10], [-12 * s, y - 7], [12 * s, y + 7], [38 * s, y - 12]], () => 6, { n: 8 })), up(y - 10, y + 10, [C.leaf[1], C.leaf[2], C.leaf[3]]), true, { lc: INK.leaf });
      }
      bush(P, -18, -14, 20, 15, 3);
      bush(P, 19, -44, 17, 14, 8);
      rose(P, -18, -18, 9, 1);
      rose(P, 18, -47, 8.4, 2);
      rose(P, -4, -66, 7.4, 4);
    }
    // a climbing rose: thick on its left shoulder, trailing over, a little at its right foot
    for (const [x, y, a, b, s] of [[-53, -22, 14, 22, 2], [-51, -62, 18, 22, 4], [-28, -93, 23, 15, 6], [8, -103, 20, 11, 7], [55, -10, 13, 14, 9], [40, -86, 12, 10, 11]]) bush(P, x, y, a, b, s);
    for (const [x, y, r, s] of [[-53, -50, 10.5, 0.4], [-34, -91, 11.5, 1.5], [-57, -20, 7.6, 2.4], [-10, -104, 8, 3], [17, -103, 6.4, 0.9], [55, -13, 8.4, 2]]) rose(P, x, y, r, s);
  },
};
export const doorPiece = (kind, open = true) => piece(`ss:door:${kind}:${open}`, [-80, -128, 76, 9], (P) => DOORS[kind](P, open), { out: { cave: INK.lilac, peak: INK.snow, candy: INK.sugar, grotto: '#a58292' }[kind], lw: LW });

// ---------- furniture ----------
// a little stone lantern, worn round
export const lampPiece = () => footed(piece('ss:lamp', [-16, -56, 16, 8], (P) => {
  const c = [R[0], R[1], R[2]];
  P.add(poly(cr([[-11, 6], [-10.6, -2], [-8, -6], [8, -6], [10.6, -2], [11, 6]], true, 3)), round(-11, 11, c));
  P.add(poly(cr([[-4, -5], [-3.2, -15], [-4.4, -24], [4.4, -24], [3.2, -15], [4, -5]], true, 4)), round(-4.4, 4.4, c));
  P.add(poly(cr([[-10, -27.6], [-7, -23], [7, -23], [10, -27.6]], true, 3)), round(-10, 10, c));
  P.add(box(-7.4, -41, 7.4, -27, 3), round(-7.4, 7.4, c));
  P.detail(box(-4.4, -39, 4.4, -28.6, 3.4), up(-39, -28, ['#fff6d6', '#ffdf9c', '#f9bd78']));
  const t = poly(cr([[-14.6, -40], [-10, -45], [-3.4, -49.6], [0, -53], [3.4, -49.6], [10, -45], [14.6, -40], [0, -39]], true, 5));
  P.add(t, lin(-12, -52, 10, -38, [[0, R[0]], [0.5, R[1]], [1, R[2]]]));
  shine(P, t, [[-11, -42.6], [-4, -47]], 1.4, 0.8);
}, STONE));
// the shoe shelf: one long open shelf with a single pair on it, two sliding doors under it, a bench you could sit on
export const shoesPiece = () => footed(piece('ss:shoes', [-42, -44, 42, 8], (P) => {
  const b = box(-37, -36, 37, 6, 3);
  P.add(b, up(-36, 0, [W[0], W[1], W[2]]));
  const q = box(-32.6, -31.6, 32.6, -18.2, 3);
  P.detail(q, up(-32, -18, ['#c99a7a', '#dcb28e', '#ecc9a2']));
  P.detail(box(-36, -34, 36, -27, 1), rgba('#7c4d48', 0.26), { clip: q, blur: 2 });
  for (const [x0, x1, pull] of [[-32.6, -0.9, -7], [0.9, 32.6, 7]]) {
    const d = box(x0, -14.4, x1, 1.6, 2.2);
    P.add(d, lin(x0, -15, x1, 2, [[0, '#fdebcb'], [0.6, '#f5d8ae'], [1, '#e8c294']]), true, { lw: 0.8 });
    P.stroke([[pull, -9.6], [pull, -3.8]], '#c08d66', 1.9);
  }
  P.add(box(-40, -41, 40, -34, 3), up(-41, -34, ['#fbe6c4', W[0], W[1]]));
  shine(P, null, [[-35, -39], [20, -39]], 1.3, 0.6);
  foot(P, b, -37, 37);
}, WOOD));
// the one pair of slippers: a straw sole and a fat pink band each, toes out
export const slippersPiece = () => loose(piece('ss:slippers', [-9, -7, 9, 2], (P) => {
  for (const x of [-3.4, 3.4]) {
    P.add(box(x - 2.8, -2.4, x + 2.8, 0.4, 1.3), up(-2, 0, ['#ffe9bc', '#f3cf94', '#dcaa70']), true, { lc: INK.gold, lw: 0.9 });
    P.add(poly(cr([[x - 3, -1.2], [x - 2.4, -4.6], [x, -5.8], [x + 2.4, -4.6], [x + 3, -1.2]], true, 4)), lin(x - 3, -6, x + 3, -1, [[0, C.rose[0]], [0.5, C.rose[1]], [1, C.rose[2]]]), true, { lw: 0.9 });
  }
}, { out: INK.rose, lw: 0.9 }));
export const MIRROR = { x0: -15, y0: -76, x1: 15, y1: -36, r: 15 };
const glass = (M, g = 0) => box(M.x0 - g, M.y0 - g, M.x1 + g, M.y1 + g, [M.r + g, M.r + g, 3 + g, 3 + g]);
export const washPiece = (n) => footed(piece(`ss:wash:${n}`, [-38, -86, 40, 8], (P) => {
  // a round-topped mirror (its glass is drawn live) on a shelf with two legs; a stool; a bucket, full
  P.add(glass(MIRROR, 4.4), lin(-20, -80, 18, -34, [[0, W[0]], [0.5, W[1]], [1, W[2]]]));
  P.detail(glass(MIRROR), '#b5d6d8');
  for (const x of [-16, 12]) P.add(box(x, -29, x + 4.4, 6, 1.6), round(x, x + 4.4, [W[0], W[1], W[2]]));
  P.add(box(-22, -34, 22, -27, 2.6), up(-34, -27, ['#fbe6c4', W[0], W[1]]));
  const s = n % 2 ? ['#d8f3e0', '#9fdcb8', '#74bd98'] : ['#ffe0e8', '#fbb3c6', '#e58ba6'];
  P.add(box(7, -39, 18, -33, 2.8), lin(7, -39, 18, -33, [[0, s[0]], [0.5, s[1]], [1, s[2]]]), true, { lc: mixHex(s[2], '#8a5a70', 0.3) });
  // the stool
  for (const x of [-34, -22.6]) P.add(box(x, -11, x + 4, 6, 1.4), round(x, x + 4, [W[0], W[1], W[2]]));
  P.add(box(-36.4, -15, -16.2, -9.6, 2.6), up(-15, -9, ['#fbe6c4', W[0], W[1]]));
  const b = poly([[14, -17], [36, -17], [33, 6], [17, 6]]);
  P.add(b, round(14, 36, [W[0], W[1], W[2]]));
  staves(P, b, 5, 14, 36, 17, 33, -17, 6, n + 4);
  hoop(P, b, 13, 37, -9, 2.6, 1.2);
  P.add(ell(25, -17, 11, 2.8), W[1]);
  P.detail(ell(25, -16.6, 8.8, 1.8), C.water[1]);
  foot(P, b, 14, 36, 0, 7);
}, WOOD));
// the milk stall: a wooden cart with a cloth over it, one shelf, and a zinc tub of ice
export const kioskPiece = () => footed(piece('ss:kiosk', [-70, -116, 70, 8], (P) => {
  const back = box(-50, -90, 50, -28);
  P.detail(back, lin(-50, -90, 40, -30, [[0, '#f3d3ac'], [1, '#dfae84']]));
  P.detail(box(-50, -92, 50, -66), lin(0, -84, 0, -66, [[0, rgba('#8a5560', 0.4)], [1, rgba('#8a5560', 0)]]), { clip: back });
  P.add(box(-50, -52, 50, -48, 1.6), up(-52, -48, [W[0], W[1], W[2]]));
  for (const x of [-55, 50]) P.add(box(x, -90, x + 5.4, 0, 2), round(x, x + 5.4, [W[0], W[1], W[2]]));
  const b = box(-59, -31, 59, 6, 4);
  P.add(b, up(-31, 0, [W[0], W[1], W[2]]));
  for (const x of [-30, 0, 30]) P.detail(box(x - 0.6, -30, x + 0.6, 1), rgba(W[3], 0.22), { clip: b });
  // the tub let into the counter, heaped with ice
  const z = box(-50, -27, 50, -7, 5);
  P.add(z, up(-27, -7, ['#d3e3ec', '#b3cbd9', '#93b1c5']), true, { lc: '#8aa6ba', lw: 1 });
  for (let k = 0; k < 12; k++) P.detail(poly(cr([[-47 + k * 8, -10], [-46 + k * 8, -17 - hash(k) * 5], [-40 + k * 8, -19 - hash(k, 2) * 4], [-36 + k * 8, -10]], true, 3)), k % 2 ? '#f5fbff' : '#dcecf7', { clip: z });
  // the cloth: one wide awning, jade and cream, sagging between its poles and scalloped along the front
  const front = [5, 4, 3, 2, 1, 0].flatMap((k) => cr([[-67 + (k + 1) * 22.33, -82], [-67 + (k + 0.82) * 22.33, -75.6], [-67 + (k + 0.5) * 22.33, -74], [-67 + (k + 0.18) * 22.33, -75.6], [-67 + k * 22.33, -82]], false, 3));
  const a = poly([...cr([[-55, -110], [-18, -107.6], [20, -107.8], [55, -110]], false, 6), [60, -100], ...front, [-60, -100]]);
  P.add(a, up(-110, -75, ['#fffaf0', '#fff0dc', '#f1d8c0']), true, { lc: '#c2998a' });
  for (const k of [0, 2, 4]) P.detail(poly([[-55 + k * 18.33, -112], [-55 + (k + 1) * 18.33, -112], [-67 + (k + 1) * 22.33, -82], [-67 + (k + 1) * 22.33, -72], [-67 + k * 22.33, -72], [-67 + k * 22.33, -82]]), up(-110, -75, ['#b6e6d4', '#8fd2bf', '#6db6a8']), { clip: a });
  P.detail(poly(ribbon([[-64, -84], [0, -82], [64, -84]], () => 5, { n: 6 })), rgba('#7c5568', 0.15), { clip: a, blur: 1.6 });
  P.detail(poly(ribbon([[-54, -106], [0, -103], [50, -106]], () => 3, { n: 6 })), rgba('#ffffff', 0.6), { clip: a, blur: 1 });
  foot(P, b, -59, 59);
}, WOOD));
// a bottle of milk: thick glass, the milk to its shoulder, a paper cap tied on
export const bottlePiece = (k) => loose(piece(`ss:bottle:${k}`, [-8, -30, 8, 3], (P) => {
  const c = [['#fffefa', '#f6e8d8'], ['#ffe4ea', '#f4b2c4'], ['#f3dfc2', '#cda27c'], ['#fff3c8', '#f3d084']][k];
  const b = poly(cr([[-5.4, 0.6], [-5.6, -11], [-4.4, -15], [-2.8, -18], [-2.8, -22], [2.8, -22], [2.8, -18], [4.4, -15], [5.6, -11], [5.4, 0.6]], true, 4));
  P.add(b, lin(-5, 0, 5, 0, [[0, '#f2fbfb'], [1, '#c3dde0']]));
  P.detail(poly(cr([[-4.4, -0.2], [-4.6, -11], [-3, -15.4], [3, -15.4], [4.6, -11], [4.4, -0.2]], true, 4)), lin(-5, 0, 5, 0, [[0, c[0]], [1, c[1]]]));
  P.detail(poly(ribbon([[-3, -14], [-3.5, -8], [-3.3, -3]], () => 1.3, { n: 4 })), rgba('#ffffff', 0.85));
  P.add(poly(cr([[-4.2, -19.6], [-3.4, -24.6], [3.4, -24.6], [4.2, -19.6], [0, -20.4]], true, 3)), up(-25, -19, ['#fff6e6', '#f6dcc0', '#dfba9c']), true, { lc: '#c2998a' });
}, { out: '#9aa9b4', lw: 1 }));
// the sauna hut: thick boards, a bark roof you can stand on, one small window
export const saunaPiece = (w, h) => piece(`ss:sauna:${w}:${h}`, [-w / 2 - 6, -h - 5, w / 2 + 6, 2], (P) => {
  const a = w / 2 - 11;
  const b = box(-a, -h + 12, a, 1, 2);
  P.add(b, lin(-a, 0, a, 0, [[0, W[0]], [0.4, W[1]], [1, W[2]]]));
  for (let k = 1; k < 9; k++) {
    const x = -a + (2 * a * k) / 9;
    P.detail(box(x - 9, -h, x, 2), rgba(k % 2 ? '#ffffff' : W[3], 0.08), { clip: b });
    P.detail(box(x - 0.5, -h, x + 0.5, 2), rgba(W[3], 0.26), { clip: b });
  }
  P.detail(box(-a, -h + 12, a, -h + 36), lin(0, -h + 16, 0, -h + 36, [[0, rgba('#7c4d58', 0.36)], [1, rgba('#7c4d58', 0)]]), { clip: b });
  // the doorway, the heat in it
  P.add(box(-24, -59, 24, 1, [8, 8, 1, 1]), W[2]);
  P.detail(box(-20, -55, 20, 1, [5, 5, 0, 0]), lin(0, -55, 0, 0, [[0, '#a8604e'], [0.5, '#dc8258'], [1, '#ffbe82']]));
  P.add(ell(47, -39, 9.4), W[2]);
  P.detail(ell(47, -39, 6.8), lin(41, -46, 52, -32, [[0, '#fff2c4'], [1, '#fbc57c']]));
  P.detail(box(46.2, -46, 47.8, -32), W[2]);
  // the roof: two thick courses of bark, the top one the ledge
  for (const [j, y, q] of [[1, -h + 7, 2], [0, -h - 1, 0]]) {
    const r = poly([...cr([[-w / 2 + q, y], [0, y - 0.4], [w / 2 - q, y]], false, 5), ...cr([[w / 2 - q + 1, y + 8], ...[8, 7, 6, 5, 4, 3, 2, 1, 0].map((k) => [-w / 2 + (w * k) / 8, y + 11 + (k % 2) * 1.6 + j]), [-w / 2 + q - 1, y + 8]], false, 4)]);
    P.add(r, up(y, y + 13, [mixHex(W[1], W[0], 0.6), W[1], W[2]]));
    for (let k = 0; k < 8; k++) P.detail(box(-w / 2 + ((k + 0.5 + j * 0.5) * w) / 8, y + 2.4, -w / 2 + ((k + 0.5 + j * 0.5) * w) / 8 + 1, y + 14), rgba(W[3], 0.22), { clip: r });
  }
  shine(P, null, [[-w / 2 + 6, -h + 1], [w / 2 - 20, -h + 1]], 1.4, 0.6);
  foot(P, b, -a, a);
}, WOOD);
export const saunaDoorPiece = () => loose(piece('ss:saunadoor', [-3, -60, 44, 3], (P) => {
  const b = box(0, -56, 40, 1, [5, 5, 1, 1]);
  P.add(b, lin(0, 0, 40, 0, [[0, W[0]], [0.5, W[1]], [1, W[2]]]));
  for (const x of [13, 27]) P.detail(box(x - 0.5, -56, x + 0.5, 1), rgba(W[3], 0.28), { clip: b });
  for (const y of [-46, -13]) P.detail(box(1, y, 39, y + 5, 1), rgba('#fbe6c4', 0.5), { clip: b });
  P.add(box(33, -32, 36, -20, 1.5), up(-32, -20, BRASS), true, { lc: INK.gold, lw: 1 });
}, WOOD));
// a brush as tall as a bath: the brass spindle it turns on
export const rollerPiece = () => footed(piece('ss:roller', [-18, -122, 18, 8], (P) => {
  const c = [C.gold[0], C.gold[1], C.gold[3]];
  P.add(box(-3.6, -114, 3.6, 0, 2), round(-3.6, 3.6, c));
  P.add(ell(0, -115, 6, 4.6), lin(-5, -119, 5, -111, [[0, c[0]], [0.5, c[1]], [1, C.gold[2]]]));
  P.detail(ell(-1.8, -116.4, 1.8, 1.1), rgba('#ffffff', 0.8));
  P.add(poly(cr([[-15, 6], [-14, -1], [-10, -5], [-4, -6.8], [4, -6.8], [10, -5], [14, -1], [15, 6]], true, 4)), round(-15, 15, c));
}, { out: INK.gold, lw: LW }));
// ... and the drum of bristles on it: tufts set in rows, each row a little further round, so they run up it as it turns
// (`f` 0..7, an eighth of a tuft's way each)
export const BRISTLE = 8;
const TUFT = 18; // round the drum
export const bristlePiece = (f) => loose(piece(`ss:bristle:${f}`, [-30, -112, 30, -7], (P) => {
  P.add(box(-16, -106, 16, -12, 8), round(-18, 18, [C.teal[0], C.teal[0], C.teal[1]]));
  for (let j = 8; j >= 0; j--) {
    const y = -100 + j * 10;
    // (fuller in the middle than at its ends)
    const R0 = 17 + 2.6 * Math.sin(((j + 0.7) / 9.4) * Math.PI);
    for (let k = 0; k < TUFT; k++) {
      const a = ((k + f / BRISTLE + j * 0.42) / TUFT) * Math.PI * 2;
      const cs = Math.cos(a);
      if (cs < -0.05) continue;
      const x = Math.sin(a) * R0;
      const w = 2.2 + 2.4 * cs;
      const s = 0.5 + 0.5 * Math.sin(a); // 0 lit .. 1 in shade
      const e = y + 11 + hash(k, j) * 2;
      const t = [mixHex('#a9e0d2', '#6fb9b4', s), mixHex('#d4f5ea', '#93d0c8', s), mixHex('#ffffff', '#c3e8e0', s)];
      P.add(poly(ribbon([[x * 0.9, y - 2], [x, y + 5], [x * 1.12, e]], (u) => w * (0.8 + 0.5 * u), { n: 3, caps: 4 })), up(y - 2, e, t));
    }
  }
}, { out: '#7fb5b2', lw: LW }));
// Grandma's parasol: oiled paper on bamboo ribs, seen from just under its edge; `f` 0..3 how far it's open
export const parasolPiece = (f) => footed(piece(`ss:parasol:${f}`, [-62, -104, 62, 8], (P) => {
  const w = 42 + f * 3.4;
  const y = -70 + f * 1.2;
  const n = 8;
  const q = (k) => [-w + (2 * w * k) / n, y + Math.sin((k / n) * Math.PI) * 7];
  P.add(box(-2.2, -90, 2.2, 6, 1.6), round(-2.2, 2.2, [W[0], W[1], W[2]]));
  // the inside of it, in its own warm shade, ribs running to the pole
  const under = poly([[-w, y], ...cr(Array.from({ length: n + 1 }, (_, k) => q(k)), false, 3), [w, y], ...cr([[w * 0.5, y - 9], [0, y - 13], [-w * 0.5, y - 9]], false, 5)]);
  P.add(under, up(y - 12, y + 8, ['#b8586a', '#d67a72', '#eb9a84']));
  for (let k = 1; k < n; k++) P.detail(poly(ribbon([[0, y - 10], q(k)], () => 1.1, { n: 2 })), rgba('#ffe3c4', 0.5), { clip: under });
  // the top
  const rim = [];
  for (let k = n - 1; k >= 0; k--) rim.push(...cr([[-w + (2 * w * (k + 1)) / n, y], [-w + (2 * w * (k + 0.5)) / n, y - 3.4 + Math.sin(((k + 0.5) / n) * Math.PI) * 1.2], [-w + (2 * w * k) / n, y]], false, 3));
  const top = poly([...cr([[-w, y], [-w * 0.6, y - 17], [-5, y - 24], [0, y - 26], [5, y - 24], [w * 0.6, y - 17], [w, y]], false, 7), ...rim]);
  P.add(top, lin(-w, y - 20, w, y, [[0, C.bill[0]], [0.42, C.bill[1]], [1, C.bill[2]]]));
  for (let k = 0; k < n; k++) P.detail(poly(cr([[0, y - 25], [(-w + (2 * w * k) / n) * 0.62, y - 16], [-w + (2 * w * k) / n, y], [-w + (2 * w * (k + 0.5)) / n, y], [(-w + (2 * w * (k + 0.5)) / n) * 0.62, y - 16]], true, 4)), rgba('#ffffff', 0.13), { clip: top });
  P.detail(poly(ribbon([[-w, y - 5], [-w * 0.5, y - 11.4], [0, y - 13.6], [w * 0.5, y - 11.4], [w, y - 5]], () => 4.4, { n: 6 })), rgba('#fff0dc', 0.75), { clip: top });
  P.detail(ell(-w * 0.4, y - 18, w * 0.26, 3, -0.3), rgba('#ffffff', 0.34), { clip: top, blur: 1.4 });
  P.add(box(-3, y - 31, 3, y - 24, 2), up(y - 31, y - 24, BRASS), true, { lc: INK.gold });
}, { out: INK.bill, lw: LW }));
// Lilith's rose: one old bush, grown over its own weight, a few great blooms
export const rosebushPiece = () => footed(piece('ss:rosebush', [-58, -94, 58, 10], (P) => {
  P.add(poly(ribbon([[2, 8], [-3, -18], [4, -36], [-4, -54]], (u) => 9 - u * 4, { n: 6 })), round(-6, 8, ['#d8ac8e', '#b98a72', '#986a60']), true, { lc: '#a0766a' });
  for (const [x, y, a, b, s] of [[26, -20, 26, 22, 3], [-28, -22, 25, 24, 5], [0, -16, 22, 18, 8], [20, -50, 27, 22, 2], [-20, -56, 29, 26, 7], [2, -74, 22, 15, 12]]) bush(P, x, y, a, b, s);
  for (const [x, y, r, s] of [[-24, -58, 12.5, 0.3], [18, -46, 10.6, 1.8], [-34, -24, 8.8, 2.6], [4, -77, 8.6, 3.5], [32, -18, 9.6, 0.9], [-4, -32, 7, 4.4]]) rose(P, x, y, r, s);
}, { out: INK.leaf, lw: LW }));

// ---------- things you climb on ----------
export const ladderPiece = (h) => loose(piece(`ss:ladder:${h}`, [-13, -8, 13, h + 2], (P) => {
  for (let y = 10; y < h - 2; y += 13) {
    P.add(box(-8, y - 2, 8, y + 2, 1.8), up(y - 2, y + 2, ['#fbe6c4', W[0], W[1]]));
    P.detail(box(-8, y - 2, -5, y + 2), rgba(W[3], 0.28));
  }
  for (const x of [-11, 7]) P.add(box(x, -6, x + 4, h + 1, 2), round(x, x + 4, [W[0], W[1], W[2]]));
}, WOOD));
// a great bath bucket, upside down
export const stoolPiece = (w, h) => piece(`ss:stool:${w}:${h}`, [-w / 2 - 5, -h - 4, w / 2 + 5, 3], (P) => {
  const b = poly([[-w / 2 + 6, -h + 5], [w / 2 - 6, -h + 5], ...cr([[w / 2, 0], [0, 2.4], [-w / 2, 0]], false, 6)]);
  P.add(b, round(-w / 2, w / 2, [W[0], W[1], W[2]]));
  staves(P, b, 9, -w / 2 + 6, w / 2 - 6, -w / 2, w / 2, -h + 5, 2, 6);
  hoop(P, b, -w / 2 - 1, w / 2 + 1, -h + 23, 6, 2.4);
  hoop(P, b, -w / 2 - 1, w / 2 + 1, -16, 6, 3);
  P.add(box(-w / 2 + 2, -h - 1, w / 2 - 2, -h + 8.4, 4), up(-h, -h + 9, ['#fbe6c4', W[0], W[1]]));
  foot(P, b, -w / 2, w / 2, 1);
}, WOOD);
const vessel = (w, h, n, seed) => (P) => {
  const b = poly([[-w / 2 + 1, 3], ...cr([[-w / 2 + 2, 4], [-w / 2 + 7, h * 0.66], [-w / 2 + 14, h - 3], [0, h + 1], [w / 2 - 14, h - 3], [w / 2 - 7, h * 0.66], [w / 2 - 2, 4]], false, 5), [w / 2 - 1, 3]]);
  P.add(b, round(-w / 2, w / 2, [W[0], W[1], W[2]]));
  staves(P, b, n, -w / 2, w / 2, -w / 2 + 12, w / 2 - 12, 2, h, seed);
  hoop(P, b, -w / 2, w / 2, h * 0.7, 4.6, 2);
  P.detail(ell(0, h + 4, w * 0.5, 10), rgba('#7c4d58', 0.24), { clip: b, blur: 2 });
  P.add(box(-w / 2 - 2, -1, w / 2 + 2, 6.4, 3), up(-1, 6, ['#fbe6c4', W[0], W[1]]));
};
export const pailPiece = (w) => loose(piece(`ss:pail:${w}`, [-w / 2 - 6, -5, w / 2 + 6, 46], vessel(w, 40, 7, 8), WOOD));
export const tubPiece = (w) => loose(piece(`ss:tub:${w}`, [-w / 2 - 6, -6, w / 2 + 6, 46], (P) => {
  vessel(w, 40, 9, 5)(P);
  write(P, 0, 17, 'BEST SEAT', 8.4, '#85505c', { fat: 2, max: w - 26 });
}, WOOD));
// the bamboo a row of towels hangs on
export const polePiece = (w) => loose(piece(`ss:pole:${w}`, [-w / 2 - 5, -5, w / 2 + 5, 10], (P) => {
  const g = box(-w / 2, -1, w / 2, 6, 3.5);
  P.add(g, up(-1, 6, ['#f4f2c4', '#d9dc9c', '#adb97c']));
  for (let x = -w / 2 + 24; x < w / 2 - 8; x += 38) P.detail(box(x - 1, -1, x + 1, 6, 1), rgba('#97a56c', 0.6), { clip: g });
  shine(P, g, [[-w / 2 + 4, 0.8], [w / 2 - 4, 0.8]], 1.1, 0.7);
}, { out: '#96a271', lw: LW }));
const TOWEL = [['#fff1f2', '#ffd9e0', '#eeb0c0', '#f7a9bd'], ['#f6fffb', '#d9f1ea', '#a9d3c9', '#8fd0c2'], ['#fffdf2', '#fff0cf', '#e6cb9c', '#f3cf86']];
// a towel over a pole: it falls in three soft folds, a woven band near its end
export const towelPiece = (w, h, k) => loose(piece(`ss:towel:${w}:${h}:${k % 3}`, [-w / 2 - 5, -3, w / 2 + 5, h + 7], (P) => {
  const [a, b, c, band] = TOWEL[k % 3];
  const q = w / 2;
  const t = poly([[-q, -1], [q, -1], ...cr([[q, 0], [q - 1, h * 0.5], [q + 1.4, h - 1]], false, 5), ...cr([[q + 1.4, h - 1], [q * 0.6, h + 2], [q * 0.16, h - 0.4], [-q * 0.4, h + 2.4], [-q - 1.4, h]], false, 5), ...cr([[-q - 1.4, h], [-q + 1, h * 0.5], [-q, 0]], false, 5)]);
  P.add(t, up(0, h, [a, a, b]));
  for (const [u, s, al] of [[-0.42, 0.24, 0.5], [0.22, 0.2, 0.46], [0.86, 0.26, 0.6]]) P.detail(poly(ribbon([[q * u * 0.7, 2], [q * u * 0.86, h * 0.5], [q * u, h + 3]], (v) => w * s * (0.3 + 0.7 * v), { n: 6 })), rgba(c, al), { clip: t, blur: 1.2 });
  P.detail(poly(ribbon([[-q - 3, h - 8], [-q * 0.4, h - 6.4], [q * 0.16, h - 8.4], [q + 3, h - 8]], () => 4.4, { n: 5 })), rgba(band, 0.9), { clip: t });
  P.detail(box(-q - 3, -1, q + 3, 8), lin(0, 2, 0, 9, [[0, rgba(c, 0.6)], [1, rgba(c, 0)]]), { clip: t });
}, { out: mixHex(TOWEL[k % 3][2], '#9a7088', 0.36), lw: LW }));
const SOAPS = [['#fff0f3', '#ffc9d6', '#ec9cb4', '#b0607e', 'ROSE'], ['#f2fcea', '#c7ebc4', '#94cfa4', '#5c9a7c', 'MINT'], ['#fffae0', '#ffe9a8', '#f0c67c', '#b0844c', 'YUZU']];
// a bar of soap on a rope, as long as you are tall: worn round, its name pressed into it
export const soapPiece = (w, k) => loose(piece(`ss:soap:${w}:${k}`, [-w / 2 - 5, -4, w / 2 + 5, 32], (P) => {
  const [a, b, c, ink, name] = SOAPS[k % 3];
  const bar = soft([[-w / 2 + 1, -1], [w / 2 - 1, -1], [w / 2, 14], [w / 2 - 4, 28], [-w / 2 + 4, 28], [-w / 2, 14]], 11);
  P.add(bar, lin(-w * 0.2, -2, w * 0.14, 29, [[0, a], [0.45, b], [1, c]]), true, { lc: mixHex(c, ink, 0.45) });
  const dip = box(-w / 2 + 13, 5, w / 2 - 13, 22, 8);
  P.detail(dip, up(5, 22, [c, mixHex(b, c, 0.4), a]), { clip: bar, alpha: 0.6 });
  write(P, 0, 14.6, name, 10.4, '#ffffff', { alpha: 0.7, max: w - 34 });
  write(P, 0, 13.8, name, 10.4, ink, { alpha: 0.85, max: w - 34 });
  shine(P, bar, [[-w / 2 + 10, 2], [w * 0.2, 1.8]], 2.4, 0.95);
}, { out: '#b0607e', lw: LW }));
export const bridgePiece = (w) => loose(piece(`ss:bridge:${w}`, [-8, -48, w + 8, 18], (P) => {
  for (const y of [-37, -20]) P.add(poly(ribbon([[0, y], [w / 2, y + 3], [w, y]], () => 4.4, { n: 8 })), up(y - 1, y + 5, ['#fbe6c4', W[0], W[1]]));
  for (const x of [4, w / 2, w - 4]) {
    P.add(box(x - 3, -42, x + 3, 6, 2.4), round(x - 3, x + 3, [W[0], W[1], W[2]]));
    P.add(box(x - 4, -45, x + 4, -40.6, 1.8), up(-45, -40, BRASS), true, { lc: INK.gold });
  }
  P.add(box(-4, 6, w + 4, 14, 3), up(6, 14, [W[1], W[2], W[3]]));
  P.add(box(-2, -1, w + 2, 8, 2.4), up(-1, 8, ['#fbe6c4', W[0], W[1]]));
  for (let x = 24; x < w - 4; x += 24) P.detail(box(x - 0.5, 0, x + 0.5, 8), rgba(W[3], 0.36));
}, WOOD));
// a post of the washing line, or one that holds the best seat up: from (0, 0) down `h`, leaning `dx` by its foot
export const propPiece = (h, dx = 0, w = 6) => loose(piece(`ss:prop:${h}:${dx}:${w}`, [-w - Math.abs(dx), -4, w + Math.abs(dx), h + 3], (P) => {
  P.add(poly(ribbon([[0, 0], [dx / 2, h / 2], [dx, h]], () => w, { n: 3, caps: false })), round(Math.min(0, dx) - w / 2, Math.max(0, dx) + w / 2, [W[0], W[1], W[2]]));
}, WOOD));

// ---------- the bathhouse ----------
const CLAY = ['#b5dbe6', '#86b8cf', '#6596b6', '#4f7c9f']; // its roof
export const housePiece = (w, h, open) => piece(`ss:house:${w}:${h}:${open}`, [-w / 2 - 38, -h - 6, w / 2 + 38, 3], (P) => {
  const a = -w / 2 + 14;
  const b = w / 2 - 14;
  // plaster over a skirt of cypress
  const wall = box(a, -h + 30, b, 1);
  P.add(wall, lin(a, -h, b, 0, [[0, '#fff9ec'], [0.5, '#fdeed8'], [1, '#f1d8bf']]));
  const skirt = box(a, -44, b, 1);
  P.detail(skirt, up(-44, 0, [W[0], W[1], W[2]]));
  for (let x = a + 22; x < b; x += 22) {
    P.detail(box(x - 22, -44, x, 1), rgba(hash(x, 4) > 0.5 ? '#ffffff' : W[3], 0.07), { clip: skirt });
    P.detail(box(x - 0.5, -42, x + 0.5, 1), rgba(W[3], 0.24));
  }
  P.add(box(a - 1, -48, b + 1, -42.4, 1.6), up(-48, -42, ['#fbe6c4', W[0], W[1]]));
  for (const x of [a, b - 7]) P.add(box(x, -h + 28, x + 7, 1, 2), round(x, x + 7, [W[0], W[1], W[2]]));
  // the roof's shade on the wall
  P.detail(box(a, -h + 50, b, -h + 76), lin(0, -h + 54, 0, -h + 76, [[0, rgba('#8a6478', 0.4)], [1, rgba('#8a6478', 0)]]), { clip: wall });
  // two round windows with the steam on their glass
  for (const x of [-112, 112]) {
    P.add(ell(x, -78, 20), lin(x - 16, -94, x + 14, -62, [[0, W[0]], [0.5, W[1]], [1, W[2]]]));
    const g = ell(x, -78, 15.6);
    P.detail(g, lin(x - 10, -92, x + 8, -64, open ? [[0, '#fff8de'], [0.6, '#ffe6ac'], [1, '#fccb88']] : [[0, '#f0f7f4'], [0.6, '#d3e4e2'], [1, '#b5d0d2']]));
    P.detail(box(x - 1, -94, x + 1, -62), W[1], { clip: g });
    P.detail(ell(x - 5, -84, 6, 3.4, -0.6), rgba('#ffffff', 0.6), { clip: g, blur: 1 });
  }
  // the doorway in its thick frame
  P.add(box(-59, -99, 59, 1, 3), up(-99, 0, [W[0], W[1], W[2]]));
  const way = box(-52, -93, 52, 1);
  P.detail(way, up(-93, 0, open ? ['#f9c489', '#ffe0ac', '#fff4d6'] : [W[2], W[3], W[3]]));
  if (!open) for (const s of [-1, 1]) {
    // two sliding doors, paper above and board below
    const x0 = s < 0 ? -51 : 1;
    P.add(box(x0, -92, x0 + 50, 1, 2), lin(x0, -92, x0 + 50, 0, [[0, W[0]], [1, W[1]]]));
    const p = box(x0 + 6, -86, x0 + 44, -32, 2);
    P.detail(p, lin(x0, -86, x0 + 44, -32, [[0, '#fffaf0'], [1, '#f6e2c8']]));
    P.detail(box(x0 + 24.2, -86, x0 + 25.8, -32), W[1], { clip: p });
    P.detail(box(x0 + 6, -59.8, x0 + 44, -58.2), W[1], { clip: p });
  } else {
    // a warm hall: a far counter, the towels back on it at last
    P.detail(box(-52, -94, 52, -70), lin(0, -93, 0, -70, [[0, rgba('#a0604e', 0.5)], [1, rgba('#a0604e', 0)]]), { clip: way });
    P.add(box(-36, -27, 36, 1, 2), up(-27, 0, [W[0], W[1], W[2]]));
    TOWEL.forEach((c, k) => [0, 1].forEach((j) => P.add(box(-27 + k * 19, -34 - j * 6, -11 + k * 19, -27.6 - j * 6, 2.8), up(-34 - j * 6, -27 - j * 6, [c[0], c[1], c[3]]), true, { lc: mixHex(c[2], '#9a7088', 0.3), lw: 1 })));
  }
  // the roof: one sweep of glazed clay, its eaves curling up, the ridge the ledge you stand on
  const edge = [[-w / 2 - 33, -h + 43], [-w / 2 - 14, -h + 38], [-w / 2 + 4, -h + 19], [-w / 2 + 11, -h + 2]];
  const roof = poly([...cr(edge, false, 6), ...cr(edge.map(([x, y]) => [-x, y]).reverse(), false, 6), ...cr([[w / 2 + 28, -h + 53], [0, -h + 55], [-w / 2 - 28, -h + 53]], false, 8)]);
  P.add(roof, up(-h, -h + 54, [CLAY[0], CLAY[1], CLAY[2]]), true, { lc: INK.blue });
  // its tiles run down in round ribs, fanning a little to the corners; two courses cast a soft shade
  for (let k = -11; k <= 11; k++) {
    const x = k * 15.4;
    const X = x * 1.17;
    P.detail(poly(ribbon([[x + 4, -h + 4], [x + (X - x) * 0.4 + 4, -h + 26], [X + 4, -h + 56]], () => 5, { n: 5 })), rgba(CLAY[3], 0.26), { clip: roof, blur: 0.8 });
    P.detail(poly(ribbon([[x - 2.4, -h + 4], [x + (X - x) * 0.4 - 2.4, -h + 26], [X - 2.4, -h + 56]], () => 2.4, { n: 5 })), rgba('#ffffff', 0.34), { clip: roof, blur: 0.5 });
  }
  for (const y of [21, 37]) P.detail(poly(ribbon([[-w / 2 - 30, -h + y + 3], [0, -h + y], [w / 2 + 30, -h + y + 3]], () => 3, { n: 6 })), rgba(CLAY[3], 0.28), { clip: roof, blur: 0.7 });
  P.add(poly(ribbon([[-w / 2 - 33, -h + 46], [-w / 2 - 14, -h + 51], [0, -h + 53], [w / 2 + 14, -h + 51], [w / 2 + 33, -h + 46]], () => 6.4, { n: 8 })), up(-h + 44, -h + 57, [CLAY[0], CLAY[1], CLAY[3]]), true, { lc: INK.blue });
  P.add(box(-w / 2, -h - 1, w / 2, -h + 9, 4.6), up(-h, -h + 9, ['#d4ecf2', CLAY[0], CLAY[2]]), true, { lc: INK.blue });
  shine(P, null, [[-w / 2 + 8, -h + 1.8], [w / 2 - 30, -h + 1.8]], 1.7, 0.8);
  foot(P, wall, a, b);
}, WOOD);
// the cloth over its door, in four strips (each swings on its own), a curl of steam dyed across each
export const norenPiece = (k) => loose(piece(`ss:noren:${k}`, [-15, -3, 15, 40], (P) => {
  const b = poly([[-12.6, 0], [12.6, 0], ...cr([[12.6, 0], [12.2, 18], [13.4, 33]], false, 5), ...cr([[13.4, 33], [5, 35.4], [-4, 33.4], [-13, 35]], false, 5), ...cr([[-13, 35], [-12.2, 18], [-12.6, 0]], false, 5)]);
  P.add(b, up(0, 35, ['#8798cf', '#7286c2', '#6274b0']));
  P.detail(poly(ribbon([[8, 0], [7, 18], [10, 36]], (u) => 3 + u * 5, { n: 5 })), rgba('#44548e', 0.26), { clip: b, blur: 1.2 });
  P.detail(poly(ribbon([[-8, 2], [-9, 18], [-7, 34]], () => 2.4, { n: 5 })), rgba('#ffffff', 0.2), { clip: b, blur: 0.8 });
  const s = k % 2 ? -1 : 1;
  P.detail(poly(ribbon([[0.6 * s, 28], [-4 * s, 22], [3.4 * s, 15], [-1.6 * s, 8]], (u) => 3.4 - 1.9 * u, { n: 8 })), rgba('#fff4e4', 0.92));
}, { out: '#7281b4', lw: LW }));
export const noticePiece = (k) => loose(piece(`ss:notice:${k}`, [-18, -3, 18, 22], (P) => {
  const s = poly([[-15, 0.6], [15, 0], [15.6, 17], ...cr([[15.6, 17], [4, 18.4], [-15.4, 17.6]], false, 4)]);
  P.add(s, lin(-12, 0, 12, 18, [[0, '#fffef6'], [1, '#f6e4c6']]));
  write(P, 0, 9.8, ['RENT', 'RENT?', 'RENT!'][k], 8.6, '#c85f5c', { max: 25 });
  P.detail(ell(0, 1.6, 1.7), C.bill[1]);
  P.detail(ell(-0.5, 1.1, 0.6), '#ffffff');
}, { out: '#c6a58c', lw: 1 }));
// a paper lantern: ribs you can tell by the light on them, dark caps, one tassel
export const lanternPiece = () => loose(piece('ss:lantern', [-14, -5, 14, 38], (P) => {
  P.add(box(-1, 27, 1, 35, 1), C.gold[2], true, { lc: INK.gold, lw: 0.9 });
  const b = poly(cr([[-5, 0], [-11, 6], [-12, 14], [-10.4, 22], [-5, 27], [5, 27], [10.4, 22], [12, 14], [11, 6], [5, 0]], true, 5));
  P.add(b, lin(-11, 2, 11, 26, [[0, '#ffd6ae'], [0.45, '#fba284'], [1, '#dc6c66']]));
  for (let y = 4; y < 27; y += 4.6) P.detail(poly(ribbon([[-13, y], [0, y + 1.8], [13, y]], () => 1.5, { n: 6 })), rgba('#c2545a', 0.2), { clip: b });
  P.detail(ell(0, 14, 7, 8), lin(0, 6, 0, 22, [[0, rgba('#fff4cc', 0.6)], [1, rgba('#fff4cc', 0.1)]]), { clip: b, blur: 2 });
  P.detail(ell(-5.6, 8.4, 2.3, 4, 0.5), rgba('#ffffff', 0.6), { clip: b, blur: 0.6 });
  for (const y of [-3, 25.6]) P.add(box(-5, y, 5, y + 4, 1.4), round(-5, 5, [W[1], W[2], W[3]]), true, { lc: INK.wood });
}, { out: INK.bill, lw: LW }));
export const chimneyPiece = () => footed(piece('ss:chimney', [-24, -74, 24, 8], (P) => {
  const b = soft([[-17.4, 6], [-12, -62], [12, -62], [17.4, 6]], 1.5);
  P.add(b, round(-16, 16, ['#ffdcc6', '#f2b69e', '#d08c80']));
  for (const [x, y, w] of [[-9, -14, 9], [3, -24, 10], [-6, -37, 10], [5, -48, 8], [-10, -52, 7]]) P.detail(box(x, y, x + w, y + 5, 1.6), rgba('#c27c74', 0.32), { clip: b });
  P.add(box(-17, -70, 17, -59, 4.5), round(-17, 17, [R[0], R[1], R[2]]), true, { lc: INK.stone });
  P.detail(ell(0, -67.6, 12, 2.2), '#b98a86');
  foot(P, b, -16, 16);
}, { out: '#bb8078', lw: LW }));

// ---------- the frame round the tiles over the Grand Bath ----------
export const muralFramePiece = (w, h) => piece(`ss:mural:${w}:${h}`, [-w / 2 - 14, -h - 16, w / 2 + 14, 2], (P) => {
  const f = poly([[-w / 2, 2], [-w / 2 - 9, 2], [-w / 2 - 9, -h - 4], ...cr([[-w / 2 - 8.4, -h - 7.4], [-w / 2 - 6.4, -h - 10], [-w / 2 - 3, -h - 11.2]], false, 5), [0, -h - 13], ...cr([[w / 2 + 3, -h - 11.2], [w / 2 + 6.4, -h - 10], [w / 2 + 8.4, -h - 7.4]], false, 5), [w / 2 + 9, -h - 4], [w / 2 + 9, 2], [w / 2, 2], [w / 2, -h], [-w / 2, -h]]);
  P.add(f, lin(-w / 2, -h, w / 2, 0, [[0, R[0]], [0.5, R[1]], [1, R[2]]]));
  shine(P, f, [[-w / 2 - 5, -h * 0.5], [-w / 2 - 4, -h - 3], [-w / 2 + 14, -h - 9], [w * 0.1, -h - 10]], 2, 0.8);
  P.detail(box(-w / 2 - 1, -h - 3, w / 2 + 1, -h), rgba('#9a7080', 0.26), { clip: f });
}, STONE);
export const pegPiece = () => loose(piece('ss:peg', [-4, -7, 4, 7], (P) => {
  P.add(poly(cr([[-1.8, -5], [1.8, -5], [2.2, 4.6], [-2.2, 4.6]], true, 3)), round(-2, 2, ['#fbe6c4', W[0], W[2]]));
}, { out: INK.wood, lw: 0.9 }));
// the brass mouth the soap bubbles come out of
export const spoutPiece = () => piece('ss:spout', [-20, -24, 20, 3], (P) => {
  const c = [C.gold[0], C.gold[1], C.gold[3]];
  P.add(box(-10, -13, 10, 1, 1), round(-10, 10, c));
  P.add(box(-14, -19, 14, -12, 3), round(-14, 14, c));
  P.detail(ell(0, -17.6, 11, 1.4), '#a8794f');
  shine(P, null, [[-9, -14.4], [2, -14.4]], 1.2, 0.7);
}, { out: INK.gold, lw: LW });
