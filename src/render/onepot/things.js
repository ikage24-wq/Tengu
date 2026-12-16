// The smaller things on the Tea Terraces: Sencha's iced-tea stall and his list, the tins, the three tea pets, five kettles,
// the clipped bushes, the lemon tree, the pickers' strike, the table for two, the trays, the tipper, the three-minute glass,
// and the bubbles in the bubble tea.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, soft, INK, edge, CHINA, COBALT, LEAF, TEA, STONE, IRON, BAMBOO, WOOD, CLAY, GOLD, KNIT, LEMON, O, leaf, aLeaf, china, flower, tile, word, hoop, hedge, pole, pebble } from './paint.js';
import { num } from './hill.js';

const stroke = (P, pts, c, w, o) => P.stroke(cr(pts, false, 6), c, w, o);
const inked = (P, pts, c, w, lw = 2) => { stroke(P, pts, edge(c), w + lw * 1.3); stroke(P, pts, c, w); };
const ring = (x, y, rx, ry = rx, n = 24) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);

// ---------- the iced-tea stall ----------
export const STALL = { lamp: [58, -92], tap: [-22, -46], jar: [-22, -66] };
export const stall = () => piece('tea:stall', [-92, -152, 92, 4], (P) => {
  for (const x of [-64, 64]) pole(P, [x, 0], [x, -136], 8, { seed: x });
  // shelves of cups at the back
  P.add(rect(-60, -92, 120, 92), lin(0, -92, 0, 0, [[0, WOOD[3]], [1, WOOD[4]]]), true, { lw: 2.2 });
  for (let k = 0; k < 8; k++) P.stroke([[-60 + k * 16, -92], [-60 + k * 16, 0]], rgba(WOOD[5], 0.5), 1.4);
  P.add(rect(-58, -66, 116, 5), WOOD[1], true, { lw: 1.8 });
  for (let k = 0; k < 6; k++) {
    const x = 4 + k * 10;
    const s = P.add(poly(cr([[x - 4, -74], [x + 4, -74], [x + 3, -66], [x - 3, -66]], true, 3)), k % 3 === 1 ? COBALT[1] : CHINA[1], true, { lw: 1.5 });
    P.stroke([[x - 4, -71], [x + 4, -71]], k % 3 === 1 ? CHINA[0] : COBALT[2], 1.1, { clip: s });
  }
  // the counter, and the jar on it
  const c = P.add(rect(-72, -38, 144, 39), lin(0, -38, 0, 0, [[0, BAMBOO[1]], [0.5, BAMBOO[2]], [1, BAMBOO[3]]]), true, { lw: 2.4 });
  for (let k = 0; k < 18; k++) {
    const x = -72 + k * 8;
    P.stroke([[x, -38], [x, 0]], rgba(BAMBOO[4], 0.8), 1.4, { clip: c });
    P.stroke([[x + 2.4, -36], [x + 2.4, 0]], rgba(BAMBOO[0], 0.8), 1.4, { clip: c });
    P.stroke([[x, -20 + 12 * hash(k)], [x + 8, -20 + 12 * hash(k)]], rgba(BAMBOO[4], 0.6), 1.2, { clip: c });
  }
  P.add(soft(-80, -44, 160, 9, 3), lin(0, -44, 0, -35, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 2.3 });
  P.stroke([[-76, -41.6], [76, -41.6]], '#fff0cc', 1.5);
  const j = P.add(soft(-44, -88, 44, 44, 8), '#eafcfc', true, { lw: 2.2 });
  P.detail(rect(-44, -78, 44, 36), lin(0, -78, 0, -44, [[0, TEA[1]], [1, TEA[2]]]), { clip: j });
  for (const [x, y, r] of [[-34, -70, 0.2], [-18, -72, -0.3], [-10, -60, 0.4], [-28, -56, -0.2]]) P.detail(poly([[-5, -5], [5, -5], [5, 5], [-5, 5]].map(([a, b]) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)])), rgba('#ffffff', 0.6), { clip: j });
  P.detail(ell(-14, -50, 7, 7), LEMON[1], { clip: j });
  P.detail(ell(-14, -50, 5, 5), LEMON[2], { clip: j });
  P.stroke([[-39, -82], [-39, -50]], '#ffffff', 2.6, { clip: j });
  P.add(soft(-40, -94, 36, 8, 3), WOOD[1], true, { lw: 2 });
  P.add(soft(-27, -56, 10, 5, 2), GOLD[2], true, { lw: 1.7 });
  P.add(soft(-24, -52, 4, 6, 1.4), GOLD[1], true, { lw: 1.6 });
  // lemons in a bowl, and a pile of saucers
  for (const [x, y] of [[20, -52], [30, -53], [25, -58]]) { P.add(ell(x, y, 5.4, 4.6, 0.3), LEMON[2], true, { lw: 1.7 }); P.detail(ell(x - 1.6, y - 1.6, 1.8, 1.2), LEMON[0]); }
  china(P, poly(cr([[12, -51], [38, -51], [33, -44], [17, -44]], true, 4)), [12, -51, 38, -44], { lw: 1.9, shine: 0 });
  P.stroke([[14, -48.6], [36, -48.6]], COBALT[2], 1.5);
  for (let k = 0; k < 5; k++) P.add(soft(47, -47 - k * 3.2, 18, 3.4, 1.6), k % 2 ? COBALT[1] : CHINA[1], true, { lw: 1.4 });
  // the awning, tea-green and white, and the name on it
  const n = 8;
  for (let k = 0; k < n; k++) {
    const [a, b] = [-84 + (k * 168) / n, -84 + ((k + 1) * 168) / n];
    const [A, B] = [a * 0.82, b * 0.82];
    const s = P.add(poly([[A, -140], [B, -140], [b, -102], ...cr([[b, -102], [(a + b) / 2, -93], [a, -102]], false, 5)]), lin(0, -140, 0, -94, k % 2 ? [[0, '#fffdf0'], [1, '#e4e6d4']] : [[0, LEAF[2]], [1, LEAF[3]]]), true, { lw: 2.2 });
    P.stroke([[A + 4, -137], [a + 5, -106]], rgba('#ffffff', 0.5), 2, { clip: s });
  }
  P.add(soft(-74, -146, 148, 8, 3), BAMBOO[2], true, { lw: 2.2 });
  P.stroke([[-70, -144], [70, -144]], BAMBOO[0], 1.5);
  tile(P, 0, -118, 116, 29);
  word(P, 'ICED TEA', 0, -111, 14, { seed: 4 });
}, { ...O });
export const lantern = () => piece('tea:lantern', [-12, -4, 12, 32], (P) => {
  P.stroke([[0, -2], [0, 5]], INK, 1.8);
  const s = P.add(poly(cr([[-6, 6], [6, 6], [10, 15], [6, 24], [-6, 24], [-10, 15]], true, 5)), rad(0, 15, 13, [[0, '#fffbe0'], [0.6, '#ffe2a0'], [1, '#f2a858']]), true, { lw: 2 });
  for (const y of [10, 15, 20]) P.stroke(hoop(-10, 10, y - 1, 1.6), rgba('#b86c3c', 0.6), 0.9, { clip: s });
  P.add(rect(-5, 3, 10, 3.4), WOOD[3], true, { lw: 1.6 });
  P.add(rect(-5, 23.6, 10, 3.4), WOOD[3], true, { lw: 1.6 });
}, { ...O });

