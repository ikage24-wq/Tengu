// The Practice Field's own paints: colours, bamboo, honey, blossom, and words lashed together out of bamboo sticks with
// red cord (no font: what Kuro builds everything here from).
import { cr, poly, ell, rgba, lin, rad, ribbon, piece, OWN } from '../bossart/kit.js';
import { hash } from '../canopydoor/paint.js';
import { nibShapes, nibWide } from '../nibletters.js';

export { hash, at, glow } from '../canopydoor/paint.js';
export const GRASS = ['#f0f8a0', '#b8e070', '#74c460', '#3c9458', '#4c9c68'];
export const SOIL = ['#e8bc88', '#cc9468', '#a46c54', '#7c4c4c', '#543444'];
export const YARD = ['#fff6dc', '#f6e2b8', '#e4c490', '#bc906c'];
export const BAMBOO = ['#fdf8c8', '#dce68c', '#a4c45c', '#688c44', '#7c9c50'];
export const STRAW = ['#fff4c4', '#f4d888', '#d8a854', '#a06c38', '#b4844c'];
export const BARK = ['#dcac94', '#b07c74', '#845464', '#6c4860', '#845c6c'];
export const BLOOM = ['#fff8fa', '#ffdce8', '#ffb4d0', '#ec82ae', '#b45088', '#7c3468'];
export const HONEY = ['#fff6c0', '#ffd95c', '#f8ac28', '#cc741c', '#bc7430'];
export const RED = ['#ff9c84', '#e8504c', '#b02c40', '#a43c4c'];
export const WOOD = ['#f4d8ac', '#d8a878', '#ac7458', '#8c5c54', '#946860'];

// A straight or bent stick of bamboo along a line: lit down one side, its joints at uneven steps.
export function bamboo(P, line, w, seed = 1, { c = BAMBOO, lw = 1.4, joints = 24 } = {}) {
  const W = typeof w === 'function' ? w : () => w;
  const b = poly(ribbon(line, W, { n: 10, caps: true }));
  P.add(b, c[2], true, { lw });
  const pts = cr(line, false, 10);
  const off = (k) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const q = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
    let [nx, ny] = [(q[1] - a[1]) / l, -(q[0] - a[0]) / l];
    if (nx + ny > 0) [nx, ny] = [-nx, -ny]; // (lit from the upper left)
    const h = (W(i / (pts.length - 1)) / 2) * k;
    return [p[0] + nx * h, p[1] + ny * h];
  });
  const m = W(0.5);
  P.stroke(off(0.34), c[1], m * 0.5, { clip: b });
  P.stroke(off(0.52), c[0], m * 0.2, { clip: b });
  P.stroke(off(-0.74), rgba(c[3], 0.8), m * 0.34, { clip: b });
  let run = joints * (0.4 + 0.4 * hash(seed));
  for (let i = 1; i < pts.length; i++) {
    const [a, q] = [pts[i - 1], pts[i]];
    const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
    run -= l;
    if (run > 0 || i > pts.length - 2) continue;
    run = joints * (0.8 + 0.4 * hash(seed + i));
    const [dx, dy] = [(q[0] - a[0]) / l, (q[1] - a[1]) / l];
    const h = W(i / (pts.length - 1)) * 0.56;
    P.stroke([[q[0] - dy * h, q[1] + dx * h], [q[0] + dy * h, q[1] - dx * h]], c[3], Math.max(0.9, m * 0.16));
    P.stroke([[q[0] - dy * h * 0.9 + dx * m * 0.16, q[1] + dx * h * 0.9 + dy * m * 0.16], [q[0] + dy * h * 0.9 + dx * m * 0.16, q[1] - dx * h * 0.9 + dy * m * 0.16]], c[0], Math.max(0.7, m * 0.1));
  }
  return b;
}
// red cord wound round something: `n` turns across (x, y), `w` wide, lying at angle a
export function lash(P, x, y, w, n = 3, a = 0, t = 2.2) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  for (const [col, k] of [[RED[3], t + 1.4], [RED[1], t]]) for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * t * 1.05;
    P.stroke([[x - (w / 2) * c - o * s, y - (w / 2) * s + o * c + 0.5], [x - o * s, y + o * c - 0.5], [x + (w / 2) * c - o * s, y + (w / 2) * s + o * c + 0.5]], col, k);
  }
  P.stroke([[x - (w / 4) * c, y - (w / 4) * s - n * t * 0.3], [x, y - n * t * 0.3]], RED[0], t * 0.4);
}
// a plank, its grain along it
export function plank(P, x0, y0, x1, y1, seed, { c = WOOD, lw = 1.5 } = {}) {
  const j = (k, a) => (hash(seed + k) - 0.5) * a;
  const b = poly(cr([[x0 + j(1, 2), y0 + 1], [x0 + 3, y0], [(x0 + x1) / 2, y0 + j(2, 1.6)], [x1 - 3, y0], [x1 + j(3, 2), y0 + 1], [x1 + j(4, 2), y1 - 1], [x1 - 3, y1], [(x0 + x1) / 2, y1 + j(5, 1.6)], [x0 + 3, y1], [x0 + j(6, 2), y1 - 1]], true, 4));
  const flat = x1 - x0 > y1 - y0;
  P.add(b, flat ? lin(0, y0, 0, y1, [[0, c[0]], [0.3, c[1]], [1, c[2]]]) : lin(x0, 0, x1, 0, [[0, c[0]], [0.4, c[1]], [1, c[2]]]), true, { lw });
  for (let k = 1; k < 4; k++) {
    const u = k / 4 + j(k + 6, 0.1);
    const g = flat ? [[x0 + 2, y0 + (y1 - y0) * u], [(x0 + x1) / 2, y0 + (y1 - y0) * u + j(k, 2)], [x1 - 2, y0 + (y1 - y0) * u]] : [[x0 + (x1 - x0) * u, y0 + 2], [x0 + (x1 - x0) * u + j(k, 2), (y0 + y1) / 2], [x0 + (x1 - x0) * u, y1 - 2]];
    P.stroke(cr(g, false, 5), rgba(c[3], 0.4), 0.9, { clip: b });
  }
  return b;
}

