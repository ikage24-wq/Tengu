// What you stand on in the Sky Garden: the islands of cloud with the garden's turf still on, the little tufts between them,
// the cloud floor, the bottle's slope of earth and its pond, and what the garden climbed out on. Each is painted once, from
// the layout; nothing here knows where it stands but the long ones, cut in stretches that run on into each other.
import { fringe } from '../farkit.js';
import { DEEP, GLASS, POND, glassY, lineY } from './layout.js';
import { pc, poly, ell, lin, rad, rgba, mixHex, cr, ribbon, rnd, soft, bar, limb, leafAt, cloudHeap, clamp, lerp, CLOUD, CLINE, GREEN, LEAFY, EARTH, TWIG, CLAY, TAU } from './paint.js';

// ---------- turf ----------
// a strip of turf from x0 to x1 along y(x): its fringe hanging, its top lit, tufts of blades standing up from it
function turf(P, x0, x1, y, seed, { deep = 9, tones = GREEN, blades = 24, end = 4 } = {}) {
  const at = typeof y === 'function' ? y : () => y;
  const top = [];
  for (let x = x0; x < x1; x += 12) top.push([x, at(x) - 0.6 - 0.7 * rnd(seed + Math.round(x / 12))]);
  top.push([x1, at(x1) - 0.6]);
  // (each end a round lip rolling over the edge, the fringe starting in from it)
  const lip = (x, s) => Array.from({ length: 7 }, (_, i) => [x + s * end * Math.cos(-1.4 + i * 0.5), at(x) + 4 + 4.4 * Math.sin(-1.4 + i * 0.5)]);
  const pts = [...lip(x0, -1).reverse(), ...top, ...lip(x1, 1), ...fringe(x1 - 3, x0 + 3, (x) => at(clamp(x, x0, x1)) + 5, deep, seed).filter(([x]) => x > x0 + 2)];
  const p = poly(pts);
  const follow = (a, b) => poly([...top.map(([x, v]) => [x, v + a]), ...top.map(([x, v]) => [x, v + b]).reverse()]);
  P.add(p, tones[2], true, { lw: 1.7 });
  P.detail(follow(-2, 6), tones[1], { clip: p });
  P.detail(follow(-2, 2.4), tones[0], { clip: p });
  P.detail(follow(9, 18), rgba(tones[3], 0.5), { clip: p, blur: 1.4 });
  for (let x = x0 + 8, k = 0; x < x1 - 6; k++) {
    const h = 4 + 5 * rnd(seed * 3 + k);
    const n = 2 + Math.floor(rnd(seed + k * 7) * 2);
    for (let i = 0; i < n; i++) {
      const bx = x + i * 2.2;
      const lean = (i - (n - 1) / 2) * 2 + 1.4 * (rnd(seed + k * 5 + i) - 0.4);
      P.detail(limb([[bx, at(bx) + 1], [bx + lean * 0.4, at(bx) - h * 0.5], [bx + lean, at(bx) - h]], 1.7, 0.3), i % 2 ? tones[1] : tones[2]);
    }
    x += blades * (0.6 + 0.9 * rnd(seed * 5 + k));
  }
  return p;
}