// ---------- the list ----------
export const LIST = { paper: [-12, -42], row: 5.6 };
export const list = () => piece('tea:list', [-42, -116, 42, 4], (P) => {
  for (const x of [-25, 25]) pole(P, [x, 2], [x, -110], 6.4, { seed: x });
  P.add(poly(cr([[-36, -106], [0, -114], [36, -106], [32, -101], [0, -108], [-32, -101]], true, 5)), WOOD[2], true, { lw: 2.1 });
  tile(P, 0, -76, 68, 50);
  word(P, '47', 0, -78, 17, { seed: 2 });
  word(P, 'STEPS', 0, -58, 12.5, { seed: 7 });
  // his long paper, rolled up at the bottom where it's got away from him
  const p = P.add(poly([[-18, -48], [18, -48], [19, -10], [-17, -10]]), lin(0, -48, 0, -10, [[0, '#fffdf0'], [1, '#e8e2cc']]), true, { lw: 1.9 });
  for (let r = 0; r < 6; r++) P.stroke([[-6, -42 + r * 5.6], [4 + 10 * hash(r * 3), -42 + r * 5.6]], rgba(INK, 0.5), 1.3, { clip: p });
  P.add(soft(-20, -12, 41, 9, 4.4), lin(0, -12, 0, -3, [[0, '#fffdf0'], [1, '#cfc8b0']]), true, { lw: 1.9 });
}, { ...O });

// ---------- the tea tins ----------
export const TIN = { lid: [-18, -56] };
export const tins = () => piece('tea:tins', [-54, -92, 54, 4], (P) => {
  const tin = (x, w, h, C, d) => {
    const s = P.add(poly([[x - w / 2, -h], [x + w / 2, -h], [x + w / 2, -2], ...hoop(x + w / 2, x - w / 2, -2, 3)]), lin(x - w / 2, 0, x + w / 2, 0, [[0, C[1]], [0.25, C[0]], [0.5, C[2]], [1, C[4]]]), true, { lw: 2.3 });
    for (const y of [-h + 6, -8]) P.stroke(hoop(x - w / 2, x + w / 2, y, 2.4), GOLD[1], 2.2, { clip: s });
    const r = P.add(ell(x, -h * 0.5, w * 0.31, h * 0.25), CHINA[1], true, { lw: 1.7 });
    if (d === 0) { aLeaf(P, x - 6, -h * 0.5 + 5, 13, -0.6, { clip: r }); aLeaf(P, x + 2, -h * 0.5 + 5, 11, -1.6, { clip: r, tone: 3 }); }
    else if (d === 1) flower(P, x, -h * 0.5, 7, { clip: r });
    else P.detail(ell(x, -h * 0.5, 5, 5), TEA[2], { clip: r });
  };
  tin(26, 38, 72, KNIT, 1);
  P.add(soft(6, -80, 40, 10, 3), KNIT[2], true, { lw: 2.2 });
  P.stroke([[10, -77], [40, -77]], KNIT[0], 1.5);
  P.add(ell(26, -82, 4, 3), GOLD[2], true, { lw: 1.7 });
  tin(-18, 44, 56, [LEAF[0], LEAF[1], LEAF[3], LEAF[4], LEAF[5]], 0);
  tin(8, 30, 34, COBALT, 2);
  P.add(soft(-9, -40, 34, 8, 3), COBALT[2], true, { lw: 2 });
  P.stroke([[-5, -37.6], [20, -37.6]], COBALT[0], 1.4);
  for (const [x, a] of [[-44, -1.2], [-40, -2.3], [44, -1], [48, -1.9]]) aLeaf(P, x, 1, 9, a, { tone: 2 });
}, { ...O });
export const tinlid = () => piece('tea:tinlid', [-28, -18, 28, 6], (P) => {
  const s = P.add(soft(-24, -9, 48, 11, 3), LEAF[3], true, { lw: 2.2 });
  P.stroke([[-20, -6], [18, -6]], LEAF[1], 1.7, { clip: s });
  P.add(ell(0, -11, 4.6, 3.4), GOLD[2], true, { lw: 1.8 });
}, { ...O });

