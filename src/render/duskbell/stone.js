// The castle of Twilight Ruins: everything too big to carry, each piece painted once (paint.js), and the same castle as it
// remembers itself (`mem...`, in moonlight). Origins are said at each piece.
import { piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, TAU, O, STONE, ROOM, IVY, CREEP, BLUE, BRASS, STEEL, OAK, CLOTH, SOIL, blocks, broken, worn, wall, shadeDown, growth, strand, leaf, tuft, cushion, crescent, headpiece, thread, own, ghostly } from './paint.js';

const ink = (lw, o = {}) => ({ lw, ...o });
// the worn top of anything you can walk on: pale flags, a lip, moss and grass in the joints
export function flags(P, x0, x1, y, { h = 13, seed = 1, C = STONE, grass = 1, line = true } = {}) {
  const b = P.add(soft(x0, y - 1, x1 - x0, h, 5), lin(0, y - 1, 0, y + h, [[0, C[1]], [0.5, C[2]], [1, mixHex(C[2], C[3], 0.8)]]), line, ink(2.2));
  P.stroke([[x0 + 4, y + 0.9], [x1 - 4, y + 0.9]], C[0], 2.4, { clip: b });
  for (let x = x0 + 26, k = 0; x < x1 - 14; k++) { P.stroke(cr([[x, y + 2.4], [x + 1, y + h * 0.6], [x + 0.4, y + h]], false, 3), rgba(C[4], 0.42), 1.6, { clip: b }); x += 30 + 26 * hash(seed + k * 1.7); }
  for (let x = x0 + 12, k = 0; x < x1 - 30; k++) {
    const q = hash(seed * 3 + k);
    if (q < 0.42 * grass) { const w = 20 + 26 * hash(k + seed); cushion(P, x, Math.min(x1 - 4, x + w), y, seed + k, IVY, h * 0.72, 2.6); if (hash(seed + k * 2.3) > 0.42) tuft(P, x + w * 0.5, y - 1, seed + k, IVY, 0.66); }
    x += 34 + 24 * hash(seed * 2 + k);
  }
  return b;
}
// a battlement's tooth standing on y
const merlon = (P, x, y, w = 24, h = 22, seed = 1) => { const b = wall(P, [[x - w / 2, y + 2], [x - w / 2 + 1, y - h + 2], [x - w / 2 + 4, y - h], [x + w / 2 - 5, y - h + 1], [x + w / 2, y - h + 4], [x + w / 2, y + 2]], [x - w / 2, y - h, x + w / 2, y + 2], { seed, row: 11, wide: 18, lw: 2.3 }); P.stroke([[x - w / 2 + 2, y - h + 1.6], [x + w / 2 - 3, y - h + 1.6]], STONE[0], 2, { clip: b }); };
// a tall thin window, the dusk on the other side of it
const slit = (P, x, y, h = 28, w = 8) => { const a = archPts(x, y + h / 2, w, h, 6); P.detail(poly(archPts(x, y + h / 2 + 2, w + 6, h + 5, 6)), STONE[0]); P.detail(poly(archPts(x + 0.8, y + h / 2 + 1, w + 3, h + 2, 6)), STONE[3]); P.detail(poly(a), lin(0, y - h / 2, 0, y + h / 2, [[0, '#b4a2d4'], [0.5, '#f0b4b4'], [1, '#ffd6a8']])); };
const archPts = (x, y, w, h, n = 10) => [[x - w / 2, y], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [x + (Math.cos(a) * w) / 2, y - h + w * 0.5 - Math.sin(a) * w * 0.5]; }), [x + w / 2, y]];
// the wedge stones round an arch
const voussoirs = (P, x, y, w, h, t = 10, C = STONE) => {
  const cy = y - h + w / 2;
  const ring = P.add(poly([...archPts(x, y, w + t * 2, h + t), ...archPts(x, y, w, h).reverse()]), lin(x - w / 2 - t, 0, x + w / 2 + t, 0, [[0, C[0]], [0.4, C[1]], [1, mixHex(C[2], C[3], 0.5)]]), true, ink(2));
  P.stroke(archPts(x, y, w + 1.6, h + 0.8), rgba(C[4], 0.5), 2, { clip: ring });
  P.stroke(archPts(x, y, w + t * 2 - 2.4, h + t - 1.2), rgba(C[0], 0.9), 1.8, { clip: ring });
  const n = Math.max(5, Math.round((w + t) / 14) | 1);
  for (let i = 1; i < n; i++) { const a = Math.PI - (i / n) * Math.PI; P.stroke([[x + Math.cos(a) * w * 0.5, cy - Math.sin(a) * w * 0.5], [x + Math.cos(a) * (w / 2 + t), cy - Math.sin(a) * (w / 2 + t)]], rgba(C[4], 0.45), 1.5, { clip: ring }); }
  for (let v = cy + 12; v < y - 8; v += 22) for (const d of [-1, 1]) P.stroke([[x + d * (w / 2), v], [x + d * (w / 2 + t), v]], rgba(C[4], 0.45), 1.5, { clip: ring });
};
// a cloth of the Moon Guard's blue with their crescent on it, hung from (x, y)
const hanging = (P, x, y, w, l, torn = 1) => {
  const b = P.add(poly(cr([[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 1, y + l * 0.5], [x + w / 2 - 2, y + l * 0.9], [x + w * 0.24, y + l * (1 - 0.1 * torn)], [x + w * 0.04, y + l], [x - w * 0.2, y + l * (1 - 0.14 * torn)], [x - w / 2 + 2, y + l * 0.97], [x - w / 2 + 1, y + l * 0.5]], true, 4)), lin(x - w / 2, 0, x + w / 2, 0, [[0, BLUE[2]], [0.3, BLUE[1]], [0.55, BLUE[2]], [0.75, mixHex(BLUE[2], BLUE[3], 0.5)], [1, BLUE[3]]]), true, ink(2));
  for (const d of [-1, 1]) P.stroke([[x + d * (w / 2 - 4.4), y], [x + d * (w / 2 - 5), y + l]], BRASS[1], 1.8, { clip: b });
  P.detail(poly(crescent(x, y + l * 0.42, w * 0.25)), BRASS[1], { clip: b });
  thread(P, [[x - w / 2 - 5, y], [x + w / 2 + 5, y]], 3.4, BRASS[2]);
};

// ---------- the gatehouse ----------
// (0, 0) the middle of its roof's floor, `w` wide there, `h` down to the ground. Its foot goes under the floor.
export const COURSE = 150; // how far down the gatehouse its string course runs
export const gatehouse = (w, h) => piece(`db:gatehouse:${w}:${h}`, [-w / 2 - 78, -44, w / 2 + 34, h + 46], (P) => {
  const [a, b] = [-w / 2 - 60, w / 2 + 14];
  const body = wall(P, [[a, h + 40], [a, 2], [b, 2], [b + 1, h * 0.4], [b + 6, h * 0.42], [b + 6, h + 40]], [a, 0, b + 8, h + 40], { seed: 3, row: 23, wide: 44 });
  // the gate tower, a little proud of the rest
  const t = wall(P, [[a - 8, h + 40], [a - 8, 22], [a - 2, 14], [a + 178, 14], [a + 184, 22], [a + 184, h + 40]], [a - 8, 14, a + 184, h + 40], { seed: 8, row: 25, wide: 48 });
  P.detail(rect(a + 184, 0, 26, h + 40), lin(a + 184, 0, a + 210, 0, [[0, rgba(STONE[5], 0.5)], [1, rgba(STONE[5], 0)]]), { clip: body });
  // the string course: ivy's let itself down off it
  { const s = P.add(rect(a + 180, COURSE, b - a - 178, 9), lin(0, COURSE, 0, COURSE + 9, [[0, STONE[0]], [1, STONE[3]]]), true, ink(2)); void s; }
  for (const y of [30, COURSE]) { const s = P.add(rect(a - 11, y, 198, 9), lin(0, y, 0, y + 9, [[0, STONE[0]], [1, STONE[3]]]), true, ink(2)); void s; }
  for (const x of [a + 34, a + 142]) slit(P, x, 72, 34, 9);
  // the moon over the gate, its enamel gone dull
  { const [x, y] = [a + 88, 74]; P.add(poly(cr([[x - 24, y - 24], [x, y - 28], [x + 24, y - 24], [x + 22, y + 4], [x, y + 28], [x - 22, y + 4]], true, 4)), lin(x - 24, 0, x + 24, 0, [[0, BLUE[1]], [0.4, BLUE[2]], [1, BLUE[4]]]), true, ink(2.4)); P.detail(poly(crescent(x, y - 2, 13)), BRASS[1]); P.stroke(cr([[x - 19, y - 20], [x - 4, y - 23.6]], false, 3), rgba('#ffffff', 0.7), 2.4); }
  shadeDown(P, t, a - 8, a + 184, COURSE, h, STONE[5], 0.3);
  // the long room beside it: windows, a drape, the corbels that hold the roof walk
  for (const x of [b - 196, b - 128]) slit(P, x, 96, 40, 11);
  hanging(P, b - 62, 46, 42, 118);
  for (let x = a + 196; x < b; x += 26) P.add(poly([[x, 10], [x + 14, 10], [x + 12, 26], [x + 4, 28]]), STONE[2], true, ink(1.9));
  // nine marks, scratched one an hour, and the claws that made him count
  { const [x, y] = [b - 214, h - 74]; for (let k = 0; k < 9; k++) { const p = [[x + k * 7.4, y + 2 * (hash(k) - 0.5)], [x + k * 7.4 + 1.6 * (hash(k + 4) - 0.5), y + 19]]; P.stroke(p.map(([q, r]) => [q + 1.3, r + 0.6]), STONE[0], 2.6); P.stroke(p, STONE[4], 2.2); } }
  for (let k = 0; k < 4; k++) { const c = cr([[b - 108 + k * 12, h - 118], [b - 118 + k * 12, h - 92], [b - 132 + k * 12, h - 70]], false, 6); P.band(body, c, (u) => 4.4 * Math.sin(Math.PI * (0.1 + 0.85 * u)), STONE[3]); P.stroke(c.map(([q, r]) => [q + 2.6, r]), rgba(STONE[0], 0.7), 1.2, { clip: body }); }
  shadeDown(P, body, a - 10, b + 10, h * 0.55, h + 20, STONE[5], 0.34);
  flags(P, -w / 2 - 4, w / 2 + 2, 0, { seed: 4 });
  for (const [x, k] of [[-w / 2 + 14, 22], [-w / 2 + 64, 10], [w / 2 - 40, 14]]) merlon(P, x, 0, 24, k, x);
  growth(P, [[a - 6, 30], [a + 20, 16], [a + 70, 24]], { r: 7, seed: 5, thick: 24 });
  for (const [x, l] of [[a + 10, 120], [a + 26, 74], [a + 172, 88]]) strand(P, x, 26, l, x);
  growth(P, [[b - 20, 20], [b + 6, h * 0.42], [b + 5, h * 0.7]], { C: CREEP, r: 7, seed: 9, thick: 18 });
}, O);
// the tower that used to stand on it: (0, 0) the middle of its foot, on the roof
export const memturret = () => piece('db:mem:turret', [-66, -190, 66, 6], (P) => {
  ghostly(P, [[[-44, 0], [-44, -86], [-52, -92], [-52, -104], [52, -104], [52, -92], [44, -86], [44, 0]], [[-56, -104], [0, -176], [56, -104]]]);
  ghostly(P, [{ open: [[0, -176], [0, -186]] }, archPts(0, -34, 20, 34), { open: [[-44, -70], [44, -70]] }], { fill: 0, w: 1.4 });
}, O);

