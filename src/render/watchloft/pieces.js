// What stands and hangs in the Watch Loft (render/watchloft/): her desk and shelves, the spyglass, the owl clock, the
// curfew bell, the lantern posts, the doors. (Her bed and what's hung up: bed.js.) Words are cut into the wood
// (canopydoor/carve.js), never set in a font.
import { TAU, cr, poly, ell, rgba, lin, rad, piece } from '../bossart/kit.js';
import { hash, woodLimb } from '../canopydoor/paint.js';
import { rnd } from '../kitchengarden/pieces.js';
import { WEST, EAST, SILL, RUG, SHELF, LOGS } from './layout.js';
import { inked, plank, arch, WOOD } from './wall.js';

export const BRASS = ['#fff2c0', '#ffd888', '#e6a94c', '#b07a30', '#6a4320'];
export const NIGHT = ['#e8e4ff', '#b4acec', '#7a72c4', '#4c4690', '#2a2658'];
export const CREAM = ['#fffaf0', '#f2e4cc', '#d8bf9c', '#8a6a54'];
export const LOG = ['#d2a27c', '#a47658', '#785246', '#533a38', '#2c1c22'];
export const P0 = (x, y, w, h, r = 1.6) => rnd([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

// ---------- Little things drawn in many places ----------
export function moon(P, x, y, r, c = BRASS[1], lc = BRASS[4], w = 1.2) {
  inked(P, poly(cr([[x + r * 0.24, y - r], [x - r * 0.62, y - r * 0.74], [x - r, y], [x - r * 0.62, y + r * 0.74], [x + r * 0.24, y + r], [x - r * 0.26, y + r * 0.46], [x - r * 0.42, y], [x - r * 0.26, y - r * 0.46]], true, 5)), c, lc, w);
}
export function star(P, x, y, r, c = BRASS[1], lc = BRASS[4], w = 1.2) {
  // (round-pointed)
  const pts = [...Array(10)].map((_, i) => {
    const a = (i / 10) * TAU - Math.PI / 2;
    const q = i % 2 ? r * 0.56 : r;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
  inked(P, rnd(pts, r * 0.22), c, lc, w);
}
export function feather(P, x, y, s, ang = 0) {
  const [c, n] = [Math.cos(ang), Math.sin(ang)];
  const T = (L) => L.map(([u, v]) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s]);
  const v = poly(cr(T([[0, 0.08], [0.2, 0.22], [0.25, 0.55], [0.16, 0.88], [0, 1], [-0.16, 0.88], [-0.25, 0.55], [-0.2, 0.22]]), true, 5));
  const [p, q] = T([[0, 0], [0, 1]]);
  inked(P, v, lin(...p, ...q, [[0, '#fff4e0'], [0.5, '#dcb48c'], [1, '#a87c5c']]), '#5c3c34', 1.1);
  P.stroke(T([[0, -0.06], [0, 0.9]]), '#fffaf0', 1);
  for (const k of [0.4, 0.62]) for (const d of [-1, 1]) P.stroke(T([[0, k + 0.1], [d * 0.2, k - 0.04]]), 'rgba(92,60,52,0.5)', 0.9, { clip: v });
}
export const mug = (P, x, y, s, c, lc) => {
  const H = cr([[x + s * 0.9, y - s * 1.7], [x + s * 1.7, y - s * 1.5], [x + s * 1.6, y - s * 0.6], [x + s * 0.9, y - s * 0.4]], false, 4);
  P.stroke(H, lc, 3);
  P.stroke(H, c[1], 1.3);
  inked(P, P0(x - s, y - s * 2.1, s * 2, s * 2.1, 1.8), lin(x - s, 0, x + s, 0, [[0, c[0]], [1, c[1]]]), lc, 1.3);
  inked(P, ell(x, y - s * 2.1, s, s * 0.34), '#6e4434', lc, 1.1);
};
const dish = (P, x, y, h = 12) => {
  inked(P, ell(x, y - 1, 9, 2.6), BRASS[2], BRASS[4], 1.3);
  P.stroke(cr([[x + 8, y - 2], [x + 13, y - 4], [x + 11, y - 0.4]], false, 4), BRASS[3], 1.6);
  inked(P, P0(x - 3.6, y - 2 - h, 7.2, h, 1.4), lin(x - 4, 0, x + 4, 0, [[0, CREAM[0]], [1, CREAM[2]]]), CREAM[3], 1.2);
  P.stroke(cr([[x - 2.4, y - h - 1], [x - 2.6, y - h + 4], [x - 1.6, y - h + 5]], false, 3), CREAM[0], 1.8);
};
export const cushion = (P, x, y, w, h, c, lc) => {
  const b = poly(cr([[x - w / 2, y - h + 2], [x - w * 0.2, y - h * 1.04], [x + w * 0.2, y - h * 1.04], [x + w / 2, y - h + 2], [x + w * 0.46, y - h / 2], [x + w / 2, y - 1], [x + w * 0.2, y], [x - w * 0.2, y], [x - w / 2, y - 1], [x - w * 0.46, y - h / 2]], true, 4));
  inked(P, b, lin(0, y - h, 0, y, [[0, c[0]], [1, c[1]]]), lc, 1.4);
  P.stroke(cr([[x - w * 0.34, y - h * 0.8], [x, y - h * 0.86], [x + w * 0.3, y - h * 0.8]], false, 4), 'rgba(255,255,255,0.45)', 2, { clip: b });
};

// ---------- The doors ----------
export const westPath = () => poly(arch(WEST.hw, WEST.h, 2));
export const westPeekPiece = () => piece('wl:westpeek', [-WEST.hw - 4, -WEST.h - 4, WEST.hw + 4, 6], (P) => {
  const s = westPath();
  P.detail(s, rad(4, -40, 88, [[0, '#8a6a86'], [0.5, '#553c58'], [1, '#2a1b30']]));
  for (const L of [[[-46, -70], [-18, -92], [16, -84], [46, -100]], [[-46, -24], [-28, -60], [-20, -112]]]) {
    P.stroke(cr(L, false, 6), '#2a1428', 8, { clip: s });
    P.stroke(cr(L, false, 6), '#7a4a6e', 5, { clip: s });
    P.stroke(cr(L, false, 6).map(([x, y]) => [x - 1, y - 1.4]), '#a8789a', 1.4, { clip: s });
  }
  P.detail(poly(cr([[-44, -8], [0, -13], [44, -8], [44, 8], [-44, 8]], true, 4)), '#6a4a3e', { clip: s });
  for (const [x, h, r] of [[16, 26, 13], [-6, 15, 8]]) {
    inked(P, P0(x - 2.6, -10 - h, 5.2, h, 2), '#e8fff4', '#2c5a5c', 1.3, { clip: s });
    inked(P, poly(cr([[x - r, -8 - h], [x - r * 0.7, -10 - h - r * 0.7], [x, -10 - h - r], [x + r * 0.7, -10 - h - r * 0.7], [x + r, -8 - h], [x, -5 - h]], true, 5)), lin(0, -h - 10 - r, 0, -h - 6, [[0, '#d8fff2'], [1, '#4cc4b8']]), '#2c5a5c', 1.4, { clip: s });
  }
}, { lw: 0 });
export const doorLeafPiece = () => piece('wl:doorleaf', [-4, -WEST.h - 4, WEST.hw * 2 + 4, 6], (P) => {
  const w = WEST.hw;
  const d = poly(arch(w - 1, WEST.h - 1, 1).map(([x, y]) => [x + w, y]));
  inked(P, d, lin(0, 0, w * 2, 0, [[0, '#8a5c48'], [0.4, '#b07c5c'], [1, '#85563f']]), LOG[4], 2);
  [0, 1, 2, 3].forEach((k) => {
    const x = 19 + k * 19;
    for (const u of [5, 12]) P.stroke(cr([[x - u, -112], [x - u + 1.4, -60], [x - u - 1, 2]], false, 5), 'rgba(58,32,32,0.35)', 1.1, { clip: d });
    if (k === 3) return;
    P.stroke([[x, -112], [x, 4]], '#4c2f2c', 1.8, { clip: d });
    P.stroke([[x + 1.7, -112], [x + 1.7, 4]], 'rgba(236,196,160,0.4)', 1.1, { clip: d });
  });
  for (const y of [-24, -76]) {
    // (iron straps, ended in a crescent)
    inked(P, P0(-2, y - 4, 56, 8, 2), lin(0, y - 4, 0, y + 4, [[0, '#8f8ca4'], [1, '#55526a']]), '#2a2634', 1.4, { clip: d });
    moon(P, 59, y, 6.4, '#7c7890', '#2a2634', 1.4);
    for (const x of [8, 24, 40]) P.detail(ell(x, y, 1.7, 1.7), '#d0cce0', { clip: d });
  }
  // the knocker: an owl's brass face with the ring in its beak
  const [x, y] = [w, -50];
  P.detail(ell(x, y + 10, 8, 8), 'rgba(0,0,0,0)', { stroke: BRASS[4], slw: 4 });
  P.detail(ell(x, y + 10, 8, 8), 'rgba(0,0,0,0)', { stroke: BRASS[2], slw: 2 });
  inked(P, poly(cr([[x - 9, y - 9], [x - 5, y - 7.6], [x, y - 8.4], [x + 5, y - 7.6], [x + 9, y - 9], [x + 8.6, y], [x + 4, y + 6], [x, y + 7], [x - 4, y + 6], [x - 8.6, y]], true, 4)), rad(x - 3, y - 5, 16, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[3]]]), BRASS[4], 1.5);
  for (const s of [-1, 1]) {
    P.detail(ell(x + s * 3.6, y - 1.8, 2.8, 2.8), BRASS[0], { stroke: BRASS[4], slw: 1 });
    P.detail(ell(x + s * 3.6, y - 1.6, 1.2, 1.2), BRASS[4]);
  }
  inked(P, poly(cr([[x - 1.8, y + 0.6], [x + 1.8, y + 0.6], [x, y + 4.4]], true, 3)), BRASS[3], BRASS[4], 0.9);
  P.stroke(cr(arch(w - 4, WEST.h - 4, 0).slice(3, 14).map(([a, b]) => [a + w, b]), false, 2), 'rgba(255,224,190,0.5)', 1.8, { clip: d });
}, { lw: 0 });
export const eastPath = () => poly(arch(EAST.hw, EAST.h, 2));
export const eastPeekPiece = () => piece('wl:eastpeek', [-EAST.hw - 4, -EAST.h - 4, EAST.hw + 4, 6], (P) => {
  // the Root Gate beyond: a hall of roots, the sap coming down at the end of it into a pool
  const s = eastPath();
  P.detail(s, rad(0, -40, 70, [[0, '#ffdc94'], [0.3, '#e09a50'], [0.7, '#8a4c38'], [1, '#42242c']]));
  P.detail(poly(cr([[-40, -10], [-14, -16], [14, -16], [40, -10], [42, 8], [-42, 8]], true, 4)), '#7a4636', { clip: s });
  for (const L of [[[0, -62], [-3, -42], [2, -26], [0, -12]]]) {
    P.stroke(cr(L, false, 6), '#e88a26', 9, { clip: s });
    P.stroke(cr(L, false, 6), '#ffca5e', 6, { clip: s });
    P.stroke(cr(L, false, 6), '#fff8d0', 2.6, { clip: s });
  }
  inked(P, ell(0, -10, 17, 4), '#ffca5e', '#a4541a', 1.5, { clip: s });
  P.detail(ell(-2, -10.6, 9, 1.6), '#fff8d0', { clip: s });
  for (const [L, w] of [[[[-14, -110], [-20, -70], [-17, -40], [-24, -10], [-34, 4]], 9], [[[14, -110], [21, -72], [17, -38], [25, -10], [36, 4]], 9], [[[-30, -60], [0, -68], [30, -58]], 7]]) woodLimb(P, L, () => w, { C: ['#c48a5a', '#8a5a40', '#63403a', '#452c30', '#2c1a22'], seed: w + L.length, lines: 2 });
}, { lw: 0 });
// the two leaves: a big owl carved across them, one wing folded on each
export const leafPiece = (s) => piece(`wl:leaf${s}`, [-EAST.hw - 4, -EAST.h - 4, EAST.hw + 4, 6], (P) => {
  const half = poly([[0, -EAST.h - 6], [s * 60, -EAST.h - 6], [s * 60, 8], [0, 8]]);
  const d = eastPath();
  const c = [half, d];
  P.detail(d, lin(0, -EAST.h, 0, 0, [[0, '#b98664'], [1, '#845646']]), { clip: c });
  for (const x of [13, 25]) P.stroke(cr([[s * x, -104], [s * (x + 1), -50], [s * x, 4]], false, 4), 'rgba(70,40,38,0.4)', 1.2, { clip: c });
  // its breast, row on row of feathers, cut shallow
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
    const [x, y] = [s * (k * 7 + (r % 2 ? 3.5 : 0)), -34 + r * 8];
    const f = cr([[x - 3.5, y - 2], [x - 2.6, y + 2.6], [x, y + 4.4], [x + 2.6, y + 2.6], [x + 3.5, y - 2]], false, 4);
    P.stroke(f.map(([a, b]) => [a, b + 1.2]), 'rgba(255,220,180,0.4)', 1.4, { clip: c });
    P.stroke(f, '#5c3836', 1.5, { clip: c });
  }
  // the wing folded down its side
  const wing = poly(cr([[s * 36, -62], [s * 24, -50], [s * 19, -30], [s * 21, -10], [s * 27, 2], [s * 40, 4]], true, 5));
  inked(P, wing, lin(0, -60, 0, 0, [[0, '#a87258'], [1, '#6e463e']]), '#4a2c2e', 1.7, { clip: c });
  for (const y of [-40, -26, -12]) P.stroke(cr([[s * 20, y], [s * 26, y + 6], [s * 35, y + 6]], false, 4), '#4a2c2e', 1.4, { clip: c });
  // the round of its face, and its tuft
  const face = poly(cr([[0, -78], [s * 12, -82], [s * 23, -76], [s * 26, -64], [s * 20, -52], [s * 9, -46], [0, -45], [-s * 9, -46], [-s * 9, -80]], true, 5));
  inked(P, face, lin(0, -82, 0, -46, [[0, '#f0c8a0'], [1, '#c89270']]), '#4a2c2e', 1.8, { clip: c });
  inked(P, poly(cr([[s * 6, -82], [s * 14, -92], [s * 22, -92], [s * 25, -84], [s * 20, -78], [s * 12, -80]], true, 4)), '#a87258', '#4a2c2e', 1.6, { clip: c });
  // (its half of the beak)
  inked(P, poly(cr([[0, -64], [s * 4, -62], [s * 3, -56], [0, -52], [-s * 4, -56], [-s * 4, -62]], true, 4)), BRASS[2], BRASS[4], 1.4, { clip: c });
  P.detail(d, 'rgba(0,0,0,0)', { clip: c, stroke: 'rgba(60,34,34,0.55)', slw: 5 });
  P.stroke([[s * 0.8, -EAST.h], [s * 0.8, 4]], '#2c1a22', 2, { clip: c });
}, { lw: 0 });
// its eye on that leaf: 0 shut, 1 open
export const leafEyePiece = (s, open) => piece(`wl:leafeye${s},${open}`, [-22, -22, 22, 22], (P) => {
  if (!open) {
    for (const [dy, c, w] of [[1.4, 'rgba(255,236,204,0.8)', 2], [0, '#4a2c2e', 2.2]]) P.stroke(cr([[-7, -1 + dy], [-3.6, 3 + dy], [0, 4.2 + dy], [3.6, 3 + dy], [7, -1 + dy]], false, 4), c, w);
    return;
  }
  inked(P, ell(0, 0, 8, 8), rad(-2, -2, 11, [[0, '#fff8d0'], [0.6, '#ffd058'], [1, '#e8962c']]), '#4a2c2e', 1.8);
  P.detail(ell(0, 0.4, 4.2, 4.6), '#2a1826');
  P.detail(ell(-1.6, -1.8, 1.5, 1.5), '#ffffff');
}, { lw: 0 });