// ---------- the three tea pets ----------
// little clay animals you pour tea over for luck; wet, they go gold
export const PETS = [-38, 0, 38];
export const pet = (k, wet) => piece(`tea:pet${k}:${wet ? 'gold' : 'clay'}`, [-20, -40, 22, 4], (P) => {
  const C = wet ? GOLD : CLAY;
  const f = (x, y, r) => rad(x - r * 0.35, y - r * 0.5, r * 1.6, [[0, C[0]], [0.4, C[1]], [0.75, C[2]], [1, C[3]]]);
  const eye = (x, y) => { P.detail(ell(x, y, 1.5, 1.8), C[5]); P.detail(ell(x - 0.4, y - 0.6, 0.5, 0.5), '#ffffff'); };
  if (k === 0) { // a toad, with a coin in its mouth
    P.add(poly(cr([[-15, 0], [-17, -10], [-10, -20], [4, -24], [15, -18], [17, -6], [14, 0]], true, 5)), f(0, -12, 17), true, { lw: 2.1 });
    for (const x of [-12, 11]) P.add(ell(x, -3, 6, 4), C[2], true, { lw: 1.8 });
    for (const x of [-4, 9]) { P.add(ell(x, -24, 5, 5), C[1], true, { lw: 1.9 }); eye(x + 0.6, -24); }
    stroke(P, [[-6, -15], [4, -12], [14, -15]], C[4], 1.5);
    P.add(ell(4, -10, 4.4, 4.4), GOLD[2], true, { lw: 1.5 });
    P.detail(rect(2.8, -11.2, 2.6, 2.6), GOLD[4]);
    for (const [x, y] of [[-9, -14], [-12, -9], [-5, -19]]) P.detail(ell(x, y, 1.6, 1.3), C[0]);
  } else if (k === 1) { // a pig, sitting very upright
    P.add(poly(cr([[-12, 0], [-14, -12], [-9, -22], [9, -22], [14, -12], [12, 0]], true, 5)), f(0, -12, 16), true, { lw: 2.1 });
    P.detail(ell(0, -8, 8, 7), rgba(C[0], 0.5));
    for (const s of [-1, 1]) { P.add(poly(cr([[s * 4, -33], [s * 13, -38], [s * 12, -27]], true, 4)), C[2], true, { lw: 1.8 }); P.add(ell(s * 7, -2, 4.6, 3), C[3], true, { lw: 1.7 }); }
    P.add(ell(0, -26, 11.4, 10), f(0, -26, 11), true, { lw: 2.1 });
    P.add(ell(0, -23.6, 4.8, 3.6), C[1], true, { lw: 1.6 });
    for (const s of [-1, 1]) { P.detail(ell(s * 1.7, -23.6, 0.9, 1.2), C[5]); eye(s * 6, -28); }
  } else { // a turtle, who's seen it all
    for (const x of [-11, 9]) P.add(ell(x, -3, 5, 4), C[2], true, { lw: 1.8 });
    inked(P, [[10, -8], [15, -16], [15, -22]], C[1], 6);
    P.add(ell(15, -24, 6, 5.4), C[1], true, { lw: 1.9 });
    stroke(P, [[14, -25], [16, -24], [18, -25]], C[5], 1.4);
    stroke(P, [[14, -21], [17, -21.6]], C[4], 1.1);
    const s = P.add(poly(cr([[-17, -5], [-13, -17], [-2, -22], [9, -16], [13, -5]], true, 6)), f(-3, -12, 16), true, { lw: 2.1 });
    for (const l of [[[-13, -10], [-5, -12], [-2, -21]], [[-5, -12], [2, -12], [9, -15]], [[2, -12], [3, -4]], [[-5, -12], [-7, -4]]]) P.stroke(l, C[4], 1.3, { clip: s });
  }
  if (wet) { P.detail(ell(-7, -17, 2.4, 4, 0.4), rgba('#ffffff', 0.95)); P.detail(ell(8, -10, 1.4, 2.4, 0.3), rgba('#ffffff', 0.8)); }
}, { ...O });
export const petTray = () => piece('tea:pettray', [-64, -12, 64, 6], (P) => {
  const s = P.add(poly([[-60, -7], [60, -7], [54, 3], [-54, 3]]), lin(0, -7, 0, 3, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.2 });
  for (let k = -5; k <= 5; k++) P.stroke([[k * 10.4, -5], [k * 10, 1]], rgba(WOOD[5], 0.8), 2, { clip: s });
  P.stroke([[-57, -6], [57, -6]], WOOD[0], 1.5, { clip: s });
}, { ...O });
export const card = (n) => piece(`tea:card${n}`, [-15, -28, 15, 14], (P) => {
  P.stroke([[0, -6], [0, 12]], edge(WOOD[1]), 3.6);
  P.stroke([[0, -6], [0, 12]], WOOD[1], 2);
  const s = china(P, soft(-12, -26, 24, 22, 4), [-12, -26, 12, -4], { round: false, shine: 0, lw: 2 });
  num(P, n, 0, -8.4, 13.6, { clip: s, c: n >= 9 ? KNIT[3] : COBALT[3], w: 0.2 });
}, { ...O });

// ---------- kettles ----------
// five of them, no two the same shape
const KET = [
  { w: 25, h: 30, b: [[-12, 0], [-25, -8], [-23, -22], [-11, -30], [11, -30], [23, -22], [25, -8], [12, 0]], dots: 1 },
  { w: 29, h: 34, b: [[-16, 0], [-29, -10], [-28, -24], [-13, -34], [13, -34], [28, -24], [29, -10], [16, 0]], dots: 0 },
  { w: 21, h: 39, b: [[-13, 0], [-21, -7], [-19, -28], [-9, -39], [9, -39], [19, -28], [21, -7], [13, 0]], dots: 2 },
  { w: 28, h: 25, b: [[-14, 0], [-28, -8], [-25, -19], [-12, -25], [12, -25], [25, -19], [28, -8], [14, 0]], dots: 3 },
  { w: 23, h: 33, b: [[-15, 0], [-23, -5], [-17, -24], [-10, -33], [10, -33], [17, -24], [23, -5], [15, 0]], dots: 1 },
];
export const HEARTH = 20;
export const KETTLE = KET.map((k, i) => ({ ...k, spout: [(i % 2 ? -1 : 1) * (k.w + 17), -HEARTH - k.h + 4], side: i % 2 ? -1 : 1, lid: -HEARTH - k.h }));
const IRONS = [['#b8d4cc', '#6c9c90', '#42706c', '#2c5052', '#1e393e'], IRON, ['#e0b8a4', '#ac6c5c', '#7c4844', '#573438', '#3a242c'], ['#c8cca4', '#8c9460', '#5f6a46', '#424c3c', '#2c3430'], ['#b8bce0', '#747cb0', '#4c5488', '#363c64', '#242846']];
export const kettle = (k) => piece(`tea:kettle${k}`, [-60, -104, 60, 4], (P) => {
  const { w, h, b, dots } = KET[k];
  const C = IRONS[k];
  const s = k % 2 ? -1 : 1;
  const up = ([x, y]) => [x, y - HEARTH];
  // the hearth: a ring of stones, its mouth in the middle
  for (let r = 0; r < 2; r++) for (let x = -28 + r * 5, n = 0; x < 28 - r * 5; n++) { const q = 11 + 5 * hash(k * 5 + r * 3 + n); pebble(P, x + q / 2, -4.6 - r * 9, q / 2 + 0.8, 5.4, k * 7 + n + r * 11, { out: true }); x += q; }
  P.add(poly(cr([[-11, 0], [-10, -11], [0, -15], [10, -11], [11, 0]], false, 5)), '#5a3838', true, { lw: 1.8 });
  // the bail
  const top = -h - 30;
  inked(P, [[-w * 0.74, -h * 0.8], [-w * 0.8, top + 14], [0, top], [w * 0.8, top + 14], [w * 0.74, -h * 0.8]].map(up), C[2], 4.2);
  stroke(P, [[-w * 0.5, top + 8], [0, top - 0.6], [w * 0.5, top + 8]].map(up), WOOD[1], 5);
  // the spout
  const sp = P.add(poly(ribbon([[s * (w - 8), -9], [s * (w + 8), -14], [s * (w + 17), -h + 4]].map(up), (u) => lerp(13, 6.5, u), { n: 8, caps: false })), lin(0, -HEARTH - h, 0, -HEARTH, [[0, C[1]], [1, C[3]]]), true, { lw: 2.2 });
  P.stroke([[s * (w + 4), -16], [s * (w + 14), -h + 8]].map(up), rgba(C[0], 0.8), 1.8, { clip: sp });
  const body = P.add(poly(cr(b.map(up), true, 6)), rad(-w * 0.4, -HEARTH - h * 0.75, w * 1.9, [[0, C[0]], [0.3, C[1]], [0.65, C[2]], [1, C[4]]]), true, { lw: 2.4 });
  const on = { clip: body };
  // a plum blossom cast on one, a half moon over a wave on the other
  if (dots === 1) {
    const y = -HEARTH - h * 0.4;
    if (k) { P.detail(poly(cr([[-5, y - 9], [3, y - 7], [6, y], [2, y + 6], [-6, y + 7], [0, y + 1], [-1, y - 5]], true, 5)), rgba(C[0], 0.75), on); P.stroke(cr([[-w, y + 11], [-12, y + 8], [-3, y + 12], [8, y + 8], [w, y + 11]], false, 6), rgba(C[0], 0.7), 1.6, on); }
    else { flower(P, 0, y, 9, { c: [C[0], mixHex(C[0], '#ffffff', 0.4), mixHex(C[0], C[1], 0.15), mixHex(C[0], C[1], 0.35), C[2]], mid: GOLD[1], clip: body }); for (const d of [-1, 1]) P.detail(leaf(d * 10, y + 4, 8, d > 0 ? -0.5 : Math.PI + 0.5), rgba(C[0], 0.55), on); }
  }
  if (dots === 0) {
    P.stroke(hoop(-w, w, -HEARTH - h * 0.66, 5), C[0], 1.4, on);
    for (let x = -3; x <= 3; x++) stroke(P, [[x * 9 - 4, -HEARTH - 12], [x * 9, -HEARTH - 17], [x * 9 + 4, -HEARTH - 12]], rgba(C[0], 0.8), 1.4, on);
  }
  if (dots === 2) for (let x = -4; x <= 4; x++) stroke(P, [[x * 5.6, -HEARTH - h], [x * 6.6, -HEARTH - h / 2], [x * 5, -HEARTH]], rgba(C[4], 0.7), 1.5, on);
  if (dots === 3) for (const [x, y] of [[-12, -10], [2, -13], [14, -9]]) for (let m = -1; m < 2; m++) aLeaf(P, x, y - HEARTH + 4, 8, -1.57 + m * 0.8, { C: [C[0], C[0], C[1], C[1], C[3], C[4]], clip: body });
  P.detail(ell(-w * 0.45, -HEARTH - h * 0.72, w * 0.2, h * 0.1, -0.5), rgba('#ffffff', 0.55), on);
  P.detail(ell(0, -HEARTH + 1, 15, 7), rgba('#ff9c48', 0.5), { clip: body, blur: 2.4 });
}, { ...O });
export const kettlelid = (k) => piece(`tea:kettlelid${k}`, [-18, -14, 18, 6], (P) => {
  const C = IRONS[k];
  const w = k === 3 ? 13 : 11;
  P.add(poly(cr([[-w, 1.6], [-w + 3, -3.4], [0, -5], [w - 3, -3.4], [w, 1.6], [0, 3]], true, 5)), lin(0, -5, 0, 3, [[0, C[0]], [0.5, C[1]], [1, C[3]]]), true, { lw: 2.1 });
  P.add(ell(0, -7.6, 3.6, 3.2), k === 2 ? GOLD[2] : C[1], true, { lw: 1.8 });
}, { ...O });

