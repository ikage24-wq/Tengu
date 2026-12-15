// Warden Nightquill's bedtime things (2026-12-15, the player: "heavily polished art effects and animations fitting their
// own unique style"): what her casts are made of (looks.js). Her whole fight is one long night of the watch by somebody who
// would much rather be in bed, so her attacks come out of a bedroom: a nightcap, a pillow, a braided bedside rug and her
// slippers, sheep to count, a night blanket, velvet bed curtains; and the things a lantern draws: moths. All painted once
// as pieces (bossart/kit.js) in her own colours and only moved, so they can be as detailed as she is. World pixels, each
// standing or hanging on (0, 0).
import { TAU, cr, poly, ell, ribbon, sideOf, rgba, mixHex, lin, rad, piece } from '../bossart/kit.js';
import { plume } from './plumes.js';
import { L } from './tones.js';

export const NAVY = ['#b4aeee', '#7a74c4', '#4c478e', '#332f6a', '#1f1b48'];
export const LILA = ['#faf2ff', '#e2d0f8', '#bda0e4', '#8a68bc', '#54397e'];
export const WARM = ['#fffbe6', '#ffe9a6', '#ffcf6a', '#eb9c3a', '#8e5218'];
export const DOWN = ['#ffffff', '#fdf4e4', '#ead9be', '#bfa483', '#7c6046'];
const NOUT = '#1d1840';
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const stitch = (P, pts, col, w, clip) => {
  // a running stitch along a line: short strokes with gaps, each its own round-ended dash
  const c = cr(pts, false, 8);
  for (let i = 0; i < c.length - 1; i += 3) P.stroke([c[i], c[Math.min(c.length - 1, i + 1)]], col, w, { clip });
};
// a crescent sewn on, facing right
const crescentPts = (x, y, r, a = 0) => {
  const o = [];
  for (let i = 0; i <= 12; i++) {
    const t = 0.75 + (i / 12) * (TAU - 1.5);
    o.push([Math.cos(t) * r, Math.sin(t) * r]);
  }
  for (let i = 12; i >= 0; i--) {
    const t = 0.95 + (i / 12) * (TAU - 1.9);
    o.push([r * 0.34 + Math.cos(t) * r * 0.74, Math.sin(t) * r * 0.74]);
  }
  const c = Math.cos(a);
  const s = Math.sin(a);
  return o.map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
};
const moonOn = (P, x, y, r, a, clip, C = WARM) => {
  const m = poly(crescentPts(x, y, r, a));
  P.detail(m, C[4], { clip, alpha: 0.4, blur: 0.8 });
  P.detail(m, lin(x, y - r, x, y + r, [[0, C[0]], [0.6, C[1]], [1, C[2]]]), { clip, stroke: rgba(C[3], 0.8), slw: r * 0.1 });
};

// ---------- Her nightcap ----------
// its cuff round (0, 0), its crown up to CAPTOP; the floppy end hangs from there on its own
export const CAPTOP = [3, -23];
export const capPiece = () => piece('nqb:cap', [-22, -32, 22, 9], (P) => {
  const crown = poly(cr([[-15, -3], [-14, -13], [-7, -23], [3, -27], [9, -23], [13, -13], [15, -3], [0, 1]], true, 8));
  P.add(crown, lin(-16, 0, 16, 0, [[0, NAVY[3]], [0.35, NAVY[2]], [0.7, NAVY[1]], [1, NAVY[2]]]));
  for (const [x, w] of [[-7, 3], [2, 3.4], [10, 2.4]]) P.detail(poly(ribbon([[x, 0], [x * 0.8, -12], [x * 0.4 + 2, -25]], () => w, { n: 8 })), rgba(LILA[1], 0.42), { clip: crown });
  P.detail(poly(ribbon([[12, -2], [10, -14], [4, -26]], () => 5, { n: 8 })), rgba(NAVY[4], 0.4), { clip: crown, blur: 2 });
  moonOn(P, -2.4, -11, 4, 0.3, crown);
  // the cuff: a fluffy cream roll
  const cuff = poly(cr([[-18, -3], [-17, -7.4], [-9, -6.4], [0, -5.4], [9, -6.4], [17, -7.4], [18.4, -3], [16, 3], [8, 4.8], [0, 5.4], [-8, 4.8], [-16, 3]], true, 6));
  P.add(cuff, lin(0, -7, 0, 6, [[0, DOWN[0]], [0.5, DOWN[1]], [1, DOWN[2]]]));
  for (let i = 0; i < 9; i++) P.stroke([[-15 + i * 3.8, -4 + Math.abs(i - 4) * -0.3], [-14.4 + i * 3.8, 1.4]], rgba(DOWN[3], 0.4), 0.9, { clip: cuff });
}, { out: NOUT, lw: 1.8 });
export const capTailPiece = () => piece('nqb:captail', [-9, -5, 12, 34], (P) => {
  const sp = [[0, -2], [2.5, 8], [1.4, 18], [3.4, 26]];
  const W = (u) => 11.4 * (1 - u * 0.72);
  const s = poly(ribbon(sp, W, { n: 10 }));
  P.add(s, lin(0, 0, 0, 27, [[0, NAVY[1]], [0.6, NAVY[2]], [1, NAVY[3]]]));
  for (const u of [0.2, 0.44, 0.68]) {
    const y = -2 + u * 28;
    P.detail(poly(ribbon([[-6, y - 1], [1, y + 1.6], [8, y - 1]], () => 2.8, { n: 6 })), rgba(LILA[1], 0.45), { clip: s });
  }
  const pom = poly(Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * TAU;
    const r = 5 + Math.sin(a * 8) * 0.55;
    return [3.6 + Math.cos(a) * r, 28 + Math.sin(a) * r];
  }));
  P.add(pom, rad(2.4, 26.4, 7, [[0, DOWN[0]], [0.6, DOWN[1]], [1, DOWN[2]]]));
  for (let i = 0; i < 6; i++) P.stroke([[3.6 + Math.cos(i) * 1.6, 28 + Math.sin(i) * 1.6], [3.6 + Math.cos(i) * 3.8, 28 + Math.sin(i) * 3.8]], rgba(DOWN[3], 0.4), 0.8, { clip: pom });
}, { out: NOUT, lw: 1.8 });

