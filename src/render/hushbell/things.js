// The Whispering Glade's big things: the floor with its sleeping bulbs, the great bud (shut, and open), the fairies' tree and
// everything they stole for it, the doors, the pool's bank, the puddle kids' boots, and poems, crumpled and not.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, INK, BLUE, GREEN, PLUM, CREAM, ROSE, GOLD, APRI, LILAC, BUTTER, EARTH, walk, fluff, curl, stem, leaf, bluebell, word, petal } from './paint.js';

const O = { out: INK, lw: 2 };

// ---------- the floor ----------
// A stretch of it: `K` where its left end is along the map (what's in the earth goes by that, so stretches meet); `pts` the
// ground line from there, well past both ends; `sky` how high up the highest floor of the map is; `H` how deep to paint.
export const bed = (K, pts, w, top, H, sky) => piece(`gl:bed:${K}:${pts.join(';')}:${w}:${H}`, [-3, top - 16, w + 3, H], (P) => {
  const g = (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1); return pts.at(-1)[1]; };
  const X = []; for (let x = -24; x <= w + 24; x += 6) X.push(x);
  const line = X.map((x) => [x, g(x)]);
  const s = (x, n) => hash(Math.round((x + K) / 6) * 0.91 + n);
  const body = P.add(poly([...line, [w + 24, H + 30], [-24, H + 30]]), lin(0, sky, 0, sky + 360, [[0, '#633f70'], [0.5, EARTH[1]], [1, EARTH[2]]]), false);
  const cells = (size, f) => { for (let i = Math.floor((K - 50) / size); i <= (K + w + 50) / size; i++) f((i + 0.5) * size - K, i); };
  // soft pockets in the earth
  for (let r = 0; r < 9; r++) cells(44, (x0, i) => { const n = i * 3.7 + r * 11.3; if (hash(n) < 0.3) return; const x = x0 + 36 * (hash(n * 1.7) - 0.5); const y = g(x) + 34 + r * 34 + 24 * hash(n * 2.3); if (y < H + 14) P.detail(ell(x, y, 9 + 14 * hash(n * 3), 4 + 5 * hash(n * 5)), rgba((i + r) % 2 ? EARTH[0] : EARTH[4], 0.28), { clip: body }); });
  // bulbs, asleep, each with its beard of roots and a green nose
  for (const deep of [0, 1, 2]) cells(deep ? 74 : 58, (x0, i) => {
    const n = i * 1.9 + deep * 17.3;
    const x = x0 + 26 * (hash(n * 5) - 0.5);
    const y = g(x) + 66 + deep * 84 + (deep ? 30 : 14) * hash(n * 3);
    if (y > H + 14 || hash(n * 2.2) < 0.16) return;
    const r = 7 + 4 * hash(n * 7);
    const C = [LILAC, APRI, ROSE, BUTTER][Math.floor(hash(n * 1.3) * 4)];
    for (const d of [-0.7, -0.2, 0.3, 0.8]) P.stroke(cr([[x + d * r * 0.5, y + r * 0.8], [x + d * r * 1.1, y + r * 1.5], [x + d * r * 1.3 + 2, y + r * 2.2]], false, 4), rgba(CREAM[3], 0.5), 1, { clip: body });
    P.add(smooth([[x, y - r * 1.5], [x + r * 0.5, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.5, y + r * 0.9], [x - r * 0.5, y + r * 0.9], [x - r, y + r * 0.1], [x - r * 0.5, y - r * 0.7]], 4), rad(x - r * 0.3, y - r * 0.3, r * 1.6, [[0, mixHex(C[1], EARTH[0], 0.2)], [0.6, mixHex(C[2], EARTH[1], 0.4)], [1, mixHex(C[3], EARTH[2], 0.5)]]), true, { lw: 1.6, lc: EARTH[4] });
    P.stroke(cr([[x - r * 0.4, y - r * 0.5], [x - r * 0.62, y + r * 0.1], [x - r * 0.3, y + r * 0.7]], false, 4), rgba(C[0], 0.5), 1);
    P.stroke(cr([[x, y - r * 1.3], [x + 2, y - r * 2], [x + 0.5, y - r * 2.5]], false, 4), GREEN[3], 2.4);
  });
  // pebbles as pale as moons
  cells(52, (x0, i) => { const x = x0 + 40 * (hash(i * 4.4) - 0.5); const y = g(x) + 40 + 70 * hash(i * 9.1); const r = 2 + 2.6 * hash(i * 4); P.detail(ell(x, y, r * 1.3, r), EARTH[0], { clip: body }); P.detail(ell(x - r * 0.3, y - r * 0.4, r * 0.6, r * 0.34), rgba(LILAC[1], 0.5), { clip: body }); });
  // the turf: deep, its underside in soft tongues, the light along its top
  const under = []; for (let x = w + 24; x >= -24; x -= 6) under.push([x, g(x) + 17 + 6 * Math.sin((x + K) * 0.043) + 4 * Math.sin((x + K) * 0.11 + 1)]);
  const turf = P.add(poly([...line, ...cr(under, false, 2)]), lin(0, top - 4, 0, top + 30, [[0, GREEN[2]], [1, GREEN[3]]]), false);
  P.stroke(cr(under, false, 2), INK, 2);
  P.stroke(cr(under, false, 2).map(([x, y]) => [x, y - 3]), rgba(GREEN[5], 0.5), 5, { clip: turf });
  P.stroke(line.map(([x, y]) => [x, y + 8]), rgba(GREEN[4], 0.4), 5, { clip: turf });
  P.stroke(line.map(([x, y]) => [x, y + 2]), GREEN[1], 5, { clip: turf });
  P.stroke(line.map(([x, y]) => [x, y + 0.4]), GREEN[0], 1.6, { clip: turf });
  for (const x of X) { if (s(x, 1) < 0.42) continue; const y = g(x) + 7 + 9 * s(x, 2); for (const d of [-1, 1]) P.stroke([[x, y + 3], [x + d * 2.4, y - 2.4]], rgba(d > 0 ? GREEN[1] : GREEN[4], 0.7), 1.2, { clip: turf }); }
  // fine grass along the edge, and the little blue ones that never got tall
  for (let x = -24; x <= w + 24; x += 3) { const h = hash((x + K) * 0.71); const l = 3 + 6 * h; P.stroke([[x, g(x) + 2], [x + (h - 0.5) * 5, g(x) - l]], h > 0.6 ? GREEN[1] : h > 0.3 ? GREEN[2] : GREEN[3], 1.5); }
  for (const x of X) { const h = s(x, 5); if (h < 0.4) continue; const y = g(x) - 2 - 6 * s(x, 6); const C = h > 0.8 ? LILAC : BLUE; P.detail(ell(x + 1, y + 1.4, 2.6, 2.4), C[3]); P.detail(ell(x + 0.6, y, 2.3, 2), C[2]); P.detail(ell(x, y - 0.8, 1, 0.8), C[0]); }
}, O);