// ---------- The window ----------
// patchwork curtains, tied back (s -1: the left one); the origin at the rod's end nearest the wall
const PATCH = ['#b87aa0', '#8478c8', '#e8d4bc', '#6a6cae', '#c89ab8', '#a89ad8', '#d4b0a0'];
export const curtainPiece = (s) => piece(`wl:curtain${s}`, [-70, -6, 70, 194], (P) => {
  const X = (x) => -s * x; // (x runs from the wall toward the window)
  const b = poly(cr([[X(0), 0], [X(30), -1], [X(58), 0], [X(55), 34], [X(42), 76], [X(22), 112], [X(28), 146], [X(30), 180], [X(15), 183], [X(0), 180], [X(-1), 120], [X(1), 60]], true, 5));
  P.detail(poly(cr([[X(-3), 6], [X(58), 8], [X(44), 82], [X(26), 116], [X(34), 184], [X(-4), 186]], true, 4)), 'rgba(16,8,20,0.4)', { blur: 4 });
  inked(P, b, PATCH[0], '#3e2c54', 1.8);
  // (the patches lean in with the cloth, drawn up at the tie)
  const pull = (u, v) => {
    const k = v < 112 ? (v / 112) ** 1.6 : 1 - ((v - 112) / 70) * 0.35;
    return X(u * (1 - 0.62 * k));
  };
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) {
    const q = [];
    const [u0, v0] = [c * 15, r * 15.4];
    for (let k = 0; k <= 4; k++) q.push([pull(u0 + (15 * k) / 4, v0), v0]);
    for (let k = 0; k <= 4; k++) q.push([pull(u0 + 15, v0 + (15.4 * k) / 4), v0 + (15.4 * k) / 4]);
    for (let k = 4; k >= 0; k--) q.push([pull(u0 + (15 * k) / 4, v0 + 15.4), v0 + 15.4]);
    for (let k = 4; k >= 0; k--) q.push([pull(u0, v0 + (15.4 * k) / 4), v0 + (15.4 * k) / 4]);
    P.detail(poly(q), PATCH[Math.floor(hash(r * 4.1 + c * 7.7 + s) * PATCH.length)], { clip: b, stroke: 'rgba(62,44,84,0.4)', slw: 1 });
    if (hash(r * 2.3 + c * 5.1 + s) < 0.3) for (const [dx, dy] of [[4, 5], [10, 9.6]]) P.detail(ell(pull(u0 + dx, v0 + dy), v0 + dy, 1.3, 1.3), 'rgba(255,255,255,0.7)', { clip: b });
  }
  // its folds
  for (const u of [10, 26, 42]) {
    const F = [0, 30, 60, 90, 112, 140, 182].map((v) => [pull(u, v), v]);
    P.stroke(cr(F, false, 4), 'rgba(52,34,84,0.35)', 5, { clip: b, blur: 1.2 });
    P.stroke(cr(F.map(([x, y]) => [x + 4, y]), false, 4), 'rgba(255,255,255,0.22)', 2.4, { clip: b, blur: 0.8 });
  }
  // the cord round it, and its tassel
  const T = cr([[X(-2), 106], [X(10), 113], [X(24), 112]], false, 5);
  P.stroke(T, BRASS[4], 5.4);
  P.stroke(T, BRASS[1], 3);
  inked(P, P0(X(6) - 3.6, 116, 7.2, 13, 2.4), lin(0, 116, 0, 129, [[0, BRASS[1]], [1, BRASS[3]]]), BRASS[4], 1.3);
}, { lw: 0 });
export const rodPiece = () => piece('wl:rod', [-130, -8, 130, 10], (P) => {
  inked(P, P0(-116, -2.4, 232, 4.8, 2), lin(0, -3, 0, 3, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[3]]]), BRASS[4], 1.4);
  for (const s of [-1, 1]) {
    inked(P, ell(s * 119, 0, 5, 5), rad(s * 119 - 1.6, -1.8, 7, [[0, BRASS[0]], [1, BRASS[3]]]), BRASS[4], 1.4);
    for (const x of [56, 68, 80, 92, 104]) inked(P, ell(s * x, 1, 2.2, 4.2), 'rgba(0,0,0,0)', BRASS[3], 1.5);
  }
}, { lw: 0 });
export const sillPiece = () => piece('wl:sill', [-SILL.w / 2 - 14, -10, SILL.w / 2 + 14, 48], (P) => {
  const h = SILL.w / 2;
  // (held up by two crooks of root)
  for (const s of [-1, 1]) woodLimb(P, [[s * (h - 14), 40], [s * (h - 24), 34], [s * (h - 38), 22], [s * (h - 52), 10]], (u) => 13 - 3 * u, { C: LOG, seed: 5 + s, lines: 2 });
  P.detail(poly([[-h, 14], [h, 14], [h - 6, 24], [6 - h, 24]]), 'rgba(16,8,20,0.45)', { blur: 4 });
  plank(P, -h, 0, h, 17, ['#e0b088', '#b07c5c', '#7e5546', '#5a3c38', '#2c1c22'], 77, { r: 3, w: 1.8, knots: 1 });
  P.stroke([[4 - h, 2], [h - 4, 2]], 'rgba(240,232,255,0.6)', 1.8);
}, { lw: 0 });
// her spyglass on its three legs; the eyepiece low on the left
export const spyglassPiece = () => piece('wl:spyglass', [-42, -64, 44, 4], (P) => {
  for (const x of [-17, 2, 17]) {
    P.stroke([[0, -30], [x, 0]], WOOD[4], 4.6);
    P.stroke([[0, -30], [x, 0]], x === 2 ? WOOD[2] : WOOD[1], 2.4);
  }
  P.stroke([[-9, -13], [9, -13]], BRASS[4], 2.6);
  P.stroke([[-9, -13], [9, -13]], BRASS[2], 1.2);
  const T = (L) => L.map(([x, y]) => [x * 0.83 + y * 0.56, -35 - x * 0.56 + y * 0.83]);
  inked(P, rnd(T([[-34, -3.4], [-10, -4.2], [-10, 4.2], [-34, 3.4]]), 1.4), lin(0, -50, 0, -16, [[0, BRASS[1]], [1, BRASS[3]]]), BRASS[4], 1.5);
  const tube = rnd(T([[-12, -5.4], [25, -7], [25, 7], [-12, 5.4]]), 1.6);
  inked(P, tube, lin(-6, -52, 12, -32, [[0, '#8a80d4'], [0.5, '#5a52a4'], [1, '#383270']]), NIGHT[4], 1.6);
  P.stroke(T([[-8, -2.8], [22, -3.8]]), 'rgba(255,255,255,0.5)', 1.8, { clip: tube });
  for (const x of [-11, 24]) inked(P, rnd(T([[x - 2.4, -7.6], [x + 2.4, -7.6], [x + 2.4, 7.6], [x - 2.4, 7.6]]), 1.2), BRASS[2], BRASS[4], 1.3);
  for (const [x, y] of T([[2, 0], [8, 2], [14, -1]])) P.detail(ell(x, y, 1, 1), BRASS[0]);
  inked(P, rnd(T([[26, -8.6], [35, -9.6], [35, 9.6], [26, 8.6]]), 1.6), lin(22, -58, 32, -42, [[0, BRASS[0]], [1, BRASS[3]]]), BRASS[4], 1.5);
  inked(P, rnd(T([[-38, -5], [-34, -5], [-34, 5], [-38, 5]]), 1.2), BRASS[3], BRASS[4], 1.3);
  inked(P, ell(0, -31, 4, 4), BRASS[2], BRASS[4], 1.4);
}, { lw: 0 });
export const sillThingsPiece = () => piece('wl:sillthings', [-114, -46, 130, 6], (P) => {
  // two logbooks for a cadet to stand on
  inked(P, P0(-110, -5, 32, 5, 1), '#7a5a9c', '#33264c', 1.3);
  inked(P, P0(-107, -10, 28, 5, 1), '#b8705c', '#5a2c2c', 1.3);
  for (const y of [-2.4, -7.4]) P.stroke([[-102, y], [-84, y]], 'rgba(255,240,210,0.6)', 1);
  dish(P, -16, 0, 13);
  // her cup, and a biscuit gone cold
  inked(P, ell(100, -1.4, 14, 2.8), CREAM[0], CREAM[3], 1.3);
  mug(P, 97, -2, 6, [CREAM[0], '#e4dcf4'], '#5a4c74');
  moon(P, 97, -8, 2.8, NIGHT[2], NIGHT[2], 0.6);
  inked(P, ell(110, -3, 4, 2), '#e0a860', '#7a4a2c', 1.1);
}, { lw: 0 });
// a jar for stars (they hop about in it, folk.js)
export const starJarPiece = (front) => piece(`wl:starjar${front}`, [-16, -38, 16, 3], (P) => {
  const b = poly(cr([[-11, 0], [-12.6, -8], [-12.6, -20], [-9, -27], [9, -27], [12.6, -20], [12.6, -8], [11, 0], [0, 1]], true, 5));
  if (!front) {
    P.detail(b, lin(0, -27, 0, 0, [[0, 'rgba(150,146,224,0.55)'], [1, 'rgba(78,70,156,0.8)']]));
    return;
  }
  P.detail(b, 'rgba(220,226,255,0.14)', { stroke: NIGHT[4], slw: 1.6 });
  P.stroke(cr([[-9, -6], [-9.4, -16], [-6.6, -22]], false, 4), 'rgba(255,255,255,0.85)', 2.2);
  P.stroke([[9.4, -6], [9.6, -12]], 'rgba(255,255,255,0.5)', 1.5);
  inked(P, poly(cr([[-12, -24], [-10, -31], [0, -33], [10, -31], [12, -24], [6, -26], [0, -24.4], [-6, -26]], true, 4)), lin(0, -33, 0, -24, [[0, '#d8a0c0'], [1, '#9a6494']]), '#4a2c54', 1.4);
  P.stroke(cr([[-10, -27.4], [0, -26], [10, -27.4]], false, 4), BRASS[1], 1.8);
}, { lw: 0 });

