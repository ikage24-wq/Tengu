// The castle of Twilight Ruins: everything too big to carry, each piece painted once (paint.js), and the same castle as it
// remembers itself (`mem...`, in moonlight). Origins are said at each piece.
import { piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, soft, TAU, O, INK, NIGHT, edge, STONE, ROOM, IVY, CREEP, BLUE, BRASS, STEEL, OAK, CLOTH, SOIL, blocks, broken, wall, shadeDown, growth, strand, leaf, tuft, moss, phaseMoon, ghostly } from './paint.js';

const ink = (lw, o = {}) => ({ lw: lw * 0.74, ...o });
// the worn top of anything you can walk on: pale flags, a lip, moss and grass in the joints
export function flags(P, x0, x1, y, { h = 13, seed = 1, C = STONE, grass = 1, line = true } = {}) {
  const b = P.add(soft(x0, y - 1, x1 - x0, h, 3.4), lin(0, y - 1, 0, y + h, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), line, ink(2.4));
  P.stroke([[x0 + 2, y + 0.8], [x1 - 2, y + 0.8]], C[0], 2.2, { clip: b });
  for (let x = x0 + 16, k = 0; x < x1 - 8; k++) { P.stroke([[x, y], [x + 1, y + h]], rgba(C[4], 0.6), 1.5, { clip: b }); x += 22 + 22 * hash(seed + k * 1.7); }
  for (let x = x0 + 12, k = 0; x < x1 - 12; k++) { if (hash(seed * 3 + k) < 0.3 * grass) { const w = Math.min(18 + 20 * hash(k + seed), (x1 - x - 4) * 2, (x - x0 - 4) * 2); if (w > 9) moss(P, x, y, w, seed + k); if (hash(seed + k * 2.3) > 0.5) tuft(P, x, y, seed + k, IVY, 0.66); } x += 20 + 24 * hash(seed * 2 + k); }
  return b;
}
// a battlement's tooth standing on y
const merlon = (P, x, y, w = 24, h = 22, seed = 1) => { const b = wall(P, [[x - w / 2, y + 2], [x - w / 2 + 1, y - h + 2], [x - w / 2 + 4, y - h], [x + w / 2 - 5, y - h + 1], [x + w / 2, y - h + 4], [x + w / 2, y + 2]], [x - w / 2, y - h, x + w / 2, y + 2], { seed, row: 11, wide: 18, lw: 2.3 }); P.stroke([[x - w / 2 + 2, y - h + 1.6], [x + w / 2 - 3, y - h + 1.6]], STONE[0], 2, { clip: b }); };
// a tall thin window: `lit` somebody left a light on
const slit = (P, x, y, h = 28, w = 8, C = ROOM) => { const s = [[x - w / 2, y + h / 2], [x - w / 2, y - h / 2 + 5], [x, y - h / 2 - 3], [x + w / 2, y - h / 2 + 5], [x + w / 2, y + h / 2]]; P.detail(poly(s.map(([a, b]) => [a + (a - x) * 0.6, b + (b - y) * 0.16])), STONE[1]); P.detail(poly(s), lin(0, y - h / 2, 0, y + h / 2, [[0, C[5]], [1, C[3]]])); P.stroke([s[0], s[1], s[2]], rgba(NIGHT, 0.45), 1.2); };
const archPts = (x, y, w, h, n = 10) => [[x - w / 2, y], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [x + (Math.cos(a) * w) / 2, y - h + w * 0.5 - Math.sin(a) * w * 0.5]; }), [x + w / 2, y]];
// the wedge stones round an arch
const voussoirs = (P, x, y, w, h, t = 10, C = STONE) => {
  const cy = y - h + w / 2;
  const ring = poly([...archPts(x, y, w + t * 2, h + t), ...archPts(x, y, w, h).reverse()]);
  P.add(ring, lin(x - w / 2 - t, 0, x + w / 2 + t, 0, [[0, C[0]], [0.4, C[1]], [1, C[3]]]), true, ink(2.2));
  for (const r of [archPts(x, y, w + t * 2, h + t), archPts(x, y, w, h)]) P.stroke(r, rgba(INK, 0.8), 1.3);
  for (let i = 1; i < 11; i++) { const a = Math.PI - (i / 11) * Math.PI; P.stroke([[x + Math.cos(a) * w * 0.5, cy - Math.sin(a) * w * 0.5], [x + Math.cos(a) * (w / 2 + t), cy - Math.sin(a) * (w / 2 + t)]], rgba(C[4], 0.7), 1.5); }
  for (let v = cy + 14; v < y - 4; v += 16) for (const d of [-1, 1]) P.stroke([[x + d * (w / 2), v], [x + d * (w / 2 + t), v]], rgba(C[4], 0.7), 1.5);
};
// a cloth of the Moon Guard's blue with their crescent on it, hung from (x, y)
const hanging = (P, x, y, w, l, torn = 1) => {
  P.stroke([[x - w / 2 - 5, y], [x + w / 2 + 5, y]], edge(BRASS[2]), 4.5); P.stroke([[x - w / 2 - 5, y], [x + w / 2 + 5, y]], BRASS[2], 2.8);
  const b = P.add(poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 1, y + l * 0.9], [x + w * 0.24, y + l * (1 - 0.1 * torn)], [x + w * 0.08, y + l], [x - w * 0.18, y + l * (1 - 0.16 * torn)], [x - w / 2 + 1, y + l * 0.97]]), lin(x - w / 2, 0, x + w / 2, 0, [[0, BLUE[2]], [0.35, BLUE[3]], [0.6, BLUE[2]], [1, BLUE[4]]]), true, ink(2.2));
  for (const d of [-1, 1]) P.stroke([[x + d * (w / 2 - 4), y], [x + d * (w / 2 - 4), y + l]], BRASS[2], 1.8, { clip: b });
  P.detail(ell(x, y + l * 0.4, w * 0.27, w * 0.27), BRASS[1], { clip: b }); P.detail(ell(x + w * 0.12, y + l * 0.4 - w * 0.05, w * 0.23, w * 0.23), BLUE[3], { clip: b });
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
  { const [x, y] = [a + 88, 74]; P.add(poly(cr([[x - 24, y - 24], [x, y - 28], [x + 24, y - 24], [x + 22, y + 4], [x, y + 28], [x - 22, y + 4]], true, 4)), lin(x - 24, 0, x + 24, 0, [[0, BLUE[1]], [0.4, BLUE[2]], [1, BLUE[4]]]), true, ink(2.4)); P.detail(ell(x - 1, y - 2, 13, 13), BRASS[1]); P.detail(ell(x + 5, y - 5, 11, 11), BLUE[3]); }
  shadeDown(P, t, a - 8, a + 184, COURSE, h, STONE[5], 0.3);
  // the long room beside it: windows, a drape, the corbels that hold the roof walk
  for (const x of [b - 196, b - 128]) slit(P, x, 96, 40, 11);
  hanging(P, b - 62, 46, 42, 118);
  for (let x = a + 196; x < b; x += 26) P.add(poly([[x, 10], [x + 14, 10], [x + 12, 26], [x + 4, 28]]), STONE[2], true, ink(1.9));
  // nine marks, scratched one an hour, and the claws that made him count
  { const [x, y] = [b - 214, h - 74]; for (let k = 0; k < 9; k++) { const p = [[x + k * 7.4, y + 2 * (hash(k) - 0.5)], [x + k * 7.4 + 1.6 * (hash(k + 4) - 0.5), y + 19]]; P.stroke(p.map(([q, r]) => [q + 1.3, r + 0.6]), STONE[0], 2.6); P.stroke(p, STONE[5], 2.2); } }
  for (let k = 0; k < 4; k++) { const c = cr([[b - 108 + k * 12, h - 118], [b - 118 + k * 12, h - 92], [b - 132 + k * 12, h - 70]], false, 6); P.band(body, c, (u) => 5 * Math.sin(Math.PI * (0.1 + 0.85 * u)), STONE[4]); P.stroke(c.map(([q, r]) => [q + 2.6, r]), rgba(STONE[0], 0.7), 1.2, { clip: body }); }
  shadeDown(P, body, a - 10, b + 10, h * 0.55, h + 20, STONE[5], 0.34);
  flags(P, -w / 2 - 4, w / 2 + 2, 0, { seed: 4 });
  for (const [x, k] of [[-w / 2 + 14, 22], [-w / 2 + 64, 10], [w / 2 - 40, 14]]) merlon(P, x, 0, 24, k, x);
  growth(P, [[a - 6, 30], [a + 20, 16], [a + 70, 24]], { r: 7, seed: 5, thick: 24 });
  for (const [x, l] of [[a + 14, 96]]) strand(P, x, 26, l, x);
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
  { const x = w * 0.12; const a = P.detail(poly(archPts(x, h * 0.62, 66, 92)), STONE[4], { clip: b }); blocks(P, a, x - 34, h * 0.62 - 94, x + 34, h * 0.62, { C: [STONE[1], STONE[2], STONE[3], STONE[4], STONE[5], STONE[5]], row: 12, wide: 20, seed: seed + 5 }); voussoirs(P, x, h * 0.62, 66, 92, 11); }
  shadeDown(P, b, -w / 2 - 30, w / 2 + 30, h * 0.3, h, STONE[5], 0.42);
  flags(P, -w / 2 - 2, w / 2 + 2, 0, { seed });
  for (let i = 0; i < w / 58; i++) { const k = hash(seed * 3 + i); if (k > 0.36) merlon(P, -w / 2 + 20 + i * 58, 0, 26, 8 + 18 * k, seed + i); }
  growth(P, [[-w / 2 - 4, 8], [-w / 2 + 40, 14], [-w / 2 + 90, 10]], { r: 7, seed, thick: 26 });
  growth(P, [[w / 2 - 60, 12], [w / 2 - 12, 14], [w / 2 + 8, 60], [w / 2 + 12, 120]], { C: seed % 2 ? CREEP : IVY, r: 7, seed: seed + 3, thick: 20 });
  for (let k = 0; k < w / 150; k++) strand(P, -w / 2 + 34 + k * 132 + 20 * hash(k + seed), 14, 46 + 70 * hash(seed * 2 + k), seed + k, hash(k * 3 + seed) > 0.7 ? CREEP : IVY);
}, O);
// the piece of wall between two ends: (0, 0) its west end's top, `w` to its east end, `d` down, `s` how much lower that is
export const memwall = (w, d, s) => piece(`db:mem:wall:${w}:${d}:${s}`, [-8, -40 + Math.min(0, s), w + 8, d + 8], (P) => {
  const n = Math.round(w / 36);
  const top = [];
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * w, ((i + 0.56) / n) * w]; const y = lerp(0, s, i / n); top.push([a, y - 24], [b, y - 24], [b, y], [((i + 1) / n) * w, y]); }
  ghostly(P, [[[0, d], ...top, [w, d]]], { fill: 0.12 });
  ghostly(P, [{ open: [[0, 14], [w, 14 + s]] }, ...[0.25, 0.75].map((u) => archPts(w * u, 92, 10, 34))], { fill: 0, w: 1.3 });
}, O);