// ---------- A pillow (its middle on (0, 0)) ----------
export const pillowPiece = () => piece('nqb:pillow', [-44, -31, 44, 31], (P) => {
  const edge = cr([[-37, -23], [-20, -20.5], [0, -22], [20, -20.5], [37, -23], [38.6, -20], [34, -8], [33.4, 3], [35, 12], [38.6, 21], [36, 24], [19, 21], [0, 22.4], [-19, 21], [-36, 24], [-38.6, 21], [-35, 12], [-33.4, 3], [-34, -8], [-38.6, -20]], true, 7);
  const s = poly(edge);
  P.add(s, rad(-8, -9, 48, [[0, DOWN[0]], [0.55, DOWN[1]], [1, DOWN[2]]]));
  // ticking stripes, bowed by how full it is
  for (let i = -3; i <= 3; i++) {
    const x = i * 10.4;
    const b = i * 2.2;
    const ln = [[x - b * 0.3, -25], [x + b * 0.8, -8], [x + b, 2], [x + b * 0.7, 13], [x - b * 0.3, 26]];
    P.detail(poly(ribbon(ln, () => 3, { n: 8 })), rgba(LILA[2], 0.62), { clip: s });
    P.detail(poly(ribbon(ln.map(([a, c]) => [a + 2.9, c]), () => 0.8, { n: 8 })), rgba(LILA[3], 0.5), { clip: s });
  }
  // its round belly, the dents running in from its corners
  P.detail(ell(4, 21, 42, 9), rgba(LILA[4], 0.26), { clip: s, blur: 5 });
  for (const [a, b, c] of [[[-36, -21], [-28, -15], [-21, -12]], [[36, -21], [28, -15], [22, -12]], [[-36, 22], [-28, 15], [-22, 12]], [[36, 22], [28, 15], [21, 12]], [[-31, -22], [-25, -17], [-22, -17]], [[31, 23], [26, 18], [22, 18]]]) P.detail(poly(ribbon([a, b, c], (u) => 2.2 * (1 - u) + 0.1, { n: 6 })), rgba(LILA[4], 0.34), { clip: s });
  P.detail(ell(-12, -12, 15, 6, -0.2), 'rgba(255,255,255,0.8)', { clip: s, blur: 3.5 });
  // piping all round it
  P.detail(s, 'rgba(0,0,0,0)', { stroke: NAVY[1], slw: 3.6, clip: s });
  P.detail(s, 'rgba(0,0,0,0)', { stroke: rgba(NAVY[0], 0.8), slw: 1.2, clip: s });
}, { out: NOUT, lw: 2 });

