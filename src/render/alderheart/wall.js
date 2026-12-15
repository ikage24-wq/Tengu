// The Heart's walls (render/alderheart/): the old tree cut through its very middle, its years ring on ring round where
// Mother Alder sleeps, painted in tiles all off the same numbers; the great roots closing over; the knothole and the
// night in it; the moonbeam; the floor of roots grown together and worn flat.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, clamp, piece } from '../bossart/kit.js';
import { MOSS, hash, at, glow, woodLimb, litNormals } from '../canopydoor/paint.js';
import { rnd } from '../kitchengarden/pieces.js';
import { inked, arch } from '../watchloft/wall.js';
import { SIZE, HEART, KNOT, ROOTS, G } from './layout.js';

export { inked };
export const ROOT = ['#d6a274', '#a8744c', '#7a5038', '#553628', '#2e1b17'];
export const PALE = ['#f4cf9c', '#d09c66', '#9c6a44', '#6c442f', '#341e18'];
export const INK = '#341e18';

// Moss lying over a root or a ledge from u0 to u1 of its line: round lobes hanging, thinning to a soft round end each way
export function moss(P, line, w, u0, u1, seed, deep) {
  const c = cr(line, false, 16);
  const N = c.length - 1;
  const nm = litNormals(c);
  const [a, b] = [u0 * N, u1 * N];
  let len = 0;
  for (let i = Math.round(a); i < Math.round(b); i++) len += Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]);
  const n = Math.max(12, Math.round(len));
  const lobes = Math.max(2, Math.round(len / 16));
  const end = (d, r) => Math.sqrt(1 - (1 - clamp(d / r, 0, 1)) ** 2);
  const [top, hem] = [[], []];
  for (let k = 0; k <= n; k++) {
    const f = a + ((b - a) * k) / n;
    const i = Math.min(N - 1, Math.floor(f));
    const [x, y] = [c[i][0] + (c[i + 1][0] - c[i][0]) * (f - i), c[i][1] + (c[i + 1][1] - c[i][1]) * (f - i)];
    const [nx, ny] = nm[i];
    const h = w(f / N) / 2;
    const d = (Math.min(k, n - k) / n) * len;
    const up = h - 2 + (3.6 + 1.1 * Math.sin(k * 0.37 + seed) + 0.5 * Math.sin(k * 0.83 + seed * 2)) * end(d, 6);
    const q = (k / n) * lobes;
    const dn = h - 2 - deep * end(d, Math.min(len * 0.45, deep * 2.2)) * (0.4 + (0.3 + 0.45 * hash(seed * 3 + Math.floor(q))) * Math.sin((q % 1) * Math.PI));
    top.push([x + nx * up, y + ny * up]);
    hem.unshift([x + nx * dn, y + ny * dn]);
  }
  const m = poly(cr([...top, ...hem], true, 2));
  P.detail(poly(hem.map(([x, y]) => [x + 1, y + 3]).concat(top)), 'rgba(20,8,14,0.3)', { blur: 2 });
  P.add(m, MOSS[2], false, { stroke: MOSS[4], slw: 1.5 });
  P.stroke(top.map(([x, y], k) => [(x * 2 + hem[n - k][0]) / 3, (y * 2 + hem[n - k][1]) / 3]), MOSS[1], deep * 0.55, { clip: m });
  P.stroke(top.map(([x, y]) => [x, y + 1.8]), MOSS[0], 2.2, { clip: m });
  for (let k = 8; k < n - 6; k += 6) {
    const [x, y] = top[k];
    const [p, q] = hem[n - k];
    const v = 0.2 + 0.6 * hash(seed + k * 1.3);
    P.detail(ell(x + (p - x) * v, y + (q - y) * v, 1.7, 1.2), rgba(v < 0.5 ? MOSS[3] : MOSS[0], 0.55), { clip: m });
  }
  return m;
}

