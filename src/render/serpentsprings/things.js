// The things that stand on the springs: signs of wet bath tiles, doors, taps, Grandma's bathhouse and everything in it.
// Each is drawn round the middle of its own foot. Where they stand is the map's (layout.js).
import { piece, ribbon } from '../bossart/kit.js';
import { letterWords, lettersReady, STYLES } from '../lettering.js';
import { C, hash, box, up, plank, poly, cr, lin, rgba, mixHex } from './paint.js';

const R = C.rock;
const W = C.wood;
const ell = (x, y, a, b = a, r = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, a, b, r, 0, Math.PI * 2);
  return p;
};
const WOOD = { out: W[3], lw: 1.5 };
const STONE = { out: R[4], lw: 1.5 };
const write = (P, x, y, text, style, fill, maxW) => letterWords(P, x, y, text, { ...STYLES[style], ...(fill ? { fill } : {}) }, maxW);
const K = (s) => `${s}:${lettersReady() ? 1 : 0}`; // (a piece with words is painted again once its font is here)
// a soft shine that comes to nothing at both ends
const shine = (P, clip, pts, w = 1.6, a = 0.75) => P.detail(poly(ribbon(pts, (u) => w * Math.sin(Math.PI * Math.min(1, u + 0.08)) + 0.2, { n: 6 })), rgba('#ffffff', a), clip ? { clip } : {});

// ---------- signs: one letter to a tile, still wet ----------
const T = 14.5;
const SIGN_INK = { plain: ['#fffdf6', '#e4efec', '#2d4f74'], cave: ['#f6efff', '#cfc0f4', '#4d3d86'], peak: ['#f7fbff', '#c3d9f4', '#3a5590'], candy: ['#fff4f7', '#ffbcd2', '#a23a68'], grotto: ['#fff2f5', '#ffb0c8', '#9a2f58'] };
export const signSize = (say) => {
  const rows = say.split('|');
  return { w: Math.max(...rows.map((r) => r.length)) * T + 10, h: rows.length * T + 9 };
};
// the board alone, round its middle
export function tileSignPiece(say, ink = 'plain') {
  const { w, h } = signSize(say);
  const rows = say.split('|');
  const pc = piece(K(`ss:sign:${say}:${ink}`), [-w / 2 - 4, -h / 2 - 4, w / 2 + 4, h / 2 + 6], (P) => {
    plank(P, -w / 2, -h / 2, w / 2, h / 2, { r: 3.5, seed: say.length });
    P.detail(box(-w / 2 + 3, -h / 2 + 3, w / 2 - 3, h / 2 - 3, 2), '#8fa9ae');
    const [a, b, c] = SIGN_INK[ink];
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      const x = (i - (row.length - 1) / 2) * T;
      const y = (j - (rows.length - 1) / 2) * T;
      const k = hash(i + j * 9, say.length);
      P.detail(box(x - 6.8, y - 6.8, x + 6.8, y + 6.8, 2.4), rgba(c, 0.5));
      P.detail(box(x - 6.4, y - 6.4, x + 6.4, y + 6.4, 2.2), lin(x - 5, y - 6, x + 5, y + 7, [[0, a], [1, mixHex(b, a, k * 0.5)]]));
      write(P, x, y + 0.9, ch, 'ssTile', c);
      P.detail(box(x - 5.2, y - 5.6, x + 4.4, y - 4.4, 0.6), rgba('#ffffff', 0.95));
      // a bead of water on some
      if (k > 0.45) {
        P.detail(ell(x + 4 - k * 5, y + 3.4, 1.3, 1.7), rgba('#7fc6cf', 0.75));
        P.detail(ell(x + 3.6 - k * 5, y + 2.7, 0.5, 0.6), '#ffffff');
      }
    }));
  }, WOOD);
  pc.plant = false;
  return pc;
}
// two posts with stone feet for a sign that stands on a floor, `h` up to its board's middle
export const signPostPiece = (w, h) => piece(`ss:signpost:${w}:${h}`, [-w / 2, -h - 12, w / 2, 2], (P) => {
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 13);
    plank(P, x - 3, -h - 8, x + 3, 1, { seed: 3 + s });
    P.add(box(x - 6, -8, x + 6, 1, 2), up(-8, 1, [R[0], R[1], R[2]]), true, { lc: R[4] });
  }
}, WOOD);

// the frame a door's sign hangs in: two cypress posts either side of the arch and a beam with turned-up ends, `h` high
export const GATE = { half: 70, h: 176 };
export const gatePiece = () => piece('ss:gate', [-GATE.half - 18, -GATE.h - 12, GATE.half + 18, 2], (P) => {
  const { half, h } = GATE;
  for (const s of [-1, 1]) {
    plank(P, s * half - 4, -h + 6, s * half + 4, 1, { seed: 5 + s });
    P.add(box(s * half - 7, -9, s * half + 7, 1, 2), up(-9, 1, [R[0], R[1], R[2]]), true, { lc: R[4] });
  }
  const beam = poly(cr([[-half - 13, -h - 7], [-half + 4, -h - 2], [0, -h - 1], [half - 4, -h - 2], [half + 13, -h - 7], [half + 13, -h + 2], [half - 4, -h + 8], [0, -h + 8.6], [-half + 4, -h + 8], [-half - 13, -h + 2]], true, 4));
  P.add(beam, up(-h - 6, -h + 8, [W[0], W[1], W[2]]));
  P.stroke(cr([[-half - 10, -h - 3.6], [-half + 4, -h + 1], [0, -h + 2], [half - 4, -h + 1], [half + 10, -h - 3.6]], false, 5), rgba('#ffffff', 0.5), 1.2, { clip: beam });
}, WOOD);

// ---------- the HOT taps ----------
// the pipe and its enamel name, standing on the floor under the handle; the handle is its own piece and turns
export const tapPiece = (say, h) => piece(K(`ss:tap:${say}:${h}`), [-38, -h - 4, 36, 2], (P) => {
  const brass = [C.gold[0], C.gold[1], C.gold[2]];
  const side = (x0, x1) => lin(x0, 0, x1, 0, [[0, brass[0]], [0.4, brass[1]], [1, C.gold[3]]]);
  P.add(box(-13, -7, 13, 1, 2.5), up(-7, 0, brass));
  // the spout, bent over like a little serpent
  P.add(poly(ribbon([[4, -h + 11], [15, -h + 9], [23, -h + 13], [25, -h + 20]], () => 7.4, { n: 8 })), up(-h + 4, -h + 22, [brass[0], brass[1], C.gold[3]]));
  P.add(box(20, -h + 18, 30, -h + 23, 1.6), up(-h + 18, -h + 23, brass));
  P.detail(ell(20, -h + 9.4, 1.1), '#5a3a24');
  P.add(box(-6.5, -h + 4, 6.5, -5, 2), side(-7, 7));
  P.add(box(-9, -h + 1, 9, -h + 7, 2), up(-h + 1, -h + 7, brass));
  shine(P, null, [[-3.6, -h + 9], [-3.6, -9]], 1.8);
  // its red enamel name
  P.add(box(-36, -18, -9, -5, 3.4), up(-18, -5, [C.bill[0], C.bill[1], C.bill[2]]), true, { lc: C.bill[3] });
  write(P, -22.5, -11, say, 'ssTap', null, 23);
  P.detail(box(-33, -16.6, -13, -15.4, 0.6), rgba('#ffffff', 0.6));
}, { out: '#7a4a2a', lw: 1.5 });
// the red handle you hop on, its top at 0, `f` 0..7 its turn
export const handlePiece = (f) => {
  const pc = piece(`ss:taphandle:${f}`, [-22, -3, 22, 14], (P) => {
    const a = (f / 8) * Math.PI;
    // four round knobs going about a hub, seen from a little above
    const arms = [0, 1, 2, 3].map((k) => [Math.cos(a + k * Math.PI / 2) * 15, Math.sin(a + k * Math.PI / 2) * 2.4]).sort((p, q) => p[1] - q[1]);
    P.add(box(-4, 6, 4, 13, 1.4), up(6, 13, [C.gold[0], C.gold[1], C.gold[2]]), true, { lc: '#7a4a2a' });
    for (const [x, y] of arms) {
      P.add(poly(ribbon([[0, 5], [x, 5 + y]], () => 4.6, { n: 3 })), up(2, 9, [C.bill[0], C.bill[1], C.bill[2]]));
      P.add(ell(x, 5 + y, 4.4, 4), up(y, 10 + y, [C.bill[0], C.bill[1], C.bill[2]]));
      P.detail(ell(x - 1.2, 3.4 + y, 1.5, 0.9), rgba('#ffffff', 0.85));
    }
    P.add(ell(0, 4, 6, 4), up(0, 8, [C.gold[0], C.gold[1], C.gold[2]]), true, { lc: '#7a4a2a' });
    P.detail(ell(-1.4, 2.6, 2.4, 1), rgba('#ffffff', 0.8));
  }, { out: C.bill[3], lw: 1.5 });
  pc.plant = false;
  return pc;
};

