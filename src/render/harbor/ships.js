// The ground of Pastel Harbor: the decks and near sides of the moored ships, their cannons full of flowers, the gangplanks
// between them, the boardwalk over the bay and the stone docks at either end.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp } from '../bossart/kit.js';
import { INK, TAR, PAINTS, BRASS, RAW, ROPE, IRON, STONE, VIOLET, hash, rect, soft, smooth, seams, enamel, brushEdge, drip, rope, brushWord, posy } from './paint.js';

// How a ship's side reads from her deck down: the deck's own edge, the moulding, the painted strakes, the tar.
export const DEPTH = 134; // how far below a deck at the street's own height the side is painted
const TIP = 24; // how far her ends draw in under her

// what's set along a ship's side: [x, 'port' | 'gun'], clear of her name in the middle
export function fittings(s) {
  const mid = (s.x0 + s.x1) / 2;
  const half = s.nameWide / 2 + 26;
  const out = [];
  let k = 0;
  for (let x = s.x0 + 52; x < s.x1 - 40; x += 62) {
    if (Math.abs(x - mid) < half) continue;
    out.push([x, k++ % 2 ? 'gun' : 'port', k]);
  }
  return out;
}
// A moored ship's near side, her deck's edge at y 0, x in the world's own measure from s.x0.
export const side = (s, wl) => piece(`hb:side:${s.x0}:${s.x1}:${s.c}:${s.name}:${s.y}`, [-14, -8, s.x1 - s.x0 + 14, wl + 60], (P) => {
  const W = s.x1 - s.x0;
  const C = PAINTS[s.c];
  const deep = wl + 56;
  const plain = s.c === 'tar';
  const curve = (x, y) => x + Math.sin((Math.min(1, Math.max(0, (y - 12) / (deep - 12))) * Math.PI) / 2) * TIP * (x < W / 2 ? 1 : -1);
  const left = [];
  const right = [];
  for (let k = 0; k <= 10; k++) {
    const y = lerp(10, deep, k / 10);
    left.push([curve(0, y), y]);
    right.push([curve(W, y), y]);
  }
  const hull = poly([[0, 10], [W, 10], ...right, ...left.reverse()]);
  P.add(hull, lin(0, 10, 0, deep, [[0, TAR[1]], [0.45, TAR[2]], [1, TAR[3]]]), true, { lw: 2.4, lc: TAR[4] });
  const strakes = [];
  for (let y = 26; y < deep; y += 14) strakes.push([[0, y], [W * 0.5, y + 3], [W, y]]);
  const low = wl - 22;
  if (!plain) {
    const edge = brushEdge(-4, W + 4, (x) => low + 5 * Math.sin(x * 0.013 + s.x0), s.x0, { amp: 6 });
    const coat = poly([[-4, 8], [W + 4, 8], ...edge.slice().reverse()]);
    enamel(P, coat, C, [0, 10, W, low], { seed: s.x0, line: false, marks: Math.round(W / 9), clip: hull, shine: 0 });
    P.stroke(edge, rgba(C[3], 0.55), 1.6, { clip: hull });
    for (let k = 0; k < W / 46; k++) {
      const i = Math.floor(hash(s.x0 + k * 2.7) * edge.length);
      drip(P, edge[i][0], edge[i][1], 8 + 15 * hash(k + s.x0), 4 + 2 * hash(k), C, { clip: hull });
    }
    // missed a bit: where the brush skipped, the black showing through
    for (let k = 0; k < W / 120; k++) {
      const x = W * hash(s.x0 * 0.3 + k * 5.1);
      const y = lerp(30, low - 8, hash(k * 3.3 + s.x0));
      if (Math.abs(x - W / 2) < s.nameWide / 2 + 20) continue;
      P.detail(poly(ribbon([[x - 12, y], [x, y + 1.5], [x + 13, y - 1]], (u) => 4.4 * Math.sin(Math.PI * Math.min(1, u + 0.06)) + 0.6, { n: 5 })), rgba(TAR[2], 0.62), { clip: hull });
    }
  }
  seams(P, hull, strakes, plain ? [TAR[0], TAR[1], TAR[2], TAR[3], TAR[4]] : [C[0], C[1], C[2], mixHex(C[3], TAR[2], 0.3), TAR[3]], { seed: s.x0 });
  // round: darker where she draws in at her ends
  for (const [a, b] of [[0, 46], [W, W - 46]]) P.detail(rect(Math.min(a, b) - 10, 8, 70, deep), lin(a, 0, b, 0, [[0, rgba(TAR[3], 0.55)], [1, rgba(TAR[3], 0)]]), { clip: hull });
  // the tide's mark, stuck at half for weeks: a green line with barnacles on it
  P.detail(poly(ribbon(cr([[0, wl - 6], [W * 0.3, wl - 8], [W * 0.7, wl - 5], [W, wl - 7]], false, 20), () => 5, { n: 1 })), rgba('#58b898', 0.75), { clip: hull, blur: 0.8 });
  for (let k = 0; k < W / 17; k++) {
    const x = W * hash(s.x0 + k * 1.9);
    const r = 1.8 + 2 * hash(k + 4);
    const y = wl - 5 + 6 * (hash(k * 2.3 + s.x0) - 0.5);
    P.add(poly([[x - r, y + r * 0.8], [x - r * 0.45, y - r], [x + r * 0.45, y - r], [x + r, y + r * 0.8]]), k % 3 ? '#f0e4d8' : '#c8b8c4', true, { lw: 0.9, lc: TAR[4], clip: hull, lineClip: hull });
    P.detail(ell(x, y - r * 0.8, r * 0.3, r * 0.2), TAR[3], { clip: hull });
  }
  // her name
  const size = s.nameSize;
  const y = lerp(16, low, 0.5) + size * 0.5 + 2;
  if (s.was) brushWord(P, s.was, W / 2 + 3, y + 2, size * 1.04, rgba(TAR[3], 0.16), { seed: s.x0 + 9, drips: 0, wet: false, fat: 0.2 });
  brushWord(P, s.name, W / 2 + (plain ? 22 : 0), y, size, plain ? '#d8ccf4' : '#ffffff', { seed: s.x0, drips: plain ? 0 : 4, fat: plain ? 0.16 : 0.21, edge: plain ? rgba('#100a20', 0.7) : C[4] });
  if (plain) {
    // one swipe of pink, and a dagger pinning down what she thought of that
    const x = 30;
    P.detail(poly(ribbon(cr([[x - 16, 40], [x, 37], [x + 22, 41]], false, 8), (u) => 13 * (1 - 0.35 * u * u), { n: 1 })), PAINTS.pink[1], { clip: hull });
    for (const [a, l] of [[x - 6, 13], [x + 10, 8]]) drip(P, a, 46, l, 3.6, PAINTS.pink, { clip: hull });
    P.add(poly([[x + 1.4, 42], [x + 12, 27], [x + 14.6, 29], [x + 5, 44.6]]), lin(x, 0, x + 14, 0, [[0, IRON[1]], [1, IRON[0]]]), true, { lw: 1.2, lc: IRON[4] });
    P.add(poly(ribbon([[x + 9, 25], [x + 17.6, 31.4]], () => 3, { n: 2 })), BRASS[1], true, { lw: 1, lc: BRASS[4] });
    P.add(poly(ribbon([[x + 14, 27], [x + 20, 18.6]], () => 4, { n: 2 })), VIOLET[2], true, { lw: 1, lc: VIOLET[4] });
  }
  // the moulding under the deck, and the deck's own edge, sawn planks end on
  P.add(soft(-5, 9, W + 10, 8, 3), plain ? lin(0, 9, 0, 17, [[0, VIOLET[2]], [1, VIOLET[3]]]) : lin(0, 9, 0, 17, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 1.7, lc: TAR[4] });
  for (let x = 12; x < W; x += 40) P.detail(ell(x, 13, 1.5, 1.5), plain ? VIOLET[4] : BRASS[2]);
  const D = plain ? TAR : RAW;
  P.add(soft(-8, -2, W + 16, 12, 3), lin(0, -2, 0, 10, [[0, mixHex(D[1], D[0], 0.6)], [0.4, D[1]], [1, D[2]]]), true, { lw: 1.8, lc: TAR[4] });
  P.stroke([[-6, 0.4], [W + 6, 0.4]], rgba(D[0], 0.9), 1.6);
  for (let x = 4; x < W; x += 13 + 4 * hash(x + s.x0)) P.stroke([[x, 1.4], [x + 0.6, 9.4]], rgba(D[3], 0.65), 1);
  for (let k = 0; k < W / 34; k++) P.stroke([[W * hash(k + s.x0), 3.6], [W * hash(k + s.x0) + 8, 3.9]], rgba(D[3], 0.35), 0.8);
}, { out: INK });