// ---------- the belfry ----------
// (0, 0) the middle of the ringing floor, `w` wide, `h` down to the yard; the open arch over it, and no roof.
export const BELL_AT = [0, -158]; // what the bell hangs from
export const belfry = (w, h) => piece(`db:belfry:${w}:${h}`, [-w / 2 - 30, -212, w / 2 + 30, h + 8], (P) => {
  const q = w / 2 - 16;
  const b = wall(P, [[-q, h + 4], [-q, 20], [q, 20], [q, h + 4]], [-q, 16, q, h + 4], { seed: 14, row: 24, wide: 46 });
  for (const d of [-1, 1]) wall(P, [[d * (q - 22), h + 4], [d * (q - 22), 46], [d * (q - 10), 34], [d * (q + 10), 60], [d * (q + 12), h * 0.5], [d * (q + 18), h * 0.54], [d * (q + 20), h + 4]], [d > 0 ? q - 22 : -q - 20, 34, d > 0 ? q + 20 : -q + 22, h + 4], { seed: 20 + d, row: 24, wide: 30 });
  // a long window, its tracery gone; a clock with no hands, since it's always the same time
  { const a = P.detail(poly(archPts(0, 250, 54, 120)), ROOM[5], { clip: b }); for (const y of [160, 190, 220]) P.stroke([[-27, y], [27, y]], rgba(ROOM[2], 0.6), 2, { clip: a }); voussoirs(P, 0, 250, 54, 120, 10); }
  P.add(ell(0, 84, 31, 31), STONE[1], true, ink(2.6)); P.detail(ell(0, 84, 25, 25), rad(-6, 78, 32, [[0, '#fff4d8'], [1, '#dcb49c']])); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; P.stroke([[Math.cos(a) * 19, 84 + Math.sin(a) * 19], [Math.cos(a) * 23, 84 + Math.sin(a) * 23]], STONE[5], k % 3 ? 1.5 : 3); } P.detail(ell(0, 84, 3, 3), BRASS[3]);
  { const d = P.detail(poly(archPts(0, h + 4, 58, 92)), ROOM[4], { clip: b }); for (let x = -24; x <= 24; x += 12) P.stroke([[x, h + 4], [x, h - 90]], OAK[2], 10, { clip: d }); for (const y of [h - 22, h - 62]) P.stroke([[-29, y], [20, y]], STEEL[4], 4, { clip: d }); voussoirs(P, 0, h + 4, 58, 92, 11); }
  shadeDown(P, b, -q, q, h * 0.4, h, STONE[5], 0.3);
  // the ringing floor, out on its corbels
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
  for (const [x, l] of [[q + 2, 104]]) strand(P, x, 30, l, x);
}, O);
export const bell = () => piece('db:bell', [-44, -8, 44, 92], (P) => {
  const b = P.add(poly([...cr([[-10, 8], [-20, 18], [-25, 40], [-31, 62], [-41, 76]], false, 6), [-41, 80], [41, 80], ...cr([[41, 76], [31, 62], [25, 40], [20, 18], [10, 8]], false, 6)]), lin(-40, 0, 40, 0, [[0, BRASS[2]], [0.28, BRASS[1]], [0.5, BRASS[2]], [0.8, BRASS[3]], [1, BRASS[4]]]), true, ink(2.8));
  P.add(poly(cr([[-9, 10], [-9, 0], [0, -5], [9, 0], [9, 10]], false, 5)), BRASS[3], true, ink(2.4));
  for (const y of [26, 60]) P.stroke(cr([[-40, y], [0, y + 5], [40, y]], false, 6), rgba(BRASS[4], 0.7), 2.2, { clip: b });
  for (const y of [23, 57]) P.stroke(cr([[-40, y], [0, y + 5], [40, y]], false, 6), rgba(BRASS[0], 0.8), 1.4, { clip: b });
  P.detail(ell(-1, 44, 10, 10), BRASS[0], { clip: b }); P.detail(ell(4, 42, 8.6, 8.6), BRASS[2], { clip: b });
  P.stroke(cr([[-17, 20], [-22, 40], [-27, 58]], false, 5), rgba('#ffffff', 0.75), 3.4, { clip: b });
  P.detail(ell(0, 80, 40, 5), BRASS[4]); P.detail(ell(0, 80, 35, 3.6), ROOM[5]);
}, O);
export const clapper = () => piece('db:clapper', [-9, -4, 9, 24], (P) => { P.stroke([[0, -2], [0, 14]], edge(STEEL[3]), 4.3); P.stroke([[0, -2], [0, 14]], STEEL[3], 2.6); P.add(ell(0, 16, 6, 6.4), STEEL[2], true, ink(2)); P.detail(ell(-1.8, 14, 2, 2), '#ffffff'); }, O);
// its roof: (0, 0) the middle of the ringing floor again
export const memspire = (w) => piece(`db:mem:spire:${w}`, [-w / 2 - 20, -356, w / 2 + 20, -100], (P) => {
  const e = w / 2 - 8;
  ghostly(P, [[[-e, -120], [-e, -192], [e, -192], [e, -120], ...archPts(0, -120, w - 94, 68).reverse().slice(1, -1)], [[-e - 10, -192], [-e * 0.5, -262], [0, -336], [e * 0.5, -262], [e + 10, -192]]]);
  ghostly(P, [{ open: [[0, -336], [0, -350]] }, { open: [[-e * 0.74, -230], [e * 0.74, -230]] }, { open: [[-e * 0.5, -262], [e * 0.5, -262]] }], { fill: 0, w: 1.3 });
}, O);

