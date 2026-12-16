// Sunny Dock's far view (index.js drawDockBack; layout.js BACK lists it for the checks): high noon and not a breath of
// wind, so the whole bay is a mirror: the tall clouds stand in it upside down. Over the water, Sprout Village climbs its
// hill to the great windmill, its arms still; behind you, the isle you've just crossed, its arch and its blossom tree;
// between, sailboats that haven't moved in weeks, each sitting on its own reflection.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { cloudTower, wood, house, softTree } from '../farkit.js';
import { BACK } from './layout.js';

const [, FAR, TOWN, ISLE, BAY] = BACK.map((b) => b.f);
const pmod = (a, b) => ((a % b) + b) % b;

// ---------- Clouds: tall summer ones, heaped ----------
const HEAPS = [
  [104, 112, [-0.4, 0.62, 0.34], [0.1, 1, 0.32], [0.56, 0.6, 0.3]],
  [124, 54, [-0.6, 0.62, 0.28], [-0.1, 1, 0.34], [0.5, 0.7, 0.32]],
  [58, 30, [-0.3, 1, 0.42], [0.46, 0.62, 0.34]],
];
const cloudPiece = (v) => piece(`sd:back:heap${v}`, [-142, -128, 142, 8], (P) => cloudTower(P, HEAPS[v], v + 11, { tones: ['#ffffff', '#fcfeff', '#dcf0fc', '#bcdcf4'], shade: '140,184,232', light: '255,255,255', thin: 0.26, dark: 0.12, lit: 0.42 }), { lw: 0 });