// ---------- the wall ----------
// A piece of the wall still standing: (0, 0) the middle of its top, `w` wide, `h` how far its foot goes down.
export const wallrun = (w, h, seed) => piece(`db:wall:${w}:${h}:${seed}`, [-w / 2 - 26, -34, w / 2 + 26, h + 6], (P) => {
  const side = (d) => Array.from({ length: 7 }, (_, i) => { const u = (i + 1) / 7; const x = d * (w / 2 + 2 + (u * 14 + (i % 2) * 9) * 0.7 + 4 * hash(seed + i + d)); return [[x - d * 7 * (i % 2), 12 + (h - 12) * (i / 7) + 2], [x, 12 + (h - 12) * (i / 7) + 4]]; }).flat();
  const b = wall(P, [[-w / 2, 4], [w / 2, 4], ...side(1), [w / 2 + 16, h], [-w / 2 - 16, h], ...side(-1).reverse()], [-w / 2 - 26, 4, w / 2 + 26, h], { seed, row: 22, wide: 42, worn: 0.2 });
  for (let x = -w / 2 + 50; x < w / 2 - 30; x += 92) slit(P, x, 62, 30, 8);
  // the arch the guard walked through, bricked up since with smaller stones
  { const x = w * 0.12; const a = P.detail(poly(archPts(x, h * 0.62, 66, 92)), mixHex(STONE[2], STONE[3], 0.7), { clip: b }); blocks(P, a, x - 34, h * 0.62 - 94, x + 34, h * 0.62, { row: 14, wide: 24, seed: seed + 5, joints: 0.4 }); voussoirs(P, x, h * 0.62, 66, 92, 11); }
  shadeDown(P, b, -w / 2 - 30, w / 2 + 30, h * 0.3, h, STONE[5], 0.42);
  flags(P, -w / 2 - 2, w / 2 + 2, 0, { seed });
  for (let i = 0; i < w / 58; i++) { const k = hash(seed * 3 + i); if (k > 0.36) merlon(P, -w / 2 + 20 + i * 58, 0, 26, 8 + 18 * k, seed + i); }
  growth(P, [[-w / 2 - 4, 8], [-w / 2 + 40, 14], [-w / 2 + 90, 10]], { r: 7, seed, thick: 26 });
  growth(P, [[w / 2 - 60, 12], [w / 2 - 12, 14], [w / 2 + 8, 60], [w / 2 + 12, 120]], { C: seed % 2 ? CREEP : IVY, r: 7, seed: seed + 3, thick: 20 });
  for (let k = 0; k < w / 70; k++) strand(P, -w / 2 + 20 + k * 66 + 20 * hash(k + seed), 14, 46 + 70 * hash(seed * 2 + k), seed + k, hash(k * 3 + seed) > 0.7 ? CREEP : IVY);
}, O);
// the piece of wall between two ends: (0, 0) its west end's top, `w` to its east end, `d` down, `s` how much lower that is
export const memwall = (w, d, s) => piece(`db:mem:wall:${w}:${d}:${s}`, [-8, -40 + Math.min(0, s), w + 8, d + 8], (P) => {
  const n = Math.round(w / 36);
  const top = [];
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * w, ((i + 0.56) / n) * w]; const y = lerp(0, s, i / n); top.push([a, y - 24], [b, y - 24], [b, y], [((i + 1) / n) * w, y]); }
  ghostly(P, [[[0, d], ...top, [w, d]]], { fill: 0.12 });
  ghostly(P, [{ open: [[0, 14], [w, 14 + s]] }], { fill: 0, w: 1.3 });
}, O);

// ---------- the belfry ----------
// (0, 0) the middle of the ringing floor, `w` wide, `h` down to the yard; the open arch over it, and no roof.
export const BELL_AT = [0, -158]; // what the bell hangs from
export const belfry = (w, h) => piece(`db:belfry:${w}:${h}`, [-w / 2 - 30, -212, w / 2 + 30, h + 8], (P) => {
  const q = w / 2 - 16;
  const b = wall(P, [[-q, h + 4], [-q, 20], [q, 20], [q, h + 4]], [-q, 16, q, h + 4], { seed: 14, row: 24, wide: 46 });
  for (const d of [-1, 1]) wall(P, [[d * (q - 22), h + 4], [d * (q - 22), 46], [d * (q - 10), 34], [d * (q + 10), 60], [d * (q + 12), h * 0.5], [d * (q + 18), h * 0.54], [d * (q + 20), h + 4]], [d > 0 ? q - 22 : -q - 20, 34, d > 0 ? q + 20 : -q + 22, h + 4], { seed: 20 + d, row: 24, wide: 30 });
  // a long window, its tracery gone; a clock with no hands, since it's always the same time
  { const a = P.detail(poly(archPts(0, 250, 54, 120)), lin(0, 130, 0, 250, [[0, '#a99cd2'], [0.55, '#eeb0b4'], [1, '#ffd2a6']]), { clip: b }); P.stroke([[0, 120], [0, 250]], STONE[3], 4, { clip: a }); P.stroke([[-27, 190], [27, 190]], STONE[3], 3.4, { clip: a }); voussoirs(P, 0, 250, 54, 120, 10); }
  P.add(ell(0, 84, 31, 31), STONE[1], true, ink(2.6)); P.detail(ell(0, 84, 25, 25), rad(-6, 78, 32, [[0, '#fffaec'], [1, '#f2cdb8']])); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; P.stroke([[Math.cos(a) * 19, 84 + Math.sin(a) * 19], [Math.cos(a) * 23, 84 + Math.sin(a) * 23]], STONE[5], k % 3 ? 1.5 : 3); } P.detail(ell(0, 84, 3, 3), BRASS[3]);
  { const d = P.detail(poly(archPts(0, h + 4, 58, 92)), OAK[3], { clip: b }); for (let x = -24; x <= 24; x += 12) P.stroke([[x, h + 4], [x, h - 90]], OAK[2], 10.6, { clip: d }); for (const y of [h - 22, h - 62]) P.stroke([[-29, y], [20, y]], STEEL[4], 4, { clip: d }); voussoirs(P, 0, h + 4, 58, 92, 11); }
  shadeDown(P, b, -q, q, h * 0.4, h, STONE[5], 0.3);
  // the ringing floor, out on its corbels
  P.add(poly([[-q - 6, 8], [q + 6, 8], [q + 1, 30], [-q - 1, 30]]), lin(0, 8, 0, 30, [[0, STONE[4]], [1, STONE[3]]]), true, ink(1.9)); // (solid behind them: no row of gaps)
  for (let x = -q - 4; x < q; x += 25) P.add(poly([[x, 10], [x + 15, 10], [x + 13, 28], [x + 5, 31]]), STONE[2], true, ink(1.9));
  flags(P, -w / 2, w / 2, 0, { seed: 15, h: 15, grass: 0.6 });
  // two piers and what's left of the arch between them
  for (const d of [-1, 1]) {
    const x = d * (w / 2 - 30);
    wall(P, [[x - 17, 2], [x - 17, -150], ...(d < 0 ? [[x - 14, -186], [x - 2, -198], [x + 8, -192], [x + 20, -178]] : [[x - 20, -176], [x - 6, -170], [x + 6, -164], [x + 14, -160]]), [x + 17, -146], [x + 17, 2]], [x - 22, -200, x + 22, 2], { seed: 30 + d, row: 19, wide: 26 });
    P.add(rect(x - 21, -126, 42, 8), STONE[1], true, ink(2)); P.add(rect(x - 21, -9, 42, 9), STONE[1], true, ink(2));
  }
  // the beam the bell hangs from: oak, older than the war
  { const m = P.add(soft(-w / 2 + 22, -170, w - 44, 15, 3), lin(0, -170, 0, -155, [[0, OAK[1]], [1, OAK[3]]]), true, ink(2.4)); P.stroke([[-w / 2, -167], [w / 2, -167]], OAK[0], 1.8, { clip: m }); for (const y of [-162, -159]) P.stroke([[-w / 2, y], [w / 2, y + 1]], rgba(OAK[4], 0.5), 1.1, { clip: m }); for (const x of [-9, 9]) P.add(rect(x - 3, -174, 6, 22), STEEL[4], true, ink(1.6)); }
  growth(P, [[-w / 2 + 14, -184], [-w / 2 + 34, -170], [-w / 2 + 44, -130]], { C: CREEP, r: 7, seed: 4, thick: 18 });
  growth(P, [[-q - 12, 60], [-q - 14, 140], [-q - 4, 230]], { r: 8, seed: 6, thick: 24 });
  for (const [x, l] of [[q - 6, 120], [q + 8, 80], [-q + 24, 90]]) strand(P, x, 30, l, x);
}, O);
export const bell = () => piece('db:bell', [-44, -8, 44, 92], (P) => {
  P.add(ell(0, 80, 38, 6), BRASS[4], true, ink(2.2));
  const b = P.add(poly([...cr([[-10, 8], [-20, 18], [-25, 40], [-31, 62], [-41, 76]], false, 6), [-41, 80], ...cr([[-41, 80], [0, 85], [41, 80]], false, 8), ...cr([[41, 76], [31, 62], [25, 40], [20, 18], [10, 8]], false, 6)]), lin(-40, 0, 40, 0, [[0, BRASS[2]], [0.26, BRASS[0]], [0.46, BRASS[1]], [0.76, BRASS[2]], [1, BRASS[3]]]), true, ink(2.6));
  P.add(poly(cr([[-9, 10], [-9, 0], [0, -5], [9, 0], [9, 10]], false, 5)), BRASS[2], true, ink(2.2));
  for (const y of [26, 62]) { P.stroke(cr([[-40, y], [0, y + 5], [40, y]], false, 6), BRASS[3], 2.6, { clip: b }); P.stroke(cr([[-40, y - 2.4], [0, y + 2.6], [40, y - 2.4]], false, 6), BRASS[0], 1.6, { clip: b }); }
  P.detail(poly(crescent(0, 45, 10.5)), '#ffffff', { clip: b });
  P.detail(ell(30, 70, 16, 24), rgba(BRASS[4], 0.4), { clip: b, blur: 6 });
  P.stroke(cr([[-16, 20], [-21, 40], [-27, 58]], false, 5), rgba('#ffffff', 0.9), 3.6, { clip: b });
}, O);
export const clapper = () => piece('db:clapper', [-9, -4, 9, 24], (P) => { thread(P, [[0, -2], [0, 14]], 2.6, STEEL[3]); P.add(ell(0, 16, 6, 6.4), STEEL[2], true, ink(2)); P.detail(ell(-1.8, 14, 2, 2), '#ffffff'); }, O);
// its roof: (0, 0) the middle of the ringing floor again
export const memspire = (w) => piece(`db:mem:spire:${w}`, [-w / 2 - 20, -356, w / 2 + 20, -100], (P) => {
  const e = w / 2 - 8;
  ghostly(P, [[[-e, -120], [-e, -192], [e, -192], [e, -120], ...archPts(0, -120, w - 94, 68).reverse().slice(1, -1)], [[-e - 10, -192], [-e * 0.5, -262], [0, -336], [e * 0.5, -262], [e + 10, -192]]]);
  ghostly(P, [{ open: [[0, -336], [0, -350]] }, { open: [[-e * 0.74, -230], [e * 0.74, -230]] }, { open: [[-e * 0.5, -262], [e * 0.5, -262]] }], { fill: 0, w: 1.3 });
}, O);

