// What the Moon Guard left about in Twilight Ruins: their orders, their empty armour, their dinner, the beds they made up
// on the tombs, and the statue that keeps its head in its lap. Each piece painted once (paint.js); origins are its foot
// unless it says so.
import { piece, poly, ell, cr, lin, rad, rgba, mixHex, lerp, hash, rect, soft, TAU, O, INK, STONE, ROOM, IVY, CREEP, BLUE, BRASS, STEEL, OAK, CLOTH, MEM, word, wordWidth, slab, growth, tuft, strand, ghostly, leaf } from './paint.js';

const ink = (lw, o = {}) => ({ lw, lc: INK, ...o });
const post = (P, x, y0, y1, w = 7) => { const b = P.add(soft(x - w / 2, y0, w, y1 - y0, 2), lin(x - w / 2, 0, x + w / 2, 0, [[0, OAK[1]], [1, OAK[3]]]), true, ink(2.1)); P.stroke([[x - w * 0.2, y0 + 3], [x - w * 0.2, y1]], rgba(OAK[0], 0.7), 1.3, { clip: b }); };

// ---------- words in stone ----------
// The watch's orders. `lit`: the letters full of moonlight, the crack gone.
export const orders = (lit) => piece(`db:orders:${lit}`, [-68, -124, 68, 6], (P) => {
  if (lit) { word(P, 'HALT!', -3, -82, 19, { lit }); word(P, 'WHO GOES THERE?', -3, -63, 8.6, { lit }); return; }
  for (const d of [-1, 1]) { P.add(poly([[d * 44 - 10, 4], [d * 42 - 9, -54], [d * 42 + 9, -54], [d * 44 + 10, 4]]), lin(d * 44 - 10, 0, d * 44 + 10, 0, [[0, STONE[1]], [1, STONE[3]]]), true, ink(2.3)); P.add(rect(d * 44 - 13, -6, 26, 10), STONE[2], true, ink(2)); }
  slab(P, 0, -82, 122, 60, { seed: 3, cut: 0.9, gap: 1 });
  word(P, 'HALT!', -3, -82, 19);
  word(P, 'WHO GOES THERE?', -3, -63, 8.6);
  tuft(P, -50, 2, 3); tuft(P, 40, 2, 5);
}, O);
// The rota: how many nights it's been. Its number goes on live, a tile to a figure.
export const ROTA_AT = [0, -72];
export const rota = () => piece('db:rota', [-50, -124, 50, 6], (P) => {
  for (const d of [-1, 1]) post(P, d * 33, -112, 4, 7);
  slab(P, 0, -98, 84, 22, { seed: 8, cut: 0.93, gap: 0.7, moss: false });
  word(P, 'ON WATCH:', -2, -93, 10);
  P.add(rect(-38, -86, 76, 26), ROOM[4], true, ink(2));
  slab(P, 0, -52, 80, 15, { seed: 9, cut: 0.07, gap: 0.5, moss: false });
  word(P, 'NIGHTS', 2, -48, 8);
  tuft(P, -34, 2, 2); tuft(P, 33, 2, 7);
}, O);
export const digit = (c) => piece(`db:digit:${c}`, [-9, -12, 9, 12], (P) => { P.add(soft(-7, -10, 14, 20, 2), lin(0, -10, 0, 10, [[0, STONE[0]], [1, STONE[2]]]), true, ink(1.7)); word(P, String(c), 0, 6.6, 13.4); }, O);
export const lightsout = (lit) => piece(`db:lightsout:${lit}`, [-54, -134, 54, 6], (P) => {
  if (lit) { word(P, 'LIGHTS OUT', -3, -100, 10.8, { lit }); word(P, 'AT DAWN', -3, -83, 10.8, { lit }); return; }
  for (const d of [-1, 1]) P.add(poly([[d * 30 - 8, 4], [d * 28 - 7, -72], [d * 28 + 7, -72], [d * 30 + 8, 4]]), lin(d * 30 - 8, 0, d * 30 + 8, 0, [[0, STONE[2]], [1, STONE[4]]]), true, ink(2.2));
  slab(P, 0, -98, 102, 50, { seed: 12, cut: 0.95, gap: 1 });
  word(P, 'LIGHTS OUT', -3, -100, 10.8);
  word(P, 'AT DAWN', -3, -83, 10.8);
  // its candle, on a bracket made from a spoon
  P.stroke(cr([[34, -56], [44, -56], [47, -60]], false, 4), STEEL[2], 2.6); P.add(soft(42, -70, 8, 11, 2), CLOTH[0], true, ink(1.6));
}, O);
export const LIGHTS_WICK = [46, -71];
// their letterbox: a helmet on a post, and the slab over it
export const letterbox = () => piece('db:letterbox', [-40, -100, 40, 6], (P) => {
  post(P, 0, -62, 4, 9);
  const b = P.add(poly(cr([[-19, -34], [-21, -48], [-12, -63], [0, -67], [12, -63], [21, -48], [19, -34]], false, 5)), lin(-21, 0, 21, 0, [[0, STEEL[1]], [0.4, STEEL[2]], [1, STEEL[4]]]), true, ink(2.4));
  P.stroke(cr([[-14, -56], [-8, -62], [0, -64]], false, 4), '#ffffff', 2.4, { clip: b });
  P.detail(soft(-15, -50, 30, 7, 2), ROOM[5]); P.add(rect(-22, -37, 44, 6), BRASS[2], true, ink(2));
  // letters that didn't fit
  for (const [x, r] of [[-7, -0.3], [5, 0.2]]) { const R = (p, q) => [x + p * Math.cos(r) - q * Math.sin(r), -50 + p * Math.sin(r) + q * Math.cos(r)]; P.add(poly([R(-7, -10), R(7, -10), R(7, 1), R(-7, 1)]), CLOTH[0], true, ink(1.5)); P.stroke([R(-7, -10), R(0, -4), R(7, -10)], CLOTH[3], 1.1); P.detail(ell(...R(0, -4), 1.8, 1.8), CREEP[2]); }
  slab(P, 0, -83, 58, 18, { seed: 21, cut: 0.92, gap: 0.6, moss: false }); word(P, 'HOME', -2, -78, 10.6);
  // and the ones that fell out
  for (const [x, r] of [[-20, 0.2], [-13, -0.4], [17, 0.1], [24, -0.2]]) { const R = (p, q) => [x + p * Math.cos(r) - q * Math.sin(r), 0 + p * Math.sin(r) + q * Math.cos(r)]; P.add(poly([R(-7, -5), R(7, -5), R(7, 2), R(-7, 2)]), CLOTH[1], true, ink(1.5)); P.stroke([R(-7, -5), R(0, -1), R(7, -5)], CLOTH[3], 1); }
}, O);
export const letter = () => piece('db:letter', [-9, -7, 9, 7], (P) => { P.add(rect(-7, -5, 14, 10), CLOTH[0], true, ink(1.5)); P.stroke([[-7, -5], [0, 1], [7, -5]], CLOTH[3], 1.2); P.detail(ell(0, 1, 2, 2), CREEP[2]); }, O);
// a door's name, over it: one line, or two if it's long
export const nameLines = (s) => { const w = s.split(' '); if (s.length < 14 || w.length < 2) return [s]; let best = 1; for (let k = 1; k < w.length; k++) if (Math.abs(w.slice(0, k).join(' ').length - w.slice(k).join(' ').length) < Math.abs(w.slice(0, best).join(' ').length - w.slice(best).join(' ').length)) best = k; return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; };
export const nameHalf = (s) => Math.max(...nameLines(s).map((l) => wordWidth(l, 12))) / 2 + 12;
export const wayname = (s) => { const lines = nameLines(s); const w = nameHalf(s); const h = lines.length * 16 + 10; return piece(`db:way:${s}`, [-w - 10, -h / 2 - 8, w + 10, h / 2 + 16], (P) => { slab(P, 0, 0, w * 2, h, { seed: s.length, cut: 0.965, gap: 0.8 }); lines.forEach((l, i) => word(P, l, -1, -h / 2 + 18.5 + i * 16, 12)); }, O); };

