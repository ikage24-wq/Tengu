// What the painted maps' far views and lands share (2026-12-16, the player: "i want all to feel from the same game"): one
// way of painting cloud, wood, houses and the edge of turf, in each map's own colours. How a thing is painted is here;
// what it is, where it stands and its colours stay with the map, so no two places look alike.
// Each paints on a piece's Painter (bossart/kit.js `piece`).
// Used by: render/dawnbeach/, render/practicefield/, render/sunnydock/, render/sproutvillage/, render/petalmeadow/, render/cloverhills/, render/coinbridge/, render/lanternlagoon/, render/stonewind/, render/hotiron/, render/slowmoss/, render/hushbell/, render/loosespell/, render/duskbell/ (and every painted map redone after them).
import { Painter, poly, ell, rgba, mixHex, lin, rad, ribbon, cr } from './bossart/kit.js';
import { hash } from './canopydoor/paint.js';

// A heap of cloud standing on y 0. spec: [how wide, how tall, [where a tower stands -1..1, how tall of it, how broad]...].
// Its edge is many puffs run together; inside it light and shade melt into each other, so no puff ever reads as a ball.
//   tones [top, upper, lower, foot], shade, light: 'r,g,b'; thin: how far up it starts to melt away (0 keeps its foot)
export function cloudTower(P, spec, v, { tones, shade, light = '255,252,242', thin = 0.42, dark = 0.2, lit = 0.62 }) {
  const [W, H, ...tops] = spec;
  const puffs = [];
  const high = (u) => H * Math.max(...tops.map(([c, k, b]) => k * Math.max(0, 1 - Math.abs((u - c) / (b * 1.9)) ** 2.2)), 0.14 * (1 - u * u));
  for (let k = 0; k < 64; k++) {
    const u = -1 + (2 * (k + 0.5)) / 64;
    const r = H * (0.1 + 0.1 * hash(k * 3.7 + v)) * (1 - 0.35 * Math.abs(u)) + 3;
    puffs.push([u * W, -Math.max(2, high(u) - r * (0.7 + 0.5 * hash(k * 7.1))), r]);
  }
  for (let k = 0; k < 46; k++) {
    const u = (hash(k * 5.3 + v) * 2 - 1) * 0.9;
    const t = high(u) * (0.15 + 0.6 * hash(k * 2.9 + v));
    puffs.push([u * W, -t, H * (0.12 + 0.1 * hash(k * 9.1))]);
  }
  puffs.sort((a, b) => a[1] - b[1]);
  const all = new Path2D();
  for (const [x, y, r] of puffs) all.addPath(ell(x, y, r * 1.1, r));
  all.addPath(poly(Array.from({ length: 41 }, (_, i) => [(-1 + i / 20) * W, -high(-1 + i / 20) * 0.8]).concat([[W, 0], [-W, 0]])));
  P.detail(all, lin(0, -H, 0, 2, [[0, tones[0]], [0.34, tones[1]], [0.66, tones[2]], [1, tones[3]]]));
  for (const [x, y, r] of puffs) {
    P.detail(ell(x + r * 0.5, y + r * 0.62, r * 1.3, r * 1.1), rad(x + r * 0.5, y + r * 0.62, r * 1.3, [[0, `rgba(${shade},${dark})`], [1, `rgba(${shade},0)`]]), { clip: all });
    P.detail(ell(x - r * 0.2, y - r * 0.24, r, r * 0.9), rad(x - r * 0.3, y - r * 0.4, r, [[0, `rgba(${light},${lit})`], [1, `rgba(${light},0)`]]), { clip: all });
  }
  // (thinning away underneath into the air)
  if (thin) P.detail(poly([[-W * 1.3, -H * thin], [W * 1.3, -H * thin], [W * 1.3, 40], [-W * 1.3, 40]]), lin(0, -H * thin, 0, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]), { comp: 'destination-out' });
}

