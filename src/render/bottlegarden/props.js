// What the garden left in the bottle, and what it's hiding behind outside it. Each piece stands on y 0, its middle at x 0,
// and is painted once; what moves about it (a head that turns, a wig that slips) is a piece of its own.
import { pc, poly, ell, lin, rad, rgba, mixHex, cr, ribbon, rnd, soft, bar, limb, leafAt, cloudHeap, lerp, CLOUD, GREEN, LEAFY, EARTH, TWIG, CLAY, PAPER, INKGREEN, CORAL, BUTTER, LILAC, ROSE, MILK, TAU } from './paint.js';
import { vineWord } from './letters.js';

const pot = (P, x, w, h, [hi, mid, lo] = CLAY) => {
  const t = w / 2;
  P.add(soft([[x - t + 2, -h + 5], [x + t - 2, -h + 5], [x + t - w * 0.17, 1], [x + w * 0.1, 3], [x - w * 0.1, 3], [x - t + w * 0.17, 1]], 3), lin(x - t, 0, x + t, 0, [[0, hi], [0.45, mid], [1, lo]]), true, { lw: 1.7 });
  P.add(soft([[x - t, -h], [x, -h - 1], [x + t, -h], [x + t, -h + 6], [x, -h + 7.4], [x - t, -h + 6]], 3), lin(x - t, 0, x + t, 0, [[0, mixHex(hi, '#ffffff', 0.25)], [0.5, mid], [1, lo]]), true, { lw: 1.6 });
  P.detail(poly(ribbon([[x - t + 5, -h + 9], [x - t + 6.4, -h * 0.5], [x - t + 8.4, -3]], () => 2.2, { n: 5 })), 'rgba(255,244,226,0.5)');
};
const post = (P, x, y0, y1, w = 5) => P.add(limb([[x, y1], [x + 0.7, (y0 + y1) / 2], [x, y0]], w, w * 0.85), lin(x - w / 2, 0, x + w / 2, 0, [[0, TWIG[0]], [0.5, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.6 });
const crumbs = (P, x0, x1, n, seed) => {
  for (let i = 0; i < n; i++) P.detail(ell(lerp(x0, x1, rnd(seed + i * 3.1)), -0.6 - 1.2 * rnd(seed + i), 1.4 + 1.8 * rnd(seed + i * 7), 1.2 + rnd(seed + i * 5)), i % 2 ? EARTH[0] : EARTH[1]);
};
const heap = (P, pts, seed) => {
  const p = poly(cr(pts, true, 5));
  P.add(p, lin(0, -16, 0, 4, [[0, EARTH[0]], [0.5, EARTH[1]], [1, EARTH[2]]]), true, { lw: 1.6 });
  for (let i = 0; i < 12; i++) P.detail(ell(lerp(pts[0][0], pts[Math.floor(pts.length / 2)][0], rnd(seed + i)), -10 * rnd(seed + i * 3), 1.6 + 1.4 * rnd(i), 1.1), rgba(i % 2 ? '#ecc9b0' : EARTH[3], 0.5), { clip: p });
};

// ---------- flowers: what comes out when the cover is blown ----------
// three sorts in five colours, seen from the side a little; the stem is drawn where it's used
export function flowerPiece(sort, i, tones) {
  return pc(`flower:${sort}:${i}`, [-14, -15, 14, 12], (P) => {
    const [hi, mid, lo] = tones;
    if (sort === 0) {
      for (const back of [true, false]) for (let k = 0; k < 11; k++) {
        const a = (k / 11) * TAU + (back ? 0.28 : 0);
        const l = back ? 11.4 : 10;
        leafAt(P, Math.cos(a) * 2, Math.sin(a) * 1.4, Math.atan2(Math.sin(a) * 0.8, Math.cos(a)), l * (0.86 + 0.14 * Math.abs(Math.cos(a))), 5, back ? [mid, lo, lo] : [hi, hi, mid], back);
      }
      P.add(ell(0, -0.4, 4.4, 3.6), rad(-1, -1.6, 5.4, [[0, '#fff0a8'], [0.5, BUTTER[1]], [1, BUTTER[2]]]), true, { lw: 1.2 });
    } else if (sort === 1) {
      // a tulip
      for (const [x, a, w, c] of [[-4.4, -1.9, 9, 1], [4.4, -1.24, 9, 1]]) leafAt(P, x * 0.4, 8, a, 20, w, [mid, mid, lo]);
      P.add(poly(cr([[-6.4, 1], [-7, -6], [-3.6, -12], [0, -6.4], [3.6, -12], [7, -6], [6.4, 1], [3, 7], [-3, 7]], true, 5)), lin(-7, -8, 7, 6, [[0, hi], [0.5, mid], [1, lo]]), true, { lw: 1.6 });
      P.detail(poly(ribbon([[-3.6, -7], [-4.2, 0], [-1.6, 5]], (u) => 2.2 - 1.6 * u, { n: 5 })), 'rgba(255,255,255,0.5)');
    } else {
      // a round one, all petals
      for (const [r, n, c, o] of [[9.4, 8, [mid, lo, lo], 0], [6.6, 7, [hi, mid, lo], 0.4], [3.8, 5, [hi, hi, mid], 0.9]]) {
        for (let k = 0; k < n; k++) {
          const a = (k / n) * TAU + o;
          P.add(ell(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.54, r * 0.52, r * 0.46), lin(0, -r, 0, r, [[0, c[0]], [0.6, c[1]], [1, c[2]]]), r > 9, { lw: 1.5 });
        }
      }
      P.detail(ell(0, 0, 1.8, 1.5), lo);
    }
  });
}
// a bud, shut tight and looking innocent
export function budPiece(i, tones) {
  return pc(`bud:${i}`, [-5, -9, 5, 4], (P) => {
    P.add(poly(cr([[-2.6, 0], [-3, -4], [0, -8], [3, -4], [2.6, 0], [0, 1.4]], true, 5)), lin(-3, 0, 3, 0, [[0, tones[0]], [1, tones[1]]]), true, { lw: 1.4 });
    for (const a of [-2.1, -1.04, -1.57]) leafAt(P, 0, 2, a, 6.6, 3.6, [GREEN[0], GREEN[1], GREEN[2]], a === -1.57);
  });
}

// ---------- left in the bottle ----------
// the decoy: a broom stood on its head in a pot, painted green in a hurry
export function decoyPiece() {
  return pc('decoy', [-46, -96, 46, 6], (P) => {
    P.add(limb([[1, -12], [0, -36], [-1, -50]], 4.6, 4.4), lin(-2, 0, 3, 0, [[0, TWIG[0]], [1, TWIG[2]]]), true, { lw: 1.6 });
    // the bristles: one brush of them, spread, the paint gone on from the left
    const n = 13;
    for (let i = 0; i < n; i++) {
      const k = (i * 5) % n;
      const v = k / (n - 1);
      const a = -Math.PI / 2 + (v - 0.5) * 1.5;
      const l = 33 + 6 * rnd(k * 3.1);
      const root = [-1 + (v - 0.5) * 13, -48];
      const bent = [root[0] + Math.cos(a) * l * 0.5, root[1] + Math.sin(a) * l * 0.5];
      const tip = [root[0] + Math.cos(a + (v - 0.5) * 0.3) * l, root[1] + Math.sin(a + (v - 0.5) * 0.3) * l];
      const bare = v > 0.72 || k === 4;
      P.add(limb([root, bent, tip], 6.4, 3.8), lin(root[0], root[1], tip[0], tip[1], bare ? [[0, GREEN[2]], [0.42, GREEN[1]], [0.5, BUTTER[0]], [1, '#eccb8a']] : [[0, GREEN[3]], [0.5, GREEN[2]], [1, GREEN[1]]]), true, { lw: 1.6 });
      P.stroke([[root[0], root[1] - 4], bent, tip].map(([x, y]) => [x - 0.9, y]), bare ? 'rgba(255,252,226,0.6)' : rgba(GREEN[0], 0.6), 0.9);
    }
    P.add(soft([[-9, -52], [0, -54], [8, -52], [7, -43], [0, -41.6], [-8, -43]], 3), lin(-9, 0, 8, 0, [[0, CORAL[0]], [0.5, CORAL[1]], [1, CORAL[2]]]), true, { lw: 1.6 });
    P.stroke([[-8, -47.6], [0, -46.4], [7.4, -47.6]], 'rgba(255,240,230,0.7)', 1);
    // what ran
    for (const [x, y, l] of [[-12, -64, 12], [5, -58, 9], [-3, -40, 10]]) P.detail(poly(cr([[x - 1.3, y], [x - 1, y + l * 0.6], [x - 1.9, y + l], [x, y + l + 2], [x + 1.9, y + l], [x + 1, y + l * 0.6], [x + 1.3, y]], true, 4)), GREEN[2]);
    pot(P, 0, 34, 21);
    P.detail(ell(8, -9, 3.6, 2.2), GREEN[1]);
    P.detail(ell(-9, -15, 2, 3), GREEN[1]);
  });
}
// the card on it
export function decoyCardPiece() {
  return pc('decoycard', [-32, -2, 32, 34], (P) => {
    P.add(soft([[-29, 6], [-10, 4], [12, 5], [29, 4], [30, 18], [28, 30], [4, 31], [-28, 30], [-30, 18]], 4), lin(0, 4, 0, 31, [[0, PAPER[0]], [1, PAPER[1]]]), true, { lw: 1.6 });
    vineWord(P, 'STILL HERE', 0, 22.4, 11, { max: 52, leaf: 0, thick: 0.21 });
    P.detail(ell(-25, 8.6, 1.2, 1.2), EARTH[1]);
    P.detail(ell(25, 8, 1.2, 1.2), EARTH[1]);
  });
}
// an empty hole, and the stake that says who was in it
export function holePiece(w = 28) {
  return pc(`hole:${w}`, [-w / 2 - 9, -11, w / 2 + 9, 8], (P) => {
    const r = w / 2;
    P.add(poly(cr([[-r - 6, 2], [-r - 1, -6], [-r + 6, -7.4], [0, -5], [r - 5, -8], [r + 2, -5], [r + 6, 2], [0, 5]], true, 5)), lin(0, -8, 0, 4, [[0, EARTH[0]], [1, EARTH[1]]]), true, { lw: 1.6 });
    const dark = ell(0, -1.2, r - 2, 3.4);
    P.add(dark, lin(0, -5, 0, 3, [[0, '#6c5060'], [1, EARTH[3]]]), true, { lw: 1.2 });
    P.detail(poly(ribbon([[-r + 2, -2.4], [0, -4.6], [r - 2, -2.4]], () => 1.2, { n: 5 })), 'rgba(255,226,206,0.35)');
  });
}
export function stakePiece(i) {
  return pc(`stake:${i}`, [-13, -38, 13, 8], (P) => {
    P.add(soft([[-2.4, -20], [2.4, -20], [1.6, 0], [0, 6], [-1.6, 0]], 3), lin(-2, 0, 2, 0, [[0, '#ffffff'], [1, '#d4d2e6']]), true, { lw: 1.5 });
    P.add(soft([[-10, -34], [0, -36], [10, -34], [11, -24], [9, -17], [0, -15.6], [-9, -17], [-11, -24]], 4), lin(0, -36, 0, -16, [[0, '#ffffff'], [1, '#ece9f6']]), true, { lw: 1.6 });
    const c = [CORAL, LILAC, BUTTER][i % 3];
    P.detail(limb([[0, -18.4], [0.4, -23], [0, -27]], 1.5, 1.2), INKGREEN[0]);
    for (let k = 0; k < 5; k++) P.detail(ell(Math.cos(k * 1.257 - 1.57) * 3, -29 + Math.sin(k * 1.257 - 1.57) * 2.6, 2.1, 1.8), c[1]);
    P.detail(ell(0, -29, 1.4, 1.3), c === BUTTER ? c[2] : BUTTER[0]);
  });
}
// the spoon that did it
export function spoonPiece() {
  return pc('spoon', [-12, -62, 12, 8], (P) => {
    P.add(poly(cr([[-2, 6], [-2.2, -18], [-2, -32], [-8, -42], [-8.6, -51], [-4, -58.6], [4, -58.6], [8.6, -51], [8, -42], [2, -32], [2.2, -18], [2, 6]], true, 6)), lin(-8, 0, 8, 0, [[0, '#ffffff'], [0.35, '#e4ebf6'], [0.75, '#b5c2dc'], [1, '#95a4c8']]), true, { lc: '#7c8cb4', lw: 1.8 });
    P.add(ell(0.4, -48.6, 5.6, 7.6), lin(-5, -56, 6, -42, [[0, '#a9b8d8'], [0.6, '#dbe4f2'], [1, '#ffffff']]), false);
    P.detail(soft([[-4.6, -44], [0, -42], [5, -45], [3, -40], [-2, -39.6]], 4), EARTH[1]);
  });
}
export function heapPiece() {
  return pc('heap', [-34, -22, 34, 6], (P) => {
    heap(P, [[-28, 2], [-18, -7], [-7, -15], [5, -17], [14, -9], [28, 2], [0, 4]], 7);
    crumbs(P, -32, 32, 3, 21);
  });
}

// ---------- in disguise ----------
// the hedge, clipped, its flowers shut in it
export const HEDGE = { w: 148, h: 46, at: [[-58, -30], [-38, -44], [-20, -22], [2, -40], [22, -26], [40, -45], [58, -28], [-50, -12], [8, -12], [46, -12], [-6, -50]] };
export function hedgePiece() {
  const { w, h } = HEDGE;
  return pc('hedge', [-w / 2 - 8, -h - 12, w / 2 + 8, 6], (P) => {
    const top = [];
    const r = w / 2;
    for (let i = 0; i <= 14; i++) top.push([-r + (w * i) / 14, -h + 2.6 * Math.sin(i * 2.4) - (i % 14 ? 2 : -7)]);
    const body = poly(cr([[-r - 1, 3], [-r - 4, -h * 0.5], ...top, [r + 4, -h * 0.5], [r + 1, 3]], true, 5));
    P.add(body, lin(0, -h, 0, 0, [[0, GREEN[1]], [0.5, GREEN[2]], [1, GREEN[3]]]), true, { lw: 2 });
    // leaves in masses, the light on its shoulders
    for (let k = 0; k < 86; k++) {
      const x = -r + w * rnd(k * 3.1);
      const y = -h + h * rnd(k * 5.7) ** 1.15;
      const up = 1 - (y + h) / h;
      leafAt(P, x, y + 2, -1.57 + (rnd(k) - 0.5) * 2.2, 7.5, 5, up > 0.62 ? [GREEN[0], GREEN[0], GREEN[1]] : up > 0.3 ? [GREEN[1], GREEN[1], GREEN[2]] : [GREEN[2], GREEN[3], GREEN[3]], false);
    }
    P.detail(poly([[-r - 8, -9], [r + 8, -9], [r + 8, 6], [-r - 8, 6]]), lin(0, -14, 0, 0, [[0, rgba(GREEN[4], 0)], [1, rgba(GREEN[4], 0.55)]]), { clip: body });
    for (let k = 0; k < 9; k++) {
      const x = -r + (w * k) / 8;
      P.detail(limb([[x, 2], [x + 1, -4], [x + 2.4 * (rnd(k) - 0.5) * 2, -8]], 2.4, 0.4), GREEN[1]);
    }
  });
}
// a piece of its disguise: cloud, with the pegs that hold it on
export function coatPiece(i) {
  const w = [62, 54, 58][i];
  return pc(`coat:${i}`, [-w / 2 - 14, -24, w / 2 + 14, 26], (P) => {
    const n = 5;
    const puffs = [];
    for (let k = 0; k < n; k++) puffs.push([-w / 2 + (w * k) / (n - 1), 2 + 4 * Math.sin(k * 2.2 + i), 11 + 4 * rnd(i * 9 + k)]);
    for (let k = 0; k < 4; k++) puffs.push([-w / 2 + 8 + (w * 0.86 * k) / 3, 10 + 5 * rnd(k + i), 9]);
    cloudHeap(P, puffs, null, { dark: 0.26 });
    for (const x of [-w * 0.36, w * 0.36]) {
      P.add(soft([[x - 2.6, -14], [x + 2.6, -14], [x + 2.2, -2], [x + 0.6, -5], [x - 0.6, -5], [x - 2.2, -2]], 2), lin(x - 3, 0, x + 3, 0, [[0, BUTTER[0]], [1, BUTTER[2]]]), true, { lw: 1.4 });
      P.detail(poly([[x - 2.8, -9], [x + 2.8, -9], [x + 2.8, -7.6], [x - 2.8, -7.6]]), '#9aa6c8');
    }
  });
}
// a sunflower's head: its petals, and its middle, which is what does the looking
export function sunPetalsPiece() {
  return pc('sunpetals', [-19, -19, 19, 19], (P) => {
    for (const [n, l, o, c] of [[15, 17, 0.2, [BUTTER[1], BUTTER[2], '#d88a42']], [15, 15.6, 0, BUTTER]]) for (let k = 0; k < n; k++) leafAt(P, 0, 0, (k / n) * TAU + o, l, 6.6, c, true);
  });
}
export function sunDiscPiece() {
  return pc('sundisc', [-11, -11, 11, 11], (P) => {
    P.add(ell(0, 0, 8.4, 8.4), rad(-2, -3, 11, [[0, '#c98a62'], [0.6, '#a0685a'], [1, '#7f5256']]), true, { lw: 1.6 });
    // (one soft brown cushion, its rim lit: never a field of seeds)
    P.detail(ell(0.8, 1.2, 4.6, 4.4), rgba('#7a4c50', 0.45), { blur: 2 });
    P.stroke(cr([[-6, 1], [-5.4, -3.2], [-1.6, -6]], false, 6), 'rgba(255,206,156,0.4)', 1.8);
  });
}
export function sunLeafPiece() {
  return pc('sunleaf', [-2, -10, 26, 10], (P) => leafAt(P, 0, 0, 0, 24, 15, GREEN.slice(1, 4)));
}
// a round tree and the wig it thinks nobody has noticed
export function treePiece(i) {
  const r = [27, 23][i];
  const h = [62, 50][i];
  return pc(`tree:${i}`, [-r - 8, -h - r - 8, r + 8, 8], (P) => {
    P.add(poly(ribbon([[0, 5], [i ? -1.5 : 1.8, -h * 0.4], [0, -h + 8]], (u) => 10 - 4 * Math.sin(u * 2.4), { n: 8 })), lin(-5, 0, 5, 0, [[0, TWIG[0]], [0.5, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.8 });
    for (const s of [-1, 1]) P.add(limb([[s * 2, 3], [s * 6, 0.6], [s * 11, 3]], 5, 2), s < 0 ? TWIG[0] : TWIG[2], true, { lw: 1.6 });
    const C = [];
    for (let k = 0; k < 10; k++) C.push([Math.cos(k * 0.628) * r * (0.95 + 0.1 * rnd(k + i * 7)), -h + Math.sin(k * 0.628) * r * (0.9 + 0.1 * rnd(k * 3 + i))]);
    const crown = poly(cr(C, true, 6));
    P.add(crown, rad(-r * 0.35, -h - r * 0.4, r * 1.7, [[0, GREEN[0]], [0.35, GREEN[1]], [0.75, GREEN[2]], [1, GREEN[3]]]), true, { lw: 2 });
    for (let k = 0; k < 44; k++) {
      const a = TAU * rnd(k * 3.3 + i);
      const q = r * 0.95 * Math.sqrt(rnd(k * 7.1 + i));
      const [x, y] = [Math.cos(a) * q, Math.sin(a) * q];
      const lit = -(x * 0.5 + y) / r;
      leafAt(P, x, -h + y, a + (rnd(k) - 0.5), 8, 5.4, lit > 0.35 ? [GREEN[0], GREEN[0], GREEN[1]] : lit > -0.3 ? [GREEN[1], GREEN[1], GREEN[2]] : [GREEN[2], GREEN[3], GREEN[3]], false);
    }
  });
}
export function wigPiece(i) {
  const r = [27, 23][i];
  return pc(`wig:${i}`, [-r - 14, -r * 1.15, r + 14, r * 0.75], (P) => {
    const puffs = [];
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (1 + k / 6);
      puffs.push([Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.62 + 4, r * (0.36 + 0.1 * rnd(k + i * 4))]);
    }
    puffs.push([-r * 1.02, r * 0.36, r * 0.28], [r * 1.02, r * 0.36, r * 0.28], [0, -r * 0.44, r * 0.5]);
    cloudHeap(P, puffs, null, { dark: 0.28 });
    // a parting, because it's a good one
    P.stroke(cr([[-r * 0.2, -r * 0.92], [-r * 0.26, -r * 0.6], [-r * 0.1, -r * 0.3]], false, 5), 'rgba(150,162,220,0.7)', 1.2);
  });
}
export const DANDS = [[-25, 25, 6.6], [-12, 41, 8.6], [2, 30, 7.4], [15, 47, 9], [27, 27, 6.4]];
export function fluffPiece(r) {
  return pc(`fluff:${r}`, [-r - 3, -r - 3, r + 3, r + 3], (P) => {
    P.add(ell(0, 0, r, r), rad(0, 0, r, [[0, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(250,250,255,0.8)'], [1, 'rgba(226,232,252,0.75)']]), true, { lc: '#b9c2ea', lw: 1 });
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * TAU;
      P.stroke([[0, 0], [Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]], 'rgba(176,186,226,0.6)', 0.5);
      P.detail(ell(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 1.2, 1.2), '#ffffff');
    }
    P.detail(ell(0, 0, 1.9, 1.9), TWIG[1]);
  });
}
export function clocksLeavesPiece() {
  return pc('clockleaves', [-34, -14, 34, 5], (P) => {
    for (const [x, a, l] of [[-26, -2.6, 14], [-22, -0.7, 13], [-8, -2.4, 15], [0, -0.6, 15], [14, -2.5, 13], [20, -0.5, 14], [6, -1.3, 10], [-15, -1.7, 10]]) leafAt(P, x, 2, a, l, 5.6, GREEN.slice(0, 3));
  });
}
// the potted plants that tiptoe: the plant, its pot, and the two roots it goes on
export function pottedPiece(i) {
  return pc(`potted:${i}`, [-22, -62, 22, 0], (P) => {
    if (i === 0) {
      // a fern with a lot of hair
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI / 2 + (((k * 4) % 9) / 8 - 0.5) * 2.3;
        const l = 27 + 6 * rnd(k);
        const line = [[0, -17], [Math.cos(a) * l * 0.55, -17 + Math.sin(a) * l * 0.75], [Math.cos(a) * l, -17 + Math.sin(a) * l * 0.62]];
        P.add(limb(line, 6, 1.4), k % 3 ? GREEN[2] : GREEN[1], true, { lw: 1.5 });
        P.stroke(line, rgba(GREEN[0], 0.65), 0.9);
      }
    } else if (i === 1) {
      // a cactus, arms up
      for (const p of [poly(ribbon([[0, -14], [0, -34], [0, -52]], (u) => 15 - 5 * u ** 3, { n: 8 })), poly(ribbon([[5, -28], [14, -29], [14, -42]], () => 7, { n: 8 })), poly(ribbon([[-5, -32], [-13, -33], [-13, -47]], () => 6.6, { n: 8 }))]) P.add(p, lin(-12, 0, 12, 0, [[0, GREEN[0]], [0.4, GREEN[1]], [1, GREEN[3]]]), true, { lw: 1.7 });
      for (const x of [-3.6, 0, 3.6]) P.stroke([[x, -18], [x, -34], [x * 0.9, -50]], rgba(GREEN[3], 0.4), 0.8);
      for (let k = 0; k < 5; k++) leafAt(P, 0, -55, -Math.PI / 2 + (k - 2) * 0.55, 7, 4, ROSE, k % 2 === 0);
    } else {
      // a small round bay, clipped
      P.add(limb([[0, -15], [0.6, -24], [0, -32]], 3.6, 3.2), TWIG[1], true, { lw: 1.5 });
      P.add(ell(0, -43, 14, 13.4), rad(-5, -49, 20, [[0, GREEN[0]], [0.45, GREEN[1]], [1, GREEN[3]]]), true, { lw: 1.8 });
      for (let k = 0; k < 22; k++) leafAt(P, 11 * (rnd(k * 3) * 2 - 1) * 0.9, -43 + 10 * (rnd(k * 5) * 2 - 1), TAU * rnd(k), 5.6, 3.6, k % 2 ? [GREEN[0], GREEN[1], GREEN[1]] : [GREEN[1], GREEN[2], GREEN[2]], false);
    }
    pot(P, 0, 26, 18, [CLAY, ['#cfe0ff', '#9db6ee', '#7688cc'], ['#fff0cf', '#f2cf94', '#cc9c70']][i]);
  });
}
export function rootFootPiece() {
  return pc('rootfoot', [-3, -8, 10, 3], (P) => P.add(poly(cr([[-2, -7], [2, -7], [2.4, -2.4], [7.4, -0.6], [8, 1.6], [0, 2], [-2.6, 0.6]], true, 5)), lin(0, -7, 0, 2, [[0, EARTH[0]], [1, EARTH[1]]]), true, { lw: 1.5 }));
}

// ---------- the Roost ----------
export const SOCK = { h: 118 };
export function sockPolePiece() {
  return pc('sockpole', [-16, -SOCK.h - 10, 16, 6], (P) => {
    post(P, 0, -SOCK.h, 4, 6);
    P.add(ell(0, -SOCK.h - 3, 4.4, 4.4), rad(-1, -SOCK.h - 5, 6, [[0, BUTTER[0]], [1, BUTTER[2]]]), true, { lw: 1.6 });
    // bindweed going up it
    const v = Array.from({ length: 22 }, (_, i) => [4.4 * Math.sin(i * 1.15), 1 - i * 4]);
    P.detail(poly(ribbon(v, (u) => 2 - 1.2 * u, { n: 4 })), GREEN[2]);
    for (let i = 2; i < 21; i += 3) leafAt(P, ...v[i], i % 2 ? -0.5 : 3.6, 8.4, 6, LEAFY);
  });
}
export function nestPiece() {
  return pc('nest', [-30, -20, 30, 6], (P) => {
    for (let k = 0; k < 9; k++) P.detail(ell(-15 + k * 3.8, -11 - 2 * Math.sin(k * 1.7), 5, 3.6), k % 2 ? '#ffffff' : '#f2effb');
    for (let k = 0; k < 15; k++) {
      const x = -23 + (k * 46) / 14;
      const y = -9 + 5 * ((x / 24) ** 2) * -1 + 5 * rnd(k);
      P.add(limb([[x - 9, y + 4 * rnd(k * 3)], [x, y + 3], [x + 9, y - 2 + 4 * rnd(k * 7)]], 3, 1.6), k % 3 === 0 ? TWIG[0] : k % 3 === 1 ? TWIG[1] : TWIG[2], k % 2 === 0, { lw: 1.5 });
    }
    P.add(poly(cr([[-25, -8], [-14, -5], [0, -4], [14, -5], [25, -8], [18, 2], [0, 4], [-18, 2]], true, 5)), lin(0, -8, 0, 4, [[0, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.6 });
    for (let k = 0; k < 12; k++) P.stroke([[-21 + k * 3.6, -5 + 3 * rnd(k)], [-16 + k * 3.6, -2 + 3 * rnd(k * 3)]], k % 2 ? TWIG[0] : TWIG[2], 1.3);
    // where it wiped its brushes
    P.detail(soft([[-13, -5], [-9, -7], [-5, -4], [-8, -1]], 4), LILAC[1]);
    P.detail(soft([[9, -4], [13, -6], [16, -3], [12, -1]], 4), BUTTER[1]);
  });
}
export function featherPiece() {
  return pc('feather', [-2, -5, 17, 5], (P) => {
    P.add(poly(cr([[0, 0], [5, -3.4], [11, -3.4], [15.6, 0], [11, 3], [5, 3]], true, 5)), lin(0, -3, 0, 3, [[0, '#ffffff'], [1, '#d9dcf6']]), true, { lw: 1.4 });
    P.stroke([[-1, 0.4], [7, 0], [14, 0]], '#a9b0de', 0.8);
  });
}
export function daisyPiece() {
  return pc('daisy', [-12, -32, 12, 5], (P) => {
    P.detail(limb([[0, 2], [1.6, -10], [0, -21]], 2, 1.6), GREEN[2]);
    leafAt(P, 1, -6, -0.5, 9, 5, GREEN.slice(0, 3));
    for (let k = 0; k < 12; k++) leafAt(P, 0, -22, (k / 12) * TAU, 8.4, 3.8, MILK, true);
    P.add(ell(0, -22, 3.2, 3), rad(-1, -23, 4, [[0, BUTTER[0]], [1, BUTTER[2]]]), true, { lw: 1.2 });
  });
}
// the bindweed hammock: one end of it is made fast to a lump of cloud; the net is painted flat and sags with the art
export function hammockPiece(w) {
  return pc(`hammock:${w}`, [-30, -26, w + 30, 34], (P) => {
    const y = (u) => 1.5 + 13 * Math.sin(Math.PI * u) ** 0.8;
    for (const s of [0, 1]) {
      const x = s ? w + 4 : -4;
      cloudHeap(P, [[x, -6, 14], [x + (s ? 12 : -12), 0, 11], [x + (s ? 4 : -4), 7, 12]], null, {});
    }
    const N = 12;
    const bed = [];
    for (let i = 0; i <= N; i++) bed.push([(w * i) / N, 1]);
    for (let i = N; i >= 0; i--) bed.push([(w * i) / N, y(i / N) + 3]);
    const net = poly(bed);
    P.add(net, lin(0, 0, 0, 18, [[0, GREEN[1]], [0.6, GREEN[2]], [1, GREEN[3]]]), true, { lw: 1.9 });
    for (let i = -2; i < 22; i++) for (const d of [-1, 1]) P.detail(poly(ribbon([[(w * i) / 20, 0], [(w * (i + d * 1.4)) / 20, 18]], () => 1.1, { n: 2 })), rgba(GREEN[0], 0.6), { clip: net });
    P.add(poly(ribbon([[-6, -3], [w * 0.2, 0.8], [w * 0.5, 1], [w * 0.8, 0.8], [w + 6, -3]], () => 4.2, { n: 8 })), lin(0, -3, 0, 3, [[0, GREEN[0]], [1, GREEN[2]]]), true, { lw: 1.6 });
    for (let i = 0; i < 9; i++) leafAt(P, (w * (i + 0.5)) / 9, 2, i % 2 ? 1.1 : 2, 9 + 3 * rnd(i), 7, LEAFY);
    for (const [u, c] of [[0.14, ROSE], [0.86, MILK]]) {
      const [x, v] = [w * u, 5];
      P.add(poly(cr([[x, v - 6], [x + 6, v - 2], [x + 4, v + 5], [x - 4, v + 5], [x - 6, v - 2]], true, 5)), rad(x, v, 7, [[0, '#ffffff'], [0.4, c[0]], [1, c[1]]]), true, { lw: 1.5 });
    }
  });
}
export function melonPiece() {
  return pc('melon', [-26, -30, 26, 6], (P) => {
    const m = ell(0, -12, 22, 15.4, -0.06);
    P.add(m, lin(0, -28, 0, 3, [[0, '#b9e88a'], [0.5, '#7cc574'], [1, '#4b936c']]), true, { lw: 2 });
    for (const k of [-0.78, -0.4, 0, 0.4, 0.78]) P.detail(poly(ribbon([[-21, -12], [0, -12 + k * 15], [21, -12]], (u) => 4.4 * Math.sin(Math.PI * u) * (1 - 0.3 * Math.abs(k)) + 0.4, { n: 8 })), rgba('#3f8468', 0.75), { clip: m });
    P.detail(ell(-7, -21, 8, 3, -0.24), 'rgba(255,255,240,0.6)', { clip: m });
    P.detail(limb([[19, -15], [25, -20], [22, -26], [18, -23]], 2.6, 1), GREEN[2]);
    // it brought a blanket
    P.add(poly(cr([[-24, -10], [-12, -14], [1, -13], [4, -4], [2, 4], [-14, 5], [-24, 2]], true, 5)), lin(-24, -12, 4, 4, [[0, CORAL[0]], [0.6, CORAL[1]], [1, CORAL[2]]]), true, { lw: 1.7 });
    for (const x of [-17, -9, -1]) P.stroke([[x - 1, -12], [x, -4], [x - 1, 4]], 'rgba(255,248,236,0.85)', 2);
  });
}

// ---------- the terrace ----------
export function watchboxPiece() {
  return pc('watchbox', [-38, -106, 38, 6], (P) => {
    const wood = (x0, x1, c = TWIG) => lin(x0, 0, x1, 0, [[0, c[0]], [0.5, c[1]], [1, c[2]]]);
    P.add(bar(-25, -72, 25, 3, 1), lin(-25, 0, 25, 0, [[0, '#8d86c6'], [1, '#6d69ac']]), true, { lw: 1.9 });
    P.detail(poly([[-25, -72], [25, -72], [25, -56], [-25, -56]]), lin(0, -72, 0, -54, [[0, 'rgba(66,60,122,0.5)'], [1, 'rgba(66,60,122,0)']]));
    // inside: a stool, a cup, the chart he keeps
    P.add(soft([[-15, -50], [5, -51], [6, -34], [-14, -33]], 2), PAPER[0], true, { lw: 1.4 });
    P.stroke(cr([[-12, -37], [-7, -42], [-2, -40], [3, -47]], false, 4), CORAL[1], 1.4);
    for (const [x, y] of [[-12, -37], [-7, -42], [-2, -40], [3, -47]]) P.detail(ell(x, y, 1.5, 1.5), INKGREEN[0]);
    P.add(limb([[6, -14], [5, -6], [4, 2]], 2.6, 2.2), wood(3, 8), true, { lw: 1.3 });
    P.add(limb([[17, -14], [18, -6], [19, 2]], 2.6, 2.2), wood(16, 20), true, { lw: 1.3 });
    P.add(bar(1, -18, 22, -13.8), wood(2, 21), true, { lw: 1.5 });
    P.add(soft([[7, -26], [14, -26], [13, -18], [8, -18]], 3), lin(7, 0, 14, 0, [[0, '#ffffff'], [1, '#d7d4ea']]), true, { lw: 1.3 });
    P.stroke(cr([[14, -24.4], [17, -23], [13.6, -20]], false, 4), '#b9b4d8', 1.3);
    for (const s of [-1, 1]) {
      P.add(bar(s * 25.6 - 4, -76, s * 25.6 + 4, 3, 1), wood(s * 26 - 4, s * 26 + 4), true, { lw: 1.8 });
      P.stroke([[s * 25.4, -66], [s * 25.6, -40], [s * 25.2, -8]], rgba(TWIG[2], 0.5), 0.9);
    }
    P.add(bar(-32, -10, -1, -4.8), wood(-30, -2), true, { lw: 1.5 });
    // the roof, striped like an awning
    const roof = poly(cr([[-37, -70], [-24, -84], [-7, -97], [0, -101], [7, -97], [24, -84], [37, -70], [0, -73]], true, 5));
    P.add(roof, lin(-30, -90, 34, -72, [[0, CORAL[0]], [0.5, CORAL[1]], [1, CORAL[2]]]), true, { lw: 2 });
    for (const x of [-25, -9, 9, 25]) P.detail(poly([[0, -103], [x - 4.4, -66], [x + 4.4, -66]]), 'rgba(255,248,236,0.9)', { clip: roof });
    for (let i = 0; i < 8; i++) P.add(poly(cr([[-37 + i * 9.4, -72], [-32.3 + i * 9.4, -64.4], [-27.6 + i * 9.4, -72]], true, 5)), i % 2 ? CORAL[1] : PAPER[0], true, { lw: 1.4 });
    P.add(ell(0, -102, 3.2, 3.2), BUTTER[1], true, { lw: 1.4 });
  });
}
export function lanternPiece() {
  return pc('lantern', [-8, -2, 8, 20], (P) => {
    P.stroke([[0, 0], [0, 4]], TWIG[2], 1.4);
    P.add(soft([[-4.6, 5], [4.6, 5], [6, 11], [4.6, 17], [-4.6, 17], [-6, 11]], 4), rad(0, 11, 8, [[0, '#fffbe0'], [0.6, '#ffe7a0'], [1, '#f6be78']]), true, { lw: 1.5 });
    P.add(soft([[-4, 3], [4, 3], [5, 5.6], [-5, 5.6]], 3), TWIG[1], true, { lw: 1.3 });
    P.add(soft([[-4.4, 16.4], [4.4, 16.4], [3.6, 18.8], [-3.6, 18.8]], 3), TWIG[1], true, { lw: 1.3 });
  });
}
// the trellis and its leaves; where its flowers come out, and the two ways one looks
export const TRUMPETS = [[-46, -28], [-30, -58], [-14, -34], [2, -66], [17, -42], [33, -62], [46, -32], [-4, -14], [30, -18]];
export function trellisPiece() {
  return pc('trellis', [-62, -84, 62, 6], (P) => {
    for (const x of [-48, -16, 16, 48]) post(P, x, -76 + Math.abs(x) * 0.14, 4, 4.4);
    for (const y of [-62, -40, -18]) P.add(poly(ribbon([[-54, y + 2], [0, y - 1], [54, y + 2]], () => 3.8, { n: 8 })), lin(0, y - 2, 0, y + 2, [[0, TWIG[0]], [1, TWIG[2]]]), true, { lw: 1.5 });
    const tones = [['#c3ecd0', '#7fc4a6', '#4f8f8c'], ['#a5dcc0', '#62a99a', '#447c86']];
    for (const [k, line] of [[[-50, 3], [-40, -24], [-52, -44], [-34, -62], [-14, -74]], [[-10, 3], [-20, -20], [-4, -38], [-12, -58], [8, -74]], [[44, 3], [34, -22], [48, -40], [30, -60], [12, -70]], [[20, 3], [12, -22], [26, -44], [44, -66]]].entries()) {
      P.detail(poly(ribbon(line, (u) => 3 - 1.8 * u, { n: 8 })), tones[1][2]);
      const c = cr(line, false, 8);
      for (let i = 2; i < c.length; i += 3) leafAt(P, ...c[i], (i % 2 ? -0.7 : 3.5) + (rnd(i + k) - 0.5), 11 + 3 * rnd(i * k + 3), 9, tones[(i + k) % 2], true);
    }
  });
}
export function trumpetPiece(open) {
  return pc(`trumpet:${open ? 1 : 0}`, [-13, -13, 13, 13], (P) => {
    if (open) {
      P.add(poly(Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * TAU;
        const r = 9.4 + 1.3 * Math.cos(a * 5);
        return [Math.cos(a) * r, Math.sin(a) * r * 0.94];
      })), rad(0, 0, 11, [[0, '#fff6c8'], [0.2, '#ffffff'], [0.75, '#f3f0ff'], [1, '#cfc6f4']]), true, { lw: 1.5 });
      for (let k = 0; k < 5; k++) P.stroke([[0, 0], [Math.cos(k * 1.257 + 0.63) * 7.6, Math.sin(k * 1.257 + 0.63) * 7.2]], 'rgba(186,170,236,0.6)', 1);
      P.detail(ell(0, 0, 1.7, 1.6), BUTTER[1]);
    } else {
      P.add(poly(cr([[-1.8, 6], [-3.2, -1], [-1, -8], [1.4, -9], [3.2, -1], [1.8, 6]], true, 5)), lin(-3, 0, 3, 0, [[0, '#ffffff'], [1, '#c9c0f0']]), true, { lw: 1.5 });
      P.stroke(cr([[-2, 4], [1.6, -1], [-0.6, -7]], false, 4), 'rgba(160,146,220,0.6)', 0.9);
      leafAt(P, 0, 7, -2.1, 6, 4, GREEN.slice(1, 4), false);
      leafAt(P, 0, 7, -1, 6, 4, GREEN.slice(1, 4), false);
    }
  });
}

// ---------- notices ----------
export const SAYS = { bean: ['DO NOT', 'WATER'], lawn: ['LOST', 'ONE LAWN'], cloud: ['JUST A', 'CLOUD'] };
export function signPostPiece() {
  return pc('signpost', [-9, -62, 12, 6], (P) => {
    post(P, 0, -58, 4, 5.4);
    P.detail(poly(ribbon(Array.from({ length: 13 }, (_, i) => [3.8 * Math.sin(i * 1.3), 1 - i * 2.6]), (u) => 1.8 - 1.1 * u, { n: 4 })), GREEN[2]);
    leafAt(P, 2.6, -13, -0.6, 9, 6, LEAFY);
  });
}
export function signBoardPiece(say) {
  const [a, b] = SAYS[say] ?? [say, ''];
  return pc(`sign:${say}`, [-32, -20, 32, 22], (P) => {
    P.add(soft([[-27, -13], [-14, -16], [2, -14.6], [16, -16], [27, -13], [29, 0], [27, 14], [12, 16], [-4, 15], [-18, 16.6], [-27, 14], [-29, 0]], 5), lin(0, -16, 0, 17, [[0, '#ffffff'], [0.6, '#fbf8f4'], [1, '#e4e2f0']]), true, { lc: '#a9a6cc', lw: 1.8 });
    vineWord(P, a, 0, -1.6, 11.6, { max: 46, leaf: 0, seed: 3, thick: 0.22 });
    vineWord(P, b, 0, 12.6, 11.6, { max: 48, leaf: 4, seed: 1, thick: 0.22 });
  });
}
// a way out's board, over its doorway: two words, one over the other
export function wayPiece(words, w = 104) {
  return pc(`way:${words.join('_')}:${w}`, [-w / 2 - 12, -20, w / 2 + 12, 22], (P) => {
    const r = w / 2;
    P.add(soft([[-r, -12], [-r * 0.5, -16], [0, -15], [r * 0.5, -16.4], [r, -12], [r + 3, 1], [r - 1, 14], [r * 0.4, 16.6], [-r * 0.2, 15.4], [-r + 2, 15], [-r - 3, 1]], 5), lin(0, -16, 0, 17, [[0, '#ffffff'], [0.6, '#fbf8f4'], [1, '#e4e2f0']]), true, { lc: '#a9a6cc', lw: 1.8 });
    vineWord(P, words[0], 0, -1.2, 12.6, { max: w - 14, leaf: 0, seed: 2, thick: 0.2 });
    vineWord(P, words[1], 0, 13.2, 12.6, { max: w - 14, leaf: 0, seed: 5, thick: 0.2 });
    for (const s of [-1, 1]) {
      P.detail(limb([[s * (r + 1), 4], [s * (r + 7), -4], [s * (r + 2), -11], [s * (r - 4), -8]], 2.2, 0.8), INKGREEN[0]);
      leafAt(P, s * (r + 4), -2, s > 0 ? -0.5 : 3.6, 9, 6, LEAFY);
    }
  });
}
// the jar of fireflies
export function jarPiece() {
  return pc('jar', [-11, -4, 11, 28], (P) => {
    P.add(soft([[-6, 4], [6, 4], [8.6, 10], [8.6, 22], [5, 26], [-5, 26], [-8.6, 22], [-8.6, 10]], 4), lin(-8, 0, 9, 0, [[0, 'rgba(240,255,248,0.85)'], [0.5, 'rgba(206,242,226,0.5)'], [1, 'rgba(150,212,204,0.8)']]), true, { lc: '#6fb3ae', lw: 1.6 });
    P.detail(poly(ribbon([[-5.6, 9], [-6.2, 15], [-5.2, 21]], () => 1.8, { n: 5 })), 'rgba(255,255,255,0.9)');
    P.add(soft([[-6.6, 0], [6.6, 0], [6.6, 5], [-6.6, 5]], 3), lin(-6, 0, 6, 0, [[0, CORAL[0]], [1, CORAL[2]]]), true, { lw: 1.5 });
    leafAt(P, 0, 25, -1.9, 9, 5, GREEN.slice(1, 4), false);
  });
}

// ---------- what you climb ----------
// the first root that got out: one long one, its side roots for rungs
export function rootPiece(h) {
  return pc(`root:${h}`, [-22, -8, 22, h + 10], (P) => {
    const line = [];
    for (let y = -4; y < h + 3; y += 16) line.push([3 * Math.sin(y / 47) + 1.6 * Math.sin(y / 19), y]);
    line.push([1, h + 3]);
    const at = (y) => 3 * Math.sin(y / 47) + 1.6 * Math.sin(y / 19);
    for (let y = 16, k = 0; y < h - 14; y += 27, k++) {
      const s = k % 2 ? 1 : -1;
      P.add(limb([[at(y) - s * 2, y + 4], [at(y) + s * 8, y + 2], [at(y) + s * 15, y - 5]], 7, 3), s > 0 ? EARTH[1] : EARTH[0], true, { lw: 1.6 });
      leafAt(P, at(y) + s * 14, y - 4, s > 0 ? -0.5 : 3.64, 10, 7, LEAFY);
    }
    P.add(poly(ribbon(line, (u) => 12 - 3 * u, { n: 3 })), lin(-6, 0, 6, 0, [[0, '#ecc9b0'], [0.4, EARTH[0]], [1, EARTH[2]]]), true, { lw: 1.9 });
    for (let y = 8, k = 0; y < h; y += 11, k++) P.stroke([[at(y) - 3.6, y], [at(y), y + 1.8], [at(y) + 3.4, y]], rgba(EARTH[2], 0.45), 0.9);
  });
}
// the rope of leaves, knotted end to end
export function knotsPiece(h) {
  return pc(`knots:${h}`, [-18, -10, 18, h + 22], (P) => {
    const n = Math.max(2, Math.round(h / 34));
    const s = h / n;
    for (let i = 0; i < n; i++) {
      const y = i * s;
      const b = i % 2 ? 2.6 : -2.6;
      const c = i % 3 ? GREEN : ['#e4f3a0', '#bcd97c', '#86b96c', '#5f9468'];
      const p = poly(cr([[-2.6, y], [b - 7.4, y + s * 0.32], [b - 6.4, y + s * 0.68], [-2.6, y + s + 1], [2.6, y + s + 1], [b + 6.4, y + s * 0.66], [b + 7, y + s * 0.3], [2.6, y]], true, 5));
      P.add(p, lin(-8, 0, 8, 0, [[0, c[0]], [0.45, c[1]], [1, c[2]]]), true, { lw: 1.7 });
      P.stroke(cr([[0, y + 3], [b * 0.6, y + s * 0.5], [0, y + s - 2]], false, 4), rgba(c[3], 0.6), 1);
      for (const v of [0.35, 0.6]) for (const d of [-1, 1]) P.stroke([[b * 0.6, y + s * v], [b * 0.6 + d * 5, y + s * (v + 0.12)]], rgba(c[3], 0.4), 0.7);
    }
    for (let i = 0; i <= n; i++) {
      const y = i * s;
      P.add(ell(0, y, 6, 4.4), lin(-5, 0, 5, 0, [[0, GREEN[0]], [0.5, GREEN[1]], [1, GREEN[3]]]), true, { lw: 1.6 });
      for (const d of [-1, 1]) leafAt(P, d * 3, y + 1, d > 0 ? 0.5 : 2.64, 9, 5, LEAFY);
      P.stroke([[-3.4, y - 1], [0, y + 1.4], [3.6, y - 0.6]], rgba(GREEN[3], 0.6), 1);
    }
  });
}

// ---------- the bean ----------
export function beanBedPiece() {
  return pc('beanbed', [-40, -16, 40, 8], (P) => {
    heap(P, [[-31, 3], [-22, -5], [-8, -9], [8, -9], [22, -5], [31, 3], [0, 5]], 3);
    // somebody has put a ring of pebbles round it, and a ribbon of raked earth
    // (no two alike, and one gone missing where somebody stepped)
    for (const [x, r, h, c] of [[-31, 5.6, 5.4, 0], [-23, 3.6, 3.2, 2], [-15, 5, 4.4, 1], [2, 6.4, 4.6, 2], [11, 3.4, 3, 0], [18.6, 4.8, 5.2, 1], [29, 6, 4.2, 0]]) {
      P.add(soft([[x - r, 3], [x - r * 0.8, -h * 0.5], [x - r * 0.1, -h], [x + r * 0.7, -h * 0.7], [x + r, 1], [x + r * 0.6, 4.2], [x - r * 0.5, 4.4]], 4), lin(0, -h, 0, 4, [[0, '#ffffff'], [1, ['#cfd3ec', '#e6cfd8', '#d6dfe6'][c]]]), true, { lw: 1.4 });
    }
  });
}
export function canPiece() {
  return pc('can', [-28, -24, 22, 14], (P) => {
    const c = ['#d6ecff', '#94bdf0', '#6d8ccc'];
    P.add(poly(ribbon([[-8, 6], [-17, -2], [-24, -11]], (u) => 5.4 - 1.4 * u, { n: 6 })), lin(-24, 0, -8, 0, [[0, c[0]], [1, c[1]]]), true, { lw: 1.6 });
    P.add(poly(cr([[-27, -9], [-21, -16], [-19.4, -14], [-24.6, -7.4]], true, 4)), c[2], true, { lw: 1.4 });
    P.stroke(cr([[10, -6], [19, -8], [18, 6], [10, 8]], false, 6), c[2], 3);
    P.add(soft([[-9, -9], [10, -9], [11.4, 10], [-10.4, 10]], 3), lin(-10, 0, 11, 0, [[0, c[0]], [0.5, c[1]], [1, c[2]]]), true, { lw: 1.8 });
    P.add(ell(0.5, -9, 9.8, 2.6), lin(0, -11, 0, -7, [[0, c[2]], [1, '#a9ccf4']]), true, { lw: 1.4 });
    P.stroke(cr([[-7, -11], [0.5, -20], [8, -11]], false, 6), c[2], 2.4);
    P.detail(poly(ribbon([[-6, -4], [-6.6, 2], [-6, 7]], () => 2.2, { n: 5 })), 'rgba(255,255,255,0.75)');
  });
}
export function crookPiece() {
  return pc('crook', [-14, -78, 30, 6], (P) => {
    P.add(poly(ribbon([[0, 4], [0, -40], [2, -66], [13, -73], [23, -66], [22, -58]], (u) => 4.6 - 1.6 * u, { n: 8 })), lin(-3, 0, 24, 0, [[0, TWIG[0]], [0.4, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.7 });
  });
}
export function sproutPiece() {
  return pc('sprout', [-13, -26, 13, 5], (P) => {
    P.add(limb([[0, 3], [-1.6, -8], [0, -17]], 4, 3), lin(-2, 0, 2, 0, [[0, GREEN[0]], [1, GREEN[2]]]), true, { lw: 1.5 });
    leafAt(P, 0, -16, -2.5, 12, 8, GREEN.slice(0, 3));
    leafAt(P, 0, -16, -0.6, 12, 8, GREEN.slice(0, 3));
  });
}
export function stalkLeafPiece() {
  return pc('stalkleaf', [-3, -18, 50, 16], (P) => leafAt(P, 0, 0, -0.06, 46, 25, GREEN.slice(0, 3)));
}
// the leaf on top, that you're standing on
export function liftLeafPiece() {
  return pc('liftleaf', [-36, -8, 36, 18], (P) => {
    P.add(poly(cr([[-32, -1], [-18, 7], [0, 12], [18, 7], [32, -1], [0, 2]], true, 6)), GREEN[3], true, { lw: 1.7 });
    P.add(poly(cr([[-33, -2], [-16, -4.6], [0, -3.4], [16, -4.6], [33, -2], [17, 4], [0, 5.6], [-17, 4]], true, 6)), lin(0, -5, 0, 6, [[0, GREEN[0]], [0.5, GREEN[1]], [1, GREEN[2]]]), true, { lw: 1.7 });
    P.stroke([[-28, -1.6], [0, 0.4], [28, -1.6]], rgba(GREEN[3], 0.5), 1);
  });
}
export { CLOUD, MILK };
