// The windmill with nothing to turn it, tied down and hung with washing; and the water wheel that took its job, with the
// trolley it hauls across the valley.
import { TAU, piece, cr, poly, ell, lin, rgba, mixHex, ribbon, lerp, OWN } from '../bossart/kit.js';
import { hash, rect, plank, strawEnds, SOFT, HAY, WOOD, RED, CREAM, SLATE, IRON, CLOTH, CLOVER } from './paint.js';

// its tower, foot at (0, 0), the sails' hub `h` up: brick to the stage, white boards above, a cap like a boat turned over
export const tower = (h, stage) => piece(`ch:tower:${h}:${stage}`, [-58, -h - 62, 58, 6], (P) => {
  const half = (y) => lerp(48, 27, -y / (h - 20));
  const top = -h + 22;
  const t = P.add(poly([[-half(0), 4], [half(0), 4], [half(top), top], [-half(top), top]]), lin(-48, 0, 48, 0, [[0, CREAM[0]], [0.45, CREAM[1]], [1, CREAM[3]]]), true, { lw: 1.9 });
  for (let y = top, k = 0; y < -stage; y += 13, k++) {
    P.stroke([[-60, y], [60, y]], rgba(CREAM[3], 0.5), 1.6, { clip: t });
    P.stroke([[-60, y + 1.8], [60, y + 1.8]], rgba('#ffffff', 0.7), 1.1, { clip: t });
  }
  P.detail(poly([[12, top - 4], [60, top - 4], [60, 6], [22, 6]]), rgba('#7c5c8c', 0.26), { clip: t, blur: 6 });
  // its brick foot: one warm wall, a brick showing here and there
  const br = P.add(poly([[-half(-stage), -stage], [half(-stage), -stage], [half(0), 4], [-half(0), 4]]), lin(-48, 0, 48, 0, [[0, '#f8ac90'], [0.5, '#ec8c7c'], [1, '#cc6c70']]), true);
  for (let r = 0; r * 10 < stage + 6; r++) for (let k = -4; k < 5; k++) {
    const v = hash(r * 13 + k * 3.7);
    if (v < 0.52) continue;
    const [x, y] = [k * 20 + (r % 2) * 10, -stage + 2 + r * 10];
    P.detail(poly(cr([[x + 1, y + 1.4], [x + 10, y + 0.8], [x + 18, y + 1.4], [x + 18.4, y + 7.4], [x + 10, y + 8.2], [x + 1, y + 7.6]], true, 3)), v > 0.78 ? rgba('#ffd0ac', 0.6) : rgba('#b45464', 0.3), { clip: br });
  }
  P.detail(rect(22, -stage, 40, stage + 6), rgba('#9c4464', 0.26), { clip: br, blur: 8 });
  // its door, and two windows with a curtain
  P.add(poly(cr([[-15, 5], [-15, -34], [-10, -44], [0, -48], [10, -44], [15, -34], [15, 5]], false, 5)), CREAM[2], true, { lw: 1.8 });
  const d = P.add(poly(cr([[-11, 5], [-11, -33], [-7, -40], [0, -43], [7, -40], [11, -33], [11, 5]], false, 5)), lin(-11, 0, 11, 0, [[0, SLATE[1]], [1, SLATE[2]]]), true, { lw: 1.6 });
  for (const x of [-4, 4]) P.stroke([[x, -44], [x, 6]], rgba(SLATE[3], 0.5), 1.4, { clip: d });
  P.stroke([[-11, -16], [11, -16]], SLATE[0], 2.4, { clip: d });
  P.detail(ell(7, -18, 1.8, 1.8), '#ffd860');
  for (const [y, r] of [[-stage - 46, 11], [-stage - 100, 8]]) {
    P.add(rect(-r - 3, y - r - 4, r * 2 + 6, r * 2 + 8), CREAM[2], true, { lw: 1.6 });
    const w = P.add(rect(-r, y - r - 1, r * 2, r * 2 + 2), '#7c7cac', true, { lw: 1.4 });
    for (const s of [-1, 1]) P.detail(poly(cr([[s * r, y - r - 1], [0, y - r - 1], [s * r * 0.5, y], [s * r * 0.8, y + r + 1], [s * r, y + r + 1]], true, 4)), CLOTH[1][1], { clip: w });
    P.add(rect(-r - 5, y + r + 2, r * 2 + 10, 5), CREAM[1], true, { lw: 1.4 });
  }
  // the cap
  const c = P.add(poly(cr([[-41, top + 7], [-40, top - 14], [-28, -h - 22], [0, -h - 42], [26, -h - 24], [38, top - 16], [39, top + 7]], true, 7)), lin(-40, 0, 40, 0, [[0, SLATE[0]], [0.35, SLATE[1]], [1, SLATE[3]]]), true, { lw: 1.9 });
  for (let k = -2; k <= 2; k++) P.stroke(cr([[k * 15, top + 8], [k * 13.4, top - 20], [k * 7, -h - 30], [0, -h - 44]], false, 8), rgba(SLATE[3], 0.5), 2, { clip: c });
  P.band(c, cr([[-31, top], [-30, top - 16], [-20, -h - 20], [-4, -h - 36]], false, 8), 4, rgba('#ffffff', 0.4), { blur: 0.8 });
  plank(P, -43, top + 3, 86, 8, 14, { C: CREAM });
  P.add(ell(0, -h - 45, 5, 5), '#ffd860', true, { lw: 1.6 });
}, { out: OWN, lw: 1.9 });
// the stage round it, `w` long from 0: boards, a rail behind you, struts back to the bricks
export const stageBack = (w) => piece(`ch:stageback:${w}`, [-4, -32, w + 4, 4], (P) => {
  for (let k = 0; k <= 4; k++) plank(P, (k * (w - 6)) / 4 + 0.5, -27, 5, 30, k, { nails: false, C: CREAM, lw: 1.3 });
  plank(P, -2, -29, w + 4, 5.4, 9, { C: CREAM });
  plank(P, 0, -15, w, 3.6, 10, { C: CREAM, nails: false, lw: 1.2 });
}, { out: OWN, lw: 1.4 });
export const stage = (w) => piece(`ch:stage:${w}`, [-5, -4, w + 5, 50], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon([[w / 2 + s * 46, 46], [w / 2 + s * (w / 2 - 14), 8]], () => 7, { n: 2, caps: false })), lin(0, 8, 0, 48, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.6 });
  plank(P, 6, 6, w - 12, 6, 5, { tone: 0.2, nails: false });
  const n = Math.round(w / 20);
  for (let k = 0; k < n; k++) plank(P, (k * w) / n + 0.5, -1 + hash(k) * 0.8, w / n - 1, 7.4, k + 60, { lw: 1.3 });
}, { out: OWN, lw: 1.5 });
// the two level sails as one, `w` long from 0: the spar's top edge at y 0, laths under it, red cloth rolled on them
const lattice = (P, x0, x1, d) => {
  for (let x = x0 + 4; x < x1 - 2; x += 21) P.add(rect(x, 3, 4, d), CREAM[2], true, { lw: 1.1 });
  for (const y of [d * 0.5, d]) P.add(rect(x0, y, x1 - x0, 3.4), lin(0, y, 0, y + 3.4, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: 1.1 });
};
export const SAILDEEP = 25;
export const level = (w) => piece(`ch:level:${w}`, [-6, -5, w + 6, SAILDEEP + 8], (P) => {
  lattice(P, 2, w / 2 - 24, SAILDEEP);
  lattice(P, w / 2 + 24, w - 2, SAILDEEP);
  for (const s of [-1, 1]) P.add(poly(ribbon([[w / 2 + s * 26, 12], [w / 2 + s * (w / 2 - 6), 12]], (u) => 7 + 1.4 * Math.sin(u * 30), { n: 10 })), lin(0, 8, 0, 16, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), true, { lw: 1.5 });
  plank(P, 0, -1, w / 2, 8, 3, { nails: false, lw: 1.6 });
  plank(P, w / 2, -1, w / 2, 8, 6, { nails: false, lw: 1.6 });
  for (const x of [w * 0.12, w * 0.3, w * 0.7, w * 0.88]) P.add(rect(x - 3, -2, 6, 10), '#fce4b0', true, { lw: 1.1 });
}, { out: OWN, lw: 1.6 });
// an upright one, its tip at (0, 0), `h` long: its laths the rungs of a ladder
export const upright = (h, s) => piece(`ch:upright:${h}:${s}`, [-16, -6, 16, h + 2], (P) => {
  for (let y = 10; y < h - 22; y += 18) P.add(rect(-12, y, 24, 5), lin(0, y, 0, y + 4, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: 1.1 });
  for (const x of [-13, 10]) P.add(rect(x, 3, 3.4, h - 24), CREAM[1], true, { lw: 1.1 });
  plank(P, -3.4, -2, 6.8, h, 5, { nails: false, lw: 1.6 });
  if (s) P.add(poly(ribbon([[-11, 6], [-11, h - 26]], (u) => 8 + 1.4 * Math.sin(u * 24), { n: 10 })), lin(-15, 0, -7, 0, [[0, RED[0]], [1, RED[2]]]), true, { lw: 1.5 });
}, { out: OWN, lw: 1.6 });
export const hub = () => piece('ch:hub', [-19, -19, 19, 19], (P) => {
  P.add(ell(0, 0, 16, 16), lin(0, -16, 0, 16, [[0, IRON[0]], [0.5, IRON[1]], [1, IRON[3]]]), true, { lw: 1.9 });
  // (four short ribs holding it, not a ring of bolt holes)
  for (let k = 0; k < 4; k++) { const a = ((k + 0.5) / 4) * TAU; P.stroke([[Math.cos(a) * 8.6, Math.sin(a) * 8.6], [Math.cos(a) * 13.2, Math.sin(a) * 13.2]], IRON[3], 2.2); }
  P.add(ell(0, 0, 7, 7), lin(0, -7, 0, 7, [[0, '#ffe890'], [1, '#d88c30']]), true, { lw: 1.6 });
  P.detail(ell(-2, -2.4, 2.2, 1.6, -0.6), rgba('#ffffff', 0.8));
}, { out: OWN, lw: 1.9 });
// the washing basket pegged to the top sail: you stand on its lid
export const basket = (w) => piece(`ch:basket:${w}`, [-6, -6, w + 6, 36], (P) => {
  const b = P.add(poly(cr([[2, 4], [w - 2, 4], [w - 14, 26], [w * 0.5, 32], [14, 26]], true, 4)), lin(0, 2, w, 0, [[0, HAY[0]], [0.4, HAY[1]], [1, HAY[2]]]), true, { lw: 1.9 });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) P.detail(ell(4 + k * (w / 10) + (r % 2) * 6, 11 + r * 8, 6.4, 3.4, r % 2 ? 0.3 : -0.3), r % 2 ? rgba(HAY[3], 0.36) : rgba('#fffbe0', 0.6), { clip: b });
  P.add(poly(ribbon(cr([[-3, 1.5], [w * 0.5, 2.4], [w + 3, 1.5]], false, 6), () => 6.4, { n: 2 })), lin(0, -2, 0, 5, [[0, HAY[0]], [1, HAY[2]]]), true, { lw: 1.8 });
  for (let k = 0; k < w / 13; k++) P.stroke([[k * 13, -1], [k * 13 + 5, 5]], rgba(HAY[3], 0.5), 2);
  // the wash in it, corners and cuffs hung out over the rim
  for (const [x, c, l, cuff] of [[16, 2, 22, 0], [39, 0, 19, 1], [w - 52, 1, 25, 0], [w - 19, 4, 17, 1]]) {
    const C = CLOTH[c];
    const path = cuff
      ? poly([[x - 7, -2], [x + 7, -2], [x + 8.5, l], [x - 6, l + 1.5]])
      : poly([[x - 13, -2], [x + 13, -2], [x + 4, l * 0.7], [x + 1, l], [x - 4, l * 0.66]]);
    const q = P.add(path, lin(x - 12, 0, x + 12, 0, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.5 });
    if (cuff) P.stroke([[x - 8, l - 4], [x + 9, l - 5.4]], C[3], 1.4, { clip: q });
    else {
      P.stroke([[x - 11, -2], [x - 3, l * 0.55], [x + 1, l * 0.82], [x + 3, l * 0.58], [x + 11, -2]], '#ffffff', 1.6, { clip: q, alpha: 0.85 });
      P.stroke([[x + 1, 0], [x, l * 0.5]], rgba(C[3], 0.6), 1.2, { clip: q });
    }
  }
}, { out: OWN, lw: 1.8 });