// ---------- the empty armour ----------
// (0, 0) between its feet. The helmet (its own origin its chin) and the arm with the spear (its shoulder) go on live.
export const HELM_AT = [0, -37];
export const ARM_AT = [10, -32];
export const armour = (k) => piece(`db:armour:${k}`, [-20, -44, 20, 4], (P) => {
  for (const d of [-1, 1]) { P.add(poly(cr([[d * 2, -16], [d * 10, -16], [d * 9.4, -5], [d * 13, 1], [d * 12, 3], [d * 2, 3], [d * 3, -6]], true, 3)), lin(d * 2, 0, d * 12, 0, d < 0 ? [[0, STEEL[2]], [1, STEEL[1]]] : [[0, STEEL[3]], [1, STEEL[4]]]), true, ink(2)); P.stroke([[d * 3, -8], [d * 9, -8]], STEEL[4], 1.2); }
  // a kilt of the guard's blue, a belt
  const s = P.add(poly([[-11, -21], [11, -21], [13, -11], [8, -9], [4, -11], [0, -8.6], [-4, -11], [-8, -9], [-13, -11]]), lin(-12, 0, 12, 0, [[0, BLUE[1]], [0.5, BLUE[2]], [1, BLUE[4]]]), true, ink(2)); for (const x of [-6, 0, 6]) P.stroke([[x, -21], [x * 1.15, -9]], rgba(BLUE[5], 0.5), 1.2, { clip: s });
  const b = P.add(poly(cr([[-11, -21], [-13, -31], [-10, -37], [0, -38.6], [10, -37], [13, -31], [11, -21], [0, -19.6]], true, 4)), lin(-13, 0, 13, 0, [[0, STEEL[0]], [0.3, STEEL[1]], [0.65, STEEL[2]], [1, STEEL[4]]]), true, ink(2.2));
  P.stroke([[0, -38], [0.6, -20]], rgba(STEEL[4], 0.6), 1.3, { clip: b }); P.detail(ell(-4, -30, 4, 4), BRASS[2], { clip: b }); P.detail(ell(-2.4, -31, 3.4, 3.4), STEEL[1], { clip: b });
  P.stroke([[-12, -20.6], [12, -20.6]], INK, 5); P.stroke([[-11, -20.6], [11, -20.6]], OAK[2], 2.8); P.detail(rect(-2.4, -22.6, 5, 4), BRASS[1]);
  // the arm that hangs
  P.add(poly(cr([[-12, -35], [-17, -31], [-18, -22], [-16, -14], [-12, -14], [-12, -24]], true, 4)), lin(-18, 0, -11, 0, [[0, STEEL[0]], [1, STEEL[3]]]), true, ink(2)); P.stroke([[-18, -23], [-12.4, -23.6]], STEEL[4], 1.3);
  P.detail(ell(0, -38, 6, 2), ROOM[5]);
  if (k % 5 === 2) { growth(P, [[-12, -34], [-4, -28], [4, -32], [12, -24]], { C: CREEP, r: 3.6, seed: 5, thick: 5, gap: 5 }); } if (k % 5 === 1) growth(P, [[-11, -4], [-4, -2], [3, -4]], { r: 4, seed: 2, thick: 5 });
}, O);
export const armourarm = () => piece('db:armourarm', [-14, -60, 18, 42], (P) => {
  P.stroke([[7, -34], [7, 36]], INK, 4.8); P.stroke([[7, -34], [7, 36]], OAK[2], 2.8); P.add(poly([[7, -52], [11, -40], [7, -33], [3, -40]]), STEEL[1], true, ink(1.8));
  P.add(poly(cr([[-1, -4], [4, -2], [7, 6], [8, 13], [4, 14], [0, 8], [-3, 2]], true, 4)), lin(-3, 0, 8, 0, [[0, STEEL[1]], [1, STEEL[4]]]), true, ink(2));
  P.add(ell(6.6, 12.6, 4, 3.8), STEEL[2], true, ink(1.8)); P.add(ell(0.4, -1.6, 5, 5), STEEL[1], true, ink(1.9)); P.detail(ell(-1, -3, 1.8, 1.6), '#ffffff');
}, O);
export const helm = (k) => piece(`db:helm:${k}`, [-20, -38, 20, 8], (P) => {
  const C = [CREEP, BLUE, CREEP, [BRASS[0], BRASS[1], BRASS[2], BRASS[3]], CREEP][k % 5];
  // its plume
  P.add(poly(cr([[-2, -20], [-5, -28], [-14, -31], [-19, -22], [-17, -12], [-12, -16], [-8, -18]], true, 4)), lin(-18, 0, 0, 0, [[0, C[3]], [1, C[1]]]), true, ink(2)); P.stroke(cr([[-4, -24], [-11, -27], [-16, -18]], false, 4), rgba(C[0], 0.7), 1.8);
  const b = P.add(poly(cr([[-10, 2], [-12, -8], [-9, -18], [0, -22], [9, -18], [12.5, -8], [10, 2], [0, 4]], true, 4)), lin(-12, 0, 12, 0, [[0, STEEL[0]], [0.35, STEEL[1]], [0.7, STEEL[2]], [1, STEEL[4]]]), true, ink(2.3));
  P.detail(soft(-5, -10.5, 16, 5, 2), ROOM[5], { clip: b }); P.stroke([[-5, -11.5], [12, -11.5]], STEEL[0], 1.4, { clip: b });
  for (const x of [0, 4, 8]) P.detail(ell(x, -1.6, 1, 1.7), ROOM[5], { clip: b }); P.stroke([[-9, -14], [-6, -18]], '#ffffff', 2.2, { clip: b });
}, O);
// spears, leaning where they were left: (0, 0) the rack's foot; each spear live (its own foot)
export const rack = () => piece('db:rack', [-46, -50, 46, 4], (P) => { for (const d of [-1, 1]) post(P, d * 37, -44, 4, 7); P.add(rect(-43, -38, 86, 7), OAK[2], true, ink(2)); P.stroke([[-42, -36.6], [42, -36.6]], OAK[0], 1.4); P.add(rect(-43, -8, 86, 7), OAK[3], true, ink(2)); }, O);
export const spear = (k) => piece(`db:spear:${k}`, [-8, -78, 14, 4], (P) => { P.stroke([[0, -58], [0, 2]], INK, 4.8); P.stroke([[0, -58], [0, 2]], k % 2 ? OAK[1] : OAK[2], 2.8); P.add(poly([[0, -74], [4.6, -62], [0, -54], [-4.6, -62]]), lin(-5, 0, 5, 0, [[0, STEEL[0]], [1, STEEL[3]]]), true, ink(1.9)); if (k === 2) P.add(poly(cr([[1, -54], [12, -52], [9, -46], [12, -41], [1, -43]], false, 2)), BLUE[2], true, ink(1.7)); }, O);