// ---------- On the walls ----------
const COLS = [['#7a72c4', '#47408a'], ['#c86a5c', '#83383c'], ['#5c94b4', '#305c7c'], ['#e0aa60', '#a06a34'], ['#70a884', '#3a6c54'], ['#a478b8', '#664480'], ['#c08a60', '#7c4e38']];
const book = (P, x, y, w, h, c, lean = 0, mark = 0) => {
  const b = rnd([[x, y], [x + w, y], [x + w + h * lean, y - h], [x + h * lean, y - h]], 1.4);
  inked(P, b, lin(x, 0, x + w + h * lean, 0, [[0, c[0]], [1, c[1]]]), '#2a1a2a', 1.3);
  for (const v of [0.2, 0.8]) P.stroke([[x + 1.4 + h * lean * v, y - h * v], [x + w - 1.4 + h * lean * v, y - h * v]], BRASS[1], 1.2, { clip: b });
  if (mark === 1) moon(P, x + w / 2, y - h * 0.5, 2.6, BRASS[0], BRASS[0], 0.4);
  if (mark === 2) P.detail(ell(x + w / 2, y - h * 0.5, 1.9, 1.9), BRASS[0]);
};
const bracket = (P, x, s = 1) => {
  for (const [c, a, b] of [['#2c1c22', 7, 6], [LOG[1], 4, 3.2]]) {
    P.stroke(cr([[x, 8], [x, 24], [x + s * 4, 29]], false, 4), c, a);
    P.stroke(cr([[x + s * 2, 25], [x + s * 10, 18], [x + s * 14, 9]], false, 5), c, b);
  }
};
const BOOKS = [[8, 12, 40, 0, 1], [21, 10, 33, 1, 0], [46, 9, 36, 3, 0], [56, 12, 40, 5, 1]];
export const shelfPiece = () => piece('wl:shelf', [-8, -54, SHELF.w + 8, 36], (P) => {
  P.detail(poly([[2, 9], [SHELF.w - 2, 9], [SHELF.w - 8, 20], [8, 20]]), 'rgba(16,8,20,0.4)', { blur: 4 });
  bracket(P, 20, 1);
  bracket(P, SHELF.w - 20, -1);
  for (const [x, w, h, c, m] of BOOKS) book(P, x, 0, w, h, COLS[c], 0, m);
  book(P, 70, 0, 10, 37, COLS[4], 0.2, 0);
  // three of her logs lying flat, the candle beyond
  [[96, 34, 3], [99, 30, 0], [97, 31, 1]].forEach(([x, w, c], k) => {
    inked(P, P0(x, -8 - k * 8, w, 8, 1.2), lin(0, -8 - k * 8, 0, -k * 8, [[0, COLS[c][0]], [1, COLS[c][1]]]), '#2a1a2a', 1.3);
    P.stroke([[x + 5, -4 - k * 8], [x + w - 5, -4 - k * 8]], BRASS[1], 1.1);
  });
  dish(P, 147, 0, 13);
  plank(P, -4, 0, SHELF.w + 4, 9, ['#e8b88c', '#b4805e', '#7e5546', '#5a3c38', '#2c1c22'], 91, { r: 2.4, w: 1.7, knots: 0 });
}, { lw: 0 });
// (the one book that slides out)
export const nosyBookPiece = () => piece('wl:nosy', [-9, -46, 9, 2], (P) => book(P, -6.5, 0, 13, 43, COLS[2], 0, 2), { lw: 0 });
export const logsPiece = () => piece('wl:logs', [-6, -34, LOGS.w + 6, 26], (P) => {
  P.detail(poly([[2, 8], [LOGS.w - 2, 8], [LOGS.w - 6, 17], [6, 17]]), 'rgba(16,8,20,0.4)', { blur: 4 });
  for (const [x, d] of [[9, 1], [LOGS.w - 9, -1]]) for (const [c, a] of [['#2c1c22', 6], [LOG[1], 3.2]]) {
    P.stroke(cr([[x, 7], [x, 20]], false, 2), c, a);
    P.stroke(cr([[x, 18], [x + d * 7, 14], [x + d * 10, 7]], false, 4), c, a);
  }
  // a year to a book, all the same: she has kept the watch a long time
  for (let k = 0; k < 10; k++) book(P, 6 + k * 8.6, 0, 8, 25 + (k % 3 === 1 ? 1.6 : 0), k === 4 ? COLS[1] : k % 2 ? COLS[0] : ['#655cae', '#3c3678'], k === 9 ? 0.16 : 0, k % 2 ? 2 : 0);
  plank(P, -3, 0, LOGS.w + 3, 8, ['#e0b088', '#ac7a5a', '#7a5244', '#563a36', '#2c1c22'], 97, { r: 2.2, w: 1.6, knots: 0 });
  for (const x of [26, 48, 70]) for (const [c, w] of [[BRASS[4], 3], [BRASS[2], 1.4]]) P.stroke(cr([[x, 7], [x, 12], [x + 3, 13.4], [x + 4.4, 10.4]], false, 4), c, w);
}, { lw: 0 });
export const keyPiece = (v) => piece(`wl:key${v}`, [-7, -2, 7, 28], (P) => {
  const h = [22, 18, 25][v];
  const c = BRASS[v === 1 ? 1 : 2];
  for (const [col, w] of [[BRASS[4], 4], [c, 2]]) {
    P.detail(ell(0, 4, 4.2, 4.2), 'rgba(0,0,0,0)', { stroke: col, slw: w });
    P.stroke([[0, 8], [0, h]], col, w);
    for (const y of [h - 1, h - 5]) P.stroke([[0, y], [4.4, y]], col, w);
  }
}, { lw: 0 });
// a board of pale wood for cut words, w by h about its middle
export const boardPiece = (id, w, h, o = {}) => piece(`wl:board${id}`, [-w / 2 - 8, -h / 2 - 8, w / 2 + 8, h / 2 + 8], (P) => {
  const [a, b] = [w / 2, h / 2];
  const L = [[-a, -b + 4], [-a + 4, -b], [-a * 0.3, -b - 1.4], [a * 0.4, -b + 0.4], [a - 4, -b - 0.6], [a, -b + 4], [a + 1, 0], [a - 0.4, b - 4], [a - 5, b], [a * 0.2, b + 1], [-a * 0.5, b - 0.4], [-a + 4, b + 0.6], [-a - 0.6, b - 4], [-a - 1, 0]];
  P.detail(poly(cr(L.map(([x, y]) => [x + 1, y + 4]), true, 4)), 'rgba(16,8,20,0.4)', { blur: 2.6 });
  const s = poly(cr(L, true, 4));
  inked(P, s, lin(0, -b, 0, b, [[0, '#ffe2b8'], [1, '#d09a6c']]), '#4c2e2a', 1.8);
  P.detail(s, 'rgba(0,0,0,0)', { clip: s, stroke: 'rgba(150,92,62,0.5)', slw: 5 });
  const n = Math.max(2, Math.round(h / 11));
  for (let k = 0; k < n; k++) {
    const y = -b + (h * (k + 0.5)) / n + 2;
    P.stroke(cr([[-a, y], [-a * 0.3, y + 1.4], [a * 0.3, y - 1], [a, y + 0.6]], false, 5), 'rgba(140,84,54,0.22)', 1.1, { clip: s });
  }
  for (const x of o.pegs ?? []) inked(P, ell(x, -b + 5, 1.9, 1.9), '#a8704c', '#4c2e2a', 1);
}, { lw: 0 });
export const signPostPiece = () => piece('wl:signpost', [-20, -60, 20, 4], (P) => {
  P.detail(ell(0, 0, 16, 2.6), 'rgba(16,8,20,0.45)', { blur: 1.6 });
  plank(P, -4, -56, 4, 1, LOG, 55, { r: 1, knots: 0 });
  for (const s of [-1, 1]) inked(P, rnd([[0, -5], [s * 15, -1.6], [s * 15, 2], [0, 2]], 1.4), lin(0, -5, 0, 2, [[0, LOG[0]], [1, LOG[2]]]), LOG[4], 1.4);
}, { lw: 0 });
// her star chart: night-blue cloth on two rods, her own constellations (their stars lit live)
export const CONST = [
  // an owl's face
  { at: [-22, -7], pts: [[-12, -9], [-7, -5], [7, -5], [12, -9], [11, 4], [0, 12], [-11, 4], [-12, -9]], more: [[-5, 0], [5, 0]] },
  // a bell
  { at: [20, -12], pts: [[-9, 8], [-6, -2], [0, -9], [6, -2], [9, 8], [-9, 8]], more: [[0, 12]] },
  // a nightcap
  { at: [8, 19], pts: [[-15, 7], [-9, -5], [6, -8], [14, 1], [8, 7], [-15, 7]], more: [[17, 6]] },
];
export const chartPiece = () => piece('wl:chart', [-52, -50, 52, 52], (P) => {
  P.detail(poly([[-42, -34], [44, -34], [44, 44], [-42, 44]]), 'rgba(16,8,20,0.45)', { blur: 4 });
  const s = poly(cr([[-42, -38], [0, -37], [42, -38], [41, 0], [42, 38], [0, 39], [-42, 38], [-41, 0]], true, 4));
  inked(P, s, lin(0, -38, 0, 38, [[0, '#4a4896'], [1, '#2c2a60']]), '#1c1838', 1.6);
  P.detail(s, 'rgba(0,0,0,0)', { clip: s, stroke: 'rgba(232,206,140,0.75)', slw: 3 });
  for (let i = 0; i < 34; i++) P.detail(ell(-38 + 76 * hash(i * 3.9), -32 + 64 * hash(i * 6.1), 0.7, 0.7), 'rgba(220,216,255,0.55)', { clip: s });
  for (const C of CONST) P.stroke(C.pts.map(([x, y]) => [x + C.at[0], y + C.at[1]]), 'rgba(196,190,255,0.6)', 1, { dash: [2.4, 2] });
  for (const y of [-40, 40]) {
    inked(P, P0(-47, y - 3, 94, 6, 2.6), lin(0, y - 3, 0, y + 3, [[0, LOG[0]], [1, LOG[2]]]), LOG[4], 1.4);
    for (const x of [-48, 48]) inked(P, ell(x, y, 3, 4), BRASS[2], BRASS[4], 1.3);
  }
}, { lw: 0 });