// ---------- the moon temple ----------
// a star in gold leaf: four points, the middle drawn in
const sparkle = (P, x, y, r, c, clip) => P.detail(poly(cr(Array.from({ length: 8 }, (_, k) => { const q = (k / 8) * TAU; const l = k % 2 ? r * 0.3 : r; return [x + Math.sin(q) * l, y - Math.cos(q) * l]; }), true, 2)), c, { clip });
// The round wall of it: (0, 0) the middle of its cornice, `w` wide, `h` down to the yard.
export const rotunda = (w, h) => piece(`db:rotunda:${w}:${h}`, [-w / 2 - 26, -14, w / 2 + 26, h + 8], (P) => {
  const q = w / 2 - 22;
  const b = wall(P, [[-q, h + 4], [-q, 30], [q, 30], [q, h + 4]], [-q, 30, q, h + 4], { seed: 41, row: 21, wide: 38, C: [STONE[1], STONE[2], STONE[3], STONE[4], STONE[5], STONE[5]], light: 0.4 });
  P.detail(rect(-q, 30, q * 2, 54), lin(0, 30, 0, 84, [[0, rgba(ROOM[5], 0.66)], [1, rgba(ROOM[5], 0)]]), { clip: b });
  // the way in, open: night inside it, and stars on that
  { const a = P.detail(poly(archPts(0, h + 4, 116, 186)), lin(0, h - 180, 0, h, [[0, '#6f80be'], [0.6, '#9c98cc'], [1, '#d4b4d0']]), { clip: b }); for (let k = 0; k < 9; k++) sparkle(P, -48 + 96 * hash(k * 1.7 + 2), h - 170 + 100 * hash(k * 2.9), 2.6 + 2 * hash(k), BRASS[0], a); P.stroke(archPts(0, h + 4, 112, 184), rgba(BLUE[4], 0.4), 8, { clip: a, blur: 3 }); voussoirs(P, 0, h + 4, 116, 186, 15); }
  // two shallow niches: a lamp in one, moon lilies somebody still waters in the other
  for (const d of [-1, 1]) {
    const x = d * q * 0.62;
    const a = P.detail(poly(archPts(x, h - 56, 46, 84)), lin(0, h - 140, 0, h - 56, [[0, ROOM[2]], [1, ROOM[1]]]), { clip: b });
    P.stroke(archPts(x, h - 56, 48, 85), STONE[1], 3.4);
    if (d > 0) P.detail(ell(x, h - 74, 24, 26), rgba(BRASS[1], 0.6), { clip: a, blur: 8 });
    P.add(soft(x - 28, h - 58, 56, 8, 3), STONE[1], true, ink(1.9));
    if (d < 0) {
      for (const [k, l] of [[-1, 24], [0, 34], [1, 27]]) { const [tx, ty] = [x + k * 11, h - 78 - l * 0.7]; P.stroke(cr([[x, h - 78], [x + k * 4, h - 88], [tx, ty]], false, 4), IVY[3], 1.9); P.add(poly(cr([[tx - 4.6, ty - 3], [tx, ty - 1.6], [tx + 4.6, ty - 3], [tx + 3, ty + 4], [tx, ty + 6], [tx - 3, ty + 4]], true, 4)), lin(0, ty - 3, 0, ty + 6, [[0, '#ffffff'], [1, '#ead8f2']]), true, ink(1.5)); }
      P.add(poly(cr([[x - 7, h - 58], [x - 10, h - 69], [x - 5, h - 79], [x + 5, h - 79], [x + 10, h - 69], [x + 7, h - 58]], false, 5)), lin(x - 10, 0, x + 10, 0, [[0, BLUE[1]], [1, BLUE[3]]]), true, ink(1.9));
    } else {
      P.detail(poly(cr([[x - 3.6, h - 64], [x - 3, h - 72], [x, h - 80], [x + 3, h - 72], [x + 3.6, h - 64]], true, 4)), BRASS[0]);
      P.add(poly(cr([[x - 8, h - 58], [x - 12, h - 65], [x + 12, h - 65], [x + 8, h - 58]], false, 4)), lin(x - 12, 0, x + 12, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, ink(1.8));
    }
  }
  // its columns: four whole, two snapped
  const col = (x, top, seed, k = 1) => {
    const r = 17;
    const c = P.add(poly([[x - r * 1.05, h - 14], [x - r * 0.92, top + 10], ...(k ? [[x + r * 0.92, top + 10]] : [[x - r * 0.4, top - 2], [x, top + 8], [x + r * 0.5, top + 1], [x + r * 0.92, top + 14]]), [x + r * 1.05, h - 14]]), lin(x - r, 0, x + r, 0, [[0, STONE[1]], [0.22, STONE[0]], [0.5, STONE[1]], [0.8, STONE[3]], [1, STONE[4]]]), true, ink(2.4));
    for (const u of [-0.5, 0.02, 0.5]) P.stroke([[x + u * r, top + 14], [x + u * r * 1.1, h - 14]], rgba(STONE[4], 0.34), 3, { clip: c, blur: 0.8 });
    for (let y = top + 50 + 20 * hash(seed); y < h - 30; y += 62) P.stroke([[x - r, y], [x + r, y + 2]], rgba(STONE[4], 0.6), 1.5, { clip: c });
    P.add(soft(x - r - 6, h - 15, r * 2 + 12, 10, 4), STONE[1], true, ink(2.1)); P.add(rect(x - r - 9, h - 6, r * 2 + 18, 10), STONE[2], true, ink(2.1));
    if (k) { P.add(poly(cr([[x - r, top + 12], [x - r - 8, top], [x + r + 8, top], [x + r, top + 12]], false, 4)), STONE[1], true, ink(2.1)); P.add(rect(x - r - 9, top - 7, r * 2 + 18, 8), STONE[0], true, ink(2)); } else tuft(P, x, top + 6, seed, IVY, 0.9);
  };
  col(-q + 24, 40, 1); col(-q * 0.4 - 8, 118, 2, 0); col(q * 0.4 + 8, 40, 3); col(q - 24, 40, 4);
  // the cornice: what it stood for, round the edge, in crescents
  const e = P.add(rect(-w / 2 + 4, 8, w - 8, 27), lin(0, 8, 0, 35, [[0, STONE[1]], [0.6, STONE[2]], [1, STONE[3]]]), true, ink(2.5));
  for (let x = -w / 2 + 58; x < w / 2 - 40; x += 116) { P.detail(poly(crescent(x + 0.8, 22.6, 8.4)), STONE[4], { clip: e }); P.detail(poly(crescent(x, 21.6, 8.4)), STONE[0], { clip: e }); }
  flags(P, -w / 2, w / 2, 0, { seed: 42, h: 12 });
  P.add(rect(-w / 2 + 6, h - 3, w - 12, 9), STONE[1], true, ink(2));
  growth(P, [[-w / 2 + 4, 10], [-w / 2 + 50, 18], [-w / 2 + 110, 12]], { r: 7, seed: 12, thick: 22 });
  growth(P, [[w / 2 - 96, 14], [w / 2 - 40, 20], [w / 2 - 6, 14]], { C: CREEP, r: 7, seed: 13, thick: 24 });
  for (const [x, l] of [[-w / 2 + 70, 84], [-w / 2 + 98, 46], [w / 2 - 60, 70], [w / 2 - 30, 110], [60, 40]]) strand(P, x, 32, l, x, x > 0 ? CREEP : IVY);
}, O);
// What's left of the dome: the far half of its shell, with the night they painted inside it, and a rib or two of the near
// half. (0, 0) the middle of the cornice; `rx` by `ry`, open at the top where the light goes out.
export const dome = (rx, ry) => piece(`db:dome:${rx}:${ry}`, [-rx - 20, -ry - 30, rx + 20, 6], (P) => {
  const N = 36;
  const on = (u, k = 1) => [Math.cos(Math.PI * (1 - u)) * rx * k, -Math.sin(Math.PI * u) * ry * k];
  const edge = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; const bite = u > 0.1 && u < 0.9 ? 1 + 0.02 * ((i % 4) > 1 ? 1 : 0) : 1; return on(u, bite); });
  const back = P.add(poly([...edge, [rx, 4], [-rx, 4]]), lin(0, -ry, 0, 0, [[0, '#6a86c6'], [0.55, '#8c96cc'], [1, '#c2a8d0']]), true, ink(2.6));
  // stars in gold leaf, most of them still up there; the lines between them
  const S = Array.from({ length: 20 }, (_, k) => { const a = Math.PI * (0.06 + 0.88 * ((k * 0.618) % 1)); const d = 0.26 + 0.64 * Math.sqrt(hash(k * 2.7)); return [Math.cos(a) * rx * d, -Math.sin(a) * ry * d, 3.4 + 3.4 * hash(k * 5.1)]; });
  for (const [a, b] of [[0, 5], [5, 13], [13, 8], [3, 11], [11, 19]]) P.stroke([S[a], S[b]].map((s) => [s[0], s[1]]), rgba(BRASS[0], 0.34), 1.3, { clip: back });
  for (const [x, y, r] of S) sparkle(P, x, y, r, BRASS[1], back);
  P.detail(ell(-rx * 0.34, -ry * 0.5, 44, 44), rgba(BRASS[0], 0.3), { clip: back, blur: 12 });
  P.detail(poly(crescent(-rx * 0.34, -ry * 0.5, 25)), BRASS[1], { clip: back });
  P.stroke(edge.slice(2, -2).map(([x, y]) => [x * 0.975, y * 0.975]), rgba(BLUE[5], 0.4), 12, { clip: back, blur: 4 });
  // its broken rim, thick as a doorway, and the two haunches still standing in front
  const rim = poly([...edge, ...edge.map(([x, y]) => [x * 0.955, y * 0.95]).reverse()]);
  P.detail(rim, lin(-rx, 0, rx, 0, [[0, STONE[0]], [0.35, STONE[1]], [0.7, STONE[2]], [1, STONE[3]]]));
  for (let i = 2; i < N; i += 2) P.stroke([edge[i], [edge[i][0] * 0.955, edge[i][1] * 0.95]], rgba(STONE[4], 0.55), 1.4);
  for (const d of [-1, 1]) {
    const u = d < 0 ? (v) => v : (v) => 1 - v;
    const out = Array.from({ length: 9 }, (_, i) => on(u(i * 0.034)));
    const inn = [[d * rx * 0.6, 4], [d * rx * 0.64, -ry * 0.16], [d * rx * 0.72, -ry * 0.2], [d * rx * 0.7, -ry * 0.38], [d * rx * 0.79, -ry * 0.42], [d * rx * 0.77, -ry * 0.6], [out.at(-1)[0], out.at(-1)[1]]];
    const h = P.add(poly([[d * rx, 4], ...out, ...inn.reverse()]), lin(-rx, 0, rx, 0, [[0, STONE[1]], [0.3, STONE[2]], [0.8, STONE[2]], [1, STONE[3]]]), true, ink(2.6));
    for (let k = 1; k < 8; k++) P.stroke(cr([[d * rx, -k * ry * 0.09], [d * rx * 0.8, -k * ry * 0.09 + 5], [d * rx * 0.6, -k * ry * 0.09 + 7]], false, 4), rgba(STONE[4], 0.5), 1.6, { clip: h });
    for (let k = 0; k < 6; k++) P.detail(soft(d * rx * (0.62 + 0.36 * hash(k + d)) - 10, -ry * 0.6 * hash(k * 2 + d) - 6, 22, 11, 3), rgba(hash(k * 3) > 0.5 ? STONE[1] : STONE[3], 0.42), { clip: h });
  }
  growth(P, [[-rx * 0.98, -ry * 0.1], [-rx * 0.96, -ry * 0.3], [-rx * 0.84, -ry * 0.52]], { r: 7.4, seed: 21, thick: 22 });
  growth(P, [[rx * 0.8, -ry * 0.5], [rx * 0.96, -ry * 0.28], [rx * 0.98, -ry * 0.06]], { C: CREEP, r: 7.4, seed: 22, thick: 22 });
}, O);
export const memdome = (rx, ry) => piece(`db:mem:dome:${rx}:${ry}`, [-rx - 12, -ry - 92, rx + 12, 8], (P) => {
  const on = (u, f = 1) => [Math.cos(Math.PI * (1 - u)) * rx * f, -Math.sin(Math.PI * u) * ry];
  const N = 30;
  ghostly(P, [[...Array.from({ length: N + 1 }, (_, i) => on(i / N)), [rx, 0], [-rx, 0]]], { fill: 0.14 });
  ghostly(P, [...[0.72, 0.36, 0, -0.36, -0.72].map((f) => ({ open: Array.from({ length: 16 }, (_, i) => { const v = (i / 15) * 0.5; return [f * rx * Math.cos(Math.PI * v), -Math.sin(Math.PI * v) * ry]; }) })), { open: Array.from({ length: 12 }, (_, i) => { const v = i / 11; return [lerp(-rx * 0.86, rx * 0.86, v), -ry * 0.5 + 14 * Math.sin(Math.PI * v)]; }) }], { fill: 0, w: 1.4 });
  ghostly(P, [[[-24, -ry - 4], [-24, -ry - 40], [0, -ry - 66], [24, -ry - 40], [24, -ry - 4]]], { fill: 0.2, w: 1.6 });
  ghostly(P, [{ open: [[0, -ry - 66], [0, -ry - 84]] }], { fill: 0 });
}, O);
// the ring round the hole in the top: the Temple Roof
export const crown = (w) => piece(`db:crown:${w}`, [-w / 2 - 14, -14, w / 2 + 14, 40], (P) => {
  const b = P.add(poly([[-w / 2 - 4, 8], [w / 2 + 4, 8], [w / 2 - 6, 24], [w / 2 - 26, 32], [-w / 2 + 26, 32], [-w / 2 + 6, 24]]), lin(0, 8, 0, 32, [[0, STONE[2]], [1, STONE[4]]]), true, ink(2.5));
  for (let x = -w / 2 + 18; x < w / 2 - 10; x += 24) P.stroke([[x, 10], [x * 0.94, 32]], rgba(STONE[5], 0.5), 1.8, { clip: b });
  flags(P, -w / 2 - 2, w / 2 + 2, 0, { seed: 51, h: 12 });
  growth(P, [[w / 2 - 44, 12], [w / 2 - 8, 14]], { r: 6, seed: 8, thick: 14 });
}, O);
export const shoulder = (w, k) => piece(`db:shoulder:${w}:${k}`, [-w / 2 - 14, -14, w / 2 + 14, 52], (P) => {
  P.add(poly(cr([[-w * 0.34, 8], [-w * 0.24, 30], [0, 46], [w * 0.24, 30], [w * 0.34, 8]], false, 5)), lin(0, 8, 0, 46, [[0, STONE[2]], [1, STONE[4]]]), true, ink(2.4));
  P.stroke(cr([[-w * 0.3, 14], [-w * 0.21, 29], [-w * 0.06, 39]], false, 5), STONE[0], 2.6);
  flags(P, -w / 2, w / 2, 0, { seed: 53 + k, h: 12 });
}, O);

