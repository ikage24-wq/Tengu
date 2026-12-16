// Sprout Village's far view (index.js drawSproutBack): an early summer morning over the bay. West, the sea you came over,
// with Sunny Dock's lighthouse and its stuck boats still sitting on it; on its own hill over the water the Queen's pink
// palace, where the wind sleeps; east, the meadows you're going to. Nearer, the far side of the village's own hill, with
// more of its houses on it, climbing as the lane climbs. The higher you go the more sea there is.
// (land goes dark at night with a darker painting laid over it, never by fading: docs/design/map-design.md, the dock)
import { TAU, cr, poly, ell, rgba, mixHex, lin, ribbon, piece, clamp } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { boatPiece, streakPiece } from '../sunnydock/back.js';
import { cloudTower, wood, lighthouse, crown } from '../farkit.js';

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
const nightOver = (P, x0, y0, x1, y1, c = 'rgba(40,46,112,0.58)') => P.detail(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), c, { comp: 'source-atop' });

// ---------- Clouds: tall morning ones, rosy underneath ----------
const HEAPS = [
  [112, 78, [-0.5, 0.58, 0.3], [0, 1, 0.34], [0.54, 0.64, 0.3]],
  [72, 34, [-0.4, 0.8, 0.36], [0.26, 1, 0.38]],
  [128, 46, [-0.62, 0.7, 0.26], [-0.12, 1, 0.3], [0.46, 0.8, 0.34]],
];
const cloudPiece = (v) => piece(`sv:back:heap${v}`, [-146, -96, 146, 8], (P) => cloudTower(P, HEAPS[v], v + 23, { tones: ['#ffffff', '#fffcfc', '#fff0f4', '#f0e0f4'], shade: '204,172,220', light: '255,255,250', thin: 0.34, dark: 0.13, lit: 0.46 }), { lw: 0 });
// [x at the map's west end, how high over the sea, cloud, size]
const SKY = [[70, 16, 0, 0.9], [300, 78, 1, 0.85], [520, 20, 2, 1], [760, 96, 1, 0.7], [930, 10, 0, 1.1], [1120, 60, 2, 0.8]];

// ---------- The dock across the water ----------
const LEAFY = ['#d4f0b0', '#a0d89c', '#70b894'];
const ROSY = ['#fff0f6', '#ffcce0', '#eca0c4'];
const dockPiece = (n = 0) => piece(`sv:back:dock${n}`, [-128, -84, 112, 8], (P) => {
  const b = poly([...cr([[-124, 4], [-104, -10], [-72, -22], [-38, -20], [-12, -9], [6, 4]], false, 7), [6, 8], [-124, 8]]);
  P.detail(b, lin(0, -22, 0, 6, [[0, '#b4e0a8'], [0.7, '#a8d8a4'], [1, '#f4e8c4']]));
  P.detail(ell(-70, -12, 34, 7, -0.1), 'rgba(255,255,210,0.5)', { clip: b, blur: 3 });
  wood(P, [[-112, -5], [-92, -13], [-70, -19]], 5, LEAFY[0], LEAFY[2], 3, { light: '#ffffe0', shade: '#4c9c90', foot: 4 });
  // the great blossom tree on the isle you crossed
  P.detail(poly(ribbon([[-46, -18], [-45, -30], [-47, -42]], (u) => 6 - 2 * u, { n: 4 })), '#c09c9c');
  crown(P, -46, -50, 22, 11, 30, 5.6, ROSY, 4);
  // the pier on its piles, the lighthouse and what's tied up there
  for (let x = 10; x < 104; x += 11) P.detail(poly(ribbon([[x, -4], [x, 5]], () => 2, { n: 2 })), '#b8949c');
  P.detail(poly(soft([[2, -7], [106, -7], [106, -3.4], [2, -3.4]], 1)), lin(0, -7, 0, -3, [[0, '#f4dcc4'], [1, '#cca4a0']]));
  for (const [x, h, c] of [[24, 34, '#fff8f2'], [40, 40, '#ffe4ac'], [90, 30, '#ffccd8']]) {
    P.detail(poly(ribbon([[x, -6], [x, -h]], (u) => 1.8 - 0.8 * u, { n: 2 })), '#bc9c9c');
    P.detail(poly(cr([[x + 1, -h + 2], [x + 4, -h * 0.6], [x + 11, -11], [x + 5, -10], [x + 1, -11]], true, 5)), lin(x, 0, x + 11, 0, [[0, '#ffffff'], [1, c]]));
    P.detail(poly(cr([[x - 9, -8], [x + 12, -8.6], [x + 8, -4], [x - 6, -4]], true, 4)), '#f0a49c');
  }
  lighthouse(P, 64, -7, 1.3, '#d8f0f4', { band: ['#dc7478', '#f49c94'], rock: false });
  // (its flower of a wheel, still)
  for (let k = 0; k < 6; k++) P.detail(ell(64 + Math.cos(k * 1.047) * 5, -69 + Math.sin(k * 1.047) * 5, 4.6, 2.6, k * 1.047), k % 2 ? '#fff6ec' : '#f08c88');
  P.detail(ell(64, -69, 2, 2), '#ffd478');
  if (n) nightOver(P, -128, -84, 112, 8);
}, { lw: 0 });