// ---------- Honey ----------
// honey run over an edge: a pool along the top and uneven drips off it, shining
export function honeyRun(P, x0, x1, y, drops, { lw = 1.3 } = {}) {
  const n = drops.length;
  const edge = [[x0, y - 1.5]];
  drops.forEach((l, i) => {
    const x = x0 + ((i + 0.5) / n) * (x1 - x0);
    const w = ((x1 - x0) / n) * 0.3;
    edge.push([x - w * 1.25, y + 2.4], [x - w, y + l * 0.7], [x, y + l], [x + w, y + l * 0.7], [x + w * 1.25, y + 2.4]);
  });
  const b = poly(cr([...edge, [x1, y - 1.5], [(x0 + x1) / 2, y - 3.6]], true, 5));
  P.add(b, lin(0, y - 4, 0, y + Math.max(...drops), [[0, HONEY[1]], [0.5, HONEY[2]], [1, HONEY[3]]]), true, { lw });
  P.stroke([[x0 + 2, y - 0.6], [x1 - 2, y - 0.6]], rgba(HONEY[0], 0.9), 1.3, { clip: b });
  drops.forEach((l, i) => l > 6 && P.stroke([[x0 + ((i + 0.5) / n) * (x1 - x0) - 1, y + 2], [x0 + ((i + 0.5) / n) * (x1 - x0) - 1, y + l * 0.62]], rgba(HONEY[0], 0.75), 1.1, { clip: b }));
}
// a cub's paw print in honey: the pad, four toes
export function paw(P, x, y, r, a = 0) {
  const dab = (dx, dy, rx, ry, t = 0) => {
    const px = x + (dx * Math.cos(a) - dy * Math.sin(a)) * r;
    const py = y + (dx * Math.sin(a) + dy * Math.cos(a)) * r;
    P.detail(ell(px, py, rx * r, ry * r, a + t), rad(px, py, r * rx * 1.4, [[0, HONEY[1]], [1, HONEY[2]]], px - r * 0.2, py - r * 0.2), { stroke: HONEY[3], slw: Math.max(0.6, r * 0.14) });
  };
  dab(0, 0.3, 0.72, 0.56);
  for (const [dx, dy, t] of [[-0.78, -0.4, -0.4], [-0.28, -0.82, -0.1], [0.3, -0.82, 0.1], [0.8, -0.38, 0.4]]) dab(dx, dy, 0.25, 0.33, t);
}

