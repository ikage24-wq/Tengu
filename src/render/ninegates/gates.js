// The gates on the Fox Shrine Path, each paid for out of somebody's purse, and each its own: the grand one at the foot, the
// bank's with its gold, the kittens' out of sticks, the one the maple grew, the one that stands in the stream, the great one,
// the nine that are all called SEVEN, the old stone one, the one before the shrine that nobody's painted in years; and the
// tenth, which isn't a gate. Each is painted from its top down (`h` to its foot), its ledge level with y 0.
import { TAU, piece, poly, ell, cr, ribbon, lin, rgba, mixHex, hash, rect, soft, O, INK, VERM, CAP, GOLD, PAPER, MOSS, STONE, MAPLE, BARK, STRAW, FUR, word, lacquer, rope, tassel, shide, moss, momiji, foliage } from './paint.js';
import { PLAQUE } from './layout.js';

// its number, brushed on paper in a lacquer frame; `lit`: the paper glowing
function plaque(P, n, y, { frame = CAP, gold = true, old = false, tilt = 0 } = {}) {
  const [w, h] = PLAQUE;
  const R = (x, b) => { const [dx, dy] = [x, b - y - h / 2]; return [dx * Math.cos(tilt) - dy * Math.sin(tilt), y + h / 2 + dx * Math.sin(tilt) + dy * Math.cos(tilt)]; };
  const box = (d) => poly([R(-w / 2 + d, y + d), R(w / 2 - d, y + d), R(w / 2 - d - 1, y + h - d), R(-w / 2 + d + 1, y + h - d)]);
  P.add(box(0), lin(0, y, 0, y + h, [[0, frame[1]], [1, frame[3]]]), true, { lw: 2.2, lc: INK });
  if (gold) P.stroke([R(-w / 2 + 2, y + 2), R(w / 2 - 2, y + 2), R(w / 2 - 3, y + h - 2), R(-w / 2 + 3, y + h - 2), R(-w / 2 + 2, y + 2)], GOLD[2], 1.4);
  const p = box(5);
  P.detail(p, old ? lin(0, y, 0, y + h, [[0, PAPER[2]], [1, PAPER[3]]]) : lin(0, y, 0, y + h, [[0, PAPER[0]], [1, PAPER[2]]]));
  if (old) for (let k = 0; k < 5; k++) P.detail(ell(...R(-8 + 16 * hash(k + n), y + 9 + 26 * hash(k * 3 + n)), 2.4, 1.8), rgba(PAPER[4], 0.3), { clip: p });
  word(P, String(n), 0, y + h - 10, n > 9 ? 18 : 24, { seed: n * 3, w: 0.21, clip: p });
}
// the top beam: level for `w`, its ends swept up past that
function cap(P, w, t, { C = VERM, top = CAP, worn = 0, seed = 1, over = 16, lift = 9 } = {}) {
  const x = w / 2;
  const up = [[-x - over, -lift], [-x - over * 0.3, -2], [-x + 14, 0], [x - 14, 0], [x + over * 0.3, -2], [x + over, -lift]];
  const low = [[x + over - 5, t - lift * 0.9], [x - 6, t], [-x + 6, t], [-x - over + 5, t - lift * 0.9]];
  // (the lower beam first, then the black one that keeps the rain off it)
  const b = poly([[-x + 4, t - 3], [x - 4, t - 3], [x - 7, t + t * 0.62], [-x + 7, t + t * 0.62]]);
  lacquer(P, b, [-x, t - 3, x, t * 1.62], { C, across: true, seed, worn });
  const line = [...cr(up, false, 5), ...cr(low, false, 5)];
  const a = P.add(poly(line), lin(0, -lift, 0, t, [[0, top[1]], [0.5, top[2]], [1, top[3]]]), true, { lw: 2.4 });
  P.stroke(cr(up, false, 5).map(([q, y]) => [q, y + 1.7]), rgba(top[0], 0.95), 2.2, { clip: a });
  P.stroke(cr(low, false, 5).map(([q, y]) => [q, y - 2]), rgba(C[2], 0.9), 2.4, { clip: a });
  return a;
}
function post(P, x, y0, h, w, { C = VERM, base = CAP, seed = 1, worn = 0, lean = 3, foot = true } = {}) {
  const s = Math.sign(x) * lean;
  const leg = poly([[x - w / 2, y0], [x + w / 2, y0], [x + w / 2 + s + 1, h + 3], [x - w / 2 + s - 1, h + 3]]);
  lacquer(P, leg, [x - w / 2 + Math.min(0, s), y0, x + w / 2 + Math.max(0, s), h], { C, seed, worn });
  if (base) {
    const b = poly([[x - w / 2 + s * 0.8 - 2, h - w * 1.15], [x + w / 2 + s * 0.8 + 2, h - w * 1.15], [x + w / 2 + s + 2.6, h + 3], [x - w / 2 + s - 2.6, h + 3]]);
    P.add(b, lin(x - w / 2, 0, x + w / 2, 0, [[0, base[2]], [0.25, base[0]], [0.5, base[2]], [1, base[4]]]), true, { lw: 2.2 });
    P.stroke([[x - w / 2 + s - 1, h - w * 1.15 + 2.5], [x + w / 2 + s + 1, h - w * 1.15 + 2.5]], rgba(base[0], 0.8), 1.4, { clip: b });
  }
  if (foot) P.add(soft(x + s - w * 0.86, h - 6, w * 1.72, 12, 3.5), lin(0, h - 6, 0, h + 4, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 2 });
}
const tie = (P, x0, x1, y, t, C, seed, worn) => lacquer(P, poly([[x0, y], [x1, y], [x1 - 2, y + t], [x0 + 2, y + t]]), [x0, y, x1, y + t], { C, across: true, seed, worn });
const wedge = (P, x, y, w, t, C) => P.add(poly([[x - w / 2 - 5, y - 3], [x - w / 2 - 1, y - 5], [x - w / 2, y + t + 3], [x - w / 2 - 5, y + t + 1]]), C[3], true, { lw: 1.6 });

