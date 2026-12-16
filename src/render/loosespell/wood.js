// Moonleaf Grove's wood and everything you climb: the ground with water always moving under its roots, the Moon Tree and
// its two-sided crown, the library tree, the Starchime, and the ledges: books, a broom, a tea set, dreams. Each is painted
// once. A thing that stands has (0, 0) at its foot; a ledge has it at the middle of its top; a hanging thing at its top.
import { piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, soft, smooth, TAU, INK, SILVER, LIT, DARK, MOSS, STONE, SOIL, GOLD, PLUM, FOX, ROSE, CREAM, OAK, TEAL, O, heap, thread, own, wood, knot, moonleaf, leaves, word, plaque, boards } from './paint.js';

// ---------- the ground ----------
// how deep the water runs under the path
export const STREAM = 52;
// One stretch of it: `pts` the top line ([x, y], x from this stretch's west end), `K` where that end is in the world (so
// stones and roots fall in the same places either side of a join), y measured from `top`.
// (Everything is shaded along the line of the path, never by how high it is, so a stretch on a slope meets the next.)
export const ground = (K, pts, w, top, H, sky) => Object.assign(piece(`lo:ground:${K}:${pts.join(';')}:${w}:${H}`, [-3, top - 14, w + 3, H], (P) => {
  const g = (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1); return pts.at(-1)[1]; };
  const ease = (x) => (g(x - 30) + g(x - 10) + g(x + 10) + g(x + 30)) / 4;
  const X = []; for (let x = -24; x <= w + 24; x += 6) X.push(x);
  const far = []; for (let x = -150; x <= w + 150; x += 10) far.push(x);
  const body = P.add(poly([...X.map((x) => [x, g(x)]), [w + 24, H + 30], [-24, H + 30]]), lin(0, sky, 0, sky + 300, [[0, SOIL[1]], [1, SOIL[2]]]), false);
  const cells = (size, f) => { for (let i = Math.floor((K - 70) / size); i <= (K + w + 70) / size; i++) f((i + 0.5) * size - K, i); };
  const run = (d, k = 0) => far.map((x) => [x, ease(x) + d + k * Math.sin((x + K) * 0.011) + k * 0.5 * Math.sin((x + K) * 0.027 + 2)]);
  // light in the top of the earth, and two long soft folds of it going down into the shade
  P.stroke(run(22), rgba(SOIL[0], 0.8), 30, { clip: body, blur: 9 });
  P.stroke(run(170), rgba(SOIL[3], 0.34), 130, { clip: body, blur: 24 });
  P.stroke(run(94, 7), rgba(SOIL[0], 0.34), 12, { clip: body, blur: 5 });
  P.stroke(run(146, 10), rgba(SOIL[0], 0.22), 10, { clip: body, blur: 5 });
  // the water: its channel, its light along the top (what moves on it is drawn live)
  const bed = X.map((x) => [x, ease(x) + STREAM + 4 * Math.sin((x + K) * 0.017) + 2 * Math.sin((x + K) * 0.041)]);
  const up = (d) => bed.map(([x, y]) => [x, y + d]);
  P.stroke(up(1), rgba(SOIL[3], 0.7), 23, { clip: body, blur: 2.4 });
  P.stroke(bed, TEAL[4], 16, { clip: body });
  P.stroke(bed, TEAL[3], 13.6, { clip: body });
  P.stroke(up(-2), TEAL[2], 7, { clip: body, blur: 1.6 });
  P.stroke(up(-5), rgba(TEAL[0], 0.8), 1.8, { clip: body, blur: 0.5 });
  // silver roots going down to drink, one here and one there
  cells(230, (x0, i) => {
    const n = i * 2.3;
    const x = x0 + 80 * (hash(n * 1.3) - 0.5);
    const y = g(x) + 6;
    const d = hash(n * 4) > 0.5 ? 1 : -1;
    const l = STREAM - 8;
    for (const [t, q] of [[[[x, y], [x + d * 8, y + l * 0.36], [x + d * 4, y + l * 0.7], [x + d * 10, y + l]], 6], [[[x + d * 7, y + l * 0.32], [x - d * 7, y + l * 0.58], [x - d * 12, y + l * 0.9]], 3.6]]) {
      const c = cr(t, false, 8);
      const r = P.detail(poly(ribbon(c, (u) => q * (1 - 0.66 * u), { n: 1 })), SILVER[3], { clip: body });
      P.stroke(c.map(([a, b]) => [a - q * 0.2, b]), rgba(SILVER[0], 0.7), q * 0.34, { clip: r, blur: 0.5 });
    }
  });
  // cellars, where there's earth enough and far apart: somebody's jam, somebody's lost spells, a book gone to bed
  cells(620, (x0, i) => {
    const x = x0 + 60 * (hash(i * 2.7) - 0.5);
    const y = g(x) + 112;
    if (y + 40 > H || Math.abs(g(x - 70) - g(x + 70)) > 2) return;
    const wall = cr([[x - 48, y + 21], [x - 53, y + 2], [x - 36, y - 18], [x, y - 26], [x + 37, y - 17], [x + 54, y + 2], [x + 48, y + 21]], false, 7);
    P.detail(ell(x, y, 62, 34), rgba('#ffd8b0', 0.34), { clip: body, blur: 16 });
    const room = P.detail(poly(wall), rad(x, y + 4, 62, [[0, '#ffe8c0'], [0.55, '#f4b8a4'], [1, '#b888b4']]), { clip: body });
    P.stroke(wall, rgba(SOIL[3], 0.8), 2.4, { clip: body });
    P.detail(soft(x - 56, y + 17, 112, 8, 2), lin(0, y + 17, 0, y + 25, [[0, OAK[1]], [1, OAK[3]]]), { clip: room });
    const kind = ((i % 3) + 3) % 3;
    const o = { stroke: 1 }; void o;
    const jar = (a, b, p, q, r, C) => { const s = soft(a, b, p, q, r); P.detail(s, lin(a, 0, a + p, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), { stroke: own(C[2]), slw: 1.2 }); return s; };
    if (kind === 0) for (const [dx, C, h] of [[-30, ROSE, 14], [-11, GOLD, 18], [9, TEAL, 13], [29, PLUM, 16]]) { const s = jar(x + dx - 6.6, y + 17 - h, 13.2, h, 3.4, C); P.detail(soft(x + dx - 5.4, y + 14 - h, 10.8, 4.4, 1.6), CREAM[1], { stroke: own(CREAM[3]), slw: 1 }); P.stroke([[x + dx - 3.6, y + 21 - h], [x + dx - 3.6, y + 13]], rgba('#ffffff', 0.75), 1.7, { clip: s }); }
    if (kind === 1) for (const [dx, dy, r, C] of [[-25, 6, 10, TEAL], [5, 2, 14, PLUM], [32, 7, 9, GOLD]]) { P.detail(ell(x + dx, y + dy, r + 7, r + 7), rgba(C[0], 0.6), { clip: room, blur: 4 }); P.detail(ell(x + dx, y + dy, r, r), rad(x + dx, y + dy + r * 0.3, r, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), { stroke: own(C[2]), slw: 1.2 }); P.stroke(cr([[x + dx - r * 0.6, y + dy], [x + dx - r * 0.42, y + dy - r * 0.46], [x + dx, y + dy - r * 0.68]], false, 5), '#ffffff', 1.5); P.detail(soft(x + dx - 4, y + dy - r - 4, 8, 5, 1.4), OAK[2], { stroke: own(OAK[2]), slw: 1 }); }
    if (kind === 2) {
      jar(x - 36, y + 3, 66, 15, 4, OAK);
      P.detail(poly(cr([[x - 18, y + 6], [x - 18, y - 6], [x - 2, y - 9], [x + 14, y - 6], [x + 14, y + 6]], true, 5)), lin(0, y - 9, 0, y + 5, [[0, CREAM[0]], [1, CREAM[2]]]), { stroke: own(CREAM[3]), slw: 1.2 });
      const q = poly(cr([[x - 28, y + 3], [x, y - 1], [x + 28, y + 3], [x + 29, y + 14], [x - 29, y + 14]], true, 5));
      P.detail(q, lin(0, y - 2, 0, y + 15, [[0, ROSE[1]], [1, ROSE[2]]]), { stroke: own(ROSE[2]), slw: 1.2 });
      P.stroke(cr([[x - 28, y + 6], [x, y + 2.6], [x + 28, y + 6]], false, 6), CREAM[0], 3, { clip: q });
      P.detail(ell(x + 41, y + 1, 13, 13), rgba(GOLD[0], 0.8), { clip: room, blur: 4 }); jar(x + 37.4, y + 8, 7.2, 9.4, 2, CREAM); P.detail(ell(x + 41, y + 3.6, 1.9, 3.6), GOLD[2]);
    }
    // (the light comes from within: its edges a little deeper)
    P.stroke(wall, rgba('#a878ac', 0.5), 9, { clip: room, blur: 4 });
  });
  // the moss, hanging over the edge of the earth in soft drips
  const under = []; for (let x = w + 24; x >= -24; x -= 4) { const q = x + K; under.push([x, g(x) + 15 + 4 * Math.sin(q * 0.05) + 5 * Math.max(0, Math.sin(q * 0.19 + 2 * Math.sin(q * 0.03))) ** 2]); }
  P.stroke(under.map(([x, y]) => [x, y + 2]), rgba(SOIL[4], 0.4), 5, { clip: body, blur: 2.4 });
  const turf = P.add(poly([...X.map((x) => [x, g(x)]), ...under]), MOSS[3], false);
  P.stroke(far.map((x) => [x, g(x) + 9]), MOSS[2], 9, { clip: turf, blur: 2.6 });
  P.stroke(under.map(([x, y]) => [x, y - 1]), rgba(MOSS[4], 0.7), 4, { clip: turf, blur: 1.6 });
  // flagstones set in it, each following the ground
  cells(58, (x0, i) => {
    const n = i * 1.93;
    const a = x0 - 27 + 4 * (hash(n) - 0.5);
    const b = x0 + 26 + 4 * (hash(n * 2.2) - 0.5);
    const d = 9 + 2 * hash(n * 3.3);
    const c = mixHex(STONE[1], STONE[2], 0.3 + 0.6 * hash(n * 4));
    const s = P.detail(poly(cr([[a + 4, g(a + 4) - 0.6], [(a + b) / 2, g((a + b) / 2) - 0.8], [b - 4, g(b - 4) - 0.6], [b + 0.6, g(b) + d * 0.5], [b - 5, g(b - 5) + d], [(a + b) / 2, g((a + b) / 2) + d + 0.8], [a + 5, g(a + 5) + d], [a - 0.6, g(a) + d * 0.5]], true, 5)), c, { stroke: own(STONE[3]), slw: 1.1 });
    P.stroke([[a + 2, g(a) + d], [(a + b) / 2, g((a + b) / 2) + d + 0.6], [b - 2, g(b) + d]], rgba(STONE[4], 0.6), 4, { clip: s, blur: 1.4 });
    P.stroke([[a, g(a) + 1], [(a + b) / 2, g((a + b) / 2) + 0.8], [b, g(b) + 1]], STONE[0], 2.4, { clip: s });
  });
  // a tuft of moss in every other crack
  cells(116, (x0, i) => { const x = x0 + 29; for (let k = 0; k < 4; k++) { const h = hash(i * 3 + k * 1.3); const q = x - 4 + k * 2.8; P.stroke(cr([[q, g(q) + 3], [q + (k - 1.5) * 0.8, g(q) - 2 - 3 * h], [q + (k - 1.5) * 2.2, g(q) - 4 - 5 * h]], false, 4), [MOSS[2], MOSS[1]][k % 2], 1.7); } });
}, O), { plant: false });

