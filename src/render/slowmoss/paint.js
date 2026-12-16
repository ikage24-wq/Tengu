// What Mossy Woods is made of: moss (one deep soft pile, lit along its top, hanging in tongues where it runs out), old bark
// under it, bracket mushrooms, leaves in soft heaps, the willow's grey skin and gold hair, linen; and words: fern shoots,
// every stroke with its tip still curled up. Each thing's outline is its own colour, deeper (bossart/kit.js OWN).
import { TAU, OWN, piece as anyPiece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, glow } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';
import { crown as heap } from '../farkit.js';

export { TAU, OWN, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, glow };
export const piece = (key, box, build, o = {}) => anyPiece(key, box, build, { out: OWN, lw: 2, ...o });
// (a soft brown, for cords, pegs and what's written small: never round a thing)
export const INK = '#7a6064';
export const EYE = '#35444c';
export const MOSS = ['#f7f9c8', '#d6e68c', '#a6cf70', '#72ac68', '#4e8c6a', '#3c7066'];
export const BARK = ['#f6e0c6', '#d2ab92', '#ab8276', '#856561', '#695058', '#54424e'];
export const LEAF = ['#f1f8c8', '#c0e294', '#8cc67e', '#60a67c', '#468474', '#386a66'];
export const FUNG = ['#fff9ea', '#ffe6bc', '#fac08e', '#de9480', '#a8727a'];
export const SKIN = ['#f3f5e6', '#d3dacb', '#aebbb0', '#889a96', '#6c7f86', '#56687a'];
export const HAIR = ['#fcfbd4', '#ebeea4', '#cadd82', '#98c276', '#649a7a'];
export const LINEN = ['#ffffff', '#f6f6fd', '#dfe2f4', '#bcc0e0', '#8f95bd'];
export const SLAB = ['#fff3dc', '#f3dcba', '#e2bf98', '#bf9478'];