// ---------- The owl clock ----------
export const clockPiece = () => piece('wl:clock', [-42, -56, 42, 60], (P) => {
  const body = poly(cr([[-27, -40], [-20, -38], [0, -42], [20, -38], [27, -40], [30, -20], [34, 6], [30, 32], [16, 46], [0, 49], [-16, 46], [-30, 32], [-34, 6], [-30, -20]], true, 6));
  P.detail(poly(cr([[-28, -34], [28, -34], [36, 12], [18, 54], [-18, 54], [-34, 12]], true, 6)), 'rgba(16,8,20,0.45)', { blur: 4 });
  // (two tufts for ears)
  for (const s of [-1, 1]) inked(P, poly(cr([[s * 14, -38], [s * 22, -50], [s * 30, -51], [s * 31, -42], [s * 26, -30]], true, 5)), lin(0, -51, 0, -32, [[0, '#d8a074'], [1, '#96644c']]), LOG[4], 1.7);
  inked(P, body, lin(-30, -30, 30, 40, [[0, '#dca678'], [0.5, '#ae7756'], [1, '#774c40']]), LOG[4], 2);
  for (const y of [-10, 4, 18, 32]) for (const s of [-1, 1]) P.stroke(cr([[s * 34, y - 4], [s * 29, y + 2], [s * 26, y - 3]], false, 4), 'rgba(70,40,36,0.6)', 1.4, { clip: body });
  // the face round its eyes
  for (const s of [-1, 1]) inked(P, ell(s * 11.4, -24, 12, 12), '#f4d8b0', '#5a3630', 1.6);
  // the dial: eight faces of the moon
  inked(P, ell(0, 15, 24, 24), lin(-20, -5, 20, 38, [[0, BRASS[1]], [1, BRASS[3]]]), BRASS[4], 1.6);
  inked(P, ell(0, 15, 20.4, 20.4), rad(-5, 8, 28, [[0, '#4c4a98'], [1, '#2a2860']]), BRASS[4], 1.2);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const [x, y] = [Math.cos(a) * 14.6, 15 + Math.sin(a) * 14.6];
    const disc = ell(x, y, 3.6, 3.6);
    P.detail(disc, '#fff4d8', { stroke: '#fff4d8', slw: 0.8 });
    // (the dark coming across it and going off again)
    if (i) P.detail(ell(x + (i - 4) * 1.75, y, 3.7, 3.7), '#37346e', { clip: disc });
  }
  inked(P, poly(cr([[-3.4, -18], [3.4, -18], [2.4, -12], [0, -8.6], [-2.4, -12]], true, 4)), lin(0, -18, 0, -9, [[0, BRASS[1]], [1, BRASS[3]]]), BRASS[4], 1.4);
}, { lw: 0 });
export const clockEyePiece = (shut) => piece(`wl:clockeye${shut}`, [-10, -10, 10, 10], (P) => {
  if (shut) P.stroke(cr([[-6, -1], [-3, 2], [0, 3], [3, 2], [6, -1]], false, 4), '#3a2226', 2);
  else inked(P, ell(0, 0, 7.4, 7.4), '#fffdf2', '#5a3630', 1.3);
}, { lw: 0 });
export const pendulumPiece = () => piece('wl:pendulum', [-8, -2, 8, 38], (P) => {
  P.stroke([[0, 0], [0, 26]], BRASS[4], 3.4);
  P.stroke([[0, 0], [0, 26]], BRASS[1], 1.4);
  inked(P, ell(0, 29, 6.4, 6.4), rad(-2, 27, 9, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[3]]]), BRASS[4], 1.5);
  moon(P, 0.6, 29, 3.4, BRASS[4], BRASS[4], 0.4);
}, { lw: 0 });

