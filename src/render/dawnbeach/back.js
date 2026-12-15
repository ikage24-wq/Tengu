// Dawnlight Beach's far view (index.js drawDawnBack; layout.js BACK lists it for the checks): the sun just up over the
// sea, its light fanned across towers of cloud; the mainland with Sprout Village on its hill and Sunny Dock's lighthouse;
// the glitter on the water, two sailboats with no wind; an islet and a rock arch in their surf; the shallows,
// the waves rolling in one behind another.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { BACK } from './layout.js';

const [, FAR, SEA, MID, NEAR] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;

// ---------- Clouds: lumps heaped up, each lit from the sun's side ----------
const HEAPS = [
  // [x, y, r] back to front
  [[-58, -14, 22], [-30, -40, 26], [2, -62, 28], [34, -44, 27], [62, -16, 22], [-14, -22, 30], [24, -16, 30], [-44, -8, 18], [48, -6, 18]],
  [[-84, -10, 16], [-52, -24, 20], [-20, -30, 22], [14, -22, 20], [46, -28, 20], [80, -10, 16], [-34, -8, 20], [4, -8, 22], [60, -8, 18]],
  [[-34, -10, 16], [-12, -26, 20], [16, -20, 18], [38, -8, 14], [4, -8, 18]],
];
const cloudPiece = (v) => piece(`db:back:cloud${v}`, [-110, -96, 110, 8], (P) => {
  const base = poly([[-120, -100], [120, -100], [120, 2], [-120, 2]]);
  for (const [x, y, r] of HEAPS[v]) {
    P.detail(ell(x, y, r * 1.12, r), rad(x, y, r * 1.7, [[0, '#fffaf0'], [0.45, '#ffe8d4'], [0.8, '#f8c4c4'], [1, '#d8a8c8']], x + r * 0.5, y - r * 0.55), { clip: base });
  }
  // the flat foot, gone violet
  P.detail(poly([[-120, -16], [120, -16], [120, 4], [-120, 4]]), lin(0, -16, 0, 4, [[0, 'rgba(200,150,200,0)'], [1, 'rgba(200,150,200,0.55)']]), { comp: 'source-atop' });
  // (thinning away underneath, so no cloud is cut off with a ruler)
  P.detail(poly([[-120, -13], [120, -13], [120, 40], [-120, 40]]), lin(0, -13, 0, 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });

// the sun's road on the water
const roadPiece = () => piece('db:back:road', [-110, -2, 110, 150], (P) => {
  P.detail(poly([[-16, 0], [16, 0], [62, 120], [-62, 120]]), lin(0, 0, 0, 124, [[0, 'rgba(255,240,184,0.75)'], [1, 'rgba(255,240,184,0)']]), { blur: 9 });
}, { lw: 0 });

const deepPiece = (c) => piece(`db:back:deep${c}`, [-112, -14, 112, 14], (P) => {
  P.detail(poly(cr([[-96, 0], [-60, -6], [-14, -4], [30, -8], [70, -3], [98, 1], [60, 6], [16, 4], [-30, 8], [-70, 4]], true, 6)), c, { blur: 2.4 });
}, { lw: 0 });

// ---------- The mainland ----------
const mainlandPiece = () => piece('db:back:mainland', [-190, -84, 220, 6], (P) => {
  const ridge = (pts, c0, c1) => {
    const p = poly([...cr(pts, false, 6), [pts[pts.length - 1][0], 4], [pts[0][0], 4]]);
    P.detail(p, lin(0, -70, 0, 4, [[0, c0], [1, c1]]));
    return p;
  };
  ridge([[-180, 2], [-150, -22], [-112, -50], [-74, -38], [-40, -60], [-6, -44], [36, -26], [80, -12], [130, 2]], '#c8a8d8', '#e8bccc');
  const h = ridge([[-170, 3], [-130, -10], [-84, -26], [-40, -32], [4, -24], [52, -10], [104, -4], [160, 3]], '#a4bcb0', '#c8d0b4');
  for (let k = 0; k < 26; k++) {
    const x = -128 + hash(k * 3) * 190;
    const u = 1 - Math.abs(x + 36) / 120;
    P.detail(ell(x, -4 - hash(k * 7) * 18 * u, 6 + 4 * hash(k), 4 + 2 * hash(k + 4)), k % 3 ? 'rgba(124,168,150,0.75)' : 'rgba(190,214,168,0.8)', { clip: h });
  }
  // Sprout Village: little roofs up the hill, the windmill at the top
  for (const [x, y, c] of [[-74, -22, '#f08a7c'], [-58, -27, '#f0b060'], [-42, -26, '#e87890'], [-28, -20, '#8ca8e0'], [-86, -15, '#f0b060'], [-12, -18, '#f08a7c'], [-64, -14, '#8ca8e0'], [-46, -13, '#f08a7c']]) {
    P.detail(poly([[x - 4, y], [x + 4, y], [x + 4, y + 6], [x - 4, y + 6]]), '#fff2dc');
    P.detail(poly([[x - 5.6, y + 0.6], [x, y - 5], [x + 5.6, y + 0.6]]), c);
  }
  P.detail(poly([[-50, -34], [-46.6, -49], [-41.4, -49], [-38, -34]]), '#fff4e0');
  P.detail(poly([[-48.4, -48], [-44, -54], [-39.6, -48]]), '#d87868');
  for (let k = 0; k < 4; k++) {
    const a = 0.5 + (k * TAU) / 4;
    P.stroke([[-44, -47], [-44 + Math.cos(a) * 12, -47 + Math.sin(a) * 12]], '#b08ca0', 1.6);
  }
  // Sunny Dock: the quay on its piles, the lighthouse at its end
  P.detail(poly([[96, -4], [186, -4], [186, -1], [96, -1]]), '#b8909c');
  for (let x = 102; x < 186; x += 14) P.stroke([[x, -2], [x, 4]], '#a07c90', 1.6);
  P.detail(poly([[168, -4], [171, -32], [179, -32], [182, -4]]), '#fff6ea');
  for (const [a, b] of [[-11, -17], [-24, -29]]) P.detail(poly([[167 + (-a) * 0.107, a], [183 - (-a) * 0.107, a], [183 - (-b) * 0.107, b], [167 + (-b) * 0.107, b]]), '#f09490');
  P.detail(poly([[171, -32], [171, -38], [179, -38], [179, -32]]), '#ffe9a8');
  P.detail(poly([[169.6, -38], [175, -43.4], [180.4, -38]]), '#d87880');
}, { lw: 0 });
const sailPiece = () => piece('db:back:sail', [-16, -32, 16, 14], (P) => {
  // (no wind: her sail hangs in folds)
  P.stroke([[0, -1], [0, -28]], '#a4808c', 1.6);
  P.detail(poly(cr([[0.6, -27], [8, -20], [9, -12], [11, -5], [1, -4]], true, 4)), lin(0, 0, 11, 0, [[0, '#fffaf0'], [1, '#f0d0d4']]));
  P.stroke([[4, -21], [5, -6]], 'rgba(190,140,160,0.6)', 0.8);
  P.detail(poly(cr([[-11, -3], [12, -3], [8, 3], [-7, 3]], true, 4)), '#c88a80');
  P.detail(poly(cr([[-9, 4], [10, 4], [6, 9], [-5, 9]], true, 4)), 'rgba(160,110,130,0.28)');
  P.detail(poly([[1, 9], [8, 9], [6, 14], [2, 14]]), 'rgba(255,250,240,0.3)');
}, { lw: 0 });

// ---------- The islet and the arch ----------
const ROCK = ['#f8c8a8', '#dc9c8c', '#a87488', '#785a80'];
const PALM = ['#b8dc98', '#7cb88c', '#4c8c80'];
function farPalm(P, x, y, h, lean, seed) {
  const top = [x + lean, y - h];
  P.detail(poly(ribbon([[x, y + 2], [x + lean * 0.2, y - h * 0.5], top], (u) => 3.4 - 1.6 * u, { n: 6 })), lin(x - 2, 0, x + 3, 0, [[0, '#c8a08c'], [1, '#94708a']]));
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI * (0.04 + (k / 6) * 0.92);
    const l = 15 + 4 * hash(seed + k);
    const tip = [top[0] + Math.cos(a) * l, top[1] + Math.sin(a) * l * 0.62 + 6];
    P.detail(poly(ribbon([top, [top[0] + Math.cos(a) * l * 0.55, top[1] + Math.sin(a) * l * 0.75 - 2], tip], (u) => 4.4 * Math.sin(Math.PI * (0.16 + 0.8 * u)), { n: 5 })), k % 2 ? PALM[1] : k > 3 ? PALM[0] : PALM[2]);
  }
}
const isletPiece = () => piece('db:back:islet', [-110, -80, 110, 10], (P) => {
  farPalm(P, -36, -8, 40, -10, 1);
  farPalm(P, 12, -12, 52, 10, 5);
  farPalm(P, 34, -8, 34, 14, 9);
  const b = poly([...cr([[-96, 4], [-70, -4], [-40, -10], [0, -14], [40, -10], [74, -3], [98, 4]], false, 6), [98, 8], [-96, 8]]);
  P.detail(b, lin(0, -14, 0, 8, [[0, '#fff2d0'], [0.6, '#f8d4ac'], [1, '#dcaca0']]));
  for (let k = 0; k < 12; k++) P.detail(ell(-44 + hash(k * 5) * 92, -8 - hash(k) * 4, 7, 4.4), PALM[k % 3]);
  P.detail(poly(cr([[-70, 2], [-64, -12], [-50, -14], [-44, 2]], true, 4)), lin(-70, 0, -44, 0, [[0, ROCK[1]], [1, ROCK[0]]]));
}, { lw: 0 });
const archPiece = () => piece('db:back:arch', [-80, -112, 100, 16], (P) => {
  const b = poly(cr([[-64, 8], [-62, -30], [-54, -66], [-34, -92], [0, -100], [34, -90], [52, -62], [62, -28], [74, 8], [40, 8], [34, -22], [22, -50], [2, -60], [-18, -48], [-26, -20], [-28, 8]], true, 6));
  P.detail(b, lin(-64, 0, 74, 0, [[0, ROCK[2]], [0.5, ROCK[1]], [1, ROCK[0]]]));
  for (let k = 0; k < 9; k++) {
    const y = -92 + k * 11;
    P.stroke(cr([[-70, y + 3], [-30, y - 2], [10, y + 2], [50, y - 2], [80, y + 2]], false, 5), k % 2 ? 'rgba(120,80,130,0.28)' : 'rgba(255,232,200,0.4)', 2.4, { clip: b });
  }
  P.detail(poly(cr([[-52, -66], [-34, -93], [0, -102], [34, -91], [50, -66], [30, -78], [12, -76], [-6, -86], [-26, -74]], true, 5)), lin(0, -100, 0, -66, [[0, PALM[0]], [1, PALM[2]]]), { clip: b });
  P.detail(poly(cr([[78, 6], [80, -14], [88, -20], [94, -8], [96, 6]], true, 5)), ROCK[1]);
}, { lw: 0 });

// ---------- Who passes ----------
function pelican(ctx, x, y, s, f) {
  ctx.strokeStyle = 'rgba(138,106,148,0.85)';
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y - 3 * s * f);
  ctx.quadraticCurveTo(x - 4 * s, y - 4 * s * f - 1.5 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 4 * s * f - 1.5 * s, x + 9 * s, y - 3 * s * f);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 5.4 * s, y - 1.4 * s);
  ctx.stroke();
}
// the surf round something's foot, breathing
function surf(ctx, x, y, w, time, a = 0.9) {
  for (let k = 0; k < 2; k++) {
    const b = 0.5 + 0.5 * Math.sin(time * 0.9 + k * 2.4 + x * 0.01);
    ctx.fillStyle = rgba('#ffffff', a * (k ? 0.4 : 0.8) * (0.6 + 0.4 * b));
    ctx.beginPath();
    ctx.ellipse(x, y + 1 + k * 2.4 + b * 1.4, w * (1 + 0.05 * b + k * 0.08), 1.6 + 0.8 * b, 0, 0, TAU);
    ctx.fill();
  }
}

