// The big china: the sleeping teapot and its cosy, the big glass at the bottom of the hill, the cups you come in and go out
// by, the great matcha bowl, the pots that bloom, the tower of cups.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, INK, edge, CHINA, COBALT, LEAF, TEA, MATCHA, STONE, BAMBOO, WOOD, GOLD, KNIT, PINK, O, aLeaf, china, flower, spray, curl, tile, word, wordWidth, hoop, pole } from './paint.js';
import { GLASS } from './layout.js';

// ---------- the sleeping teapot ----------
export const POT = { w: 136, h: 172, tip: [-322, -122], lid: -150, window: [-34, -78], cosy: -116 };
const SPOUT = [[-112, -50], [-176, -50], [-236, -84], [-276, -112], [-322, -124]];
export const bail = () => piece('tea:bail', [-124, -290, 124, -96], (P) => {
  const l = [[-108, -112], [-114, -190], [-70, -262], [0, -278], [70, -262], [114, -190], [108, -112]];
  const s = P.add(poly(ribbon(l, () => 13, { n: 10 })), lin(0, -280, 0, -110, [[0, BAMBOO[0]], [0.3, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 2.4 });
  const c = cr(l, false, 10);
  for (let k = 5; k < c.length - 3; k += 7) { const [a, b] = [c[k], c[k + 1]]; const q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const n = [-(b[1] - a[1]) / q * 7, (b[0] - a[0]) / q * 7]; P.stroke([[a[0] - n[0], a[1] - n[1]], [a[0] + n[0], a[1] + n[1]]], BAMBOO[4], 2, { clip: s }); P.stroke([[a[0] - n[0] + 2, a[1] - n[1]], [a[0] + n[0] + 2, a[1] + n[1]]], BAMBOO[0], 1.4, { clip: s }); }
  for (const d of [-1, 1]) P.add(ell(d * 108, -112, 9, 9), GOLD[2], true, { lw: 2.2 });
}, { ...O });
const BODY = [[-70, 0], [-112, -22], [-134, -64], [-130, -106], [-98, -142], [-46, -158], [0, -161], [46, -158], [98, -142], [130, -106], [134, -64], [112, -22], [70, 0]];
export const pot = () => piece('tea:pot', [-336, -176, 150, 4], (P) => {
  const sp = P.add(poly(ribbon(SPOUT, (u) => lerp(48, 15, u ** 0.7), { n: 10, caps: false })), lin(0, -130, 0, -20, [[0, CHINA[0]], [0.5, CHINA[1]], [1, CHINA[3]]]), true, { lw: 2.5 });
  P.stroke(cr(SPOUT.map(([x, y]) => [x, y - 5]), false, 8), '#ffffff', 4, { clip: sp });
  for (const u of [0.22, 0.3, 0.86, 0.93]) { const c = cr(SPOUT, false, 10); const i = Math.floor(u * (c.length - 2)); const [a, b] = [c[i], c[i + 1]]; const q = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = [-(b[1] - a[1]) / q * 26, (b[0] - a[0]) / q * 26]; P.stroke([[a[0] - n[0], a[1] - n[1]], [a[0] + n[0], a[1] + n[1]]], COBALT[2], u > 0.9 ? 1.4 : 3.2, { clip: sp }); }
  spray(P, [[-150, -50], [-196, -62], [-232, -84], [-262, -104]], { clip: sp, l: 10, n: 7, w: 1.6 });
  P.add(ell(POT.tip[0], POT.tip[1] - 1.5, 4.6, 7.6, 0.36), GOLD[2], true, { lw: 2 });
  P.add(poly([[-76, 2], [-68, -12], [68, -12], [76, 2]]), lin(0, -12, 0, 2, [[0, CHINA[2]], [1, CHINA[4]]]), true, { lw: 2.4 });
  const b = china(P, poly([[-70, -2], ...cr(BODY, false, 8), [70, -2]]), [-136, -162, 136, 0], { lw: 2.6 });
  P.detail(ell(0, 14, 130, 40), rgba(COBALT[1], 0.3), { clip: b, blur: 7 });
  // round its shoulders and its foot
  for (const [x, y, s, w] of [[126, -126, 20, 4], [130, -118, 21, 1.3], [112, -20, 14, 4], [116, -27, 14, 1.3]]) P.stroke(hoop(-x, x, y, s), COBALT[2], w, { clip: b });
  // what's painted on it: the two hills, the willow, the boat that never gets there
  const C = { clip: b };
  P.detail(poly(cr([[16, -40], [40, -76], [58, -62], [78, -92], [104, -54], [112, -38], [60, -32]], true, 5)), rgba(COBALT[1], 0.55), C);
  P.detail(poly(cr([[40, -38], [66, -64], [92, -42], [84, -34]], true, 5)), rgba(COBALT[2], 0.5), C);
  for (const [x, y, s] of [[66, -58, 1], [92, -66, 0.7]]) { for (let k = 0; k < 3; k++) P.detail(poly(cr([[x - (12 - 3 * k) * s, y - k * 7 * s], [x, y - (5 + k * 7) * s], [x + (12 - 3 * k) * s, y - k * 7 * s], [x, y - (1.6 + k * 7) * s]], true, 4)), COBALT[3], C); P.detail(rect(x - 4 * s, y - 14 * s, 8 * s, 14 * s), rgba(COBALT[2], 0.6), C); }
  P.stroke(cr([[-104, -34], [-92, -70], [-98, -98], [-86, -112]], false, 6), COBALT[3], 4, C);
  P.stroke(cr([[-90, -100], [-76, -114], [-60, -112]], false, 6), COBALT[3], 2.4, C);
  for (let k = 0; k < 15; k++) { const d = (k / 14 - 0.5) * 2; const x = -84 + d * 22; const y = -118 + 10 * d * d; const l = 26 + 20 * hash(k * 1.7) + 8 * Math.abs(d); P.detail(poly(ribbon([[x, y], [x + d * 12, y + l * 0.3], [x + d * 14, y + l]], (u) => (Math.abs(d) < 0.2 ? 1.8 : 2.6) * Math.sin(Math.PI * Math.min(0.98, 0.2 + 0.78 * u)) + 0.3, { n: 8 })), lin(0, y, 0, y + l, [[0, rgba(COBALT[2], 0.85)], [1, rgba(COBALT[1], 0.6)]]), C); }
  P.stroke([[-4, -42], [18, -46], [40, -42]], COBALT[2], 2, C); for (const x of [2, 18, 34]) P.stroke([[x, -44], [x, -36]], COBALT[2], 1.4, C);
  P.detail(poly(cr([[-8, -34], [14, -33], [8, -27], [-3, -27]], true, 4)), COBALT[3], C); P.detail(poly([[2, -34], [3, -50], [12, -36]]), COBALT[1], C);
  // two long clouds, one behind the cosy's edge
  for (const [x, y, w] of [[84, -104, 44], [20, -88, 34]]) for (const [dx, dy, k, t] of [[0, 0, 1, 0.42], [12, 5, 0.7, 0.3]]) P.detail(poly(cr([[x - w * 0.5 * k + dx, y + dy], [x - w * 0.16 * k + dx, y + dy - 5 * k], [x + w * 0.2 * k + dx, y + dy - 3 * k], [x + w * 0.5 * k + dx, y + dy], [x + dx, y + dy + 2.4]], true, 6)), rgba(COBALT[1], t), C);
  // somebody lives in it: a round window and a round door
  const [wx, wy] = POT.window;
  const win = P.add(ell(wx, wy, 19, 19), lin(0, wy - 18, 0, wy + 18, [[0, '#ffe9a8'], [1, '#f8b860']]), true, { lw: 5, lc: WOOD[2] });
  P.detail(poly([[wx - 20, wy - 20], [wx + 20, wy - 20], [wx + 20, wy - 2], [wx - 20, wy - 2]]), WOOD[1], { clip: win });
  for (let k = 0; k < 5; k++) P.stroke([[wx - 20, wy - 17 + k * 3.6], [wx + 20, wy - 17 + k * 3.6]], WOOD[3], 1.1, { clip: win });
  P.stroke([[wx, wy], [wx, wy + 20]], WOOD[3], 2.2, { clip: win }); P.stroke([[wx - 20, wy + 8], [wx + 20, wy + 8]], WOOD[3], 2.2, { clip: win });
  P.add(poly(ribbon([[wx - 18, wy + 22], [wx + 18, wy + 22]], () => 5, { n: 2 })), WOOD[1], true, { lw: 1.8 });
  for (const d of [-10, 0, 10]) { aLeaf(P, wx + d, wy + 20, 8, -1.9 + d * 0.06, { tone: 2 }); flower(P, wx + d + 2, wy + 14, 3.4, { c: PINK }); }
  const dr = P.add(poly([[-62 + 76, 1], [-62 + 76, -30], ...cr([[14, -32], [17, -47], [33, -55], [49, -47], [52, -32]], false, 5), [52, 1]]), lin(14, 0, 52, 0, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 4.6, lc: WOOD[3] });
  for (const x of [23, 33, 43]) P.stroke([[x, 0], [x, -56]], rgba(WOOD[4], 0.6), 1.3, { clip: dr });
  P.add(ell(45, -24, 2.4, 2.4), GOLD[2], true, { lw: 1.4 }); P.detail(ell(33, -38, 5, 5), '#ffe0a0'); P.stroke([[28, -38], [38, -38]], WOOD[4], 1.2); P.stroke([[33, -43], [33, -33]], WOOD[4], 1.2);
}, { ...O });
export const potlid = () => piece('tea:potlid', [-64, -42, 64, 12], (P) => {
  const s = china(P, poly(cr([[-58, 4], [-46, -12], [0, -22], [46, -12], [58, 4], [0, 11]], true, 6)), [-58, -22, 58, 10], { lw: 2.4 });
  for (const [d, w] of [[-2, 3], [-7, 1.2]]) P.stroke(cr([[-54, d + 2], [0, d + 9], [54, d + 2]], false, 8), COBALT[2], w, { clip: s });
  P.add(ell(0, -28, 9, 9), GOLD[2], true, { lw: 2.3 }); P.detail(ell(-3, -31, 3, 2.4), '#ffffff');
}, { ...O });
// what it sleeps under: somebody's grandmother knitted it
export const cosy = () => piece('tea:cosy', [-104, -84, 104, 24], (P) => {
  const s = P.add(poly([...cr([[-92, 12], [-94, -14], [-76, -46], [-40, -68], [0, -75], [40, -68], [76, -46], [94, -14], [92, 12]], false, 8), ...cr([[92, 12], [40, 20], [0, 22], [-40, 20], [-92, 12]], false, 6)]), KNIT[2], true, { lw: 2.6 });
  for (let r = 0; r < 12; r++) {
    const y = 18 - r * 8.4;
    const c = [KNIT[2], KNIT[2], '#fff0dc', KNIT[2], '#fff0dc', KNIT[2], KNIT[2], KNIT[3], KNIT[2], '#fff0dc', KNIT[2], KNIT[2]][r];
    for (let k = -14; k <= 14; k++) { const u = k / 14; const x = u * 97 * Math.sqrt(Math.max(0.05, 1 - ((r - 1) / 11.6) ** 2)); const yy = y - 5 * (1 - u * u) * -1; for (const d of [-1, 1]) P.detail(ell(x + d * 1.8, yy, 4.2, 2.3, d * 0.9), k % 2 ? c : mixHex(c, '#ffffff', 0.16), { clip: s }); P.stroke([[x, yy + 3], [x, yy - 3]], rgba(KNIT[4], 0.3), 0.8, { clip: s }); }
  }
  P.detail(ell(-34, -44, 34, 14, -0.5), rgba('#ffffff', 0.2), { clip: s, blur: 4 });
  P.detail(ell(64, -6, 44, 44), rgba(KNIT[4], 0.28), { clip: s, blur: 8 });
  const cuff = P.add(poly([...cr([[-96, 6], [-40, 15], [0, 17], [40, 15], [96, 6]], false, 6), ...cr([[94, 18], [40, 27], [0, 29], [-40, 27], [-94, 18]], false, 6)]), '#fff0dc', true, { lw: 2.4 });
  for (let k = -18; k <= 18; k++) P.stroke([[k * 5.2, 9 + 8 * (1 - (k / 18) ** 2)], [k * 5.2, 26]], rgba('#c08c84', 0.65), 1.5, { clip: cuff });
}, { ...O });
// the end of it, which flops
export const cosytail = () => piece('tea:cosytail', [-22, -46, 92, 46], (P) => {
  const l = [[0, 6], [10, -22], [34, -32], [58, -14], [66, 12]];
  const s = P.add(poly(ribbon(l, (u) => lerp(42, 12, u), { n: 8, caps: false })), KNIT[2], true, { lw: 2.5 });
  const c = cr(l, false, 8);
  for (let k = 2; k < c.length - 1; k += 3) { const [a, b] = [c[k], c[k + 1]]; const q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const n = [-(b[1] - a[1]) / q * 22, (b[0] - a[0]) / q * 22]; P.stroke([[a[0] - n[0], a[1] - n[1]], [a[0] + n[0], a[1] + n[1]]], k % 2 ? '#fff0dc' : KNIT[3], 3.4, { clip: s }); }
  const p = P.add(poly(cr(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; const r = i % 2 ? 13 : 16; return [68 + Math.cos(a) * r, 24 + Math.sin(a) * r]; }), true, 3)), '#fff4e4', true, { lw: 2.4 });
  for (let k = 0; k < 26; k++) { const a = hash(k) * TAU; const r = 13 * hash(k * 3); P.stroke([[68 + Math.cos(a) * r * 0.5, 24 + Math.sin(a) * r * 0.5], [68 + Math.cos(a) * r, 24 + Math.sin(a) * r]], k % 3 ? '#ffffff' : '#e8c0b0', 1.4, { clip: p }); }
}, { ...O });