// ---------- the fountain ----------
export const fountain = () => piece('db:fountain', [-56, -92, 56, 6], (P) => {
  const b = P.add(poly(cr([[-40, 3], [-48, -8], [-50, -22], [50, -22], [48, -8], [40, 3]], false, 4)), lin(-50, 0, 50, 0, [[0, STONE[1]], [0.4, STONE[2]], [1, STONE[4]]]), true, ink(2.5));
  for (let x = -38; x < 46; x += 15) P.stroke(cr([[x, -20], [x * 0.96, -10], [x * 0.86, 2]], false, 3), rgba(STONE[4], 0.6), 1.5, { clip: b });
  P.add(soft(-53, -27, 106, 8, 4), STONE[1], true, ink(2.3)); P.detail(ell(0, -24.6, 47, 2.4), STONE[4]); P.detail(ell(0, -24, 44, 1.8), IVY[4]);
  const s = P.add(poly(cr([[-8, -24], [-6, -38], [-9, -48], [9, -48], [6, -38], [8, -24]], false, 4)), lin(-8, 0, 8, 0, [[0, STONE[1]], [1, STONE[4]]]), true, ink(2.2)); void s;
  P.add(poly(cr([[-8, -46], [-24, -50], [-28, -58], [28, -58], [24, -50], [8, -46]], false, 4)), lin(-28, 0, 28, 0, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, ink(2.3)); P.add(soft(-30, -62, 60, 6, 3), STONE[1], true, ink(2));
  // a moon on top that used to spout
  P.add(ell(0, -75, 12.5, 12.5), STONE[1], true, ink(2.3)); P.detail(ell(0, -75, 12, 12), lin(-12, 0, 12, 0, [[0, STONE[0]], [1, STONE[2]]])); P.detail(ell(5, -78, 10, 10), STONE[3]); P.stroke(cr([[-9, -70], [-6, -66], [0, -64]], false, 4), STONE[4], 1.3);
  growth(P, [[-50, -24], [-40, -22], [-26, -25]], { r: 5, seed: 3, thick: 12 }); growth(P, [[20, -60], [28, -56], [26, -50]], { C: CREEP, r: 4.4, seed: 6, thick: 8 });
  tuft(P, -8, -26, 3); tuft(P, 18, -26, 5); tuft(P, -42, 2, 6); tuft(P, 43, 2, 8);
}, O);

// ---------- the temple's own ----------
export const CENSER_MOUTH = -44;
export const censer = () => piece('db:censer', [-46, -56, 46, 6], (P) => {
  for (const d of [-1, 1]) { P.add(poly(cr([[d * 20, -24], [d * 32, -16], [d * 28, 3], [d * 21, 3], [d * 23, -12], [d * 12, -18]], true, 3)), lin(d * 20, -24, d * 30, 4, [[0, BRASS[2]], [1, BRASS[4]]]), true, ink(2.2)); }
  P.add(poly([[-4, -16], [4, -16], [5, 3], [-5, 3]]), BRASS[4], true, ink(2));
  const b = P.add(poly(cr([[-30, -42], [-33, -28], [-20, -15], [0, -11], [20, -15], [33, -28], [30, -42]], false, 5)), lin(-33, 0, 33, 0, [[0, BRASS[1]], [0.25, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[4]]]), true, ink(2.6));
  for (let k = 0; k < 7; k++) { const x = -27 + k * 9; P.detail(ell(x, -27 + Math.abs(k - 3) * -0.6, 3.4, 3.4), rgba(BRASS[4], 0.8), { clip: b }); P.detail(ell(x + (k - 3) * 0.6, -27.5 + Math.abs(k - 3) * -0.6, 2.8, 2.8), k === 3 ? BRASS[4] : BRASS[0], { clip: b }); }
  P.add(soft(-36, -47, 72, 8, 4), BRASS[1], true, ink(2.3)); P.stroke([[-33, -45], [33, -45]], BRASS[0], 1.8); P.detail(ell(0, -45.4, 29, 2.6), '#fff6d0');
  for (const d of [-1, 1]) { P.stroke(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return [d * 37 + Math.cos(a) * 4.6, -30 + Math.sin(a) * 5.6]; }), INK, 4.4); P.stroke(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return [d * 37 + Math.cos(a) * 4.6, -30 + Math.sin(a) * 5.6]; }), BRASS[2], 2.2); }
}, O);
// a small candle on its way up the light (one of Nim's; they like it here)
export const wisp = (k) => piece(`db:wisp:${k}`, [-8, -14, 8, 12], (P) => { const b = P.add(soft(-4.4, -7, 8.8, 15, 3), lin(-5, 0, 5, 0, [[0, '#ffffff'], [1, '#e8d0c8']]), true, ink(1.7)); P.detail(poly(cr([[-5, -8], [5, -8], [5, -3], [3, 0], [1.5, -3], [-1, -3.4], [-2.6, 1], [-5, -2]], true, 3)), '#ffffff', { clip: b }); P.stroke([[0, -7], [0.4, -11]], INK, 1.5); for (const x of [-1.7, 1.9]) P.stroke(cr(k % 2 ? [[x - 1.1, 2], [x, 1], [x + 1.1, 2]] : [[x - 1.1, 1.4], [x, 2.4], [x + 1.1, 1.4]], false, 3), '#5c3c54', 1); }, O);
// The Caped Candle: a fat candle, a hero's jaw, hands on its hips. Its cape and its flame are live.
export const CAPE_AT = [0, -27];
export const CAPE_WICK = -51;
export const capecandle = () => piece('db:capecandle', [-24, -56, 24, 4], (P) => {
  const b = P.add(poly(cr([[-12, 2], [-12.6, -20], [-11.6, -38], [-8, -44], [8, -44], [11.6, -38], [12.6, -20], [12, 2]], false, 5)), lin(-13, 0, 13, 0, [[0, '#ffffff'], [0.4, CLOTH[0]], [1, CLOTH[2]]]), true, ink(2.3));
  P.detail(poly(cr([[-13, -46], [13, -46], [13, -36], [10, -31], [7, -36], [2, -37], [-2, -33], [-6, -37], [-9, -28], [-13, -33]], true, 3)), '#ffffff', { clip: b });
  // arms of run wax, planted on its hips
  for (const d of [-1, 1]) { const c = cr([[d * 11.6, -22], [d * 20, -17], [d * 18, -9], [d * 11, -9]], false, 5); P.stroke(c, INK, 8); P.stroke(c, d < 0 ? '#ffffff' : CLOTH[1], 4.6); }
  for (const x of [-4.6, 4.8]) { P.detail(ell(x, -24, 1.9, 2.7), INK); P.detail(ell(x + 0.6, -25.2, 0.8, 0.9), '#ffffff'); }
  for (const d of [-1, 1]) P.stroke([[d * 7.6, -30], [d * 2.8, -28.4]], INK, 1.7);
  P.stroke(cr([[-2.6, -18.4], [0.6, -17], [3.6, -18.8]], false, 4), INK, 1.5);
  // a belt, a moon for a buckle
  P.stroke([[-12.6, -8], [12.6, -8]], CREEP[3], 4.4, { clip: b }); P.add(ell(0, -8, 4, 4), BRASS[1], true, ink(1.5)); P.detail(ell(1.4, -9, 3, 3), BRASS[3]);
  P.stroke([[0, -44], [0.4, -51]], INK, 2.2);
}, O);
// the Gargoyle Kids' nest in the gutter, and everything shiny they ever liked; (0, 0) its foot
export const nest = () => piece('db:nest', [-38, -78, 38, 5], (P) => {
  P.stroke([[10, -10], [12, -40]], INK, 5); P.stroke([[10, -10], [12, -40]], OAK[2], 3);
  slab(P, 4, -52, 56, 25, { seed: 31, cut: 0.04, gap: 0.5, moss: false }); word(P, 'OURS!', 5, -46.6, 11);
  // the hoard: a diving lamp's glass, a spoon, coins, a bell, somebody's medal
  P.add(ell(-13, -17, 9, 9), '#bfe8ec', true, ink(2)); P.detail(ell(-15, -20, 3, 2.4), '#ffffff'); P.stroke(cr([[-21, -14], [-13, -8.6], [-5, -14]], false, 4), BRASS[2], 2.4);
  P.stroke([[13, -8], [21, -28]], INK, 4); P.stroke([[13, -8], [21, -28]], STEEL[1], 2.2); P.add(ell(22, -30, 3.6, 5, 0.3), STEEL[1], true, ink(1.6));
  for (const [x, y] of [[-1, -14], [6, -16], [2, -19], [10, -13]]) { P.add(ell(x, y, 4.2, 4.2), BRASS[1], true, ink(1.5)); P.detail(ell(x - 1, y - 1, 1.6, 1.6), BRASS[0]); }
  const b = P.add(poly(cr([[-28, -10], [-24, 1], [-10, 3], [12, 3], [25, 1], [29, -10], [14, -7], [0, -9], [-14, -7]], true, 4)), OAK[3], true, ink(2.3));
  for (let k = 0; k < 22; k++) { const x = -24 + k * 2.3; const y = -8 + 10 * hash(k * 2.3); P.stroke([[x, y], [x + 12 * (hash(k) > 0.5 ? 1 : -1), y + 5 * (hash(k * 3) - 0.5)]], [OAK[1], OAK[2], OAK[4], CLOTH[2]][k % 4], 1.9, { clip: b }); }
}, O);
export const feather = () => piece('db:feather', [-10, -5, 10, 5], (P) => { P.add(poly(cr([[-8, 0], [-3, -3.6], [5, -3], [8.6, 0], [4, 2.6], [-3, 2.4]], true, 3)), '#b8b4c8', true, ink(1.4)); P.stroke([[-9, 0.4], [7, 0]], '#746c8c', 1); }, O);

