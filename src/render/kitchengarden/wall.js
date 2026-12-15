// The Kitchen Garden's cellar (render/kitchengarden/): earth in soft bands with old things lost in it, painted in tiles
// all off the same numbers, and the tree's great roots that hold it up, each one piece from one side of the room out
// through the other, so none of them ends in a stub.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, clamp } from '../bossart/kit.js';
import { MOSS, hash, at, woodLimb, litNormals } from '../canopydoor/paint.js';
import { SIZE, ROOTS, NICHE, SHAFT } from './layout.js';

const TILE = { w: 350, h: 310 };
const bandY = (k, x) => 96 + k * 66 + 11 * Math.sin(x / 118 + k * 1.7) + 5 * Math.sin(x / 43 + k * 3.1);
const BANDS = ['#3a2224', '#432826', '#4c2e28', '#5a382a', '#633e2c', '#704830', '#7a5034'];
// stones, kept out of the beds' way: [x, y, size, seed]
const STONES = [...Array(74)].map((_, i) => [hash(i * 3.3) * SIZE.w, 120 + hash(i * 7.1 + 2) * 420, 4 + 9 * hash(i * 5.7) ** 2, i]);
// what's been lost down here: [x, y, kind, turn]
const LOST = [[330, 440, 0, 0.4], [548, 392, 1, -0.3], [890, 408, 3, -0.6], [1002, 420, 0, 2], [1076, 440, 4, 0.2], [1226, 426, 1, 0.8], [760, 300, 3, 0.4], [612, 310, 4, 0.8], [1066, 388, 2, 0.1]];

