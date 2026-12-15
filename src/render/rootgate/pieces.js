// The Root Gate's painted pieces (render/rootgate/): the great roots, the ledges grown out of them, the floor with its
// pools of sap, the heartwood door, the way back, the holes in the wood, the hanging pods, what grows on the floors.
// Each painted once; what moves is life.js, who lives there folk.js, the woven wall wall.js.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, lerp, smoothU } from '../bossart/kit.js';
import { BARK, HEART, MOSS, SAP, hash, mossCarpet, woodLimb } from '../canopydoor/paint.js';
import { mossOver } from '../brambletunnels/pieces.js';
import { ROOTS, SIZE, DOOR } from './layout.js';

const INK = '#34190f';
const box = (pts, m) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m];
};

// ---------- The great roots ----------
export const ROOT_LINES = ROOTS.map((r) => cr(r.pts, false, 16));
// how wide each is at u 0..1 (a branch thins away under the ledge it holds)
export const rootW = (i, u) => {
  const { w, branch } = ROOTS[i];
  return lerp(w[0], w[1], u) * (1 + 0.06 * Math.sin(u * 19 + i * 2)) * (branch == null ? 1 : 0.2 + 0.8 * smoothU(Math.min(1, (1 - u) / 0.3)));
};
export const rootPiece = (i) => {
  const { pts } = ROOTS[i];
  return piece(`rg:root${i}`, box(pts, 56), (P) => {
    const W = (u) => rootW(i, u);
    P.detail(poly(ribbon(pts.map(([x, y]) => [x + 3, y + 12]), (u) => W(u) * 0.96, { n: 10 })), 'rgba(24,8,16,0.42)', { blur: 7 });
    woodLimb(P, pts, W, { seed: 60 + i, lines: 6 });
    // a thinner root wound round it
    const c = cr(pts, false, 16);
    const N = c.length - 1;
    const body = poly(ribbon(pts, W, { n: 16 }));
    if (ROOTS[i].branch == null) for (let a = 6 + Math.round(hash(i) * 8); a < N - 20; a += 26 + Math.round(hash(a + i) * 12)) {
      const L = [];
      const s = hash(a * 3 + i) < 0.5 ? 1 : -1;
      for (let k = 0; k <= 12; k++) {
        const p = c[Math.min(N, a + k)];
        const q = c[Math.min(N, a + k + 1)];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const h = (W((a + k) / N) / 2 + 2) * s * Math.cos((k / 12) * Math.PI);
        L.push([p[0] - ((q[1] - p[1]) / l) * h, p[1] + ((q[0] - p[0]) / l) * h]);
      }
      const grow = { clip: poly(ribbon(pts, (u) => W(u) + 9, { n: 16 })) };
      P.detail(poly(ribbon(L.map(([x, y]) => [x + 1, y + 4]), (u) => 13 * Math.sin(Math.PI * (0.12 + 0.76 * u)), { n: 3 })), 'rgba(24,8,16,0.35)', { clip: body });
      P.detail(poly(ribbon(L, (u) => 12.6 * Math.sin(Math.PI * (0.12 + 0.76 * u)), { n: 3 })), BARK[4], grow);
      P.detail(poly(ribbon(L, (u) => 10 * Math.sin(Math.PI * (0.12 + 0.76 * u)), { n: 3 })), BARK[1], grow);
      P.detail(poly(ribbon(L.map(([x, y]) => [x - 1, y - 2]), (u) => 3 * Math.sin(Math.PI * (0.06 + 0.88 * u)), { n: 3 })), rgba(BARK[0], 0.9), grow);
    }
    // beads of sap where the bark has split
    for (let k = 0; k < 5; k++) {
      const a = Math.round(N * (0.14 + 0.17 * k + 0.06 * hash(k + i * 5)));
      const [x, y] = c[a];
      const r = 2.4 + hash(k * 3 + i) * 2.4;
      const o = (hash(k + i) - 0.5) * W(a / N) * 0.5;
      P.detail(ell(x + (i === 2 || i === 3 ? o : 0), y + (i === 2 || i === 3 ? 0 : o), r, r * 1.5), rad(x, y, r * 2, [[0, SAP[0]], [0.5, SAP[2]], [1, SAP[3]]]), { stroke: rgba(SAP[4], 0.9), slw: 1.1 });
    }
    if (i < 2 || i > 5) {
      mossOver(P, pts, W, 0.2, 0.4, 70 + i, 0.4, true);
      mossOver(P, pts, W, 0.66, 0.84, 80 + i, 0.4, true);
    } else if (i > 3) mossOver(P, pts, W, 0.3, 0.6, 70 + i, 0.4, true);
  }, { lw: 0 });
};