// ---------- the big glass ----------
const G = GLASS;
export const wallAt = (y) => lerp(G.foot, G.top, -y / G.h); // half its width `y` up from its foot
const outline = (d = 0) => poly([...cr([[-wallAt(-G.h) + d, -G.h + d], [-wallAt(-G.h * 0.5) + d - 2, -G.h * 0.5], [-wallAt(-20) + d, -22], [-G.foot + 14 + d, 0 - d]], false, 6), ...cr([[G.foot - 14 - d, 0 - d], [wallAt(-20) - d, -22], [wallAt(-G.h * 0.5) - d + 2, -G.h * 0.5], [wallAt(-G.h) - d, -G.h + d]], false, 6)]);
export const inside = () => outline(G.wall);
export const glassback = () => piece('tea:glassback', [-G.top - 12, -G.h - 24, G.top + 12, 4], (P) => {
  P.add(outline(), lin(-G.top, 0, G.top, 0, [[0, rgba('#e8fbff', 0.5)], [0.2, rgba('#d4f0f4', 0.2)], [0.8, rgba('#d4f0f4', 0.2)], [1, rgba('#c0e0ec', 0.5)]]), false);
  P.add(ell(0, -G.h, G.top, 15), rgba('#e4f8fa', 0.55), false);
  P.stroke(Array.from({ length: 31 }, (_, i) => { const a = Math.PI + (i / 30) * Math.PI; return [Math.cos(a) * G.top, -G.h + Math.sin(a) * 15]; }), rgba('#8fb0c4', 0.8), 2);
  P.stroke(Array.from({ length: 31 }, (_, i) => { const a = Math.PI + (i / 30) * Math.PI; return [Math.cos(a) * (G.top - 5), -G.h + Math.sin(a) * 12]; }), rgba('#ffffff', 0.9), 2.2);
  const b = P.add(poly(cr([[-G.foot + 10, -24], [0, -14], [G.foot - 10, -24], [G.foot - 16, 0], [-G.foot + 16, 0]], true, 5)), rgba('#dff6f8', 0.8), false);
  for (let k = 0; k < 9; k++) P.stroke([[-120 + k * 30, -18], [-126 + k * 31, 0]], rgba('#ffffff', 0.8), 2, { clip: b });
}, { ...O });
export const glassfront = () => piece('tea:glassfront', [-G.top - 14, -G.h - 6, G.top + 14, 20], (P) => {
  // a mat under it
  const m = P.add(poly(cr([[-G.foot - 16, 0], [0, -4], [G.foot + 16, 0], [G.foot + 4, 10], [0, 13], [-G.foot - 4, 10]], true, 6)), lin(0, -3, 0, 13, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 2.3 });
  for (let k = -14; k <= 14; k++) P.stroke([[k * 12, -4], [k * 12.4, 14]], rgba(WOOD[4], 0.4), 1.2, { clip: m });
  const s = outline();
  // the cut facets round its bottom half, only their edges
  for (let k = -4; k <= 4; k++) { const x = k / 4.4; P.stroke(cr([[x * G.foot * 0.94, -8], [x * wallAt(-70), -70], [x * wallAt(-150) * 1.0, -146]], false, 6), rgba('#ffffff', 0.34), 2.2, { clip: s }); if (k < 4) { const c = (k + 0.5) / 4.4; P.stroke(cr([[x * wallAt(-150), -146], [c * wallAt(-166), -166], [((k + 1) / 4.4) * wallAt(-150), -146]], false, 6), rgba('#ffffff', 0.4), 2, { clip: s }); } }
  for (const [x, w, a] of [[-0.84, 13, 0.62], [-0.7, 4.6, 0.5], [0.86, 8, 0.5]]) P.detail(poly([[x * wallAt(-G.h + 26), -G.h + 26], [x * wallAt(-G.h + 26) + w, -G.h + 26], [x * wallAt(-30) + w, -34], [x * wallAt(-30), -30]]), lin(0, -G.h, 0, 0, [[0, rgba('#ffffff', a)], [0.6, rgba('#ffffff', a * 0.6)], [1, rgba('#ffffff', a * 0.2)]]), { clip: s });
  // its two walls and its rim
  for (const d of [-1, 1]) { const l = [[-wallAt(-G.h), -G.h], [-wallAt(-G.h * 0.5) - 2, -G.h * 0.5], [-wallAt(-20), -22], [-G.foot + 14, 0]].map(([x, y]) => [x * -d, y]); P.stroke(cr(l, false, 6), '#7fa2ba', 2.2); P.stroke(cr(l.map(([x, y]) => [x - d * 3.4, y]), false, 6), rgba('#ffffff', 0.85), 2.6, { clip: s }); }
  P.stroke(Array.from({ length: 31 }, (_, i) => { const a = (i / 30) * Math.PI; return [Math.cos(a) * G.top, -G.h + Math.sin(a) * 15]; }), '#7fa2ba', 2.2);
  P.stroke(Array.from({ length: 31 }, (_, i) => { const a = (i / 30) * Math.PI; return [Math.cos(a) * (G.top - 2), -G.h + 3 + Math.sin(a) * 15]; }), rgba('#ffffff', 0.95), 3);
  // cold enough to sweat
  for (let k = 0; k < 18; k++) { const y = -40 - 330 * hash(k * 1.9); const x = (hash(k * 2.7) * 2 - 1) * wallAt(y) * 0.93; const r = 1 + 2 * hash(k * 5.1); P.detail(ell(x, y, r, r * 1.25), rgba('#ffffff', 0.5)); P.detail(ell(x + 0.4, y + 0.6, r * 0.5, r * 0.6), rgba('#7ab4c4', 0.45)); }
}, { ...O });
export const ice = (k) => piece(`tea:ice${k}`, [-34, -34, 34, 34], (P) => {
  const q = [[-24, -20], [-4, -27], [22, -21], [26, 4], [18, 23], [-8, 26], [-25, 18], [-28, -2]].map(([x, y], i) => [x * (1 + 0.1 * (hash(k * 3 + i) - 0.5)), y * (1 + 0.1 * (hash(k * 7 + i) - 0.5))]);
  const s = P.add(poly(cr(q, true, 2)), lin(-24, -24, 24, 24, [[0, rgba('#ffffff', 0.92)], [0.5, rgba('#d6f2f8', 0.7)], [1, rgba('#a4d4e4', 0.78)]]), true, { lw: 2, lc: rgba('#7fa8c0', 0.8) });
  P.detail(poly(cr([[-19, -14], [14, -18], [17, 12], [-14, 18]], true, 3)), rgba('#ffffff', 0.34), { clip: s });
  P.stroke([[-18, -13], [-15, 16]], '#ffffff', 2.4, { clip: s }); P.stroke([[-17, -15], [12, -19]], '#ffffff', 2.8, { clip: s });
  for (let m = 0; m < 5; m++) P.detail(ell(-8 + 18 * hash(m + k), -6 + 18 * hash(m * 3 + k), 1.6, 1.6), rgba('#ffffff', 0.9), { clip: s });
}, { ...O });
export const mint = () => piece('tea:mint', [-34, -38, 34, 10], (P) => {
  P.stroke(cr([[0, 8], [2, -8], [-2, -22]], false, 5), LEAF[4], 3.4);
  for (const [x, y, l, a, t] of [[0, 2, 28, -0.5, 2], [0, 2, 28, -2.7, 3], [1, -8, 25, -0.95, 1], [1, -8, 25, -2.2, 2], [-2, -18, 18, -1.6, 1]]) { const s = aLeaf(P, x, y, l, a, { tone: t, out: true, lw: 2 }); for (let k = 1; k < 4; k++) { const [c, n] = [Math.cos(a), Math.sin(a)]; const d = (k * l) / 4.6; for (const e of [-1, 1]) P.stroke([[x + c * d, y + n * d], [x + c * (d + 4) - n * e * l * 0.3, y + n * (d + 4) + c * e * l * 0.3]], rgba(LEAF[4], 0.6), 1, { clip: s }); } }
}, { ...O });

