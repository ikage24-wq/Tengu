// What the Whispering Glade is made of: bluebells in every blue there is, petals with the light coming through them, soft
// green stems that end in a curl, throats that glow (never a dark hole: they have light in them); and words, the way you'd
// breathe them on a cold window: every stroke swells and then thins away to nothing. Each thing's outline is its own colour,
// deeper (bossart/kit.js OWN).
import { TAU, OWN, piece as anyPiece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, glow } from '../harbor/paint.js';

export { TAU, OWN, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, glow };
export const piece = (key, box, build, o = {}) => anyPiece(key, box, build, { lw: 1.8, ...o, out: OWN });
// (a soft violet, for what's written small: never round a thing)
export const INK = '#6c5f9c';
export const BLUE = ['#f5f2ff', '#d3cdff', '#aea8f6', '#8881e2', '#6b65c0', '#544e9c'];
export const GREEN = ['#f5fbcf', '#d0e8a0', '#a2d08c', '#74b48c', '#529488', '#437a78'];
export const PLUM = ['#f8e4e0', '#e0bcc2', '#c098a8', '#9c7891', '#7e6280', '#66526e'];
export const CREAM = ['#ffffff', '#fffaf2', '#ffeee4', '#f5d6d4', '#cba4b6'];
export const ROSE = ['#fff4ee', '#ffdad0', '#ffb8ae', '#f2919a', '#ca708e', '#985c82'];
export const GOLD = ['#fffcdc', '#ffeca4', '#fcd078', '#d99c62', '#a87a5c'];
export const APRI = ['#fff8ea', '#ffe6c6', '#ffcca2', '#f2a684', '#c9827e', '#98667a'];
export const LILAC = ['#fdf8ff', '#f0deff', '#d9bdf6', '#b795de', '#8e70ba', '#6e5696'];
export const BUTTER = ['#fffff2', '#fff9d2', '#fff0ac', '#f5d480', '#cfa268', '#98785e'];
export const EARTH = ['#bd9fb4', '#a487a2', '#8b7190', '#75607f', '#63526f'];
// a colour's own deep edge, for a line drawn under a line
export const own = (c) => mixHex(c, '#564a84', 0.5);
// a thin thing drawn as one line: its own edge, its colour, a little light down it
export function cord(P, pts, w, C, o = {}) {
  P.stroke(pts, own(C), w + 1.5, o);
  P.stroke(pts, C, w, o);
  if (w > 1.6) P.stroke(pts.map(([x, y]) => [x - w * 0.2, y - w * 0.16]), rgba(mixHex(C, '#ffffff', 0.6), 0.7), w * 0.3, o);
}

// a heap of blossom's edge: a ring of soft bumps (`n` of them) round (x, y)
export const fluff = (x, y, r, seed = 1, n = Math.max(7, Math.round(r / 4.6)), sq = 0.86) => {
  const N = n * 7;
  const t = seed * 2.4;
  return poly(Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU + t; const b = r * (0.9 + 0.13 * Math.abs(Math.sin((i / N) * n * Math.PI)) + 0.03 * Math.sin(i * 0.37 + seed)); return [x + Math.cos(a) * b, y + Math.sin(a) * b * sq]; }));
};

// something standing on a floor (its origin its foot); something hung from its top that stands on a floor `h` down
const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// Points every `step` along a line, each with its way out: [x, y, nx, ny, how far along].
export function walk(pts, step = 5) {
  const out = [];
  let d = 0;
  let next = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!l) continue;
    const [tx, ty] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    while (next <= d + l) { const u = next - d; out.push([a[0] + tx * u, a[1] + ty * u, ty, -tx, next]); next += step; }
    d += l;
  }
  return out;
}
// A curl: from (x, y), setting off at angle `a`, winding in `turns` times; `dir` 1 clockwise.
export function curl(x, y, r, a, dir = 1, turns = 1.4, n = 26) {
  // (its middle is off to the side it turns to)
  const c = [x + Math.cos(a + (dir * Math.PI) / 2) * r, y + Math.sin(a + (dir * Math.PI) / 2) * r];
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const q = a - (dir * Math.PI) / 2 + dir * u * turns * TAU;
    const s = r * (1 - 0.86 * u);
    return [c[0] + Math.cos(q) * s, c[1] + Math.sin(q) * s];
  });
}