// ---------- the Moon Tree ----------
export const CROWN_R = 184;
// where each of its leaves hangs: [x, y, size, which way, which]
export const CROWN_LEAVES = Array.from({ length: 150 }, (_, i) => { const q = i * 2.39996; const d = Math.sqrt((i + 0.5) / 150) * (CROWN_R - 16); return [Math.cos(q) * d, Math.sin(q) * d, 13 + 4 * hash(i * 2.1), Math.PI / 2 + 1.1 * (hash(i * 1.7) - 0.5), i]; }).sort((a, b) => b[1] - a[1]);
// Its crown, one side of every leaf: `lit` silver, or the dark side. The same leaves in the same places, so the one can be
// laid over the other. (0, 0) the moon's middle.
// (A heap of foliage, soft as cloud, with leaves standing out round its rim and a few lying on it.)
const bumps = (r, deep) => poly(Array.from({ length: 30 * 8 }, (_, i) => { const q = (i / 240) * TAU; const k = Math.floor(i / 8); const u = (i % 8) / 8; const b = r + deep * (0.7 + 0.5 * hash(k * 3.1)) * Math.sin(Math.PI * u) ** 0.8; return [Math.cos(q) * b, Math.sin(q) * b]; }));
export const crown = (lit) => piece(`lo:crown:${lit ? 1 : 0}`, [-216, -216, 216, 216], (P) => {
  const C = lit ? LIT : DARK;
  for (let i = 0; i < 26; i++) { const q = ((i + 0.6 * hash(i * 2.3)) / 26) * TAU; const r = 12 + 2.6 * hash(i * 1.7); moonleaf(P, Math.cos(q) * (CROWN_R - 10), Math.sin(q) * (CROWN_R - 10), r, q + 0.8 * (hash(i) - 0.5), Math.sin(q) > 0.3 ? [C[1], C[2], C[3], C[4], C[5], C[5]] : C, { lw: 2.2 }); }
  const disc = P.add(bumps(CROWN_R - 9, 10), rad(-58, -70, CROWN_R * 1.62, [[0, C[0]], [0.36, C[1]], [0.72, C[2]], [1, C[3]]]), true, { lw: 2.2 });
  // soft heaps of it, each lit on its shoulder and tucked in shade beneath
  for (let k = 0; k < 34; k++) {
    const q = k * 2.39996 + 1;
    const d = Math.sqrt((k + 0.5) / 34) * (CROWN_R - 16);
    const [x, y, r] = [Math.cos(q) * d, Math.sin(q) * d, 34 + 16 * hash(k * 3.3)];
    P.detail(ell(x + r * 0.2, y + r * 0.66, r * 0.95, r * 0.5), rgba(C[4], lit ? 0.24 : 0.34), { clip: disc, blur: 8 });
    P.detail(ell(x - r * 0.2, y - r * 0.3, r * 0.8, r * 0.46, -0.3), rgba(C[0], lit ? 0.42 : 0.3), { clip: disc, blur: 7 });
  }
  // the moon's seas
  for (const [x, y, rx, ry] of [[-60, -74, 48, 34], [58, -44, 34, 40], [-80, 40, 36, 44], [30, 72, 54, 32]]) P.detail(ell(x, y, rx, ry), rgba(lit ? '#8cc0d4' : '#585ca6', 0.34), { clip: disc, blur: 12 });
  // leaves lying on it, in among the light
  const T = [C[0], mixHex(C[0], C[1], 0.5), mixHex(C[1], C[2], 0.5), C[2], C[3], C[3]];
  for (const [x, y, s, a, i] of CROWN_LEAVES) if (i % 6 === 1 && Math.hypot(x, y) < CROWN_R - 34) moonleaf(P, x, y, s * 0.86, a, T, { line: false, vein: true });
  // round like a ball, not flat like a plate
  P.detail(disc, rad(-50, -60, CROWN_R * 1.5, [[0, rgba('#ffffff', lit ? 0.2 : 0.1)], [0.5, rgba('#ffffff', 0)], [0.8, rgba('#5c60a8', 0.05)], [1, rgba('#5c60a8', 0.3)]]));
}, O);
// one leaf, for the ones turning over
export const turning = (lit) => piece(`lo:turn:${lit ? 1 : 0}`, [-16, -16, 16, 16], (P) => { moonleaf(P, 0, -11.7, 13, Math.PI / 2, lit ? LIT : DARK, { line: false }); }, O);
export const fallen = (k) => piece(`lo:fallen:${k}`, [-8, -8, 8, 8], (P) => { moonleaf(P, -5, 0, 5.4, 0, [LIT, DARK, [...LIT.slice(1), DARK[1]]][k], { lw: 1.5 }); }, O);