export function lostThing(P, [x, y, k, a], clip) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const T = (pts) => pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
  const o = { clip, stroke: 'rgba(38,18,18,0.65)', slw: 1.3 };
  if (k === 0) {
    // a curled stone shell
    P.detail(ell(x, y, 11, 10, a), '#a37d62', o);
    const L = [];
    for (let i = 0; i < 40; i++) L.push([x + Math.cos(a + i * 0.3) * 9.4 * (1 - i / 44), y + Math.sin(a + i * 0.3) * 8.6 * (1 - i / 44)]);
    P.stroke(L, 'rgba(70,40,32,0.75)', 1.5, { clip });
  } else if (k === 1) {
    // a button
    P.detail(ell(x, y, 6.4, 6), '#7d93a4', o);
    P.detail(ell(x, y, 4.2, 3.8), 'rgba(0,0,0,0)', { clip, stroke: 'rgba(30,44,60,0.5)', slw: 1 });
    for (const [u, v] of T([[-1.4, 0], [1.4, 0]])) P.detail(ell(u, v, 0.9, 0.9), '#2e2228', { clip });
  } else if (k === 2) {
    // a spoon
    P.stroke(T([[2, 0], [17, 0]]), 'rgba(38,18,18,0.65)', 4.6, { clip });
    P.stroke(T([[2, 0], [17, 0]]), '#a9a2a4', 2.4, { clip });
    P.detail(ell(x - 3, y - 1, 6, 4.2, a), '#bdb6b6', o);
    P.detail(ell(x - 4, y - 2, 2.6, 1.2, a), 'rgba(255,255,255,0.5)', { clip });
  } else if (k === 3) {
    // an acorn somebody forgot
    P.detail(poly(cr(T([[-5, 0], [5, 0], [4, 6], [0, 9.4], [-4, 6]]), true, 4)), '#a8703e', o);
    P.detail(poly(cr(T([[-6, 1], [-5, -3], [0, -5], [5, -3], [6, 1], [0, 2]]), true, 4)), '#6e4630', o);
  } else {
    // a marble
    P.detail(ell(x, y, 5, 5), rad(x - 1.6, y - 1.8, 7, [[0, '#e8f8ff'], [0.4, '#6aaec0'], [1, '#2e5c78']]), o);
  }
}
function tilePiece(X, Y) {
  return piece(`kg:earth${X},${Y}`, [X, Y, X + TILE.w, Y + TILE.h], (P) => {
    const rect = poly([[X - 1, Y - 1], [X + TILE.w + 1, Y - 1], [X + TILE.w + 1, Y + TILE.h + 1], [X - 1, Y + TILE.h + 1]]);
    P.detail(rect, lin(0, 0, 0, 160, [[0, '#1a0f18'], [1, '#34201f']]));
    BANDS.forEach((c, k) => {
      const L = [];
      for (let x = X - 8; x <= X + TILE.w + 8; x += 8) L.push([x, bandY(k, x)]);
      P.detail(poly([...L, [X + TILE.w + 8, 640], [X - 8, 640]]), c, { clip: rect });
      P.stroke(L.map(([x, y]) => [x, y + 1.6]), 'rgba(255,206,150,0.14)', 2, { clip: rect });
      P.stroke(L.map(([x, y]) => [x, y - 1]), 'rgba(24,10,16,0.3)', 2.2, { clip: rect });
      // a finer line or two inside it
      for (const f of [20, 41]) {
        const M = L.map(([x, y]) => [x, y + f + 3 * Math.sin(x / 29 + k * 2 + f)]);
        for (let j = Math.floor(hash(k + f) * 4); j * 14 < M.length; j += 2) P.stroke(M.slice(j * 14, j * 14 + 11), 'rgba(30,12,16,0.2)', 1.5, { clip: rect });
      }
    });
    for (const [x, y, s, i] of STONES) {
      if (x < X - 20 || x > X + TILE.w + 20 || y < Y - 20 || y > Y + TILE.h + 20) continue;
      const b = poly(cr([...Array(7)].map((_, j) => {
        const a = (j / 7) * TAU + hash(i) * 3;
        const r = s * (0.82 + 0.3 * hash(i * 3 + j));
        return [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 0.86];
      }), true, 5));
      P.detail(b, lin(0, y - s, 0, y + s, [[0, i % 3 ? '#93705a' : '#86766e'], [1, i % 3 ? '#573a34' : '#4c4046']]), { clip: rect, stroke: 'rgba(34,16,18,0.6)', slw: 1.4 });
      if (s > 6) P.detail(ell(x - s * 0.3, y - s * 0.42, s * 0.5, s * 0.18, -0.2), 'rgba(255,232,200,0.28)', { clip: [rect, b] });
    }
    // hair roots, forking as they go down
    for (let i = 0; i < 26; i++) {
      const [x, y] = [hash(i * 9.1) * SIZE.w, 110 + hash(i * 4.7) * 330];
      if (x < X - 50 || x > X + TILE.w + 50 || y < Y - 90 || y > Y + TILE.h + 10) continue;
      const d = hash(i) < 0.5 ? -1 : 1;
      const L = cr([[x, y], [x + d * 7, y + 18], [x + d * 4, y + 40], [x + d * 15, y + 66]], false, 5);
      P.stroke(L, 'rgba(32,14,18,0.35)', 3, { clip: rect });
      P.stroke(L, 'rgba(176,122,84,0.5)', 1.5, { clip: rect });
      P.stroke(cr([L[7], [x - d * 5, y + 40], [x - d * 6, y + 54]], false, 4), 'rgba(176,122,84,0.4)', 1.1, { clip: rect });
    }
    for (const t of LOST) if (t[0] > X - 26 && t[0] < X + TILE.w + 26 && t[1] > Y - 26 && t[1] < Y + TILE.h + 26) lostThing(P, t, rect);
    // the dark up in the roof and round the two ends
    P.detail(rect, lin(0, 90, 0, 320, [[0, 'rgba(22,9,20,0.62)'], [1, 'rgba(22,9,20,0)']]));
    P.detail(rect, lin(0, 0, 130, 0, [[0, 'rgba(22,9,20,0.5)'], [1, 'rgba(22,9,20,0)']]));
    P.detail(rect, lin(SIZE.w, 0, SIZE.w - 150, 0, [[0, 'rgba(22,9,20,0.55)'], [1, 'rgba(22,9,20,0)']]));
  }, { lw: 0 });
}
export function drawEarth(ctx, cam, width, height) {
  for (let j = Math.max(0, Math.floor(cam.y / TILE.h)); j * TILE.h < Math.min(SIZE.h, cam.y + height); j++) for (let i = Math.max(0, Math.floor(cam.x / TILE.w)); i * TILE.w < Math.min(SIZE.w, cam.x + width); i++) at(ctx, tilePiece(i * TILE.w, j * TILE.h), 0, 0);
}