// ---------- The bell ----------
export const yokePiece = () => piece('wl:yoke', [-34, -14, 34, 14], (P) => {
  for (const s of [-1, 1]) inked(P, P0(s * 22 - 5, -12, 10, 24, 2), lin(s * 22 - 5, 0, s * 22 + 5, 0, [[0, '#8f8ca4'], [1, '#55526a']]), '#2a2634', 1.5);
  inked(P, P0(-26, 2, 52, 6, 2.6), lin(0, 2, 0, 8, [[0, '#aaa6bc'], [1, '#5c5970']]), '#2a2634', 1.5);
}, { lw: 0 });
// (hung from 0,0)
export const bellPiece = () => piece('wl:bell', [-42, -8, 42, 82], (P) => {
  const eye = cr([[-7, 10], [-7, 0], [0, -4], [7, 0], [7, 10]], false, 5);
  P.stroke(eye, BRASS[4], 6);
  P.stroke(eye, BRASS[2], 3);
  // the clapper, then the bell over it
  inked(P, ell(0, 70, 6.4, 6.4), rad(-2, 68, 9, [[0, BRASS[2]], [1, '#7a5024']]), BRASS[4], 1.6);
  const b = poly(cr([[-34, 64], [-29, 54], [-25, 36], [-21, 20], [-12, 10], [0, 8], [12, 10], [21, 20], [25, 36], [29, 54], [34, 64], [30, 68], [0, 69.6], [-30, 68]], true, 6));
  inked(P, b, lin(-32, 0, 32, 0, [[0, BRASS[3]], [0.24, BRASS[1]], [0.4, BRASS[0]], [0.58, BRASS[2]], [1, '#8a5a26']]), BRASS[4], 2);
  for (const [y, w] of [[60, 31], [24, 21]]) {
    P.stroke(cr([[-w, y - 2], [0, y + 1], [w, y - 2]], false, 5), 'rgba(106,67,32,0.65)', 2.4, { clip: b });
    P.stroke(cr([[-w, y + 0.4], [0, y + 3.4], [w, y + 0.4]], false, 5), 'rgba(255,246,208,0.6)', 1.3, { clip: b });
  }
  P.stroke(cr([[-14, 16], [-19, 34], [-23, 54]], false, 5), 'rgba(255,255,255,0.6)', 3.4, { clip: b });
  moon(P, 3, 42, 9, BRASS[0], BRASS[4], 1.4);
}, { lw: 0 });