// ---------- the pool ----------
// Its two banks: pale stones the water has gone round, reeds; (0, 0) the water's edge, `d` which side
export const poolside = (d) => piece(`gl:poolside:${d}`, [-46, -34, 46, 18], (P) => {
  for (const [x, y, r] of [[-d * 22, 3, 12], [d * 4, 9, 9], [-d * 5, 2, 8]]) { const b = P.add(smooth([[x - r, y + r * 0.4], [x - r * 0.7, y - r * 0.5], [x, y - r * 0.8], [x + r * 0.8, y - r * 0.4], [x + r, y + r * 0.4], [x, y + r * 0.7]]), rad(x - r * 0.3, y - r * 0.4, r * 1.6, [[0, '#f4f0ff'], [0.5, '#cfc6ec'], [1, '#8f84bc']]), true, { lw: 1.7 }); P.stroke(curl(x - r * 0.1, y - r * 0.3, r * 0.4, 0, 1, 1.2, 12), rgba('#8f84bc', 0.8), 1.1, { clip: b }); }
  for (const [a, l] of [[-1.9, 30], [-1.4, 34], [-1.62, 26]]) leaf(P, -d * 34, 8, l, 5, a + d * 0.1, { veins: false, lw: 1.4, bend: d * 0.3 });
}, O);
export const pad = (k) => piece(`gl:pad:${k}`, [-22, -14, 22, 8], (P) => {
  const r = 13 + 3 * k;
  const pts = Array.from({ length: 17 }, (_, i) => { const a = 0.3 + (i / 16) * (TAU - 0.5); return [Math.cos(a) * r, Math.sin(a) * r * 0.26]; });
  const b = P.add(poly([[0, 0], ...cr(pts, false, 3)]), lin(0, -4, 0, 4, [[0, GREEN[2]], [1, GREEN[1]]]), true, { lw: 1.5 });
  for (let i = 1; i < 7; i++) { const a = 0.3 + (i / 7) * (TAU - 0.5); P.stroke([[0, 0], [Math.cos(a) * r, Math.sin(a) * r * 0.26]], rgba(GREEN[3], 0.6), 0.9, { clip: b }); }
  if (k) { for (const d of [-0.9, 0.9, -0.45, 0.45, 0]) P.add(smooth([[0, 0], [d * 7 - 2.4, -6 + Math.abs(d) * 3], [d * 9, -11 + Math.abs(d) * 6], [d * 7 + 2.4, -5 + Math.abs(d) * 3]], 4), d === 0 ? CREAM[0] : ROSE[1], true, { lw: 1.2 }); }
}, O);