// ---------- The ledges: three roots plaited together under a coat of moss ----------
// (el, er: it grows on into the wall at that end)
export const shelfPiece = (w, el, er) => piece(`rg:shelf${w}${el ? 'L' : ''}${er ? 'R' : ''}`, [-40, -14, w + 40, 62], (P) => {
  const x0 = el ? -34 : -3;
  const x1 = er ? w + 34 : w + 3;
  // (each free end rolls over and under, round, as a root does when it meets the air)
  const L = [...(el ? [] : [[x0 + 6, 26], [x0 - 4, 16]]), [x0, 11]];
  for (let x = 40; x < w - 30; x += 80) L.push([x, 11 + 1.6 * Math.sin(x / 50 + w)]);
  L.push([x1, 11], ...(er ? [] : [[x1 + 4, 16], [x1 - 6, 26]]));
  const thin = (u, k) => (el ? 1 : smoothU(Math.min(1, u / k))) * (er ? 1 : smoothU(Math.min(1, (1 - u) / k)));
  // the two underneath, crossing over and over
  for (const s of [1, -1]) {
    const Q = [];
    for (let x = x0 + (el ? 0 : 12); x <= x1 - (er ? 0 : 12); x += 16) Q.push([x, 24 + s * 5 * Math.cos(x / 34 + w)]);
    woodLimb(P, Q, (u) => 3 + 11 * thin(u, 0.07), { seed: w + s, lines: 2, C: s > 0 ? BARK.slice(1).concat('#1e0f0a') : BARK });
  }
  woodLimb(P, L, (u) => 9 + 11 * thin(u, 0.05), { seed: w % 41, lines: 5 });
  // rootlets, and drops of sap hung from it
  for (let x = 30, k = 0; x < w - 20; x += 38 + hash(x + w) * 50, k++) {
    const l = 8 + hash(k * 7 + w) * 18;
    P.band(null, [[x, 27], [x + 4 * (k % 2 ? 1 : -1), 29 + l * 0.5], [x + 1, 29 + l]], (u) => 3.2 * (1 - u) + 0.6, BARK[3], { n: 5 });
  }
  mossCarpet(P, el ? -34 : -4, er ? w + 34 : w + 4, 0, (w + (er ? 7 : 0)) % 91, { drape: 9 });
}, { lw: 0 });

