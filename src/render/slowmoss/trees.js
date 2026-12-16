// The trees of Mossy Woods, each part painted once: the two great ones, the one that's falling and the roots it pulled up,
// the bracket mushrooms, boughs and crowns you stand on, and the weeping willow, bent double.
import { OWN, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, MOSS, BARK, LEAF, FUNG, SKIN, HAIR, LINEN, blanket, clumps, stalks, cushion, wisp, furrows, weather, leaves, walk, smooth } from './paint.js';

const O = { out: OWN, lw: 2.2 };
const barkFill = (x0, x1, C = BARK) => lin(x0, 0, x1, 0, [[0, C[2]], [0.24, mixHex(C[1], C[0], 0.16)], [0.55, C[2]], [1, C[3]]]);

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
    const b = P.add(poly(ribbon(l, fat, { n: 6 })), lin(0, h + y0, 0, h + 6, [[0, BARK[2]], [0.6, BARK[3]], [1, BARK[4]]]), true, { lw: 2.4 });
    P.stroke(cr(l, false, 6).map(([x, y]) => [x - s * 1, y - w * 0.2]), rgba(BARK[0], 0.5), 4, { clip: b, blur: 1.6 });
    P.stroke(cr(l, false, 6).map(([x, y]) => [x, y + w * 0.3]), rgba(BARK[4], 0.5), w * 0.3, { clip: b, blur: w * 0.1 });
    const t = walk(cr(l, false, 6), 5).map(([x, y, , , d]) => [x, y - (w * (1 - 0.62 * clamp(d / 130, 0, 1))) / 2 + 1]).filter((p) => p[1] > h - 34);
    if (t.length > 4) blanket(P, s < 0 ? t.reverse() : t, 9, seed + k, { lw: 1.8, threads: false, up: 1.5 });
  };
  root(-1, w1 * 0.8, -64, reach, 30, 1);
  root(1, w1 * 0.8, -58, reach, 28, 2);
  const b = P.add(poly([...cr(L, false, 8), ...cr(R, false, 8).reverse()]), barkFill(-w1, w1), true, { lw: 2.8 });
  furrows(P, b, L, R, 7, seed);
  P.stroke(cr(R, false, 8), rgba(BARK[5], 0.34), 26, { clip: b, blur: 9 });
  P.stroke(cr(L, false, 8).map(([x, y]) => [x + 6, y]), rgba(BARK[0], 0.4), 6, { clip: b, blur: 3 });
  // moss up its weather side, creeping further in toward the foot; a little has got round to the other
  const down = (S) => cr(S, false, 8);
  weather(P, b, down(L), -1, (u) => 8 + 26 * u ** 1.6 + 8 * Math.sin(u * 9 + seed), seed);
  weather(P, b, down(R).filter((p) => p[1] > h * 0.56), 1, (u) => 2 + 13 * u, seed + 4);
  root(-1, w1 * 0.3, -50, reach * 0.62, 27, 3);
  root(1, w1 * 0.36, -54, reach * 0.66, 29, 4);
  cushion(P, -reach * 0.3, h + 2, 19, 14, seed + 2);
  stalks(P, -reach * 0.3, h - 12, 4, seed, { w: 24 });
}, O);
// Its crown: tiers of leaves, (0, 0) the middle of the deck it stands on.
export const crown = (w, h, seed, k = 0) => piece(`sm:crown:${w}:${h}:${seed}:${k}`, [-w / 2 - 70, -h - 46, w / 2 + 70, 60], (P) => {
  if (k === 0) {
    // the boughs it's all hung on
    for (const [x, y] of [[-0.34, -0.5], [0.32, -0.56], [-0.12, -0.8], [0.16, -0.84]]) { const l = [[0, 10], [x * w * 0.4, y * h * 0.5], [x * w, y * h]]; const b = P.add(poly(ribbon(l, (u) => 32 * (1 - 0.72 * u), { n: 8 })), lin(-20, 0, 20, 0, [[0, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4 }); P.stroke(cr(l, false, 8).map(([a, c]) => [a - 4, c]), rgba(BARK[0], 0.3), 2.4, { clip: b }); }
    for (const [x, y, a, b, s] of [[-0.26, -0.7, 0.5, 0.26, 1], [0.28, -0.72, 0.5, 0.26, 2], [0, -0.82, 0.52, 0.24, 3]]) leaves(P, x * w, y * h, a * w, b * h, seed + s, { C: LEAF.map((c, i) => (i ? mixHex(c, LEAF[4], 0.3) : c)) });
  } else for (const [x, y, a, b, s] of [[-0.37, -0.46, 0.38, 0.22, 4], [0.38, -0.5, 0.38, 0.22, 5], [-0.14, -0.62, 0.42, 0.24, 6], [0.2, -0.66, 0.4, 0.22, 7]]) leaves(P, x * w, y * h, a * w, b * h, seed + s);
}, O);
// The floor of a crown: two boughs lashed side by side, moss lying thick on them. (0, 0) its left end, the moss at y 0.
export const deck = (w, trunkAt, seed) => piece(`sm:deck:${w}:${seed}`, [-34, -14, w + 34, 92], (P) => {
  // leaves peeping out underneath
  for (const [u, s, y] of [[0.06, 90, 50], [0.24, 110, 62], [0.78, 110, 60], [0.94, 90, 48]]) leaves(P, u * w, y, s, 34, seed + u * 9, { s: 0.9, C: LEAF.map((c, i) => mixHex(c, LEAF[4], i ? 0.3 : 0)) });
  for (const [y, t, k] of [[24, 24, 0], [13, 22, 1]]) {
    const l = [[-8, y - 2], [w * 0.2, y + 5], [trunkAt, y + 8], [w * 0.8, y + 5], [w + 8, y - 2]];
    const b = P.add(poly(ribbon(l, (u) => t * (0.5 + 0.7 * Math.sin(Math.PI * clamp(u, 0.04, 0.96)) ** 0.6), { n: 10 })), lin(0, 0, 0, 44, [[0, BARK[1]], [0.4, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4 });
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
  const b = P.add(poly(ribbon(l, (u) => 34 * (1 - 0.86 * u ** 1.4), { n: 10 })), lin(0, 0, 0, 36, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4, lineClip: poly([[r0 + dir * 52, -40], [r0 + dir * (w + 200), -40], [r0 + dir * (w + 200), 80], [r0 + dir * 52, 80]]) });
  for (let j = 0; j < 3; j++) P.stroke(cr(l.map(([x, y], i) => [x, y - 4 + j * 5 + 2 * hash(seed + i + j)]), false, 8), rgba(j ? BARK[4] : BARK[0], 0.36), 1.7, { clip: b });
  // (it grows out of the trunk: its wood fades into the trunk's, no join to see)
  P.detail(poly([[r0 - dir * 60, -30], [r0 + dir * 52, -30], [r0 + dir * 52, 80], [r0 - dir * 60, 80]]), lin(r0 - dir * 4, 0, r0 + dir * 52, 0, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]), { comp: 'destination-out' });
  blanket(P, cr(Array.from({ length: 13 }, (_, i) => [-3 + ((w + 6) * i) / 12, i === 0 || i === 12 ? 3 : 0]), false, 3), (u) => 17 - 6 * (dir > 0 ? u : 1 - u), seed, { up: 1.6 });
  stalks(P, f(0.8), 0, 3, seed, { w: 18 });
}, O);
// Bracket mushrooms, one shelf over two small ones: (0, 0) the middle of the top you stand on.
export const bracket = (w, seed) => piece(`sm:bracket:${w}:${seed}`, [-w / 2 - 14, -12, w / 2 + 14, 46], (P) => {
  const shelf = (x, y, h, d, k) => {
    // thick in the middle, wavy under its lip
    const lip = (v) => Array.from({ length: 15 }, (_, i) => { const u = i / 14; const q = (1 - Math.abs(2 * u - 1) ** 2.4) ** 0.6; return [x - h + 2 * h * u, y + d * v * q * (1 + 0.07 * Math.sin(i * 1.3 + k * 2 + seed))]; });
    const b = P.add(poly([[x - h, y], [x - h * 0.5, y - 1.2], [x, y - 0.6], [x + h * 0.5, y - 1.2], [x + h, y], ...cr(lip(1), false, 4).reverse()]), lin(0, y, 0, y + d * 1.1, [[0, FUNG[1]], [0.4, FUNG[2]], [1, FUNG[3]]]), true, { lw: 2.2 });
    // its growing edge, pale; one soft band under it
    P.stroke(cr(lip(0.94), false, 4), rgba(FUNG[4], 0.4), 4, { clip: b, blur: 1.6 });
    P.stroke(cr(lip(0.46), false, 4), rgba(FUNG[3], 0.55), 2.6, { clip: b, blur: 0.8 });
    P.stroke(cr(lip(0.1), false, 4), FUNG[0], 4.4 * Math.min(1, d / 18), { clip: b });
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
  const b = P.add(poly([...cr(top, false, 8), ...cr(bot, false, 8).reverse()]), lin(0, 0, 0, 84, [[0, BARK[1]], [0.26, BARK[2]], [0.62, BARK[3]], [1, BARK[4]]]), true, { lw: 2.8 });
  const side = (u) => Array.from({ length: 9 }, (_, i) => { const x = -40 + ((l + 130) * i) / 8; return [x, lerp(4, lerp(88, 44, i / 8), u)]; });
  furrows(P, b, side(0.12), side(0.94), 5, 3);
  P.stroke(cr(bot, false, 8), rgba(BARK[5], 0.36), 18, { clip: b, blur: 6 });
  // broken-off branches, long healed
  for (const [u, s] of [[0.24, 1]]) { const x = l * u; const q = P.add(poly(ribbon([[x - 6 * s, 66], [x + 10 * s, 92], [x + 16 * s, 104]], () => 22 * s, { n: 4, caps: false })), BARK[3], true, { lw: 2.2 }); P.add(ell(x + 16 * s, 103, 11 * s, 4.6 * s, -0.4), BARK[0], true, { lw: 2 }); P.stroke([[x - 4 * s, 70], [x + 6 * s, 94]], rgba(BARK[1], 0.8), 5 * s, { clip: q, blur: 1.4 }); }
  blanket(P, cr([[-20, 3], [0, 0], [l * 0.25, 0], [l * 0.5, 0], [l * 0.75, 0], [l, 0], [l + 50, 5]], false, 10), (u) => 22 + 12 * Math.sin(u * 8) ** 2, 7, { up: 1.8, threads: false });
  for (const [u, n] of [[0.12, 3], [0.42, 4], [0.69, 3]]) stalks(P, l * u, 0, n, n + u * 10, { w: 22 });
}, O);
// what it pulled up: a wheel of roots standing on its edge, earth and stones still in it. (0, 0) on the floor under its middle.
export const rootplate = () => piece('sm:rootplate', [-92, -150, 70, 24], (P) => {
  const c = [4, -52];
  const root = (a, l, w, k) => {
    const p = [c, [c[0] + Math.cos(a) * l * 0.5, c[1] - Math.sin(a) * l * 0.5], [c[0] + Math.cos(a + 0.22 * (k % 2 ? 1 : -1)) * l, c[1] - Math.sin(a + 0.22 * (k % 2 ? 1 : -1)) * l], [c[0] + Math.cos(a + 0.5 * (k % 2 ? 1 : -1)) * l * 1.14, c[1] - Math.sin(a + 0.5 * (k % 2 ? 1 : -1)) * l * 1.14]];
    const b = P.add(poly(ribbon(p, (u) => w * (1 - 0.86 * u), { n: 7 })), lin(0, -140, 0, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 2.2 });
    P.stroke(cr(p, false, 7).map(([x, y]) => [x - 1, y - 1.6]), rgba(BARK[0], 0.5), 1.6, { clip: b });
  };
  for (let k = 0; k < 8; k++) root(1.2 + k * 0.42, 70 + 20 * hash(k * 3), 15, k);
  const e = P.add(smooth([[-52, 8], [-58, -34], [-50, -80], [-18, -108], [18, -106], [40, -84], [46, -40], [42, 8]], 8), lin(0, -108, 0, 8, [[0, '#a88478'], [0.5, '#8a6a68'], [1, '#705660']]), true, { lw: 2.4 });
  for (let k = 0; k < 7; k++) P.detail(ell(-44 + 84 * hash(k), -92 + 90 * hash(k * 2.3), 15, 9), rgba(k % 2 ? '#b59488' : '#6a5058', 0.34), { clip: e, blur: 4 });
  // the rest of its roots, spread out over the earth like the spokes of a wheel
  for (let k = 0; k < 7; k++) {
    const a = 0.5 + k * 0.86;
    const l = [[c[0] + Math.cos(a) * 5, c[1] - Math.sin(a) * 5], [c[0] + Math.cos(a + 0.1) * 24, c[1] - Math.sin(a + 0.1) * 26], [c[0] + Math.cos(a - 0.08) * 44, c[1] - Math.sin(a - 0.08) * 52]];
    const q = P.detail(poly(ribbon(l, (u) => 12 * (1 - 0.8 * u), { n: 7 })), lin(0, -110, 0, 0, [[0, BARK[1]], [1, BARK[3]]]), { clip: e });
    P.stroke(cr(l, false, 7).map(([x, y]) => [x - 1.4, y - 1.6]), rgba(BARK[0], 0.5), 2.4, { clip: [e, q], blur: 0.8 });
  }
  blanket(P, cr([[-50, -78], [-22, -108], [14, -108], [42, -86]], false, 8), 17, 3, { up: 2.4 });
}, O);
// the arm its neighbour caught it with, over its top: from the trunk (0, 0), `dx`, `dy` to where it holds
export const hug = (dx, dy) => piece(`sm:hug:${dx}:${dy}`, [Math.min(0, dx) - 46, Math.min(0, dy) - 40, Math.max(0, dx) + 40, Math.max(0, dy) + 90], (P) => {
  const l = [[14, -16], [dx * 0.42, dy - 26], [dx, dy - 10], [dx - 12, dy + 24], [dx + 2, dy + 50]];
  const b = P.add(poly(ribbon(l, (u) => 30 * (1 - 0.6 * u), { n: 9 })), lin(dx, 0, 0, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 2.5 });
  P.stroke(cr(l, false, 9).map(([x, y]) => [x - 2, y - 4]), rgba(BARK[0], 0.45), 2.4, { clip: b });
  P.stroke(cr(l, false, 9).map(([x, y]) => [x + 2, y + 5]), rgba(BARK[4], 0.5), 2.4, { clip: b });
  // twig fingers, dug in
  for (const [a, m] of [[-0.5, 26], [0.1, 30], [0.7, 24]]) { const f = [[dx, dy + 42], [dx + Math.sin(a) * m * 0.6, dy + 42 + m * 0.5], [dx + Math.sin(a * 0.4) * m, dy + 42 + m * 0.9]]; P.add(poly(ribbon(f, (u) => 8 * (1 - 0.6 * u), { n: 5 })), BARK[2], true, { lw: 2 }); }
  blanket(P, cr([[dx * 0.1, -24], [dx * 0.42, dy - 38], [dx * 0.86, dy - 26]], false, 8), 13, 9, { up: 2, lw: 1.8 });
}, O);

// ---------- the weeping willow ----------
// `B` the line of her back, left to right, measured from her foot (0, 0). Her trunk goes up, her back bends over, her head is down.
const under = (B) => [[B[0][0] + 16, B[0][1] + 92], [B[1][0] + 12, B[1][1] + 92], [B[2][0], B[2][1] + 94], [B[3][0] - 4, B[3][1] + 100], [B[4][0] - 12, B[4][1] + 116], [B[5][0] - 34, B[5][1] + 160]];
export const bowed = (B) => piece(`sm:bowed:${B.flat().join()}`, [B[0][0] - 90, B[2][1] - 24, 120, 26], (P) => {
  const right = [[34, B[5][1] + 44], [52, B[5][1] + 130], [50, -150], [58, -60], [84, 16]];
  const left = [[-84, 16], [-60, -60], [-52, -150]];
  // the arm she's leaning on behind, roots
  const root = (s, x1, w) => { const l = [[s * 34, -54], [s * 60, -22], [s * x1, 8]]; const b = P.add(poly(ribbon(l, (u) => w * (1 - 0.6 * u), { n: 6 })), lin(0, -50, 0, 8, [[0, SKIN[2]], [1, SKIN[4]]]), true, { lw: 2.4 }); P.stroke(cr(l, false, 6).map(([x, y]) => [x, y - w * 0.2]), rgba(SKIN[0], 0.5), 2, { clip: b }); };
  root(-1, 104, 34); root(1, 104, 32);
  // her head, hung low
  const H = [B[0][0] - 26, B[0][1] + 84];
  const neck = P.add(poly(ribbon([[B[1][0] + 10, B[1][1] + 44], [B[0][0] + 6, B[0][1] + 46], H], (u) => 84 - 14 * u, { n: 8 })), lin(0, B[0][1], 0, B[0][1] + 130, [[0, SKIN[1]], [1, SKIN[3]]]), true, { lw: 2.8 });
  const top = cr(B, false, 8);
  const out = poly([...top, ...cr([B[5], ...right], false, 8).slice(1), ...cr([...left, ...under(B).reverse()], false, 8)]);
  const b = P.add(out, lin(0, B[2][1], 0, 0, [[0, mixHex(SKIN[1], SKIN[0], 0.4)], [0.16, SKIN[1]], [0.34, SKIN[2]], [0.7, SKIN[2]], [1, SKIN[3]]]), true, { lw: 2.8 });
  P.detail(poly([...cr(under(B), false, 8), [0, B[5][1] + 240], [-10, B[5][1] + 190], [B[3][0], B[3][1] + 70], [B[1][0], B[1][1] + 66]]), rgba(SKIN[4], 0.34), { clip: b, blur: 5 });
  // the grain of her, up the trunk and over her shoulders
  const A = cr([[-84, 16], [-60, -60], [-52, -150], ...under(B).reverse()], false, 6);
  const C = cr([[84, 16], [58, -60], [50, -150], [52, B[5][1] + 130], [34, B[5][1] + 44], ...[...B].reverse()], false, 6);
  const at = (l, u) => { const q = u * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(q)); return [lerp(l[i][0], l[i + 1][0], q - i), lerp(l[i][1], l[i + 1][1], q - i)]; };
  for (let k = 0; k < 7; k++) {
    const v = (k + 0.6) / 7.4;
    const c = Array.from({ length: 34 }, (_, i) => { const [p, q] = [at(A, i / 33), at(C, i / 33)]; const w = v + 0.02 * Math.sin(i * 0.8 + k * 2); return [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]; });
    const cut = 4 + Math.floor(24 * hash(k * 5.1));
    for (const s of [c.slice(0, cut), c.slice(cut + 2)]) if (s.length > 1) { P.stroke(cr(s, false, 3), rgba(SKIN[4], 0.34), 3 + 3 * hash(k), { clip: b, blur: 1.4 }); P.stroke(cr(s, false, 3).map(([x, y]) => [x - 3, y - 2]), rgba(SKIN[0], 0.5), 2.6, { clip: b, blur: 1.1 }); }
  }
  // where her neck goes into her shoulders: one bark, the grain running on round the bend
  const J = [B[0][0] + 8, B[0][1] + 46];
  P.detail(ell(J[0], J[1], 40, 50), rad(J[0], J[1], 46, [[0, SKIN[2]], [0.5, rgba(SKIN[2], 0.96)], [1, rgba(SKIN[2], 0)]]), { clip: neck });
  P.detail(ell(J[0] + 12, J[1], 46, 50), rad(J[0] + 12, J[1], 46, [[0, SKIN[2]], [0.5, rgba(SKIN[2], 0.96)], [1, rgba(SKIN[2], 0)]]), { clip: b });
  for (let k = 0; k < 7; k++) {
    const v = (k + 0.5) / 7;
    const c = cr([[H[0] - 30 + 52 * v, H[1] - 4], [B[0][0] - 22 + 34 * v, B[0][1] + 24 + 62 * v], [B[0][0] + 30 + 14 * v, B[0][1] + 6 + 74 * v], [B[1][0] + 8, B[1][1] + 14 + 70 * v]], false, 8);
    for (const clip of [neck, b]) {
      // (each thins out before it gets to her shoulders, where the grain of her back takes over)
      const fade = (q, a) => lin(H[0] + 20, 0, B[1][0] + 4, 0, [[0, rgba(q, a)], [0.5, rgba(q, a * 0.7)], [1, rgba(q, 0)]]);
      P.detail(poly(ribbon(c, (u) => (3 + 2 * hash(k * 2.2)) * (1 - 0.7 * u), { n: 2 })), fade(SKIN[4], 0.3), { clip, blur: 1.2 });
      P.detail(poly(ribbon(c.map(([x, y]) => [x - 2.4, y - 2.4]), (u) => 2.4 * (1 - 0.7 * u), { n: 2 })), fade(SKIN[0], 0.4), { clip, blur: 1 });
    }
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
  const b = P.add(poly(ribbon(l, (u) => 40 * (1 - 0.6 * u), { n: 9 })), lin(0, -60, 0, 34, [[0, SKIN[2]], [0.6, SKIN[2]], [1, SKIN[4]]]), true, { lw: 2.6 });
  for (const d of [-7, 2, 8]) P.stroke(cr(l, false, 9).map(([x, y]) => [x, y + d * (1 - x / (w * 1.6))]), rgba(d < 0 ? SKIN[0] : SKIN[4], 0.5), 1.8, { clip: b });
  P.detail(ell(6, -62, 44, 46), rad(4, -62, 44, [[0, SKIN[2]], [0.6, rgba(SKIN[2], 0.95)], [1, rgba(SKIN[2], 0)]]));
  for (const [x0, x1] of [[-12, -2], [4, 10], [22, 24]]) P.stroke(cr([[x0 - 4, -100], [x0, -60], [x1, -22]], false, 6), rgba(SKIN[4], 0.45), 2);
  for (const [a, m] of [[-0.9, 18], [-0.1, 20], [0.7, 16]]) P.add(poly(ribbon([[w - 2, 8], [w + 8, 8 + a * 6], [w + m, 4 + a * 14]], (u) => 9 * (1 - 0.6 * u), { n: 5 })), SKIN[2], true, { lw: 2 });
  blanket(P, cr(Array.from({ length: 9 }, (_, i) => [2 + ((w - 2) * i) / 8, i === 8 ? 2 : 0]), false, 3), 13, 21, { up: 1.6 });
}, O);
// the arm with the hanky: from her shoulder (0, 0), `ex`, `ey` to the elbow. The forearm turns at the elbow (0, 0), its hand up
// at (hx, hy).
export const upperarm = (ex, ey) => piece(`sm:upperarm:${ex}:${ey}`, [Math.min(0, ex) - 40, -26, 40, ey + 34], (P) => {
  const l = [[8, -10], [ex * 0.2 + 12, ey * 0.5], [ex, ey]];
  const b = P.add(poly(ribbon(l, (u) => 40 - 14 * u, { n: 9 })), lin(ex, 0, 20, 0, [[0, SKIN[1]], [0.6, SKIN[2]], [1, SKIN[3]]]), true, { lw: 2.6 });
  for (const d of [-7, 1, 8]) P.stroke(cr(l, false, 9).map(([x, y]) => [x + d, y]), rgba(d < 0 ? SKIN[0] : SKIN[4], 0.55), 1.8, { clip: b });
  clumps(P, b, [ex * 0.2, 0, 30, ey * 0.4], 14, 4, { r: [3, 6] });
}, O);
export const forearm = (hx, hy) => piece(`sm:forearm:${hx}:${hy}`, [Math.min(hx, 0) - 34, Math.min(hy, 0) - 34, 34, 34], (P) => {
  const l = [[2, 4], [hx * 0.4 - 6, hy * 0.5 + 8], [hx, hy]];
  const b = P.add(poly(ribbon(l, (u) => 28 - 12 * u, { n: 9 })), lin(hx, hy, 0, 0, [[0, SKIN[1]], [1, SKIN[2]]]), true, { lw: 2.6 });
  // the crook of the elbow: one arm, not two logs
  P.detail(poly([[-7, 10], [-11, -6], [-6, -26], [18, -30], [17, -10], [11, 8], [3, 14]]), SKIN[2], { blur: 1.5 });
  for (const d of [-4, 3]) { const c = cr([[12 + d, -34], [5 + d, -10], [-8 + d, 2 + d], ...l.slice(1).map(([x, y]) => [x + d, y + d])], false, 9); P.stroke(c, rgba(d < 0 ? SKIN[0] : SKIN[4], 0.5), 1.8); }
  void b;
  for (const [a, m] of [[-2.5, 20], [-2.0, 24], [-1.5, 22], [-0.8, 16]]) P.add(poly(ribbon([[hx, hy], [hx + Math.cos(a) * m * 0.6, hy + Math.sin(a) * m * 0.6], [hx + Math.cos(a - 0.5) * m, hy + Math.sin(a - 0.5) * m]], (u) => 8 * (1 - 0.55 * u), { n: 5 })), SKIN[1], true, { lw: 2 });
}, O);
// Her hanky, big as a bedsheet, pinched at (0, 0): lace round the edge, a wet patch, a W in the corner.
export const hanky = () => piece('sm:hanky', [-62, -22, 62, 116], (P) => {
  const o = cr([[-10, -10], [10, -10], [30, 18], [42, 60], [50, 92], [30, 84], [16, 102], [-4, 88], [-22, 104], [-34, 84], [-52, 90], [-42, 54], [-28, 16]], true, 6);
  const b = P.add(poly(o), lin(-50, 0, 50, 60, [[0, LINEN[0]], [0.5, LINEN[1]], [1, LINEN[2]]]), true, { lw: 2.4 });
  for (const l of [[[-4, -4], [-14, 40], [-20, 98]], [[2, -4], [4, 44], [0, 88]], [[6, -4], [22, 44], [28, 84]], [[-8, -2], [-28, 40], [-40, 84]]]) { P.stroke(cr(l, false, 8), rgba(LINEN[3], 0.5), 6, { clip: b, blur: 2 }); P.stroke(cr(l, false, 8).map(([x, y]) => [x - 5, y]), rgba('#ffffff', 0.9), 4, { clip: b, blur: 1 }); }
  P.detail(smooth([[-24, 22], [0, 12], [20, 26], [18, 54], [-4, 62], [-26, 48]], 6), rgba('#a8cbe8', 0.36), { clip: b, blur: 4 });
  // a hem in blue thread, and the W
  P.stroke([...o, o[0]].slice(Math.round(o.length * 0.28)), '#a9c0e6', 5, { clip: b });
  P.stroke([...o, o[0]].slice(Math.round(o.length * 0.28)), LINEN[0], 2.6, { clip: b });
  P.stroke(cr([[17, 61], [21, 73], [25, 65], [29, 73], [34, 58]], false, 5), '#7a9fd8', 2.4, { clip: b });
}, O);
// A strand of her hair, `l` long, hung from (0, 0). `k` 0 behind, 1 in the light, 2 in flower.
export const strand = (l, k, seed, dusk = 0) => piece(`sm:strand:${l}:${k}:${seed}:${dusk}`, [-16, -6, 16, l + 12], (P) => {
  const C = (k ? HAIR : [HAIR[2], mixHex(HAIR[2], HAIR[3], 0.6), HAIR[3], HAIR[4], HAIR[4]]).map((c) => (dusk ? mixHex(c, '#1a2a5c', 0.56) : c));
  const c = cr([[0, 0], [3 * Math.sin(seed), l * 0.33], [-3 * Math.sin(seed * 2), l * 0.66], [2 * Math.sin(seed * 3), l]], false, 12);
  P.stroke(c, rgba(C[4], 0.2), 13, { blur: 3 });
  P.stroke(c, C[3], 1.7);
  // long narrow leaves, each lying close along the stem and a little over the next
  const W = walk(c, 10.5);
  W.forEach(([x, y, , , d], i) => {
    const s = i % 2 ? 1 : -1;
    const u = d / l;
    const m = (21 - 7 * u) * (0.84 + 0.3 * hash(seed + i));
    const a = 0.2 + 0.2 * hash(seed + i * 2.1);
    const t = [x + s * Math.sin(a) * m, y + Math.cos(a) * m];
    const n = [Math.cos(a) * 2.2, -s * Math.sin(a) * 2.2];
    const tone = mixHex(i % 3 ? C[1] : C[2], i % 3 ? C[0] : C[1], 0.4 * u + 0.2 * hash(i));
    P.detail(poly(cr([[x, y - 1], [(x + t[0]) / 2 + n[0] + s * 0.8, (y + t[1]) / 2 + n[1]], t, [(x + t[0]) / 2 - n[0] + s * 0.8, (y + t[1]) / 2 - n[1]]], true, 4)), lin(x, y, t[0], t[1], [[0, mixHex(tone, C[3], 0.6)], [0.5, tone], [1, tone]]));
    if (k === 2 && i % 5 === 1) P.detail(ell(x - s * 5, y + 3, 2.6, 5.4, s * 0.3), dusk ? '#b8a860' : '#ffe27a');
  });
}, O);

// Her hair let down to climb: a thick plait, tied here and there. (0, 0) its top.
export const plait = (l) => piece(`sm:plait:${l}`, [-22, -14, 22, l + 10], (P) => {
  const n = Math.round(l / 15);
  const at = (i, s) => { const y = (l * i) / n; return [[s * 7, y - 9], [s * -6.4, y + 9]]; };
  P.stroke([[0, 4], [0, l - 12]], HAIR[4], 14);
  for (let i = 0; i <= n; i++) for (const s of i % 2 ? [1, -1] : [-1, 1]) {
    const [a, b] = at(i, s);
    if (b[1] > l + 2) continue;
    P.stroke(cr([a, [s * 5, (a[1] + b[1]) / 2 - 3], b], false, 5), HAIR[4], 11);
    P.stroke(cr([a, [s * 5, (a[1] + b[1]) / 2 - 3], b], false, 5), s < 0 ? HAIR[2] : mixHex(HAIR[2], HAIR[3], 0.5), 8);
    P.stroke(cr([[a[0] - 1, a[1] - 2], [s * 4, (a[1] + b[1]) / 2 - 5], [b[0], b[1] - 2]], false, 5), HAIR[1], 2);
  }
  for (let y = 46; y < l - 20; y += 92) { P.stroke([[-8, y], [8, y]], '#93a6d8', 7.4); P.stroke([[-8, y], [8, y]], '#bccdf4', 5); for (const s of [-1, 1]) P.add(smooth([[0, y], [s * 11, y - 7], [s * 13, y + 5]], 4), '#c4d4ff', true, { lw: 1.8 }); }
  for (const [dx, m] of [[-5, 10], [5, 9], [0, 13]]) P.stroke([[dx * 0.5, l - 12], [dx, l + m - 12]], HAIR[2], 3);
  cushion(P, 0, 5, 13, 8, 4, { lw: 1.8 });
}, O);
// Two old vines that have been winding round each other for years, moss in every turn. (0, 0) its top.
export const climbmoss = (l) => piece(`sm:climbmoss:${l}`, [-26, -14, 26, l + 14], (P) => {
  const n = Math.round(l / 24);
  const wave = (s, k = 0) => Array.from({ length: n * 6 + 1 }, (_, i) => { const u = i / (n * 6); return [s * 6.4 * Math.sin(Math.PI * n * u) + k, l * u]; });
  const side = (s, i) => Math.sign(Math.cos(Math.PI * (i + 0.5))) * s;
  const pass = (s) => { P.stroke(wave(s), BARK[4], 8.6); P.stroke(wave(s), s > 0 ? BARK[2] : BARK[3], 6.2); P.stroke(wave(s, -1.4), rgba(BARK[0], s > 0 ? 0.8 : 0.5), 1.8); };
  pass(-1);
  pass(1);
  // every other turn the back one comes over the front
  for (let i = 1; i < n; i += 2) { const part = wave(-1).filter(([, y]) => Math.abs(y - (l * i) / n) < l / n / 2.6); P.stroke(part, BARK[4], 8.6); const q = wave(-1).filter(([, y]) => Math.abs(y - (l * i) / n) < l / n / 2); P.stroke(q, BARK[3], 6.2); P.stroke(q.map(([x, y]) => [x - 1.4, y]), rgba(BARK[0], 0.5), 1.8); }
  for (let i = 0; i < n; i++) {
    const y = (l * (i + 0.5)) / n;
    const s = side(1, i);
    if (i % 2) { wisp(P, s * 7, y + 2, 14 + 8 * hash(i), i, MOSS, 5); wisp(P, s * 4, y + 4, 10 + 6 * hash(i * 2), i + 4, MOSS, 4); cushion(P, s * 6, y + 5, 8.4, 7, i, { lw: 1.8 }); } else for (const d of [-1, 1]) P.add(smooth([[s * 8, y], [s * 8 + d * 5 + s * 3, y - 6], [s * 8 + d * 11 + s * 2, y - 1], [s * 8 + d * 5 + s * 2, y + 4]], 4), d < 0 ? LEAF[1] : LEAF[2], true, { lw: 1.6 });
  }
  cushion(P, 0, 4, 15, 8, 3, { lw: 1.8 });
}, O);

// ---------- the rest ----------
// the gecko's twig: (0, 0) its left end
export const twig = (w) => piece(`sm:twig:${w}`, [-44, -10, w + 20, 30], (P) => {
  const l = [[-40, 20], [-6, 10], [w * 0.5, 5], [w + 6, 4]];
  const b = P.add(poly(ribbon(l, (u) => 13 * (1 - 0.5 * u), { n: 8 })), lin(0, 0, 0, 16, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 2.2 });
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
  const b = P.add(poly(ribbon(l, (u) => 20 * Math.min(1, 0.1 + u * 4) - 7 * u, { n: 8 })), lin(0, 0, 0, 34, [[0, SKIN[1]], [0.5, SKIN[2]], [1, SKIN[4]]]), true, { lw: 2.4, lineClip: poly([[-8, -40], [w + 60, -40], [w + 60, 80], [-8, 80]]) });
  P.stroke(cr(l, false, 8).map(([x, y]) => [x, y - 4]), rgba(SKIN[0], 0.6), 2, { clip: b });
  P.stroke(cr(l, false, 8).map(([x, y]) => [x, y + 4]), rgba(SKIN[4], 0.5), 2, { clip: b });
  // (its near end goes into the ground)
  P.detail(poly([[-70, -20], [-4, -20], [-4, 60], [-70, 60]]), lin(-40, 0, -4, 0, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]), { comp: 'destination-out' });
  blanket(P, cr([[-30, 3], [-18, 0], [0, 0], [w * 0.36, 0], [w * 0.62, 1]], false, 6), (u) => 15 - 8 * u, 4, { line: false, up: 1.2, lw: 1.8 });
}, O);
// a beard of moss hanging from (0, 0), `l` long: long soft strands, each to its own length
export const beard = (l, seed) => piece(`sm:beard:${l}:${seed}`, [-22, -8, 22, l + 10], (P) => {
  const S = Array.from({ length: 6 }, (_, k) => {
    const x = -12.5 + k * 5;
    const m = l * (0.42 + 0.58 * Math.cos((k - 2.5 + 0.8 * (hash(seed) - 0.5)) * 0.46) * (0.66 + 0.34 * hash(seed * 3 + k * 2.1)));
    const s = 1.6 * Math.sin(seed * 2 + k * 1.4);
    return [poly(ribbon([[x, -4], [x + s, m * 0.35], [x - s * 0.4, m * 0.72], [x + s * 0.5 - x * 0.12, m]], (v) => 9 * (1 - 0.94 * v ** 1.3), { n: 8 })), k];
  });
  const day = (k) => lin(0, 0, 0, l, [[0, MOSS[k % 2 ? 4 : 3]], [0.4, MOSS[k % 2 ? 3 : 2]], [1, MOSS[k % 2 ? 2 : 1]]]);
  for (const [b, k] of [...S.filter((q) => q[1] % 2), ...S.filter((q) => !(q[1] % 2))]) P.add(b, day(k), true, { lw: 1.3 });
}, O);
