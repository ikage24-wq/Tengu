// The trees of Mossy Woods, each part painted once: the two great ones, the one that's falling and the roots it pulled up,
// the bracket mushrooms, boughs and crowns you stand on, and the weeping willow, bent double.
import { TAU, RIM, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, INK, MOSS, BARK, LEAF, FUNG, SKIN, HAIR, LINEN, blanket, clumps, stalks, cushion, wisp, furrows, leaves, walk, smooth } from './paint.js';

const O = { out: INK, lw: 2.6 };
const barkFill = (x0, x1, C = BARK) => lin(x0, 0, x1, 0, [[0, C[3]], [0.1, C[2]], [0.28, mixHex(C[1], C[0], 0.12)], [0.5, C[2]], [0.8, C[3]], [1, C[4]]]);

// ---------- a great tree: its trunk from (0, 0) down to the floor `h` below ----------
export const trunk = (h, w0, w1, reach, seed) => piece(`sm:trunk:${h}:${seed}`, [-reach - 24, -20, reach + 24, h + 24], (P) => {
  const ys = [-16, h * 0.2, h * 0.42, h * 0.62, h * 0.78, h * 0.9, h + 18];
  const wide = (y) => { const u = clamp(y / h, 0, 1); return lerp(w0, w1, u ** 1.2) + 34 * clamp((u - 0.82) / 0.18, 0, 1) ** 2; };
  const L = ys.map((y, i) => [-wide(y) + 4 * (hash(seed + i) - 0.5), y]);
  const R = ys.map((y, i) => [wide(y) + 4 * (hash(seed + i * 2.3) - 0.5), y]);
  // roots behind, then the trunk, then roots in front
  const root = (s, x0, y0, x1, w, k) => {
    const l = [[s * x0, h + y0], [s * lerp(x0, x1, 0.4), h + y0 * 0.42], [s * lerp(x0, x1, 0.75), h + y0 * 0.1 - 3], [s * x1, h + 8]];
    const fat = (u) => w * (k > 2 ? Math.min(1, 0.12 + u * 2.6) : 1) * (1 - 0.62 * u);
    const b = P.add(poly(ribbon(l, fat, { n: 6 })), lin(0, h + y0, 0, h + 6, [[0, BARK[2]], [0.6, BARK[3]], [1, BARK[4]]]), true, { lw: 2.4, lc: INK });
    P.stroke(cr(l, false, 6).map(([x, y]) => [x - s * 1, y - w * 0.2]), rgba(BARK[0], 0.4), 2, { clip: b });
    P.stroke(cr(l, false, 6).map(([x, y]) => [x, y + w * 0.16]), rgba(BARK[4], 0.5), 2, { clip: b });
    const t = walk(cr(l, false, 6), 5).map(([x, y, , , d]) => [x, y - (w * (1 - 0.62 * clamp(d / 130, 0, 1))) / 2 + 1]).filter((p) => p[1] > h - 34);
    if (t.length > 4) blanket(P, s < 0 ? t.reverse() : t, 9, seed + k, { lw: 1.8, threads: false, up: 1.5 });
  };
  root(-1, w1 * 0.8, -64, reach, 30, 1);
  root(1, w1 * 0.8, -58, reach, 28, 2);
  const b = P.add(poly([...cr(L, false, 8), ...cr(R, false, 8).reverse()]), barkFill(-w1, w1), true, { lw: 2.8, lc: INK });
  furrows(P, b, L, R, 11, seed);
  // knots: a hole somebody's moved out of, and a scar
  for (const [kx, ky, r] of [[-w0 * 0.2, h * 0.3, 9], [w0 * 0.34, h * 0.57, 7]]) {
    P.detail(ell(kx, ky, r * 1.5, r * 2.1), rgba(BARK[4], 0.6), { clip: b }); P.stroke(cr(Array.from({ length: 12 }, (_, i) => [kx + Math.cos((i / 12) * TAU) * r * 1.5, ky + Math.sin((i / 12) * TAU) * r * 2.1]), true, 2), rgba(BARK[0], 0.35), 2, { clip: b });
    P.detail(ell(kx, ky + 1, r * 0.86, r * 1.4), BARK[5], { clip: b });
    P.detail(ell(kx, ky + r * 1.1, r * 0.8, r * 0.46), MOSS[2], { clip: b }); P.detail(ell(kx - 2, ky + r * 0.98, r * 0.46, r * 0.2), MOSS[1], { clip: b });
  }
  // moss up its weather side, thicker toward the foot
  for (let k = 0; k < 9; k++) { const y = h * (0.1 + 0.1 * k) + 20 * hash(seed + k); clumps(P, b, [-wide(y) - 4, y - 24, -wide(y) + 12 + 24 * hash(seed + k * 3) + k * 2, y + 26], 13, seed + k * 7, { r: [3.4, 7] }); }
  for (let k = 0; k < 4; k++) { const y = h * (0.66 + 0.08 * k); clumps(P, b, [wide(y) - 16, y - 14, wide(y) + 2, y + 16], 5, seed + k * 11, { r: [3, 5], a: 0.7 }); }
  root(-1, w1 * 0.3, -50, reach * 0.62, 27, 3);
  root(1, w1 * 0.36, -54, reach * 0.66, 29, 4);
  cushion(P, -reach * 0.3, h + 2, 19, 14, seed + 2);
  cushion(P, reach * 0.36, h + 2, 16, 11, seed + 3);
  stalks(P, -reach * 0.3, h - 12, 4, seed, { w: 24 });
}, O);
// Its crown: tiers of leaves, (0, 0) the middle of the deck it stands on.
export const crown = (w, h, seed, k = 0) => piece(`sm:crown:${w}:${h}:${seed}:${k}`, [-w / 2 - 70, -h - 46, w / 2 + 70, 60], (P) => {
  if (k === 0) {
    // the boughs it's all hung on
    for (const [x, y] of [[-0.34, -0.5], [0.32, -0.56], [-0.12, -0.8], [0.16, -0.84]]) { const l = [[0, 10], [x * w * 0.4, y * h * 0.5], [x * w, y * h]]; const b = P.add(poly(ribbon(l, (u) => 32 * (1 - 0.72 * u), { n: 8 })), lin(-20, 0, 20, 0, [[0, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4, lc: INK }); P.stroke(cr(l, false, 8).map(([a, c]) => [a - 4, c]), rgba(BARK[0], 0.3), 2.4, { clip: b }); }
    for (const [x, y, a, b, s] of [[-0.26, -0.7, 0.5, 0.26, 1], [0.28, -0.72, 0.5, 0.26, 2], [0, -0.82, 0.52, 0.24, 3]]) leaves(P, x * w, y * h, a * w, b * h, seed + s, { C: LEAF.map((c, i) => (i ? mixHex(c, LEAF[4], 0.22) : c)) });
  } else for (const [x, y, a, b, s] of [[-0.37, -0.46, 0.38, 0.22, 4], [0.38, -0.5, 0.38, 0.22, 5], [-0.14, -0.62, 0.42, 0.24, 6], [0.2, -0.66, 0.4, 0.22, 7]]) leaves(P, x * w, y * h, a * w, b * h, seed + s);
}, O);
// The floor of a crown: two boughs lashed side by side, moss lying thick on them. (0, 0) its left end, the moss at y 0.
export const deck = (w, trunkAt, seed) => piece(`sm:deck:${w}:${seed}`, [-34, -14, w + 34, 92], (P) => {
  // leaves peeping out underneath
  for (const [u, s, y] of [[0.06, 90, 50], [0.24, 110, 62], [0.78, 110, 60], [0.94, 90, 48]]) leaves(P, u * w, y, s, 34, seed + u * 9, { s: 0.9, C: LEAF.map((c, i) => mixHex(c, LEAF[4], i ? 0.3 : 0)) });
  for (const [y, t, k] of [[24, 24, 0], [13, 22, 1]]) {
    const l = [[-8, y - 2], [w * 0.2, y + 5], [trunkAt, y + 8], [w * 0.8, y + 5], [w + 8, y - 2]];
    const b = P.add(poly(ribbon(l, (u) => t * (0.5 + 0.7 * Math.sin(Math.PI * clamp(u, 0.04, 0.96)) ** 0.6), { n: 10 })), lin(0, 0, 0, 44, [[0, BARK[1]], [0.4, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4, lc: INK });
    for (let j = 0; j < 3; j++) P.stroke(cr(l.map(([x, c], i) => [x, c - t * 0.26 + j * t * 0.26 + 2 * hash(seed + i + j * 3 + k)]), false, 8), rgba(j ? BARK[4] : BARK[0], 0.34), 1.8, { clip: b });
  }
  const top = Array.from({ length: 15 }, (_, i) => [-4 + ((w + 8) * i) / 14, i === 0 || i === 14 ? 3 : 0]);
  blanket(P, cr(top, false, 3), 23, seed, { up: 1.6 });
}, O);
// A bough out of a trunk: (0, 0) its left end; `dir` which way it grows.
// `base`: how far in from that end the trunk's middle is, where the wood comes out of it.
export const bough = (w, dir, seed, base = 0) => piece(`sm:bough:${w}:${dir}:${seed}:${base}`, [-40, -14, w + 40, 62], (P) => {
  const f = (u) => (dir > 0 ? u : 1 - u) * w;
  const tip = f(1);
  leaves(P, tip - dir * 4, 34, 74, 34, seed, { s: 0.86 });
  leaves(P, f(0.62), 42, 60, 26, seed + 3, { s: 0.8, C: LEAF.map((c, i) => mixHex(c, LEAF[4], i ? 0.25 : 0)) });
  const r0 = f(0) + dir * base;
  const l = [[r0 - dir * 10, 22], [f(0.3), 15], [f(0.7), 11], [f(1) + dir * 6, 7]];
  const b = P.add(poly(ribbon(l, (u) => 34 * (1 - 0.86 * u ** 1.4), { n: 10 })), lin(0, 0, 0, 36, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4, lc: INK });
  for (let j = 0; j < 3; j++) P.stroke(cr(l.map(([x, y], i) => [x, y - 4 + j * 5 + 2 * hash(seed + i + j)]), false, 8), rgba(j ? BARK[4] : BARK[0], 0.36), 1.7, { clip: b });
  // (it grows out of the trunk: no join to see)
  const k0 = r0 + dir * 10;
  P.detail(ell(k0 - dir * 14, 22, 34, 24), rad(k0 - dir * 14, 22, 32, [[0, dir > 0 ? BARK[3] : BARK[2]], [0.55, rgba(dir > 0 ? BARK[3] : BARK[2], 0.92)], [1, rgba(BARK[3], 0)]]));
  for (const [y0, y1, q] of [[-8, 14, 44], [8, 20, 34], [44, 27, 40]]) { const c = cr([[r0 - dir * 24, y0 + 10], [r0 - dir * 2, (y0 + y1) / 2 + 6], [r0 + dir * q, y1]], false, 6); P.stroke(c, rgba(BARK[4], 0.45), 2); P.stroke(c.map(([x, y]) => [x, y + 1.8]), rgba(BARK[0], 0.28), 1.2); }
  blanket(P, cr(Array.from({ length: 13 }, (_, i) => [-3 + ((w + 6) * i) / 12, i === 0 || i === 12 ? 3 : 0]), false, 3), (u) => 17 - 6 * (dir > 0 ? u : 1 - u), seed, { up: 1.6 });
  stalks(P, f(0.8), 0, 3, seed, { w: 18 });
}, O);
// Bracket mushrooms, one shelf over two small ones: (0, 0) the middle of the top you stand on.
export const bracket = (w, seed) => piece(`sm:bracket:${w}:${seed}`, [-w / 2 - 14, -12, w / 2 + 14, 46], (P) => {
  const shelf = (x, y, h, d, k) => {
    // thick in the middle, wavy under its lip
    const lip = (v) => Array.from({ length: 15 }, (_, i) => { const u = i / 14; const q = Math.sin(Math.PI * clamp(u, 0.03, 0.97)) ** 0.55; return [x - h + 2 * h * u, y + d * v * q * (1 + 0.16 * Math.sin(i * 1.9 + k * 2 + seed))]; });
    const b = P.add(poly([[x - h, y], [x - h * 0.5, y - 1.2], [x, y - 0.6], [x + h * 0.5, y - 1.2], [x + h, y], ...cr(lip(1), false, 4).reverse()]), lin(0, y, 0, y + d, [[0, FUNG[3]], [0.7, FUNG[4]], [1, '#5a2c42']]), true, { lw: 2.4, lc: INK });
    // its growing edge, pale; then a band for every year, close together
    for (const [v, c, q] of [[0.1, FUNG[0], 5], [0.36, FUNG[1], 2.6], [0.52, FUNG[2], 3.4], [0.72, FUNG[3], 2.4]]) P.stroke(cr(lip(v), false, 4), c, q * Math.min(1, d / 18), { clip: b });
    for (let i = 0; i < 5; i++) P.detail(ell(x - h * 0.7 + i * h * 0.36, y + 2, 2 + 2 * hash(seed + i + k), 1), rgba(FUNG[2], 0.5), { clip: b });
  };
  const s = seed % 2 ? 1 : -1;
  shelf(s * w * 0.16, 25, w * 0.2, 9, 2);
  shelf(-s * w * 0.12, 15, w * 0.3, 12, 1);
  shelf(0, 0, w / 2, 19, 0);
  cushion(P, -s * (w / 2 - 12), 1, 8, 4, seed, { lw: 1.6 });
}, O);

// ---------- the one that's falling ----------
// Lying along x from its foot (0, 0) for `l`, its walked side up at y 0. (drawn turned: index.js)
export const leaner = (l) => piece(`sm:leaner:${l}`, [-70, -16, l + 120, 112], (P) => {
  const top = [[-40, 2], [0, 0], [l * 0.5, 0], [l, 0], [l + 90, 6]];
  const bot = [[-40, 92], [0, 84], [l * 0.3, 74], [l * 0.6, 66], [l, 56], [l + 90, 40]];
  const b = P.add(poly([...cr(top, false, 8), ...cr(bot, false, 8).reverse()]), lin(0, 0, 0, 84, [[0, BARK[1]], [0.26, BARK[2]], [0.62, BARK[3]], [1, BARK[4]]]), true, { lw: 2.8, lc: INK });
  const ln = (u) => Array.from({ length: 9 }, (_, i) => { const x = -40 + ((l + 130) * i) / 8; return [x, lerp(2, lerp(88, 44, i / 8), u) + 3 * hash(i + u * 40)]; });
  for (let k = 0; k < 8; k++) { const c = cr(ln((k + 0.7) / 8.4), false, 8); const cut = Math.floor(c.length * (0.15 + 0.7 * hash(k * 3))); for (const s of [c.slice(0, cut), c.slice(cut + 3)]) if (s.length > 1) { P.stroke(s, rgba(BARK[4], 0.46), 1.8 + 1.8 * hash(k), { clip: b }); P.stroke(s.map(([x, y]) => [x, y + 2]), rgba(BARK[0], 0.28), 1.1, { clip: b }); } }
  // broken-off branches, long healed
  for (const [u, s] of [[0.24, 1], [0.58, 0.8]]) { const x = l * u; const q = P.add(poly(ribbon([[x - 6 * s, 66], [x + 10 * s, 92], [x + 16 * s, 104]], () => 22 * s, { n: 4, caps: false })), BARK[3], true, { lw: 2.2, lc: INK }); P.add(ell(x + 16 * s, 103, 11 * s, 4.6 * s, -0.4), BARK[0], true, { lw: 2, lc: INK }); P.detail(ell(x + 16 * s, 103, 6 * s, 2.4 * s, -0.4), BARK[1]); void q; }
  blanket(P, cr([[-20, 3], [0, 0], [l * 0.25, 0], [l * 0.5, 0], [l * 0.75, 0], [l, 0], [l + 50, 5]], false, 10), (u) => 22 + 12 * Math.sin(u * 8) ** 2, 7, { up: 1.8, threads: false });
  for (const [u, n] of [[0.12, 3], [0.42, 4], [0.69, 3]]) stalks(P, l * u, 0, n, n + u * 10, { w: 22 });
}, O);
// what it pulled up: a wheel of roots standing on its edge, earth and stones still in it. (0, 0) on the floor under its middle.
export const rootplate = () => piece('sm:rootplate', [-92, -150, 70, 24], (P) => {
  const c = [4, -52];
  const root = (a, l, w, k, lc = INK) => {
    const p = [c, [c[0] + Math.cos(a) * l * 0.5, c[1] - Math.sin(a) * l * 0.5], [c[0] + Math.cos(a + 0.22 * (k % 2 ? 1 : -1)) * l, c[1] - Math.sin(a + 0.22 * (k % 2 ? 1 : -1)) * l], [c[0] + Math.cos(a + 0.5 * (k % 2 ? 1 : -1)) * l * 1.14, c[1] - Math.sin(a + 0.5 * (k % 2 ? 1 : -1)) * l * 1.14]];
    const b = P.add(poly(ribbon(p, (u) => w * (1 - 0.86 * u), { n: 7 })), mixHex(BARK[2], BARK[3], hash(k)), true, { lw: 2.2, lc });
    P.stroke(cr(p, false, 7).map(([x, y]) => [x - 1, y - 1.6]), rgba(BARK[0], 0.5), 1.6, { clip: b });
  };
  for (let k = 0; k < 11; k++) root(1.2 + k * 0.3, 70 + 20 * hash(k * 3), 15, k);
  const e = P.add(smooth([[-52, 8], [-58, -34], [-50, -80], [-18, -108], [18, -106], [40, -84], [46, -40], [42, 8]], 8), lin(0, -108, 0, 8, [[0, '#7a5254'], [0.5, '#5a3a48'], [1, '#3e2840']]), true, { lw: 2.4, lc: INK });
  for (let k = 0; k < 26; k++) P.detail(ell(-50 + 94 * hash(k), -100 + 104 * hash(k * 2.3), 5 + 6 * hash(k * 4), 4 + 3 * hash(k * 5)), rgba(k % 2 ? '#93686a' : '#35213a', 0.4), { clip: e });
  for (const [x, y, r] of [[-34, -70, 9], [-6, -88, 7], [-30, -24, 11], [22, -70, 7], [-46, -46, 6], [-8, -14, 8]]) { P.add(ell(x, y, r, r * 0.8, 0.3), '#9fb4b4', true, { lw: 1.8, lc: INK }); P.detail(ell(x - r * 0.24, y - r * 0.28, r * 0.5, r * 0.28), '#e2efe4'); }
  for (let k = 0; k < 6; k++) root(1.5 + k * 0.58, 62 + 16 * hash(k * 7), 11, k + 4);
  blanket(P, cr([[-50, -78], [-22, -108], [14, -108], [42, -86]], false, 8), 17, 3, { up: 2.4 });
}, O);
// the arm its neighbour caught it with, over its top: from the trunk (0, 0), `dx`, `dy` to where it holds
export const hug = (dx, dy) => piece(`sm:hug:${dx}:${dy}`, [Math.min(0, dx) - 46, Math.min(0, dy) - 40, Math.max(0, dx) + 40, Math.max(0, dy) + 90], (P) => {
  const l = [[14, -16], [dx * 0.42, dy - 26], [dx, dy - 10], [dx - 12, dy + 24], [dx + 2, dy + 50]];
  const b = P.add(poly(ribbon(l, (u) => 30 * (1 - 0.6 * u), { n: 9 })), lin(dx, 0, 0, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 2.5, lc: INK });
  P.stroke(cr(l, false, 9).map(([x, y]) => [x - 2, y - 4]), rgba(BARK[0], 0.45), 2.4, { clip: b });
  P.stroke(cr(l, false, 9).map(([x, y]) => [x + 2, y + 5]), rgba(BARK[4], 0.5), 2.4, { clip: b });
  // twig fingers, dug in
  for (const [a, m] of [[-0.5, 26], [0.1, 30], [0.7, 24]]) { const f = [[dx, dy + 42], [dx + Math.sin(a) * m * 0.6, dy + 42 + m * 0.5], [dx + Math.sin(a * 0.4) * m, dy + 42 + m * 0.9]]; P.add(poly(ribbon(f, (u) => 8 * (1 - 0.6 * u), { n: 5 })), BARK[2], true, { lw: 2, lc: INK }); }
  blanket(P, cr([[dx * 0.1, -24], [dx * 0.42, dy - 38], [dx * 0.86, dy - 26]], false, 8), 13, 9, { up: 2, lw: 1.8 });
}, O);

// ---------- the weeping willow ----------
// `B` the line of her back, left to right, measured from her foot (0, 0). Her trunk goes up, her back bends over, her head is down.
const under = (B) => [[B[0][0] + 16, B[0][1] + 92], [B[1][0] + 12, B[1][1] + 92], [B[2][0], B[2][1] + 94], [B[3][0] - 4, B[3][1] + 100], [B[4][0] - 12, B[4][1] + 116], [B[5][0] - 34, B[5][1] + 160]];
export const bowed = (B) => piece(`sm:bowed:${B.flat().join()}`, [B[0][0] - 90, B[2][1] - 24, 120, 26], (P) => {
  const right = [[34, B[5][1] + 44], [52, B[5][1] + 130], [50, -150], [58, -60], [84, 16]];
  const left = [[-84, 16], [-60, -60], [-52, -150]];
  // the arm she's leaning on behind, roots
  const root = (s, x1, w) => { const l = [[s * 34, -54], [s * 60, -22], [s * x1, 8]]; const b = P.add(poly(ribbon(l, (u) => w * (1 - 0.6 * u), { n: 6 })), lin(0, -50, 0, 8, [[0, SKIN[2]], [1, SKIN[4]]]), true, { lw: 2.4, lc: INK }); P.stroke(cr(l, false, 6).map(([x, y]) => [x, y - w * 0.2]), rgba(SKIN[0], 0.5), 2, { clip: b }); };
  root(-1, 104, 34); root(1, 104, 32);
  // her head, hung low
  const H = [B[0][0] - 26, B[0][1] + 84];
  const neck = P.add(poly(ribbon([[B[1][0] + 10, B[1][1] + 44], [B[0][0] + 6, B[0][1] + 46], H], (u) => 84 - 14 * u, { n: 8 })), lin(0, B[0][1], 0, B[0][1] + 130, [[0, SKIN[1]], [1, SKIN[3]]]), true, { lw: 2.8, lc: INK });
  const top = cr(B, false, 8);
  const out = poly([...top, ...cr([B[5], ...right], false, 8).slice(1), ...cr([...left, ...under(B).reverse()], false, 8)]);
  const b = P.add(out, lin(0, B[2][1], 0, 0, [[0, mixHex(SKIN[1], SKIN[0], 0.4)], [0.16, SKIN[1]], [0.34, SKIN[2]], [0.7, SKIN[2]], [1, SKIN[3]]]), true, { lw: 2.8, lc: INK });
  P.detail(poly([...cr(under(B), false, 8), [0, B[5][1] + 240], [-10, B[5][1] + 190], [B[3][0], B[3][1] + 70], [B[1][0], B[1][1] + 66]]), rgba(SKIN[4], 0.34), { clip: b, blur: 5 });
  // the grain of her, up the trunk and over her shoulders
  const A = cr([[-84, 16], [-60, -60], [-52, -150], ...under(B).reverse()], false, 6);
  const C = cr([[84, 16], [58, -60], [50, -150], [52, B[5][1] + 130], [34, B[5][1] + 44], ...[...B].reverse()], false, 6);
  const at = (l, u) => { const q = u * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(q)); return [lerp(l[i][0], l[i + 1][0], q - i), lerp(l[i][1], l[i + 1][1], q - i)]; };
  for (let k = 0; k < 9; k++) {
    const v = (k + 0.6) / 9.4;
    const c = Array.from({ length: 34 }, (_, i) => { const [p, q] = [at(A, i / 33), at(C, i / 33)]; const w = v + 0.02 * Math.sin(i * 0.8 + k * 2); return [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]; });
    const cut = 4 + Math.floor(24 * hash(k * 5.1));
    for (const s of [c.slice(0, cut), c.slice(cut + 2)]) if (s.length > 1) { P.stroke(cr(s, false, 3), rgba(SKIN[4], 0.5), 1.6 + 2.2 * hash(k), { clip: b }); P.stroke(cr(s, false, 3).map(([x, y]) => [x - 1.8, y - 1.4]), rgba(SKIN[0], 0.5), 1.2, { clip: b }); }
  }
  // where her neck goes into her shoulders: one bark, the grain running on round the bend
  const J = [B[0][0] + 8, B[0][1] + 46];
  P.detail(ell(J[0], J[1], 40, 50), rad(J[0], J[1], 46, [[0, SKIN[2]], [0.5, rgba(SKIN[2], 0.96)], [1, rgba(SKIN[2], 0)]]), { clip: neck });
  P.detail(ell(J[0] + 12, J[1], 46, 50), rad(J[0] + 12, J[1], 46, [[0, SKIN[2]], [0.5, rgba(SKIN[2], 0.96)], [1, rgba(SKIN[2], 0)]]), { clip: b });
  for (let k = 0; k < 7; k++) {
    const v = (k + 0.5) / 7;
    const c = cr([[H[0] - 30 + 52 * v, H[1] - 4], [B[0][0] - 22 + 34 * v, B[0][1] + 24 + 62 * v], [B[0][0] + 30 + 14 * v, B[0][1] + 6 + 74 * v], [B[1][0] + 8, B[1][1] + 14 + 70 * v]], false, 8);
    for (const clip of [neck, b]) { P.stroke(c, rgba(SKIN[4], 0.45), 1.6 + 1.6 * hash(k * 2.2), { clip }); P.stroke(c.map(([x, y]) => [x - 1.4, y - 1.6]), rgba(SKIN[0], 0.45), 1.2, { clip }); }
  }
  // moss over her shoulders like a shawl, and round her feet
  blanket(P, top, (u) => 17 + 16 * Math.sin(Math.PI * u) + 6 * Math.sin(u * 17), 5, { up: 1.8 });
  blanket(P, cr([[-104, 2], [-64, -22], [-40, -30], [-10, -10]], false, 8), 16, 11, { up: 2 });
  blanket(P, cr([[4, -8], [40, -28], [66, -20], [106, 2]], false, 8), 16, 13, { up: 2 });
  stalks(P, B[3][0] + 30, B[3][1] + 12, 4, 3, { w: 26 });
  clumps(P, b, [30, -190, 58, -40], 18, 8, { r: [3, 6], a: 0.8 });
}, O);
// the arm she's propped on: out from the trunk along `w`, its top at y 0; its hand holds a line at the end
export const limb = (w) => piece(`sm:limb:${w}`, [-40, -90, w + 34, 46], (P) => {
  const l = [[6, -70], [0, -20], [30, 14], [w * 0.5, 12], [w + 4, 8]];
  const b = P.add(poly(ribbon(l, (u) => 40 * (1 - 0.6 * u), { n: 9 })), lin(0, -60, 0, 34, [[0, SKIN[2]], [0.6, SKIN[2]], [1, SKIN[4]]]), true, { lw: 2.6, lc: INK });
  for (const d of [-7, 2, 8]) P.stroke(cr(l, false, 9).map(([x, y]) => [x, y + d * (1 - x / (w * 1.6))]), rgba(d < 0 ? SKIN[0] : SKIN[4], 0.5), 1.8, { clip: b });
  P.detail(ell(6, -62, 44, 46), rad(4, -62, 44, [[0, SKIN[2]], [0.6, rgba(SKIN[2], 0.95)], [1, rgba(SKIN[2], 0)]]));
  for (const [x0, x1] of [[-12, -2], [4, 10], [22, 24]]) P.stroke(cr([[x0 - 4, -100], [x0, -60], [x1, -22]], false, 6), rgba(SKIN[4], 0.45), 2);
  for (const [a, m] of [[-0.9, 18], [-0.1, 20], [0.7, 16]]) P.add(poly(ribbon([[w - 2, 8], [w + 8, 8 + a * 6], [w + m, 4 + a * 14]], (u) => 9 * (1 - 0.6 * u), { n: 5 })), SKIN[2], true, { lw: 2, lc: INK });
  blanket(P, cr(Array.from({ length: 9 }, (_, i) => [2 + ((w - 2) * i) / 8, i === 8 ? 2 : 0]), false, 3), 13, 21, { up: 1.6 });
}, O);
// the arm with the hanky: from her shoulder (0, 0), `ex`, `ey` to the elbow. The forearm turns at the elbow (0, 0), its hand up
// at (hx, hy).
export const upperarm = (ex, ey) => piece(`sm:upperarm:${ex}:${ey}`, [Math.min(0, ex) - 40, -26, 40, ey + 34], (P) => {
  const l = [[8, -10], [ex * 0.2 + 12, ey * 0.5], [ex, ey]];
  const b = P.add(poly(ribbon(l, (u) => 40 - 14 * u, { n: 9 })), lin(ex, 0, 20, 0, [[0, SKIN[1]], [0.6, SKIN[2]], [1, SKIN[3]]]), true, { lw: 2.6, lc: INK });
  for (const d of [-7, 1, 8]) P.stroke(cr(l, false, 9).map(([x, y]) => [x + d, y]), rgba(d < 0 ? SKIN[0] : SKIN[4], 0.55), 1.8, { clip: b });
  clumps(P, b, [ex * 0.2, 0, 30, ey * 0.4], 14, 4, { r: [3, 6] });
}, O);
export const forearm = (hx, hy) => piece(`sm:forearm:${hx}:${hy}`, [Math.min(hx, 0) - 34, Math.min(hy, 0) - 34, 34, 34], (P) => {
  const l = [[2, 4], [hx * 0.4 - 6, hy * 0.5 + 8], [hx, hy]];
  const b = P.add(poly(ribbon(l, (u) => 28 - 12 * u, { n: 9 })), lin(hx, hy, 0, 0, [[0, SKIN[1]], [1, SKIN[2]]]), true, { lw: 2.6, lc: INK });
  // the crook of the elbow: one arm, not two logs
  P.detail(poly([[-7, 10], [-11, -6], [-6, -26], [18, -30], [17, -10], [11, 8], [3, 14]]), SKIN[2], { blur: 1.5 });
  for (const d of [-4, 3]) { const c = cr([[12 + d, -34], [5 + d, -10], [-8 + d, 2 + d], ...l.slice(1).map(([x, y]) => [x + d, y + d])], false, 9); P.stroke(c, rgba(d < 0 ? SKIN[0] : SKIN[4], 0.5), 1.8); }
  void b;
  for (const [a, m] of [[-2.5, 20], [-2.0, 24], [-1.5, 22], [-0.8, 16]]) P.add(poly(ribbon([[hx, hy], [hx + Math.cos(a) * m * 0.6, hy + Math.sin(a) * m * 0.6], [hx + Math.cos(a - 0.5) * m, hy + Math.sin(a - 0.5) * m]], (u) => 8 * (1 - 0.55 * u), { n: 5 })), SKIN[1], true, { lw: 2, lc: INK });
}, O);
// Her hanky, big as a bedsheet, pinched at (0, 0): lace round the edge, a wet patch, a W in the corner.
export const hanky = () => piece('sm:hanky', [-62, -22, 62, 116], (P) => {
  const o = cr([[-10, -10], [10, -10], [30, 18], [42, 60], [50, 92], [30, 84], [16, 102], [-4, 88], [-22, 104], [-34, 84], [-52, 90], [-42, 54], [-28, 16]], true, 6);
  for (const [x, y] of walk([...o.slice(o.length * 0.28), o[0]], 8)) if (y > 40) P.add(ell(x, y, 4.6, 4.6), LINEN[0], true, { lw: 2, lc: INK });
  const b = P.add(poly(o), lin(-50, 0, 50, 60, [[0, LINEN[0]], [0.5, LINEN[1]], [1, LINEN[2]]]), true, { lw: 2.4, lc: INK });
  for (const [x, y] of walk([...o.slice(o.length * 0.28), o[0]], 8)) if (y > 40) P.detail(ell(x, y, 1.3, 1.3), LINEN[3]);
  for (const l of [[[-4, -4], [-14, 40], [-20, 98]], [[2, -4], [4, 44], [0, 88]], [[6, -4], [22, 44], [28, 84]], [[-8, -2], [-28, 40], [-40, 84]]]) { P.stroke(cr(l, false, 8), rgba(LINEN[3], 0.5), 4, { clip: b }); P.stroke(cr(l, false, 8).map(([x, y]) => [x - 4, y]), rgba('#ffffff', 0.9), 3, { clip: b }); }
  P.detail(smooth([[-24, 22], [0, 12], [20, 26], [18, 54], [-4, 62], [-26, 48]], 6), rgba('#86b8e6', 0.4), { clip: b, blur: 2 });
  for (const [a, c] of [[[20, 64], [24, 76]], [[24, 76], [28, 67]], [[28, 67], [32, 76]], [[32, 76], [37, 62]]]) P.stroke([a, c], '#7a9fd8', 2.2, { clip: b });
}, O);
// A strand of her hair, `l` long, hung from (0, 0). `k` 0 behind, 1 in the light, 2 in flower.
export const strand = (l, k, seed, dusk = 0) => piece(`sm:strand:${l}:${k}:${seed}:${dusk}`, [-16, -6, 16, l + 12], (P) => {
  const C = (k ? HAIR : [HAIR[2], HAIR[3], mixHex(HAIR[3], HAIR[4], 0.5), HAIR[4], mixHex(HAIR[4], INK, 0.4)]).map((c) => (dusk ? mixHex(c, '#1a2a5c', 0.56) : c));
  const c = cr([[0, 0], [3 * Math.sin(seed), l * 0.33], [-3 * Math.sin(seed * 2), l * 0.66], [2 * Math.sin(seed * 3), l]], false, 12);
  P.stroke(c, C[4], 3.4);
  P.stroke(c, C[3], 1.6);
  const W = walk(c, 8.4);
  W.forEach(([x, y, , , d], i) => {
    const s = i % 2 ? 1 : -1;
    const u = d / l;
    const m = (15 - 5 * u) * (0.8 + 0.4 * hash(seed + i));
    const a = 0.34 + 0.26 * hash(seed + i * 2.1);
    const t = [x + s * Math.sin(a) * m, y + Math.cos(a) * m];
    const n = [Math.cos(a) * 2.5, -s * Math.sin(a) * 2.5];
    const o = (q) => poly(cr([[x, y - 1], [(x + t[0]) / 2 + n[0] * q, (y + t[1]) / 2 + n[1] * q], t, [(x + t[0]) / 2 - n[0] * q, (y + t[1]) / 2 - n[1] * q]], true, 3));
    P.detail(o(1.6), rgba(C[4], 0.75));
    P.detail(o(1), mixHex(i % 3 ? C[1] : C[2], i % 3 ? C[0] : C[1], 0.5 * u + 0.2 * hash(i)));
    P.stroke([[x, y], [lerp(x, t[0], 0.8), lerp(y, t[1], 0.8)]], rgba(C[3], 0.6), 0.8);
    if (k === 2 && i % 4 === 1) { P.detail(ell(x - s * 5, y + 3, 3.4, 6, s * 0.3), '#c99a2c'); P.detail(ell(x - s * 5, y + 2.4, 2.6, 5.2, s * 0.3), '#ffe66a'); P.detail(ell(x - s * 5.6, y + 0.6, 1, 2.2), '#fffbd0'); }
  });
}, O);

// Her hair let down to climb: a thick plait, tied here and there. (0, 0) its top.
export const plait = (l) => piece(`sm:plait:${l}`, [-22, -14, 22, l + 10], (P) => {
  const n = Math.round(l / 15);
  const at = (i, s) => { const y = (l * i) / n; return [[s * 7, y - 9], [s * -6.4, y + 9]]; };
  P.stroke([[0, 4], [0, l - 12]], INK, 15);
  for (let i = 0; i <= n; i++) for (const s of i % 2 ? [1, -1] : [-1, 1]) {
    const [a, b] = at(i, s);
    if (b[1] > l + 2) continue;
    P.stroke(cr([a, [s * 5, (a[1] + b[1]) / 2 - 3], b], false, 5), HAIR[4], 11);
    P.stroke(cr([a, [s * 5, (a[1] + b[1]) / 2 - 3], b], false, 5), s < 0 ? HAIR[2] : mixHex(HAIR[2], HAIR[3], 0.5), 8);
    P.stroke(cr([[a[0] - 1, a[1] - 2], [s * 4, (a[1] + b[1]) / 2 - 5], [b[0], b[1] - 2]], false, 5), HAIR[1], 2);
  }
  for (let y = 46; y < l - 20; y += 92) { P.stroke([[-8, y], [8, y]], INK, 8); P.stroke([[-8, y], [8, y]], '#a8c0f4', 5); for (const s of [-1, 1]) P.add(smooth([[0, y], [s * 11, y - 7], [s * 13, y + 5]], 4), '#c4d4ff', true, { lw: 1.8, lc: INK }); }
  for (const [dx, m] of [[-5, 10], [5, 9], [0, 13]]) P.stroke([[dx * 0.5, l - 12], [dx, l + m - 12]], HAIR[2], 3);
  cushion(P, 0, 5, 13, 8, 4, { lw: 1.8 });
}, O);
// Two old vines that have been winding round each other for years, moss in every turn. (0, 0) its top.
export const climbmoss = (l) => piece(`sm:climbmoss:${l}`, [-26, -14, 26, l + 14], (P) => {
  const n = Math.round(l / 24);
  const wave = (s, k = 0) => Array.from({ length: n * 6 + 1 }, (_, i) => { const u = i / (n * 6); return [s * 6.4 * Math.sin(Math.PI * n * u) + k, l * u]; });
  const side = (s, i) => Math.sign(Math.cos(Math.PI * (i + 0.5))) * s;
  const pass = (s) => { P.stroke(wave(s), INK, 9.6); P.stroke(wave(s), s > 0 ? BARK[2] : BARK[3], 6.2); P.stroke(wave(s, -1.4), rgba(BARK[0], s > 0 ? 0.8 : 0.5), 1.8); };
  pass(-1);
  pass(1);
  // every other turn the back one comes over the front
  for (let i = 1; i < n; i += 2) { const part = wave(-1).filter(([, y]) => Math.abs(y - (l * i) / n) < l / n / 2.6); P.stroke(part, INK, 9.6); const q = wave(-1).filter(([, y]) => Math.abs(y - (l * i) / n) < l / n / 2); P.stroke(q, BARK[3], 6.2); P.stroke(q.map(([x, y]) => [x - 1.4, y]), rgba(BARK[0], 0.5), 1.8); }
  for (let i = 0; i < n; i++) {
    const y = (l * (i + 0.5)) / n;
    const s = side(1, i);
    if (i % 2) { wisp(P, s * 7, y + 2, 14 + 8 * hash(i), i, MOSS, 5); wisp(P, s * 4, y + 4, 10 + 6 * hash(i * 2), i + 4, MOSS, 4); cushion(P, s * 6, y + 5, 8.4, 7, i, { lw: 1.8 }); } else for (const d of [-1, 1]) P.add(smooth([[s * 8, y], [s * 8 + d * 5 + s * 3, y - 6], [s * 8 + d * 11 + s * 2, y - 1], [s * 8 + d * 5 + s * 2, y + 4]], 4), d < 0 ? LEAF[1] : LEAF[2], true, { lw: 1.6, lc: INK });
  }
  cushion(P, 0, 4, 15, 8, 3, { lw: 1.8 });
}, O);

// ---------- the rest ----------
// the gecko's twig: (0, 0) its left end
export const twig = (w) => piece(`sm:twig:${w}`, [-44, -10, w + 20, 30], (P) => {
  const l = [[-40, 20], [-6, 10], [w * 0.5, 5], [w + 6, 4]];
  const b = P.add(poly(ribbon(l, (u) => 13 * (1 - 0.5 * u), { n: 8 })), lin(0, 0, 0, 16, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 2.2, lc: INK });
  P.stroke(cr(l, false, 8).map(([x, y]) => [x, y - 2]), rgba(BARK[0], 0.6), 1.6, { clip: b });
  blanket(P, cr([[-2, 0], [w * 0.5, 0], [w + 2, 1]], false, 6), 7, 2, { up: 1.2, lw: 1.8 });
}, O);
// the leaves in front of it: (0, 0) the twig's left end
export const twigleaves = (dusk = 0) => piece(`sm:twigleaves:${dusk}`, [-64, -50, 44, 46], (P) => {
  const C = LEAF.map((c) => (dusk ? mixHex(c, '#1a2a5c', 0.56) : c));
  leaves(P, -22, 34, 66, 40, 41, { s: 0.9, C });
  leaves(P, -34, 4, 52, 36, 42, { s: 0.9, C });
}, O);
// a root out over the water: (0, 0) its left end, `w` long, level on top
export const jetty = (w) => piece(`sm:jetty:${w}:near`, [-56, -10, w + 18, 44], (P) => {
  const l = [[-50, 20], [0, 10], [w * 0.5, 9], [w - 4, 11], [w + 3, 22]];
  const b = P.add(poly(ribbon(l, (u) => 20 * Math.min(1, 0.1 + u * 4) - 7 * u, { n: 8 })), lin(0, 0, 0, 34, [[0, SKIN[1]], [0.5, SKIN[2]], [1, SKIN[4]]]), true, { lw: 2.4, lc: INK });
  P.stroke(cr(l, false, 8).map(([x, y]) => [x, y - 4]), rgba(SKIN[0], 0.6), 2, { clip: b });
  P.stroke(cr(l, false, 8).map(([x, y]) => [x, y + 4]), rgba(SKIN[4], 0.5), 2, { clip: b });
  blanket(P, cr([[-52, 2], [-20, 0], [0, 0], [w * 0.36, 0], [w * 0.62, 1]], false, 6), (u) => 15 - 8 * u, 4, { line: false, up: 1.2, lw: 1.8 });
}, O);
// a beard of moss hanging from (0, 0), `l` long: long soft strands, each to its own length
export const beard = (l, seed) => piece(`sm:beard:${l}:${seed}`, [-22, -8, 22, l + 10], (P) => {
  const S = Array.from({ length: 7 }, (_, k) => {
    const x = -13.5 + k * 4.5;
    const m = l * (0.42 + 0.58 * Math.cos((k - 3 + 0.8 * (hash(seed) - 0.5)) * 0.42) * (0.66 + 0.34 * hash(seed * 3 + k * 2.1)));
    const s = 1.6 * Math.sin(seed * 2 + k * 1.4);
    return [poly(ribbon([[x, -4], [x + s, m * 0.35], [x - s * 0.4, m * 0.72], [x + s * 0.5 - x * 0.12, m]], (v) => 7.4 * (1 - 0.94 * v ** 1.3), { n: 8 })), x, s, m, k];
  });
  for (const [b] of S) P.add(b, RIM, true, { lw: 3.6, lc: RIM });
  for (const [b, x, s, m, k] of [...S.filter((q) => q[4] % 2), ...S.filter((q) => !(q[4] % 2))]) {
    P.detail(b, lin(0, 0, 0, l, [[0, MOSS[k % 2 ? 4 : 3]], [0.4, MOSS[k % 2 ? 3 : 2]], [1, MOSS[k % 2 ? 2 : 1]]]));
    if (!(k % 2)) P.stroke(cr([[x - 1.4, 2], [x + s - 1.2, m * 0.34], [x - s * 0.4 - 0.6, m * 0.66]], false, 6), rgba(MOSS[0], 0.5), 1.1);
  }
}, O);
