// The hill Sprout Village stands on, cut open so you see down into it: cobbles on the shelves where the houses stand,
// vegetable beds up the banks between them (their greens over the grass, the rest under it), and beneath, the earth in
// its layers with roots, stones and old things in it. The cellars are cellars.js, the stream ground.js.
// Painted in strips, so no picture grows huge; its top edge is the ground you walk on (layout.js groundY).
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, clamp, OWN } from '../bossart/kit.js';
import { hash } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { COB, GRASS, PETAL, flower, tuft } from './ground.js';
import { groundY, GROUND, WIDTH, RIVER, SQUARE, CELLARS } from './layout.js';
import { vineWord, THORN } from './words.js';

export const STRIP = 280;
export const STRIPS = Math.ceil((WIDTH + 20) / STRIP);
export const DEEP = '#74505c'; // what's under everything
const ROOTC = ['#f0d4b0', '#d8ac88'];
// The shelves: [from, to], where the ground is flat (the houses stand on them, and they're paved).
export const SHELVES = GROUND.slice(1).map((b, i) => [GROUND[i], b]).filter(([a, b]) => a[1] === b[1] && b[0] - a[0] > 60 && !(a[0] > RIVER[0] - 10 && b[0] < RIVER[1] + 10)).map(([a, b]) => [a[0], b[0]]);
const onShelf = (x, m = 0) => SHELVES.some(([a, b]) => x >= a + m && x <= b - m);
const inCellar = (x, m = 0) => CELLARS.some((c) => Math.abs(x - c.x) < c.w / 2 + m);
const inRiver = (x, m = 0) => x > RIVER[0] - m && x < RIVER[1] + m;
// how far down a strip is painted: as deep as any view of it can show
const footOf = (x0, x1) => {
  let low = 0;
  for (let x = x0 - 340; x <= x1 + 340; x += 20) low = Math.max(low, groundY(clamp(x, 0, WIDTH)));
  return low + 175;
};
// the layers: how deep each begins, its colour, its paler top edge
const LAYERS = [
  [0, '#b07c64'], [26, '#d09c74'], [60, '#bc8468'], [96, '#a06c62'], [134, '#84585e'],
];
const wave = (x, k) => 3.4 * Math.sin(x / 41 + k * 2.1) + 2.2 * Math.sin(x / 17 + k * 4.4);

