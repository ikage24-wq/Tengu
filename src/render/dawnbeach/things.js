// What stands on Dawnlight Beach (render/dawnbeach/), each painted once, about its own foot: your boat, the crabs'
// castle, the palms and Kuro's camp. (The climbs, the lookout, the signs and the arch: heights.js. What moves: folk.js
// and index.js.)
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { SAND, WOOD, CORAL, TEAL, LEAF, hash, fan, whelk, starfish, drift, plank, fluff, shellWord } from './paint.js';

const HULL = ['#fffaf0', '#f4e4d4', '#d8bcb0', '#a08088'];
export const CANVAS = ['#fffdf4', '#fbeedc', '#e8cfc4', '#b8949c'];
export const rope = (P, pts, w = 2.6, o = {}) => {
  const c = cr(pts, false, 8);
  P.stroke(c, '#a87a5c', w + 1.6, o);
  P.stroke(c, '#e8cfa4', w, o);
  for (let i = 1; i < c.length - 1; i += 2) P.stroke([[c[i][0] - 0.8, c[i][1] - w * 0.3], [c[i][0] + 0.8, c[i][1] + w * 0.3]], 'rgba(140,98,72,0.6)', 0.8, o);
};

// ---------- Your boat ----------
// her mast, the slack stay and the crow's nest: behind the deck
export const riggingPiece = () => piece('db:rigging', [-130, -262, 124, -36], (P) => {
  drift(P, [[20, -46], [46, -124], [78, -214], [90, -252]], (u) => 10 - 4 * u, 4, { lw: 1.7 });
  const L = [[82, -226], [10, -150], [-56, -98], [-114, -78]];
  const stay = cr(L, false, 10);
  rope(P, L, 1.6);
  [7, 12, 17, 22].forEach((i, k) => {
    const [x, y] = stay[i];
    const c = [CORAL[1], '#ffd880', TEAL[1], '#d8c0f4'][k];
    P.add(poly(cr([[x - 4, y], [x + 4, y], [x + 3, y + 9], [x + 0.6, y + 15], [x - 2.4, y + 9]], true, 4)), c, true, { lw: 1.2 });
    P.stroke([[x, y + 2], [x - 0.4, y + 11]], 'rgba(120,70,90,0.35)', 1);
  });
  // the nest: half a barrel
  const tub = poly(cr([[46, -209], [108, -209], [104, -188], [98, -180], [56, -180], [50, -188]], true, 4));
  P.add(tub, lin(46, 0, 108, 0, [[0, WOOD[1]], [0.4, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.7 });
  for (let k = 1; k < 8; k++) P.stroke([[46 + k * 7.8, -209], [52 + k * 6.2, -180]], rgba(WOOD[3], 0.6), 1.1, { clip: tub });
  P.stroke(cr([[46, -199], [77, -196], [108, -199]], false, 4), '#8c7c94', 2.6, { clip: tub });
  P.detail(poly([[44, -211.6], [110, -211.6], [110, -207.4], [44, -207.4]]), WOOD[0], { stroke: WOOD[3], slw: 0.9 });
}, { out: OWN, lw: 1.7 });
// the sail, hung in folds off its yard (the yard's middle at 0,0)
export const sailPiece = () => piece('db:sail', [-72, -12, 72, 92], (P) => {
  const s = poly(cr([[-60, 2], [0, 4], [60, 2], [61, 26], [56, 48], [60, 70], [48, 79], [40, 72], [28, 84], [16, 76], [4, 85], [-10, 77], [-22, 86], [-36, 76], [-46, 80], [-58, 66], [-54, 40], [-60, 22]], true, 5));
  P.add(s, lin(-60, 0, 60, 0, [[0, CANVAS[1]], [0.3, CANVAS[0]], [0.7, CANVAS[1]], [1, CANVAS[2]]]), true, { lw: 1.6 });
  for (let k = 0; k < 7; k++) {
    const x = -50 + k * 16.6;
    const l = cr([[x, 3], [x + 3, 30], [x - 3, 56], [x + 1, 82]], false, 6);
    P.detail(poly(ribbon(l, (u) => 2 + 7 * u, { n: 1 })), k % 2 ? 'rgba(190,140,158,0.3)' : 'rgba(255,255,255,0.5)', { clip: s, blur: 1.2 });
    P.stroke(l, 'rgba(170,118,140,0.4)', 1, { clip: s });
  }
  // two broad stripes, and a patch sewn on with love
  for (const y of [16, 58]) P.stroke(cr([[-64, y + 2], [-30, y + 5], [4, y + 1], [34, y + 5], [64, y + 1]], false, 6), 'rgba(255,138,120,0.8)', 6.4, { clip: s });
  const patch = poly(cr([[-31, 28], [-21, 27], [-11, 28], [-10.4, 38], [-11, 47], [-21, 48], [-31, 47], [-31.6, 38]], true, 5));
  P.add(patch, lin(-31, 28, -10, 48, [[0, '#c8f0ea'], [1, '#94d0d0']]), true, { lw: 1 });
  const heart = new Path2D();
  heart.moveTo(-21, 44.4);
  heart.bezierCurveTo(-31, 37.6, -27.6, 29.8, -21, 34.2);
  heart.bezierCurveTo(-14.4, 29.8, -11, 37.6, -21, 44.4);
  P.detail(heart, lin(-27, 31, -15, 44, [[0, CORAL[0]], [0.5, CORAL[1]], [1, CORAL[1]]]));
  // (big honest stitches all the way round)
  for (const [a, b] of [[-27, 27.6], [-21, 27], [-15, 27.6], [-27, 47.4], [-21, 48], [-15, 47.4]]) P.stroke([[a, b - 1.7], [a, b + 1.7]], '#f8fff8', 1.1);
  for (const [a, b] of [[-31.3, 33], [-31.3, 42], [-10.7, 33], [-10.7, 42]]) P.stroke([[a - 1.7, b], [a + 1.7, b]], '#f8fff8', 1.1);
  drift(P, [[-66, 0], [0, 1], [66, -1]], (u) => 7 - 2 * Math.abs(u - 0.5) * 2, 9, { lw: 1.6 });
  for (let k = 0; k < 6; k++) P.stroke([[-52 + k * 21, -4], [-52 + k * 21, 4.6]], '#e8cfa4', 2.4);
}, { out: OWN, lw: 1.6 });
const SHEER = [[-122, -79], [-92, -64], [-62, -57], [0, -55.4], [70, -57], [100, -62], [115, -66]];
export const hullPiece = () => piece('db:hull', [-132, -88, 126, 14], (P) => {
  // the shadow in her hold, seen over the far gunwale
  P.add(poly(cr([[-112, -77], [-70, -67], [0, -64], [70, -66], [112, -70], [108, -50], [-90, -50]], true, 6)), lin(0, -78, 0, -50, [[0, '#b07c7c'], [1, '#6c4658']]), true, { lw: 1.7 });
  const h = poly([...cr(SHEER, false, 8), ...cr([[115, -66], [114, -40], [106, -8], [100, 9]], false, 6), ...cr([[100, 9], [0, 11], [-72, 9]], false, 4), ...cr([[-72, 9], [-96, -20], [-112, -52], [-122, -79]], false, 8)]);
  P.add(h, lin(0, -70, 0, 8, [[0, HULL[0]], [0.5, HULL[1]], [1, HULL[2]]]), true, { lw: 2 });
  // her strakes, each lapped over the one below
  for (let k = 1; k < 6; k++) {
    const l = cr([[-126 + k * 9, -79 + k * 14], [-62, -57 + k * 11.4], [0, -55.4 + k * 11.4], [70, -57 + k * 11.2], [116, -66 + k * 12]], false, 8);
    P.stroke(l.map(([x, y]) => [x, y + 1.6]), 'rgba(255,255,255,0.8)', 1.5, { clip: h });
    P.stroke(l, 'rgba(150,104,116,0.75)', 1.6, { clip: h });
  }
  const along = (dy) => cr(SHEER.map(([x, y]) => [x, y + dy]), false, 8);
  P.stroke(along(9), TEAL[2], 9, { clip: h });
  P.stroke(along(7), TEAL[1], 3, { clip: h });
  P.detail(h, lin(0, -20, 0, 8, [[0, 'rgba(120,70,100,0)'], [1, 'rgba(120,70,100,0.4)']]), { clip: h });
  for (let k = 0; k < 12; k++) P.detail(ell(-84 + k * 17, -34 + (k % 2) * 15, 1.3, 1.3), 'rgba(120,80,96,0.7)', { clip: h });
  // barnacles, and a starfish that came along
  for (const [x, y] of [[-70, -4], [-63, -1], [-58, -6], [6, -2], [13, -4], [40, -1]]) P.detail(ell(x, y, 2.8, 2.2), '#fff8ee', { stroke: '#a48494', slw: 1 });
  starfish(P, -30, -13, 7.5, 0.3);
  // her rail
  P.stroke(along(-1), '#b05c5c', 6.8);
  P.stroke(along(-1), CORAL[1], 4.8);
  P.stroke(along(-2.3), CORAL[0], 1.6);
  // where the rocks got her: planks stove in, dark behind
  // (each strake snapped at its own length, so the hole is stepped; you can see her ribs inside, and more fluff)
  const gap = poly([[60, -45], [84, -45], [82, -35], [95, -35], [97, -24], [90, -24], [93, -13], [99, -13], [96, -2], [90, -2], [88, 10], [64, 10], [66, -2], [58, -2], [61, -13], [55, -13], [60, -24], [66, -24], [63, -35], [57, -35]]);
  P.detail(gap, lin(0, -46, 0, 8, [[0, '#7c5468'], [1, '#b08084']]), { stroke: '#b08488', slw: 1.6 });
  for (const a of [70, 84]) P.detail(poly(ribbon(cr([[a, -50], [a + 2, -24], [a - 2, 12]], false, 5), () => 4, { n: 3 })), lin(a - 2, 0, a + 3, 0, [[0, '#c89c90'], [1, '#946c78']]), { clip: gap });
  P.detail(gap, lin(0, -46, 0, -26, [[0, 'rgba(70,40,66,0.5)'], [1, 'rgba(70,40,66,0)']]));
  // a plank of her, hanging on by a nail
  P.add(poly([[50, -39], [54, -42], [82, -30], [78, -28.4], [80, -24.4], [76, -25]]), lin(0, -42, 0, -24, [[0, HULL[0]], [1, HULL[2]]]), true, { lw: 1.2 });
  P.detail(ell(54, -38.6, 1.2, 1.2), '#946c78');
}, { out: OWN, lw: 2 });
// the sand heaped along her foot
const HEM = [[-112, 1], [-96, -6], [-70, -11], [-40, -6], [-8, -4], [26, -8], [56, -5], [86, -9], [108, -5], [120, 1]];
export const boatSandPiece = () => piece('db:boatsand', [-122, -18, 130, 8], (P) => {
  P.detail(poly([...cr(HEM, false, 7), [124, 7], [-116, 7]]), lin(0, -12, 0, 6, [[0, SAND[0]], [0.5, SAND[1]], [1, SAND[1]]]));
  P.stroke(cr(HEM, false, 7), '#fffdf2', 1.6);
  for (const [x, y, r, v] of [[-84, -3, 3.4, 0], [-22, -1, 3, 2], [40, -2, 3.2, 1]]) fan(P, x, y, r, 0.3 * v, v, 0.9);
}, { lw: 0 });
// the fluff: 0 the great heap on deck, 1 a burst out of her side, 2-4 loose puffs, 5 in the nest
const HEAPS = [
  [[-30, 8, 14], [34, 9, 13], [-14, 0, 17], [16, 1, 17], [0, -2, 19], [-38, 14, 10], [44, 15, 9], [2, 10, 16], [-20, 13, 12], [24, 14, 12]],
  [[-4, -10, 13], [12, -4, 13], [-12, 4, 12], [22, 6, 11], [4, 8, 14], [32, 10, 7], [-18, 11, 7]],
  [[-5, -5, 6.4], [5, -5, 6], [0, -8, 6.6], [1, -3.6, 6]],
  [[-9, -6, 8], [8, -6, 8], [0, -11, 9], [0, -5, 8], [16, -4, 5]],
  [[-3, -4, 4.6], [3.4, -4, 4.4], [0, -6.4, 4.8]],
  [[-22, -1, 10], [-8, -5, 12], [9, -4, 12], [22, -1, 9], [0, 3, 10]],
];
export const fluffPiece = (v) => piece(`db:fluff${v}`, [-54, -34, 58, 30], (P) => fluff(P, HEAPS[v], { lw: v > 1 && v < 5 ? 1.2 : 1.5 }), { out: OWN, lw: 1.4 });

// ---------- The crabs' castle ----------
const WET = ['#ffe9c0', '#f0c48c', '#d49c6c', '#a06c54', '#6c4040'];
// a tower turned out of a bucket: tapering, notched along its top
function tower(P, x, y, w, h, seed, n) {
  const t = w * 0.8;
  const top = [];
  for (let k = 0; k < n; k++) {
    const a = x - t / 2 + (t * k) / n;
    const s = t / n;
    top.push([a + s * 0.08, y - h], [a + s * 0.14, y - h - 5], [a + s * 0.62, y - h - 5], [a + s * 0.7, y - h]);
  }
  const b = poly([[x - w / 2, y + 2], [x - t / 2 - 1, y - h + 7], ...top, [x + t / 2 + 1, y - h + 7], [x + w / 2, y + 2]]);
  P.add(b, lin(x - w / 2, 0, x + w / 2, 0, [[0, WET[0]], [0.4, WET[1]], [1, WET[3]]]), true, { lw: 1.7 });
  P.stroke([[x - t / 2 - 2, y - h + 7], [x + t / 2 + 2, y - h + 7]], rgba(WET[3], 0.55), 1.4, { clip: b });
  P.stroke([[x - t / 2 - 2, y - h + 8.6], [x + t / 2 + 2, y - h + 8.6]], 'rgba(255,248,224,0.8)', 1.2, { clip: b });
  for (let k = 0; k < 14; k++) P.detail(ell(x + (hash(seed + k) - 0.5) * w, y - hash(seed + k * 3) * h, 1.2, 0.9), k % 2 ? rgba(WET[3], 0.5) : 'rgba(255,250,230,0.8)', { clip: b });
}
export const doorway = (x, y, w, h) => poly([[x - w, y + 2], [x - w, y - h + w], ...Array.from({ length: 9 }, (_, i) => [x - Math.cos((i / 8) * Math.PI) * w, y - h + w - Math.sin((i / 8) * Math.PI) * w]), [x + w, y + 2]]);
export const GATE_AT = -44; // the castle's gate, where the crabs go in
export const WINDOWS = [[-6, -62], [14, -62], [4, -46], [50, -22], [GATE_AT, -32]];
// (0 behind the crabs on its wall, 1 in front of them)
export const castlePiece = (front) => piece(`db:castle${front}`, [-80, -122, 80, 12], (P) => {
  const win = (i) => P.detail(doorway(WINDOWS[i][0], WINDOWS[i][1] + 4, 3.5, 10), '#7c5060', { stroke: '#a87458', slw: 0.9 });
  if (!front) {
    tower(P, 4, -24, 40, 62, 3, 5);
    tower(P, 4, -82, 24, 18, 7, 3);
    for (const i of [0, 1, 2]) win(i);
    fan(P, 4, -71, 5.4, 0, 0, 1.1);
    return;
  }
  P.detail(poly(cr([[-70, 6], [-60, -3], [-30, -6], [10, -5], [44, -6], [62, -2], [72, 6]], true, 5)), SAND[1]);
  // the curtain wall, its walk along the top
  const wl = poly([[-34, 2], [-33, -27], ...Array.from({ length: 8 }, (_, k) => [[-31 + k * 8.8, -27], [-30.4 + k * 8.8, -32], [-25.6 + k * 8.8, -32], [-25 + k * 8.8, -27]]).flat(), [42, -27], [43, 2]]);
  P.add(wl, lin(0, -32, 0, 2, [[0, WET[0]], [0.4, WET[1]], [1, WET[2]]]), true, { lw: 1.7 });
  P.stroke([[-34, -25], [43, -25]], rgba(WET[3], 0.5), 1.3, { clip: wl });
  for (let k = 0; k < 20; k++) P.detail(ell(-30 + hash(k * 3) * 70, -2 - hash(k * 5) * 22, 1.3, 1), k % 2 ? rgba(WET[3], 0.45) : 'rgba(255,250,230,0.8)', { clip: wl });
  tower(P, GATE_AT, 2, 30, 46, 11, 4);
  tower(P, 50, 2, 28, 42, 17, 4);
  P.detail(doorway(GATE_AT, 0, 8.6, 20), lin(0, -20, 0, 0, [[0, '#64405a'], [1, '#a06c5c']]), { stroke: '#a87458', slw: 1.1 });
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * (k / 6);
    const [x, y] = [GATE_AT - Math.cos(a) * 11.2, -11.4 - Math.sin(a) * 11.2];
    if (k % 2) whelk(P, x, y, 2.4, k, 0.8);
    else fan(P, x, y + 1, 3, -Math.cos(a) * 1.2, k / 2, 0.8);
  }
  win(3);
  win(4);
  // whose it is, in case you wondered
  plank(P, -20, -21, 31, -5, 5);
  shellWord(P, 'OURS', 5.5, -8, 10, 4);
}, { out: OWN, lw: 1.7 });

// ---------- The palms ----------
export const trunkPiece = (h, lean, v) => piece(`db:trunk${h},${lean},${v}`, [Math.min(-16, lean - 14), -h - 14, Math.max(16, lean + 14), 12], (P) => {
  const l = [[0, 6], [lean * 0.06, -h * 0.28], [lean * 0.4, -h * 0.66], [lean, -h]];
  const w = (u) => 15 - 7 * u + 5 * Math.max(0, 1 - u * 7);
  const b = poly(ribbon(l, w, { n: 12 }));
  P.add(b, lin(-8 + lean * 0.4, 0, 8 + lean * 0.4, 0, [[0, '#f4d8ac'], [0.45, '#d0a482'], [1, '#94685c']]), true, { lw: 1.7 });
  const c = cr(l, false, 12);
  const n = Math.round(h / 8.5);
  for (let k = 0; k < n; k++) {
    const p = c[Math.min(c.length - 2, Math.round(((k + 0.5) / n) * (c.length - 1)))];
    const hw = w(k / n) / 2 + 0.6;
    P.stroke(cr([[p[0] - hw, p[1] - 1.6], [p[0], p[1] + 1.8], [p[0] + hw, p[1] - 1.6]], false, 4), 'rgba(98,58,58,0.6)', 1.4, { clip: b });
    P.stroke(cr([[p[0] - hw, p[1] + 0.2], [p[0], p[1] + 3.5], [p[0] + hw * 0.4, p[1] + 2]], false, 4), 'rgba(255,240,206,0.6)', 1, { clip: b });
  }
}, { out: OWN, lw: 1.7 });
// one frond, reaching right from its root: a single long feather, its leaflets slim and hanging, the upper side in the
// light and the under side in shade (v 0-2 its length; 3-5 the same ones at the back of the crown, deeper)
export const frondPiece = (v) => piece(`db:feather${v}`, [-8, -44, 94, 62], (P) => {
  const L = [70, 80, 60][v % 3];
  const dark = v > 2;
  const G = dark ? ['#8cc474', '#5cac70', '#3c8868', '#2c6c60'] : ['#dcf4a0', '#a4d878', '#5cb470', '#3c9468'];
  const N = 15;
  const rib = cr([[0, 0], [L * 0.32, -L * 0.23], [L * 0.7, -L * 0.13], [L, L * 0.25]], false, 12);
  const on = (u) => {
    const i = Math.min(rib.length - 2, Math.round(u * (rib.length - 1)));
    const d = [rib[i + 1][0] - rib[i][0], rib[i + 1][1] - rib[i][1]];
    const l = Math.hypot(...d) || 1;
    return [rib[i], d[0] / l, d[1] / l];
  };
  const side = (s) => {
    const pts = [[0, 0]];
    const veins = [];
    for (let k = 0; k <= N; k++) {
      const u = 0.07 + (0.9 * k) / N;
      const [p, dx, dy] = on(u);
      const len = L * 0.33 * Math.sin(Math.PI * (0.1 + 0.83 * u)) ** 0.85 * (s > 0 ? 1 : 0.62) * (0.9 + 0.2 * hash(k * 3 + v));
      const tip = [p[0] + dx * len * 0.72 - dy * s * len * 0.62, p[1] + dy * len * 0.72 + dx * s * len * 0.62 + len * (s > 0 ? 0.24 : 0.12)];
      const q = on(Math.min(1, u + 0.9 / N))[0];
      const bulge = [p[0] + (tip[0] - p[0]) * 0.5 - dx * len * 0.1 - dy * s * 1.4, p[1] + (tip[1] - p[1]) * 0.5 - dy * len * 0.1 + dx * s * 1.6];
      const notch = [q[0] + (tip[0] - p[0]) * 0.26, q[1] + (tip[1] - p[1]) * 0.26];
      pts.push(bulge, tip, [(tip[0] * 2 + notch[0]) / 3, (tip[1] * 2 + notch[1]) / 3 - 0.5 * s], notch);
      veins.push([p, [(p[0] + tip[0]) / 2, (p[1] + tip[1]) / 2 + 0.4 * s], tip]);
    }
    pts.push(rib.at(-1));
    const b = poly([...pts, ...rib.slice().reverse()]);
    P.add(b, s > 0 ? lin(0, -L * 0.2, L, L * 0.3, [[0, G[2]], [0.55, G[2]], [1, G[1]]]) : lin(0, -L * 0.36, L, L * 0.2, [[0, G[1]], [0.45, G[0]], [1, G[1]]]), true, { lw: 1.3 });
    veins.forEach((l, k) => P.stroke(l, s > 0 ? rgba(k % 2 ? G[3] : G[1], 0.6) : rgba(k % 2 ? G[2] : '#ffffff', 0.4), 1, { clip: b }));
    return b;
  };
  side(1);
  side(-1);
  P.stroke(rib, G[3], 2.4);
  P.stroke(rib.map(([x, y]) => [x, y - 0.5]), dark ? G[0] : '#f4fcc0', 1.2);
}, { out: OWN, lw: 1.3 });
// where they all spring from: a knot of brown fibre
export const heartPiece = () => piece('db:heart', [-11, -10, 11, 9], (P) => {
  P.add(poly(cr([[-8, 5], [-8.6, -1], [-5, -6], [0, -7.4], [5, -6], [8.6, -1], [8, 5], [0, 7]], true, 5)), lin(0, -7, 0, 7, [[0, '#a8c474'], [0.4, '#c8a47c'], [1, '#94685c']]), true, { lw: 1.4 });
  for (const x of [-5, -1.6, 1.8, 5]) P.stroke([[x * 0.6, -5], [x, 4]], 'rgba(98,58,58,0.55)', 1.1);
}, { out: OWN, lw: 1.4 });
export const cocoPiece = () => piece('db:coco', [-8, -8, 8, 9], (P) => {
  P.add(ell(0, 0, 5.4, 5.8), rad(0, 0, 7, [[0, '#d8a878'], [1, '#84564c']], -2, -2), true, { lw: 1.4 });
  // (its husk, in long fibres)
  for (const a of [-2.6, 0.2, 2.8]) P.stroke(cr([[a * 0.3, -5], [a, 0], [a * 0.4, 5]], false, 4), 'rgba(110,68,62,0.4)', 0.9);
}, { out: OWN, lw: 1.4 });

// ---------- Kuro's camp ----------
export const hammockPiece = (w) => piece(`db:hammock${w}`, [-w / 2 - 8, -8, w / 2 + 8, 40], (P) => {
  const h = w / 2;
  rope(P, [[-h, 0], [-h * 0.72, 13]], 2);
  rope(P, [[h, 0], [h * 0.72, 13]], 2);
  const lip = cr([[-h * 0.74, 10], [-h * 0.4, 20], [0, 24], [h * 0.4, 20], [h * 0.74, 10]], false, 7);
  const b = poly([...lip, ...cr([[h * 0.74, 10], [h * 0.46, 30], [0, 36], [-h * 0.46, 30], [-h * 0.74, 10]], false, 7)]);
  P.add(b, lin(0, 10, 0, 36, [[0, '#fff0d4'], [1, '#f0c4a8']]), true, { lw: 1.6 });
  for (let k = 0; k < 8; k++) {
    const x = -h * 0.62 + k * h * 0.178;
    P.stroke(cr([[x, 8], [x * 0.96, 24], [x * 0.8, 40]], false, 4), [CORAL[1], TEAL[2], '#ffc860'][k % 3], 4, { clip: b });
  }
  P.stroke(lip, '#fffaf0', 1.8, { clip: b });
  // a pillow at one end
  P.add(poly(cr([[-h * 0.66, 13], [-h * 0.6, 6], [-h * 0.4, 9], [-h * 0.32, 18], [-h * 0.46, 22]], true, 5)), lin(0, 6, 0, 22, [[0, '#ffffff'], [1, '#c8dcf4']]), true, { lw: 1.3 });
}, { out: OWN, lw: 1.6 });
export const hearthPiece = (front) => piece(`db:hearth${front}`, [-24, -44, 24, 8], (P) => {
  if (!front) {
    for (const s of [-1, 1]) drift(P, [[s * 19, 2], [s * 4, -38]], 4, 3 + s, { lw: 1.4 });
    P.stroke([[0, -36], [0, -27]], '#8e7690', 1.8);
    return;
  }
  for (const [a, b, s] of [[-11, -3, 3], [11, -3, 5]]) drift(P, [[a, b + 4], [-a * 0.5, b - 1]], 4.6, s, { lw: 1.3 });
  for (const [x, r] of [[-17, 6], [-8, 5], [1, 5.6], [10, 5], [18, 5.6]]) P.add(ell(x, 0, r, r * 0.76), rad(x, 0, r * 1.2, [[0, '#f4dce0'], [1, '#9c8094']], x - 2, -2), true, { lw: 1.4 });
}, { out: OWN, lw: 1.4 });
export const potPiece = () => piece('db:pot', [-15, -18, 15, 10], (P) => {
  P.stroke(cr([[-11, -6], [-7, -13], [0, -14.6], [7, -13], [11, -6]], false, 5), '#8e7690', 1.8);
  P.add(poly(cr([[-12, -7], [12, -7], [10, 3], [4, 7.6], [-4, 7.6], [-10, 3]], true, 5)), lin(-12, 0, 12, 0, [[0, '#c48c6c'], [0.4, '#a06c58'], [1, '#644048']]), true, { lw: 1.6 });
  P.detail(ell(0, -7, 11.4, 2.8), '#ffe0a0', { stroke: '#84585a', slw: 1.2 });
  P.detail(ell(-4, -7.2, 3, 1.2), CORAL[1]);
  P.detail(ell(4, -6.6, 2.4, 1), LEAF[1]);
}, { out: OWN, lw: 1.6 });
export const seatPiece = () => piece('db:seat', [-26, -24, 26, 8], (P) => {
  drift(P, [[-20, -5], [0, -6], [20, -5]], 14, 6, { lw: 1.6 });
  P.add(ell(20, -5, 4, 7), rad(20, -5, 7, [[0, '#f0d4b0'], [1, '#c49c80']]), true, { lw: 1.3 });
  P.detail(ell(20, -5, 2, 3.8), 'rgba(0,0,0,0)', { stroke: 'rgba(126,86,76,0.6)', slw: 0.9 });
  // a mug of something
  P.add(poly(cr([[-12, -20], [-3, -20], [-4, -12], [-11, -12]], true, 3)), lin(-12, 0, -3, 0, [[0, '#d8a878'], [1, '#94645c']]), true, { lw: 1.2 });
}, { out: OWN, lw: 1.6 });
export const boardPiece = () => piece('db:board', [-14, -92, 14, 8], (P) => {
  // her surfboard, stuck in the sand till there's a wave worth it (a bite out of its side: it was this big)
  const b = poly([...cr([[-9, 6], [-11, -30], [-10, -58], [-5, -80], [0, -88], [5, -80], [10, -58], [11, -33]], false, 6), ...cr([[11, -33], [5.4, -29], [7, -24], [3.4, -20], [7, -15], [5.6, -10], [10.4, -7]], false, 4), [9, 6]]);
  P.add(b, lin(-11, 0, 11, 0, [[0, '#fffaf0'], [1, '#f0d4c8']]), true, { lw: 1.7 });
  P.stroke([[0, -90], [0, 8]], 'rgba(180,120,110,0.7)', 1.3, { clip: b });
  for (const [y, c, w] of [[-60, TEAL[2], 8], [-50, '#ffc860', 5], [-43, CORAL[1], 4]]) P.stroke(cr([[-14, y + 5], [0, y - 4], [14, y + 5]], false, 5), c, w, { clip: b });
}, { out: OWN, lw: 1.7 });
// a shell a day, every day the wind hasn't blown
export const tallyPiece = () => piece('db:tally', [-34, -74, 34, 10], (P) => {
  for (const s of [-1, 1]) drift(P, [[s * 18, 8], [s * 17, -66]], 5.6, 4 + s, { lw: 1.5 });
  plank(P, -31, -64, 31, -44, 11, { lw: 1.6 });
  plank(P, -28, -43, 29, -18, 14, { c: ['#ecd8c4', '#cdb49c', '#a4866f', '#78594e', '#46302e'], lw: 1.6 });
  shellWord(P, 'NO WIND', 0, -49.4, 8.7, 7);
  for (let k = 0; k < 23; k++) {
    const x = -22.4 + (k % 9) * 5.6 + (hash(k) - 0.5);
    const y = -37 + Math.floor(k / 9) * 6.6 + (hash(k * 3) - 0.5);
    if (k % 5 === 4) whelk(P, x, y, 2, k, 0.7);
    else fan(P, x, y + 0.8, 2.4, (hash(k * 5) - 0.5) * 0.8, k * 3, 0.7);
  }
}, { out: OWN, lw: 1.6 });
// the stones round the tide pool
export const rimPiece = (v) => piece(`db:rim${v}`, [-26, -20, 26, 12], (P) => {
  for (const [x, y, r, k] of v ? [[8, 0, 9, 1], [-7, 1, 11, 0], [-18, 3, 6, 2]] : [[-9, 0, 10, 1], [6, 1, 12, 0], [19, 4, 6, 2]]) {
    const b = poly(cr([[x - r, y + 6], [x - r * 0.9, y - r * 0.4], [x - r * 0.2, y - r * 0.92], [x + r * 0.6, y - r * 0.7], [x + r, y], [x + r * 0.9, y + 7]], true, 6));
    P.add(b, lin(0, y - r, 0, y + 6, [[0, '#f4d4d0'], [0.5, '#b898a8'], [1, '#78607c']]), true, { lw: 1.6 });
    P.detail(ell(x - r * 0.1, y - r * 0.7, r * 0.6, r * 0.24), 'rgba(140,208,150,0.9)', { clip: b });
    if (k === 0) for (const d of [-4, 0, 4]) P.detail(ell(x + d, y + 1, 1.7, 1.4), '#fff6ea', { stroke: '#8c7484', slw: 0.8 });
  }
}, { out: OWN, lw: 1.6 });