// ---------- what flew from the temple to the keep ----------
// Half an arch, broken off: (0, 0) the middle of its top; `d` which end is still fastened to something, `down` how far
// down its pier goes (0: it springs from a wall).
export const buttress = (w, d, down) => piece(`db:buttress:${w}:${d}:${down}`, [-w / 2 - 44, -60, w / 2 + 44, Math.max(130, down + 6)], (P) => {
  const X = (u) => d * (w / 2 - u * w); // 0 its fast end, 1 its broken one
  if (down) {
    const p = [X(0.14), X(0.14) - d * 34];
    const [x0, x1] = [Math.min(...p) - 8, Math.max(...p) + 8];
    wall(P, [[x0, down + 4], [x0, 40], [x0 + 6, 30], [x0 + 6, 6], [x1 - 6, 6], [x1 - 6, 30], [x1, 40], [x1, down + 4]], [x0, 6, x1, down + 4], { seed: 61, row: 22, wide: 30 });
    P.add(rect(x0 - 5, 116, x1 - x0 + 10, 9), STONE[1], true, ink(2)); P.add(rect(x0 - 5, down - 8, x1 - x0 + 10, 12), STONE[1], true, ink(2));
    strand(P, x0 + 8, 44, 90, 3); growth(P, [[x1 - 4, 60], [x1, 130], [x1 - 4, 200]], { C: CREEP, r: 6.6, seed: 5, thick: 14 });
  }
  const under = cr([[X(0), 112], [X(0.12), 72], [X(0.34), 42], [X(0.66), 28], [X(0.94), 25]], false, 8);
  const b = wall(P, [[X(0), 4], [X(0.97), 4], [X(1), 12], [X(0.95), 18], [X(0.98), 26], ...under.reverse()], [-w / 2 - 4, 4, w / 2 + 4, 114], { seed: 63 + d, row: 17, wide: 30 });
  P.stroke(under.map(([x, y]) => [x, y - 4]), rgba(STONE[4], 0.6), 6, { clip: b });
  flags(P, -w / 2, w / 2, 0, { seed: 64 + d });
  for (const [u, l] of [[0.3, 44], [0.56, 30], [0.84, 52]]) strand(P, X(u), 26, l, u * 10 + d, d > 0 ? CREEP : IVY);
}, O);
// a stone that stays up out of habit
export const hover = (w, k) => piece(`db:hover:${w}:${k}`, [-w / 2 - 10, -12, w / 2 + 10, 72], (P) => {
  const b = wall(P, [[-w / 2 + 2, 4], [w / 2 - 2, 4], [w / 2, 20], [w / 2 - 12, 26], [w / 2 - 16, 34], [w * 0.1, 37], [w * 0.04, 43], [-w * 0.2, 36], [-w / 2 + 14, 34], [-w / 2 + 8, 24], [-w / 2, 20]], [-w / 2, 4, w / 2, 44], { seed: 71 + k, row: 15, wide: 28 });
  shadeDown(P, b, -w / 2, w / 2, 12, 44, STONE[5], 0.5);
  flags(P, -w / 2, w / 2, 0, { seed: 72 + k, h: 11 });
  strand(P, -w / 2 + 16 + 30 * k, 30, 26 + 12 * k, k + 2, k % 2 ? CREEP : IVY);
}, O);
// the stone that's lost: the only one whose corners are still sharp, the moon carved on its face
export const lost = (w) => piece(`db:lost:${w}`, [-w / 2 - 8, -12, w / 2 + 8, 44], (P) => {
  const b = wall(P, [[-w / 2 + 1, 2], [w / 2 - 1, 2], [w / 2 - 1, 38], [-w / 2 + 1, 38]], [-w / 2, 2, w / 2, 40], { seed: 75, row: 40, wide: 200, worn: 0 });
  P.stroke([[-w / 2 + 6, 35], [w / 2 - 6, 35], [w / 2 - 6, 15]], rgba(STONE[4], 0.8), 1.8, { clip: b });
  P.detail(poly(crescent(0.8, 25, 9.6)), STONE[4], { clip: b }); P.detail(poly(crescent(0, 24, 9.6)), STONE[0], { clip: b });
  flags(P, -w / 2, w / 2, 0, { seed: 76, h: 10, grass: 0.5 });
}, O);

