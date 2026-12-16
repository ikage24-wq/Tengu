// The hills and everything you stand on: the two hills with tea on every step of them, the terraces, Sencha's forty-seven
// steps, the sugar, the path made of all the cups he's dropped, and the strings of some very big tea bags.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, INK, CHINA, COBALT, LEAF, TEA, PEA, STONE, EARTH, BAMBOO, WOOD, LEMON, GOLD, O, leaf, aLeaf, china, flower, spray, tuft, pole, pebble, mod, ease, edge, word, shoots } from './paint.js';

// a number, painted on in cobalt
export const num = (P, s, x, y, h, { c = null, clip = null, w = 0.2 } = {}) => word(P, s, x, y, h, { clip, w, ...(c ? { C: [c, mixHex(c, '#ffffff', 0.5), c, mixHex(c, '#1a264e', 0.3)] } : {}) });

// ---------- the hills ----------
// Steep, narrow ones, like the ones on the side of a cup: everything standing on a hill has the hill carried down from
// under it, set well back from its ends, so there's sky between them. Painted in squares, each showing its part.
export const SQ = 320;
const AIR = '#d9ebe4';
const far = (c, k = 0.42) => mixHex(c, AIR, k);
const ROW = 46;
const rowY = (k, x, base) => base - k * ROW + 9 * Math.sin(x * 0.013 + k * 1.3) + 6 * Math.sin(x * 0.029 - k * 0.8);
// how far in from a ledge's end its hill is, `d` under it and `f` above the bottom
const inset = (p, d, f, s) => {
  const deep = Math.min(96, (p.x1 - p.x) * 0.21);
  return deep * (1 - Math.exp(-d / 44)) + 13 * Math.sin((p.y + d) * 0.021 + p.x * 0.01 + s) * Math.min(1, d / 60) + 5 * Math.sin((p.y + d) * 0.067 + s * 2) - 74 * Math.exp(-f / 90);
};
// (and each row of tea stands out a little at the end of it)
const puff = (x, y, foot) => { const k = Math.round((foot - y) / ROW); for (const n of [k - 1, k, k + 1]) { const [a, b] = [rowY(n + 1, x, foot), rowY(n, x, foot)]; if (y >= a && y < b) return 9 * Math.sin((Math.PI * (y - a)) / (b - a)) ** 0.6; } return 0; };
export const sidesAt = (p, y, foot) => { const e = Math.min(1, (y - p.y) / 60); const a = p.x + 6 + inset(p, y - p.y, foot - y, 0); const b = p.x1 - 6 - inset(p, y - p.y, foot - y, 2); return [a - e * puff(a, y, foot), b + e * puff(b, y, foot)]; };
function mass(p, foot, X, Y) {
  const l = [];
  const r = [];
  for (let y = p.y + 8; ; y = Math.min(foot + 40, y + 4)) { const [a, b] = sidesAt(p, Math.min(y, foot), foot); l.push([a - X, y - Y]); r.push([b - X, y - Y]); if (y >= foot + 40) break; }
  return poly([...l.reverse(), ...r]);
}
// the hill's own edges at height y: [left, right] pairs, where its ledges' hills run together
const edgesAt = (H, y, foot) => {
  const q = H.on.filter((p) => y >= p.y + 8).map((p) => sidesAt(p, y, foot)).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [a, b] of q) { const o = out.at(-1); if (o && a < o[1] + 1) o[1] = Math.max(o[1], b); else out.push([a, b]); }
  return out;
};
// which squares of hill `H` hold any of it
export function squaresOf(H, foot) {
  const out = [];
  for (let x = Math.floor((H.x0 - 60) / SQ); x * SQ < H.x1 + 60; x++) for (let y = Math.floor(H.top / SQ); y * SQ < foot; y++) {
    let hit = false;
    for (let k = 0; k <= 16 && !hit; k++) hit = edgesAt(H, Math.min(foot, y * SQ + (k * SQ) / 16), foot).some(([a, b]) => a < (x + 1) * SQ + 4 && b > x * SQ - 4);
    if (hit) out.push([x, y]);
  }
  return out;
}
export const square = (H, foot, i, j) => piece(`tea:hill${H.k}:${i}:${j}:${H.on.map((p) => [p.x, p.x1, p.y].join(',')).join(';')}`, [0, 0, SQ + 1, SQ + 1], (P) => {
  const [X, Y] = [i * SQ, j * SQ];
  const base = foot - Y;
  const all = new Path2D();
  const g = lin(0, H.top - Y, 0, base, [[0, far(LEAF[1], 0.3)], [0.35, far(LEAF[2], 0.38)], [0.75, far(LEAF[3], 0.46)], [1, far(LEAF[4], 0.56)]]);
  for (const p of H.on) { if (p.y - Y > SQ + 20) continue; const m = mass(p, foot, X, Y); P.add(m, g, true, { lw: 1.6, lc: far(LEAF[4], 0.24) }); all.addPath(m); }
  const C = { clip: all };
  const xs = Array.from({ length: 48 }, (_, n) => -24 + n * 8);
  // row on row of tea going up it, clipped along their tops, and every fifth one a channel of tea that's been poured
  for (let k = Math.max(0, Math.floor((base - SQ) / ROW) - 1); k < base / ROW + 1; k++) {
    const what = mod(k + H.k * 2, 5);
    const crown = (x) => 5 * Math.abs(Math.sin((x + X) * 0.041 + k * 1.7)) + 2.4 * Math.sin((x + X) * 0.017 + k * 2.9);
    const top = (x) => rowY(k + 1, x + X, base);
    const bot = (x) => rowY(k, x + X, base);
    const band = (f0, f1, f, o = C) => P.detail(poly([...xs.map((x) => [x, f0(x)]), ...xs.slice().reverse().map((x) => [x, f1(x)])]), f, o);
    const [y0, y1] = [base - (k + 1) * ROW, base - k * ROW];
    if (what === 4) {
      const tea = [TEA[1], PEA[1], TEA[2], LEAF[1]][mod(Math.floor((k + H.k * 2) / 5) + H.k, 4)];
      band((x) => top(x) + 6, (x) => bot(x) + 8, lin(0, y0, 0, y1, [[0, mixHex('#d8ecdc', tea, 0.3)], [0.5, mixHex('#e8f6ee', tea, 0.36)], [1, mixHex('#f4fbf2', tea, 0.22)]]));
      band((x) => top(x) + 6, (x) => top(x) + 15 + 2 * Math.sin((x + X) * 0.05), rgba(far(LEAF[4], 0.4), 0.4));
      for (let n = Math.floor((X - 60) / 74); n * 74 < X + SQ + 60; n++) { const x = n * 74 - X + 30 * hash(n * 1.3 + k); const y = lerp(top(x) + 20, bot(x) - 4, hash(n * 2.9 + k)); P.detail(ell(x, y, 16 + 12 * hash(n), 1.5), rgba('#ffffff', 0.6), C); }
    } else {
      // the shade it stands in, the hedge, the light lying along the top of it
      band((x) => top(x) + 4, (x) => bot(x) + 12, lin(0, y0, 0, y1 + 8, [[0, far(LEAF[4], 0.4)], [1, far(LEAF[4], 0.3)]]));
      const hedgeTop = (x) => top(x) + 12 - crown(x);
      const g0 = lin(0, y0 - 4, 0, y1 + 4, [[0, far(LEAF[1], 0.36)], [0.36, far(LEAF[2], 0.38)], [0.78, far(LEAF[3], 0.4)], [1, far(LEAF[4], 0.34)]]);
      band(hedgeTop, (x) => bot(x) + 4, g0);
      band((x) => hedgeTop(x) + 1, (x) => hedgeTop(x) + 9 + 3 * Math.sin((x + X) * 0.09 + k), rgba(far(LEAF[1], 0.2), 0.55));
      for (let n = Math.floor((X - 20) / 9); n * 9 < X + SQ + 20; n++) {
        const x = n * 9 - X + 6 * hash(n * 1.9 + k * 3.1);
        const r = hash(n * 2.3 + k * 5.7);
        const t = hedgeTop(x);
        if (r > 0.42) P.detail(leaf(x, t + 5 + 9 * r, 6.5 + 2.5 * r, -1.57 + 1.7 * (hash(n * 4.7 + k) - 0.5), 0.4), far(LEAF[r > 0.86 ? 0 : 1], 0.26), { ...C, alpha: 0.62 });
        if (r < 0.6) P.detail(leaf(x, t + 18 + 16 * r, 7, -1.57 + 2.8 * (hash(n * 3.7 + k) - 0.5), 0.42), far(LEAF[3], 0.34), { ...C, alpha: 0.55 });
      }
      // where one bush runs into the next: a soft dip in the light along the top
      for (let n = Math.floor((X - 80) / 88); n * 88 < X + SQ + 80; n++) { const x = n * 88 - X + 46 * hash(n * 3.3 + k * 1.1); P.detail(ell(x, hedgeTop(x) + 10, 13, 12, 0.5), rgba(far(LEAF[3], 0.34), 0.5), { ...C, blur: 5 }); }
    }
  }
  // lit down its left side and turning away down its right
  for (let y = -6; y < SQ + 6; y += 6) for (const [a, b] of edgesAt(H, Math.min(foot, y + Y + 3), foot)) {
    const r = Math.min(120, (b - a) * 0.4);
    if (b - X > -10 && b - X - r < SQ + 10) P.detail(rect(b - X - r, y, r + 4, 6), lin(b - X - r, 0, b - X, 0, [[0, rgba('#2c5c74', 0)], [1, rgba('#2c5c74', 0.34)]]), C);
    if (a - X < SQ + 10 && a - X + 40 > -10) P.detail(rect(a - X - 4, y, 44, 6), lin(a - X, 0, a - X + 40, 0, [[0, rgba('#fffff0', 0.42)], [1, rgba('#fffff0', 0)]]), C);
  }
  // the shade each ledge throws on the hill under it
  for (const p of H.on) if (p.y - Y < SQ + 10 && p.y - Y > -130) {
    // (dying away towards its ends, where the hill goes on past them)
    const s = (x, w, a) => { if (x - X < SQ + 10 && x - X + w > -10) P.detail(rect(x - X, p.y - Y + 30, w, 74), lin(0, p.y - Y + 30, 0, p.y - Y + 104, [[0, rgba('#1f4c60', 0.46 * a)], [1, rgba('#1f4c60', 0)]]), C); };
    s(p.x + 60, p.x1 - p.x - 120, 1);
    for (let k = 0; k < 20; k++) { s(p.x + k * 3, 3, ease((k + 0.5) / 20)); s(p.x1 - 3 - k * 3, 3, ease((k + 0.5) / 20)); }
  }
  // and the mist lying along the bottom
  if (base < SQ + 260) P.detail(rect(-40, base - 260, SQ + 80, 300), lin(0, base - 260, 0, base, [[0, rgba('#eef7ee', 0)], [1, rgba('#eef7ee', 0.72)]]), C);
}, { ...O });
// the poured tea on hill `H` runs: glints going along each band of it, between the hill's own edges. What's drawn is
// `draw(points, k, how much of it)`, for the bands between y0 and y1 and from x0 to x1
export function rills(H, foot, [x0, x1, y0, y1], time, draw) {
  const GAP = 46;
  for (let k = Math.max(0, Math.floor((foot - y1) / ROW) - 1); k <= (foot - y0) / ROW + 1; k++) {
    if (mod(k + H.k * 2, 5) !== 4) continue;
    const go = time * (17 + 5 * (k % 3));
    for (let n = Math.floor((x0 - go) / GAP) - 1; n * GAP + go < x1 + GAP; n++) {
      const x = n * GAP + go + 20 * hash(n * 1.7 + k);
      const q = 0.2 + 0.62 * hash(n * 2.9 + k);
      const y = (u) => lerp(rowY(k + 1, u, foot) + 10, rowY(k, u, foot) - 3, q);
      const at = edgesAt(H, y(x), foot).find(([a, b]) => x > a && x < b);
      if (!at) continue;
      const a = Math.min(1, (x - at[0] - 12) / 40, (at[1] - x - 40) / 50);
      if (a <= 0.02 || H.on.some((p) => y(x) > p.y - 4 && y(x) < p.y + 44 && x > p.x - 30 && x < p.x1 + 4)) continue;
      const l = 12 + 14 * hash(n * 3.3);
      draw([[x, y(x)], [x + l / 2, y(x + l / 2)], [x + l, y(x + l)]], a * (0.6 + 0.4 * hash(n)), hash(n * 5.1));
    }
  }
}
// the wind going over the tea: a wave of it crosses every row, and the leaves it's under turn their pale sides up.
// `draw` gets each leaf's place, how far over it is (0..1) and which one it is
export function breeze(H, foot, [x0, x1, y0, y1], time, draw) {
  const GAP = 15;
  for (let k = Math.max(0, Math.floor((foot - y1) / ROW) - 1); k <= (foot - y0) / ROW + 1; k++) {
    if (mod(k + H.k * 2, 5) === 4) continue;
    const ends = edgesAt(H, foot - (k + 0.5) * ROW, foot);
    for (let n = Math.ceil(x0 / GAP); n * GAP < x1; n++) {
      const x = n * GAP + 9 * hash(n * 2.3 + k * 1.9);
      const w = Math.sin(x * 0.0125 - k * 0.42 - time * 1.35) * 1.5 - 0.5;
      if (w <= 0.04) continue;
      const y = rowY(k + 1, x, foot) + 13 + 17 * hash(n * 3.1 + k * 2.7);
      if (!ends.some(([a, b]) => x > a + 12 && x < b - 12)) continue;
      if (H.on.some((p) => y > p.y - 6 && y < p.y + 62 && x > p.x - 8 && x < p.x1 + 8)) continue;
      draw(x, y, Math.min(1, w), n + k * 7);
    }
  }
}
// what props up the ends of a ledge that its hill doesn't reach: a bamboo leaning out to it, `x` across and `h` down
export const strut = (x, h) => piece(`tea:strut:${Math.round(x)}:${Math.round(h)}`, [-12, -8, Math.abs(x) + 12, h + 10].map((v, i) => (x < 0 && i === 0 ? x - 12 : x < 0 && i === 2 ? 12 : v)), (P) => { pole(P, [x, h], [0, 0], 8, { each: 24, seed: x }); }, { ...O });
// the one tall bamboo Sencha's steps are pegged to, `h` high
const GIANT = ['#e8f6b0', '#bcdc84', '#86b860', '#5a9058', '#3a6c50', '#22483f'];
// grass that has grown up round the foot of something, `w` across
export const feet = (w) => piece(`tea:feet:${w}`, [-w / 2 - 14, -14, w / 2 + 14, 5], (P) => {
  for (const [x, z, n] of [[-w / 2 + 2, 0.78, 1], [w / 2 - 2, 0.78, 2], ...(w > 44 ? [[-w * 0.16, 0.56, 3], [w * 0.24, 0.6, 4]] : [])]) tuft(P, x, 2.2, n + w, LEAF, z);
}, { ...O });
export const trunk = (h) => piece(`tea:trunk:${h}`, [-34, -h - 34, 38, 8], (P) => {
  const s = P.add(poly([[-11, -h], [11, -h - 9], [13, 4], [-13, 4]]), lin(-13, 0, 13, 0, [[0, GIANT[1]], [0.28, GIANT[0]], [0.5, GIANT[2]], [1, GIANT[4]]]), true, { lw: 2.5 });
  P.add(ell(0, -h - 4.5, 11.4, 4, -0.39), '#f4f0c0', true, { lw: 2.1 });
  P.detail(ell(0, -h - 4.2, 7, 2.2, -0.39), '#7c9454');
  for (let y = -34, k = 0; y > -h + 12; y -= 62 + 10 * hash(k), k++) {
    P.stroke([[-14, y], [0, y + 3], [14, y]], GIANT[4], 2, { clip: s });
    P.stroke([[-14, y + 4], [0, y + 7], [14, y + 4]], '#f6ffd8', 2.2, { clip: s });
    if (k % 2) { const d = k % 4 === 1 ? 1 : -1; P.stroke([[d * 11, y], [d * 22, y - 12]], GIANT[4], 3.4); P.stroke([[d * 11, y], [d * 22, y - 12]], GIANT[2], 1.9); for (let m = 0; m < 3; m++) aLeaf(P, d * 21, y - 11, 13, d > 0 ? -0.9 + m * 0.75 : 4.04 - m * 0.75, { tone: 1 + (m % 3) }); }
  }
}, { ...O });
// a peg from the trunk out to a step `x` away
export const peg = (x) => piece(`tea:peg:${Math.round(x)}`, [Math.min(0, x) - 8, -6, Math.max(0, x) + 8, 40], (P) => { pole(P, [0, 32], [x, 4], 6, { each: 30, lw: 1.9 }); pole(P, [0, 2], [x, 2], 7, { each: 30 }); }, { ...O });