// ---------- the crypt's beds ----------
// A tomb with a mattress on it. `made`: the bed made (the bell does it). The blanket is live over the sleeper.
export const tomb = (k) => piece(`db:tomb:${k}`, [-58, -56, 58, 6], (P) => {
  const b = P.add(poly([[-44, 3], [-45, -20], [45, -20], [44, 3]]), lin(-45, 0, 45, 0, [[0, STONE[1]], [0.4, STONE[2]], [1, STONE[4]]]), true, ink(2.5));
  for (const x of [-30, -10, 10, 30]) { P.detail(soft(x - 8, -16, 16, 15, 2), rgba(STONE[4], 0.5), { clip: b }); P.detail(ell(x, -8, 4.4, 4.4), STONE[1], { clip: b }); P.detail(ell(x + 1.8, -9, 3.6, 3.6), STONE[4], { clip: b }); }
  P.add(soft(-50, -25, 100, 8, 3), STONE[1], true, ink(2.3)); P.add(rect(-48, -2, 96, 7), STONE[2], true, ink(2.1));
  // its headboard is the headstone
  P.add(poly(cr([[-50, -24], [-51, -44], [-44, -53], [-37, -44], [-38, -24]], false, 5)), lin(-51, 0, -37, 0, [[0, STONE[0]], [1, STONE[3]]]), true, ink(2.2)); P.detail(ell(-44, -42, 3.6, 3.6), STONE[4]); P.detail(ell(-43, -43, 3, 3), STONE[1]);
  P.add(soft(-38, -33, 84, 9, 4), CLOTH[1], true, ink(2.1)); for (let x = -30; x < 44; x += 10) P.stroke([[x, -32], [x, -25]], CREEP[1], 1.6);
  P.add(poly(cr([[-38, -33], [-39, -41], [-28, -43], [-19, -40], [-19, -33]], true, 4)), CLOTH[0], true, ink(2)); P.stroke(cr([[-35, -37], [-28, -39.6], [-22, -37]], false, 4), CLOTH[2], 1.4);
  // what's by the bed: slippers, a book, a water jug
  if (k === 0) for (const x of [32, 41]) { P.add(poly(cr([[x - 5, 3], [x - 5, -2], [x, -3], [x + 5, 0], [x + 5, 3]], true, 3)), CREEP[2], true, ink(1.7)); } else if (k === 1) { P.add(soft(30, -3, 16, 6, 1.6), BLUE[2], true, ink(1.7)); P.stroke([[32, 0], [45, 0]], CLOTH[0], 1.8); } else { P.add(poly(cr([[33, 3], [31, -6], [35, -12], [42, -12], [45, -6], [43, 3]], true, 3)), BRASS[3], true, ink(1.8)); }
}, O);
export const blanket = (k) => piece(`db:blanket:${k}`, [-32, -26, 54, 8], (P) => {
  const C = [BLUE, CREEP, [IVY[0], IVY[1], IVY[2], IVY[3], IVY[4]]][k % 3];
  const b = P.add(poly(cr([[-24, -2], [-22, -12], [-10, -18], [8, -15], [28, -11], [44, -4], [48, 4], [40, 7], [30, 3], [18, 7], [6, 3], [-8, 7], [-20, 3]], true, 4)), lin(0, -18, 0, 8, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, ink(2.2));
  for (const x of [-12, 6, 24, 40]) P.stroke(cr([[x - 4, -20], [x + 2, -6], [x, 8]], false, 4), rgba(C[0], 0.55), 2.2, { clip: b });
  P.stroke(cr([[-24, -6], [0, -9], [26, -4], [50, 1]], false, 5), rgba(C[4], 0.45), 2.2, { clip: b });
  P.add(poly(cr([[-25, -1], [-24, -12], [-17, -17], [-14, -12], [-17, -4], [-18, 3]], true, 4)), CLOTH[0], true, ink(1.9));
}, O);
// whoever's in it: the tips of a moon moth's feelers
export const feeler = () => piece('db:feeler', [-5, -18, 12, 3], (P) => { const c = cr([[0, 1], [1, -7], [5, -13], [8, -15]], false, 5); P.stroke(c, INK, 3.8); P.stroke(c, CLOTH[1], 1.9); for (let k = 5; k < c.length; k += 2) P.stroke([[c[k][0] - 3, c[k][1] - 1], [c[k][0] + 2.4, c[k][1] + 2.4]], CLOTH[1], 1.3); }, O);
export const lamp = () => piece('db:lamp', [-14, -12, 14, 22], (P) => { P.stroke(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return [Math.cos(a) * 4, -6 + Math.sin(a) * 4]; }), INK, 2.6); P.add(poly([[-10, 0], [-4, -5], [4, -5], [10, 0]]), BRASS[3], true, ink(2)); P.add(poly([[-8, 0], [8, 0], [6, 14], [-6, 14]]), rad(0, 8, 12, [[0, '#fffbe0'], [0.5, BRASS[1]], [1, BRASS[2]]]), true, ink(2)); P.stroke([[0, 0], [0, 14]], BRASS[4], 1.4); P.add(rect(-8, 13, 16, 4), BRASS[3], true, ink(1.8)); }, O);
export const chain = (l) => piece(`db:chain:${l}`, [-4, -2, 4, l + 2], (P) => { P.stroke([[0, 0], [0, l]], INK, 3.4); P.stroke([[0, 0], [0, l]], STEEL[3], 1.6, { dash: [3, 2] }); }, O);
export const torch = () => piece('db:torch', [-10, -8, 10, 26], (P) => { P.stroke([[0, 0], [0, 20]], INK, 7); P.stroke([[0, 0], [0, 20]], OAK[2], 4.4); P.add(poly([[-7, -3], [7, -3], [5, 6], [-5, 6]]), STEEL[3], true, ink(1.9)); P.add(rect(-6, 12, 12, 4), STEEL[4], true, ink(1.6)); }, O);