// ---------- the fairies' tree ----------
// Blossom, in heaps: one cloud of it over some puffs [[x, y, r], ...], back to front. `n` how thick the flowers lie.
const BLOOM = ['#fffaf0', '#ffe8d0', '#ffcfae', '#f6a182', '#c46a6c', '#7a3a5c'];
function blossoms(P, puffs, seed = 1, n = 1) {
  const C = BLOOM;
  for (const [i, [x, y, r]] of puffs.entries()) P.add(fluff(x, y, r, i + seed), C[3], true, { lw: 2.2 });
  for (const [i, [x, y, r]] of puffs.entries()) {
    const b = P.detail(fluff(x, y, r, i + seed), rad(x - r * 0.34, y - r * 0.46, r * 1.75, [[0, C[1]], [0.4, C[2]], [0.82, C[3]], [1, C[4]]]));
    // smaller heaps on it, each with its own light
    for (let k = 0; k < 7; k++) { const a = 0.6 + k * 0.94 + seed; const q = r * (0.36 + 0.26 * hash(k + i)); const [hx, hy, hr] = [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8, r * (0.26 + 0.12 * hash(k * 3 + i))]; P.detail(fluff(hx + 1, hy + 3, hr, k), rgba(C[4], 0.22), { clip: b }); P.detail(fluff(hx, hy, hr, k), rad(hx - hr * 0.3, hy - hr * 0.5, hr * 1.5, [[0, C[0]], [0.5, rgba(C[1], 0.85)], [1, rgba(C[2], 0.2)]]), { clip: b }); }
    const m = Math.round(((r * r) / 46) * n);
    for (let k = 0; k < m; k++) {
      const a = hash(seed + i * 9 + k) * TAU;
      const q = Math.sqrt(hash(seed + i * 5 + k * 2.3)) * r * 1.03;
      const [fx, fy] = [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86];
      const v = clamp(0.56 - ((fy - y) / r) * 0.5 - ((fx - x) / r) * 0.24 + 0.3 * (hash(k + i) - 0.5), 0, 1);
      const z = 2 + 1.5 * hash(k * 3 + i);
      if (hash(k * 7.7 + i) > 0.9) { P.detail(ell(fx, fy, z * 2, z * 0.9, a), v > 0.5 ? GREEN[2] : GREEN[3]); continue; }
      const t = a * 3;
      if (v > 0.45) P.detail(ell(fx + 0.8, fy + 1.2, z * 1.6, z * 1.3), rgba(C[4], 0.26));
      for (let j = 0; j < 5; j++) { const g = t + (j / 5) * TAU; P.detail(ell(fx + Math.cos(g) * z * 0.86, fy + Math.sin(g) * z * 0.74, z * 0.72, z * 0.6), v > 0.66 ? '#ffffff' : v > 0.36 ? C[1] : C[2]); }
      P.detail(ell(fx, fy, z * 0.42, z * 0.36), v > 0.45 ? ROSE[3] : C[4]);
    }
  }
}
export const crown = (k) => piece(`gl:crown:${k}`, k ? [-250, -60, 250, 90] : [-280, -260, 280, 60], (P) => {
  if (k) blossoms(P, [[-206, 8, 30], [196, 4, 34], [-168, 26, 24], [164, 28, 22]], 7);
  else blossoms(P, [[-210, -34, 48], [214, -42, 50], [-150, -92, 62], [156, -98, 64], [-70, -146, 72], [72, -154, 74], [0, -112, 78], [-118, -34, 60], [124, -36, 62], [-62, -84, 62], [66, -88, 64], [0, -40, 66]], 3, 1);
}, O);
// its trunk, hung from under the loot: `h` down to its foot. It turned round once while it grew.
export const trunk = (h) => piece(`gl:trunk:${h}`, [-118, -20, 118, h + 8], (P) => {
  const L0 = cr([[-34, -18], [-30, h * 0.16], [-40, h * 0.36], [-24, h * 0.6], [-30, h * 0.82], [-74, h * 0.97], [-96, h + 4]], false, 10);
  const R0 = cr([[34, -18], [32, h * 0.16], [18, h * 0.36], [34, h * 0.6], [36, h * 0.82], [72, h * 0.97], [98, h + 4]], false, 10);
  const b = P.add(poly([...L0, ...R0.slice().reverse()]), lin(-50, 0, 50, 0, [[0, PLUM[1]], [0.3, PLUM[2]], [0.7, PLUM[3]], [1, PLUM[4]]]), true, { lw: 2.6 });
  // the grain turns round it as it goes up
  for (let i = -8; i < 22; i++) {
    const y0 = (i * h) / 15;
    const pts = [];
    for (let j = 0; j <= 10; j++) { const u = j / 10; const y = y0 + u * h * 0.34; const q = clamp(Math.round((y / h) * (L0.length - 1)), 0, L0.length - 1); pts.push([lerp(L0[q][0], R0[q][0], u), y]); }
    P.stroke(cr(pts, false, 4), rgba(PLUM[4], 0.5), 2.4 + 2 * hash(i + 9), { clip: b });
    P.stroke(cr(pts.map(([x, y]) => [x, y - 3]), false, 4), rgba(PLUM[0], 0.34), 1.3, { clip: b });
  }
  P.band(b, R0.filter((_, i) => i % 4 === 0), 26, rgba(PLUM[5], 0.36));
  P.band(b, L0.filter((_, i) => i % 4 === 0), 11, rgba(PLUM[0], 0.5));
  // a knot that wound itself into a curl
  const q = curl(-12, h * 0.5 - 16, 19, 0, 1, 2, 40);
  P.add(ell(-12, h * 0.5 + 3, 22, 23), PLUM[3], true, { lw: 1.8 });
  P.stroke(q, PLUM[5], 6); P.stroke(q, PLUM[1], 2.6);
  for (const [x, y, r] of [[-82, h - 2, 1], [82, h - 2, -1], [-34, h + 1, 1]]) P.stroke(cr([[x, y], [x + r * 22, y - 13], [x + r * 34, y - 40]], false, 6), rgba(PLUM[5], 0.6), 3, { clip: b });
}, O);
// a bough off it, `w` long, running `dir`, its near end reaching `back` px in to the trunk: flat along its top
export const bough = (w, dir, back) => piece(`gl:bough:${w}:${dir}:${back}`, [dir > 0 ? -back - 24 : -60, -20, dir > 0 ? w + 60 : w + back + 24, 76], (P) => {
  const X = (u) => (dir > 0 ? u : w - u); // (u 0 the trunk's end)
  const pts = [[-back, 40], [-back * 0.4, 24], [4, 13], [w * 0.3, 9], [w * 0.7, 6], [w - 6, 5]].map(([u, y]) => [X(u), y]);
  const tip = curl(X(w - 6), 5, 15, dir > 0 ? 0.1 : Math.PI - 0.1, dir, 1.3, 30);
  const c = [...cr(pts, false, 8), ...tip.slice(1)];
  const b = P.add(poly(ribbon(c, (u) => lerp(30, 5, Math.min(1, u * 1.25)), { n: 1 })), lin(0, -2, 0, 34, [[0, PLUM[1]], [0.4, PLUM[2]], [1, PLUM[4]]]), true, { lw: 2.3 });
  P.stroke(c.map(([x, y]) => [x, y + 5]), rgba(PLUM[5], 0.4), 5, { clip: b });
  // the top it has worn flat, with a few petals lying on it
  P.add(smooth([[X(-6), 2], [X(8), -1], [X(w * 0.5), -1], [X(w - 8), -1], [X(w), 3], [X(w * 0.5), 7], [X(0), 8]], 4), PLUM[1], true, { lw: 1.6 });
  P.stroke([[X(4), 0.4], [X(w - 6), 0.4]], PLUM[0], 2.2);
  for (let i = 0; i < w / 15; i++) P.detail(ell(6 + hash(i * 3 + w) * (w - 12), -0.6 + 3 * hash(i), 2.8, 1.3, hash(i) - 0.5), i % 3 ? APRI[1] : ROSE[1]);
  blossoms(P, [[X(w - 4), 30, 15], [X(w * 0.46), 24, 13]], w);
}, O);
// The nest they keep it all in, `w` wide: sticks, laces, half a scarf. You stand on its rim.
export const nest = (w) => piece(`gl:nest:${w}`, [-w / 2 - 40, -20, w / 2 + 40, 88], (P) => {
  const q = w / 2;
  const b = P.add(poly([...cr([[-q - 4, 3], [-q * 0.6, 0], [0, 0], [q * 0.6, 0], [q + 4, 3]], false, 6), ...cr([[q + 2, 14], [q * 0.86, 36], [q * 0.52, 57], [0, 66], [-q * 0.52, 57], [-q * 0.86, 36], [-q - 2, 14]], false, 8)]), lin(0, 0, 0, 66, [[0, PLUM[2]], [0.5, PLUM[3]], [1, PLUM[4]]]), true, { lw: 2.5 });
  const C = [[PLUM[1], 3.4], [PLUM[2], 4.2], [PLUM[0], 2.6], [ROSE[2], 3.6], [PLUM[1], 3], [BLUE[2], 3], [PLUM[2], 3.6], [BUTTER[2], 3.2], [PLUM[1], 4], [GREEN[2], 3]];
  for (let i = 0; i < 64; i++) {
    const u = hash(i * 1.9) * 2 - 1;
    const y = 4 + 58 * hash(i * 3.3) * (1 - 0.7 * u * u);
    const l = 26 + 34 * hash(i * 5);
    const t = (hash(i * 7.1) - 0.5) * 0.7 - u * 0.5;
    const [c, lw] = C[i % 10];
    const p = cr([[u * q - Math.cos(t) * l, y - Math.sin(t) * l], [u * q, y + 3], [u * q + Math.cos(t) * l, y + Math.sin(t) * l]], false, 6);
    P.stroke(p, rgba(INK, 0.75), lw + 2.2, { clip: b });
    P.stroke(p, c, lw, { clip: b });
    P.stroke(p.map(([x, z]) => [x, z - lw * 0.24]), rgba('#ffffff', 0.22), lw * 0.3, { clip: b });
  }
  // the rim, wound round with one very long stripy scarf
  const rim = P.add(poly(ribbon(cr([[-q - 6, 6], [-q * 0.5, 4.6], [0, 5], [q * 0.5, 4.6], [q + 6, 6]], false, 10), () => 11, { n: 1 })), CREAM[1], true, { lw: 2 });
  for (let x = -q - 10; x < q + 12; x += 17) { P.detail(poly([[x, -4], [x + 8, -4], [x + 5, 14], [x - 3, 14]]), ROSE[3], { clip: rim }); P.detail(poly([[x, -4], [x + 8, -4], [x + 7.4, 1], [x - 0.6, 1]]), ROSE[2], { clip: rim }); }
  P.stroke([[-q - 6, 1.4], [q + 6, 1.4]], rgba('#ffffff', 0.7), 1.6, { clip: rim });
  // and its tail, hanging
  const t = P.add(smooth([[q - 4, 4], [q + 14, 8], [q + 17, 40], [q + 14, 62], [q, 60], [q + 1, 36]]), CREAM[1], true);
  for (const y of [14, 32, 50]) P.detail(rect(q - 12, y, 40, 8), ROSE[3], { clip: t });
  for (let i = 0; i < 4; i++) P.stroke([[q + 2 + i * 3.6, 60], [q + 1 + i * 3.8, 69]], i % 2 ? ROSE[3] : CREAM[2], 2.2);
}, O);
// what's piled up in it, behind you
export const heap = () => piece('gl:heap', [-150, -86, 150, 12], (P) => {
  const spoon = (x, y, a, l) => { const e = [x + Math.sin(a) * l, y - Math.cos(a) * l]; P.stroke([[x, y], e], INK, 5.4); P.stroke([[x, y], e], '#d8dcf0', 3); P.add(ell(e[0] + Math.sin(a) * 5, e[1] - Math.cos(a) * 5, 5.4, 8, a), lin(e[0] - 5, 0, e[0] + 5, 0, [[0, '#ffffff'], [0.5, '#d4d8ee'], [1, '#9498c4']]), true, { lw: 1.7 }); };
  // a hand mirror
  P.stroke([[-96, 8], [-108, -20]], INK, 8.4); P.stroke([[-96, 8], [-108, -20]], GOLD[2], 5.4);
  P.add(ell(-116, -38, 19, 22, -0.4), GOLD[1], true); P.add(ell(-116, -38, 14, 17, -0.4), lin(-130, -52, -102, -24, [[0, '#ffffff'], [0.5, '#cfe4ff'], [1, '#a8b0f0']]), true, { lw: 1.5 });
  P.stroke([[-124, -38], [-114, -50]], '#ffffff', 2.4); P.stroke([[-118, -32], [-110, -42]], '#ffffff', 1.4);
  // three spoons
  spoon(-66, 8, -0.42, 40); spoon(-58, 8, -0.06, 50); spoon(-48, 8, 0.34, 40);
  // Kestrel's lunchbox
  const box = P.add(soft(-26, -30, 54, 38, 6), lin(0, -30, 0, 8, [[0, '#ff9aa0'], [1, '#d24a68']]), true);
  P.detail(rect(-26, -20, 54, 4), rgba('#7a2850', 0.5), { clip: box });
  P.stroke(cr([[-9, -30], [-7, -40], [9, -40], [11, -30]], false, 5), INK, 6); P.stroke(cr([[-9, -30], [-7, -40], [9, -40], [11, -30]], false, 5), GOLD[1], 3);
  P.add(soft(-4, -22, 11, 9, 2), GOLD[1], true, { lw: 1.5 });
  P.detail(ell(15, -5, 5, 5), CREAM[1]); P.detail(ell(15, -5, 2, 2), GOLD[1]);
  P.stroke([[-21, -26], [20, -26]], rgba('#ffffff', 0.7), 2, { clip: box });
  // a jar of jam (so it was true)
  const jar = P.add(soft(48, -26, 27, 34, 6), lin(48, 0, 75, 0, [[0, '#ff8c9c'], [0.5, '#e0406c'], [1, '#8c2458']]), true);
  P.detail(rect(48, -26, 27, 7), rgba('#ffffff', 0.5), { clip: jar });
  const lid = P.add(soft(45, -34, 33, 10, 4), CREAM[1], true, { lw: 1.7 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) P.detail(rect(46 + i * 8, -33 + j * 4.4, 8, 4.4), ROSE[2], { clip: lid });
  P.add(soft(53, -16, 17, 13, 2), CREAM[0], true, { lw: 1.3 }); P.detail(ell(61.5, -9, 3.6, 3.8), ROSE[3]); P.stroke([[61.5, -13], [63, -15]], GREEN[3], 1.6);
  // a paper crown, a button as big as a plate
  const cr0 = P.add(poly([[92, 8], [88, -22], [98, -10], [106, -27], [114, -10], [125, -22], [120, 8]]), lin(0, -26, 0, 8, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), true);
  P.detail(rect(86, 0, 40, 4), ROSE[3], { clip: cr0 }); for (const [x, y] of [[88, -24], [106, -29], [125, -24]]) P.add(ell(x, y, 3.4, 3.4), ROSE[2], true, { lw: 1.4 });
  P.add(ell(134, -4, 13, 13), BLUE[2], true); P.detail(ell(134, -4, 9.4, 9.4), BLUE[3]); P.detail(ell(133, -5, 8.6, 8.6), BLUE[2]); for (const [x, y] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) P.detail(ell(134 + x, -4 + y, 1.7, 1.7), INK);
  // and the arrow. It flew.
  P.stroke([[26, 4], [76, -70]], INK, 5); P.stroke([[26, 4], [76, -70]], '#ffe0b4', 2.6);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const [x, y] = [64 + i * 4, -52 - i * 6]; P.stroke([[x, y], [x + 7 + d * 5, y - 7 + d * 6]], INK, 5); P.stroke([[x, y], [x + 7 + d * 5, y - 7 + d * 6]], i % 2 ? CREAM[0] : ROSE[3], 3); }
}, O);
export const notstolen = () => piece('gl:notstolen', [-84, -24, 84, 26], (P) => { petal(P, 0, 0, 118, 27, { seed: 4 }); word(P, 'NOT STOLEN!', 0, 6.5, 13, 8); }, O);
// The things on strings. (0, 0) where each is tied.
export const HUNG = ['chime', 'spoon', 'key', 'cup', 'bell', 'ring', 'bottle'];
export const hung = (kind) => piece(`gl:hung:${kind}`, [-20, -6, 20, 76], (P) => {
  const s = (y) => { P.stroke([[0, -4], [0, y]], INK, 2.4); P.stroke([[0, -4], [0, y]], CREAM[2], 1); };
  const M = lin(-8, 0, 8, 0, [[0, '#ffffff'], [0.45, '#d6dcf4'], [1, '#8a90c4']]);
  const G = lin(-8, 0, 8, 0, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[3]]]);
  if (kind === 'chime') {
    s(20);
    for (const [i, l] of [26, 34, 30, 22].entries()) { const x = -10.5 + i * 7; P.stroke([[x, 22], [x, 27]], INK, 1.4); P.add(soft(x - 2.2, 27, 4.4, l, 2), lin(x - 2, 0, x + 2, 0, [[0, '#ffffff'], [0.5, '#dfe4f8'], [1, '#8a90c4']]), true, { lw: 1.5 }); }
    P.add(smooth([[-15, 20], [0, 15], [15, 20], [14, 24], [-14, 24]]), G, true, { lw: 1.6 });
  } else if (kind === 'spoon') {
    s(22);
    P.stroke([[0, 22], [0, 44]], INK, 5); P.stroke([[0, 22], [0, 44]], '#d6dcf4', 2.8);
    P.add(ell(0, 53, 6, 9), M, true, { lw: 1.7 }); P.detail(ell(-1.6, 50, 1.6, 3.4), '#ffffff');
  } else if (kind === 'key') {
    s(16);
    P.add(ell(0, 23, 8, 8), G, true, { lw: 1.7 }); P.add(ell(0, 23, 3.8, 3.8), '#e4dcf6', true, { lw: 1.4 });
    P.stroke([[0, 31], [0, 56]], INK, 6.4);
    for (const y of [47, 54]) P.stroke([[0, y], [7, y]], INK, 5.6);
    P.stroke([[0, 31], [0, 56]], GOLD[1], 3.6);
    for (const y of [47, 54]) P.stroke([[0, y], [6.6, y]], GOLD[2], 2.8);
  } else if (kind === 'cup') {
    s(17);
    const h = cr([[0, 16], [8, 20], [9, 29], [3, 32]], false, 5);
    P.stroke(h, INK, 5.4); P.stroke(h, CREAM[1], 3);
    const b = P.add(smooth([[-10, 28], [4, 22], [10, 35], [6, 48], [-4, 50], [-12, 42]]), lin(-10, 0, 10, 0, [[0, '#ffffff'], [1, '#e8cfe4']]), true, { lw: 1.8 });
    P.stroke([[-12, 40], [10, 30]], ROSE[2], 3, { clip: b }); P.detail(ell(-2, 42, 3, 2.6), BLUE[2], { clip: b });
  } else if (kind === 'bell') {
    s(18);
    P.add(ell(0, 41, 4, 4), GOLD[3], true, { lw: 1.6 });
    const b = P.add(smooth([[-4, 18], [4, 18], [9, 30], [13, 39], [0, 42], [-13, 39], [-9, 30]], 5), G, true, { lw: 1.8 });
    P.stroke([[-12, 36], [12, 36]], rgba(GOLD[3], 0.7), 1.6, { clip: b });
  } else if (kind === 'ring') {
    s(20);
    P.add(ell(0, 32, 10, 10), G, true, { lw: 1.7 }); P.add(ell(0, 32, 5.6, 5.6), '#dcd2f2', true, { lw: 1.5 });
    P.add(poly([[-6, 45], [0, 39], [6, 45], [0, 54]]), lin(-6, 0, 6, 0, [[0, '#ffffff'], [0.4, ROSE[1]], [1, ROSE[3]]]), true, { lw: 1.6 });
  } else {
    s(18);
    P.add(soft(-3, 17, 6, 8, 2), APRI[3], true, { lw: 1.5 });
    const b = P.add(smooth([[-4, 24], [4, 24], [9, 34], [9, 50], [0, 54], [-9, 50], [-9, 34]], 4), lin(-9, 0, 9, 0, [[0, '#e8fff4'], [0.5, '#9ce0d0'], [1, '#58a0b0']]), true, { lw: 1.7 });
    P.detail(ell(-4, 38, 1.8, 6), rgba('#ffffff', 0.8), { clip: b }); P.detail(ell(2, 46, 4.4, 3.4), rgba(GOLD[1], 0.9), { clip: b });
  }
}, O);
export const lantern = () => piece('gl:lantern', [-18, -40, 18, 24], (P) => {
  P.stroke([[0, -38], [0, -14]], INK, 2.6); P.stroke([[0, -38], [0, -14]], CREAM[2], 1.1);
  P.add(smooth([[-9, -12], [0, -17], [9, -12], [7, -8], [-7, -8]]), GOLD[2], true, { lw: 1.7 });
  const g = P.add(soft(-9, -9, 18, 22, 6), rad(0, 3, 15, [[0, '#fffce0'], [0.5, '#ffe894'], [1, '#f4b45c']]), true);
  P.stroke([[0, -9], [0, 13]], rgba(GOLD[3], 0.7), 1.6, { clip: g });
  P.add(soft(-10, 11, 20, 6, 2), GOLD[2], true, { lw: 1.7 });
}, O);