// ---------- clipped bushes ----------
export const bush = (k) => piece(`tea:bush${k}`, [-78, -104, 78, 4], (P) => {
  const g = (y0, y1) => lin(0, y0, 0, y1, [[0, LEAF[1]], [0.35, LEAF[2]], [0.8, LEAF[3]], [1, LEAF[4]]]);
  const all = [];
  const EDGE = edge(LEAF[3]);
  const add = (s, y0, y1) => { all.push(P.add(s, g(y0, y1), true, { lw: 2.1 })); };
  const handle = (hd) => { stroke(P, hd, EDGE, 13); stroke(P, hd, LEAF[3], 10); stroke(P, hd.map(([x, y]) => [x - 1, y - 2]), LEAF[2], 5); };
  P.add(soft(-18, -11, 36, 12, 3), lin(0, -11, 0, 0, [[0, CLAY[1]], [1, CLAY[3]]]), true, { lw: 2.2 });
  if (k === 0) { // a teapot
    add(poly(ribbon([[-30, -36], [-50, -42], [-58, -62], [-66, -68]], (u) => lerp(22, 10, u), { n: 8 })), -70, -30);
    handle([[30, -60], [54, -64], [58, -38], [32, -26]]);
    add(poly(cr([[-24, -8], [-40, -24], [-38, -50], [-18, -66], [18, -66], [38, -50], [40, -24], [24, -8]], true, 6)), -66, -8);
    add(poly(cr([[-20, -65], [0, -76], [20, -65], [0, -61]], true, 5)), -78, -60);
    add(ell(0, -82, 8, 8), -90, -74);
  } else { // a cup on its saucer
    add(poly(cr([[-46, -14], [0, -20], [46, -14], [30, -6], [-30, -6]], true, 6)), -20, -6);
    handle([[28, -56], [50, -58], [50, -36], [26, -32]]);
    add(poly(cr([[-34, -68], [34, -68], [31, -38], [16, -18], [-16, -18], [-31, -38]], true, 6)), -68, -18);
    P.detail(ell(0, -66, 29, 4.6), LEAF[4]);
    for (let n = 0; n < 12; n++) flower(P, -25 + n * 4.6, -67 + 2.6 * Math.sin(n * 2), 3.2, { c: ['#ffffff', '#ffffff', '#fff4f8', '#ffd0e4'] });
  }
  for (const s of all) for (let n = 0; n < 44; n++) P.detail(leaf(-64 + 128 * hash(n * 1.31 + k), -90 + 84 * hash(n * 2.17 + k), 4.6 + 2 * hash(n), TAU * hash(n * 3.3), 0.42), [LEAF[0], LEAF[1], LEAF[3], LEAF[4]][n % 4], { clip: s, alpha: 0.75 });
  P.detail(ell(-16, -52, 12, 8, -0.5), rgba(LEAF[0], 0.4), { clip: all[1], blur: 3 });
}, { ...O });