// ---------- Feathers ----------
// one great barred feather, hanging from its quill at (0, 0)
export const featherPiece = (v = 0) => piece(`nqb:feather${v}`, [-12, -10, 12, 46], (P) => {
  P.add(poly(ribbon([[0, -8], [0.3, -2], [0, 4]], (u) => 1 + u * 0.8, { n: 5 })), DOWN[1]);
  plume(P, 42, 13, v ? [DOWN[0], DOWN[1], DOWN[2], DOWN[3], DOWN[4]] : L.feather, { bend: 2.6, bars: v ? 0 : 5, tip: DOWN[0], root: 0.5, round: 0.5, point: 0.8, edge: 0 });
  // the soft fluff at its root
  for (const [x, y, t] of [[-3, 4, 0.7], [3, 4, -0.7], [-2, 9, 0.5], [2.6, 9, -0.5]]) plume(P, 9, 4, [DOWN[0], DOWN[1], DOWN[1], DOWN[2], DOWN[3]], { x, y: y - 4, turn: t, bars: 0, splits: false, line: false, edge: 0.3, shaft: 0.3 });
}, { out: '#3e2412', lw: 1.7 });
// a little curl of down
export const downPiece = (v = 0) => piece(`nqb:down${v}`, [-9, -9, 9, 9], (P) => {
  for (let i = 0; i < 5; i++) plume(P, 7.6 - Math.abs(i - 2) * 0.8, 4.4, DOWN, { y: 4, turn: Math.PI + (i - 2) * 0.5 + (v ? 0.12 : -0.12), bend: v ? 1 : -1, bars: 0, tip: DOWN[0], splits: false, edge: 0.35, shaft: 0.35, round: 0.4 });
}, { out: '#8e7050', lw: 1.3 });

// ---------- Her bedside rug: braided rounds, lying on the floor (100 across its half, seen from where you stand) ----------
export const RUGK = 0.26;
export const rugPiece = () => piece('nqb:rug', [-108, -30, 108, 34], (P) => {
  const round = (r) => ell(0, 0, r, r * RUGK);
  P.add(ell(0, 2.4, 102, 102 * RUGK), '#5a2f1c');
  const all = round(102);
  P.add(all, WARM[3]);
  const rings = [[102, 84, WARM[2], WARM[0], WARM[4]], [84, 68, '#c8603e', '#f4a47c', '#6e2a1a'], [68, 52, DOWN[1], '#ffffff', DOWN[3]], [52, 35, NAVY[1], NAVY[0], NAVY[4]], [35, 18, WARM[2], WARM[0], WARM[4]], [18, 0, '#c8603e', '#f4a47c', '#6e2a1a']];
  for (const [r1, r0, c, hi, lo] of rings) {
    const band = round(r1);
    P.detail(band, c);
    const rm = (r1 + r0) / 2;
    const n = Math.max(6, Math.round(rm * 0.62));
    for (let i = 0; i < n; i++) {
      // each plait of the braid: a slanted round, lit on top
      const a = (i / n) * TAU;
      const x = Math.cos(a) * rm;
      const y = Math.sin(a) * rm * RUGK;
      const t = Math.atan2(Math.cos(a) * RUGK, -Math.sin(a)) + 0.35;
      const w = Math.max(2, ((r1 - r0) / 2) * (0.4 + 0.6 * Math.abs(Math.cos(a))));
      const h = Math.max(1.5, ((r1 - r0) / 2) * (RUGK + 0.5 * Math.abs(Math.cos(a)) * 0.4));
      P.detail(ell(x, y, w * 0.72, h * 0.62, t), rgba(i % 2 ? hi : c, 0.75), { stroke: rgba(lo, 0.5), slw: 0.7 });
      P.detail(ell(x - 0.4, y - h * 0.2, w * 0.36, h * 0.2, t), rgba(hi, 0.6));
    }
    P.detail(band, 'rgba(0,0,0,0)', { stroke: rgba(lo, 0.75), slw: 1.3 });
  }
  P.detail(ell(0, 17, 100, 12), rgba('#4a2010', 0.26), { clip: all, blur: 6 });
}, { out: '#4a2412', lw: 2 });
// the rug rolled up, seen end on
export const rollPiece = () => piece('nqb:roll', [-12, -22, 12, 4], (P) => {
  P.add(ell(0, -9.4, 10, 11), WARM[3]);
  const sp = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const a = u * TAU * 3.1;
    sp.push([Math.cos(a) * (1 + u * 8.4), -9.4 + Math.sin(a) * (1 + u * 9.4)]);
  }
  P.stroke(sp, DOWN[1], 2.2);
  P.stroke(sp, '#8a3a22', 0.9);
}, { out: '#4a2412', lw: 1.8 });
// one of her slippers, toe to the right: a blue one with a moon on it and a fluffy top
export const slipperPiece = () => piece('nqb:slipper', [-13, -14, 15, 5], (P) => {
  P.add(poly(cr([[-11, 0], [-10.4, 2.6], [0, 3.2], [11, 2.8], [13, 0.4], [11, -1], [-9, -1]], true, 6)), L.leather[2]);
  const s = poly(cr([[-10.6, 0], [-11, -5], [-8, -7], [-3, -6], [0.6, -8.6], [6, -8], [11.4, -4.6], [13, 0], [2, 1.2]], true, 7));
  P.add(s, lin(0, -9, 0, 2, [[0, NAVY[1]], [0.6, NAVY[2]], [1, NAVY[3]]]));
  P.detail(ell(6.4, -5.6, 4, 1.6, 0.4), rgba(NAVY[0], 0.6), { clip: s, blur: 0.8 });
  moonOn(P, 7, -3.2, 2.2, 0.3, s);
  const f = poly(cr([[-12, -5.6], [-9.6, -9.4], [-5, -8.8], [-1.4, -10.4], [1.6, -9], [0.6, -6], [-4, -4.6], [-9, -3.8]], true, 5));
  P.add(f, lin(0, -10, 0, -3, [[0, DOWN[0]], [1, DOWN[2]]]));
}, { out: NOUT, lw: 1.5 });