// ---------- the keep, its front gone ----------
// The roof you walk on and the floors inside: (0, 0) the middle of a floor's top.
export const floorslab = (w, seed, inside = true) => piece(`db:floor:${w}:${seed}:${inside}`, [-w / 2 - 14, -30, w / 2 + 14, 42], (P) => {
  const b = P.add(poly([[-w / 2 + 2, 6], [w / 2, 6], [w / 2, 30], ...broken(w / 2, -w / 2 + 4, 26, { deep: 10, step: 34, seed, row: 4 }), [-w / 2, 24]]), lin(0, 6, 0, 34, [[0, STONE[2]], [0.5, STONE[3]], [1, STONE[5]]]), true, ink(2.5));
  blocks(P, b, -w / 2, 12, w / 2, 40, { seed, row: 13, wide: 34, light: 0.4 });
  // the ends of its beams
  if (inside) for (let x = -w / 2 + 40; x < w / 2 - 20; x += 122) { P.add(soft(x, 16, 16, 18, 4), lin(0, 16, 0, 34, [[0, OAK[1]], [1, OAK[2]]]), true, ink(1.9)); P.stroke([[x + 4, 19.6], [x + 12, 19.6]], OAK[0], 2); }
  flags(P, -w / 2, w / 2, 0, { seed, h: 12, grass: inside ? 0.5 : 1 });
  if (!inside) for (let i = 0; i < w / 60; i++) { const k = hash(seed * 3 + i); const x = -w / 2 + 22 + i * 60; if (k > 0.3 && Math.abs(x - w / 2 + 100) > 76) merlon(P, x, 0, 26, 8 + 18 * k, seed + i); }
}, O);
// A room's back wall, `h` high: (0, 0) the middle of its floor. `k` whose room: 0 the hall, 1 the armoury.
// the hall's windows once it's dark, laid over the dusk in them
export const nightpane = (h) => piece(`db:nightpane:${h}`, [-26, -h * 0.8, 26, -h * 0.32], (P) => {
  const a = P.detail(poly(archPts(0, -h * 0.34, 42, h * 0.435)), lin(0, -h * 0.8, 0, -h * 0.3, [[0, '#4a5ca4'], [0.6, '#7474b8'], [1, '#a488c0']]));
  for (let i = 0; i < 4; i++) P.detail(ell(-16 + 32 * hash(i * 3.7), -h * (0.46 + 0.28 * hash(i * 1.3 + 2)), 1.2, 1.2), '#fff4e0', { clip: a });
  P.stroke([[0, -h], [0, 0]], ROOM[3], 3.4, { clip: a }); P.stroke([[-24, -h * 0.5], [24, -h * 0.5]], ROOM[3], 3, { clip: a });
}, O);
export const PANES = [-0.4, -0.14, 0.36];
export const DRAPES = [-0.27, 0.235]; // (the guard's drapes between them, which hang and stir: index.js theDrape)
// ivy let down through a ceiling, and grass up through a floor: these move (index.js)
export const VINES = [34, 52, 74];
export const vine = (l, k) => piece(`db:vine:${l}:${k}`, [-13, -4, 13, l + 16], (P) => strand(P, 0, 0, l, 90 + l + k, k ? CREEP : IVY), O);
export const grass = (k) => piece(`db:grass:${k}`, [-14, -18, 14, 3], (P) => tuft(P, 0, 0, 60 + k), O);
export const room = (w, h, k) => piece(`db:room:${w}:${h}:${k}`, [-w / 2 - 6, -h - 6, w / 2 + 6, 4], (P) => {
  const b = P.add(rect(-w / 2, -h, w, h + 2), lin(0, -h, 0, 0, [[0, ROOM[3]], [0.4, k ? mixHex(ROOM[2], ROOM[3], 0.4) : ROOM[2]], [1, k ? ROOM[2] : mixHex(ROOM[1], ROOM[2], 0.4)]]), true, ink(2.2));
  for (let x = -w / 2 + 60, i = 0; x < w / 2; x += 130, i++) P.detail(ell(x + 40 * hash(i), -h * (0.4 + 0.3 * hash(i * 3 + k)), 74, 40), rgba(i % 2 ? ROOM[0] : ROOM[4], 0.22), { clip: b, blur: 18 });
  blocks(P, b, -w / 2, -h, w / 2, 2, { C: ROOM, row: 20, wide: 40, seed: 80 + k, light: 0.36, joints: 0.36 });
  P.detail(rect(-w / 2, -h, w, 34), lin(0, -h, 0, -h + 34, [[0, rgba(ROOM[5], 0.6)], [1, rgba(ROOM[5], 0)]]), { clip: b });
  const win = (x) => { P.detail(ell(x, -h * 0.5, 54, h * 0.4), rgba('#ffd8b0', 0.4), { clip: b, blur: 16 }); const a = P.detail(poly(archPts(x, -h * 0.34, 44, h * 0.44)), lin(0, -h * 0.8, 0, -h * 0.3, [[0, '#a9a2d8'], [0.5, '#f4b4b0'], [1, '#ffe2b0']]), { clip: b }); P.stroke([[x, -h], [x, 0]], ROOM[3], 3.4, { clip: a }); P.stroke([[x - 24, -h * 0.5], [x + 24, -h * 0.5]], ROOM[3], 3, { clip: a }); P.stroke(archPts(x, -h * 0.34, 46, h * 0.45), STONE[2], 4.4); P.add(soft(x - 29, -h * 0.34, 58, 7, 3), STONE[1], true, ink(1.8)); };
  if (!k) {
    // the hall: wainscot, windows on the dusk, the guard's drapes, the captain in oils
    const wa = P.detail(rect(-w / 2, -46, w, 48), lin(0, -46, 0, 2, [[0, OAK[2]], [1, OAK[3]]]), { clip: b });
    for (let x = -w / 2 + 8; x < w / 2; x += 44) { P.detail(soft(x, -38, 34, 32, 4), mixHex(OAK[2], OAK[3], 0.7), { clip: wa }); P.stroke([[x + 3, -7], [x + 31, -7], [x + 33, -9], [x + 33, -36]], rgba(OAK[1], 0.7), 1.6, { clip: wa }); }
    P.stroke([[-w / 2, -46], [w / 2, -46]], OAK[3], 6.4); P.stroke([[-w / 2, -47], [w / 2, -47]], OAK[1], 4);
    for (const u of PANES) win(u * w);
    { const [x, y] = [0.12 * w, -h * 0.58]; P.add(soft(x - 29, y - 34, 58, 68, 6), lin(x - 29, 0, x + 29, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, ink(2.2)); P.stroke([[x - 23, y - 31], [x + 20, y - 31]], BRASS[0], 2.2); const c = P.detail(soft(x - 22, y - 27, 44, 54, 3), lin(0, y - 26, 0, y + 26, [[0, '#a8bce0'], [1, '#8c94c8']])); P.detail(poly(cr([[x - 20, y + 29], [x - 17, y + 15], [x - 7, y + 9], [x + 7, y + 9], [x + 17, y + 15], [x + 20, y + 29]], false, 4)), lin(x - 20, 0, x + 20, 0, [[0, BLUE[2]], [1, BLUE[4]]]), { clip: c }); headpiece(P, x, y + 11, 0.86, CREEP); }
  } else {
    // the armoury: the guard's shields along the wall, and a few helmets on their shelf
    for (let x = -w / 2 + 66; x < w / 2 - 60; x += 112) {
      const y = -h * 0.66;
      const s = P.add(poly(cr([[x - 18, y - 17], [x, y - 21], [x + 18, y - 17], [x + 16, y + 4], [x, y + 23], [x - 16, y + 4]], true, 5)), lin(x - 18, 0, x + 18, 0, [[0, BLUE[1]], [0.5, BLUE[2]], [1, BLUE[3]]]), true, ink(2.1));
      P.stroke(cr([[x - 13.6, y - 12.6], [x, y - 16], [x + 13.6, y - 12.6], [x + 12, y + 3], [x, y + 17], [x - 12, y + 3], [x - 13.6, y - 12.6]], false, 4), BRASS[1], 1.8, { clip: s });
      P.detail(poly(crescent(x, y - 1, 8)), BRASS[1], { clip: s });
    }
    P.add(soft(-w / 2 + 20, -h * 0.36, w - 40, 7, 3), OAK[1], true, ink(1.9)); P.stroke([[-w / 2 + 24, -h * 0.36 + 1.6], [w / 2 - 24, -h * 0.36 + 1.6]], OAK[0], 1.6);
    for (let x = -w / 2 + 122, i = 0; x < w / 2 - 60; x += 112, i++) if (i !== 2) headpiece(P, x, -h * 0.36 - 1, 0.86, [CREEP, BLUE, BRASS][i % 3]);
  }
  shadeDown(P, b, -w / 2, w / 2, -30, 2, ROOM[5], 0.22);
}, O);
// plain outside wall: (0, 0) its top left corner
export const block = (w, h, seed) => piece(`db:block:${w}:${h}:${seed}`, [-6, -4, w + 6, h + 6], (P) => {
  const b = wall(P, [[0, 0], [w, 0], [w, h + 4], [0, h + 4]], [0, 0, w, h + 4], { seed, row: 22, wide: 42 });
  if (w > 120) for (const x of [w * 0.3, w * 0.66]) slit(P, x, h * 0.46, 38, 10);
  shadeDown(P, b, 0, w, h * 0.4, h, STONE[5], 0.3);
  P.detail(rect(0, 0, 22, h), lin(0, 0, 22, 0, [[0, rgba(STONE[5], 0.4)], [1, rgba(STONE[5], 0)]]), { clip: b });
  if (w > 120) { growth(P, [[w * 0.1, 4], [w * 0.4, 12], [w * 0.7, 6]], { C: CREEP, r: 7, seed, thick: 20 }); for (const u of [0.2, 0.5, 0.82]) strand(P, w * u, 12, 50 + 50 * hash(u * 9 + seed), u * 10, u > 0.4 ? CREEP : IVY); }
}, O);
// The front wall's broken edge, up the side of the rooms: (0, 0) its foot; `d` which side the rooms are on.
export const brokenedge = (h, d, seed) => piece(`db:edge:${h}:${d}:${seed}`, [-40, -h - 24, 40, 8], (P) => {
  const n = Math.round(h / 24);
  const inner = Array.from({ length: n + 1 }, (_, i) => { const y = -h * (i / n); const x = d * (4 + 16 * hash(seed + i * 1.7) + (i % 2) * 6); return [[x, y], [x - d * 1, y - h / n + 3]]; }).flat();
  const b = wall(P, [[-d * 26, 4], [inner[0][0], 4], ...inner, [-d * 6, -h - 14], [-d * 26, -h - 8]], [-34, -h - 16, 34, 6], { seed, row: 24, wide: 30 });
  shadeDown(P, b, -34, 34, -h * 0.5, 4, STONE[5], 0.3);
  growth(P, [[-d * 20, -h * 0.2], [-d * 22, -h * 0.5], [-d * 14, -h * 0.8]], { C: seed % 2 ? CREEP : IVY, r: 7, seed, thick: 18 });
}, O);
// The keep whole: (0, 0) its west foot on the crypt's road; w wide; `y` its tops (roof, where the rooms start)
export const memkeep = (w, roof, low) => piece(`db:mem:keep:${w}:${roof}:${low}`, [-30, -roof - 150, w + 30, -low + 8], (P) => {
  const n = Math.round(w / 44);
  const top = []; for (let i = 0; i < n; i++) top.push([(i / n) * w, -roof - 26], [((i + 0.56) / n) * w, -roof - 26], [((i + 0.56) / n) * w, -roof], [((i + 1) / n) * w, -roof]);
  ghostly(P, [[[0, -low], ...top, [w, -low]]], { fill: 0.1 });
  for (const u of [0.1, 0.9]) ghostly(P, [[[u * w - 46, -roof - 26], [u * w - 46, -roof - 74], [u * w, -roof - 142], [u * w + 46, -roof - 74], [u * w + 46, -roof - 26]]], { fill: 0.14 });
}, O);

// ---------- under it all ----------
// The crypt's back wall, one bay: (0, 0) the middle of its floor, `w` wide and `h` to its roof. `open` how far it has come
// down (0: whole, with its vault).
export const NICHE_WICKS = [[-16, -94], [1, -105], [17, -89]];
export const nicheLit = (k, open, bare) => !bare && !open && k % 4 === 0;
export const vault = (w, h, k, open = 0, bare = false) => piece(`db:vault:${w}:${h}:${k}:${open}${bare ? ':bare' : ''}`, [-w / 2 - 20, -h - 8, w / 2 + 20, 6], (P) => {
  const C = [ROOM[1], ROOM[2], ROOM[3], ROOM[4], ROOM[5], ROOM[5]];
  const t = open ? broken(-w / 2 - 2, w / 2 + 2, -h + open, { deep: 46, step: 30, seed: k + 3 }) : [[-w / 2 - 2, -h], [w / 2 + 2, -h]];
  const b = P.add(poly([[-w / 2 - 2, 4], ...t, [w / 2 + 2, 4]]), lin(0, -h, 0, 0, [[0, C[4]], [0.5, C[3]], [1, C[2]]]), Boolean(open), ink(2.2));
  blocks(P, b, -w / 2, -h, w / 2 + 2, 4, { C, row: 22, wide: 42, seed: 90 + k, light: 0.4, joints: 0.4 });
  // every other bay a niche: candles still burning in one, whoever's bedtime reading in the next
  if (!bare && !open && k % 2 === 0) {
    const y = -70;
    const a = P.detail(poly(archPts(0, y, 74, 104)), lin(0, y - 100, 0, y, [[0, C[4]], [1, C[2]]]), { clip: b });
    if (k % 4 === 0) P.detail(ell(0, y - 30, 40, 46), rgba('#ffd8a0', 0.7), { clip: a, blur: 14 });
    P.stroke(archPts(0, y, 77, 106), own(ROOM[1]), 6.4); P.stroke(archPts(0, y, 77, 106), ROOM[1], 4.6); P.stroke(archPts(-0.8, y, 79, 107), rgba(ROOM[0], 0.8), 1.4);
    P.add(soft(-46, y - 1, 92, 9, 3), ROOM[0], true, ink(1.9));
    if (k % 4 === 0) for (const [x, v] of NICHE_WICKS) { P.add(soft(x - 5.4, v + 4, 10.8, y - v - 4, 3), lin(x - 5, 0, x + 5, 0, [[0, CLOTH[0]], [1, CLOTH[2]]]), true, ink(1.7)); P.stroke([[x, v + 5], [x, v + 1]], OAK[4], 1.5); } else {
      P.add(soft(-21, y - 12, 36, 12, 3), lin(0, y - 12, 0, y, [[0, CREEP[2]], [1, CREEP[3]]]), true, ink(1.8)); P.add(soft(-16, y - 22, 31, 10.4, 3), BLUE[2], true, ink(1.8)); P.add(soft(-19, y - 30, 27, 8.4, 3), BRASS[2], true, ink(1.8));
      for (const [x0, x1, v] of [[-14, 10, -5], [-10, 10, -17], [-13, 3, -26]]) P.stroke([[x0, y + v], [x1, y + v]], rgba('#fff8ec', 0.8), 1.6);
      P.add(poly(cr([[20, y], [18.6, y - 12], [32, y - 12], [30.6, y]], false, 3)), lin(18, 0, 32, 0, [[0, CLOTH[0]], [1, CLOTH[2]]]), true, ink(1.6)); thread(P, cr([[32, y - 10], [37.6, y - 7], [31.6, y - 3]], false, 5), 1.8, CLOTH[1]);
    }
  }
  // and between them the guard's blue
  if (!bare && !open && k % 2 === 1) hanging(P, 0, -h * 0.66, 46, 104);
  if (!open) {
    // the rib of the vault over the bay
    const c = archPts(0, -20, w, h - 20).slice(1, -1);
    P.detail(poly([[-w / 2 - 2, -h], [w / 2 + 2, -h], ...c.slice().reverse()]), rgba(ROOM[5], 0.4), { clip: b });
    P.stroke(c, own(C[1]), 16, { clip: b }); P.stroke(c, C[1], 13, { clip: b }); P.stroke(c.map(([x, y]) => [x * 0.985, y + 3.6]), rgba(C[0], 0.9), 3.4, { clip: b });
  }
  shadeDown(P, b, -w / 2, w / 2, -40, 4, ROOM[5], 0.26);
  if (open) growth(P, t.filter((_, i) => i % 5 === 2).map(([x, y]) => [x, y + 3]), { r: 7, seed: k, thick: 18, C: k % 2 ? CREEP : IVY });
}, O);
// a pillar between two bays: (0, 0) its foot, h high
export const pillar = (h, snapped = 0) => piece(`db:pillar:${h}:${snapped}`, [-34, -h - 40, 34, 6], (P) => {
  const t = -h + snapped;
  const b = P.add(poly([[-17, 2], [-15, t + 24], ...(snapped ? [[-15, t + 12], [-6, t + 2], [2, t + 14], [9, t + 4], [15, t + 18]] : [[15, t + 24]]), [17, 2]]), lin(-17, 0, 17, 0, [[0, STONE[2]], [0.3, STONE[1]], [0.6, STONE[2]], [1, STONE[4]]]), true, ink(2.5));
  for (let y = -34; y > t + 20; y -= 46) P.stroke([[-17, y], [17, y + 1]], rgba(STONE[4], 0.6), 1.7, { clip: b });
  P.detail(rect(-17, t, 34, 60), lin(0, t, 0, t + 60, [[0, rgba(ROOM[5], 0.5)], [1, rgba(ROOM[5], 0)]]), { clip: b });
  P.add(soft(-23, -13, 46, 9, 4), STONE[1], true, ink(2.1)); P.add(rect(-26, -5, 52, 9), STONE[2], true, ink(2.1));
  if (!snapped) { P.add(rect(-19, t - 34, 38, 36), lin(0, t - 34, 0, t, [[0, STONE[4]], [1, STONE[3]]]), true, ink(2)); P.add(poly([[-16, t + 26], [-28, t + 4], [28, t + 4], [16, t + 26]]), STONE[2], true, ink(2.2)); P.add(rect(-31, t - 3, 62, 9), STONE[2], true, ink(2.1)); } else tuft(P, 0, t + 8, 3, IVY, 0.9);
}, O);
// where the crypt stops: the end of its wall, thick as a house, the courtyard resting on it; (0, 0) its foot
export const wallend = (h) => piece(`db:wallend:${h}`, [-48, -h - 4, 30, 6], (P) => {
  const b = wall(P, [[-40, 4], [-36, -h], [22, -h], [20, 4]], [-42, -h, 24, 4], { seed: 64, row: 24, wide: 40 });
  P.detail(rect(-44, -h, 70, 46), lin(0, -h, 0, -h + 46, [[0, rgba(STONE[5], 0.5)], [1, rgba(STONE[5], 0)]]), { clip: b });
}, O);
// the courtyard's floor, one stretch: (0, 0) its west end's top; `ends` 1 west, 2 east: where it has broken off
export const yard = (w, seed, ends) => piece(`db:yard:${w}:${seed}:${ends}`, [-18, -26, w + 18, 56], (P) => {
  const b = P.add(poly([[0, 6], [w, 6], ...(ends & 2 ? [[w + 3, 18], [w - 5, 24], [w - 2, 36], [w - 16, 44]] : [[w + 2, 46]]), ...broken(w - (ends & 2 ? 18 : 0), ends & 1 ? 18 : 0, 40, { deep: 8, step: 44, seed, row: 4 }), ...(ends & 1 ? [[16, 44], [2, 34], [6, 22], [-3, 16]] : [[-2, 46]])]), lin(0, 6, 0, 48, [[0, STONE[2]], [0.4, STONE[3]], [1, STONE[5]]]), true, ink(2.6));
  blocks(P, b, 0, 14, w, 50, { seed, row: 15, wide: 46, light: 0.4 });
  flags(P, ends & 1 ? 0 : -2, ends & 2 ? w : w + 2, 0, { seed, h: 14, line: Boolean(ends) });
  if (!ends) P.stroke([[-2, -1.2], [w + 2, -1.2]], own(STONE[1]), 1.7);
  for (let k = 0; k < w / 90; k++) strand(P, 30 + k * 88 + 30 * hash(seed + k), 44, 18 + 30 * hash(seed * 2 + k), seed + k, hash(k + seed) > 0.6 ? CREEP : IVY);
}, O);
export const slabstep = (w, k) => piece(`db:slab:${w}:${k}`, [-w / 2 - 10, -14, w / 2 + 10, 40], (P) => {
  const b = wall(P, [[-w / 2, 4], [w / 2, 4], [w / 2 - 3, 18], [w * 0.28, 25], [w * 0.2, 33], [-w * 0.12, 30], [-w * 0.3, 24], [-w / 2 + 4, 20]], [-w / 2, 4, w / 2, 34], { seed: 101 + k, row: 14, wide: 32 });
  shadeDown(P, b, -w / 2, w / 2, 8, 34, STONE[5], 0.5);
  flags(P, -w / 2, w / 2, 0, { seed: 102 + k, h: 11 });
}, O);

// ---------- the floor ----------
// One stretch of ground, `pts` its top from this stretch's west end; `K` where that end is in the world, so stones fall in
// the same places either side of a join. Paved, as far as anybody remembers.
export const ground = (K, pts, w, top, H, sky) => Object.assign(piece(`db:ground:${K}:${pts.join(';')}:${w}:${H}`, [-3, top - 18, w + 3, H], (P) => {
  const g = (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1); return pts.at(-1)[1]; };
  const under = (x) => clamp((g(x) - sky - 470) / 130, 0, 1); // how far into the crypt this is
  const X = []; for (let x = -24; x <= w + 24; x += 6) X.push(x);
  const body = P.add(poly([...X.map((x) => [x, g(x)]), [w + 24, H + 30], [-24, H + 30]]), lin(0, sky, 0, sky + 900, [[0, SOIL[0]], [0.3, SOIL[1]], [0.66, SOIL[2]], [1, SOIL[3]]]), false);
  const cells = (size, f, m = 60) => { for (let i = Math.floor((K - m) / size); i <= (K + w + m) / size; i++) f((i + 0.5) * size - K, i); };
  // the earth in soft beds, and old stones in it, a few
  cells(170, (x0, i) => { for (let r = 0; r < 4; r++) { const n = i * 2.9 + r * 7.7; const x = x0 + 90 * (hash(n) - 0.5); P.detail(ell(x, g(x) + 62 + r * 74 + 24 * hash(n * 2), 110, 20 + 12 * hash(n * 3)), rgba(r % 2 ? SOIL[0] : SOIL[4], r % 2 ? 0.2 : 0.07), { clip: body, blur: 12 }); } }, 260);
  cells(112, (x0, i) => { for (let r = 0; r < 4; r++) { const n = i * 3.7 + r * 11.3; if (hash(n) < 0.62) continue; const x = x0 + 60 * (hash(n * 1.7) - 0.5); const y = g(x) + 58 + r * 62 + 26 * hash(n * 2.3); const W = 22 + 18 * hash(n * 3.1); P.detail(soft(x - W / 2, y - 7, W, 13 + 5 * hash(n * 4.3), 6), rgba(STONE[hash(n * 5) > 0.5 ? 2 : 3], 0.3), { clip: body }); P.stroke([[x - W / 2 + 6, y - 5.4], [x + W / 2 - 7, y - 5.4]], rgba(STONE[0], 0.3), 1.8, { clip: body }); } });
  // an older castle, further down: the top of a doorway, filled in with earth
  cells(780, (x0, i) => { const n = i * 4.7 + 2; const x = x0 + 260 * (hash(n * 2) - 0.5); const y = g(x) + 158; P.detail(poly(archPts(x, y, 64, 78)), rgba(SOIL[0], 0.8), { clip: body }); voussoirs(P, x, y, 64, 78, 12, [STONE[2], STONE[3], mixHex(STONE[3], SOIL[1], 0.5), SOIL[2], SOIL[3], SOIL[4]]); P.detail(ell(x, y + 8, 60, 26), SOIL[2], { clip: body, blur: 12 }); }, 260);
  // what the war left: a shield, one of the moths' little bells
  cells(520, (x0, i) => {
    const n = i * 5.1 + 1; const x = x0 + 250 * (hash(n) - 0.5); const y = g(x) + 74 + 34 * hash(n * 2);
    const a = (hash(n * 3) - 0.5) * 1.6; const R = (q) => q.map(([p, r]) => [x + p * Math.cos(a) - r * Math.sin(a), y + p * Math.sin(a) + r * Math.cos(a)]);
    if (i % 2) { const b = P.add(poly(cr(R([[-11, -11], [0, -13], [11, -11], [10, 2], [0, 14], [-10, 2]]), true, 4)), mixHex(BLUE[2], SOIL[1], 0.24), true, ink(1.7)); P.detail(poly(crescent(x, y - 0.6, 5.2, a - 0.35)), BRASS[1], { clip: b }); } else { P.add(poly(cr(R([[-3, -8], [-6, 1], [-9, 6], [0, 8], [9, 6], [6, 1], [3, -8], [0, -9.6]]), true, 4)), mixHex(BRASS[2], SOIL[1], 0.14), true, ink(1.7)); P.stroke(cr(R([[-3, -4], [-4.6, 2]]), false, 3), BRASS[0], 1.8); }
  }, 260);
  // its old paving, worn and sunk, each flag its own
  cells(46, (x0, i) => {
    const [a, b] = [x0 - 23 + 5 * (hash(i * 2.9) - 0.5), x0 + 23 + 5 * (hash((i + 1) * 2.9) - 0.5)];
    const d = 21 + 8 * hash(i * 4.1);
    const u = under(x0);
    const c = (k) => mixHex(STONE[k], ROOM[Math.max(0, k - 1)], 0.5 * u);
    const y = g(x0);
    const f = P.add(poly(worn([[a + 0.6, g(a) - 1], ...(Math.abs((g(a) + g(b)) / 2 - y) > 0.5 ? [[x0, y - 1]] : []), [b - 0.6, g(b) - 1], [b - 1.4, g(b) + d], [a + 1.4, g(a) + d]], 4.4)), lin(0, y, 0, y + d, [[0, c(1)], [0.5, c(2)], [1, mixHex(c(2), c(3), 0.8)]]), true, ink(1.9));
    if (hash(i * 5.3) > 0.6) P.detail(ell(x0 + 4, y + d * 0.6, 16, 7), rgba(STONE[0], 0.4), { clip: f, blur: 4 });
  });
  P.detail(poly([...X.map((x) => [x, g(x) - 1]), ...X.slice().reverse().map((x) => [x, g(x) + 3])]), STONE[0]);
  P.stroke(X.map((x) => [x, g(x) - 1]), own(STONE[1]), 1.5);
  cells(78, (x0, i) => {
    const x = x0 + 34 * (hash(i * 1.9) - 0.5);
    if (hash(i * 3.3) < 0.34 || under(x) > 0.5) return;
    const W = 28 + 34 * hash(i * 2.7);
    cushion(P, x - W / 2, x + W / 2, g, i, IVY, 12, 3.4);
    tuft(P, x - W * 0.16, g(x - W * 0.16) - 1, i, IVY, 0.84);
    if (hash(i * 7.7) > 0.66) { const v = x + W * 0.22; P.stroke(cr([[v, g(v)], [v + 1.6, g(v) - 7], [v + 0.6, g(v) - 12]], false, 4), IVY[3], 1.7); for (let k = 0; k < 5; k++) { const q = (k / 5) * TAU; P.detail(ell(v + 0.6 + Math.cos(q) * 2.4, g(v) - 13 + Math.sin(q) * 2.4, 2, 2), hash(i) > 0.5 ? CREEP[1] : '#ffffff'); } P.detail(ell(v + 0.6, g(v) - 13, 1.5, 1.5), BRASS[2]); }
  }, 80);
}, { ...O, tight: true }), { plant: false });