// ---------- doors ----------
// an arch of stones round a doorway `w` either side and `h` high
function arch(P, { w, h, t, stones, c, seed, inner }) {
  const hole = poly([[-w, 2], ...cr([[-w, -h * 0.5], [-w * 0.82, -h * 0.84], [0, -h], [w * 0.82, -h * 0.84], [w, -h * 0.5]], false, 8), [w, 2]]);
  P.detail(hole, inner);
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
    const wd = t * (0.92 + hash(seed, k) * 0.28);
    const ln = [0, 0.5, 1].map((u) => on(a + (b - a) * u));
    const s = poly(cr(ribbon(ln, () => wd, { n: 3, caps: false }), true, 2));
    const [mx, my] = ln[1];
    P.add(s, lin(mx - t * 0.4, my - t * 0.6, mx + t * 0.4, my + t * 0.6, [[0, c[0]], [0.5, mixHex(c[1], c[0], hash(k, seed) * 0.4)], [1, c[2]]]));
  }
  return hole;
}
export function rose(P, x, y, r, s = 0) {
  const b = ell(x, y, r, r * 0.94);
  P.add(b, lin(x - r, y - r, x + r, y + r, [[0, C.rose[0]], [0.45, C.rose[1]], [1, C.rose[2]]]), true, { lc: C.rose[3], lw: 1.3 });
  for (let k = 0; k < 3; k++) {
    const a = s + k * 2.1;
    const q = r * (0.74 - k * 0.2);
    P.stroke(cr([[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a + 0.9) * q, y + Math.sin(a + 0.9) * q], [x + Math.cos(a + 1.9) * q * 0.8, y + Math.sin(a + 1.9) * q * 0.8]], false, 5), rgba(C.rose[3], 0.6), 1, { clip: b });
  }
  P.detail(ell(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.18, -0.5), rgba('#ffffff', 0.7));
}
const leaf = (P, x, y, l, a, k = 0) => P.add(ell(x, y, l, l * 0.5, a), k % 2 ? '#7ab47c' : '#5f9a68', true, { lc: '#2f5a44', lw: 1.2 });
const DOORS = {
  cave(P) {
    arch(P, { w: 36, h: 84, t: 19, stones: 11, c: C.lilac, seed: 4, inner: lin(0, -84, 0, 0, [[0, '#4a3d86'], [0.6, '#6d5cb2'], [1, '#a290de']]) });
    for (const [x, y, l, a, w] of [[-62, 0, 24, -0.42, 7], [-52, 0, 40, -0.2, 9], [62, 0, 20, 0.5, 6], [52, 0, 34, 0.24, 9], [-30, -84, 22, -0.5, 7], [28, -88, 26, 0.36, 8]]) {
      const tip = [x + Math.sin(a) * l, y - Math.cos(a) * l];
      const n = [Math.cos(a) * w, Math.sin(a) * w];
      const m = (u) => [(tip[0] - x) * u, (tip[1] - y) * u];
      // (a crystal's end is cut blunt, two faces meeting)
      const g = poly(cr([[x - n[0], y - n[1]], [x - n[0] + m(0.72)[0], y - n[1] + m(0.72)[1]], [tip[0] - n[0] * 0.2, tip[1] - n[1] * 0.2], [tip[0] + n[0] * 0.3, tip[1] + n[1] * 0.3], [x + n[0] + m(0.64)[0], y + n[1] + m(0.64)[1]], [x + n[0], y + n[1]]], true, 2));
      P.add(g, lin(x - w, 0, x + w, 0, [[0, '#f4ecff'], [0.45, '#c6b2f4'], [1, '#8f78d4']]));
      P.stroke([[x, y], [x + m(0.84)[0], y + m(0.84)[1]]], rgba('#ffffff', 0.7), 1.1, { clip: g });
    }
  },
  peak(P) {
    const hole = arch(P, { w: 30, h: 80, t: 17, stones: 9, c: ['#f6faff', '#cfdcf2', '#9db2da'], seed: 9, inner: lin(0, -80, 0, 0, [[0, '#8fb4e8'], [0.55, '#d4e6fb'], [1, '#ffffff']]) });
    P.detail(poly([[-32, 4], [-32, -14], ...cr([[-32, -16], [-10, -27], [8, -18], [32, -30]], false, 5), [32, 4]]), '#ffffff', { clip: hole });
    for (const [x, y, l] of [[-18, -75, 15], [-6, -82, 20], [7, -80, 12], [17, -76, 17]]) P.add(poly(cr([[x - 2.8, y], [x - 1.3, y + l * 0.7], [x, y + l], [x + 1.3, y + l * 0.7], [x + 2.8, y]], true, 4)), up(y, y + l, ['#ffffff', '#d4ecff', '#a4ccf4']), true, { lc: C.snow[3], lw: 1.1 });
    P.add(poly(cr([[-52, -56], [-46, -84], [-20, -103], [14, -106], [40, -92], [52, -60], [46, -55], [37, -66], [27, -72], [20, -83], [6, -80], [-4, -88], [-16, -79], [-26, -80], [-34, -64], [-44, -60]], true, 5)), up(-104, -58, [C.snow[0], C.snow[1], C.snow[2]]), true, { lc: C.snow[3] });
  },
  candy(P) {
    arch(P, { w: 32, h: 82, t: 18, stones: 9, c: C.sugar, seed: 6, inner: lin(0, -82, 0, 0, [[0, '#a0506a'], [0.5, '#e08a68'], [1, '#ffd9a0']]) });
    for (let k = 1; k < 18; k++) {
      const a = Math.PI * (k / 18);
      const j = hash(k, 8) * 5 - 2.5;
      P.detail(box(-Math.cos(a) * (42 + j) - 1.5, -Math.sin(a) * (49 + j) - 42, -Math.cos(a) * (42 + j) + 1.5, -Math.sin(a) * (49 + j) - 39, 1), '#ffffff');
    }
    // toffee runs out along the floor
    P.add(poly([[-30, 2], ...cr([[-26, -5], [-8, -8], [12, -6], [28, -4], [34, 2]], false, 5)]), up(-8, 2, ['#ffd28a', '#f0a050', '#d07c3c']), true, { lc: '#a85a34' });
    const lp = ell(60, -38, 12);
    P.add(box(58.4, -28, 61.6, 1, 1), '#fff6f0', true, { lc: C.sugar[3] });
    P.add(lp, '#fff6f9', true, { lc: C.sugar[3] });
    const sw = [];
    for (let k = 0; k <= 30; k++) sw.push([60 + Math.cos(k * 0.5) * (k * 0.38), -38 + Math.sin(k * 0.5) * (k * 0.38)]);
    P.stroke(sw, C.sugar[2], 3, { clip: lp });
  },
  grotto(P, open) {
    arch(P, { w: 34, h: 84, t: 20, stones: 10, c: ['#e8cdd0', '#c79ca8', '#96707f'], seed: 2, inner: lin(0, -84, 0, 0, [[0, '#8a3c62'], [0.6, '#c0608a'], [1, '#f8a4bc']]) });
    if (!open) for (let k = 0; k < 6; k++) {
      const s = k % 2 ? 1 : -1;
      const y = -8 - k * 13;
      P.add(poly(ribbon([[-38 * s, y + 8], [-12 * s, y - 8], [12 * s, y + 6], [38 * s, y - 10]], () => 4.6, { n: 8 })), up(y - 10, y + 10, ['#8fc088', '#5f9a68', '#3f7452']), true, { lc: '#2f5a44' });
      for (const u of [0.34, 0.66]) leaf(P, -38 * s + 76 * s * u, y - 5, 5.4, s * 0.7, k);
      rose(P, ((k % 3) - 1) * 18, y - 1, 7.4, k);
    }
    for (let k = 0; k < 13; k++) {
      const a = Math.PI * (0.02 + 0.96 * (k / 12));
      const x = -Math.cos(a) * 46;
      const y = k === 0 || k === 12 ? -12 : -Math.sin(a) * 52 - 42;
      leaf(P, x + 8, y + 5, 8, 0.5, k);
      leaf(P, x - 8, y + 4, 8, -0.5, k + 1);
      rose(P, x, y, 7 + hash(k, 3) * 3.4, k);
    }
  },
};
export const doorPiece = (kind, open = true) => piece(`ss:door:${kind}:${open}`, [-76, -128, 76, 4], (P) => DOORS[kind](P, open), { out: { cave: C.lilac[3], peak: C.snow[3], candy: C.sugar[3], grotto: '#6a3a50' }[kind], lw: 1.6 });