// ---------- the islands ----------
export const STARTURF = ['#d8f3cf', '#9fd6b4', '#71b3a6', '#568f98', '#4a7590'];
const STARCLOUD = ['#fdfbff', '#ecebfd', '#d3d3f6', '#b6b6ec', '#9b9ade'];
export function islePiece(f) {
  const w = f.x1 - f.x0;
  const deep = f.star ? DEEP.star : f.small ? DEEP.small : DEEP.isle;
  const seed = f.x0 * 0.37 + f.y;
  return pc(`isle:${f.x0}:${f.y}:${w}:${f.hole ?? 0}:${f.star ? 1 : 0}`, [-22, -14, w + 22, deep + 22], (P) => {
    const belly = (x) => deep * (0.3 + 0.7 * Math.sin(Math.PI * clamp(x / w, 0.02, 0.98)) ** 0.5) * (0.78 + 0.3 * Math.sin(x / 37 + seed) * Math.sin(x / 83 + seed * 2));
    const puffs = [];
    for (let x = -3, k = 0; x < w + 4; k++) {
      const end = x < 8 || x > w - 16;
      const r = end ? 9 + 3 * rnd(seed + k) : 10 + 8 * rnd(seed + k * 3.3) + (k % 3 === 0 ? 4 : 0);
      puffs.push([clamp(x, 3, w - 3), Math.max(end ? 13 : 9, belly(x) - r * 0.72), r]);
      x += r * 1.05;
    }
    for (let x = 18, k = 0; x < w - 14; k++) {
      puffs.push([x, belly(x) * 0.42, 11 + 7 * rnd(seed * 2 + k)]);
      x += 24 + 18 * rnd(seed + k * 9);
    }
    const fill = [[0, 3], [w, 3], ...Array.from({ length: 25 }, (_, i) => [w * (1 - i / 24), belly(w * (1 - i / 24)) * 0.82])];
    const tones = f.star ? STARCLOUD : CLOUD;
    const all = cloudHeap(P, puffs, fill, { tones, y0: 2, y1: deep + 6 });
    // the earth that came up with it, its shade on the cloud, its roots hanging out in front
    const low = (x) => 8 + 7 * rnd(Math.round(x / 22) + seed) * Math.sin(Math.PI * clamp(x / w, 0, 1)) ** 0.5 + 3 * Math.sin(x / 19 + seed);
    for (let x = 22, k = 0; x < w - 16; k++) {
      const l = 9 + 15 * rnd(seed + k * 4.7);
      const d = (rnd(seed + k * 2.1) - 0.5) * 12;
      P.detail(limb([[x, low(x) - 3], [x + d * 0.3, low(x) + l * 0.45], [x + d, low(x) + l]], 2.4, 0.5), k % 2 ? EARTH[1] : EARTH[2]);
      x += 46 + 50 * rnd(seed * 3 + k);
    }
    const n = Math.max(6, Math.round(w / 22));
    const soil = poly([[3, 1], [w - 3, 1], [w - 0.5, 4], [w - 3, 8], ...cr(Array.from({ length: n - 1 }, (_, i) => [w * (1 - (i + 1) / n), low(w * (1 - (i + 1) / n))]), false, 4), [3, 8], [0.5, 4]]);
    P.detail(poly([[6, 4], [w - 6, 4], ...Array.from({ length: n - 1 }, (_, i) => [w * (1 - (i + 1) / n), low(w * (1 - (i + 1) / n)) + 8])]), 'rgba(120,124,192,0.5)', { clip: all, blur: 4 });
    P.add(soil, lin(0, 2, 0, 18, [[0, EARTH[2]], [0.5, EARTH[1]], [1, EARTH[0]]]), true, { lw: 1.6 });
    turf(P, 0, w, 0, Math.round(seed), { tones: f.star ? STARTURF : GREEN });
  });
}
// the two leaves folded over the hole the bean comes up through; `side` -1 the left one
export function hatchLeafPiece() {
  return pc('hatchleaf', [-4, -8, 34, 10], (P) => leafAt(P, 0, 1, -0.04, 29, 12, GREEN.slice(0, 3)));
}

// A tuft of cloud to step on; some carry a scrap of turf.
export function tuftPiece(f) {
  const w = f.x1 - f.x0;
  const seed = f.x0 * 0.71 + f.y * 0.13;
  return pc(`tuft:${f.x0}:${f.y}:${w}`, [-12, -14, w + 12, DEEP.tuft + 14], (P) => {
    const puffs = [[5, 9, 9.4], [w - 5, 9, 9.4]];
    for (let x = 12, k = 0; x < w - 8; k++) {
      const r = 9 + 5 * rnd(seed + k * 2.7);
      puffs.push([x, 4 + DEEP.tuft * 0.72 * Math.sin((Math.PI * x) / w) ** 0.7 - r * 0.2, r]);
      x += r * 1.15;
    }
    const all = cloudHeap(P, puffs, cr([[0, 5], [4, 0.6], [w * 0.5, -0.6], [w - 4, 0.6], [w, 5], [w * 0.8, 16], [w * 0.2, 16]], true, 5), { y0: -1, y1: DEEP.tuft + 8 });
    P.detail(poly([[4, -3], [w - 4, -3], [w - 8, 3], [8, 3]]), 'rgba(255,255,252,0.9)', { clip: all, blur: 1.2 });
    if (rnd(seed * 3) > 0.45) {
      const a = w * (0.2 + 0.3 * rnd(seed));
      turf(P, a, a + w * 0.34, 0, Math.round(seed), { deep: 6, blades: 15, end: 3 });
    }
  });
}