// a small round cushion of moss, both its ends blunt
export function mossPad(P, x0, x1, y) {
  const w = x1 - x0;
  const L = poly(cr([[x0, y + 0.4], [x0 + 3.6, y - 4], [x0 + w * 0.34, y - 5.6], [x0 + w * 0.6, y - 4.6], [x1 - 4, y - 4.4], [x1, y + 0.4], [x1 - 3.6, y + 4.8], [x0 + w * 0.7, y + 4.2], [x0 + w * 0.48, y + 7], [x0 + w * 0.26, y + 4.4], [x0 + 3.6, y + 4.8]], true, 5));
  P.add(L, lin(0, y - 6, 0, y + 7, [[0, MOSS[0]], [0.35, MOSS[1]], [0.7, MOSS[2]], [1, MOSS[3]]]), true, { lw: 1.4, lc: MOSS[4] });
  for (const [u, h] of [[0.24, 3], [0.5, 4], [0.78, 3]]) P.stroke([[x0 + w * u, y + 1], [x0 + w * u + 1, y - h]], rgba(MOSS[0], 0.7), 1.1, { clip: L });
}
// ---------- The floor ----------
export const floorPiece = () => piece('rg:floor', [-10, -14, SIZE.w + 10, 110], (P) => {
  const w = SIZE.w;
  const b = poly([[-20, 2], [w + 20, 2], [w + 20, 120], [-20, 120]]);
  P.detail(b, lin(0, 0, 0, 90, [[0, '#5a3522'], [0.4, '#40241c'], [1, '#25131a']]));
  // her deep roots lying through it, and the sap going by between them
  for (let k = 0; k < 4; k++) {
    const L = [];
    for (let x = -60; x <= w + 60; x += 60) L.push([x, 34 + k * 20 + 7 * Math.sin(x / 130 + k * 2.1) + 4 * Math.sin(x / 47 + k)]);
    if (k % 2) {
      P.stroke(cr(L, false, 6), 'rgba(20,6,10,0.8)', 9);
      P.stroke(cr(L, false, 6), SAP[3], 5.4);
      P.stroke(cr(L.map(([x, y]) => [x, y - 1.2]), false, 6), SAP[1], 1.6);
    } else woodLimb(P, L, (u) => 17 + 5 * Math.sin(u * 60 + k), { seed: 9 + k, lines: 3, C: BARK.slice(1).concat('#1e0f0a') });
  }
  const T = [];
  for (let x = -40; x <= w + 40; x += 80) T.push([x, 11 + 1.6 * Math.sin(x / 70)]);
  woodLimb(P, T, (u) => 21 + 2 * Math.sin(u * 50), { seed: 5, lines: 6 });
  mossCarpet(P, -34, w + 34, 0, 33, { drape: 9 });
}, { lw: 0 });
// a pool of sap sunk in it, with a rim of root
export const poolPiece = (w) => piece(`rg:pool${w}`, [-w / 2 - 34, -16, w / 2 + 34, 32], (P) => {
  const r = w / 2;
  P.detail(ell(0, 7, r + 20, 18), 'rgba(24,8,12,0.5)', { blur: 3 });
  const ring = [...Array(33)].map((_, i) => [Math.cos((i / 32) * TAU + 1.2) * (r + 8), 5 + Math.sin((i / 32) * TAU + 1.2) * 14]);
  woodLimb(P, ring, (u) => 12 + 2.4 * Math.sin(u * 30), { seed: w, lines: 2 });
  P.detail(ell(0, 4, r + 1, 10.4), lin(0, -7, 0, 15, [[0, SAP[4]], [0.35, SAP[3]], [0.7, SAP[2]], [1, SAP[1]]]), { stroke: rgba('#5e2a10', 0.9), slw: 1.8 });
  P.stroke([...Array(21)].map((_, i) => [Math.cos(Math.PI * (i / 20)) * (r - 3), 4 + Math.sin(Math.PI * (i / 20)) * 8.4]), 'rgba(255,250,214,0.75)', 1.5);
  for (const [a, b2] of [[-r - 28, -r - 2], [r * 0.6, r + 26]]) mossPad(P, a, b2, 9);
}, { lw: 0 });
export const padPiece = (w) => piece(`rg:pad${w}`, [-w / 2 - 6, -20, w / 2 + 6, 10], (P) => {
  const h = w / 2;
  const leaf = poly(cr([[-h, 0], [-h * 0.7, -4.4], [0, -5.6], [h * 0.7, -4.4], [h, 0], [h * 0.7, 4], [h * 0.2, 5], [h * 0.05, 1], [-h * 0.12, 5], [-h * 0.7, 4]], true, 6));
  P.add(leaf, lin(0, -6, 0, 5, [[0, MOSS[0]], [0.5, MOSS[1]], [1, MOSS[2]]]), true, { lw: 1.5 });
  for (const a of [-0.85, -0.45, 0.45, 0.85]) P.stroke([[0, 0], [h * a, -3.4 + Math.abs(a)]], rgba(MOSS[3], 0.6), 1, { clip: leaf });
  // its lily
  for (const [a, l] of [[-1.15, 7], [1.15, 7], [-0.7, 9], [0.7, 9], [0, 10], [-0.35, 8.6], [0.35, 8.6]]) {
    const [cx, cy] = [h * 0.3 + Math.sin(a) * l * 0.5, -4 - Math.cos(a) * l * 0.5];
    P.add(ell(cx, cy, 2.7, l * 0.56, a), lin(cx, cy - l / 2, cx, cy + l / 2, [[0, '#fff2f4'], [1, '#ffb2c8']]), true, { lw: 1, lc: '#9a4a6c' });
  }
  P.detail(ell(h * 0.3, -4.6, 2.2, 1.6), '#ffd45e');
}, { out: MOSS[4], lw: 1.5 });