// ---------- the lemon tree ----------
export const TREE = { drop: [-30, -72] };
const oneLemon = (P, x, y, r) => { const s = P.add(ell(x, y, 6.2, 7.6, r), rad(x - 2, y - 3, 10, [[0, LEMON[0]], [0.4, LEMON[2]], [1, LEMON[3]]]), true, { lw: 1.9 }); P.detail(ell(x - 2, y - 3, 1.6, 2.4, r), '#ffffff', { clip: s }); };
export const lemontree = () => piece('tea:lemontree', [-72, -146, 72, 6], (P) => {
  const pot = china(P, poly(cr([[-20, -16], [20, -16], [15, 2], [-15, 2]], true, 4)), [-20, -16, 20, 2], { lw: 2.2 });
  P.stroke(hoop(-20, 20, -11, 2), COBALT[2], 2.2, { clip: pot });
  const tr = P.add(poly(ribbon([[0, -14], [-3, -42], [3, -66]], (u) => lerp(11, 8, u), { n: 8 })), lin(-6, 0, 8, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.3 });
  stroke(P, [[-3, -18], [-5, -42], [0, -62]], rgba(WOOD[0], 0.7), 1.5, { clip: tr });
  for (const l of [[[0, -58], [-24, -70], [-34, -82]], [[2, -60], [22, -72], [34, -88]]]) { stroke(P, l, edge(WOOD[2]), 7); stroke(P, l, WOOD[2], 4.6); }
  const bl = [[-36, -88, 26, 21], [34, -92, 27, 22], [-14, -112, 29, 23], [20, -118, 25, 20], [0, -90, 30, 22]];
  const all = new Path2D();
  for (const [x, y, a, b] of bl) all.addPath(poly(cr(Array.from({ length: 13 }, (_, i) => { const q = (i / 13) * TAU; const r = i % 2 ? 1.07 : 0.95; return [x + Math.cos(q) * a * r, y + Math.sin(q) * b * r]; }), true, 4)));
  P.add(all, lin(0, -140, 0, -66, [[0, LEAF[2]], [0.5, LEAF[3]], [1, LEAF[4]]]), true, { lw: 2.5 });
  for (const [x, y, a, b] of bl) P.detail(ell(x - 4, y - 7, a * 0.72, b * 0.6), rgba(LEAF[2], 0.9), { clip: all, blur: 2 });
  for (let n = 0; n < 130; n++) {
    const q = bl[n % 5];
    const a = hash(n * 1.7) * TAU;
    const r = Math.sqrt(hash(n * 2.9));
    const [x, y] = [q[0] + Math.cos(a) * r * q[2], q[1] + Math.sin(a) * r * q[3]];
    const up = (q[1] - y) / q[3];
    aLeaf(P, x, y, 9 + 4 * hash(n), -1.57 + 2.6 * (hash(n * 5.1) - 0.5), { clip: all, tone: up > 0.3 ? 1 : up > -0.3 ? 2 : 3 });
  }
  for (const [x, y, r] of [[-48, -78, 0.3], [-14, -76, -0.3], [12, -78, 0.2], [44, -76, -0.2], [-30, -106, 0.4], [6, -106, -0.2], [36, -104, 0.3], [18, -130, 0], [-10, -126, 0.2]]) { oneLemon(P, x, y, r); aLeaf(P, x, y - 7, 8, -0.5 + r, { tone: 2 }); }
}, { ...O });
export const onelemon = () => piece('tea:onelemon', [-10, -11, 10, 11], (P) => oneLemon(P, 0, 0, 0), { ...O });

// ---------- on strike ----------
export const BANNER = { y: -118, w: 148, h: 42 };
export const bannerpoles = () => piece('tea:bannerpoles', [-94, -132, 94, 4], (P) => { for (const x of [-84, 84]) { pole(P, [x, 2], [x, -124], 7, { seed: x + 90 }); P.add(ell(x, -127, 4.4, 4.4), KNIT[2], true, { lw: 1.8 }); } }, { ...O });
export const banner = () => piece('tea:banner', [-84, -8, 84, 50], (P) => {
  const { w, h } = BANNER;
  const top = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [lerp(-w / 2, w / 2, u), 5 * Math.sin(Math.PI * u)]; });
  const s = P.add(poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y + h - 3])]), lin(0, 0, 0, h, [[0, '#fffdf2'], [1, '#eadfca']]), true, { lw: 2.3 });
  for (const d of [4, h - 8]) P.stroke(top.map(([x, y]) => [x, y + d]), KNIT[2], 2.6, { clip: s });
  for (const x of [-52, -18, 22, 56]) P.stroke([[x, 0], [x + 3, h + 4]], rgba('#b89c84', 0.25), 4, { clip: s });
  for (const d of [-1, 1]) { P.stroke([[(d * w) / 2, 2], [d * 82, 0]], INK, 2.2); P.stroke([[(d * w) / 2, h - 5], [d * 82, h - 3]], INK, 2.2); }
  word(P, 'TEA BREAK', 0, 33, 18.5, { seed: 11 });
}, { ...O });
// no words on these: they've drawn what they want
export const placard = (k) => piece(`tea:placard${k}`, [-22, -70, 22, 4], (P) => {
  P.stroke([[0, 2], [0, -40]], edge(WOOD[1]), 5.2);
  P.stroke([[0, 2], [0, -40]], WOOD[1], 3.2);
  const s = P.add(soft(-18, -66, 36, 30, 3), '#fff8e4', true, { lw: 2.1 });
  const on = { clip: s };
  if (k === 0) {
    P.detail(poly(cr([[-9, -54], [9, -54], [6, -43], [-6, -43]], true, 4)), KNIT[2], on);
    stroke(P, [[9, -52], [14, -50], [7, -46]], KNIT[2], 2, on);
    for (const x of [-4, 1, 6]) stroke(P, [[x - 1, -57], [x + 1, -60], [x - 1, -63]], KNIT[2], 1.5, on);
  } else {
    P.stroke(ring(0, -51, 10), COBALT[3], 2.2, on);
    P.stroke([[0, -51], [0, -58]], COBALT[3], 2, on);
    P.stroke([[0, -51], [6, -49]], COBALT[3], 2, on);
  }
}, { ...O });
export const camp = () => piece('tea:camp', [-32, -74, 32, 4], (P) => {
  for (const [a, b] of [[[-24, 2], [3, -64]], [[24, 2], [-3, -64]]]) pole(P, a, b, 4.6, { each: 22, lw: 1.9 });
  P.stroke([[0, -60], [0, -44]], INK, 2);
  for (const l of [[[-14, -2], [13, -6]], [[14, -2], [-12, -7]]]) { P.stroke(l, edge(WOOD[2]), 7.4); P.stroke(l, WOOD[2], 5); }
  for (let k = -2; k <= 2; k++) pebble(P, k * 9, 0, 5, 3.4, k + 9, { out: true });
}, { ...O });
export const camppot = () => piece('tea:camppot', [-18, -6, 18, 26], (P) => {
  stroke(P, [[-11, 8], [0, -3], [11, 8]], INK, 2);
  const s = china(P, poly(cr([[-12, 6], [12, 6], [14, 15], [7, 22], [-7, 22], [-14, 15]], true, 5)), [-14, 6, 14, 22], { lw: 2 });
  P.stroke(hoop(-14, 14, 11, 2), COBALT[2], 1.8, { clip: s });
  P.add(poly(cr([[-9, 6], [0, 1], [9, 6], [0, 8]], true, 4)), CHINA[1], true, { lw: 1.8 });
}, { ...O });
export const cushion = (k) => piece(`tea:cushion${k}`, [-18, -12, 18, 4], (P) => {
  const C = [KNIT, COBALT, LEAF][k];
  const s = P.add(poly(cr([[-14, -1], [-13, -7], [0, -9], [13, -7], [14, -1], [0, 1.4]], true, 5)), lin(0, -9, 0, 1, [[0, C[1]], [1, C[3]]]), true, { lw: 2 });
  P.stroke(hoop(-13, 13, -4, 2), C[0], 1.2, { clip: s });
}, { ...O });