// ---------- The years ----------
const TILE = { w: 300, h: 230 };
const TOP = -80;
// ring r at angle a: never quite round, and parting round the knothole as real grain does
function yearAt(r, a) {
  const q = r * (1 + 0.018 * Math.sin(a * 3 + 1 + r / 160) + 0.011 * Math.sin(a * 7 + r / 90)) + 2 * Math.sin(a * 15 + r / 40);
  const [x, y] = [HEART.x + Math.cos(a) * q, HEART.y + Math.sin(a) * q * 0.92];
  const [dx, dy] = [x - KNOT.x, y - KNOT.y];
  const d = Math.hypot(dx, dy) || 1;
  const R = 50 * Math.exp(-((d / 120) ** 2));
  const k = Math.sqrt(d * d + R * R) / d;
  return [KNOT.x + dx * k, KNOT.y + dy * k];
}
const YEARS = [];
for (let r = 44, i = 0; r < 1080; i++) {
  YEARS.push(r);
  r += 17 + 27 * hash(i * 3.1) + r * 0.012;
}
const TONES = ['#c08a56', '#b67f4c', '#c99460', '#ad7746', '#bd8650'];
const round = (r) => {
  const n = Math.max(60, Math.round(r * 0.7));
  return [...Array(n + 1)].map((_, i) => yearAt(r, Math.PI * 0.8 + (i / n) * Math.PI * 1.4));
};
function tilePiece(X, Y) {
  return piece(`ah:years${X},${Y}`, [X, Y, X + TILE.w, Y + TILE.h], (P) => {
    const rect = poly([[X - 1, Y - 1], [X + TILE.w + 1, Y - 1], [X + TILE.w + 1, Y + TILE.h + 1], [X - 1, Y + TILE.h + 1]]);
    P.detail(rect, TONES[1]);
    // (how near and how far the tile is from the middle: only the rings that cross it)
    const ds = [[X, Y], [X + TILE.w, Y], [X, Y + TILE.h], [X + TILE.w, Y + TILE.h]].map(([x, y]) => Math.hypot(x - HEART.x, (y - HEART.y) / 0.92));
    const inX = HEART.x > X && HEART.x < X + TILE.w;
    const inY = HEART.y > Y && HEART.y < Y + TILE.h;
    const lo = inX && inY ? 0 : inX ? Math.min(Math.abs(Y - HEART.y), Math.abs(Y + TILE.h - HEART.y)) : inY ? Math.min(Math.abs(X - HEART.x), Math.abs(X + TILE.w - HEART.x)) : Math.min(...ds);
    const hi = Math.max(...ds);
    YEARS.forEach((r, i) => {
      if (r < lo - 130 || r > hi + 90) return;
      const L = round(r);
      const M = round(YEARS[i + 1] ?? r + 40);
      P.detail(poly([...L, ...M.slice().reverse()]), TONES[Math.floor(hash(i * 5.1) * TONES.length)], { clip: rect });
      P.stroke(L, 'rgba(84,44,24,0.5)', 2.2, { clip: rect });
      P.stroke(L.map(([x, y]) => [x + (x - HEART.x) * 0.006, y - 2]), 'rgba(255,226,166,0.3)', 1.6, { clip: rect });
      // a finer line inside a wide year, broken
      const F = round(r + ((YEARS[i + 1] ?? r + 40) - r) * 0.55);
      for (let j = Math.floor(hash(i * 2.3) * 40); j < F.length - 8; j += 52 + Math.floor(50 * hash(i * 3 + j))) P.stroke(F.slice(j, j + 30), 'rgba(96,52,28,0.22)', 1.4, { clip: rect });
    });
    // honey where she is; the dark gathering high up and toward each wall
    P.detail(rect, rad(HEART.x, HEART.y - 70, 520, [[0, 'rgba(255,222,150,0.42)'], [0.45, 'rgba(255,206,130,0.16)'], [1, 'rgba(255,206,130,0)']]));
    P.detail(rect, rad(HEART.x, HEART.y - 40, 980, [[0.2, 'rgba(58,28,22,0)'], [0.62, 'rgba(58,28,22,0.42)'], [1, 'rgba(46,22,22,0.78)']]));
    P.detail(rect, lin(0, TOP, 0, 130, [[0, 'rgba(38,18,20,0.92)'], [0.45, 'rgba(38,18,20,0.62)'], [1, 'rgba(38,18,20,0)']]));
  }, { lw: 0 });
}
export function drawYears(ctx, cam, width, height) {
  ctx.fillStyle = '#26121a';
  ctx.fillRect(cam.x, cam.y, width, Math.max(0, TOP - cam.y + 1));
  for (let y = TOP; y < G + 10; y += TILE.h) {
    if (y + TILE.h < cam.y || y > cam.y + height) continue;
    for (let i = Math.max(0, Math.floor(cam.x / TILE.w)); i * TILE.w < Math.min(SIZE.w, cam.x + width); i++) at(ctx, tilePiece(i * TILE.w, y), 0, 0);
  }
}