// ---------- The Queen's hill ----------
const WALL = ['#ffffff', '#fff2f8', '#e8d0e4'];
const DOME = ['#ffdce8', '#fcb0cc', '#e48cb8'];
const RIDGE = cr([[-206, 8], [-168, -18], [-128, -42], [-86, -66], [-44, -79], [0, -82], [46, -80], [86, -66], [124, -38], [168, -12], [222, 8]], false, 8);
const ridgeAt = (x) => {
  for (let i = 1; i < RIDGE.length; i++) if (x <= RIDGE[i][0]) return RIDGE[i - 1][1] + ((RIDGE[i][1] - RIDGE[i - 1][1]) * (x - RIDGE[i - 1][0])) / (RIDGE[i][0] - RIDGE[i - 1][0] || 1);
  return 8;
};
function dome(P, x, y, r) {
  const d = poly(cr([[x - r * 0.92, y], [x - r * 1.08, y - r * 0.5], [x - r * 0.78, y - r * 1.05], [x - r * 0.22, y - r * 1.46], [x, y - r * 1.9], [x + r * 0.22, y - r * 1.46], [x + r * 0.78, y - r * 1.05], [x + r * 1.08, y - r * 0.5], [x + r * 0.92, y]], true, 6));
  P.detail(d, lin(x - r, 0, x + r, 0, [[0, DOME[0]], [0.45, DOME[1]], [1, DOME[2]]]));
  // its ribs, and the light on its shoulder
  for (const q of [-0.5, 0, 0.5]) P.detail(poly(ribbon([[x + q * r * 1.1, y], [x + q * r * 1.3, y - r * 0.6], [x + q * r * 0.6, y - r * 1.2], [x, y - r * 1.8]], () => r * 0.05 + 0.3, { n: 5 })), 'rgba(200,100,156,0.35)', { clip: d });
  P.detail(ell(x - r * 0.46, y - r * 0.8, r * 0.22, r * 0.46, 0.3), 'rgba(255,255,255,0.75)', { clip: d, blur: r * 0.08 });
  P.detail(poly(ribbon([[x, y - r * 1.8], [x, y - r * 2.2]], (u) => 1.4 - u, { n: 2 })), '#f4c468');
  P.detail(ell(x, y - r * 2.2, 1.6, 1.6), '#ffe08c');
}
const WINDOWS = [[0, -158], [-30, -118], [30, -120], [-56, -96], [56, -98], [-14, -100], [14, -100], [-41, -90], [41, -90]];
function tower(P, x, w, y0, h, r) {
  const t = poly(cr([[x - w, y0], [x - w * 0.9, y0 - h * 0.5], [x - w * 0.94, y0 - h]], false, 4).concat(cr([[x + w * 0.94, y0 - h], [x + w * 0.9, y0 - h * 0.5], [x + w, y0]], false, 4)));
  P.detail(t, lin(x - w, 0, x + w, 0, [[0, WALL[0]], [0.5, WALL[1]], [1, WALL[2]]]));
  P.detail(poly(soft([[x - w * 1.24, y0 - h - 1.4], [x + w * 1.24, y0 - h - 1.4], [x + w * 1.08, y0 - h + 3.2], [x - w * 1.08, y0 - h + 3.2]], 1)), '#fce4b8');
  P.detail(poly([[x - w, y0 - h + 3], [x + w, y0 - h + 3], [x + w, y0 - h + 7], [x - w, y0 - h + 7]]), 'rgba(180,140,190,0.3)', { clip: t, blur: 1 });
  dome(P, x, y0 - h - 1, r);
}
const palacePiece = (n = 0) => piece(`sv:back:palace${n}`, [-212, -216, 228, 12], (P) => {
  const hill = poly([...RIDGE, [222, 10], [-206, 10]]);
  P.detail(hill, lin(0, -84, 0, 8, [[0, '#b8e8a4'], [0.5, '#9cdca4'], [0.86, '#a4d8b4'], [1, '#f8ecc8']]));
  for (const [x, y, rx, ry, r, lit] of [[-110, -28, 60, 13, -0.5, 1], [-40, -52, 44, 12, -0.2, 0], [60, -50, 46, 12, 0.34, 1], [128, -18, 50, 10, 0.5, 0], [0, -20, 70, 9, 0, 1], [-60, -12, 60, 8, 0, 0]]) P.detail(ell(x, y, rx, ry, r), lit ? 'rgba(255,255,206,0.5)' : 'rgba(92,180,164,0.28)', { clip: hill, blur: 5 });
  // the long stair winding up to it
  P.detail(poly(ribbon(cr([[34, 8], [58, -8], [30, -19], [-26, -28], [-36, -40], [12, -50], [30, -60], [8, -70], [0, -84]], false, 8), (u) => 6 - 3 * u, { n: 4 })), '#fff8e4', { clip: hill });
  // groves of blossom on its terraces, and a few green ones
  const grove = (x0, x1, k, size, seed, c = ROSY) => {
    const line = [];
    for (let x = x0; x <= x1; x += 7) line.push([x, ridgeAt(x) * k]);
    wood(P, line, size, c[0], c[2], seed, { light: '#ffffff', shade: c === ROSY ? '#b868a0' : '#4c9c90', foot: size * 0.7 });
  };
  grove(-148, -104, 0.86, 6, 1); grove(84, 132, 0.9, 6, 2, LEAFY); grove(-96, -52, 0.62, 6, 3, LEAFY); grove(44, 92, 0.64, 6.4, 4); grove(-160, -104, 0.36, 6, 5, LEAFY); grove(-84, -46, 0.3, 6.6, 6); grove(74, 118, 0.34, 6, 7, LEAFY); grove(124, 176, 0.3, 6.4, 8); grove(-24, 12, 0.2, 5.4, 9, LEAFY); grove(-170, -120, 0.02, 6, 10); grove(90, 150, 0.02, 6, 11);
  // the palace: side towers, long walls, the great keep
  tower(P, -56, 7, -70, 44, 9);
  tower(P, 56, 7, -70, 46, 9);
  const wall = poly(soft([[-64, -70], [64, -70], [62, -98], [-62, -98]], 1.6));
  P.detail(wall, lin(-64, 0, 64, 0, [[0, WALL[0]], [0.6, WALL[1]], [1, WALL[2]]]));
  for (let x = -59; x < 60; x += 8.4) P.detail(ell(x + 2, -98, 2.9, 3.4), WALL[x > 10 ? 2 : 1]);
  P.detail(poly(soft([[-63, -97], [63, -97], [63, -94.4], [-63, -94.4]], 1)), '#fce4b8');
  tower(P, -30, 8, -72, 62, 10.5);
  tower(P, 30, 8, -72, 64, 10.5);
  const keep = poly(cr([[-21, -72], [-18, -110], [-17, -142]], false, 4).concat(cr([[17, -142], [18, -110], [21, -72]], false, 4)));
  P.detail(keep, lin(-21, 0, 21, 0, [[0, WALL[0]], [0.5, WALL[1]], [1, WALL[2]]]));
  P.detail(poly(soft([[-20, -144], [20, -144], [18, -139], [-18, -139]], 1.4)), '#fce4b8');
  tower(P, 0, 12, -142, 28, 17);
  // the balcony the Queen speaks from, her great window, the gate
  P.detail(poly(cr([[-7, -112], [-7, -124], [0, -132], [7, -124], [7, -112]], false, 5)), n ? '#ffe8a4' : '#b8ccf0');
  P.stroke([[0, -131], [0, -112]], '#fffafc', 1.2);
  P.detail(poly(soft([[-12, -113], [12, -113], [10, -107], [-10, -107]], 2)), lin(0, -113, 0, -107, [[0, '#fffafc'], [1, '#e8c8dc']]));
  for (let x = -9; x <= 9; x += 3) P.stroke([[x, -117], [x, -113]], '#f4dce8', 0.9);
  P.stroke([[-11, -117.4], [11, -117.4]], '#fff4f8', 1.4);
  P.detail(poly(cr([[-10, -71], [-10, -84], [0, -93], [10, -84], [10, -71]], false, 5)), '#fce4b8');
  P.detail(poly(cr([[-7, -71], [-7, -82], [0, -89], [7, -82], [7, -71]], false, 5)), '#dc88b0');
  P.stroke([[0, -88], [0, -71]], 'rgba(255,255,255,0.5)', 0.8);
  for (const [x, y] of WINDOWS) {
    const p = (k) => poly(cr([[x - 2.8 * k, y + 5 * k], [x - 2.8 * k, y - 1.4 * k], [x, y - 5 * k], [x + 2.8 * k, y - 1.4 * k], [x + 2.8 * k, y + 5 * k]], false, 4));
    P.detail(p(1.4), '#fffafc');
    P.detail(p(1), '#b4c4f0');
  }
  // blossom heaped along the foot of the walls
  crown(P, -50, -70, 22, 5, 16, 5, ROSY, 2);
  crown(P, 48, -70, 24, 5, 16, 5, ROSY, 5);
  if (n) nightOver(P, -212, -216, 228, 12);
}, { lw: 0 });

