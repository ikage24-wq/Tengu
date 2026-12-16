// What grows in the wild: every find you gather, pick, chop or reap, painted (2026-12-16, after the player's "i want all to
// feel from the same game not a cheap asset flip"; the old ones were pixel shapes with dark rims, one clump for all herbs).
// Painted with the maps' own kit (bossart/kit.js): outlines in a thing's own deeper colour, soft broad light from the
// upper left, no faces. Each find is its own plant, built of parts that move on their own (a sprig, a leaf, a hanging
// cherry, a petal), and each part grows back by itself, one after the other, so nothing ever swaps from one picture to the
// next. The rock to mine is render/orespot.js; which plant stands where and what state it's in: render/gathering.js.
//   WILD[find or kind](ctx, x, y, s): (x, y) the floor under it; s: { time, wx (its place in the world), tier, g (0 just
//   used .. 1 ready), ready, jolt, picked, fell, dir, find }
//   WILD_TALL[find or kind]: how high it stands, for the hint over it
// Used by: render/gathering.js (all maps), tools/spots-sheet.html (every one of them in every state).
import { TAU, cr, poly, ell, lin, rad, ribbon, rgba, mixHex, lerp, clamp, piece, drawPiece, drawPlanted, OWN } from './bossart/kit.js';
import { crown } from './farkit.js';
import { hash, lean } from './propkit.js';

const SOFT = { out: OWN, lw: 1.7 };
const { sin, cos, PI } = Math;
// (these stand rooted in any floor, petals or planks or sand: never "planted", their feet stretched down)
const P0 = (key, box, build) => {
  const pc = piece(`wild:${key}`, box, build, SOFT);
  pc.plant = false;
  return pc;
};