// ---------- dinner ----------
export const TABLE_WICKS = [[-34, -53], [0, -60], [34, -53]];
export const table = () => piece('db:table', [-92, -64, 92, 5], (P) => {
  for (const x of [-64, 64]) P.add(poly(cr([[x - 5, -28], [x - 8, -14], [x - 4, 0], [x - 9, 3], [x + 9, 3], [x + 4, 0], [x + 8, -14], [x + 5, -28]], false, 4)), lin(x - 8, 0, x + 8, 0, [[0, OAK[1]], [1, OAK[4]]]), true, ink(2.2));
  P.add(rect(-84, -34, 168, 7), OAK[1], true, ink(2.3));
  // the cloth, and the stain the captain never owned up to
  const c = P.add(poly([[-60, -36], [60, -36], [60, -18], [48, -15], [36, -19], [24, -15], [12, -19], [0, -15], [-12, -19], [-24, -15], [-36, -19], [-48, -15], [-60, -18]]), lin(-60, 0, 60, 0, [[0, CLOTH[0]], [0.6, CLOTH[1]], [1, CLOTH[2]]]), true, ink(2.1)); P.stroke([[-60, -22], [60, -22]], BLUE[2], 2, { clip: c }); P.detail(ell(29, -29, 8, 4), rgba(CREEP[3], 0.35), { clip: c });
  // the candlestick
  P.stroke([[0, -36], [0, -52]], INK, 5); P.stroke([[0, -36], [0, -52]], BRASS[2], 3); for (const d of [-1, 1]) { const a = cr([[0, -41], [d * 18, -38], [d * 33, -44]], false, 5); P.stroke(a, INK, 5); P.stroke(a, BRASS[2], 2.8); }
  for (const [x, y] of TABLE_WICKS) { P.add(soft(x - 3.4, y + 1, 6.8, 11, 2), CLOTH[0], true, ink(1.7)); P.add(poly(cr([[x - 5, y + 11], [x + 5, y + 11], [x + 3, y + 15], [x - 3, y + 15]], true, 3)), BRASS[1], true, ink(1.7)); }
  // bowls, bread, a tower of plates nobody has washed
  for (const x of [-52, 50]) { P.add(poly(cr([[x - 12, -42], [x - 9, -35], [x + 9, -35], [x + 12, -42]], false, 4)), STEEL[1], true, ink(1.9)); P.detail(ell(x, -41.6, 10.6, 2), CREEP[1]); }
  P.add(poly(cr([[-28, -35], [-31, -41], [-24, -46], [-14, -44], [-11, -36]], true, 4)), '#d8945c', true, ink(1.9)); for (const x of [-25, -20, -15]) P.stroke([[x, -45], [x + 2, -40]], '#ffe0a8', 1.7);
  for (let k = 0; k < 5; k++) P.add(soft(68 + 1.6 * (hash(k) - 0.5) - 8, -38 - k * 3.4, 18, 3.6, 1.8), k % 2 ? CLOTH[1] : BLUE[1], true, ink(1.4));
  P.add(poly(cr([[16, -35], [15, -44], [23, -44], [22, -35]], true, 2)), STEEL[2], true, ink(1.7)); P.stroke(cr([[23, -42], [28, -40], [23, -37]], false, 4), INK, 2.2);
}, O);
export const chair = () => piece('db:chair', [-22, -62, 22, 4], (P) => {
  P.add(poly(cr([[-15, -20], [-17, -46], [-10, -54], [0, -59], [10, -54], [17, -46], [15, -20]], false, 4)), lin(-17, 0, 17, 0, [[0, OAK[1]], [1, OAK[3]]]), true, ink(2.3));
  const c = P.add(poly(cr([[-10, -22], [-11, -44], [0, -50], [11, -44], [10, -22]], false, 4)), lin(-11, 0, 11, 0, [[0, CREEP[2]], [1, CREEP[4]]]), true, ink(1.7)); for (const [x, y] of [[-4, -38], [4, -38], [0, -30]]) P.detail(ell(x, y, 1.4, 1.4), BRASS[1], { clip: c });
  P.add(soft(-17, -23, 34, 7, 3), CREEP[2], true, ink(2)); for (const x of [-13, 13]) P.add(rect(x - 3, -16, 6, 19), OAK[2], true, ink(2)); P.add(ell(0, -59, 4.4, 4.4), BRASS[1], true, ink(1.7));
}, O);