// ---------- furniture ----------
export const lampPiece = () => piece('ss:lamp', [-16, -54, 16, 2], (P) => {
  P.add(box(-10, -7, 10, 1, 2), up(-7, 0, [R[0], R[1], R[2]]));
  P.add(box(-4, -24, 4, -6, 1.5), lin(-4, 0, 4, 0, [[0, R[0]], [1, R[2]]]));
  P.add(box(-10, -28, 10, -23, 2), up(-28, -23, [R[0], R[1], R[2]]));
  P.add(box(-7.5, -41, 7.5, -27, 2), up(-41, -27, ['#fff4cc', '#ffd98a', '#f4b060']));
  for (const x of [-7, 7]) P.detail(box(x - 1.4, -41, x + 1.4, -27), R[2]);
  P.add(poly(cr([[-14, -40], [-9, -46], [0, -51], [9, -46], [14, -40], [0, -41.6]], true, 4)), up(-50, -40, [R[0], R[1], R[3]]));
}, STONE);
export const shoesPiece = () => piece('ss:shoes', [-46, -64, 46, 2], (P) => {
  plank(P, -42, -56, 42, 1, { r: 2, seed: 5 });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    const x = -37 + i * 19;
    const y = -51 + j * 17;
    P.detail(box(x, y, x + 17, y + 14, 1.5), up(y, y + 14, ['#7a564a', '#946a56', '#a87a60']));
    P.detail(box(x, y, x + 17, y + 3), rgba('#4a3038', 0.3));
    P.detail(box(x + 5, y + 11.6, x + 12, y + 13.6, 0.6), rgba('#fff0d4', 0.7));
  }
  plank(P, -45, -61, 45, -54, { r: 2, seed: 2 });
}, WOOD);
export const slippersPiece = () => {
  const pc = piece('ss:slippers', [-9, -7, 9, 2], (P) => {
    for (const x of [-4, 4]) {
      P.add(ell(x, -1.6, 3.4, 2.6), up(-4, 1, C.rose));
      P.detail(ell(x, -2.8, 2.2, 1), '#fff6f2');
    }
  }, { out: C.rose[3], lw: 1.1 });
  pc.plant = false;
  return pc;
};
export const MIRROR = { x0: -16, y0: -73, x1: 16, y1: -35 };
export const washPiece = (n) => piece(`ss:wash:${n}`, [-38, -80, 38, 2], (P) => {
  // the mirror's frame (its glass is drawn live), the shelf of soaps, the stool, the bucket
  plank(P, -20, -77, 20, -31, { r: 5, seed: n });
  P.detail(box(MIRROR.x0, MIRROR.y0, MIRROR.x1, MIRROR.y1, 3), '#a8ccd0');
  for (const x of [-19, 15]) plank(P, x, -27, x + 4, 1, { seed: n + x });
  plank(P, -25, -31, 25, -26, { seed: n + 4 });
  const s = [['#ffc0d0', '#f08aa8'], ['#bfe8c8', '#7cc496'], ['#ffe6a0', '#f0b858']][n % 3];
  P.add(box(-21, -36, -10, -30, 2.4), up(-36, -30, [s[0], s[1], s[1]]));
  P.add(box(11, -42, 18, -30, 2), up(-42, -30, ['#e6f6ff', '#a8d4ee', '#78aed4']), true, { lc: '#4a6a90' });
  P.add(box(12.6, -45, 16.4, -41, 1), C.gold[1], true, { lc: '#7a4a2a' });
  for (const x of [-34, -16]) plank(P, x, -12, x + 4, 1, { seed: n + x });
  plank(P, -37, -15, -9, -10, { r: 2, seed: n + 8 });
  P.add(poly([[11, -18], [33, -18], [30, 1], [14, 1]]), lin(10, 0, 32, 0, [[0, W[0]], [0.5, W[1]], [1, W[2]]]));
  for (const x of [16, 21, 26]) P.stroke([[x, -17], [x + (22 - x) * 0.1, 0]], rgba(W[3], 0.3), 0.8);
  P.detail(poly([[11.5, -13], [32.5, -13], [32, -10.4], [12, -10.4]]), C.gold[2]);
  P.add(ell(22, -18, 11, 2.6), C.water[1]);
}, WOOD);
export const kioskPiece = () => piece('ss:kiosk', [-68, -112, 68, 2], (P) => {
  P.detail(box(-52, -86, 52, -30), up(-86, -30, ['#fff0d8', '#ffe2bc', '#f4cf9e']));
  P.stroke([[-50, -50], [50, -50]], W[1], 2.4);
  for (const x of [-57, 51]) plank(P, x, -86, x + 6, 1, { seed: x });
  // the counter: a tub of ice
  plank(P, -60, -34, 60, 1, { r: 2, seed: 4 });
  P.add(box(-52, -27, 52, -6, 3), up(-27, -6, ['#f7fcff', '#dceefa', '#c0dcf0']), true, { lc: '#6a8ab0', lw: 1.1 });
  for (let k = 0; k < 9; k++) P.detail(box(-48 + k * 11, -25 + hash(k) * 4, -40 + k * 11, -18 + hash(k) * 4, 2), rgba('#ffffff', 0.85));
  // the awning, striped
  const aw = poly([[-58, -108], [58, -108], [66, -84], [-66, -84]]);
  for (let k = 0; k < 12; k++) P.add(ell(-60.5 + k * 11, -84, 5.4, 5), k % 2 ? '#fffaf2' : k % 4 ? '#8fd0e0' : '#ffb0c4', true, { lineClip: box(-70, -84, 70, -70) });
  P.add(aw, '#fffaf2', true, { lineClip: box(-70, -112, 70, -83) });
  for (let k = 0; k < 12; k += 2) P.detail(poly([[-58 + k * 9.67, -108], [-58 + (k + 1) * 9.67, -108], [-66 + (k + 1) * 11, -83.6], [-66 + k * 11, -83.6]]), k % 4 ? '#8fd0e0' : '#ffb0c4', { clip: aw });
  P.detail(poly([[-58, -108], [58, -108], [60, -103], [-60, -103]]), rgba('#ffffff', 0.4));
}, WOOD);
export const bottlePiece = (k) => {
  const pc = piece(`ss:bottle:${k}`, [-8, -28, 8, 3], (P) => {
    const c = [['#fffdf6', '#f6e6d0'], ['#ffd4e0', '#f7a0bc'], ['#f0d8b8', '#c89468'], ['#fff0b0', '#f7cf68']][k];
    const b = poly(cr([[-5.5, 1], [-5.5, -12], [-3, -17], [-2.6, -21], [2.6, -21], [3, -17], [5.5, -12], [5.5, 1]], true, 3));
    P.add(b, lin(-5, 0, 5, 0, [[0, c[0]], [1, c[1]]]));
    P.add(box(-3.4, -25, 3.4, -20, 1.4), [C.bill[1], '#5aa0c8', C.gold[1], C.jade[1]][k]);
    P.detail(box(-4, -12, -2.4, -3, 0.8), rgba('#ffffff', 0.9));
  }, { out: '#7a5a5e', lw: 1.2 });
  pc.plant = false;
  return pc;
};
const MINT = { lc: '#2f6a70' };
export const scalePiece = () => piece(K('ss:scale'), [-19, -74, 19, 2], (P) => {
  const m = ['#d4f0ea', '#8fd0c6', '#58a8a4'];
  P.add(box(-16, -8, 16, 1, 2), up(-8, 1, m), true, MINT);
  P.add(box(-3.4, -48, 3.4, -7, 1), lin(-3, 0, 3, 0, [[0, m[0]], [1, m[2]]]), true, MINT);
  P.add(ell(0, -56, 15), up(-70, -42, ['#eafaf4', m[1], m[2]]), true, MINT);
  P.detail(ell(0, -56, 11.5), '#fffdf4');
  for (let k = 0; k < 9; k++) {
    const a = -2.5 + k * 0.625;
    P.stroke([[Math.sin(a) * 8.4, -56 - Math.cos(a) * 8.4], [Math.sin(a) * 10.4, -56 - Math.cos(a) * 10.4]], '#6a5a6a', 0.9);
  }
  write(P, 0, -49.6, 'LONG', 'ssNote', C.bill[2], 13);
}, { out: '#2f6a70', lw: 1.5 });
export const saunaPiece = (w, h) => piece(`ss:sauna:${w}:${h}`, [-w / 2 - 6, -h - 8, w / 2 + 6, 2], (P) => {
  for (let k = 0; k < 7; k++) plank(P, -w / 2 + 12, -h + 10 + k * ((h - 10) / 7), w / 2 - 12, -h + 10 + (k + 1) * ((h - 10) / 7), { r: 3, seed: k });
  P.add(box(-24, -62, 24, 1, 3), '#5a3440');
  P.detail(box(-20, -58, 20, 1, 2), lin(0, -58, 0, 0, [[0, '#8a443c'], [1, '#f08a50']]));
  for (const x of [-46, 46]) {
    P.add(ell(x, -42, 10), W[3]);
    P.detail(ell(x, -42, 7.4), '#ffd890');
    P.stroke([[x, -50], [x, -34]], W[3], 1.4);
  }
  for (const s of [-1, 1]) plank(P, s * (w / 2 - 12) - 5, -h + 4, s * (w / 2 - 12) + 5, 1, { seed: 20 + s });
  // the roof: bark shingles, its top the ledge
  for (let j = 1; j >= 0; j--) for (let k = 0; k < 10; k++) {
    const q = (w + 2) / 10;
    const x = -w / 2 - 1 + k * q;
    const s = j ? 5 : 0;
    P.add(box(Math.max(-w / 2 - 1, x - s), -h - 1 + j * 8, Math.min(w / 2 + 1, x + q - s), -h + 10 + j * 8, 3), up(-h, -h + 18, [mixHex(W[1], W[0], hash(k, j) * 0.5), W[1], W[2]]));
  }
  P.stroke([[-w / 2 + 3, -h + 0.6], [w / 2 - 3, -h + 0.6]], rgba(W[0], 0.9), 1.4);
}, WOOD);
export const saunaDoorPiece = () => {
  const pc = piece('ss:saunadoor', [-3, -62, 44, 3], (P) => {
    plank(P, 0, -59, 40, 1, { r: 2, seed: 7 });
    P.add(ell(20, -42, 7.4), W[3]);
    P.detail(ell(20, -42, 5.2), '#ffd890');
    P.add(box(32, -28, 35, -18, 1.4), C.gold[1]);
  }, WOOD);
  return pc;
};
export const rollerPiece = () => piece('ss:roller', [-18, -126, 18, 2], (P) => {
  P.add(box(-5, -122, 5, 1, 2), lin(-5, 0, 5, 0, [[0, C.gold[0]], [0.5, C.gold[1]], [1, C.gold[3]]]));
  P.add(ell(0, -121, 7, 4.4), up(-126, -116, [C.gold[0], C.gold[1], C.gold[2]]));
  P.add(box(-14, -8, 14, 1, 2), up(-8, 1, [C.gold[0], C.gold[1], C.gold[2]]));
}, { out: '#7a4a2a', lw: 1.5 });
// a brush: a fat drum of soft bristles, its stripes slide round it (`f` 0..7, an eighth of a turn each)
export const BRISTLE = 8;
export const bristlePiece = (f) => {
  const pc = piece(`ss:bristle:${f}`, [-28, -114, 28, -9], (P) => {
    const edge = [];
    for (let k = 0; k <= 11; k++) edge.push([20 + (k % 2 ? 3.4 : 0) - (k === 0 || k === 11 ? 5 : 0), -106 + k * 8.4]);
    const b = poly(cr([...edge, ...edge.map(([x, y]) => [-x, y]).reverse()], true, 4));
    P.add(b, lin(-24, 0, 24, 0, [[0, '#bff0f0'], [0.35, '#7fd4da'], [1, '#3f9cae']]));
    for (let k = -2; k < 6; k++) {
      const y = -110 + (k + f / BRISTLE) * 26;
      P.detail(poly(ribbon([[-28, y + 14], [0, y + 7], [28, y - 6]], () => 11, { n: 5 })), lin(-24, 0, 24, 0, [[0, '#ffffff'], [0.5, '#ffd0de'], [1, '#e88aa8']]), { clip: b });
    }
    for (let k = 0; k < 30; k++) P.stroke([[-21 + (k % 10) * 4.7, -98 + Math.floor(k / 10) * 30 + hash(k) * 9], [-21 + (k % 10) * 4.7, -92 + Math.floor(k / 10) * 30 + hash(k) * 9]], rgba('#ffffff', 0.5), 1.1, { clip: b });
  }, { out: '#2f7a90', lw: 1.5 });
  pc.plant = false;
  return pc;
};
export const deskPiece = () => piece('ss:desk', [-50, -97, 50, 2], (P) => {
  // the key board behind it: eight hooks, one key
  for (const x of [-34, 2]) plank(P, x, -50, x + 5, -20, { seed: x });
  plank(P, -40, -94, 12, -46, { r: 3, seed: 3 });
  for (let k = 0; k < 8; k++) {
    const x = -32 + (k % 4) * 12;
    const y = -86 + Math.floor(k / 4) * 21;
    P.detail(box(x - 4, y + 5, x + 4, y + 12, 1), rgba(W[3], 0.24));
    P.detail(ell(x, y, 1.4), C.gold[1]);
  }
  plank(P, -44, -30, 44, 1, { r: 2, seed: 6 });
  for (const x of [-34, 6]) P.add(box(x, -24, x + 28, -6, 2), rgba(W[2], 0.55), true, { lw: 1 });
  for (const x of [-20, 20]) P.detail(ell(x, -15, 1.6), C.gold[1]);
  plank(P, -48, -34, 48, -28, { r: 2.4, seed: 9 });
  // the guest book, with nobody in it
  P.add(poly(cr([[14, -33], [14, -36.6], [27, -39], [40, -36.6], [40, -33]], true, 2)), '#fffaf0', true, { lw: 1 });
  P.stroke([[27, -38], [27, -34]], rgba(W[3], 0.5), 0.8);
}, WOOD);
export const bellPiece = () => {
  const pc = piece('ss:bell', [-9, -15, 9, 2], (P) => {
    P.add(box(-8, -3, 8, 0, 1.2), C.gold[2]);
    P.add(poly([[-6.6, -3], ...cr([[-6.6, -4], [-5, -9], [0, -11], [5, -9], [6.6, -4]], false, 4), [6.6, -3]]), lin(-6, 0, 6, 0, [[0, C.gold[0]], [0.5, C.gold[1]], [1, C.gold[2]]]));
    P.add(ell(0, -12, 1.6), C.gold[1]);
    P.detail(ell(-2.6, -7.4, 1.2, 2.2, 0.4), '#ffffff');
  }, { out: '#7a4a2a', lw: 1.2 });
  pc.plant = false;
  return pc;
};
export const keyPiece = () => {
  const pc = piece('ss:key', [-5, -3, 5, 16], (P) => {
    P.add(ell(0, 2.6, 3.4), C.gold[1]);
    P.detail(ell(0, 2.6, 1.4), W[2]);
    P.add(box(-1.1, 5, 1.1, 14, 0.6), C.gold[1]);
    P.add(box(0.6, 10, 3.6, 12.2, 0.6), C.gold[1]);
  }, { out: '#7a4a2a', lw: 1 });
  pc.plant = false;
  return pc;
};
export const basketPiece = () => piece(K('ss:basket'), [-30, -34, 30, 2], (P) => {
  const b = poly(cr([[-26, -26], [-22, 1], [22, 1], [26, -26]], true, 2));
  P.add(b, up(-26, 0, [W[0], W[1], W[2]]));
  for (let j = 0; j < 4; j++) for (let k = 0; k < 9; k++) P.stroke([[-24 + k * 6 + (j % 2) * 3, -21 + j * 6], [-20 + k * 6 + (j % 2) * 3, -21 + j * 6]], rgba(W[3], 0.4), 1.6, { clip: b });
  plank(P, -28, -30, 28, -23, { r: 3, seed: 1 });
  P.add(box(-17, -19, 17, -7, 2), '#fffaf0', true, { lw: 1.1 });
  write(P, 0, -12.6, '100 towels', 'ssNote', null, 30);
}, WOOD);
export const parasolPiece = (f) => piece(`ss:parasol:${f}`, [-66, -96, 66, 2], (P) => {
  const w = 40 + f * 4;
  const h = 32 - f * 3;
  plank(P, -2.4, -84, 2.4, 1, { seed: 2 });
  const top = -92;
  const rim = [];
  for (let k = 0; k <= 12; k++) rim.push([-w + (2 * w * k) / 12, top + h + (k % 2 ? 4 : 0) - Math.sin((k / 12) * Math.PI) * 3]);
  const dome = poly([...cr([[-w, top + h], [-w * 0.62, top + h * 0.36], [0, top], [w * 0.62, top + h * 0.36], [w, top + h]], false, 8), ...cr(rim.slice().reverse(), false, 3)]);
  P.add(dome, lin(-w, 0, w, 0, [[0, '#ff9c86'], [0.45, C.bill[1]], [1, C.bill[2]]]), true, { lc: C.bill[3] });
  for (let k = 1; k < 6; k++) P.stroke(cr([[0, top], [(-w + (2 * w * k) / 6) * 0.62, top + h * 0.42], [-w + (2 * w * k) / 6, top + h + 4]], false, 5), rgba('#fff0d8', 0.65), 1.3, { clip: dome });
  P.detail(poly(ribbon([[-w, top + h - 5], [0, top + h - 9], [w, top + h - 5]], () => 5, { n: 6 })), rgba('#fff0d8', 0.85), { clip: dome });
}, { out: W[3], lw: 1.5 });
const STACK = ['#f2f6f3', '#8fd8c0', '#ffe08a', '#f2f6f3', '#ff9a88', '#9ac8e8'];
export const groutPiece = () => piece('ss:grout', [-48, -46, 48, 2], (P) => {
  // a crooked stack of tiles, a bucket of grout gone hard, a trowel stood in it
  for (let k = 0; k < 5; k++) {
    const x = -38 + hash(k, 2) * 5;
    P.add(box(x, -7 * (k + 1) + 1, x + 26, -7 * k + 1, 1.8), up(-7 * (k + 1), -7 * k, ['#ffffff', STACK[k], mixHex(STACK[k], '#6a7a9a', 0.26)]), true, { lc: '#5a7a88' });
  }
  P.add(box(19, -42, 23, -25, 1.6), W[1]);
  P.add(poly([[6, -24], [32, -24], [29, 1], [9, 1]]), lin(6, 0, 32, 0, [[0, '#e4ecf4'], [0.5, '#b4c4d8'], [1, '#8496b4']]), true, { lc: '#4e5e80' });
  P.add(ell(19, -24, 13, 4), '#e8ded2', true, { lc: '#4e5e80' });
  P.detail(box(19, -32, 23, -24), W[1]);
}, { out: W[3], lw: 1.4 });
export const looseTilePiece = () => {
  const pc = piece('ss:loosetile', [-15, -9, 15, 2], (P) => P.add(box(-13, -7, 13, 0, 1.8), up(-7, 0, ['#ffffff', STACK[5], '#7ba4cc'])), { out: '#5a7a88', lw: 1.4 });
  pc.plant = false;
  return pc;
};
export const trellisPiece = () => piece('ss:trellis', [-54, -116, 54, 2], (P) => {
  const c = ['#fff4ee', '#f2d6cc', '#cfa4a0'];
  for (let k = 0; k < 4; k++) P.add(box(-38, -18 - k * 15, 38, -15.4 - k * 15, 1), c[1], true, { lw: 1.1 });
  for (let k = 0; k < 5; k++) P.add(box(-27 + k * 12.6, -68, -24.4 + k * 12.6, 1, 1), c[0], true, { lw: 1.1 });
  for (const q of [10, 0]) P.add(poly(ribbon([[-39 + q * 0.4, -66], [-30 + q * 0.6, -94 + q], [0, -108 + q], [30 - q * 0.6, -94 + q], [39 - q * 0.4, -66]], () => 4.4, { n: 10 })), up(-110, -66, c));
  for (const x of [-42, 36]) P.add(box(x, -70, x + 6, 1, 2), lin(x, 0, x + 6, 0, [[0, c[0]], [1, c[2]]]));
  for (let k = 0; k < 17; k++) {
    const a = hash(k, 4);
    const x = k < 11 ? -Math.cos((k / 10) * Math.PI) * 38 : -30 + (k - 11) * 12;
    const y = k < 11 ? -66 - Math.sin((k / 10) * Math.PI) * 38 : -22 - a * 36;
    leaf(P, x + 7, y + 4, 7, 0.5, k);
    leaf(P, x - 7, y + 4, 7, -0.5, k + 1);
    rose(P, x, y, 5.4 + a * 3.4, k);
  }
}, { out: '#8a5a60', lw: 1.4 });