// ---------- Moths: round, fluffy, after any light ----------
export const mothPiece = () => piece('nqb:moth', [-9, -11, 9, 10], (P) => {
  // two feathery feelers
  for (const s of [-1, 1]) {
    const c = [[s * 1.4, -5.4], [s * 3.6, -8], [s * 6.2, -9.2]];
    P.add(poly(ribbon(c, (u) => 0.9 + Math.sin(u * Math.PI) * 1.6, { n: 6 })), DOWN[3]);
  }
  const b = poly(cr([[0, -6.4], [3.8, -5], [4.6, -1], [3.6, 4], [0, 8], [-3.6, 4], [-4.6, -1], [-3.8, -5]], true, 8));
  P.add(b, lin(0, -6, 0, 8, [[0, DOWN[0]], [0.5, DOWN[1]], [1, DOWN[3]]]));
  for (const y of [2, 4.6]) P.detail(poly(ribbon([[-5, y], [0, y + 1.2], [5, y]], () => 1.2, { n: 5 })), rgba(L.feather[2], 0.45), { clip: b });
  // its ruff
  const r = poly(cr([[-5, -1.6], [-3, -3], [0, -2.4], [3, -3], [5, -1.6], [3, 1], [0, 1.8], [-3, 1]], true, 6));
  P.detail(r, DOWN[0], { stroke: rgba(DOWN[3], 0.6), slw: 0.5 });
  // (two round dark eyes, a glint in each)
  for (const s of [-1, 1]) {
    P.detail(ell(s * 1.9, -4.2, 1.15, 1.35), '#2c1c20');
    P.detail(ell(s * 1.9 - 0.35, -4.7, 0.42, 0.42), '#ffffff');
  }
}, { out: '#5c3c24', lw: 1.3 });
export const mothWingPiece = () => piece('nqb:mothwing', [-2, -13, 17, 13], (P) => {
  const C = [DOWN[0], '#f8dfb4', '#dfb078', '#a8734a', '#6a4426'];
  const lo = poly(cr([[0, 1], [6, 1.6], [11, 5], [10, 10], [5, 10.4], [1, 5]], true, 7));
  P.add(lo, lin(0, 0, 11, 8, [[0, C[2]], [1, C[1]]]));
  const up = poly(cr([[0, 0], [4, -7], [10.6, -11], [15.4, -8.6], [14.6, -2], [9, 2.8], [3, 2.8]], true, 8));
  P.add(up, lin(0, 0, 15, -7, [[0, C[2]], [0.6, C[1]], [1, C[0]]]));
  P.detail(poly(ribbon([[12.6, -12], [12.4, -5], [8, 4]], () => 1.5, { n: 7 })), rgba(C[3], 0.5), { clip: up });
  P.detail(ell(8, -5, 2.8, 2.6), C[3], { clip: up });
  P.detail(ell(8, -5, 1.8, 1.6), WARM[1], { clip: up });
  P.detail(ell(8, -5, 0.8, 0.7), C[4], { clip: up });
  P.detail(ell(6.6, 6.4, 1.6, 1.4), rgba(C[3], 0.6), { clip: lo });
}, { out: '#5c3c24', lw: 1.3 });