// ---------- What grows in the banks, and what lies under the lane ----------
// v: 0 carrot, 1 radish, 2 turnip, 3 leek, 4 onion. Its crown at (x, y): greens over it, the rest under.
function vegetable(P, x, y, v, s, seed) {
  const C = [['#ffd498', '#f8a45c', '#d07848'], ['#ffd0e0', '#f07c9c', '#c0587c'], ['#ffffff', '#f8e4f0', '#c898bc'], ['#fffff0', '#ecf4d0', '#a8c088'], ['#fff0cc', '#f0c080', '#c08858']][v];
  // the greens
  for (let k = 0; k < (v === 3 ? 3 : 4); k++) {
    const a = (k - 1.5) * 0.42 + (hash(seed + k) - 0.5) * 0.2;
    const h = (v === 3 ? 20 : 12 + 5 * hash(seed + k * 3)) * s;
    const tip = [x + Math.sin(a) * h, y - Math.cos(a) * h];
    const mid = [x + Math.sin(a * 0.5) * h * 0.55, y - h * 0.55];
    P.add(poly(ribbon(cr([[x, y + 1], mid, tip], false, 4), (u) => (v === 0 ? 1.6 + 2 * Math.abs(Math.sin(u * 9)) * u : 1.4 + 3.6 * Math.sin(u * 2.6)) * s * 0.9, { caps: true })), lin(x, y - h, x, y, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.1 });
  }
  const d = [22, 11, 14, 17, 10][v] * s;
  const w = [5, 6, 8.6, 3, 6][v] * s;
  const body = v === 0 || v === 3
    ? poly(cr([[x - w, y + 1], [x - w * 0.8, y + d * 0.4], [x - 0.6, y + d], [x + 0.6, y + d], [x + w * 0.8, y + d * 0.4], [x + w, y + 1], [x, y - 1]], true, 4))
    : poly(cr([[x - w * 0.5, y], [x - w, y + d * 0.45], [x - w * 0.4, y + d * 0.86], [x, y + d * 1.3], [x + w * 0.4, y + d * 0.86], [x + w, y + d * 0.45], [x + w * 0.5, y]], true, 4));
  P.add(body, lin(x - w, 0, x + w, 0, [[0, C[0]], [0.45, C[1]], [1, mixHex(C[1], C[2], 0.6)]]), true, { lw: 1.3 });
  if (v === 2) P.detail(poly([[x - w, y - 2], [x + w, y - 2], [x + w, y + d * 0.34], [x - w, y + d * 0.34]]), 'rgba(220,130,196,0.5)', { clip: body });
  if (v === 0) for (const q of [0.3, 0.55]) P.stroke([[x - w * 0.5, y + d * q], [x - w * 0.05, y + d * q + 0.6]], rgba(C[2], 0.7), 0.9, { clip: body });
  P.stroke([[x - w * 0.5, y + d * 0.2], [x - w * 0.42, y + d * 0.5]], rgba('#ffffff', 0.75), 1.2, { clip: body });
}
function stone(P, x, y, r, seed, clip) {
  const pts = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    const q = r * (0.82 + 0.3 * hash(seed + k));
    pts.push([x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * 0.85]);
  }
  const b = poly(cr(pts, true, 4));
  P.add(b, lin(x, y - r, x, y + r, [[0, '#f4e8ec'], [0.5, '#d0bccc'], [1, '#a890a8']]), true, { lw: 1.1, clip, lineClip: clip });
  P.band([clip, b], cr([[x - r * 0.8, y - r * 0.2], [x - r * 0.2, y - r * 0.62], [x + r * 0.5, y - r * 0.5]], false, 3), r * 0.2, 'rgba(255,255,255,0.6)', { n: 4 });
}
function oddity(P, x, y, v, clip) {
  if (v === 0) {
    // a curled shell from when the hill was sea
    P.add(ell(x, y, 9, 8), rad(x - 3, y - 3, 12, [[0, '#fff4dc'], [0.7, '#e8bc9c'], [1, '#b07c78']]), true, { lw: 1.4 });
    const sp = [];
    for (let k = 0; k <= 22; k++) sp.push([x + Math.cos(k * 0.6) * (7.4 - k * 0.32), y + Math.sin(k * 0.6) * (6.6 - k * 0.29)]);
    P.stroke(cr(sp, false, 3), '#c08c88', 1.2);
  } else if (v === 1) {
    // a cracked pot with coins in it
    const b = poly(soft([[x - 9, y - 7], [x + 8, y - 8], [x + 10, y + 2], [x + 5, y + 10], [x - 6, y + 10], [x - 11, y + 1]], 4));
    P.add(b, lin(x - 10, 0, x + 10, 0, [[0, '#f8c0a0'], [1, '#d08878']]), true, { lw: 1.4 });
    for (const [a, c] of [[-5, -8], [1, -10], [5, -7]]) P.add(ell(x + a, y + c, 3.6, 3), '#ffd860', true, { lw: 1 });
    P.stroke([[x - 2, y - 4], [x + 1, y + 1], [x - 2, y + 6]], '#b07068', 1.1);
  } else if (v === 2) {
    // a key nobody has missed yet
    // (its bow three round leaves like a clover's, a collar, two teeth; half sunk in the earth)
    const gold = lin(0, y - 9, 0, y + 10, [[0, '#fff4c4'], [0.5, '#f8d488'], [1, '#d8a070']]);
    P.detail(ell(x + 1, y + 4, 19, 6, 0.24), 'rgba(110,64,84,0.3)', { blur: 3, clip });
    P.add(poly(ribbon([[x - 5, y - 0.6], [x + 5, y + 2], [x + 16, y + 5]], () => 2.8, { n: 3 })), gold, true, { lw: 1 });
    for (const [a, l] of [[9.6, 6.4], [14.4, 7.4]]) P.add(poly(soft([[x + a - 1.4, y + a * 0.27], [x + a + 1.6, y + a * 0.27 + 0.6], [x + a + 0.2, y + a * 0.27 + l], [x + a - 2.8, y + a * 0.27 + l - 0.6]], 0.8)), gold, true, { lw: 1 });
    for (const [dx, dy] of [[-9, -6], [-14, -2], [-9.6, 3]]) {
      P.add(ell(x + dx, y + dy, 4, 4), gold, true, { lw: 1 });
      P.detail(ell(x + dx, y + dy, 1.7, 1.7), '#b87870');
    }
    P.add(ell(x - 4, y - 0.6, 2, 3.4, 0.26), gold, true, { lw: 1 });
    P.detail(ell(x - 10.4, y - 8, 1.6, 0.8, -0.5), 'rgba(255,255,255,0.9)');
  } else {
    // bulbs waiting for spring, all in a row
    for (const [k, dx] of [-13, 0, 13].entries()) {
      P.add(poly(cr([[x + dx - 5, y + 3], [x + dx - 3, y - 2], [x + dx, y - 7], [x + dx + 3, y - 2], [x + dx + 5, y + 3], [x + dx, y + 6]], true, 4)), lin(x + dx - 5, 0, x + dx + 5, 0, [[0, '#ffe0c0'], [1, '#c07868']]), true, { lw: 1.2 });
      P.stroke([[x + dx, y - 6], [x + dx + (k - 1), y - 11]], GRASS[1], 2);
      for (const q of [-2, 0, 2]) P.stroke([[x + dx + q * 0.6, y + 5], [x + dx + q * 1.4, y + 10]], '#f4dcc4', 0.9);
    }
  }
}
// where the banks' beds are: each stretch of slope
// The hill was sea once: what swam in it lies under the archers' range, and nobody up there has any idea.
const FOSSIL = 4440;
function fossil(P, x, y, clip) {
  const bone = lin(x, y - 30, x, y + 30, [[0, '#fff8ec'], [0.55, '#f8e4d4'], [1, '#d8b0ac']]);
  const o = { lw: 1.2, clip, lineClip: clip };
  // the earth pressed dark round it, so it lies in the hill and not on it
  P.detail(ell(x - 66, y + 4, 52, 27), 'rgba(110,62,88,0.34)', { clip, blur: 8 });
  P.detail(ell(x + 22, y + 4, 62, 19, 0.06), 'rgba(110,62,88,0.28)', { clip, blur: 8 });
  const spine = cr([[x - 34, y - 6], [x - 4, y - 13], [x + 32, y - 13], [x + 66, y - 4], [x + 92, y + 6]], false, 8);
  // the ribs, then the spine over them
  for (let k = 0; k < 8; k++) {
    const px = x - 26 + k * 11.4;
    const l = 30 * Math.sin(0.75 + k * 0.28);
    P.add(poly(ribbon(cr([[px, y - 11], [px + 7, y - 11 + l * 0.5], [px + 1, y - 11 + l]], false, 5), (u) => 4.2 - 2.6 * u)), bone, true, o);
  }
  P.add(poly(ribbon(spine, (u) => 7 - 3.6 * u)), bone, true, o);
  for (let k = 2; k < spine.length - 1; k += 2) P.add(ell(spine[k][0], spine[k][1], 3.6 - k * 0.05, 4.4 - k * 0.07), bone, true, o);
  for (const s of [-1, 1]) P.add(poly(cr([[x + 90, y + 5], [x + 102, y + 5 + s * 5], [x + 116, y + 4 + s * 17], [x + 104, y + 6 + s * 13]], true, 5)), bone, true, o);
  // a flipper, and the great smiling head
  P.add(poly(ribbon(cr([[x - 22, y + 8], [x - 12, y + 24], [x + 6, y + 31]], false, 5), (u) => 6 - 2 * u)), bone, true, o);
  const head = poly(cr([[x - 34, y - 14], [x - 58, y - 25], [x - 88, y - 19], [x - 110, y + 1], [x - 106, y + 10], [x - 84, y + 11], [x - 54, y + 8], [x - 34, y + 6]], true, 7));
  P.add(head, bone, true, o);
  P.add(poly(cr([[x - 108, y + 12], [x - 84, y + 15], [x - 52, y + 12], [x - 36, y + 8], [x - 44, y + 20], [x - 78, y + 25], [x - 100, y + 21]], true, 6)), bone, true, o);
  // the hollow its eye was in and the long dent down its snout
  P.add(poly(cr([[x - 66, y - 5], [x - 63, y - 12.6], [x - 56, y - 12], [x - 52.6, y - 5], [x - 58, y - 0.6]], true, 5)), rad(x - 59, y - 4, 9, [[0, '#b88888'], [1, '#946478']]), true, o);
  P.detail(poly(ribbon(cr([[x - 102, y + 1], [x - 88, y - 8], [x - 72, y - 11]], false, 5), (u) => 5 * Math.sin(Math.PI * u) + 0.3)), 'rgba(196,148,148,0.5)', { clip: head, blur: 1.4 });
  P.detail(ell(x - 46, y + 3, 13, 5), 'rgba(196,140,144,0.4)', { clip: head, blur: 3 });
  P.detail(poly(ribbon(cr([[x - 92, y - 13], [x - 66, y - 21], [x - 42, y - 14]], false, 5), (u) => 4.4 * Math.sin(Math.PI * u) + 0.2)), 'rgba(255,255,255,0.9)', { clip: head, blur: 1 });
}
const BANKS = [[696, 800], [988, 1052], [1320, 1408], [1696, 1758], [1864, 1978], [3656, 3712], [4126, 4170], [4658, 4778]];
const BEDS = BANKS.flatMap(([a, b], i) => Array.from({ length: Math.floor((b - a - 10) / 17) }, (_, k) => [a + 12 + k * 17 + 3 * hash(i * 9 + k), [0, 2, 1, 3, 4, 0, 1, 2][i], 0.85 + 0.25 * hash(i * 5 + k * 3)]));
// what lies deeper: [x, how deep, which]
const ODD = [[820, 76, 1], [1350, 80, 0], [1800, 78, 3], [2300, 74, 2], [3380, 78, 3], [3860, 76, 0]];