// ---------- Sprout Village on its hill ----------
const AIR = '#d0f0f4';
const air = (c, k) => mixHex(c, AIR, k);
const ROOFS = ['#f08474', '#f4b05c', '#84a8e4', '#ec88ac', '#6cc4b0'];
const LEAFY = ['#d0f0b0', '#98d898', '#68b890'];
const RIDGE = cr([[-196, 5], [-160, -6], [-112, -27], [-62, -50], [-8, -66], [34, -64], [76, -44], [116, -24], [160, -7], [200, 5]], false, 8);
const hillAt = (x) => {
  for (let i = 1; i < RIDGE.length; i++) if (x <= RIDGE[i][0]) return RIDGE[i - 1][1] + ((RIDGE[i][1] - RIDGE[i - 1][1]) * (x - RIDGE[i - 1][0])) / (RIDGE[i][0] - RIDGE[i - 1][0] || 1);
  return 5;
};
// its houses in three crooked streets up the slope: [x, how far up the hill 0..1, width, roof, side on]
const HOMES = [
  [-84, 0.92, 10, 3, 0], [-60, 0.86, 11, 0, 1], [-42, 0.95, 10, 4, 0], [34, 0.9, 11, 3, 1], [56, 0.92, 10, 1, 0],
  [-106, 0.6, 11, 2, 0], [-86, 0.52, 13, 1, 1], [-48, 0.58, 12, 0, 0], [-30, 0.64, 11, 2, 1], [26, 0.56, 13, 0, 0], [46, 0.5, 12, 4, 1], [80, 0.6, 12, 2, 0],
  [-116, 0.2, 13, 0, 1], [-70, 0.22, 14, 4, 0], [-50, 0.18, 13, 3, 1], [4, 0.2, 15, 1, 0], [58, 0.18, 14, 0, 1], [80, 0.22, 13, 3, 0], [106, 0.2, 12, 2, 1],
].map(([x, k, ...r]) => [x, (hillAt(x) + 3) * k - 1, ...r]);
// (`n`: the same land gone dark, faded in over it at nightfall, so nothing behind it ever shows through)
const DARK = (P) => P.detail(poly([[-260, -160], [260, -160], [260, 20], [-260, 20]]), 'rgba(40,52,112,0.56)', { comp: 'source-atop' });
const townPiece = (n = 0) => piece(`sd:back:town${n}`, [-250, -142, 250, 8], (P) => {
  // blue heights far behind it, their feet in the haze
  for (const [pts, c0, c1] of [
    [[[-244, 6], [-196, -22], [-152, -52], [-112, -46], [-76, -78], [-28, -62], [40, -70], [104, -52], [150, -60], [196, -24], [246, 6]], '#b4d4f0', '#dcf2f6'],
    [[[-226, 6], [-176, -18], [-130, -34], [-80, -40], [0, -44], [90, -46], [140, -36], [190, -14], [232, 6]], '#a4dcd4', '#d4f4ec'],
  ]) {
    const r = poly([...cr(pts, false, 8), [pts.at(-1)[0], 8], [pts[0][0], 8]]);
    P.detail(r, lin(0, -76, 0, 4, [[0, c0], [1, c1]]));
    P.detail(ell(pts[4][0] - 20, pts[4][1] + 16, 34, 10, -0.5), 'rgba(255,255,255,0.3)', { clip: r, blur: 4 });
  }
  const h = poly([...RIDGE, [200, 8], [-196, 8]]);
  P.detail(h, lin(0, -68, 0, 6, [[0, air('#b4e49c', 0.08)], [0.5, air('#9cdc9c', 0.1)], [1, air('#bce8a8', 0.14)]]));
  for (const [x, y, rx, ry, r, lit] of [[-92, -20, 50, 13, -0.42, 1], [-30, -34, 40, 12, 0.5, 0], [40, -40, 44, 11, 0.4, 1], [104, -14, 46, 11, 0.36, 0], [-140, -4, 40, 9, -0.2, 0], [10, -8, 60, 8, 0, 1]]) P.detail(ell(x, y, rx, ry, r), lit ? 'rgba(254,254,200,0.5)' : 'rgba(92,180,160,0.26)', { clip: h, blur: 5 });
  // the lane winding up through it to the mill
  P.detail(poly(ribbon(cr([[-22, 5], [-16, -6], [24, -8], [34, -19], [4, -25], [-14, -34], [8, -43], [14, -54], [6, -66]], false, 8), (u) => 5 - 3 * u, { n: 4 })), '#fff6dc', { clip: h });
  // groves between the streets
  const grove = (x0, x1, k, size, seed) => {
    const line = [];
    for (let x = x0; x <= x1; x += 8) line.push([x, hillAt(x) * k]);
    wood(P, line, size, air(LEAFY[0], 0.06), air(LEAFY[2], 0.08), seed, { light: '#ffffe0', shade: '#4c9c90', foot: size * 0.6 });
  };
  grove(-164, -122, 0.7, 5, 1); grove(64, 104, 0.98, 4.6, 2); grove(-122, -92, 0.94, 4, 3); grove(-30, -8, 0.8, 4, 4); grove(96, 146, 0.46, 5.4, 5); grove(-104, -78, 0.34, 5, 6); grove(24, 50, 0.3, 5, 7); grove(-172, -128, 0.1, 5.4, 8); grove(120, 178, 0.1, 5.4, 9);
  // each house with its tree
  for (const [i, [x, y, w, c, side]] of [...HOMES].sort((a, b) => a[1] - b[1]).entries()) {
    if (i % 2) softTree(P, x - w * 0.78, y + 2, w * 0.36, (i % 5 === 1 ? ['#fff0f6', '#ffccdc', '#f0a4c0'] : LEAFY), '#b49894', i);
    P.detail(ell(x + 1, y + 2, w * 0.7, 1.8), 'rgba(76,140,132,0.3)', { clip: h, blur: 1 });
    house(P, x, y, w, ROOFS[c], side);
    if (i % 2 === 0) softTree(P, x + w * 0.76, y + 3, w * 0.32, LEAFY, '#b49894', i + 3);
  }
  // the great windmill at the top: every arm of it still
  P.detail(ell(8, -61, 20, 3), 'rgba(76,140,132,0.3)', { blur: 1.4 });
  const m = poly(cr([[-7, -60], [-4.4, -76], [-2, -95], [14, -95], [16.4, -76], [19, -60], [6, -58.6]], true, 4));
  P.detail(m, lin(-7, 0, 19, 0, [[0, '#fffefa'], [0.5, '#fff4e4'], [1, '#e0c4cc']]));
  P.detail(poly([[-8, -67], [20, -67], [20, -64], [-8, -64]]), '#f0a094', { clip: m });
  P.detail(poly(cr([[-5, -94], [-3, -101], [6, -108], [15, -101], [17, -94], [6, -92]], true, 5)), lin(-4, -106, 14, -92, [[0, '#f8a494'], [1, '#d87074']]));
  P.detail(poly(cr([[3, -59], [3, -66], [6, -69], [9, -66], [9, -59]], false, 4)), '#c08c94');
  P.detail(ell(6, -82, 2.4, 3), '#ffdc94', { stroke: '#d8b0ac', slw: 0.9 });
  for (let k = 0; k < 4; k++) {
    const a = 0.42 + (k * TAU) / 4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const q = (r, t) => [6 + c * r - s * t, -96 + s * r + c * t];
    P.detail(poly([q(7, 0.4), q(33, 0.4), q(33, 8.4), q(7, 6)]), lin(...q(8, 0), ...q(33, 6), [[0, '#fffefa'], [1, '#ffeed8']]));
    for (const r of [13, 19, 25]) P.stroke([q(r, 0.6), q(r, 7)], 'rgba(196,152,152,0.7)', 0.7);
    P.stroke([q(7, 3.6), q(33, 4.4)], 'rgba(196,152,152,0.5)', 0.6);
    P.stroke([q(0, 0), q(34, 0)], '#b48c94', 1.6);
  }
  P.detail(ell(6, -96, 2.8, 2.8), '#f4bc6c');
  // its own little quay at the bottom, where the ferry will put you down
  for (let x = -152; x < -100; x += 9) P.detail(poly(ribbon([[x, -2], [x, 6]], () => 1.7, { n: 2 })), '#b8989c');
  P.detail(poly([[-157, -4.4], [-98, -4.4], [-98, -1.6], [-157, -1.6]]), lin(0, -4.4, 0, -1.6, [[0, '#f8e4cc'], [1, '#d0aca4']]));
  // and the air lying along its foot
  P.detail(poly([[-260, -12], [260, -12], [260, 10], [-260, 10]]), lin(0, -12, 0, 6, [[0, rgba(AIR, 0)], [1, rgba(AIR, 0.75)]]), { comp: 'source-atop' });
  if (n) DARK(P);
}, { lw: 0 });
const TOWN_FLUES = [[-86, HOMES[6][1] - 15], [-48, HOMES[7][1] - 15], [46, HOMES[10][1] - 14], [80, HOMES[11][1] - 15]];