// ---------- tea that blooms ----------
// its petals, one at a time: `c` which flower it is
export const petal = (c) => piece(`tea:petal${c}`, [-13, -40, 13, 4], (P) => {
  const C = [['#fff4b8', '#ffc84c', '#f08a34', '#b85030'], PINK.slice(0, 4), ['#f4e8ff', '#c8a0f4', '#9068d8', '#58409c']][c];
  const s = P.add(poly(cr([[0, 2], [-7, -10], [-10, -24], [-4, -35], [0, -37], [4, -35], [10, -24], [7, -10]], true, 5)), lin(0, -36, 0, 2, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.8, lc: C[3] });
  for (const d of [-4, 0, 4]) P.stroke(cr([[d * 0.3, 0], [d, -14], [d * 1.1, -28]], false, 5), rgba(C[3], 0.4), 1, { clip: s });
  P.stroke(cr([[-6, -16], [-7, -26], [-2, -33]], false, 4), rgba('#ffffff', 0.9), 1.6, { clip: s });
}, { ...O });
export const heart = (c) => piece(`tea:heart${c}`, [-12, -12, 12, 12], (P) => {
  const s = P.add(ell(0, 0, 8.6, 8), ['#ffe46c', '#fff0a0', '#ffd45c'][c], true, { lw: 1.8 });
  P.detail(ell(0.6, 2.4, 7, 5), rgba('#e09a3c', 0.55), { clip: s, blur: 2 });
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; P.stroke([[Math.cos(a) * 3.6, Math.sin(a) * 3.4], [Math.cos(a) * 7, Math.sin(a) * 6.6]], rgba('#d08830', 0.7), 1.2, { clip: s }); }
  P.detail(ell(-2, -2.6, 2.6, 1.9), rgba('#ffffff', 0.85), { clip: s });
}, { ...O });
// the glass pot it's in: behind it, and in front
const GLOBE = [[-20, 0], [-30, -10], [-33, -34], [-24, -56], [-13, -64], [13, -64], [24, -56], [33, -34], [30, -10], [20, 0]];
export const globeback = (c) => piece(`tea:globeback${c}`, [-40, -72, 40, 4], (P) => {
  const s = P.add(poly([[-20, 1], ...cr(GLOBE, false, 6), [20, 1]]), rgba('#e6f8f8', 0.7), false);
  P.detail(poly([[-36, -44], ...cr([[-36, -44], [0, -40], [36, -44]], false, 6), [40, 4], [-40, 4]]), lin(0, -46, 0, 0, [[0, rgba(['#ffe9a4', '#ffd8e8', '#e4d8ff'][c], 0.9)], [1, rgba(['#f4b454', '#f490b8', '#a88ce4'][c], 0.9)]]), { clip: s });
}, { ...O });
export const globefront = () => piece('tea:globefront', [-58, -96, 52, 4], (P) => {
  const l = [[-20, 1], ...cr(GLOBE, false, 6), [20, 1]];
  const s = poly(l);
  P.stroke([[30, -16], [46, -26], [50, -42]], '#8aa6bc', 8); P.stroke([[30, -16], [46, -26], [50, -42]], '#eafafa', 4.6);
  P.stroke(cr([[-26, -50], [-46, -52], [-50, -30], [-31, -18]], false, 6), '#8aa6bc', 6.4); P.stroke(cr([[-26, -50], [-46, -52], [-50, -30], [-31, -18]], false, 6), '#eafafa', 3);
  P.stroke([...l, l[0]], '#8aa6bc', 2);
  P.stroke(cr([[-26, -14], [-28.6, -34], [-20, -52]], false, 6), rgba('#ffffff', 0.95), 3.6, { clip: s }); P.stroke(cr([[25, -14], [28, -30], [24, -46]], false, 6), rgba('#ffffff', 0.6), 2, { clip: s });
  P.add(poly(cr([[-16, -63], [0, -72], [16, -63], [0, -60]], true, 5)), BAMBOO[1], true, { lw: 2.2 }); P.add(ell(0, -75, 4.6, 4.4), BAMBOO[2], true, { lw: 2 });
  P.add(soft(-23, -3, 46, 6, 2), WOOD[2], true, { lw: 2.2 });
}, { ...O });