// ---------- the water wheel ----------
export const wheel = (r) => piece(`ch:wheel:${r}`, [-r - 8, -r - 8, r + 8, r + 8], (P) => {
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    P.add(poly(ribbon([[0, 0], [Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84]], () => 5.4, { n: 2 })), mixHex(WOOD[1], WOOD[2], k % 2 ? 0.2 : 0.7), true, { lw: 1.5 });
  }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    const q = (d, v) => [Math.cos(a + v) * r * d, Math.sin(a + v) * r * d];
    P.add(poly([q(0.76, -0.02), q(1.08, -0.18), q(1.12, -0.02), q(0.78, 0.13)]), WOOD[k % 2 ? 1 : 2], true, { lw: 1.4 });
  }
  for (const [o, i, C] of [[0.98, 0.84, WOOD], [0.46, 0.36, IRON]]) {
    const g = new Path2D();
    g.arc(0, 0, r * o, 0, TAU);
    g.arc(0, 0, r * i, 0, TAU, true);
    P.add(g, mixHex(C[1], C[2], 0.2), true, { lw: 1.7 });
    const c = new Path2D();
    c.arc(0, 0, r * (o - 0.03), 0, TAU);
    P.detail(c, 'rgba(0,0,0,0)', { stroke: rgba(C[0], 0.6), slw: 1.5 });
  }
  P.add(ell(0, 0, r * 0.16, r * 0.16), lin(0, -8, 0, 8, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.7 });
  P.detail(ell(r * 0.06, 0, 2, 2), IRON[3]);
}, { out: OWN, lw: 1.6 });
// the frame it hangs in: hub at (0, 0), its feet `h` below
export const frame = (h, r) => piece(`ch:frame:${h}:${r}`, [-r * 0.7, -14, r * 0.7, h + 4], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon([[s * 2, -8], [s * r * 0.5, h + 2]], () => 8, { n: 2, caps: false })), lin(-r * 0.5, 0, r * 0.5, 0, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  plank(P, -r * 0.42, h * 0.62, r * 0.84, 6, 8);
  P.add(ell(0, 0, 8, 8), IRON[1], true, { lw: 1.7 });
  P.detail(ell(0, 0, 3, 3), IRON[3]);
}, { out: OWN, lw: 1.6 });
// the spring that feeds it: a heap of round stones with water welling out of its top and running down between them, and the
// hollow log that leads it away
export const springRock = (h) => piece(`ch:springrock:${h}`, [-54, -h - 10, 56, 32], (P) => {
  const C = ['#fffaf0', '#efe2d8', '#d0bcc0', '#a892a8', '#80708c'];
  const stone = (x, y, rx, ry, n, moss) => {
    const pts = [];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU + n;
      const q = 0.93 + 0.14 * hash(n * 7 + k);
      pts.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q * (Math.sin(a) > 0 ? 0.9 : 1)]);
    }
    const s = P.add(poly(cr(pts, true, 8)), lin(x - rx * 0.6, y - ry, x + rx * 0.5, y + ry, [[0, C[0]], [0.45, C[1]], [1, C[2]]]), true);
    P.detail(ell(x + rx * 0.5, y + ry * 0.7, rx * 0.9, ry * 0.6), rgba(C[3], 0.5), { clip: s, blur: rx * 0.22 });
    P.detail(ell(x - rx * 0.34, y - ry * 0.5, rx * 0.4, ry * 0.2, -0.3), rgba('#ffffff', 0.75), { clip: s, blur: 2.4 });
    if (!moss) return;
    const m = [[x - rx * 1.1, y - ry * 1.3], [x + rx * 1.1, y - ry * 1.3]];
    for (let k = 0; k <= 6; k++) m.push([x + rx * (1.1 - (2.2 * k) / 6), y - ry * (0.62 - moss * 0.3) + (k % 2 ? 7 : 0) + 5 * hash(n + k) + ry * 0.3 * ((k - 3) / 3) ** 2]);
    P.detail(poly(cr(m.map(([u, v]) => [u, v + 3]), true, 5)), rgba(C[4], 0.28), { clip: s, blur: 2 });
    P.detail(poly(cr(m, true, 5)), lin(0, y - ry, 0, y, [[0, CLOVER[0]], [0.5, CLOVER[1]], [1, CLOVER[2]]]), { clip: s });
    P.detail(ell(x - rx * 0.2, y - ry * 0.86, rx * 0.5, 3), rgba('#f8ffd0', 0.8), { clip: s, blur: 1.4 });
  };
  // (the heart of the heap, in shade: every stone lies on it, and no daylight shows between them)
  P.add(poly(cr([[-46, 32], [-44, -h * 0.1], [-40, -h * 0.5], [-26, -h * 0.78], [0, -h * 0.86], [26, -h * 0.76], [42, -h * 0.4], [48, -h * 0.05], [50, 32]], true, 7)), lin(0, -h, 0, 30, [[0, C[3]], [1, C[4]]]), true);
  stone(16, -h * 0.78, 23, 21, 5, 0);
  stone(-13, -h * 0.8, 27, 24, 2, 1);
  stone(26, -h * 0.38, 27, 27, 7, 0.6);
  stone(-24, -h * 0.34, 29, 29, 4, 0);
  // the water, down from stone to stone
  const run = cr([[4, -h * 0.82], [5, -h * 0.64], [1, -h * 0.5], [3, -h * 0.28], [-2, -h * 0.1], [0, 10], [-2, 30]], false, 7);
  P.add(poly(ribbon(run, (u) => 7 + 5 * u, { n: 1 })), lin(0, -h * 0.8, 0, 20, [[0, '#d4f8f4'], [1, '#8cd8e4']]), true, { lw: 1.3 });
  for (const k of [-0.26, 0.2]) P.stroke(run.map(([x, y], i) => [x + (7 + (5 * i) / run.length) * k, y]), rgba('#ffffff', 0.8), 1.4);
  stone(34, 8, 26, 27, 9, 0);
  stone(-31, 8, 29, 27, 1, 0.7);
  stone(16, 24, 15, 12, 3, 0);
}, SOFT);
// the hollow log, `l` long, its low end at (0, 0), its high end `drop` above; `legs`: [x, how far down they go]
export const gutter = (l, drop, legs) => piece(`ch:gutter:${l}:${drop}:${legs.join()}`, [-8, -drop - 12, l + 8, Math.max(...legs.map((q) => q[1])) + 4], (P) => {
  const y = (x) => -drop * (x / l);
  for (const [x, h] of legs) {
    for (const s of [-1, 1]) P.add(poly(ribbon([[x + s * 2, y(x) + 4], [x + s * 9, h + 2]], () => 5, { n: 2, caps: false })), lin(0, y(x), 0, h, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.4 });
    plank(P, x - 8, y(x) + (h - y(x)) * 0.5, 16, 4, x, { nails: false, lw: 1.2 });
  }
  P.add(poly([[0, -6], [l, -drop - 6], [l, -drop + 7], [0, 7]]), lin(0, -drop - 6, 0, 8, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.7 });
  for (let k = 1; k < 5; k++) P.stroke([[l * (k / 5) - 12, y(l * (k / 5)) + 1], [l * (k / 5) + 9, y(l * (k / 5)) + 0.4]], rgba(WOOD[3], 0.5), 1.2);
  P.add(ell(0.5, 0.5, 3.4, 6.6), WOOD[3], true, { lw: 1.5 });
}, { out: OWN, lw: 1.5 });

