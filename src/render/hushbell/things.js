// The Whispering Glade's big things: the floor with its sleeping bulbs, the great bud (shut, and open), the fairies' tree and
// everything they stole for it, the doors, the pool's bank, the puddle kids' boots, and poems, crumpled and not.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, INK, BLUE, GREEN, PLUM, CREAM, ROSE, GOLD, APRI, LILAC, BUTTER, EARTH, walk, curl, stem, leaf, bluebell, word, petal, cord } from './paint.js';
import { crown as heapOf } from '../farkit.js';

const O = { lw: 1.9 };

// ---------- the floor ----------
// A stretch of it: `K` where its left end is along the map (what's in the earth goes by that, so stretches meet); `pts` the
// ground line from there, well past both ends; `H` how deep to paint. Shaded along the line of the ground, never by
// height, so a stretch on a slope meets the next one exactly. (Never planted: it is the floor.)
export const bed = (K, pts, w, top, H) => Object.assign(piece(`gl:bed:${K}:${pts.join(';')}:${w}:${H}`, [-3, top - 20, w + 3, H], (P) => {
  const g = (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1); return pts.at(-1)[1]; };
  const run = (f, step = 5) => { const out = []; for (let x = -50; x <= w + 50; x += step) out.push([x, f(x)]); return out; };
  const world = (step, pad, fn) => { for (let k = Math.floor((K - pad) / step); k <= (K + w + pad) / step; k++) fn(k, k * step - K); };
  const body = P.add(poly([...run(g), [w + 50, H + 40], [-50, H + 40]]), EARTH[2], false);
  P.stroke(run((x) => g(x) + 36, 8), rgba(EARTH[0], 0.8), 46, { clip: body, blur: 12 });
  for (const [d, c] of [[180, EARTH[3]], [330, EARTH[4]]]) P.stroke(run((x) => g(x) + d, 8), c, 160, { clip: body, blur: 26 });
  // the earth lies in soft beds
  for (const [i, [d, c, a]] of [[50, EARTH[0], 0.5], [84, EARTH[3], 0.4], [116, EARTH[1], 0.5]].entries()) P.stroke(run((x) => { const q = x + K; return g(x) + d + 6 * Math.sin(q * 0.02 + i * 2) + 3 * Math.sin(q * 0.047 + i); }, 8), rgba(c, a), 12, { clip: body, blur: 4 });
  // next year's bluebells, asleep in it: one here, one a good way off
  world(236, 60, (k, x0) => {
    const h = hash(k * 4.4);
    const x = x0 + 130 * h;
    const y = g(x) + 78 + 22 * hash(k * 2.2);
    const r = 9 + 3 * hash(k * 7);
    const C = [LILAC, APRI, ROSE, BUTTER][Math.floor(hash(k * 1.3) * 4)];
    P.detail(ell(x, y, r * 2.4, r * 2), rad(x, y, r * 2.4, [[0, rgba(C[1], 0.34)], [1, rgba(C[1], 0)]]), { clip: body });
    for (const d of [-0.5, 0.1, 0.7]) P.stroke(cr([[x + d * r * 0.5, y + r * 0.8], [x + d * r, y + r * 1.5], [x + d * r * 1.2 + 2, y + r * 2.1]], false, 4), rgba(CREAM[2], 0.5), 1.2, { clip: body });
    cord(P, cr([[x, y - r * 1.2], [x + 2, y - r * 1.9], [x + 0.5, y - r * 2.4]], false, 4), 2, GREEN[2], { clip: body });
    const b = P.detail(smooth([[x, y - r * 1.6], [x + r * 0.5, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.5, y + r * 0.9], [x - r * 0.5, y + r * 0.9], [x - r, y + r * 0.1], [x - r * 0.5, y - r * 0.7]], 5), rad(x - r * 0.3, y - r * 0.3, r * 1.7, [[0, C[1]], [0.6, mixHex(C[2], EARTH[0], 0.3)], [1, mixHex(C[3], EARTH[1], 0.4)]]), { clip: body });
    P.stroke(cr([[x - r * 0.3, y - r * 0.6], [x - r * 0.5, y + r * 0.1], [x - r * 0.2, y + r * 0.6]], false, 5), rgba('#ffffff', 0.5), 2, { clip: b, blur: 0.7 });
  });
  // the turf: one thick soft pile, its underside in slow tongues, the light lying along its top
  P.stroke(run((x) => g(x) + 22), rgba(EARTH[4], 0.4), 18, { clip: body, blur: 6 });
  const low = (x) => { const q = x + K; return g(x) + 18 + 6 * Math.sin(q * 0.043) + 4 * Math.sin(q * 0.11 + 1) + 7 * Math.max(0, Math.sin(q * 0.0231 + 2)) ** 3; };
  const turf = P.add(poly([...run((x) => g(x) - 0.6), ...run(low).reverse()]), lin(0, 0, 0, 1, [[0, GREEN[2]], [1, GREEN[2]]]), true, { lw: 1.9 });
  P.stroke(run((x) => low(x) - 1), rgba(GREEN[3], 0.95), 11, { clip: turf, blur: 3 });
  P.stroke(run((x) => low(x) + 1), rgba(GREEN[4], 0.6), 5, { clip: turf, blur: 1.6 });
  P.stroke(run((x) => g(x) + 3), rgba(GREEN[1], 0.95), 7, { clip: turf, blur: 2 });
  P.stroke(run((x) => g(x) + 0.8), GREEN[0], 2, { clip: turf, blur: 0.5 });
  world(44, 40, (k, x0) => { const x = x0 + 26 * hash(k * 2.3); const s = 12 + 8 * hash(k * 3.7); P.detail(ell(x, g(x) + 9 + 3 * hash(k), s, 3.4), rgba(GREEN[0], 0.4), { clip: turf, blur: 2 }); });
  // fine grass along the edge, in tufts
  world(4, 20, (k, x) => { const h = hash(k * 0.71); const t = 0.5 + 0.5 * Math.sin(k * 0.31) * Math.sin(k * 0.083 + 1); const l = 2.5 + 7.5 * h * t; P.stroke(cr([[x, g(x) + 2], [x + (h - 0.5) * 2, g(x) - l * 0.6], [x + (h - 0.5) * 7, g(x) - l]], false, 3), h > 0.62 ? GREEN[1] : GREEN[2], 1.6); });
}, O), { plant: false });