// ---------- The isle behind you ----------
const islePiece = (n = 0) => piece(`sd:back:isle${n}`, [-196, -136, 154, 20], (P) => {
  const land = cr([[-190, 6], [-164, -16], [-120, -27], [-66, -32], [-10, -29], [40, -38], [72, -56], [98, -60], [116, -46], [126, -14], [132, 6]], false, 8);
  const b = poly([...land, [132, 9], [-190, 9]]);
  P.detail(b, lin(0, -62, 0, 7, [[0, air('#b8e4a0', 0.06)], [0.55, air('#a0dc9c', 0.06)], [0.86, air('#d4ecb0', 0.06)], [1, '#fcecc8']]));
  for (const [x, y, rx, ry, r, lit] of [[-120, -14, 48, 8, -0.1, 1], [-30, -18, 56, 8, 0.04, 0], [44, -28, 36, 9, -0.36, 1]]) P.detail(ell(x, y, rx, ry, r), lit ? 'rgba(254,254,200,0.55)' : 'rgba(92,180,160,0.26)', { clip: b, blur: 4 });
  wood(P, [[-176, -5], [-150, -14], [-112, -20]], 6, LEAFY[0], LEAFY[2], 3, { light: '#ffffe0', shade: '#4c9c90', foot: 5 });
  wood(P, [[0, -20], [30, -27], [56, -38]], 5.6, LEAFY[0], LEAFY[2], 6, { light: '#ffffe0', shade: '#4c9c90', foot: 5 });
  // the headland's rock, and the arch the sea has worn through it
  const rock = poly([...cr([[66, 8], [69, -26], [78, -48], [98, -56], [114, -44], [124, -16], [130, 8]], false, 8), ...cr([[112, 8], [109, -12], [102, -23], [94, -24], [87, -13], [84, 8]], false, 7)]);
  P.detail(rock, lin(66, 0, 130, 0, [[0, '#f8d0b8'], [0.5, '#e0b0b0'], [1, '#bc9cbc']]));
  for (const y of [-36, -22, -8]) P.detail(poly(ribbon(cr([[60, y + 3], [94, y - 2], [134, y + 5]], false, 5), () => 3.4, { n: 4 })), 'rgba(255,244,228,0.4)', { clip: rock, blur: 1 });
  P.detail(poly([...cr([[64, -36], [76, -52], [98, -62], [117, -48], [124, -32]], false, 7), ...cr([[121, -30], [116, -38], [108, -35], [102, -44], [92, -40], [84, -44], [76, -35], [68, -30]], false, 5)]), lin(0, -62, 0, -32, [[0, '#bce8a0'], [1, '#80c49c']]));
  P.detail(poly([...cr([[84, 12], [85, -2], [88, -15], [94, -24], [102, -23], [109, -12], [112, 0], [113, 12]], false, 7)]), '#000', { comp: 'destination-out' });
  P.detail(poly([[124, -14], [140, -14], [140, 12], [129, 12]]), '#000', { comp: 'destination-out' });
  // the great blossom tree: its crown one soft heap, light on its shoulder
  P.detail(poly(ribbon([[-60, -22], [-57, -44], [-62, -70]], (u) => 12 - 5 * u, { n: 8 })), lin(-66, 0, -52, 0, [[0, '#d4b0ac'], [1, '#a8848c']]));
  for (const [x, y] of [[-84, -70], [-36, -72]]) P.detail(poly(ribbon([[-58, -42], [(x - 58) / 2, -58], [x, y]], (u) => 5 - 2.4 * u, { n: 6 })), '#b8949c');
  const puffs = [];
  for (let k = 0; k < 70; k++) {
    const a = k * 2.4;
    const d = Math.sqrt((k + 0.5) / 70);
    puffs.push([-60 + Math.cos(a) * d * 47, -88 + Math.sin(a) * d * 25 + (Math.abs(Math.cos(a) * d) > 0.6 ? 5 : 0), 7 + 6 * hash(k * 3)]);
  }
  const crown = new Path2D();
  for (const [x, y, r] of puffs) crown.addPath(ell(x, y, r * 1.1, r * 0.92));
  P.detail(crown, lin(-90, -122, -34, -58, [[0, '#fff4f8'], [0.45, '#ffd4e4'], [1, '#f0a4c8']]));
  for (const [i, [x, y, r]] of puffs.entries()) {
    P.detail(ell(x + r * 0.4, y + r * 0.6, r * 0.9, r * 0.7), 'rgba(224,120,172,0.14)', { clip: crown, blur: 1.6 });
    if (i % 2) P.detail(ell(x - r * 0.3, y - r * 0.4, r * 0.7, r * 0.4, -0.3), 'rgba(255,255,255,0.4)', { clip: crown, blur: 1 });
  }
  if (n) DARK(P);
}, { lw: 0 });

