// The far view from the Fox Shrine Path, painted like an old scroll: a paper sky with a red sun and bands of gold cloud,
// mountains washed in one colour and standing in mist, the next hill with its own path and its own gates (and somebody's
// lantern going up it), and the near woods in crimson and gold. No outlines out here, only one shape against the next. Nearest last; `f` in layout.js BACK says how much each moves with you.
import { drawPiece, pieceArt } from '../bossart/kit.js';
import { dot, vis } from '../livekit.js';
import { phase } from '../phase.js';
import { BACK } from './layout.js';
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, glow, mod, VERM, GOLD, momiji } from './paint.js';

const F = BACK.map((b) => b.f);
// Every layer has a night of its own (`n` 1): the same painting with the dark laid over just what's painted, so a peak or a
// branch across the moon is dark too.
const NIGHTFALL = '#0e1e3e';
// (The night one is the day one's finished picture with the dark laid on, never painted over again from nothing: walking in
// at dusk, when both are showing, took 1.3 s, 2026-12-16.)
const sheet = (key, n, box, a, paint) => (n ? piece(`${key}:1`, box, (P) => {
  const [x0, y0, x1, y1] = box;
  const all = rect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);
  P.detail(all, NIGHTFALL, { draw: (ctx) => { const L = pieceArt(sheet(key, 0, box, a, paint), ctx.getTransform().a); ctx.drawImage(L.fill, L.x, L.y, L.w, L.h); } });
  P.detail(rect(x0, y0, x1 - x0, y1 - y0), rgba(NIGHTFALL, a), { comp: 'source-atop' });
}) : piece(`${key}:0`, box, paint));
// a soft dab of colour, (rx, ry) to where it's gone. A fade, not a blurred shape: there are hundreds in these sheets, and
// blurring each one was most of the wait the first time you walked in.
const dab = (P, x, y, rx, ry, col, a, o = {}) => P.detail(ell(x, y, rx, ry), col, { ...o, draw: (ctx) => {
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [u, v] of [[0, 1], [0.4, 0.94], [0.62, 0.66], [0.82, 0.24], [1, 0]]) g.addColorStop(u, rgba(col, a * v));
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
} });
const sky = (w) => piece(`shrine:b:sky:${w}`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#6fa6a6'], [0.26, '#a4c4b0'], [0.5, '#e6dcb4'], [0.72, '#f8d2a2'], [1, '#f2b08c']]));
  // the weave of the paper
  for (let k = 0; k < 60; k++) { const [x, y] = [w * hash(k * 1.7), 360 * hash(k * 2.9)]; const l = 40 + 90 * hash(k * 5); P.stroke([[x, y], [x + l, y + 1.4 * (hash(k) - 0.5)]], rgba(k % 2 ? '#ffffff' : '#8c8c64', 0.06), 1); }
});
// the valley floor the mountains stand on, mist lying over it
const valley = (n = 0, w = 644) => sheet(`shrine:b:valley:${w}`, n, [0, 0, w, 400], 0.66, (P) => {
  P.detail(rect(0, 0, w, 400), lin(0, 0, 0, 400, [[0, rgba('#cfd8bc', 0)], [0.1, '#c6d3b8'], [0.3, '#a2bfa8'], [1, '#6c9890']]));
});
const disc = () => piece('shrine:b:sun', [-60, -60, 60, 60], (P) => {
  P.detail(ell(0, 0, 56, 56), rad(0, 0, 56, [[0, rgba('#ffe0a8', 0.7)], [0.62, rgba('#ffd09a', 0.5)], [1, rgba('#ffd09a', 0)]]));
  const s = P.detail(ell(0, 0, 33, 33), lin(0, -33, 0, 33, [[0, '#e4503c'], [1, '#f2805c']]));
  P.detail(ell(-8, -10, 20, 17), rgba('#ffb08c', 0.28), { clip: s, blur: 5 });
});
export const moon = () => piece('shrine:b:moon', [-70, -70, 70, 70], (P) => {
  P.detail(ell(0, 0, 66, 66), rad(0, 0, 66, [[0, rgba('#e8f4ff', 0.5)], [0.5, rgba('#bcdcf4', 0.3)], [1, rgba('#bcdcf4', 0)]]));
  const s = P.detail(ell(0, 0, 32, 32), lin(-20, -30, 20, 30, [[0, '#ffffff'], [1, '#dfe6e0']]));
  for (const [x, y, r] of [[-9, -8, 8], [9, 6, 10], [-12, 13, 5], [12, -15, 4]]) P.detail(ell(x, y, r, r * 0.8), rgba('#a8bcc4', 0.34), { clip: s, blur: 4 });
});
// a bank of gold cloud: one long body with fingers reaching out of both its ends
const FINGERS = [
  [[-120, -24], [-84, -12], [-178, -2], [-112, 9], [-140, 22], [-40, 27], [60, 24], [120, 17], [86, 9], [182, -3], [104, -13], [140, -25], [20, -32], [-60, -31]],
  [[-60, -22], [-40, -14], [-150, -9], [-98, 3], [-182, 13], [-60, 22], [50, 20], [112, 13], [78, 5], [160, -8], [92, -15], [116, -26], [30, -31]],
  [[-104, -18], [-72, -10], [-160, 0], [-96, 11], [-112, 25], [0, 31], [84, 28], [52, 18], [172, 7], [116, -4], [148, -14], [30, -22], [-40, -24]],
];
const cloud = (k, n = 0) => sheet(`shrine:b:cloud${k}`, n, [-190, -40, 190, 44], 0.72, (P) => {
  const path = poly(cr(FINGERS[k], true, 8));
  P.detail(path, lin(0, -34, 0, 34, [[0, '#fff3c8'], [0.5, '#f8dc98'], [1, rgba('#ecc078', 0.8)]]));
  // its belly, and the light along the top of each finger
  P.detail(poly(cr(FINGERS[k].map(([x, y]) => [x * 0.9 + 12, y * 0.6 + 15]), true, 8)), rgba('#e0a862', 0.3), { clip: path, blur: 4 });
  P.detail(poly(cr(FINGERS[k].map(([x, y]) => [x * 0.86 - 6, y * 0.5 - 9]), true, 8)), rgba('#fffdea', 0.5), { clip: path, blur: 4 });
});
// ---- mountains: each one solid, its sunny side and its shady side, its foot gone in the mist ----
const MW = 560;
const PEAKS = [[[70, 96, 100], [206, 136, 104], [360, 106, 110], [500, 124, 96]], [[40, 70, 60], [128, 118, 74], [236, 66, 62], [330, 96, 58], [416, 132, 70], [512, 74, 58]]];
// one peak: (0, 0) the middle of its foot
const peak = (q, i, n = 0) => sheet(`shrine:b:peak${q}:${i}`, n, [-PEAKS[q][i][2] * 2 - 4, -PEAKS[q][i][1] - 8, PEAKS[q][i][2] * 2 + 4, 64], 0.7, (P) => {
  const [, h, w] = PEAKS[q][i];
  const C = q ? '#8fb0a4' : '#bccfb6';
  const [lit, dim] = q ? ['#c2cfae', '#6d9492'] : ['#dcdfbe', '#a0bcac'];
  const off = 0.16 * (hash(i * 3 + q) - 0.5);
  const high = (u) => -h * (1 - Math.abs(u) ** 1.3);
  const top = [];
  for (let k = 0; k <= 16; k++) { const u = (k / 16) * 2 - 1; top.push([(u + off * (1 - Math.abs(u))) * w * 1.15, high(u) + (Math.abs(u) < 0.08 ? 0 : 5 * Math.sin(k * 2.3 + i * 1.7) * (0.4 + Math.abs(u)))]); }
  const fade = (c) => lin(0, -h, 0, 54, [[0, c], [0.5, mixHex(c, '#f2e2ba', 0.22)], [0.82, rgba(mixHex(c, '#f6e6c0', 0.6), 0.8)], [1, rgba('#f6e6c0', 0)]]);
  const m = P.detail(poly([...cr(top, false, 4), ...cr([[w * 1.15, 0], [w * 1.42, 20], [w * 1.95, 56]], false, 4), [-w * 1.95, 56], ...cr([[-w * 1.95, 56], [-w * 1.42, 20], [-w * 1.15, 0]], false, 4)]), fade(C));
  const t = off * w * 1.15;
  // the shade runs down the right of it in three long folds, the light down the left
  P.detail(poly(cr([[t, -h - 4], [t + w * 0.16, -h * 0.72], [t + w * 0.06, -h * 0.5], [t + w * 0.34, -h * 0.24], [t + w * 0.24, 10], [w * 1.6, 30], [w * 1.1, -h * 0.2], [w * 0.5, -h]], true, 5)), lin(0, -h, 0, 30, [[0, rgba(dim, 0.85)], [0.6, rgba(dim, 0.42)], [1, rgba(dim, 0)]]), { clip: m, blur: 1.2 });
  P.detail(poly(cr([[t - 2, -h - 4], [t - w * 0.12, -h * 0.66], [t - w * 0.3, -h * 0.5], [t - w * 0.36, -h * 0.2], [-w * 0.8, 0], [-w * 0.9, -h * 0.5]], true, 5)), lin(0, -h, 0, 10, [[0, rgba(lit, 0.9)], [1, rgba(lit, 0)]]), { clip: m, blur: 1.2 });
  for (const [u, l] of [[0.42, 0.36], [-0.5, 0.3]]) P.detail(poly(ribbon([[t + u * w * 0.8, high(u) + 8], [t + u * w * 0.96, high(u) + h * l * 0.6], [t + u * w * 1.2, high(u) + h * l * 1.2]], (v) => 7 * (1 - v * 0.8), { n: 6 })), rgba(u > 0 ? lit : dim, 0.4), { clip: m, blur: 1.4 });
});
// a clump of leaves: flat underneath, lumpy on top, its foot at (x, y), no two alike
const clump = (x, y, w, h, seed) => {
  const n = Math.max(3, Math.round((w / h) * 1.5));
  const p = [[x - w / 2, y - h * 0.12]];
  let a = -w / 2;
  const cut = Array.from({ length: n }, (_, k) => 0.7 + 0.6 * hash(seed + k * 1.3));
  const all = cut.reduce((m, q) => m + q, 0);
  const dome = (u) => h * (0.3 + 0.58 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.8);
  for (let k = 0; k < n; k++) {
    const b = a + (w * cut[k]) / all;
    for (let i = k ? 1 : 2; i < 6; i++) { const v = i / 6; const q = lerp(a, b, v); p.push([x + q, y - dome(q / w + 0.5) - h * 0.15 * Math.sin(Math.PI * v) ** 0.7]); }
    a = b;
  }
  p.push([x + w / 2, y - h * 0.12], [x + w * 0.4, y + h * 0.03], [x + w * 0.1, y + h * 0.07], [x - w * 0.2, y + h * 0.05], [x - w * 0.42, y + h * 0.02]);
  return poly(cr(p, true, 3));
};
// painted: its own shade at the bottom, the light on its shoulders
const bush = (P, x, y, w, h, seed, [lit, body, dim], o = {}) => {
  const s = P.detail(clump(x, y, w, h, seed), lin(0, y - h, 0, y, [[0, mixHex(body, lit, 0.35)], [0.45, body], [1, dim]]), o);
  const in2 = { clip: [].concat(o.clip ?? [], s) };
  dab(P, x - w * 0.1, y - h * 0.68, w * 0.31 + 3, h * 0.24 + 3, lit, 0.6, in2);
  dab(P, x + w * 0.22, y - h * 0.26, w * 0.23 + 3, h * 0.2 + 3, dim, 0.4, in2);
  return s;
};
// ---- the next hill: somebody else's path up it, and somebody else's gates ----
const HW = 620;
const PATH = [[[70, 40], [170, 14], [260, 26], [350, -14], [300, -42], [390, -70], [470, -84]], [[40, 34], [150, 20], [230, -10], [200, -36], [300, -62], [360, -60]]];
const CREST = [[[-90, 74], [-20, 34], [90, 4], [200, -36], [330, -74], [470, -96], [560, -50], [HW + 10, 10], [HW + 100, 70]], [[-90, 74], [-20, 30], [110, -12], [230, -56], [360, -78], [470, -42], [560, -2], [HW + 20, 34], [HW + 100, 70]]];
const hillside = (q, n = 0) => sheet(`shrine:b:next${q}`, n, [-96, -170, HW + 106, 330], 0.58, (P) => {
  const top = cr(CREST[q], false, 10);
  const b = P.detail(poly([...top, [HW + 100, 330], [-90, 330]]), lin(0, -90, 0, 260, [[0, '#8cb094'], [0.4, '#6c9488'], [1, '#4c7478']]));
  P.stroke(top.map(([x, y]) => [x, y + 2.4]), rgba('#d8e4b0', 0.7), 3, { clip: b });
  // the groves on it, thicker toward the bottom
  const C = [['#c4d4a0', '#7fa88c', '#5d8880'], ['#d8dca4', '#93b48c', '#6a9484'], ['#f4cc90', '#dc9468', '#b0705c'], ['#f8e2a0', '#deb468', '#b08a5c']];
  const at = (x) => { for (let k = 1; k < top.length; k++) if (x <= top[k][0]) return lerp(top[k - 1][1], top[k][1], (x - top[k - 1][0]) / (top[k][0] - top[k - 1][0] || 1)); return 40; };
  for (let j = 0; j < 6; j++) for (let k = 0; k < 9; k++) {
    const x = 30 + k * 68 + (j % 2 ? 32 : 0) + 26 * (hash(k * 2.7 + j * 5 + q) - 0.5);
    if (hash(k * 1.3 + j * 3.1 + q) < 0.3 || x > HW + 40) continue;
    const y = at(x) + 22 + j * 36 + 10 * hash(k + j * 7);
    const w = 24 + j * 5 + 18 * hash(k * 3 + j);
    dab(P, x + w * 0.08, y + 1.5, w * 0.52 + 3, 6, '#3c6064', 0.26, { clip: b });
    bush(P, x, y - 2, w, w * 0.5, k * 3 + j + q, C[Math.floor(hash(k * 5.1 + j * 2.3 + q) ** 1.3 * 4)].map((c) => mixHex(c, '#a8c0a8', Math.max(0, 0.34 - j * 0.07))), { clip: b });
  }
  P.stroke(cr(PATH[q], false, 8), rgba('#f4e8c4', 0.85), 3.6, { clip: b });
  // its gates, small as matchsticks
  const l = cr(PATH[q], false, 8);
  for (let k = 3; k < l.length - 2; k += 5) { const [x, y] = l[k]; const s = 1.1 - 0.4 * (k / l.length); P.stroke([[x - 5 * s, y + 1], [x - 4.4 * s, y - 10 * s]], '#c4503c', 1.8 * s); P.stroke([[x + 5 * s, y + 1], [x + 4.4 * s, y - 10 * s]], '#c4503c', 1.8 * s); P.stroke([[x - 7.6 * s, y - 11.4 * s], [x, y - 10.4 * s], [x + 7.6 * s, y - 11.4 * s]], '#b04c44', 2.2 * s); P.stroke([[x - 5.6 * s, y - 7 * s], [x + 5.6 * s, y - 7 * s]], '#d4604a', 1.4 * s); }
  // a pagoda at the top of one
  if (q === 0) for (let k = 0; k < 4; k++) { const [x, y] = [482, -90 - k * 13]; const w = 17 - k * 2.6; P.detail(rect(x - w * 0.62, y - 10, w * 1.24, 12), '#c8785c'); P.detail(poly(cr([[x - w - 5, y - 6], [x - w * 0.5, y - 12], [x + w * 0.5, y - 12], [x + w + 5, y - 6], [x, y - 8]], true, 4)), '#3f6468'); if (k === 3) P.stroke([[x, y - 12], [x, y - 26]], '#3f6468', 1.8); }
});
// one flat bank of a maple: nothing but leaves at its edges, hanging lower in the middle than at the ends
const bank = (P, x, y, w, seed, [lit, body, dim]) => {
  const h = w * 0.3;
  const g = lin(0, y - h, 0, y + h * 0.5, [[0, mixHex(body, lit, 0.6)], [0.5, body], [1, dim]]);
  const n = Math.round(w / 4.2);
  for (let k = 0; k <= n; k++) { const u = (k / n) * 2 - 1; const e = Math.sqrt(1 - Math.min(1, u * u) * 0.94); P.detail(momiji(x + (u * w) / 2, y + h * 0.36 * e + 2.4 * hash(seed + k), 5.4 + 2 * hash(seed + k * 3), Math.PI + 0.9 * u + 0.8 * (hash(seed + k * 5) - 0.5)), mixHex(dim, body, 0.5 * hash(k + seed))); }
  const s = P.detail(poly(cr([[x - w * 0.5, y], [x - w * 0.36, y - h * 0.62], [x - w * 0.12, y - h * (0.84 + 0.2 * hash(seed))], [x + w * 0.16, y - h * (0.8 + 0.24 * hash(seed + 1))], [x + w * 0.38, y - h * 0.56], [x + w * 0.5, y + 1], [x + w * 0.3, y + h * 0.3], [x, y + h * 0.4], [x - w * 0.32, y + h * 0.28]], true, 5)), g);
  for (let k = 0; k <= n; k++) { const u = (k / n) * 2 - 1; const e = Math.sqrt(1 - Math.min(1, u * u)); P.detail(momiji(x + (u * w) / 2.04, y - h * 0.8 * e + 1.5, 4.8 + 2 * hash(seed + k * 7), 1.1 * u + 0.9 * (hash(seed + k * 9) - 0.5)), mixHex(body, lit, 0.4 + 0.5 * hash(k * 3 + seed) * (1 - 0.6 * Math.max(0, u)))); }
  dab(P, x - w * 0.1, y - h * 0.42, w * 0.3 + 4, h * 0.26 + 4, lit, 0.48, { clip: s });
  for (let k = 0; k < n * 0.7; k++) { const u = hash(seed + k * 1.3) - 0.5; const v = hash(seed + k * 2.9); P.detail(momiji(x + u * w * 0.86, y - h * 0.6 + v * h * 0.8, 4.4 + 1.6 * hash(k), TAU * hash(k * 7 + seed)), v < 0.5 ? rgba(lit, 0.6) : rgba(dim, 0.5), { clip: s }); }
};
// a hedge right across (it runs on into the next stretch), gone into `base` at its foot
const hedge = (P, y, h, n, seed, [lit, body, dim], base) => {
  const at = (off, k) => { const p = []; for (let i = 0; i < n; i++) for (let q = 0; q < 7; q++) { const v = q / 7; const g = (j) => (j % n ? 0.62 + 0.5 * hash(seed + j * 2.7) : 0.87); const x = ((i + v + 0.36 * Math.sin(v * Math.PI) * (hash(seed + i) - 0.5)) / n) * WW; p.push([x + off, y - h * k * (lerp(g(i), g(i + 1), v) * 0.74 + 0.36 * Math.sin(Math.PI * v) ** 0.75)]); } p.push([WW + off, y - h * k * 0.87 * 0.74]); return p; };
  const s = P.detail(poly([[-1, y + h * 2], [-1, y - h * 0.64], ...cr(at(0, 1), false, 2), [WW + 1, y - h * 0.64], [WW + 1, y + h * 2]]), lin(0, y - h, 0, y + h * 2, [[0, mixHex(body, lit, 0.4)], [0.34, body], [0.6, mixHex(dim, base, 0.4)], [1, rgba(base, 0)]]));
  for (let i = 0; i < n * 2; i++) { const x = (WW * (i + 0.5)) / (n * 2); const c = hash(seed + i * 3.1); for (const q of [x - WW, x, x + WW]) { if (q < -90 || q > WW + 90) continue; dab(P, q, y - h * (0.5 + 0.3 * c), (WW / n) * 0.3 + 4, h * 0.16 + 4, lit, 0.32 * c, { clip: s }); dab(P, q + 8, y - h * 0.1 * c, (WW / n) * 0.34 + 4, h * 0.2 + 4, dim, 0.38, { clip: s }); } }
  for (let i = 0; i < n * 5; i++) { const [x, v] = [WW * hash(seed + i * 1.7), hash(seed + i * 2.9)]; P.detail(poly(cr([[x - 4, y - h * v * 0.9 + 3], [x, y - h * v * 0.9 - 3.4], [x + 4, y - h * v * 0.9 + 3], [x, y - h * v * 0.9 + 0.6]], true, 3)), rgba(v > 0.5 ? lit : dim, 0.32), { clip: s }); }
};
// ---- the near woods ----
const WW = 540;
// [lit, body, dim, trunk]
const WOODS = [['#ffc07c', '#e0744e', '#9c4a52', '#6c4a54'], ['#ffe49a', '#e6ac58', '#a8744e', '#785650'], ['#a8c89c', '#5f9080', '#3f6a6c', '#5c4a54']];
const woods = (q, n = 0) => sheet(`shrine:b:woods${q}`, n, [-80, -200, WW + 80, 640], 0.42, (P) => {
  P.detail(rect(-1, 14, WW + 2, 640), lin(0, 10, 0, 420, [[0, '#587c74'], [0.4, '#416468'], [1, '#334e5c']]));
  for (let i = 0; i < 6; i++) {
    const x = 44 + i * 90 + 30 * (hash(i * 2.3 + q) - 0.5);
    const kind = Math.floor(hash(i * 3.7 + q * 5) * 3);
    const C = WOODS[kind];
    const h = 84 + 60 * hash(i * 1.3 + q * 3);
    if (kind === 2) {
      // a cedar: boughs one under the other, hanging a little, no two as long
      P.detail(poly(ribbon([[x, 12], [x, -h * 0.4], [x, -h - 30]], (u) => 11 - 8 * u, { n: 5 })), C[3]);
      for (let k = 6; k >= 0; k--) {
        const y = -h - 24 + k * ((h + 44) / 6.4);
        const [l, r] = [11 + k * 7 * (0.8 + 0.4 * hash(k + i * 3)), 11 + k * 7 * (0.8 + 0.4 * hash(k * 3 + i))];
        const b = P.detail(poly(cr([[x, y - 18], [x + r * 0.5, y - 2], [x + r, y + 11], [x + r * 0.72, y + 11], [x + r * 0.4, y + 16], [x, y + 13], [x - l * 0.42, y + 17], [x - l * 0.74, y + 11], [x - l, y + 12], [x - l * 0.5, y - 2]], true, 5)), lin(x - l, 0, x + r, 0, [[0, mixHex(C[1], C[0], 0.55)], [0.42, C[1]], [1, C[2]]]));
        P.detail(poly(cr([[x - l * 0.8, y + 17], [x, y + 6], [x + r * 0.8, y + 17], [x, y + 22]], true, 4)), rgba(C[2], 0.5), { clip: b });
      }
      continue;
    }
    // a maple: a trunk that forks, and its leaves in flat banks, the way they grow
    const w = 46 + 24 * hash(i * 5 + q);
    const s = hash(i * 9 + q) > 0.5 ? 1 : -1;
    for (const [tx, ty, thick] of [[s * w * 0.06, -h * 0.98, 10], [-s * w * 0.6, -h * 0.66, 6], [s * w * 0.62, -h * 0.78, 6], [-s * w * 0.3, -h * 1.18, 5], [s * w * 0.26, -h * 1.34, 5]]) P.detail(poly(ribbon([[x, 12], [x + s * 3, -h * 0.26], [x + tx * 0.4, -h * 0.5], [x + tx, ty]], (u) => thick * (1 - u * 0.7) + 1.4, { n: 6 })), C[3]);
    for (const [dx, dy, k, e] of [[-s * 0.7, -0.62, 0.95, 1], [s * 0.74, -0.76, 1, 2], [s * 0.06, -0.94, 1.36, 3], [-s * 0.32, -1.14, 0.96, 4], [s * 0.26, -1.32, 0.8, 5]]) bank(P, x + dx * w, dy * h + 2, w * k * 1.06, i * 7 + e + q * 3, C);
  }
  // the undergrowth they stand in, and more of it going away downhill
  hedge(P, 20, 26, 11, 3 + q, ['#c4d49a', '#739e82', '#4f7c74'], '#50766f');
  hedge(P, 92, 34, 8, 13 + q, ['#93b49c', '#587f7c', '#446a6c'], '#44686a');
  hedge(P, 178, 38, 7, 23 + q, ['#7ca09a', '#4e7476', '#3e6066'], '#3c5e64');
  hedge(P, 270, 40, 6, 33 + q, ['#6c9092', '#456a70', '#385660'], '#36525e');
});
export const farPieces = () => [disc(), moon(), ...[0, 1].flatMap((n) => [valley(n), ...[0, 1, 2].map((k) => cloud(k, n)), ...PEAKS.flatMap((l, q) => l.map((_, i) => peak(q, i, n))), hillside(0, n), hillside(1, n), woods(0, n), woods(1, n), woods(2, n)])];