// ---------- the bud ----------
// (0, 0) its foot, in the middle. Its three ledges are its own petals: a lip either side ([x0, x1, y]), a fold on top.
const BR = [ROSE[0], '#ffb8b0', '#f98894', '#dc5678', '#9c386c', '#602456'];
function bigpetal(P, pts, [x0, y0, x1, y1], seed, { C = BR, lw = 2.6, veins = 7, mid = 0, foot = [0, 0], k = 1 } = {}) {
  const b = P.add(poly(cr(pts, true, 9)), lin(x0, y0, x1, y1, [[0, C[1]], [0.34, C[2]], [0.78, C[3]], [1, C[4]]]), true, { lw });
  P.stroke(cr([...pts, pts[0]], false, 8), rgba(C[4], 0.2), 22, { clip: b });
  P.stroke(cr([...pts, pts[0]], false, 8), rgba(C[4], 0.2), 10, { clip: b });
  const round = cr([...pts, pts[0]], false, 9);
  const W = Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]));
  const top = Math.min(...pts.map((p) => p[1]));
  for (let i = 0; i < veins; i++) { const u = (i + 0.5) / veins - 0.5; const c = cr([foot, [lerp(foot[0], mid + u * W * 1.25, 0.75), lerp(foot[1], top, 0.42)], [mid + u * W * 1.02, top + 4]], false, 10); P.stroke(c, rgba(C[4], 0.26 * k), 2.6, { clip: b }); P.stroke(c.map(([x, y]) => [x - 2.4, y]), rgba(C[0], 0.26 * k), 1.4, { clip: b }); }
  for (let i = 0; i < 12; i++) P.detail(ell(foot[0] + (hash(seed + i) - 0.5) * W * 0.5, foot[1] - 20 - 90 * hash(seed + i * 3), 2, 3.4), rgba(C[4], 0.24), { clip: b });
  // its edge: the light just inside it, and a fine dark line where it lies over another
  P.stroke(round, rgba(C[0], 0.75), 6.5, { clip: b });
  P.stroke(round, C[4], 2, { clip: b });
  return b;
}
// a petal's lip, rolled over and flat on top: the ledge
const curled = (P, x0, x1, y, d) => {
  const b = P.add(poly(cr([[x0 - 5, y + 9], [x0 - 2, y + 1], [x0 + 8, y - 0.6], [(x0 + x1) / 2, y - 0.6], [x1 - 8, y - 0.6], [x1 + 2, y + 1], [x1 + 5, y + 9], [x1 - 6, y + 21], [(x0 + x1) / 2, y + 25], [x0 + 6, y + 21]], true, 6)), lin(0, y, 0, y + 24, [[0, BR[0]], [0.4, BR[1]], [1, BR[3]]]), true, { lw: 2.4 });
  P.stroke([[x0 + 2, y + 1.4], [x1 - 2, y + 1.4]], '#ffffff', 2.4, { clip: b });
  const e = d < 0 ? x0 : x1;
  P.stroke(curl(e + d * 2, y + 4, 8, d > 0 ? 0.2 : Math.PI - 0.2, d, 1.2, 16), rgba(BR[4], 0.75), 2, { clip: b });
};
export const DOORWAY = [27, 88]; // half as wide as the gap between its petals, and how high
// the top of it, wound to a point, behind where you stand; and a tip of petal either side, looking out (they shake when she sobs)
export const budtip = () => piece('gl:budtip', [-200, -110, 200, 130], (P) => {
  for (const d of [-1, 1]) {
    const b = bigpetal(P, [[d * 30, 118], [d * 46, 40], [d * 74, -8], [d * 108, -34], [d * 140, -40], [d * 157, -28], [d * 150, -12], [d * 136, -14], [d * 140, 20], [d * 128, 70], [d * 100, 118]], [d * 150, -50, d * 40, 110], 3 + d, { veins: 5, mid: d * 120, foot: [d * 60, 160] });
    P.stroke(curl(d * 141, -30, 8, d > 0 ? -0.6 : Math.PI + 0.6, d, 1.1, 18), rgba(BR[4], 0.7), 2, { clip: b });
  }
  const m = bigpetal(P, [[-66, 60], [-72, 10], [-52, -34], [-22, -66], [14, -90], [40, -88], [46, -70], [32, -58], [44, -30], [68, 8], [66, 60]], [-10, -96, 10, 50], 2, { veins: 6, mid: 10, foot: [0, 120] });
  P.stroke(cr([[-30, 40], [-34, 0], [-6, -38], [24, -62]], false, 8), rgba(BR[4], 0.55), 3, { clip: m });
  P.stroke(cr([[-28, 40], [-31, 2], [-3, -35], [26, -59]], false, 8), rgba(BR[0], 0.6), 1.6, { clip: m });
  P.stroke(curl(29, -76, 9, -0.5, 1, 1.2, 18), rgba(BR[4], 0.7), 2.2, { clip: m });
}, O);
export const bud = (h, lipW, lipE) => piece(`gl:bud:${h}:${lipW}:${lipE}`, [-196, -h - 26, 196, 10], (P) => {
  // the folded middle, tall; its top tucked over flat
  const mid = bigpetal(P, [[-60, -h + 18], [-50, -h + 2], [-20, -h - 1], [20, -h - 1], [50, -h + 2], [62, -h + 20], [86, -h * 0.72], [78, -h * 0.4], [0, -h * 0.3], [-80, -h * 0.4], [-88, -h * 0.72]], [-70, -h, 80, -h * 0.4], 1, { veins: 8 });
  const roll = curl(6, -h + 8, 30, 0.1, 1, 1.9, 60).map(([x, y]) => [x * 1.2, -h + 26 + (y + h - 26) * 0.62]);
  P.stroke(roll, rgba(BR[4], 0.7), 3.4, { clip: mid });
  P.stroke(roll.map(([x, y]) => [x - 1.6, y - 2.4]), rgba(BR[0], 0.7), 1.6, { clip: mid });
  P.add(poly(cr([[-52, -h + 10], [-48, -h + 0.4], [-20, -h - 0.6], [20, -h - 0.6], [48, -h + 0.4], [52, -h + 10], [30, -h + 15], [-30, -h + 15]], true, 5)), lin(0, -h, 0, -h + 15, [[0, BR[0]], [1, BR[2]]]), true, { lw: 2.2 });
  // the two arms of petal hugging it, each ending in a lip
  for (const [d, [x0, x1, y]] of [[-1, lipW], [1, lipE]]) {
    const o = d < 0 ? x0 : x1; const i = d < 0 ? x1 : x0;
    bigpetal(P, [[i - d * 6, y + 12], [o + d * 3, y + 10], [o + d * 2, y + 60], [d * 160, -h * 0.52], [d * 144, -h * 0.26], [d * 90, -h * 0.05], [d * 30, -2], [-d * 12, -h * 0.2], [d * 14, -h * 0.5]], d < 0 ? [-140, -h * 0.8, 20, -20] : [20, -h * 0.8, 150, -60], 5 + d, { mid: d * 80, foot: [d * 36, 0], veins: 7 });
    curled(P, x0, x1, y, d);
  }
  // one big petal in front, tucked up to its chin; the gap under it is the way in
  bigpetal(P, [[-70, -h * 0.5], [-30, -h * 0.59], [16, -h * 0.61], [64, -h * 0.53], [98, -h * 0.34], [92, -h * 0.12], [56, -1], [DOORWAY[0] + 6, -1], [DOORWAY[0] + 2, -DOORWAY[1] * 0.72], [0, -DOORWAY[1] - 4], [-DOORWAY[0] - 2, -DOORWAY[1] * 0.72], [-DOORWAY[0] - 6, -1], [-60, -1], [-98, -h * 0.13], [-102, -h * 0.33]], [-100, -h * 0.6, 90, 0], 9, { veins: 9 });
  // the green it came in
  for (const [x, l, a, w, b] of [[-72, 92, -2.5, 28, 0.9], [74, 96, -0.64, 28, -0.9], [-44, 66, -1.9, 26, -0.3], [48, 62, -1.24, 26, 0.3]]) leaf(P, x, 3, l, w, a, { bend: b, lw: 2.2 });
}, O);
// Open: the petals behind, fallen back. Drawn behind the shut one's ledges, growing out (index.js). (0, 0) their middle.
export const bloomback = () => piece('gl:bloomback', [-400, -430, 400, 150], (P) => {
  const pet = (a, l, w, s) => {
    const R = ([u, v]) => { const x = v * w; const y = -u * l; return [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]; };
    const C = BR.map((c, i) => mixHex(c, ['#fff6e8', '#ffd8b8', '#ffb49c', '#f07a80', '#b84470', '#70285a'][i], s));
    const out = cr([[0, -0.16], [0.26, -0.34], [0.56, -0.5], [0.8, -0.42], [0.93, -0.2], [1.05, 0.04], [0.94, 0.2], [0.8, 0.42], [0.56, 0.5], [0.26, 0.34], [0, 0.16]].map(R), true, 10);
    const b = P.add(poly(out), lin(...R([1, 0]), ...R([0, 0]), [[0, C[0]], [0.22, C[1]], [0.5, C[2]], [0.78, C[3]], [1, C[4]]]), true, { lw: 2.5 });
    // one half of it turned from the light
    P.detail(poly(cr([[0, 0], [0.5, 0.02], [1.05, 0.04], [0.94, 0.2], [0.8, 0.42], [0.56, 0.5], [0.26, 0.34], [0, 0.16]].map(R), true, 8)), rgba(C[3], 0.26), { clip: b });
    for (let i = -4; i <= 4; i++) { const v = i * 0.1; const c = cr([[0.04, v * 0.34], [0.46, v * 1.02], [0.86 - 0.05 * Math.abs(i), v * 0.98 + 0.02]].map(R), false, 10); P.stroke(c, rgba(C[4], i ? 0.3 : 0.5), i ? 1.5 : 2.4, { clip: b }); P.stroke(c.map(([x, y]) => [x - 1.8, y - 0.6]), rgba(C[0], 0.4), 1.2, { clip: b }); }
    P.stroke([...out, out[0]], rgba('#ffffff', 0.7), 7, { clip: b });
    P.stroke([...out, out[0]], mixHex(C[4], INK, 0.2), 2, { clip: b });
    // freckles near the heart
    for (let i = 0; i < 14; i++) { const u = 0.5 + 0.2 * hash(i + a * 9); const v = (hash(i * 3 + a) - 0.5) * 0.5; P.detail(ell(...R([u, v]), 2.2, 3.4, a), rgba(C[4], 0.35), { clip: b }); }
  };
  for (const [a, l, w] of [[-1.5, 316, 150], [1.5, 316, 150], [-1.0, 336, 170], [1.0, 336, 170], [-0.5, 362, 176], [0.5, 362, 176], [0, 382, 184]]) pet(a, l, w, 0.2);
  for (const [a, l, w] of [[-1.26, 250, 140], [1.26, 250, 140], [-0.76, 288, 150], [0.76, 288, 150], [-0.26, 322, 150], [0.26, 322, 150]]) pet(a, l, w, 0.62);
}, O);
export const heart = () => piece('gl:heart', [-74, -70, 74, 16], (P) => {
  for (let i = 0; i < 17; i++) {
    const u = (i / 16) * 2 - 1; const e = [u * 62, -30 - 26 * Math.cos(u * 1.4) - 6 * (i % 2)];
    const c = cr([[u * 34, 10], [u * 48, -16], e], false, 5);
    P.stroke(c, INK, 4.2); P.stroke(c, GOLD[1], 2.2);
    P.add(ell(...e, 4.6, 3.6, u), i % 2 ? GOLD[2] : GOLD[1], true, { lw: 1.6 }); P.detail(ell(e[0] - 1, e[1] - 1, 1.6, 1), GOLD[0]);
  }
}, O);
// the way in, behind the front petal's gap: the light in there
export const doorway = () => piece('gl:doorway', [-40, -100, 40, 6], (P) => {
  const b = P.add(poly(cr([[-34, 3], [-32, -60], [0, -97], [32, -60], [34, 3]], false, 10)), lin(0, -96, 0, 3, [[0, BR[5]], [0.5, '#c8527a'], [1, '#ffc49c']]), false);
  P.detail(ell(0, 0, 32, 70), rad(0, 0, 66, [[0, rgba('#fff6d0', 0.98)], [0.5, rgba('#ffd89c', 0.7)], [1, rgba('#ffb48c', 0)]]), { clip: b });
  for (const d of [-1, 1]) P.detail(smooth([[d * 34, 3], [d * 33, -60], [d * 14, -88], [d * 20, -44], [d * 16, 3]]), rgba(BR[4], 0.6), { clip: b });
  for (const [x, y] of [[-8, -14], [6, -26], [12, -8], [-2, -40]]) P.detail(ell(x, y, 2, 2), rgba('#ffffff', 0.9), { clip: b });
}, O);
// thorn vines across it, before the story opens it: wound round the whole bud
export const thorns = (k) => piece(`gl:thorns:${k}`, [-156, -236, 156, 10], (P) => {
  const V = k ? [[[-118, -150], [-60, -176], [10, -168], [78, -190], [128, -220]], [[-112, -30], [-50, -44], [0, -66], [44, -60], [110, -104]]] : [[[112, -22], [52, -24], [0, -38], [-46, -26], [-106, -70]], [[118, -140], [60, -118], [0, -104], [-70, -130], [-124, -204]]];
  for (const [n, v] of V.entries()) {
    const c = cr(v, false, 12);
    for (const [x, y, nx, ny, d] of walk(c, 21)) { const s = Math.round(d / 21) % 2 ? 1 : -1; P.add(smooth([[x - ny * 5, y + nx * 5], [x + nx * 11 * s, y + ny * 11 * s], [x + ny * 5, y - nx * 5]], 4), PLUM[1], true, { lw: 1.6 }); }
    stem(P, c, 10, 8, PLUM, { smoothed: true, lw: 2.1 });
    for (const [x, y, , , d] of walk(c, 64)) if (d > 10) leaf(P, x, y, 18, 11, n ? -0.7 : 2.4, { bend: 0.4, lw: 1.5 });
  }
}, O);
export const budname = () => piece('gl:budname', [-108, -24, 108, 24], (P) => { petal(P, 0, 0, 158, 29, { seed: 6 }); word(P, "SYLVANA'S BOWER", 0, 6, 12, 4, { flourish: false }); }, O);