// how wide the trunk is where somebody might hide behind it
export const TRUNK = 50;
// its trunk: (0, 0) its top inside the crown, `h` down to its foot, the toes of its roots spread over the plaza
export const moontrunk = (h) => piece(`lo:moontrunk:${h}`, [-176, -8, 176, h + 14], (P) => {
  for (const [d, l, q, s] of [[-1, 158, 24, 3], [1, 150, 22, 7], [-1, 96, 30, 4], [1, 92, 28, 5]]) wood(P, [[d * 26, h - 78], [d * 46, h - 34], [d * l * 0.72, h - 8], [d * l, h + 8]], 46, q * 0.34, { seed: s, marks: 0.4 });
  const b = wood(P, [[0, h + 24], [2, h - 60], [-3, h * 0.5], [4, h * 0.2], [0, -20]], TRUNK * 2, 78, { seed: 11, flare: 0.5 });
  knot(P, -14, h * 0.4, 13, 17, b);
}, { lw: 2.6 });
// the eight moons somebody carved up it: `k` how far round (0 new, 4 full), `on` the one it is now
// (moonlight let into the wood, pale till its turn comes; nothing cut out of it)
export const carving = (k, on) => piece(`lo:carving:${k}:${on ? 1 : 0}`, [-12, -12, 12, 12], (P) => {
  const ring = Array.from({ length: 29 }, (_, i) => [Math.cos((i / 28) * TAU) * 7.8, Math.sin((i / 28) * TAU) * 7.8]);
  P.stroke(ring, on ? GOLD[2] : rgba(SILVER[4], 0.5), 1.1);
  const a = (k / 8) * TAU;
  const N = 12;
  const pts = [];
  const edge = (i) => { const y = -1 + (2 * i) / N; const s = Math.sqrt(1 - y * y); const [l, r] = a <= Math.PI ? [Math.cos(a) * s, s] : [-s, -Math.cos(a) * s]; return [l * 7.2, r * 7.2, y * 7.2]; };
  for (let i = 0; i <= N; i++) { const [l, , y] = edge(i); pts.push([l, y]); }
  for (let i = N; i >= 0; i--) { const [, r, y] = edge(i); pts.push([r, y]); }
  if (k) P.detail(k === 4 ? ell(0, 0, 7.2, 7.2) : poly(pts), on ? lin(0, -8, 0, 8, [[0, GOLD[0]], [1, GOLD[1]]]) : lin(0, -8, 0, 8, [[0, SILVER[3]], [1, LIT[3]]]));
}, O);
export const HOLLOW = [-14, 0.4]; // the hollow a candle sleeps in: x, and how far down the trunk

// A bough out of the trunk: `w` its flat top, `d` which side of the trunk it's on, `root` how much further in it starts.
// (0, 0) the middle of its top.
export const bough = (w, d, root) => piece(`lo:bough:${w}:${d}:${root}`, [-w / 2 - 74, -50, w / 2 + 74, 92], (P) => {
  const X = (u) => d * (-w / 2 + u * w); // 0 at the trunk, 1 at the tip
  const tip = X(1);
  const twig = cr([[tip - d * 10, 6], [tip + d * 14, 2], [tip + d * 26, -14]], false, 6);
  thread(P, twig, 4.6, SILVER[3]);
  const b = P.add(poly([[X(0) - d * root, -2], [X(0.1), 0], [X(1), 0], ...cr([[tip + d * 6, 5], [X(0.94), 13], [X(0.5), 24], [X(0.16), 40], [X(0) - d * root * 0.6, 62], [X(0) - d * root, 66]], false, 6)]), lin(0, -2, 0, 50, [[0, SILVER[0]], [0.3, SILVER[2]], [1, SILVER[3]]]), true, { lw: 2.4 });
  P.stroke(cr([[X(0) - d * root, 34], [X(0.16), 24], [X(0.5), 15], [X(1), 8]], false, 6), rgba(SILVER[4], 0.5), 12, { clip: b, blur: 4 });
  for (let k = 0; k < 5; k++) { const u = 0.1 + k * 0.19; const y = 9 + 16 * (1 - u) * hash(k * 3); P.band(b, [[X(u), y - 3], [X(u) + d * 2, y + 1], [X(u + 0.01), y + 6]], (q) => 2.2 * Math.sin(Math.PI * q), rgba(SILVER[4], 0.6)); }
  P.stroke([[X(0) - d * root, 1], [X(1), 1]], SILVER[0], 2.4, { clip: b });
  // moss along the top, and leaves at the tip
  for (let k = 0; k < w / 34; k++) { const x = -w / 2 + 12 + k * 34 + 10 * hash(k * 2.7 + w); P.detail(poly(cr([[x - 11, -0.4], [x, -2.6], [x + 11, -0.4], [x + 9, 4], [x + 3, 6.4], [x - 3, 4], [x - 8, 5.4]], true, 5)), lin(0, -2, 0, 6, [[0, MOSS[1]], [1, MOSS[3]]])); }
  leaves(P, tip + d * 34, -18, 25, 3, LIT, { r: 8 });
  leaves(P, tip - d * 14, 30, 17, 6, LIT, { r: 7 });
}, { lw: 2.4 });
// the tree's own limbs, up through the moon to each perch: `ends` [x, y] from the moon's middle
export const LIMB_FOOT = 206; // how far down they go before they're the trunk
export const limbs = (ends) => piece(`lo:limbs:${ends.join(';')}`, [-200, -150, 200, 260], (P) => {
  const C = SILVER;
  for (const [i, [x, y]] of [...ends.entries()].sort((a, b) => Math.abs(b[1][0]) - Math.abs(a[1][0]))) {
    const d = Math.sign(x) || 0;
    wood(P, d ? [[d * 10, 190], [d * 30, 168], [x * 0.66, y + 30], [x * 0.9, y + 12]] : [[2, 240], [1, 178], [-5, 140], [6, (y + 150) / 2], [x, y + 12]], d ? 30 : 97, d ? 11 : 10, { seed: i + 3, C });
    for (const [tx, ty, ex, ey] of d ? [[x * 0.5, y + 44, x * 0.86, y + 58], [x * 0.72, y + 24, x * 0.6, y - 34]] : [[3, y + 50, 52, y + 14], [-3, y + 70, -50, y + 34], [0, y + 14, -34, y - 60], [0, y + 14, 40, y - 74]]) wood(P, [[tx, ty], [(tx + ex) / 2 + 4, (ty + ey) / 2 + 5], [ex, ey]], 9, 3, { seed: i + 9, C, marks: 0.4 });
    // (a leaf or two at the end of every twig)
    for (const [ex, ey] of d ? [[x * 0.86, y + 58], [x * 0.6, y - 34]] : [[52, y + 14], [-50, y + 34], [-34, y - 60], [40, y - 74]]) for (const [q, r] of [[-Math.PI / 2 - 1.1 * Math.sign(ex), 5], [-Math.PI / 2 + 0.5 * Math.sign(ex), 8]]) moonleaf(P, ex, ey + 1, r, q, LIT, { lw: 1.6 });
  }
}, O);
// The town knitted the Moon Tree a scarf, the winter it looked cold. It hides where the crown sits down on the trunk.
// (0, 0) the middle of it; its loose end is its own piece, and swings.
const STRIPES = [ROSE[2], CREAM[1], PLUM[2], CREAM[1]];
const knit = (P, b, x0, x1, y0, y1) => { for (let y = y0 + 2.5, j = 0; y < y1; y += 5, j++) for (let x = x0 + (j % 2) * 3; x < x1; x += 6) P.stroke([[x - 2.4, y - 1.6], [x, y + 1], [x + 2.4, y - 1.6]], rgba(INK, 0.16), 1.1, { clip: b }); };
export const scarf = () => piece('lo:scarf', [-58, -18, 64, 20], (P) => {
  const b = P.add(poly([...cr([[-46, -11], [-20, -7], [10, -6], [53, -12]], false, 6), ...cr([[55, 0], [54, 10], [12, 15], [-20, 14], [-47, 9], [-49, 0]], false, 6)]), ROSE[2], true, { lw: 2.6 });
  for (let x = -52, k = 0; x < 58; x += 11, k++) P.detail(poly([[x, -20], [x + 11, -20], [x + 8, 22], [x - 3, 22]]), STRIPES[k % 4], { clip: b });
  knit(P, b, -50, 56, -14, 17);
  P.detail(rect(-52, -20, 112, 42), lin(-50, 0, 56, 0, [[0, rgba('#ffffff', 0.22)], [0.4, rgba('#ffffff', 0)], [1, rgba(DARK[3], 0.46)]]), { clip: b });
  P.stroke(cr([[-46, 9], [-20, 13], [12, 14], [54, 9]], false, 6), rgba(DARK[4], 0.3), 4, { clip: b, blur: 1.6 });
}, O);
export const scarfend = () => piece('lo:scarfend', [-14, -8, 14, 62], (P) => {
  const b = P.add(poly([[-7, -2], [7, -2], [10, 46], [-9, 47]]), ROSE[2], true, { lw: 2.4 });
  for (let y = -4, k = 0; y < 50; y += 9, k++) P.detail(rect(-14, y, 28, 9), STRIPES[k % 4], { clip: b });
  knit(P, b, -10, 11, -2, 47);
  for (const x of [-7, -2.4, 2.4, 7.4]) { thread(P, [[x, 46], [x * 1.1, 54]], 1.8, CREAM[1]); }
  P.add(poly(cr([[-10, -5], [0, -7], [10, -5], [11, 4], [0, 8], [-10, 5]], true, 5)), PLUM[2], true, { lw: 2.2 }); P.detail(ell(-3, -2, 4, 1.8), rgba('#ffffff', 0.4));
}, O);