// ---------- the moon temple ----------
// The round wall of it: (0, 0) the middle of its cornice, `w` wide, `h` down to the yard.
export const rotunda = (w, h) => piece(`db:rotunda:${w}:${h}`, [-w / 2 - 26, -14, w / 2 + 26, h + 8], (P) => {
  const q = w / 2 - 22;
  const b = wall(P, [[-q, h + 4], [-q, 30], [q, 30], [q, h + 4]], [-q, 30, q, h + 4], { seed: 41, row: 21, wide: 38, C: [STONE[1], STONE[2], STONE[3], STONE[4], STONE[5], STONE[5]], light: 0.4 });
  P.detail(rect(-q, 30, q * 2, 54), lin(0, 30, 0, 84, [[0, rgba(ROOM[5], 0.66)], [1, rgba(ROOM[5], 0)]]), { clip: b });
  // the way in, open: night inside it, and stars on that
  { const a = P.detail(poly(archPts(0, h + 4, 116, 186)), lin(0, h - 180, 0, h, [[0, '#1e2c54'], [0.7, '#3a4878'], [1, '#5c5c88']]), { clip: b }); for (let k = 0; k < 26; k++) P.detail(ell(-56 + 112 * hash(k * 1.7), h - 176 + 120 * hash(k * 2.9), 1 + hash(k), 1 + hash(k)), rgba(BRASS[0], 0.4 + 0.5 * hash(k * 3)), { clip: a }); P.stroke(archPts(0, h + 4, 112, 184), rgba(NIGHT, 0.6), 5, { clip: a }); voussoirs(P, 0, h + 4, 116, 186, 15); }
  // two shallow niches: a lamp in one, a vase somebody still waters in the other
  for (const d of [-1, 1]) { const x = d * q * 0.62; const a = P.detail(poly(archPts(x, h - 56, 46, 84)), ROOM[3], { clip: b }); P.detail(rect(x - 23, h - 140, 12, 90), rgba(ROOM[5], 0.6), { clip: a }); P.add(rect(x - 28, h - 58, 56, 8), STONE[1], true, ink(1.9)); if (d < 0) { P.add(poly(cr([[x - 7, h - 58], [x - 10, h - 70], [x - 5, h - 80], [x + 5, h - 80], [x + 10, h - 70], [x + 7, h - 58]], false, 4)), BLUE[2], true, ink(1.9)); for (const [k, l] of [[-1, 98], [0.15, 108], [1, 101]]) { const [q, r] = [x + k * 11, h - l]; P.stroke(cr([[x, h - 78], [x + k * 4, h - 90], [q, r]], false, 4), IVY[3], 1.5); for (const e of [-0.9, 0, 0.9]) { const g = e + k * 0.5; const R = (u, v) => [q + Math.sin(g) * u + Math.cos(g) * v, r - Math.cos(g) * u + Math.sin(g) * v]; P.detail(poly(cr([R(0, -1), R(5, -2.8), R(10.5, 0), R(5, 2.8), R(0, 1)], true, 3)), e ? '#e6dcf4' : '#ffffff'); } } for (const d of [-1, 1]) P.detail(poly(cr([[x, h - 79], [x + d * 7, h - 88], [x + d * 13, h - 84], [x + d * 6, h - 81]], true, 3)), IVY[2]); } else { P.add(poly(cr([[x - 9, h - 58], [x - 11, h - 64], [x + 11, h - 64], [x + 9, h - 58]], false, 3)), BRASS[2], true, ink(1.8)); P.detail(poly(cr([[x - 4, h - 64], [x, h - 78], [x + 4, h - 64]], true, 4)), BRASS[1]); } }
  // its columns: four whole, two snapped
  const col = (x, top, seed, k = 1) => {
    const r = 17;
    const c = P.add(poly([[x - r * 1.05, h - 14], [x - r * 0.92, top + 10], ...(k ? [[x + r * 0.92, top + 10]] : [[x - r * 0.4, top - 2], [x, top + 8], [x + r * 0.5, top + 1], [x + r * 0.92, top + 14]]), [x + r * 1.05, h - 14]]), lin(x - r, 0, x + r, 0, [[0, STONE[1]], [0.22, STONE[0]], [0.5, STONE[1]], [0.8, STONE[3]], [1, STONE[4]]]), true, ink(2.4));
    for (const u of [-0.62, -0.3, 0.02, 0.34, 0.64]) P.stroke([[x + u * r, top + 12], [x + u * r * 1.1, h - 14]], rgba(STONE[4], 0.42), 2, { clip: c });
    for (const d of [-1, 1]) P.stroke([[x + d * r * 0.94, top + (k ? 10 : d < 0 ? 4 : 14)], [x + d * r * 1.06, h - 14]], rgba(INK, 0.85), 1.3);
    if (!k) P.stroke([[x - r * 0.92, top + 10], [x - r * 0.4, top - 2], [x, top + 8], [x + r * 0.5, top + 1], [x + r * 0.92, top + 14]], rgba(INK, 0.85), 1.3);
    for (let y = top + 50 + 20 * hash(seed); y < h - 30; y += 62) P.stroke([[x - r, y], [x + r, y + 2]], rgba(STONE[4], 0.6), 1.5, { clip: c });
    P.add(soft(x - r - 6, h - 15, r * 2 + 12, 10, 4), STONE[1], true, ink(2.1)); P.add(rect(x - r - 9, h - 6, r * 2 + 18, 10), STONE[2], true, ink(2.1));
    if (k) { P.add(poly(cr([[x - r, top + 12], [x - r - 8, top], [x + r + 8, top], [x + r, top + 12]], false, 4)), STONE[1], true, ink(2.1)); P.add(rect(x - r - 9, top - 7, r * 2 + 18, 8), STONE[0], true, ink(2)); } else tuft(P, x, top + 6, seed, IVY, 0.9);
  };
  col(-q + 24, 40, 1); col(-q * 0.4 - 8, 118, 2, 0); col(q * 0.4 + 8, 40, 3); col(q - 24, 40, 4);
  // the cornice: what it stood for, round the edge, in crescents
  const e = P.add(rect(-w / 2 + 4, 8, w - 8, 27), lin(0, 8, 0, 35, [[0, STONE[1]], [0.6, STONE[2]], [1, STONE[3]]]), true, ink(2.5));
  P.stroke([[-w / 2 + 5, 14], [w / 2 - 5, 14]], rgba(STONE[0], 0.8), 1.6, { clip: e }); P.stroke([[-w / 2 + 5, 31], [w / 2 - 5, 31]], rgba(STONE[4], 0.5), 1.4, { clip: e });
  { const n = 9; const g = (w - 40) / n; for (let k = 0; k < n; k++) { const x = -w / 2 + 20 + (k + 0.5) * g; phaseMoon(P, x, 22.6, 6.6, (k + 0.5) / n, STONE[0], STONE[4], { clip: e }); for (const d of [-1, 1]) if (k + d >= 0 && k + d < n) P.stroke([[x + (d * g) / 2, 17], [x + (d * g) / 2, 28]], rgba(STONE[4], 0.55), 1.4, { clip: e }); } }
  flags(P, -w / 2, w / 2, 0, { seed: 42, h: 12 });
  P.add(rect(-w / 2 + 6, h - 3, w - 12, 9), STONE[1], true, ink(2));
  growth(P, [[-w / 2 + 4, 10], [-w / 2 + 50, 18], [-w / 2 + 110, 12]], { r: 7, seed: 12, thick: 22 });
  growth(P, [[w / 2 - 96, 14], [w / 2 - 40, 20], [w / 2 - 6, 14]], { C: CREEP, r: 7, seed: 13, thick: 24 });
  for (const [x, l] of [[-w / 2 + 84, 76], [w / 2 - 44, 98]]) strand(P, x, 32, l, x, x > 0 ? CREEP : IVY);
}, O);
// What's left of the dome: the far half of its shell, with the night they painted inside it, and a rib or two of the near
// half. (0, 0) the middle of the cornice; `rx` by `ry`, open at the top where the light goes out.
export const dome = (rx, ry) => piece(`db:dome:${rx}:${ry}`, [-rx - 20, -ry - 30, rx + 20, 6], (P) => {
  const N = 36;
  const on = (u, k = 1) => [Math.cos(Math.PI * (1 - u)) * rx * k, -Math.sin(Math.PI * u) * ry * k];
  const edge = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; const bite = u > 0.1 && u < 0.9 ? 1 + 0.02 * ((i % 4) > 1 ? 1 : 0) : 1; return on(u, bite); });
  const back = P.add(poly([...edge, [rx, 4], [-rx, 4]]), lin(0, -ry, 0, 0, [[0, '#22406c'], [0.55, '#34507c'], [1, '#6c6488']]), true, ink(3));
  // stars in gold leaf, most of them still up there; the lines between them
  const S = Array.from({ length: 40 }, (_, k) => { const a = Math.PI * hash(k * 1.3); const d = 0.2 + 0.72 * Math.sqrt(hash(k * 2.7)); return [Math.cos(a) * rx * d, -Math.sin(a) * ry * d, 1.2 + 2.2 * hash(k * 5.1)]; });
  for (const [a, b] of [[0, 5], [5, 9], [9, 14], [3, 11], [11, 20], [22, 27], [27, 31]]) P.stroke([S[a], S[b]].map((s) => [s[0], s[1]]), rgba(BRASS[1], 0.28), 1.2, { clip: back });
  for (const [x, y, r] of S) { P.detail(ell(x, y, r * 2.4, r * 2.4), rgba(BRASS[1], 0.16), { clip: back }); P.detail(poly(Array.from({ length: 8 }, (_, k) => { const q = (k / 8) * TAU; const l = k % 2 ? r * 0.5 : r * 1.7; return [x + Math.sin(q) * l, y - Math.cos(q) * l]; })), BRASS[1], { clip: back }); }
  P.detail(ell(-rx * 0.34, -ry * 0.5, 22, 22), BRASS[1], { clip: back }); P.detail(ell(-rx * 0.34 + 9, -ry * 0.5 - 4, 19, 19), '#2c486f', { clip: back });
  // plaster come away, the stones under it
  for (const [x, y, w, h, s] of [[rx * 0.46, -ry * 0.34, 66, 46, 3], [-rx * 0.7, -ry * 0.2, 50, 40, 5], [rx * 0.1, -ry * 0.12, 60, 26, 8]]) { const pl = P.detail(poly(cr(Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * TAU; const r = 0.8 + 0.3 * hash(s + k); return [x + Math.cos(a) * w * 0.5 * r, y + Math.sin(a) * h * 0.5 * r]; }), true, 4)), ROOM[1], { clip: back }); blocks(P, pl, x - w / 2 - 6, y - h / 2 - 6, x + w / 2 + 6, y + h / 2 + 6, { C: [ROOM[0], ROOM[0], ROOM[1], ROOM[2], ROOM[3], ROOM[4]], row: 12, wide: 20, seed: s }); }
  P.stroke(edge.slice(2, -2).map(([x, y]) => [x * 0.985, y * 0.985]), rgba(NIGHT, 0.4), 8, { clip: back });
  // its broken rim, thick as a doorway, and the two haunches still standing in front
  const rim = poly([...edge, ...edge.map(([x, y]) => [x * 0.955, y * 0.95]).reverse()]);
  P.detail(rim, lin(-rx, 0, rx, 0, [[0, STONE[0]], [0.35, STONE[1]], [0.7, STONE[2]], [1, STONE[3]]]));
  for (let i = 1; i < N; i++) P.stroke([edge[i], [edge[i][0] * 0.955, edge[i][1] * 0.95]], rgba(STONE[4], 0.55), 1.4);
  for (const d of [-1, 1]) {
    const u = d < 0 ? (v) => v : (v) => 1 - v;
    const out = Array.from({ length: 9 }, (_, i) => on(u(i * 0.034)));
    const inn = [[d * rx * 0.6, 4], [d * rx * 0.64, -ry * 0.16], [d * rx * 0.72, -ry * 0.2], [d * rx * 0.7, -ry * 0.38], [d * rx * 0.79, -ry * 0.42], [d * rx * 0.77, -ry * 0.6], [out.at(-1)[0], out.at(-1)[1]]];
    const h = P.add(poly([[d * rx, 4], ...out, ...inn.reverse()]), lin(-rx, 0, rx, 0, [[0, STONE[1]], [0.3, STONE[2]], [0.8, STONE[2]], [1, STONE[3]]]), true, ink(2.6));
    for (let k = 1; k < 8; k++) P.stroke(cr([[d * rx, -k * ry * 0.09], [d * rx * 0.8, -k * ry * 0.09 + 5], [d * rx * 0.6, -k * ry * 0.09 + 7]], false, 4), rgba(STONE[4], 0.5), 1.6, { clip: h });
    for (let k = 0; k < 12; k++) P.detail(soft(d * rx * (0.62 + 0.36 * hash(k + d)) - 10, -ry * 0.6 * hash(k * 2 + d) - 6, 22, 11, 3), rgba(hash(k * 3) > 0.5 ? STONE[1] : STONE[3], 0.42), { clip: h });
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
  for (const u of [-0.17, 0, 0.17]) P.stroke(cr([[u * w, 13], [u * w * 0.9, 26], [u * w * 0.3, 40]], false, 4), rgba(STONE[4], 0.5), 1.6);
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
// the stone that's lost: the only one whose corners are still sharp, half a moon carved on its face
export const lost = (w) => piece(`db:lost:${w}`, [-w / 2 - 8, -12, w / 2 + 8, 44], (P) => {
  const b = wall(P, [[-w / 2 + 1, 2], [w / 2 - 1, 2], [w / 2 - 1, 38], [-w / 2 + 1, 38]], [-w / 2, 2, w / 2, 40], { seed: 75, row: 40, wide: 200, worn: 0 });
  P.stroke([[-w / 2 + 6, 35], [w / 2 - 6, 35], [w / 2 - 6, 15]], rgba(STONE[4], 0.8), 1.8, { clip: b });
  P.detail(ell(0, 24, 10.6, 10.6), STONE[4], { clip: b }); P.detail(ell(1, 24.8, 10.2, 10.2), STONE[0], { clip: b }); P.detail(ell(-0.4, 23.6, 9.4, 9.4), STONE[3], { clip: b }); P.detail(rect(-12, 12, 12, 26), STONE[2], { clip: b }); P.stroke([[0, 13.6], [0, 34.4]], rgba(STONE[4], 0.9), 1.4, { clip: b });
  flags(P, -w / 2, w / 2, 0, { seed: 76, h: 10, grass: 0.5 });
}, O);

// ---------- the keep, its front gone ----------
// The roof you walk on and the floors inside: (0, 0) the middle of a floor's top.
export const floorslab = (w, seed, inside = true) => piece(`db:floor:${w}:${seed}:${inside}`, [-w / 2 - 14, -30, w / 2 + 14, 42], (P) => {
  const b = P.add(poly([[-w / 2 + 2, 6], [w / 2, 6], [w / 2, 30], ...broken(w / 2, -w / 2 + 4, 26, { deep: 10, step: 34, seed, row: 4 }), [-w / 2, 24]]), lin(0, 6, 0, 34, [[0, STONE[2]], [0.5, STONE[3]], [1, STONE[5]]]), true, ink(2.5));
  blocks(P, b, -w / 2, 12, w / 2, 40, { seed, row: 13, wide: 34, light: 0.4 });
  // the ends of its beams
  if (inside) for (let x = -w / 2 + 40; x < w / 2 - 20; x += 74) { P.add(rect(x, 17, 15, 15), OAK[2], true, ink(2)); P.stroke([[x + 3, 21], [x + 12, 20.4]], rgba(OAK[0], 0.6), 1.2); P.stroke([[x + 3, 26.5], [x + 12, 27]], rgba(OAK[4], 0.5), 1.1); }
  flags(P, -w / 2, w / 2, 0, { seed, h: 12, grass: inside ? 0.5 : 1 });
  if (!inside) for (let i = 0; i < w / 60; i++) { const k = hash(seed * 3 + i); const x = -w / 2 + 22 + i * 60; if (k > 0.3 && Math.abs(x - w / 2 + 100) > 76) merlon(P, x, 0, 26, 8 + 18 * k, seed + i); }
}, O);
// A room's back wall, `h` high: (0, 0) the middle of its floor. `k` whose room: 0 the hall, 1 the armoury.
// the hall's windows once it's dark, laid over the dusk in them
export const nightpane = (h) => piece(`db:nightpane:${h}`, [-26, -h * 0.8, 26, -h * 0.32], (P) => {
  const a = P.detail(poly(archPts(0, -h * 0.34, 42, h * 0.435)), lin(0, -h * 0.8, 0, -h * 0.3, [[0, '#2a3470'], [0.6, '#4c4c8c'], [1, '#75609c']]));
  for (let i = 0; i < 7; i++) P.detail(ell(-16 + 32 * hash(i * 3.7), -h * (0.46 + 0.28 * hash(i * 1.3 + 2)), 1.2, 1.2), '#fff4e0', { clip: a });
  P.stroke([[0, -h], [0, 0]], ROOM[5], 3.4, { clip: a }); P.stroke([[-24, -h * 0.5], [24, -h * 0.5]], ROOM[5], 3, { clip: a });
}, O);
export const PANES = [-0.4, -0.14, 0.36];
export const DRAPES = [-0.27, 0.235]; // (the guard's drapes between them, which hang and stir: index.js theDrape)
// ivy let down through a ceiling, and grass up through a floor: these move (index.js)
export const VINES = [34, 52, 74];
export const vine = (l, k) => piece(`db:vine:${l}:${k}`, [-13, -4, 13, l + 16], (P) => strand(P, 0, 0, l, 90 + l + k, k ? CREEP : IVY), O);
export const grass = (k) => piece(`db:grass:${k}`, [-14, -18, 14, 3], (P) => tuft(P, 0, 0, 60 + k), O);
export const room = (w, h, k) => piece(`db:room:${w}:${h}:${k}`, [-w / 2 - 6, -h - 6, w / 2 + 6, 4], (P) => {
  const b = P.add(rect(-w / 2, -h, w, h + 2), lin(0, -h, 0, 0, [[0, ROOM[4]], [0.4, k ? ROOM[3] : ROOM[2]], [1, k ? ROOM[2] : ROOM[1]]]), true, ink(2.4));
  blocks(P, b, -w / 2, -h, w / 2, 2, { C: ROOM, row: 20, wide: 40, seed: 80 + k, light: 0.32, joints: 0.34 });
  P.detail(rect(-w / 2, -h, w, 34), lin(0, -h, 0, -h + 34, [[0, rgba(NIGHT, 0.6)], [1, rgba(NIGHT, 0)]]), { clip: b });
  const win = (x) => { const a = P.detail(poly(archPts(x, -h * 0.34, 44, h * 0.44)), lin(0, -h * 0.8, 0, -h * 0.3, [[0, '#6c8cac'], [0.5, '#e8a090'], [1, '#ffd89c']]), { clip: b }); P.stroke([[x, -h], [x, 0]], ROOM[5], 3.4, { clip: a }); P.stroke([[x - 24, -h * 0.5], [x + 24, -h * 0.5]], ROOM[5], 3, { clip: a }); P.stroke(archPts(x, -h * 0.34, 46, h * 0.45), ROOM[0], 4); P.add(rect(x - 29, -h * 0.34, 58, 6), ROOM[1], true, ink(1.8)); };
  if (!k) {
    // the hall: wainscot, windows on the dusk, the guard's drapes, the captain in oils
    const wa = P.detail(rect(-w / 2, -46, w, 48), lin(0, -46, 0, 2, [[0, OAK[2]], [1, OAK[4]]]), { clip: b });
    for (let x = -w / 2 + 6; x < w / 2; x += 33) { P.detail(soft(x, -38, 25, 32, 2), rgba(OAK[4], 0.6), { clip: wa }); P.stroke([[x + 1, -5], [x + 24, -5], [x + 24, -37]], rgba(OAK[1], 0.6), 1.3, { clip: wa }); }
    P.stroke([[-w / 2, -46], [w / 2, -46]], OAK[1], 4);
    for (const u of PANES) win(u * w);
    // the one picture they saved: the castle itself, whole, the evening before the war
    { const [x, y] = [0.12 * w, -h * 0.58]; const [W, H] = [78, 50];
      P.detail(soft(x - W / 2 - 4, y - H / 2 - 1, W + 12, H + 12, 4), rgba(NIGHT, 0.3), { clip: b, blur: 2 });
      P.add(soft(x - W / 2 - 6, y - H / 2 - 6, W + 12, H + 12, 4), lin(x - W / 2, y - H / 2, x + W / 2, y + H / 2, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, ink(2.2)); P.stroke([[x - W / 2 - 3.4, y + H / 2 + 3], [x - W / 2 - 3.4, y - H / 2 - 3.6], [x + W / 2 + 3, y - H / 2 - 3.6]], BRASS[0], 1.4);
      const c = P.detail(rect(x - W / 2, y - H / 2, W, H), lin(0, y - H / 2, 0, y + H / 2, [[0, '#5a6aa4'], [0.5, '#e49a98'], [0.8, '#ffd49c'], [1, '#c88c84']]));
      P.detail(ell(x + 20, y + 6, 7, 7), '#fff4d0', { clip: c }); P.detail(poly(cr([[x - 42, y + 14], [x - 18, y + 8], [x + 8, y + 13], [x + 42, y + 7], [x + 42, y + 30], [x - 42, y + 30]], false, 4)), '#a87484', { clip: c });
      for (const [q, r, t] of [[-19, 6, 22], [-7, 5, 31], [6, 7, 19]]) { P.detail(rect(x + q - r, y + 14 - t, r * 2, t + 4), '#f0c8a4', { clip: c }); P.detail(rect(x + q, y + 14 - t, r, t + 4), '#cc9690', { clip: c }); P.detail(poly([[x + q - r - 1.6, y + 14 - t], [x + q, y + 2 - t - r], [x + q + r + 1.6, y + 14 - t]]), '#5474b4', { clip: c }); P.detail(rect(x + q - 1, y + 20 - t, 2, 3.4), '#fff0b8', { clip: c }); }
      P.detail(rect(x - 27, y + 5, 42, 12), '#dca890', { clip: c }); P.detail(poly([[x - 44, y + 18], [x - 10, y + 15], [x + 44, y + 19], [x + 44, y + 30], [x - 44, y + 30]]), '#74586c', { clip: c });
      P.detail(poly([[x - W / 2, y - H / 2], [x - 12, y - H / 2], [x - 30, y + H / 2], [x - W / 2, y + H / 2]]), rgba('#ffffff', 0.12), { clip: c }); }
  } else {
    // the armoury: shields on every hook but one, a rail of helmets, one small window
    // four shields, each with its two spears crossed behind it, and the hook of the one that went out and didn't come back
    for (let i = 0; i < 5; i++) {
      const [x, y] = [-w / 2 + 70 + i * 112, -h * 0.66];
      if (x > w / 2 - 50) break;
      if (i === 3) { P.stroke(cr([[x, y - 18], [x, y - 8], [x + 6, y - 7], [x + 7, y - 11]], false, 3), STEEL[3], 2.6); P.detail(poly(cr([[x - 21, y - 20], [x, y - 25], [x + 21, y - 20], [x + 18, y + 5], [x, y + 26], [x - 18, y + 5]], true, 4)), rgba(ROOM[0], 0.3)); continue; }
      for (const d of [-1, 1]) { P.stroke([[x - d * 32, y + 27], [x + d * 28, y - 25]], edge(OAK[2]), 4); P.stroke([[x - d * 32, y + 27], [x + d * 28, y - 25]], OAK[2], 2.6); const [q, r] = [x + d * 28, y - 25]; P.add(poly([[q - d * 4, r - 2.6], [q + d * 11, r - 10], [q + d * 2.6, r + 3.6]]), lin(q - 6, 0, q + 8, 0, [[0, STEEL[1]], [1, STEEL[3]]]), true, ink(1.6)); }
      const c = P.add(poly(cr([[x - 21, y - 20], [x, y - 25], [x + 21, y - 20], [x + 18, y + 5], [x, y + 26], [x - 18, y + 5]], true, 4)), lin(x - 21, 0, x + 21, 0, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, ink(2.2));
      const n = P.detail(poly(cr([[x - 17, y - 17], [x, y - 21], [x + 17, y - 17], [x + 14.6, y + 4], [x, y + 21], [x - 14.6, y + 4]], true, 4)), lin(x - 17, 0, x + 17, 0, [[0, BLUE[2]], [0.45, BLUE[3]], [1, BLUE[4]]]), { clip: c });
      phaseMoon(P, x, y - 2, 9, [0.2, 0.5, 0.7, 0, 0.36][i], BRASS[1], BLUE[4], { clip: n }); P.stroke(cr([[x - 14, y - 12], [x - 13, y], [x - 8, y + 8]], false, 3), rgba('#ffffff', 0.35), 2, { clip: n });
    }
    P.add(rect(-w / 2 + 20, -h * 0.36, w - 40, 6), OAK[2], true, ink(2));
    for (let x = -w / 2 + 46, i = 0; x < w / 2 - 40; x += 44, i++) { if (i % 4 === 1 || i % 7 === 3 || i % 5 === 4) continue; const y = -h * 0.36; P.add(poly(cr([[x - 10, y], [x - 11, y - 12], [x, y - 21], [x + 11, y - 12], [x + 10, y]], false, 4)), lin(x - 11, 0, x + 11, 0, [[0, STEEL[1]], [0.5, STEEL[2]], [1, STEEL[4]]]), true, ink(1.9)); P.detail(rect(x - 8, y - 11, 16, 3.4), ROOM[5]); P.stroke(cr([[x - 7, y - 12], [x - 5, y - 17]], false, 2), '#ffffff', 1.8); if (i % 3 === 0) P.add(poly(cr([[x - 1, y - 19], [x - 4, y - 28], [x - 13, y - 30], [x - 18, y - 21], [x - 12, y - 23], [x - 6, y - 17]], true, 4)), lin(x - 18, 0, x, 0, [[0, CREEP[3]], [1, CREEP[1]]]), true, ink(1.6)); }
  }
  shadeDown(P, b, -w / 2, w / 2, -30, 2, NIGHT, 0.24);
}, O);
// plain outside wall: (0, 0) its top left corner
export const block = (w, h, seed) => piece(`db:block:${w}:${h}:${seed}`, [-6, -4, w + 6, h + 6], (P) => {
  const b = wall(P, [[0, 0], [w, 0], [w, h + 4], [0, h + 4]], [0, 0, w, h + 4], { seed, row: 22, wide: 42 });
  if (w > 120) for (const x of [w * 0.3, w * 0.66]) slit(P, x, h * 0.46, 38, 10);
  shadeDown(P, b, 0, w, h * 0.4, h, STONE[5], 0.3);
  P.detail(rect(0, 0, 22, h), lin(0, 0, 22, 0, [[0, rgba(STONE[5], 0.4)], [1, rgba(STONE[5], 0)]]), { clip: b });
  if (w > 120) { growth(P, [[w * 0.1, 4], [w * 0.4, 12], [w * 0.7, 6]], { C: CREEP, r: 7, seed, thick: 20 }); for (const u of [0.28, 0.74]) strand(P, w * u, 12, 50 + 50 * hash(u * 9 + seed), u * 10, u > 0.4 ? CREEP : IVY); }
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
export const vault = (w, h, k, open = 0, bare = false) => piece(`db:vault:${w}:${h}:${k}:${open}${bare ? ':bare' : ''}`, [-w / 2 - 20, -h - 8, w / 2 + 20, 6], (P) => {
  const C = [ROOM[1], ROOM[2], ROOM[3], ROOM[4], ROOM[5], NIGHT];
  const t = open ? broken(-w / 2 - 2, w / 2 + 2, -h + open, { deep: 46, step: 30, seed: k + 3 }) : [[-w / 2 - 2, -h], [w / 2 + 2, -h]];
  const b = P.add(poly([[-w / 2 - 2, 4], ...t, [w / 2 + 2, 4]]), lin(0, -h, 0, 0, [[0, C[4]], [0.5, C[3]], [1, C[2]]]), Boolean(open), ink(2.4));
  blocks(P, b, -w / 2, -h, w / 2 + 2, 4, { C, row: 22, wide: 42, seed: 90 + k, light: 0.3, joints: 0.4 });
  // a niche in some of its bays, with something in it that was somebody's
  if (!bare && k % 3 !== 2) {
    const y = -70;
    P.detail(poly(archPts(0, y, 74, 104)), lin(-37, 0, 37, 0, [[0, NIGHT], [0.7, mixHex(NIGHT, C[4], 0.6)], [1, C[4]]]), { clip: b });
    P.stroke(archPts(0, y, 77, 106), rgba(C[1], 0.8), 4.4); P.stroke(archPts(0, y, 80, 108).slice(0, 7), rgba(C[0], 0.6), 1.4);
    P.add(soft(-46, y - 1, 92, 8, 2), lin(-46, 0, 46, 0, [[0, C[0]], [1, C[2]]]), true, ink(1.9));
    if (k % 4 === 0) {
      // a jar of grasses somebody picked and dried
      for (const [a, l, r] of [[-0.3, 44, 5], [-0.06, 52, 6], [0.2, 46, 5], [0.42, 36, 4.4]]) { const [q, v] = [Math.sin(a) * l, y - 20 - Math.cos(a) * l * 0.8]; P.stroke(cr([[0, y - 20], [q * 0.4, lerp(y - 20, v, 0.6)], [q, v]], false, 4), CREEP[3], 1.5); for (let e = 0; e < 5; e++) P.detail(ell(q + r * 0.7 * Math.sin(e * 2.4), v + e * 2.2 - 3, 2.3, 3), e % 2 ? CREEP[1] : CREEP[0]); }
      const q = P.add(poly(cr([[-9, y], [-15, y - 9], [-12, y - 19], [-7, y - 23], [-8, y - 27], [8, y - 27], [7, y - 23], [12, y - 19], [15, y - 9], [9, y]], false, 4)), lin(-15, 0, 15, 0, [[0, BLUE[1]], [0.4, BLUE[2]], [1, BLUE[4]]]), true, ink(1.8)); P.stroke(cr([[-14, y - 14], [0, y - 11], [14, y - 14]], false, 4), BRASS[1], 1.8, { clip: q }); P.stroke(cr([[-9, y - 18], [-11, y - 12]], false, 2), rgba('#ffffff', 0.7), 2, { clip: q });
    } else if (k % 2) {
      // candles burned down where they stood, run together
      P.detail(poly(cr([[-26, y], [-22, y - 5], [-6, y - 6], [14, y - 5], [25, y]], false, 4)), CLOTH[2]);
      for (const [x, l, r] of [[-15, 21, 5], [1, 32, 5.6], [15, 15, 5]]) { const q = P.add(poly(cr([[x - r, y - 2], [x - r, y - l + 3], [x - r * 0.4, y - l], [x + r * 0.6, y - l + 1.4], [x + r, y - l + 4], [x + r, y - 2]], false, 3)), lin(x - r, 0, x + r, 0, [[0, CLOTH[0]], [0.5, CLOTH[1]], [1, CLOTH[3]]]), true, ink(1.5)); P.detail(poly(cr([[x - r, y - l + 1], [x + r, y - l + 2], [x + r, y - l + 9], [x + r * 0.3, y - l + 5], [x - r * 0.3, y - l + 12], [x - r, y - l + 7]], true, 3)), '#ffffff', { clip: q }); P.stroke([[x, y - l + 1], [x + 0.8, y - l - 3]], NIGHT, 1.2); }
    } else {
      // the books they read to each other, one left open face down
      for (const [x, v, w, t, c] of [[-21, 10, 42, 10, CREEP], [-17, 19, 37, 9, BLUE], [-20, 26, 34, 7, BRASS]]) { const q = P.add(soft(x, y - v, w, t, 2), lin(0, y - v, 0, y - v + t, [[0, c[2]], [1, c[3]]]), true, ink(1.5)); P.detail(rect(x + w - 6, y - v + 1.8, 6, t - 3.6), CLOTH[1], { clip: q }); for (const e of [5, 9]) P.stroke([[x + e, y - v], [x + e, y - v + t]], BRASS[1], 1, { clip: q }); }
      P.add(poly(cr([[-19, y - 26], [-4, y - 36], [12, y - 26]], false, 5)), BLUE[3], true, ink(1.5)); P.stroke(cr([[-16, y - 27], [-4, y - 34], [9, y - 27]], false, 5), CLOTH[1], 1.8);
    }
  }
  if (!open) {
    // the rib of the vault over the bay
    const c = archPts(0, -20, w, h - 20).slice(1, -1);
    P.detail(poly([[-w / 2 - 2, -h], [w / 2 + 2, -h], ...c.slice().reverse()]), rgba(NIGHT, 0.4), { clip: b });
    P.stroke(c, rgba(NIGHT, 0.55), 15.4, { clip: b }); P.stroke(c, C[1], 12.6, { clip: b }); P.stroke(c.map(([x, y]) => [x * 0.985, y + 3.6]), rgba(C[0], 0.8), 3, { clip: b });
  }
  shadeDown(P, b, -w / 2, w / 2, -40, 4, NIGHT, 0.3);
  if (open) growth(P, t.filter((_, i) => i % 5 === 2).map(([x, y]) => [x, y + 3]), { r: 7, seed: k, thick: 18, C: k % 2 ? CREEP : IVY });
}, O);
// where the candles in a bay's niche have their wicks (the same bays the niche above paints them in), or nothing
export const wicks = (k, bare) => (!bare && k % 3 !== 2 && k % 4 !== 0 && k % 2 ? [[-15, -93], [1, -104], [15, -87]] : []);
// The shadow of a branch, thrown on the old walls by the low sun: soft at its edges, its leaves loose enough to let light
// through. (0, 0) is where the branch comes in from, up on the right. Two of them, so one can move over the other.
export const shade = (k) => piece(`db:shade:${k}`, [-250, -60, 40, 190], (P) => {
  const C = '#6a3c5c';
  const boughs = k ? [[[20, -40], [-60, 10], [-130, 70], [-176, 130]], [[-40, -6], [-110, 0], [-190, 24]]] : [[[20, -30], [-50, -10], [-130, 10], [-214, 56]], [[-60, -8], [-96, 50], [-104, 120]]];
  boughs.forEach((b, i) => {
    const c = cr(b, false, 8);
    P.detail(poly(ribbon(c, (u) => 3.4 * (1 - u) + 0.8)), C, { blur: 1.2 });
    for (let j = 3; j < c.length; j++) for (const d of [-1, 1]) {
      const h = hash(j * 2.3 + i * 7 + d + k * 5);
      if (h < 0.22) continue;
      const a = Math.atan2(c[j][1] - c[j - 1][1], c[j][0] - c[j - 1][0]) + d * (0.5 + 0.9 * h);
      const l = 17 + 15 * hash(j * 1.7 + d + i);
      const [x, y] = c[j];
      const R = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
      P.detail(poly(cr([R(2, 0), R(l * 0.45, -l * 0.27), R(l, 0), R(l * 0.45, l * 0.27)], true, 4)), C, { blur: 1.4 });
    }
  });
}, { ...O });
// a pillar between two bays: (0, 0) its foot, h high
export const pillar = (h, snapped = 0) => piece(`db:pillar:${h}:${snapped}`, [-34, -h - 10, 34, 6], (P) => {
  const t = -h + snapped;
  const b = P.add(poly([[-17, 2], [-15, t + 24], ...(snapped ? [[-15, t + 12], [-6, t + 2], [2, t + 14], [9, t + 4], [15, t + 18]] : [[15, t + 24]]), [17, 2]]), lin(-17, 0, 17, 0, [[0, STONE[2]], [0.3, STONE[1]], [0.6, STONE[2]], [1, STONE[4]]]), true, ink(2.5));
  for (let y = -34; y > t + 20; y -= 46) P.stroke([[-17, y], [17, y + 1]], rgba(STONE[4], 0.6), 1.7, { clip: b });
  P.detail(rect(-17, t, 34, 60), lin(0, t, 0, t + 60, [[0, rgba(NIGHT, 0.5)], [1, rgba(NIGHT, 0)]]), { clip: b });
  P.add(soft(-23, -13, 46, 9, 4), STONE[1], true, ink(2.1)); P.add(rect(-26, -5, 52, 9), STONE[2], true, ink(2.1));
  if (!snapped) { P.add(poly([[-16, t + 26], [-28, t + 4], [28, t + 4], [16, t + 26]]), STONE[2], true, ink(2.2)); P.add(rect(-31, t - 3, 62, 9), STONE[2], true, ink(2.1)); } else tuft(P, 0, t + 8, 3, IVY, 0.9);
}, O);
// the courtyard's floor, one stretch: (0, 0) its west end's top; `ends` 1 west, 2 east: where it has broken off
export const yard = (w, seed, ends) => piece(`db:yard:${w}:${seed}:${ends}`, [-18, -26, w + 18, 56], (P) => {
  const b = P.add(poly([[0, 6], [w, 6], ...(ends & 2 ? [[w + 3, 18], [w - 5, 24], [w - 2, 36], [w - 16, 44]] : [[w + 2, 46]]), ...broken(w - (ends & 2 ? 18 : 0), ends & 1 ? 18 : 0, 40, { deep: 8, step: 44, seed, row: 4 }), ...(ends & 1 ? [[16, 44], [2, 34], [6, 22], [-3, 16]] : [[-2, 46]])]), lin(0, 6, 0, 48, [[0, STONE[2]], [0.4, STONE[3]], [1, STONE[5]]]), true, ink(2.6));
  blocks(P, b, 0, 14, w, 50, { seed, row: 15, wide: 46, light: 0.4 });
  flags(P, ends & 1 ? 0 : -2, ends & 2 ? w : w + 2, 0, { seed, h: 14, line: Boolean(ends) });
  if (!ends) P.stroke([[-2, -1], [w + 2, -1]], edge(STONE[1]), 1.6);
  for (let k = 0; k < w / 200; k++) strand(P, 40 + k * 180 + 30 * hash(seed + k), 44, 18 + 30 * hash(seed * 2 + k), seed + k, hash(k + seed) > 0.6 ? CREEP : IVY);
}, O);
export const slabstep = (w, k) => piece(`db:slab:${w}:${k}`, [-w / 2 - 10, -14, w / 2 + 10, 40], (P) => {
  const b = wall(P, [[-w / 2, 4], [w / 2, 4], [w / 2 - 3, 18], [w * 0.28, 25], [w * 0.2, 33], [-w * 0.12, 30], [-w * 0.3, 24], [-w / 2 + 4, 20]], [-w / 2, 4, w / 2, 34], { seed: 101 + k, row: 14, wide: 32 });
  shadeDown(P, b, -w / 2, w / 2, 8, 34, STONE[5], 0.5);
  flags(P, -w / 2, w / 2, 0, { seed: 102 + k, h: 11 });
}, O);

// ---------- the floor ----------
// One stretch of ground, `pts` its top from this stretch's west end; `K` where that end is in the world, so stones fall in
// the same places either side of a join. Paved, as far as anybody remembers.
export const ground = (K, pts, w, top, H, sky, crypt) => piece(`db:ground:${K}:${pts.join(';')}:${w}:${H}`, [-3, top - 18, w + 3, H], (P) => {
  const g = (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1); return pts.at(-1)[1]; };
  const X = []; for (let x = -24; x <= w + 24; x += 6) X.push(x);
  const body = P.add(poly([...X.map((x) => [x, g(x)]), [w + 24, H + 30], [-24, H + 30]]), lin(0, sky, 0, sky + 300, [[0, SOIL[0]], [0.35, SOIL[1]], [1, SOIL[2]]]), false);
  const cells = (size, f) => { for (let i = Math.floor((K - 60) / size); i <= (K + w + 60) / size; i++) f((i + 0.5) * size - K, i); };
  // the courses of an older castle under this one, big stones, lost in the dark as they go down
  for (let r = 0; r < 7; r++) cells(96, (x0, i) => { const n = i * 3.7 + r * 11.3; const q = Math.sin((x0 + K) * 0.0072 + r * 0.9) + 0.6 * hash(n); if (q < 0.5) return; const y = g(x0) + 40 + r * 30; if (y > H + 10) return; const x = x0 - 48 + (r % 2) * 46; const a = 0.34 * (1 - r / 8) * Math.min(1, (q - 0.5) * 2); P.detail(soft(x + 2, y, 88 + 5 * hash(n * 2), 27, 5), rgba(hash(n * 5) > 0.45 ? SOIL[0] : SOIL[3], a), { clip: body }); P.stroke([[x + 7, y + 2], [x + 82, y + 2]], rgba(STONE[3], a * 0.7), 1.5, { clip: body }); });
  // the tops of its doors, that nobody has opened since
  cells(420, (x0, i) => { const n = i * 4.7 + 2; if (hash(n) < 0.35) return; const x = x0 + 160 * (hash(n * 2) - 0.5); const y = g(x) + 96 + 26 * hash(n * 3); const W = 54 + 18 * hash(n * 5); if (y > H + 10) return; P.detail(poly(archPts(x, y + 60, W + 16, 68 + W * 0.3)), rgba(SOIL[0], 0.75), { clip: body }); P.detail(poly(archPts(x, y + 60, W, 60 + W * 0.3)), SOIL[3], { clip: body }); for (let k = 1; k < 8; k++) { const a = Math.PI * (k / 8); const cy = y + 60 - 60 - W * 0.3 + W / 2; P.stroke([[x + Math.cos(a) * W * 0.5, cy - Math.sin(a) * W * 0.5], [x + Math.cos(a) * (W / 2 + 8), cy - Math.sin(a) * (W / 2 + 8)]], rgba(SOIL[3], 0.8), 1.4, { clip: body }); } });
  // its kerb of old paving, worn and sunk, with the green coming through
  const deep = X.map((x) => [x, g(x) + 24 + 5 * Math.sin((x + K) * 0.031) + 3 * Math.sin((x + K) * 0.083 + 1) + 2 * Math.sin((x + K) * 0.19)]);
  const kerb = P.detail(poly([...X.map((x) => [x, g(x) - 1]), ...deep.reverse()]), lin(0, sky, 0, sky + 40, [[0, crypt ? STONE[3] : STONE[2]], [1, crypt ? STONE[4] : STONE[3]]]));
  P.stroke(deep, rgba(SOIL[3], 0.4), 2);
  cells(38, (x0, i) => { const x = x0 + 12 * (hash(i * 2.9) - 0.5); P.stroke([[x, g(x)], [x + 2 * (hash(i) - 0.5), g(x) + 22 + 6 * hash(i * 2)]], rgba(STONE[5], 0.5), 1.4, { clip: kerb }); if (hash(i * 4.1) > 0.5) P.detail(soft(x + 4, g(x + 18) + 4, 26, 16, 4), rgba(hash(i * 5.3) > 0.5 ? STONE[1] : STONE[4], 0.3), { clip: kerb }); });
  P.stroke(X.map((x) => [x, g(x) + 2.2]), crypt ? STONE[1] : STONE[0], 4.4, { clip: kerb });
  P.stroke(X.map((x) => [x, g(x) - 0.4]), edge(crypt ? STONE[2] : STONE[1]), 1.5);
  if (!crypt) cells(66, (x0, i) => { const x = x0 + 34 * (hash(i * 1.9) - 0.5); if (hash(i * 3.3) < 0.34 || x < -2 || x > w + 2) return; const lean = (g(x + 8) - g(x - 8)) / 16; moss(P, x, g(x), 26 + 26 * hash(i), i, IVY, lean); tuft(P, x + 4, g(x + 4), i, IVY, 0.86); if (hash(i * 5.1) > 0.5) tuft(P, x - 9, g(x - 9), i + 40, IVY, 0.6); if (hash(i * 7.7) > 0.62) { const f = hash(i) > 0.5 ? CREEP[0] : '#fff4f4'; for (const [dx, l] of [[9, 9], [13, 6]]) { P.stroke([[x + dx, g(x + dx)], [x + dx + 1, g(x + dx) - l]], IVY[2], 1.1); for (let e = 0; e < 5; e++) { const a = (e / 5) * TAU; P.detail(ell(x + dx + 1 + Math.cos(a) * 1.6, g(x + dx) - l - 1 + Math.sin(a) * 1.6, 1.3, 1.3), f); } P.detail(ell(x + dx + 1, g(x + dx) - l - 1, 1, 1), BRASS[2]); } } });
}, O);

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
  const b = P.add(poly(S), lin(-18, -14, 18, 14, [[0, STONE[0]], [0.35, STONE[1]], [0.7, STONE[2]], [1, STONE[3]]]), true, ink(2.2));
  P.detail(poly(S.map(([x, y]) => [x + 5, y + 6])), rgba(STONE[3], 0.5), { clip: b });
  P.stroke(S.slice(0, 3).map(([x, y]) => [x + 1.6, y + 2]), '#ffffff', 1.8, { clip: b });
  P.stroke(cr([[-5 + k, -8], [-2 + k, -1], [-6 + k, 6]], false, 3), rgba(STONE[4], 0.6), 1.3, { clip: b });
  if (k % 4 === 0) moss(P, -3, -9, 17, k + 3);
}, O);
// the dome's pieces: curved, with a bit of painted night on their inside
export const shard = (k) => piece(`db:shard:${k}`, [-44, -34, 44, 34], (P) => {
  const S = [[[-34, 14], [-30, -6], [-8, -22], [18, -22], [32, -8], [24, 4], [30, 16], [4, 8], [-14, 20]], [[-26, 20], [-32, -4], [-14, -24], [12, -18], [30, -22], [28, 6], [10, 12], [2, 24]], [[-36, 6], [-20, -14], [8, -20], [34, -10], [30, 10], [12, 4], [-6, 12], [-24, 18]]][k % 3];
  const b = P.add(poly(S), lin(-30, -20, 30, 20, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, ink(2.5));
  for (const d of [0, 11, 22]) P.stroke(cr([[-36, 8 - d], [0, -6 - d], [36, 6 - d]], false, 5), rgba(STONE[4], 0.42), 1.8, { clip: b });
  const i = P.detail(poly(cr([[S[0][0] + 5, S[0][1] - 1], [S.at(-1)[0], S.at(-1)[1] - 8], [S.at(-2)[0], S.at(-2)[1] - 2], [S.at(-1)[0] + 4, S.at(-1)[1] + 2]], true, 3)), '#34507c', { clip: b }); P.detail(ell(S.at(-1)[0] + 2, S.at(-1)[1] - 3, 1.6, 1.6), BRASS[1], { clip: i });
  P.stroke(S.slice(1, 5).map(([x, y]) => [x + 1, y + 2.4]), '#ffffff', 2, { clip: b });
}, O);

// ---------- ways up ----------
export const ladder = (l) => piece(`db:ladder:${l}`, [-15, -10, 15, l + 4], (P) => {
  for (const x of [-8.5, 8.5]) { P.stroke([[x, -6], [x, l + 2]], edge(OAK[2]), 5.5); P.stroke([[x, -6], [x, l + 2]], OAK[2], 3.8); P.stroke([[x - 0.8, -6], [x - 0.8, l]], OAK[0], 1.2); }
  for (let y = 8, k = 0; y < l - 4; y += 17, k++) { const t = hash(k * 3.1 + l) > 0.86 ? 1.6 : 0; P.stroke([[-11, y - t], [11, y + t]], edge(k % 5 === 3 ? CLOTH[1] : OAK[1]), 4.9); P.stroke([[-11, y - t], [11, y + t]], k % 5 === 3 ? CLOTH[1] : OAK[1], 3.2); if (k % 5 === 3) for (const x of [-8.5, 8.5]) P.stroke([[x - 3, y - 3], [x + 3, y + 3]], CLOTH[0], 2); }
}, O);
export const ivyrope = (l, red) => piece(`db:ivy:${l}:${red}`, [-16, -6, 16, l + 6], (P) => {
  const C = red ? CREEP : IVY;
  for (const d of [0, 2.4]) { const c = cr(Array.from({ length: Math.ceil(l / 22) + 1 }, (_, i) => [3 * Math.sin(i * 2.4 + d), (i / Math.ceil(l / 22)) * l]), false, 6); P.stroke(c, edge(OAK[3]), 5.3); P.stroke(c, OAK[3], 3.6); P.stroke(c.map(([x, y]) => [x - 0.9, y]), OAK[1], 1.1); }
  for (let y = 6, k = 0; y < l - 4; y += 10, k++) { const d = k % 2 ? 1 : -1; if (hash(k * 1.9 + l) < 0.2) continue; leaf(P, d * 2.5, y, 4.4 + 2 * hash(k + l), d > 0 ? 0.35 + 0.4 * hash(k) : Math.PI - 0.35 - 0.4 * hash(k), hash(k * 3 + l) > 0.45 ? C : [C[1], C[2], C[3], C[4] ?? C[3], C[4] ?? C[3]], 1.5); }
}, O);
export const bellrope = (l) => piece(`db:bellrope:${l}`, [-9, -6, 9, l + 6], (P) => {
  P.stroke([[0, -4], [0, l]], edge(CLOTH[2]), 5.9); P.stroke([[0, -4], [0, l]], CLOTH[2], 4.2);
  for (let y = -2; y < l; y += 6) P.stroke([[-2, y + 3], [2, y]], CLOTH[3], 1.3);
  for (let y = 40; y < l - 10; y += 120) P.add(soft(-5.4, y, 10.8, 30, 4), CREEP[2], true, ink(2));
  P.add(poly(cr([[-4, l - 8], [-6, l + 2], [0, l + 4], [6, l + 2], [4, l - 8]], false, 4)), CREEP[2], true, ink(2));
}, O);

// ---------- doors ----------
export const WAY_UP = 132; // how far over the threshold its name is cut
// an arch of old stone; what's through it is its own piece
export const doorway = () => piece('db:doorway', [-62, -118, 62, 6], (P) => {
  voussoirs(P, 0, 4, 76, 100, 14);
  for (const d of [-1, 1]) { P.add(rect(d * 45 - 11, -8, 22, 13), STONE[1], true, ink(2)); P.add(rect(d * 45 - 10, -66, 20, 7), STONE[1], true, ink(1.8)); }
  P.add(poly([[-9, -114], [9, -114], [6, -95], [-6, -95]]), STONE[0], true, ink(2)); P.detail(ell(0, -105, 4.4, 4.4), STONE[4]); P.detail(ell(1.6, -106, 3.8, 3.8), STONE[0]);
  growth(P, [[-54, -70], [-46, -92], [-20, -112]], { r: 6, seed: 3, thick: 14 }); growth(P, [[38, -104], [52, -86], [54, -50]], { C: CREEP, r: 5.6, seed: 4, thick: 12 });
}, O);
export const through = (to) => piece(`db:through:${to}`, [-42, -102, 42, 6], (P) => {
  const a = P.detail(poly(archPts(0, 4, 78, 102)), to === 'grove' ? lin(0, -100, 0, 0, [[0, '#2c3c80'], [0.6, '#4c80ac'], [1, '#a8e4d8']]) : to === 'shrine' ? lin(0, -100, 0, 0, [[0, '#7c6ca8'], [0.5, '#f0a0a0'], [1, '#ffe0c0']]) : lin(0, -100, 0, 0, [[0, '#ffe4a8'], [0.5, '#f4f0c0'], [1, '#b8d890']]));
  const c = { clip: a };
  if (to === 'grove') { for (const [x, w] of [[-28, 10], [-6, 7], [16, 12], [34, 8]]) { P.detail(rect(x - w / 2, -100, w, 104), '#8cb4dc', c); P.detail(rect(x - w / 2, -100, w * 0.3, 104), '#dcf0fc', c); } for (const [x, y, r] of [[-22, -92, 18], [10, -98, 20], [32, -86, 16]]) for (let k = 0; k < 9; k++) P.detail(ell(x + r * (hash(k + x) - 0.5) * 1.8, y + r * (hash(k * 2 + x) - 0.5), 6, 6), k % 2 ? '#c8f0e4' : '#8cd0d0', c); P.detail(ell(-14, -40, 2.4, 4), '#ffe8a0', c); P.detail(ell(20, -54, 2.4, 4), '#ffe8a0', c); } else if (to === 'shrine') { P.detail(poly([[-44, 6], [-10, -34], [10, -34], [44, 6]]), '#d8b8a8', c); for (let k = 0; k < 5; k++) P.stroke([[-36 + k * 7, 2 - k * 8], [36 - k * 7, 2 - k * 8]], '#a88088', 1.8, c); for (const s of [1, 0.6]) { const y = -34 + (1 - s) * 8; P.stroke([[-20 * s, 0 - (1 - s) * 60], [-20 * s, y - 34 * s]], '#d8503c', 5 * s, c); P.stroke([[20 * s, 0 - (1 - s) * 60], [20 * s, y - 34 * s]], '#d8503c', 5 * s, c); P.stroke(cr([[-28 * s, y - 38 * s], [0, y - 35 * s], [28 * s, y - 38 * s]], false, 4), '#b83c38', 6 * s, c); P.stroke([[-22 * s, y - 24 * s], [22 * s, y - 24 * s]], '#d8503c', 3.6 * s, c); } } else { for (const [y, col] of [[-46, '#a8c878'], [-32, '#8cb464'], [-17, '#70a054'], [-2, '#5c8c4c']]) { P.detail(poly([...cr([[-44, y + 4], [-14, y - 4], [14, y + 3], [44, y - 3]], false, 6), [44, 8], [-44, 8]]), col, c); P.stroke(cr([[-44, y + 6], [-14, y - 2], [14, y + 5], [44, y - 1]], false, 6), rgba('#f0f8b0', 0.7), 2.4, c); } P.detail(ell(18, -78, 11, 11), '#fff8dc', c); for (let k = 0; k < 3; k++) P.stroke(cr([[-20 + k * 8, -50], [-24 + k * 8, -62], [-16 + k * 8, -74]], false, 5), rgba('#ffffff', 0.6), 3, c); }
  P.stroke(archPts(0, 4, 78, 102), rgba(NIGHT, 0.4), 7, c);
}, O);

export const stonePieces = () => [...VINES.flatMap((l) => [vine(l, 0), vine(l, 1)]), grass(0), grass(1), grass(2), bell(), clapper(), memturret(), doorway(), through('grove'), through('shrine'), through('tea'), pillar(330), shade(0), shade(1), ...Array.from({ length: CHUNKS }, (_, k) => chunk(k)), shard(0), shard(1), shard(2)];
void ribbon; void mixHex;