// ---------- poems ----------
const crumpled = (P, x, y, r0, seed) => {
  const ring = cr(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; const r = r0 + 2 * hash(seed + i * 1.7); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.95]; }), true, 2);
  const b = P.add(poly(ring), lin(x - 6, y - 8, x + 6, y + 8, [[0, '#ffffff'], [0.55, '#f6f0ff'], [1, '#b8a6e0']]), true, { lw: 1.6 });
  // two creases and a scrap of a line
  P.stroke([[x - r0, y - r0 * 0.2], [x - r0 * 0.1, y + r0 * 0.1], [x + r0 * 0.2, y + r0]], rgba('#9a88cc', 0.8), 1, { clip: b });
  P.stroke([[x - r0 * 0.1, y + r0 * 0.1], [x + r0 * 0.5, y - r0 * 0.7]], rgba('#b8a8e0', 0.9), 1, { clip: b });
  P.stroke([...ring, ring[0]], '#6a5aa4', 1.3, { clip: b });
};
export const ball = (k) => piece(`gl:ball:${k}`, [-11, -11, 11, 11], (P) => crumpled(P, 0, 0, 6.6, k * 3 + 1), O);
// and the ones she kept: folded into a dart, its wings curled up at the ends
export const dart = (k) => piece(`gl:dart:${k}`, [-18, -12, 18, 10], (P) => {
  P.add(poly([[14, 0], [-13, -8], [-8, 0]]), k ? ROSE[1] : '#ffffff', true, { lw: 1.5 });
  P.add(poly([[14, 0], [-8, 0], [-11, 6]]), k ? ROSE[2] : '#dccff4', true, { lw: 1.5 });
  P.stroke([[-6, -4], [4, -1.6]], rgba('#8a78c0', 0.6), 1);
}, O);
// where they land: a drift of them
export const drift = (k) => piece(`gl:drift:${k}`, [-46, -34, 46, 6], (P) => {
  for (let i = 0; i < 17; i++) {
    const r = i < 8 ? 0 : i < 13 ? 1 : 2;
    const n = [8, 5, 4][r]; const j = i - [0, 8, 13][r];
    crumpled(P, ((j + 0.5) / n - 0.5) * (72 - r * 21) + 3 * (hash(i + k) - 0.5), -5 - r * 8 - 2 * hash(i * 2 + k), 6.4, k * 3 + i * 5);
  }
}, O);
// a page pinned on the bud
export const notice = (open) => piece(`gl:notice:${open ? 1 : 0}`, [-30, -24, 30, 26], (P) => {
  const b = P.add(poly(cr([[-23, -17], [0, -19], [22, -16], [24, 4], [21, 19], [0, 17], [-22, 20], [-24, 0]], true, 4)), lin(0, -18, 0, 19, [[0, '#ffffff'], [1, '#eee2fa']]), true, { lw: 1.8 });
  for (const y of [-10, 14]) P.stroke([[-18, y], [18, y + 1]], rgba('#b0a0dc', 0.5), 1, { clip: b });
  const o = { flourish: false, leaves: false };
  word(P, open ? 'COME' : 'GO', 0, -0.5, 8.6, 3, o);
  word(P, open ? 'IN!' : 'AWAY', 0, 12, 8.6, 3, open ? { ...o, C: [ROSE[1], ROSE[3], ROSE[4], INK] } : o);
  P.add(ell(0, -16, 3, 3), ROSE[3], true, { lw: 1.4 });
}, O);