// ---------- the trolley ----------
// `w` long from 0, its floor at y 0, its two wheels running on the cable `up` above
export const trolley = (w, up) => piece(`ch:trolley:${w}:${up}`, [-8, -up - 12, w + 8, 18], (P) => {
  for (const x of [11, w - 11]) {
    P.stroke([[x, 2], [x, -up + 4]], IRON[3], 5);
    P.stroke([[x, 2], [x, -up + 4]], IRON[1], 2.6);
    P.add(poly(cr([[x - 7, -up + 14], [x - 6, -up - 1], [x + 6, -up - 1], [x + 7, -up + 14]], true, 3)), WOOD[1], true, { lw: 1.5 });
  }
  P.add(poly(ribbon([[11, -16], [w - 11, -16]], () => 4.4, { n: 2 })), WOOD[1], true, { lw: 1.4 });
  for (const x of [5, w / 2 - 3, w - 12]) plank(P, x, 4, 7, 11, x, { nails: false, tone: 0.2 });
  strawEnds(P, [[6, 5], [w - 6, 5]], 16, 3, { a: Math.PI / 2, spread: 1, len: 10 });
  for (let k = 0; k < 6; k++) plank(P, (k * w) / 6 + 0.5, -1, w / 6 - 1, 8, k + 70, { lw: 1.4 });
}, { out: OWN, lw: 1.5 });
export const pulley = (r) => piece(`ch:pulley:${r}`, [-r - 3, -r - 3, r + 3, r + 3], (P) => {
  P.add(ell(0, 0, r, r), lin(0, -r, 0, r, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.6 });
  for (let k = 0; k < 3; k++) P.stroke([[Math.cos((k / 3) * TAU) * r * 0.3, Math.sin((k / 3) * TAU) * r * 0.3], [Math.cos((k / 3) * TAU) * r * 0.74, Math.sin((k / 3) * TAU) * r * 0.74]], IRON[3], r * 0.16); // (spokes, not holes)
  P.detail(ell(0, 0, r * 0.16, r * 0.16), '#ffd860');
}, { out: OWN, lw: 1.6 });
// a post for a cable or a rope: foot at (0, 0), `h` high
export const mast = (h) => piece(`ch:mast:${h}`, [-12, -h - 8, 12, 6], (P) => {
  P.add(poly(ribbon([[0, 5], [0.6, -h - 3]], (u) => 9 - 2 * u, { n: 4 })), lin(-5, 0, 5, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
  for (const u of [0.3, 0.66]) P.stroke([[-2, -h * u], [1, -h * u - 9]], rgba(WOOD[3], 0.7), 1.2);
  for (let k = 0; k < 3; k++) P.add(poly(ribbon([[-4.4, -h + 8 + k * 3], [4.8, -h + 7 + k * 3]], () => 3, { n: 2 })), '#fce4b0', true, { lw: 1 });
}, { out: OWN, lw: 1.6 });