// Things that floated off and were never seen again. They're all up here, going round the moon. (0, 0) each one's middle.
export const LOST = 7;
export const lost = (k) => piece(`lo:lost:${k}`, [-20, -20, 20, 20], (P) => {
  const i = (lw = 2.1) => ({ lw });
  if (k === 0) { // a sock
    const b = P.add(poly(cr([[-8, -14], [3, -14], [4, 0], [13, 5], [12, 12], [-2, 12], [-8, 6]], true, 5)), CREAM[1], true, i());
    for (const y of [-12, -5, 2]) P.detail(rect(-12, y, 18, 3.6), ROSE[2], { clip: b }); P.detail(ell(12, 9, 5, 6), TEAL[2], { clip: b });
  } else if (k === 1) { // an umbrella, open
    thread(P, cr([[0, -8], [0, 10], [3, 14], [7, 11]], false, 5), 2.2, OAK[1]);
    const b = P.add(poly([...cr([[-17, 0], [-12, -10], [0, -15], [12, -10], [17, 0]], false, 6), ...cr([[17, 0], [12, -3], [6, 0]], false, 4), ...cr([[6, 0], [0, -3], [-6, 0]], false, 4), ...cr([[-6, 0], [-12, -3], [-17, 0]], false, 4)]), TEAL[2], true, i());
    P.detail(poly([[-6, 0], [0, -15], [6, 0], [0, -3]]), TEAL[1], { clip: b }); P.stroke(cr([[-13, -5], [-8, -11], [-1, -13]], false, 4), rgba('#ffffff', 0.7), 1.8, { clip: b });
  } else if (k === 2) { // a kettle
    thread(P, cr([[-8, -5], [-7, -14], [7, -14], [8, -5]], false, 6), 2, OAK[2]);
    P.add(poly(cr([[9, 2], [17, -6], [19, -3], [12, 8]], false, 4)), GOLD[3], true, i(1.8));
    const b = P.add(poly(cr([[-11, 10], [-12, 2], [-7, -6], [7, -6], [12, 2], [11, 10]], true, 5)), lin(-12, 0, 12, 0, [[0, GOLD[1]], [0.5, GOLD[2]], [1, GOLD[3]]]), true, i());
    P.stroke(cr([[-8, 5], [-8, 0], [-5, -3]], false, 4), rgba('#ffffff', 0.8), 2, { clip: b }); P.add(ell(0, -7, 2.4, 2), PLUM[2], true, i(1.4));
  } else if (k === 3) { // one boot
    const b = P.add(poly(cr([[-8, -13], [3, -13], [4, 1], [13, 5], [13, 12], [-8, 12]], true, 4)), PLUM[2], true, i());
    P.detail(rect(-12, 9, 28, 5), PLUM[4], { clip: b }); P.detail(rect(-12, -14, 18, 5), CREAM[1], { clip: b }); for (const y of [-5, 0]) P.stroke([[-2, y], [4, y + 1]], GOLD[1], 1.5, { clip: b });
  } else if (k === 4) { // the key to something
    P.stroke([[-2, 0], [15, 0]], own(GOLD[2]), 4.6); P.stroke([[11, 0], [11, 5]], own(GOLD[2]), 4.2); P.stroke([[15, 0], [15, 4]], own(GOLD[2]), 4.2);
    P.add(ell(-8, 0, 7.4, 7.4), GOLD[2], true, i()); P.stroke([[-2, 0], [15, 0]], GOLD[2], 3); P.stroke([[11, 0], [11, 5]], GOLD[2], 2.6); P.stroke([[15, 0], [15, 4]], GOLD[2], 2.6);
    P.detail(ell(-8, 0, 3.4, 3.4), '#bcc4ec'); P.stroke(cr([[-13, -1], [-11, -5], [-7, -6]], false, 4), GOLD[0], 1.5);
  } else if (k === 5) { // somebody's pillow
    const b = P.add(poly(cr([[-16, -9], [0, -8], [16, -9], [14, 0], [16, 9], [0, 8], [-16, 9], [-14, 0]], true, 5)), lin(0, -10, 0, 10, [[0, '#ffffff'], [1, '#c8d4f4']]), true, i());
    for (const x of [-9, 0, 9]) P.stroke([[x, -10], [x, 10]], rgba(ROSE[2], 0.8), 2, { clip: b });
  } else { // a clock, still going
    P.add(poly([[-9, -9], [-12, -14], [-6, -13]]), GOLD[3], true, i(1.6)); P.add(poly([[9, -9], [12, -14], [6, -13]]), GOLD[3], true, i(1.6));
    P.add(ell(0, 0, 12, 12), ROSE[2], true, i()); P.detail(ell(0, 0, 8.8, 8.8), CREAM[0]);
    P.stroke([[0, 0], [0, -6]], INK, 1.8); P.stroke([[0, 0], [4, 2]], INK, 1.8); P.stroke(cr([[-9, -3], [-6, -8], [-1, -10]], false, 4), rgba('#ffffff', 0.8), 1.8);
  }
}, O);
// a perch in among the leaves: a short limb, trodden flat
export const perch = (w) => piece(`lo:perch:${w}`, [-w / 2 - 26, -20, w / 2 + 26, 34], (P) => {
  const b = P.add(poly(cr([[-w / 2, 0], [0, -0.4], [w / 2, 0], [w / 2 + 5, 6], [w / 2 - 6, 13], [0, 17], [-w / 2 + 6, 13], [-w / 2 - 5, 6]], true, 5)), lin(0, 0, 0, 17, [[0, SILVER[0]], [0.5, SILVER[2]], [1, SILVER[3]]]), true, { lw: 2.2 });
  P.stroke([[-w / 2, 1.2], [w / 2, 1.2]], SILVER[0], 2.2, { clip: b });
  for (let k = 0; k < w / 34; k++) P.band(b, [[-w / 2 + 14 + k * 34, 5], [-w / 2 + 18 + k * 34, 9], [-w / 2 + 17 + k * 34, 13]], (q) => 2 * Math.sin(Math.PI * q), rgba(SILVER[4], 0.6));
  for (const d of [-1, 1]) for (const [x, y, a, r] of [[w / 2 - 2, 12, 1.1, 9], [w / 2 + 4, 4, 0.3, 8]]) moonleaf(P, d * x, y, r, d > 0 ? a : Math.PI - a, LIT, { lw: 2 });
}, O);
// on top of the moon: boards somebody carried all the way up here, and a sign to prove it
export const crest = (w) => piece(`lo:crest:${w}`, [-w / 2 - 10, -78, w / 2 + 10, 24], (P) => {
  for (const d of [-1, 1]) wood(P, [[d * (w / 2 - 14), 26], [d * (w / 2 - 16), 6]], 9, 8, { marks: 0 });
  boards(P, -w / 2, 0, w, 10, { seed: 4, C: OAK });
  wood(P, [[-40, 4], [-40, -40]], 6, 5, { marks: 0.5 });
  plaque(P, -22, -54, 96, 32, { stalk: false });
  word(P, 'YOU ARE ON', -22, -56, 8.2); word(P, 'THE MOON', -22, -43.4, 9);
}, O);
// a lantern on a cord `len` long
export const lantern = (len) => piece(`lo:lantern:${len}`, [-14, -3, 14, len + 34], (P) => {
  thread(P, [[0, -2], [0, len + 3]], 1.3, SILVER[3]);
  const b = P.add(poly(cr([[-5, len + 2], [5, len + 2], [11, len + 13], [5, len + 25], [-5, len + 25], [-11, len + 13]], true, 5)), rad(0, len + 14, 15, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), true, { lw: 2 });
  for (const x of [-4.4, 0, 4.4]) P.stroke(cr([[x * 0.6, len + 2], [x * 1.4, len + 13], [x * 0.6, len + 25]], false, 5), rgba(GOLD[4], 0.55), 1.1, { clip: b });
  P.add(rect(-5, len - 1, 10, 4), PLUM[3], true, { lw: 1.5 }); P.add(rect(-5, len + 24, 10, 3.4), PLUM[3], true, { lw: 1.5 });
  P.stroke([[0, len + 27], [0, len + 33]], PLUM[2], 2);
}, O);