const along = (x0, x1, dy, step = 14) => {
  const out = [];
  for (let x = x0; x < x1; x += step) out.push([x, groundY(x) + dy]);
  out.push([x1, groundY(x1) + dy]);
  return out;
};
export function stripPiece(i) {
  const x0 = -10 + i * STRIP;
  const x1 = Math.min(x0 + STRIP, WIDTH + 12);
  const foot = footOf(x0, x1);
  let top = 1e9;
  for (let x = x0; x <= x1; x += 10) top = Math.min(top, groundY(x));
  const pc = piece(`sv:hill:${i}`, [x0 - 1, top - 30, x1 + 1, foot], (P) => {
    const [a, b] = [x0 - 24, x1 + 24];
    const land = poly([...along(a, b, 0, 8), [b, foot + 8], [a, foot + 8]]);
    P.detail(land, DEEP);
    LAYERS.forEach(([d, c], k) => {
      const edge = along(a, b, d, 7).map(([x, y]) => [x, y + (k ? wave(x, k) * 1.6 : 0)]);
      P.detail(poly([...edge, [b, foot + 8], [a, foot + 8]]), c, { clip: land, blur: k ? 4.5 : 0 });
    });
    // a paler vein through it, thick here and thin there; and darker the further down, till it's DEEP
    for (const [d, w] of [[47, 3.4], [82, 2.6]]) P.detail(poly(ribbon(along(a, b, d, 20).map(([x, y]) => [x, y + wave(x, d / 9) * 1.7]), () => w, { n: 2, caps: false })), 'rgba(255,224,180,0.3)', { clip: land, blur: 1.2 });
    for (let d = 92; d <= 168; d += 8) P.detail(poly([...along(a, b, d, 7).map(([x, y]) => [x, y + wave(x, d / 40) * 0.7]), [b, foot + 8], [a, foot + 8]]), d > 160 ? DEEP : 'rgba(96,60,84,0.1)', { clip: land, blur: d > 160 ? 5 : 2 });
    // its grain, and stones in little families: placed by where they are on the hill, not by strip
    for (let k = Math.floor(a / 13); k * 13 < b + 8; k++) {
      const x = k * 13 + 10 * hash(k * 3.1);
      const w = 3 + 6 * hash(k * 1.1);
      P.detail(ell(x, groundY(x) + 30 + hash(k * 7.7) * 128, w, w * 0.34), k % 3 ? 'rgba(255,226,184,0.2)' : 'rgba(112,68,72,0.16)', { clip: land, blur: 0.7 });
    }
    for (let k = Math.floor(a / 47) - 1; k * 47 < b + 40; k++) {
      const x = k * 47 + 30 * hash(k * 2.9);
      const d = 44 + hash(k * 5.3) * 78;
      if (inCellar(x, 34) || inRiver(x, 34) || Math.abs(x - FOSSIL) < 136 || ODD.some((o) => Math.abs(o[0] - x) < 36) || hash(k * 8.1) < 0.5) continue;
      const r = 4 + 6 * hash(k * 9.7);
      stone(P, x, groundY(x) + d, r, k, land);
      if (k % 2) stone(P, x + r * 2.1, groundY(x) + d + r * 0.5, r * 0.55, k + 500, land);
    }
    if (FOSSIL + 130 > a && FOSSIL - 130 < b) fossil(P, FOSSIL, groundY(FOSSIL) + 84, land);
    for (const [x, d, v] of ODD) if (x > a - 20 && x < b + 20) oddity(P, x, groundY(x) + d, v, land);
    // roots under the grass, finer as they go
    for (let x = Math.ceil(a / 92) * 92; x < b; x += 92) {
      const h = hash(x * 1.7);
      const rx = x + h * 24;
      if (inCellar(rx, 8) || inRiver(rx, 26) || !onShelf(rx, 8)) continue;
      const y = groundY(rx) + 24;
      const s = h > 0.5 ? 1 : -1;
      for (const [dx, l] of [[0, 26 + 22 * h], [7 * s, 16 + 12 * h], [-6 * s, 12]]) P.add(poly(ribbon(cr([[rx, y - 4], [rx + dx * 0.6 + 3 * s, y + l * 0.45], [rx + dx, y + l]], false, 4), (u) => 2.4 * (1 - u) + 0.5)), lin(0, y, 0, y + l, [[0, ROOTC[1]], [1, ROOTC[0]]]), false, { clip: land });
    }
    // the shelves' paving: two rows of round-shouldered cobbles, a kerb at each end
    for (const [s0, s1] of SHELVES) {
      if (s1 < a || s0 > b) continue;
      const pal = s0 >= SQUARE[0] - 4 && s1 <= SQUARE[1] + 4 ? { hi: '#ffffff', lt: '#fbeefc', base: '#e6d2ee', sh: '#d0bcdc', deep: '#b09cc0', gap: '#bca4c8' } : { ...COB, base: '#f8dcb8', sh: '#e8c09c', deep: '#c89878', gap: '#cca080' };
      const y = groundY(s0);
      const band = poly(soft([[s0 - 2, y - 1], [s1 + 2, y - 1], [s1 - 3, y + 26], [s0 + 3, y + 26]], 6));
      P.add(band, lin(0, y, 0, y + 26, [[0, pal.gap], [1, mixHex(pal.gap, '#a87468', 0.5)]]), true, { lw: 1.4, clip: land, lineClip: land });
      for (let row = 0; row < 2; row++) {
        const W = 23;
        for (let n = Math.floor((Math.max(a, s0) - s0) / W) - 1; s0 + n * W < Math.min(b, s1) + W; n++) {
          const j = n + row * 400 + Math.round(s0);
          const x = s0 + (n + (row % 2) * 0.5) * W + (hash(j) - 0.5) * 3;
          const w = W * (0.88 + 0.14 * hash(j * 3));
          const yy = y + 2 + row * 11.6;
          const t = hash(j * 7);
          const c = t > 0.5 ? mixHex(pal.base, pal.lt, (t - 0.5) * 1.8) : mixHex(pal.base, pal.sh, (0.5 - t) * 1.2);
          const st = poly(soft([[x, yy], [x + w, yy], [x + w - 1, yy + 10.4], [x + 1, yy + 10.4]], 4.6, 3));
          P.detail(st, lin(0, yy, 0, yy + 10.4, [[0, mixHex(c, pal.hi, 0.6)], [0.5, c], [1, mixHex(c, pal.deep, 0.5)]]), { clip: band });
          P.band([band, st], [[x + 4, yy + 1.8], [x + w - 5, yy + 1.8]], 1.5, rgba('#ffffff', 0.8), { n: 3 });
        }
      }
    }
    // the turf over it all: thin on the paving, hanging in soft tufts on the banks
    const lip = [];
    for (let i = Math.floor(a / 13) - 1; i * 13 < b + 13; i++) {
      const x = i * 13;
      const d = onShelf(x, 2) && onShelf(x + 13, 2) ? 3.6 : 8 + 8 * hash(i * 3.7) ** 1.4;
      for (const [u, v] of [[0.04, 0.5], [0.2, 0.72], [0.34, 0.5], [0.52, 1], [0.66, 0.54], [0.84, 0.76], [0.97, 0.46]]) lip.push([x + 13 * u, groundY(clamp(x + 13 * u, 0, WIDTH)) + 1.6 + d * v]);
    }
    const g = poly([...along(a, b, -2.4, 6), ...lip.reverse()]);
    P.add(g, GRASS[2], true, { lw: 1.4 });
    P.detail(poly(ribbon(along(a, b, 4.4, 12), () => 5, { n: 2, caps: false })), rgba(GRASS[3], 0.45), { clip: g, blur: 1.6 });
    P.band(g, along(a, b, 0.4, 6), 3.4, GRASS[1]);
    P.band(g, along(a, b, -1.2, 8), 1.6, rgba(GRASS[0], 0.95));
    for (let x = Math.ceil(a / 15) * 15; x < b; x += 15) {
      const h = hash(x * 2.3);
      const gx = x + h * 9;
      if (inRiver(gx, 6)) continue;
      if (h > 0.56) tuft(P, gx, groundY(gx) - 0.5, 4 + 5 * hash(x));
      if (h < 0.13) flower(P, gx, groundY(gx) - 4 - 2 * h, 1.7, ['#ffffff', PETAL[1], '#ffe27c', '#dccaff'][Math.floor(h * 23) % 4]);
    }
    for (const [x, v, s] of BEDS) if (x > a && x < b) vegetable(P, x, groundY(x) + 1.5, v, s, x);
  }, { lw: 0, out: OWN });
  pc.plant = false;
  return pc;
}