// ---------- A sheep to count (feet on (0, 0), facing right) ----------
export const sheepPiece = () => piece('nqb:sheep', [-18, -26, 20, 2], (P) => {
  const wool = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU;
    const r = 1 + 0.085 * Math.abs(Math.sin(a * 5)) - 0.03;
    wool.push([-2 + Math.cos(a) * 12 * r, -13 + Math.sin(a) * 8.8 * r]);
  }
  const w = poly(wool);
  P.add(ell(-13.6, -14.6, 2.8, 2.4), DOWN[1]);
  P.add(w, rad(-5, -17, 19, [[0, DOWN[0]], [0.6, DOWN[1]], [1, LILA[1]]]));
  for (const [x, y, d] of [[-7, -15, 1], [0, -17, -1], [-2, -10, 1], [4, -11, -1]]) {
    const c = [];
    for (let i = 0; i <= 12; i++) c.push([x + d * Math.cos(i * 0.48) * (0.6 + i * 0.16), y + Math.sin(i * 0.48) * (0.6 + i * 0.14)]);
    P.stroke(c, rgba(LILA[2], 0.75), 1, { clip: w });
  }
  // its face, asleep on its feet like its counter
  for (const [x, y, a] of [[7.6, -19, -0.5], [13.8, -18.6, 0.8]]) P.add(ell(x, y, 3.2, 1.6, a), L.leather[2]);
  const f = poly(cr([[8.4, -20], [12, -20.8], [15, -18.4], [15.6, -13.6], [12.8, -10.6], [9.2, -12], [7.8, -16]], true, 7));
  P.add(f, lin(0, -21, 0, -10, [[0, L.leather[1]], [1, L.leather[3]]]));
  P.add(poly(cr([[7.4, -20], [9, -23], [12, -22.6], [14, -21], [13, -18.8], [10, -18.6]], true, 6)), DOWN[0]);
  P.stroke([[10, -15.4], [11, -14.8], [12, -15.4]], DOWN[0], 0.9);
  P.stroke([[13.4, -15.6], [14.2, -15.1], [14.9, -15.7]], DOWN[0], 0.9);
}, { out: '#4a3560', lw: 1.5 });
export const sheepLegPiece = () => piece('nqb:sheepleg', [-3, -2, 3, 8], (P) => {
  P.add(poly(ribbon([[0, 0], [0.2, 6]], (u) => 2.6 - u * 0.5, { n: 4 })), lin(0, 0, 0, 7, [[0, L.leather[2]], [0.7, L.leather[2]], [0.75, L.leather[3]], [1, L.leather[3]]]));
}, { out: '#4a3560', lw: 1.3 });

// ---------- Her great wooden glasses, and the round of soft feathers behind each eye ----------
export const GLASS_R = 31;
export const GLASS_X = 37;
const WOODG = lin(0, -40, 0, 40, [[0, L.wood[0]], [0.45, L.wood[1]], [1, L.wood[2]]]);
export const specsPiece = () => piece('nqb:specs', [-84, -42, 84, 42], (P) => {
  const bridge = poly(ribbon([[-9, -3], [-4, -8], [4, -8], [9, -3]], () => 6, { n: 8 }));
  P.add(bridge, WOODG);
  for (const s of [-1, 1]) {
    P.add(poly(ribbon([[s * (GLASS_X + 31), -5], [s * 79, -10]], () => 6, { n: 4 })), WOODG);
    const ring = ell(s * GLASS_X, 0, GLASS_R + 4, GLASS_R + 4);
    ring.addPath(ell(s * GLASS_X, 0, GLASS_R - 3, GLASS_R - 3));
    P.add(ring, WOODG, true, { rule: 'evenodd' });
    const clip = ell(s * GLASS_X, 0, GLASS_R + 4, GLASS_R + 4);
    // the grain turned round the frame, a light along its top
    for (const [r, a0, a1] of [[GLASS_R + 2, 0.3, 1.9], [GLASS_R - 0.6, 2.2, 3.9], [GLASS_R + 1, 4.9, 5.9], [GLASS_R - 1, 0.2, 1.1]]) P.stroke(Array.from({ length: 14 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / 13;
      return [s * GLASS_X + Math.cos(a) * r, Math.sin(a) * r];
    }), rgba(L.wood[3], 0.5), 1, { clip });
    P.stroke(Array.from({ length: 14 }, (_, i) => {
      const a = 3.6 + (1.9 * i) / 13;
      return [s * GLASS_X + Math.cos(a) * (GLASS_R + 2.2), Math.sin(a) * (GLASS_R + 2.2)];
    }), rgba('#fff0d0', 0.75), 1.8, { clip });
    P.detail(ell(s * GLASS_X, 0, GLASS_R - 3, GLASS_R - 3), 'rgba(0,0,0,0)', { stroke: L.wood[3], slw: 1.6 });
  }
}, { out: L.ink, lw: 2.2 });
export const discPiece = () => piece('nqb:disc', [-58, -58, 58, 58], (P) => {
  // three rounds of small soft feathers, the outer tipped dark like an owl's face
  for (const [n, r, len, w, C, tip, off] of [
    [36, 28, 23, 11.5, [L.feather[1], L.feather[1], L.feather[2], L.feather[2], L.feather[3]], L.feather[3], 0], [30, 27, 19, 11, [L.feather[0], L.feather[0], L.feather[1], L.feather[2], L.feather[3]], L.feather[0], 0.5], [17, 19, 18, 10, [DOWN[0], DOWN[1], DOWN[1], DOWN[2], DOWN[3]], DOWN[0], 0.2],
  ]) for (let i = 0; i < n; i++) {
    const a = ((i + off) / n) * TAU;
    plume(P, len, w, C, { x: Math.cos(a) * r, y: Math.sin(a) * r, turn: a - Math.PI / 2, bars: 0, splits: false, tip, edge: 0.35, root: 0.8, round: 0.2, shaft: 0.25 });
  }
}, { out: L.ink, lw: 2 });
export const irisPiece = () => piece('nqb:iris', [-19, -19, 19, 19], (P) => {
  const c = ell(0, 0, 17, 17);
  P.add(c, rad(0, 5, 19, [[0, '#fff4b4'], [0.45, '#ffd45e'], [0.8, '#e8962c'], [1, '#a85a16']]));
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + hash(i) * 0.1;
    const r0 = 9.5;
    const r1 = 14 + hash(i * 3) * 2;
    P.stroke([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a + 0.05) * r1, Math.sin(a + 0.05) * r1]], rgba(i % 2 ? '#fff2b0' : '#b8661a', 0.5), 0.9, { clip: c });
  }
  P.detail(c, 'rgba(0,0,0,0)', { stroke: '#7a3e10', slw: 2 });
}, { out: '#5a2c0c', lw: 1 });