// ---------- the great matcha bowl ----------
export const BOWL = { w: 104, h: 94, y: -92, r: 15 };
export const bowlback = () => piece('tea:bowlback', [-112, -114, 112, -70], (P) => {
  const s = P.add(ell(0, BOWL.y, BOWL.w + 3, BOWL.r + 3), '#54707c', true, { lw: 2.6 });
  P.detail(ell(0, BOWL.y + 3, BOWL.w - 5, BOWL.r - 2), lin(0, BOWL.y - 12, 0, BOWL.y + 16, [[0, MATCHA[3]], [0.4, MATCHA[2]], [1, MATCHA[1]]]), { clip: s });
  // froth, in the long curls the whisk leaves
  for (const [r, a0, a1, t] of [[0.9, 0.3, 2.5, 2.2], [0.86, 3.5, 5.6, 2], [0.66, 1.7, 4, 1.8], [0.62, 4.8, 6.9, 1.8], [0.4, 0.2, 2.2, 1.6], [0.36, 3.2, 5, 1.5]]) P.detail(poly(ribbon(Array.from({ length: 12 }, (_, i) => { const a = lerp(a0, a1, i / 11); return [Math.cos(a) * r * 94, BOWL.y + 3 + Math.sin(a) * r * 11.6]; }), (u) => t * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), { n: 4 })), rgba(MATCHA[0], 0.7), { clip: s });
}, { ...O });
export const bowlfront = () => piece('tea:bowlfront', [-114, -100, 114, 4], (P) => {
  const rim = Array.from({ length: 31 }, (_, i) => { const a = Math.PI - (i / 30) * Math.PI; return [Math.cos(a) * (BOWL.w + 3), BOWL.y + Math.sin(a) * (BOWL.r + 3)]; });
  P.add(poly([[-44, 2], [-38, -12], [38, -12], [44, 2]]), '#4c6672', true, { lw: 2.4 });
  const s = P.add(poly([...rim, ...cr([[BOWL.w + 3, BOWL.y], [BOWL.w + 4, -62], [86, -26], [52, -6], [0, -2], [-52, -6], [-86, -26], [-BOWL.w - 4, -62], [-BOWL.w - 3, BOWL.y]], false, 6)]), rad(-40, -70, 170, [[0, '#8db0b8'], [0.35, '#5b828e'], [0.75, '#43646f'], [1, '#344f5c']]), true, { lw: 2.6 });
  // the glaze that ran, and the cracks somebody mended with gold
  P.detail(poly([...rim, ...cr(rim.slice().reverse().filter((_, i) => i % 2 === 0).map(([x, y], i) => [x, y + (i % 2 ? 24 + 11 * hash(i * 2.3) : 11 + 4 * hash(i * 1.7))]), false, 6)]), lin(0, -80, 0, -40, [[0, '#f4ecd4'], [1, '#c4d4c4']]), { clip: s });
  P.stroke(rim.map(([x, y]) => [x, y + 1.4]), '#ffffff', 2, { clip: s });
  for (const l of [[[-64, -66], [-48, -46], [-56, -30], [-38, -14]], [[-48, -46], [-22, -40], [-8, -22]], [[52, -70], [60, -44], [48, -30]], [[60, -44], [84, -36]]]) { P.stroke(cr(l, false, 5), GOLD[3], 2.8, { clip: s }); P.stroke(cr(l, false, 5), GOLD[1], 1.4, { clip: s }); }
  P.detail(ell(-62, -44, 9, 22, 0.5), rgba('#ffffff', 0.3), { clip: s, blur: 2 });
}, { ...O });
export const whisk = () => piece('tea:whisk', [-22, -98, 22, 6], (P) => {
  for (let k = -5; k <= 5; k++) P.stroke(cr([[k * 1.2, -46], [k * 3.4, -22], [k * 2.8, 2]], false, 5), BAMBOO[4], 2.9);
  for (let k = -5; k <= 5; k++) P.stroke(cr([[k * 1.2, -46], [k * 3.4, -22], [k * 2.8, 2]], false, 5), k % 2 ? BAMBOO[0] : BAMBOO[1], 1.6);
  P.stroke([[-9, -38], [0, -35], [9, -38]], '#4c5a8c', 2.6);
  pole(P, [0, -94], [0, -42], 13, { each: 30 });
  P.stroke([[-6.4, -44], [6.4, -44]], '#e8534a', 3);
}, { ...O });
// what the froth draws: a leaf, a cup with steam on it, a heart
export const froth = (k) => piece(`tea:froth${k}`, [-40, -12, 40, 12], (P) => {
  const c = '#ffffe6';
  if (k === 0) { P.detail(poly(cr([[-28, 2], [-10, -7], [14, -7], [30, 0], [12, 7], [-10, 7]], true, 5)), c); P.stroke([[-34, 3], [26, 0]], MATCHA[3], 1.6); for (let m = -1; m < 3; m++) for (const s of [-1, 1]) P.stroke([[m * 10, 1], [m * 10 + 7, s * 4.6]], MATCHA[3], 1.2); }
  if (k === 1) { P.detail(poly(cr([[-16, -2], [16, -2], [12, 7], [-12, 7]], true, 4)), c); P.stroke(cr([[16, -1], [25, 1], [13, 5]], false, 4), c, 2.2); for (const d of [-8, 0, 8]) P.stroke(cr([[d, -4], [d + 3, -6.6], [d, -9]], false, 4), c, 1.8); }
  if (k === 2) P.detail(poly(cr([[0, 8], [-22, 0], [-18, -7], [-5, -6], [0, -2], [5, -6], [18, -7], [22, 0]], true, 5)), c);
}, { ...O });