// ---------- the pool ----------
// Its two banks: two pale stones, reeds and a sweep of long leaves; (0, 0) the water's edge, `d` which side
export const poolside = (d) => piece(`gl:poolside:${d}`, [-54, -48, 54, 20], (P) => {
  for (const [a, l, w] of [[-1.95, 34, 6], [-1.36, 44, 6], [-1.62, 38, 5], [-1.1, 30, 6]]) leaf(P, -d * 24, 10, l, w, a + d * 0.12, { lw: 1.4, bend: d * 0.4 });
  for (const [x, y, r] of [[-d * 8, 6, 13], [d * 10, 10, 8]]) {
    const b = P.add(smooth([[x - r, y + r * 0.5], [x - r * 0.8, y - r * 0.3], [x - r * 0.1, y - r * 0.7], [x + r * 0.8, y - r * 0.3], [x + r, y + r * 0.5], [x, y + r * 0.7]], 6), lin(0, y - r, 0, y + r * 0.7, [[0, '#f8f4ff'], [0.5, '#d8d0f0'], [1, '#a9a0d0']]), true, { lw: 1.6 });
    P.detail(ell(x - r * 0.2, y - r * 0.4, r * 0.6, r * 0.2), rgba('#ffffff', 0.8), { clip: b, blur: 1 });
  }
}, O);
export const pad = (k) => piece(`gl:pad:${k}`, [-22, -14, 22, 8], (P) => {
  const r = 13 + 3 * k;
  const pts = Array.from({ length: 17 }, (_, i) => { const a = 0.3 + (i / 16) * (TAU - 0.5); return [Math.cos(a) * r, Math.sin(a) * r * 0.26]; });
  const b = P.add(poly([[0, 0], ...cr(pts, false, 3)]), lin(0, -4, 0, 4, [[0, GREEN[2]], [1, GREEN[1]]]), true, { lw: 1.5 });
  P.detail(ell(-r * 0.3, -1, r * 0.5, 1.2), rgba(GREEN[0], 0.7), { clip: b, blur: 0.8 });
  if (k) { for (const d of [-0.9, 0.9, -0.45, 0.45, 0]) P.add(smooth([[0, 0], [d * 7 - 2.4, -6 + Math.abs(d) * 3], [d * 9, -11 + Math.abs(d) * 6], [d * 7 + 2.4, -5 + Math.abs(d) * 3]], 4), d === 0 ? CREAM[0] : ROSE[1], true, { lw: 1.2 }); }
}, O);