// ---------- The mountains, and the meadows, east ----------
const landPiece = (v, n = 0) => piece(`sv:back:land${v}:${n}`, [-250, -120, 250, 14], (P) => {
  if (v === 0) {
    // three ranges, each paler behind
    for (const [pts, c0, c1] of [
      [[[-246, 8], [-196, -34], [-150, -70], [-112, -56], [-58, -108], [-10, -84], [30, -62], [86, -96], [130, -66], [186, -36], [246, 8]], '#b8d4f0', '#e0f0f4'],
      [[[-236, 8], [-180, -22], [-120, -50], [-60, -38], [-6, -66], [52, -44], [120, -56], [176, -20], [238, 8]], '#a8dcdc', '#d8f4ec'],
    ]) {
      const r = poly([...cr(pts, false, 8), [246, 12], [-246, 12]]);
      P.detail(r, lin(0, pts[4][1], 0, 6, [[0, c0], [1, c1]]));
      // (light down their east faces, shade down their west)
      for (const i of [2, 4, 7]) if (pts[i]) {
        P.detail(poly(ribbon([pts[i], [pts[i][0] + 18, pts[i][1] + 26], [pts[i][0] + 48, pts[i][1] + 48]], (u) => 6 + 22 * u, { n: 5 })), 'rgba(255,252,240,0.42)', { clip: r, blur: 5 });
        P.detail(poly(ribbon([[pts[i][0] - 6, pts[i][1] + 6], [pts[i][0] - 26, pts[i][1] + 30], [pts[i][0] - 50, pts[i][1] + 46]], (u) => 5 + 18 * u, { n: 5 })), 'rgba(108,140,204,0.16)', { clip: r, blur: 5 });
      }
    }
  } else {
    const top = cr([[-246, 8], [-190, -14], [-128, -30], [-60, -26], [0, -42], [72, -56], [136, -40], [190, -18], [246, 8]], false, 8);
    const y = (x) => { const i = top.findIndex((q) => q[0] >= x); return i < 1 ? 8 : top[i][1]; };
    const b = poly([...top, [246, 12], [-246, 12]]);
    P.detail(b, lin(0, -56, 0, 10, [[0, '#bceca8'], [0.6, '#acdfac'], [1, '#c4ecb8']]));
    for (const [x, yy, rx, r, lit] of [[-120, -14, 56, -0.2, 1], [-10, -22, 50, -0.2, 0], [84, -34, 52, 0.2, 1], [170, -8, 44, 0.4, 0]]) P.detail(ell(x, yy, rx, 10, r), lit ? 'rgba(255,255,206,0.5)' : 'rgba(92,184,164,0.24)', { clip: b, blur: 5 });
    // flower fields in long soft stripes over the slope, rose and gold and white: the way on
    for (const [x0, x1, k, c] of [[-176, -96, 0.5, '#ff9cc4'], [-70, 24, 0.6, '#ffe084'], [34, 140, 0.66, '#ffa4c8'], [60, 168, 0.2, '#ffffff'], [-120, -20, 0.14, '#ffffff']]) for (let r = 0; r < 4; r++) {
      const l = [];
      for (let x = x0 + r * 6; x <= x1 + r * 6; x += 10) l.push([x, y(x) * k + r * 4.4]);
      P.detail(poly(ribbon(l, (u) => 0.4 + 2.5 * Math.sin(Math.PI * u) ** 0.5, { n: 2 })), rgba(c, 0.8), { clip: b, blur: 0.5 });
    }
    const grove = (x0, x1, k, size, seed, c) => {
      const l = [];
      for (let x = x0; x <= x1; x += 7) l.push([x, y(x) * k]);
      wood(P, l, size, c[0], c[2], seed, { light: '#ffffff', shade: c === ROSY ? '#b868a0' : '#4c9c90', foot: size * 0.7 });
    };
    grove(-96, -62, 0.96, 6, 2, LEAFY); grove(128, 172, 0.98, 6, 4, LEAFY); grove(-30, 4, 0.98, 5.6, 6, ROSY); grove(-210, -164, 0.4, 6, 8, LEAFY); grove(12, 52, 0.2, 6, 9, LEAFY); grove(150, 196, 0.1, 6, 11, ROSY);
  }
  if (n) nightOver(P, -250, -120, 250, 14);
}, { lw: 0 });

