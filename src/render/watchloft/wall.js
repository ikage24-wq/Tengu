// The Watch Loft's walls (render/watchloft/): the old tree's own heartwood, its grain parting round the great knothole
// as real grain does, painted in tiles all off the same numbers; the two great limbs that grew round the hole; the
// night through it; the posts and beams she put in; the boards along the foot; the floor.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, clamp, smoothU } from '../bossart/kit.js';
import { hash, at, glow, woodLimb } from '../canopydoor/paint.js';
import { mossCap } from '../kitchengarden/wall.js';
import { rnd } from '../kitchengarden/pieces.js';
import { SIZE, KNOT, FRAME, POSTS, BEAM, RAIL, G } from './layout.js';

export const WOOD = ['#f0c48c', '#c8925c', '#96633c', '#6a4230', '#41261f'];
export const DARK = ['#b08468', '#84604e', '#5f4440', '#452f34', '#2a1c26'];
const DEEP = ['#7c5f5c', '#5f4748', '#48363e', '#372934', '#241a28'];
// a part with its outline on it, wherever it lies
export const inked = (P, path, fill, lc = WOOD[4], w = 1.5, o = {}) => P.detail(path, fill, { stroke: lc, slw: w, ...o });

// ---------- The heartwood ----------
const TILE = { w: 350, h: 307 };
// where the grain that starts at u runs at height y: it parts round the knothole and round each knot
const KNOTS = [[238, 224, 13, 34], [330, 424, 9, 26], [1086, 214, 12, 32], [1226, 438, 8, 24], [60, 430, 9, 26], [930, 446, 8, 22]];
function grain(u, y) {
  let x = u + 5 * Math.sin(y / 88 + u / 140) + 2.4 * Math.sin(y / 37 + u / 60);
  for (const [kx, ky, r, h] of KNOTS) {
    const R = r * Math.exp(-(((y - ky) / h) ** 2));
    const d = x - kx;
    if (Math.abs(d) < 90) x = kx + (d < 0 ? -1 : 1) * Math.sqrt(d * d + R * R);
  }
  const R = 150 * Math.exp(-(((y - KNOT.y) / 128) ** 2));
  const d = x - KNOT.x;
  return KNOT.x + (d < 0 ? -1 : 1) * Math.sqrt(d * d + R * R);
}
// the bands it grew in, year on year, uneven
const BANDS = [];
for (let x = -200, i = 0; x < SIZE.w + 200; i++) {
  BANDS.push([x, i]);
  x += 17 + 25 * hash(i * 3.7);
}
const TONES = ['#4a3438', '#54393a', '#432f36', '#5c4040', '#4e3639'];
function tilePiece(X, Y) {
  return piece(`wl:wood${X},${Y}`, [X, Y, X + TILE.w, Y + TILE.h], (P) => {
    const rect = poly([[X - 1, Y - 1], [X + TILE.w + 1, Y - 1], [X + TILE.w + 1, Y + TILE.h + 1], [X - 1, Y + TILE.h + 1]]);
    P.detail(rect, TONES[0]);
    const down = (u) => {
      const L = [];
      for (let y = Y - 10; y <= Y + TILE.h + 10; y += 8) L.push([grain(u, y), y]);
      return L;
    };
    for (const [u, i] of BANDS) {
      const L = down(u);
      if (Math.min(...L.map((p) => p[0])) > X + TILE.w + 60 || Math.max(...L.map((p) => p[0])) < X - 60) continue;
      const M = down(BANDS[i + 1]?.[0] ?? u + 30);
      P.detail(poly([...L, ...M.slice().reverse()]), TONES[Math.floor(hash(i * 5.1) * TONES.length)], { clip: rect });
      P.stroke(L, 'rgba(22,12,22,0.5)', 2, { clip: rect });
      P.stroke(L.map(([x, y]) => [x + 1.8, y]), 'rgba(214,166,146,0.13)', 1.6, { clip: rect });
      // a finer line or two inside it, broken
      for (const f of [0.36, 0.7]) {
        const F = L.map(([x, y], k) => [x + (M[k][0] - x) * f, y]);
        for (let j = Math.floor(hash(i + f * 9) * 8); j < F.length - 3; j += 11 + Math.floor(6 * hash(i * 3 + j))) P.stroke(F.slice(j, j + 8), 'rgba(24,12,22,0.26)', 1.3, { clip: rect });
      }
    }
    for (const [kx, ky, r, h] of KNOTS) {
      if (kx < X - 30 || kx > X + TILE.w + 30 || ky < Y - 50 || ky > Y + TILE.h + 50) continue;
      const k = (s) => ell(kx, ky, r * 0.7 * s, h * 0.66 * s, 0.05);
      P.detail(k(1), '#3a2730', { clip: rect, stroke: 'rgba(22,12,22,0.5)', slw: 1.6 });
      P.detail(k(0.58), '#4d3639', { clip: rect, stroke: 'rgba(22,12,22,0.4)', slw: 1.2 });
    }
    // the dark gathered high up and at the two ends; the window's own light on the wood round it
    P.detail(rect, rad(KNOT.x, KNOT.y + 30, 470, [[0, 'rgba(150,140,220,0.2)'], [0.5, 'rgba(120,108,190,0.09)'], [1, 'rgba(120,108,190,0)']]));
    P.detail(rect, lin(0, 40, 0, 320, [[0, 'rgba(20,12,30,0.75)'], [1, 'rgba(20,12,30,0)']]));
    P.detail(rect, lin(0, 0, 150, 0, [[0, 'rgba(20,12,30,0.55)'], [1, 'rgba(20,12,30,0)']]));
    P.detail(rect, lin(SIZE.w, 0, SIZE.w - 160, 0, [[0, 'rgba(20,12,30,0.55)'], [1, 'rgba(20,12,30,0)']]));
  }, { lw: 0 });
}
export function drawWood(ctx, cam, width, height) {
  for (let j = Math.max(0, Math.floor(cam.y / TILE.h)); j * TILE.h < Math.min(SIZE.h, cam.y + height); j++) for (let i = Math.max(0, Math.floor(cam.x / TILE.w)); i * TILE.w < Math.min(SIZE.w, cam.x + width); i++) at(ctx, tilePiece(i * TILE.w, j * TILE.h), 0, 0);
}