// ---------- the table for two ----------
export const TABLE = { cups: [-9, 9], y: -40 };
export const table = () => piece('tea:table', [-60, -60, 60, 4], (P) => {
  for (const s of [-1, 1]) { // two stools: one worn, one hardly sat on
    const x = s * 43;
    for (const d of [-7, 7]) { P.stroke([[x + d, 1], [x + d * 0.7, -15]], edge(WOOD[2]), 4.8); P.stroke([[x + d, 1], [x + d * 0.7, -15]], WOOD[2], 2.8); }
    P.add(poly(cr([[x - 10, -19], [x, -25], [x + 10, -19]], false, 5)), s < 0 ? KNIT[2] : COBALT[1], true, { lw: 1.9 });
    P.add(soft(x - 11, -20, 22, 6, 3), s < 0 ? WOOD[1] : WOOD[0], true, { lw: 2 });
  }
  P.add(poly([[-5, 1], [-3, -24], [3, -24], [5, 1]]), WOOD[2], true, { lw: 2.1 });
  P.add(soft(-13, -3, 26, 5, 2), WOOD[2], true, { lw: 2 });
  P.add(soft(-27, -30, 54, 7, 3), lin(0, -30, 0, -23, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 2.2 });
  for (const x of [-15, 15]) { const s = china(P, poly(cr([[x - 5.4, -39], [x + 5.4, -39], [x + 3.6, -31], [x - 3.6, -31]], true, 3)), [x - 5, -39, x + 5, -31], { lw: 1.7, shine: 0 }); P.stroke([[x - 5, -36], [x + 5, -36]], x < 0 ? KNIT[2] : COBALT[2], 1.4, { clip: s }); }
  P.add(soft(-2.4, -38, 4.8, 8, 1.6), '#eafafa', true, { lw: 1.4 });
  P.stroke([[0, -37], [1, -46]], LEAF[4], 1.5);
  flower(P, 1, -48, 4.4, { c: ['#ffffff', '#fff0f6', '#ffb4d4', '#f06cac'] });
}, { ...O });