// ---------- Owl footprints, in lantern light: three round toes and a heel ----------
// one of the walking lantern's feet, seen from the side: three round toes and a small one behind (o: the far one)
export const footPiece = (o = 0) => piece(`nqb:foot${o}`, [-9, -8, 14, 4], (P) => {
  const [a, b, c] = o ? ['#c98a34', '#a3641f', '#e0aa58'] : ['#f0b450', '#c8822e', '#ffe0a0'];
  // (the toes one by one, the far one first, each a round-ended taper from the ankle)
  for (const [pts, w] of [[[[-1, -3.4], [-4, -1.4], [-6.6, -0.4]], 2.4], [[[0, -4], [5, -3.2], [9.6, -1.6]], 2.6], [[[0, -3.6], [5.4, -1.4], [10.6, 0]], 3], [[[-0.6, -3.2], [2.2, -0.6], [5.4, 1.2]], 3]]) {
    const s = poly(ribbon(pts, (u) => w * (0.82 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.1))), { n: 10 }));
    P.add(s, lin(0, -5, 0, 2, [[0, a], [1, b]]), true, { lw: 0.9 });
    const [ex, ey] = pts[2];
    P.add(ell(ex, ey, w * 0.62, w * 0.56), b, true, { lw: 0.9 });
    P.detail(ell(ex - 0.4, ey - w * 0.2, w * 0.36, w * 0.2), c);
  }
  P.add(ell(-0.6, -4.2, 2.6, 2.5), a, false);
}, { out: WARM[4], lw: 0.9 });
export const printPiece = () => piece('nqb:print', [-9, -10, 9, 9], (P) => {
  const g = lin(0, -9, 0, 8, [[0, WARM[0]], [1, WARM[1]]]);
  for (const [a, len, w] of [[-0.62, 10, 4], [0, 11.4, 4.2], [0.62, 10, 4], [Math.PI - 0.2, 7, 3.8]]) {
    const d = [Math.sin(a), -Math.cos(a)];
    P.add(poly(ribbon([[d[0] * 0.6, d[1] * 0.6 + 1.4], [d[0] * len * 0.5, d[1] * len * 0.5 + 1.4], [d[0] * len * 0.82, d[1] * len * 0.82 + 1.4]], (u) => w * (0.7 + 0.5 * Math.sin(u * 2.4)), { n: 6 })), g);
  }
  P.detail(ell(0, 1.6, 2.6, 2.4), WARM[0]);
}, { out: WARM[4], lw: 1.2 });