export const FLAME_AT = (g) => g.board + PLAQUE[1] + 13; // where its flame sits, under its number
const THICK = { 1: 17, 2: 15, 5: 15, 6: 32, 8: 20, 9: 14 };
export const CORD = (g) => (g.n === 6 ? { y: 66, sag: 26, w: 22 } : g.n === 1 ? { y: 62, sag: 13, w: 11 } : null);
// where paper streamers hang off a gate's rope
export const STREAMERS = (g) => { const c = CORD(g); if (!c) return []; const n = g.n === 6 ? 6 : 4; return Array.from({ length: n }, (_, k) => { const u = (k + 0.5) / n * 2 - 1; return [u * g.leg * 0.86, c.y + c.sag * (1 - u * u) + c.w * 0.4, g.n === 6 ? 1.3 : 0.8]; }).filter(([x]) => Math.abs(x) > PLAQUE[0] / 2 + 5 || g.n === 6); };

export const gate = (g) => piece(`shrine:gate${g.n}:${g.h}:${g.w}`, [-Math.max(g.w / 2, g.leg) - 34, -20, Math.max(g.w / 2, g.leg) + 34, g.h + 8], (P) => {
  const { n, h, w, leg } = g;
  const t = THICK[n] ?? 12;
  if (n === 8) {
    // the oldest: stone, mossy, one leg cracked through and roped up again
    const C = ['#f0ecd8', ...STONE.slice(1)];
    for (const s of [-1, 1]) post(P, s * leg, t, h, 23, { C: [C[0], C[1], C[2], C[3], C[4], C[5]], base: null, seed: 4 + s, lean: 5 });
    tie(P, -leg - 22, leg + 22, 46, 14, STONE, 3, 0);
    cap(P, w, t, { C: STONE, top: [STONE[0], STONE[1], STONE[2], STONE[3], STONE[4], STONE[5]], seed: 5, lift: 6 });
    P.stroke(cr([[leg - 14, 150], [leg - 2, 158], [leg + 2, 154], [leg + 14, 166]], false, 4), STONE[5], 2.2);
    for (const y of [146, 154, 162]) P.add(poly(ribbon([[leg - 14, y], [leg, y + 4], [leg + 15, y + 1]], () => 5.6, { n: 4 })), STRAW[2], true, { lw: 1.6 });
    for (const [x, y, q] of [[-leg, 108, 5], [-leg - 2, 196, 6], [leg, 206, 4.5]]) moss(P, [[x - 10, y], [x - 4, y + 5], [x + 6, y + 3]], { r: q, seed: x });
    moss(P, [[-w / 2 - 6, 1], [-w / 2 + 40, 3], [-w / 2 + 74, 1]], { r: 5, seed: 8 });
    moss(P, [[w / 2 - 50, 2], [w / 2 - 20, 4], [w / 2 + 6, 0]], { r: 4.6, seed: 12 });
    plaque(P, n, g.board, { frame: ['#f0ecd8', STONE[2], STONE[2], STONE[3], STONE[4]], gold: false, old: true });
    return;
  }
  const C = n === 9 ? ['#f6d8bc', '#e0a088', '#cc7a68', '#a45c58', '#744048', '#4c2c38'] : VERM;
  const worn = n === 9 ? 13 : n === 5 ? 3 : 0;
  const fat = n === 6 ? 34 : n === 1 ? 19 : 16;
  if (n === 5) {
    // in the stream, so each leg has two small ones to hold on to it
    for (const s of [-1, 1]) for (const d of [-1, 1]) { const x = s * leg + d * 19; post(P, x, h - 82, h, 8, { C, seed: 21 + x, foot: false, lean: 0 }); }
    for (const s of [-1, 1]) for (const y of [h - 66, h - 34]) tie(P, s * leg - 27, s * leg + 27, y, 7, C, y, 1);
  }
  for (const s of [-1, 1]) post(P, s * leg, t, h, fat, { C, seed: n * 5 + s, worn: Math.ceil(worn / 2), lean: n === 6 ? 7 : 3, foot: n !== 5 });
  const ty = n === 6 ? 92 : 50;
  tie(P, -leg - fat - 7, leg + fat + 7, ty, n === 6 ? 24 : 12, C, n * 3, worn);
  for (const s of [-1, 1]) wedge(P, s * leg, ty, fat, n === 6 ? 24 : 12, C);
  cap(P, w, t, { C, worn, seed: n * 7, lift: n === 6 ? 13 : 9, over: n === 6 ? 24 : 16 });
  if (n === 6) {
    // gold shoes on every beam end; its number hangs on two cords, where you can read it
    for (const s of [-1, 1]) for (const [x, y, q, r] of [[s * (leg + fat + 2), ty, 12, 24]]) P.add(rect(x - q / 2, y - 1, q, r + 2), lin(0, y, 0, y + r, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 2 });
    for (const s of [-1, 1]) P.stroke([[s * 12, ty + 22], [s * 12, g.board + 2]], STRAW[4], 3), P.stroke([[s * 12, ty + 22], [s * 12, g.board + 2]], STRAW[2], 1.5);
  }
  if (n === 2) {
    // the bank's: gold on every corner, and a leaf for its crest
    for (const s of [-1, 1]) {
      P.add(rect(s * (leg + fat + 2) - 5, ty - 1, 10, 14), lin(0, ty, 0, ty + 14, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 2 });
      for (const y of [t + 34, h - 40]) { const b = P.add(rect(s * leg + (s * 3 * y) / h - fat / 2 - 1.6, y, fat + 3.2, 7), lin(-8 + s * leg, 0, 8 + s * leg, 0, [[0, GOLD[2]], [0.3, GOLD[0]], [1, GOLD[3]]]), true, { lw: 1.8 }); P.stroke([[s * leg - 8, y + 5.4], [s * leg + 8, y + 5.4]], rgba(GOLD[4], 0.5), 1.2, { clip: b }); }
      const c = [s * 54, t + 24];
      P.add(ell(...c, 10, 10), lin(0, c[1] - 10, 0, c[1] + 10, [[0, GOLD[0]], [0.5, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1.9 });
      P.detail(momiji(c[0], c[1] + 1, 7.4), VERM[3]);
    }
  }
  if (CORD(g)) {
    const c = CORD(g);
    rope(P, [[-leg, c.y - 4], [-leg * 0.5, c.y + c.sag * 0.72], [0, c.y + c.sag], [leg * 0.5, c.y + c.sag * 0.72], [leg, c.y - 4]], (u) => c.w * (0.62 + 0.5 * Math.sin(Math.PI * u)), { lay: c.w * 0.5 });
    for (const u of n === 6 ? [-0.62, -0.2, 0.2, 0.62] : [-0.7, 0.7]) tassel(P, u * leg, c.y + c.sag * (1 - u * u) + c.w * 0.36, n === 6 ? 1.7 : 0.9);
    for (const s of [-1, 1]) P.add(soft(s * leg - fat / 2 - 2.6, c.y - 12, fat + 5.2, c.w + 4, 4), lin(0, c.y - 12, 0, c.y + c.w, [[0, STRAW[1]], [1, STRAW[3]]]), true, { lw: 2 });
  }
  if (n === 5) {
    // the water's marked it
    for (const s of [-1, 1]) { P.detail(rect(s * leg - 13, h - 26, 28, 30), rgba(MOSS[4], 0.55)); moss(P, [[s * leg - 11, h - 25], [s * leg, h - 29], [s * leg + 12, h - 24]], { r: 3.6, seed: s + 5 }); }
    moss(P, [[w / 2 - 62, 2], [w / 2 - 30, 5], [w / 2 - 4, 2]], { r: 5, seed: 3 });
    moss(P, [[-w / 2 + 12, 2], [-w / 2 + 40, 4]], { r: 4, seed: 9 });
  }
  if (n === 9) {
    // nobody's swept it: webs in the corners, ivy up one leg
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) P.stroke(cr([[s * (leg - 9), t + 12 + k * 7], [s * (leg - 9 - k * 4), t + 13 + k * 4], [s * (leg - 12 - k * 8), t + 11]], false, 4), rgba('#ffffff', 0.7), 0.9);
    const vine = [[-leg - 8, h], [-leg + 7, h - 34], [-leg - 8, h - 62], [-leg + 4, h - 88]];
    P.stroke(cr(vine, false, 6), MOSS[5], 2.6);
    cr(vine, false, 6).forEach(([x, y], k) => { if (k % 2) P.add(momiji(x + (k % 4 ? 5 : -5), y, 6, k), MAPLE[k % 3 + 1], true, { lw: 1.4 }); });
  }
  plaque(P, n, g.board, { frame: n === 9 ? ['#b8a090', '#94786c', '#705a54', '#54403f', '#382c30'] : CAP, gold: n !== 9, old: n === 9 || n === 5, tilt: n === 9 ? 0.09 : 0 });
}, O);

// gate THREE: the kittens made it. Sticks, string, and every bell they could find
export const sticks = (g) => piece(`shrine:gate3:${g.h}`, [-58, -16, 58, g.h + 6], (P) => {
  const { h } = g;
  const leg = g.leg;
  const bough = (pts, w, s) => { const b = P.add(poly(ribbon(pts, w, { n: 6 })), lin(0, -8, 0, h, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 2.1 }); P.stroke(cr(pts, false, 6).map(([x, y]) => [x - 1.2, y - 1.4]), rgba(BARK[0], 0.8), 1.4, { clip: b }); for (let k = 0; k < 3; k++) { const q = cr(pts, false, 6)[Math.floor((0.2 + 0.25 * k + 0.1 * hash(s + k)) * pts.length * 6) % (pts.length * 6 - 6)]; if (q) P.detail(ell(q[0], q[1], 1.6, 1.1), BARK[4], { clip: b }); } };
  bough([[-leg - 3, h + 3], [-leg + 2, h * 0.5], [-leg + 3, 4]], () => 8.4, 1);
  bough([[leg + 2, h + 3], [leg - 3, h * 0.6], [leg + 1, 2]], () => 7.6, 5);
  bough([[-leg - 12, 26], [0, 23], [leg + 12, 28]], () => 6, 9);
  bough([[-leg - 19, -2], [-8, 6], [leg + 17, -7]], () => 8, 14);
  // (one's still got its leaves on)
  for (const [x, y, a, k] of [[leg + 17, -9, 0.7, 1], [leg + 10, -10, -0.4, 2], [-leg - 20, -5, -0.8, 1]]) P.add(momiji(x, y, 7.4, a), MAPLE[k], true, { lw: 1.6 });
  for (const s of [-1, 1]) for (const [x, y] of [[s * leg, 1], [s * leg + 1, 26]]) { for (const d of [-3, 0, 3]) P.stroke([[x - 6, y - 4 + d], [x + 6, y + 4 + d]], INK, 3.4); for (const d of [-3, 0, 3]) P.stroke([[x - 6, y - 4 + d], [x + 6, y + 4 + d]], d ? VERM[2] : PAPER[1], 1.9); }
  // its number, on the lid of somebody's lunch box
  const b = P.add(soft(-13, g.board - 1, 26, 27, 5), lin(0, 10, 0, 40, [[0, PAPER[1]], [1, PAPER[3]]]), true, { lw: 2 });
  P.stroke([[0, 3], [0, g.board]], INK, 1.6);
  word(P, '3', 0, g.board + 21, 17, { seed: 9, w: 0.23, clip: b });
}, O);
export const STICK_BELLS = [[-21, 31], [22, 33], [13, 31]];
export const bell = () => piece('shrine:bell', [-7, -5, 7, 13], (P) => {
  P.stroke([[0, -4], [0, 2]], VERM[3], 2);
  const b = P.add(ell(0, 6, 5.4, 5.4), lin(-4, 1, 4, 11, [[0, GOLD[0]], [0.45, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1.8 });
  P.stroke([[-5, 6.6], [5, 6.6]], GOLD[4], 1.2, { clip: b });
  P.detail(ell(0, 8.8, 1.3, 1), INK);
  P.detail(ell(-1.8, 3.8, 1.3, 0.9), '#ffffff');
}, O);

// gate FOUR: nobody built it. The maple liked the look of the others
export const grown = (g) => piece(`shrine:gate4:${g.h}`, [-62, -22, 62, g.h + 8], (P) => {
  const { h, leg } = g;
  const limb = (pts, w) => { const b = P.add(poly(ribbon(pts, w, { n: 7 })), lin(0, 0, 0, h, [[0, BARK[1]], [1, BARK[2]]]), true, { lw: 2.2 }); const l = cr(pts, false, 7); P.stroke(l.map(([x, y]) => [x - 1.6, y - 1]), rgba(BARK[0], 0.75), 1.6, { clip: b }); P.stroke(l.map(([x, y]) => [x + 2, y + 1.4]), rgba(BARK[4], 0.5), 1.6, { clip: b }); };
  limb([[-leg - 6, h + 4], [-leg + 3, h * 0.66], [-leg - 4, h * 0.32], [-leg + 6, 8]], (u) => 12 - 3 * u);
  limb([[leg + 6, h + 4], [leg - 3, h * 0.6], [leg + 5, h * 0.3], [leg - 5, 8]], (u) => 12 - 3 * u);
  limb([[-leg - 20, -8], [-leg, 5], [0, 8], [leg, 5], [leg + 20, -9]], (u) => 5 + 5 * Math.sin(Math.PI * u));
  limb([[-leg - 11, 32], [0, 35], [leg + 11, 31]], (u) => 3.4 + 2.4 * Math.sin(Math.PI * u));
  for (const [x, y, r, k] of [[-leg - 18, -9, 13, 1], [-leg - 4, -6, 12, 4], [leg + 18, -10, 13, 7], [leg + 4, -5, 12, 9], [-14, 1, 9, 12], [16, 1, 9, 15]]) {
    const c = P.add(poly(cr(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; const q = r * (0.86 + 0.26 * hash(k + i)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.74]; }), true, 4)), lin(0, y - r, 0, y + r, [[0, MAPLE[1]], [1, MAPLE[3]]]), true, { lw: 2 });
    foliage(P, c, x - r, y - r * 0.8, x + r, y + r * 0.8, { seed: k, r: 4.4, n: 9 });
  }
  for (const s of [-1, 1]) moss(P, [[s * leg + s * 1 - 7, h], [s * leg + s * 8, h - 2]], { r: 3.4, seed: 4 + s });
  // the number's grown too: in a ring of bark
  const b = P.add(ell(0, g.board + 18, 16, 18), BARK[2], true, { lw: 2.1 });
  const p = P.detail(ell(0, g.board + 18, 12, 14), PAPER[1]);
  P.stroke(cr([[-12, g.board + 8], [-5, g.board + 3], [6, g.board + 2], [13, g.board + 10]], false, 4), rgba(BARK[0], 0.8), 1.6, { clip: b });
  word(P, '4', 0, g.board + 27, 18, { seed: 14, w: 0.22, clip: p });
}, O);

// one of the gates called SEVEN: plain, slim, near enough to the next to make a red corridor. `k` how it's painted
export const seven = (h, k) => piece(`shrine:gate7:${h}:${k}`, [-46, -18, 46, h + 30], (P) => {
  // seen from a little along the path: the far leg, the beams, the near leg
  const C = k === 1 ? VERM.map((c) => mixHex(c, '#ffb07a', 0.1)) : k === 2 ? VERM.map((c) => mixHex(c, '#7a2c48', 0.14)) : VERM;
  post(P, -9, 8, h - 8, 7, { C: C.map((c) => mixHex(c, '#6c2c44', 0.3)), seed: 3 + k, lean: 0, foot: false });
  const beam = (x0, y0, x1, y1, t, col) => { const b = P.add(poly([[x0, y0], [x1, y1], [x1, y1 + t], [x0, y0 + t]]), lin(0, Math.min(y0, y1), 0, Math.max(y0, y1) + t, [[0, col[1]], [1, col[3]]]), true, { lw: 2.1 }); P.stroke([[x0 + 1, y0 + 2], [x1 - 1, y1 + 2]], rgba(col[0], 0.7), 1.4, { clip: b }); };
  beam(-16, 18, 14, 24, 7, C);
  beam(-22, -2, 20, 5, 8, C);
  beam(-25, -8, 23, -1, 7, CAP);
  post(P, 9, 14, h + 8, 9, { C, seed: 9 + k, lean: 0, foot: false });
}, O);
export const sevenMark = () => piece('shrine:seven', [-16, -4, 16, 50], (P) => plaque(P, 7, 0), O);

// the tenth: somebody doing their best to be a gate. Too pink, not quite straight, a leaf on its head (that's how it's done)
export const ten = () => piece('shrine:gate10', [-64, -24, 64, 122], (P) => {
  const C = ['#ffe8d8', '#ffb09c', '#f47c74', '#cc5460', '#8c3450', '#541f3c'];
  const h = 114;
  for (const s of [-1, 1]) {
    const x = s * 27;
    const leg = P.add(poly(ribbon([[x - s * 1, 10], [x + s * 4, 46], [x - s * 2, 82], [x + s * 4, h + 3]], (u) => 13 + 3 * Math.sin(u * 5 + s), { n: 8 })), lin(x - 8, 0, x + 8, 0, [[0, C[2]], [0.3, C[1]], [1, C[3]]]), true, { lw: 2.2 });
    P.detail(rect(x - 3.4, 16, 2.4, 90), rgba(C[0], 0.6), { clip: leg });
    // (socks, where the black should be)
    const b = P.add(poly(cr([[x + s * 2 - 8, h - 20], [x + s * 2 + 8, h - 21], [x + s * 4 + 10, h - 4], [x + s * 4 + 9, h + 3], [x + s * 4 - 9, h + 3], [x + s * 4 - 10, h - 4]], true, 4)), lin(0, h - 20, 0, h, [[0, '#5c4464'], [1, '#34243c']]), true, { lw: 2.2 });
    for (const d of [-3, 3]) P.stroke([[x + s * 4 + d, h - 3], [x + s * 4 + d, h + 2]], '#1c1424', 1.5, { clip: b });
  }
  const tie2 = P.add(poly(cr([[-44, 46], [0, 43], [44, 48], [43, 57], [0, 54], [-43, 57]], true, 4)), lin(0, 43, 0, 58, [[0, C[1]], [1, C[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[-40, 48], [0, 45.6], [40, 50]], false, 5), rgba(C[0], 0.7), 1.5, { clip: tie2 });
  // the top beam, with ears at the ends of it
  const top = P.add(poly(cr([[-57, -9], [-53, -17], [-45, -5], [-20, 1], [0, 2], [20, 1], [45, -6], [54, -18], [57, -9], [51, 12], [20, 18], [0, 19], [-20, 18], [-51, 13]], true, 4)), lin(0, -14, 0, 18, [[0, C[1]], [0.6, C[2]], [1, C[3]]]), true, { lw: 2.4 });
  for (const s of [-1, 1]) P.detail(poly(cr([[s * 50, -5], [s * 53, -12], [s * 54.6, -5]], true, 4)), '#5c3448', { clip: top });
  P.stroke(cr([[-44, -1], [0, 5.4], [44, -2]], false, 6), rgba(C[0], 0.8), 2, { clip: top });
  // its number: it's had a go
  const b = P.add(soft(-20, 24, 40, 34, 4), lin(0, 24, 0, 58, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 2.2 });
  word(P, '10', 0, 51, 20, { seed: 40, w: 0.24, clip: b });
}, O);
export const TEN_H = 114;
export const tail = () => piece('shrine:tail', [-12, -52, 44, 12], (P) => {
  const pts = [[-2, 4], [12, 5], [26, -4], [33, -20], [27, -38]];
  const b = P.add(poly(ribbon(pts, (u) => 8 + 17 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.08)), { n: 8 })), lin(0, 6, 20, -44, [[0, FUR[3]], [0.5, FUR[2]], [0.7, FUR[1]], [0.78, '#fff8ea'], [1, '#ffffff']]), true, { lw: 2.2 });
  P.stroke(cr([[2, 6], [16, 8], [30, 0], [38, -16]], false, 6), rgba(FUR[4], 0.35), 3.4, { clip: b, blur: 0.8 });
  for (const [x, y, a] of [[18, -2, 0.5], [27, -16, 1], [28, -30, 1.4]]) P.stroke(cr([[x, y], [x + 4 * Math.cos(a), y - 5 * Math.sin(a)], [x + 5 * Math.cos(a) - 1, y - 9 * Math.sin(a)]], false, 4), rgba(FUR[0], 0.8), 1.5, { clip: b });
}, O);
export const hatleaf = () => piece('shrine:hatleaf', [-14, -16, 14, 8], (P) => { const l = P.add(momiji(0, 2, 12, 0.15), lin(0, -12, 0, 6, [[0, MAPLE[1]], [1, MAPLE[2]]]), true, { lw: 1.9 }); for (const a of [-0.9, 0, 0.9]) P.stroke([[0, 2], [Math.sin(a + 0.15) * 9, 2 - Math.cos(a + 0.15) * 9]], rgba(MAPLE[4], 0.6), 1, { clip: l }); }, O);

export const streamer = () => piece('shrine:streamer', [-9, -3, 11, 33], (P) => shide(P, 0, 0, 1), O);
// the light that shows a gate still has its flame: a little bronze cage
export const cage = () => piece('shrine:cage', [-12, -16, 12, 16], (P) => {
  P.stroke([[0, -15], [0, -9]], INK, 2.4);
  P.add(poly(cr([[-9, -7], [0, -12], [9, -7], [6, -5], [-6, -5]], true, 3)), lin(0, -12, 0, -4, [[0, GOLD[2]], [1, GOLD[4]]]), true, { lw: 1.8 });
  P.add(soft(-6.6, 8, 13.2, 4.4, 1.6), lin(0, 8, 0, 13, [[0, GOLD[2]], [1, GOLD[4]]]), true, { lw: 1.8 });
  for (const x of [-6, 6]) P.stroke([[x, -5], [x * 1.12, 2], [x, 9]], INK, 3), P.stroke([[x, -5], [x * 1.12, 2], [x, 9]], GOLD[3], 1.4);
}, O);

export const anyGate = (g) => (g.n === 3 ? sticks(g) : g.n === 4 ? grown(g) : gate(g));
export const gatePieces = (L) => [...L.GATES.filter((g) => g.n !== 7).map(anyGate), ...[0, 1, 2].map((k) => seven(L.SEVEN?.h ?? 104, k)), sevenMark(), ten(), tail(), hatleaf(), streamer(), bell(), cage()];