// the arm on its yoke that the rope hangs from, 40 out
export const leverPiece = () => piece('wl:lever', [-10, -8, 48, 8], (P) => {
  inked(P, P0(-6, -2.4, 46, 4.8, 2), lin(0, -2.4, 0, 2.4, [[0, '#aaa6bc'], [1, '#5c5970']]), '#2a2634', 1.5);
  for (const [c, w] of [['#2a2634', 4.4], ['#aaa6bc', 2]]) P.detail(ell(40, 0.6, 3.4, 3.4), 'rgba(0,0,0,0)', { stroke: c, slw: w });
}, { lw: 0 });

// ---------- Her desk ----------
export const deskPiece = (w) => piece(`wl:desk${w}`, [-12, -8, w + 12, 84], (P) => {
  // what she keeps under it: spare candles in a crate, a footstool
  P.detail(ell(w / 2, 78, w / 2, 3.4), 'rgba(16,8,20,0.5)', { blur: 2 });
  for (const [k, x] of [39, 47, 55, 63].entries()) inked(P, P0(x - 3, 40 + (k % 2) * 4, 6, 26, 1.6), lin(x - 3, 0, x + 3, 0, [[0, CREAM[0]], [1, CREAM[2]]]), CREAM[3], 1.2);
  for (const [k, y] of [54, 65].entries()) plank(P, 32, y, 70, y + 11, LOG, 60 + k, { r: 1.4, knots: 0 });
  for (const x of [33, 64]) plank(P, x, 52, x + 5, 78, LOG, x, { r: 1.2, knots: 0 });
  plank(P, 80, 62, 112, 67, LOG, 9, { r: 1.6, knots: 0 });
  for (const x of [84, 103]) plank(P, x, 67, x + 5, 78, LOG, x, { r: 1, knots: 0 });
  cushion(P, 96, 63, 30, 8, ['#9a8ee0', '#6258ac'], NIGHT[4]);
  for (const x of [8, w - 17]) plank(P, x, 9, x + 9, 79, ['#e0ac80', '#b07a58', '#7a5244', '#583a36', '#2c1c22'], x + 3, { r: 1.6, w: 1.7, knots: 0 });
  // its drawer, with a crescent for a handle
  plank(P, 17, 10, w - 17, 25, ['#c08c68', '#9a6a50', '#6e4a40', '#4e3432', '#2c1c22'], 71, { r: 1.4, knots: 0 });
  P.detail(P0(w / 2 - 25, 13, 50, 10, 1.4), 'rgba(0,0,0,0)', { stroke: 'rgba(44,28,34,0.7)', slw: 1.4 });
  moon(P, w / 2 + 1, 18, 3.8);
  plank(P, -7, -1, w + 7, 11, ['#f4c698', '#c08a64', '#85594a', '#5c3e38', '#2c1c22'], 73, { r: 3, w: 1.8, knots: 1 });
  P.stroke([[-3, 1.2], [w + 3, 1.2]], 'rgba(255,244,226,0.7)', 1.6);
}, { lw: 0 });
// on it, from its left end: two mugs (one for a visitor), the log, her ink and quill
export const deskThingsPiece = () => piece('wl:deskthings', [0, -24, 108, 3], (P) => {
  mug(P, 11, 0, 5.4, [CREAM[0], '#e4dcf4'], '#5a4c74');
  moon(P, 11, -5.6, 2.6, NIGHT[2], NIGHT[2], 0.5);
  mug(P, 28, 0, 5.4, ['#b4acec', '#8880d0'], NIGHT[4]);
  inked(P, rnd([[42, 0], [44, -3], [86, -3], [88, 0]], 1), '#8a4a44', '#42202a', 1.3);
  for (const s of [-1, 1]) {
    const p = poly(cr([[65, -3], [65 + s * 5, -6.4], [65 + s * 14, -6.8], [65 + s * 21, -4.6], [65 + s * 21, -2.4], [65 + s * 10, -3]], true, 4));
    inked(P, p, lin(0, -7, 0, -2, [[0, '#fffaea'], [1, '#e4d0ac']]), '#6e4e3c', 1.2);
  }
  // (one line written, and no more)
  P.stroke([[71, -5.6], [80, -5.4]], NIGHT[3], 1);
  inked(P, rnd([[95, 0], [95.6, -7], [98, -9], [103, -9], [105.4, -7], [106, 0]], 1.4), lin(95, 0, 106, 0, [[0, '#7a72c4'], [1, '#3c3678']]), NIGHT[4], 1.3);
}, { lw: 0 });
export const pagePiece = () => piece('wl:page', [-1, -9, 23, 2], (P) => {
  inked(P, poly(cr([[0, 0], [5, -3.4], [14, -3.8], [21, -1.6], [21, 0.4], [10, 0]], true, 4)), '#fffdf0', '#6e4e3c', 1.1);
}, { lw: 0 });
export const quillPiece = () => piece('wl:quill', [-10, -32, 14, 5], (P) => feather(P, 0, 2, 30, Math.PI + 0.32), { lw: 0 });
// the hourglass about its own middle (its sand is live)
export const glassPath = () => poly(cr([[-6, -11], [6, -11], [5, -5], [1, 0], [5, 5], [6, 11], [-6, 11], [-5, 5], [-1, 0], [-5, -5]], true, 4));
export const hourglassPiece = (front) => piece(`wl:hourglass${front}`, [-11, -17, 11, 17], (P) => {
  if (!front) {
    P.detail(glassPath(), 'rgba(214,220,255,0.5)');
    return;
  }
  P.detail(glassPath(), 'rgba(255,255,255,0.1)', { stroke: '#5c5a8c', slw: 1.3 });
  P.stroke([[-3.4, -9], [-3, -6]], '#ffffff', 1.4);
  for (const y of [-14.5, 11]) inked(P, P0(-9, y, 18, 3.6, 1.2), LOG[1], LOG[4], 1.3);
  for (const x of [-7.6, 7.6]) for (const [c, w] of [[LOG[4], 2.6], [LOG[0], 1.1]]) P.stroke([[x, -11], [x, 11]], c, w);
}, { lw: 0 });