// ---------- The roots that close over her ----------
const rootW = (u) => 58 - 22 * u + 3 * Math.sin(u * 13);
export const rootPiece = (i) => piece(`ah:root${i}`, i ? [850, -130, SIZE.w + 40, G + 60] : [-40, -130, 800, G + 60], (P) => {
  P.detail(poly(ribbon(ROOTS[i].map(([x, y]) => [x + (i ? -6 : 6), y + 12]), (u) => rootW(u) + 8, { n: 16 })), 'rgba(40,18,16,0.5)', { blur: 8 });
  // (a second root grown along under the first, so it's no single pipe)
  const under = ROOTS[i].map(([x, y], k) => [x + (i ? -1 : 1) * (22 + 4 * Math.sin(k * 2)), y + 20 + 5 * Math.sin(k * 1.7)]);
  woodLimb(P, under, (u) => 24 - 8 * u, { C: ['#b8865e', '#8c5f42', '#664230', '#482c24', '#2a1816'], seed: 13 + i, lines: 3 });
  woodLimb(P, ROOTS[i], rootW, { C: ROOT, seed: 5 + i * 3, lines: 7 });
  moss(P, ROOTS[i], rootW, 0.34, 0.47, 4 + i, 13);
}, { lw: 0 });
// the sap going along them to her
export const VEINS = ROOTS.map((L) => cr(L, false, 16).filter((_, k) => k % 3 === 0).map(([x, y], k) => [x, y + 4 * Math.sin(k * 0.4)]).reverse());