// ---------- the library tree ----------
const BOOKS = [ROSE, TEAL, PLUM, FOX, GOLD, MOSS, STONE];
// one book standing on a shelf, its spine to you: foot at (x, y)
const spine = (P, x, y, w, h, C, lean = 0, clip = null) => {
  const R = ([p, q]) => [x + p * Math.cos(lean) - q * Math.sin(lean), y + p * Math.sin(lean) + q * Math.cos(lean)];
  const b = P.add(poly([[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]].map(R)), lin(x - w / 2, 0, x + w / 2, 0, [[0, C[1]], [0.4, C[2]], [1, mixHex(C[2], C[3], 0.6)]]), !clip, { lw: 1.4, ...(clip ? { clip } : {}) });
  const cl = { clip: clip ? [b, clip] : b };
  if (clip) P.stroke([[w / 2, 0], [w / 2, -h], [-w / 2, -h]].map(R), rgba(own(C[2]), 0.8), 0.9, { clip });
  for (const v of [0.2]) P.stroke([[-w / 2, -h * v], [w / 2, -h * v]].map(R), C === GOLD ? PLUM[3] : GOLD[1], 1.3, cl);
  P.stroke([[-w * 0.28, -1], [-w * 0.28, -h]].map(R), rgba('#ffffff', 0.4), 1, cl);
};
// A wide old birch with its shelves grown into it. (0, 0) its foot; `up` how high the reading shelf is, `sw` how wide,
// `off` where the shelf's west end is.
export const library = (up, sw, off) => piece(`lo:library:${up}:${sw}:${off}`, [-176, -up - 218, 186, 14], (P) => {
  for (const [d, l] of [[-1, 78], [1, 84]]) wood(P, [[d * 16, -54], [d * 30, -20], [d * l * 0.7, -5], [d * l, 8]], 30, 8, { seed: d + 4, marks: 0.3 });
  // limbs up into the leaves
  wood(P, [[-8, -up + 20], [-40, -up - 60], [-86, -up - 112]], 24, 9, { seed: 8 });
  wood(P, [[8, -up + 20], [36, -up - 70], [84, -up - 126]], 26, 9, { seed: 9 });
  leaves(P, -98, -up - 124, 60, 2, LIT, { r: 11, sq: 0.72 }); leaves(P, 98, -up - 138, 62, 4, LIT, { r: 11, sq: 0.72 });
  wood(P, [[0, 20], [-2, -up * 0.4], [2, -up], [0, -up - 132]], 70, 40, { seed: 21, flare: 0.36, marks: 0.7 });
  leaves(P, 0, -up - 152, 78, 7, LIT, { r: 12, sq: 0.74 });
  // three hollows with shelves in them, crammed
  for (const [j, y] of [-72, -138, -204].entries()) {
    const W = 46 - j * 2;
    const line = cr([[-W / 2, y], [-W / 2, y - 32], [-W * 0.3, y - 45], [0, y - 48], [W * 0.3, y - 45], [W / 2, y - 32], [W / 2, y]], false, 5);
    P.stroke(line, own(SILVER[3]), 6.4); P.stroke(line, SILVER[0], 4.6);
    const arch = P.detail(poly(line), lin(0, y - 46, 0, y, [[0, '#f6c8a8'], [0.5, '#ffe2b4'], [1, '#f0c0b0']]));
    for (let x = -W / 2 + 4, k = 0; x < W / 2 - 3; k++) { const h = hash(j * 9 + k * 2.3); const bw = 6.4 + 3.6 * hash(j * 3 + k); if (hash(j * 5 + k * 7.7) > 0.14) spine(P, x + bw / 2, y, bw, 22 + 11 * h, BOOKS[Math.floor(hash(j * 11 + k * 3.1) * 7)], h > 0.86 ? -0.2 : 0, arch); x += bw + 1; }
    P.add(rect(-W / 2 - 5, y - 1, W + 10, 6), SILVER[2], true, { lw: 1.8 }); P.detail(rect(-W / 2 - 5, y - 1, W + 10, 2), SILVER[0]);
  }
  // the reading shelf across it, on two brackets
  for (const d of [-1, 1]) wood(P, [[d * 18, -up + 58], [d * 50, -up + 34], [d * 74, -up + 10]], 11, 8, { marks: 0.3, seed: d });
  boards(P, off, -up, sw, 11, { seed: 2 });
}, { lw: 2.4 });
// the books that stand along the reading shelf, behind you: `k` a run of them
export const row = (k, w) => piece(`lo:row:${k}:${w}`, [-3, -34, w + 8, 2], (P) => {
  for (let x = 2, i = 0; x < w - 8; i++) { const h = hash(k * 13 + i * 2.1); const bw = 7.4 + 4 * hash(k * 7 + i); spine(P, x + bw / 2, 0, bw, 18 + 12 * h, BOOKS[Math.floor(hash(k * 3 + i * 1.7) * 7)], 0); x += bw + 1.4; }
}, O);
// a book that is also a step, open and face up: (0, 0) the middle of its top
export const bookstep = (w, k) => piece(`lo:bookstep:${w}:${k}`, [-w / 2 - 8, -6, w / 2 + 8, 26], (P) => {
  const C = [ROSE, TEAL, PLUM][k % 3];
  const a = w / 2;
  const cover = P.add(poly([[-a - 3, 3], ...cr([[-a - 2, 14], [-a * 0.5, 16], [-5, 20], [5, 20], [a * 0.5, 16], [a + 2, 14]], false, 4), [a + 3, 3]]), lin(0, 2, 0, 20, [[0, C[2]], [1, C[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[-a, 13], [-a * 0.5, 15], [-5, 19], [5, 19], [a * 0.5, 15], [a, 13]], false, 4), rgba(C[4], 0.5), 2.4, { clip: cover, blur: 0.8 });
  for (const d of [-1, 1]) P.detail(poly([[d * (a + 3), 8], [d * (a + 3), 17], [d * (a - 8), 17]]), GOLD[2], { clip: cover });
  for (const d of [-1, 1]) {
    const pg = P.add(poly([...cr([[d * a, 0], [d * a * 0.5, -0.4], [d * 8, 0.4], [0, 4]], false, 5), ...cr([[0, 15], [d * 8, 12.4], [d * a * 0.5, 10.6], [d * a, 10.4]], false, 5)]), lin(0, 0, 0, 14, [[0, CREAM[0]], [0.4, CREAM[1]], [1, CREAM[3]]]), true, { lw: 1.5 });
    for (const v of [4.6, 7.8]) P.stroke(cr([[0, v + 4.2], [d * 8, v + 1.6], [d * a * 0.5, v], [d * a, v]], false, 5), rgba(CREAM[4], 0.6), 0.9, { clip: pg });
    P.stroke(cr([[d * 1, 5], [d * 8, 1.4], [d * a, 1]], false, 5), '#ffffff', 1.6, { clip: pg });
  }
}, O);
// a page at its end, lifting as it flaps (pivot at its spine side)
export const page = (d) => piece(`lo:page:${d}`, [-30, -10, 30, 10], (P) => {
  P.add(poly(cr([[0, -1], [d * 14, -4], [d * 25, -2], [d * 26, 1], [d * 13, 1], [0, 2]], true, 4)), lin(0, -4, 0, 2, [[0, '#ffffff'], [1, CREAM[2]]]), true, { lw: 1.4 });
  for (const k of [0, 1]) P.stroke([[d * 6, -1.4 + k * 1.4], [d * 20, -2.4 + k * 1.6]], rgba(CREAM[5], 0.4), 0.7);
}, O);
// a little book flying home: its two covers are its wings, this is one of them
export const flier = (k, side) => piece(`lo:flier:${k}:${side}`, [-15, -10, 15, 10], (P) => {
  const C = BOOKS[k % 7];
  const d = side;
  P.add(poly([[0, -6], [d * 12, -7.4], [d * 13, 5.4], [0, 7]]), C[2], true, { lw: 1.6 });
  P.detail(poly([[d * 1, -4.6], [d * 10.6, -6], [d * 11.4, 4], [d * 1, 5.6]]), CREAM[1]);
  for (const v of [-2.6, 0, 2.6]) P.stroke([[d * 2.6, v], [d * 9.4, v - 0.8]], rgba(CREAM[5], 0.5), 0.8);
}, O);

// ---------- the broom line ----------
// A long broom with a running board, a bell and a lamp: (0, 0) the middle of what you stand on, its bristles to the west
export const broom = (w) => piece(`lo:broom:${w}`, [-w / 2 - 54, -26, w / 2 + 34, 34], (P) => {
  const a = w / 2;
  const tail = P.add(poly(cr([[-a + 4, -2], [-a - 12, -7], [-a - 34, -13], [-a - 48, -10], [-a - 44, -2], [-a - 50, 6], [-a - 42, 12], [-a - 47, 20], [-a - 30, 22], [-a - 10, 16], [-a + 4, 11]], true, 4)), lin(-a - 46, 0, -a, 0, [[0, GOLD[1]], [0.5, GOLD[2]], [1, GOLD[3]]]), true, { lw: 2.4 });
  for (let k = 0; k < 12; k++) { const v = k / 11; P.stroke(cr([[-a + 2, lerp(0, 9, v)], [-a - 20, lerp(-7, 16, v)], [-a - 48, lerp(-12, 21, v)]], false, 5), rgba(k % 3 ? GOLD[4] : GOLD[0], 0.6), 1.3, { clip: tail }); }
  const h = P.add(poly(ribbon([[-a, 4.5], [0, 4.2], [a + 14, 4.5], [a + 26, 1]], (u) => 9.4 - 2 * u, { n: 8 })), lin(0, 0, 0, 9, [[0, OAK[0]], [0.4, OAK[1]], [1, OAK[3]]]), true, { lw: 2.4 });
  P.stroke([[-a, 1.4], [a + 10, 1.4]], rgba('#ffffff', 0.6), 1.4, { clip: h });
  for (const x of [-30, 4, 40]) P.stroke([[x, 6], [x + 13, 6]], rgba(OAK[4], 0.5), 1, { clip: h });
  // the binding
  for (const x of [-a - 8, -a - 3, -a + 2]) { P.stroke([[x, -5.4], [x - 1, 13.4]], own(ROSE[2]), 4.6); P.stroke([[x, -5], [x - 1, 13]], ROSE[2], 3.2); }
  // a running board hung under it, for when there's a queue
  for (const x of [-a * 0.5, a * 0.6]) { thread(P, [[x, 8], [x, 20]], 1.5, SILVER[2]); }
  boards(P, -a * 0.6, 19, a * 1.32, 5, { seed: 6, lw: 2, C: PLUM });
  // the lamp on its nose
  P.stroke([[a + 22, 3], [a + 24, 12]], own(OAK[2]), 2);
  P.add(ell(a + 24, 17, 5.4, 6), rad(a + 24, 17, 7, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.8 });
}, O);
// where it stops: a post, a sign, and the timetable nobody can read
export const stop = () => piece('lo:stop', [-48, -88, 48, 3], (P) => {
  wood(P, [[0, 4], [0, -50]], 7, 6, { marks: 0.5 });
  plaque(P, 0, -64, 62, 32, { stalk: false });
  word(P, 'BROOM', 0, -66, 8.4); word(P, 'STOP', 0, -53.4, 8.4);
  P.add(rect(-9, -42, 18, 22), CREAM[1], true, { lw: 1.7 }); for (let k = 0; k < 5; k++) P.stroke([[-6, -38 + k * 3.6], [6 - 4 * hash(k), -38 + k * 3.6]], rgba(CREAM[5], 0.6), 1);
}, O);

// ---------- Elowen's tea set ----------
export const saucer = (w, k) => piece(`lo:saucer:${w}:${k}`, [-w / 2 - 6, -5, w / 2 + 6, 24], (P) => {
  const a = w / 2;
  const C = [ROSE, TEAL, PLUM][k % 3];
  const b = P.add(poly(cr([[-a, 0], [-a * 0.5, 1.6], [0, 2], [a * 0.5, 1.6], [a, 0], [a + 2, 3], [a * 0.72, 10], [a * 0.34, 14], [a * 0.3, 19], [-a * 0.3, 19], [-a * 0.34, 14], [-a * 0.72, 10], [-a - 2, 3]], true, 4)), lin(0, 0, 0, 19, [[0, CREAM[0]], [0.45, CREAM[2]], [1, CREAM[4]]]), true, { lw: 2.4 });
  P.stroke(cr([[-a, 2.4], [-a * 0.7, 7], [0, 10], [a * 0.7, 7], [a, 2.4]], false, 6), C[2], 3, { clip: b });
  P.stroke(cr([[-a, 5.8], [-a * 0.7, 10.6], [0, 13.4], [a * 0.7, 10.6], [a, 5.8]], false, 6), rgba(GOLD[2], 0.9), 1.3, { clip: b });
  P.stroke(cr([[-a + 2, 1], [0, 2.6], [a - 2, 1]], false, 6), '#ffffff', 2, { clip: b });
}, O);
export const teacup = (k) => piece(`lo:teacup:${k}`, [-16, -24, 22, 3], (P) => {
  const C = [ROSE, TEAL, PLUM][k % 3];
  const ear = cr([[10, -15], [18, -15], [17, -6], [8, -4]], false, 6);
  thread(P, ear, 2.6, CREAM[1]);
  const b = P.add(poly(cr([[-12, -19], [12, -19], [11, -8], [6, -1], [5, 2], [-5, 2], [-6, -1], [-11, -8]], true, 4)), lin(-12, 0, 12, 0, [[0, CREAM[0]], [0.5, CREAM[1]], [1, CREAM[3]]]), true, { lw: 2 });
  P.stroke([[-12, -12], [12, -12]], C[2], 3, { clip: b });
  P.add(ell(0, -19, 12, 3), CREAM[0], true, { lw: 1.8 }); P.detail(ell(0, -18.6, 10, 2), OAK[2]);
}, O);
// the pot, pouring (it's tipped by whoever draws it): (0, 0) its middle
export const SPOUT = [29, -9];
export const teapot = () => piece('lo:teapot', [-34, -32, 36, 22], (P) => {
  const ear = cr([[-17, -8], [-29, -8], [-28, 8], [-15, 9]], false, 6);
  thread(P, ear, 4, PLUM[1]);
  P.add(poly(cr([[13, 6], [22, 0], [25, -10], [31, -11], [29, 2], [17, 13]], true, 4)), PLUM[2], true, { lw: 2.2 });
  const b = P.add(poly(cr([[-10, -14], [10, -14], [19, -4], [19, 8], [11, 17], [-11, 17], [-19, 8], [-19, -4]], true, 5)), rad(-6, -6, 30, [[0, PLUM[0]], [0.4, PLUM[1]], [1, PLUM[3]]]), true, { lw: 2.4 });
  for (const [x, y] of [[-6, 3], [9, 2]]) { P.detail(poly(cr([[x + 2.4, y - 5], [x - 3, y - 3.4], [x - 4, y + 1.6], [x, y + 5], [x + 4, y + 3.6], [x, y + 1], [x - 0.6, y - 2.4]], true, 4)), GOLD[1], { clip: b }); }
  P.add(poly(cr([[-11, -14], [0, -20], [11, -14], [0, -11]], true, 5)), PLUM[1], true, { lw: 2 }); P.add(ell(0, -23, 3.4, 3.4), GOLD[2], true, { lw: 1.7 });
  P.stroke(cr([[-14, 2], [-13, -6], [-7, -11]], false, 5), rgba('#ffffff', 0.8), 2, { clip: b });
}, O);
// the cushion with a lifting spell in it: (0, 0) its middle on the floor
export const cushion = (w) => piece(`lo:cushion:${w}`, [-w / 2 - 9, -20, w / 2 + 9, 5], (P) => {
  const a = w / 2 + 3;
  const b = P.add(poly(cr([[-a, -14], [-a * 0.5, -15.4], [0, -15.6], [a * 0.5, -15.4], [a, -14], [a - 2, -7], [a, 1], [a * 0.5, 3], [0, 3.4], [-a * 0.5, 3], [-a, 1], [-a + 2, -7]], true, 4)), lin(0, -16, 0, 4, [[0, ROSE[1]], [0.4, ROSE[2]], [1, ROSE[3]]]), true, { lw: 2.3 });
  for (const x of [-12, 0, 12]) { P.stroke([[x - 3, -14], [x, -7], [x + 3, -14]], rgba(ROSE[4], 0.5), 1.3, { clip: b }); P.detail(ell(x, -7, 2, 2), GOLD[1]); P.detail(ell(x, -6.4, 1.2, 1.2), GOLD[3]); }
  for (const d of [-1, 1]) for (const y of [-14, 1]) { P.add(ell(d * a, y, 3, 3), GOLD[2], true, { lw: 1.6 }); P.detail(ell(d * a - 0.7, y - 0.8, 1.1, 1.1), GOLD[0]); }
  P.stroke([[-a + 4, -13], [a - 4, -13]], rgba('#ffffff', 0.65), 1.7, { clip: b });
}, O);

// ---------- what Celeste is dreaming ----------
// a dream you can stand on: half cloud, half pillow
export const dream = (w, k) => piece(`lo:dream:${w}:${k}`, [-w / 2 - 16, -10, w / 2 + 16, 42], (P) => {
  const a = w / 2;
  const C = [['#ffffff', '#f2ecff', '#d4ccf8', '#a8a0e4', '#7a74c0'], ['#ffffff', '#fff0f6', '#f8cce0', '#d8a0c8', '#a074ac'], ['#ffffff', '#ecfaff', '#c4e4f8', '#94bce4', '#6c8cc4']][k % 3];
  const puffs = [[-a + 4, 9, 13], [-a * 0.56, 18, 16], [0, 21, 17], [a * 0.52, 18, 16], [a - 4, 9, 13]];
  P.add(poly([[-a - 6, 3], ...cr([[-a, -1], [-a * 0.5, 0.4], [0, 0], [a * 0.5, 0.4], [a, -1]], false, 5), [a + 6, 3], [a + 2, 14], [-a - 2, 14]]), C[1], true, { lw: 2.4 });
  for (const [x, y, r] of puffs) P.add(ell(x, y, r, r * 0.84), lin(0, y - r, 0, y + r, [[0, C[1]], [1, C[2]]]), true, { lw: 2.2 });
  P.detail(poly(cr([[-a - 2, 3], [0, 1], [a + 2, 3], [a - 6, 14], [0, 17], [-a + 6, 14]], true, 5)), C[1]);
  P.stroke(cr([[-a, 1.4], [0, 2], [a, 1.4]], false, 5), C[0], 3.4);
  // stitched along its seam, like a pillowcase
  P.stroke(cr([[-a + 4, 8], [0, 10.6], [a - 4, 8]], false, 8), rgba(C[3], 0.9), 1.5, { dash: [5, 5] });
  for (const [x, y, r] of puffs.slice(1, 4)) P.stroke(cr([[x - r * 0.4, y + r * 0.42], [x, y + r * 0.6], [x + r * 0.44, y + r * 0.4]], false, 5), rgba(C[3], 0.5), 3, { blur: 1.2 });
}, O);
const starPts = (y, R, r) => Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + (i / 10) * TAU; const l = i % 2 ? r : R; return [Math.cos(q) * l, y + Math.sin(q) * l]; });
// what hangs under each: a star, a sleeping moon, a small cloud
export const mobile = (k) => piece(`lo:mobile:${k}`, [-13, -2, 13, 43], (P) => {
  thread(P, [[0, 0], [0, 20]], 1, SILVER[1]);
  if (k % 3 === 0) P.add(smooth(starPts(30, 10, 4.6), 3), rad(-2, 27, 12, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.9 });
  if (k % 3 === 1) {
    const arc = (R, dx, ry) => Array.from({ length: 13 }, (_, i) => { const q = -1.9 + (i / 12) * 3.8; return [-Math.cos(q) * R + dx, 30 + Math.sin(q) * ry]; });
    P.add(poly([...arc(9.6, 1, 9.6), ...arc(5, 4.4, 8).reverse()]), lin(-9, 0, 6, 0, [[0, LIT[0]], [1, LIT[2]]]), true, { lw: 1.9 });
  }
  if (k % 3 === 2) {
    const c = new Path2D(); for (const [x, y, r] of [[-5.4, 31, 4.6], [0, 27.6, 6], [5.6, 30.6, 5]]) c.addPath(ell(x, y, r, r * 0.92)); c.addPath(soft(-9, 30, 18.6, 5.6, 2.8));
    P.add(c, lin(0, 21, 0, 36, [[0, '#ffffff'], [1, '#d8dcf8']]), true, { lw: 1.8 }); P.detail(ell(-1.4, 25.4, 3, 1.6, -0.3), '#ffffff');
  }
}, O);