// ---------- Blossom ----------
export function flower(P, x, y, r, a = 0, lw = 0.7) {
  for (let k = 0; k < 5; k++) {
    const u = a + (k / 5) * Math.PI * 2;
    P.detail(ell(x + Math.cos(u) * r * 0.58, y + Math.sin(u) * r * 0.54, r * 0.54, r * 0.44, u), rad(x, y, r * 1.2, [[0, BLOOM[2]], [0.5, BLOOM[0]], [1, BLOOM[1]]]), { stroke: rgba(BLOOM[3], 0.8), slw: lw });
  }
  P.detail(ell(x, y, r * 0.2, r * 0.2), '#ffd668', { stroke: '#e08c60', slw: 0.5 });
}
// A heap of blossom: lumps with petalled edges under one outline, all lit by one light (the heap's, not each lump's, or
// they read as balloons), petals in little fans over them. `dim`: the inside of the crown, in its own shade, quiet enough
// to stand in front of.
const lump = (x, y, r, seed) => {
  const n = Math.max(7, Math.round(r / 2.5));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(seed) * 2;
    const k = 1 + 0.1 * (hash(seed + i * 3) - 0.5);
    pts.push([x + Math.cos(a) * r * 0.9 * k, y + Math.sin(a) * r * 0.8 * k]);
    for (const q of [0.3, 0.5, 0.7]) pts.push([x + Math.cos(a + (q / n) * 6.283) * r * (q === 0.5 ? 1.06 : 1.02) * k, y + Math.sin(a + (q / n) * 6.283) * r * (q === 0.5 ? 0.94 : 0.9) * k]);
  }
  return poly(cr(pts, true, 3));
};
export function bloom(P, lumps, seed, { dim = 0, flowers = 3, dabs = 46, lw = 1.8 } = {}) {
  const C = dim ? ['#f4a8c8', '#e490b6', '#d07cac', '#b46ca0'] : [BLOOM[0], BLOOM[1], BLOOM[2], '#e484b0'];
  const ys = lumps.flatMap(([, y, r]) => [y - r, y + r]);
  const [t, b] = [Math.min(...ys), Math.max(...ys)];
  const paths = lumps.map(([x, y, r], i) => lump(x, y, r, seed + i * 7));
  paths.forEach((p) => P.add(p, C[2], true, { lw }));
  // (a solid heart behind them: no sky between one lump and the next)
  if (lumps.length > 4) {
    const w = Math.max(...lumps.map(([x]) => Math.abs(x)));
    P.detail(ell(0, 2, w * 0.96, (b - t) * 0.36), dim ? C[2] : '#f49cc0');
  }
  lumps.forEach(([x, y, r], i) => {
    const l = paths[i];
    P.detail(l, lin(x - 14, t, x + 14, b, dim ? [[0, C[1]], [1, C[2]]] : [[0, '#ffe4ee'], [0.42, C[2]], [1, '#f08cb4']]));
    // (where it tucks behind the next: a soft shade along its lower right)
    P.detail(ell(x + r * 0.5, y + r * 0.62, r * 0.86, r * 0.5, -0.5), rgba(C[3], dim ? 0.4 : 0.42), { clip: l, blur: 3.4 });
    const n = Math.round((dabs / lumps.length) * (r / 20));
    for (let k = 0; k < n; k++) {
      const a = hash(seed + k * 3.1 + x) * 6.283;
      const d = Math.sqrt(hash(seed + k * 7.7 + y)) * r * 0.92;
      const [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.88];
      const lit = (-(px - x) * 0.5 - (py - y)) / r + 0.16 * (1 - (2 * (py - t)) / (b - t));
      const c = lit > 0.05 ? rgba(dim ? C[0] : '#fffafc', dim ? 0.3 : 0.6) : rgba(C[3], dim ? 0.26 : 0.3);
      const u = hash(k * 5 + seed) * 6.3;
      const q = 2.1 + 1.3 * hash(k + seed);
      for (const v of [-0.9, 0, 0.9]) P.detail(ell(px + Math.cos(u + v) * q * 1.1, py + Math.sin(u + v) * q * 1.1, q, q * 0.58, u + v), c, { clip: l });
    }
  });
  if (!dim) for (let k = 0; k < flowers; k++) {
    const [x, y, r] = lumps[Math.floor(hash(seed * 3 + k) * lumps.length) % lumps.length];
    flower(P, x + (hash(seed + k * 9) - 0.6) * r, y + (hash(seed + k * 4) - 0.7) * r * 0.9, 4 + 3.2 * hash(k + seed), hash(k) * 3);
  }
}