// ---------- The knothole ----------
const { x: KX, y: KY, r: KR } = KNOT;
const STARS = [...Array(13)].map((_, i) => [KX - KR + hash(i * 3.3) * KR * 2, KY - KR + hash(i * 7.1) * KR * 1.5, 0.7 + hash(i) * 0.8, i]);
const moonPiece = () => piece('ah:moon', [-15, -15, 15, 15], (P) => {
  const b = ell(0, 0, 13, 13);
  P.detail(b, rad(-3, -4, 19, [[0, '#fffdf2'], [0.7, '#f4ecd8'], [1, '#d8d0e4']]));
  for (const [x, y, r] of [[-4, -3, 3], [4.4, 3, 2.2], [1.6, -7, 1.7], [-3.4, 6, 1.8]]) P.detail(ell(x, y, r, r * 0.92), 'rgba(196,190,224,0.8)', { clip: b });
}, { lw: 0 });
const cloudPiece = () => piece('ah:cloud', [-26, -14, 26, 8], (P) => {
  const b = new Path2D();
  const L = [[-15, 0, 5.4], [-8, -3, 7], [2, -4.4, 7.6], [11, -1, 5.8]];
  for (const [x, y, r] of L) b.addPath(ell(x, y, r, r));
  b.addPath(rnd([[-20, -1], [17, -1], [17, 5], [-20, 5]], 3));
  P.detail(b, '#7c7cbc');
  for (const [x, y, r] of L) P.detail(ell(x - 0.5, y - 1, r * 0.92, r * 0.82), lin(0, y - r, 0, y + r * 0.7, [[0, '#c4c2ee'], [1, 'rgba(124,124,188,0)']]), { clip: b });
}, { lw: 0 });
export function drawNight(ctx, time) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(KX, KY, KR + 2, KR + 1, 0, 0, TAU);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, KY - KR, 0, KY + KR);
  sky.addColorStop(0, '#18204e');
  sky.addColorStop(1, '#5658a4');
  ctx.fillStyle = sky;
  ctx.fillRect(KX - KR - 3, KY - KR - 3, KR * 2 + 6, KR * 2 + 6);
  for (const [x, y, r, i] of STARS) {
    const a = (0.5 + 0.5 * Math.sin(time * (0.9 + hash(i) * 1.6) + i)) * (0.5 + 0.5 * hash(i * 2));
    if (i % 5 === 0) glow(ctx, x, y, 6, '#fffbe8', a * 0.7);
    ctx.fillStyle = `rgba(255,252,236,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  glow(ctx, KX + 11, KY - 9, 44, '#eceaff', 0.6);
  at(ctx, moonPiece(), KX + 11, KY - 9);
  for (let i = 0; i < 2; i++) {
    ctx.globalAlpha = 0.6;
    at(ctx, cloudPiece(), KX - KR - 26 + ((time * (2.4 + i) + i * 70) % (KR * 2 + 56)), KY - 4 + i * 20, 0, 0.8 + 0.3 * i);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
const lipAt = (r, a0, a1, n, seed) => [...Array(n + 1)].map((_, i) => {
  const a = a0 + ((a1 - a0) * i) / n;
  const q = r + 1.3 * Math.sin(a * 5 + seed) + 0.8 * Math.sin(a * 9 + seed * 2);
  return [KX + Math.cos(a) * q, KY + Math.sin(a) * q * 0.97];
});
export const rimPiece = () => piece('ah:rim', [KX - 66, KY - 66, KX + 66, KY + 66], (P) => {
  const ring = poly(lipAt(KR + 24, 0, TAU, 40, 1));
  ring.addPath(ell(KX, KY, KR + 5, KR + 4));
  P.detail(ring, 'rgba(60,28,20,0.5)', { blur: 5, rule: 'evenodd' });
  const fat = (w) => (u) => w * (1 + 0.1 * Math.sin(u * 15)) * (0.75 + 0.25 * Math.sin(u * Math.PI));
  woodLimb(P, lipAt(KR + 13, Math.PI * 0.94, Math.PI * 2.06, 18, 4), fat(15), { C: ROOT, seed: 61, lines: 3 });
  woodLimb(P, lipAt(KR + 13, Math.PI * 1.06, -Math.PI * 0.06, 18, 2), fat(15), { C: ROOT, seed: 63, lines: 3 });
  woodLimb(P, lipAt(KR + 4, Math.PI * 0.9, Math.PI * 2.1, 18, 1), fat(10), { C: PALE, seed: 65, lines: 2 });
  woodLimb(P, lipAt(KR + 4, Math.PI * 1.1, -Math.PI * 0.1, 18, 3), fat(10), { C: PALE, seed: 67, lines: 2 });
  // (moss over both sides where the roots meet)
  moss(P, lipAt(KR + 12, Math.PI * 1.52, Math.PI * 2.09, 14, 4), () => 15, 0.02, 0.98, 9, 8);
  moss(P, lipAt(KR + 12, Math.PI * 0.88, Math.PI * 1.12, 8, 4), () => 15, 0.02, 0.98, 4, 8);
}, { lw: 0 });

// ---------- Her moonbeam ----------
export const shaftPiece = () => piece('ah:shaft', [KX - 220, KY - 10, KX + 220, G + 24], (P) => {
  for (const [k, a] of [[1, 0.28], [0.66, 0.32], [0.36, 0.38]]) P.detail(poly([[KX - 30 * k, KY], [KX + 30 * k, KY], [KX + 150 * k, G + 4], [KX - 150 * k, G + 4]]), lin(0, KY, 0, G + 4, [[0, 'rgba(226,228,255,0)'], [0.26, rgba('#e2e4ff', a)], [0.7, rgba('#e2e4ff', a * 0.55)], [1, rgba('#e2e4ff', a * 0.1)]]), { blur: 10 });
}, { lw: 0 });

// ---------- The floor ----------
// (long roots grown side by side, weaving a little over and under, their backs worn flat by a hundred years of feet)
const STRANDS = [[60, 34, 2], [44, 26, 1], [26, 28, 4], [8, 26, 3]];
export const floorPiece = (i) => piece(`ah:floor${i}`, [i * 750, -6, (i + 1) * 750, 96], (P) => {
  const [a, b] = [i * 750 - 4, (i + 1) * 750 + 4];
  const all = poly([[a, 0], [b, 0], [b, 96], [a, 96]]);
  P.detail(all, '#2a1816');
  for (const [y, w, seed] of STRANDS) {
    const L = [];
    for (let x = -60; x <= SIZE.w + 60; x += 30) L.push([x, y + 4.4 * Math.sin(x / 96 + seed * 1.9) + 2 * Math.sin(x / 41 + seed)]);
    const W = (x) => w + 3 * Math.sin(x / 70 + seed * 2.7);
    const up = L.map(([x, yy]) => [x, yy - W(x) / 2]);
    const dn = L.map(([x, yy]) => [x, yy + W(x) / 2]);
    const s = poly([...cr(up, false, 4), ...cr(dn.slice().reverse(), false, 4)]);
    P.detail(s, lin(0, y - w / 2, 0, y + w / 2, y > 50 ? [[0, '#8a5a3c'], [0.4, '#64402e'], [1, '#3c2420']] : [[0, '#dca670'], [0.35, '#b07a4c'], [1, '#754a32']]), { clip: all, stroke: '#2e1b17', slw: 2 });
    P.stroke(up.map(([x, yy]) => [x, yy + 3]), rgba('#ffe0a8', y > 50 ? 0.16 : 0.42), 1.8, { clip: [all, s] });
    for (const f of [0.1, 0.5]) for (let j = Math.floor(8 * hash(seed + f * 7)); j < L.length - 5; j += 7 + Math.floor(7 * hash(j + seed))) P.stroke(cr(L.slice(j, j + 5).map(([x, yy]) => [x, yy + w * (f - 0.2)]), false, 4), 'rgba(58,30,22,0.36)', 1.4, { clip: [all, s] });
  }
  // the walking edge, worn pale
  P.detail(poly([[a, 0], [b, 0], [b, 3.4], [a, 3.4]]), lin(0, 0, 0, 3.4, [[0, '#ffe2ae'], [1, '#d8a268']]));
  P.stroke([[a, 0], [b, 0]], INK, 1.8);
  // moss in the creases
  for (const [x, w, s] of [[176, 46, 3], [404, 34, 5], [694, 40, 8], [1010, 38, 2], [1300, 48, 6]]) moss(P, [[x - w / 2, 4], [x, 4.6], [x + w / 2, 4]], () => 8, 0.02, 0.98, s, 8);
}, { lw: 0 });

// ---------- A doorway: two roots plaited up over it ----------
export const archPiece = (id, D) => piece(`ah:arch${id}`, [-D.hw - 34, -D.h - 34, D.hw + 34, 8], (P) => {
  const A = arch(D.hw + 10, D.h + 10, 6);
  const a = A[1][1];
  const leg = (x) => [0, 0.25, 0.5, 0.75].map((u) => [x, 6 + (a - 6) * u]);
  const L = [...leg(A[0][0]), ...A.slice(1, -1), ...leg(A[A.length - 1][0]).reverse()];
  P.detail(poly(ribbon(L, () => 30, { n: 1 })), 'rgba(60,28,20,0.5)', { blur: 6 });
  for (const s of [1, -1]) {
    const T = L.map(([x, y], i) => {
      const c = Math.min(0, y + D.h - D.hw);
      const l = Math.hypot(x, c) || 1;
      const h = s * 4.8 * Math.cos(i * 0.42 + (id === 'W' ? 0.6 : 0));
      return [x + (x / l) * h, y + (c / l) * h];
    });
    woodLimb(P, T.filter((_, i) => i % 2 === 0 || i === T.length - 1), (u) => 11 + 6 * (Math.abs(u - 0.5) * 2) ** 3, { C: ROOT, seed: 31 + s, lines: 3 });
  }
  moss(P, L, () => 13, id === 'W' ? 0.5 : 0.36, id === 'W' ? 0.68 : 0.52, 8, 8);
}, { lw: 0 });