// ---------- things you climb on ----------
export const ladderPiece = (h) => {
  const pc = piece(`ss:ladder:${h}`, [-13, -8, 13, h + 2], (P) => {
    for (let y = 10; y < h - 2; y += 13) P.add(box(-9, y - 2, 9, y + 2, 1.8), up(y - 2, y + 2, [W[0], W[1], W[2]]));
    for (const x of [-11, 7]) plank(P, x, -6, x + 4, h + 1, { seed: x + h });
    for (let y = 10; y < h - 2; y += 13) for (const x of [-9, 9]) P.detail(box(x - 2.4, y - 1.6, x + 2.4, y + 1.6, 1), '#fff0d8');
  }, WOOD);
  pc.plant = false;
  return pc;
};
export const stoolPiece = (w, h) => piece(`ss:stool:${w}:${h}`, [-w / 2 - 5, -h - 4, w / 2 + 5, 2], (P) => {
  // a great bath bucket, upside down
  const b = poly([[-w / 2 + 6, -h + 6], [w / 2 - 6, -h + 6], [w / 2, 1], [-w / 2, 1]]);
  P.add(b, lin(-w / 2, 0, w / 2, 0, [[0, W[0]], [0.4, W[1]], [1, W[2]]]));
  for (let k = 1; k < 8; k++) P.stroke([[-w / 2 + 6 + ((w - 12) * k) / 8, -h + 6], [-w / 2 + (w * k) / 8, 1]], rgba(W[3], 0.34), 1);
  for (const y of [-h + 20, -18]) P.detail(box(-w / 2 - 2, y, w / 2 + 2, y + 7), up(y, y + 7, [C.gold[0], C.gold[1], C.gold[3]]), { clip: b });
  P.add(box(-w / 2 + 1, -h - 1, w / 2 - 1, -h + 9, 4), up(-h, -h + 9, [W[0], W[1], W[2]]));
  shine(P, b, [[-w / 2 + 14, -h + 14], [-w / 2 + 11, -8]], 4, 0.34);
}, WOOD);
export const pailPiece = (w) => {
  const pc = piece(`ss:pail:${w}`, [-w / 2 - 6, -5, w / 2 + 6, 46], (P) => {
    const b = poly(cr([[-w / 2 + 1, 2], [-w / 2 + 9, 42], [w / 2 - 9, 42], [w / 2 - 1, 2]], true, 2));
    P.add(b, lin(-w / 2, 0, w / 2, 0, [[0, W[0]], [0.4, W[1]], [1, W[2]]]));
    for (let k = 1; k < 7; k++) P.stroke([[-w / 2 + (w * k) / 7, 4], [(-w / 2 + (w * k) / 7) * 0.84, 42]], rgba(W[3], 0.34), 1);
    for (const y of [13, 31]) P.detail(box(-w / 2, y, w / 2, y + 5), up(y, y + 5, [C.gold[0], C.gold[1], C.gold[3]]), { clip: b });
    plank(P, -w / 2 - 2, -1, w / 2 + 2, 7, { r: 3, seed: 8 });
  }, WOOD);
  pc.plant = false;
  return pc;
};
// the bamboo a row of towels hangs on
export const polePiece = (w) => {
  const pc = piece(`ss:pole:${w}`, [-w / 2 - 5, -5, w / 2 + 5, 10], (P) => {
    const g = box(-w / 2, -1, w / 2, 6, 3.5);
    P.add(g, up(-1, 6, ['#f2f0b0', '#c8cc7c', '#8f9c58']));
    for (let x = -w / 2 + 20; x < w / 2 - 8; x += 32) P.stroke([[x, -1], [x, 6]], '#8f9c58', 1.6, { clip: g });
    P.stroke([[-w / 2 + 4, 0.8], [w / 2 - 4, 0.8]], rgba('#ffffff', 0.7), 1, { clip: g });
  }, { out: '#5c6a42', lw: 1.4 });
  pc.plant = false;
  return pc;
};
const TOWEL = [['#ffd6df', '#f7a4b8'], ['#d6f2ea', '#93d4c4'], ['#fff0c8', '#f4cf80'], ['#dfe6ff', '#a8b8ee']];
export const towelPiece = (w, h, k) => {
  const pc = piece(`ss:towel:${w}:${h}:${k}`, [-w / 2 - 5, -3, w / 2 + 5, h + 6], (P) => {
    const [a, b] = TOWEL[k % 4];
    const q = w / 2;
    const t = poly([[-q, -1], [q, -1], ...cr([[q, 0], [q - 0.8, h * 0.6], [q + 1, h]], false, 4), ...cr([[q + 1, h], [0, h + 2], [-q - 1, h]], false, 4), ...cr([[-q - 1, h], [-q + 0.8, h * 0.6], [-q, 0]], false, 4)]);
    P.add(t, lin(-q, 0, q, 0, [[0, a], [0.55, '#ffffff'], [1, b]]));
    P.detail(box(-q - 3, h - 11, q + 3, h - 6), b, { clip: t });
    P.detail(box(-q - 3, -1, q + 3, 5), rgba(b, 0.5), { clip: t });
  }, { out: mixHex(TOWEL[k % 4][1], '#5a4a70', 0.5), lw: 1.4 });
  pc.plant = false;
  return pc;
};
const SOAPS = [['#ffe4ec', '#ffb6ca', '#ec88a6', '#9a4a6c', 'ROSE'], ['#e6fae0', '#b2e6b0', '#7cc48a', '#3f7a5c', 'MINT'], ['#fff6cc', '#ffe08a', '#f0b85c', '#94652e', 'YUZU']];
export const soapPiece = (w, k) => {
  const pc = piece(K(`ss:soap:${w}:${k}`), [-w / 2 - 10, -4, w / 2 + 10, 40], (P) => {
    // a china dish with a huge bar of soap in it
    const [a, b, c, ink, name] = SOAPS[k % 3];
    const bar = box(-w / 2, -1, w / 2, 24, 9);
    P.add(bar, up(-1, 24, [a, b, c]), true, { lc: ink });
    P.detail(box(-w / 2 + 12, 4, w / 2 - 12, 18, 5), rgba(c, 0.45), { clip: bar });
    write(P, 0, 11.8, name, 'ssSoap', ink, w - 32);
    shine(P, bar, [[-w / 2 + 10, 2], [w / 2 - 16, 2]], 2.2, 0.95);
    P.add(poly(cr([[-w / 2 - 7, 18], [w / 2 + 7, 18], [w / 2 - 4, 31], [-w / 2 + 4, 31]], true, 4)), up(18, 32, ['#f4fbff', '#c8deea', '#93b0c6']));
  }, { out: '#4e6a88', lw: 1.5 });
  pc.plant = false;
  return pc;
};
export const tubPiece = (w) => {
  const pc = piece(K(`ss:tub:${w}`), [-w / 2 - 6, -6, w / 2 + 6, 46], (P) => {
    const b = poly(cr([[-w / 2, 0], [-w / 2 + 4, 24], [-w / 2 + 16, 40], [w / 2 - 16, 40], [w / 2 - 4, 24], [w / 2, 0]], true, 4));
    P.add(b, lin(-w / 2, 0, w / 2, 0, [[0, W[0]], [0.4, W[1]], [1, W[2]]]));
    for (let k = 1; k < 10; k++) P.stroke([[-w / 2 + (w * k) / 10, 2], [(-w / 2 + (w * k) / 10) * 0.8, 40]], rgba(W[3], 0.3), 1, { clip: b });
    P.detail(box(-w / 2, 24, w / 2, 30), up(24, 30, [C.gold[0], C.gold[1], C.gold[3]]), { clip: b });
    plank(P, -w / 2 - 3, -2, w / 2 + 3, 7, { r: 4, seed: 6 });
    write(P, 0, 16.4, 'BEST SEAT', 'ssSeat', null, w - 24);
  }, WOOD);
  pc.plant = false;
  return pc;
};
export const bridgePiece = (w) => {
  const pc = piece(`ss:bridge:${w}`, [-8, -46, w + 8, 18], (P) => {
    for (const y of [-38, -22]) P.add(box(0, y, w, y + 4, 2), up(y, y + 4, [W[0], W[1], W[2]]));
    for (const x of [4, w / 2, w - 4]) plank(P, x - 3, -42, x + 3, 6, { seed: x });
    P.add(box(-4, 7, w + 4, 14, 2), up(7, 14, [W[1], W[2], W[3]]));
    for (let x = 0, k = 0; x < w; x += 22, k++) plank(P, x, -1, Math.min(w, x + 21.4), 8, { r: 2, seed: k });
  }, WOOD);
  pc.plant = false;
  return pc;
};