// ---------- the Starchime ----------
// A tall thin silver tree you climb round: `h` to its top, `sides` its landings ([x, y, w] from its foot). (0, 0) its foot.
export const starchime = (h, sides) => piece(`lo:starchime:${h}:${sides.join(';')}`, [-196, -h - 8, 196, 14], (P) => {
  for (const [d, l] of [[-1, 70], [1, 74]]) wood(P, [[d * 12, -50], [d * 26, -18], [d * l * 0.7, -4], [d * l, 8]], 26, 7, { seed: d + 9, marks: 0.3 });
  for (const [x, y, w] of sides) {
    const d = Math.sign(x) || 1;
    if (Math.abs(x) > 40) { wood(P, [[d * 8, y + 70], [d * 44, y + 44], [x + d * w * 0.1, y + 6]], 18, 10, { seed: Math.round(-y) }); wood(P, [[d * 6, y + 12], [x, y + 8]], 12, 9, { seed: 3 }); } else for (const s of [-1, 1]) wood(P, [[s * 6, y + 62], [s * 38, y + 36], [x + s * w * 0.34, y + 6]], 15, 9, { seed: s + 5 });
  }
  wood(P, [[0, 18], [8, -h * 0.28], [-8, -h * 0.6], [0, -h]], 56, 34, { seed: 31, flare: 0.36 });
}, { lw: 2.4 });
export const landing = (w, k) => piece(`lo:landing:${w}:${k}`, [-w / 2 - 22, -14, w / 2 + 22, 30], (P) => {
  for (const d of [-1, 1]) leaves(P, d * (w / 2 - 2), 13, 13, k + d, LIT, { r: 6 });
  boards(P, -w / 2, 0, w, 10, { seed: k + 12 });
}, O);
export const chime = (k) => piece(`lo:chime:${k}`, [-12, -2, 12, 46], (P) => {
  const len = [14, 22, 9][k % 3];
  thread(P, [[0, 0], [0, len]], 1, SILVER[1]);
  const C = [GOLD, LIT, ROSE][k % 3];
  const b = P.add(poly(starPts(len + 10, 10, 4.6)), lin(-9, len, 9, len + 20, [[0, C[0]], [0.5, C[1]], [1, C[3]]]), true, { lw: 1.9 });
  P.stroke([[-3, len + 5], [0, len + 9], [-5, len + 14]], rgba('#ffffff', 0.7), 1.3, { clip: b });
}, O);