// ---------- The great roots ----------
// moss lying along a limb's upper edge and hanging a little down its face: round at both ends, its hem in soft lobes
// (`soft` over 2: closer steps and an even swell, for a moss with round ends up close)
export function mossCap(P, line, w, u0, u1, seed, deep, soft = 2) {
  const c = cr(line, false, 16);
  const N = c.length - 1;
  const nm = litNormals(c);
  const [a, b] = [Math.round(u0 * N), Math.round(u1 * N)];
  const len = c.slice(a, b).reduce((s, p, i) => s + Math.hypot(c[a + i + 1][0] - p[0], c[a + i + 1][1] - p[1]), 0);
  const step = soft > 2 ? 1 : 3;
  const n = Math.max(8, Math.round(len / step));
  const lobes = Math.max(2, Math.round(len / 17));
  const [top, hem] = [[], []];
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const f = a + (b - a) * u;
    const i = Math.min(N - 1, Math.floor(f));
    const [x, y] = [c[i][0] + (c[i + 1][0] - c[i][0]) * (f - i), c[i][1] + (c[i + 1][1] - c[i][1]) * (f - i)];
    const [nx, ny] = nm[i];
    const h = w(f / N) / 2;
    // (how far in from the nearer end, as a quarter circle: blunt as a thumb)
    const z = Math.max(0, 1 - (Math.min(u, 1 - u) * len) / (deep * 0.7));
    const e = Math.sqrt(1 - z * z);
    const up = h - 1.4 + (2.8 + 1.2 * Math.sin((k * step * 1.1) / 3 + seed) + (step > 1 ? 1.4 * hash(seed + k) : 0.7 + 0.5 * Math.sin(k * 0.83 + seed * 2))) * e;
    const q = u * lobes;
    const dn = h - 1.4 - e * deep * (0.42 + (0.35 + 0.5 * hash(seed * 3 + Math.floor(q))) * Math.sin((q % 1) * Math.PI));
    top.push([x + nx * up, y + ny * up]);
    hem.unshift([x + nx * dn, y + ny * dn]);
  }
  const m = poly(cr([...top, ...hem], true, soft));
  P.detail(poly(hem.map(([x, y]) => [x + 1, y + 3]).concat(top)), 'rgba(20,8,14,0.3)', { blur: 2 });
  P.add(m, MOSS[2], true, { lw: 1.4, lc: MOSS[4] });
  P.stroke(top.map(([x, y], k) => [(x * 2 + hem[n - k][0]) / 3, (y * 2 + hem[n - k][1]) / 3]), MOSS[1], deep * 0.55, { clip: m });
  P.stroke(top.map(([x, y]) => [x, y + 1.6]), MOSS[0], 2.2, { clip: m });
  for (let k = 6 / step; k < n - 3 / step; k += 6 / step) {
    const [x, y] = top[k];
    const [p, q] = hem[n - k];
    const v = hash(seed + k * 1.3);
    P.detail(ell(x + (p - x) * v, y + (q - y) * v, 1.7, 1.2), rgba(v < 0.5 ? MOSS[3] : MOSS[0], 0.55), { clip: m });
  }
  return m;
}
const LINES = ROOTS.map((r) => cr(r.pts, false, 16));
const wide = (r) => (u) => (r.w[0] + (r.w[1] - r.w[0]) * u) * (1 + 0.06 * Math.sin(u * 23 + r.w[0]));
// how low root i hangs at x (its underside)
export const under = (i, x) => {
  const L = LINES[i];
  let best = 0;
  // (the lower way past x, where it curls back over)
  L.forEach((p, k) => {
    if (Math.abs(p[0] - x) < 14 && (!best || p[1] > L[best][1])) best = k;
  });
  return L[best][1] + wide(ROOTS[i])(best / (L.length - 1)) / 2 - 3;
};
const TONES = [
  ['#c4935f', '#9a6842', '#734c30', '#513220', '#2c1812'],
  ['#a57a54', '#7f5639', '#5f3e2b', '#432a20', '#261512'],
  ['#8a6248', '#6c4833', '#54372a', '#3d2620', '#261514'],
];
export const rootPiece = (i) => {
  const r = ROOTS[i];
  const [xs, ys] = [0, 1].map((k) => r.pts.map((p) => p[k]));
  return piece(`kg:root${i}`, [Math.max(-20, Math.min(...xs) - 40), Math.max(-20, Math.min(...ys) - 40), Math.min(SIZE.w + 20, Math.max(...xs) + 40), Math.max(...ys) + 50], (P) => {
    const C = TONES[r.back];
    const w = wide(r);
    P.detail(poly(ribbon(r.pts.map(([x, y]) => [x + 2, y + 12]), (u) => w(u) + 4, { n: 16 })), 'rgba(18,6,14,0.4)', { blur: 6 });
    const body = woodLimb(P, r.pts, w, { C, seed: 11 + i * 5, lines: r.back === 2 ? 3 : 6 });
    if (r.back === 2) return;
    // thin ones wound about it, and moss along its back
    const c = LINES[i];
    const N = c.length - 1;
    for (const [u0, s] of [[0.14, 1], [0.44, -1], [0.66, 1]]) {
      const a = Math.round(u0 * N);
      const L = [];
      // (over its face from one edge to the other, and out of sight round the back)
      for (let k = 0; k <= 12; k++) {
        const [x, y] = c[clamp(a + k, 0, N)];
        L.push([x, y + s * (w(u0) / 2 + 9) * (1 - k / 6 + 0.1 * Math.sin((k / 6) * Math.PI))]);
      }
      P.stroke(L.map(([x, y]) => [x + 1, y + 3]), 'rgba(20,8,14,0.35)', 10, { clip: body });
      P.stroke(L, C[4], 9.4, { clip: body });
      P.stroke(L, C[1], 6.4, { clip: body });
      P.stroke(L.map(([x, y]) => [x - 0.6, y - 1.5]), rgba(C[0], 0.8), 1.6, { clip: body });
    }
    for (const [u0, u1, d] of i ? [[0.1, 0.2, 11], [0.27, 0.315, 7], [0.44, 0.555, 12]] : [[0.07, 0.15, 11], [0.27, 0.3, 7], [0.35, 0.47, 12]]) mossCap(P, r.pts, w, u0, u1, 30 + i + u0 * 50, d);
  }, { lw: 0 });
};