// ---------- stems and leaves ----------
// A stem along `pts`, `w` wide at its foot and `w1` at its tip: round, lit down its left.
export function stem(P, pts, w, w1 = w * 0.6, C = GREEN, { line = true, lw = 1.7, smoothed = false } = {}) {
  const c = smoothed ? pts : cr(pts, false, 8);
  const b = P.add(poly(ribbon(c, (u) => lerp(w, w1, u), { n: 1 })), mixHex(C[2], C[3], 0.55), line, { lw });
  const off = (k) => walk(c, 6).map(([x, y, nx, ny, d]) => { const q = lerp(w, w1, clamp(d / (w * 40), 0, 1)) * k; return [x + nx * q, y + ny * q]; });
  P.stroke(off(0.36), rgba(C[4], 0.5), w * 0.44, { clip: b, blur: w * 0.12 });
  P.stroke(off(-0.22), rgba(C[1], 0.8), w * 0.34, { clip: b, blur: w * 0.1 });
  return b;
}
// A pointed leaf from (x, y) out along `a`, `l` long and `w` wide, bending by `bend`: one half in the light, one turned away.
export function leaf(P, x, y, l, w, a, { C = GREEN, bend = 0.3, line = true, lw = 1.5, clip = null } = {}) {
  const mid = Array.from({ length: 9 }, (_, i) => { const u = i / 8; const q = a + bend * u; return [x + Math.cos(q) * l * u, y + Math.sin(q) * l * u]; });
  const W = (u) => w * Math.sin(Math.PI * (0.06 + 0.94 * u) ** 0.8) + 0.4;
  const b = P.add(poly(ribbon(mid, W, { n: 2 })), lin(x, y, ...mid[8], [[0, C[3]], [0.5, C[2]], [1, mixHex(C[1], C[2], 0.3)]]), line, { lw, ...(clip ? { clip } : {}) });
  const half = mid.map(([p, q], i) => { const u = i / 8; const t = a + bend * u; return [p - Math.sin(t) * W(u) * 0.27, q + Math.cos(t) * W(u) * 0.27]; });
  P.band(b, half, (u) => W(u) * 0.5, rgba(C[4], 0.26));
  if (l > 13) P.stroke(mid.slice(0, 8), rgba(C[0], 0.6), Math.max(0.8, w * 0.07), { clip: b, blur: 0.4 });
  return b;
}

