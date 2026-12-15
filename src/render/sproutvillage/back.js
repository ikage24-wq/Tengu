// Sprout Village's far view (index.js drawSproutBack): an early summer morning over the bay. West, the sea you came over,
// with Sunny Dock's lighthouse and its stuck boats still sitting on it; on its own hill over the water the Queen's pink
// palace, where the wind sleeps; east, the meadows you're going to. Nearer, the far side of the village's own hill, with
// more of its houses on it, climbing as the lane climbs. The higher you go the more sea there is.
// (land goes dark at night with a darker painting laid over it, never by fading: docs/design/map-design.md, the dock)
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';

const pmod = (a, b) => ((a % b) + b) % b;
const both = (ctx, pc, x, y, s, night, dark, sy = s) => {
  at(ctx, pc, x, y, 0, s, sy);
  if (night > 0.02) {
    const k = ctx.globalAlpha;
    ctx.globalAlpha = k * night;
    at(ctx, dark, x, y, 0, s, sy);
    ctx.globalAlpha = k;
  }
};
const nightOver = (P, x0, y0, x1, y1, c = 'rgba(34,40,104,0.62)') => P.detail(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), c, { comp: 'source-atop' });

// ---------- Clouds: long morning ones, pink under their bellies ----------
const CLOUDS = [
  [[-84, -6, 14], [-58, -16, 20], [-28, -26, 25], [6, -30, 27], [38, -22, 23], [66, -12, 17], [90, -4, 11], [-10, -10, 22], [30, -8, 20]],
  [[-52, -4, 11], [-30, -12, 16], [-4, -18, 19], [22, -12, 16], [44, -4, 11], [4, -6, 15]],
];
const cloudPiece = (v) => piece(`sv:back:cloud${v}`, [-110, -62, 110, 12], (P) => {
  for (const [x, y, r] of CLOUDS[v]) P.detail(ell(x, y, r * 1.2, r), rad(x, y, r * 1.7, [[0, '#ffffff'], [0.55, '#fff8f4'], [0.85, '#ffdce4'], [1, '#e4c0e0']], x - r * 0.3, y - r * 0.7));
  P.detail(poly([[-120, -8], [120, -8], [120, 14], [-120, 14]]), lin(0, -8, 0, 8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });
const SKY = [[60, 20, 0, 0.8], [330, 92, 1, 0.9], [560, 40, 0, 1.05], [780, 110, 0, 0.6], [940, 24, 1, 1.1]];

// ---------- The dock across the water ----------
const dockPiece = (n = 0) => piece(`sv:back:dock${n}`, [-110, -74, 110, 8], (P) => {
  const b = poly([...cr([[-104, 4], [-84, -10], [-46, -17], [-14, -12], [8, -2], [12, 4]], false, 6)]);
  P.detail(b, lin(0, -18, 0, 4, [[0, '#8ccc9c'], [1, '#e4e4b0']]));
  for (const [x, y, r] of [[-66, -24, 9], [-54, -30, 10], [-42, -24, 9]]) P.detail(ell(x, y, r * 1.1, r * 0.9), '#f8a4c4');
  P.detail(poly([[2, -5], [78, -5], [78, -2], [2, -2]]), '#b8847c');
  for (let x = 8; x < 78; x += 9) P.stroke([[x, -3], [x, 3]], '#a0707c', 1.6);
  P.detail(poly([[46, -5], [49, -42], [59, -42], [62, -5]]), lin(46, 0, 62, 0, [[0, '#ffffff'], [1, '#e8ccd0']]));
  for (const y of [-14, -30]) P.detail(poly([[47, y], [61, y], [60.4, y - 7], [47.6, y - 7]]), '#e86c6c');
  P.detail(poly(soft([[48, -52], [60, -52], [60, -42], [48, -42]], 2)), '#ffe890');
  P.detail(poly([[46, -51], [54, -61], [62, -51]]), '#d85864');
  for (const [x, h, c] of [[18, 30, '#f8f0ec'], [34, 36, '#ffe0a0']]) {
    P.stroke([[x, -5], [x, -h]], '#a08090', 1.4);
    P.detail(poly(cr([[x + 1, -h + 2], [x + 9, -h * 0.4], [x + 1, -8]], true, 3)), c);
  }
  if (n) nightOver(P, -110, -74, 110, 8);
}, { lw: 0 });

// ---------- The Queen's hill ----------
const W = ['#ffffff', '#fff2f8', '#f0d0e4', '#c898c0'];
const dome = (P, x, y, r, s = 1) => {
  P.detail(poly(cr([[x - r, y], [x - r * 1.06, y - r * 0.7], [x - r * 0.4, y - r * 1.4], [x, y - r * 1.9], [x + r * 0.4, y - r * 1.4], [x + r * 1.06, y - r * 0.7], [x + r, y]], true, 5)), lin(x - r, 0, x + r, 0, [[0, '#ffb4d0'], [0.5, '#fc80b0'], [1, '#c8508c']]));
  P.detail(poly(cr([[x - r * 0.7, y - r * 0.3], [x - r * 0.68, y - r * 0.8], [x - r * 0.3, y - r * 1.3], [x - r * 0.42, y - r * 0.7]], true, 4)), 'rgba(255,255,255,0.65)');
  P.detail(ell(x, y - r * 2, 1.8 * s, 2.4 * s), '#ffd84c');
};
const tower = (P, x, w, y0, h, r) => {
  P.detail(poly([[x - w, y0], [x - w * 0.92, y0 - h], [x + w * 0.92, y0 - h], [x + w, y0]]), lin(x - w, 0, x + w, 0, [[0, W[0]], [0.5, W[1]], [1, W[3]]]));
  P.detail(poly(soft([[x - w * 1.2, y0 - h - 2], [x + w * 1.2, y0 - h - 2], [x + w * 1.1, y0 - h + 3], [x - w * 1.1, y0 - h + 3]], 1)), '#ffe0a0');
  dome(P, x, y0 - h - 1, r);
};
const WINDOWS = [[0, -152], [-27, -116], [27, -118], [-50, -94], [50, -96], [-12, -96], [12, -96], [-34, -90], [34, -90]];
const palacePiece = (n = 0) => piece(`sv:back:palace${n}`, [-200, -216, 220, 12], (P) => {
  const hill = poly([...cr([[-196, 8], [-164, -22], [-120, -48], [-78, -72], [-40, -82], [44, -82], [80, -70], [116, -40], [160, -16], [214, 8]], false, 7)]);
  P.detail(hill, lin(0, -84, 0, 8, [[0, '#84d084'], [0.5, '#5cb48c'], [1, '#5ca4a0']]));
  // terraces of blossom, and the long stair winding up
  for (let j = 0; j < 34; j++) {
    const k = (j * 11) % 34; // (the dark ones first, the blossom last)
    const x = -150 + hash(k * 3) * 316;
    const top = 78 * Math.max(0, 1 - Math.abs(x - 2) / 200);
    const y = -4 - hash(k * 7) * top * 0.86;
    P.detail(ell(x, y, 10 + 5 * hash(k), 6 + 3 * hash(k + 4)), j > 22 ? 'rgba(255,176,208,0.95)' : j < 11 ? 'rgba(52,140,128,0.5)' : 'rgba(196,240,144,0.55)', { clip: hill });
  }
  P.stroke(cr([[30, 4], [52, -14], [8, -26], [-30, -40], [20, -54], [26, -66], [0, -80]], false, 7), '#fff0cc', 4, { clip: hill });
  // the palace: walls, five towers, the great dome
  P.detail(poly(soft([[-62, -80], [62, -80], [60, -104], [-60, -104]], 2)), lin(-62, 0, 62, 0, [[0, W[0]], [0.6, W[1]], [1, W[2]]]));
  for (let x = -58; x < 58; x += 9) P.detail(poly([[x, -103], [x + 5, -103], [x + 5, -108], [x, -108]]), W[1]);
  tower(P, -50, 7, -78, 34, 9);
  tower(P, 50, 7, -78, 36, 9);
  tower(P, -27, 7.5, -80, 54, 10);
  tower(P, 27, 7.5, -80, 56, 10);
  P.detail(poly([[-17, -80], [-15, -138], [15, -138], [17, -80]]), lin(-17, 0, 17, 0, [[0, W[0]], [0.5, W[1]], [1, W[2]]]));
  tower(P, 0, 12, -120, 46, 15);
  P.detail(poly(cr([[-8, -80], [-8, -92], [0, -99], [8, -92], [8, -80]], false, 4)), '#d86c9c');
  for (const [x, y] of WINDOWS) P.detail(poly(cr([[x - 2.6, y + 5], [x - 2.6, y - 1], [x, y - 4.4], [x + 2.6, y - 1], [x + 2.6, y + 5]], true, 3)), '#7c98dc');
  // its shore: a thread of sand, the rocks, a little landing
  P.detail(poly(cr([[-200, 9], [-150, 3], [-60, 5.4], [40, 4], [140, 5.6], [216, 9], [120, 11], [0, 10], [-120, 11]], true, 5)), '#ffeec4');
  for (const [x, r] of [[-176, 4], [-167, 2.6], [-96, 3], [72, 3.4], [80, 2.4], [186, 4.4], [176, 2.8]]) P.detail(ell(x, 7, r * 1.4, r), '#b4a4c8');
  P.detail(poly([[18, 6], [44, 6], [44, 8.4], [18, 8.4]]), '#c08c7c');
  if (n) nightOver(P, -200, -216, 220, 12);
}, { lw: 0 });

// ---------- The meadows, east ----------
const landPiece = (v, n = 0) => piece(`sv:back:land${v}:${n}`, [-230, -110, 230, 14], (P) => {
  const C = [['#a8d8e4', '#b4e4d8'], ['#7cc8a4', '#9cdc9c']][v];
  const top = v ? [[-226, 10], [-180, -12], [-120, -26], [-50, -20], [10, -40], [80, -52], [140, -34], [190, -16], [226, 10]] : [[-226, 10], [-170, -34], [-110, -74], [-60, -50], [0, -92], [60, -60], [120, -82], [180, -30], [226, 10]];
  const b = poly(cr(top, false, 7));
  P.detail(b, lin(0, -90, 0, 10, [[0, C[0]], [1, C[1]]]));
  if (v) {
    // flower fields in stripes, pink and gold and white: the way on
    for (const [x, y, c] of [[-120, -14, '#ff9cc4'], [-50, -8, '#ffe06c'], [40, -24, '#ff9cc4'], [96, -34, '#ffffff'], [120, -14, '#ffe06c'], [10, -8, '#ffffff']]) for (let k = 0; k < 3; k++) P.stroke(cr([[x - 26, y + k * 4 + 3], [x, y + k * 4], [x + 26, y + k * 4 + 2]], false, 4), rgba(c, 0.85), 2, { clip: b });
    for (let k = 0; k < 16; k++) P.detail(ell(-190 + hash(k * 5) * 380, -2 - hash(k * 9) * 26, 8, 5), 'rgba(48,140,112,0.45)', { clip: b });
  }
  if (n) nightOver(P, -230, -110, 230, 14);
}, { lw: 0 });

const boatPiece = () => piece('sv:back:boat', [-16, -32, 16, 6], (P) => {
  P.stroke([[0, -2], [0, -29]], '#a48494', 1.3);
  P.detail(poly(cr([[1, -28], [5, -18], [12, -7], [1, -5]], true, 4)), '#ffffff');
  P.detail(poly(cr([[-1, -24], [-9, -7], [-1, -6]], true, 4)), '#ffe0d4');
  P.detail(poly(cr([[-13, -4], [0, -3], [13, -5], [9, 1], [-9, 1]], true, 4)), '#e07c74');
}, { lw: 0 });

// ---------- The far side of the hill, with the rest of the village on it ----------
const MF = 0.6; // how fast it slides by, against the lane
const ROOFS = [['#ff9c88', '#d85c64'], ['#ffc468', '#dc8448'], ['#8cb8f0', '#5078c4'], ['#f498bc', '#c45c94'], ['#7cd4bc', '#3c948c']];
const HAZE = '#c4e8ec';
const pale = (c, k = 0.3) => mixHex(c, HAZE, k);
const housePiece = (v, c, n = 0) => piece(`sv:mid:house${v}:${c}:${n}`, [-48, -96, 48, 6], (P) => {
  const R = ROOFS[c].map((q) => pale(q, 0.26));
  const wall = (x0, x1, h) => P.detail(poly([[x0, 4], [x0 + 1, -h], [x1 - 1, -h], [x1, 4]]), lin(x0, 0, x1, 0, [[0, pale('#fffaf0', 0.12)], [1, pale('#ecc8b8')]]));
  const pane = (x, y, w = 8, h = 10) => {
    P.detail(poly(soft([[x - w / 2 - 1.6, y - 1.6], [x + w / 2 + 1.6, y - 1.6], [x + w / 2 + 1.6, y + h + 1.6], [x - w / 2 - 1.6, y + h + 1.6]], 1.5)), pale('#c08c70'));
    P.detail(poly(soft([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], 1)), n ? '#ffdc84' : pale('#6c9ccc', 0.2));
  };
  const roofOf = (pts) => {
    const b = poly(cr(pts, true, 5));
    P.detail(b, lin(0, pts[1][1], 0, pts[0][1], [[0, R[0]], [1, R[1]]]));
    P.band(b, cr([[pts[0][0] + 6, pts[0][1] - 4], [pts[1][0], pts[1][1] + 3]], false, 3), 3, 'rgba(255,255,255,0.35)');
  };
  if (v === 0) {
    P.detail(poly([[12, -74], [22, -74], [22, -44], [12, -44]]), pale('#d88c84'));
    wall(-26, 26, 40);
    roofOf([[-36, -35], [-14, -68], [14, -68], [36, -35], [0, -39]]);
    pane(-13, -30);
    pane(13, -30);
    P.detail(poly(cr([[-6, 4], [-6, -11], [0, -17], [6, -11], [6, 4]], true, 4)), R[1]);
  } else if (v === 1) {
    wall(-18, 18, 60);
    roofOf([[-27, -54], [-7, -90], [7, -90], [27, -54], [0, -58]]);
    pane(0, -48, 10, 12);
    pane(-8, -22);
    P.detail(poly(cr([[4, 4], [4, -10], [9, -15], [14, -10], [14, 4]], true, 4)), R[1]);
  } else {
    wall(-38, 8, 30);
    wall(2, 34, 46);
    roofOf([[-46, -26], [-28, -50], [4, -50], [14, -26], [-16, -29]]);
    roofOf([[-6, -42], [10, -72], [24, -72], [42, -42], [18, -46]]);
    pane(-24, -22);
    pane(18, -36, 9, 11);
  }
  if (n) P.detail(poly([[-50, -100], [50, -100], [50, 8], [-50, 8]]), 'rgba(34,36,104,0.42)', { comp: 'source-atop' });
}, { lw: 0 });
const treePiece = (v, n = 0) => piece(`sv:mid:tree${v}:${n}`, [-46, -96, 46, 6], (P) => {
  const C = v === 0 ? ['#ffd4e4', '#ff9cc0', '#d86c9c'] : v === 1 ? ['#d4f088', '#74c478', '#3c8c80'] : ['#b4e49c', '#54ac80', '#2c7878'];
  const q = C.map((c) => pale(c, 0.24));
  P.detail(poly(ribbon([[0, 5], [1, -24], [-1, -46]], () => 6, { n: 5 })), pale('#94605c'));
  const puffs = v === 2 ? [[0, -38, 13, 16], [0, -56, 12, 16], [0, -74, 8, 14]] : [[-20, -42, 18, 15], [20, -40, 18, 15], [-10, -60, 20, 17], [14, -60, 18, 16], [0, -48, 22, 18]];
  for (const [x, y, a, b] of puffs) P.detail(ell(x, y, a, b), rad(x, y, a * 1.5, [[0, q[0]], [0.55, q[1]], [1, q[2]]], x - a * 0.4, y - b * 0.6));
  if (n) nightOver(P, -50, -100, 50, 8);
}, { lw: 0 });
// the line of that hill: climbing with the lane's, all in one sweep
const smooth = (u) => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k); };
const midY = (x) => 846 - 236 * smooth((x - 300) / 2300) + 120 * smooth((x - 3400) / 1500) + 9 * Math.sin(x / 170) + 5 * Math.sin(x / 63);
// what stands on it: every so often a house or two, a tree; spread unevenly, with gaps for the sea to show
const ON_IT = Array.from({ length: 64 }, (_, k) => {
  const h = hash(k * 4.7);
  const x = -200 + k * 92 + h * 50;
  return h < 0.4 ? { x, house: k % 3, c: Math.floor(hash(k * 9) * 5), s: 0.8 + 0.24 * hash(k * 3) } : h < 0.82 ? { x, tree: Math.floor(hash(k * 5) * 3), s: 0.75 + 0.4 * hash(k * 7) } : null;
}).filter(Boolean);