// ---------- The heartwood door (0, 0 its foot, in the middle) ----------
const archLine = (r, h, foot = 6, n = 28) => {
  const o = [[-r, foot], [-r, -h * 0.4]];
  for (let i = 0; i <= n; i++) o.push([-Math.cos((i / n) * Math.PI) * r, -h - Math.sin((i / n) * Math.PI) * r]);
  return [...o, [r, -h * 0.4], [r, foot]];
};
export const SPRING = DOOR.h - DOOR.hw; // how high its round top starts
export const doorPath = () => poly(archLine(DOOR.hw, SPRING, 2));
export const BANDR = DOOR.hw + 17; // the middle of the band its sentence is cut into
export const framePiece = () => piece('rg:frame', [-176, -226, 176, 18], (P) => {
  P.detail(poly(ribbon(archLine(BANDR + 12, SPRING, 0), () => 60, { n: 1, caps: false })), 'rgba(20,6,14,0.42)', { blur: 9 });
  // two living roots up either side and over it, wound round one another
  const A = archLine(BANDR + 29, SPRING, 8, 40);
  for (const s of [1, -1]) {
    const c = cr(A, false, 2);
    const L = c.map(([x, y], i) => {
      const [p, q] = [c[Math.max(0, i - 1)], c[Math.min(c.length - 1, i + 1)]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const h = s * 7 * Math.cos(i * 0.3);
      return [x + ((q[1] - p[1]) / l) * h, y - ((q[0] - p[0]) / l) * h];
    }).filter((_, i) => i % 2 === 0);
    woodLimb(P, L, (u) => 15 + 7 * Math.abs(u - 0.5) * 2, { seed: 20 + s, lines: 3, C: s > 0 ? BARK.slice(1).concat('#1e0f0a') : BARK });
  }
  // the band of pale wood her sentence is cut into
  const line = archLine(BANDR, SPRING, 4, 40);
  const band = poly(ribbon(line, () => 33, { n: 1, caps: false }));
  P.add(band, lin(0, -200, 0, 0, [[0, HEART[1]], [0.5, HEART[2]], [1, HEART[3]]]), true, { lw: 2.6 });
  for (const k of [-11, -5, 4, 10]) P.stroke(archLine(BANDR + k, SPRING, 4, 40).map(([x, y], i) => [x + 0.7 * Math.sin(i + k), y]), rgba(HEART[4], 0.2), 1.1, { clip: band });
  P.stroke(archLine(BANDR + 14.4, SPRING, 4, 40), 'rgba(255,244,214,0.75)', 1.8, { clip: band });
  P.stroke(archLine(BANDR - 14.6, SPRING, 4, 40), rgba(HEART[4], 0.6), 2.4, { clip: band });
  // stones of root at its feet, and moss coming down over its shoulders
  for (const s of [-1, 1]) {
    P.add(poly(cr([[s * 88, 7], [s * 90, -8], [s * 108, -13], [s * 128, -8], [s * 130, 7]], true, 5)), lin(0, -13, 0, 7, [[0, BARK[0]], [1, BARK[2]]]), true, { lw: 2 });
    mossCarpet(P, s > 0 ? 84 : -156, s > 0 ? 156 : -84, 1, 50 + s, { drape: 4, lift: 4 });
  }
  const top = archLine(BANDR + 29, SPRING, 8, 40);
  mossOver(P, top.slice(12, 22), () => 27, 0, 1, 4, 0.5, true);
  mossOver(P, top.slice(26, 36), () => 27, 0, 1, 9, 0.5, true);
  // a spray of oak leaves and acorns on each shoulder (the door's name sits between them)
  for (const s of [-1, 1]) {
    for (const [x, y, a, k] of [[56, -186, -0.5, 1.1], [66, -182, 0.3, 1.2], [76, -176, 1.1, 1.1]]) oakLeaf(P, s * x, y, s * a, 13 * k);
    acorn(P, s * 60, -186, 0.95, s * 0.2);
    acorn(P, s * 73, -180, 0.95, -s * 0.2);
  }
}, { out: INK, lw: 2.2 });
// an oak leaf from its stalk (x, y), pointing `a` (0 up)
export function oakLeaf(P, x, y, a, s, c = [MOSS[0], MOSS[2]]) {
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  const t = (u, v) => [x + (u * ca + v * sa) * s, y + (u * sa - v * ca) * s];
  const half = [[0.06, 0.1], [0.3, 0.3], [0.2, 0.46], [0.46, 0.62], [0.3, 0.8], [0.44, 1], [0.24, 1.2], [0.2, 1.4], [0, 1.56]];
  const L = poly(cr([...half.map(([u, v]) => t(u, v)), ...half.slice(0, -1).reverse().map(([u, v]) => t(-u, v))], true, 4));
  const [p, q] = [t(0, 1.5), t(0, 0)];
  P.add(L, lin(p[0], p[1], q[0], q[1], [[0, c[0]], [1, c[1]]]), true, { lw: 1.3, lc: MOSS[4] });
  P.stroke([t(0, -0.1), t(0, 1.3)], rgba(MOSS[4], 0.6), 1);
  for (const v of [0.4, 0.75, 1]) for (const k of [-1, 1]) P.stroke([t(0, v), t(k * 0.24, v + 0.16)], rgba(MOSS[4], 0.4), 0.8);
}
// an acorn hanging from (x, y)
export function acorn(P, x, y, k = 1, a = 0, gold = false) {
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  const t = (L) => L.map(([u, v]) => [x + (u * ca - v * sa) * k, y + (u * sa + v * ca) * k]);
  const C = gold ? ['#fff4b8', '#f4c04a', '#8e5212'] : ['#f0c07a', '#b06c32', '#4e2812'];
  P.add(poly(cr(t([[-5, 6], [5, 6], [5, 11], [2.4, 15.4], [0, 17.4], [-2.4, 15.4], [-5, 11]]), true, 5)), lin(x - 5 * k, y, x + 6 * k, y + 8 * k, [[0, C[0]], [1, C[1]]]), true, { lw: 1.3, lc: C[2] });
  P.detail(poly(cr(t([[-3, 8], [-1.8, 8], [-2, 13], [-3, 11]]), true, 4)), 'rgba(255,255,240,0.65)');
  P.add(poly(cr(t([[-6.4, 6.6], [-5, 2.6], [0, 1], [5, 2.6], [6.4, 6.6], [0, 7.6]]), true, 5)), lin(x, y, x, y + 7 * k, [[0, gold ? '#e2a038' : '#a87246'], [1, gold ? '#a8661c' : '#6e4226']]), true, { lw: 1.3, lc: C[2] });
  P.stroke(t([[0, 2], [0.6, -2]]), C[2], 1.8 * k);
}
// one leaf of the door, `s` -1 the left: half the round of the tree, its rings going on into the other half
export const leafPiece = (s) => piece(`rg:leaf${s}`, [-DOOR.hw - 4, -DOOR.h - 6, DOOR.hw + 4, 6], (P) => {
  const half = poly(s < 0 ? [[-200, -300], [0, -300], [0, 10], [-200, 10]] : [[0, -300], [200, -300], [200, 10], [0, 10]]);
  const all = doorPath();
  const o = { clip: [all, half] };
  P.detail(all, rad(-20, -80, 150, [[0, '#ffe4b0'], [0.45, '#eebb7c'], [0.8, '#cd8d52'], [1, '#a5673a']]), o);
  const ringAt = (r, n = 60) => [...Array(n + 1)].map((_, i) => {
    const a = (i / n) * TAU;
    const k = r * (1 + 0.03 * Math.sin(a * 3 + r / 14) + 0.02 * Math.sin(a * 7 + r / 9));
    return [Math.cos(a) * k, -66 + Math.sin(a) * k * 1.04];
  });
  for (let r = 34, i = 0; r < 150; r += 5 + hash(i * 3) * 8, i++) P.stroke(ringAt(r), rgba(i % 3 ? '#8a4e28' : '#6e3a1c', i % 3 ? 0.32 : 0.5), i % 3 ? 1.1 : 2, o);
  // a few old cracks running in from its rim
  for (const a of [0.5, 2.5, 3.5, 5.7, 4.3]) P.stroke(cr([[Math.cos(a) * 96, -66 + Math.sin(a) * 96], [Math.cos(a + 0.05) * 74, -66 + Math.sin(a + 0.05) * 74], [Math.cos(a - 0.02) * 60, -66 + Math.sin(a - 0.02) * 60]], false, 4), rgba('#5a2c14', 0.6), 1.6, o);
  // a heart carved in the middle of the tree, an acorn in the heart
  const heart = (k) => poly(cr([[0, -42 + (k - 1) * 22], [-20 * k, -62], [-25 * k, -79], [-16 * k, -91], [-5 * k, -89], [0, -81], [5 * k, -89], [16 * k, -91], [25 * k, -79], [20 * k, -62]], true, 7));
  P.detail(heart(1.16), '#8a4e28', o);
  P.detail(heart(1.08), lin(0, -95, 0, -36, [[0, '#c88650'], [1, '#ffe2ac']]), o);
  P.detail(heart(0.96), lin(0, -92, 0, -40, [[0, '#7c4222'], [0.5, '#a05c30'], [1, '#c07c48']]), o);
  // leaves cut round it
  for (const [x, y, a] of [[30, -112, 0.35], [48, -90, 0.75], [52, -62, 1.05]]) for (const k of [-1, 1]) {
    const [ca, sa] = [Math.cos(a * k), Math.sin(a * k)];
    const oak = [[0.8, 0], [1, 3], [5.4, 4], [5, 7.4], [3, 9], [7, 10.4], [7.2, 14.4], [4, 16], [5.6, 19], [3, 22.4], [0, 24.4]];
    const L = [...oak, ...oak.slice(0, -1).reverse().map(([u, v]) => [-u, v])].map(([u, v]) => [x * k + u * ca + v * sa, y + u * sa - v * ca]);
    P.detail(poly(cr(L.map(([p, q]) => [p + 1, q + 1.6]), true, 4)), 'rgba(255,238,200,0.75)', o);
    P.detail(poly(cr(L, true, 4)), '#96572f', o);
    P.stroke([[x * k, y], [x * k + 20 * sa, y - 20 * ca]], 'rgba(255,232,190,0.5)', 1.1, o);
  }
  // its edge in shade, the split down the middle
  P.detail(all, 'rgba(0,0,0,0)', { ...o, stroke: 'rgba(80,34,16,0.5)', slw: 9 });
  P.detail(all, 'rgba(0,0,0,0)', { ...o, stroke: rgba(INK, 0.9), slw: 3 });
  P.stroke([[s * 1.2, -152], [s * 1.2, 4]], rgba(INK, 0.85), 2.2, o);
  P.stroke([[s * 3.4, -148], [s * 3.4, 2]], 'rgba(255,240,206,0.5)', 1.3, o);
}, { lw: 0 });
// the root that bars it, three acorn cups let into it
export const barPiece = () => piece('rg:bar', [-104, -22, 104, 22], (P) => {
  woodLimb(P, [[-112, 1], [-60, -1], [0, 0], [60, 1], [112, -1]], () => 27, { seed: 3, lines: 4 });
}, { lw: 0 });
// an acorn lock, and the key's acorn in it
export const lockPiece = (full) => piece(`rg:lock${full ? 1 : 0}`, [-14, -15, 14, 16], (P) => {
  P.add(ell(0, 0, 11.4, 12), lin(0, -12, 0, 12, [[0, HEART[3]], [1, HEART[1]]]), true, { lw: 1.6 });
  P.detail(ell(0, 0, 8.8, 9.6), full ? rad(0, 0, 10, [[0, '#fff4c0'], [1, '#e89a30']]) : lin(0, -9, 0, 10, [[0, '#2c120c'], [1, '#6a361c']]), { stroke: 'rgba(60,24,10,0.8)', slw: 1 });
  if (full) acorn(P, 0, -8, 0.86, 0, true);
  else {
    // (the shape of an acorn, waiting)
    P.stroke(cr([[-3.6, -1], [3.6, -1], [3.4, 3], [0, 7], [-3.4, 3]], true, 4), 'rgba(255,206,130,0.8)', 1.3);
    P.stroke(cr([[-5, -1], [-3.4, -4.4], [0, -5.4], [3.4, -4.4], [5, -1], [0, 0]], true, 4), 'rgba(255,206,130,0.8)', 1.3);
  }
}, { out: INK, lw: 1.6 });
// what's past it: root after root arched over the way to the heart
export const beyondPiece = () => piece('rg:beyond', [-DOOR.hw - 6, -DOOR.h - 6, DOOR.hw + 6, 8], (P) => {
  const all = doorPath();
  P.detail(all, rad(0, -56, 120, [[0, '#fffbe0'], [0.22, '#ffe2a0'], [0.5, '#9ee0c0'], [0.8, '#3f9a98'], [1, '#1e5260']]));
  for (const [k, c] of [[0.5, 'rgba(86,170,150,0.75)'], [0.7, 'rgba(46,118,120,0.85)'], [0.92, 'rgba(24,66,78,0.95)']]) {
    const r = DOOR.hw * k;
    P.stroke(archLine(r, SPRING * (0.5 + 0.5 * k) + 10 * (1 - k), 8).map(([x, y], i) => [x + 2 * Math.sin(i * 0.9 + k * 9), y]), c, 9 + 9 * k, { clip: all });
    for (const s of [-1, 1]) P.stroke(cr([[s * r * 0.99, -16], [s * r * 0.7, -4], [s * r * 0.36, 4]], false, 4), c, 5 + 4 * k, { clip: all });
  }
  P.detail(poly([[-30, -14], [30, -14], [96, 8], [-96, 8]]), 'rgba(226,255,226,0.5)', { clip: all });
}, { lw: 0 });

// ---------- The way back, a hoop of root hung with her feathers ----------
export const WAY = { hw: 30, h: 88 };
export const hoopPiece = () => piece('rg:hoop', [-70, -134, 70, 12], (P) => {
  P.detail(poly(ribbon(archLine(WAY.hw + 14, WAY.h - WAY.hw, 4), () => 34, { n: 1 })), 'rgba(20,6,14,0.4)', { blur: 6 });
  for (const s of [1, -1]) {
    const c = archLine(WAY.hw + 13, WAY.h - WAY.hw, 8, 30);
    const L = c.map(([x, y], i) => {
      const l = Math.hypot(x, Math.min(0, y + WAY.h - WAY.hw)) || 1;
      const h = s * 6 * Math.cos(i * 0.5 + 0.6);
      return [x + (x / l) * h, y + (Math.min(0, y + WAY.h - WAY.hw) / l) * h];
    });
    woodLimb(P, L, (u) => 13 + 7 * Math.abs(u - 0.5) * 2, { seed: 90 + s, lines: 3, C: s > 0 ? BARK.slice(1).concat('#1e0f0a') : BARK });
  }
  const top = archLine(WAY.hw + 16, WAY.h - WAY.hw, 8, 30);
  mossOver(P, top.slice(8, 25), () => 20, 0, 1, 14, 0.6, true);
  for (const s of [-1, 1]) mossCarpet(P, s > 0 ? 28 : -64, s > 0 ? 64 : -28, 1, 60 + s, { drape: 4, lift: 4 });
}, { lw: 0 });
export const featherPiece = (k) => piece(`rg:feather${k}`, [-6, -2, 6, 25], (P) => {
  const C = [['#f4ecff', '#9a86d0'], ['#cfe0ff', '#5f78bc']][k];
  P.add(poly(cr([[0, 3], [3.4, 8], [4, 15], [0, 23], [-3.6, 16], [-3.2, 8]], true, 5)), lin(0, 3, 0, 23, [[0, C[0]], [1, C[1]]]), true, { lw: 1.2 });
  P.stroke([[0, 0], [0, 20]], '#4a3c78', 1);
  P.stroke([[0, 12], [3, 10]], 'rgba(74,60,120,0.5)', 0.8);
  P.stroke([[0, 15], [-3, 13]], 'rgba(74,60,120,0.5)', 0.8);
}, { out: '#3c3068', lw: 1.2 });

// ---------- Holes in the wood ----------
export const nookPts = ({ rx, ry, x }) => cr([...Array(12)].map((_, i) => {
  const a = (i / 12) * TAU;
  const k = 0.94 + 0.12 * hash(i + x);
  return [Math.cos(a) * rx * k, Math.sin(a) * ry * (Math.sin(a) > 0.4 ? 0.9 : k)];
}), true, 6);
export const nookPiece = (N) => piece(`rg:nook${N.id}`, [-N.rx - 8, -N.ry - 8, N.rx + 8, N.ry + 8], (P) => {
  const h = poly(nookPts(N));
  const { rx, ry } = N;
  P.detail(h, rad(0, ry * 0.2, rx * 1.2, [[0, '#f0a858'], [0.5, '#a86236'], [1, '#4e2822']]));
  for (let k = 0; k < 7; k++) P.stroke(cr([...Array(9)].map((_, i) => [Math.cos(Math.PI + (i / 8) * Math.PI) * rx * (0.3 + k * 0.12), ry * 0.3 + Math.sin(Math.PI + (i / 8) * Math.PI) * ry * (0.36 + k * 0.16)]), false, 4), 'rgba(60,24,18,0.2)', 2, { clip: h });
  const fl = ry * 0.52;
  P.detail(poly([[-rx - 4, fl], [rx + 4, fl], [rx + 4, ry + 8], [-rx - 4, ry + 8]]), lin(0, fl, 0, ry, [[0, '#b87844'], [1, '#6a3a24']]), { clip: h });
  P.stroke([[-rx, fl + 1], [rx, fl + 1]], 'rgba(255,230,180,0.5)', 1.6, { clip: h });
  if (N.id === 'books') {
    // shelves, as crooked as the hole
    for (const [x0, x1, y] of [[-52, -8, -16], [-56, -14, 6], [16, 54, -14]]) {
      P.detail(poly([[x0, y], [x1, y - 0.6], [x1, y + 3], [x0, y + 3.4]]), '#8a5430', { clip: h, stroke: 'rgba(60,26,16,0.8)', slw: 1 });
      for (let x = x0 + 5, k = 0; x < x1 - 4; k++) {
        const w = 3.4 + hash(k + y) * 2.6;
        const t = 11 + hash(k * 3 + y) * 5;
        const lean = hash(k * 7 + y) < 0.2 ? 2 : 0;
        P.detail(poly([[x + lean, y - t], [x + w + lean, y - t], [x + w, y], [x, y]]), ['#c8586c', '#6a8ed0', '#e8b84e', '#74b070', '#a67cc8', '#e88e58'][Math.floor(hash(k * 5 + y) * 6)], { clip: h, stroke: 'rgba(60,26,30,0.65)', slw: 0.9 });
        P.stroke([[x + lean * 0.7 + 0.8, y - t * 0.7], [x + w + lean * 0.7 - 0.8, y - t * 0.7]], 'rgba(255,244,214,0.75)', 1, { clip: h });
        x += w + 0.8 + lean;
      }
    }
    // a heap of them on the floor
    for (const [x, y, w, c] of [[-38, 20, 20, '#6a8ed0'], [-37, 16, 17, '#e8b84e'], [-39, 12, 18, '#c8586c']]) P.detail(poly(cr([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + 4], [x - w / 2, y + 4]], true, 2)), c, { clip: h, stroke: 'rgba(60,26,30,0.7)', slw: 1 });
  }
  P.detail(h, 'rgba(0,0,0,0)', { clip: h, stroke: 'rgba(30,8,14,0.22)', slw: 22 });
  P.detail(h, 'rgba(0,0,0,0)', { clip: h, stroke: 'rgba(30,8,14,0.3)', slw: 10 });
}, { lw: 0 });
export const nookLipPiece = (N) => piece(`rg:nooklip${N.id}`, [-N.rx - 20, -N.ry - 20, N.rx + 20, N.ry + 20], (P) => {
  // the bark grown round it, thick, in a ring
  const L = nookPts(N).filter((_, i) => i % 3 === 0).map(([x, y]) => [x * 1.07, y * 1.08]);
  const ringL = [...L, L[0], L[1]];
  woodLimb(P, ringL, (u) => 12 + 3 * Math.sin(u * 26 + N.x), { seed: N.x, lines: 2 });
  const top = L.filter(([, y]) => y < -N.ry * 0.35).sort((a, b) => a[0] - b[0]);
  mossOver(P, top, () => 13, 0.08, 0.92, N.x, 0.7, true);
}, { lw: 0 });