// ---------- the fairies' tree ----------
// Blossom, in soft heaps run together [[x, y, rx, ry, how big its puffs]...], back to front, sun on its shoulders; a few
// sprays of it near enough to see the flowers.
const BLOOM = ['#fffaf2', '#ffeee0', '#ffdcce', '#fbc2bc', '#de9cb2'];
const flower = (P, x, y, r, a, o = {}) => {
  for (let j = 0; j < 5; j++) { const g = a + (j / 5) * TAU; P.detail(ell(x + Math.cos(g) * r * 0.62, y + Math.sin(g) * r * 0.56, r * 0.52, r * 0.44, g), j % 2 ? '#ffffff' : '#fff4ec', o); }
  P.detail(ell(x, y, r * 0.3, r * 0.26), '#ffcf86', o);
};
function blossoms(P, heaps, seed = 1, sprays = []) {
  for (const [i, [x, y, rx, ry, r]] of heaps.entries()) {
    const k = heaps.length > 1 ? i / (heaps.length - 1) : 1;
    const T = [mixHex(BLOOM[2], BLOOM[0], 0.3 + 0.5 * k), mixHex(BLOOM[3], BLOOM[2], 0.4 + 0.5 * k), mixHex(BLOOM[4], BLOOM[3], 0.5 + 0.3 * k)];
    heapOf(P, x, y, rx, ry, Math.max(9, Math.round((rx * ry) / (r * r * 0.52))), r, T, seed + i * 2.3, { line: true, shade: BLOOM[4], gloss: 0.42 });
  }
  for (const [i, [x, y]] of sprays.entries()) {
    for (const [dx, dy, a] of [[-11, 5, 2.7], [12, 4, 0.5]]) leaf(P, x + dx * 0.4, y + dy * 0.4, 13, 7, a, { line: false });
    for (const [dx, dy, r] of [[-6, 2, 5], [5, 4, 4.6], [0, -5, 5.6]]) { P.detail(ell(x + dx + 1, y + dy + 2, r, r * 0.8), rgba(BLOOM[4], 0.3), { blur: 1 }); flower(P, x + dx, y + dy, r, seed + i + dx); }
  }
}
export const crown = (k) => piece(`gl:crown:${k}`, k ? [-262, -60, 262, 90] : [-300, -276, 300, 70], (P) => {
  if (k) blossoms(P, [[-196, 14, 34, 18, 15], [192, 10, 36, 18, 15]], 7, [[-206, 8], [204, 6]]);
  else blossoms(P, [[-176, -66, 88, 52, 15], [180, -72, 90, 52, 15], [-92, -170, 88, 50, 15], [98, -178, 88, 48, 15], [0, -138, 118, 72, 16], [-136, -20, 78, 30, 13], [140, -22, 80, 30, 13], [-60, -76, 84, 48, 15], [70, -72, 88, 48, 15]], 3, [[-206, -92], [-104, -200], [-40, -140], [62, -206], [140, -134], [222, -82], [-140, -34], [44, -74], [-246, -44], [150, -30], [-84, -90], [16, -188]]);
}, O);
// its trunk, hung from under the loot: `h` down to its foot. It turned round once while it grew.
export const trunk = (h) => piece(`gl:trunk:${h}`, [-118, -20, 118, h + 8], (P) => {
  const L0 = cr([[-34, -18], [-30, h * 0.16], [-40, h * 0.36], [-24, h * 0.6], [-30, h * 0.82], [-74, h * 0.97], [-96, h + 4]], false, 10);
  const R0 = cr([[34, -18], [32, h * 0.16], [18, h * 0.36], [34, h * 0.6], [36, h * 0.82], [72, h * 0.97], [98, h + 4]], false, 10);
  const b = P.add(poly([...L0, ...R0.slice().reverse()]), lin(-46, 0, 48, 0, [[0, PLUM[0]], [0.24, PLUM[1]], [0.62, PLUM[2]], [1, PLUM[3]]]), true, { lw: 2.2 });
  // broad soft folds in the bark, turning round it as they go up
  for (let i = -5; i < 11; i++) {
    const y0 = (i * h) / 8;
    const pts = [];
    for (let j = 0; j <= 10; j++) { const u = j / 10; const y = y0 + u * h * 0.4; const q = clamp(Math.round((y / h) * (L0.length - 1)), 0, L0.length - 1); pts.push([lerp(L0[q][0], R0[q][0], u), y]); }
    const c = cr(pts, false, 5);
    P.stroke(c, rgba(PLUM[4], 0.24), 9 + 4 * hash(i + 9), { clip: b, blur: 3.4 });
    P.stroke(c.map(([x, y]) => [x - 1, y - 8]), rgba(PLUM[0], 0.5), 6, { clip: b, blur: 2.6 });
  }
  P.stroke(R0, rgba(PLUM[4], 0.5), 26, { clip: b, blur: 8 });
  P.stroke(L0.map(([x, y]) => [x + 3, y]), rgba('#fff2ee', 0.7), 5, { clip: b, blur: 2 });
  // its roots going down into the grass
  for (const [x0, x1] of [[-30, -60], [4, -8], [34, 58]]) P.stroke(cr([[x0 * 0.5, h * 0.76], [x0, h * 0.9], [x1, h + 6]], false, 6), rgba(PLUM[4], 0.34), 7, { clip: b, blur: 2.6 });
}, O);
// a bough off it, `w` long, running `dir`, its near end reaching `back` px in to the trunk: flat along its top
export const bough = (w, dir, back) => piece(`gl:bough:${w}:${dir}:${back}`, [dir > 0 ? -back - 24 : -60, -20, dir > 0 ? w + 60 : w + back + 24, 76], (P) => {
  const X = (u) => (dir > 0 ? u : w - u); // (u 0 the trunk's end)
  const pts = [[-back, 40], [-back * 0.4, 24], [4, 13], [w * 0.3, 9], [w * 0.7, 6], [w - 6, 5]].map(([u, y]) => [X(u), y]);
  const tip = curl(X(w - 6), 5, 15, dir > 0 ? 0.1 : Math.PI - 0.1, dir, 1.3, 30);
  const c = [...cr(pts, false, 8), ...tip.slice(1)];
  const b = P.add(poly(ribbon(c, (u) => lerp(30, 5, Math.min(1, u * 1.25)), { n: 1 })), lin(0, -2, 0, 34, [[0, PLUM[0]], [0.4, PLUM[1]], [1, PLUM[3]]]), true, { lw: 2 });
  P.stroke(c.map(([x, y]) => [x, y + 6]), rgba(PLUM[4], 0.4), 8, { clip: b, blur: 2.4 });
  // the top it has worn flat, with a few petals lying on it
  P.add(smooth([[X(-6), 2], [X(8), -1], [X(w * 0.5), -1], [X(w - 8), -1], [X(w), 3], [X(w * 0.5), 7], [X(0), 8]], 4), mixHex(PLUM[0], PLUM[1], 0.4), false);
  P.stroke([[X(4), 0.6], [X(w - 6), 0.6]], rgba('#fff6f0', 0.9), 2.2, { blur: 0.5 });
  for (let i = 0; i < w / 26; i++) P.detail(ell(6 + hash(i * 3 + w) * (w - 12), -0.6 + 3 * hash(i), 2.8, 1.3, hash(i) - 0.5), i % 3 ? APRI[1] : ROSE[1]);
  blossoms(P, [[X(w - 2), 24, 17, 10, 11], [X(w * 0.42), 20, 15, 7, 9]], w);
}, O);
// The nest they keep it all in, `w` wide: sticks, laces, a very long scarf. You stand on its rim.
export const nest = (w) => piece(`gl:nest:${w}`, [-w / 2 - 40, -20, w / 2 + 40, 88], (P) => {
  const q = w / 2;
  const b = P.add(poly([...cr([[-q - 4, 3], [-q * 0.6, 0], [0, 0], [q * 0.6, 0], [q + 4, 3]], false, 6), ...cr([[q + 2, 14], [q * 0.86, 36], [q * 0.52, 57], [0, 66], [-q * 0.52, 57], [-q * 0.86, 36], [-q - 2, 14]], false, 8)]), lin(0, 0, 0, 66, [[0, PLUM[1]], [0.5, PLUM[2]], [1, PLUM[3]]]), true, { lw: 2.2 });
  // woven round and round, the way a bird does it, with a few of the fairies' laces in it
  const C = [PLUM[1], PLUM[0], mixHex(PLUM[1], APRI[2], 0.5), PLUM[2], PLUM[0], mixHex(PLUM[1], PLUM[2], 0.5)];
  const lace = { 7: ROSE[1], 15: BLUE[1], 22: BUTTER[1], 29: GREEN[1] };
  for (let i = 0; i < 36; i++) {
    const y = 10 + 52 * ((i * 11) % 36) / 36;
    const m = (hash(i * 1.9) * 2 - 1) * q * 0.8;
    const l = 54 + 46 * hash(i * 5);
    const sagged = (x) => y * (1 - 0.42 * (x / q) ** 2) + 5 * Math.sin(x * 0.03 + i);
    const p = cr([m - l, m - l / 2, m, m + l / 2, m + l].map((x) => [x, sagged(x)]), false, 6);
    const c = lace[i] ?? C[i % 6];
    P.stroke(p.map(([x, z]) => [x, z + 1.8]), rgba(PLUM[4], 0.4), 4.6, { clip: b, blur: 0.8 });
    P.stroke(p, c, lace[i] ? 2.6 : 3.4, { clip: b });
    P.stroke(p.map(([x, z]) => [x, z - 0.9]), rgba('#fff6ee', 0.5), 0.9, { clip: b });
  }
  P.stroke(cr([[q, 16], [q * 0.84, 36], [q * 0.5, 56], [0, 65], [-q * 0.5, 56]], false, 8), rgba(PLUM[4], 0.4), 12, { clip: b, blur: 5 });
  // the rim, wound round with one very long stripy scarf
  const wool = [CREAM[1], '#f6b6bc'];
  const rim = P.add(poly(ribbon(cr([[-q - 6, 6], [-q * 0.5, 4.6], [0, 5], [q * 0.5, 4.6], [q + 6, 6]], false, 10), () => 11, { n: 1 })), wool[0], true, { lw: 1.9 });
  for (let x = -q - 20; x < q + 20; x += 30) P.detail(poly([[x, -4], [x + 15, -4], [x + 11, 14], [x - 4, 14]]), wool[1], { clip: rim });
  P.stroke([[-q - 6, 10], [q + 6, 10]], rgba(ROSE[4], 0.26), 4, { clip: rim, blur: 1.4 });
  P.stroke([[-q - 6, 1.8], [q + 6, 1.8]], rgba('#ffffff', 0.8), 2.4, { clip: rim, blur: 0.6 });
  // and its tail, hanging
  const t = P.add(smooth([[q - 4, 4], [q + 14, 8], [q + 17, 40], [q + 14, 62], [q, 60], [q + 1, 36]]), wool[0], true);
  for (const y of [20, 46]) P.detail(rect(q - 12, y, 40, 13), wool[1], { clip: t });
  P.stroke(cr([[q + 12, 10], [q + 14, 40], [q + 11, 62]], false, 5), rgba(ROSE[4], 0.22), 6, { clip: t, blur: 1.6 });
  for (let i = 0; i < 4; i++) cord(P, [[q + 2 + i * 3.6, 60], [q + 1 + i * 3.8, 68]], 1.8, i % 2 ? wool[1] : CREAM[2]);
}, O);
// what's piled up in it, behind you
export const heap = () => piece('gl:heap', [-150, -86, 150, 12], (P) => {
  const spoon = (x, y, a, l) => { const e = [x + Math.sin(a) * l, y - Math.cos(a) * l]; cord(P, [[x, y], e], 3, '#d8dcf0'); P.add(ell(e[0] + Math.sin(a) * 5, e[1] - Math.cos(a) * 5, 5.4, 8, a), lin(e[0] - 5, 0, e[0] + 5, 0, [[0, '#ffffff'], [0.5, '#d4d8ee'], [1, '#9498c4']]), true, { lw: 1.7 }); };
  // a hand mirror
  cord(P, [[-96, 8], [-108, -20]], 5.4, GOLD[2]);
  P.add(ell(-116, -38, 19, 22, -0.4), GOLD[1], true); P.add(ell(-116, -38, 14, 17, -0.4), lin(-130, -52, -102, -24, [[0, '#ffffff'], [0.5, '#cfe4ff'], [1, '#a8b0f0']]), true, { lw: 1.5 });
  P.stroke([[-124, -38], [-114, -50]], '#ffffff', 2.4); P.stroke([[-118, -32], [-110, -42]], '#ffffff', 1.4);
  // three spoons
  spoon(-66, 8, -0.42, 40); spoon(-58, 8, -0.06, 50); spoon(-48, 8, 0.34, 40);
  // Kestrel's lunchbox
  const box = P.add(soft(-26, -30, 54, 38, 6), lin(0, -30, 0, 8, [[0, '#ffb8b4'], [1, '#e2788c']]), true);
  P.detail(rect(-26, -20, 54, 4), rgba('#a8506c', 0.4), { clip: box });
  cord(P, cr([[-9, -30], [-7, -40], [9, -40], [11, -30]], false, 5), 3, GOLD[1]);
  P.add(soft(-4, -22, 11, 9, 2), GOLD[1], true, { lw: 1.5 });
  P.detail(ell(15, -5, 5, 5), CREAM[1]); P.detail(ell(15, -5, 2, 2), GOLD[1]);
  P.stroke([[-21, -26], [20, -26]], rgba('#ffffff', 0.7), 2, { clip: box });
  // a jar of jam (so it was true)
  const jar = P.add(soft(48, -26, 27, 34, 6), lin(48, 0, 75, 0, [[0, '#ffb0b4'], [0.5, '#ee7890'], [1, '#c0587c']]), true);
  P.detail(rect(48, -26, 27, 7), rgba('#ffffff', 0.5), { clip: jar });
  const lid = P.add(soft(45, -34, 33, 10, 4), CREAM[1], true, { lw: 1.7 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) P.detail(rect(46 + i * 8, -33 + j * 4.4, 8, 4.4), ROSE[2], { clip: lid });
  P.add(soft(53, -16, 17, 13, 2), CREAM[0], true, { lw: 1.3 }); P.detail(ell(61.5, -9, 3.6, 3.8), ROSE[3]); P.stroke([[61.5, -13], [63, -15]], GREEN[3], 1.6);
  // a paper crown, a button as big as a plate
  const cr0 = P.add(poly([[92, 8], [88, -22], [98, -10], [106, -27], [114, -10], [125, -22], [120, 8]]), lin(0, -26, 0, 8, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), true);
  P.detail(rect(86, 0, 40, 4), ROSE[3], { clip: cr0 }); for (const [x, y] of [[88, -24], [106, -29], [125, -24]]) P.add(ell(x, y, 3.4, 3.4), ROSE[2], true, { lw: 1.4 });
  P.add(ell(134, -4, 13, 13), BLUE[2], true); P.detail(ell(134, -4, 9.4, 9.4), rgba(BLUE[3], 0.6)); P.detail(ell(133, -5, 8.6, 8.6), BLUE[1]); for (const d of [-1, 1]) cord(P, [[134 - 3 * d, -7], [134 + 3 * d, -1]], 1.6, ROSE[2]);
  // and the arrow. It flew.
  cord(P, [[26, 4], [76, -70]], 2.8, '#f2c894');
  for (const d of [-1, 1]) {
    // (its feathers, one either side of the shaft)
    const v = ([a, b]) => [76 + 0.56 * a + 0.83 * b * d, -70 - 0.83 * a + 0.56 * b * d];
    const f = P.add(poly(cr([[-26, 1.4], [-20, 8], [-2, 8], [4, 5], [-2, 1.4]].map(v), true, 4)), lin(...v([-26, 0]), ...v([4, 0]), [[0, ROSE[2]], [1, d > 0 ? CREAM[1] : ROSE[1]]]), true, { lw: 1.6 });
    for (const a of [-16, -7]) P.stroke([v([a, 1]), v([a + 5, 8])], rgba(ROSE[4], 0.5), 1, { clip: f });
  }
}, O);
export const notstolen = () => piece('gl:notstolen', [-84, -24, 84, 26], (P) => { petal(P, 0, 0, 118, 27, { seed: 4 }); word(P, 'NOT STOLEN!', 0, 6.5, 13, 8); }, O);
// The things on strings. (0, 0) where each is tied.
export const HUNG = ['chime', 'spoon', 'key', 'cup', 'bell', 'ring', 'bottle'];
export const hung = (kind) => piece(`gl:hung:${kind}`, [-20, -6, 20, 76], (P) => {
  const s = (y) => { cord(P, [[0, -4], [0, y]], 1, CREAM[2]); };
  const M = lin(-8, 0, 8, 0, [[0, '#ffffff'], [0.45, '#d6dcf4'], [1, '#8a90c4']]);
  const G = lin(-8, 0, 8, 0, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[3]]]);
  if (kind === 'chime') {
    s(20);
    for (const [i, l] of [26, 34, 30, 22].entries()) { const x = -10.5 + i * 7; P.stroke([[x, 22], [x, 27]], INK, 1.4); P.add(soft(x - 2.2, 27, 4.4, l, 2), lin(x - 2, 0, x + 2, 0, [[0, '#ffffff'], [0.5, '#dfe4f8'], [1, '#8a90c4']]), true, { lw: 1.5 }); }
    P.add(smooth([[-15, 20], [0, 15], [15, 20], [14, 24], [-14, 24]]), G, true, { lw: 1.6 });
  } else if (kind === 'spoon') {
    s(22);
    cord(P, [[0, 22], [0, 44]], 2.8, '#d6dcf4');
    P.add(ell(0, 53, 6, 9), M, true, { lw: 1.7 }); P.detail(ell(-1.6, 50, 1.6, 3.4), '#ffffff');
  } else if (kind === 'key') {
    s(16);
    P.add(ell(0, 23, 8, 8), G, true, { lw: 1.7 }); P.add(ell(0, 23, 3.8, 3.8), '#e4dcf6', true, { lw: 1.4 });
    for (const y of [47, 54]) cord(P, [[0, y], [6.6, y]], 3, GOLD[2]);
    cord(P, [[0, 31], [0, 56]], 3.6, GOLD[1]);
  } else if (kind === 'cup') {
    s(17);
    const h = cr([[0, 16], [8, 20], [9, 29], [3, 32]], false, 5);
    cord(P, h, 3, CREAM[1]);
    const b = P.add(smooth([[-10, 28], [4, 22], [10, 35], [6, 48], [-4, 50], [-12, 42]]), lin(-10, 0, 10, 0, [[0, '#ffffff'], [1, '#e8cfe4']]), true, { lw: 1.8 });
    P.stroke([[-12, 40], [10, 30]], ROSE[2], 3, { clip: b }); P.detail(ell(-2, 42, 3, 2.6), BLUE[2], { clip: b });
  } else if (kind === 'bell') {
    s(18);
    P.add(ell(0, 41, 4, 4), GOLD[3], true, { lw: 1.6 });
    const b = P.add(smooth([[-4, 18], [4, 18], [9, 30], [13, 39], [0, 42], [-13, 39], [-9, 30]], 5), G, true, { lw: 1.8 });
    P.stroke([[-12, 36], [12, 36]], rgba(GOLD[3], 0.5), 1.8, { clip: b });
  } else if (kind === 'ring') {
    s(20);
    P.add(ell(0, 32, 10, 10), G, true, { lw: 1.7 }); P.add(ell(0, 32, 5.6, 5.6), '#dcd2f2', true, { lw: 1.5 });
    P.add(poly([[-6, 45], [0, 39], [6, 45], [0, 54]]), lin(-6, 0, 6, 0, [[0, '#ffffff'], [0.4, ROSE[1]], [1, ROSE[3]]]), true, { lw: 1.6 });
  } else {
    s(18);
    P.add(soft(-3, 17, 6, 8, 2), APRI[3], true, { lw: 1.5 });
    const b = P.add(smooth([[-4, 24], [4, 24], [9, 34], [9, 50], [0, 54], [-9, 50], [-9, 34]], 4), lin(-9, 0, 9, 0, [[0, '#f0fff8'], [0.5, '#b4e6da'], [1, '#80bcc8']]), true, { lw: 1.7 });
    P.detail(ell(-4, 38, 1.8, 6), rgba('#ffffff', 0.8), { clip: b }); P.detail(ell(2, 46, 4.4, 3.4), rgba(GOLD[1], 0.9), { clip: b });
  }
}, O);
export const lantern = () => piece('gl:lantern', [-18, -40, 18, 24], (P) => {
  cord(P, [[0, -38], [0, -14]], 1.1, CREAM[2]);
  P.add(smooth([[-9, -12], [0, -17], [9, -12], [7, -8], [-7, -8]]), GOLD[2], true, { lw: 1.7 });
  const g = P.add(soft(-9, -9, 18, 22, 6), rad(0, 3, 15, [[0, '#fffce0'], [0.5, '#ffe894'], [1, '#f4b45c']]), true);
  P.stroke([[0, -9], [0, 13]], rgba(GOLD[3], 0.7), 1.6, { clip: g });
  P.add(soft(-10, 11, 20, 6, 2), GOLD[2], true, { lw: 1.7 });
}, O);