const planted = (ctx, pc, h) => drawPlanted(ctx, pc, h);
// something standing on a floor (its origin its foot); something hung from its top that stands on a floor `h` down
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  planted(ctx, pc, 1.5);
  ctx.restore();
};
export const drop = (ctx, pc, x, y, h) => {
  ctx.save();
  ctx.translate(x, y);
  planted(ctx, pc, h + 1.5);
  ctx.restore();
};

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
    while (next <= d + l) {
      const u = next - d;
      out.push([a[0] + tx * u, a[1] + ty * u, ty, -tx, next]);
      next += step;
    }
    d += l;
  }
  const [a, b] = [pts.at(-2), pts.at(-1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  out.push([b[0], b[1], (b[1] - a[1]) / l, -(b[0] - a[0]) / l, d]);
  return out;
}

// ---------- moss ----------
// Where it swells and dips, inside a shape: a few broad soft places of light, shade under each. Never little balls.
export function clumps(P, clip, [x0, y0, x1, y1], n, seed = 1, { r = [4, 8], C = MOSS, a = 1 } = {}) {
  for (let k = 0; k < Math.ceil(n * 0.34); k++) {
    const [x, y, s] = [lerp(x0, x1, hash(seed + k * 1.31)), lerp(y0, y1, hash(seed + k * 2.77)), lerp(r[0], r[1], hash(seed + k * 4.3))];
    P.detail(ell(x + 1, y + s * 0.8, s * 1.9, s * 0.9), rgba(C[4], 0.3 * a), { clip, blur: s * 0.4 });
    P.detail(ell(x, y, s * 1.7, s * 0.7), rgba(mixHex(C[1], C[0], 0.3), 0.5 * a), { clip, blur: s * 0.34 });
  }
}
// The fuzz along an edge, standing out from it.
export function fuzz(P, pts, seed = 1, { C = MOSS, l = 3, w = 1, step = 3.4, a = 0.75, clip } = {}) {
  for (const [x, y, nx, ny, d] of walk(pts, step)) {
    const h = hash(seed + d * 0.37);
    if (h < 0.3) continue;
    const t = (h - 0.5) * 0.9;
    P.stroke([[x - nx * 2, y - ny * 2], [x + nx * l * h + t, y + ny * l * h]], rgba(h > 0.7 ? C[0] : C[1], a), w, clip ? { clip } : {});
  }
}
// How far it hangs down at `d` along: long slow tongues, no two alike.
export const tongue = (d, seed) => 0.46 + 0.16 * Math.sin(d * 0.052 + seed * 2.1) + 0.12 * Math.sin(d * 0.117 + seed) + 0.42 * Math.max(0, Math.sin(d * 0.0231 + seed * 1.7)) ** 3;
// A blanket of it lying along `top` (left to right), hanging `deep` below in tongues. Returns its path.
export function blanket(P, top, deep, seed = 1, { C = MOSS, lw = 2, line = true, up = 2, threads = true, clip = null } = {}) {
  const W = walk(top, 5);
  const D = typeof deep === 'function' ? deep : () => deep;
  const total = W.at(-1)[4] || 1;
  const hi = W.map(([x, y, nx, ny, d]) => { const b = up * (0.6 + 0.4 * Math.sin(d * 0.07 + seed * 2)); return [x + nx * b, y + ny * b]; });
  const lo = W.map(([x, y, , , d]) => [x, y + D(d / total) * tongue(d, seed) * clamp(Math.min(d, total - d) / 14 + 0.3, 0, 1)]);
  const ys = [...hi, ...lo].map((p) => p[1]);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const own = clip ? { clip } : {};
  P.stroke(lo.slice(1, -1).map(([x, y]) => [x + 0.6, y + 1]), rgba(C[5], 0.24), 4.4, { blur: 1.8, ...own });
  const b = P.add(poly([...hi, ...cr(lo, false, 2).reverse()]), lin(0, y0, 0, y1, [[0, C[1]], [0.34, C[2]], [0.8, C[3]], [1, mixHex(C[3], C[4], 0.5)]]), line, { lw, ...own });
  // light lying along the top of it, its tongues going down into shade, a few soft swells between
  P.stroke(cr(lo, false, 2), rgba(C[4], 0.4), 5, { clip: b, blur: 2.2 });
  W.forEach(([x, y, , , d], i) => {
    if (hash(seed + i * 0.9) > 0.22) return;
    const s = 5 + 5 * hash(seed + i * 3.1);
    const yy = y + 4 + D(d / total) * 0.34 * hash(seed + i * 1.7);
    P.detail(ell(x + 1, yy + s * 0.7, s * 1.7, s * 0.7), rgba(C[4], 0.22), { clip: b, blur: 2 });
    P.detail(ell(x, yy, s * 1.7, s * 0.6), rgba(C[0], 0.36), { clip: b, blur: 1.8 });
  });
  P.stroke(hi.map(([x, y]) => [x, y + 2]), rgba(C[0], 0.7), 3.4, { clip: b, blur: 1 });
  fuzz(P, hi, seed, { C });
  if (threads) W.forEach(([, , , , d], i) => {
    if (i % 5 || hash(seed + i * 5.3) < 0.5 || d < 10 || total - d < 10) return;
    const [x, y] = lo[i];
    wisp(P, x, y - 4, 8 + 13 * hash(seed + i * 2.3), seed + i, C);
  });
  return b;
}
// A wisp of it hanging from (x, y), thinning to nothing.
export function wisp(P, x, y, l, seed = 1, C = MOSS, w = 3.4) {
  const s = (hash(seed * 1.7) - 0.5) * 3;
  P.detail(poly(ribbon([[x, y], [x + s, y + l * 0.5], [x + s * 0.3, y + l]], (u) => w * (1 - 0.92 * u), { n: 5 })), lin(0, y, 0, y + l, [[0, mixHex(C[2], C[3], 0.6)], [1, C[2]]]));
}
// Moss up one side of a trunk: `edge` its outer edge top to bottom, `side` -1 left, 1 right, `deep(u)` how far it has crept in.
export function weather(P, clip, edge, side, deep, seed = 1, { C = MOSS } = {}) {
  const W = walk(edge, 9);
  const total = W.at(-1)[4];
  const inn = W.map(([x, y, , , d]) => [x - side * Math.max(0.2, deep(d / total) * (0.5 + 0.42 * Math.sin(d * 0.043 + seed) + 0.24 * Math.sin(d * 0.101 + seed * 2) + 0.1 * Math.sin(d * 0.27 + seed))), y]);
  const out = W.map(([x, y]) => [x + side * 8, y]);
  const xs = [...inn, ...out].map((p) => p[0]);
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  P.stroke(cr(inn, false, 3).map(([x, y]) => [x - side * 1.4, y + 1.4]), rgba(BARK[5], 0.2), 4, { clip, blur: 1.8 });
  const m = P.detail(poly([...out, ...cr(inn, false, 3).reverse()]), lin(a, 0, b, 0, side < 0 ? [[0, C[2]], [1, C[3]]] : [[0, C[3]], [1, C[4]]]), { clip });
  for (let k = 0; k < W.length; k += 5) {
    const [x, y] = [lerp(inn[k][0], W[k][0], 0.5), W[k][1] + 10 * hash(seed + k)];
    P.detail(ell(x, y, 9, 5), rgba(side < 0 ? C[0] : C[2], 0.34), { clip: [clip, m], blur: 2.4 });
  }
  P.stroke(cr(inn, false, 3).map(([x, y]) => [x + side * 1.6, y]), rgba(C[1], 0.5), 2, { clip: [clip, m], blur: 0.8 });
  // its edge is fur, not a line
  walk(cr(inn, false, 3), 3.2).forEach(([x, y, , , d]) => { const h = hash(seed + d * 0.7); if (h > 0.3) P.stroke([[x + side * 2, y], [x - side * 3.4 * h, y + 2.6 * h]], rgba(h > 0.7 ? C[1] : C[2], 0.8), 1.1, { clip }); });
}
// Its little stalks with a cap of spores on each.
export function stalks(P, x, y, n, seed = 1, { w = 14, h = [7, 13] } = {}) {
  for (let k = 0; k < Math.min(n, 3); k++) {
    const q = x + (hash(seed + k) - 0.5) * w;
    const l = lerp(h[0], h[1], hash(seed + k * 2.1));
    const t = (hash(seed + k * 3.7) - 0.5) * 5;
    P.stroke(cr([[q, y + 2], [q + t * 0.2, y - l * 0.6], [q + t, y - l]], false, 4), '#c98672', 1);
    P.detail(ell(q + t * 1.1, y - l - 1.4, 1.4, 2.4, t * 0.1), '#ffcf90');
  }
}
// A round cushion sitting at (x, y): half width w, height h.
export function cushion(P, x, y, w, h, seed = 1, { C = MOSS, lw = 2, line = true } = {}) {
  const top = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i / 12) * Math.PI; const b = 1 + 0.04 * Math.sin(i * 1.3 + seed); return [x + Math.cos(a) * w * b, y - Math.sin(a) * h * b]; });
  const b = P.add(poly([...cr(top, false, 3), [x + w * 0.92, y + 3], [x - w * 0.92, y + 3]]), rad(x - w * 0.3, y - h * 0.8, w * 1.6, [[0, mixHex(C[1], C[0], 0.4)], [0.4, C[2]], [0.85, C[3]], [1, mixHex(C[3], C[4], 0.5)]]), line, { lw });
  P.detail(ell(x + w * 0.3, y + h * 0.02, w * 0.9, h * 0.42), rgba(C[4], 0.3), { clip: b, blur: h * 0.2 });
  P.detail(ell(x - w * 0.28, y - h * 0.62, w * 0.46, h * 0.22, -0.2), rgba(C[0], 0.6), { clip: b, blur: h * 0.12 });
  fuzz(P, cr(top, false, 3), seed, { C, l: 2.6 });
  return b;
}