// ---------- drying, and knocking ----------
export const TRAY = [{ x: -44, y: -34 }, { x: 0, y: -50 }, { x: 44, y: -34 }];
export const rack = () => piece('tea:rack', [-80, -64, 80, 4], (P) => {
  for (const { x, y } of TRAY) for (const d of [-14, 14]) pole(P, [x + d, 2], [x - d * 0.4, y + 2], 4.4, { each: 20, lw: 1.8, seed: x + d });
}, { ...O });
export const tray = () => piece('tea:tray', [-30, -10, 30, 12], (P) => {
  const s = P.add(poly([...hoop(-26, 26, -1, -4.6), ...hoop(26, -26, 0, 8)]), lin(0, -5, 0, 8, [[0, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 2.1 });
  P.detail(ell(0, -1, 22, 3.6), BAMBOO[4], { clip: s });
  for (let k = 0; k < 26; k++) P.detail(leaf(-19 + 38 * hash(k * 1.9), -2 + 3 * hash(k * 2.7), 5, 0.8 * (hash(k) - 0.5), 0.3), [LEAF[2], LEAF[3], LEAF[4]][k % 3], { clip: s });
  for (let k = -6; k <= 6; k++) P.stroke([[k * 4.2, 2], [k * 3.6, 8]], rgba(BAMBOO[4], 0.7), 1, { clip: s });
}, { ...O });
export const TIP = { pivot: [0, -34], spout: [-12, -69] };
export const tipperBack = () => piece('tea:tipperback', [-34, -84, 40, 4], (P) => {
  pole(P, [-26, 2], [-26, -80], 7, { seed: 3 });
  P.add(poly(ribbon([[-30, -70], [-12, -69]], () => 7, { n: 2 })), BAMBOO[1], true, { lw: 2 });
  pebble(P, 20, -5, 13, 8, 4, { out: true });
  pebble(P, 24, -1, 9, 5, 9, { out: true });
  P.add(poly(cr([[-22, -10], [4, -10], [0, 2], [-18, 2]], true, 4)), STONE[2], true, { lw: 2.2 });
  P.detail(ell(-9, -9, 11, 2.2), LEAF[1]);
}, { ...O });
export const tipperTube = () => piece('tea:tippertube', [-32, -10, 32, 10], (P) => {
  const s = P.add(poly([[-27, -5], [25, -5.4], [25, 5.4], [-20, 5]]), lin(0, -5, 0, 5, [[0, BAMBOO[0]], [0.4, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 2.2 });
  for (const x of [-8, 10]) P.stroke([[x, -6], [x, 6]], BAMBOO[4], 1.8, { clip: s });
  P.detail(ell(-22, -2, 4, 3), BAMBOO[5], { clip: s });
  P.add(ell(0, 0, 3, 3), WOOD[3], true, { lw: 1.6 });
}, { ...O });
export const tipperFront = () => piece('tea:tipperfront', [-8, -44, 8, 4], (P) => pole(P, [0, 2], [0, -40], 5.4, { each: 18, seed: 7 }), { ...O });

// a bamboo arm that dunks a tea bag: the post, the arm (from its pivot, out to the left) and the bag (from the end of it)
export const DUNK = { top: -124, arm: 86 };
export const dunkpost = () => piece('tea:dunkpost', [-18, -140, 22, 6], (P) => {
  pole(P, [4, 3], [0, DUNK.top - 6], 9, { seed: 12 });
  for (const y of [DUNK.top + 4, DUNK.top + 8]) P.stroke([[-5, y], [6, y + 1]], '#d8b088', 2.4);
  P.stroke(cr([[4, -44], [12, -54], [15, -64]], false, 5), BAMBOO[3], 2.4);
  for (const [a, l] of [[-0.3, 13], [0.5, 11], [-1.2, 10]]) aLeaf(P, 14, -62, l, a, { tone: 2 });
}, { ...O });
export const dunkarm = () => piece('tea:dunkarm', [-96, -14, 30, 26], (P) => {
  pole(P, [20, -1], [-DUNK.arm, 0], 6.4, { seed: 5 });
  P.stroke([[16, 2], [16, 8]], '#d8b088', 2.4);
  pebble(P, 16, 14, 9, 8, 6, { out: true });
  P.add(ell(0, 0, 3.6, 3.6), WOOD[3], true, { lw: 1.8 });
}, { ...O });
export const BAG = 96; // how far the bag hangs under the arm
export const dunkbag = () => piece('tea:dunkbag', [-18, -6, 18, BAG + 34], (P) => {
  P.stroke([[0, -2], [0, BAG]], '#b09a88', 3.2); P.stroke([[0, -2], [0, BAG]], '#f6ecd8', 1.8);
  const s = P.add(poly([[-5, BAG - 4], [5, BAG - 4], [13, BAG + 6], [13, BAG + 30], [-13, BAG + 30], [-13, BAG + 6]]), lin(-13, 0, 13, 0, [[0, '#fffdf2'], [0.6, '#f4ecd2'], [1, '#d4c4a4']]), true, { lw: 2.2 });
  P.detail(poly(cr([[-13, BAG + 17], [-4, BAG + 13], [5, BAG + 17], [13, BAG + 13], [13, BAG + 30], [-13, BAG + 30]], true, 4)), rgba(TEA[4], 0.62), { clip: s });
  for (let k = 0; k < 12; k++) P.detail(ell(-10 + 20 * hash(k * 1.7), BAG + 18 + 10 * hash(k * 2.9), 2.2, 1.1, hash(k) * 3), rgba(TEA[5], 0.7), { clip: s });
  for (const x of [-8, -3, 2]) P.stroke([[x, BAG + 6], [x, BAG + 11]], rgba('#b8a480', 0.6), 1.1, { clip: s });
  P.add(rect(-5, BAG - 5, 10, 4), '#c8d0d8', true, { lw: 1.4 });
}, { ...O });
// three bamboo steamers, one on another: a basket (with what's in it), and the lid
export const STEAM = [0, -19, -38];
export const basketful = (k) => piece(`tea:steamer${k}`, [-32, -32, 32, 4], (P) => {
  const bun = (x, r, c) => { const b = P.add(poly(cr([[x - r, -15], [x - r * 0.86, -21], [x, -15 - r * 1.15], [x + r * 0.86, -21], [x + r, -15]], false, 6)), c, true, { lw: 1.8 }); for (const a of [-1, 0, 1]) P.stroke([[x + a * 2, -13 - r * 1.1], [x + a * r * 0.5, -17]], rgba('#b89c88', 0.7), 1.1, { clip: b }); };
  if (k === 0) { bun(-12, 10, '#fffaf0'); bun(11, 10, '#fff2ea'); } else if (k === 1) { bun(-13, 9, LEAF[0]); bun(4, 10, '#fffaf0'); bun(17, 7, LEAF[1]); } else { bun(-9, 11, '#ffe0e4'); bun(13, 9, '#fffaf0'); }
  const s = P.add(soft(-27, -17, 54, 18, 3), lin(-27, 0, 27, 0, [[0, BAMBOO[1]], [0.3, BAMBOO[0]], [1, BAMBOO[3]]]), true, { lw: 2.3 });
  P.detail(rect(-28, -5, 56, 2.2), rgba(BAMBOO[4], 0.55), { clip: s });
  P.detail(rect(-28, -13, 56, 1.8), rgba(BAMBOO[4], 0.45), { clip: s });
  for (const x of [-16, 14]) for (const d of [-1.6, 1.6]) P.stroke([[x + d, -17], [x + d, 1]], rgba(WOOD[3], 0.7), 1.3, { clip: s });
}, { ...O });
export const steamlid = () => piece('tea:steamlid', [-34, -20, 34, 6], (P) => {
  const s = P.add(poly(cr([[-29, 1], [-25, -6], [0, -11], [25, -6], [29, 1]], false, 6)), lin(0, -11, 0, 1, [[0, BAMBOO[0]], [1, BAMBOO[2]]]), true, { lw: 2.3 });
  for (let k = -5; k <= 5; k++) P.stroke([[k * 5 - 8, 2], [k * 5 + 8, -12]], rgba(BAMBOO[3], 0.55), 1.2, { clip: s });
  P.add(ell(0, -12, 4, 3), WOOD[1], true, { lw: 1.8 });
}, { ...O });

// the bamboo that keeps the tower of cups filled: a tall one, and one across the top of it with the tea coming out of its end
export const FILL = [-13, -168];
export const filler = () => piece('tea:filler', [-124, -200, 4, 4], (P) => {
  pole(P, [-104, 2], [-104, -190], 8, { seed: 12 });
  pole(P, [-100, -146], [-62, -173], 5, { seed: 2 });
  pole(P, [-118, -182], [-14, -170], 9, { seed: 6, each: 30 });
  P.detail(ell(-14, -170, 2.4, 4, 0.1), TEA[3]);
  for (let k = 0; k < 3; k++) P.stroke([[-110, -187 + k * 4], [-98, -185 + k * 4]], k % 2 ? '#f0dcb4' : '#b08c68', 2.8);
}, { ...O });

// ---------- the three-minute glass ----------
export const TIMER = { y: -62, h: 48, r: 25 };
export const timerBulb = () => { const { h, r } = TIMER; return poly(cr([[-r, -h + 4], [r, -h + 4], [r + 1, -h + 16], [r * 0.7, -15], [3.4, -2], [3.4, 2], [r * 0.7, 15], [r + 1, h - 16], [r, h - 4], [-r, h - 4], [-r - 1, h - 16], [-r * 0.7, 15], [-3.4, 2], [-3.4, -2], [-r * 0.7, -15], [-r - 1, -h + 16]], true, 4)); };
export const timerStand = () => piece('tea:timerstand', [-54, -74, 54, 4], (P) => {
  for (const s of [-1, 1]) { P.add(poly([[s * 48, 2], [s * 38, 2], [s * 36, -62], [s * 44, -62]]), WOOD[2], true, { lw: 2.2 }); P.stroke([[s * 42, -2], [s * 39, -58]], WOOD[0], 1.6); P.add(ell(s * 40, -62, 7, 7), GOLD[2], true, { lw: 2.1 }); }
  P.add(soft(-50, -5, 100, 7, 3), WOOD[2], true, { lw: 2.2 });
  P.stroke([[-46, -3], [46, -3]], WOOD[0], 1.4);
}, { ...O });
export const timerGlass = () => piece('tea:timerglass', [-40, -58, 40, 58], (P) => {
  const { h, r } = TIMER;
  P.stroke([[-36, 0], [-30, 0]], edge(WOOD[1]), 7);
  P.stroke([[30, 0], [36, 0]], edge(WOOD[1]), 7);
  for (const x of [-r - 6, r + 6]) { P.stroke([[x, -h], [x, h]], edge(WOOD[1]), 5.6); P.stroke([[x, -h], [x, h]], WOOD[1], 3.4); }
  const s = timerBulb();
  const l = cr([[r, -h + 4], [r + 1, -h + 16], [r * 0.7, -15], [3.4, -2], [3.4, 2], [r * 0.7, 15], [r + 1, h - 16], [r, h - 4]], false, 4);
  for (const d of [-1, 1]) P.stroke(l.map(([x, y]) => [x * d, y]), '#8aa6bc', 1.8);
  P.detail(s, rgba('#f0ffff', 0.14));
  for (const q of [-1, 1]) stroke(P, [[-r + 5, q * (h - 8)], [-r + 5, q * (h - 20)], [-r * 0.5, q * 16]], rgba('#ffffff', 0.95), 2.6, { clip: s });
  for (const q of [-1, 1]) { const c = P.add(soft(-r - 10, q * h - 5, (r + 10) * 2, 10, 4), lin(0, q * h - 5, 0, q * h + 5, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 2.2 }); P.stroke([[-r - 5, q * h - 2.6], [r + 5, q * h - 2.6]], '#fff0cc', 1.4, { clip: c }); }
}, { ...O });

// ---------- bubble tea ----------
export const pearl = (r) => piece(`tea:pearl${r}`, [-r - 4, -r - 4, r + 4, r + 4], (P) => {
  const s = P.add(ell(0, 0, r, r), rad(-r * 0.3, -r * 0.4, r * 1.6, [[0, '#a06a60'], [0.35, '#6a3e44'], [0.75, '#40242e'], [1, '#2a1620']]), true, { lw: r > 16 ? 2.2 : 1.7 });
  P.detail(ell(-r * 0.34, -r * 0.42, r * 0.28, r * 0.17, -0.6), rgba('#fff6ea', 0.95), { clip: s });
  P.detail(ell(-r * 0.05, -r * 0.62, r * 0.09, r * 0.06), '#ffffff', { clip: s });
  stroke(P, [[r * 0.1, r * 0.8], [r * 0.6, r * 0.5], [r * 0.82, 0]], rgba('#d89a80', 0.55), Math.max(1, r * 0.1), { clip: s });
}, { ...O });
export const straw = () => piece('tea:straw', [-14, -112, 40, 4], (P) => {
  const s = P.add(poly([[-9, 2], [9, 2], [31, -102], [13, -106]]), '#fff6ec', true, { lw: 2.3 });
  for (let k = 0; k < 7; k++) { const u = k / 7; const [x, y] = [lerp(0, 22, u), lerp(0, -104, u)]; P.detail(poly([[x - 16, y], [x + 16, y - 10], [x + 16, y - 18], [x - 16, y - 8]]), k % 2 ? KNIT[1] : KNIT[2], { clip: s }); }
  P.stroke([[-5, 0], [17, -104]], rgba('#ffffff', 0.8), 2.2, { clip: s });
  P.add(ell(22, -104, 9.4, 3, 0.2), '#e8c4b8', true, { lw: 2 });
}, { ...O });

// ---------- green things ----------
const YOUNG = ['#d8f0a8', '#a8cc70', '#78a850', '#4f8048', '#345c40', '#20403a'];
export const bamboo = (k) => piece(`tea:bamboo${k}`, [-46, -178, 46, 4], (P) => {
  for (let m = 0; m < 4; m++) {
    const x = -22 + m * 14 + 5 * hash(k * 3 + m);
    const h = 104 + 60 * hash(k * 7 + m * 1.9);
    const b = 9 * (hash(k + m * 4.1) - 0.5);
    pole(P, [x, 2], [x + b, -h], 6.6 - (m % 2) * 1.4, { C: m % 2 ? YOUNG : BAMBOO, each: 24, seed: k + m });
    for (let n = 0; n < 7; n++) {
      const u = 0.45 + 0.55 * hash(k + n * 2.1 + m);
      for (let q = 0; q < 3; q++) P.detail(leaf(x + b * u, -h * u, 17 + 7 * hash(q + n), (n % 2 ? 0.02 + q * 0.44 : 3.12 - q * 0.44), 0.17), [LEAF[2], LEAF[1], LEAF[3]][(q + n) % 3]);
    }
  }
}, { ...O });
export const tearow = (w, k) => piece(`tea:row:${w}:${k}`, [-8, -44, w + 8, 4], (P) => hedge(P, 0, w, 0, 26 + 4 * hash(k), { seed: k * 3 + 1 }), { ...O });
export const basket = () => piece('tea:basket', [-22, -36, 22, 4], (P) => {
  const s = P.add(poly(cr([[-15, -18], [15, -18], [12, 0], [-12, 0]], true, 4)), lin(0, -18, 0, 0, [[0, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 2.1 });
  for (let k = -3; k <= 3; k++) P.stroke([[k * 4.4, -18], [k * 3.8, 0]], rgba(BAMBOO[4], 0.7), 1.2, { clip: s });
  for (const y of [-13, -7]) P.stroke([[-16, y], [16, y]], rgba(BAMBOO[4], 0.7), 1.2, { clip: s });
  for (let k = 0; k < 11; k++) aLeaf(P, -12 + k * 2.4, -17, 9 + 3 * hash(k), -1.57 + (k - 5) * 0.16, { tone: 1 + (k % 2) });
  inked(P, [[-14, -18], [0, -31], [14, -18]], BAMBOO[2], 2, 1);
}, { ...O });

export const thingPieces = () => [stall(), lantern(), list(), tins(), tinlid(), petTray(), ...[0, 1, 2].flatMap((k) => [pet(k, false), pet(k, true)]), ...[4, 5, 6, 7, 8, 9, 10].map(card), ...[0, 1, 2, 3, 4].flatMap((k) => [kettle(k), kettlelid(k)]), bush(0), bush(1), lemontree(), onelemon(), bannerpoles(), banner(), placard(0), placard(1), camp(), camppot(), cushion(0), cushion(1), cushion(2), table(), rack(), tray(), tipperBack(), tipperTube(), tipperFront(), filler(), dunkpost(), dunkarm(), dunkbag(), basketful(0), basketful(1), basketful(2), steamlid(), timerStand(), timerGlass(), pearl(24), pearl(8), pearl(6), straw(), bamboo(0), bamboo(1), basket()];