// ---------- The night through the knothole ----------
const { x: KX, y: KY, r: KR } = KNOT;
const STARS = [...Array(40)].map((_, i) => [KX - KR + hash(i * 3.3) * KR * 2, KY - KR + hash(i * 7.1) * KR * 1.35, 0.7 + hash(i) * 1, i]);
const cloudPiece = (v) => piece(`wl:cloud${v}`, [-50, -30, 50, 16], (P) => {
  // (heaped up out of rounds, flat along the bottom)
  const L = v ? [[-30, 2, 9], [-16, -4, 13], [2, -9, 15], [19, -3, 12], [33, 3, 8]] : [[-32, 3, 8], [-20, -1, 11], [-4, -4, 12], [12, -8, 14], [28, 1, 10]];
  const b = new Path2D();
  for (const [x, y, r] of L) b.addPath(ell(x, y, r, r));
  b.addPath(rnd([[-37, -1], [37, -1], [37, 11], [-37, 11]], 6));
  P.detail(b, '#6a68ac');
  for (const [x, y, r] of L) P.detail(ell(x - 1, y - r * 0.2, r * 0.94, r * 0.82), lin(0, y - r, 0, y + r * 0.7, [[0, '#b8b4e8'], [1, 'rgba(106,104,172,0)']]), { clip: b });
}, { lw: 0 });
const moonPiece = () => piece('wl:moon', [-34, -34, 34, 34], (P) => {
  const b = ell(0, 0, 30, 30);
  P.detail(b, rad(-9, -10, 46, [[0, '#fffdf2'], [0.6, '#f4ecdc'], [1, '#cfc4e4']]));
  for (const [x, y, r] of [[-11, -7, 7.4], [10, 9, 5.4], [5, -16, 3.6], [-6, 13, 5], [17, -6, 3]]) {
    P.detail(ell(x, y, r, r * 0.92), 'rgba(176,166,212,0.5)', { clip: b });
    P.stroke([...Array(9)].map((_, i) => [x + Math.cos(0.3 + (i / 8) * 2.2) * r, y + Math.sin(0.3 + (i / 8) * 2.2) * r * 0.92]), 'rgba(255,255,255,0.7)', 1, { clip: b });
  }
}, { lw: 0 });
// the forest's crowns, round, row behind row
const crownsPiece = (v) => piece(`wl:crowns${v}`, [-118, -60, 118, 70], (P) => {
  const top = [];
  const n = [9, 7, 6][v];
  for (let i = 0; i < n; i++) {
    const x = -116 + (232 * (i + 0.5)) / n;
    const r = 116 / n + 5;
    const h = [20, 22, 14][v] * (0.55 + 0.75 * hash(i * 3.1 + v * 7));
    for (let k = 0; k <= 8; k++) top.push([x - Math.cos((k / 8) * Math.PI) * r, -h - Math.sin((k / 8) * Math.PI) * r * 0.9]);
  }
  const b = poly([...top, [118, 70], [-118, 70]]);
  const c = [['#4a4c8c', '#34366e'], ['#34386e', '#222650'], ['#23264e', '#161a38']][v];
  P.detail(b, lin(0, -40, 0, 30, [[0, c[0]], [1, c[1]]]));
  for (let i = 0; i < n * 3; i++) {
    const [x, y] = [-110 + 220 * hash(i * 2.7 + v), -24 + 40 * hash(i * 4.1 + v)];
    P.stroke(cr([[x - 5, y + 2], [x, y - 1.6], [x + 5, y + 2]], false, 4), rgba(c[0], 0.9), 1.8, { clip: b });
  }
}, { lw: 0 });
export function drawNight(ctx, N, time) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(KX, KY, KR + 3, KR + 1, 0, 0, TAU);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, KY - KR, 0, KY + KR);
  sky.addColorStop(0, N.skyT);
  sky.addColorStop(1, N.skyB);
  ctx.fillStyle = sky;
  ctx.fillRect(KX - KR - 4, KY - KR - 4, KR * 2 + 8, KR * 2 + 8);
  for (const [x, y, r, i] of STARS) {
    const a = N.star * (0.5 + 0.5 * Math.sin(time * (0.9 + hash(i) * 1.6) + i)) * (0.55 + 0.45 * hash(i * 2));
    if (a < 0.03) continue;
    if (i % 6 === 0) glow(ctx, x, y, 7, '#fffbe8', a * 0.7);
    ctx.fillStyle = `rgba(255,252,236,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  // a star falling, now and then
  const u = (time % 13) / 1.1;
  if (u < 1 && N.star > 0.4) {
    const [x, y] = [KX - 66 + 92 * u + 20 * Math.floor((time / 13) % 3), KY - 74 + 40 * u];
    for (let k = 0; k < 9; k++) glow(ctx, x - k * 3.4, y - k * 1.5, 4.4 - k * 0.4, '#fffbe0', Math.sin(u * Math.PI) * (1 - k / 9) * N.star);
  }
  const [mx, my] = [KX + KR * 0.3 - N.dawn * KR * 0.6, KY - KR * 0.26 + N.dawn * KR * 0.5];
  glow(ctx, mx, my, 96, '#e6e2ff', 0.6 * N.moon);
  ctx.globalAlpha = Math.max(0.16, N.moon);
  at(ctx, moonPiece(), mx, my);
  ctx.globalAlpha = 1;
  if (N.dawn > 0.02) glow(ctx, KX - 26, KY + KR * 0.6, KR * 1.5, '#ffd9a0', 0.95 * N.dawn);
  // clouds going over: two thin ones on a clear night, a bank of them with the lights out
  for (let i = 0; i < 6; i++) {
    const a = i < 2 ? 0.34 + 0.5 * N.cloud : N.cloud;
    if (a < 0.03) continue;
    const x = KX - KR - 50 + ((time * (3.4 + i * 0.7) + i * 61) % (KR * 2 + 100));
    ctx.globalAlpha = a * (0.9 - 0.2 * N.dawn);
    at(ctx, cloudPiece(i % 2), x, KY - 46 + ((i * 29) % 64), 0, 0.8 + 0.5 * hash(i * 3));
  }
  ctx.globalAlpha = 1;
  if (N.dawn > 0.02) glow(ctx, KX, KY + KR * 0.3, KR * 1.4, '#ffb48c', 0.4 * N.dawn);
  // the forest, fast asleep: it breathes, row behind row
  for (const v of [0, 1, 2]) at(ctx, crownsPiece(v), KX + (v - 1) * 3, KY + 50 + v * 16 - 1.6 * Math.sin(time * 0.75 - v * 0.7), 0, 1, 1 + 0.035 * Math.sin(time * 0.75 - v * 0.7));
  if (N.dawn > 0.02) {
    ctx.fillStyle = rgba('#ff9a70', 0.2 * N.dawn);
    ctx.fillRect(KX - KR - 4, KY, KR * 2 + 8, KR + 4);
  }
  ctx.restore();
}

// ---------- The limbs round it ----------
const arcOf = (r, a0, a1, n, seed) => [...Array(n + 1)].map((_, i) => {
  const a = a0 + ((a1 - a0) * i) / n;
  const q = r + 2.2 * Math.sin(a * 5 + seed) + 1.2 * Math.sin(a * 9 + seed * 2);
  return [KX + Math.cos(a) * q, KY + Math.sin(a) * q * 0.97];
});
// the hole's own lips: rolled wood, two strands above and two below, their ends lapped over each other
export const rimPiece = () => piece('wl:rim', [KX - 132, KY - 132, KX + 132, KY + 132], (P) => {
  const ring = poly(arcOf(KR + 32, 0, TAU, 40, 1));
  ring.addPath(ell(KX, KY, KR + 8, KR + 6));
  P.detail(ring, 'rgba(16,8,20,0.5)', { blur: 6, rule: 'evenodd' });
  const fat = (w) => (u) => w * (1 + 0.1 * Math.sin(u * 17)) * (0.75 + 0.25 * Math.sin(u * Math.PI));
  woodLimb(P, arcOf(KR + 18, Math.PI * 0.94, Math.PI * 2.06, 18, 4), fat(21), { C: DARK, seed: 61, lines: 4 });
  woodLimb(P, arcOf(KR + 18, Math.PI * 1.06, -Math.PI * 0.06, 18, 2), fat(21), { C: DARK, seed: 63, lines: 4 });
  woodLimb(P, arcOf(KR + 6, Math.PI * 0.9, Math.PI * 2.1, 18, 1), fat(15), { C: ['#d8ac88', '#a47a62', '#74544c', '#54393c', '#2a1c26'], seed: 65, lines: 3 });
  woodLimb(P, arcOf(KR + 6, Math.PI * 1.1, -Math.PI * 0.1, 18, 3), fat(15), { C: ['#d8ac88', '#a47a62', '#74544c', '#54393c', '#2a1c26'], seed: 67, lines: 3 });
  mossCap(P, arcOf(KR + 18, Math.PI * 1.2, Math.PI * 1.62, 10, 4), () => 21, 0.05, 0.95, 9, 9, 6);
}, { lw: 0 });
const limbW = (u) => 46 - 16 * smoothU(clamp(u * 1.5, 0, 1)) + 2 * Math.sin(u * 21);
export const limbPiece = (i) => {
  const xs = FRAME[i].map((p) => p[0]);
  return piece(`wl:limb${i}`, [Math.min(...xs) - 34, -30, Math.max(...xs) + 34, G + 6], (P) => {
    P.detail(poly(ribbon(FRAME[i].map(([x, y]) => [x + (i ? 5 : -5), y + 8]), (u) => limbW(u) + 6, { n: 16 })), 'rgba(16,8,20,0.42)', { blur: 6 });
    woodLimb(P, FRAME[i], limbW, { C: DARK, seed: 21 + i * 4, lines: 6 });
  }, { lw: 0 });
};
// his sap going up the two of them, round the window
export const VEINS = FRAME.map((L) => cr(L, false, 16).filter(([, y], k) => k % 3 === 0 && y < G + 12).map(([x, y], k) => [x + 2.6 * Math.sin(k * 0.6), y]));
// the far ribs of the trunk, behind all that, going up into the dark
const RIBS = [[[-40, 480], [26, 400], [78, 290], [118, 170], [190, 60], [310, -40]], [[1440, 480], [1374, 400], [1322, 290], [1282, 170], [1210, 60], [1090, -40]]];
export const ribPiece = (i) => piece(`wl:rib${i}`, i ? [1070, -30, SIZE.w + 20, 520] : [-20, -30, 330, 520], (P) => {
  P.detail(poly(ribbon(RIBS[i].map(([x, y]) => [x, y + 10]), () => 46, { n: 16 })), 'rgba(16,8,20,0.35)', { blur: 6 });
  woodLimb(P, RIBS[i], (u) => 40 - 10 * u, { C: DEEP, seed: 41 + i, lines: 5 });
}, { lw: 0 });

// ---------- Her timber ----------
export function plank(P, x0, y0, x1, y1, c, seed, { r = 2, w = 1.5, knots = 0.5 } = {}) {
  const b = rnd([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
  const tall = y1 - y0 > x1 - x0;
  inked(P, b, tall ? lin(x0, 0, x1, 0, [[0, c[1]], [0.25, c[0]], [0.6, c[1]], [1, c[2]]]) : lin(0, y0, 0, y1, [[0, c[0]], [0.35, c[1]], [1, c[2]]]), c[4], w);
  const n = Math.max(2, Math.round((tall ? x1 - x0 : y1 - y0) / 5));
  const len = tall ? y1 - y0 : x1 - x0;
  const m = Math.max(3, Math.round(len / 34));
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5 + (hash(seed + k) - 0.5) * 0.5) / n;
    const L = [...Array(m + 1)].map((_, j) => (tall ? [x0 + (x1 - x0) * u + (hash(seed + j * 3 + k) - 0.5) * 1.8, y0 + (len * j) / m] : [x0 + (len * j) / m, y0 + (y1 - y0) * u + (hash(seed + j * 3 + k) - 0.5) * 1.8]));
    const s = Math.floor(hash(seed * 3 + k) * m * 0.4);
    P.stroke(cr(L.slice(s, m + 1 - Math.floor(hash(seed * 5 + k) * m * 0.3)), false, 4), rgba(c[4], 0.32), 1, { clip: b });
  }
  for (let q = 0; q < Math.max(1, Math.floor(len / 150)); q++) {
    if (hash(seed * 3 + q) > knots) continue;
    const [kx, ky] = tall ? [(x0 + x1) / 2 + (hash(seed + q) - 0.5) * 5, y0 + len * (0.15 + 0.7 * hash(seed + q * 5))] : [x0 + len * (0.1 + 0.8 * hash(seed + q * 5)), (y0 + y1) / 2];
    const s = Math.min(3.6, (tall ? x1 - x0 : y1 - y0) * 0.22);
    P.detail(ell(kx, ky, tall ? s * 0.75 : s * 1.6, tall ? s * 1.6 : s * 0.75), rgba(c[3], 0.8), { clip: b, stroke: rgba(c[4], 0.4), slw: 1 });
  }
  return b;
}
const BEAMW = ['#b98560', '#916349', '#6b4638', '#4c3230', '#2c1c22'];
const peg = (P, x, y, r = 2.2) => inked(P, ell(x, y, r, r), '#d8a878', '#2c1c22', 1);
export const beamPiece = (i) => {
  const [a, b] = i ? [FRAME[1][3][0] - 4, SIZE.w + 12] : [-12, FRAME[0][3][0] + 4];
  return piece(`wl:beam${i}`, [a - 4, BEAM - 14, b + 4, BEAM + 24], (P) => {
    P.detail(poly([[a, BEAM + 5], [b, BEAM + 5], [b, BEAM + 13], [a, BEAM + 13]]), 'rgba(16,8,20,0.45)', { blur: 3 });
    plank(P, a, BEAM - 8, b, BEAM + 7, BEAMW, 12 + i * 7, { r: 2 });
    P.stroke([[a + 2, BEAM - 6.4], [b - 2, BEAM - 6.4]], 'rgba(230,220,255,0.3)', 1.4);
  }, { lw: 0 });
};
// a post from the floor up into the dark, its foot in a shoe, two braces up to the beam
export const postPiece = (i) => piece(`wl:timber${i}`, [-58, -570, 58, 4], (P) => {
  const top = BEAM - G;
  for (const s of [-1, 1]) {
    const [x0, y0, x1, y1] = [s * 7, top + 34, s * 27, top + 5];
    const l = Math.hypot(x1 - x0, y1 - y0);
    const [nx, ny] = [(-(y1 - y0) / l) * 4.4, ((x1 - x0) / l) * 4.4];
    const b = poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
    inked(P, b, lin(0, top, 0, top + 34, [[0, BEAMW[2]], [1, BEAMW[1]]]), BEAMW[4], 1.5);
    P.stroke([[x0 + nx * 0.2, y0 + ny * 0.2], [x1 + nx * 0.2, y1 + ny * 0.2]], rgba(BEAMW[4], 0.35), 1, { clip: b });
    peg(P, x0 + (x1 - x0) * 0.16, y0 + (y1 - y0) * 0.16, 1.6);
  }
  plank(P, -11, -572, 11, -6, ['#c08e68', '#9a6b4e', '#6f4a3a', '#4c3230', '#2c1c22'], 30 + i * 3, { r: 1, knots: 0.9 });
  P.stroke([[-7.6, -560], [-7.6, -12]], 'rgba(230,220,255,0.22)', 1.6);
  peg(P, -4, top, 2);
  peg(P, 4, top - 3, 2);
  inked(P, rnd([[-15, -9], [15, -9], [17, 2], [-17, 2]], 2), lin(0, -9, 0, 2, [[0, '#b98560'], [1, '#6b4638']]), '#2c1c22', 1.5);
}, { lw: 0 });
export const drawTimber = (ctx) => {
  for (const i of [0, 1]) at(ctx, beamPiece(i), 0, 0);
};
export const drawPosts = (ctx) => POSTS.forEach((x, i) => at(ctx, postPiece(i), x, G));

// the boards along the foot of the wall, a crescent cut in every fourth
export const WAIN = [126, 1282];
const PART = (WAIN[1] - WAIN[0]) / 3;
export const wainPiece = (i) => piece(`wl:wain${i}`, [WAIN[0] + PART * i - (i ? 0 : 6), RAIL - 8, WAIN[0] + PART * (i + 1) + (i === 2 ? 6 : 0), G + 2], (P) => {
  const [a, b] = [WAIN[0] + PART * i - 4, WAIN[0] + PART * (i + 1) + 4];
  const n = 48;
  const w = (WAIN[1] - WAIN[0]) / n;
  for (let k = 0; k < n; k++) {
    const x = WAIN[0] + k * w;
    if (x + w < a || x > b) continue;
    const c = [['#8d6252', '#6d4a44', '#54383a'], ['#84594c', '#654340', '#4e3438'], ['#966a56', '#744e46', '#593c3c']][Math.floor(hash(k * 3.1) * 3)];
    const r = poly([[x, RAIL], [x + w, RAIL], [x + w, G + 2], [x, G + 2]]);
    P.detail(r, lin(0, RAIL, 0, G, [[0, c[1]], [0.3, c[0]], [1, c[2]]]));
    for (const u of [0.3, 0.62]) P.stroke(cr([[x + w * u, RAIL + 4], [x + w * u + 1.4 * (hash(k + u) - 0.5), RAIL + 28], [x + w * u, G]], false, 4), 'rgba(40,22,30,0.26)', 1, { clip: r });
    P.stroke([[x, RAIL], [x, G + 2]], '#2c1c24', 1.8);
    P.stroke([[x + 1.8, RAIL + 4], [x + 1.8, G + 2]], 'rgba(226,186,160,0.28)', 1.2);
    if (k % 4 === 2) {
      const [cx, cy] = [x + w / 2, RAIL + 18];
      const m = poly(cr([[cx + 1.4, cy - 6.4], [cx - 4, cy - 4.6], [cx - 6.2, cy], [cx - 4, cy + 4.6], [cx + 1.4, cy + 6.4], [cx - 1.8, cy + 2.6], [cx - 2.6, cy], [cx - 1.8, cy - 2.6]], true, 4));
      P.detail(m, '#1c1220', { stroke: '#37232a', slw: 1.4 });
    }
  }
  P.detail(poly([[a, G - 14], [b, G - 14], [b, G + 2], [a, G + 2]]), lin(0, G - 14, 0, G + 2, [[0, 'rgba(20,10,22,0)'], [1, 'rgba(20,10,22,0.4)']]));
  // the rail along the top
  P.detail(poly([[a, RAIL + 3], [b, RAIL + 3], [b, RAIL + 10], [a, RAIL + 10]]), 'rgba(16,8,20,0.4)', { blur: 2 });
  const L = rnd([[Math.max(WAIN[0] - 4, a), RAIL - 5], [Math.min(WAIN[1] + 4, b), RAIL - 5], [Math.min(WAIN[1] + 4, b), RAIL + 4], [Math.max(WAIN[0] - 4, a), RAIL + 4]], i === 1 ? 0.1 : 2);
  inked(P, L, lin(0, RAIL - 5, 0, RAIL + 4, [[0, '#c08e70'], [0.4, '#8f6452'], [1, '#5d3f3c']]), '#2c1c22', 1.5);
  P.stroke([[a, RAIL - 3], [b, RAIL - 3]], 'rgba(236,226,255,0.35)', 1.3, { clip: L });
}, { lw: 0 });

// ---------- The floor ----------
export const floorPiece = (i) => piece(`wl:floor${i}`, [i * 700, -4, (i + 1) * 700, 76], (P) => {
  const [a, b] = [i * 700 - 4, (i + 1) * 700 + 4];
  const all = poly([[a, 0], [b, 0], [b, 76], [a, 76]]);
  P.detail(all, '#2c1a22');
  const rows = [[0, 12], [12, 26], [26, 43]];
  rows.forEach(([y0, y1], r) => {
    let x = -40 - 60 * hash(r * 3 + 1);
    let k = 0;
    while (x < SIZE.w + 10) {
      const w = 104 + 78 * hash(r * 7 + k * 2.3);
      if (x + w > a - 4 && x < b + 4) {
        const c = [['#d8a482', '#a87860', '#7c564c'], ['#c89478', '#9a6c58', '#704c46'], ['#e0ae88', '#b08066', '#845c50']][Math.floor(hash(r * 5 + k * 3.7) * 3)];
        const p = rnd([[x + 0.8, y0], [x + w - 0.8, y0], [x + w - 0.8, y1], [x + 0.8, y1]], 1.6);
        inked(P, p, lin(0, y0, 0, y1, [[0, c[r ? 1 : 0]], [0.4, c[1]], [1, c[2]]]), '#2c1a22', 1.5, { clip: all });
        for (const v of [0.35, 0.68]) {
          const s = x + 8 + 20 * hash(k + r + v);
          P.stroke(cr([[s, y0 + (y1 - y0) * v], [s + w * 0.3, y0 + (y1 - y0) * v + 1], [x + w * 0.8, y0 + (y1 - y0) * v - 0.6]], false, 4), 'rgba(58,32,36,0.34)', 1.1, { clip: [all, p] });
        }
        for (const s of [x + 6, x + w - 6]) P.detail(ell(s, (y0 + y1) / 2, 1.5, 1.2), '#4a2e30', { clip: all });
        if (hash(k * 9 + r) < 0.3) P.detail(ell(x + w * 0.45, (y0 + y1) / 2, 5, 2.2), 'rgba(92,56,52,0.8)', { clip: all, stroke: 'rgba(58,32,36,0.5)', slw: 1 });
      }
      x += w;
      k++;
    }
  });
  P.stroke([[a, 1.2], [b, 1.2]], 'rgba(244,232,255,0.5)', 1.8, { clip: all });
  // under the boards: the joists' ends, and the dark of the trunk below
  P.detail(poly([[a, 43], [b, 43], [b, 76], [a, 76]]), lin(0, 43, 0, 76, [[0, '#1c1220'], [1, '#33222c']]), { clip: all });
  for (let k = 0; k < 11; k++) {
    const x = 46 + k * 132 + 34 * (hash(k * 3.7) - 0.5);
    const w = 12 + 5 * hash(k * 5.1);
    if (x < a - 30 || x > b + 30) continue;
    inked(P, rnd([[x - w, 43], [x + w, 43], [x + w, 62], [x - w, 62]], 2.4), lin(0, 43, 0, 62, [[0, '#5c3e3c'], [1, '#8a6050']]), '#22141c', 1.6, { clip: all });
    for (const r of [7.4, 4.4]) P.detail(ell(x, 53.4, r * 1.15, r * 0.86), 'rgba(0,0,0,0)', { clip: all, stroke: 'rgba(50,28,32,0.6)', slw: 1.2 });
  }
  P.detail(poly([[a, 43], [b, 43], [b, 52], [a, 52]]), lin(0, 43, 0, 52, [[0, 'rgba(16,8,20,0.7)'], [1, 'rgba(16,8,20,0)']]), { clip: all });
}, { lw: 0 });

// ---------- The beam of light ----------
export const shaftPiece = (v, c) => piece(`wl:shaft${v}`, [KX - 290, KY - 20, KX + 360, G + 24], (P) => {
  for (const [k, a] of [[1, 0.3], [0.66, 0.34], [0.36, 0.4]]) P.detail(poly([[KX - 74 * k, KY], [KX + 80 * k, KY], [KX + 40 + 210 * k, G + 4], [KX + 10 - 200 * k, G + 4]]), lin(0, KY, 0, G + 4, [[0, rgba(c, 0)], [0.28, rgba(c, a)], [0.7, rgba(c, a * 0.6)], [1, rgba(c, a * 0.12)]]), { blur: 12 });
}, { lw: 0 });

// ---------- The doors' frames ----------
export const arch = (hw, h, foot = 0, n = 22) => {
  const o = [[-hw, foot]];
  for (let i = 0; i <= n; i++) o.push([-Math.cos((i / n) * Math.PI) * hw, -(h - hw) - Math.sin((i / n) * Math.PI) * hw]);
  return [...o, [hw, foot]];
};
// an arch of two strands of root, plaited up over a doorway
export const archPiece = (id, D) => piece(`wl:arch${id}`, [-D.hw - 40, -D.h - 40, D.hw + 40, 8], (P) => {
  const A = arch(D.hw + 12, D.h + 12, 6);
  const a = A[1][1];
  const leg = (x) => [0, 0.25, 0.5, 0.75].map((u) => [x, 6 + (a - 6) * u]);
  const L = [...leg(A[0][0]), ...A.slice(1, -1), ...leg(A[A.length - 1][0]).reverse()];
  P.detail(poly(ribbon(L, () => 36, { n: 1 })), 'rgba(16,8,20,0.45)', { blur: 6 });
  for (const s of [1, -1]) {
    const T = L.map(([x, y], i) => {
      const c = Math.min(0, y + D.h - D.hw);
      const l = Math.hypot(x, c) || 1;
      const h = s * 5.6 * Math.cos(i * 0.42 + (id === 'W' ? 0.6 : 0));
      return [x + (x / l) * h, y + (c / l) * h];
    });
    woodLimb(P, T.filter((_, i) => i % 2 === 0 || i === T.length - 1), (u) => 12 + 7 * (Math.abs(u - 0.5) * 2) ** 3, { C: ['#c69a78', '#946a54', '#6b4a42', '#4c3434', '#281a22'], seed: 31 + s, lines: 3 });
  }
  mossCap(P, L, () => 15, 0.42, 0.62, 8, 8, 6);
}, { lw: 0 });