// ---------- What lies on the lane ----------
const MATC = { c: ['#ffe8b4', '#ecc084', '#c08c68'], d: ['#b498d8', '#8c70b4', '#644898'] };
export const matPiece = (dark = false) => piece(`sv:mat:${dark ? 1 : 0}`, [-22, -3, 22, 11], (P) => {
  const C = dark ? MATC.d : MATC.c;
  const m = poly(soft([[-16, 0], [16, 0], [19, 8], [-19, 8]], 2));
  P.add(m, lin(0, 0, 0, 8, [[0, C[0]], [1, C[1]]]), true, { lw: 1.3 });
  for (let k = -15; k <= 15; k += 3) P.stroke([[k, 0.8], [k * 1.14, 7.4]], rgba(C[2], 0.3), 0.8);
  if (dark) vineWord(P, 'GO!', 0, 7, 5.4, { c: THORN, thorns: true });
  else P.stroke(cr([[-9, 4], [-4, 2.4], [0, 4], [4, 2.4], [9, 4]], false, 4), rgba(C[2], 0.7), 1.2);
}, { out: OWN, lw: 1.2 });
// the children's hopscotch, chalked on the cobbles: a sun at one end, a round little Mochi at the other
export const chalkPiece = () => piece('sv:chalk', [-40, -2, 84, 26], (P) => {
  const c = (pts, col) => P.stroke(pts, col, 1.5);
  for (let k = 0; k < 6; k++) for (const j of k === 2 || k === 4 ? [-5.4, 5.4] : [0]) c([[k * 11 - 5, 8 + j], [k * 11 + 5, 8 + j], [k * 11 + 5, 17 + j], [k * 11 - 5, 17 + j], [k * 11 - 5, 8 + j]], 'rgba(255,255,255,0.9)');
  P.stroke(cr([[-25, 12], [-20, 7], [-15, 12], [-20, 17]], true, 4), 'rgba(255,150,70,0.95)', 1.6);
  for (let k = 0; k < 8; k++) c([[-20 + Math.cos(k * 0.785) * 8, 12 + Math.sin(k * 0.785) * 8], [-20 + Math.cos(k * 0.785) * 11.5, 12 + Math.sin(k * 0.785) * 11]], 'rgba(255,150,70,0.95)');
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * 6.283 - 1.57;
    P.stroke(cr([[74 + Math.cos(a) * 5, 10 + Math.sin(a) * 5 - 3], [74 + Math.cos(a) * 5 + 3, 10 + Math.sin(a) * 5], [74 + Math.cos(a) * 5, 10 + Math.sin(a) * 5 + 3], [74 + Math.cos(a) * 5 - 3, 10 + Math.sin(a) * 5]], true, 4), 'rgba(255,140,184,0.95)', 1.5);
  }
  P.stroke(cr([[74, 18], [73, 21], [74, 24]], false, 4), 'rgba(140,212,132,0.95)', 1.6);
}, { lw: 0 });