// ---------- The lantern posts ----------
export const lampPostPiece = () => piece('wl:lamppost', [-24, -156, 42, 8], (P) => {
  // (the lantern's hook comes out 28 to the right, 126 up: world/nightquill.js sets its pools of light there)
  P.detail(ell(0, 1, 20, 3), 'rgba(16,8,20,0.5)', { blur: 2 });
  const C = ['#e0ac84', '#ac7858', '#7a5244', '#563a38', '#2c1c22'];
  for (const s of [-1, 1]) woodLimb(P, [[0, -18], [s * 5, -6], [s * 13, 0], [s * 19, 2]], (u) => 9 - 4 * u, { C, seed: 70 + s, lines: 1 });
  woodLimb(P, [[0, 2], [1, -40], [-1, -84], [0, -118], [6, -136], [19, -142], [29, -136], [28.6, -128]], (u) => 10 - 4.4 * u, { C, seed: 74, lines: 3 });
  for (const y of [-34, -96]) {
    inked(P, P0(-6.4, y - 4, 12.8, 8, 2), lin(0, y - 4, 0, y + 4, [[0, BRASS[1]], [1, BRASS[3]]]), BRASS[4], 1.4);
    P.detail(ell(0, y, 1.2, 1.2), BRASS[4]);
  }
  inked(P, ell(0, -66, 7.6, 7.6), '#3c3678', NIGHT[4], 1.5);
  moon(P, 0.8, -66, 4.8, BRASS[1], BRASS[4], 0.9);
}, { lw: 0 });
export const lanternPiece = (lit) => piece(`wl:lantern${lit}`, [-16, -32, 16, 20], (P) => {
  for (const [c, w] of [[BRASS[4], 3.4], [BRASS[2], 1.6]]) P.detail(ell(0, -23, 3.6, 4.4), 'rgba(0,0,0,0)', { stroke: c, slw: w });
  const g = rnd([[-9, -13], [9, -13], [7.6, 12], [-7.6, 12]], 1.6);
  P.detail(g, lit ? rad(0, 0, 17, [[0, '#fffbe4'], [0.5, '#ffdc84'], [1, '#e89a3c']]) : lin(0, -13, 0, 12, [[0, '#8a88c4'], [1, '#4e4a84']]), { stroke: BRASS[4], slw: 1.6 });
  if (!lit) {
    inked(P, P0(-3, 1, 6, 11, 1.2), lin(-3, 0, 3, 0, [[0, CREAM[0]], [1, CREAM[2]]]), CREAM[3], 1.1);
    P.stroke([[0, 1], [0.6, -1.6]], '#3a2a30', 1.3);
  } else {
    P.detail(poly(cr([[0, -8], [3.4, -1], [2.4, 4.4], [0, 5.6], [-2.4, 4.4], [-3.4, -1]], true, 5)), '#ffa83a');
    P.detail(poly(cr([[0, -3], [1.8, 1], [0, 4.6], [-1.8, 1]], true, 5)), '#fffbe0');
  }
  P.stroke([[-6.4, -10], [-5.6, 9]], rgba('#ffffff', lit ? 0.8 : 0.45), 1.8, { clip: g });
  for (const s of [-1, 1]) P.stroke([[s * 8.6, -13], [s * 7.4, 12]], BRASS[3], 1.8);
  inked(P, poly(cr([[-12, -12], [-8, -18], [0, -20.6], [8, -18], [12, -12], [0, -10.6]], true, 4)), lin(-12, 0, 12, 0, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), BRASS[4], 1.5);
  inked(P, P0(-10, 11, 20, 4.6, 1.6), lin(-10, 0, 10, 0, [[0, BRASS[1]], [1, BRASS[3]]]), BRASS[4], 1.4);
}, { lw: 0 });
export const chainPiece = () => piece('wl:chain', [-4, -1, 4, 18], (P) => {
  for (const [w, c] of [[3.2, BRASS[4]], [1.4, BRASS[1]]]) for (let k = 0; k < 3; k++) P.detail(ell(0, 3.4 + k * 5, k % 2 ? 1 : 2.2, 3), 'rgba(0,0,0,0)', { stroke: c, slw: w });
}, { lw: 0 });