// ---------- flowers ----------
// One bluebell hanging from (x, y), `h` deep: a cap, a bell that nips in and flares, its hem curling back in points.
export function bluebell(P, x, y, h, { C = BLUE, a = 0, line = true, lw = 1.2, open = 1 } = {}) {
  const w = h * 0.42;
  const R = ([px, py]) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
  const side = (d) => [[d * w * 0.3, 0], [d * w * 0.94, h * 0.2], [d * w * 0.92, h * 0.5], [d * w * 0.86, h * 0.72], [d * w * (1.06 + 0.34 * open), h * 0.94]];
  const hem = [];
  for (let k = 0; k < 3; k++) { const W = w * (1.06 + 0.34 * open); const [u0, u1] = [1 - (2 * k) / 3, 1 - (2 * (k + 1)) / 3]; if (k) hem.push([u0 * W, h * 0.86]); hem.push([((u0 + u1) / 2) * W, h * 1.05]); }
  const b = P.add(poly([...cr([...side(1)].map(R), false, 6), ...hem.map(R), ...cr([...side(-1)].reverse().map(R), false, 6)]), lin(x, y, ...R([0, h]), [[0, C[3]], [0.5, C[2]], [1, C[1]]]), line, { lw });
  P.band(b, [[w * 0.66, h * 0.06], [w * 0.74, h * 0.5], [w * 0.9, h]].map(R), w * 0.5, rgba(C[4], 0.28));
  P.band(b, [[-w * 0.46, h * 0.1], [-w * 0.5, h * 0.5], [-w * 0.66, h]].map(R), w * 0.3, rgba(C[0], 0.6));
  P.detail(smooth([[-w * 0.46, 1.4], [0, -h * 0.1], [w * 0.46, 1.4], [w * 0.2, h * 0.13], [0, h * 0.07], [-w * 0.2, h * 0.13]].map(R)), GREEN[3]);
  return b;
}
// A trumpet, pointing up from its neck at (0, 0): `l` long, its mouth `r` across and turned only a little to you, with `n`
// lobes. `C` its colour, `D` its throat's. There's light in its throat, and a few long threads standing up out of it.
export function trumpet(P, l, r, { C = CREAM, D = ROSE, n = 6, neck = 5, flare = 1, lw = 1.8 } = {}) {
  const my = -l; // the mouth's middle
  const ry = r * 0.25;
  // the far petals, standing up behind
  for (let k = 0; k < n - 1; k++) {
    const u = ((k + 0.5) / (n - 1)) * 2 - 1;
    const [x, w, h] = [u * r * 0.76, (r * 1.2) / (n - 1) + 2, ry * (1.35 + 0.5 * flare * (1 - u * u))];
    P.add(smooth([[x - w * 0.6, my + 2], [x - w * 0.72 + u * 3, my - h * 0.6], [x + u * 6, my - h], [x + w * 0.72 + u * 3, my - h * 0.6], [x + w * 0.6, my + 2]], 5), lin(0, my - h, 0, my + 2, [[0, C[0]], [0.5, mixHex(C[1], C[2], 0.4)], [1, D[1]]]), true, { lw });
  }
  // the light it has inside, and its threads
  P.detail(ell(0, my, r * 0.86, ry * 0.9), rad(0, my, r * 0.86, [[0, '#fffbe2'], [0.5, rgba('#ffeeb8', 0.9)], [1, rgba(D[1], 0.4)]]), {});
  for (const [u, h] of [[-0.3, 0.5], [0.04, 0.66], [0.36, 0.46]]) { const c = cr([[u * r * 0.3, my + 2], [u * r * 0.46, my - ry - h * 8], [u * r * 0.8, my - ry * 1.4 - h * 15]], false, 5); P.stroke(c, GOLD[2], 1.5); P.detail(ell(...c.at(-1), 2.3, 1.7, u), GOLD[1]); }
  // its front wall, rolling over at the lip
  const lip = Array.from({ length: n * 4 + 1 }, (_, i) => { const u = (i / (n * 4)) * 2 - 1; return [u * r * (1 + 0.02 * flare), my + 3 + ry * 0.66 * Math.sqrt(Math.max(0, 1 - u * u)) - 2.2 * flare * (1 - u ** 4) * Math.abs(Math.cos((u + 1) * n * 0.5 * Math.PI))]; });
  const wall = [[-neck, 2], [-neck * 1.1, -l * 0.34], [-r * 0.42, -l * 0.7], [-r * 0.88, my + ry * 0.5 + 3], [-r * 1.03, my + 3.6]];
  const cone = P.add(poly([...cr(wall, false, 8), ...cr(lip, false, 2), ...cr(wall.map(([x, y]) => [-x, y]).reverse(), false, 8)]), lin(0, my, 0, 0, [[0, C[0]], [0.4, C[1]], [0.75, C[2]], [1, mixHex(C[2], GREEN[2], 0.6)]]), true, { lw });
  P.band(cone, [[neck * 0.6, 2], [neck, -l * 0.34], [r * 0.4, -l * 0.7], [r, my]], (u) => 3 + r * 0.45 * u, rgba(C[3], 0.36));
  for (const d of [-0.5, 0.08, 0.6]) P.stroke(cr([[d * neck, 0], [d * neck * 1.2, -l * 0.36], [d * r * 0.5, -l * 0.72], [d * r, my + ry * 0.7]], false, 6), rgba(D[2], 0.4), 2, { clip: cone, blur: 0.8 });
  P.stroke(cr(lip, false, 2).map(([x, y]) => [x, y + 1.6]), rgba('#ffffff', 0.85), 2.4, { clip: cone, blur: 0.6 });
  return { cone, lip: cone };
}