// ---------- the cloud floor ----------
export const STRIP = 520;
export function floorPiece(L, x0) {
  const x1 = Math.min(L.WIDTH, x0 + STRIP);
  const H = L.H - L.GY + 60;
  return pc(`floor:${L.id}:${x0}`, [x0, -66, x1, H], (P) => {
    const T = L.TERRAIN.map(([x, y]) => [x, y - L.GY]);
    const body = poly([[-20, H + 10], [-20, 0], ...cliffless(T), [L.WIDTH + 20, T.at(-1)[1]], [L.WIDTH + 20, H + 10]]);
    P.add(body, lin(0, -50, 0, H, [[0, '#ffffff'], [0.3, '#ffffff'], [0.5, '#e9edfd'], [1, '#b7c3ee']]), false);
    // great slow billows, no two alike, each lit on its shoulder and lost in shade at its foot
    for (const [row, [y, step, hi]] of [[30, 118, 1], [72, 150, 0.8], [112, 176, 0.66]].entries()) {
      const puffs = [];
      for (let k = Math.floor((x0 - 190) / step); k * step < x1 + 190; k++) {
        const s = k * 4.7 + row * 41;
        const x = k * step + step * 0.7 * rnd(s);
        const q = 26 + 22 * rnd(s * 3.1);
        const Y = lineY(T, x) * 0.8 + y + 16 * (rnd(s * 5.3) - 0.5);
        puffs.push([x, Y + q * 0.5, q * 1.9, q], [x + q * (1.3 + 0.5 * rnd(s)), Y + q * 0.75, q * 1.25, q * 0.66], [x - q * (1.4 + 0.5 * rnd(s * 2)), Y + q * 0.9, q * 1.1, q * 0.5]);
      }
      const bank = new Path2D();
      for (const [x, Y, a, b] of puffs) bank.addPath(ell(x, Y, a, b));
      for (const [x, Y, a, b] of puffs) P.detail(ell(x + 8, Y - b * 0.5, a * 1.25, b * 1.1), 'rgba(150,162,224,0.16)', { clip: body, blur: 9 });
      P.detail(bank, lin(0, y - 22, 0, y + 46, [[0, `rgba(255,255,253,${hi})`], [0.35, `rgba(244,246,255,${hi * 0.75})`], [1, 'rgba(226,232,254,0)']]), { clip: body });
    }
    P.detail(poly([...T.map(([x, y]) => [x, y - 4]), ...T.map(([x, y]) => [x, y + 7]).reverse()]), 'rgba(255,255,255,0.95)', { clip: body, blur: 2 });
    // soft lumps on its edge, and what the garden dropped as it ran: crumbs of earth, a leaf
    for (let k = Math.floor((x0 - 40) / 34); k * 34 < x1 + 40; k++) {
      const x = k * 34 + 24 * rnd(k * 8.3);
      const y = lineY(T, x);
      if (Math.abs(lineY(T, x - 14) - lineY(T, x + 14)) > 1) continue;
      if (rnd(k * 1.9) > 0.35) P.detail(ell(x, y + 1, 9 + 9 * rnd(k * 4.1), 2.2 + 2 * rnd(k * 6.7)), '#ffffff');
      if (rnd(k * 7.7) > 0.72) for (let i = 0; i < 4; i++) P.detail(ell(x + i * 5 - 8 + 3 * rnd(k + i), y + 3 + 4 * rnd(k * 3 + i), 1.1 + 1.1 * rnd(k * 5 + i), 0.9 + 0.6 * rnd(k + i * 3)), i % 2 ? EARTH[0] : EARTH[1]);
      if (rnd(k * 11.3) > 0.88) leafAt(P, x + 6, y + 4, -0.3 + rnd(k), 8, 4.6, LEAFY, false);
    }
  });
}
// the ground's line with its cliff's two corners rounded
function cliffless(T) {
  const out = [];
  T.forEach(([x, y], i) => {
    const next = T[i + 1];
    const prev = T[i - 1];
    if (next && next[0] === x && next[1] !== y) out.push([x - 9, y], [x - 3, y - 3], [x - 1, y - 10]);
    else if (prev && prev[0] === x && prev[1] !== y) out.push([x, y + 9], [x + 3, y + 3], [x + 10, y]);
    else out.push([x, y]);
  });
  return out;
}
// the gap: open sky seen down through the cloud, its rim tucked over the edge all round
// a shred of cloud, pulled out long, its head the way it's going
export function wispPiece(k) {
  return pc(`wisp:${k}`, [-46, -12, 50, 12], (P) => {
    const s = [
      [[-42, 1], [-18, -3], [2, -6], [16, -9], [30, -7], [38, -1], [30, 4], [12, 5], [0, 3], [-16, 4]],
      [[-36, -2], [-12, -4], [6, -3], [18, -7], [32, -5], [36, 1], [24, 6], [6, 4], [-8, 7], [-20, 3]],
      [[-44, 3], [-26, -1], [-10, -6], [6, -5], [22, -3], [44, 0], [26, 4], [10, 7], [-6, 4], [-24, 5]],
    ][k];
    const c = poly(cr(s, true, 6));
    P.detail(c, lin(0, -8, 0, 7, [[0, '#ffffff'], [0.5, '#f7f8ff'], [1, 'rgba(226,230,252,0.5)']]), { blur: 0.7 });
  }, { lw: 0 });
}
export function gapPiece(L) {
  const w = L.GAP.x1 - L.GAP.x0;
  const s = L.GAP.y - L.GY;
  return pc(`gap:${L.id}`, [-26, -8, w + 26, 84], (P) => {
    const bowl = poly(cr([[4, s - 4], [w * 0.2, s - 5], [w * 0.5, s - 5], [w * 0.8, s - 5], [w - 4, s - 4], [w - 14, s + 16], [w * 0.72, s + 27], [w * 0.4, s + 28], [16, s + 15]], true, 6));
    P.add(bowl, lin(0, s - 6, 0, s + 28, [[0, '#bfe9fb'], [0.4, '#86c9f2'], [1, '#5fa4e0']]), true, { lc: '#8ab4e4', lw: 1.4 });
    P.detail(ell(w * 0.62, s + 16, 30, 6), 'rgba(255,255,255,0.4)', { clip: bowl, blur: 2 });
    P.detail(ell(w * 0.3, s + 9, 20, 4), 'rgba(255,255,255,0.45)', { clip: bowl, blur: 1.6 });
    const rim = [];
    for (const [u, d, r] of [[0.02, 6, 13], [0.12, 22, 15], [0.27, 31, 12], [0.4, 37, 17], [0.56, 35, 12], [0.7, 33, 16], [0.84, 25, 13], [0.95, 14, 15]]) rim.push([w * u, s + d, r]);
    cloudHeap(P, rim, null, { dark: 0.14, warm: 0, line: false, tones: ['#ffffff', '#fbfbff', '#eef1fd', '#dfe6fb', '#a7b1e4'] });
  });
}