// ---------- terraces ----------
// a dry-stone wall hanging under a ledge `w` wide, and what the ledge is edged with: a clipped hedge, or (where tea stands
// on it) the rim of a saucer
export const DEEP = 50;
export const terrace = (w, kind, tea, pool) => piece(`tea:terrace:${w}:${kind}`, [-16, -26, w + 16, DEEP + 18], (P) => {
  const seed = w * 0.7 + kind.length * 3;
  const bits = Math.round(w / 34);
  const low = Array.from({ length: bits + 1 }, (_, i) => { const u = i / bits; return [lerp(w - 16, 16, u), DEEP * (0.8 + 0.24 * hash(seed + i * 1.9)) * (0.74 + 0.26 * Math.sin(Math.PI * clamp(u * 1.0, 0.06, 0.94)) ** 0.5)]; });
  const wall = P.add(poly([[1, 2], [w - 1, 2], ...cr([[w - 3, 18], ...low, [3, 18]], false, 5)]), lin(0, 0, 0, DEEP, [[0, STONE[3]], [1, STONE[4]]]), true, { lw: 2.4 });
  // river stones, fitted as they came: a big one, then two or three little ones stacked beside it, then a big one
  const stone = (x, y, sw, sh, t) => {
    const j = (n) => 3 * (hash(x * 0.37 + y + n * 1.7) - 0.5);
    const q = poly(cr([[x + 3, y + sh * 0.5 + j(1)], [x + 4 + j(2), y + 4], [x + sw * 0.34, y + 1 + j(3)], [x + sw * 0.7, y + 1.6 + j(4)], [x + sw - 4 + j(5), y + 5], [x + sw - 1.6, y + sh * 0.55 + j(6)], [x + sw - 5 + j(7), y + sh - 3], [x + sw * 0.5, y + sh - 1 + j(8) * 0.5], [x + 5 + j(9), y + sh - 3]], true, 6));
    const c = t > 0.72 ? '#d8cdb6' : t > 0.4 ? STONE[1] : mixHex(STONE[1], STONE[2], 0.6);
    P.detail(q, lin(0, y, 0, y + sh, [[0, c], [0.55, mixHex(c, STONE[2], 0.6)], [1, mixHex(c, STONE[3], 0.8)]]), { clip: wall });
    P.detail(ell(x + sw * 0.42, y + sh * 0.24, sw * 0.3, sh * 0.13, -0.05), rgba('#ffffff', 0.34), { clip: [wall, q], blur: 1.6 });
    if (hash(x * 1.3 + y) > 0.74) P.detail(ell(x + sw * 0.5, y + 1, sw * 0.4, 5), rgba(LEAF[2], 0.7), { clip: [wall, q], blur: 1.4 });
  };
  for (let x = -12 - 20 * hash(seed), k = 0; x < w; k++) {
    const r = hash(seed * 1.3 + k * 2.1);
    const sw = k % 2 ? 26 + 18 * r : 46 + 34 * r;
    if (k % 2) { const c = 16 + 8 * hash(seed + k); stone(x, 9, sw, c, hash(k * 1.1 + seed)); stone(x - 3, 9 + c, sw + 5, 19, hash(k * 2.3 + seed)); stone(x, 28 + c, sw, 22, hash(k * 3.1 + seed)); }
    else { const c = 29 + 8 * hash(seed + k * 1.7); stone(x, 8, sw, c, hash(k * 1.9 + seed)); stone(x + 2, 8 + c, sw * 0.56, 24, hash(k * 2.9 + seed)); stone(x + sw * 0.56, 9 + c, sw * 0.46, 24, hash(k * 3.7 + seed)); }
    x += sw;
  }
  P.detail(rect(0, 2, w, 20), lin(0, 6, 0, 28, [[0, rgba('#2c5460', 0.46)], [1, rgba('#2c5460', 0)]]), { clip: wall });
  for (const [a, b] of [[0, 14], [w, w - 14]]) P.detail(rect(Math.min(a, b), 2, 14, 70), lin(a, 0, b, 0, [[0, rgba('#16323e', 0.32)], [1, rgba('#16323e', 0)]]), { clip: wall });
  // moss let down over the edge of it, here and there
  for (let k = 0; k < w / 240; k++) { const x = 34 + (w - 68) * ((k + 0.2 + 0.6 * hash(seed + k * 4.3)) / Math.max(1, w / 240)); const n = 5; const l = Array.from({ length: n + 1 }, (_, i) => [x + (i / n - 0.5) * 46, 10 + (6 + 15 * hash(seed + k + i * 1.9)) * Math.sin(Math.PI * lerp(0.12, 0.88, i / n))]); P.detail(poly([[x - 30, 4], [x + 30, 4], ...cr(l.slice().reverse(), false, 6)]), lin(0, 6, 0, 30, [[0, LEAF[3]], [0.6, LEAF[2]], [1, LEAF[1]]]), { clip: wall }); }
  if (pool) {
    const [a, b] = [pool[0], w - pool[1]];
    // the tea standing behind its rim: the far side of the saucer, then the tea
    const back = P.add(poly([[a - 6, 1], [a + 10, -18], [b - 10, -18], [b + 6, 1]]), CHINA[2], true, { lw: 1.8 });
    P.stroke([[a + 10, -15.4], [b - 10, -15.4]], CHINA[0], 2.4, { clip: back });
    const t = poly([[a + 1, 1], [a + 13, -13], [b - 13, -13], [b - 1, 1]]);
    P.detail(t, lin(0, -13, 0, 1, [[0, tea[3]], [0.2, tea[2]], [1, tea[1]]]));
    P.stroke([[a + 14, -12.4], [b - 14, -12.4]], rgba(tea[4], 0.7), 1.2);
    for (let k = 0; k < w / 24; k++) { const x = lerp(a + 20, b - 24, hash(seed + k * 1.7)); const y = -10 + 9 * hash(seed + k * 2.3); P.stroke([[x, y], [x + 8 + 16 * hash(k), y]], rgba(tea[0], 0.7), 1.1, { clip: t }); }
  }
  // the edge
  const x0 = pool ? pool[0] - 10 : w;
  const x1 = pool ? w - pool[1] + 10 : w;
  const grass = (a, b) => {
    if (b - a < 8) return;
    const n = Math.max(2, Math.round((b - a) / 17));
    const e = Array.from({ length: n + 1 }, (_, i) => [lerp(b + 5, a - 5, i / n), 8 + 5 * hash(seed + i * 2.1 + a) + (i % 2 ? 3 : 0)]);
    const s = P.add(poly([[a - 4, 0], [b + 4, 0], ...cr([[b + 8, 4], ...e, [a - 8, 4]], false, 5)]), lin(0, 0, 0, 16, [[0, LEAF[1]], [0.3, LEAF[2]], [1, LEAF[3]]]), true, { lw: 2.2 });
    P.stroke([[a - 2, 1.6], [b + 2, 1.6]], LEAF[0], 2.2, { clip: s });
    for (let x = a; x < b; x += 7) P.detail(leaf(x + 5 * hash(x), 2 + 5 * hash(x * 1.7), 6 + 3 * hash(x * 2.3), 1.2 + 0.9 * (hash(x * 3.1) - 0.3), 0.42), hash(x * 4.7) > 0.55 ? LEAF[1] : LEAF[2], { clip: s });
    for (let k = 0; k < (b - a) / 110; k++) tuft(P, lerp(a + 8, b - 8, hash(seed + a + k * 3.7)), 0.5, seed + k, LEAF, 0.72);
  };
  grass(0, x0 === w ? w : x0);
  if (pool) {
    grass(x1, w);
    const rim = P.add(soft(x0 - 2, -2.6, x1 - x0 + 4, 14, 6), lin(0, -3, 0, 12, [[0, CHINA[0]], [0.4, CHINA[1]], [0.75, CHINA[2]], [1, CHINA[4]]]), true, { lw: 2.2 });
    P.stroke([[x0, 5.4], [x1, 5.4]], COBALT[2], 2.6, { clip: rim });
    P.stroke([[x0, 9], [x1, 9]], COBALT[2], 0.9, { clip: rim });
    for (let x = x0 + 16; x < x1 - 8; x += 27) flower(P, x, 5.4, 3.6, { clip: rim });
    P.stroke([[x0 + 4, -0.6], [x1 - 4, -0.6]], '#ffffff', 1.6, { clip: rim });
  }
}, { ...O });