// ---------- The crack in the roof ----------
export const crackPiece = () => piece('kg:crack', [-72, -30, 72, 30], (P) => {
  const b = poly(cr([[-50, 2], [-34, -12], [-8, -9], [14, -15], [40, -8], [54, 4], [30, 12], [4, 9], [-22, 14]], true, 6));
  P.add(b, lin(0, -14, 0, 14, [[0, '#bfe8ff'], [1, '#fffbe0']]), true, { lw: 6, lc: '#2a1614' });
  P.detail(ell(22, -6, 15, 4.4), 'rgba(255,255,255,0.95)', { clip: b });
  P.detail(ell(8, -3, 10, 3.4), 'rgba(255,255,255,0.95)', { clip: b });
  // the grass up there, looking in over its edge
  for (const [x, h, d] of [[-40, 13, 3], [-35, 9, -2], [-30, 15, 2], [-6, 8, 3], [-1, 12, -2], [36, 10, 3], [41, 14, -2], [46, 9, 2]]) P.add(poly(cr([[x - 2, 15], [x + d * 0.4 - 1.6, 12 - h * 0.6], [x + d, 12 - h], [x + d * 0.6 + 1.4, 12 - h * 0.5], [x + 2.4, 15]], true, 4)), lin(0, 12 - h, 0, 14, [[0, '#c6ec9a'], [1, '#4e8c48']]), true, { lw: 1.2, lc: '#2b5a3a' });
}, { lw: 0 });
const shaftPath = (k) => poly([[SHAFT.x - SHAFT.w0 * k, SHAFT.y], [SHAFT.x + SHAFT.w0 * k, SHAFT.y], [SHAFT.x + SHAFT.w1 * k, 540], [SHAFT.x - SHAFT.w1 * k, 540]]);

// (soft all round, painted once for each light of her day)
export const shaftPiece = (v, c) => piece(`kg:shaft${v}`, [SHAFT.x - SHAFT.w1 - 50, SHAFT.y - 20, SHAFT.x + SHAFT.w1 + 50, 560], (P) => {
  for (const [k, a] of [[0.9, 0.3], [0.62, 0.34], [0.34, 0.4]]) P.detail(shaftPath(k), lin(0, SHAFT.y, 0, 540, [[0, rgba(c, a)], [0.55, rgba(c, a * 0.66)], [0.86, rgba(c, a * 0.26)], [1, rgba(c, 0)]]), { blur: 13 });
}, { lw: 0 });
// his sap, along the great roots' faces
export const VEINS = [0, 1].map((i) => LINES[i].filter((_, k) => k % 3 === 0).map(([x, y], k) => [x, y + 5 * Math.sin(k * 0.8 + i)]));