// ---------- the bud ----------
// (0, 0) its foot, in the middle. Its three ledges are its own petals bending over: a lip either side ([x0, x1, y]), a
// fold on top. Light comes through every petal: pale at its edge, deep only down where they're all pressed together.
const BR = ['#fff8f0', '#ffe0d4', '#ffc0b6', '#f79ea2', '#d87a94', '#a2608a'];
const GLAD = ['#fffaf0', '#ffe8d2', '#ffcfb4', '#f9aa9c', '#d88494', '#a2608a'];
function bigpetal(P, pts, { C = BR, foot, tip, lit = -1, folds = 3, lw = 2.1, tone = 0, under = null } = {}) {
  const out = cr(pts, true, 9);
  // (its own soft shade on whatever it lies over)
  if (under) P.stroke([...out, out[0]], rgba(C[4], 0.36), 20, { clip: under, blur: 6 });
  const b = P.add(poly(out), lin(...foot, ...tip, [[0, mixHex(C[4], C[3], 0.6)], [0.24, C[3]], [0.56, mixHex(C[2], C[3], tone * 0.6)], [1, mixHex(C[0], C[2], 0.2 + tone * 0.6)]]), true, { lw, stroke: rgba(C[4], 0.55), slw: 1.5 });
  const W = Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]));
  const mid = (Math.max(...pts.map((p) => p[0])) + Math.min(...pts.map((p) => p[0]))) / 2;
  // two or three broad soft folds going up it
  for (let i = 0; i < folds; i++) {
    const u = (i + 0.5) / folds - 0.5;
    const c = cr([foot, [lerp(foot[0], mid + u * W, 0.8), lerp(foot[1], tip[1], 0.46)], [lerp(mid, tip[0], 0.6) + u * W * 0.7, tip[1]]], false, 10);
    P.stroke(c, rgba(C[4], 0.16), W * 0.09, { clip: b, blur: W * 0.034 });
    P.stroke(c.map(([x, y]) => [x - W * 0.075, y]), rgba(C[0], 0.4), W * 0.075, { clip: b, blur: W * 0.032 });
  }
  // the light all round its edge, stronger on the sun's side
  P.stroke([...out, out[0]], rgba(C[0], 0.55), 12, { clip: b, blur: 4 });
  P.stroke([...out, out[0]].map(([x, y]) => [x - lit * 2, y + 2]), rgba('#ffffff', 0.8), 3, { clip: b, blur: 0.8 });
  under?.addPath(b);
  return b;
}
// a petal bending over at its top and hanging down the far side of it: flat where you stand, its tip a soft point at (tx, ty)
function over(P, x0, x1, y, [tx, ty], under, C = BR) {
  const m = (x0 + x1) / 2;
  const k = (x1 - x0) / 2;
  P.detail(ell(tx, ty - 8, k * 0.8, 18), rgba(C[4], 0.4), { clip: under, blur: 7 });
  const b = P.add(poly(cr([[x0 - 6, y + 10], [x0 - 2, y + 2], [x0 + 12, y - 0.4], [m, y - 0.4], [x1 - 12, y - 0.4], [x1 + 2, y + 2], [x1 + 6, y + 10], [lerp(x1, tx + k * 0.6, 0.4), lerp(y, ty, 0.46)], [tx + k * 0.5, lerp(y, ty, 0.82)], [tx + k * 0.16, ty - 1], [tx, ty + 1], [tx - k * 0.2, ty - 2], [tx - k * 0.6, lerp(y, ty, 0.8)], [lerp(x0, tx - k * 0.6, 0.4), lerp(y, ty, 0.44)]], true, 7)), lin(0, y, 0, ty, [[0, C[0]], [0.3, C[1]], [0.7, C[2]], [1, mixHex(C[2], C[3], 0.6)]]), true, { lw: 2, stroke: rgba(C[4], 0.5), slw: 1.4 });
  P.stroke(cr([[m, y + 10], [lerp(m, tx, 0.5), lerp(y, ty, 0.5)], [tx, ty - 6]], false, 6), rgba(C[4], 0.2), 7, { clip: b, blur: 3 });
  P.stroke([[x0 + 2, y + 2.4], [x1 - 2, y + 2.4]], '#ffffff', 4, { clip: b, blur: 1 });
}
export const DOORWAY = [27, 88]; // half as wide as the gap between its petals, and how high
// the top of it, wound round itself to a point, behind where you stand; a petal's tip either side (they shake when she sobs)
export const budtip = () => piece('gl:budtip', [-190, -130, 190, 130], (P) => {
  for (const d of [-1, 1]) bigpetal(P, [[d * 26, 124], [d * 34, 56], [d * 54, 10], [d * 84, -18], [d * 112, -32], [d * 138, -50], [d * 154, -46], [d * 152, -22], [d * 156, 16], [d * 144, 76], [d * 100, 124]], { foot: [d * 60, 150], tip: [d * 140, -50], lit: d, folds: 2, tone: 0.5 });
  bigpetal(P, [[-74, 70], [-86, 16], [-76, -30], [-44, -64], [-10, -88], [8, -108], [24, -106], [36, -84], [66, -52], [84, -8], [84, 30], [74, 70]], { foot: [0, 120], tip: [8, -104], folds: 3, tone: 0.2 });
  // the two that are wound round it
  bigpetal(P, [[-78, 70], [-84, 22], [-66, -16], [-34, -40], [6, -60], [40, -86], [46, -84], [40, -56], [18, -14], [0, 30], [-14, 70]], { foot: [-50, 120], tip: [36, -80], folds: 2 });
  bigpetal(P, [[80, 70], [84, 30], [70, 0], [42, -22], [18, -32], [6, -28], [-8, 4], [-20, 70]], { foot: [50, 120], tip: [10, -30], lit: 1, folds: 2 });
}, O);
export const bud = (h, lipW, lipE) => piece(`gl:bud:${h}:${lipW}:${lipE}`, [-200, -h - 26, 200, 10], (P) => {
  const under = new Path2D();
  // the folded middle, tall; its top bending over towards you
  bigpetal(P, [[-60, -h + 16], [-48, -h + 3], [-20, -h], [20, -h], [48, -h + 3], [62, -h + 18], [92, -h * 0.74], [86, -h * 0.42], [0, -h * 0.3], [-86, -h * 0.42], [-94, -h * 0.74]], { foot: [0, -h * 0.3], tip: [0, -h], folds: 3, tone: 0.4, under });
  over(P, -50, 50, -h, [10, -h + 64], under);
  // the two arms of petal hugging it, each bending over outwards at the top
  for (const [d, [x0, x1, y]] of [[-1, lipW], [1, lipE]]) {
    const o = d < 0 ? x0 : x1; const i = d < 0 ? x1 : x0;
    bigpetal(P, [[i - d * 10, y + 14], [i + d * 8, y + 2], [o - d * 10, y + 2], [o + d * 4, y + 12], [d * 168, -h * 0.66], [d * 170, -h * 0.46], [d * 146, -h * 0.22], [d * 92, -h * 0.04], [d * 30, 0], [-d * 10, -h * 0.2], [d * 10, -h * 0.5], [i - d * 24, -h * 0.72]], { foot: [d * 40, 0], tip: [(i + o) / 2, y], lit: d, folds: 3, tone: d < 0 ? 0 : 0.25, under });
    over(P, x0, x1, y, [(x0 + x1) / 2 + d * 22, y + 54], under);
  }
  // one big petal in front, drawn up to its chin; the gap under it is the way in
  bigpetal(P, [[-84, -h * 0.46], [-44, -h * 0.57], [6, -h * 0.64], [14, -h * 0.64], [64, -h * 0.55], [100, -h * 0.4], [114, -h * 0.24], [96, -h * 0.07], [58, 0], [DOORWAY[0] + 6, 0], [DOORWAY[0] + 2, -DOORWAY[1] * 0.72], [0, -DOORWAY[1] - 4], [-DOORWAY[0] - 2, -DOORWAY[1] * 0.72], [-DOORWAY[0] - 6, 0], [-60, 0], [-104, -h * 0.07], [-118, -h * 0.26]], { foot: [0, 0], tip: [8, -h * 0.64], folds: 4, lw: 2.3, under });
  // the green it came in
  for (const [x, l, a, w, b] of [[-78, 104, -2.36, 34, 0.8], [80, 108, -0.78, 34, -0.8], [-50, 74, -1.86, 30, -0.3], [54, 70, -1.28, 30, 0.3]]) leaf(P, x, 5, l, w, a, { bend: b, lw: 2 });
}, O);
// Open: the petals behind, fallen back. Drawn behind the shut one's ledges, growing out (index.js). (0, 0) their middle.
export const bloomback = () => piece('gl:bloomback', [-400, -430, 400, 150], (P) => {
  const pet = (a, l, w, C, tone) => {
    const R = ([u, v]) => { const x = v * w; const y = -u * l; return [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]; };
    bigpetal(P, [[0, -0.16], [0.26, -0.34], [0.56, -0.5], [0.8, -0.42], [0.93, -0.2], [1.04, 0.02], [0.94, 0.2], [0.8, 0.42], [0.56, 0.5], [0.26, 0.34], [0, 0.16]].map(R), { C, foot: R([0.1, 0]), tip: R([1, 0]), folds: 0, tone });
    const f = R([0.5, 0]);
    P.stroke(cr([[0.1, 0], [0.5, 0.02], [0.92, 0.01]].map(R), false, 8), rgba(C[4], 0.16), w * 0.09, { blur: w * 0.034 });
    void f;
  };
  for (const [a, l, w] of [[-1.5, 316, 150], [1.5, 316, 150], [-1.0, 336, 170], [1.0, 336, 170], [-0.5, 362, 176], [0.5, 362, 176], [0, 382, 184]]) pet(a, l, w, BR, 0.5);
  for (const [a, l, w] of [[-1.26, 250, 140], [1.26, 250, 140], [-0.76, 288, 150], [0.76, 288, 150], [-0.26, 322, 150], [0.26, 322, 150]]) pet(a, l, w, GLAD, 0);
}, O);
export const heart = () => piece('gl:heart', [-74, -70, 74, 16], (P) => {
  for (let i = 0; i < 17; i++) {
    const u = (i / 16) * 2 - 1; const e = [u * 62, -30 - 26 * Math.cos(u * 1.4) - 6 * (i % 2)];
    const c = cr([[u * 34, 10], [u * 48, -16], e], false, 5);
    cord(P, c, 2.4, GOLD[1]);
    P.add(ell(...e, 4.6, 3.6, u), i % 2 ? GOLD[2] : GOLD[1], true, { lw: 1.6 }); P.detail(ell(e[0] - 1, e[1] - 1, 1.6, 1), GOLD[0]);
  }
}, O);
// the way in, behind the front petal's gap: the light in there
export const doorway = () => piece('gl:doorway', [-40, -100, 40, 6], (P) => {
  const b = P.add(poly(cr([[-34, 3], [-32, -60], [0, -97], [32, -60], [34, 3]], false, 10)), lin(0, -96, 0, 3, [[0, BR[4]], [0.45, '#f5a49c'], [1, '#ffd8ac']]), false);
  P.detail(ell(0, 0, 32, 70), rad(0, 0, 66, [[0, rgba('#fff6d0', 0.98)], [0.5, rgba('#ffd89c', 0.7)], [1, rgba('#ffb48c', 0)]]), { clip: b });
  for (const d of [-1, 1]) P.detail(smooth([[d * 34, 3], [d * 33, -60], [d * 14, -88], [d * 20, -44], [d * 16, 3]]), rgba(BR[4], 0.35), { clip: b, blur: 2 });
  for (const [x, y] of [[-8, -14], [6, -26], [12, -8], [-2, -40]]) P.detail(ell(x, y, 2, 2), rgba('#ffffff', 0.9), { clip: b });
}, O);
// thorn vines across it, before the story opens it: wound round the whole bud
export const thorns = (k) => piece(`gl:thorns:${k}`, [-156, -236, 156, 10], (P) => {
  const V = k ? [[[-118, -150], [-60, -176], [10, -168], [78, -190], [128, -220]], [[-112, -30], [-50, -44], [0, -66], [44, -60], [110, -104]]] : [[[112, -22], [52, -24], [0, -38], [-46, -26], [-106, -70]], [[118, -140], [60, -118], [0, -104], [-70, -130], [-124, -204]]];
  for (const [n, v] of V.entries()) {
    const c = cr(v, false, 12);
    for (const [x, y, nx, ny, d] of walk(c, 27)) { if (d < 24) continue; const s = Math.round(d / 21) % 2 ? 1 : -1; P.add(smooth([[x - ny * 5, y + nx * 5], [x + nx * 11 * s, y + ny * 11 * s], [x + ny * 5, y - nx * 5]], 4), PLUM[1], true, { lw: 1.6 }); }
    // (each end runs out to a tendril)
    const thick = (u) => 2.4 + 8 * Math.min(1, u * 5, (1 - u) * 5) ** 0.8;
    const b = P.add(poly(ribbon(c, thick, { n: 1 })), mixHex(PLUM[2], PLUM[3], 0.4), true, { lw: 1.9 });
    P.stroke(c.map(([x, y]) => [x, y + 3]), rgba(PLUM[4], 0.5), 4, { clip: b, blur: 1.2 });
    P.stroke(c.map(([x, y]) => [x - 0.6, y - 2]), rgba(PLUM[0], 0.8), 2.4, { clip: b, blur: 0.7 });
    for (const [x, y, , , d] of walk(c, 64)) if (d > 10) leaf(P, x, y, 18, 11, n ? -0.7 : 2.4, { bend: 0.4, lw: 1.5 });
  }
}, O);
export const budname = () => piece('gl:budname', [-108, -24, 108, 24], (P) => { petal(P, 0, 0, 158, 29, { seed: 6 }); word(P, "SYLVANA'S BOWER", 0, 6, 12, 4, { flourish: false }); }, O);