// ---------- the ways up ----------
export const ladder = (h) => piece(`lo:ladder:${h}`, [-17, -6, 17, h + 2], (P) => {
  for (const x of [-10, 10]) { thread(P, [[x, -3], [x, h]], 2.8, CREAM[3]); P.stroke([[x - 0.6, -3], [x - 0.6, h]], CREAM[0], 1); }
  for (let y = 10; y < h - 4; y += 17) { P.add(soft(-13, y, 26, 5, 2.4), OAK[1], true, { lw: 2 }); P.detail(rect(-12, y + 2.8, 24, 2), OAK[3]); P.detail(rect(-12, y + 0.6, 24, 1), OAK[0]); }
}, O);
export const vine = (h) => piece(`lo:vine:${h}`, [-20, -6, 20, h + 2], (P) => {
  const c = Array.from({ length: Math.ceil(h / 8) + 1 }, (_, i) => [2.6 * Math.sin(i * 0.5), Math.min(h, i * 8) - 2]);
  thread(P, c, 5, MOSS[4]); P.stroke(c.map(([x, y]) => [x - 1.2, y]), MOSS[2], 1.8);
  for (let y = 16, k = 0; y < h - 8; y += 33, k++) moonleaf(P, (k % 2 ? -1 : 1) * 2, y, 6.6 + 1.6 * hash(k * 2.1), k % 2 ? Math.PI - 0.4 : 0.4, LIT, { lw: 1.9 });
}, O);
// moonlight, plaited
export const beam = (h) => piece(`lo:beam:${h}`, [-12, -6, 12, h + 2], (P) => {
  for (const [d, C] of [[0, LIT[3]], [Math.PI, LIT[1]]]) { const c = Array.from({ length: Math.ceil(h / 4) + 1 }, (_, i) => [4 * Math.sin(i * 0.42 + d), Math.min(h, i * 4) - 2]); thread(P, c, 3.8, C); P.stroke(c.map(([x, y]) => [x - 0.8, y]), '#ffffff', 1); }
}, O);
// the Starchime's pull-cord, beaded
export const cord = (h) => piece(`lo:cord:${h}`, [-12, -6, 12, h + 2], (P) => {
  thread(P, [[0, -3], [0, h]], 3.8, PLUM[1]);
  for (let y = 2; y < h; y += 6) P.stroke([[-1.8, y], [1.8, y + 3]], PLUM[3], 1.2);
  for (let y = 24, k = 0; y < h - 6; y += 52, k++) { const C = [GOLD, LIT, ROSE][k % 3]; P.add(ell(0, y, 6, 6), C[1], true, { lw: 2 }); P.detail(ell(1.4, y + 1.6, 3.6, 3.4), rgba(C[3], 0.7)); P.detail(ell(-1.8, y - 2, 1.8, 1.4), '#ffffff'); }
}, O);