// ---------- the Moon Maiden ----------
// Carved sitting down, three children high. (0, 0) her foot. Her head is its own piece, (0, 0) the cut of its neck: in her
// lap, or where it ought to be.
export const LAP = [2, -60];
export const NECK = [0, -180];
const MARBLE = ['#ffffff', '#f4f0f6', '#dad4e4', '#aea4c2', '#7e7298', '#4a3f60'];
const shade = [[0, MARBLE[0]], [0.3, MARBLE[1]], [0.66, MARBLE[2]], [1, mixHex(MARBLE[3], MARBLE[4], 0.4)]];
const fold = (P, clip, pts, w = 3) => { const c = cr(pts, false, 6); P.stroke(c, rgba(MARBLE[4], 0.42), w, { clip }); P.stroke(c.map(([x, y]) => [x - w * 1.1, y - 0.6]), rgba(MARBLE[0], 0.7), w * 0.6, { clip }); };
export const maiden = () => piece('db:maiden', [-108, -204, 108, 8], (P) => {
  // her seat: a drum of stone with the moon's whole month round it
  const s = P.add(poly([[-90, 4], [-86, -34], [86, -34], [90, 4]]), lin(-90, 0, 90, 0, [[0, STONE[1]], [0.5, STONE[2]], [1, STONE[4]]]), true, ink(2.6));
  for (let k = 0; k < 9; k++) { const x = -72 + k * 18; P.detail(ell(x, -15, 6.6, 6.6), STONE[4], { clip: s }); P.detail(ell(x - 0.8, -15.8, 6, 6), STONE[0], { clip: s }); if (k !== 4) P.detail(ell(x + (k < 4 ? -9 + k * 2 : 1 + (k - 4) * 2), -15.8, 6.2, 6.2), STONE[4], { clip: s }); }
  P.add(soft(-94, -43, 188, 11, 4), STONE[1], true, ink(2.4)); P.add(rect(-96, -4, 192, 9), STONE[2], true, ink(2.2));
  // small round shoulders and a high waist
  const b = P.add(poly(cr([[-9, -178], [-20, -174], [-30, -164], [-33, -144], [-28, -122], [-30, -96], [30, -96], [28, -122], [33, -144], [30, -164], [20, -174], [9, -178]], true, 5)), lin(-34, 0, 34, 0, shade), true, ink(2.7));
  fold(P, b, [[-13, -138], [-15, -122], [-14, -104]], 2.4); fold(P, b, [[11, -138], [14, -122], [14, -104]], 2.4);
  // a big round collar, scalloped, with the moon pinned to it
  const col = P.add(poly(cr([[-7, -176], [-20, -172], [-29, -162], [-25, -153], [-18, -156], [-13, -148], [-6, -152], [0, -145], [6, -152], [13, -148], [18, -156], [25, -153], [29, -162], [20, -172], [7, -176]], true, 4)), lin(-28, 0, 28, 0, [[0, '#ffffff'], [0.5, MARBLE[0]], [1, MARBLE[2]]]), true, ink(2)); void col;
  P.add(ell(0, -154, 6.6, 6.6), BRASS[1], true, ink(1.8)); P.detail(ell(2.4, -155.4, 5.2, 5.2), BRASS[3]); P.detail(ell(-3, -156, 1.6, 2.2), '#ffffff');
  // where her neck stops: a clean break, pale inside
  const n = P.add(poly([[-7, -172], [-7, -182], [-3, -185], [0.6, -181], [4, -184.6], [7, -181], [7, -172], [0, -169]]), lin(-7, 0, 7, 0, shade), true, ink(2.2)); P.detail(poly([[-7, -182], [-3, -185], [0.6, -181], [4, -184.6], [7, -181], [2, -178], [-3, -179]]), '#ffffff', { clip: n });
  // the robe, falling over her knees and spreading on the seat
  const r = P.add(poly(cr([[-32, -112], [-50, -104], [-64, -86], [-70, -62], [-80, -40], [-86, -28], [-70, -25], [-54, -30], [-38, -24], [-20, -29], [0, -24], [20, -29], [38, -24], [54, -30], [70, -25], [86, -28], [80, -40], [70, -62], [64, -86], [50, -104], [32, -112], [0, -106]], true, 5)), lin(-82, 0, 82, 0, shade), true, ink(2.7));
  P.detail(ell(-32, -88, 25, 13), rgba('#ffffff', 0.4), { clip: r }); P.detail(ell(34, -88, 22, 12), rgba(MARBLE[0], 0.35), { clip: r });
  for (const [a, m, z] of [[-46, -60, -70], [-28, -36, -46], [-9, -12, -20], [10, 12, 20], [28, 38, 47], [46, 62, 70]]) fold(P, r, [[a, -78], [m, -52], [z, -27]]);
  // its hem, stitched with little moons
  for (let k = 0; k < 9; k++) { const x = -70 + k * 17.5; P.detail(ell(x, -35 + 2 * (k % 2), 3, 3), rgba(MARBLE[4], 0.7), { clip: r }); P.detail(ell(x + 1.2, -35.8 + 2 * (k % 2), 2.5, 2.5), MARBLE[1], { clip: r }); }
  for (const d of [-1, 1]) P.add(poly(cr([[d * 10, -26], [d * 13, -35], [d * 23, -36], [d * 29, -27]], false, 4)), MARBLE[d < 0 ? 0 : 2], true, ink(2));
  growth(P, [[-70, -66], [-80, -44], [-88, -28]], { r: 5.6, seed: 3, thick: 12 }); growth(P, [[54, -54], [74, -42], [84, -32]], { C: CREEP, r: 5.6, seed: 4, thick: 12 });
  strand(P, 88, -34, 24, 6, CREEP); strand(P, -90, -34, 28, 4);
}, O);
// her arms, drawn over the head they're holding: wide sleeves, small hands under it
export const maidenarms = () => piece('db:maidenarms', [-70, -178, 70, -38], (P) => {
  for (const d of [-1, 1]) {
    const G = d < 0 ? lin(-56, 0, -12, 0, [[0, '#ffffff'], [0.4, MARBLE[0]], [1, MARBLE[1]]]) : lin(12, 0, 56, 0, [[0, MARBLE[1]], [0.5, MARBLE[2]], [1, MARBLE[3]]]);
    // a hand, cupped: the thumb up, the fingers laid under
    const h = P.add(poly(cr([[d * 25, -70], [d * 17, -67], [d * 7, -60], [d * 4, -54], [d * 9, -50], [d * 19, -51], [d * 27, -57]], true, 5)), MARBLE[d < 0 ? 0 : 1], true, ink(2)); for (const k of [0, 1, 2]) P.stroke(cr([[d * (18 - k * 1.4), -60 + k * 2.8], [d * (11 - k), -57.4 + k * 2.6], [d * (6 + k * 1.2), -56 + k * 2.4]], false, 4), rgba(MARBLE[4], 0.6), 1.2, { clip: h });
    P.add(poly(cr([[d * 22, -70], [d * 14, -72], [d * 11, -67], [d * 18, -63]], true, 4)), MARBLE[d < 0 ? 0 : 1], true, ink(1.8));
    // the sleeve: from a puff at the shoulder out to a long pointed cuff on her knee
    const b = P.add(poly(cr([[d * 22, -170], [d * 34, -167], [d * 40, -155], [d * 46, -130], [d * 55, -98], [d * 62, -66], [d * 60, -44], [d * 46, -47], [d * 27, -52], [d * 22, -63], [d * 29, -73], [d * 40, -86], [d * 37, -112], [d * 30, -138], [d * 22, -156]], true, 5)), G, true, ink(2.6));
    P.stroke(cr([[d * 25, -158], [d * 33, -152], [d * 41, -150]], false, 4), rgba(MARBLE[4], 0.5), 2, { clip: b });
    fold(P, b, [[d * 38, -142], [d * 46, -106], [d * 47, -62]], 2.6);
    P.stroke(cr([[d * 21, -62], [d * 30, -55], [d * 46, -50], [d * 61, -47]], false, 5), BRASS[d < 0 ? 1 : 2], 2.6, { clip: b });
  }
}, O);
// Her head: a round face, a fringe cut in five soft locks, long hair in two tails over her shoulders, the moon for a crown.
// `awake` 0 asleep, 1 eyes open.
export const maidenhead = (awake) => piece(`db:maidenhead:${awake}`, [-58, -92, 58, 40], (P) => {
  const HL = lin(-40, 0, 40, 0, [[0, mixHex(MARBLE[1], MARBLE[2], 0.4)], [0.45, mixHex(MARBLE[2], MARBLE[3], 0.35)], [1, mixHex(MARBLE[3], MARBLE[4], 0.5)]]);
  const strandline = (pts, d, clip, w = 1.7) => { const c = cr(pts, false, 6); P.stroke(c, rgba(d < 0 ? MARBLE[3] : MARBLE[5], 0.55), w, { clip }); };
  // the back of her hair
  const back = P.add(poly(cr([[0, -78], [-20, -75], [-34, -62], [-39, -44], [-37, -26], [-30, -14], [-18, -8], [18, -8], [30, -14], [37, -26], [39, -44], [34, -62], [20, -75]], true, 5)), HL, true, ink(2.6)); void back;
  P.add(poly([[-6.6, 3], [-6.4, -10], [6.4, -10], [6.6, 3], [3, 1], [0, 4.6], [-3, 1.4]]), lin(-7, 0, 7, 0, [[0, MARBLE[1]], [1, MARBLE[3]]]), true, ink(2));
  const f = P.add(poly(cr([[0, -5], [-10, -7], [-21, -14], [-27, -26], [-27, -40], [-19, -53], [0, -59], [19, -53], [27, -40], [27, -26], [21, -14], [10, -7]], true, 5)), lin(-26, -50, 26, -10, [[0, '#ffffff'], [0.55, MARBLE[0]], [1, MARBLE[1]]]), true, ink(2.3));
  P.detail(poly(cr([[28, -44], [30, -20], [12, -4], [4, -5], [17, -14], [22, -28]], true, 4)), rgba(MARBLE[3], 0.28), { clip: f, blur: 2 });
  P.detail(poly(cr([[-28, -52], [0, -60], [28, -52], [24, -38], [12, -41], [0, -38], [-12, -41], [-24, -38]], true, 4)), rgba(MARBLE[4], 0.3), { clip: f, blur: 1.4 });
  // her face
  for (const d of [-1, 1]) {
    const x = d * 12;
    P.stroke(cr([[x - 3.6, -38.4 - (d > 0 ? 0 : -0.4)], [x, -39.6], [x + 3.6, -38.4 - (d > 0 ? -0.4 : 0)]], false, 4), rgba(MARBLE[5], 0.65), 1.5);
    if (awake) {
      const e = P.detail(ell(x, -25.5, 5.4, 7.4), '#ffffff');
      P.detail(ell(x, -24.6, 4.7, 6.6), lin(0, -32, 0, -18, [[0, BLUE[4]], [0.5, BLUE[2]], [1, MEM[1]]]), { clip: e }); P.detail(ell(x, -24.6, 2, 3), BLUE[5], { clip: e });
      P.detail(ell(x - 1.7, -28.4, 1.9, 2.3), '#ffffff', { clip: e }); P.detail(ell(x + 1.9, -21.4, 1.1, 1.3), '#ffffff', { clip: e });
      const l = cr([[x - 6.2, -26], [x - 4, -31.6], [x, -33.6], [x + 4, -31.6], [x + 6.2, -26]], false, 5); P.stroke(l, INK, 2.5); P.stroke([[x + d * 5.6, -28.4], [x + d * 8.6, -30.6]], INK, 1.9);
    } else {
      const c = cr([[x - 6.4, -26.4], [x - 3.2, -22.6], [x + 3.2, -22.6], [x + 6.4, -26.4]], false, 5); P.stroke(c, INK, 2.4);
      for (const k of [0, 1, 2]) { const q = d < 0 ? [[-6.2, -26], [-4.6, -23.4], [-1.6, -22.2]][k] : [[6.2, -26], [4.6, -23.4], [1.6, -22.2]][k]; P.stroke([[x + q[0], q[1]], [x + q[0] + d * (2.8 - k * 0.9), q[1] + 2 + k * 0.5]], INK, 1.6); }
    }
    P.detail(ell(d * 18.4, -18, 4.8, 3), rgba('#d890b8', awake ? 0.5 : 0.28), { clip: f, blur: 0.8 });
  }
  P.detail(ell(0.3, -19.4, 1.1, 0.8), rgba(MARBLE[5], 0.65));
  P.stroke(cr(awake ? [[-3.6, -14.6], [0, -12], [3.6, -14.6]] : [[-2.8, -14], [0, -12.6], [2.8, -14]], false, 4), '#8c4456', 1.7);
  // the fringe: five locks, each to its own soft point, and one long lock down either side of her face
  const locks = [
    [[[-22, -60], [-34, -50], [-37, -34], [-33, -18], [-27, -9], [-27, -24], [-25, -38]], -1], [[[22, -60], [34, -50], [37, -34], [33, -18], [27, -9], [27, -24], [25, -38]], 1],
    [[[-8, -72], [-27, -62], [-30, -46], [-25, -33], [-19, -44], [-8, -54]], -1], [[[8, -72], [27, -62], [30, -46], [25, -33], [19, -44], [8, -54]], 1],
    [[[0, -72], [-16, -62], [-17, -48], [-11, -35], [-5, -46], [2, -56]], -1], [[[2, -72], [16, -62], [18, -48], [12, -36], [6, -46], [0, -56]], 1], [[[-6, -72], [-7, -54], [-2, -42], [1.6, -34], [5, -44], [7, -56], [6, -72]], 0],
  ];
  for (const [l, d] of locks) { const h = P.add(poly(cr([...l], true, 4)), HL, false); P.stroke(cr(l.slice(Math.abs(d) ? 1 : 1, -1), false, 4), rgba(INK, 0.5), 1.4); strandline(l.slice(1, 4).map(([x, y]) => [x * 0.9, y + 2]), d || -1, h, 1.2); }
  // light over the top of her head
  P.detail(poly(cr([[0, -78], [-20, -75], [-31, -64], [-18, -70], [0, -73], [18, -70], [31, -64], [20, -75]], true, 4)), HL);
  P.stroke(cr([[-27, -62], [-20, -68], [-8, -71.6]], false, 4), '#ffffff', 2.6);
  // a crack down one cheek, from when it came off
  P.stroke([[25, -36], [19, -32], [20.5, -27], [16, -22.6]], rgba(MARBLE[4], awake ? 0 : 0.75), 1.4, { clip: f });
  // her crown: the moon on its back, a star in it
  P.add(poly(cr([[-19, -87], [-17, -76], [-8, -69], [0, -67.4], [8, -69], [17, -76], [19, -87], [13, -79], [0, -75], [-13, -79]], true, 3)), lin(-19, 0, 19, 0, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, ink(2.2));
  P.add(poly(Array.from({ length: 10 }, (_, k) => { const q = (k / 10) * TAU; const l = k % 2 ? 3 : 6.4; return [Math.sin(q) * l, -83 - Math.cos(q) * l]; })), BRASS[0], true, ink(1.9));
  if (!awake) { leaf(P, -31, -62, 5.4, 2.4, IVY); leaf(P, -35, -54, 4.6, 1.9, IVY); }
}, O);
// her two tails, over her shoulders or over her sleeves
export const maidentails = () => piece('db:maidentails', [-58, -30, 58, 40], (P) => {
  const strandline = (pts, d, clip, w = 1.7) => P.stroke(cr(pts, false, 6), rgba(d < 0 ? MARBLE[3] : MARBLE[5], 0.5), w, { clip });
  for (const d of [-1, 1]) {
    const t = P.add(poly(cr([[d * 28, -20], [d * 36, -18], [d * 41, -8], [d * 41, 4], [d * 38, 14], [d * 40, 24], [d * 48, 30], [d * 56, 28], [d * 50, 36], [d * 40, 37], [d * 32, 30], [d * 29, 18], [d * 31, 6], [d * 30, -6]], true, 5)), d < 0 ? MARBLE[1] : MARBLE[3], true, ink(2.4));
    strandline([[d * 33, -14], [d * 35.6, 0], [d * 33.4, 14], [d * 36, 26], [d * 46, 33]], d, t); P.stroke(cr([[d * 36.6, -14], [d * 39, -2], [d * 36.6, 11]], false, 5), rgba(MARBLE[0], d < 0 ? 0.8 : 0.35), 2.2, { clip: t });
    const z = P.add(soft(d * 32.5 - 7, -14, 14, 7, 3), BRASS[d < 0 ? 1 : 2], true, ink(1.8)); P.stroke([[d * 32.5 - 5, -12], [d * 32.5 + 4, -12]], '#ffffff', 1.3, { clip: z });
  }
}, O);
export const HALO = -226;
export const memmaiden = () => piece('db:mem:maiden', [-72, -300, 72, -150], (P) => { ghostly(P, [Array.from({ length: 32 }, (_, k) => { const a = (k / 32) * TAU; return [Math.cos(a) * 56, HALO + Math.sin(a) * 56]; })], { fill: 0.1, w: 1.6 }); for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; const r = k % 2 ? 64 : 69; P.stroke([[Math.cos(a) * 59, HALO + Math.sin(a) * 59], [Math.cos(a) * r, HALO + Math.sin(a) * r]], rgba(MEM[1], 0.85), 1.7); } }, O);

export const thingPieces = () => [
  ...[false, true].flatMap((k) => [orders(k), lightsout(k)]), rota(), ...[...'0123456789'].map((c) => digit(c)), letterbox(), letter(), ...[0, 1, 2, 3, 4].flatMap((k) => [armour(k), helm(k), spear(k)]), armourarm(), rack(), fountain(), censer(), wisp(0), wisp(1),
  capecandle(), nest(), feather(), ...[0, 1, 2].flatMap((k) => [tomb(k), blanket(k)]), feeler(), lamp(), torch(), table(), chair(), maiden(), maidenarms(), maidenhead(0), maidenhead(1), maidentails(), memmaiden(),
];
void lerp;