// ---------- the way to the woods ----------
// Two great stems that lean together and wind their tips into one curl each. (0, 0) the middle of its sill.
export const gate = () => piece('gl:gate', [-104, -176, 104, 8], (P) => {
  for (const d of [-1, 1]) {
    const c = [...cr([[d * 50, 6], [d * 47, -40], [d * 42, -76], [d * 22, -108]], false, 10), ...curl(d * 22, -108, 19, d > 0 ? -Math.PI * 0.72 : -Math.PI * 0.28, -d, 1.45, 34).slice(1)];
    for (const [a, l, w, b] of [[d > 0 ? -0.5 : -2.64, 40, 16, -d * 0.8], [d > 0 ? -1.1 : -2.04, 34, 14, d * 0.4]]) leaf(P, d * 50, 4, l, w, a, { bend: b });
    stem(P, c, 15, 5, GREEN, { smoothed: true, lw: 2.2 });
    for (const [x, y] of [[d * 49, -30], [d * 44, -66]]) { const q = curl(x + d * 5, y, 8, d > 0 ? -0.5 : Math.PI + 0.5, d, 1.3, 16); P.stroke(q, INK, 4); P.stroke(q, GREEN[2], 2.2); }
    for (const [x, y, h] of [[d * 62, -54, 13], [d * 54, -90, 12]]) { const t = cr([[x - d * 14, y - 2], [x - d * 4, y - 9], [x, y]], false, 4); P.stroke(t, INK, 3.4); P.stroke(t, GREEN[3], 1.8); bluebell(P, x, y, h, { C: d > 0 ? LILAC : BLUE }); }
  }
}, O);
export const gatename = (text) => piece(`gl:gatename:${text}`, [-96, -22, 96, 24], (P) => { petal(P, 0, 0, 128, 28, { seed: 3 }); word(P, text, 0, 6, 12.5, 6); }, O);
// what's through it: the moss, the great brown trunk, the green dark
export const woodsview = () => piece('gl:woodsview:peek', [-52, -126, 52, 6], (P) => {
  const b = P.add(poly(cr([[-46, 4], [-44, -44], [-39, -78], [-20, -106], [0, -116], [20, -106], [39, -78], [44, -44], [46, 4]], false, 8)), lin(0, -114, 0, 4, [[0, '#eaf6bc'], [0.45, '#a4dcb4'], [1, '#4c9c88']]), false);
  for (const [x, w, c] of [[-30, 12, '#7cc4ac'], [-6, 9, '#8cd0b0'], [34, 14, '#6cb8a4']]) P.detail(rect(x - w / 2, -120, w, 126), c, { clip: b });
  P.detail(poly(cr([[10, 4], [14, -50], [12, -120], [28, -120], [28, -50], [36, 4]], false, 6)), '#6e4a56', { clip: b });
  P.stroke(cr([[17, 2], [20, -50], [18, -118]], false, 6), rgba('#c09080', 0.7), 2, { clip: b });
  P.detail(smooth([[6, -52], [10, -58], [26, -57], [26, -50], [14, -48]]), '#f8a860', { clip: b });
  P.detail(smooth([[-60, 8], [-50, -14], [-20, -22], [10, -13], [40, -20], [60, -8], [60, 10]]), '#4c9c4a', { clip: b });
  P.stroke(cr([[-50, -13], [-20, -21], [10, -12], [40, -19], [60, -8]], false, 6), '#cdec62', 3.4, { clip: b });
  for (const [x, y, l] of [[-26, -112, 26], [-12, -114, 18], [4, -114, 30]]) P.stroke([[x, y], [x + 1, y + l]], '#5cae58', 3, { clip: b });
}, O);