// one of the forty-seven steps, with its number; some of the hill holds it up
export const step = (w, n, seed) => piece(`tea:step:${w}:${n}:${seed}`, [-10, -6, w + 10, 50], (P) => {
  const under = P.add(poly(cr([[7, 12], [w - 7, 12], [w - 15, 28], [w * 0.62, 43], [w * 0.36, 40], [14, 26]], true, 5)), lin(0, 12, 0, 44, [[0, STONE[4]], [1, mixHex(STONE[4], LEAF[4], 0.5)]]), true, { lw: 2.2 });
  for (let k = 0; k < 6; k++) pebble(P, 12 + (w - 24) * hash(seed + k * 1.9), 22 + 14 * hash(seed + k * 2.7), 8, 5, seed + k, { C: STONE, clip: under });
  const s = P.add(poly(cr([[3, 0.6], [w * 0.5, 0], [w - 3, 0.6], [w + 2, 7], [w - 3, 17], [w * 0.5, 18.6], [3, 17], [-2, 7]], true, 5)), lin(0, 0, 0, 18, [[0, STONE[0]], [0.3, STONE[1]], [0.75, STONE[2]], [1, STONE[3]]]), true, { lw: 2.3 });
  P.stroke([[5, 2.2], [w - 5, 2.2]], '#ffffff', 1.8, { clip: s });
  for (const x of [0.12, 0.88]) P.detail(ell(w * x, 17, 9, 4.4), LEAF[2], { clip: s });
  const r = P.add(ell(w / 2, 11, String(n).length > 1 ? 15 : 12.5, 10.5), rad(w / 2, 11, 16, [[0, CHINA[0]], [0.7, CHINA[1]], [1, CHINA[2]]]), true, { lw: 1.9 });
  P.stroke(Array.from({ length: 25 }, (_, i) => [w / 2 + Math.cos((i / 24) * TAU) * (String(n).length > 1 ? 12.6 : 10.2), 11 + Math.sin((i / 24) * TAU) * 8.2]), COBALT[1], 1.1, { clip: r });
  num(P, n, w / 2, 16, 10.4, { clip: r });
  tuft(P, 5, 1, seed, LEAF, 0.6);
}, { ...O });