// ---------- the bathhouse ----------
export const housePiece = (w, h, open) => piece(`ss:house:${w}:${h}:${open}`, [-w / 2 - 36, -h - 8, w / 2 + 36, 2], (P) => {
  const a = -w / 2 + 14;
  const b = w / 2 - 14;
  // walls: plaster over a cypress skirt
  P.add(box(a, -h + 30, b, 1), up(-h + 30, 0, ['#fff6e4', '#ffecd0', '#f4d8b4']));
  P.detail(box(a, -46, b, 1), up(-46, 0, [W[1], mixHex(W[1], W[2], 0.5), W[2]]));
  for (let x = a + 11; x < b; x += 11) P.stroke([[x, -45], [x, 0]], rgba(W[3], 0.22), 0.9);
  plank(P, a, -50, b, -45, { seed: 2, line: false });
  for (const x of [a, -60, 54, b - 6]) plank(P, x, -h + 28, x + 6, 1, { seed: x });
  // two round windows, their steam-fogged light
  for (const x of [-110, 112]) {
    P.add(ell(x, -84, 23), W[2]);
    P.detail(ell(x, -84, 18.6), up(-103, -65, open ? ['#fff8d8', '#ffe39a', '#ffc070'] : ['#e6f0ee', '#cfe0e0', '#b6cfd2']));
    P.stroke([[x, -103], [x, -65]], W[2], 2.4);
    P.stroke([[x - 19, -84], [x + 19, -84]], W[2], 2.4);
  }
  // the doorway
  P.detail(box(-54, -94, 54, 1), up(-94, 0, open ? ['#ffd08a', '#ffe6b4', '#fff4d8'] : ['#7a5a54', '#6a4c4c', '#5c4044']));
  if (!open) {
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -52 : 1;
      plank(P, x0, -92, x0 + 51, 1, { r: 1, seed: 11 + s });
      P.add(box(x0 + 7, -84, x0 + 44, -44, 2), '#fff4dc', true, { lw: 1 });
      P.stroke([[x0 + 25.5, -84], [x0 + 25.5, -44]], W[2], 1.2);
      P.stroke([[x0 + 7, -64], [x0 + 44, -64]], W[2], 1.2);
    }
  } else {
    // a warm hall: the far counter, folded towels at last
    plank(P, -40, -30, 40, 1, { seed: 14, line: false });
    ['#ffb0c4', '#93d4c4', '#ffe08a', '#a8b8ee'].forEach((c, k) => P.add(box(-30 + k * 16, -40, -17 + k * 16, -30, 3), c, true, { lw: 0.9 }));
  }
  // the roof: glazed tiles in rolling rows, its ridge the ledge you stand on, its eaves curling up
  const eave = poly([...cr([[-w / 2 - 32, -h + 42], [-w / 2 - 14, -h + 38], [-w / 2 + 4, -h + 18], [-w / 2 + 12, -h]], false, 6), ...cr([[w / 2 - 12, -h], [w / 2 - 4, -h + 18], [w / 2 + 14, -h + 38], [w / 2 + 32, -h + 42]], false, 6), [w / 2 + 26, -h + 53], [-w / 2 - 26, -h + 53]]);
  P.add(eave, up(-h, -h + 52, ['#8ac4d8', '#4f94b4', '#346c94']), true, { lc: '#27486e' });
  for (let j = 0; j < 4; j++) for (let x = -w / 2 - 34 + (j % 2) * 8; x < w / 2 + 34; x += 16) {
    const y = -h + 8 + j * 12;
    P.stroke(cr([[x, y], [x + 8, y + 8], [x + 16, y]], false, 4), rgba('#27486e', 0.36), 1.4, { clip: eave });
    P.stroke(cr([[x + 3, y], [x + 8, y + 5], [x + 13, y]], false, 4), rgba('#ffffff', 0.4), 1.2, { clip: eave });
  }
  P.add(box(-w / 2 - 28, -h + 48, w / 2 + 28, -h + 55, 3), up(-h + 48, -h + 55, ['#a8d8e6', '#5a9cba', '#346c94']), true, { lc: '#27486e' });
  P.add(box(-w / 2, -h - 1, w / 2, -h + 9, 4), up(-h, -h + 9, ['#b8e2ec', '#6aaac4', '#3f7ca0']), true, { lc: '#27486e' });
  shine(P, null, [[-w / 2 + 8, -h + 2], [w / 2 - 8, -h + 2]], 1.8, 0.8);
}, WOOD);
// the cloth over its door, in four strips (each swings on its own)
export const norenPiece = (k) => {
  const pc = piece(`ss:noren:${k}`, [-15, -3, 15, 38], (P) => {
    const b = poly([[-13, 0], [13, 0], ...cr([[12.6, 2], [13, 18], [12.6, 33]], false, 4), ...cr([[12.6, 33], [0, 34.6], [-12.6, 33]], false, 4), ...cr([[-12.6, 33], [-13, 18], [-12.6, 2]], false, 4)]);
    P.add(b, lin(-12, 0, 12, 0, [[0, '#6a7cc0'], [0.5, '#5263aa'], [1, '#3f4d8a']]));
    // a curl of steam each, the bathhouse's mark; the last one's a tiny serpent
    const g = k < 3 ? [[-1, 26], [-5, 21], [3, 15], [-3, 9]] : [[-6, 23], [0, 26], [5, 21], [-3, 17], [-1, 11], [5, 10]];
    P.stroke(cr(g, false, 8), '#fff4e0', k < 3 ? 2.6 : 3);
    if (k === 3) P.detail(ell(6, 9.6, 2.6, 2), '#fff4e0');
  }, { out: '#2c3768', lw: 1.3 });
  pc.plant = false;
  return pc;
};
export const noticePiece = (k) => {
  const pc = piece(K(`ss:notice:${k}`), [-18, -2, 18, 26], (P) => {
    P.add(box(-16, 0, 16, 23, 1), up(0, 23, ['#fffdf2', '#fff4da', '#f0dcb8']));
    const [a, b] = [['RENT', 'please'], ['RENT?', 'i have asked'], ['RENT!', 'final notice']][k];
    write(P, 0, 9, a, 'ssTap', C.bill[2], 28);
    write(P, 0, 17.4, b, 'ssNote', null, 28);
    P.detail(ell(0, 2, 1.8), C.bill[1]);
  }, { out: W[3], lw: 1.1 });
  pc.plant = false;
  return pc;
};
export const lanternPiece = () => {
  const pc = piece('ss:lantern', [-13, -5, 13, 34], (P) => {
    P.add(box(-5, -3, 5, 2, 1), W[3]);
    const b = ell(0, 14, 11, 13);
    P.add(b, lin(-11, 0, 11, 0, [[0, '#ffc08a'], [0.4, '#ff8a68'], [1, '#d8564c']]), true, { lc: C.bill[3] });
    for (const y of [5, 11, 17, 23]) P.stroke(cr([[-11, y], [0, y + 2], [11, y]], false, 4), rgba(C.bill[3], 0.3), 0.9, { clip: b });
    P.stroke(cr([[-1, 21], [-4, 16], [3, 12], [-2, 6]], false, 6), '#fff4e0', 2.2, { clip: b });
    P.add(box(-5, 26, 5, 30, 1), W[3]);
  }, { out: W[3], lw: 1.3 });
  pc.plant = false;
  return pc;
};
export const chimneyPiece = () => piece('ss:chimney', [-26, -74, 26, 2], (P) => {
  const b = poly([[-17, 1], [-13, -60], [13, -60], [17, 1]]);
  P.add(b, lin(-17, 0, 17, 0, [[0, '#ffc4a4'], [0.45, '#e8957c'], [1, '#b4645c']]));
  for (let j = 0; j < 6; j++) {
    P.stroke([[-17, -9 - j * 9.6], [17, -9 - j * 9.6]], rgba('#8a4448', 0.35), 1, { clip: b });
    for (const x of [-8, 4]) P.stroke([[x + (j % 2) * 5, -9 - j * 9.6], [x + (j % 2) * 5, -18.6 - j * 9.6]], rgba('#8a4448', 0.3), 1, { clip: b });
  }
  P.add(box(-18, -70, 18, -59, 3), up(-70, -59, [R[0], R[1], R[2]]));
  P.detail(ell(0, -68.4, 12, 1.8), '#8a5a58');
}, { out: '#7a4048', lw: 1.5 });