// a wood seen from far off: its crowns run together along a line, lit on the sun's side
export const wood = (P, line, size, c0, c1, seed, { light = '#fff2cc', shade = '#6c7ca0', foot = null } = {}) => {
  const top = [];
  // (on open ground a wood thins to single low trees at its ends)
  const ends = (x) => (foot == null ? 1 : 0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - line[0][0]) / (line.at(-1)[0] - line[0][0] || 1)))) ** 0.6);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    for (let x = a[0]; x < b[0]; x += size * (0.8 + 0.5 * hash(seed + x))) top.push([x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]), size * ends(x) * (0.75 + 0.6 * hash(seed + x * 1.7))]);
  }
  const all = new Path2D();
  for (const [x, y, r] of top) all.addPath(ell(x, y - r * 0.3, r, r * 0.86));
  // (`foot`: standing on open ground, it goes only so far down, following the ground; without it, down to y 6)
  if (foot == null) all.addPath(poly([...line, [line.at(-1)[0], 6], [line[0][0], 6]]));
  else all.addPath(poly([...line, ...line.map(([x, y], i) => [x, y + foot * Math.sin(Math.PI * Math.min(1, Math.max(0, i / (line.length - 1)))) ** 0.5]).reverse()]));
  const y0 = Math.min(...line.map((q) => q[1])) - size;
  P.detail(all, lin(0, y0, 0, foot == null ? 4 : Math.max(...line.map((q) => q[1])) + foot, [[0, c0], [1, c1]]));
  for (const [x, y, r] of top) {
    P.detail(ell(x + r * 0.3, y - r * 0.5, r * 0.6, r * 0.42), rgba(light, 0.3), { clip: all, blur: 0.8 });
    P.detail(ell(x - r * 0.4, y + r * 0.3, r * 0.6, r * 0.5), rgba(shade, 0.16), { clip: all, blur: 0.8 });
  }
};
// a house: its gable or (side) its long side to you, wall, shade, roof, a lit window
export const house = (P, x, y, w, c, side) => {
  const h = w * 0.62;
  const r = w * 0.56;
  P.detail(poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y + 2], [x - w / 2, y + 2]]), lin(x - w / 2, 0, x + w / 2, 0, [[0, '#e8ccd2'], [0.45, '#fff0e0'], [1, '#fff8ec']]));
  const roof = side ? poly([[x - w * 0.62, y - h + 0.6], [x - w * 0.4, y - h - r], [x + w * 0.4, y - h - r], [x + w * 0.62, y - h + 0.6]]) : poly([[x - w * 0.62, y - h + 0.6], [x, y - h - r * 1.25], [x + w * 0.62, y - h + 0.6]]);
  P.detail(roof, lin(x - w * 0.6, 0, x + w * 0.6, 0, [[0, mixHex(c, '#8c6c94', 0.3)], [1, mixHex(c, '#ffe8c8', 0.24)]]));
  // (a door, and one window with the lamp still on)
  P.detail(poly([[x - w * 0.26, y + 2], [x - w * 0.26, y - h * 0.5], [x - w * 0.04, y - h * 0.5], [x - w * 0.04, y + 2]]), '#c8949c');
  P.detail(poly([[x + w * 0.12, y - h * 0.3], [x + w * 0.12, y - h * 0.64], [x + w * 0.32, y - h * 0.64], [x + w * 0.32, y - h * 0.3]]), '#ffd48c');
};
// a lighthouse on its rock, its foot at (x, y), `s` times 45 tall; `air`: the colour of the air it stands in
export function lighthouse(P, x, y, s, air, { band = ['#d07c88', '#f8a094'], wall = ['#e0c0cc', '#fff6ec', '#fffaf2'], rock = true } = {}) {
  const q = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const h = (c, k) => mixHex(c, air, k);
  if (rock) P.detail(poly(cr(q([[-13, 10], [-10, 1], [-1, -2], [11, 1], [15, 10]]), true, 4)), h('#b498a8', 0.2));
  const tower = poly(q([[-6.6, 0], [-4, -32], [4, -32], [6.6, 0]]));
  P.detail(tower, lin(x - 7 * s, 0, x + 7 * s, 0, [[0, wall[0]], [0.5, wall[1]], [1, wall[2]]]));
  for (const [a, b] of [[-8, -15], [-23, -29]]) P.detail(poly(cr(q([[-11, a], [0, a + 1], [11, a], [11, b], [0, b + 1], [-11, b]]), true, 2)), lin(x - 7 * s, 0, x + 7 * s, 0, [[0, band[0]], [1, band[1]]]), { clip: tower });
  P.detail(poly(q([[-6.4, -32], [6.4, -32], [6.4, -33.8], [-6.4, -33.8]])), h('#a47c90', 0.1));
  P.detail(poly(q([[-3.6, -33.8], [3.6, -33.8], [3.6, -39.6], [-3.6, -39.6]])), '#fff0b4');
  P.detail(poly(cr(q([[-5.2, -39.4], [-3, -43], [0, -45], [3, -43], [5.2, -39.4]]), false, 5)), band[0]);
}
// a far-off tree with one soft round head, its foot at (x, y), `r` its size: tones [light, middle, shade], its trunk
export function softTree(P, x, y, r, tones, trunk, seed = 1) {
  P.detail(poly(ribbon([[x, y + 1], [x + r * 0.06, y - r * 0.9]], () => r * 0.22, { n: 2, caps: false })), trunk);
  const all = new Path2D();
  const n = 7;
  for (let k = 0; k < n; k++) {
    const a = Math.PI * (1 + k / (n - 1));
    const m = 0.36 + 0.14 * hash(seed * 3 + k);
    all.addPath(ell(x + Math.cos(a) * r * 0.66, y - r * 1.16 + Math.sin(a) * r * 0.5, r * m, r * m * 0.92));
  }
  all.addPath(ell(x, y - r * 1.1, r * 0.92, r * 0.5));
  P.detail(all, lin(x - r * 0.6, y - r * 2, x + r * 0.5, y - r * 0.6, [[0, tones[0]], [0.5, tones[1]], [1, tones[2]]]));
  for (let k = 0; k < 4; k++) P.detail(ell(x + (hash(seed + k) - 0.6) * r, y - r * (1.2 + 0.45 * hash(seed * 2 + k)), r * 0.3, r * 0.2), rgba(tones[0], 0.5), { clip: all, blur: r * 0.06 });
}