// ---------- Velvet bed curtains: one fold of one, hanging from (0, 0) at its rail, FOLD.h long ----------
export const FOLD = { w: 44, h: 262 };
export const foldPiece = (v) => piece(`nqb:fold${v}`, [-25, -4, 25, FOLD.h + 14], (P) => {
  const h = FOLD.h;
  const s = poly(cr([[-21, 0], [21, 0], [22, h * 0.5], [23, h], [12, h + 3], [0, h + 4], [-12, h + 3], [-23, h], [-22, h * 0.5]], true, 4));
  P.add(s, lin(-23, 0, 23, 0, [[0, NAVY[4]], [0.22, NAVY[3]], [0.5, NAVY[2]], [0.66, NAVY[1]], [0.8, NAVY[2]], [1, NAVY[4]]]), true, { lw: 1 });
  P.detail(poly(ribbon([[6, 0], [7, h * 0.4], [5, h * 0.8], [7, h]], (u) => 5 + Math.sin(u * 5) * 1.4, { n: 10 })), rgba(NAVY[0], 0.42), { clip: s, blur: 3 });
  P.detail(poly(ribbon([[-10, 0], [-12, h * 0.5], [-9, h]], () => 4, { n: 10 })), rgba(NAVY[4], 0.5), { clip: s, blur: 2.5 });
  // moons and round little stars worked into the velvet in gold thread
  const spots = v === 0 ? [[-4, 34, 7, 0.3], [5, 118, 6, -0.4], [-5, 196, 7.4, 0.2]] : v === 1 ? [[6, 70, 6, -0.3], [-6, 152, 7, 0.5]] : [[0, 22, 5.4, 0.4], [4, 96, 7, 0.1], [-4, 176, 6, -0.4]];
  for (const [x, y, r, a] of spots) moonOn(P, x, y, r, a, s);
  for (let i = 0; i < 9; i++) {
    const x = -15 + hash(i * 3.1 + v * 7) * 30;
    const y = 12 + ((i + hash(i + v)) / 9) * (h - 46);
    if (spots.some((q) => Math.hypot(q[0] - x, q[1] - y) < 14)) continue;
    P.detail(ell(x, y, 1.5, 1.5), rgba(WARM[1], 0.8), { clip: s });
  }
  // the hem: a gold band, and a fringe of soft tassels
  const hem = poly(ribbon([[-24, h - 13], [-8, h - 10.6], [8, h - 10.6], [24, h - 13]], () => 5, { n: 6 }));
  P.detail(hem, lin(-23, 0, 23, 0, [[0, WARM[4]], [0.5, WARM[3]], [0.68, WARM[1]], [1, WARM[4]]]), { clip: s });
  for (let i = 0; i < 8; i++) {
    const x = -20 + i * 5.7;
    P.add(poly(ribbon([[x, h + 0.5], [x + 0.2, h + 5], [x, h + 10]], (u) => 3 + Math.sin(u * 3) * 1.6, { n: 5 })), lin(0, h, 0, h + 11, [[0, WARM[3]], [0.5, WARM[2]], [1, WARM[3]]]), true, { lc: WARM[4], lw: 1 });
  }
}, { out: NOUT, lw: 2 });
// the cord that ties one back: a gold tassel on it
export const tasselPiece = () => piece('nqb:tassel', [-9, -4, 9, 36], (P) => {
  P.add(poly(ribbon([[0, -2], [0.4, 5], [0, 11]], () => 2.2, { n: 5 })), WARM[2]);
  const b = poly(cr([[-4, 14], [-7, 32], [-3, 33], [0, 32.4], [3, 33], [7, 32], [4, 14]], true, 5));
  P.add(b, lin(-7, 0, 7, 0, [[0, WARM[3]], [0.5, WARM[1]], [1, WARM[3]]]));
  for (const x of [-3.4, -1, 1.4, 3.8]) P.stroke([[x * 0.6, 16], [x, 33]], rgba(WARM[4], 0.5), 0.8, { clip: b });
  P.add(ell(0, 13, 5, 4.4), rad(-1.4, 11.6, 7, [[0, WARM[0]], [0.5, WARM[2]], [1, WARM[3]]]));
}, { out: WARM[4], lw: 1.5 });

// ---------- A drowsy little cloud (its middle on (0, 0)) ----------
export const cloudletPiece = (v = 0) => piece(`nqb:cloudlet${v}`, [-32, -24, 32, 20], (P) => {
  const pts = v
    ? [[-25, 10], [-28, 2], [-22, -5], [-16, -7], [-12, -16], [-1, -19], [8, -14], [13, -11], [22, -9], [27, 0], [25, 9], [16, 13], [0, 14], [-15, 13]]
    : [[-24, 10], [-28, 1], [-21, -7], [-14, -9], [-8, -15], [2, -20], [12, -16], [16, -8], [23, -5], [28, 3], [24, 11], [14, 13], [0, 14], [-14, 13]];
  const s = poly(cr(pts, true, 7));
  P.add(s, lin(0, -20, 0, 14, [[0, LILA[0]], [0.5, LILA[1]], [1, LILA[2]]]));
  P.detail(poly(cr(pts.map(([x, y]) => [x * 0.94 + 1, y * 0.8 + 8]), true, 7)), rgba(LILA[3], 0.2), { clip: s, blur: 4 });
  P.detail(ell(-4, -12, 9, 4, -0.3), 'rgba(255,255,255,0.85)', { clip: s, blur: 2 });
  P.stroke(sideOf(pts.slice(1, 5), () => 1, 0, 4).map(([x, y]) => [x + 5, y + 4]), 'rgba(255,255,255,0.5)', 1.6, { clip: s, blur: 0.8 });
  for (const x of [-13, 13]) P.detail(ell(x, 3.4, 3.8, 2.2), rgba('#f49ab8', 0.5), { clip: s, blur: 1 });
}, { out: LILA[4], lw: 1.8 });