// ---------- The far side of the hill, with the rest of the village on it ----------
const MF = 0.6; // how fast it slides by, against the lane
const HAZE = '#d4f0f0';
const pale = (c, k = 0.2) => mixHex(c, HAZE, k);
const ROOFS = [['#ffbca8', '#f09488', '#cc7484'], ['#ffdc9c', '#f4bc74', '#d4946c'], ['#bcd8fc', '#92b8ec', '#748cc8'], ['#ffc8dc', '#f4a0c4', '#cc7cac'], ['#b8ecd8', '#84d0b8', '#60a8a4']].map((r) => r.map((c) => pale(c, 0.14)));
// a roof: its outline, rows of round tiles, light on its near shoulder, a fat ridge
function tiled(P, pts, R, rows) {
  const b = poly(cr(pts, true, 6));
  const ys = pts.map((q) => q[1]);
  const xs = pts.map((q) => q[0]);
  const [y0, y1, x0, x1] = [Math.min(...ys), Math.max(...ys), Math.min(...xs), Math.max(...xs)];
  P.detail(b, lin(x0, y0, x1, y1, [[0, R[0]], [0.5, R[1]], [1, mixHex(R[1], R[2], 0.6)]]));
  for (let k = 1; k <= rows; k++) {
    const y = y0 + ((y1 - y0) * k) / rows;
    const l = [];
    for (let x = x0 - 4 + (k % 2) * 3.5; x < x1 + 4; x += 7) for (const [u, d] of [[0, -1.4], [0.5, 0.8], [1, -1.4]]) l.push([x + u * 7, y + d]);
    P.stroke(cr(l, false, 3), rgba(R[2], 0.34), 1, { clip: b });
  }
  P.detail(ell(x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.42, (x1 - x0) * 0.2, (y1 - y0) * 0.3, -0.6), 'rgba(255,255,255,0.36)', { clip: b, blur: 3 });
  P.detail(poly(ribbon([[x0, y1 - 1], [(x0 + x1) / 2, y1 - 2], [x1, y1 - 1]], () => 3, { n: 5 })), rgba(R[2], 0.3), { clip: b, blur: 1 });
}
const housePiece = (v, c, n = 0) => piece(`sv:mid:house${v}:${c}:${n}`, [-56, -108, 56, 8], (P) => {
  const R = ROOFS[c];
  const beam = pale('#d4a088', 0.12);
  const walls = (pts, y0) => {
    const p = poly(pts);
    const xs = pts.map((q) => q[0]);
    P.detail(p, lin(Math.min(...xs), 0, Math.max(...xs), 0, [[0, pale('#fffcf4', 0.04)], [0.55, pale('#fff4e6', 0.08)], [1, pale('#ecd0c8', 0.1)]]));
    P.detail(poly([[Math.min(...xs), y0], [Math.max(...xs), y0], [Math.max(...xs), y0 + 5], [Math.min(...xs), y0 + 5]]), 'rgba(176,124,140,0.26)', { clip: p, blur: 1.6 });
    return p;
  };
  const pane = (x, y, w = 8, h = 10, { arch = false, box = 0, shut = false } = {}) => {
    const f = (m) => (arch ? poly([[x - w / 2 - m, y + h + m], ...cr([[x - w / 2 - m, y + w * 0.4], [x, y - m - 1], [x + w / 2 + m, y + w * 0.4]], false, 5), [x + w / 2 + m, y + h + m]]) : poly(soft([[x - w / 2 - m, y - m], [x + w / 2 + m, y - m], [x + w / 2 + m, y + h + m], [x - w / 2 - m, y + h + m]], 1)));
    if (shut) for (const s of [-1, 1]) P.detail(poly(soft([[x + s * (w / 2 + 1), y - 0.6], [x + s * (w / 2 + 4.6), y - 0.6], [x + s * (w / 2 + 4.6), y + h + 0.6], [x + s * (w / 2 + 1), y + h + 0.6]], 0.8)), R[1]);
    P.detail(f(1.4), beam);
    const g = f(0);
    P.detail(g, n ? lin(0, y, 0, y + h, [[0, '#fff0b4'], [1, '#ffcc7c']]) : lin(0, y, 0, y + h, [[0, pale('#b4d8f4', 0.1)], [1, pale('#84b0dc', 0.1)]]));
    if (!n) P.detail(poly([[x - w / 2, y + h * 0.7], [x - w / 2, y + h * 0.3], [x + w * 0.2, y], [x + w / 2, y]]), 'rgba(255,255,255,0.42)', { clip: g });
    P.stroke([[x, y - 1], [x, y + h]], beam, 1);
    P.stroke([[x - w / 2, y + h * 0.5], [x + w / 2, y + h * 0.5]], beam, 1);
    if (box) {
      for (let k = 0; k < 5; k++) P.detail(ell(x - w / 2 + k * (w / 4), y + h + 1 - (k % 2), 2, 1.8), k % 2 ? '#fcb4d0' : pale('#8cc88c', 0.1));
      P.detail(poly(soft([[x - w / 2 - 2, y + h + 1.6], [x + w / 2 + 2, y + h + 1.6], [x + w / 2 + 1, y + h + 4.4], [x - w / 2 - 1, y + h + 4.4]], 1)), beam);
    }
  };
  const doorAt = (x, w, h) => {
    const d = (m) => poly([[x - w / 2 - m, 7], ...cr([[x - w / 2 - m, -h * 0.6], [x, -h - m], [x + w / 2 + m, -h * 0.6]], false, 5), [x + w / 2 + m, 7]]);
    P.detail(d(1.5), beam);
    P.detail(d(0), lin(x - w / 2, 0, x + w / 2, 0, [[0, R[1]], [1, R[2]]]));
    P.detail(ell(x + w * 0.26, -h * 0.36, 0.9, 0.9), '#ffe49c');
  };
  const flue = (x, y, h) => {
    P.detail(poly([[x - 4.6, y], [x - 4, y - h], [x + 4, y - h], [x + 4.6, y]]), lin(x - 4, 0, x + 4, 0, [[0, pale('#fcd8c8', 0.1)], [1, pale('#dca49c', 0.1)]]));
    P.detail(poly(soft([[x - 5.6, y - h - 2], [x + 5.6, y - h - 2], [x + 5.6, y - h + 2], [x - 5.6, y - h + 2]], 1)), pale('#e8b8ac', 0.1));
  };
  const ivy = (x, y, h, k = 9) => {
    for (let i = 0; i < k; i++) P.detail(ell(x + 4 * (hash(i * 3 + x) - 0.5) * 2, y - (h * i) / k, 4.2 - 2 * (i / k), 3.2), [pale('#74bc8c', 0.1), pale('#a4dc98', 0.1)][i % 2]);
  };
  if (v === 0) {
    // a cottage under a deep soft roof
    flue(17, -50, 26);
    const w = walls([[-27, 7], [-26, -38], [26, -38], [27, 7]], -38);
    for (const x of [-8.5, 8.5]) P.stroke([[x, -36], [x, 7]], rgba('#d4a088', 0.5), 2, { clip: w });
    tiled(P, [[-38, -33], [-27, -50], [-15, -67], [0, -70], [15, -67], [27, -50], [38, -33], [20, -35.6], [0, -36.4], [-20, -35.6]], R, 5);
    pane(-17, -27, 9, 11, { box: 1, shut: true });
    pane(17, -27, 9, 11, { box: 1, shut: true });
    doorAt(0, 12, 17);
    ivy(-25, 5, 34);
  } else if (v === 1) {
    // a tall narrow one, its gable to you
    const w = walls([[-18, 7], [-17, -56], [0, -84], [17, -56], [18, 7]], -90);
    for (const y of [-54, -30]) P.stroke([[-18, y], [18, y]], rgba('#d4a088', 0.6), 2, { clip: w });
    for (const s of [-1, 1]) P.stroke([[0, -31], [s * 16, -53]], rgba('#d4a088', 0.4), 1.6, { clip: w });
    for (const s of [-1, 1]) {
      const r = poly(cr([[s * 25, -50], [s * 14, -68], [0, -93], [0, -82], [s * 11, -64], [s * 20, -48]], true, 6));
      P.detail(r, lin(0, -92, s * 24, -50, [[0, R[s < 0 ? 0 : 1]], [1, R[s < 0 ? 1 : 2]]]));
    }
    pane(0, -50, 9, 13, { arch: true, box: 1 });
    pane(-8, -24, 8, 11);
    doorAt(8, 11, 16);
    P.detail(ell(0, -68, 3, 3), n ? '#ffdc90' : pale('#a4c8e8', 0.1), { stroke: beam, slw: 1.4 });
    ivy(17, 5, 46, 11);
  } else if (v === 2) {
    // two houses grown together, a low one and a tall one
    flue(-22, -42, 18);
    walls([[-42, 7], [-41, -28], [6, -28], [6, 7]], -28);
    tiled(P, [[-50, -24], [-40, -38], [-30, -50], [-12, -53], [4, -49], [12, -34], [10, -25], [-18, -27]], R, 4);
    const w = walls([[2, 7], [3, -44], [34, -44], [35, 7]], -44);
    P.stroke([[2, -20], [36, -20]], rgba('#d4a088', 0.6), 2, { clip: w });
    tiled(P, [[-6, -39], [4, -56], [13, -75], [19, -78], [25, -75], [34, -56], [44, -39], [19, -42.6]], R, 5);
    pane(-28, -19, 9, 10, { box: 1, shut: true });
    pane(19, -36, 9, 11, { box: 1 });
    doorAt(-7, 10, 15);
    doorAt(19, 10, 13);
  } else {
    // a round little tower house under a pointed cap
    walls([[-17, 7], [-15, -46], [15, -46], [17, 7]], -46);
    tiled(P, [[-25, -41], [-17, -56], [-7, -80], [0, -92], [7, -80], [17, -56], [25, -41], [12, -44], [0, -45], [-12, -44]], R, 6);
    P.detail(ell(0, -93, 1.8, 2.2), '#ffdc90');
    pane(0, -37, 9, 12, { arch: true, box: 1 });
    doorAt(0, 12, 14);
    ivy(-15, 5, 30, 8);
    // and a lean-to with its own small roof
    walls([[14, 7], [14, -20], [36, -16], [37, 7]], -20);
    tiled(P, [[10, -24], [22, -24], [42, -14], [40, -10], [24, -15], [10, -17]], R, 2);
    pane(26, -10, 8, 8);
  }
  if (n) nightOver(P, -56, -108, 56, 8, 'rgba(40,44,112,0.4)');
}, { lw: 0 });
const treePiece = (v, n = 0) => piece(`sv:mid:tree${v}:${n}`, [-52, -108, 52, 8], (P) => {
  const C = [['#fff2f8', '#ffccdf', '#eca4c8'], ['#dcf4b0', '#a8dc9c', '#70b896'], ['#ccf0ac', '#90cc9c', '#60a894']][v].map((c) => pale(c, 0.12));
  const bark = lin(-5, 0, 5, 0, [[0, pale('#dcb8ac', 0.1)], [1, pale('#ac8890', 0.1)]]);
  if (v === 2) {
    P.detail(poly(ribbon([[0, 7], [0.6, -14], [0, -30]], (u) => 7 - 3 * u, { n: 4 })), bark);
    // (a tall one: narrow heaps, one on another)
    crown(P, 0, -52, 10, 34, 34, 6.4, C, 3);
  } else {
    P.detail(poly(ribbon([[0, 7], [1.4, -16], [-1, -40]], (u) => 10 - 4 * u, { n: 5 })), bark);
    for (const s of [-1, 1]) P.detail(poly(ribbon([[0, -20], [s * 8, -32], [s * 18, -42]], (u) => 5 - 2.6 * u, { n: 4 })), bark);
    crown(P, 0, -58, 34, 21, 46, 8.6, C, v + 2);
  }
  if (n) nightOver(P, -56, -112, 56, 8);
}, { lw: 0 });
// the line of that hill: climbing with the lane's, all in one sweep
const smooth = (u) => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k); };
const midY = (x) => 846 - 236 * smooth((x - 300) / 2300) + 120 * smooth((x - 3400) / 1500) + 9 * Math.sin(x / 170) + 5 * Math.sin(x / 63);
// what stands on it: houses in little groups with a tree or two between, and gaps for the sea to show: [x, what, which, size]
const GROUPS = [[0, 2], [430, 3], [980, 1], [1330, 3], [1960, 2], [2420, 3], [3050, 2], [3480, 3], [4060, 2], [4520, 3], [5060, 2], [5500, 2]];
const ON_IT = GROUPS.flatMap(([x, n], g) => {
  const out = [{ x: x - 70 - 30 * hash(g), tree: g % 3, s: 0.86 + 0.3 * hash(g * 3) }];
  for (let k = 0; k < n; k++) out.push({ x: x + k * 118 + 16 * hash(g * 5 + k), house: (g + k * 3) % 4, c: (g * 2 + k) % 5, s: 0.92 + 0.14 * hash(g * 7 + k) });
  out.push({ x: x + n * 118 - 20 + 30 * hash(g * 2), tree: (g + 1) % 3, s: 0.74 + 0.36 * hash(g * 9) });
  if (g % 2) out.push({ x: x + n * 118 + 50, tree: (g + 2) % 3, s: 0.6 + 0.2 * hash(g * 4) });
  return out;
}).sort((a, b) => (a.house == null ? 0 : 1) - (b.house == null ? 0 : 1));