export function drawBack(ctx, cam, width, height, time, layerY, map) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(138, 0.14);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const sky = ctx.createLinearGradient(0, hy - 250, 0, hy + 6);
  for (const [o, d, n] of [[0, '#2484e4', '#0c1440'], [0.42, '#5cb8f4', '#1c2a64'], [0.76, '#b4e4f4', '#48509c'], [0.93, '#ffe8c8', '#8c74b0'], [1, '#ffd8c0', '#a484b4']]) sky.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 90; i++) {
    ctx.fillStyle = rgba(i % 4 ? '#ffffff' : '#ffe6b0', clamp(night * (0.4 + 0.45 * Math.sin(time * (0.8 + hash(i)) + i * 2)), 0, 1));
    ctx.beginPath();
    ctx.arc(hash(i * 7) * width, hash(i * 3) * (hy - 20), 0.6 + hash(i * 5) * 0.9, 0, TAU);
    ctx.fill();
  }
  // the morning sun, low over the meadows you're heading for
  const sx = width * 0.8 - cam.x * 0.02;
  const breathe = 0.5 + 0.5 * Math.sin(time * 0.5);
  const sy = hy - (night > 0.5 ? 120 : 58);
  glow(ctx, sx, sy, 150 + 8 * breathe, mixHex('#fff0b0', '#9ca8f8', night), 0.75 - 0.4 * night);
  ctx.fillStyle = mixHex('#fffbe4', '#f4f4ff', night);
  ctx.beginPath();
  ctx.arc(sx, sy, 17 + 0.5 * breathe, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1 - 0.6 * night;
  for (const [x, up, v, s] of SKY) at(ctx, cloudPiece(v), pmod(x - cam.x * 0.05 + 160, width + 420) - 160, hy - 34 - up, 0, s);
  ctx.globalAlpha = 1;
  // the sea, and what sits on its edge
  const sea = ctx.createLinearGradient(0, hy, 0, hy + 130);
  for (const [o, d, n] of [[0, '#ffe8d0', '#8c84bc'], [0.08, '#a4e4ec', '#4c5c9c'], [0.5, '#54c0dc', '#2c4484'], [1, '#2c98c4', '#1c3470']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, height - hy);
  for (let i = 0; i < 34; i++) {
    const d = hash(i * 3.3);
    const y = hy + 3 + d * d * 90;
    const span = width + 120;
    const x = pmod(hash(i * 9) * span - cam.x * (0.05 + d * 0.2), span) - 60;
    ctx.fillStyle = rgba('#ffffff', Math.max(0, Math.sin(time * (0.7 + hash(i * 5)) + i * 2.4)) * 0.6 * (1 - 0.5 * night));
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + d * 22, 0.7 + d * 0.8, 0, 0, TAU);
    ctx.fill();
  }
  const dx = 70 - cam.x * 0.05;
  if (dx > -120) {
    both(ctx, dockPiece(), dx, hy + 2, 0.9, night, dockPiece(1));
    const beam = Math.max(0, Math.sin(time * 0.8));
    glow(ctx, dx + 48.6, hy - 41, 8 + 18 * beam, '#fff4b0', (0.2 + 0.7 * night) * beam);
  }
  for (const [x, y, s] of [[210, 12, 0.6], [330, 26, 0.85], [120, 34, 1]]) {
    const px = x - cam.x * (0.06 + y * 0.002);
    if (px > -20 && px < width + 20) at(ctx, boatPiece(), px, hy + y + 0.4 * Math.sin(time * 0.8 + x), 0.012 * Math.sin(time * 0.6 + x), s);
  }
  // far mountains and meadows in the east, sliding in as you walk toward them
  for (const [x, f, v, s] of [[690, 0.07, 0, 1], [1040, 0.07, 0, 1.15], [860, 0.12, 1, 1], [1230, 0.12, 1, 1.15]]) {
    const px = x - cam.x * f;
    if (px > -260 && px < width + 260) both(ctx, landPiece(v), px, hy + 4 + v * 12, s, night, landPiece(v, 1));
  }
  // the Queen's hill
  const qx = 480 - cam.x * 0.15;
  if (qx > -220 && qx < width + 230) {
    // the hill lying in the water under it, broken by the swell
    for (let k = 0; k < 9; k++) {
      const w = (172 - k * 15) * (0.94 + 0.06 * Math.sin(time * 1.1 + k * 1.7));
      ctx.fillStyle = rgba(mixHex(k === 0 ? '#ffffff' : '#6cc8ac', '#2c4478', night), k === 0 ? 0.7 : 0.4 - k * 0.035);
      ctx.beginPath();
      ctx.ellipse(qx + 6 + 2 * Math.sin(time * 0.8 + k), hy + 30 + k * 5, w, k === 0 ? 1.4 : 2.2, 0, 0, TAU);
      ctx.fill();
    }
    both(ctx, palacePiece(), qx, hy + 20, 0.86, night, palacePiece(1));
    if (night > 0.1) for (const [x, y] of WINDOWS) glow(ctx, qx + x * 0.86, hy + 20 + y * 0.86, 9, '#ffe08c', 0.9 * night);
    // (Zs going up from the great dome, where the wind is asleep; none once she has woken)
    if (!map.sproutWind) for (let k = 0; k < 3; k++) {
      const u = (time * 0.12 + k / 3) % 1;
      const s = 2.4 + u * 4;
      const [zx, zy] = [qx + 14 + 6 * Math.sin(u * 5) + u * 12, hy - 152 - u * 34];
      ctx.globalAlpha = 0.9 * Math.sin(u * Math.PI);
      for (const [c, w] of [['#7c5ca8', 3], ['#ffffff', 1.5]]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.beginPath();
        [[-s, -s], [s, -s], [-s, s], [s, s]].forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](zx + a, zy + b));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  // ---------- the far side of the hill ----------
  const cx = cam.x + width / 2;
  const at0 = (x, y) => [(x - cx) * MF + width / 2, (y - cam.y - 230) * MF + 230];
  const x0 = cx - width / 2 / MF - 40;
  const x1 = cx + width / 2 / MF + 40;
  for (const t of ON_IT) if (t.x > x0 - 60 && t.x < x1 + 60) {
    const [px, py] = at0(t.x, midY(t.x) + 6);
    if (t.house != null) {
      both(ctx, housePiece(t.house, t.c), px, py, t.s, night, housePiece(t.house, t.c, 1));
      for (let k = 0; k < 5; k++) {
        const u = (time * 0.05 + k / 5 + hash(t.x)) % 1;
        if (t.house === 0) glow(ctx, px + 17 * t.s + 2 * Math.sin(u * 8) + (map.sproutWind ? u * 26 : 0), py - 76 * t.s - u * 40, 2 + u * 5, '#ffffff', 0.6 * Math.sin(u * Math.PI));
      }
      if (night > 0.2) glow(ctx, px, py - 26 * t.s, 22, '#ffd070', 0.5 * night);
    } else both(ctx, treePiece(t.tree), px, py, t.s, night, treePiece(t.tree, 1));
  }
  const line = [];
  for (let x = Math.floor(x0 / 24) * 24; x <= x1 + 24; x += 24) line.push(at0(x, midY(x)));
  const [, hTop] = at0(cx, midY(cx));
  const g = ctx.createLinearGradient(0, hTop - 20, 0, hTop + 120);
  for (const [o, d, n] of [[0, '#a8e49c', '#34508c'], [0.4, '#78cc94', '#2c4480'], [1, '#54a894', '#243468']]) g.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(line[0][0], height + 4);
  for (const p of line) ctx.lineTo(...p);
  ctx.lineTo(line[line.length - 1][0], height + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba('#f0ffc8', 0.75 * (1 - 0.7 * night));
  ctx.lineWidth = 2;
  ctx.beginPath();
  line.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p));
  ctx.stroke();
  // its gardens, in rows up the slope
  for (let k = Math.floor(x0 / 210); k * 210 < x1 + 100; k++) {
    const h = hash(k * 6.1);
    const gx = k * 210 + h * 90;
    const c = [['#4ca47c', '#ffd070'], ['#3c9c84', '#ff9cc4'], ['#58ac70', '#ffffff']][((k % 3) + 3) % 3];
    for (let row = 0; row < 4; row++) {
      const pts = Array.from({ length: 9 }, (_, i) => at0(gx + i * 13 + row * 5, midY(gx + i * 13) + 34 + h * 30 + row * 13));
      ctx.strokeStyle = rgba(mixHex(c[0], '#24386c', night * 0.8), 0.5);
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p));
      ctx.stroke();
      ctx.fillStyle = rgba(mixHex(c[1], '#5c6cb0', night * 0.8), 0.75);
      for (const [x, y] of pts) ctx.fillRect(x - 1, y - 2.6, 2, 2);
    }
  }
  // hedges and flower beds on its near face
  for (let k = Math.floor(x0 / 58); k * 58 < x1; k++) {
    const h = hash(k * 3.9);
    const [px, py] = at0(k * 58 + h * 40, midY(k * 58) + 18 + 60 * hash(k * 1.3));
    ctx.fillStyle = rgba(mixHex(['#58b48c', '#ffb4d0', '#c4ee9c'][k % 3 < 0 ? 0 : k % 3], '#2c3c78', night * 0.8), 0.55);
    ctx.beginPath();
    ctx.ellipse(px, py, 16 + 10 * h, 5 + 3 * h, 0, 0, TAU);
    ctx.fill();
  }
  // the morning's haze, lying in front of it all, so the lane stands clear
  const z = ctx.createLinearGradient(0, hTop - 40, 0, hTop + 90);
  z.addColorStop(0, rgba(mixHex('#fff4e0', '#5c64a8', night), 0));
  z.addColorStop(1, rgba(mixHex('#fff4e0', '#5c64a8', night), 0.42 - 0.2 * night));
  ctx.fillStyle = z;
  ctx.fillRect(0, hTop - 40, width, height - hTop + 40);
  ctx.restore();
}