// ---------- A moon patch sewn on the night blanket ----------
export const patchPiece = (v = 0) => piece(`nqb:patch${v}`, [-11, -11, 11, 11], (P) => {
  const q = poly(cr([[-8, -8], [0, -8.6], [8, -8], [8.6, 0], [8, 8], [0, 8.6], [-8, 8], [-8.6, 0]], true, 5));
  const c = v ? ['#c8603e', '#f4a47c'] : [LILA[3], LILA[1]];
  P.detail(q, c[0]);
  stitch(P, [[-6.6, -6.4], [6.6, -6.4]], c[1], 0.9, q);
  stitch(P, [[-6.6, 6.4], [6.6, 6.4]], c[1], 0.9, q);
  stitch(P, [[-6.6, -6.4], [-6.6, 6.4]], c[1], 0.9, q);
  stitch(P, [[6.6, -6.4], [6.6, 6.4]], c[1], 0.9, q);
  moonOn(P, 0, 0, 4.2, 0.4, q);
}, { out: NOUT, lw: 1 });

// ---------- Her shadow on the wing: an owl all in midnight blue, flying to the right (about (0, 0)) ----------
const NF = [NAVY[0], NAVY[1], NAVY[2], NAVY[3], NAVY[4]];
export const owlBodyPiece = () => piece('nqb:owlbody', [-44, -32, 46, 30], (P) => {
  // the tail, a fan of five
  for (let i = 0; i < 5; i++) plume(P, 23 - Math.abs(i - 2) * 1.4, 8, NF, { x: -15, y: 3, turn: Math.PI / 2 + (i - 2) * 0.17, bars: 3, barCol: NAVY[4], edge: 0.7, tip: NAVY[1] });
  const b = poly(cr([[20, -10], [4, -13], [-12, -6], [-21, 3], [-12, 9], [4, 13], [18, 10]], true, 8));
  P.add(b, lin(0, -13, 0, 13, [[0, NAVY[1]], [0.5, NAVY[2]], [1, NAVY[3]]]));
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) P.detail(poly(ribbon([[-8 + r * 6.4, 2 + i * 4 - r * 0.6], [-5 + r * 6.4, 4.6 + i * 4 - r * 0.6], [-2 + r * 6.4, 2 + i * 4 - r * 0.6]], () => 1.1, { n: 5 })), rgba(NAVY[0], 0.4), { clip: b });
  // talons tucked up
  for (const x of [-4, 2]) P.add(poly(cr([[x, 10], [x + 5, 11], [x + 7, 15], [x + 3, 16.6], [x - 2, 14]], true, 5)), NAVY[3]);
  // her big round head, its tufts, the pale disc round each lens
  for (const [x, t] of [[17, -0.55], [27, 0.1]]) plume(P, 13, 7, NF, { x, y: -10, turn: Math.PI + t, bars: 0, tip: NAVY[0], splits: false, edge: 0.6 });
  const hd = poly(cr([[8, -2], [11, -14], [23, -19], [35, -14], [39, -2], [34, 10], [22, 14.6], [11, 9]], true, 9));
  P.add(hd, rad(18, -8, 28, [[0, NAVY[1]], [0.6, NAVY[2]], [1, NAVY[3]]]));
  for (const x of [17.6, 31.6]) P.detail(ell(x, -1, 9.6, 10.6), rgba(NAVY[0], 0.5), { clip: hd, blur: 1 });
  for (const x of [18, 31.4]) {
    P.detail(ell(x, -2, 6.6, 6.6), NAVY[4]);
    P.detail(ell(x, -2, 5.2, 5.2), rad(x - 1, -3.4, 7, [[0, WARM[0]], [0.5, WARM[1]], [1, WARM[2]]]));
  }
  P.stroke([[23.6, -3], [25, -4], [26.4, -3]], NAVY[4], 1.8);
  P.detail(poly(cr([[23.2, 2], [26.4, 2], [25, 6.4]], true, 5)), WARM[2], { stroke: NAVY[4], slw: 0.8 });
}, { out: NOUT, lw: 2 });
// one flight feather of hers, from its root at (0, 0)
export const owlQuillPiece = (i, far) => piece(`nqb:owlquill${i}${far ? 'f' : ''}`, [-8, -3, 8, 66], (P) => {
  const C = far ? NF.map((c) => mixHex(c, NAVY[4], 0.4)) : NF;
  plume(P, 62 - i * 5.2, 12 - i * 0.5, C, { bend: 1.6, bars: 6, barCol: NAVY[4], tip: far ? NAVY[2] : NAVY[0], edge: 0.8, round: 0.7 });
}, { out: NOUT, lw: 2 });
export const owlArmPiece = (far) => piece(`nqb:owlarm${far ? 'f' : ''}`, [-14, -9, 18, 34], (P) => {
  const C = far ? NF.map((c) => mixHex(c, NAVY[4], 0.4)) : NF;
  for (const [y, n, len] of [[12, 4, 18], [5, 4, 17], [-2, 3, 15]]) for (let i = 0; i < n; i++) plume(P, len, 9.4, C, { x: -8 + (i / (n - 1)) * 18, y, turn: 0.12 - i * 0.08, bars: 0, splits: false, edge: 0.7, root: 0.8, round: 0.4, tip: C[1] });
}, { out: NOUT, lw: 2 });