// the hill itself, painted in strips (in its own measure: `u` its x, `v` its y, both MF of the lane's)
const ST = 300;
const lineV = (u) => midY(u / MF) * MF;
const run = (u0, u1, d, step = 10) => {
  const out = [];
  for (let u = u0; u < u1; u += step) out.push([u, lineV(u) + (typeof d === 'function' ? d(u) : d)]);
  return [...out, [u1, lineV(u1) + (typeof d === 'function' ? d(u1) : d)]];
};
const hillPiece = (i, n = 0) => {
  const [a, b] = [i * ST, (i + 1) * ST];
  let [top, low] = [1e9, -1e9];
  for (let u = a - 10; u <= b + 10; u += 10) [top, low] = [Math.min(top, lineV(u)), Math.max(low, lineV(u))];
  const foot = low + 190;
  return piece(`sv:mid:hill${i}:${n}`, [a - 0.6, top - 8, b + 0.6, foot], (P) => {
    const [p, q] = [a - 40, b + 40];
    const land = poly([...run(p, q, 0), [q, foot + 10], [p, foot + 10]]);
    P.detail(land, '#b8eaa4');
    for (const [d, c] of [[14, '#a8e0a0'], [44, '#9cd8a8'], [84, '#a0d4b4'], [124, '#acd8c0']]) P.detail(poly([...run(p, q, (u) => d + 5 * Math.sin(u / 47 + d)), [q, foot + 10], [p, foot + 10]]), c, { clip: land, blur: 9 });
    // broad light and shade lying over it
    for (let k = Math.floor(p / 74) - 2; k * 74 < q + 80; k++) {
      const u = k * 74 + 40 * hash(k * 2.3);
      const d = 16 + 66 * hash(k * 5.1);
      P.detail(ell(u, lineV(u) + d, 44 + 26 * hash(k), 8 + 5 * hash(k * 3), Math.atan2(lineV(u + 8) - lineV(u - 8), 16)), k % 2 ? 'rgba(255,255,200,0.4)' : 'rgba(88,184,160,0.2)', { clip: land, blur: 6 });
    }
    // the lane wandering along it from door to door
    const lane = run(p, q, (u) => 27 + 9 * Math.sin(u / 58) + 4 * Math.sin(u / 23), 8);
    P.detail(poly(ribbon(lane.map(([x, y]) => [x, y + 1.4]), () => 8, { n: 2, caps: false })), 'rgba(96,172,148,0.3)', { clip: land, blur: 1.4 });
    P.detail(poly(ribbon(lane, (w) => 4.2 + Math.sin((p + w * (q - p)) * 0.05) + 0.7 * Math.sin((p + w * (q - p)) * 0.11), { n: 2, caps: false })), '#fbf2d4', { clip: land });
    // its gardens: beds of earth, each row one plump hedge of green or flowers (never rows of little balls)
    for (let k = Math.floor(p / 128) - 1; k * 128 < q + 80; k++) {
      const h = hash(k * 6.1);
      const u0 = k * 128 + h * 40;
      const c = [['#8ccc8c', '#d4f4a8'], ['#f8a4c8', '#ffdcec'], ['#8cc4a4', '#ccf0c0'], ['#fcd078', '#fff0b8']][((k % 4) + 4) % 4];
      for (let row = 0; row < 3; row++) {
        const l = run(u0 + row * 5, u0 + row * 5 + 62, 48 + h * 16 + row * 10, 8);
        P.detail(poly(ribbon(l, (w) => 6.4 * Math.min(1, Math.sin(Math.PI * w) * 5 + 0.2), { n: 3 })), 'rgba(200,168,132,0.6)', { clip: land, blur: 0.6 });
        // (its top soft and leafy, each tuft leaning on the next; its foot straight along the bed)
        const fine = run(u0 + row * 5, u0 + row * 5 + 60, 48 + h * 16 + row * 10, 1.5);
        const tall = (i) => Math.min(1, Math.min(i, fine.length - 1 - i) / 3) * (3.2 + 1.9 * Math.abs(Math.sin(i * 0.43 + row * 2 + k)) + 0.8 * hash(i * 1.7 + row));
        const top = fine.map(([x, y], i) => [x, y + 1 - 1.15 * tall(i)]);
        P.detail(poly([...top, ...fine.map(([x, y]) => [x, y + 1.6]).reverse()]), c[0], { clip: land });
        P.detail(poly([...top.map(([x, y]) => [x - 0.4, y + 0.4]), ...fine.map(([x, y], i) => [x, y + 0.6 - 0.62 * tall(i)]).reverse()]), c[1], { clip: land, blur: 0.5 });
      }
    }
    // hedges between them
    for (let k = Math.floor(p / 170) - 1; k * 170 < q + 120; k++) {
      const u0 = k * 170 + 88 + 30 * hash(k * 2.7);
      const l = run(u0, u0 + 40 + 30 * hash(k * 4.3), (u) => 12 + 5 * hash(k * 9) + 0.06 * (u - u0), 8);
      wood(P, l, 5, '#c8ecac', '#8ccca0', k + 3, { light: '#ffffe0', shade: '#4c9c90', foot: 5 });
    }
    // bushes and grass along its brow, at the houses' feet
    for (let k = Math.floor(p / 23) - 1; k * 23 < q + 20; k++) if (hash(k * 3.3) > 0.42) {
      const u = k * 23 + 12 * hash(k * 1.9);
      const r = 3.4 + 3.6 * hash(k * 7.9);
      const pink = hash(k * 5.7) > 0.74;
      P.detail(ell(u, lineV(u) + r * 0.3, r * 1.5, r), pink ? '#fbc4dc' : '#a0daa0');
      P.detail(ell(u - r * 0.4, lineV(u) - r * 0.1, r * 0.8, r * 0.44, -0.2), pink ? '#fff0f6' : '#d4f4b4', { blur: 0.5 });
    }
    P.detail(poly(ribbon(run(p, q, 1.6), () => 2.6, { n: 2, caps: false })), 'rgba(248,255,212,0.75)', { clip: land, blur: 0.8 });
    if (n) nightOver(P, p, top - 20, q, foot + 10);
  }, { lw: 0 });
};
const FIRST = -1;
const LAST = 11;
// what's worth painting before it's first seen (index.js paintAhead)
export const AHEAD = [...Array.from({ length: LAST - FIRST }, (_, i) => () => hillPiece(i + FIRST)), palacePiece, () => landPiece(0), () => landPiece(1), ...[0, 1, 2].map((v) => () => cloudPiece(v)), ...[0, 1, 2].map((v) => () => treePiece(v)), ...ON_IT.filter((t) => t.house != null).map((t) => () => housePiece(t.house, t.c))];