// ---------- poems ----------
// one scrunched up: flat faces at all angles, the light side and the shade side, a scrap of a line still to be read
const crumpled = (P, x, y, r, seed) => {
  const rim = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + 0.3 * (hash(seed + i * 2.2) - 0.5); const q = r * (0.9 + 0.2 * hash(seed + i * 1.7)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.92]; });
  const b = P.add(poly(rim), lin(x - r, y - r, x + r, y + r, [[0, '#ffffff'], [0.5, '#f4effc'], [1, '#d2c8ea']]), true, { lw: 1.5 });
  const m = [x + r * 0.16 * (hash(seed) - 0.3), y - r * 0.12];
  for (let i = 0; i < 8; i++) { const [p, q] = [rim[i], rim[(i + 1) % 8]]; const v = (p[0] + q[0] - 2 * x + (p[1] + q[1] - 2 * y)) / (r * 2.6); P.detail(poly([m, p, q]), v > 0 ? rgba('#b4a6dc', 0.5 * v * (0.5 + 0.5 * hash(seed + i))) : rgba('#ffffff', 0.8 * hash(seed + i)), { clip: b }); }
  P.stroke([[m[0] - r * 0.6, m[1] + r * 0.3], [m[0] - r * 0.1, m[1] + r * 0.4]], rgba('#8d80c8', 0.6), Math.max(0.7, r * 0.1), { clip: b });
};
export const ball = (k) => piece(`gl:ball:${k}`, [-11, -11, 11, 11], (P) => crumpled(P, 0, 0, 6.6, k * 3 + 1), O);
// and the ones she kept: folded into a dart, its wings curled up at the ends
export const dart = (k) => piece(`gl:dart:${k}`, [-18, -12, 18, 10], (P) => {
  P.add(poly([[14, 0], [-13, -8], [-8, 0]]), k ? ROSE[1] : '#ffffff', true, { lw: 1.5 });
  P.add(poly([[14, 0], [-8, 0], [-11, 6]]), k ? ROSE[2] : '#dccff4', true, { lw: 1.5 });
  P.stroke([[-6, -4], [4, -1.6]], rgba('#8a78c0', 0.6), 1);
}, O);
// where they land: a few of them, and one she only folded in half before she threw it
export const drift = (k) => piece(`gl:drift:${k}`, [-46, -34, 46, 6], (P) => {
  const pg = P.add(poly(cr([[-8, 1], [6, -20], [13, -21], [32, -6], [33, -2], [20, 2]], true, 3)), lin(0, -22, 0, 2, [[0, '#ffffff'], [1, '#e2d9f4']]), true, { lw: 1.5 });
  for (const u of [0.25, 0.5, 0.75]) P.stroke(cr([[lerp(8, -4, u), lerp(-17, 0, u)], [lerp(18, 8, u), lerp(-14, 0, u)], [lerp(27, 18, u), lerp(-7, 1, u)]], false, 4), rgba('#8d80c8', 0.45), 1.1, { clip: pg });
  for (const [x, y, r] of [[-32, -7, 8], [-12, -9, 10], [-24, -19, 7], [36, -5, 6.4]]) crumpled(P, x * (k ? 1 : 0.98), y, r, k * 3 + x);
}, O);
// a page pinned on the bud
export const notice = (open) => piece(`gl:notice:${open ? 1 : 0}`, [-30, -24, 30, 26], (P) => {
  const b = P.add(poly(cr([[-23, -17], [0, -19], [22, -16], [24, 4], [21, 19], [0, 17], [-22, 20], [-24, 0]], true, 4)), lin(0, -18, 0, 19, [[0, '#ffffff'], [1, '#eee2fa']]), true, { lw: 1.8 });
  for (const y of [-10, 14]) P.stroke([[-18, y], [18, y + 1]], rgba('#b0a0dc', 0.5), 1, { clip: b });
  const o = { flourish: false, leaves: false };
  word(P, open ? 'COME' : 'GO', 0, -0.5, 8.6, 3, o);
  word(P, open ? 'IN!' : 'AWAY', 0, 12, 8.6, 3, open ? { ...o, C: [ROSE[1], ROSE[3], ROSE[4], ROSE[5]] } : o);
  P.add(ell(0, -16, 3, 3), ROSE[3], true, { lw: 1.4 });
}, O);