// ---------- the bottle's garden ----------
export const SLOPE = 300;
// where it's still grass: by the pond it left, and the way it trampled out through the neck
export const grassy = (L) => {
  const p = L.GARDEN.pts;
  return [[p[0][0], lerp(p[1][0], p[2][0], 0.8)], [lerp(p[7][0], p[8][0], 0.15), p.at(-1)[0] + 3]];
};
export function slopePiece(L, k) {
  const G = L.GARDEN;
  const B = L.BOTTLE;
  const x0 = G.x0 + k * SLOPE;
  const x1 = Math.min(G.x1 + 4, x0 + SLOPE);
  if (x0 >= G.x1) return null;
  const top = (x) => lineY(G.pts, x);
  // (its left end runs down the leaning base)
  const [cx, cy] = B.at(GLASS, -(B.r - GLASS));
  const low = (x) => Math.max(top(x), x < cx ? cy - ((cx - x) * B.c) / B.k : glassY(B, x, -1, GLASS));
  const ys = [x0, (x0 + x1) / 2, x1];
  const y0 = Math.min(...ys.map(top)) - 16;
  const y1 = Math.max(...Array.from({ length: 9 }, (_, i) => low(x0 + ((x1 - x0) * i) / 8))) + 6;
  return pc(`slope:${L.id}:${k}`, [x0, y0, x1, y1], (P) => {
    const xs = [];
    for (let x = Math.floor((x0 - 24) / 10) * 10; x <= x1 + 24; x += 10) xs.push(clamp(x, G.x0 - 4, G.x1 + 3));
    for (const [x] of G.pts) if (x > x0 - 24 && x < x1 + 24) xs.push(x);
    xs.sort((a, b) => a - b);
    const strip = (f, g) => poly([...xs.map((x) => [x, f(x)]), ...[...xs].reverse().map((x) => [x, g(x)])]);
    const soil = strip(top, low);
    P.add(soil, EARTH[1], true, { lw: 1.7 });
    // darker the deeper under its own top it lies
    for (const [d, a] of [[16, 0.22], [34, 0.22], [62, 0.2], [104, 0.18]]) P.detail(strip((x) => top(x) + d + 4 * Math.sin(x / 41 + d), low), rgba(EARTH[3], a), { clip: soil, blur: 3 });
    P.detail(strip((x) => top(x) - 1, (x) => top(x) + 5), rgba(EARTH[0], 0.9), { clip: soil, blur: 1 });
    // what's in it: stones settled on the glass, a few lost halfway
    P.detail(strip((x) => low(x) - 15 - 5 * Math.sin(x / 37) - 3 * Math.sin(x / 13), low), 'rgba(196,176,190,0.55)', { clip: soil, blur: 1.4 });
    const r0 = Math.floor((x0 - 20) / 13);
    for (let i = r0; i * 13 < x1 + 20; i++) {
      const x = i * 13 + 9 * rnd(i * 3.1);
      const r = 2.4 + 6.4 * rnd(i * 2.9) ** 2;
      const y = low(x) - r * 0.8 - 9 * rnd(i * 5.3) ** 2;
      if (rnd(i * 8.7) > 0.34 && y - r > top(x) + 8) P.detail(ell(x, y, r * 1.25, r, 0.2), lin(0, y - r, 0, y + r, [[0, '#e9e2ee'], [1, mixHex('#a99cc0', '#c3b4cc', rnd(i))]]), { clip: soil });
      const y2 = top(x) + 18 + 60 * rnd(i * 7.9);
      if (rnd(i * 13.7) > 0.8 && y2 < low(x) - 22) P.detail(soft([[x - 7, y2], [x - 2, y2 - 5], [x + 6, y2 - 3], [x + 7, y2 + 3], [x - 1, y2 + 5]], 4), lin(0, y2 - 5, 0, y2 + 5, [[0, '#d9c8cc'], [1, '#a48c98']]), { clip: soil });
      if (rnd(i * 4.3) > 0.55) P.detail(ell(x + 4, top(x) + 10 + 34 * rnd(i * 9.1), 1.8, 1.2), rgba(EARTH[0], 0.7), { clip: soil });
    }
    // turf where it left any; bare earth where it dug itself out, still in clods
    for (const [a, b] of grassy(L)) if (b > x0 - 20 && a < x1 + 20) turf(P, a, b, top, Math.round(a), { blades: 21 });
    const [[, a], [b]] = grassy(L);
    for (let i = Math.floor((x0 - 20) / 17); i * 17 < x1 + 20; i++) {
      const x = i * 17 + 9 * rnd(i * 6.1);
      if (x < a + 6 || x > b - 8 || rnd(i * 2.7) < 0.55) continue;
      const r = 1.2 + 2.6 * rnd(i * 3.3) ** 3;
      P.detail(ell(x, top(x) + 0.4, r * 1.7, r), lin(0, top(x) - r, 0, top(x) + r, [[0, EARTH[0]], [1, EARTH[1]]]));
    }
  });
}
// the pond in its lowest corner
export function pondPiece(L) {
  const w = L.GARDEN.p1 - L.GARDEN.p0;
  return pc(`pond:${L.id}`, [-14, -16, w + 14, POND.deep + 12], (P) => {
    const bowl = poly(cr([[0, POND.back], [w * 0.5, POND.back - 2], [w, POND.back], [w - 4, 6], [w * 0.82, POND.deep * 0.75], [w * 0.5, POND.deep], [w * 0.18, POND.deep * 0.78], [4, 7]], true, 7));
    P.add(bowl, lin(0, POND.back, 0, POND.deep, [[0, '#c5f2ee'], [0.3, '#86d6da'], [1, '#4d9fb8']]), true, { lw: 1.8 });
    P.detail(ell(w * 0.4, POND.back + 1, w * 0.34, 2.4), 'rgba(255,255,255,0.55)', { clip: bowl, blur: 1 });
    // (what's settled on its bottom: one big stone, two leaning on it, and one that rolled off)
    for (const [u, d, rx, ry, k] of [[0.46, 0.9, 11, 6.4, 0.2], [0.55, 0.95, 7, 4, 0.7], [0.385, 0.96, 5, 3, 0.9], [0.73, 0.84, 6.4, 3.6, 0.4]]) P.detail(ell(w * u, POND.deep * d, rx, ry), lin(0, POND.deep * d - ry, 0, POND.deep * d + ry, [[0, mixHex('#a5cdd6', '#86b4c6', k)], [1, '#5f90ab']]), { clip: bowl });
    for (const [x, h, k] of [[10, 15, 0], [16, 22, 1], [w - 16, 19, 1]]) P.detail(limb([[x, POND.deep * 0.5], [x + (k ? 3 : -3), 8], [x + (k ? 5 : -5), POND.deep * 0.5 - h]], 2.4, 0.5), k ? GREEN[2] : GREEN[3], { clip: bowl });
  });
}
export function padPiece(flower = false) {
  return pc(`pad:${flower ? 1 : 0}`, [-16, -14, 16, 7], (P) => {
    const pad = poly([[1, 0.4], ...Array.from({ length: 22 }, (_, i) => [Math.cos(0.5 + (i / 21) * (TAU - 0.7)) * 13, Math.sin(0.5 + (i / 21) * (TAU - 0.7)) * 4])]);
    P.add(pad, lin(-8, -4, 8, 5, [[0, GREEN[0]], [0.5, GREEN[1]], [1, GREEN[2]]]), true, { lw: 1.6 });
    for (const a of [2, 2.9, 3.8, 4.8]) P.stroke([[1, 0], [Math.cos(a) * 11, Math.sin(a) * 3.4]], rgba(GREEN[3], 0.4), 0.6);
    if (flower) for (const [a, l] of [[-2.7, 8], [-0.4, 8], [-2.2, 10], [-0.95, 10], [-1.57, 11]]) leafAt(P, -2, -1.4, a, l, 5.4, ['#fff4f8', '#ffc9dc', '#f094b8']);
  });
}