// ---------- The becalmed ----------
const SAILS = [['#ffffff', '#f8ece8', '#e4ccd4'], ['#fff4c8', '#ffdc94', '#eeb47c'], ['#ffe8ec', '#ffc0cc', '#ec98b0'], ['#f0fff4', '#c0ecdc', '#8cd0cc']];
const HULLS = [['#fff0e0', '#f0ac94', '#c08490'], ['#f4f8ff', '#94b8e4', '#7c8cc0'], ['#fff0f8', '#ccaae0', '#9c84c0'], ['#fff0e0', '#f0ac94', '#c08490']];
export const boatPiece = (v) => piece(`sd:back:boat${v}`, [-32, -68, 34, 8], (P) => {
  const [C, H] = [SAILS[v], HULLS[v]];
  P.detail(poly(ribbon([[0, -4], [0, -62]], (u) => 2.4 - u, { n: 3 })), '#c8a49c');
  // both sails hanging in folds, no air in them at all
  const main = poly(cr([[1, -59], [5, -48], [7, -36], [13, -25], [23, -17], [20, -12.4], [11, -14.6], [4, -11], [1, -11.6]], true, 6));
  P.detail(main, lin(0, -50, 20, -10, [[0, C[0]], [0.5, C[1]], [1, C[2]]]));
  for (const [x, w] of [[5, 3], [11, 4]]) P.detail(poly(ribbon([[x - 3, -44 + x], [x + 1, -28], [x, -11]], () => w, { n: 5 })), rgba(C[2], 0.55), { clip: main, blur: 1 });
  const jib = poly(cr([[-1, -52], [-6, -38], [-12, -25], [-20, -13.4], [-12, -11.4], [-6, -14], [-1, -11.6]], true, 6));
  P.detail(jib, lin(-20, 0, 0, 0, [[0, C[2]], [0.4, C[1]], [1, C[0]]]));
  P.detail(poly(ribbon([[-4, -40], [-6, -26], [-5, -12]], () => 3, { n: 5 })), 'rgba(255,255,255,0.6)', { clip: jib, blur: 1 });
  // (the pennant: straight down)
  P.detail(poly(cr([[0, -63], [4.4, -58], [3.4, -50], [1, -53]], true, 4)), '#f48480');
  const h = poly([...cr([[-27, -10], [-10, -7], [10, -7], [30, -12.4]], false, 6), ...cr([[27, -5], [21, 1.4], [-18, 1.4], [-24, -4]], false, 5)]);
  P.detail(h, lin(0, -11, 0, 1, [[0, H[0]], [0.34, H[1]], [1, H[2]]]));
  P.detail(poly(ribbon([[-27, -9.4], [-10, -6.4], [10, -6.4], [30, -11.8]], () => 2, { n: 6 })), H[0], { clip: h });
  // something hung out to dry on it, every one
  P.stroke(cr([[0, -56], [14, -33], [29, -13]], false, 5), 'rgba(176,144,152,0.8)', 0.7);
  for (const [x, y, c] of [[10, -39, '#ffffff'], [16, -29, '#94b8ec'], [22, -21, '#ffb8c8']]) P.detail(poly(cr([[x - 2.2, y - 1], [x + 2.4, y + 2], [x + 2.4, y + 8], [x, y + 8.6], [x - 2.4, y + 7]], true, 3)), c);
}, { lw: 0 });
const BOATS = [[60, 34, 0.62, 0], [300, 46, 0.8, 1], [470, 28, 0.55, 2], [690, 56, 0.95, 3], [900, 32, 0.6, 1], [1080, 50, 0.85, 0], [1230, 30, 0.55, 3]];
const buoyPiece = () => piece('sd:back:buoy', [-14, -38, 14, 8], (P) => {
  for (const s of [-1, 1]) P.detail(poly(ribbon([[s * 6, -9], [s * 2.4, -27]], () => 1.8, { n: 2 })), '#d4848c');
  P.stroke([[-4.6, -16], [4.6, -16]], '#d4848c', 1.4);
  const b = poly(cr([[-11, 1], [-9, -8], [0, -11], [9, -8], [11, 1], [0, 4]], true, 6));
  P.detail(b, lin(-11, 0, 11, 0, [[0, '#ffb4a4'], [0.5, '#f48478'], [1, '#d0687c']]));
  P.detail(poly(ribbon([[-12, -4.6], [0, -2.6], [12, -4.6]], () => 3, { n: 5 })), '#fff4ec', { clip: b });
  P.detail(ell(0, -30, 3.6, 4), rad(-1, -31, 5, [[0, '#fffce0'], [1, '#ffdc84']]));
}, { lw: 0 });
// a long streak of light on still water, gone to nothing at both ends
export const streakPiece = (v) => piece(`sd:back:streak${v}`, [-50, -4, 50, 4], (P) => {
  const c = v ? '40,148,188' : '255,255,255';
  P.detail(poly(ribbon([[-49, 0], [0, 0], [49, 0]], (u) => 5 * Math.sin(Math.PI * u) ** 1.4 + 0.1, { n: 20 })), lin(-49, 0, 49, 0, [[0, `rgba(${c},0)`], [0.3, `rgba(${c},0.9)`], [0.7, `rgba(${c},0.9)`], [1, `rgba(${c},0)`]]));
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
    if (x < -270 || x > width + 270) return;
    const k = ctx.globalAlpha;
    ctx.globalAlpha = k * a;
    at(ctx, low, x + 0.7 * Math.sin(time * 0.7 + x * 0.1), hy + 1 + up * 0.82, 0, s, -s * 0.82);
    ctx.globalAlpha = k;
    at(ctx, pc, x, hy + 1 - up, 0, s);
  };
  ctx.globalAlpha = 1 - 0.55 * night;
  for (const [x, up, v, s] of CLOUDS) both(cloudPiece(v), pmod(x - cam.x * FAR + 180, width + 360) - 180, up, s, 0.5);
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
    glow(ctx, tx + x + 1.6 * Math.sin(u * 8 + i), hy + y - u * 42, 1.5 + u * 4, '#ffffff', 0.7 * Math.sin(Math.min(1, u * 3) * 1.57) * (1 - u));
  }
  if (night > 0.2) for (const [x, y, w] of HOMES) {
    const [wx, wy] = [x + w * 0.22, y - w * 0.29];
    ctx.fillStyle = rgba('#fff0b0', night);
    ctx.beginPath();
    ctx.ellipse(tx + wx, hy + 1 + wy, w * 0.11, w * 0.12, 0, 0, TAU);
    ctx.fill();
    glow(ctx, tx + wx, hy + 1 + wy, 10, '#ffce70', night * 0.9);
    glow(ctx, tx + wx, hy - wy * 0.82 + 2, 7, '#ffce70', night * 0.5, 5);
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
    ctx.globalAlpha = (i % 3 ? 0.42 : 0.2) * (0.4 + 0.6 * a) * (1 - 0.5 * night);
    at(ctx, streakPiece(i % 3 ? 0 : 1), x, y, 0, w / 49, 0.3 + d * 0.6);
    ctx.globalAlpha = 1;
  }
  // the sun's glitter
  for (let i = 0; i < 44; i++) {
    const d = hash(i * 3.3);
    const y = hy + 3 + d * d * 110;
    const tw = Math.max(0, Math.sin(time * (1.2 + hash(i * 5)) + i * 2.4));
    ctx.globalAlpha = clamp(tw * (0.95 - 0.3 * d), 0, 1);
    at(ctx, streakPiece(0), sunX + (hash(i * 9) - 0.5) * (40 + d * 130), y, 0, ((5 + d * 14) * (0.5 + 0.5 * tw)) / 49, 0.36 + d * 0.36);
    ctx.globalAlpha = 1;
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
