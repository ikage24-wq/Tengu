// The heart of the inn: the great kettle it's named for, hung over an open hearth under a hood its own steam has turned
// green. Room units, as room.js.
import { piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { SOFT, STONE, COPPER, PATINA, WOOD, IRON, rect, soft, smooth, ashlar, voussoirs, coin } from '../coinbridge/paint.js';

export const HEARTH = { x: 314, fire: 297, lip: 156 };
export const KETTLE = { x: 320, y: 228, spout: [263, 203] };
const G = ['#fff0c0', '#ffc862', '#f0904a', '#bc5c46', '#7c4450'];

export const hearth = () => piece('gk:hearth', [224, 140, 404, 330], (P) => {
  const x = HEARTH.x;
  P.detail(ell(x, 322, 92, 5), rgba('#5e3a4a', 0.4), { blur: 2.4 });
  const b = P.add(rect(x - 80, 144, 160, 160), lin(x - 80, 0, x + 80, 0, [[0, mixHex(STONE[0], STONE[1], 0.5)], [0.35, STONE[1]], [1, mixHex(STONE[2], STONE[3], 0.3)]]), true, { lw: 1.8 });
  ashlar(P, b, [x - 80, 160, x + 80, 304], { seed: 5.78, h: 13, w: 24, k: 1 });
  P.detail(rect(x - 80, 158, 160, 18), lin(0, 158, 0, 176, [[0, rgba('#6a3f58', 0.5)], [1, rgba('#6a3f58', 0)]]), { clip: b });
  // the fireplace: wide enough to stand in, black once, rosy now with the fire in it
  const r = 60;
  const m = new Path2D();
  m.moveTo(x - r, 304);
  m.lineTo(x - r, 206);
  m.ellipse(x, 206, r, 36, 0, Math.PI, 0);
  m.lineTo(x + r, 304);
  m.closePath();
  voussoirs(P, x, 206, r, 9, 13, { ry: 36, seed: 5, lw: 1.2 });
  const f = P.detail(m, lin(0, 168, 0, 300, [[0, '#4c3450'], [0.5, '#69404f'], [0.85, '#a4563f'], [1, '#c86e40']]));
  // its back wall, a few blocks where the light still finds them
  for (const [a, q, w] of [[-34, 262, 24], [-8, 274, 26], [22, 264, 24], [-22, 284, 26], [8, 288, 24], [36, 282, 22]]) P.detail(soft(x + a - w / 2, q - 4, w, 8, 2), rgba('#f0a060', 0.2), { clip: f });
  P.detail(poly([[x - r, 168], [x - r + 9, 168], [x - r + 6, 304], [x - r, 304]]), rgba('#2e2240', 0.3), { clip: f, blur: 2 });
  P.stroke(cr([[x + r - 1, 300], [x + r - 1, 206], [x + r * 0.7, 182]], false, 5), rgba('#ffb868', 0.45), 2.4, { clip: f, blur: 0.8 });
  // the step it all stands on
  const s = P.add(poly(cr([[x - 88, 300], [x - 60, 298], [x + 60, 298], [x + 88, 300], [x + 90, 306], [x + 88, 321], [x - 88, 321], [x - 90, 306]], true, 3)), lin(0, 298, 0, 321, [[0, STONE[0]], [0.34, STONE[1]], [0.4, STONE[2]], [1, mixHex(STONE[2], STONE[3], 0.7)]]), true, { lw: 1.8 });
  P.detail(rect(x - 52, 296, 104, 9), lin(x - 52, 0, x + 52, 0, [[0, rgba('#ffb050', 0)], [0.5, rgba('#ffa040', 0.75)], [1, rgba('#ffb050', 0)]]), { clip: s });
  for (const q of [-58, -22, 18, 54]) P.stroke([[x + q, 307], [x + q, 322]], rgba(STONE[4], 0.45), 1.3, { clip: s });
  P.stroke([[x - 89, 306.8], [x + 89, 306.8]], rgba('#ffffff', 0.5), 1.2, { clip: s });
}, SOFT);

// the hood: green from years of steam, its rolled lip still copper where the cloth reaches
export const hood = () => piece('gk:hood', [216, 2, 412, 172], (P) => {
  const x = HEARTH.x;
  const side = (s) => cr([[x + s * 23, -4], [x + s * 23, 66], [x + s * 27, 88], [x + s * 46, 116], [x + s * 76, 140], [x + s * 88, 154]], false, 7);
  const h = P.add(poly([...side(-1), ...side(1).reverse()]), lin(x - 90, 0, x + 90, 0, [[0, PATINA[2]], [0.28, PATINA[0]], [0.42, PATINA[1]], [0.72, mixHex(PATINA[1], PATINA[2], 0.8)], [1, PATINA[3]]]), true, { lw: 1.9 });
  // copper still showing through, low down
  P.detail(rect(x - 100, 118, 200, 44), lin(0, 118, 0, 156, [[0, rgba(COPPER[1], 0)], [1, rgba(COPPER[1], 0.6)]]), { clip: h });
  // its folded seams
  for (const k of [-0.52, 0.06, 0.58]) {
    const l = side(1).map(([px, py]) => [x + (px - x) * k, py]);
    P.stroke(l, rgba(PATINA[4], 0.42), 2, { clip: h });
    P.stroke(l.map(([a, b]) => [a - 1.7, b]), rgba('#ffffff', 0.5), 1.2, { clip: h });
  }
  P.detail(poly(side(1).map(([a, b]) => [a - 16, b]).concat(side(1).reverse())), rgba(PATINA[4], 0.3), { clip: h, blur: 4 });
  // the collars where the flue goes out through the dome
  for (const [y, w] of [[57, 30], [90, 30]]) {
    const c = P.add(soft(x - w, y - 5, w * 2, 10, 4), lin(x - w, 0, x + w, 0, [[0, COPPER[0]], [0.35, COPPER[1]], [1, COPPER[3]]]), true, { lw: 1.6 });
    P.stroke([[x - w + 5, y - 2.4], [x + w * 0.4, y - 2.4]], rgba('#ffffff', 0.7), 1.4, { clip: c });
  }
  const l = P.add(soft(x - 94, HEARTH.lip - 5, 188, 11, 5.4), lin(x - 94, 0, x + 94, 0, [[0, COPPER[1]], [0.2, '#ffe6c4'], [0.45, COPPER[1]], [1, COPPER[3]]]), true, { lw: 1.8 });
  P.detail(rect(x - 94, HEARTH.lip + 1, 188, 6), rgba(COPPER[3], 0.4), { clip: l });
  P.stroke([[x - 88, HEARTH.lip - 2.4], [x + 60, HEARTH.lip - 2.4]], rgba('#ffffff', 0.7), 1.5, { clip: l });
}, SOFT);

// the iron it hangs on, down out of the hood
export const hook = () => piece('gk:hook', [300, 154, 340, 186], (P) => {
  const x = KETTLE.x;
  const l = cr([[x, 154], [x, 168], [x + 1, 173], [x + 5, 176.4], [x + 4, 181], [x - 1.4, 181.6]], false, 6);
  P.add(poly(ribbon(l, () => 3.6, { n: 1 })), IRON[1], true, { lw: 1.3 });
  P.stroke(l.slice(0, 14).map(([a, b]) => [a - 0.9, b]), rgba(IRON[0], 0.9), 1);
}, SOFT);

// (0, 0) the middle of its belly
export const kettle = () => piece('gk:kettle', [-66, -58, 48, 42], (P) => {
  // the handle up over it, a wooden grip where you'd carry it, if you were a giant
  const bail = cr([[-31, -24], [-31, -38], [-18, -49], [0, -51], [18, -49], [31, -38], [31, -24]], false, 8);
  P.add(poly(ribbon(bail, () => 4, { n: 1 })), lin(-30, 0, 30, 0, [[0, IRON[0]], [0.5, IRON[1]], [1, IRON[3]]]), true, { lw: 1.5 });
  // the spout
  const sl = [[-30, 14], [-44, 8], [-49, -8], [-57, -25]];
  const sp = P.add(poly(ribbon(sl, (u) => 16 - 8.4 * u, { n: 8 })), lin(-62, 0, -30, 0, [[0, G[0]], [0.4, G[1]], [1, G[3]]]), true, { lw: 1.9 });
  P.stroke(cr([[-40, 2], [-46, -9], [-54, -23]], false, 5), rgba('#ffffff', 0.75), 2, { clip: sp });
  P.add(ell(-57.6, -25.6, 6, 2.8, -0.52), '#7a3c40', true, { lw: 1.6 });
  P.detail(ell(-57.2, -25.2, 4.4, 1.8, -0.52), '#4c2a3c');
  // the belly: gold, down to where the fire's licked it back to copper
  const b = P.add(smooth([[-25, -31], [25, -31], [36, -22], [43, -4], [43.6, 12], [38, 26], [27, 35], [-27, 35], [-38, 26], [-43.6, 12], [-43, -4], [-36, -22]], 7), rad(-15, -14, 74, [[0, G[0]], [0.2, mixHex(G[1], G[0], 0.35)], [0.46, G[1]], [0.76, G[2]], [1, G[3]]]), true, { lw: 2 });
  P.detail(rect(-48, -4, 96, 44), lin(0, -2, 0, 34, [[0, rgba(COPPER[2], 0)], [0.55, rgba('#cc5c4a', 0.8)], [1, rgba('#863c50', 0.95)]]), { clip: b });
  // how it wore: soft tongues of copper up into the gold
  P.detail(poly(cr([[-48, 14], [-36, 8], [-27, 15], [-15, 10], [-5, 18], [9, 12], [17, 16], [29, 4], [36, 8], [48, -2], [48, 40], [-48, 40]], true, 5)), rgba('#d8684c', 0.42), { clip: b, blur: 1.6 });
  P.detail(ell(0, 40, 34, 13), rad(0, 38, 34, [[0, rgba('#ffd070', 0.95)], [1, rgba('#ff9a40', 0)]]), { clip: b });
  // light on it: the window's long shine, the dark of its far side, the fire down its edge
  P.detail(poly(cr([[30, -26], [44, -8], [44, 14], [36, 28], [30, 22], [36, 6], [33, -10]], true, 5)), rgba('#8a4050', 0.5), { clip: b, blur: 3 });
  P.detail(poly(cr([[-35, 2], [-34, -12], [-26, -23], [-20, -25], [-25, -14], [-28, -2], [-29, 8]], true, 5)), rgba('#ffffff', 0.85), { clip: b, blur: 0.8 });
  P.stroke(cr([[38.5, -4], [39.6, 8], [36, 19]], false, 5), rgba('#ffe6a0', 0.75), 1.8, { clip: b, blur: 0.5 });
  // the town's coin, struck on its front
  const C = ['#fffbd4', '#ffe07a', '#f0ac3c', '#b8643c', '#8c4c44'];
  coin(P, 2, -2, 12, { lw: 1.6, C, mill: false, face: (Q, x, y, r, clip) => {
    // the bridge's arch over the river
    const arc = (e, k) => Array.from({ length: 17 }, (_, i) => [x + Math.cos(Math.PI + (Math.PI * i) / 16) * r * 0.46 + e, y + r * 0.14 + Math.sin(Math.PI + (Math.PI * i) / 16) * r * 0.46 + e - k]);
    Q.stroke(arc(0, 0), C[3], 2.2, { clip });
    Q.stroke(arc(-0.3, 0.5), rgba(C[0], 0.8), 0.8, { clip });
    Q.stroke([[x - r * 0.6, y - r * 0.44], [x + r * 0.6, y - r * 0.44]], C[3], 1.7, { clip });
    for (const q of [0.34, 0.56]) Q.stroke(cr([[x - r * 0.46, y + r * q], [x - r * 0.2, y + r * (q - 0.08)], [x + r * 0.1, y + r * q], [x + r * 0.42, y + r * (q - 0.07)]], false, 8), C[3], 1.2, { clip });
  } });
  // ears for the handle
  for (const s of [-1, 1]) P.add(ell(s * 31, -22.5, 4, 4.4), s < 0 ? G[1] : G[2], true, { lw: 1.3 });
  const gr = P.add(poly(ribbon(cr([[-13, -50], [0, -51.6], [13, -50]], false, 5), (u) => 5.4 + 2.2 * Math.sin(Math.PI * u), { n: 1 })), lin(0, -56, 0, -46, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
  P.stroke([[-9, -52.6], [7, -53.2]], rgba('#ffffff', 0.5), 1.1, { clip: gr });
  P.add(soft(-27, -34, 54, 6.4, 3), lin(-27, 0, 27, 0, [[0, G[1]], [0.3, G[0]], [0.6, G[1]], [1, G[3]]]), true, { lw: 1.6 });
}, SOFT);
// its lid, (0, 0) the middle of its rim
export const lid = () => piece('gk:lid', [-28, -17, 28, 4], (P) => {
  P.add(ell(0, -12, 4.6, 4), rad(-1.6, -13.6, 6, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.3 });
  const l = P.add(poly(cr([[-25, 1], [-20, -5], [-8, -8.6], [8, -8.6], [20, -5], [25, 1], [12, 2.6], [-12, 2.6]], true, 5)), lin(-25, 0, 25, 0, [[0, G[1]], [0.26, G[0]], [0.5, G[1]], [1, G[3]]]), true, { lw: 1.6 });
  P.stroke(cr([[-18, -3], [-9, -6], [0, -6.6]], false, 4), rgba('#ffffff', 0.85), 1.6, { clip: l });
}, SOFT);

// the fire's wood, behind the flames and in front of them
const log = (P, a, b, w, end) => {
  const l = P.add(poly(ribbon([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.8], b], () => w, { n: 5 })), lin(0, Math.min(a[1], b[1]) - w / 2, 0, Math.max(a[1], b[1]) + w / 2, [[0, '#b8704c'], [0.5, '#8a5048'], [1, '#5e3a48']]), true, { lw: 1.5 });
  P.stroke([[a[0] + (b[0] - a[0]) * 0.1, a[1] + (b[1] - a[1]) * 0.1 - w * 0.2], [lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75) - w * 0.26]], rgba('#ffb060', 0.75), 1.3, { clip: l });
  if (!end) return;
  P.add(ell(end[0], end[1], w * 0.42, w * 0.5), '#f0c08c', true, { lw: 1.3 });
  P.detail(ell(end[0] + 0.2, end[1] + 0.2, w * 0.25, w * 0.31), rgba('#c8865c', 0.6));
  P.detail(ell(end[0] + 0.2, end[1] + 0.2, w * 0.15, w * 0.2), '#f4cc98');
};
export const logsBack = () => piece('gk:logsback', [276, 276, 362, 304], (P) => {
  log(P, [286, 300], [336, 285], 8.4);
  log(P, [350, 300], [302, 287], 8.4);
}, SOFT);
export const logsFront = () => piece('gk:logsfront', [268, 284, 368, 308], (P) => {
  // iron dogs to hold them off the stone
  for (const x of [290, 344]) P.add(poly(ribbon(cr([[x, 303], [x, 293], [x - 2, 287]], false, 4), () => 3.4, { n: 1 })), IRON[2], true, { lw: 1.2 });
  log(P, [280, 299], [354, 298.4], 9, [280.6, 299]);
}, SOFT);

// the rug people warm their feet on
export const rug = () => piece('gk:rug', [230, 334, 398, 364], (P) => {
  const x = HEARTH.x;
  const r = P.add(ell(x, 348, 78, 11), lin(x - 78, 0, x + 78, 0, [[0, '#e0788a'], [0.5, '#f09a94'], [1, '#c85c78']]), true, { lw: 1.5 });
  P.detail(ell(x, 348, 69, 9.2), '#ffe4bc', { clip: r });
  P.detail(ell(x, 348, 65, 8.4), lin(x - 65, 0, x + 65, 0, [[0, '#5fa8a4'], [0.5, '#7cc4b4'], [1, '#4c8c94']]), { clip: r });
  P.detail(ell(x, 348, 36, 4.6), '#ffe4bc', { clip: r });
  P.detail(ell(x, 348, 32.6, 3.9), '#e88490', { clip: r });
}, SOFT);