// ---------- words ----------
// The letters, each the way a breath would go: [width, [stroke, ...]], points from the foot (y 0) to the top (y -1).
const O = [[0.34, -1], [0.1, -0.84], [0.02, -0.46], [0.13, -0.1], [0.35, 0], [0.59, -0.13], [0.68, -0.52], [0.58, -0.87], [0.34, -1]];
const P0 = [[[0.08, 0], [0.07, -1]], [[0.07, -1], [0.43, -0.98], [0.56, -0.75], [0.42, -0.5], [0.1, -0.46]]];
export const VINES = {
  A: [0.7, [[[0, 0], [0.17, -0.52], [0.34, -1]], [[0.34, -1], [0.52, -0.52], [0.69, 0]], [[0.12, -0.33], [0.56, -0.33]]]],
  B: [0.6, [[[0.08, 0], [0.07, -1]], [[0.07, -1], [0.4, -0.98], [0.5, -0.77], [0.36, -0.56], [0.1, -0.54]], [[0.1, -0.54], [0.45, -0.5], [0.58, -0.27], [0.43, -0.03], [0.08, 0]]]],
  C: [0.62, [[[0.6, -0.8], [0.42, -0.99], [0.16, -0.9], [0.02, -0.5], [0.14, -0.1], [0.4, 0], [0.61, -0.17]]]],
  D: [0.66, [[[0.08, 0], [0.07, -1]], [[0.07, -1], [0.42, -0.93], [0.62, -0.5], [0.42, -0.07], [0.08, 0]]]],
  E: [0.56, [[[0.54, -1], [0.16, -0.99], [0.07, -0.88], [0.07, -0.5], [0.07, -0.12], [0.16, -0.01], [0.55, 0]], [[0.1, -0.52], [0.45, -0.52]]]],
  F: [0.54, [[[0.54, -1], [0.16, -0.99], [0.07, -0.88], [0.07, -0.5], [0.07, 0]], [[0.1, -0.53], [0.43, -0.53]]]],
  G: [0.66, [[[0.6, -0.82], [0.42, -0.99], [0.16, -0.9], [0.02, -0.5], [0.14, -0.1], [0.4, 0], [0.6, -0.14], [0.61, -0.42]], [[0.38, -0.43], [0.66, -0.43]]]],
  H: [0.65, [[[0.07, 0], [0.07, -1]], [[0.58, 0], [0.58, -1]], [[0.08, -0.52], [0.57, -0.52]]]],
  I: [0.2, [[[0.1, 0], [0.1, -1]]]],
  J: [0.48, [[[0.42, -1], [0.42, -0.6], [0.41, -0.22], [0.28, -0.01], [0.1, -0.03], [0, -0.2]]]],
  K: [0.6, [[[0.07, 0], [0.07, -1]], [[0.55, -1], [0.32, -0.66], [0.09, -0.46]], [[0.22, -0.56], [0.4, -0.3], [0.59, 0]]]],
  L: [0.5, [[[0.07, -1], [0.07, -0.5], [0.07, -0.12], [0.16, -0.01], [0.5, 0]]]],
  M: [0.84, [[[0.04, 0], [0.09, -0.5], [0.15, -1]], [[0.15, -1], [0.28, -0.6], [0.42, -0.28]], [[0.42, -0.28], [0.56, -0.6], [0.69, -1]], [[0.69, -1], [0.75, -0.5], [0.8, 0]]]],
  N: [0.65, [[[0.07, 0], [0.07, -1]], [[0.07, -1], [0.32, -0.5], [0.58, 0]], [[0.58, 0], [0.58, -1]]]],
  O: [0.7, [O]],
  P: [0.58, P0],
  Q: [0.72, [O, [[0.42, -0.28], [0.72, 0.06]]]],
  R: [0.62, [...P0, [[0.28, -0.47], [0.44, -0.25], [0.6, 0]]]],
  S: [0.57, [[[0.52, -0.84], [0.33, -1], [0.1, -0.92], [0.06, -0.7], [0.27, -0.54], [0.48, -0.41], [0.54, -0.2], [0.36, 0], [0.12, -0.03], [0, -0.2]]]],
  T: [0.6, [[[0, -0.97], [0.3, -1], [0.6, -0.97]], [[0.3, -1], [0.3, 0]]]],
  U: [0.66, [[[0.07, -1], [0.07, -0.6], [0.08, -0.24], [0.2, -0.03], [0.34, 0], [0.48, -0.03], [0.59, -0.24], [0.6, -0.6], [0.6, -1]]]],
  V: [0.64, [[[0.02, -1], [0.17, -0.5], [0.32, 0]], [[0.32, 0], [0.47, -0.5], [0.62, -1]]]],
  W: [0.88, [[[0.02, -1], [0.13, -0.5], [0.24, 0]], [[0.24, 0], [0.34, -0.36], [0.44, -0.7]], [[0.44, -0.7], [0.54, -0.36], [0.64, 0]], [[0.64, 0], [0.75, -0.5], [0.86, -1]]]],
  X: [0.62, [[[0.04, -1], [0.31, -0.5], [0.58, 0]], [[0.58, -1], [0.31, -0.5], [0.04, 0]]]],
  Y: [0.64, [[[0.02, -1], [0.16, -0.7], [0.32, -0.46]], [[0.62, -1], [0.47, -0.7], [0.32, -0.46], [0.31, 0]]]],
  Z: [0.6, [[[0.05, -0.98], [0.56, -0.98]], [[0.56, -0.98], [0.04, -0.01]], [[0.04, -0.01], [0.6, -0.01]]]],
  '!': [0.2, [[[0.1, -1], [0.1, -0.32]], [[0.1, -0.03], [0.1, -0.01]]]],
  '?': [0.5, [[[0.03, -0.78], [0.14, -0.97], [0.38, -0.96], [0.47, -0.75], [0.3, -0.52], [0.24, -0.3]], [[0.24, -0.03], [0.24, -0.01]]]],
  "'": [0.14, [[[0.1, -1.02], [0.05, -0.78]]]],
  ' ': [0.28, []],
};
const GAP = 0.2;
const fit = (text) => [...text.toUpperCase()].filter((c) => VINES[c]);
export const wordWidth = (text, size) => fit(text).reduce((w, c) => w + (VINES[c][0] + GAP) * size, -GAP * size);
// One breath of a stroke along `s`: it swells the way a broad nib does, and thins away at its end.
function breathed(s, w) {
  const n = s.length - 1;
  const L0 = [];
  const R0 = [];
  s.forEach(([x, y], i) => {
    const [a, b] = [s[Math.max(0, i - 1)], s[Math.min(n, i + 1)]];
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const u = i / n;
    const k = (w / 2) * (0.5 + 0.66 * Math.abs(Math.sin(t + 0.6))) * (0.74 + 0.26 * Math.min(1, u * 5)) * (1 - 0.5 * Math.max(0, (u - 0.66) / 0.34) ** 2);
    L0.push([x + Math.sin(t) * k, y - Math.cos(t) * k]);
    R0.push([x - Math.sin(t) * k, y + Math.cos(t) * k]);
  });
  return poly([...L0, ...R0.reverse()]);
}
// Words breathed, their middle at (x, y) (the foot of the letters), with a wisp going off each end. C [light, top, foot, edge].
export function word(P, text, x, y, size, seed = 1, { C = ['#e8dcff', '#8d80e4', '#5d52b8', '#544aa4'], w = 0.22, flourish = true } = {}) {
  let q = x - wordWidth(text, size) / 2;
  const all = [];
  const shapes = [];
  fit(text).forEach((c, i) => {
    const lift = (hash(seed + i * 2.9) - 0.5) * size * 0.07;
    const tilt = (hash(seed * 3 + i * 1.7) - 0.5) * 0.07;
    for (const st of VINES[c][1]) {
      const l = st.map(([a, b]) => [q + (a - b * tilt) * size, y + b * size + lift]);
      if (st.length === 2 && Math.abs(st[0][1] - st[1][1]) < 0.05 && st[1][1] > -0.1) { shapes.push(ell(...l[0], size * w * 0.5, size * w * 0.5)); continue; }
      // (a stroke that comes down to its foot on the right flicks off it)
      const [e, f] = [st.at(-1), st.at(-2)];
      if (e[1] === 0 && e[0] > 0.3 && f[1] < -0.2) l.push([l.at(-1)[0] + size * 0.1, l.at(-1)[1] - size * 0.03]);
      const s = cr(l.length === 2 ? [l[0], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2], l[1]] : l, false, 6);
      all.push(s);
      shapes.push(breathed(s, size * w));
    }
    q += (VINES[c][0] + GAP) * size;
  });
  const ramp = lin(0, y - size, 0, y, [[0, C[1]], [1, C[2]]]);
  P.detail(null, null, {
    draw: (g) => {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.strokeStyle = rgba(C[3], 0.8);
      g.lineWidth = Math.max(0.6, size * 0.04);
      for (const p of shapes) g.stroke(p);
      g.fillStyle = ramp(g);
      for (const p of shapes) g.fill(p);
    },
  });
  if (size > 9) for (const s of all) P.stroke(s.slice(1, Math.ceil(s.length * 0.6)).map(([a, b]) => [a - size * 0.03, b - size * 0.02]), rgba(C[0], 0.5), size * w * 0.16);
  if (flourish) for (const d of [-1, 1]) {
    const ex = x + d * (wordWidth(text, size) / 2 + size * 0.3);
    const c = [[ex, y - size * 0.2], ...curl(ex + d * size * 0.24, y - size * 0.22, size * 0.24, d > 0 ? 0 : Math.PI, -d, 0.95, 16)];
    P.detail(poly(ribbon(c, (u) => size * 0.17 * (1 - 0.8 * u), { n: 1 })), rgba(C[1], 0.8));
  }
}
// What words are written on: a long pale petal, its two ends curling. Its middle at (x, y), `w` by `h`.
export function petal(P, x, y, w, h, { C = CREAM, lw = 1.7, sag = 0, seed = 1, curls = true } = {}) {
  const X = (u) => x - w / 2 + w * u;
  const S = (u) => sag * 4 * u * (1 - u) + 1.4 * Math.sin(u * 7 + seed);
  const N = 10;
  const top = Array.from({ length: N + 1 }, (_, i) => [X(i / N), y - h / 2 + S(i / N)]);
  const bot = Array.from({ length: N + 1 }, (_, i) => [X(1 - i / N), y + h / 2 + S(1 - i / N) * 0.8]);
  if (curls) for (const d of [-1, 1]) {
    const c = curl(x + d * (w / 2 - 2), y + h / 2 - 1 + S(d < 0 ? 0 : 1), h * 0.3, d > 0 ? 0 : Math.PI, -d, 0.9, 18);
    P.add(poly(ribbon(c, (u) => h * 0.5 * (1 - 0.7 * u), { n: 1 })), mixHex(C[2], C[3], d < 0 ? 0.3 : 0.7), true, { lw: lw * 0.9 });
  }
  const b = P.add(poly([...cr(top, false, 3), [x + w / 2 + h * 0.16, y + S(1)], ...cr(bot, false, 3), [x - w / 2 - h * 0.16, y + S(0)]]), lin(0, y - h / 2, 0, y + h / 2, [[0, C[0]], [0.6, C[1]], [1, C[2]]]), true, { lw });
  P.stroke(bot.map(([a, c]) => [a, c - 1.4]), rgba(C[3], 0.6), 4, { clip: b, blur: 1.6 });
  return b;
}