// ---------- bark ----------
// The grooves of it, running down a trunk between two sides (each a list of points top to bottom, the same number): broad soft
// ridges, light on one shoulder, and only a hair of a line here and there.
export function furrows(P, clip, left, right, n, seed = 1, { C = BARK, k = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 + 0.5 * (hash(seed + i) - 0.5)) / n;
    const c = cr(left.map((p, j) => [lerp(p[0], right[j][0], u) + 3 * (hash(seed + i * 3 + j * 1.7) - 0.5) * k, lerp(p[1], right[j][1], u)]), false, 6);
    // (broken here and there, never a ruled line)
    const gap = Math.floor(c.length * (0.2 + 0.6 * hash(seed + i * 7)));
    for (const [a, b] of [[0, Math.max(2, gap - 2)], [Math.min(c.length - 2, gap + 2), c.length]]) {
      const s = c.slice(a, b);
      if (s.length < 2) continue;
      P.stroke(s, rgba(C[4], 0.26), (3 + 3 * hash(seed + i * 5)) * k, { clip, blur: 1.3 });
      P.stroke(s.map(([x, y]) => [x + 3.2 * k, y]), rgba(C[0], 0.3 * (1 - u * 0.5)), 2.4 * k, { clip, blur: 1 });
      if (hash(seed + i * 11) > 0.5) P.stroke(s, rgba(C[4], 0.34), 0.9, { clip });
    }
  }
}
// a board split from a pale log, its bark still on along the top, [x, y, w, h]
export function slab(P, x, y, w, h, seed = 1, { lw = 2.2 } = {}) {
  const j = (k) => (hash(seed * 3 + k) - 0.5) * 2.6;
  const top = cr(Array.from({ length: 6 }, (_, i) => [x + (w * i) / 5, y + j(i)]), false, 4);
  const bot = cr(Array.from({ length: 6 }, (_, i) => [x + w - (w * i) / 5, y + h + j(i + 9)]), false, 4);
  const b = P.add(poly([...top, [x + w + 2, y + h * 0.4], [x + w, y + h * 0.7], ...bot, [x - 2, y + h * 0.6], [x, y + h * 0.3]]), lin(0, y, 0, y + h, [[0, SLAB[0]], [0.5, SLAB[1]], [1, SLAB[2]]]), true, { lw });
  for (let k = 0; k < 2; k++) { const yy = y + h * (0.4 + 0.36 * k); P.stroke(cr([[x, yy + j(k)], [x + w * 0.4, yy + j(k + 2)], [x + w, yy + j(k + 4)]], false, 6), rgba(SLAB[3], 0.3), 1.1, { clip: b }); }
  P.stroke(top.map(([a, c]) => [a, c + 0.8]), BARK[2], 3.4, { clip: b });
  P.stroke(top.map(([a, c]) => [a, c + 0.2]), rgba(BARK[0], 0.6), 1.1, { clip: b });
  return b;
}