// ---------- Words of bamboo ----------
// The field's own hand (the player, 2026-12-16: "unique font matching its own area"): letters split out of golden bamboo,
// every stroke widening to its cut ends, a joint across each tall one, pegged to a dark board.
const HAND = { thick: 0.23, thin: 0.18, serif: 'flare', blunt: 0.22, gap: 0.14, bounce: 0.045, wide: 1.02 };
export const wordWide = (word, size) => nibWide(word, size, HAND);
export function stickWord(P, word, cx, y, size, seed = 1) {
  const { shapes } = nibShapes(word, cx, y, size, HAND, seed);
  const path = (s) => {
    const p = new Path2D();
    for (const pts of s.inner ? [s.pts, s.inner] : [s.pts]) {
      pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)));
      p.closePath();
    }
    return p;
  };
  const ps = shapes.map((s) => [path(s), s.inner ? 'evenodd' : 'nonzero', s]);
  for (const [p] of ps) P.detail(p, 'rgba(0,0,0,0)', { stroke: 'rgba(84,44,48,0.75)', slw: size * 0.15 });
  for (const [p, rule] of ps) P.detail(p, lin(0, y - size, 0, y, [[0, '#fffbe0'], [0.45, '#f8e8a4'], [1, '#e4c46c']]), { rule });
  for (const [p, , s] of ps) {
    const ys = s.pts.map((q) => q[1]);
    const xs = s.pts.map((q) => q[0]);
    const [t, b, l, r] = [Math.min(...ys), Math.max(...ys), Math.min(...xs), Math.max(...xs)];
    if (b - t < size * 0.6 || s.inner || r - l > size * 0.5) continue;
    const m = t + (b - t) * (0.42 + 0.16 * hash(seed + l));
    P.stroke([[l, m], [r, m]], '#b48c44', size * 0.05, { clip: p });
    P.stroke([[l, m + size * 0.055], [r, m + size * 0.055]], '#fffdf0', size * 0.04, { clip: p });
  }
}

// ---------- Grass ----------
export const tuftPiece = (v) => piece(`pf:tuft${v}`, [-20, -28, 20, 4], (P) => {
  const n = 6 + (v % 3);
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1) - 0.5;
    const h = (12 + 9 * hash(v * 9 + k)) * (1 - Math.abs(u) * 0.5);
    P.add(poly(ribbon([[u * 7, 2], [u * 10, -h * 0.5], [u * 25 + (hash(v + k * 3) - 0.5) * 6, -h]], (q) => 2.8 * (1 - q * 0.72), { n: 6 })), lin(0, 0, 0, -h, [[0, GRASS[3]], [0.5, GRASS[2]], [1, k % 2 ? GRASS[0] : GRASS[1]]]), true, { lw: 1 });
  }
  if (v > 2) {
    const c = v === 3 ? ['#fff6d0', '#ffd24c'] : v === 4 ? ['#ffffff', '#ffd8ec'] : ['#ffc860', '#f09030'];
    for (const [x, y] of [[-5, -20], [6, -16]]) {
      P.stroke([[x * 0.4, 0], [x, y]], GRASS[3], 1.2);
      for (let k = 0; k < 5; k++) P.detail(ell(x + Math.cos(k * 1.257) * 2.4, y + Math.sin(k * 1.257) * 2.2, 2, 1.7, k * 1.257), c[0], { stroke: 'rgba(160,90,70,0.6)', slw: 0.5 });
      P.detail(ell(x, y, 1.4, 1.4), c[1]);
    }
  }
}, { out: OWN, lw: 1 });
