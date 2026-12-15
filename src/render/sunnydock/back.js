// Sunny Dock's far view (index.js drawDockBack; layout.js BACK lists it for the checks): high noon and not a breath of
// wind, so the whole bay is a mirror: the tall clouds stand in it upside down. Over the water, Sprout Village climbs its
// hill to the great windmill, its arms still; behind you, the isle you've just crossed, its arch and its blossom tree;
// between, sailboats that haven't moved in weeks, each sitting on its own reflection.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { BACK } from './layout.js';

const [, FAR, TOWN, ISLE, BAY] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;

// ---------- Clouds: tall summer ones, heaped ----------
const HEAPS = [
  [[-66, -14, 22], [-40, -44, 27], [-12, -74, 27], [16, -100, 25], [42, -70, 28], [64, -34, 25], [84, -10, 18], [-18, -34, 33], [24, -40, 34], [0, -14, 28], [46, -12, 25], [-44, -10, 22]],
  [[-92, -8, 15], [-64, -22, 20], [-34, -36, 24], [0, -50, 26], [32, -34, 24], [62, -20, 19], [90, -8, 13], [-46, -10, 21], [-8, -18, 27], [34, -10, 23]],
  [[-40, -8, 15], [-16, -22, 20], [12, -18, 18], [36, -7, 13], [2, -8, 18]],
];
// (`m`: the one in the water, going out the further down it hangs)
const cloudPiece = (v, m = 0) => piece(`sd:back:cloud${v}${m ? 'm' : ''}`, [-116, -134, 116, 14], (P) => {
  for (const [x, y, r] of HEAPS[v]) P.detail(ell(x, y, r * 1.12, r), rad(x, y, r * 1.7, [[0, '#ffffff'], [0.5, '#fbfdff'], [0.8, '#d4e8fa'], [1, '#acccec']], x - r * 0.5, y - r * 0.55));
  P.detail(poly([[-120, -30], [120, -30], [120, 14], [-120, 14]]), lin(0, -30, 0, 8, [[0, 'rgba(150,180,226,0)'], [1, 'rgba(150,180,226,0.5)']]), { comp: 'source-atop' });
  P.detail(poly([[-120, -16], [120, -16], [120, 40], [-120, 40]]), lin(0, -14, 0, 6, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
  if (m) P.detail(poly([[-130, -140], [130, -140], [130, 16], [-130, 16]]), lin(0, v ? -58 : -112, 0, 0, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]), { comp: 'destination-out' });
}, { lw: 0 });

// ---------- Sprout Village on its hill ----------
const ROOFS = [['#f08a7c', '#d4685c'], ['#f4b868', '#d8924c'], ['#8cb0e4', '#6488c4'], ['#e890b0', '#c86c90'], ['#78c8b4', '#50a494']];
const HOMES = [[-118, -14, 1, 0], [-98, -24, 1, 2], [-80, -15, 1.1, 1], [-70, -36, 1, 3], [-48, -25, 1.15, 0], [-44, -49, 0.95, 4], [-20, -39, 1.1, 1], [-14, -19, 1.2, 2], [12, -30, 1.1, 0], [22, -50, 0.95, 3], [38, -18, 1.2, 4], [52, -38, 1, 1], [70, -24, 1.1, 0], [94, -14, 1, 2]];
// (`n`: the same land gone dark, faded in over it at nightfall, so nothing behind it ever shows through)
const DARK = (P) => P.detail(poly([[-260, -160], [260, -160], [260, 20], [-260, 20]]), 'rgba(40,52,112,0.56)', { comp: 'source-atop' });
const townPiece = (n = 0) => piece(`sd:back:town${n}`, [-230, -132, 230, 8], (P) => {
  const ridge = (pts, c0, c1, y0) => {
    const p = poly([...cr(pts, false, 7), [pts[pts.length - 1][0], 6], [pts[0][0], 6]]);
    P.detail(p, lin(0, y0, 0, 4, [[0, c0], [1, c1]]));
    return p;
  };
  ridge([[-220, 4], [-180, -26], [-140, -54], [-98, -44], [-58, -70], [-10, -50], [70, -62], [112, -40], [170, -22], [224, 4]], '#b4d4ec', '#d4ecec', -70);
  const h = ridge([[-190, 4], [-150, -12], [-104, -32], [-52, -54], [0, -68], [40, -62], [84, -40], [132, -16], [190, 4]], '#9cdca4', '#c4ecb4', -68);
  for (let k = 0; k < 46; k++) {
    const x = -150 + hash(k * 3) * 290;
    const top = 66 * (1 - Math.abs(x - 4) / 190) ** 1.1;
    P.detail(ell(x, -3 - hash(k * 7) * top * 0.9, 7 + 4 * hash(k), 4.6 + 2.4 * hash(k + 4)), k % 3 ? 'rgba(96,188,148,0.65)' : 'rgba(204,240,164,0.75)', { clip: h });
  }
  // a lane winding up through it
  P.stroke(cr([[-30, 2], [-10, -10], [26, -12], [30, -24], [0, -33], [-4, -44], [6, -62]], false, 7), '#fff0cc', 3, { clip: h });
  // its houses, round-shouldered, under their coloured roofs
  for (const [x, y, s, c] of [...HOMES].sort((a, b) => a[1] - b[1])) {
    P.detail(poly([[x - 6.4 * s, y - 8 * s], [x + 6.4 * s, y - 8 * s], [x + 6 * s, y + 1], [x - 6 * s, y + 1]]), lin(x - 6 * s, 0, x + 6 * s, 0, [[0, '#fffaf0'], [1, '#f0dcd4']]));
    P.detail(poly(cr([[x - 9 * s, y - 6.6 * s], [x - 5 * s, y - 13 * s], [x, y - 16.6 * s], [x + 5 * s, y - 13 * s], [x + 9 * s, y - 6.6 * s], [x, y - 7.8 * s]], true, 4)), lin(0, y - 16 * s, 0, y - 7 * s, [[0, ROOFS[c][0]], [1, ROOFS[c][1]]]));
    P.detail(ell(x + 2.4 * s, y - 4 * s, 1.5, 1.8), '#8ca4c4');
    if (c % 2 === 0) P.detail(poly([[x - 5 * s, y - 17 * s], [x - 2.4 * s, y - 17 * s], [x - 2.4 * s, y - 12 * s], [x - 5 * s, y - 12 * s]]), '#dcb4a8');
  }
  // the great windmill at the top: every arm of it still
  P.detail(poly(cr([[-5, -60], [-1.4, -92], [13.4, -92], [17, -60]], true, 2)), lin(-5, 0, 17, 0, [[0, '#fffdf4'], [0.6, '#fff0dc'], [1, '#e4c8c4']]));
  P.detail(poly(cr([[-4, -91], [0, -99], [6, -103], [12, -99], [16, -91], [6, -89]], true, 4)), lin(0, -103, 0, -90, [[0, '#f08a7c'], [1, '#cc5c58']]));
  P.detail(ell(6, -74, 2.4, 3), '#8ca4c4');
  for (let k = 0; k < 4; k++) {
    const a = 0.42 + (k * TAU) / 4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const q = (r, t) => [6 + c * r - s * t, -93 + s * r + c * t];
    P.stroke([q(0, 0), q(29, 0)], '#a48494', 1.7);
    P.detail(poly([q(8, 0.6), q(29, 0.6), q(29, 7), q(8, 5)]), '#fff8ec', { stroke: 'rgba(164,132,148,0.8)', slw: 0.8 });
    for (const r of [13, 18, 23]) P.stroke([q(r, 0.6), q(r, 6)], 'rgba(164,132,148,0.55)', 0.7);
  }
  P.detail(ell(6, -93, 2.4, 2.4), '#e8a05c');
  // its own little quay at the bottom, where the ferry will put you down
  P.detail(poly([[-150, -3], [-104, -3], [-104, 0], [-150, 0]]), '#c49c94');
  for (let x = -147; x < -104; x += 10) P.stroke([[x, -1], [x, 5]], '#a88088', 1.5);
  if (n) DARK(P);
}, { lw: 0 });
const TOWN_FLUES = [[-102, -41], [-84, -33], [-19, -42], [33, -42]];

// ---------- The isle behind you ----------
const islePiece = (n = 0) => piece(`sd:back:isle${n}`, [-184, -128, 154, 20], (P) => {
  const b = poly([...cr([[-176, 5], [-160, -18], [-120, -30], [-70, -36], [-10, -32], [40, -40], [76, -60], [98, -62], [112, -44], [122, -10], [128, 5]], false, 7), [128, 7], [-176, 7]]);
  P.detail(b, lin(0, -62, 0, 6, [[0, '#b0dca8'], [0.6, '#cce4b4'], [1, '#f8e8c0']]));
  for (let k = 0; k < 24; k++) P.detail(ell(-150 + hash(k * 3) * 240, -10 - hash(k * 7) * 18, 10 + 5 * hash(k), 5), k % 3 ? 'rgba(112,190,150,0.5)' : 'rgba(220,244,180,0.65)', { clip: b });
  // the headland's rock, and the arch under it
  P.detail(poly(cr([[70, 6], [72, -40], [84, -56], [100, -58], [112, -44], [124, 6], [112, 6], [108, -18], [98, -26], [88, -18], [86, 6]], true, 6)), lin(70, 0, 124, 0, [[0, '#ecc8b4'], [1, '#c49cac']]));
  P.detail(poly(cr([[68, -42], [80, -60], [96, -65], [112, -56], [118, -40], [104, -48], [88, -46]], true, 5)), '#a4d8a4');
  // the great blossom tree
  P.detail(poly(ribbon([[-52, -28], [-50, -52], [-54, -76]], () => 8, { n: 6 })), '#b08c98');
  for (const [x, y, r] of [[-86, -66, 20], [-24, -64, 21], [-72, -84, 23], [-38, -86, 24], [-54, -98, 20], [-56, -70, 25]]) P.detail(ell(x, y, r * 1.1, r * 0.9), rad(x, y, r * 1.5, [[0, '#fff0f4'], [0.6, '#ffc8dc'], [1, '#f09cc0']], x - 6, y - 8));
  if (n) DARK(P);
}, { lw: 0 });

// ---------- The becalmed ----------
const SAILS = [['#ffffff', '#f4dcdc'], ['#ffe4a0', '#f0bc7c'], ['#ffc4cc', '#ec94a8'], ['#d0f4e4', '#94d4cc']];
const boatPiece = (v) => piece(`sd:back:boat${v}`, [-30, -66, 32, 8], (P) => {
  const C = SAILS[v];
  P.stroke([[0, -4], [0, -60]], '#b49098', 2);
  P.detail(poly(cr([[1, -58], [5, -48], [6, -38], [12, -26], [20, -16], [17, -12], [8, -13], [1, -10]], true, 5)), lin(0, 0, 20, 0, [[0, C[0]], [1, C[1]]]));
  for (const x of [5, 10]) P.stroke(cr([[x - 2, -42 + x], [x + 1, -26], [x, -13]], false, 4), 'rgba(180,130,150,0.4)', 1.1);
  P.detail(poly(cr([[-1, -50], [-7, -36], [-16, -18], [-10, -12], [-1, -12]], true, 4)), lin(-16, 0, 0, 0, [[0, C[1]], [1, C[0]]]));
  // (the pennant: straight down)
  P.detail(poly(cr([[0, -61], [4, -56], [3, -49], [1, -51]], true, 3)), '#f07070');
  P.detail(poly(cr([[-25, -9], [0, -6], [27, -11], [20, 0], [-18, 0]], true, 4)), lin(0, -10, 0, 0, [[0, '#f8e4cc'], [0.4, ['#e8a08c', '#8cb4dc', '#c4a0d8', '#e8a08c'][v]], [1, '#a47c94']]));
  // something hung out to dry on it, every one
  P.stroke(cr([[0, -54], [13, -32], [26, -12]], false, 4), 'rgba(160,124,140,0.7)', 0.9);
  for (const [x, y, c] of [[9, -37, '#ffffff'], [15, -27, '#8cb4e4'], [21, -18, '#ffb0c0']]) P.detail(poly([[x - 2.4, y - 1], [x + 2.4, y + 1.4], [x + 2, y + 8], [x - 2, y + 7]]), c);
}, { lw: 0 });
const BOATS = [[60, 34, 0.62, 0], [300, 46, 0.8, 1], [470, 28, 0.55, 2], [690, 56, 0.95, 3], [900, 32, 0.6, 1], [1080, 50, 0.85, 0], [1230, 30, 0.55, 3]];
const buoyPiece = () => piece('sd:back:buoy', [-14, -38, 14, 8], (P) => {
  P.detail(poly(cr([[-10, 2], [-7, -10], [7, -10], [10, 2], [0, 4]], true, 4)), lin(-10, 0, 10, 0, [[0, '#ff9c88'], [1, '#d45c64']]));
  P.stroke([[-5, -10], [-2.4, -26]], '#c0606c', 2);
  P.stroke([[5, -10], [2.4, -26]], '#c0606c', 2);
  P.stroke([[-4, -17], [4, -17]], '#c0606c', 1.6);
  P.detail(ell(0, -29, 4, 4), '#fff0b0');
}, { lw: 0 });

// [x at the map's west end, how high over the sea, cloud, size]
const CLOUDS = [[150, 0, 0, 0.8], [330, 34, 2, 0.62], [-60, 4, 1, 0.75], [690, 0, 0, 0.95], [560, 0, 1, 0.7], [30, 92, 2, 0.7]];

export function drawBack(ctx, cam, width, height, time, layerY, map) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(128, 0.1);
  const sunX = width * 0.36 - cam.x * 0.015;
  const sunY = hy - 168;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const sky = ctx.createLinearGradient(0, hy - 330, 0, hy);
  for (const [o, d, n] of [[0, '#1c84e8', '#0e1840'], [0.4, '#3ca8f4', '#1e2e64'], [0.78, '#84d4f8', '#425494'], [1, '#d8f6f4', '#7078b0']]) sky.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.05) for (let i = 0; i < 80; i++) {
    const y = hash(i * 3) * (hy - 20);
    ctx.fillStyle = rgba(i % 4 ? '#ffffff' : '#ffe6b0', clamp(night * (0.4 + 0.45 * Math.sin(time * (0.8 + hash(i)) + i * 2)), 0, 1));
    ctx.beginPath();
    ctx.arc(hash(i * 7) * width, y, 0.6 + hash(i * 5) * 0.9, 0, TAU);
    ctx.fill();
  }
  const breathe = 0.5 + 0.5 * Math.sin(time * 0.5);
  glow(ctx, sunX, sunY, 120 + 8 * breathe, mixHex('#fffbd0', '#9ca8f8', night), 0.75 - 0.35 * night);
  ctx.fillStyle = mixHex('#fffff4', '#f4f4ff', night);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 19 + 0.5 * breathe, 0, TAU);
  ctx.fill();

  // ---------- the sea, smooth as glass ----------
  const deep = height - hy;
  const sea = ctx.createLinearGradient(0, hy, 0, hy + Math.max(150, deep));
  for (const [o, d, n] of [[0, '#d4f4f4', '#6c74ac'], [0.14, '#9ce0f0', '#3c4c90'], [0.5, '#68ccdc', '#2c4888'], [1, '#48b8c8', '#285488']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, deep + 2);
  // everything that stands on the skyline, and itself upside down under it
  const both = (pc, x, up, s, a = 0.42, low = pc) => {
    if (x < -260 || x > width + 260) return;
    const k = ctx.globalAlpha;
    ctx.globalAlpha = k * a;
    at(ctx, low, x + 0.7 * Math.sin(time * 0.7 + x * 0.1), hy + 1 + up * 0.82, 0, s, -s * 0.82);
    ctx.globalAlpha = k;
    at(ctx, pc, x, hy + 1 - up, 0, s);
  };
  ctx.globalAlpha = 1 - 0.55 * night;
  for (const [x, up, v, s] of CLOUDS) both(cloudPiece(v), pmod(x - cam.x * FAR + 180, width + 360) - 180, up, s, 0.5, cloudPiece(v, 1));
  ctx.globalAlpha = 1;
  const tx = 470 - cam.x * TOWN;
  // (by night the land sinks back into the dark, and its windows come forward)
  both(townPiece(), tx, 0, 1);
  if (night > 0.02) {
    ctx.globalAlpha = night;
    both(townPiece(1), tx, 0, 1);
    ctx.globalAlpha = 1;
  }
  for (const [i, [x, y]] of TOWN_FLUES.entries()) for (let k = 0; k < 7; k++) {
    const u = (time * 0.045 + k / 7 + i * 0.3) % 1;
    glow(ctx, tx + x + 1.6 * Math.sin(u * 8 + i), hy + y - u * 46, 1.8 + u * 4.6, '#ffffff', 0.7 * Math.sin(Math.min(1, u * 3) * 1.57) * (1 - u));
  }
  if (night > 0.2) for (const [x, y, s] of HOMES) {
    ctx.fillStyle = rgba('#fff0b0', night);
    ctx.beginPath();
    ctx.ellipse(tx + x + 2.4 * s, hy + 1 + y - 4 * s, 1.9, 2.3, 0, 0, TAU);
    ctx.fill();
    glow(ctx, tx + x + 2.4 * s, hy + y - 4 * s, 12, '#ffce70', night);
    glow(ctx, tx + x + 2.4 * s, hy - y * 0.82 + 5, 8, '#ffce70', night * 0.6, 5);
  }
  const ix = 60 - cam.x * ISLE;
  both(islePiece(), ix, 0, 1);
  if (night > 0.02) {
    ctx.globalAlpha = night;
    both(islePiece(1), ix, 0, 1);
    ctx.globalAlpha = 1;
  }
  if (ix > -240) for (let k = 0; k < 7; k++) {
    const u = (time * 0.07 + hash(k * 3)) % 1;
    ctx.fillStyle = rgba('#ffb4d0', 0.9 * Math.sin(u * Math.PI));
    ctx.beginPath();
    ctx.ellipse(ix - 90 + hash(k * 5) * 72 + 4 * Math.sin(time + k), hy - 62 + u * 40, 1.7, 1.1, time + k, 0, TAU);
    ctx.fill();
  }
  // a bright edge where the sea meets the land; and long, level streaks of light and shade lying on it
  ctx.fillStyle = rgba('#ffffff', 0.5 * (1 - 0.6 * night));
  ctx.fillRect(0, hy, width, 1.2);
  for (let i = 0; i < 26; i++) {
    const d = hash(i * 3.3);
    const y = hy + 5 + d * d * Math.max(120, deep * 0.8);
    const w = 30 + d * 90;
    const span = width + w * 2 + 80;
    const x = pmod(hash(i * 9) * span - cam.x * (0.06 + d * 0.3) + time * (1 + d * 2) * (i % 2 ? 1 : -1), span) - w - 40;
    const a = 0.5 + 0.5 * Math.sin(time * 0.5 + i * 2);
    ctx.fillStyle = rgba(i % 3 ? '#ffffff' : '#2c9cbc', (i % 3 ? 0.3 : 0.16) * (0.4 + 0.6 * a) * (1 - 0.5 * night));
    ctx.beginPath();
    ctx.ellipse(x, y, w, 0.7 + d * 1.3, 0, 0, TAU);
    ctx.fill();
  }
  // the sun's glitter
  for (let i = 0; i < 44; i++) {
    const d = hash(i * 3.3);
    const y = hy + 3 + d * d * 110;
    const tw = Math.max(0, Math.sin(time * (1.2 + hash(i * 5)) + i * 2.4));
    ctx.fillStyle = rgba('#ffffff', tw * (0.95 - 0.35 * d));
    ctx.beginPath();
    ctx.ellipse(sunX + (hash(i * 9) - 0.5) * (40 + d * 130), y, (3 + d * 9) * (0.5 + 0.5 * tw), 0.7 + d * 0.8, 0, 0, TAU);
    ctx.fill();
  }

  // ---------- the becalmed boats, each on its own picture ----------
  const draw = [...BOATS].sort((a, b) => a[1] - b[1]);
  for (const [x, dep, s, v] of draw) {
    const f = BAY * (0.5 + dep / 90);
    const px = x - cam.x * f;
    if (px < -50 || px > width + 50) continue;
    const y = hy + dep  + 0.5 * Math.sin(time * 0.8 + x);
    // rings opening round it, so slow you have to look twice
    for (let k = 0; k < 2; k++) {
      const u = (time * 0.16 + k / 2 + hash(x)) % 1;
      ctx.strokeStyle = rgba('#ffffff', 0.55 * Math.sin(u * Math.PI));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(px, y + 2, (22 + u * 26) * s, (3 + u * 4) * s, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.4;
    at(ctx, boatPiece(v), px + 0.6 * Math.sin(time * 1.1 + x), y, 0, s, -s * 0.8);
    ctx.globalAlpha = 1;
    at(ctx, boatPiece(v), px, y, 0.012 * Math.sin(time * 0.6 + x), s);
  }
  for (const [i, [x, dep]] of [[210, 74], [560, 84], [1010, 78]].entries()) {
    const px = x - cam.x * BAY * 1.3;
    if (px < -20 || px > width + 20) continue;
    const y = hy + dep;
    ctx.globalAlpha = 0.35;
    at(ctx, buoyPiece(), px, y, 0, 0.8, -0.6);
    ctx.globalAlpha = 1;
    at(ctx, buoyPiece(), px, y + 0.6 * Math.sin(time + i), 0.05 * Math.sin(time * 0.8 + i * 2), 0.8);
    glow(ctx, px, y - 23, 8, '#fff0a0', Math.max(0, Math.sin(time * 1.5 + i * 2)) * (0.5 + 0.5 * night));
  }
  ctx.restore();
}