// [x on the screen at the map's west end, how high, cloud, size, its drift a second] (no wind: they hardly move)
const CLOUDS = [[40, 66, 1, 1.15], [210, 22, 2, 0.9], [330, 60, 0, 1.2], [560, 40, 1, 1], [690, 70, 0, 1.3], [-70, 34, 2, 1.1]];

export function drawBack(ctx, cam, width, height, time, layerY, map, L) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(120, 0.1);
  const sunX = width * 0.62 - cam.x * 0.02;
  const sunY = hy - 40;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  // the sky
  const sky = ctx.createLinearGradient(0, hy - 330, 0, hy);
  for (const [o, d, n] of [[0, '#86b4ea', '#141440'], [0.4, '#b8c8ee', '#262660'], [0.68, '#ffcfc0', '#4a3c86'], [0.88, '#ffe0b0', '#7a5aa0'], [1, '#fff2cc', '#a880b4']]) sky.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 70; i++) {
    const y = hash(i * 3) * (hy - 30);
    ctx.fillStyle = rgba(i % 4 ? '#ffffff' : '#ffe6b0', night * (0.35 + 0.45 * Math.sin(time * (0.8 + hash(i)) + i * 2)) * (1 - y / hy * 0.6));
    ctx.beginPath();
    ctx.arc(hash(i * 7) * width, y, 0.6 + hash(i * 5) * 0.9, 0, TAU);
    ctx.fill();
  }
  // the sun and its fan of light (the moon by night)
  const breathe = 0.5 + 0.5 * Math.sin(time * 0.5);
  glow(ctx, sunX, sunY, 250, mixHex('#fff0b8', '#8c8cf0', night), 0.75 - 0.35 * night);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * (0.07 + (k / 8) * 0.86) + 0.02 * Math.sin(time * 0.2 + k);
    const w = 0.035 + 0.025 * hash(k * 3);
    const r = 330;
    const g = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, r);
    const al = (0.13 + 0.06 * Math.sin(time * 0.35 + k * 1.9)) * (1 - 0.85 * night);
    g.addColorStop(0, rgba('#ffe8b0', al));
    g.addColorStop(1, rgba('#ffe8b0', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + Math.cos(a - w) * r, sunY + Math.sin(a - w) * r);
    ctx.lineTo(sunX + Math.cos(a + w) * r, sunY + Math.sin(a + w) * r);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = mixHex('#fffbe4', '#f4f0ff', night);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 21 + 0.5 * breathe, 0, TAU);
  ctx.fill();
  // the clouds, hardly moving
  ctx.globalAlpha = 1 - 0.45 * night;
  for (const [x, up, v, s] of CLOUDS) {
    const px = pmod(x - cam.x * FAR + time * 0.35 + 180, width + 360) - 180;
    at(ctx, cloudPiece(v), px, hy - up - 14 + 0.8 * Math.sin(time * 0.3 + x), 0, s);
  }
  ctx.globalAlpha = 1;
  // pelicans going over, one behind another
  if (night < 0.6) {
    const u = (time * 13) % (width + 520);
    for (let k = 0; k < 3; k++) {
      const x = u - 60 - k * 19;
      const beat = Math.max(-0.4, Math.sin(time * 4.4 - k * 0.6)) * (Math.sin(time * 0.45 - k * 0.3) > -0.2 ? 1 : 0.15);
      pelican(ctx, x, hy - 104 + 5 * Math.sin(time * 0.5 - k * 0.5) + k * 3.4, 0.9, beat);
    }
  }
  // the mainland, its lighthouse turning
  const mx = 196 - cam.x * FAR;
  const turn = time * 0.7;
  const beam = Math.cos(turn);
  const lx = mx + 175;
  const beamW = 120 * beam;
  const bg = ctx.createLinearGradient(lx, 0, lx + beamW, 0);
  bg.addColorStop(0, rgba('#fff4b8', 0.3 + 0.35 * night));
  bg.addColorStop(1, rgba('#fff4b8', 0));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(lx, hy - 36);
  ctx.lineTo(lx + beamW, hy - 48);
  ctx.lineTo(lx + beamW, hy - 24);
  ctx.fill();
  at(ctx, mainlandPiece(), mx, hy + 1);
  glow(ctx, lx, hy - 35, 9 + 5 * Math.max(0, Math.sin(turn)), '#fff2a8', 0.7 + 0.3 * Math.max(0, Math.sin(turn)));
  if (night > 0.2) for (const [x, y] of [[-74, -19], [-58, -24], [-42, -23], [-28, -17], [-86, -12], [-12, -15]]) glow(ctx, mx + x, hy + y, 4, '#ffdf90', night);

  // ---------- the sea ----------
  const sea = ctx.createLinearGradient(0, hy, 0, hy + 190);
  for (const [o, d, n] of [[0, '#ffe2b8', '#8c74b8'], [0.06, '#b8e0dc', '#4c5aa4'], [0.3, '#6cccd8', '#2c4a92'], [0.62, '#58d4d0', '#2a5c9c'], [1, '#a4f0dc', '#4a8cb8']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, height - hy + 2);
  // the sun's road on it
  ctx.globalAlpha = 1 - 0.35 * night;
  at(ctx, roadPiece(), sunX, hy + 1);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 46; i++) {
    const d = hash(i * 3.3);
    const y = hy + 2 + d * d * 118;
    const w = 5 + d * 13;
    const tw = Math.max(0, Math.sin(time * (1.4 + hash(i * 5)) + i * 2.4));
    ctx.fillStyle = rgba('#fffbe0', tw * (0.95 - 0.4 * d));
    ctx.beginPath();
    ctx.ellipse(sunX + (hash(i * 9) - 0.5) * (34 + d * 120) + 3 * Math.sin(time * 0.8 + i), y, w * (0.5 + 0.5 * tw), 0.7 + d * 0.9, 0, 0, TAU);
    ctx.fill();
  }
  // where it runs deep and where it runs over sand: long soft patches, each sliding at its own depth
  for (const [x, dep, w, h, f, c, al] of [[60, 20, 150, 5, 0.09, '#3fa8c8', 0.4], [360, 27, 190, 6, 0.1, '#b4f4e4', 0.4], [620, 40, 170, 8, 0.13, '#34a4c4', 0.4], [180, 52, 200, 9, 0.16, '#a8f4e0', 0.36], [470, 66, 210, 11, 0.19, '#36a8c0', 0.36], [760, 60, 180, 10, 0.17, '#b0f6e4', 0.36], [40, 84, 190, 12, 0.22, '#3cacc0', 0.32]]) {
    const px = pmod(x - cam.x * f + 6 * Math.sin(time * 0.2 + x) + 220, width + 440) - 220;
    ctx.globalAlpha = al * (1 - 0.6 * night);
    at(ctx, deepPiece(c), px, hy + dep, 0, w / 100, (h / 10) * (1 + 0.08 * Math.sin(time * 0.5 + x)));
  }
  ctx.globalAlpha = 1;
  // the swell: crests sliding by, closer and longer the nearer they are
  for (let r = 0; r < 11; r++) {
    const d = (r + 1) / 11;
    const y = hy + 5 + d * d * 128;
    const f = 0.06 + d * 0.34;
    const step = 62 + d * 92;
    const off = pmod(-cam.x * f - time * (2 + d * 5) * (r % 2 ? 1 : -0.6) + r * 37, step);
    for (let x = off - step; x < width + step; x += step) {
      const k = hash(Math.round((x - off) / step) * 3 + r * 17);
      const l = (10 + d * 24) * (0.5 + k * 0.8);
      const b = 0.5 + 0.5 * Math.sin(time * 1.1 + k * 9 + r);
      ctx.strokeStyle = rgba(r % 3 ? '#ffffff' : '#2f9cb8', (r % 3 ? 0.5 : 0.26) * (0.35 + 0.65 * b) * (1 - 0.5 * night));
      ctx.lineWidth = 0.8 + d * 1.2;
      ctx.beginPath();
      ctx.moveTo(x - l, y + k * 4);
      ctx.quadraticCurveTo(x - l * 0.4, y + k * 4 - 1.6 - d * 1.6, x, y + k * 4 - 0.4);
      ctx.quadraticCurveTo(x + l * 0.5, y + k * 4 + 1 + d, x + l, y + k * 4 - 0.4);
      ctx.stroke();
    }
  }
  // two sailboats, going nowhere
  for (const [x, dep, s, ph] of [[96, 13, 0.8, 0], [452, 22, 1.15, 2]]) at(ctx, sailPiece(), x - cam.x * SEA * 0.6, hy + dep + 0.8 * Math.sin(time * 0.9 + ph), 0.03 * Math.sin(time * 0.7 + ph), s);
  // ---------- the islet and the arch ----------
  const my = layerY(82, 0.14);
  for (const [x, art, w] of [[60, isletPiece, 92], [620, archPiece, 70], [980, isletPiece, 92]]) {
    const px = x - cam.x * MID;
    if (px < -130 || px > width + 130) continue;
    ctx.fillStyle = rgba('#2c8ca8', 0.24);
    ctx.beginPath();
    ctx.ellipse(px, my + 8, w * 1.1, 6, 0, 0, TAU);
    ctx.fill();
    at(ctx, art(), px, my);
    surf(ctx, px, my + 4, w, time);
  }
  // ---------- the shallows: waves rolling in, breaking, running out to lace ----------
  const s0 = layerY(62, 0.18);
  const s1 = layerY(-26, 0.3);
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.085 + k / 4) % 1;
    const y = s0 + (s1 - s0) * (u * u * 0.6 + u * 0.4);
    const a = Math.min(1, u * 4) * Math.min(1, (1 - u) * 5) * (1 - 0.4 * night);
    const amp = 1.4 + u * 4;
    const X = (x) => y + amp * Math.sin((x + cam.x * NEAR) * 0.021 + k * 2.1) + amp * 0.5 * Math.sin((x + cam.x * NEAR) * 0.053 - k * 3 + time * 0.3);
    // (its dark face, then its crest)
    const face = ctx.createLinearGradient(0, y - 4, 0, y + 10 + u * 8);
    face.addColorStop(0, rgba('#2aa4b4', 0.4 * a));
    face.addColorStop(1, rgba('#2aa4b4', 0));
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.moveTo(-10, X(-10));
    for (let x = 0; x <= width + 16; x += 16) ctx.lineTo(x, X(x));
    ctx.lineTo(width + 16, y + 26);
    ctx.lineTo(-10, y + 26);
    ctx.fill();
    ctx.fillStyle = rgba('#ffffff', 0.92 * a);
    ctx.beginPath();
    ctx.moveTo(-10, X(-10) - 0.6);
    for (let x = 0; x <= width + 16; x += 16) ctx.lineTo(x, X(x) - 0.6 - u * 0.8);
    for (let x = width + 16; x >= -16; x -= 8) ctx.lineTo(x, X(x) + (0.6 + u * 4.6) * (0.5 + 0.5 * Math.sin((x + cam.x * NEAR) * 0.31 + k * 4 + Math.sin(x * 0.07) * 2)));
    ctx.fill();
  }
  ctx.restore();
}
