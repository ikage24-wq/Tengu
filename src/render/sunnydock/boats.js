// The two stuck boats people have moved into: the washing boat (a stovepipe cabin, a platform round the mast, washing on
// everything) and the garden boat (tomatoes up the rigging, a hammock somebody has only just climbed out of), and the bridge of planks the
// neighbours have laid from one crow's nest to the other. Each drawn round its middle, its waterline at y 0.
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { WOOD, GREY, ROPE, RED, CREAM, MINT, LILAC, NAVY, GOLD, LEAF, hash, plank, soft, rope, wound } from './paint.js';

// A hull: round-bellied, its bow to the east, planked, a pale sheer strake along the top
const HULL = [[-122, -44], [-60, -35], [20, -35], [82, -42], [132, -58], [126, -36], [112, -14], [98, 8], [-96, 8], [-112, -12]];
function hull(P, C, seed) {
  const b = poly([...cr(HULL.slice(0, 5), false, 8), ...cr(HULL.slice(5), false, 6)]);
  P.add(b, lin(0, -50, 0, 8, [[0, C[0]], [0.3, C[1]], [0.75, C[2]], [1, C[3]]]), true, { lw: 2 });
  // its strakes
  for (let k = 1; k < 5; k++) P.stroke(cr([[-118 + k * 4, -40 + k * 9.6], [-60, -30 + k * 8], [20, -30 + k * 8], [80, -36 + k * 9], [126 - k * 5, -50 + k * 11.4]], false, 8), rgba(C[3], 0.55), 1.4, { clip: b });
  for (let k = 0; k < 12; k++) {
    const x = -104 + hash(seed + k * 3) * 210;
    const y = -30 + Math.floor(hash(seed + k * 5) * 4) * 8;
    P.stroke([[x, y], [x, y + 7]], rgba(C[3], 0.5), 1.2, { clip: b });
  }
  // the rail: pale, and lit
  const rail = HULL.slice(0, 5);
  P.add(poly(ribbon(rail, () => 6, { n: 8 })), lin(0, -56, 0, -32, [[0, CREAM[0]], [1, WOOD[1]]]), true, { lw: 1.6 });
  // the wet along its foot, and a line of weed: she hasn't moved in weeks
  P.detail(poly([[-130, -3], [140, -3], [140, 12], [-130, 12]]), rgba(MINT[4], 0.3), { clip: b });
  for (let k = 0; k < 17; k++) {
    const x = -108 + k * 13 + hash(seed + k) * 5;
    P.detail(poly(ribbon([[x, -5], [x + 2, 1], [x, 5 + 4 * hash(k + seed)]], (u) => 5 * (1 - u * 0.6), { n: 4 })), k % 2 ? '#78c88c' : '#4ca884', { clip: b });
  }
  return b;
}
function porthole(P, x, y, r, curtain) {
  P.add(ell(x, y, r + 2.6, r + 2.6), lin(0, y - r, 0, y + r, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.5 });
  const g = ell(x, y, r, r);
  P.detail(g, lin(0, y - r, 0, y + r, [[0, '#b0e4f4'], [1, '#5c98c8']]), { stroke: WOOD[4], slw: 1.1 });
  for (const s of [-1, 1]) P.detail(poly(cr([[x + s * r * 1.2, y - r * 1.1], [x + s * r * 0.3, y - r * 1.1], [x + s * r * 0.72, y], [x + s * r * 1.2, y + r * 0.4]], true, 4)), curtain, { clip: g });
  P.stroke([[x - r * 0.5, y - r * 0.2], [x - r * 0.1, y - r * 0.6]], 'rgba(255,255,255,0.85)', 1.4, { clip: g });
}
const mast = (P, x, h, w = 8) => {
  const b = poly(ribbon([[x, -30], [x + 1, -h * 0.5], [x, -h]], (u) => w * (1 - u * 0.42), { n: 10 }));
  P.add(b, lin(x - w / 2, 0, x + w / 2, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
  P.stroke(cr([[x + w * 0.12, -34], [x + 1 + w * 0.1, -h * 0.5], [x + 0.4, -h + 8]], false, 6), rgba(WOOD[3], 0.45), 1.2, { clip: b });
  P.add(ell(x, -h - 2, 4.4, 4.4), rad(x, -h - 2, 5, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]], x - 1.4, -h - 3.6), true, { lw: 1.5 });
};
// a crow's nest: boards to stand on at y, its basket of staves under them
function nest(P, x0, x1, y, seed) {
  const m = (x0 + x1) / 2;
  const w = (x1 - x0) / 2;
  const b = poly(cr([[x0 + 3, y + 5], [x1 - 3, y + 5], [m + w * 0.74, y + 22], [m + w * 0.4, y + 30], [m - w * 0.4, y + 30], [m - w * 0.74, y + 22]], true, 5));
  P.add(b, lin(m - w, 0, m + w, 0, [[0, WOOD[1]], [0.4, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.8 });
  for (let k = -3; k <= 3; k++) P.stroke([[m + k * w * 0.26, y + 4], [m + k * w * 0.17, y + 32]], rgba(WOOD[4], 0.5), 1.3, { clip: b });
  P.stroke(cr([[x0, y + 13], [m, y + 16.4], [x1, y + 13]], false, 6), ROPE[3], 5, { clip: b });
  P.stroke(cr([[x0, y + 13], [m, y + 16.4], [x1, y + 13]], false, 6), ROPE[1], 3.2, { clip: b });
  const n = Math.max(2, Math.round((x1 - x0) / 26));
  for (let k = 0; k < n; k++) plank(P, x0 + ((x1 - x0) * k) / n, y, x0 + ((x1 - x0) * (k + 1)) / n - 0.8, y + 7.4, seed + k, { lw: 1.6 });
}

// ---------- The washing boat ----------
export const WASH_MAST = -36;
export const washBoatPiece = () => piece('sd:washboat', [-136, -318, 146, 14], (P) => {
  // stays from the masthead
  for (const x of [-112, 122]) P.stroke(cr([[WASH_MAST, -292], [(WASH_MAST + x) / 2 + (x > 0 ? -8 : 4), -170], [x, x > 0 ? -54 : -42]], false, 8), rgba(WOOD[4], 0.75), 1.5);
  mast(P, WASH_MAST, 300);
  // the cabin: planked, a round window, a door with a heart of nothing but a hole sawn in it
  const c = poly([[24, -34], [24, -70], [112, -70], [112, -38]]);
  P.add(c, lin(24, 0, 112, 0, [[0, CREAM[0]], [0.5, CREAM[1]], [1, CREAM[2]]]), true, { lw: 1.9 });
  for (let y = -62; y < -34; y += 8) P.stroke([[24, y], [112, y + 0.4]], rgba(WOOD[2], 0.5), 1.2, { clip: c });
  porthole(P, 90, -54, 7.4, RED[0]);
  const d = poly(cr([[40, -34], [40, -56], [44, -63], [56, -63], [60, -56], [60, -34]], false, 3));
  P.detail(d, lin(40, 0, 60, 0, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), { stroke: RED[3], slw: 1.5 });
  P.detail(ell(50, -53, 3.2, 3.2), '#ffe4a0', { stroke: RED[3], slw: 1.1 });
  P.detail(ell(56, -45, 1.3, 1.3), GOLD[1], { stroke: RED[3], slw: 0.8 });
  // its roof: boards with tar paper turned over the edge
  P.add(poly([...soft([[17, -64], [17, -72], [120, -72], [120, -64]], 3).slice(0, 18), ...cr([[117, -63.4], [104, -66], [88, -62.4], [70, -66], [50, -62.4], [34, -66], [20, -63.4]], false, 5)]), lin(0, -71, 0, -62, [[0, MINT[2]], [1, MINT[3]]]), true, { lw: 1.6 });
  for (let k = 0; k < 4; k++) plank(P, 20 + k * 24, -75, 43.2 + k * 24, -68, 40 + k, { lw: 1.6 });
  // the stovepipe, and the window box
  P.add(poly(ribbon([[104, -74], [104, -94], [110, -100]], () => 7, { n: 6, caps: false })), lin(100, 0, 110, 0, [[0, NAVY[0]], [0.5, NAVY[1]], [1, NAVY[2]]]), true, { lw: 1.6 });
  P.add(poly(cr([[105, -105], [116, -103], [114, -97], [104, -98]], true, 3)), NAVY[1], true, { lw: 1.5 });
  hull(P, MINT, 3);
  for (const x of [-66, -22, 22]) porthole(P, x, -18, 5.8, CREAM[1]);
  // a washboard and a tub on the foredeck, suds over the side
  P.add(poly(soft([[-101, -40], [-105, -60], [-72, -58], [-77, -38]], 3)), lin(-104, 0, -74, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  for (const x of [-95, -87, -80]) P.stroke([[x - 1, -59], [x, -40]], rgba(WOOD[4], 0.4), 1.2);
  P.stroke([[-102.6, -49], [-75.6, -47]], NAVY[1], 2.4);
  for (const [x, y, r] of [[-100, -60, 5], [-92, -63, 6.4], [-83, -61, 6], [-76, -58, 4.4], [-104, -53, 3.6], [-103, -46, 2.8]]) P.add(ell(x, y, r, r * 0.9), rad(x, y, r * 1.2, [[0, '#ffffff'], [0.7, '#e8f4ff'], [1, '#b8d0f0']], x - 1, y - 2), true, { lw: 1.2 });
  // the platform round the mast, hung from it on ropes
  for (const x of [-82, 14]) rope(P, [[WASH_MAST, -206], [(WASH_MAST + x) / 2, -182], [x, -153]], 2.4);
  for (let k = 0; k < 4; k++) plank(P, -86 + k * 26, -155, -61 + k * 26, -147, 20 + k, { lw: 1.7 });
  P.add(poly(ribbon([[-84, -144.6], [16, -144.6]], () => 5, { n: 3 })), WOOD[2], true, { lw: 1.6 });
  for (const x of [-74, 4]) wound(P, x, -149, 9, 3, 1.57, 2.4);
  for (const s of [-1, 1]) P.add(poly(ribbon([[WASH_MAST + s * 34, -143], [WASH_MAST + s * 3, -118]], () => 4.6, { n: 3 })), lin(0, -143, 0, -118, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.5 });
  wound(P, WASH_MAST, -119, 10, 4, 0, 2.5);
  nest(P, -74, 2, -235, 60);
  wound(P, WASH_MAST, -201, 9, 3, 0, 2.4);
}, { out: OWN, lw: 1.8 });
// the sail, hanging off its boom like a wet towel: drawn from the top of its mast-side edge (0, 0)
export const sailPiece = (v) => piece(`sd:sail${v}`, [-12, -6, 70, 92], (P) => {
  const C = v ? LILAC : CREAM;
  const s = poly(cr([[0, 0], [7, 12], [8, 28], [14, 46], [32, 62], [56, 74], [48, 80], [26, 78], [6, 84], [-3, 78], [-2, 40]], true, 7));
  P.add(s, lin(-4, 0, 44, 40, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.7 });
  for (const [a, b, c] of [[[2, 8], [4, 36], [1, 74]], [[8, 26], [12, 50], [10, 80]], [[16, 50], [26, 64], [22, 78]], [[30, 62], [40, 70], [38, 79]]]) P.stroke(cr([a, b, c], false, 6), rgba(v ? LILAC[2] : '#c89c98', 0.55), 2.2, { clip: s });
  P.stroke(cr([[-1, 4], [0, 40], [-1, 74]], false, 6), 'rgba(255,255,255,0.9)', 2.4, { clip: s });
  // (a patch, and its name for itself: a star going nowhere)
  P.detail(poly([[4, 52], [14, 54], [13, 64], [3, 62]]), v ? CREAM[1] : MINT[1], { clip: s, stroke: '#c0a4a4', slw: 1 });
}, { out: OWN, lw: 1.7 });
// the pennant off a masthead, limp: hung from (0, 0)
export const pennantPiece = () => piece('sd:pennant', [-4, -3, 14, 34], (P) => {
  P.add(poly(cr([[0, 0], [5, 5], [4, 13], [8, 21], [5, 30], [2, 24], [0, 14]], true, 5)), lin(0, 0, 8, 10, [[0, RED[0]], [0.5, RED[1]], [1, RED[2]]]), true, { lw: 1.4 });
}, { out: OWN, lw: 1.4 });

// ---------- The garden boat ----------
export const GARDEN_MAST = -52;
export const gardenBoatPiece = () => piece('sd:gardenboat', [-136, -318, 146, 14], (P) => {
  for (const x of [-112, 122]) P.stroke(cr([[GARDEN_MAST, -292], [(GARDEN_MAST + x) / 2 + (x > 0 ? -8 : 2), -170], [x, x > 0 ? -54 : -42]], false, 8), rgba(WOOD[4], 0.75), 1.5);
  mast(P, GARDEN_MAST, 300);
  // the posts the hammock hangs on, the after one with an awning of old sail
  for (const [x, h] of [[30, 92], [114, 100]]) {
    P.add(poly(ribbon([[x, -38], [x, -h]], () => 5.4, { n: 4 })), lin(x - 3, 0, x + 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  }
  const aw = poly(cr([[20, -99], [46, -106], [80, -108], [112, -108], [126, -103], [124, -96], [112, -92], [100, -97], [88, -92], [76, -97], [64, -91], [52, -96], [40, -90], [30, -95], [20, -91]], true, 4));
  P.add(aw, lin(0, -108, 0, -91, [[0, GOLD[0]], [0.6, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.7 });
  for (let k = 0; k < 5; k++) P.detail(poly([[26 + k * 22, -112], [37 + k * 22, -112], [36 + k * 22, -86], [25 + k * 22, -86]]), CREAM[0], { clip: aw });
  hull(P, LILAC, 11);
  for (const x of [-84, 6, 62]) porthole(P, x, -18, 5.8, GOLD[1]);
  // the garden: a bed of earth along the rail, tomatoes tied up the shrouds
  P.add(poly(soft([[-117, -36], [-118, -56], [-70, -54], [-18, -51], [-19, -32]], 3)), lin(0, -55, 0, -38, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  for (const x of [-92, -68, -43]) P.stroke([[x, -54], [x, -38]], rgba(WOOD[4], 0.55), 1.4);
  P.detail(poly(cr([[-114, -54], [-100, -58], [-80, -56], [-60, -56], [-40, -53], [-22, -50], [-40, -49], [-80, -51]], true, 4)), '#7c4c48', { stroke: '#94706c', slw: 1.1 });
  for (const [x, h] of [[-104, 56], [-82, 74], [-30, 44]]) {
    P.stroke(cr([[x, -54], [x + 3, -54 - h * 0.5], [x + 8, -54 - h]], false, 6), LEAF[3], 2.6);
    for (let k = 0; k < 7; k++) {
      const y = -58 - (k / 7) * h;
      const s = k % 2 ? 1 : -1;
      const q = x + 2 + (k / 7) * 6;
      P.add(poly(cr([[q, y], [q + s * 6, y - 5], [q + s * 12, y - 2], [q + s * 8, y + 3]], true, 4)), k % 3 ? LEAF[2] : LEAF[1], true, { lw: 1.2 });
      if (k % 2 === 0 && k < 6) P.add(ell(q + s * -5, y + 2, 3.5, 3.4), rad(q + s * -5, y + 2, 4, [[0, RED[0]], [0.6, RED[1]], [1, RED[2]]], q + s * -5 - 1, y + 0.8), true, { lw: 1.2 });
    }
  }
  // a pumpkin that's had three weeks of nothing but sun
  const [px, py] = [-60, -62];
  for (const [dx, r] of [[-10, 9], [10, 9], [-5, 10.6], [5, 10.6], [0, 11]]) P.add(ell(px + dx, py, r * 0.8, r), rad(px + dx, py, r * 1.2, [[0, '#ffe09c'], [0.5, '#f8a854'], [1, '#d06c3c']], px + dx - 2, py - 4), true, { lw: 1.5 });
  P.add(poly(ribbon([[px, py - 9], [px + 1, py - 14], [px + 5, py - 17]], (u) => 4 - u, { n: 4 })), LEAF[2], true, { lw: 1.3 });
  nest(P, -78, 18, -235, 80);
  wound(P, GARDEN_MAST, -201, 9, 3, 0, 2.4);
}, { out: OWN, lw: 1.8 });
// the hammock between its two posts (0, 0) and (w, 0): somebody's only just climbed out, their quilt half out of it too
export const hammockPiece = (w) => piece(`sd:hammock${w}`, [-10, -14, w + 10, 56], (P) => {
  for (const s of [0, 1]) for (const k of [0, 1, 2]) P.stroke([[s ? w : 0, 0], [s ? w - 17 : 17, 13 + k * 4]], ROPE[2], 1.3);
  // the pillow
  P.add(poly(cr([[13, 13], [17, 4], [28, 3], [34, 8], [32, 16], [20, 18]], true, 6)), lin(14, 3, 32, 16, [[0, '#ffffff'], [0.6, CREAM[0]], [1, CREAM[2]]]), true, { lw: 1.4 });
  // the cloth
  const b = poly(cr([[9, 10], [20, 14], [34, 17], [w * 0.55, 17], [w - 24, 15], [w - 9, 11], [w - 14, 26], [w - 30, 35], [w / 2, 38], [28, 34], [14, 24]], true, 7));
  P.add(b, lin(0, 10, 0, 38, [[0, MINT[0]], [0.45, MINT[1]], [1, MINT[2]]]), true, { lw: 1.7 });
  for (let x = 14; x < w; x += 12) P.stroke(cr([[x, 10], [x + (w / 2 - x) * 0.1, 24], [x + (w / 2 - x) * 0.16, 40]], false, 5), x % 24 < 12 ? CREAM[0] : rgba(MINT[3], 0.4), x % 24 < 12 ? 3.4 : 1, { clip: b });
  P.detail(poly(cr([[10, 26], [w / 2, 31], [w - 10, 26], [w - 24, 42], [w / 2, 46], [24, 42]], true, 5)), rgba(MINT[4], 0.28), { clip: b, blur: 2 });
  // the quilt, patched out of old signal flags, sliding over the side
  const q = poly(cr([[w * 0.46, 15], [w * 0.62, 8], [w * 0.8, 10], [w * 0.84, 20], [w * 0.8, 36], [w * 0.82, 50], [w * 0.7, 52], [w * 0.58, 49], [w * 0.52, 50], [w * 0.5, 34]], true, 6));
  P.add(q, lin(w * 0.46, 8, w * 0.8, 50, [[0, '#fffaf0'], [1, '#f4dcd0']]), true, { lw: 1.5 });
  const C = ['#f49488', '#88a8dc', '#ffe094', '#a4dccc'];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) {
    const [x, y] = [w * 0.44 + i * 9.4 + k * 0.5, 6 + k * 9.6 + i * 0.6];
    P.detail(poly([[x, y], [x + 9.2, y + 0.6], [x + 9.6, y + 10], [x + 0.6, y + 9.4]]), C[(i * 3 + k) % 4], { clip: q });
  }
  for (const x of [0.58, 0.7]) P.detail(poly(ribbon([[w * x, 12], [w * x + 2, 30], [w * x - 1, 52]], () => 4, { n: 5 })), 'rgba(148,100,120,0.16)', { clip: q, blur: 1.2 });
  P.detail(poly(ribbon([[w * 0.47, 15.6], [w * 0.62, 9.4], [w * 0.8, 11.4]], () => 1.8, { n: 6 })), 'rgba(255,255,255,0.8)', { clip: q });
}, { out: OWN, lw: 1.7 });
// and the straw hat, hung by its ribbon on the fore post
export const hatPiece = () => piece('sd:hat', [-18, -6, 18, 22], (P) => {
  P.add(ell(0, 10, 13.4, 11.4, 0.1), rad(-4, 5, 18, [[0, GOLD[0]], [0.6, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.5 });
  for (const r of [0.84, 0.66]) P.detail(ell(0, 10, 13.4 * r, 11.4 * r, 0.1), 'rgba(0,0,0,0)', { stroke: rgba(GOLD[3], 0.26), slw: 0.9 });
  P.detail(ell(0.4, 9.6, 7.4, 6.6, 0.1), '#f0746c');
  P.detail(ell(0, 8.8, 6.6, 5.8, 0.1), rad(-2, 6, 9, [[0, GOLD[0]], [1, GOLD[1]]]));
  P.stroke(cr([[6, 13], [9, 18], [8, 23]], false, 4), '#f0746c', 1.8);
}, { out: OWN, lw: 1.5 });

// ---------- The bridge ----------
// from one nest's floor to the other's: drawn from its west end, its top at y 0
export const bridgePiece = (w) => piece(`sd:bridge${w}`, [-14, -42, w + 14, 20], (P) => {
  // the posts its rope is tied to
  for (const x of [-4, w + 4]) {
    P.add(poly(ribbon([[x, 9], [x, -35]], () => 5, { n: 3 })), lin(x - 3, 0, x + 3, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
    wound(P, x, -30, 8, 3, 0, 2.2);
  }
  // the rope you'd hold on to, and its droppers
  const hand = cr([[-4, -30], [w * 0.25, -24], [w * 0.5, -22], [w * 0.75, -24], [w + 4, -30]], false, 10);
  for (let k = 1; k < 9; k++) {
    const p = hand[Math.round((k / 9) * (hand.length - 1))];
    P.stroke([[p[0], p[1]], [p[0], 2]], ROPE[3], 2.4);
    P.stroke([[p[0], p[1]], [p[0], 2]], ROPE[1], 1.2);
  }
  rope(P, [[-4, -30], [w * 0.25, -24], [w * 0.5, -22], [w * 0.75, -24], [w + 4, -30]], 2.6);
  // boards of whatever there was: an oar, a hatch, a bit of somebody's bunk
  let x = 0;
  for (let k = 0; x < w - 1; k++) {
    const n = Math.min(w - x, 17 + hash(k * 3.7) * 12);
    const l = w - x - n < 10 ? w - x : n;
    plank(P, x + 0.3, 0, x + l - 0.7, 7 + hash(k * 5) * 1.6, 100 + k, { c: [WOOD, GREY, WOOD, [MINT[0], MINT[1], MINT[2], MINT[3], MINT[4]], WOOD, GREY, [RED[0], RED[0], RED[1], RED[2], RED[3]]][k % 7], lw: 1.6 });
    x += l;
  }
  rope(P, [[-6, 8.4], [w * 0.5, 9.6], [w + 6, 8.4]], 3);
}, { out: OWN, lw: 1.6 });

// the garden boat's net, up to its nest: hung from (0, 0)
export const netPiece = (h) => piece(`sd:net${h}`, [-17, -6, 17, h + 6], (P) => {
  for (const s of [-1, 1]) rope(P, [[s * 11, -3], [s * 10, h * 0.3], [s * 11.4, h * 0.7], [s * 11, h]], 3.2);
  for (let y = 16, k = 0; y < h - 6; y += 18, k++) {
    P.add(poly(ribbon([[-13, y + (hash(k) - 0.5) * 2], [13, y + (hash(k * 3) - 0.5) * 2]], () => 4.6, { n: 3 })), lin(0, y - 2, 0, y + 3, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
    for (const s of [-1, 1]) wound(P, s * 10.8, y, 6, 2, 0, 1.6);
  }
}, { out: OWN, lw: 1.6 });