// ---------- letters like fern shoots ----------
// These woods' own hand: every stroke comes up thick from its foot and thins toward a tip that hasn't uncurled yet. The bones
// are render/nibletters.js; how they grow is here.
const wide = (c) => (c === ' ' ? 0.34 : (BONES[c] ?? BONES['?'])[0]);
const GAP = 0.13;
export const wordWidth = (word, size) => ([...word.toUpperCase()].reduce((s, c) => s + wide(c) + GAP, 0) - GAP) * size;
export const FERN = ['#b4d67c', '#5d9a5c', '#2f6a56'];
// `text` with its middle at (x, y), the foot of the letters; C [light, the green, deep]
export function word(P, text, x, y, size, seed = 1, { C = FERN, w = 0.2 } = {}) {
  const hw = size * w;
  let px = -wordWidth(text, size) / 2;
  const shapes = [];
  const spines = [];
  const curls = [];
  [...text.toUpperCase()].forEach((ch, i) => {
    if (ch !== ' ') {
      const jig = (hash(seed + i * 2.9) - 0.5) * size * 0.08;
      const tilt = (hash(seed * 3 + i * 1.9) - 0.5) * 0.08;
      const put = ([a, b]) => [x + px + (a + b * tilt) * size, y + b * size + jig];
      for (const [kind, ...st] of (BONES[ch] ?? BONES['?']).slice(1)) {
        const l = st.map(put);
        if (kind === '.') { shapes.push(ell(...l[0], hw * 0.62, hw * 0.62)); continue; }
        const round = kind === 'o';
        const bent = kind === 'c' || round;
        const spine = round ? cr([...l, l[0], l[1]], false, 8).slice(0, l.length * 8 + 1) : bent ? cr(l, false, 8) : [l[0], ...[0.25, 0.5, 0.75].map((u) => [lerp(l[0][0], l[1][0], u), lerp(l[0][1], l[1][1], u)]), l[1]];
        const stem = kind === 'S' || kind === 'T';
        const fat = round ? () => hw * 0.86 : stem || kind === 'B' ? (u) => hw * (0.72 + 0.5 * u) : bent ? (u) => hw * (0.7 + 0.34 * u) : () => hw * 0.8;
        shapes.push(poly(ribbon(spine, fat, { n: bent ? 1 : 4 })));
        spines.push(spine);
        if (stem || kind === 'c') {
          const c = [spine[0][0] - (stem ? hw * 0.34 : 0), spine[0][1] + hw * 0.2, hw * 0.74];
          curls.push(c);
          shapes.push(ell(c[0], c[1], c[2], c[2]));
        }
      }
    }
    px += (wide(ch) + GAP) * size;
  });
  const ramp = lin(0, y - size * 1.05, 0, y + size * 0.05, [[0, mixHex(C[1], C[0], 0.24)], [0.5, C[1]], [1, C[2]]]);
  P.detail(null, null, {
    draw: (g) => {
      g.lineJoin = 'round';
      g.save();
      g.translate(0.3, size * 0.06);
      g.fillStyle = rgba('#8a6a58', 0.34);
      for (const q of shapes) g.fill(q);
      g.restore();
      g.strokeStyle = rgba(C[2], 0.9);
      g.lineWidth = Math.max(0.7, size * 0.05);
      for (const q of shapes) g.stroke(q);
      g.fillStyle = ramp(g);
      for (const q of shapes) g.fill(q);
    },
  });
  // light down the side of each shoot, and the coil in its tip
  if (size > 8) for (const l of spines) P.stroke(l.slice(0, Math.ceil(l.length * 0.7)).map(([a, b]) => [a - hw * 0.14, b - hw * 0.08]), rgba(C[0], 0.8), hw * 0.2);
  if (size > 11) for (const [a, b, r] of curls) P.stroke(Array.from({ length: 12 }, (_, i) => [a + Math.cos(i * 0.5 - 0.6) * r * (0.66 - i * 0.045), b + Math.sin(i * 0.5 - 0.6) * r * (0.66 - i * 0.045)]), rgba(C[2], 0.7), Math.max(0.5, hw * 0.16));
}