// ---------- On the floor ----------
// her charts rolled up in a tub (each roll its own piece, so it can lean)
export const tubPiece = () => piece('wl:tub', [-28, -38, 28, 5], (P) => {
  P.detail(ell(0, 0, 24, 3), 'rgba(16,8,20,0.5)', { blur: 2 });
  const b = poly(cr([[-18, -33], [0, -31], [18, -33], [21, -16], [18, 0], [0, 2], [-18, 0], [-21, -16]], true, 5));
  inked(P, b, lin(-20, 0, 20, 0, [[0, '#d8a47c'], [0.4, '#b07c5a'], [1, '#6e4840']]), LOG[4], 1.8);
  for (const x of [-11, -3.6, 4, 11.6]) P.stroke(cr([[x * 0.94, -33], [x * 1.12, -16], [x * 0.94, 2]], false, 4), 'rgba(60,34,34,0.6)', 1.4, { clip: b });
  for (const y of [-25, -7]) for (const [c, w] of [['#2a2634', 5.6], ['#8f8ca4', 2.8]]) P.stroke(cr([[-22, y - 1], [0, y + 1.6], [22, y - 1]], false, 5), c, w, { clip: b });
}, { lw: 0 });
export const rollPiece = (v) => piece(`wl:roll${v}`, [-8, -46, 8, 2], (P) => {
  const h = [38, 32, 42, 30][v];
  const c = [['#fff6e0', '#d8bc90'], ['#a09ae4', '#5e58a8'], ['#fff6e0', '#d8bc90'], ['#f0c0b0', '#b87a78']][v];
  inked(P, P0(-4.6, -h, 9.2, h, 1.2), lin(-5, 0, 5, 0, [[0, c[0]], [1, c[1]]]), '#4c3034', 1.4);
  inked(P, ell(0, -h, 4.6, 2), c[0], '#4c3034', 1.2);
  P.stroke(cr([[-1.8, -h + 0.2], [0, -h - 0.8], [1.8, -h + 0.2], [0.4, -h + 0.8]], false, 4), '#4c3034', 0.9);
  P.stroke([[-4.6, -h * 0.66], [4.6, -h * 0.66]], '#c85a6a', 2.4);
}, { lw: 0 });
// a rug of plaited rags, round and round, seen along the floor
export const rugPiece = () => piece('wl:rug', [-RUG.w / 2 - 8, -4, RUG.w / 2 + 8, 34], (P) => {
  const [a, b, cy] = [RUG.w / 2, 13, 14.4];
  P.detail(ell(0, cy + 3, a + 2, b + 1), 'rgba(16,8,20,0.5)', { blur: 2 });
  const C = ['#5a52a4', '#a884c8', '#e8d4bc', '#7a72c4', '#c88a9c', '#4c4690', '#e8d4bc', '#9a8ee0'];
  const n = 8;
  for (const s of [-1, 1]) for (const d of [-5, 0, 5]) {
    P.stroke([[s * (a - 6), cy + d], [s * (a + 5), cy + d * 1.3]], '#2a1e40', 3.4);
    P.stroke([[s * (a - 6), cy + d], [s * (a + 4.6), cy + d * 1.3]], '#e8d4bc', 1.7);
  }
  for (let k = 0; k < n; k++) {
    const [ra, rb] = [a * (1 - k / n), b * (1 - k / n)];
    const ring = ell(0, cy, ra, rb);
    inked(P, ring, C[k], k ? 'rgba(42,30,64,0.55)' : '#2a1e40', k ? 1.1 : 1.8);
    // (the plait's stitches)
    const m = Math.round(ra / 2.5);
    const q = 1 - 1 / (n - k);
    for (let i = 0; i < m && k < n - 1; i++) {
      const t = (i / m) * TAU + k;
      P.stroke([[Math.cos(t) * ra, cy + Math.sin(t) * rb], [Math.cos(t + 2.6 / m) * ra * q, cy + Math.sin(t + 2.6 / m) * rb * q]], 'rgba(34,24,56,0.28)', 1, { clip: ring });
    }
  }
}, { lw: 0 });