// ---------- cups ----------
// one cup of the tower, its foot at (0, 0)
export const littlecup = (k) => piece(`tea:littlecup${k}`, [-20, -26, 20, 4], (P) => {
  P.add(ell(0, -21, 16.4, 3.6), k === 3 ? GOLD[3] : CHINA[3], true, { lw: 2 });
  P.detail(ell(0, -20.4, 14, 2.5), TEA[2]);
  const c = [CHINA, CHINA, ['#f4fff4', '#d4f0d8', '#9cd0a8', '#6ca484', '#3c6c5c', '#244440'], GOLD][k];
  const s = china(P, poly([[-16.4, -21], ...Array.from({ length: 11 }, (_, i) => { const a = Math.PI - (i / 10) * Math.PI; return [Math.cos(a) * 16.4, -21 + Math.sin(a) * 3.6]; }), ...cr([[16.4, -20], [14, -8], [7, 0], [-7, 0], [-14, -8], [-16.4, -20]], false, 4)]), [-16, -21, 16, 0], { C: c, lw: 2.1, shine: 0.8 });
  if (k === 0) { P.stroke(hoop(-16, 16, -14.6, 3), COBALT[2], 2, { clip: s }); flower(P, 0, -7, 3.6, { clip: s }); } else if (k === 1) for (const d of [-9, -3, 3, 9]) P.stroke([[d * 1.1, -19], [d * 0.6, 0]], COBALT[2], 2, { clip: s });
}, { ...O });