// ---------- leaves ----------
// A tier of leaves: one soft heap of them, light on its shoulders, a few caught by themselves in the sun and a few hanging
// out underneath. (x, y) the middle of its foot, `w` across, `h` high.
export function leaves(P, x, y, w, h, seed = 1, { C = LEAF, s = 1, line = true } = {}) {
  const leaf = (lx, ly, a, l, c) => {
    const [dx, dy, nx, ny] = [Math.sin(a) * l, Math.cos(a) * l, Math.cos(a) * l * 0.4, -Math.sin(a) * l * 0.4];
    P.detail(poly(cr([[lx - dx * 0.3, ly - dy * 0.3], [lx + nx, ly + ny], [lx + dx, ly + dy], [lx - nx, ly - ny]], true, 4)), c);
  };
  const n = Math.round(w / 17);
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5; leaf(x + u * w * 0.8, y - h * 0.2 + 3 * hash(seed + k), u * 1.1 + 0.5 * (hash(seed + k * 3) - 0.5), (10 + 5 * hash(seed + k * 5)) * s, k % 2 ? mixHex(C[3], C[4], 0.5) : C[3]); }
  const r = clamp(h * 0.22, 6, 15);
  heap(P, x, y - h * 0.5, w / 2 - r * 0.9, Math.max(3, h * 0.48 - r * 0.8), Math.max(7, Math.round((w * h) / (r * r * 2.6))), r, [C[1], C[2], C[3]], seed, { line, shade: C[4], gloss: 0.36 });
  for (let k = 0; k < Math.round((w * h) / (22 * 100)) + 2; k++) {
    const [u, v] = [hash(seed * 2 + k * 1.7) - 0.5, hash(seed * 3 + k * 2.9)];
    const [lx, ly] = [x + u * w * 0.74, y - h * (0.34 + 0.5 * v) * (1 - 0.5 * u * u)];
    for (const [q, m] of [[-0.9, 0.8], [0, 1], [0.9, 0.8]]) leaf(lx, ly, u + q, (6 + 2 * hash(seed + k * 7)) * s * m, rgba(C[1], 0.5));
  }
}