// ---------- what it climbed ----------
// the bridge of plant stakes, tied with twine
export function twigsPiece(f) {
  const w = f.x1 - f.x0;
  return pc(`twigs:${w}`, [-12, -10, w + 12, 26], (P) => {
    for (const x of [w * 0.12, w * 0.42, w * 0.72, w * 0.94]) P.add(limb([[x - 6, 20], [x, 6], [x + 7, -6]], 4, 3.4), lin(x - 3, 0, x + 4, 0, [[0, TWIG[0]], [1, TWIG[2]]]), true, { lw: 1.6 });
    for (const [a, b, y, c] of [[-7, w * 0.56, 8.6, 0], [w * 0.4, w + 7, 8.2, 1], [-4, w * 0.63, 3.4, 1], [w * 0.36, w + 5, 3, 0]]) {
      const line = [[a, y], [(a + b) / 2, y + 0.8], [b, y - 0.4]];
      P.add(poly(ribbon(line, () => 5.6, { n: 8 })), lin(0, y - 3, 0, y + 3, [[0, TWIG[0]], [0.5, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.6 });
      P.stroke([[a + 6, y - 1.1], [(a + b) / 2, y - 0.4], [b - 6, y - 1.4]], 'rgba(255,248,226,0.6)', 0.8);
      for (let i = 0; i < 4; i++) P.detail(ell(a + (b - a) * (0.15 + 0.23 * i + 0.06 * c), y + 0.6, 2, 0.9), rgba(TWIG[2], 0.55));
    }
    for (const x of [w * 0.11, w * 0.42, w * 0.72, w * 0.93]) {
      for (const d of [-2.6, 0, 2.6]) P.add(limb([[x + d - 1, -0.6], [x + d, 6], [x + d + 1, 12.6]], 2, 2), '#f4e6c4', true, { lw: 1.2 });
      P.detail(limb([[x + 3, 11], [x + 6, 15], [x + 4, 20]], 1.6, 0.6), '#e6d2aa');
    }
  });
}
// one of its own great leaves, held out flat for a floor, its stalk going off down behind the slope
export function bigLeafPiece(f) {
  const w = f.x1 - f.x0;
  return pc(`bigleaf:${w}`, [-16, -10, w + 18, 34], (P) => {
    const under = poly(cr([[-6, 4], [w * 0.2, 12], [w * 0.5, 20], [w * 0.8, 15], [w + 10, 4], [w * 0.5, 5]], true, 7));
    P.add(under, lin(0, 2, 0, 22, [[0, GREEN[3]], [1, GREEN[4]]]), true, { lw: 1.8 });
    for (let i = 1; i < 9; i++) P.stroke([[w * (i / 9) - 8, 5], [w * (i / 9), 8 + 9 * Math.sin((Math.PI * i) / 9)]], rgba(GREEN[1], 0.4), 1);
    const face = poly(cr([[-10, 2], [w * 0.1, -1.4], [w * 0.35, -0.8], [w * 0.65, -0.8], [w * 0.9, -1.2], [w + 13, 3], [w * 0.88, 6.4], [w * 0.5, 8.6], [w * 0.1, 6.6]], true, 7));
    P.add(face, lin(0, -2, 0, 9, [[0, GREEN[0]], [0.45, GREEN[1]], [1, GREEN[2]]]), true, { lw: 1.7 });
    P.stroke([[-6, 2.6], [w * 0.5, 2.8], [w + 8, 3]], rgba(GREEN[3], 0.55), 1.1);
    P.stroke([[4, 0.6], [w * 0.5, 0.4], [w - 6, 0.8]], 'rgba(250,255,226,0.7)', 1);
  });
}
// the bottle's cork, lying in a scrap of cloud, its print worn
export function corkPiece(w) {
  return pc(`cork:${w}`, [-16, -8, w + 16, 46], (P) => {
    const body = poly(cr([[0, 3], [8, -0.8], [w * 0.5, -1.4], [w - 10, -0.4], [w - 2, 6], [w - 2, 24], [w - 10, 32], [w * 0.5, 35], [8, 34], [0, 29]], true, 6));
    P.add(body, lin(0, -1, 0, 35, [[0, '#ffe6c2'], [0.3, '#f0c79a'], [0.75, '#d19f78'], [1, '#b07f6c']]), true, { lw: 1.9 });
    for (let i = 0; i < 22; i++) P.detail(ell(6 + (w - 14) * rnd(i * 3.7), 4 + 27 * rnd(i * 5.9), 1.2 + 2 * rnd(i), 0.8 + 0.8 * rnd(i * 2)), rgba(i % 3 ? '#a87862' : '#fff0d6', 0.45), { clip: body });
    P.add(ell(w - 6, 16.4, 8, 16.4, 0.02), lin(w - 14, 0, w + 2, 30, [[0, '#ffeccb'], [1, '#dcae86']]), true, { lw: 1.6 });
    // (its print: the leaf off the label, half worn away)
    leafAt(P, w * 0.42, 24, -0.9, 19, 11, ['#a9c79a', '#8fb58c', '#7ba383'], false);
    leafAt(P, w * 0.42, 24, -2.3, 14, 9, ['#a9c79a', '#8fb58c', '#7ba383'], false);
    P.stroke([[w * 0.18, 4], [w * 0.17, 17], [w * 0.18, 31]], 'rgba(150,104,88,0.35)', 1.4);
    P.stroke([[w * 0.74, 3], [w * 0.73, 17], [w * 0.74, 32]], 'rgba(150,104,88,0.35)', 1.4);
    const nest = [];
    for (let i = 0; i < 7; i++) nest.push([(w * (i + 0.2)) / 6.4, 34 + 3 * Math.sin(i * 2), 8 + 3 * rnd(i * 5)]);
    cloudHeap(P, nest, null, { warm: 0.1 });
  });
}
// the fishing dock: a seed tray turned over, on two legs of cane
export function dockPiece(w) {
  return pc(`dock:${w}`, [-8, -6, w + 8, 40], (P) => {
    for (const x of [10, w - 12]) P.add(limb([[x, 3], [x + 0.6, 20], [x, 36]], 5, 5), lin(x - 3, 0, x + 3, 0, [[0, TWIG[0]], [1, TWIG[2]]]), true, { lw: 1.6 });
    const n = 5;
    for (let i = 0; i < n; i++) P.add(bar((w * i) / n + 0.4, 0, (w * (i + 1)) / n - 0.4, 5.6, 1.8), lin(0, 0, 0, 6, [[0, mixHex(TWIG[0], '#ffffff', 0.15 * rnd(i))], [1, TWIG[1]]]), true, { lw: 1.4 });
    P.add(bar(-2, 5, w + 2, 10), lin(0, 5, 0, 10, [[0, TWIG[1]], [1, TWIG[2]]]), true, { lw: 1.4 });
  });
}