const SUN = 0.7;
export const MOON = 0.28;
export const moonAt = (rise) => 42 + rise * 0.028;

// `feast`: how much of a festival night it is (index.js): then it's night over the hills, whatever the time is
export function drawFar(ctx, cam, width, height, time, map, L, feast = 0) {
  const night = Math.max(map.night ?? 0, 0.92 * feast);
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s) => { ctx.save(); ctx.translate(x, y); if (s !== 1 || sy !== 1) ctx.scale(s, sy); drawPiece(ctx, pc, 'line'); drawPiece(ctx, pc, 'fill'); ctx.restore(); };
  // (its day, its night, or in between)
  const n = Math.min(1, night / 0.92);
  const both = (make, x, y, k, j) => { if (n < 0.99) put(make(0), x, y, k, j); if (n > 0.01) { ctx.save(); ctx.globalAlpha *= n; put(make(1), x, y, k, j); ctx.restore(); } };
  const haze = mixHex('#fff2d4', '#3c5480', Math.round(n * 8) / 8);
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  if (night > 0.01) { ctx.fillStyle = rgba(NIGHTFALL, 0.9 * night); ctx.fillRect(0, 0, width, height); }
  if (night > 0.02) for (let k = 0; k < 50; k++) dot(ctx, mod(k * 83.7 - cam.x * 0.015, width), 4 + 190 * hash(k * 2.9), 0.7 + hash(k * 5), 0.7 + hash(k * 5), rgba('#fff8e0', night * (0.3 + 0.6 * Math.abs(Math.sin(time * 0.8 + k)))));
  if (night > 0.02) { ctx.save(); ctx.globalAlpha *= night; put(moon(), width * MOON, moonAt(rise)); ctx.restore(); }
  ctx.save(); ctx.globalAlpha *= 1 - n; put(disc(), width * SUN, 52 + rise * 0.03, 1 + 0.02 * Math.sin(time * 0.4)); ctx.restore();
  // ---- the mountains, and the mist between them ----
  const blow = map.live?.wind ? 1 : 0;
  const mist = (y, n, r, c, a, sp, key) => { const go = phase(map, `ng:mist${key}`, time, sp * (1 + 5 * blow)); for (let k = 0; k < n; k++) { const x = mod(k * (width + 2 * r) / n + 60 * hash(k + y) + go, width + 2 * r) - r; glow(ctx, x, y + 8 * Math.sin(time * 0.3 + k * 2), r, c, a, r * 0.2); } };
  for (const k of [0, 1]) {
    const f = F[1] * (k ? 1 : 0.5);
    const go = cam.x * f;
    for (let i = Math.floor(go / MW) - 1; i * MW - go < width + MW; i++) PEAKS[k].forEach(([x, , w], j) => { const px = x + i * MW - go; if (px > -w * 2 && px < width + w * 2) both((m) => peak(k, j, m), px, (k ? 212 : 188) + rise * f); });
    mist((k ? 218 : 196) + rise * f, 4, 150, haze, 0.5 * (1 - 0.5 * night), k ? 5 : -3, k);
  }
  both((m) => valley(m, Math.ceil(width) + 4), -2, 196 + rise * F[1]);
  // gold clouds, in front of the peaks and behind them: that's how you know how big they are
  for (let k = 0; k < 6; k++) {
    const x = mod(k * 211 + phase(map, `ng:cloud${k}`, time, (k % 2 ? -1 : 1) * (2.4 + 2.2 * hash(k)) + blow * 12) - cam.x * (0.02 + 0.016 * (k % 3)), width + 460) - 230;
    ctx.save(); ctx.globalAlpha *= 0.96 - 0.5 * night; both((m) => cloud(k % 3, m), x, [34, 150, 62, 196, 12, 112][k] + rise * (0.03 + 0.012 * (k % 3)), 0.6 + 0.44 * hash(k * 3 + 1)); ctx.restore();
  }
  // ---- the next hill ----
  {
    const go = cam.x * F[2];
    const y = 218 + rise * F[2];
    for (let i = Math.floor((go - 106) / HW); i * HW - go < width + 96; i++) {
      const q = mod(i, 2);
      const x = i * HW - go;
      both((m) => hillside(q, m), x, y);
      // a lantern going up the path: it stops at every gate
      const l = cr(PATH[q], false, 8);
      const s = mod(time * 0.045 + q * 0.5, 1) * (l.length - 2);
      const n = Math.floor(s / 5);
      const e = clamp(((s % 5) / 5) * 1.6, 0, 1);
      const v = Math.min(l.length - 2, (n + e) * 5);
      const [a, b] = [l[Math.floor(v)], l[Math.min(l.length - 1, Math.floor(v) + 1)]];
      const p = [lerp(a[0], b[0], v % 1), lerp(a[1], b[1], v % 1)];
      const fade = Math.min(1, s / 3, (l.length - 2 - s) / 3);
      if (vis({ x: 0 }, width, x + p[0] - 20, x + p[0] + 20)) { glow(ctx, x + p[0], y + p[1] - 4, 15, '#ffd080', 0.9 * fade); dot(ctx, x + p[0], y + p[1] - 4, 1.8, 2.2, rgba('#fffbe0', fade)); }
    }
    mist(y + 66, 5, 170, haze, 0.46 * (1 - 0.5 * night), 7, 2);
  }
  // ---- the near woods ----
  {
    const go = cam.x * F[3];
    const y = 236 + rise * F[3];
    if (y - 190 < height) for (let i = Math.floor((go - 70) / WW); i * WW - go < width + 70; i++) { const s = 0.006 * Math.sin(time * 0.7 + i); ctx.save(); ctx.transform(1, 0, s, 1, 0, 0); both((m) => woods(mod(i, 3), m), i * WW - go - s * y, y); ctx.restore(); }
    mist(y + 22, 5, 190, haze, 0.3 * (1 - 0.5 * night), 9, 3);
    for (let k = 0; k < 9; k++) { const u = mod(time * (0.05) + k * 0.171, 1); const x = mod(k * 97 - go + 30 * Math.sin(u * 6 + k) + u * 40 * (1 + 6 * blow), width + 20) - 10; dot(ctx, x, y - 100 + u * 130, 2.4, 1.5, rgba(k % 2 ? VERM[1] : GOLD[2], 0.8 * Math.sin(Math.PI * u)), u * 9 + k); }
  }
}