// sugar, stacked: `w` wide and `h` high
export const cubes = (w, h, n = null) => piece(`tea:cubes:${w}:${h}:${n}`, [-12, -8, w + 12, h + 6], (P) => {
  const c = n != null ? h : h / 3;
  const rows = Math.round(h / c);
  const many = Math.max(1, Math.round(w / (n != null ? w : 43)));
  const cw = w / many;
  for (let r = rows - 1; r >= 0; r--) for (let k = 0; k < many; k++) {
    const t = hash(r * 7 + k * 3.1 + w);
    const a = r === 0 || n != null ? 0 : 0.05 * (t - 0.5);
    const [cx, cy] = [cw * (k + 0.5) + (r ? 4 * (hash(k + r * 9) - 0.5) : 0), c * (r + 0.5)];
    const q = (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
    const [hw, hh] = [cw / 2 - 0.6, c / 2 - (r ? 0.2 : 0)];
    const s = P.add(poly(cr([q(-hw, -hh + 4), q(-hw + 4, -hh), q(hw - 4, -hh), q(hw, -hh + 4), q(hw, hh - 3), q(hw - 3, hh), q(-hw + 3, hh), q(-hw, hh - 3)], true, 4)), lin(cx - hw, cy - hh, cx + hw, cy + hh, [[0, '#ffffff'], [0.45, t > 0.75 ? '#f6e0cc' : '#f5f3f2'], [1, t > 0.75 ? '#d8b8a4' : '#c6d0e0']]), true, { lw: 2.2 });
    P.detail(poly([q(-hw, -hh), q(hw, -hh), q(hw - 6, -hh + 7), q(-hw + 6, -hh + 7)]), rgba('#ffffff', 0.9), { clip: s });
    for (let m = 0; m < 4; m++) { const p = q((hash(m * 1.7 + k + r * 5) - 0.5) * hw * 1.8, (hash(m * 2.9 + k * 3 + r) - 0.5) * hh * 1.8); P.detail(ell(p[0], p[1], 1.2, 1), rgba(m % 3 ? '#a8b4cc' : '#ffffff', m % 3 ? 0.4 : 1), { clip: s }); }
    if (n == null && k === Math.floor(many / 2) && r === 1) flower(P, cx, cy, 11, { clip: s });
  }
  if (n != null) { const r = P.add(ell(w / 2, h * 0.5, 15, 15), CHINA[1], true, { lw: 1.9 }); P.stroke(Array.from({ length: 25 }, (_, i) => [w / 2 + Math.cos((i / 24) * TAU) * 12, h * 0.5 + Math.sin((i / 24) * TAU) * 12]), COBALT[1], 1.2, { clip: r }); num(P, n, w / 2, h * 0.5 + 8, 16, { clip: r }); }
}, { ...O });

// ---------- the path, and what's under it ----------
// `prof`: the path's line from well before this stretch to well after it ([x, y] from its left end); `top`: its highest
// point here; `deep`: how far down to paint; `pond` [x0, x1, y]: cold tea standing in a dip
export const ground = (id, prof, w, top, deep, pond) => piece(`tea:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 22, w + 2, deep], (P) => {
  const Y = (x) => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1)); return prof.at(-1)[1]; };
  const xs = [...new Set([...Array.from({ length: Math.ceil((w + 48) / 6) }, (_, i) => -24 + i * 6), ...prof.map((e) => e[0]).filter((x) => x > -24 && x < w + 24)])].sort((a, b) => a - b);
  const run = (d, f = () => 0) => xs.map((x) => [x, Y(x) + d + f(x)]);
  const body = P.add(poly([...run(0), [w + 24, deep + 40], [-24, deep + 40]]), EARTH[2], true, { lw: 2.4 });
  // years of pressed leaves, one harvest on another, each a little further into the dark
  for (let k = 0; k < 5; k++) P.detail(poly([...run(18 + k * 27, (x) => 7 * Math.sin((x + id) * 0.011 + k * 1.9) + 3 * Math.sin((x + id) * 0.037 + k)), [w + 24, deep + 40], [-24, deep + 40]]), mixHex(mixHex(EARTH[2], EARTH[4], (k + 1) / 5), LEAF[5], 0.1 + 0.05 * k), { clip: body });
  for (let n = Math.floor((id - 20) / 23); n * 23 < id + w + 20; n++) { const x = n * 23 - id + 14 * hash(n * 2.2); const d = 24 + 96 * hash(n * 1.37); P.detail(leaf(x, Y(x) + d, 9 + 7 * hash(n * 3.1), 0.5 * (hash(n * 5.7) - 0.5) + (hash(n) > 0.5 ? 0 : 3.14), 0.22), rgba(n % 2 ? EARTH[1] : EARTH[4], 0.4), { clip: body }); }
  P.detail(poly([...run(12), ...run(34).reverse()]), rgba('#2c2030', 0.22), { clip: body, blur: 3 });
  // the path: every cup he ever broke, big pieces of them, mended into one with gold
  const dip = (x) => pond && x > pond[0] - 2 && x < pond[1] + 2;
  const band = P.add(poly([...run(0), ...run(13.4, (x) => 1.2 * Math.sin((x + id) * 0.07)).reverse()]), GOLD[2], true, { lw: 2, lc: edge(CHINA[3]) });
  for (let n = Math.floor((id - 60) / 31); n * 31 < id + w + 60; n++) {
    const cut = (j) => [j * 31 - id + 13 * (hash(j * 1.9) - 0.5), 5 * (hash(j * 4.3) - 0.5)];
    const [[a, sa], [b, sb]] = [cut(n), cut(n + 1)];
    const m = mod(Math.floor(hash(n * 2.7) * 9), 9);
    const bend = [];
    for (let k = 0; k <= 5; k++) { const x = lerp(a + 0.8 + sa, b - 0.8 + sb, k / 5); bend.push([x, Y(x) + 0.6]); }
    const low = [];
    for (let k = 5; k >= 0; k--) { const x = lerp(a + 0.8 - sa, b - 0.8 - sb, k / 5); low.push([x, Y(x) + 12.6]); }
    const q = poly([...bend, ...low]);
    const mx = (a + b) / 2; const my = Y(mx);
    const blue = m === 4;
    P.detail(q, lin(0, my, 0, my + 13, blue ? [[0, COBALT[1]], [0.5, COBALT[2]], [1, COBALT[3]]] : [[0, '#ffffff'], [0.45, CHINA[1]], [1, mixHex(CHINA[2], CHINA[3], 0.6)]]), { clip: band });
    const on = { clip: [band, q] };
    if (m === 1 || m === 6) for (const [d, t] of [[7.4, 2.2], [10.2, 0.8]]) P.stroke(low.map(([x]) => [x, Y(x) + d]), COBALT[2], t, on);
    else if (m === 2) flower(P, mx, my + 6.6, 4.6, on);
    else if (m === 7) spray(P, [[mx - 10, Y(mx - 10) + 8], [mx, my + 6], [mx + 10, Y(mx + 10) + 6]], { ...on, l: 5, n: 4, w: 0.9 });
  }
  P.stroke(run(1.4), rgba('#ffffff', 0.9), 1.6, { clip: band });
  P.detail(poly([...run(10), ...run(15).reverse()]), rgba('#33507c', 0.22), { clip: band });
  for (let n = Math.floor((id - 40) / 118); n * 118 < id + w + 40; n++) { const x = n * 118 - id + 70 * hash(n * 5.1); if (!dip(x)) tuft(P, x, Y(x) + 0.8, n, LEAF, 0.76); }
  if (pond) {
    const [a, b, y] = pond;
    const bed = xs.filter((x) => x >= a && x <= b);
    if (bed.length > 1) {
      const t = P.detail(poly([[bed[0], y], ...bed.map((x) => [x, Y(x) + 2]), [bed.at(-1), y]]), lin(0, y, 0, y + 28, [[0, rgba(TEA[1], 0.92)], [1, rgba(TEA[3], 0.86)]]));
      for (let n = Math.floor((id + a) / 17); n * 17 < id + b; n++) { const x = n * 17 - id; P.stroke([[x, y + 5 + 14 * hash(n)], [x + 12, y + 5 + 14 * hash(n)]], rgba(TEA[0], 0.5), 1.2, { clip: t }); }
      P.stroke([[bed[0], y + 1], [bed.at(-1), y + 1]], rgba('#fffbe0', 0.95), 2);
    }
  }
}, { ...O });

// ---------- ways up ----------
// a tea bag's string, `h` long, its paper tag near the end
export const string = (h) => piece(`tea:string:${h}`, [-22, -14, 26, h + 2], (P) => {
  P.stroke([[0, -8], [0, h]], '#b09a88', 5.8);
  P.stroke([[0, -8], [0, h]], '#f8efdc', 4);
  for (let y = -6; y < h; y += 6) P.stroke([[-1.8, y + 2.4], [1.8, y]], rgba('#b89c80', 0.95), 1.2);
  for (let y = 60; y < h - 50; y += 74) { P.add(poly(cr([[-4.2, y + 1], [-3, y - 3], [2.6, y - 3.6], [4.4, y - 0.4], [2.8, y + 3.4], [-2.4, y + 3.6]], true, 4)), '#f3e6cc', true, { lw: 1.6 }); P.stroke([[-3, y + 1.6], [3, y - 1.8]], rgba('#b09a88', 0.8), 1.1); }
  P.add(soft(-9, -9, 18, 10, 4), lin(0, -9, 0, 1, [[0, BAMBOO[0]], [1, BAMBOO[3]]]), true, { lw: 2 });
}, { ...O });
export const tag = () => piece('tea:tag', [-15, -6, 15, 34], (P) => {
  P.stroke([[0, -4], [0, 6]], '#c8ac90', 1.8);
  const s = china(P, poly([[-8, 2], [8, 2], [12, 8], [12, 30], [-12, 30], [-12, 8]]), [-12, 2, 12, 30], { round: false, shine: 0, lw: 2 });
  P.detail(rect(-12, 25, 24, 6), COBALT[2], { clip: s });
  P.detail(poly(cr([[-6, 12], [6, 12], [4, 20], [0, 21.6], [-4, 20]], true, 4)), COBALT[2], { clip: s });
  P.stroke(cr([[6, 13], [9, 14.6], [5, 18]], false, 4), COBALT[2], 1.4, { clip: s });
  P.detail(ell(0, 5.6, 1.6, 1.6), INK);
}, { ...O });

// a teaspoon the length of a jetty, its handle on the bank and its bowl out over the tea
export const spoon = (w) => piece(`tea:spoon:${w}`, [-12, -8, w + 12, 42], (P) => {
  const S = ['#ffffff', '#e8f0f4', '#c4d2dc', '#93a8ba', '#5f7690'];
  const b = w * 0.5;
  // (propped on a china rest, the way you leave a spoon you haven't finished with)
  P.add(poly(cr([[-2, 17], [1, 8], [7, 6], [13, 8], [16, 17]], false, 5)), lin(0, 6, 0, 17, [[0, '#ffffff'], [1, '#b8cdec']]), true, { lw: 2.2 });
  P.stroke([[2, 13.4], [12, 13.4]], COBALT[2], 1.6);
  const s = P.add(poly([[b - 8, 0], [w, 0], ...cr([[w + 5, 5], [w - 6, 24], [lerp(b, w, 0.5), 34], [b + 10, 24], [b - 10, 7]], false, 6)]), lin(0, 0, 0, 34, [[0, S[1]], [0.4, S[2]], [1, S[4]]]), true, { lw: 2.4 });
  P.stroke(cr([[b + 12, 15], [lerp(b, w, 0.5), 20], [w - 12, 14]], false, 6), rgba('#ffffff', 0.85), 2.2, { clip: s });
  P.band(s, [[b - 20, 34], [w + 12, 34]], 18, rgba(TEA[2], 0.72));
  P.stroke([[b - 6, 25], [w + 2, 25]], '#ffe9a8', 1.8, { clip: s });
  P.add(poly(cr([[-6, 1], [6, -0.6], [b, 0], [b + 4, 8], [10, 9], [-5, 8]], true, 4)), lin(0, 0, 0, 9, [[0, S[0]], [0.4, S[1]], [1, S[3]]]), true, { lw: 2.4 });
  flower(P, 4, 4.4, 3.6);
  P.stroke([[16, 4.6], [b - 8, 4.6]], rgba(S[4], 0.6), 1.3);
  P.stroke([[b - 4, 1.6], [w, 1.6]], '#ffffff', 2.4);
}, { ...O });

// ---------- between the hills ----------
// a slice of lemon you could stand on, its middle at the top of it
export const lemon = (w) => piece(`tea:lemon:${w}`, [-w / 2 - 6, -18, w / 2 + 6, 24], (P) => {
  const r = w / 2 + 1;
  const s = P.add(poly([...Array.from({ length: 25 }, (_, i) => { const a = Math.PI + (i / 24) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * 13]; }), ...Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return [Math.cos(a) * r, 8 + Math.sin(a) * 12]; })]), lin(0, 0, 0, 20, [[0, LEMON[2]], [0.6, LEMON[3]], [1, LEMON[4]]]), true, { lw: 2.4 });
  P.detail(ell(0, 0, r - 1, 12.6), LEMON[1], { clip: s });
  P.detail(ell(0, 0, r - 5, 10.8), '#fffff4', { clip: s });
  for (let k = 0; k < 9; k++) { const a0 = (k / 9) * TAU + 0.06; const a1 = ((k + 1) / 9) * TAU - 0.06; const q = (a, l) => [Math.cos(a) * (r - 8) * l, Math.sin(a) * 9.4 * l]; const g = poly(cr([q((a0 + a1) / 2, 0.12), q(a0, 0.86), q((a0 + a1) / 2, 1), q(a1, 0.86)], true, 5)); P.detail(g, k % 2 ? LEMON[2] : mixHex(LEMON[2], LEMON[1], 0.5)); for (let m = 0; m < 4; m++) P.stroke([q(lerp(a0, a1, 0.25 + 0.17 * m), 0.4), q(lerp(a0, a1, 0.25 + 0.17 * m), 0.8)], rgba('#ffffff', 0.75), 1.1, { clip: g }); }
  P.stroke([[-r * 0.8, -6.6], [-r * 0.3, -10.6], [r * 0.2, -11]], rgba('#ffffff', 0.95), 1.8, { clip: s });
}, { ...O });
export const lime = (w) => piece(`tea:lime:${w}`, [-5, -5, w + 5, w / 2 + 10], (P) => {
  const r = w / 2 + 1;
  const s = P.add(poly([[-1, 0], [w + 1, 0], ...Array.from({ length: 22 }, (_, i) => { const a = ((i + 1) / 23) * Math.PI; return [w / 2 + Math.cos(a) * r, Math.sin(a) * r]; })]), '#5fa83c', true, { lw: 2.4 });
  P.detail(ell(w / 2, 0, r - 3.6, r - 3.6), '#f6ffd8', { clip: s });
  for (let k = 0; k < 4; k++) { const a0 = (k / 4) * Math.PI + 0.08; const a1 = ((k + 1) / 4) * Math.PI - 0.08; const q = (a, l) => [w / 2 + Math.cos(a) * (r - 7) * l, 1 + Math.sin(a) * (r - 7) * l]; const g = poly(cr([q((a0 + a1) / 2, 0.14), q(a0, 0.9), q((a0 + a1) / 2, 1), q(a1, 0.9)], true, 5)); P.detail(g, k % 2 ? '#b4e05c' : '#a2d44e', { clip: s }); P.stroke([q((a0 + a1) / 2, 0.4), q((a0 + a1) / 2, 0.8)], rgba('#ffffff', 0.7), 1.4, { clip: s }); }
  P.stroke([[2, 1.6], [w - 2, 1.6]], '#ffffff', 1.8, { clip: s });
}, { ...O });
export const biscuit = (w) => piece(`tea:biscuit:${w}`, [-6, -6, w + 6, 26], (P) => {
  const e = []; for (let x = 0; x <= w; x += 7) e.push([x, x / 7 % 2 ? -0.4 : 0.8]);
  const s = P.add(poly([...e, [w + 2, 4], [w + 1, 16], ...e.slice().reverse().map(([x], i) => [x, i % 2 ? 19.6 : 18]), [-1, 16], [-2, 4]]), lin(0, 0, 0, 20, [[0, '#ffe8b4'], [0.4, '#f0c07c'], [1, '#c08450']]), true, { lw: 2.4,  });
  P.stroke([[2, 2.4], [w - 2, 2.4]], '#fff6d8', 2, { clip: s });
  // a line pressed along it, and a pinch of sugar
  P.stroke(cr([[7, 11], [w * 0.3, 9.4], [w * 0.5, 11.4], [w * 0.7, 9.4], [w - 7, 11]], false, 6), rgba('#b07644', 0.75), 1.8, { clip: s });
  for (const [u, y, a] of [[0.14, 6, 0.4], [0.42, 15, -0.3], [0.63, 5.6, 0.2], [0.86, 14, 0.7]]) P.stroke([[w * u, y], [w * u + 2.6 * Math.cos(a), y + 2.6 * Math.sin(a)]], '#ffffff', 1.5, { clip: s });
}, { ...O });
// the cup that goes across: the far side of it, and the near side that's in front of whoever's in it
export const CUP = { rim: -24, foot: 30 };
const cupShape = (w) => poly([...Array.from({ length: 21 }, (_, i) => { const a = Math.PI - (i / 20) * Math.PI; return [w / 2 + Math.cos(a) * (w / 2 + 4), CUP.rim + Math.sin(a) * 8]; }), ...cr([[w + 2, CUP.rim + 12], [w - 10, 14], [w * 0.66, CUP.foot], [w * 0.34, CUP.foot], [10, 14], [-2, CUP.rim + 12]], false, 6)]);
export const cupBack = (w) => piece(`tea:cupback:${w}`, [-10, CUP.rim - 14, w + 10, CUP.rim + 14], (P) => {
  const s = P.add(ell(w / 2, CUP.rim, w / 2 + 4, 8.6), lin(0, CUP.rim - 8, 0, CUP.rim + 8, [[0, CHINA[4]], [0.6, CHINA[3]], [1, CHINA[2]]]), true, { lw: 2.4 });
  P.detail(ell(w / 2, CUP.rim + 5, w / 2 - 5, 6), lin(0, CUP.rim, 0, CUP.rim + 10, [[0, TEA[3]], [1, TEA[1]]]), { clip: s });
  P.stroke(Array.from({ length: 16 }, (_, i) => { const a = Math.PI + (i / 15) * Math.PI; return [w / 2 + Math.cos(a) * (w / 2 + 1.6), CUP.rim + Math.sin(a) * 6.6]; }), '#ffffff', 2, { clip: s });
}, { ...O });
export const cupFront = (w) => piece(`tea:cupfront:${w}`, [-34, CUP.rim - 6, w + 12, CUP.foot + 22], (P) => {
  const hd = cr([[4, CUP.rim + 12], [-18, CUP.rim + 8], [-24, 4], [-10, 18], [12, 16]], false, 6);
  P.add(poly(ribbon(hd, () => 9, { n: 2 })), CHINA[2], true, { lw: 2.4 }); P.stroke(hd.slice(2, 16), '#ffffff', 2.4);
  const sc = P.add(poly(cr([[-12, CUP.foot + 1], [w / 2, CUP.foot - 3], [w + 8, CUP.foot + 1], [w * 0.8, CUP.foot + 10], [w / 2, CUP.foot + 14], [w * 0.18, CUP.foot + 10]], true, 6)), lin(0, CUP.foot, 0, CUP.foot + 14, [[0, CHINA[0]], [1, CHINA[3]]]), true, { lw: 2.4 });
  P.stroke(cr([[2, CUP.foot + 5], [w / 2, CUP.foot + 9.4], [w - 6, CUP.foot + 5]], false, 8), COBALT[2], 2, { clip: sc });
  const s = china(P, cupShape(w), [0, CUP.rim, w, CUP.foot]);
  for (const [d, t] of [[13, 2.6], [17.6, 1]]) P.stroke(Array.from({ length: 21 }, (_, i) => { const a = Math.PI - (i / 20) * Math.PI; return [w / 2 + Math.cos(a) * (w / 2 + 3), CUP.rim + d + Math.sin(a) * 8]; }), COBALT[2], t, { clip: s });
  P.stroke(Array.from({ length: 21 }, (_, i) => { const a = Math.PI - (i / 20) * Math.PI; return [w / 2 + Math.cos(a) * (w / 2 + 4), CUP.rim + 1.6 + Math.sin(a) * 8]; }), GOLD[2], 3, { clip: s });
  flower(P, w * 0.5, 12, 11, { clip: s });
  spray(P, [[w * 0.36, 14], [w * 0.22, 10], [w * 0.12, 1]], { clip: s, l: 8, n: 4 });
  spray(P, [[w * 0.64, 14], [w * 0.78, 10], [w * 0.88, 1]], { clip: s, l: 8, n: 4 });
}, { ...O });
// (the night over the near side, which is drawn after the night is)
export const cupShade = (w) => piece(`tea:cupshade:${w}`, [-34, CUP.rim - 6, w + 12, CUP.foot + 22], (P) => { P.detail(cupShape(w), '#1c1650'); P.detail(poly(cr([[-12, CUP.foot + 1], [w / 2, CUP.foot - 3], [w + 8, CUP.foot + 1], [w * 0.8, CUP.foot + 10], [w / 2, CUP.foot + 14], [w * 0.18, CUP.foot + 10]], true, 6)), '#1c1650'); }, { ...O });
// its hanger: a hoop of bamboo up to the wheel
export const UPTO = 112;
export const hanger = (w) => piece(`tea:hanger:${w}`, [-8, -UPTO - 12, w + 8, CUP.rim + 12], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon([[w / 2 + s * (w / 2 + 1), CUP.rim + 6], [w / 2 + s * (w / 2 - 6), -62], [w / 2 + s * 26, -92], [w / 2, -100]], () => 5.4, { n: 8 })), lin(0, -100, 0, CUP.rim, [[0, BAMBOO[1]], [1, BAMBOO[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[w / 2 - w * 0.4, -62], [w / 2 - 26, -90], [w / 2, -98], [w / 2 + 26, -90]], false, 6), BAMBOO[0], 1.6);
  P.add(rect(w / 2 - 4, -UPTO + 2, 8, 16), WOOD[2], true, { lw: 2 });
}, { ...O });
export const wheel = () => piece('tea:wheel', [-13, -13, 13, 13], (P) => {
  P.add(ell(0, 0, 10, 10), WOOD[3], true, { lw: 2.2 }); P.detail(ell(0, 0, 7, 7), WOOD[1]);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; P.stroke([[Math.cos(a) * 7, Math.sin(a) * 7], [-Math.cos(a) * 7, -Math.sin(a) * 7]], WOOD[4], 2); }
  P.detail(ell(0, 0, 2.6, 2.6), GOLD[2]);
}, { ...O });
export const post = (h) => piece(`tea:post:${h}`, [-16, -h - 12, 16, 4], (P) => {
  pole(P, [0, -h - 4], [0, 2], 10, { each: 30 });
  pole(P, [-11, -h + 16], [11, -h - 2], 5, { each: 40, lw: 1.8 });
  for (let k = 0; k < 4; k++) P.stroke([[-6, -h + 4 + k * 3], [6, -h + 5 + k * 3]], k % 2 ? '#e8d4b0' : '#b89470', 2.6);
}, { ...O });
// the plank off the top: it goes nowhere at all
export const board = (w) => piece(`tea:plank:${w}`, [-8, -6, w + 12, 38], (P) => {
  pole(P, [w + 4, 34], [w - 46, 10], 6, { lw: 2 });
  const s = P.add(poly([[-2, 0], [w + 8, 0], [w + 8, 10], [-2, 9]]), lin(0, 0, 0, 10, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.3 });
  for (let k = 0; k < 8; k++) { const x = w * hash(k * 1.7); P.stroke([[x, 4 + 4 * hash(k)], [x + 18, 4.4 + 4 * hash(k)]], rgba(WOOD[3], 0.6), 1, { clip: s }); }
  for (const x of [0, 12]) P.detail(rect(x - 2, -1, 6, 12), '#e0503e', { clip: s });
  P.stroke([[0, 1.4], [w + 6, 1.4]], '#fff2d0', 1.6, { clip: s });
}, { ...O });
export const summitLedge = (w) => terrace(w, 'summit', null, null);