// ---------- the way to the woods ----------
// Two great stems that lean together and wind their tips into one curl each. (0, 0) the middle of its sill.
export const gate = () => piece('gl:gate', [-104, -176, 104, 8], (P) => {
  for (const d of [-1, 1]) {
    const c = [...cr([[d * 50, 6], [d * 47, -40], [d * 42, -76], [d * 22, -108]], false, 10), ...curl(d * 22, -108, 19, d > 0 ? -Math.PI * 0.72 : -Math.PI * 0.28, -d, 1.45, 34).slice(1)];
    for (const [a, l, w, b] of [[d > 0 ? -0.5 : -2.64, 40, 16, -d * 0.8], [d > 0 ? -1.1 : -2.04, 34, 14, d * 0.4]]) leaf(P, d * 50, 4, l, w, a, { bend: b });
    stem(P, c, 15, 5, GREEN, { smoothed: true, lw: 2.2 });
    for (const [x, y] of [[d * 49, -30], [d * 44, -66]]) { const q = curl(x + d * 5, y, 8, d > 0 ? -0.5 : Math.PI + 0.5, d, 1.3, 16); cord(P, q, 2.2, GREEN[2]); }
    for (const [x, y, h] of [[d * 62, -54, 13], [d * 54, -90, 12]]) { const t = cr([[x - d * 14, y - 2], [x - d * 4, y - 9], [x, y]], false, 4); cord(P, t, 1.8, GREEN[3]); bluebell(P, x, y, h, { C: d > 0 ? LILAC : BLUE }); }
  }
}, O);
export const gatename = (text) => piece(`gl:gatename:${text}`, [-96, -22, 96, 24], (P) => { petal(P, 0, 0, 128, 28, { seed: 3 }); word(P, text, 0, 6, 12.5, 6); }, O);
// what's through it: the pale trunks, the sun coming down, the moss hanging
export const woodsview = () => piece('gl:woodsview:peek', [-52, -126, 52, 6], (P) => {
  const b = P.add(poly(cr([[-46, 4], [-44, -44], [-39, -78], [-20, -106], [0, -116], [20, -106], [39, -78], [44, -44], [46, 4]], false, 8)), lin(0, -114, 0, 4, [[0, '#fbf8d4'], [0.5, '#d4ebd2'], [1, '#a9d6c4']]), false);
  const c = { clip: b };
  for (const [x, w, k] of [[-30, 9, 0.5], [2, 8, 0.4], [30, 10, 0.5]]) P.detail(poly([[x - w / 2, -120], [x + w / 2, -120], [x + w * 0.7, 6], [x - w * 0.7, 6]]), mixHex('#e6f2d6', '#a2ccc0', k), { ...c, blur: 0.8 });
  const t = P.detail(poly(cr([[2, 6], [10, -20], [13, -60], [11, -122], [29, -122], [30, -60], [33, -20], [44, 6]], false, 6)), lin(10, 0, 34, 0, [[0, '#b4d0a6'], [1, '#6f9f98']]), c);
  P.stroke(cr([[14, 0], [18, -50], [16, -118]], false, 6), rgba('#f6f9dc', 0.7), 3, { clip: [b, t], blur: 1.2 });
  for (const [x, l] of [[-8, 40], [4, 30], [-20, 24]]) P.detail(poly(ribbon([[x, -122], [x + 1, -118 + l * 0.6], [x, -112 + l]], (u) => 7 * (1 - 0.86 * u), { n: 5 })), '#b4d69a', c);
  P.detail(poly([[-30, -120], [-14, -120], [20, 8], [-16, 8]]), rgba('#fffbdc', 0.5), { ...c, blur: 5 });
  P.detail(smooth([[-60, 8], [-50, -12], [-20, -18], [10, -11], [40, -16], [60, -8], [60, 10]]), lin(0, -18, 0, 6, [[0, '#c4e09a'], [1, '#86bc8c']]), c);
  P.stroke(cr([[-50, -10], [-20, -16], [10, -9], [40, -14], [60, -6]], false, 6), rgba('#f2fac8', 0.9), 3, { ...c, blur: 1 });
}, O);