// ---------- stones that get up ----------
// (0, 0) each one's middle
export const CHUNKS = 8;
export const chunk = (k) => piece(`db:chunk:${k}`, [-26, -24, 26, 24], (P) => {
  const S = [
    [[-16, -10], [12, -11], [17, -6], [16, 10], [-13, 11], [-17, 6]],
    [[-12, -9], [13, -9], [12, 2], [5, 4], [4, 10], [-13, 9]],
    [[-19, -8], [18, -8], [19, 7], [2, 9], [-18, 8]],
    [[-10, -12], [11, -11], [11, 11], [-12, 11], [-13, -2]],
    [[-21, 4], [-14, -10], [4, -15], [20, -9], [15, 5], [2, 0], [-12, 10]],
    [[-13, 14], [-15, -8], [-3, -15], [12, -10], [14, 12]],
    [[-17, -14], [-4, -14], [-4, -7], [6, -7], [6, -14], [17, -14], [17, 12], [-17, 12]],
    [[-16, 7], [-20, -6], [-2, -12], [17, -9], [20, 5], [8, 11]],
  ][k % CHUNKS];
  const b = P.add(poly(worn(S, 4)), lin(-18, -14, 18, 14, [[0, STONE[0]], [0.35, STONE[1]], [0.7, STONE[2]], [1, STONE[3]]]), true, ink(2.2));
  P.detail(poly(S.map(([x, y]) => [x + 6, y + 7])), rgba(STONE[3], 0.5), { clip: b, blur: 2 });
  P.stroke(S.slice(0, 3).map(([x, y]) => [x + 1.4, y + 2]), '#ffffff', 2.2, { clip: b });
  if (k % 3 === 0) cushion(P, S[0][0] + 1, 3, Math.min(S[0][1], S[1][1]) + 1, k, IVY, 7, 2.4);
}, O);
// the dome's pieces: curved, with a bit of painted night on their inside
export const shard = (k) => piece(`db:shard:${k}`, [-44, -34, 44, 34], (P) => {
  const S = [[[-34, 14], [-30, -6], [-8, -22], [18, -22], [32, -8], [24, 4], [30, 16], [4, 8], [-14, 20]], [[-26, 20], [-32, -4], [-14, -24], [12, -18], [30, -22], [28, 6], [10, 12], [2, 24]], [[-36, 6], [-20, -14], [8, -20], [34, -10], [30, 10], [12, 4], [-6, 12], [-24, 18]]][k % 3];
  const b = P.add(poly(worn(S, 5)), lin(-30, -20, 30, 20, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, ink(2.5));
  for (const d of [0, 11, 22]) P.stroke(cr([[-36, 8 - d], [0, -6 - d], [36, 6 - d]], false, 5), rgba(STONE[4], 0.42), 1.8, { clip: b });
  const i = P.detail(poly(cr([[S[0][0] + 5, S[0][1] - 1], [S.at(-1)[0], S.at(-1)[1] - 8], [S.at(-2)[0], S.at(-2)[1] - 2], [S.at(-1)[0] + 4, S.at(-1)[1] + 2]], true, 3)), '#8c96cc', { clip: b }); P.detail(ell(S.at(-1)[0] + 2, S.at(-1)[1] - 3, 1.6, 1.6), BRASS[1], { clip: i });
  P.stroke(S.slice(1, 5).map(([x, y]) => [x + 1, y + 2.4]), '#ffffff', 2, { clip: b });
}, O);

// ---------- ways up ----------
export const ladder = (l) => piece(`db:ladder:${l}`, [-15, -10, 15, l + 4], (P) => {
  for (let y = 8, k = 0; y < l - 4; y += 17, k++) { const t = hash(k * 3.1 + l) > 0.86 ? 1.4 : 0; thread(P, [[-10, y - t], [10, y + t]], 3.6, OAK[1]); }
  for (const x of [-8.5, 8.5]) thread(P, [[x, -6], [x, l + 2]], 4.2, OAK[2]);
  for (let y = 8 + 17 * 3; y < l - 4; y += 17 * 5) for (const x of [-8.5, 8.5]) for (const d of [-1.6, 1.6]) P.stroke([[x - 3, y + d - 1], [x + 3, y + d + 1]], CLOTH[1], 2);
}, O);
export const ivyrope = (l, red) => piece(`db:ivy:${l}:${red}`, [-18, -6, 18, l + 6], (P) => {
  const C = red ? CREEP : IVY;
  for (const d of [0, 2.4]) thread(P, cr(Array.from({ length: Math.ceil(l / 22) + 1 }, (_, i) => [3 * Math.sin(i * 2.4 + d), (i / Math.ceil(l / 22)) * l]), false, 6), 3.6, d ? OAK[2] : OAK[3]);
  for (let y = 8, k = 0; y < l - 6; y += 15, k++) { const d = k % 2 ? 1 : -1; leaf(P, d * 2, y, 6 + 2.4 * hash(k + l), d > 0 ? 0.3 + 0.4 * hash(k) : Math.PI - 0.3 - 0.4 * hash(k), hash(k * 3 + l) > 0.45 ? C : [C[0], C[2], C[3]], 1.7); }
}, O);
export const bellrope = (l) => piece(`db:bellrope:${l}`, [-9, -6, 9, l + 6], (P) => {
  thread(P, [[0, -4], [0, l]], 4.6, CLOTH[1]);
  for (let y = -2; y < l; y += 8) P.stroke([[-2, y + 3.4], [2, y]], rgba(CLOTH[3], 0.7), 1.4);
  for (let y = 40; y < l - 10; y += 120) { P.add(soft(-5.4, y, 10.8, 30, 5), lin(-5, 0, 5, 0, [[0, CREEP[1]], [1, CREEP[3]]]), true, ink(1.9)); P.stroke([[-2.2, y + 5], [-2.2, y + 25]], rgba(CREEP[0], 0.8), 1.7); }
  P.add(poly(cr([[-4, l - 8], [-6, l + 2], [0, l + 4], [6, l + 2], [4, l - 8]], false, 4)), CREEP[2], true, ink(1.9));
}, O);

// ---------- doors ----------
export const WAY_UP = 132; // how far over the threshold its name is cut
// an arch of old stone; what's through it is its own piece
export const doorway = () => piece('db:doorway', [-62, -118, 62, 6], (P) => {
  voussoirs(P, 0, 4, 76, 100, 14);
  for (const d of [-1, 1]) { P.add(rect(d * 45 - 11, -8, 22, 13), STONE[1], true, ink(2)); P.add(rect(d * 45 - 10, -66, 20, 7), STONE[1], true, ink(1.8)); }
  P.add(poly([[-9, -114], [9, -114], [6, -95], [-6, -95]]), STONE[0], true, ink(2)); P.detail(poly(crescent(0, -105, 5)), STONE[4]);
  growth(P, [[-54, -70], [-46, -92], [-20, -112]], { r: 6, seed: 3, thick: 14 }); growth(P, [[38, -104], [52, -86], [54, -50]], { C: CREEP, r: 5.6, seed: 4, thick: 12 });
}, O);
export const through = (to) => piece(`db:through:${to}`, [-42, -102, 42, 6], (P) => {
  const a = P.detail(poly(archPts(0, 4, 78, 102)), to === 'grove' ? lin(0, -100, 0, 0, [[0, '#2c3c80'], [0.6, '#4c80ac'], [1, '#a8e4d8']]) : to === 'shrine' ? lin(0, -100, 0, 0, [[0, '#7c6ca8'], [0.5, '#f0a0a0'], [1, '#ffe0c0']]) : lin(0, -100, 0, 0, [[0, '#ffe4a8'], [0.5, '#f4f0c0'], [1, '#b8d890']]));
  const c = { clip: a };
  if (to === 'grove') { for (const [x, w] of [[-28, 10], [-6, 7], [16, 12], [34, 8]]) { P.detail(rect(x - w / 2, -100, w, 104), '#8cb4dc', c); P.detail(rect(x - w / 2, -100, w * 0.3, 104), '#dcf0fc', c); } for (const [x, y, r] of [[-22, -92, 18], [10, -98, 20], [32, -86, 16]]) for (let k = 0; k < 9; k++) P.detail(ell(x + r * (hash(k + x) - 0.5) * 1.8, y + r * (hash(k * 2 + x) - 0.5), 6, 6), k % 2 ? '#c8f0e4' : '#8cd0d0', c); P.detail(ell(-14, -40, 2.4, 4), '#ffe8a0', c); P.detail(ell(20, -54, 2.4, 4), '#ffe8a0', c); } else if (to === 'shrine') { P.detail(poly([[-44, 6], [-10, -34], [10, -34], [44, 6]]), '#d8b8a8', c); for (let k = 0; k < 5; k++) P.stroke([[-36 + k * 7, 2 - k * 8], [36 - k * 7, 2 - k * 8]], '#a88088', 1.8, c); for (const s of [1, 0.6]) { const y = -34 + (1 - s) * 8; P.stroke([[-20 * s, 0 - (1 - s) * 60], [-20 * s, y - 34 * s]], '#d8503c', 5 * s, c); P.stroke([[20 * s, 0 - (1 - s) * 60], [20 * s, y - 34 * s]], '#d8503c', 5 * s, c); P.stroke(cr([[-28 * s, y - 38 * s], [0, y - 35 * s], [28 * s, y - 38 * s]], false, 4), '#b83c38', 6 * s, c); P.stroke([[-22 * s, y - 24 * s], [22 * s, y - 24 * s]], '#d8503c', 3.6 * s, c); } } else { for (const [y, col] of [[-46, '#a8c878'], [-32, '#8cb464'], [-17, '#70a054'], [-2, '#5c8c4c']]) { P.detail(poly([...cr([[-44, y + 4], [-14, y - 4], [14, y + 3], [44, y - 3]], false, 6), [44, 8], [-44, 8]]), col, c); P.stroke(cr([[-44, y + 6], [-14, y - 2], [14, y + 5], [44, y - 1]], false, 6), rgba('#f0f8b0', 0.7), 2.4, c); } P.detail(ell(18, -78, 11, 11), '#fff8dc', c); for (let k = 0; k < 3; k++) P.stroke(cr([[-20 + k * 8, -50], [-24 + k * 8, -62], [-16 + k * 8, -74]], false, 5), rgba('#ffffff', 0.6), 3, c); }
  P.stroke(archPts(0, 4, 78, 102), rgba(ROOM[4], 0.4), 8, { ...c, blur: 2.5 });
}, O);

export const stonePieces = () => [...VINES.flatMap((l) => [vine(l, 0), vine(l, 1)]), grass(0), grass(1), grass(2), bell(), clapper(), memturret(), doorway(), through('grove'), through('shrine'), through('tea'), pillar(330), ...Array.from({ length: CHUNKS }, (_, k) => chunk(k)), shard(0), shard(1), shard(2)];
void ribbon; void mixHex;