export function drawBack(ctx, cam, width, height, time, layerY, map) {
  const night = clamp(map.night ?? 0, 0, 1);
  const hy = layerY(138, 0.14);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const sky = ctx.createLinearGradient(0, hy - 280, 0, hy + 6);
  for (const [o, d, n] of [[0, '#3c98ec', '#101a48'], [0.4, '#74c4f8', '#202e68'], [0.74, '#c0e8f8', '#48529c'], [0.92, '#fff0dc', '#8474b0'], [1, '#ffe0d0', '#a084b4']]) sky.addColorStop(o, mixHex(d, n, night));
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
  const sy = hy - (night > 0.5 ? 132 : 92);
  glow(ctx, sx, sy, 160 + 8 * breathe, mixHex('#fff4c4', '#9ca8f8', night), 0.8 - 0.45 * night);
  ctx.fillStyle = mixHex('#fffdf0', '#f4f4ff', night);
  ctx.beginPath();
  ctx.arc(sx, sy, 16 + 0.5 * breathe, 0, TAU);
  ctx.fill();
  // the sea, hardly a breath on it, and the sky lying in it
  const sea = ctx.createLinearGradient(0, hy, 0, hy + 140);
  for (const [o, d, n] of [[0, '#fff0e0', '#7c7cb8'], [0.1, '#c4ecf0', '#4c5ca0'], [0.5, '#84d4e4', '#304c90'], [1, '#5cbcd4', '#28488c']]) sea.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = sea;
  ctx.fillRect(0, hy, width, height - hy);
  for (const [x, up, v, s] of SKY) {
    const px = pmod(x - cam.x * 0.05 + 170, width + 440) - 170;
    ctx.globalAlpha = 0.3 * (1 - 0.6 * night);
    at(ctx, cloudPiece(v), px, hy + 2 + up * 0.8, 0, s, -s * 0.8);
    ctx.globalAlpha = 1 - 0.6 * night;
    at(ctx, cloudPiece(v), px, hy - 8 - up, 0, s);
  }
  ctx.globalAlpha = 1;
  // far mountains and meadows in the east, sliding in as you walk toward them
  for (const [x, f, v, s] of [[690, 0.07, 0, 1], [1080, 0.07, 0, 1.12], [860, 0.12, 1, 1], [1260, 0.12, 1, 1.12]]) {
    const px = x - cam.x * f;
    if (px > -290 && px < width + 290) both(ctx, landPiece(v), px, hy + 4 + v * 12, s, night, landPiece(v, 1));
  }
  // long level streaks of light on the water
  for (let i = 0; i < 26; i++) {
    const d = hash(i * 3.3);
    const span = width + 160;
    const x = pmod(hash(i * 9) * span - cam.x * (0.05 + d * 0.2) + time * (1 + hash(i * 3.3) * 2) * (i % 2 ? 1 : -1), span) - 80;
    ctx.globalAlpha = (0.2 + 0.4 * (0.5 + 0.5 * Math.sin(time * 0.6 + i * 2.4))) * (1 - 0.5 * night);
    at(ctx, streakPiece(0), x, hy + 5 + d * d * 96, 0, (18 + d * 44) / 49, 0.28 + d * 0.5);
  }
  ctx.globalAlpha = 1;
  const dx = 78 - cam.x * 0.05;
  if (dx > -130) {
    ctx.globalAlpha = 0.34;
    at(ctx, dockPiece(), dx, hy + 4, 0, 0.94, -0.7);
    ctx.globalAlpha = 1;
    both(ctx, dockPiece(), dx, hy + 2, 0.94, night, dockPiece(1));
    const beam = Math.max(0, Math.sin(time * 0.8));
    glow(ctx, dx + 60, hy - 50, 8 + 18 * beam, '#fff4b0', (0.2 + 0.7 * night) * beam);
  }
  for (const [x, y, s, v] of [[236, 16, 0.42, 0], [352, 30, 0.56, 1], [130, 38, 0.64, 2], [760, 26, 0.5, 3], [930, 40, 0.62, 0]]) {
    const px = x - cam.x * (0.06 + y * 0.002);
    if (px < -40 || px > width + 40) continue;
    const py = hy + y + 0.4 * Math.sin(time * 0.8 + x);
    ctx.globalAlpha = 0.36;
    at(ctx, boatPiece(v), px, py + 1, 0, s, -s * 0.8);
    ctx.globalAlpha = 1 - 0.3 * night;
    at(ctx, boatPiece(v), px, py, 0.012 * Math.sin(time * 0.6 + x), s);
    ctx.globalAlpha = 1;
  }
  // the Queen's hill, itself again in the water under it
  const qx = 480 - cam.x * 0.15;
  if (qx > -230 && qx < width + 240) {
    const qy = hy + 20;
    ctx.globalAlpha = 0.3;
    at(ctx, palacePiece(), qx + 0.7 * Math.sin(time * 0.7), qy + 5, 0, 0.86, -0.6);
    ctx.globalAlpha = 1;
    for (let k = 0; k < 5; k++) {
      ctx.globalAlpha = (k ? 0.4 : 0.8) * (1 - 0.4 * night);
      at(ctx, streakPiece(0), qx + 8 * Math.sin(time * 0.5 + k * 2) + (k % 2 ? 30 : -20) * k * 0.5, qy + 6 + k * 8, 0, (186 - k * 26) / 49, k ? 0.5 : 0.7);
    }
    ctx.globalAlpha = 1;
    both(ctx, palacePiece(), qx, qy, 0.86, night, palacePiece(1));
    if (night > 0.1) for (const [x, y] of [...WINDOWS, [0, -121]]) glow(ctx, qx + x * 0.86, qy + y * 0.86, 9, '#ffe08c', 0.9 * night);
    // (the wind is asleep in the great dome: on each long breath out a few petals drift up off it, curl round and sink
    // back; none once she has woken)
    if (!map.sproutWind) for (let k = 0; k < 9; k++) {
      const u = (time * 0.09 + k / 9) % 1;
      const r = 3 + 26 * u;
      const a = u * 7 + k * 2.2;
      ctx.fillStyle = rgba(k % 3 ? '#ffb4d0' : '#ffffff', 0.95 * Math.sin(u * Math.PI));
      ctx.beginPath();
      ctx.ellipse(qx + Math.cos(a) * r, hy - 168 - Math.sin(u * Math.PI) * 26 + Math.sin(a) * r * 0.3, 2.2, 1.4, a + time, 0, TAU);
      ctx.fill();
    }
  }
  // ---------- the far side of the hill ----------
  const cx = cam.x + width / 2;
  const ox = width / 2 - cx * MF;
  const oy = (-cam.y - 230) * MF + 230;
  const [u0, u1] = [-ox - 60, -ox + width + 60];
  // soft air between it and the sea
  const hTop = lineV(cx * MF) + oy;
  const mist = ctx.createLinearGradient(0, hTop - 70, 0, hTop + 10);
  mist.addColorStop(0, rgba(mixHex('#f4fcf4', '#6c74b4', night), 0));
  mist.addColorStop(1, rgba(mixHex('#f4fcf4', '#6c74b4', night), 0.4));
  ctx.fillStyle = mist;
  ctx.fillRect(0, hTop - 70, width, height);
  for (const t of ON_IT) {
    const u = t.x * MF;
    if (u < u0 || u > u1) continue;
    const [px, py] = [u + ox, lineV(u) + oy + 2];
    if (t.house == null) {
      both(ctx, treePiece(t.tree), px, py, t.s, night, treePiece(t.tree, 1));
      continue;
    }
    if (t.house === 0 || t.house === 2) for (let k = 0; k < 6; k++) {
      const q = (time * 0.05 + k / 6 + hash(t.x)) % 1;
      glow(ctx, px + (t.house ? -22 : 17) * t.s + 2 * Math.sin(q * 8) + (map.sproutWind ? q * 26 : 0), py - (t.house ? 60 : 76) * t.s - q * 40, 2 + q * 5, '#ffffff', 0.6 * Math.sin(q * Math.PI));
    }
    both(ctx, housePiece(t.house, t.c), px, py, t.s, night, housePiece(t.house, t.c, 1));
    if (night > 0.2) glow(ctx, px, py - 24 * t.s, 26, '#ffd070', 0.42 * night);
  }
  // (all its strips, then all their night sides: one after the other, the day would show in a hair line at each join)
  for (let i = Math.floor(u0 / ST); i * ST < u1; i++) at(ctx, hillPiece(i), ox, oy);
  if (night > 0.02) {
    ctx.globalAlpha = night;
    for (let i = Math.floor(u0 / ST); i * ST < u1; i++) at(ctx, hillPiece(i, 1), ox, oy);
    ctx.globalAlpha = 1;
  }
  // the morning's haze, lying in front of it all, so the lane stands clear
  const z = ctx.createLinearGradient(0, hTop - 40, 0, hTop + 110);
  z.addColorStop(0, rgba(mixHex('#fffaf0', '#5c64a8', night), 0));
  z.addColorStop(1, rgba(mixHex('#fffaf0', '#5c64a8', night), 0.4 - 0.2 * night));
  ctx.fillStyle = z;
  ctx.fillRect(0, hTop - 40, width, height - hTop + 40);
  ctx.restore();
}