// ---------- smaller things ----------
export const signpost = () => piece('gl:signpost', [-40, -84, 40, 8], (P) => {
  for (const [a, l, b] of [[-2.6, 34, 0.6], [-0.5, 36, -0.6], [-2.1, 24, -0.4]]) leaf(P, 0, 3, l, 12, a, { bend: b });
  stem(P, [[0, 5], [4, -24], [-3, -52], [0, -78]], 8, 6);
  for (const [y, d] of [[-30, 1], [-50, -1]]) { const q = curl(d * 5, y, 7, d > 0 ? -0.5 : Math.PI + 0.5, d, 1.3, 16); cord(P, q, 2, GREEN[2]); }
}, O);
export const signface = () => piece('gl:signface', [-76, -30, 76, 34], (P) => {
  petal(P, 0, 0, 104, 40, { seed: 5, sag: -2 });
  word(P, 'PLEASE', 0, -3, 11, 2, { flourish: false });
  word(P, 'WHISPER', 0, 13.5, 11, 7, { flourish: false });
}, O);
export const puddle = () => piece('gl:puddle', [-56, -8, 56, 12], (P) => {
  const b = P.add(smooth([[-48, 2], [-30, -3], [0, -4.4], [32, -3], [49, 2], [30, 7], [0, 8.4], [-32, 7]], 6), lin(0, -4, 0, 8, [[0, '#e2ebff'], [0.5, '#b4c6fa'], [1, '#8c98e0']]), true, { lw: 1.8 });
  P.stroke([[-34, 0], [-12, -1.6]], rgba('#ffffff', 0.8), 1.5, { clip: b });
  P.stroke([[10, 4], [30, 3]], rgba('#ffffff', 0.5), 1.2, { clip: b });
}, O);
// the heartwood board that keeps coming up in it
export const plank = () => piece('gl:plank', [-22, -14, 22, 8], (P) => {
  const b = P.add(poly([[-17, -6], [15, -9], [17, -1], [-15, 2]]), lin(0, -9, 0, 2, [[0, '#ffd0ac'], [0.5, '#e69c84'], [1, '#b8707c']]), true, { lw: 1.7 });
  for (const y of [-5, -2]) P.stroke([[-15, y], [15, y - 3]], rgba('#a45a6c', 0.4), 1.2, { clip: b });
  P.detail(smooth([[-1, -6.4], [2.6, -8], [4.6, -5.8], [1, -1.8], [-3.4, -5.2], [-2.6, -7]], 3), ROSE[1]);
}, O);
// a small pair of rubber boots, waiting; `k` whose
export const boots = (k) => piece(`gl:boots:${k}`, [-18, -30, 22, 6], (P) => {
  const C = [['#fff6c0', '#ffdc7c', '#dca258'], ['#ffd8dc', '#f698a4', '#c46884'], ['#dcf6ff', '#8cc8ec', '#5f90c4']][k % 3];
  for (const x of [8, -3]) {
    const b = P.add(smooth([[x - 6, -21], [x + 4, -22], [x + 4.6, -10], [x + 11, -5], [x + 11, 3], [x - 7, 3], [x - 6, -10]], 4), lin(x - 6, 0, x + 10, 0, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.9 });
    P.detail(rect(x - 10, 0, 24, 4), rgba(INK, 0.26), { clip: b });
    P.add(ell(x - 1, -21.4, 5.4, 2.2), C[2], true, { lw: 1.4 });
    P.detail(ell(x - 3, -13, 1.3, 4), rgba('#ffffff', 0.8), { clip: b });
  }
}, O);

export const thingPieces = () => [poolside(-1), poolside(1), pad(0), pad(1), crown(0), crown(1), heap(), notstolen(), ...HUNG.map(hung), lantern(), heart(), doorway(), thorns(0), thorns(1), budtip(), budname(), ball(0), ball(1), ball(2), dart(0), dart(1), drift(0), drift(1), notice(false), notice(true), gate(), woodsview(), signpost(), signface(), puddle(), plank(), boots(0), boots(1), boots(2)];