// ---------- the loose ones ----------
const TALL = [14, 10, 18];
export const candle = (k) => piece(`lo:candle:${k}`, [-9, -16, 9, 13], (P) => {
  const h = TALL[k % 3];
  const b = P.add(poly(cr([[-4.6, -h + 8], [-1, -h + 6.6], [4.6, -h + 8], [5, 4], [4.4, 9], [-4.4, 9], [-5, 4]], true, 4)), lin(-5, 0, 5, 0, [[0, '#ffffff'], [0.5, CREAM[2]], [1, CREAM[3]]]), true, { lw: 1.9 });
  P.stroke([[-4, -h + 8.6], [-3.4, -h + 14], [-2.6, -h + 8.8], [1, -h + 8.8], [1.8, -h + 16], [2.8, -h + 8.8]], CREAM[0], 1.6, { clip: b });
  P.stroke([[0, -h + 7.4], [0.4, -h + 4]], INK, 1.5);
}, O);
export const WICK = TALL.map((h) => -h + 3); // where its flame starts
export const net = () => piece('lo:net', [-20, -74, 20, 3], (P) => {
  const hoop = Array.from({ length: 21 }, (_, i) => [Math.cos((i / 20) * TAU) * 13.6, -58 + Math.sin((i / 20) * TAU) * 4.6]);
  thread(P, [[0, 2], [0, -44]], 3, OAK[1]);
  const bag = P.add(poly(cr([[-13, -58], [13, -58], [10, -42], [2, -33], [-7, -42]], true, 5)), rgba('#e8f0ff', 0.42), true, { lw: 1.6 });
  for (let k = -4; k < 5; k++) { P.stroke([[k * 5, -60], [k * 5 + 12, -32]], rgba(SILVER[4], 0.7), 0.9, { clip: bag }); P.stroke([[k * 5, -60], [k * 5 - 12, -32]], rgba(SILVER[4], 0.7), 0.9, { clip: bag }); }
  thread(P, hoop, 2.2, OAK[2]);
}, O);
// a broom the size brooms are, for the one that sweeps the plaza and the ones asleep on the rack: (0, 0) its bristles' end
export const besom = (k = 0) => piece(`lo:besom:${k}`, [-13, -66, 13, 3], (P) => {
  const C = [GOLD, FOX, ROSE][k % 3];
  thread(P, [[0, -18], [0, -63]], 3.2, OAK[1]); P.stroke([[-0.8, -18], [-0.8, -63]], OAK[0], 1);
  const b = P.add(poly(cr([[-4, -22], [4, -22], [8, -10], [10, 0], [4, -1], [0, 1.4], [-4, -1], [-10, 0], [-8, -10]], true, 4)), lin(0, -22, 0, 0, [[0, C[3]], [0.5, C[2]], [1, C[1]]]), true, { lw: 2 });
  for (let i = -3; i <= 3; i++) P.stroke([[i, -22], [i * 2.8, 1]], rgba(i % 2 ? C[4] : C[0], 0.6), 1, { clip: b });
  P.stroke([[-5, -20], [5, -20]], own(PLUM[1]), 4.2); P.stroke([[-4.6, -20], [4.6, -20]], PLUM[1], 2.6);
}, O);
// a moth as pale as paper: one wing (it beats); the other is this one turned round
export const wing = () => piece('lo:wing', [-1, -9, 11, 8], (P) => {
  P.add(poly(cr([[0, 0], [4, -7], [9.4, -6.4], [9, -1], [7, 1.6], [7.4, 6], [3.4, 5.6]], true, 4)), lin(0, -7, 0, 6, [[0, LIT[0]], [1, LIT[3]]]), true, { lw: 1.3 });
  P.detail(ell(6.4, -3, 1.5, 1.3), PLUM[1]);
}, O);
export const woodPieces = () => [crown(true), crown(false), turning(true), turning(false), scarf(), scarfend(), ...Array.from({ length: LOST }, (_, k) => lost(k)), page(1), page(-1), teapot(), stop(), net(), wing(), ...[0, 1, 2].flatMap((k) => [fallen(k), candle(k), besom(k), chime(k), mobile(k), teacup(k)])];