// A tree's crown as one soft heap round (cx, cy), `rx` by `ry`: `n` puffs of about `r` run together, light on their
// shoulders, shade tucked under each, so it reads as one mass and never as a bunch of balls. tones [light, middle, shade];
// `line`: its outer edge gets the piece's outline. Gives back its whole shape, to paint more inside.
export function crown(P, cx, cy, rx, ry, n, r, tones, seed = 1, { line = false, shade = null, gloss = 0.4 } = {}) {
  const puffs = [];
  for (let k = 0; k < n; k++) {
    const a = k * 2.4 + seed;
    const d = Math.sqrt((k + 0.5) / n);
    puffs.push([cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry + (Math.abs(Math.cos(a) * d) > 0.6 ? ry * 0.16 : 0), r * (0.8 + 0.5 * hash(seed * 7 + k * 3))]);
  }
  const all = new Path2D();
  for (const [x, y, q] of puffs) all.addPath(ell(x, y, q * 1.1, q * 0.94));
  P.add(all, lin(cx - rx * 0.7, cy - ry * 1.2, cx + rx * 0.6, cy + ry * 1.1, [[0, tones[0]], [0.46, tones[1]], [1, tones[2]]]), line, { lw: 1.6 });
  const sh = shade ?? mixHex(tones[2], '#a8649c', 0.3);
  for (const [i, [x, y, q]] of puffs.entries()) {
    P.detail(ell(x + q * 0.35, y + q * 0.6, q * 0.9, q * 0.66), rgba(sh, 0.16), { clip: all, blur: q * 0.18 });
    if (i % 2) P.detail(ell(x - q * 0.3, y - q * 0.42, q * 0.68, q * 0.38, -0.3), rgba(tones[0], gloss), { clip: all, blur: q * 0.12 });
  }
  P.detail(ell(cx - rx * 0.36, cy - ry * 0.5, rx * 0.56, ry * 0.46, -0.3), rgba('#ffffff', gloss * 0.6), { clip: all, blur: r * 0.7 });
  P.detail(ell(cx + rx * 0.3, cy + ry * 0.86, rx * 0.9, ry * 0.42), rgba(sh, 0.3), { clip: all, blur: r * 0.6 });
  return all;
}

// The edge of turf: a soft fringe of blades in tufts hanging over, long here and short there, from x1 back to x0 (points to
// put under a run of ground). `y`: the line it hangs from, a number or a function of x; short(x): where it must not hang.
export function fringe(x1, x0, y, deep, seed, short = () => false) {
  const at = typeof y === 'function' ? y : () => y;
  const out = [];
  for (let lx = x1, k = 0; lx > x0; k++) {
    const w = 9 + 10 * hash(k * 3 + seed);
    const d = short(lx) ? 5 : deep * (0.4 + 0.6 * hash(k * 7 + seed) ** 1.6);
    for (const [u, v] of [[0.16, d * 0.62], [0.3, d * 0.5], [0.48, d], [0.62, d * 0.52], [0.8, d * 0.7], [1, 3.4]]) out.push([lx - w * u, at(lx - w * u) + v]);
    lx -= w;
  }
  return out;
}

// Painted out of focus, as something seen from very close by: everything `paint(Q)` draws inside `box` [x0, y0, x1, y1],
// softened all together by `r` (one blur for the lot, so its own edges melt into each other too).
export function hazy(P, [x0, y0, x1, y1], r, paint) {
  P.detail(null, null, {
    draw: (ctx) => {
      const k = Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1;
      const c = document.createElement('canvas');
      c.width = Math.ceil((x1 - x0) * k);
      c.height = Math.ceil((y1 - y0) * k);
      const g = c.getContext('2d');
      g.scale(k, k);
      g.translate(-x0, -y0);
      const Q = new Painter();
      paint(Q);
      Q.paint(g, k, 'fill');
      ctx.filter = `blur(${(r * k).toFixed(2)}px)`;
      ctx.drawImage(c, x0, y0, x1 - x0, y1 - y0);
      ctx.filter = 'none';
    },
  });
}