// ---------- Her preserves, on shelves dug into the wall ----------
export const JARS = [[-43, 4, 0, 17], [-26, 4, 1, 20], [-9, 4, 2, 16], [32, 4, 3, 19], [47, 4, 0, 15], [-49, 34, 2, 18], [-31, 34, 0, 21], [-12, 34, 3, 17], [7, 34, 1, 20], [27, 34, 2, 22], [46, 34, 1, 16]];
const FILL = [['#ffe08a', '#e0942c', '#7a4316'], ['#ff9db0', '#d2446a', '#6a1c3c'], ['#d8efa0', '#7fae4c', '#35521f'], ['#d4b8ff', '#8a62cc', '#3c2468']];
export const jarBox = ([x, y, , h]) => [x - 7, y - h, x + 7, y];
export const nichePiece = () => piece('kg:niche', [-NICHE.rx - 14, -NICHE.ry - 14, NICHE.rx + 14, NICHE.ry + 14], (P) => {
  const { rx, ry } = NICHE;
  const b = poly(cr([[-rx, ry - 8], [-rx - 1, -6], [-rx + 18, -ry + 10], [0, -ry], [rx - 18, -ry + 10], [rx + 1, -6], [rx, ry - 8], [rx - 8, ry], [-rx + 8, ry]], true, 6));
  P.add(b, rad(14, -4, 84, [[0, '#8a5434'], [0.5, '#5a3226'], [1, '#34191c']]), true, { lw: 5, lc: '#2a1416' });
  for (const y of [4, 34]) {
    P.detail(poly([[-rx - 4, y], [rx + 4, y], [rx + 4, y + 6], [-rx - 4, y + 6]]), lin(0, y, 0, y + 6, [[0, '#c48a54'], [1, '#7a4a2c']]), { clip: b, stroke: '#3a1e14', slw: 1.4 });
    P.stroke([[-rx, y + 1.4], [rx, y + 1.4]], 'rgba(255,230,180,0.5)', 1.1, { clip: b });
  }
  // (her candle, in its dish)
  P.add(ell(12, 3, 7, 1.9), '#e8b458', true, { lw: 1.1, lc: '#6a3e1c' });
  P.add(poly(cr([[9.6, 2.4], [9.4, -6], [12, -7.4], [14.6, -6], [14.4, 2.4], [12, 3.2]], true, 4)), lin(9, 0, 15, 0, [[0, '#fffdf0'], [1, '#e8d0b0']]), true, { lw: 1.1, lc: '#8a6a50' });
  for (const [x, y, k, h] of JARS) {
    const [a, c, l] = FILL[k];
    const j = poly(cr([[x - 5.6, y], [x - 6.6, y - h * 0.4], [x - 5, y - h + 5], [x + 5, y - h + 5], [x + 6.6, y - h * 0.4], [x + 5.6, y]], true, 4));
    P.add(j, lin(x - 6, 0, x + 6, 0, [[0, a], [0.5, c], [1, c]]), true, { lw: 1.2, lc: l });
    P.detail(poly(cr([[x - 3, y - h * 0.4 - 2.4], [x + 4, y - h * 0.4 - 2.4], [x + 4.4, y - h * 0.4], [x + 4, y - h * 0.4 + 2.4], [x - 3, y - h * 0.4 + 2.4], [x - 3.4, y - h * 0.4]], true, 4)), '#fff4dc', { clip: j });
    P.detail(ell(x - 4.4, y - h * 0.5, 0.8, 3), 'rgba(255,255,255,0.7)', { clip: j });
    // (a scrap of cloth tied over it)
    P.add(poly(cr([[x - 7, y - h + 7], [x - 5, y - h + 2], [x, y - h + 0.6], [x + 5, y - h + 2], [x + 7, y - h + 7], [x, y - h + 5.4]], true, 4)), k % 2 ? '#fff2d8' : '#e8776a', true, { lw: 1.1, lc: '#5a2c26' });
  }
}, { lw: 0 });
// the lip of root round it
export const nicheLipPiece = () => piece('kg:nichelip', [-NICHE.rx - 24, -NICHE.ry - 24, NICHE.rx + 24, NICHE.ry + 24], (P) => {
  const { rx, ry } = NICHE;
  const L = [[-rx - 14, ry + 8], [-rx - 6, ry - 16], [-rx - 4, -8], [-rx + 16, -ry + 5], [0, -ry - 5], [rx - 16, -ry + 5], [rx + 4, -8], [rx + 6, ry - 16], [rx + 14, ry + 8]];
  woodLimb(P, L, (u) => 11 + 3 * Math.sin(u * 9) + 6 * (Math.abs(u - 0.5) * 2) ** 6, { C: TONES[0], seed: 41, lines: 3 });
  woodLimb(P, [[-rx - 16, ry + 6], [-20, ry + 4], [rx + 16, ry + 6]], () => 9, { C: TONES[0], seed: 43, lines: 2 });
  mossCap(P, L, () => 12, 0.3, 0.55, 5, 7);
}, { lw: 0 });