// the tall curled post at either end of her, standing behind whoever boards; dir 1 her bow points east
export const stem = (c, dir) => piece(`hb:stem:${c}:${dir}`, [-34, -78, 34, 8], (P) => {
  const C = PAINTS[c];
  const f = (p) => p.map(([x, y]) => [x * dir, y]);
  const post = smooth(f([[-9, 6], [-6, -24], [2, -46], [14, -58], [20, -70], [10, -74], [3, -66], [-2, -54], [-12, -40], [-19, -16], [-21, 6]]), 6);
  P.add(post, lin(0, -74, 0, 6, [[0, TAR[1]], [1, TAR[3]]]), true, { lw: 2.2, lc: TAR[4] });
  if (c !== 'tar') enamel(P, poly([[-40, -30 + 3], [-10, -27], [0, -32], [40, -28], [40, 10], [-40, 10]]), C, [-20, -32, 20, 6], { line: false, clip: post, seed: 4 + dir, marks: 4, shine: 0 });
  P.stroke(cr(f([[-15, 4], [-13, -18], [-5, -40], [7, -55]]), false, 6), rgba(c === 'tar' ? VIOLET[1] : '#ffffff', 0.5), 1.8, { clip: post });
  P.add(ell(15 * dir, -66, 6.4, 6.4), rad(13 * dir, -68, 8, [[0, BRASS[0]], [0.6, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.5, lc: BRASS[4] });
}, { out: INK });

// a gun port with its lid up and a pink cannon doing its best as a flower pot
export const gun = (c, n) => piece(`hb:gun:${c}:${n}`, [-26, -38, 26, 20], (P) => {
  const C = PAINTS[c];
  P.add(poly([[-14, -13], [14, -13], [16, -20], [-16, -20]]), c === 'tar' ? VIOLET[3] : mixHex(C[1], C[2], 0.6), true, { lw: 1.6, lc: TAR[4] });
  P.add(soft(-14.5, -14, 29, 28, 3), c === 'tar' ? VIOLET[3] : C[2], true, { lw: 1.7, lc: TAR[4] });
  P.add(rect(-12, -12, 24, 23), TAR[4], true, { lw: 1.8, lc: TAR[4] });
  P.detail(rect(-12, -12, 24, 6), rgba('#000000', 0.35));
  const barrel = (r, y, col) => P.add(ell(0, y, r, r * 0.96), col, true, { lw: 1.6, lc: PAINTS.pink[4] });
  const K = c === 'pink' ? PAINTS.lilac : PAINTS.pink;
  barrel(11.4, 1, rad(-3, -4, 15, [[0, K[0]], [0.5, K[1]], [1, K[2]]]));
  barrel(8, 1, K[2]);
  P.add(ell(0, 1, 6.2, 5.8), '#3c2444', true, { lw: 1, lc: K[4] });
  P.detail(ell(0, 4, 5, 2.4), '#7c5040');
  const a = P.items.length;
  posy(P, 3 + (n % 2), 8, n);
  for (const it of P.items.slice(a)) {
    const p = new Path2D();
    p.addPath(it.path, new DOMMatrix().translate(0, 2));
    it.path = p;
  }
}, { out: INK });
// the round window's ring; what's behind it is drawn live
export const portRing = () => piece('hb:portring', [-16, -16, 16, 16], (P) => {
  const ring = new Path2D();
  ring.arc(0, 0, 12.6, 0, TAU);
  ring.arc(0, 0, 9, 0, TAU, true);
  P.add(ring, lin(-10, -10, 10, 10, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.5, lc: BRASS[4] });
  for (let k = 0; k < 6; k++) P.detail(ell(Math.cos(k * TAU / 6 + 0.5) * 10.8, Math.sin(k * TAU / 6 + 0.5) * 10.8, 0.9, 0.9), BRASS[4]);
}, { out: INK });
// what you see through one before the curtain is whipped across: n 0..5
export const berthview = (n) => piece(`hb:berth:${n}:peek`, [-10, -10, 10, 10], (P) => {
  const o = P.detail(ell(0, 0, 9.6, 9.6), rad(0, -4, 14, [[0, '#ffe49c'], [0.6, '#e89850'], [1, '#8c4448']]));
  const c = { clip: o };
  const D = '#4a2440';
  const put = (path, fill) => P.add(path, fill, true, { ...c, lineClip: o, lw: 1, lc: D });
  if (n === 0) {
    // a table of spoons being counted
    put(rect(-11, 4, 22, 8), '#a86848');
    for (let k = 0; k < 5; k++) { put(ell(-6 + k * 3, 1, 1.3, 1.8), '#f4f4ff'); P.stroke([[-6 + k * 3, 2], [-6 + k * 3, 5]], '#c8cce4', 1, c); }
  } else if (n === 1) {
    // a very famous crown on a very plain hook
    P.stroke([[0, -10], [0, -5]], D, 1.2, c);
    put(poly([[-6, 4], [-7, -4], [-3, 0], [0, -6], [3, 0], [7, -4], [6, 4]]), BRASS[1]);
    for (const x of [-4, 0, 4]) P.detail(ell(x, 2, 0.9, 0.9), '#f04c70', c);
  } else if (n === 2) {
    // a candle in a bottle
    put(rect(-10, 6, 20, 6), '#8c5448');
    put(smooth([[-3, 6], [-3, 1], [-1.2, -1], [1.2, -1], [3, 1], [3, 6]], 4), '#5cb488');
    put(rect(-1, -5, 2, 4), '#fff4dc');
    P.detail(ell(0, -7, 1.4, 2.4), '#fff8c0', c);
  } else if (n === 3) {
    // a hammock with a toe out of it
    put(smooth([[-10, -3], [-4, 2], [4, 3], [10, -3], [5, 6], [-5, 6]], 5), '#78b8ec');
    put(ell(6, -1.6, 1.5, 2), '#f0b48c');
    put(ell(-5, 0, 3, 2.4), '#a86c50');
  } else if (n === 4) {
    // three paintings of the same lady
    for (const [x, y, r] of [[-5, -2, 0.1], [2, 0, -0.06], [6.6, -3, 0.1]]) { put(rect(x - 3, y - 4, 6, 8), BRASS[1]); P.detail(rect(x - 2, y - 3, 4, 6), '#6c8cb8', c); P.detail(ell(x, y - 0.6, 1.2, 1.5), '#f8d0b0', c); P.detail(ell(x, y + 2.4, 1.8, 1.4), '#c84c70', c); void r; }
  } else {
    // pots of pink paint, ready for next week
    for (const [x, y, q] of [[-5, 5, 1], [4, 5, 1.1], [-0.6, -1.4, 0.9]]) { put(rect(x - 4 * q, y - 5 * q, 8 * q, 6.4 * q), '#e8ecf4'); put(ell(x, y - 5 * q, 4 * q, 1.5 * q), PAINTS.pink[1]); }
  }
}, { lw: 1 });
export const curtain = (c) => piece(`hb:curtain:${c}`, [-12, -11, 12, 11], (P) => {
  const o = ell(0, 0, 9.6, 9.6);
  P.detail(o, lin(-10, 0, 10, 0, [[0, c], [1, mixHex(c, '#4a2454', 0.35)]]));
  for (let x = -8; x < 10; x += 4) P.stroke(cr([[x, -10], [x + 0.8, 0], [x - 0.4, 10]], false, 4), rgba('#3c1c44', 0.32), 1.3, { clip: o });
  for (let k = 0; k < 6; k++) P.detail(ell(-7 + 14 * hash(k), -7 + 14 * hash(k + 7), 1, 1), rgba('#ffffff', 0.8), { clip: o });
}, { lw: 0.8 });

// a gangplank from one deck to the next: (0, 0) to (w, dy), cleats nailed across it
export const gangplank = (w, dy, n) => piece(`hb:gang:${w}:${dy}:${n}`, [-12, Math.min(0, dy) - 8, w + 12, Math.max(0, dy) + 20], (P) => {
  const a = Math.atan2(dy, w);
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const q = (d, v) => [d * c - v * s, d * s + v * c];
  const l = Math.hypot(w, dy);
  const b = P.add(poly([q(-8, -1.4), q(l + 8, -1.4), q(l + 7, 9), q(-7, 9)]), lin(0, Math.min(0, dy), 0, Math.max(0, dy) + 9, [[0, RAW[0]], [0.4, RAW[1]], [1, RAW[2]]]), true, { lw: 1.9, lc: INK });
  P.stroke([q(-6, 4), q(l + 6, 4.4)], rgba(RAW[3], 0.6), 1.1, { clip: b });
  P.stroke([q(-6, 0.4), q(l + 6, 0.4)], rgba('#ffffff', 0.7), 1.4, { clip: b });
  for (let d = 8; d < l - 2; d += 13) P.add(poly([q(d, -3), q(d + 4.4, -3), q(d + 4.4, 9.6), q(d, 9.6)]), PAINTS.coral[1], true, { lw: 1.2, lc: PAINTS.coral[4] });
}, { out: INK });

// ---------- the boardwalk over the bay ----------
export const walk = (w, n, deep) => piece(`hb:walk:${w}:${n}:${deep}`, [-8, -10, w + 8, deep + 6], (P) => {
  for (let x = 24; x < w; x += 72) {
    const p = P.add(poly([[x - 6, 8], [x + 6, 8], [x + 7, deep], [x - 7, deep]]), lin(x - 7, 0, x + 7, 0, [[0, TAR[1]], [0.35, TAR[0]], [1, TAR[3]]]), true, { lw: 2, lc: TAR[4] });
    for (let k = 0; k < 4; k++) P.stroke(cr([[x - 4 + k * 2.6, 14], [x - 4.4 + k * 2.8, deep * 0.5], [x - 4 + k * 2.6, deep]], false, 3), rgba(TAR[4], 0.4), 0.9, { clip: p });
    for (let k = 0; k < 3; k++) P.add(poly(ribbon([[x - 7.6, 30 + k * 4], [x + 7.6, 32 + k * 4]], () => 3.4, { n: 2 })), ROPE[1], true, { lw: 1, lc: ROPE[4] });
    P.detail(rect(x - 8, 66, 16, 7), rgba('#58b898', 0.8), { clip: p, blur: 0.6 });
    for (let k = 0; k < 5; k++) P.add(ell(x - 5 + k * 2.5, 72 + 4 * hash(x + k), 1.7, 1.5), k % 2 ? '#f0e4d8' : '#c8b8c4', true, { lw: 0.8, lc: TAR[4] });
  }
  for (let x = 24; x < w - 60; x += 72) P.stroke([[x + 6, 46], [x + 66, 14]], TAR[3], 5);
  for (let x = 24; x < w - 60; x += 72) P.stroke([[x + 6, 45], [x + 66, 13]], TAR[1], 2.4);
  P.add(rect(-6, 8, w + 12, 8), lin(0, 8, 0, 16, [[0, RAW[2]], [1, RAW[3]]]), true, { lw: 1.7, lc: INK });
  let k = 0;
  for (let x = -4; x < w + 2; k++) {
    const l = 15 + 5 * hash(n * 9 + k);
    const c = hash(n + k * 2.1);
    const C = c > 0.86 ? PAINTS.sky : c > 0.76 ? PAINTS.pink : c < 0.1 ? PAINTS.butter : RAW;
    P.add(soft(x, -1.6 + 0.7 * hash(k), l - 0.6, 11, 2), lin(0, -2, 0, 9, [[0, mixHex(C[1], C[0], 0.65)], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.3, lc: INK });
    P.stroke([[x + 2, 0.6], [x + l - 3, 0.6]], rgba('#ffffff', 0.6), 1);
    for (const q of [3, l - 4]) P.detail(ell(x + q, 4.6, 0.9, 0.9), C[4]);
    x += l;
  }
}, { out: INK });

// ---------- the stone docks ----------
export const dock = (w, n, deep, key = '') => piece(`hb:dock:${w}:${n}:${deep}:${key}`, [-6, -8, w + 6, deep + 4], (P) => {
  const wall = rect(0, 8, w, deep);
  P.detail(wall, lin(0, 8, 0, deep, [[0, STONE[2]], [0.5, STONE[3]], [1, mixHex(STONE[3], TAR[2], 0.6)]]));
  let y = 10;
  for (let r = 0; y < deep; r++) {
    const h = 21 + 5 * hash(r * 3 + 2);
    // (counted along the whole dock, so the stones run on past each stretch's end)
    for (let q = Math.floor((n * w) / 46) - 1; q * 46 < (n + 1) * w + 46; q++) {
      const x0 = q * 46 + 14 * hash(q * 1.7 + r) + (r % 2) * 20 - n * w;
      const x1 = (q + 1) * 46 + 14 * hash((q + 1) * 1.7 + r) + (r % 2) * 20 - n * w;
      if (x1 < -2 || x0 > w + 2) continue;
      const t = hash(q * 2.3 + r * 7.7);
      const c = mixHex(STONE[1], t > 0.5 ? STONE[2] : '#c8b4cc', 0.3 + 0.5 * t);
      const s = soft(x0 + 0.8, y + 0.8, x1 - x0 - 1.6, h - 1.6, 4);
      P.add(s, lin(0, y, 0, y + h, [[0, mixHex(c, STONE[0], 0.4)], [0.5, c], [1, mixHex(c, STONE[3], 0.55)]]), true, { lw: 1.5, lc: STONE[4], clip: wall, lineClip: wall });
      P.stroke([[x0 + 5, y + 3.4], [x1 - 7, y + 3.4]], rgba('#ffffff', 0.5), 1.3, { clip: wall });
      for (let k = 0; k < 4; k++) P.detail(ell(lerp(x0 + 6, x1 - 6, hash(q + k * 3 + r)), y + 6 + (h - 10) * hash(q * 2 + k + r), 1.4, 1), rgba(STONE[4], 0.28), { clip: wall });
    }
    y += h;
  }
  P.detail(rect(0, 62, w, 14), rgba('#4cae94', 0.62), { blur: 1.6, clip: wall });
  for (let q = Math.floor((n * w) / 15); q * 15 < (n + 1) * w; q++) {
    const x = q * 15 + 12 * hash(q) - n * w;
    P.detail(poly(ribbon(cr([[x, 64], [x + 2, 72], [x - 1, 78 + 10 * hash(q + 3)]], false, 4), (u) => 4.4 * (1 - 0.6 * u), { n: 1 })), q % 2 ? '#3c9c88' : '#68c4a0', { clip: wall });
  }
  // the capstones, worn pale by forty years of boots
  for (let q = Math.floor((n * w) / 34) - 1; q * 34 < (n + 1) * w + 34; q++) {
    const x = q * 34 - n * w;
    const s = soft(x + 0.6, -2, 32.8, 12.5, 3);
    const clip = rect(0, -8, w, 24);
    P.add(s, lin(0, -2, 0, 10, [[0, '#fffaf0'], [0.4, STONE[0]], [1, STONE[1]]]), true, { lw: 1.6, lc: STONE[4], clip, lineClip: clip });
    P.stroke([[x + 4, 0.8], [x + 29, 0.8]], '#ffffff', 1.4, { clip });
  }
}, { out: INK });
// an iron ring in the wall with a line made fast to it
export const ring = () => piece('hb:ring', [-12, -6, 12, 24], (P) => {
  P.add(ell(0, 0, 4, 4), IRON[1], true, { lw: 1.4, lc: IRON[4] });
  const r = new Path2D();
  r.ellipse(0, 10, 8, 9, 0, 0, TAU);
  r.ellipse(0, 10, 5, 6, 0, 0, TAU, true);
  P.add(r, lin(-8, 0, 8, 18, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.4, lc: IRON[4] });
}, { out: INK });

// ---------- the rail behind the street ----------
// turned posts and a fat painted handrail, `w` of it
export const rail = (w, c, n) => piece(`hb:rail:${w}:${c}:${n}`, [-6, -42, w + 6, 4], (P) => {
  const C = PAINTS[c];
  for (let x = 12; x < w; x += 22) {
    P.add(smooth([[x - 2.4, 2], [x - 4, -8], [x - 2, -14], [x - 3.6, -22], [x - 2, -31], [x + 2, -31], [x + 3.6, -22], [x + 2, -14], [x + 4, -8], [x + 2.4, 2]], 4), lin(x - 4, 0, x + 4, 0, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true, { lw: 1.4, lc: TAR[4] });
  }
  P.add(soft(-3, -38, w + 6, 8, 4), c === 'tar' ? lin(0, -38, 0, -30, [[0, TAR[0]], [1, TAR[2]]]) : lin(0, -38, 0, -30, [[0, '#ffffff'], [0.5, C[0]], [1, C[1]]]), true, { lw: 1.6, lc: TAR[4] });
  P.add(rect(-3, -4, w + 6, 5), c === 'tar' ? TAR[2] : C[2], true, { lw: 1.4, lc: TAR[4] });
}, { out: INK });
// a rope rail along the boardwalk and the docks: posts with a line drooping between
export const roperail = (w) => piece(`hb:roperail:${w}`, [-8, -44, w + 8, 4], (P) => {
  rope(P, [[0, -32], [w * 0.5, -20], [w, -32]], 3.4);
  for (const x of [0, w]) {
    const p = P.add(poly([[x - 4, 2], [x - 3.6, -36], [x + 3.6, -36], [x + 4, 2]]), lin(x - 4, 0, x + 4, 0, [[0, TAR[0]], [1, TAR[2]]]), true, { lw: 1.6, lc: TAR[4] });
    enamel(P, poly([[x - 6, -40], [x + 6, -40], [x + 6, -20], [x, -18], [x - 6, -21]]), PAINTS.pink, [x - 4, -38, x + 4, -20], { clip: p, line: false, marks: 2, shine: 0 });
    P.add(soft(x - 5, -41, 10, 6, 2.4), '#ffffff', true, { lw: 1.4, lc: TAR[4] });
  }
}, { out: INK });

// ---------- what floats under the town ----------
// "a rock", with two oars
export const rock = () => piece('hb:rock', [-40, -30, 40, 12], (P) => {
  const b = P.add(smooth([[-32, 6], [-30, -6], [-20, -12], [-14, -22], [2, -25], [14, -18], [26, -12], [32, 4], [20, 8], [-20, 8]], 6), lin(0, -24, 0, 8, [[0, '#dcd4e8'], [0.5, '#a89cc0'], [1, '#6c5c8c']]), true, { lw: 2, lc: '#2c2048' });
  for (const l of [[[-12, -20], [-8, -8], [-14, 4]], [[6, -24], [10, -10], [4, 2]], [[-28, -4], [-18, -2], [-8, -8]]]) P.stroke(cr(l, false, 5), rgba('#4c3c6c', 0.5), 1.4, { clip: b });
  P.detail(ell(-8, -18, 9, 3, -0.3), rgba('#ffffff', 0.6), { clip: b });
  // the canvas it's made of, laced up the side, and the word that explains it
  for (let k = 0; k < 4; k++) { P.stroke([[17, -13 + k * 5], [23, -11 + k * 5]], ROPE[1], 1.6, { clip: b }); P.stroke([[23, -13 + k * 5], [17, -11 + k * 5]], ROPE[1], 1.6, { clip: b }); }
  brushWord(P, 'ROCK', -5, -1, 9, '#4c3c6c', { seed: 4, drips: 0, wet: false, fat: 0.2 });
}, { out: INK });
export const oar = () => piece('hb:oar', [-4, -4, 30, 5], (P) => {
  P.add(poly(ribbon([[0, 0], [20, 0]], () => 2.4, { n: 2 })), RAW[1], true, { lw: 1.2, lc: RAW[4] });
  P.add(ell(23, 0, 6, 3.2), PAINTS.mint[1], true, { lw: 1.3, lc: PAINTS.mint[4] });
}, { out: INK });