// ---------- A pod of light: a papery husk on a stalk ----------
export const podPiece = () => piece('rg:pod', [-13, -8, 13, 28], (P) => {
  const h = poly(cr([[0, -1], [6, 2], [10, 10], [7, 19], [0, 26], [-7, 19], [-10, 10], [-6, 2]], true, 6));
  P.add(h, rad(0, 12, 15, [[0, '#fffbd8'], [0.5, '#ffd27c'], [1, '#ee9440']]), true, { lw: 1.5 });
  for (const k of [-1, -0.36, 0.36, 1]) P.stroke(cr([[k * 2, 0], [k * 8.6, 10], [k * 5.4, 19], [0, 26]], false, 5), 'rgba(166,78,24,0.65)', 1.1, { clip: h });
  P.detail(ell(-4, 7, 1.8, 4, 0.35), 'rgba(255,255,255,0.8)');
  for (const a of [-1, 0, 1]) P.add(ell(a * 4, 0.6, 3.6, 1.8, a * 0.6), lin(0, -2, 0, 3, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 1, lc: MOSS[4] });
}, { out: '#8a4418', lw: 1.5 });

// ---------- What grows on the floors ----------
export const tuftPiece = (k) => piece(`rg:tuft${k}`, [-26, -42, 26, 6], (P) => {
  if (k === 0) {
    // honey mushrooms, crowding up together
    for (const [x, h, r, a] of [[-11, 13, 6.4, -0.2], [11, 15, 6.8, 0.2], [1, 22, 9, 0], [-4, 9, 5, -0.05], [17, 7, 4, 0.2]]) {
      const tx = x + a * h;
      P.add(poly(ribbon([[x, 2], [x + a * h * 0.4, -h * 0.5], [tx, -h]], (u) => 4.6 - u * 1.6, { n: 6 })), lin(x - 3, 0, x + 3, 0, [[0, '#fff0d0'], [1, '#dcae7c']]), true, { lw: 1.3 });
      const cap = poly(cr([[tx - r, -h + 1], [tx - r * 0.8, -h - r * 0.6], [tx, -h - r * 0.95], [tx + r * 0.8, -h - r * 0.6], [tx + r, -h + 1], [tx, -h + 2.4]], true, 6));
      P.add(cap, lin(0, -h - r, 0, -h + 2, [[0, '#ffd476'], [0.6, '#f0a03c'], [1, '#c86e28']]), true, { lw: 1.4 });
      P.detail(ell(tx - r * 0.3, -h - r * 0.5, r * 0.36, r * 0.18, -0.3), 'rgba(255,255,236,0.8)', { clip: cap });
      P.detail(ell(tx + r * 0.34, -h - r * 0.3, 1.2, 0.9), 'rgba(255,246,214,0.85)', { clip: cap });
    }
  } else if (k === 1) {
    // an acorn, sprouting
    P.stroke(cr([[0, -3], [1.4, -12], [0, -22]], false, 6), MOSS[4], 3.4);
    P.stroke(cr([[0, -3], [1.4, -12], [0, -22]], false, 6), MOSS[1], 1.7);
    for (const [y, a, s] of [[-12, -1.15, 11], [-14, 1.1, 11], [-21, -0.5, 12], [-21, 0.55, 12]]) oakLeaf(P, 0.6, y, a, s);
    acorn(P, 5, -9, 0.9, 1.15);
  } else if (k === 2) {
    for (const [x, y, a] of [[-12, -7.6, 1.4], [10, -8, -1.3], [-1, -15, 0.2], [0, -8, 1.5]]) acorn(P, x, y, 0.95, a);
    oakLeaf(P, 12, 1, 1.35, 9, ['#f4c46c', '#c87e34']);
  } else {
    // lamp-bells, nodding on their stalks
    for (const [x, h, s] of [[-3, 30, 1], [4, 23, -1], [0, 15, 1]]) {
      const L = cr([[x * 0.4, 1], [x + s, -h * 0.6], [x + s * 5, -h], [x + s * 10, -h + 4]], false, 6);
      P.stroke(L, MOSS[4], 2.9);
      P.stroke(L, MOSS[1], 1.4);
      const [bx, by] = [x + s * 10, -h + 4];
      P.add(poly(cr([[bx - 2, by], [bx + 2, by], [bx + 4.4, by + 5], [bx + 6, by + 9], [bx, by + 10.6], [bx - 6, by + 9], [bx - 4.4, by + 5]], true, 5)), lin(0, by, 0, by + 10, [[0, '#ffb45e'], [1, '#fff6c6']]), true, { lw: 1.3, lc: '#8a4418' });
    }
    for (const s of [-1, 1]) P.add(poly(cr([[0, 2], [s * 7, -4], [s * 16, -9], [s * 10, 0]], true, 5)), lin(0, -9, 0, 2, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 1.2, lc: MOSS[4] });
  }
}, { out: '#6e3414', lw: 1.4 });