// ---------- smaller things ----------
export const signpost = () => piece('gl:signpost', [-40, -84, 40, 8], (P) => {
  for (const [a, l, b] of [[-2.6, 34, 0.6], [-0.5, 36, -0.6], [-2.1, 24, -0.4]]) leaf(P, 0, 3, l, 12, a, { bend: b });
  stem(P, [[0, 5], [4, -24], [-3, -52], [0, -78]], 8, 6);
  for (const [y, d] of [[-30, 1], [-50, -1]]) { const q = curl(d * 5, y, 7, d > 0 ? -0.5 : Math.PI + 0.5, d, 1.3, 16); P.stroke(q, INK, 3.8); P.stroke(q, GREEN[2], 2); }
}, O);
export const signface = () => piece('gl:signface', [-76, -30, 76, 34], (P) => {
  petal(P, 0, 0, 104, 40, { seed: 5, sag: -2 });
  word(P, 'PLEASE', 0, -3, 11, 2, { flourish: false });
  word(P, 'WHISPER', 0, 13.5, 11, 7, { flourish: false });
}, O);
export const puddle = () => piece('gl:puddle', [-56, -8, 56, 12], (P) => {
  const b = P.add(smooth([[-48, 2], [-30, -3], [0, -4.4], [32, -3], [49, 2], [30, 7], [0, 8.4], [-32, 7]], 6), lin(0, -4, 0, 8, [[0, '#cfe0ff'], [0.5, '#8ea8f4'], [1, '#5c6ad0']]), true, { lw: 1.8, lc: '#4a50a8' });
  P.stroke([[-34, 0], [-12, -1.6]], rgba('#ffffff', 0.8), 1.5, { clip: b });
  P.stroke([[10, 4], [30, 3]], rgba('#ffffff', 0.5), 1.2, { clip: b });
}, O);
// the heartwood board that keeps coming up in it
export const plank = () => piece('gl:plank', [-22, -14, 22, 8], (P) => {
  const b = P.add(poly([[-17, -6], [15, -9], [17, -1], [-15, 2]]), lin(0, -9, 0, 2, [[0, '#ffb88c'], [0.5, '#d8705c'], [1, '#8c3c54']]), true, { lw: 1.7 });
  for (const y of [-5, -2]) P.stroke([[-15, y], [15, y - 3]], rgba('#7a2c4c', 0.5), 1, { clip: b });
  P.detail(smooth([[-1, -6.4], [2.6, -8], [4.6, -5.8], [1, -1.8], [-3.4, -5.2], [-2.6, -7]], 3), ROSE[1]);
}, O);
// a small pair of rubber boots, waiting; `k` whose
export const boots = (k) => piece(`gl:boots:${k}`, [-18, -30, 22, 6], (P) => {
  const C = [['#fff2a4', '#ffd24c', '#d88c2c'], ['#ffc8d4', '#f4708c', '#a83a68'], ['#c8f4ff', '#5cb8e8', '#3468b0']][k % 3];
  for (const x of [8, -3]) {
    const b = P.add(smooth([[x - 6, -21], [x + 4, -22], [x + 4.6, -10], [x + 11, -5], [x + 11, 3], [x - 7, 3], [x - 6, -10]], 4), lin(x - 6, 0, x + 10, 0, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.9 });
    P.detail(rect(x - 10, 0, 24, 4), rgba(INK, 0.3), { clip: b });
    P.add(ell(x - 1, -21.4, 5.4, 2.2), C[2], true, { lw: 1.4 });
    P.detail(ell(x - 3, -13, 1.3, 4), rgba('#ffffff', 0.8), { clip: b });
  }
}, O);

export const thingPieces = () => [poolside(-1), poolside(1), pad(0), pad(1), crown(0), crown(1), heap(), notstolen(), ...HUNG.map(hung), lantern(), heart(), doorway(), thorns(0), thorns(1), budtip(), budname(), ball(0), ball(1), ball(2), dart(0), dart(1), drift(0), drift(1), notice(false), notice(true), gate(), woodsview(), signpost(), signface(), puddle(), plank(), boots(0), boots(1), boots(2)];