// A way in or out: a cup the size of a house, over on its side, and the place it goes to is painted inside it
export const DOOR = { r: 46, up: 50, sign: -126 };
export const cupdoor = (peek) => piece(`tea:cupdoor:${peek}`, [-72, -112, 92, 4], (P) => {
  const { r, up } = DOOR;
  // the rest of the cup, going away behind its mouth
  P.add(poly(cr([[10, -up - r - 4], [56, -up - r + 8], [78, -up - 16], [78, -up + 18], [56, -8], [10, 1]], true, 6)), lin(0, -100, 0, 0, [[0, CHINA[1]], [0.5, CHINA[2]], [1, CHINA[4]]]), true, { lw: 2.5 });
  P.stroke(cr([[38, -up - r - 2], [52, -up], [38, -1]], false, 8), COBALT[2], 4); P.stroke(cr([[47, -up - r + 2], [60, -up], [47, -4]], false, 8), COBALT[2], 1.4);
  P.add(poly(ribbon([[14, -up - r], [26, -up - r - 14], [54, -up - r - 8], [56, -up - r + 8]], () => 9, { n: 6 })), CHINA[1], true, { lw: 2.4 });
  P.add(poly([[-54, 2], [-40, -13], [40, -13], [54, 2]]), STONE[2], true, { lw: 2.3 }); P.stroke([[-44, -10.6], [42, -10.6]], STONE[0], 2);
  const rim = china(P, ell(0, -up, r + 8, r + 5), [-r - 8, -up - r - 5, r + 8, -up + r + 5], { round: false, lw: 2.6, shine: 0 });
  P.stroke(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * TAU; return [Math.cos(a) * (r + 5.4), -up + Math.sin(a) * (r + 2.4)]; }), GOLD[2], 2.4, { clip: rim });
  const m = P.add(ell(0, -up, r, r - 1), lin(0, -up - r, 0, -up + r, peek === 'cave' ? [[0, '#2c2458'], [0.6, '#5c48a0'], [1, '#8ca8f0']] : [[0, '#8878c0'], [0.5, '#f0a8b8'], [1, '#ffdca8']]), true, { lw: 2.2 });
  const C = { clip: m };
  if (peek === 'cave') {
    for (const [x, y, l, a, c] of [[-24, -14, 44, -1.9, '#8cf0f4'], [-8, -10, 60, -1.5, '#c8a4ff'], [12, -10, 40, -1.2, '#7cc8ff'], [28, -14, 50, -1.1, '#f4b4ff'], [-30, -90, 26, 1.2, '#a8d8ff'], [18, -96, 30, 1.7, '#c8a4ff']]) { const [ux, uy] = [Math.cos(a), Math.sin(a)]; const w = l * 0.17; const s = poly([[x - uy * w, y + ux * w], [x + ux * l * 0.75 - uy * w, y + uy * l * 0.75 + ux * w], [x + ux * l, y + uy * l], [x + ux * l * 0.75 + uy * w, y + uy * l * 0.75 - ux * w], [x + uy * w, y - ux * w]]); P.detail(s, c, C); P.detail(poly([[x, y], [x + ux * l * 0.75, y + uy * l * 0.75], [x + ux * l, y + uy * l], [x + ux * l * 0.75 + uy * w, y + uy * l * 0.75 - ux * w], [x + uy * w, y - ux * w]]), rgba('#ffffff', 0.4), C); }
  } else {
    P.detail(ell(20, -60, 13, 13), '#fff0c0', C);
    for (const [x, w, h] of [[-38, 16, 46], [-18, 12, 62], [4, 22, 34], [30, 14, 52]]) { P.detail(rect(x - w / 2, -8 - h, w, h + 10), '#9478ac', C); for (let k = 0; k < 3; k++) P.detail(rect(x - w / 2 + (k * w) / 2.5, -12 - h, w / 5, 5), '#9478ac', C); P.detail(ell(x, -h + 8, 2, 3.4), '#ffe0a0', C); }
    P.detail(ell(0, 0, 70, 18), '#7a6296', C);
  }
  P.stroke(cr([[-r + 7, -up - 12], [-r + 18, -up - 30], [-12, -up - r + 7]], false, 5), rgba('#ffffff', 0.7), 3.4, { clip: m });
}, { ...O });
export const nameplate = (s) => { const t = s.toUpperCase(); const w = Math.max(...t.split(' ').map((q) => wordWidth(q, 15))) + 34; const two = t.split(' '); return piece(`tea:name:${s}`, [-w / 2 - 6, -two.length * 11 - 24, w / 2 + 6, two.length * 11 + 8], (P) => { tile(P, 0, 0, w, two.length * 21 + 14, { hang: false }); two.forEach((q, i) => word(P, q, 0, (i - (two.length - 1) / 2) * 21 + 8, 15, { seed: i * 9 + s.length })); }, { ...O }); };
export const stake = () => piece('tea:stake', [-8, -184, 8, 4], (P) => { pole(P, [0, -180], [0, 2], 7, { each: 27 }); }, { ...O });

export const potPieces = () => [bail(), pot(), potlid(), cosy(), cosytail(), glassback(), glassfront(), ice(0), ice(1), ice(2), mint(), petal(0), petal(1), petal(2), heart(0), heart(1), heart(2), globeback(0), globeback(1), globeback(2), globefront(), bowlback(), bowlfront(), whisk(), froth(0), froth(1), froth(2), littlecup(0), littlecup(1), littlecup(2), littlecup(3), cupdoor('ruins'), cupdoor('cave'), stake(), nameplate('Twilight Ruins'), nameplate('Crystal Cave')];