// ---------- the mural's frame, and the duck ----------
export const muralFramePiece = (w, h) => piece(`ss:mural:${w}:${h}`, [-w / 2 - 18, -h - 24, w / 2 + 18, 2], (P) => {
  for (const s of [-1, 1]) {
    const x = s * (w / 2 + 5);
    P.add(box(x - 7, -h - 4, x + 7, 1, 3), lin(x - 7, 0, x + 7, 0, [[0, R[0]], [0.5, R[1]], [1, R[2]]]));
    for (let k = 1; k < h / 26; k++) P.stroke([[x - 6, -k * 26], [x + 6, -k * 26]], rgba(R[3], 0.5), 1);
    P.add(ell(x, -h - 14, 8), up(-h - 22, -h - 6, ['#c8f4dc', C.jade[1], C.jade[3]]), true, { lc: '#1d5c50' });
    P.detail(ell(x - 2.4, -h - 17, 2.4, 1.6), rgba('#ffffff', 0.85));
  }
  P.add(box(-w / 2 - 14, -h - 10, w / 2 + 14, -h + 1, 4), up(-h - 10, -h, [R[0], R[1], R[2]]));
}, STONE);
export const duckPiece = () => {
  const pc = piece('ss:duck', [-16, -24, 19, 4], (P) => {
    P.add(poly(cr([[10, -15.6], [16, -14], [15.6, -12.4], [10.6, -11]], true, 3)), '#ff9a5c');
    P.add(poly(cr([[-14, -12], [-6, -8], [2, -9], [10, -5], [9, 2], [-8, 2]], true, 5)), up(-12, 2, ['#fff4a8', '#ffdc5e', '#f2b23e']));
    P.add(ell(5, -14, 7), up(-21, -7, ['#fff4a8', '#ffe06a', '#f6c04a']));
    P.detail(ell(7, -15.4, 1.3, 1.7), '#4a3444');
    P.detail(ell(7.4, -16, 0.5), '#ffffff');
    P.detail(ell(-3, -3.6, 4.4, 2.4, -0.3), '#f2b23e');
  }, { out: '#a0682c', lw: 1.3 });
  pc.plant = false;
  return pc;
};
export { ell };
export const pegPiece = () => {
  const pc = piece('ss:peg', [-4, -8, 4, 7], (P) => {
    P.add(box(-2, -6, 2, 5, 1), up(-6, 5, [C.gold[0], C.gold[1], C.gold[2]]));
    P.stroke([[0, -1], [0, 5]], '#7a4a2a', 0.8);
  }, { out: '#7a4a2a', lw: 1 });
  pc.plant = false;
  return pc;
};
// a Lamia somebody made out of snow: coils, a round body, a towel for a shawl; her head is its own piece and leans
export const snowladyPiece = () => piece('ss:snowlady', [-38, -50, 38, 2], (P) => {
  const c = [C.snow[0], C.snow[1], C.snow[2]];
  P.add(poly(ribbon([[14, -5], [26, -6], [33, -12], [34, -19]], (u) => 11 - u * 7, { n: 6 })), up(-20, 0, c));
  P.add(ell(0, -8, 30, 9.6), up(-18, 2, c));
  P.add(ell(-1, -19, 22, 8.4), up(-28, -10, c));
  P.add(ell(0, -34, 13.4, 14), up(-48, -20, c));
  P.stroke(cr([[-24, -7], [-8, -2], [14, -3]], false, 5), rgba(C.snow[3], 0.4), 1.4);
  P.stroke(cr([[-17, -17], [-3, -13], [13, -15]], false, 5), rgba(C.snow[3], 0.4), 1.4);
  for (const y of [-30, -25]) P.detail(ell(1, y, 1.3), '#5a6088');
}, { out: C.snow[3], lw: 1.5 });
export const snowheadPiece = (shut) => {
  const pc = piece(`ss:snowhead:${shut}`, [-18, -30, 18, 8], (P) => {
    P.add(ell(0, -10, 12.6, 11.6), up(-22, 2, [C.snow[0], C.snow[1], C.snow[2]]));
    // a bun with a stick through it, as she wears hers
    P.stroke([[-9, -27], [10, -20]], W[2], 2.2);
    P.add(ell(0, -23, 6.4, 5), up(-28, -18, [C.snow[0], C.snow[1], C.snow[2]]));
    for (const x of [-4.4, 4.4]) {
      if (shut) P.stroke(cr([[x - 2.4, -10], [x, -8.8], [x + 2.4, -10]], false, 4), '#4a5078', 1.5);
      else P.detail(ell(x, -10, 1.9, 2.3), '#4a5078');
      P.detail(ell(x * 1.7, -5.6, 2.3, 1.4), 'rgba(255,150,176,0.65)');
    }
    P.stroke(cr([[-2.6, -5], [0, -3.4], [2.6, -5]], false, 4), '#4a5078', 1.3);
  }, { out: C.snow[3], lw: 1.5 });
  pc.plant = false;
  return pc;
};