// ---------- placing a part ----------
// (while a felled tree fades its parts are drawn without their outlines, or they'd show through each other)
let fading = false;
// (`root`: it stands in the floor: cut off just under the floor's line, so no bottom edge of it ever shows)
function put(ctx, pc, x, y, { a = 0, k = 1, kx = k, alpha = 1, root = false } = {}) {
  if (k < 0.03 || alpha < 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  if (a) ctx.rotate(a);
  if (k !== 1 || kx !== 1) ctx.scale(kx, k);
  if (alpha < 0.999) ctx.globalAlpha *= alpha;
  if (fading) drawPiece(ctx, pc, 'fill');
  else if (root) drawPlanted(ctx, pc, 0.8);
  else {
    drawPiece(ctx, pc, 'line');
    drawPiece(ctx, pc, 'fill');
  }
  ctx.restore();
}
// how far part `i` of `n` has grown when the whole plant has grown `g`: one after the other, each swelling a touch past
// its size and settling
function grown(g, i, n, share = 0.5) {
  if (g >= 1) return 1;
  const u = clamp((g - (n > 1 ? (i / (n - 1)) * (1 - share) : 0)) / share, 0, 1);
  return u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.12 * sin(PI * u) * u;
}
const sway = (s, k, lag = 0, seed = 0) => k * lean(s.time, s.wx, lag, seed);
// The soft shadow a plant stands in; from here on nothing of it is drawn lower than `dig` under the floor's line (its
// stalks go into the ground, never past it). (render/gathering.js saves and restores the canvas round every spot.)
const shade = (ctx, x, y, w, dig = 0.8) => {
  ctx.save();
  ctx.translate(x, y + 0.6);
  ctx.scale(1, 0.16);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, 'rgba(92,62,110,0.3)');
  g.addColorStop(1, 'rgba(92,62,110,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-w, -w, w * 2, w * 2);
  ctx.restore();
  if (dig == null) return;
  ctx.beginPath();
  ctx.rect(x - 100, y - 160, 200, 160 + dig);
  ctx.clip();
};
function glow(ctx, x, y, r, c, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(0.45, rgba(c, a * 0.4));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- shapes ----------
const G = { // greens: [light, upper, middle, shade]
  clover: ['#e4f8a4', '#a4e07c', '#62bc72', '#3c8c6c'],
  mint: ['#dcfcd4', '#96e6b4', '#54c09c', '#34907c'],
  silver: ['#f4faf0', '#cfe2dc', '#9cbcc4', '#6c8ca4'],
  teal: ['#d0fae0', '#7cdcc0', '#40b0a8', '#2c8090'],
  deep: ['#d4f09c', '#86cc80', '#4a9e78', '#347264'],
  kelp: ['#e0ec88', '#9cc870', '#54986c', '#346c64'],
  cactus: ['#e2f4a8', '#a0d888', '#5cb084', '#3c8476'],
};
// a leaf from (x, y) along `a`, `len` long, `w` broad, its middle bowed sideways by `bend`
function leaf(P, x, y, len, w, a, C, { bend = 0, rib = 0.5, line = true, full = 0.8 } = {}) {
  const at = (u, v) => [x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v];
  const mid = [at(0, 0), at(len * 0.5, bend), at(len, bend * 0.4)];
  const p = poly(ribbon(mid, (u) => w * sin(PI * u ** full) + 0.3, { n: 8, caps: 3 }));
  const up = sin(a) < 0 ? -1 : 1;
  P.add(p, lin(...at(len * 0.1, up * -w * 0.2), ...at(len, 0), [[0, C[2]], [0.55, C[1]], [1, mixHex(C[0], C[1], 0.4)]]), line, { lw: 1.5 });
  // (its shaded half, under the rib)
  const s = cos(a) >= 0 ? 1 : -1;
  P.detail(poly(ribbon([at(0, s * w * 0.28), at(len * 0.5, bend + s * w * 0.32), at(len, bend * 0.4)], (u) => w * 0.5 * sin(PI * u) + 0.2, { n: 6, caps: 3 })), rgba(C[3], 0.34), { clip: p, blur: 0.4 });
  if (rib) P.detail(poly(ribbon(mid, (u) => 0.8 * (1 - u) + 0.15, { n: 8, caps: 3 })), rgba('#ffffff', rib), { clip: p });
  return p;
}
const stalk = (P, pts, w, C, line = true) => {
  const p = poly(ribbon(pts, (u) => w * (1 - u * 0.35), { n: 8, caps: 3 }));
  P.add(p, lin(-w, 0, w, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), line, { lw: 1.3 });
  return p;
};
// a heart-shaped leaflet, its point at (x, y), along `a`
const heart = (x, y, r, a, q = 0.82) => {
  const pts = cr([[0, 0], [r * 0.62, -r * 0.78], [r * 1.34, -r * 0.62], [r * 1.5, -r * 0.1], [r * 1.22, 0], [r * 1.5, r * 0.1], [r * 1.34, r * 0.62], [r * 0.62, r * 0.78]], true, 5);
  return poly(pts.map(([u, v]) => [x + cos(a) * u - sin(a) * v, y + (sin(a) * u + cos(a) * v) * q]));
};
function cloverHead(P, x, y, r, n, a0, C) {
  for (let k = 0; k < n; k++) {
    const a = a0 + (k / n) * TAU;
    const p = heart(x, y, r, a);
    const tip = [x + cos(a) * r * 1.4, y + sin(a) * r * 1.15];
    P.add(p, lin(x, y, ...tip, [[0, C[2]], [0.6, C[1]], [1, mixHex(C[0], C[1], 0.45)]]), true, { lw: 1.4 });
    // the pale chevron every clover wears
    const q = heart(x, y, r * 0.7, a);
    P.detail(q, rgba(C[0], 0.6), { clip: p });
    P.detail(heart(x, y, r * 0.52, a), rgba(C[2], 0.8), { clip: p });
  }
  P.detail(ell(x, y, r * 0.12, r * 0.1), rgba(C[0], 0.9));
}
const ball = (P, x, y, rx, ry, C, line = true) => {
  const p = ell(x, y, rx, ry);
  P.add(p, rad(x - rx * 0.35, y - ry * 0.45, Math.max(rx, ry) * 1.6, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), line, { lw: 1.4 });
  return p;
};
// leaves lying round a plant's foot, so its root never shows
const rosette = (key, C, list, box = [-16, -9, 16, 3]) => P0(`foot:${key}`, box, (P) => {
  for (const [x, len, w, a] of list) leaf(P, x, 0.6, len, w, a, C, { bend: cos(a) > 0 ? -1.4 : 1.4 });
});

// ---------- herbs ----------
// Each: `foot` (always there, cut or not), `sprigs` [piece, dx, angle, size], how much they sway, where the twinkles sit.
const SPRIG = {
  clover: (v) => P0(`clover:${v}`, [-12, -30, 12, 2], (P) => {
    const C = G.clover;
    const h = [20, 16, 19][v];
    stalk(P, [[0, 1], [1.6, -h * 0.5], [0, -h]], 1.7, C);
    if (v === 0) cloverHead(P, 0, -h - 0.5, 6, 4, PI / 4, C);
    if (v === 1) cloverHead(P, 0, -h, 5, 3, -PI / 2, C);
    if (v === 2) {
      // its flower: a pompom of little tubes, white going to pink
      const W = ['#ffffff', '#ffeaf2', '#f4b4d4', '#d488bc'];
      for (const [n, r, q] of [[9, 4.2, 0.4], [7, 2.8, 0.1], [4, 1.2, 0]]) for (let k = 0; k < n; k++) {
        const a = PI + (k / (n - 1)) * PI;
        leaf(P, cos(a) * r * 0.4, -h + 1.4 - r * 0.2, 4.4 + r * 0.5, 2.6, a, [W[0], mixHex(W[0], W[1], q), W[2], W[3]], { rib: 0 });
      }
      leaf(P, 0, -h + 2, 5, 2, 0.5, C);
      leaf(P, 0, -h + 2, 5, 2, PI - 0.5, C);
    }
  }),
  sea_kelp: (v) => P0(`kelp:${v}`, [-10, -36, 14, 3], (P) => {
    const C = G.kelp;
    const h = [32, 25, 19][v];
    const line = [[0, 2], [-2.6, -h * 0.28], [2.4, -h * 0.58], [v === 1 ? -3 : 3, -h]];
    const p = poly(ribbon(line, (u) => (5.6 - v * 0.6) * (0.55 + 0.45 * sin(PI * u)) * (1 + 0.2 * sin(u * 26 + v)) * (u > 0.8 ? 1 - ((u - 0.8) / 0.2) * 0.7 : 1), { n: 16 }));
    P.add(p, lin(0, -h, 0, 0, [[0, C[0]], [0.4, C[1]], [0.85, C[2]], [1, C[3]]]), true);
    P.detail(poly(ribbon(line.map(([x, y]) => [x + 1.5, y]), () => 2, { n: 12 })), rgba(C[3], 0.3), { clip: p, blur: 0.6 });
    P.detail(poly(ribbon(line, (u) => 1.1 * (1 - u * 0.6), { n: 12 })), rgba('#fbffd0', 0.6), { clip: p });
    P.detail(poly(ribbon(line.map(([x, y]) => [x - 1.9, y]), () => 0.8, { n: 12 })), rgba('#ffffff', 0.45), { clip: p });
    if (v < 2) for (const [u, q] of [[0.4, 1], [0.66, -1]]) ball(P, q * 4.4, -h * u, 2, 2.2, [C[0], C[1], C[2]]);
  }),
  chanterelle: (v) => P0(`chant:${v}`, [-14, -28, 14, 3], (P) => {
    const C = ['#fff2b8', '#ffd26a', '#f8a448', '#d27448'];
    const h = [22, 15, 10][v];
    const w = [10.5, 8, 6][v];
    const b = poly(cr([[-2.2, 1.4], [-2, -h * 0.4], [-w * 0.42, -h * 0.72], [-w, -h], [0, -h + 1.6], [w, -h], [w * 0.42, -h * 0.7], [2.2, -h * 0.38], [2.6, 1.4]], true, 6));
    P.add(b, lin(-w, -h, w * 0.6, 0, [[0, C[1]], [0.5, mixHex(C[1], C[2], 0.5)], [1, C[2]]]), true);
    // the folds running down into the stem
    for (let k = -3; k <= 3; k++) P.detail(poly(ribbon([[k * w * 0.28, -h + 1], [k * w * 0.12, -h * 0.66], [k * 0.45, -h * 0.28]], (u) => 1.1 * (1 - u) + 0.2, { n: 5 })), rgba(k < 1 ? C[0] : C[3], k < 1 ? 0.7 : 0.42), { clip: b });
    const top = poly(cr([[-w - 0.6, -h - 0.4], [-w * 0.62, -h - 3.4], [-w * 0.1, -h - 2.2], [w * 0.4, -h - 3.8], [w + 0.4, -h - 0.8], [w * 0.62, -h + 1.8], [w * 0.1, -h + 1], [-w * 0.5, -h + 2]], true, 6));
    P.add(top, lin(-w, -h - 3, w, -h + 2, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true);
    P.detail(ell(0.4, -h - 0.8, w * 0.46, 1.2), rgba(C[3], 0.5), { clip: top, blur: 0.7 });
    P.detail(ell(-w * 0.5, -h - 1.9, w * 0.3, 0.7, -0.2), rgba('#ffffff', 0.8), { clip: top, blur: 0.3 });
  }),
  temple_mint: (v) => P0(`mint:${v}`, [-13, -32, 13, 2], (P) => {
    const C = G.mint;
    const h = [24, 18, 14][v];
    stalk(P, [[0, 1], [0.8, -h * 0.5], [0, -h]], 1.7, C);
    const n = [4, 3, 3][v];
    for (let k = 0; k < n; k++) {
      const y = -h * (0.18 + (0.74 * k) / (n - 1));
      const q = 1 - 0.42 * (k / (n - 1));
      for (const d of [1, -1]) leaf(P, 0, y, 10 * q, 5 * q, d > 0 ? -0.36 - k * 0.12 : PI + 0.36 + k * 0.12, C, { bend: d * -0.8 });
    }
    if (v < 2) for (let k = 0; k < 4; k++) for (const d of [-1, 1]) ball(P, d * (2 - k * 0.4), -h - 1 - k * 1.8, 1.6 - k * 0.2, 1.3, ['#ffffff', '#f2e4ff', '#c8acec']);
    else leaf(P, 0, -h, 5, 2.6, -PI / 2, C);
  }),
  duskcap: (v) => P0(`dusk:${v}`, [-13, -30, 13, 3], (P) => {
    const h = [20, 14, 9][v];
    const w = [10, 7.6, 5.4][v];
    const st = poly(ribbon([[0, 1.6], [-1, -h * 0.5], [0, -h]], (u) => w * 0.42 * (1 - 0.3 * u), { n: 8 }));
    P.add(st, lin(-2, 0, 3, 0, [[0, '#fbfff4'], [0.6, '#cfe8ee'], [1, '#9cb4dc']]), true);
    P.detail(ell(0, -h + 2, w * 0.4, 5), rgba('#8ffbe4', 0.6), { clip: st, blur: 1.4 });
    // its gills, lit from inside, then the cap
    const gill = ell(0, -h + 0.6, w * 0.86, 2.4);
    P.add(gill, lin(0, -h - 1, 0, -h + 3, [[0, '#4fb8bc'], [1, '#c4fff0']]), true);
    for (let k = -3; k <= 3; k++) P.stroke([[k * w * 0.1, -h - 0.6], [k * w * 0.26, -h + 2.6]], rgba('#ffffff', 0.7), 0.5, { clip: gill });
    const cap = poly(cr([[-w, -h + 0.8], [-w * 0.86, -h - w * 0.46], [-w * 0.3, -h - w * 0.86], [w * 0.36, -h - w * 0.84], [w * 0.9, -h - w * 0.4], [w, -h + 0.8], [w * 0.4, -h - 0.4], [-w * 0.4, -h - 0.4]], true, 6));
    P.add(cap, lin(-w, -h - w, w, -h, [[0, '#c8fff0'], [0.4, '#76e0d4'], [1, '#5a90d0']]), true);
    P.detail(ell(w * 0.4, -h, w * 0.7, 3), rgba('#4a64b8', 0.36), { clip: cap, blur: 1.6 });
    for (const [x, y, r] of [[-0.4, -0.5, 0.17], [0.16, -0.66, 0.13], [0.5, -0.3, 0.14], [-0.08, -0.2, 0.1]]) P.detail(ell(x * w, -h + y * w, r * w * 1.2, r * w), rgba('#f4fff0', 0.95), { clip: cap });
  }),
  moon_thyme: (v) => P0(`thyme:${v}`, [-9, -26, 9, 2], (P) => {
    const C = G.silver;
    const h = [20, 16, 12][v];
    const d = v === 1 ? -1 : 1;
    const at = (u) => [d * 3 * sin(u * 2), 1 - u * h];
    stalk(P, [at(0), at(0.5), at(1)], 1.3, ['#e8dcf0', '#c0acd0', '#9c88b8', '#7c6ca0']);
    for (let k = 0; k < 7; k++) {
      const [x, y] = at(0.14 + k * 0.1);
      const q = 1 - k * 0.07;
      for (const e of [1, -1]) leaf(P, x, y, 4.6 * q, 2.8 * q, e > 0 ? -0.5 : PI + 0.5, C, { rib: 0.35 });
    }
    const [x, y] = at(1);
    for (const [dx, dy, r] of [[-2, 1.4, 1.7], [2, 1.2, 1.7], [0, 0.4, 2], [-1.3, -1.4, 1.6], [1.3, -1.6, 1.6], [0, -3, 1.4]]) ball(P, x + dx, y + dy, r, r, ['#ffffff', '#dcd0ff', '#a49ae4']);
  }),
  crystal_truffle: (v) => P0(`truffle:${v}`, [-14, -22, 14, 3], (P) => {
    if (v < 2) {
      // shards standing up out of the ground behind it
      for (const [x, h, w, a] of v ? [[0, 13, 5, 0.1]] : [[-1, 20, 6.4, -0.1], [4, 13, 5, 0.4]]) {
        const t = [x + sin(a) * h, -cos(a) * h];
        const L = [x - w / 2 + sin(a) * h * 0.66, -h * 0.7];
        const R = [x + w / 2 + sin(a) * h * 0.66, -h * 0.68];
        const p = poly([[x - w * 0.42, 2], L, t, R, [x + w * 0.42, 2]]);
        P.add(p, lin(x - w, -h, x + w, 0, [[0, '#ffffff'], [0.4, '#cfeaff'], [1, '#9caaf0']]), true);
        P.detail(poly([[x + 0.4, 2], [x + 0.4 + sin(a) * h * 0.6, -h * 0.62], t, R, [x + w * 0.42, 2]]), rgba('#7c84dc', 0.38), { clip: p });
        P.detail(poly([[x - w * 0.26, 0], [L[0] + 1, L[1] + 1], [L[0] + 2, L[1]], [x - w * 0.02, 0]]), rgba('#ffffff', 0.85), { clip: p });
      }
      return;
    }
    const b = poly(cr([[-9, 1.4], [-10.4, -5], [-6.8, -11], [-1, -12.6], [5, -12], [9.6, -7.4], [9.4, 1.4]], true, 6));
    P.add(b, lin(-10, -12, 9, 0, [[0, '#f0dcf4'], [0.45, '#c0a0d0'], [1, '#8468ac']]), true);
    for (const [x, y, r] of [[-5, -7, 3.2], [0.6, -9, 3], [5.4, -5.4, 3.2], [-1.6, -3, 3.4], [-7.4, -1.6, 2.4], [4, -0.4, 2.6]]) {
      P.detail(ell(x + 0.5, y + 0.8, r, r * 0.9), rgba('#6a4c98', 0.3), { clip: b, blur: 0.7 });
      P.detail(ell(x, y, r * 0.86, r * 0.74), rgba('#e0c8ec', 0.75), { clip: b, blur: 0.5 });
    }
    for (const [x, y, r] of [[-4, -9.4, 1.3], [5, -8, 1], [-0.4, -4.6, 0.9]]) P.detail(poly([[x, y - r * 1.5], [x + r * 0.4, y - r * 0.4], [x + r * 1.5, y], [x + r * 0.4, y + r * 0.4], [x, y + r * 1.5], [x - r * 0.4, y + r * 0.4], [x - r * 1.5, y], [x - r * 0.4, y - r * 0.4]]), '#ffffff');
  }),
  steam_ginger: (v) => P0(`ginger:${v}`, [-15, -36, 15, 3], (P) => {
    const C = G.deep;
    if (v === 2) {
      // the flower: a cone of rosy scales
      stalk(P, [[0, 1], [0.6, -8], [0, -15]], 2, C);
      for (let r = 0; r < 4; r++) for (const d of r === 3 ? [0] : [-1, 1, 0]) leaf(P, d * (2.6 - r * 0.4), -13 - r * 3, 6.4 - r * 0.6, 5 - r * 0.6, -PI / 2 + d * 0.5, ['#fff0c4', '#ffac88', '#f06c74', '#c04878'], { rib: 0 });
      return;
    }
    const h = [30, 23][v];
    stalk(P, [[0, 1], [1, -h * 0.5], [0, -h]], 2, C);
    for (let k = 0; k < 4; k++) {
      const d = k % 2 ? 1 : -1;
      const y = -h * (0.3 + k * 0.2);
      leaf(P, 0, y, 14 - k * 1.4, 4.4, d > 0 ? -0.55 - k * 0.1 : PI + 0.55 + k * 0.1, C, { bend: d * 2 });
    }
    leaf(P, 0, -h + 1, 8, 3.4, -PI / 2, C);
  }),
  star_anise: (v) => P0(`anise:${v}`, [-15, -30, 15, 3], (P) => {
    const C = G.teal;
    const h = [19, 13][v % 2];
    stalk(P, [[0, 1], [-1, -h * 0.5], [0, -h]], 1.9, ['#e8d0b8', '#c8a08c', '#a07c7c', '#7c5c70']);
    for (const [u, len, a] of [[0.3, 11, -0.3], [0.36, 11, PI + 0.3], [0.7, 9, -0.7], [0.74, 9, PI + 0.7]]) leaf(P, 0, -h * u, len, 5, a, C, { bend: cos(a) > 0 ? -1 : 1 });
    // the pod: an eight-pointed star of little boats, a seed in each
    const r = v ? 6 : 7.4;
    const y = -h - 2;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + 0.2;
      leaf(P, cos(a) * r * 0.16, y + sin(a) * r * 0.16, r * 0.92, r * 0.5, a, ['#ffe6b0', '#f4b878', '#cc8058', '#94564c'], { rib: 0, full: 1.1 });
      P.detail(ell(cos(a) * r * 0.62, y + sin(a) * r * 0.62, r * 0.16, r * 0.1, a), '#fff0c0');
    }
    ball(P, 0, y, r * 0.2, r * 0.2, ['#fff0c4', '#f4bc7c', '#c47c54']);
  }),
};
const ginger = () => P0('gingerroot', [-14, -9, 14, 4], (P) => {
  const R = ['#fff0cc', '#f8cc98', '#dc9c74', '#b07464'];
  for (const [x, y, rx, ry] of [[-7, -1.4, 5, 3.6], [6, -1, 5.4, 3.4], [0, -3, 5.4, 4.6], [-10.5, -3.6, 2.4, 2.6], [10.5, -3.4, 2.2, 2.8]]) {
    const p = ball(P, x, y, rx, ry, R);
    P.stroke(cr([[x - rx * 0.5, y - ry * 0.6], [x - rx * 0.28, y], [x - rx * 0.5, y + ry * 0.6]], false, 3), rgba(R[3], 0.4), 0.6, { clip: p });
  }
  for (const x of [-10.5, 10.4]) P.detail(ell(x, -5.4, 1, 0.9), '#ff9ca8');
});
const moss = (key, C) => P0(`moss:${key}`, [-18, -9, 18, 4], (P) => {
  crown(P, 0, -0.6, 11, 2.2, 12, 4, [C[0], C[1], C[2]], 4, { line: true, shade: C[3], gloss: 0.5 });
});
const kelpHeap = () => P0('kelpheap', [-20, -9, 20, 4], (P) => {
  const C = G.kelp;
  for (const [pts, w] of [[[[-17, 1], [-9, -4], [-1, -1], [8, -5], [16, 0.6]], 5], [[[-12, 1.6], [-4, -3], [5, 0], [12, 1.4]], 5.4]]) {
    const p = poly(ribbon(pts, (u) => w * (0.6 + 0.4 * sin(PI * u)) * (1 + 0.12 * sin(u * 30)), { n: 12 }));
    P.add(p, lin(0, -6, 0, 3, [[0, C[1]], [0.6, C[2]], [1, C[3]]]), true);
    P.detail(poly(ribbon(pts.map(([x, y]) => [x, y - 1.1]), () => 0.9, { n: 10 })), rgba('#fbffd0', 0.55), { clip: p });
  }
  for (const [x, y] of [[-13, -2.4], [11, -4.4], [1, -3]]) ball(P, x, y, 2, 1.9, [C[0], C[1], C[2]]);
});
const FOOT = {
  clover: () => rosette('clover', G.clover, [[-2, 9, 4.6, PI + 0.14], [2, 9, 4.6, -0.14], [-1, 6, 4, PI + 0.8], [1, 6, 4, -0.8]]),
  sea_kelp: kelpHeap,
  chanterelle: () => moss('chant', G.deep),
  temple_mint: () => rosette('mint', G.mint, [[-1, 10, 4.6, PI + 0.16], [1, 10, 4.6, -0.16], [0, 6, 4, PI + 0.9], [0, 6, 4, -0.9]]),
  duskcap: () => moss('dusk', ['#c8f0d8', '#7cc4b4', '#5490a0', '#48648c']),
  moon_thyme: () => moss('thyme', G.silver),
  crystal_truffle: () => moss('truffle', ['#dcd4f8', '#aca8e0', '#8480c0', '#6460a0']),
  steam_ginger: ginger,
  star_anise: () => rosette('anise', G.teal, [[-1, 10, 5, PI + 0.16], [1, 10, 5, -0.16]]),
};
const HERBS = {
  clover: { at: [[1, -7, -0.34, 0.9], [2, 7.4, 0.3, 0.9], [1, 4.6, 0.14, 1.05], [2, -3.4, -0.1, 1.02], [0, 0.6, 0.02, 1.1]], sway: 0.1 },
  sea_kelp: { at: [[1, -8, -0.28, 1], [2, 8, 0.36, 1], [0, 1, 0.02, 1], [2, -4, -0.1, 1.1], [1, 5.4, 0.16, 0.92]], sway: 0.16 },
  chanterelle: { at: [[1, -8, -0.24, 1], [0, 1, 0.04, 1], [1, 9, 0.28, 0.86], [2, -3, -0.12, 1], [2, 5, 0.14, 0.8]], sway: 0.03 },
  temple_mint: { at: [[2, -7, -0.4, 1], [2, 7, 0.4, 1], [1, -4, -0.16, 1], [1, 4.6, 0.2, 1], [0, 0, 0, 1.04]], sway: 0.08 },
  duskcap: { at: [[1, -8, -0.16, 1], [0, 1, 0.03, 1], [1, 9, 0.18, 0.86], [2, -3.4, -0.1, 0.9]], sway: 0.02, light: ['#7ff4e0', 24, -15] },
  moon_thyme: { at: [[2, -10, -0.5, 1], [2, 10, 0.5, 1], [1, -6, -0.26, 1], [0, 6, 0.2, 0.92], [0, -2, -0.04, 1.06], [1, 2.6, 0.06, 0.9]], sway: 0.07 },
  crystal_truffle: { at: [[0, -7, -0.2, 1], [1, 9, 0.2, 1], [2, 0, 0, 1], [2, 11, 0.06, 0.56]], sway: 0, stiff: true },
  steam_ginger: { at: [[1, -6, -0.24, 1], [1, 6, 0.26, 0.92], [0, 0, 0, 1], [2, -10, -0.2, 0.9], [2, 10, 0.16, 1]], sway: 0.05 },
  star_anise: { at: [[1, -8, -0.34, 1], [1, 8, 0.36, 0.95], [0, 0, 0.02, 1.06]], sway: 0.06 },
};
function drawHerb(ctx, x, y, s) {
  const id = HERBS[s.find] ? s.find : s.tier === 1 ? 'clover' : s.tier === 4 ? 'star_anise' : 'temple_mint';
  const H = HERBS[id];
  shade(ctx, x, y, 20);
  if (H.light) glow(ctx, x, y + H.light[2], H.light[1], H.light[0], (0.42 + 0.1 * sin(s.time * 1.5 + s.wx)) * s.g);
  const jolt = 0.1 * s.jolt;
  const foot = FOOT[id]();
  if (id === 'crystal_truffle') put(ctx, foot, x, y);
  H.at.forEach(([v, dx, a, k], i) => {
    const q = grown(s.g, i, H.at.length);
    put(ctx, SPRIG[id](v), x + dx, y + 1, { a: a + sway(s, H.sway, 0.09 * i, i) + jolt * (1 + i * 0.3), k: k * q });
  });
  if (id !== 'crystal_truffle') put(ctx, foot, x, y);
  // the warm breath of the spring, off the ginger
  if (id === 'steam_ginger') for (let i = 0; i < 3; i++) {
    const u = (((s.time * 0.22 + i / 3 + s.wx * 0.013) % 1) + 1) % 1;
    glow(ctx, x + (i - 1) * 7 + 5 * sin(u * 5 + i), y - 6 - u * 34, 5 + u * 6, '#ffffff', 0.5 * sin(PI * u) * s.g);
  }
  // motes of light let go by the duskcaps
  if (id === 'duskcap') for (let i = 0; i < 5; i++) {
    const u = (((s.time * 0.16 + i / 5 + s.wx * 0.017) % 1) + 1) % 1;
    glow(ctx, x - 12 + 6 * i + 4 * sin(u * 6 + i * 2), y - 10 - u * 26, 2.4, '#d8fff4', 0.9 * sin(PI * u) * s.g);
  }
}

// ---------- the flowers that open at night ----------
// A stem and petals that are each a part of their own: they fold shut while it grows back, and breathe when it's open.
const NIGHT = {
  moonpetal: { C: ['#ffffff', '#f0ecff', '#c4bcf4', '#8c84d0'], len: 12, w: 7.6, n: 6, h: 22, light: '#d8d0ff', leaf: G.teal },
  foxfire_lily: { C: ['#fff0b8', '#ffc078', '#fc8458', '#cc4c64'], len: 14, w: 5.6, n: 6, h: 24, light: '#ffb070', leaf: G.deep, curl: 4.6 },
  starbloom: { C: ['#ffffff', '#fff2b0', '#fcd070', '#dc9858'], len: 13, w: 5, n: 5, h: 23, light: '#fff0a0', leaf: G.silver },
};
const nightPetal = (id) => P0(`night:${id}`, [-3, -9, 18, 9], (P) => {
  const N = NIGHT[id];
  const p = leaf(P, 0, 0, N.len, N.w, 0, [N.C[0], N.C[1], N.C[2], N.C[3]], { bend: 0, rib: 0.6, full: id === 'moonpetal' ? 1.15 : 0.95 });
  P.detail(ell(N.len * 0.12, 0, N.len * 0.34, N.w * 0.4), rgba(N.C[3], 0.3), { clip: p, blur: 1.2 });
  P.detail(ell(N.len * 0.7, -N.w * 0.16, N.len * 0.22, N.w * 0.14), rgba('#ffffff', 0.8), { clip: p, blur: 0.5 });
});
const nightStem = (id) => P0(`nightstem:${id}`, [-14, -28, 14, 3], (P) => {
  const N = NIGHT[id];
  stalk(P, [[0, 1.4], [-1.6, -N.h * 0.5], [0, -N.h]], 2, N.leaf);
  leaf(P, -0.6, -2, 13, 4.6, PI + 0.7, N.leaf, { bend: 2.4 });
  leaf(P, -0.6, -3, 12, 4.4, -0.62, N.leaf, { bend: -2.2 });
  leaf(P, -1.4, -N.h * 0.5, 7, 3, -0.9, N.leaf, { bend: -1 });
});
const flame = () => P0('foxflame', [-5, -12, 5, 3], (P) => {
  const p = poly(cr([[0, 2], [-3.4, -1], [-2.6, -5], [0.4, -10.6], [0.8, -6.6], [3.4, -3], [2.6, 0.8]], true, 6));
  P.add(p, lin(0, -10, 0, 2, [[0, '#ffe890'], [0.5, '#ffb45c'], [1, '#fff4c8']]), true);
  P.detail(ell(0, -1.4, 1.4, 2.4), '#ffffff', { clip: p, blur: 0.5 });
});
const littleStar = () => P0('littlestar', [-6, -6, 6, 6], (P) => {
  const pts = [];
  for (let k = 0; k < 10; k++) pts.push([cos((k / 10) * TAU - PI / 2) * (k % 2 ? 2.4 : 5), sin((k / 10) * TAU - PI / 2) * (k % 2 ? 2.4 : 5)]);
  const p = poly(cr(pts, true, 3));
  P.add(p, lin(-3, -5, 3, 5, [[0, '#ffffff'], [0.5, '#fff0a0'], [1, '#ffc868']]), true);
  P.detail(ell(-1, -1.4, 1.4, 1), rgba('#ffffff', 0.9), { clip: p });
});
function drawNight(ctx, x, y, s) {
  const id = NIGHT[s.find] ? s.find : 'moonpetal';
  const N = NIGHT[id];
  shade(ctx, x, y, 15);
  const a = sway(s, 0.07) + 0.06 * s.jolt;
  const k = 0.5 + 0.5 * grown(s.g, 0, 1, 1);
  const hx = x + sin(a) * N.h * k;
  const hy = y - cos(a) * N.h * k;
  const open = clamp((s.g - 0.45) / 0.55, 0, 1);
  const o = open * open * (3 - 2 * open) * (0.94 + 0.06 * sin(s.time * 1.2 + s.wx * 0.03));
  const b = o * (0.85 + 0.15 * sin(s.time * 1.6 + s.wx));
  glow(ctx, hx, hy, 46, N.light, 0.55 * b);
  glow(ctx, hx, hy, 24, '#ffffff', 0.75 * b);
  put(ctx, nightStem(id), x, y, { a, k });
  // the petals round the heart: the ones behind first, each a little behind the last in its breath
  const size = lerp(0.5, 1, grown(s.g, 0, 1, 1));
  const petal = (ang, i, back) => {
    const spread = lerp(0.14, 1, o) * (1 + 0.04 * sin(s.time * 1.2 + i * 1.3));
    // (shut, they all point up; open, they lie round like a star seen a little from above)
    put(ctx, nightPetal(id), hx, hy, { a: -PI / 2 + ang * spread + a, k: size * (back ? 1 : 0.94), kx: size * (back ? 1 : 0.94) * lerp(0.8, 1, o) });
  };
  for (let i = 0; i < N.n; i++) petal(((i + 0.5) / N.n - 0.5) * TAU, i, true);
  if (id === 'moonpetal') for (let i = 0; i < 5; i++) put(ctx, nightPetal(id), hx, hy, { a: -PI / 2 + ((i + 0.5) / 5 - 0.5) * TAU * lerp(0.1, 1, o) + PI / 5 + a, k: size * 0.6 });
  if (o > 0.3) {
    const q = (o - 0.3) / 0.7;
    if (id === 'foxfire_lily') put(ctx, flame(), hx, hy + 1, { a: 0.1 * sin(s.time * 3.1 + s.wx), k: q * (1 + 0.12 * sin(s.time * 7.3 + s.wx)), kx: q * (1 - 0.08 * sin(s.time * 7.3 + s.wx)) });
    else if (id === 'starbloom') put(ctx, littleStar(), hx, hy - 5 * q - 1.4 * sin(s.time * 1.8 + s.wx), { a: 0.3 * sin(s.time * 0.9), k: q });
    else glow(ctx, hx, hy, 5, '#fff6cc', 0.95 * q);
  }
}

// ---------- trees that bear fruit ----------
const FRUITS = {
  cherry: { crown: ['#fff2f4', '#ffc0d8', '#ec88b8'], shade: '#b868a8', bark: ['#e8c8b8', '#c09a94', '#94707c'] },
  shrine_plum: { crown: ['#e0f4a4', '#8ccc88', '#4c9c88'], shade: '#386c80', bark: ['#e0c8bc', '#b09494', '#80687c'] },
  snow_peach: { crown: ['#f4fff4', '#b8e4d0', '#7cbcc0'], shade: '#5c8cac', bark: ['#eadcdc', '#bca8b4', '#8c7c98'], snow: true },
};
const fruitTrunk = (id) => P0(`ftrunk:${id}`, [-26, -56, 26, 4], (P) => {
  const B = FRUITS[id].bark;
  const fill = lin(-5, 0, 6, 0, [[0, B[0]], [0.5, B[1]], [1, B[2]]]);
  for (const pts of [[[0.4, -24], [8, -34], [15, -42]], [[0, -27], [-7, -36], [-13, -42]]]) P.add(poly(ribbon(pts, (u) => 3.2 - u * 1.4, { n: 8 })), fill, true);
  const p = poly(cr([[-8, 2], [-4, -2.6], [-2.8, -14], [-1.6, -28], [-1, -48], [1.6, -48], [2.4, -28], [3.2, -14], [4.6, -2.6], [8.4, 2]], true, 6));
  P.add(p, fill, true);
  P.band(p, [[-2, -2], [-1.4, -16], [-0.8, -36]], 1.3, rgba('#ffffff', 0.4), { blur: 0.4 });
  for (const [y, w] of [[-9, 3], [-19, 2.4], [-30, 2]]) P.detail(poly(ribbon([[-w * 0.2, y], [w * 0.8, y - 0.8]], () => 1, { n: 3 })), rgba(B[2], 0.6), { clip: p });
});
const CLUMPS = [[12, -43, 12, 6, 12], [-13, -42, 12, 6, 12], [1, -50, 16, 8, 18]]; // x, y, rx, ry, puffs
const fruitClump = (id, i) => P0(`fclump:${id}:${i}`, [-32, -24, 32, 20], (P) => {
  const F = FRUITS[id];
  const [, , rx, ry, n] = CLUMPS[i];
  const all = crown(P, 0, 0, rx, ry, n, 6.4, F.crown, i * 3 + 2, { line: true, shade: F.shade, gloss: 0.5 });
  if (id === 'cherry') for (let k = 0; k < 7; k++) {
    const a = k * 2.4 + i;
    const [x, y] = [cos(a) * rx * 0.8 * hash(k + i), sin(a) * ry * hash(k * 3 + i)];
    for (let q = 0; q < 5; q++) P.detail(ell(x + cos((q / 5) * TAU + a) * 1.5, y + sin((q / 5) * TAU + a) * 1.4, 1.2, 1), rgba('#ffffff', 0.95), { clip: all });
    P.detail(ell(x, y, 0.8, 0.7), '#ff94b4', { clip: all });
  }
  else for (let k = 0; k < 8; k++) leaf(P, (hash(k * 5 + i) - 0.5) * rx * 2, (hash(k * 7 + i) - 0.5) * ry * 1.8, 5.4, 3, -0.3 - 2.4 * hash(k * 2), [F.crown[0], mixHex(F.crown[0], F.crown[1], 0.6), F.crown[1], F.crown[2]], { line: false, rib: 0.3 });
  if (F.snow) {
    const pts = [];
    for (let k = 0; k <= 10; k++) pts.push([lerp(-rx * 1.15, rx * 1.15, k / 10), -ry * 0.1 - 3 - 6 * sin((k / 10) * PI) + (k % 2 ? 4.6 : 0)]);
    P.detail(poly(cr([...pts, [rx * 1.4, -ry * 4], [-rx * 1.4, -ry * 4]], true, 5)), rgba('#ffffff', 0.95), { clip: all, blur: 0.3 });
  }
});
// a fruit hanging from (0, 0) on its stem
const fruit = (id) => P0(`fruit:${id}`, [-9, -2, 9, 20], (P) => {
  const st = ['#d8ec98', '#9cc878', '#6ca070', '#4c7868'];
  if (id === 'cherry') {
    for (const [x, y] of [[3.4, 12.6], [-3, 14]]) {
      P.stroke(cr([[0, 0], [x * 0.5, 5], [x, y - 2]], false, 5), st[2], 0.9);
      const b = ball(P, x, y, 3.5, 3.4, ['#ffa8ac', '#f4526e', '#b82c60']);
      P.detail(ell(x - 1.2, y - 1.3, 1, 0.7, -0.5), '#ffffff', { clip: b });
    }
    leaf(P, 0, 0.4, 6, 3, 0.3, st);
    return;
  }
  const C = id === 'shrine_plum' ? ['#f8a0b4', '#c84878', '#7c3474'] : ['#fff0d0', '#ffb8a4', '#f07c90'];
  P.stroke([[0, 0], [0.3, 6]], st[3], 1.1);
  const b = poly(cr([[0, 6.4], [3.6, 5.4], [5.4, 9], [4, 13.6], [0, 15.4], [-4, 13.6], [-5.4, 9], [-3.6, 5.4]], true, 6));
  P.add(b, rad(-1.8, 8, 9, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.4 });
  P.detail(poly(ribbon([[0.6, 6], [2.2, 10], [0.6, 15]], () => 0.9, { n: 6 })), rgba(C[2], 0.5), { clip: b });
  P.detail(ell(-2.2, 8.4, 1.5, 1, -0.5), rgba('#ffffff', 0.85), { clip: b });
  leaf(P, 0, 1.6, 8, 3.8, 0.4, st);
});
const HANG = [[-15, -40], [13, -40], [-1, -41]];
function fruitTree(ctx, x, y, s) {
  const id = FRUITS[s.find] ? s.find : 'cherry';
  shade(ctx, x, y, 20);
  const a = sway(s, 0.025, 0.2) + 0.03 * s.jolt;
  put(ctx, fruitTrunk(id), x, y, { a: a * 0.3 });
  const clump = (i) => put(ctx, fruitClump(id, i), x + CLUMPS[i][0] - a * CLUMPS[i][1], y + CLUMPS[i][1] + 0.7 * sin(s.time * 1.1 + i * 2 + s.wx), { a: a * 1.4 + sway(s, 0.03, 0.3 + i * 0.2, i) });
  clump(0);
  clump(1);
  HANG.forEach(([dx, dy], i) => {
    if (s.picked && i === 2) return; // (the one in her hand)
    const sw = 0.12 * sin(s.time * 1.7 + s.wx * 0.05 + i * 1.9) + sway(s, 0.12, 0.5 + i * 0.1, i) + 0.2 * s.jolt;
    put(ctx, fruit(id), x + dx - a * dy, y + dy, { a: sw, k: grown(s.g, i, 3) });
  });
  clump(2);
}

// ---------- berries ----------
const BERRIES = {
  whisperberry: { crown: ['#e0f0b4', '#94c8a0', '#5c98a0'], shade: '#506ca4', berry: ['#e8dcff', '#a890fc', '#6c54c4'] },
  cloudberry: { crown: ['#f0f8c0', '#a8d8a4', '#6cacA8'.toLowerCase()], shade: '#5c88b0', berry: ['#fff4c8', '#ffc468', '#ec8c54'] },
};
const bushClump = (id, i) => P0(`bclump:${id}:${i}`, [-30, -26, 30, 22], (P) => {
  const B = BERRIES[id];
  const [rx, ry, n] = [[13, 9, 14], [13, 8, 14], [15, 8, 18]][i];
  crown(P, 0, 0, rx, ry, n, 7, B.crown, i * 2 + 5, { line: true, shade: B.shade, gloss: 0.45 });
  for (let k = 0; k < 10; k++) {
    const d = -0.3 - 2.5 * hash(k * 2 + i);
    leaf(P, (hash(k * 5 + i) - 0.5) * rx * 2.1, (hash(k * 7 + i) - 0.4) * ry * 1.9, 7, 4.4, d, [B.crown[0], mixHex(B.crown[0], B.crown[1], 0.55), B.crown[1], B.crown[2]], { rib: 0.4, line: k % 2 === 0 });
  }
});
const berry = (id) => P0(`berry:${id}`, [-8, -3, 8, 14], (P) => {
  const B = BERRIES[id].berry;
  if (id === 'cloudberry') {
    // one fat amber berry of few big drops, its sepals turned back
    for (const [x, y] of [[-3, 5], [3, 5], [0, 3.4], [-1.9, 8.4], [1.9, 8.4], [0, 6.4]]) {
      const b = ball(P, x, y, 2.9, 2.8, B);
      P.detail(ell(x - 0.9, y - 1, 0.8, 0.6), rgba('#ffffff', 0.9), { clip: b });
    }
    for (const a of [0.2, 0.9, PI - 0.2, PI - 0.9]) leaf(P, 0, 1.6, 4.6, 2, a, G.clover, { rib: 0 });
    return;
  }
  for (const [x, y, r] of [[-3.4, 4, 2.8], [3.2, 4.6, 2.8], [-1, 8.6, 2.9], [2.8, 10, 2.3]]) {
    P.stroke([[0, 0], [x, y - r * 0.6]], '#8ca49c', 0.8);
    const b = ball(P, x, y, r, r, B);
    P.detail(ell(x - 0.9, y - 1, 0.8, 0.6), rgba('#ffffff', 0.95), { clip: b });
    P.detail(ell(x, y + r * 0.62, 0.7, 0.4), rgba(B[2], 0.9), { clip: b });
  }
});
const BUSH_AT = [[13, -13], [-13, -12], [0, -25]];
const BERRY_AT = [[-18, -20], [17, -22], [-8, -34], [9, -33], [-1, -21]];
function berryBush(ctx, x, y, s) {
  const id = BERRIES[s.find] ? s.find : 'whisperberry';
  shade(ctx, x, y, 28);
  const a = sway(s, 0.03, 0.1) + 0.04 * s.jolt;
  BUSH_AT.forEach(([dx, dy], i) => put(ctx, bushClump(id, i), x + dx - a * dy, y + dy, { a: a + sway(s, 0.02, 0.2 + 0.15 * i, i) }));
  BERRY_AT.forEach(([dx, dy], i) => {
    if (s.picked && i === 4) return;
    put(ctx, berry(id), x + dx - a * dy, y + dy, { a: 0.12 * sin(s.time * 1.6 + i * 2.1 + s.wx) + sway(s, 0.1, 0.3, i) + 0.2 * s.jolt, k: grown(s.g, i, 5) });
  });
}
// wild strawberries: a heap of three-fold leaves, the berries hanging out over its edge on their runners
const strawLeaf = (v) => P0(`strawleaf:${v}`, [-14, -32, 14, 3], (P) => {
  const h = [23, 17, 12][v];
  stalk(P, [[0, 1], [1, -h * 0.5], [0, -h]], 1.5, G.clover);
  for (const a of [PI - 0.06, 0.06, -PI / 2]) {
    const p = leaf(P, 0, -h, 10, 8, a, G.clover, { rib: 0.6, full: 0.95 });
    for (const q of [0.35, 0.6, 0.82]) for (const d of [-1, 1]) P.detail(poly(ribbon([[cos(a) * 10 * q, -h + sin(a) * 10 * q], [cos(a + d * 0.5) * 10 * (q + 0.16), -h + sin(a + d * 0.5) * 10 * (q + 0.16)]], () => 0.4, { n: 2 })), rgba('#ffffff', 0.4), { clip: p });
  }
});
const strawberry = () => P0('strawberry', [-8, -3, 8, 16], (P) => {
  P.stroke([[0, -1], [0, 3]], '#7cb078', 1.1);
  const b = poly(cr([[0, 2.6], [4.6, 3], [5.8, 6.6], [3.2, 11.4], [0, 14.4], [-3.2, 11.4], [-5.8, 6.6], [-4.6, 3]], true, 6));
  P.add(b, rad(-2, 5.4, 11, [[0, '#ffb0a4'], [0.4, '#fc5c6c'], [1, '#c43064']]), true);
  for (const [x, y] of [[-2.6, 6], [1, 5.4], [3.6, 7.2], [-0.8, 8.8], [1.9, 10.2], [-2.4, 10]]) P.detail(ell(x, y, 0.5, 0.75), '#ffe8a8', { clip: b });
  P.detail(ell(-3, 5.4, 1.3, 0.8, -0.7), rgba('#ffffff', 0.85), { clip: b });
  for (const a of [0.14, 0.8, PI - 0.14, PI - 0.8, PI / 2]) leaf(P, 0, 2.2, 5, 2.4, a, G.clover, { rib: 0 });
});
const strawFlower = () => P0('strawflower', [-6, -6, 6, 6], (P) => {
  for (let k = 0; k < 5; k++) leaf(P, 0, 0, 5, 4.2, (k / 5) * TAU - PI / 2, ['#ffffff', '#ffffff', '#f0e0f0', '#c8a8d0'], { rib: 0 });
  ball(P, 0, 0, 1.6, 1.5, ['#fff6c0', '#ffd668', '#eca450']);
});
function strawberries(ctx, x, y, s) {
  shade(ctx, x, y, 24);
  const a = (i) => sway(s, 0.07, 0.08 * i, i) + 0.06 * s.jolt;
  for (const [i, [v, dx, r, k]] of [[1, -11, -0.44, 1], [1, 11, 0.44, 1], [0, 3, 0.1, 1.04], [0, -5, -0.16, 0.94]].entries()) put(ctx, strawLeaf(v), x + dx, y + 1, { a: r + a(i), k });
  for (const [i, [v, dx, r, k]] of [[2, -6, -0.3, 1], [2, 8, 0.32, 1], [2, 1, 0, 0.9]].entries()) put(ctx, strawLeaf(v), x + dx, y + 1, { a: r + a(i + 4), k });
  for (const [i, [dx, dy]] of [[-15, -18], [15, -19], [-4, -17], [5, -27]].entries()) if (!(s.picked && i === 3)) put(ctx, strawberry(), x + dx, y + dy, { a: 0.14 * sin(s.time * 1.6 + i * 2 + s.wx) + a(i), k: 1.08 * grown(s.g, i, 4) });
  for (const [dx, dy, k] of [[-9, -31, 0.9], [8, -9, 0.8]]) put(ctx, strawFlower(), x + dx + a(1) * 20, y + dy, { a: 0.1 * sin(s.time + dx), k });
}

// ---------- the prickle pear ----------
const cactus = () => P0('cactus', [-22, -46, 22, 4], (P) => {
  const C = G.cactus;
  const pad = (x, y, rx, ry, a) => {
    const p = ell(x, y, rx, ry, a);
    P.add(p, lin(x - rx, y - ry, x + rx, y + ry, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), true);
    P.detail(ell(x + rx * 0.4, y + ry * 0.4, rx * 0.9, ry * 0.8, a), rgba(C[3], 0.3), { clip: p, blur: 1.8 });
    P.detail(ell(x - rx * 0.4, y - ry * 0.36, rx * 0.26, ry * 0.42, a), rgba('#ffffff', 0.45), { clip: p, blur: 0.8 });
    for (const [u, v] of [[-0.5, 0.2], [0.1, -0.5], [0.46, 0], [-0.04, 0.34]]) for (const d of [-0.5, 0, 0.5]) P.stroke([[x + u * rx, y + v * ry], [x + u * rx + sin(d + a) * 2, y + v * ry - cos(d) * 2]], rgba('#fff8e0', 0.95), 0.5);
  };
  pad(-9.4, -21, 6, 8.6, -0.36);
  pad(8.6, -23, 6.2, 9, 0.34);
  pad(0, -9, 8.6, 11, 0);
  pad(0.6, -32, 5.8, 8.4, 0.06);
});
const pear = () => P0('pear', [-5, -10, 5, 2], (P) => {
  const b = poly(cr([[-1.6, 1], [-3.4, -3.4], [-2.4, -7.2], [0, -7.8], [2.4, -7.2], [3.4, -3.4], [1.6, 1]], true, 5));
  P.add(b, rad(-1, -5, 8, [[0, '#ffd0e0'], [0.5, '#fc80ac'], [1, '#c44c90']]), true);
  P.detail(ell(0, -7.4, 1.9, 0.8), rgba('#b03c80', 0.5), { clip: b });
  P.detail(ell(-1.4, -4.8, 0.7, 1.3, 0.2), rgba('#ffffff', 0.85), { clip: b });
});
const cactusFlower = () => P0('cactusflower', [-7, -9, 7, 2], (P) => {
  for (const a of [-0.5, -2.64, -1, -2.14, -1.57]) leaf(P, 0, 0, 6.6, 3.8, a, ['#fffbd0', '#ffe884', '#f8bc58', '#d88850'], { rib: 0 });
});
function pricklePear(ctx, x, y, s) {
  shade(ctx, x, y, 19);
  const a = sway(s, 0.012, 0.3) + 0.03 * s.jolt;
  put(ctx, cactus(), x, y, { a });
  for (const [i, [dx, dy, r]] of [[-13, -27, -0.5], [-8, -29, -0.2], [13, -30, 0.5], [7.4, -31, 0.1], [4.6, -38.6, 0.4]].entries()) if (!(s.picked && i === 4)) put(ctx, pear(), x + dx - a * dy, y + dy, { a: r + a, k: grown(s.g, i, 5) });
  put(ctx, cactusFlower(), x - 1 + a * 39, y - 39, { a: -0.1 + a, k: 0.4 + 0.6 * s.g });
}

// ---------- honey ----------
const HIVE = { arm: [13, -47] };
const hivePost = () => P0('hivepost', [-16, -58, 24, 4], (P) => {
  const fill = lin(-10, 0, 8, 0, [[0, '#ecd0b4'], [0.5, '#c49c84'], [1, '#946c74']]);
  const p = poly(ribbon([[-8, 2], [-9, -18], [-7, -38], [2, -49], [17, -48]], (u) => 6.4 - u * 3.6, { n: 10 }));
  P.add(p, fill, true);
  P.band(p, [[-10, 0], [-10.6, -18], [-8.4, -38], [1, -50]], 1.2, rgba('#ffffff', 0.45), { blur: 0.4 });
  for (const y of [-10, -24, -35]) P.detail(poly(ribbon([[-9, y], [-6.6, y + 1]], () => 1, { n: 3 })), rgba('#805c6c', 0.5), { clip: p });
  for (const [x, y, l, a] of [[-7, -38, 9, PI + 0.5], [-4, -44, 10, -2], [4, -49, 9, -1.1], [15, -48, 9, -0.5], [17, -48, 7, 0.5]]) leaf(P, x, y, l, 4.6, a, G.clover);
});
// the hive, hanging from (0, 0): paper wrapped round and round, a comb bursting out of its side
const hive = () => P0('hive', [-16, -3, 16, 34], (P) => {
  const W = ['#fff2c4', '#fcd488', '#eca85c', '#bc7850'];
  P.stroke([[0, -2], [0, 3]], W[3], 2);
  const body = poly(cr([[0, 1.4], [6, 4], [11.4, 11], [12.6, 18], [9, 25.4], [3, 29.6], [-3, 29.6], [-9, 25.4], [-12.6, 18], [-11.4, 11], [-6, 4]], true, 6));
  P.add(body, lin(-12, 4, 12, 26, [[0, W[0]], [0.45, W[1]], [1, W[2]]]), true, { lw: 1.9 });
  for (const [y, w] of [[7.4, 10], [12.4, 13], [17.8, 13.4], [23, 11.6]]) {
    const ln = cr([[-w, y - 1.4], [0, y + 2], [w, y - 1.4]], false, 8);
    P.detail(poly(ribbon(ln, () => 2.4, { n: 1 })), rgba(W[3], 0.28), { clip: body, blur: 0.7 });
    P.detail(poly(ribbon(ln.map(([x, v]) => [x, v + 1.8]), () => 1, { n: 1 })), rgba('#ffffff', 0.6), { clip: body });
  }
  P.detail(ell(7, 20, 7, 11), rgba(W[3], 0.26), { clip: body, blur: 3 });
  const hole = ell(-1, 20.6, 3.8, 3.3);
  P.add(hole, rad(-1, 21.6, 4.4, [[0, '#c06c40'], [1, '#804844']]), true, { lw: 1.4 });
  // the comb
  const comb = poly(cr([[4.4, 7.6], [9.4, 8], [12.6, 12.6], [11, 17], [6, 16], [3.4, 11.8]], true, 5));
  P.add(comb, '#ffe9a4', true, { lw: 1.3 });
  for (const [x, y] of [[6, 10], [9.4, 10.4], [4.9, 13], [8, 13.4], [11.2, 13.6], [6.8, 16]]) P.detail(poly(Array.from({ length: 6 }, (_, k) => [x + cos((k / 6) * TAU) * 1.5, y + sin((k / 6) * TAU) * 1.4])), '#f4a83c', { clip: comb });
});
// honey running out of the doorway, (0, 0) its lip; how far it runs is how full the hive is
const honeyRun = () => P0('honeyrun', [-6, -3, 6, 16], (P) => {
  const p = poly(cr([[-4, -1.6], [4, -1.6], [3.6, 2], [2.2, 4.4], [1.8, 9.6], [0.6, 11.6], [-0.7, 9.4], [-1.2, 5.4], [-2.2, 4.6], [-2.8, 7], [-3.8, 6.4], [-4, 2]], true, 5));
  P.add(p, lin(0, -2, 0, 11, [[0, '#fff0a0'], [0.4, '#ffc848'], [1, '#f09c34']]), true, { lw: 1.4 });
  P.detail(poly(ribbon([[-2.4, -0.4], [-1.8, 2.6]], () => 1.1, { n: 3 })), rgba('#ffffff', 0.9), { clip: p });
  P.detail(poly(ribbon([[0.6, 4], [0.6, 8.6]], () => 0.8, { n: 3 })), rgba('#ffffff', 0.75), { clip: p });
});
const honeyDrop = () => P0('honeydrop', [-3, -5, 3, 4], (P) => {
  const p = poly(cr([[0, -4], [1.9, 0], [0, 2.4], [-1.9, 0]], true, 5));
  P.add(p, lin(0, -4, 0, 2, [[0, '#ffe890'], [1, '#f4a43c']]), true, { lw: 1.2 });
  P.detail(ell(-0.6, -0.2, 0.5, 0.8), '#ffffff', { clip: p });
});
const bee = () => P0('bee', [-7, -5, 7, 5], (P) => {
  const b = ell(0, 0, 4.4, 3.4, 0.08);
  P.add(b, rad(-0.8, -1.4, 6, [[0, '#fff0a8'], [0.6, '#ffcf60'], [1, '#f0a048']]), true, { lw: 1.3 });
  for (const [x, w] of [[-1.8, 1.4], [0.8, 1.5]]) P.detail(poly(ribbon([[x, -4], [x - 0.6, 0], [x, 4]], () => w, { n: 5 })), '#8c5c58', { clip: b });
  P.detail(ell(-0.8, -2.1, 2, 0.8), rgba('#ffffff', 0.6), { clip: b });
});
const beeWing = () => P0('beewing', [-3, -7, 3, 1], (P) => P.add(poly(cr([[0, 0], [-2, -3.2], [0, -6], [2, -3.2]], true, 5)), lin(0, -6, 0, 0, [[0, rgba('#ffffff', 0.95)], [1, rgba('#dcecff', 0.8)]]), true, { lw: 1, lc: '#a8b4d0' }));
function honey(ctx, x, y, s) {
  shade(ctx, x - 6, y, 15);
  const a = sway(s, 0.07, 0.3) + 0.05 * sin(s.time * 1.5 + s.wx) + 0.12 * s.jolt;
  put(ctx, hivePost(), x, y, { a: 0.01 * s.jolt });
  const [hx, hy] = [x + HIVE.arm[0] - 2, y + HIVE.arm[1] + 1];
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(a);
  put(ctx, hive(), 0, 0);
  put(ctx, honeyRun(), -1, 22.6, { k: 0.2 + 0.8 * grown(s.g, 0, 1, 1), kx: 0.6 + 0.4 * s.g });
  if (s.ready) {
    // a drop swells at the end of the run, lets go and falls
    const d = (((s.time * 0.4 + s.wx * 0.013) % 1) + 1) % 1;
    if (d < 0.7) put(ctx, honeyDrop(), -0.4, 34 + d, { k: 0.3 + d });
    else put(ctx, honeyDrop(), -0.4, 34.7 + (d - 0.7) ** 2 * 150, { k: 1, alpha: 1 - (d - 0.7) / 0.3 });
  }
  ctx.restore();
  const n = s.ready ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const t = s.time * (0.9 + 0.17 * i) + i * 2.1 + s.wx * 0.01;
    const bx = hx + cos(t) * (17 + 3 * i) + sin(t * 2.3) * 2;
    const by = hy + 14 + sin(t * 1.3) * 10 + cos(t * 3.1) * 2;
    const d = sin(t) < 0 ? 1 : -1;
    const fl = sin(s.time * 46 + i * 2);
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(d, 1);
    put(ctx, beeWing(), -0.4, -2, { a: -0.7 - 0.35 * fl, alpha: 0.75 });
    put(ctx, bee(), 0, 0, { a: 0.12 * cos(t * 1.3) });
    put(ctx, beeWing(), 0.6, -2, { a: 0.05 + 0.4 * fl, alpha: 0.95 });
    ctx.restore();
  }
}

// ---------- trees to chop ----------
// oak, maple, cedar, skywood: a trunk and heaps of leaves that each move on their own; chopped, a stump, and a young tree
// coming up behind it till it has outgrown it.
const WOODS = [
  { id: 'oak', bark: ['#ecd2b4', '#c09c84', '#8c6c70'], crown: ['#ecf8a8', '#98d47c', '#58a478'], shade: '#3c7c78', clumps: [[14, -49, 12, 7, 12], [-14, -48, 12, 7, 12], [0, -60, 15, 9, 18], [1, -47, 13, 5, 10]] },
  { id: 'maple', bark: ['#f0ccb8', '#c08c84', '#8c6070'], crown: ['#ffe4a4', '#ff9c74', '#dc5c74'], shade: '#a84478', clumps: [[13, -49, 12, 7, 12], [-13, -50, 12, 8, 12], [1, -62, 13, 9, 16], [0, -48, 13, 5, 10]] },
  { id: 'cedar', bark: ['#f4cca8', '#cc8c78', '#946070'], crown: ['#d4f4b8', '#74c0a0', '#408894'], shade: '#38647c', tiers: true },
  { id: 'skywood', bark: ['#ffffff', '#dccef0', '#a494cc'], crown: ['#ffffff', '#d8ecff', '#a8bcf0'], shade: '#9c8cdc', clumps: [[14, -50, 13, 6, 12], [-14, -48, 12, 6, 12], [1, -62, 14, 8, 18], [0, -47, 12, 4, 9]] },
];
const trunk = (t) => P0(`trunk:${t}`, [-28, -62, 28, 4], (P) => {
  const W = WOODS[t - 1];
  const B = W.bark;
  const fill = lin(-7, 0, 8, 0, [[0, B[0]], [0.45, B[1]], [1, B[2]]]);
  if (!W.tiers) for (const pts of [[[1, -28], [9, -38], [15, -48]], [[-0.4, -31], [-8, -40], [-14, -48]]]) P.add(poly(ribbon(pts, (u) => 4 - u * 2, { n: 8 })), fill, true);
  const p = poly(cr([[-12, 2.4], [-6, -2.6], [-4.4, -13], [-3.2, -30], [-2, -58], [2, -58], [3.4, -30], [4.8, -13], [6.6, -2.6], [12.6, 2.4]], true, 6));
  P.add(p, fill, true);
  P.band(p, [[-4.6, -2], [-3, -16], [-2, -40]], 1.8, rgba('#ffffff', 0.4), { blur: 0.5 });
  P.detail(poly(ribbon([[6, 0], [3.6, -14], [2.6, -50]], () => 3, { n: 6 })), rgba(B[2], 0.4), { clip: p, blur: 1 });
  if (t === 4) for (const [x, y, w] of [[-1, -9, 5], [1.4, -19, 4], [-1, -30, 3.6]]) P.detail(poly(ribbon([[x - w / 2, y], [x + w / 2, y - 0.6]], () => 1.2, { n: 3 })), rgba('#8c7cc0', 0.5), { clip: p });
  else {
    for (const pts of [[[-2.6, -4], [-1.4, -14], [-2, -24]], [[1.6, -8], [2.2, -20], [0.8, -32]], [[4.6, -1], [3.6, -9], [3.2, -15]]]) P.detail(poly(ribbon(pts, (u) => 1 * sin(PI * u) + 0.1, { n: 8 })), rgba(B[2], 0.6), { clip: p });
    if (t === 1) { P.detail(ell(0.2, -19, 1.8, 2.6), rgba(B[2], 0.55), { clip: p }); P.detail(ell(0.1, -19, 0.9, 1.5), rgba('#6c4c5c', 0.5), { clip: p }); }
  }
});
const woodClump = (t, i) => P0(`wclump:${t}:${i}`, [-34, -28, 34, 24], (P) => {
  const W = WOODS[t - 1];
  const [, , rx, ry, n] = W.clumps[i];
  const all = crown(P, 0, 0, rx, ry, n, t === 4 ? 8 : 6.6, W.crown, i * 3 + t, { line: true, shade: W.shade, gloss: t === 4 ? 0.7 : 0.45 });
  const C = [W.crown[0], mixHex(W.crown[0], W.crown[1], 0.6), W.crown[1], W.crown[2]];
  if (t === 1) for (let k = 0; k < 9; k++) leaf(P, (hash(k * 5 + i) - 0.5) * rx * 2.2, (hash(k * 7 + i) - 0.5) * ry * 2, 6, 3.6, -0.3 - 2.5 * hash(k * 2 + i), C, { line: false, rib: 0.35 });
  if (t === 2) for (let k = 0; k < 8; k++) {
    // five-pointed maple leaves
    const [x, y, a] = [(hash(k * 5 + i) - 0.5) * rx * 2.2, (hash(k * 7 + i) - 0.5) * ry * 2, -PI / 2 + (hash(k * 3) - 0.5) * 2];
    for (const [d, l] of [[0, 5.2], [0.8, 4.6], [-0.8, 4.6], [1.6, 3], [-1.6, 3]]) P.detail(poly(ribbon([[x, y], [x + cos(a + d) * l, y + sin(a + d) * l]], (u) => 2.4 * sin(PI * u ** 0.8) + 0.2, { n: 4, caps: 3 })), rgba(k % 2 ? C[0] : C[1], 0.85));
  }
  if (t === 4) P.detail(ell(0, ry, rx * 1.2, ry * 0.7), rgba('#c8a8f0', 0.35), { clip: all, blur: 3 });
});
// one tier of the cedar: a skirt of soft boughs
const tierOf = (i) => P0(`cedartier:${i}`, [-28, -24, 28, 10], (P) => {
  const W = WOODS[2];
  const w = [22, 18, 13.4, 9][i];
  const h = [17, 16, 15, 14][i];
  const pts = [[0, -h]];
  const n = [7, 6, 5, 4][i];
  pts.push([w * 0.42, -h * 0.5]);
  for (let k = 0; k <= n; k++) {
    const u = 1 - (2 * k) / n;
    pts.push([u * w, 2.6 * (1 - u * u) + 1]);
    if (k < n) pts.push([(u - 1 / n) * w, 2.6 * (1 - u * u) - 2.6]);
  }
  pts.push([-w * 0.42, -h * 0.5]);
  const p = poly(cr(pts, true, 5));
  P.add(p, lin(-w * 0.6, -h, w * 0.6, 3, [[0, W.crown[0]], [0.42, W.crown[1]], [1, W.crown[2]]]), true);
  for (let k = 0; k < n; k++) {
    const u = 1 - (2 * k + 1) / n;
    P.detail(poly(ribbon(cr([[u * w * 0.2, -h * 0.7], [u * w * 0.62, -h * 0.34], [u * w * 1.02, 1.4]], false, 5), (q) => 3 * sin(PI * q) + 0.2, { n: 1 })), rgba(u < 0.1 ? W.crown[0] : W.shade, u < 0.1 ? 0.5 : 0.26), { clip: p, blur: 0.7 });
  }
  P.detail(ell(w * 0.3, 0, w * 0.8, h * 0.36), rgba(W.shade, 0.3), { clip: p, blur: 2 });
});
const stump = (t) => P0(`stump:${t}`, [-18, -14, 18, 4], (P) => {
  const B = WOODS[t - 1].bark;
  const p = poly(cr([[-12, 2.4], [-6.4, -1.6], [-5.2, -9], [5.4, -9.4], [7, -1.6], [12.6, 2.4]], true, 5));
  P.add(p, lin(-7, 0, 8, 0, [[0, B[0]], [0.45, B[1]], [1, B[2]]]), true);
  const c = ell(0.1, -9.2, 5.4, 2.1);
  P.add(c, lin(-5, -10, 5, -8, [[0, '#fff4d8'], [1, '#f0cc9c']]), true, { lw: 1.4 });
  for (const r of [0.7, 0.4]) P.detail(ell(0.1, -9.2, 5.4 * r, 2.1 * r), 'rgba(0,0,0,0)', { stroke: rgba('#c08c68', 0.7), slw: 0.5 });
  leaf(P, 5, -4, 6, 3, -0.8, G.clover);
});
const SKY_STAR = [[-9, -58], [12, -52], [3, -68]];
function tree(ctx, x, y, s, k, a) {
  const t = clamp(s.tier, 1, 4);
  const W = WOODS[t - 1];
  ctx.save();
  ctx.translate(x, y);
  if (k !== 1) ctx.scale(k, k);
  put(ctx, trunk(t), 0, 0, { a: a * 0.3, root: true });
  if (W.tiers) for (let i = 0; i < 4; i++) {
    const cy = -22 - i * 11;
    put(ctx, tierOf(i), -a * cy, cy, { a: a * 1.2 + sway(s, 0.022, 0.12 * i, i) });
  }
  else W.clumps.forEach(([cx, cy], i) => put(ctx, woodClump(t, i), cx - a * cy, cy + (t === 4 ? 1.4 : 0.6) * sin(s.time * (t === 4 ? 0.8 : 1.1) + i * 1.9 + s.wx), { a: a + sway(s, t === 4 ? 0.01 : 0.03, 0.2 + i * 0.17, i) }));
  if (t === 4) for (const [i, [sx, sy]] of SKY_STAR.entries()) put(ctx, littleStar(), sx, sy + sin(s.time * 1.3 + i * 2), { k: 0.5 + 0.12 * sin(s.time * 2 + i * 2.4), a: 0.2 * sin(s.time * 0.7 + i) });
  ctx.restore();
}
function wood(ctx, x, y, s) {
  shade(ctx, x, y, 24, null);
  const jolt = 0.04 * s.jolt;
  if (s.fell > 0) {
    // the last chop: it creaks, leans, then goes over away from her and is gone, and the stump stays
    put(ctx, stump(clamp(s.tier, 1, 4)), x, y, { root: true });
    const k = s.fell * s.fell;
    const u = clamp((s.fell - 0.72) / 0.28, 0, 1);
    ctx.save();
    ctx.globalAlpha *= 1 - u * u * (3 - 2 * u);
    fading = u > 0.02;
    ctx.translate(x + s.dir * 3, y - 8);
    ctx.rotate(s.dir * k * 1.35);
    ctx.translate(-x - s.dir * 3, -y + 8);
    tree(ctx, x, y, s, 1, jolt);
    fading = false;
    ctx.restore();
    return;
  }
  const a = sway(s, 0.018, 0.1) + jolt;
  if (s.g >= 1) return tree(ctx, x, y, s, 1, a);
  const k = lerp(0.2, 1, s.g * s.g * (3 - 2 * s.g));
  tree(ctx, x + 5 * (1 - s.g), y, s, k, a);
  // (the old stump sinks away as the young tree's foot grows over it)
  put(ctx, stump(clamp(s.tier, 1, 4)), x, y, { k: clamp((0.62 - s.g) / 0.24, 0, 1), kx: clamp((0.9 - s.g) / 0.5, 0, 1), root: true });
}

// ---------- fibre ----------
const FLUFF = ['#ffffff', '#fff6f2', '#dccce8'];
const cotton = (v) => P0(`cotton:${v}`, [-14, -34, 14, 3], (P) => {
  const B = ['#f0d8c0', '#c8a08c', '#a07c7c', '#785c6c'];
  const h = [24, 18][v];
  stalk(P, [[0, 1], [v ? 1.6 : -1, -h * 0.5], [0, -h]], 1.8, B);
  leaf(P, 0, -h * 0.36, 9, 5, -0.5, G.clover, { bend: -1 });
  leaf(P, 0, -h * 0.5, 9, 5, PI + 0.5, G.clover, { bend: 1 });
});
// a boll: four fat locks bursting out of their dry star (its stalk's end at (0, 0))
const boll = () => P0('boll', [-9, -14, 9, 4], (P) => {
  for (const a of [0.1, 0.8, PI - 0.8, PI - 0.1]) leaf(P, 0, -1, 7.6, 3, a, ['#f8e0c0', '#dcb494', '#b08878', '#80606c'], { rib: 0, bend: cos(a) > 0 ? 1.2 : -1.2 });
  const all = new Path2D();
  for (const [x, y, r] of [[-3.4, -4, 4], [3.4, -4, 4], [0, -2.4, 3.8], [-1.6, -7.8, 3.8], [2.2, -7.4, 3.6]]) all.addPath(ell(x, y, r, r * 0.94));
  P.add(all, lin(-5, -11, 5, 0, [[0, FLUFF[0]], [0.5, FLUFF[1]], [1, FLUFF[2]]]), true, { lc: '#b09cc0' });
  for (const pts of [[[0, 0], [-0.6, -4], [0.4, -8]], [[-5, -5.6], [-2.4, -5], [0, -5.6]], [[1, -5.4], [3.4, -5], [6, -6]]]) P.detail(poly(ribbon(pts, (u) => 1.3 * sin(PI * u) + 0.2, { n: 6 })), rgba('#b8a0d0', 0.42), { clip: all, blur: 0.5 });
  P.detail(ell(-2.6, -8.4, 2.2, 1.6), rgba('#ffffff', 0.9), { clip: all, blur: 0.6 });
});
const silkStone = () => P0('silkstone', [-20, -18, 20, 4], (P) => {
  const p = poly(cr([[-16, 2], [-15, -6], [-8, -13], [2, -14.4], [11, -11], [16, -4], [16.4, 2]], true, 6));
  P.add(p, lin(-14, -14, 12, 2, [[0, '#f0eaf4'], [0.5, '#c0b8d4'], [1, '#8c84ac']]), true);
  P.detail(ell(8, -1, 11, 7), rgba('#6c6498', 0.3), { clip: p, blur: 3 });
});
// a tuft of silk moss: long fine strands falling from (0, 0)
const silk = (v) => P0(`silk:${v}`, [-12, -6, 12, 18], (P) => {
  const C = ['#fdffe4', '#dcf6ac', '#a4dc98', '#68a898'];
  const n = 9;
  const l = [15, 12, 9][v];
  for (let k = 0; k < n; k++) {
    const u = (k / (n - 1)) * 2 - 1;
    const order = k % 2;
    P.add(poly(ribbon([[u * 5, -1], [u * 8.4, l * 0.36], [u * 8, l * (1 - 0.24 * u * u) - order * 2]], (q) => 3.4 * (1 - q * 0.8), { n: 8, caps: 3 })), lin(0, -2, 0, l, [[0, C[order]], [0.5, C[1 + order]], [1, C[2 + order * 0]]]), true, { lw: 1.2 });
  }
  crown(P, 0, -1, 5, 1.6, 8, 2.6, [C[0], C[1], C[2]], v, { line: true, shade: C[3], gloss: 0.7 });
});
const lotusPad = () => P0('lotuspad', [-22, -6, 22, 5], (P) => {
  const w = ell(0, 0.6, 20, 3.4);
  P.detail(w, lin(0, -3, 0, 4, [[0, rgba('#c8f4f8', 0.95)], [1, rgba('#7cc4dc', 0.9)]]));
  for (const [x, y, rx] of [[-9, 0, 8.4], [9, 0.8, 8]]) {
    const p = poly(cr([[x - rx, y], [x - rx * 0.5, y - 2.4], [x + rx * 0.5, y - 2.4], [x + rx, y], [x + rx * 0.5, y + 2], [x, y + 0.2], [x - rx * 0.5, y + 2]], true, 5));
    P.add(p, lin(0, y - 3, 0, y + 2, [[0, G.teal[0]], [0.5, G.teal[1]], [1, G.teal[2]]]), true);
  }
  for (const x of [-2, 14]) P.detail(ell(x, 2.4, 3, 0.4), rgba('#ffffff', 0.9));
});
const lotus = (v) => P0(`lotus:${v}`, [-12, -32, 12, 3], (P) => {
  const h = [23, 16][v];
  stalk(P, [[0, 1], [-1.4, -h * 0.5], [0, -h]], 1.9, G.teal);
  if (v) return;
  leaf(P, -1.2, -h * 0.5, 8, 3.6, -0.6, G.teal);
});
const lotusHead = () => P0('lotushead', [-12, -14, 12, 4], (P) => {
  const C = ['#fff6fa', '#ffd0e4', '#f094c0', '#c46ca8'];
  for (const [a, l] of [[-0.4, 10], [PI + 0.4, 10], [-0.9, 11], [PI + 0.9, 11], [-1.28, 11.6], [PI + 1.28, 11.6], [-PI / 2, 10.6]]) leaf(P, 0, 1, l, 5.4, a, C, { rib: 0.3 });
  ball(P, 0, -2, 2.6, 1.8, ['#fff8c8', '#ffe084', '#f0b45c']);
});
// silk threads drifting off the lotus and the moss
function threads(ctx, x, y, s, n, c) {
  ctx.strokeStyle = c;
  ctx.lineWidth = 0.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const [tx, ty] = [x + (i - (n - 1) / 2) * 8, y - 4 * (i % 2)];
    const w = 5 * sin(s.time * 0.9 + i * 1.7 + s.wx);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.bezierCurveTo(tx + 6 + w, ty - 3, tx + 8 - w, ty + 5, tx + 14 + w, ty + 1 + w * 0.4);
    ctx.stroke();
  }
}
const cloudStalk = (v) => P0(`cloudstalk:${v}`, [-10, -30, 10, 3], (P) => {
  const h = [22, 15][v];
  stalk(P, [[0, 1], [v ? 2 : -2, -h * 0.5], [0, -h]], 1.7, ['#ffffff', '#d4dcfc', '#a8b0e8', '#8488c8']);
  leaf(P, 0, -h * 0.36, 8, 4, -0.6, ['#ffffff', '#dce8ff', '#b0c4f4', '#8c9cdc'], { bend: -1 });
  leaf(P, 0, -h * 0.46, 8, 4, PI + 0.6, ['#ffffff', '#dce8ff', '#b0c4f4', '#8c9cdc'], { bend: 1 });
});
const cloudPuff = () => P0('cloudpuff', [-14, -12, 14, 9], (P) => {
  crown(P, 0, 0, 6, 2.4, 9, 4, ['#ffffff', '#f2f6ff', '#c0c8f4'], 3, { line: true, shade: '#b09ce4', gloss: 0.8 });
});
const FIBRES = [
  (ctx, x, y, s) => [[1, -8, -0.26, 1], [1, 8, 0.28, 1], [0, 0, 0, 1]].forEach(([v, dx, r, k], i) => {
    const a = r + sway(s, 0.08, 0.1 * i, i) + 0.08 * s.jolt;
    put(ctx, cotton(v), x + dx, y + 1, { a, k });
    const h = [24, 18][v];
    put(ctx, boll(), x + dx + sin(a) * h, y + 1 - cos(a) * h, { a: a + sway(s, 0.1, 0.3, i), k: [0.96, 1, 1.16][i] * grown(s.g, i, 3) });
  }),
  (ctx, x, y, s) => {
    put(ctx, silkStone(), x, y);
    [[1, -11, -8], [2, 12, -7], [0, 1, -13.4]].forEach(([v, dx, dy], i) => put(ctx, silk(v), x + dx, y + dy, { a: sway(s, 0.06, 0.2 * i, i) + 0.06 * s.jolt, k: lerp(0.3, 1, grown(s.g, i, 3)), kx: lerp(0.6, 1, grown(s.g, i, 3)) }));
    if (s.g > 0.9) threads(ctx, x - 6, y - 14, s, 3, 'rgba(250,255,236,0.85)');
  },
  (ctx, x, y, s) => {
    put(ctx, lotusPad(), x, y);
    [[1, -9, -0.2], [1, 9, 0.24], [0, 0, 0.02]].forEach(([v, dx, r], i) => {
      const a = r + sway(s, 0.07, 0.1 * i, i) + 0.06 * s.jolt;
      const h = [23, 16][v];
      put(ctx, lotus(v), x + dx, y, { a });
      put(ctx, lotusHead(), x + dx + sin(a) * h, y - cos(a) * h, { a: a * 1.5, k: [0.7, 0.72, 1][i] * grown(s.g, i, 3) });
    });
    if (s.g > 0.9) threads(ctx, x - 4, y - 24, s, 3, 'rgba(255,240,250,0.9)');
  },
  (ctx, x, y, s) => [[1, -9, -0.2, 0.9], [1, 9, 0.24, 0.96], [0, 0, 0.02, 1.2]].forEach(([v, dx, r, k], i) => {
    const a = r + sway(s, 0.07, 0.1 * i, i) + 0.06 * s.jolt;
    const h = [22, 15][v];
    put(ctx, cloudStalk(v), x + dx, y + 1, { a });
    // (the puffs float a little clear of their stalks, each in its own time)
    put(ctx, cloudPuff(), x + dx + sin(a) * h + sway(s, 5, 0.3, i), y - cos(a) * h - 5 - 1.8 * sin(s.time * 1.4 + i * 2.1 + s.wx), { a: 0.06 * sin(s.time + i), k: k * grown(s.g, i, 3) });
  }),
];
function fibre(ctx, x, y, s) {
  shade(ctx, x, y, 20, s.tier === 3 ? 5 : 0.8);
  FIBRES[clamp(s.tier, 1, 4) - 1](ctx, x, y, s);
}

// ---------- which is which ----------
export const WILD = {
  herb: drawHerb,
  duskcap: drawHerb,
  moonpetal: drawNight, foxfire_lily: drawNight, starbloom: drawNight,
  fruit: fruitTree,
  whisperberry: berryBush, cloudberry: berryBush,
  wild_strawberry: strawberries,
  prickle_pear: pricklePear,
  honey, wood,
  fiber: fibre,
};
export const WILD_TALL = { herb: 38, steam_ginger: 46, moonpetal: 46, foxfire_lily: 48, starbloom: 48, fruit: 76, whisperberry: 58, cloudberry: 58, wild_strawberry: 48, prickle_pear: 58, honey: 66, wood: 84, fiber: 44, ore: 48 };
