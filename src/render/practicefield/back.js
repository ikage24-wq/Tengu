// The Practice Field's far view (index.js drawFieldBack; layout.js BACK lists it for the checks): a clear morning over
// the isle, tall clouds standing on the sea with the beach's arch at one end and Sunny Dock's lighthouse at the other;
// soft hills with blossom trees along them and a thread of smoke going straight up; then bamboo behind the dojo, and
// sunflowers behind the cubs' meadow. Cool green, then pink, then gold, as you walk through it.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { BACK } from './layout.js';

const [, FAR, SEA, MID, NEAR] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;

const HEAPS = [
  [[-62, -14, 22], [-34, -42, 27], [-4, -70, 30], [30, -50, 29], [60, -18, 23], [-14, -24, 32], [22, -18, 32], [-46, -8, 18], [46, -6, 18]],
  [[-84, -10, 16], [-54, -24, 21], [-22, -34, 24], [14, -24, 22], [46, -30, 21], [80, -10, 16], [-34, -8, 20], [4, -8, 22], [60, -8, 18]],
  [[-34, -10, 16], [-12, -26, 20], [16, -20, 18], [38, -8, 14], [4, -8, 18]],
];
const cloudPiece = (v) => piece(`pf:back:cloud${v}`, [-110, -106, 110, 8], (P) => {
  for (const [x, y, r] of HEAPS[v]) P.detail(ell(x, y, r * 1.12, r), rad(x, y, r * 1.7, [[0, '#ffffff'], [0.5, '#fbfdff'], [0.82, '#c8e4f8'], [1, '#94c8ec']], x - r * 0.5, y - r * 0.55));
  P.detail(poly([[-120, -18], [120, -18], [120, 4], [-120, 4]]), lin(0, -18, 0, 4, [[0, 'rgba(150,204,216,0)'], [1, 'rgba(150,204,216,0.6)']]), { comp: 'source-atop' });
  P.detail(poly([[-120, -13], [120, -13], [120, 40], [-120, 40]]), lin(0, -13, 0, 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}, { lw: 0 });

// the beach's rock arch, far off and pale; the lighthouse on its quay
const archPiece = () => piece('pf:back:arch', [-40, -56, 44, 6], (P) => {
  P.detail(poly(cr([[-32, 4], [-30, -24], [-18, -44], [2, -50], [22, -42], [32, -22], [37, 4], [20, 4], [16, -16], [4, -28], [-8, -22], [-13, 4]], true, 6)), lin(-32, 0, 37, 0, [[0, '#f0c8b4'], [1, '#c4a0b4']]));
  P.detail(poly(cr([[-26, -33], [-16, -46], [2, -51], [20, -44], [27, -32], [10, -40], [-8, -41]], true, 5)), '#a8d0b0');
}, { lw: 0 });
const lightPiece = () => piece('pf:back:light', [-70, -62, 26, 8], (P) => {
  P.detail(poly([[-68, -6], [22, -6], [22, -2], [-68, -2]]), '#c8a8a8');
  for (let x = -62; x < 22; x += 13) P.stroke([[x, -3], [x, 5]], '#b094a0', 2);
  P.detail(poly([[-6, -6], [-2.6, -44], [9.6, -44], [13, -6]]), '#fffaf0');
  for (const [a, b] of [[-14, -22], [-31, -38]]) P.detail(poly([[-6 + (-6 - a) * 0.09, a], [13 - (-6 - a) * 0.09, a], [13 - (-6 - b) * 0.09, b], [-6 + (-6 - b) * 0.09, b]]), '#f4a09c');
  P.detail(poly([[-2.6, -44], [-2.6, -52], [9.6, -52], [9.6, -44]]), '#fff0b4');
  P.detail(poly(cr([[-5, -52], [3.5, -60], [12, -52]], false, 4)), '#e08c90');
}, { lw: 0 });

// ---------- The hills of the isle ----------
const hillPiece = (v) => piece(`pf:back:hill${v}`, [-330, -110, 330, 206], (P) => {
  const C = [['#d0ead2', '#a4d6b8'], ['#c2e6b8', '#a4d6b8']][v];
  const ridge = v ? [[-330, 0], [-250, -24], [-160, -34], [-70, -18], [20, -38], [120, -52], [220, -30], [330, 0]] : [[-330, 0], [-230, -44], [-130, -70], [-40, -50], [50, -26], [150, -46], [240, -24], [330, 0]];
  const top = cr(ridge, false, 8);
  const yAt = (x) => {
    let y = 0;
    for (let i = 1; i < top.length; i++) if (x <= top[i][0]) { y = top[i - 1][1] + ((top[i][1] - top[i - 1][1]) * (x - top[i - 1][0])) / (top[i][0] - top[i - 1][0] || 1); break; }
    return y;
  };
  const b = poly([...top, [330, 212], [-330, 212]]);
  P.detail(b, lin(0, -66, 0, -2, [[0, C[0]], [1, C[1]]]));
  // terraces: long soft steps following the slope
  for (let k = 1; k < 5; k++) P.stroke(top.filter(([x]) => Math.abs(x) < 300).map(([x, y]) => [x, y * (1 - k * 0.1) + k * 13 * (1 - (x / 300) ** 2)]), k % 2 ? 'rgba(255,255,230,0.34)' : 'rgba(90,168,150,0.24)', 3.4, { clip: b });
  // blossom trees, small and pale, along the steps
  for (let k = 0; k < 15; k++) {
    const x = -290 + k * 41 + hash(k * 3 + v) * 24;
    const y = yAt(x) * 0.9 + 5 + hash(k * 7 + v) * 26;
    const r = 7 + hash(k * 5 + v) * 5;
    P.stroke([[x, y], [x, y - r]], '#b09ca4', 2);
    const pink = hash(k * 11 + v) > 0.3;
    for (const [dx, dy, q] of [[-0.6, -1.1, 0.72], [0.6, -1.1, 0.7], [0, -1.6, 0.85]]) P.detail(ell(x + dx * r, y + dy * r, r * q, r * q * 0.86), pink ? (dx < 0 ? '#ffe4ec' : '#fcc8d8') : (dx < 0 ? '#c8ecb4' : '#a4d8a8'));
  }
  // and down to the bank: fields in long soft rows, a hedge of young trees along each, so there's an isle to look down
  // on from the top of the tree
  for (const [k, y0] of [[0, 62], [1, 100], [2, 146]]) {
    const hy = (x) => y0 + 9 * Math.sin((x / 330) * Math.PI * (k + 1)) * (k % 2 ? -1 : 1);
    const line = [];
    for (let x = -330; x <= 330; x += 22) line.push([x, hy(x)]);
    P.detail(poly([...line, [330, y0 + 38], [-330, y0 + 38]]), lin(0, y0 - 9, 0, y0 + 36, [[0, ['#c4e8b4', '#d4ecb0', '#b8e4b4'][k]], [1, 'rgba(164,214,184,0)']]));
    for (let r = 1; r < 4; r++) P.stroke(line.map(([x, y]) => [x, y + r * 8]), r % 2 ? 'rgba(90,168,150,0.2)' : 'rgba(255,255,230,0.3)', 2.6);
    for (let i = 0; i < 13; i++) {
      const x = -318 + i * 52 + hash(i * 3 + k * 17 + v) * 30;
      if (Math.abs(x) > 262 || hash(i * 13 + k * 5 + v) < 0.25) continue;
      const y = hy(x) + 2;
      const r = 6 + k * 1.6 + hash(i * 5 + k + v) * 4;
      const pink = hash(i * 11 + k * 3 + v) > 0.6;
      P.stroke([[x, y], [x, y - r]], '#a4a09c', 2);
      for (const [dx, dy, q] of [[-0.6, -1.1, 0.72], [0.6, -1.1, 0.7], [0, -1.6, 0.85]]) P.detail(ell(x + dx * r, y + dy * r, r * q, r * q * 0.86), pink ? (dx < 0 ? '#ffe4ec' : '#fcc8d8') : (dx < 0 ? '#c4ecb0' : '#98d4a4'));
    }
  }
  // (its fields thin out to the plain green at its ends, so one hill runs on into the next)
  for (const s of [-1, 1]) P.detail(poly([[s * 270, 12], [s * 334, 12], [s * 334, 214], [s * 270, 214]]), lin(s * 270, 0, s * 326, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
  if (!v) {
    // a little house on its own step
    const [x, y] = [-96, yAt(-96) + 10];
    P.detail(poly([[x - 12, y], [x + 12, y], [x + 12, y - 12], [x - 12, y - 12]]), '#fff4e0');
    P.detail(poly(cr([[x - 17, y - 11], [x - 8, y - 20], [x + 8, y - 20], [x + 17, y - 11]], false, 3)), '#b4a0bc');
    P.detail(poly([[x - 3, y], [x + 3, y], [x + 3, y - 7], [x - 3, y - 7]]), '#c89c94');
  }
}, { lw: 0 });

// ---------- Bamboo behind the dojo ----------
const stalkPiece = (v) => piece(`pf:near:stalk${v}`, [-40, -270, 46, 12], (P) => {
  const h = 210 + 48 * hash(v * 3);
  const lean = (hash(v * 5) - 0.5) * 26;
  const line = [[0, 8], [lean * 0.15, -h * 0.4], [lean * 0.5, -h * 0.76], [lean, -h]];
  const c = v % 2 ? ['#c8ecc0', '#9cd4ac', '#78b89c'] : ['#b8e4bc', '#88c4a4', '#68a890'];
  const b = poly(ribbon(line, (u) => 9 - 4.4 * u, { n: 10 }));
  P.detail(b, lin(-5, 0, 6 + lean, 0, [[0, c[0]], [0.5, c[1]], [1, c[2]]]));
  for (let k = 1; k < 9; k++) {
    const u = k / 9 + 0.02 * hash(v + k);
    const p = cr(line, false, 10);
    const q = p[Math.min(p.length - 1, Math.round(u * (p.length - 1)))];
    P.stroke([[q[0] - 4.6 + 2 * u, q[1]], [q[0] + 4.6 - 2 * u, q[1]]], 'rgba(70,136,122,0.7)', 1.6);
    if (k < 4) continue;
    for (let i = 0; i < 4; i++) {
      const a = (k % 2 ? 0.24 : Math.PI - 0.24) + (i - 1) * 0.36;
      const l = 19 + 8 * hash(v + k * 5 + i);
      P.detail(poly(ribbon([q, [q[0] + Math.cos(a) * l * 0.5, q[1] + Math.sin(a) * l * 0.5 - 2], [q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l + 3]], (t) => 5 * Math.sin(Math.PI * (0.12 + 0.82 * t)), { n: 5 })), [c[0], c[1], '#a8dca8'][i % 3]);
    }
  }
}, { lw: 0 });
// ---------- Sunflowers behind the meadow ----------
const sunPiece = (v) => piece(`pf:near:sun${v}`, [-26, -96, 26, 8], (P) => {
  const h = 56 + 20 * hash(v * 3);
  P.detail(poly(ribbon([[0, 8], [2, -h * 0.5], [0, -h]], () => 3.4, { n: 6 })), '#8cc488');
  for (const [s, u] of [[-1, 0.3], [1, 0.46], [-1, 0.64]]) P.detail(poly(ribbon([[0, -h * u], [s * 10, -h * u - 6], [s * 19, -h * u - 2]], (t) => 10 * Math.sin(Math.PI * (0.14 + 0.78 * t)), { n: 6 })), s < 0 ? '#b0dc98' : '#94cc90');
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * TAU;
    P.detail(ell(Math.cos(a) * 11, -h + Math.sin(a) * 10.4, 6, 3.4, a), k % 2 ? '#ffe694' : '#ffd878');
  }
  P.detail(ell(0, -h, 7.6, 7.2), rad(0, -h, 8, [[0, '#c89070'], [1, '#e8b074']]));
}, { lw: 0 });
const bankPiece = () => piece('pf:near:bank', [-340, -34, 340, 160], (P) => {
  const b = poly([...cr([[-340, 4], [-260, -10], [-170, -16], [-80, -6], [10, -14], [110, -20], [220, -8], [340, 4]], false, 8), [340, 164], [-340, 164]]);
  P.detail(b, lin(0, -18, 0, 60, [[0, '#bce49c'], [0.5, '#98d498'], [1, '#80c494']]));
  for (let k = 0; k < 60; k++) {
    const x = -330 + hash(k * 3.1) * 660;
    const y = 2 + hash(k * 7.7) * 50;
    P.stroke(cr([[x, y], [x + 1, y - 4], [x + 3, y - 7]], false, 4), k % 2 ? 'rgba(232,248,176,0.7)' : 'rgba(84,172,132,0.4)', 1.6, { clip: b });
  }
}, { lw: 0 });

const CLOUDS = [[60, 44, 1, 1.1], [270, 10, 0, 1.15], [480, 60, 2, 0.9], [620, 26, 1, 1.2], [-60, 80, 2, 0.8]];

export function drawBack(ctx, cam, width, height, time, layerY, map, L, you) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(104, 0.1);
  const sunX = width * 0.24 - cam.x * 0.015;
  const sunY = hy - 150;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const sky = ctx.createLinearGradient(0, hy - 330, 0, hy);
  for (const [o, d, n] of [[0, '#3c9ce8', '#10183c'], [0.42, '#6cc4f4', '#202c5c'], [0.78, '#b4ecf4', '#44508c'], [1, '#fdf8d0', '#6c70a8']]) sky.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 70; i++) {
    const y = hash(i * 3) * (hy - 30);
    ctx.fillStyle = rgba(i % 4 ? '#ffffff' : '#ffe6b0', clamp(night * (0.35 + 0.45 * Math.sin(time * (0.8 + hash(i)) + i * 2)), 0, 1));
    ctx.beginPath();
    ctx.arc(hash(i * 7) * width, y, 0.6 + hash(i * 5) * 0.9, 0, TAU);
    ctx.fill();
  }
  const breathe = 0.5 + 0.5 * Math.sin(time * 0.5);
  glow(ctx, sunX, sunY, 130 + 8 * breathe, mixHex('#fff6c0', '#9c9cf0', night), 0.7 - 0.3 * night);
  ctx.fillStyle = mixHex('#fffdec', '#f4f0ff', night);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 19 + 0.5 * breathe, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1 - 0.55 * night;
  for (const [x, up, v, s] of CLOUDS) {
    const px = pmod(x - cam.x * FAR + time * 0.3 + 180, width + 360) - 180;
    at(ctx, cloudPiece(v), px, hy - up + 6, 0, s);
  }
  ctx.globalAlpha = 1;
  // the sea, the light on it
  const sea = ctx.createLinearGradient(0, hy, 0, hy + 80);
  for (const [o, d, n] of [[0, '#c4ecec', '#4c5c9c'], [0.3, '#84d4e0', '#2c4484'], [1, '#68c8d4', '#2a5490']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, height - hy + 2);
  for (let i = 0; i < 34; i++) {
    const y = hy + 2 + hash(i * 3.3) * 34;
    const tw = Math.max(0, Math.sin(time * (1.2 + hash(i * 5)) + i * 2.4));
    ctx.fillStyle = rgba('#ffffff', tw * 0.8);
    ctx.beginPath();
    ctx.ellipse(pmod(hash(i * 9) * (width + 60) - cam.x * SEA, width + 60) - 30, y, 4 + 7 * hash(i), 0.9, 0, 0, TAU);
    ctx.fill();
  }
  at(ctx, archPiece(), 70 - cam.x * SEA, hy + 7);
  const lx = 560 - cam.x * SEA;
  at(ctx, lightPiece(), lx, hy + 8);
  const turn = Math.cos(time * 0.7);
  const bg = ctx.createLinearGradient(lx + 3, 0, lx + 3 + 110 * turn, 0);
  bg.addColorStop(0, rgba('#fff8c8', 0.4 + 0.3 * night));
  bg.addColorStop(1, rgba('#fff8c8', 0));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(lx + 3, hy - 40);
  ctx.lineTo(lx + 3 + 110 * turn, hy - 52);
  ctx.lineTo(lx + 3 + 110 * turn, hy - 28);
  ctx.fill();
  glow(ctx, lx + 3, hy - 40, 12, '#fff2a8', 0.6 + 0.4 * night);

  // ---------- the isle's hills ----------
  const my = layerY(76, 0.22);
  const span = 560;
  // (their feet, all one green, as far down as you can climb up to see)
  ctx.fillStyle = '#a4d6b8';
  ctx.fillRect(0, my + 6, width, height);
  for (let i = -1; i < 4; i++) {
    const px = i * span + 120 - cam.x * MID;
    if (px < -340 || px > width + 340) continue;
    at(ctx, hillPiece(pmod(i, 2)), px, my + (pmod(i, 2) ? 8 : 0));
    if (pmod(i, 2) === 0) {
      // the smoke: no wind, so it goes straight up, and only slowly comes apart
      for (let k = 0; k < 9; k++) {
        const u = (time * 0.05 + k / 9) % 1;
        glow(ctx, px - 88 + 2.4 * Math.sin(u * 9 + time * 0.3), my - 66 - u * 76, 3.4 + u * 7, '#ffffff', 0.62 * Math.sin(Math.min(1, u * 3) * 1.57) * (1 - u));
      }
      if (night > 0.2) glow(ctx, px - 96, my - 57, 9, '#ffd88c', night);
    }
  }
  // ---------- the near bank, what grows on it ----------
  const ny = layerY(34, 0.5);
  const heroX = you ? you.x - cam.x : -999;
  for (let i = -1; i < 4; i++) {
    const px = i * 620 + 200 - cam.x * NEAR;
    if (px > -350 && px < width + 350) at(ctx, bankPiece(), px, ny);
  }
  for (let k = 0; k < 15; k++) {
    const x = -30 + k * 33 + hash(k * 3) * 20 - cam.x * NEAR;
    if (x < -60 || x > width + 60) continue;
    at(ctx, stalkPiece(k % 5), x, ny + 8 + 10 * hash(k * 7), 0.006 * Math.sin(time * 0.6 + k * 1.3));
  }
  for (let k = 0; k < 24; k++) {
    const x = 830 + k * 34 + hash(k * 5) * 18 - cam.x * NEAR;
    if (x < -40 || x > width + 40) continue;
    const nod = clamp((heroX - x) / 260, -1, 1);
    at(ctx, sunPiece(k % 4), x, ny + 8 + 13 * hash(k * 7), 0.02 * Math.sin(time * 0.8 + k) + 0.06 * nod, 0.86 + 0.2 * hash(k * 11));
  }
  // (air between it and the field, so nothing back there sits as near as you do)
  const haze = ctx.createLinearGradient(0, ny - 120, 0, ny + 70);
  haze.addColorStop(0, rgba(mixHex('#e8fbf0', '#38407c', night), 0));
  haze.addColorStop(1, rgba(mixHex('#f4ffe8', '#38407c', night), 0.5));
  ctx.fillStyle = haze;
  ctx.fillRect(0, ny - 120, width, height - ny + 124);
  ctx.restore();
}
