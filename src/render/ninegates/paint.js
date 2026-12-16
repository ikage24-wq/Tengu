// What the Fox Shrine Path is painted with: an old scroll's colours. Vermilion lacquer, black caps, gold leaf, crimson maple,
// cedar and moss, straw rope, paper; ink-blue earth; and foxfire. Its words are brushed on in ink: every stroke comes down
// fat, thins as it goes, and runs dry.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { LETTERS } from '../duskbell/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
export const INK = '#2b2233';
// [glint, lit, body, shade, deep, dark]
export const VERM = ['#ffd9a8', '#ff9462', '#ea5838', '#bf3c36', '#862a3a', '#521d33'];
export const CAP = ['#8c8498', '#5c5468', '#423a50', '#302a3e', '#221c30', '#181424'];
export const GOLD = ['#fffbd6', '#ffe694', '#f3c152', '#cc8c38', '#8c5632', '#56302e'];
export const PAPER = ['#ffffff', '#fffaec', '#f7e9cb', '#dfc8a2', '#ab8f76', '#6e5750'];
export const MOSS = ['#f0f2a6', '#bfd074', '#84ac5c', '#508656', '#31604e', '#1f4342'];
export const EARTH = ['#86a094', '#5f7f78', '#466662', '#345050', '#263e46', '#1a2c36'];
export const STONE = ['#fffaec', '#e2deca', '#bab9a8', '#8c918a', '#626c6e', '#414b54'];
export const MAPLE = ['#ffdc94', '#ffa656', '#f0623c', '#c63f3a', '#8c2c42', '#551f36'];
export const GINKGO = ['#fffcc8', '#ffe97c', '#f6c646', '#d49638', '#95623a', '#5a3a36'];
export const FIRE = ['#ffffff', '#d4fbff', '#7ae4fa', '#3eaaea', '#2c64c0'];
export const BARK = ['#d8ab8a', '#a87a64', '#825650', '#613f42', '#432c36', '#2c1f2a'];
export const STRAW = ['#fff6cc', '#f2d994', '#d6ac62', '#a47a46', '#6e4e38', '#43302c'];
export const FUR = ['#fff0d8', '#ffc88a', '#f09a52', '#c46a3c', '#824038', '#4c2830'];
export const O = { out: INK, lw: 2.2 };
export const mod = (v, n) => ((v % n) + n) % n;
export const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
// something whose origin is its top, its foot `h` down
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// ---------- ink ----------
// One stroke of a loaded brush down `pts`: it lands fat, thins, and either stops (a press) or sweeps off to nothing; the
// end of it runs dry.
export function stroke(P, pts, w, c, seed = 1, { sweep = false, dry = 0.6, clip = null, paper = PAPER[1] } = {}) {
  const line = pts.length > 2 ? cr(pts, false, 5) : [pts[0], [lerp(pts[0][0], pts[1][0], 0.5) + w * 0.1 * (hash(seed) - 0.5), lerp(pts[0][1], pts[1][1], 0.5) + w * 0.12 * (hash(seed + 2) - 0.5)], pts[1]];
  const wd = (u) => w * (0.74 + 0.42 * Math.exp(-u * 7) + (sweep ? -0.6 * clamp((u - 0.62) / 0.38, 0, 1) ** 1.4 : 0.34 * Math.exp(-(1 - u) * 9)));
  const shape = poly(ribbon(line, wd, { n: 5 }));
  const o = clip ? { clip } : {};
  P.detail(shape, c, o);
  if (dry && w > 2.2) {
    const all = cr(line, false, 5);
    for (let k = 0; k < 3; k++) {
      const from = Math.floor(all.length * (0.42 + 0.2 * hash(seed * 3 + k)));
      const s = all.slice(from, Math.floor(all.length * (0.9 + 0.1 * hash(k + seed))));
      if (s.length < 3) continue;
      const d = w * (k - 1) * 0.24;
      const [a, b] = [s[0], s.at(-1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      P.stroke(s.map(([x, y]) => [x - ((b[1] - a[1]) / l) * d, y + ((b[0] - a[0]) / l) * d]), rgba(paper, dry), Math.max(0.35, w * 0.07), { clip: clip ? [].concat(clip, shape) : shape });
    }
  }
  return shape;
}
const GAP = 0.15;
const SPACE = 0.42;
export const wordWidth = (s, h) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : (LETTERS[c]?.[0] ?? 0.4) + GAP), -GAP) * h;
// `s` brushed, its middle at (x, y) (y its foot), `h` high: every letter leans a little its own way
export function word(P, s, x, y, h, { c = INK, clip = null, seed = 1, paper, w = 0.2, dry } = {}) {
  let u = x - wordWidth(s, h) / 2;
  [...s].forEach((q, i) => {
    if (q === ' ') { u += SPACE * h; return; }
    const g = LETTERS[q];
    if (!g) { u += 0.4 * h; return; }
    const lean = 0.05 * (hash(seed + i * 3.3) - 0.5);
    const up = h * 0.05 * (hash(seed * 2 + i) - 0.5);
    const p = ([a, b]) => [u + (a - b * lean) * h, y + b * h + up - a * h * 0.03];
    g[1].forEach((k, j) => {
      const pts = (k.c ?? [[k[0], k[1]], [k[2], k[3]]]).map(p);
      const last = j === g[1].length - 1;
      const dot = !k.c && Math.hypot(k[2] - k[0], k[3] - k[1]) < 0.1;
      if (dot) { P.detail(ell(...pts[0], h * w * 0.6, h * w * 0.52, -0.4), c, clip ? { clip } : {}); return; }
      stroke(P, pts, h * w * (0.78 + 0.28 * (k.w ?? k[4] ?? 1)), c, seed + i * 7 + j, { sweep: last && (k.c || Math.abs(k[2] - k[0]) > 0.2), clip, paper, ...(dry == null ? {} : { dry }) });
    });
    u += ((LETTERS[q]?.[0] ?? 0.4) + GAP) * h;
  });
}

// ---------- leaves ----------
// a maple leaf, its stalk at (x, y): five round-tipped fingers
export function momiji(x, y, r, a = 0) {
  const out = [];
  const tips = [[-2.0, 0.62], [-1.02, 0.9], [0, 1.06], [1.02, 0.9], [2.0, 0.62]];
  const p = (q, l) => { const t = a + q; return [x + Math.sin(t) * l * r, y - Math.cos(t) * l * r - 0]; };
  out.push(p(Math.PI - 0.25, 0.12));
  tips.forEach(([q, l], i) => {
    out.push(p(q - 0.15, l * 0.78), p(q, l), p(q + 0.15, l * 0.78));
    if (i < 4) out.push(p(q + (tips[i + 1][0] - q) / 2, 0.34));
  });
  out.push(p(Math.PI + 0.25, 0.12));
  return poly(cr(out, true, 2));
}
// a bank of foliage in the box (x0, y0)-(x1, y1), kept inside `clip`: shaded clumps, then leaves picked out on them
export function foliage(P, clip, x0, y0, x1, y1, { C = MAPLE, seed = 1, r = 5, n = null, leaf = momiji } = {}) {
  const [w, h] = [x1 - x0, y1 - y0];
  const many = n ?? Math.round((w * h) / (r * r * 9));
  for (let k = 0; k < many * 0.35; k++) {
    const [u, v] = [hash(seed + k * 1.9), hash(seed * 2 + k * 2.7)];
    const q = r * (2 + 1.6 * hash(k + seed));
    P.detail(ell(x0 + w * u, y0 + h * v + q * 0.4, q * 1.3, q * 0.8), rgba(C[v > 0.45 ? 4 : 3], 0.34), { clip, blur: 1 });
    P.detail(ell(x0 + w * u - q * 0.2, y0 + h * v - q * 0.2, q, q * 0.5), rgba(C[1], 0.34 * (1 - v)), { clip, blur: 1 });
  }
  for (let k = 0; k < many; k++) {
    const [u, v] = [hash(seed * 5 + k * 3.1), hash(seed * 7 + k * 1.3)];
    const t = clamp(v + 0.35 * (hash(k * 9 + seed) - 0.5), 0, 1);
    P.detail(leaf(x0 + w * u, y0 + h * v, r * (0.8 + 0.5 * hash(k * 2 + seed)), TAU * hash(k * 5 + seed)), t < 0.2 ? C[0] : t < 0.46 ? C[1] : t < 0.75 ? C[2] : C[3], { clip, alpha: 0.9 });
  }
}
// a round-bottomed cloud of leaves hanging from a flat top `w` wide, `h` deep (its outline, middle at the top)
export function cushion(w, h, seed = 1) {
  const out = [[-w / 2 + 3, 0], [w / 2 - 3, 0]];
  const n = Math.max(4, Math.round(w / 30));
  const b = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = lerp(w / 2 + 5, -w / 2 - 5, u);
    const d = h * (0.34 + 0.6 * Math.sin(Math.PI * clamp(u * 0.94 + 0.03, 0, 1)) ** 0.7) * (0.86 + 0.28 * hash(seed + i * 1.7));
    b.push([x, i === 0 || i === n ? h * 0.2 : d * 0.86]);
  }
  const path = new Path2D();
  path.moveTo(...out[0]);
  path.lineTo(...out[1]);
  path.quadraticCurveTo(w / 2 + 9, 1, b[0][0], b[0][1]);
  for (let i = 1; i < b.length; i++) {
    const [p, q] = [b[i - 1], b[i]];
    path.quadraticCurveTo((p[0] + q[0]) / 2 + 2, Math.max(p[1], q[1]) + 11, q[0], q[1]);
  }
  path.quadraticCurveTo(-w / 2 - 9, 1, ...out[0]);
  path.closePath();
  return path;
}
// tufts of moss and grass along a line
export function tuft(P, x, y, seed = 1, C = MOSS, s = 1) {
  P.detail(ell(x, y + 0.6, 8 * s, 2.2 * s), C[3]);
  for (let k = 0; k < 5; k++) {
    const dx = (k - 2) * 2.5 * s;
    const l = (7 + 6 * hash(seed + k)) * s * (1 - Math.abs(k - 2) * 0.16);
    P.detail(poly(ribbon([[x + dx, y + 1], [x + dx * 1.3, y - l * 0.6], [x + dx * 2 + 2 * (hash(seed + k * 3) - 0.5), y - l]], (u) => 2.7 * s * (1 - u * 0.86), { n: 4 })), k % 2 ? C[2] : C[1]);
  }
}
export function moss(P, pts, { r = 5, seed = 1, C = MOSS, clip = null } = {}) {
  const l = cr(pts, false, 6);
  const o = clip ? { clip } : {};
  for (const [k, dx, dy, c] of [[1, 0, 1.4, C[4]], [1, 0, 0, C[2]], [0.62, -0.8, -1, C[1]]]) for (let i = 0; i < l.length; i += 1) { const q = r * k * (0.7 + 0.6 * hash(seed + i * 1.3)); P.detail(ell(l[i][0] + dx, l[i][1] + dy, q * 1.2, q * 0.8), c, o); }
}

// ---------- wood, lacquer, rope ----------
// Lacquer over a post or a beam: lit down one side (`across`: a beam, lit along its top), old brushmarks under the gloss.
export function lacquer(P, shape, [x0, y0, x1, y1], { C = VERM, across = false, seed = 1, lw = 2.2, worn = 0, lc = INK } = {}) {
  const g = across ? lin(0, y0, 0, y1, [[0, C[1]], [0.3, C[2]], [1, C[3]]]) : lin(x0, 0, x1, 0, [[0, C[2]], [0.22, C[1]], [0.5, C[2]], [1, C[3]]]);
  P.add(shape, g, true, { lw, lc });
  const [w, h] = [x1 - x0, y1 - y0];
  for (let k = 0; k < (across ? w : h) / 9; k++) {
    const u = hash(seed + k * 1.7);
    const v = hash(seed + k * 2.9);
    const l = (across ? w : h) * (0.06 + 0.14 * hash(seed + k * 4.1));
    const [x, y] = [x0 + w * u, y0 + h * v];
    P.stroke(across ? [[x - l / 2, y], [x + l / 2, y + 0.4]] : [[x, y - l / 2], [x + 0.4, y + l / 2]], rgba(k % 3 ? C[3] : C[0], k % 3 ? 0.22 : 0.3), 1 + 1.2 * hash(k + seed), { clip: shape });
  }
  if (across) P.stroke([[x0 + 5, y0 + 2], [x1 - 5, y0 + 2]], rgba(C[0], 0.75), 1.5, { clip: shape });
  else { P.detail(rect(x0, y0, w * 0.13, h), rgba(C[4], 0.35), { clip: shape }); P.detail(rect(x1 - w * 0.24, y0, w * 0.24, h), rgba(C[4], 0.42), { clip: shape }); P.detail(rect(x0 + w * 0.26, y0, w * 0.09, h), rgba(C[0], 0.5), { clip: shape }); }
  for (let k = 0; k < worn; k++) {
    // where the paint's gone, down to the wood
    const [x, y] = [x0 + w * hash(seed * 11 + k), y0 + h * hash(seed * 13 + k * 1.9)];
    const r = 2.5 + 5 * hash(seed + k * 3);
    const s = poly(cr(Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU; const q = r * (0.7 + 0.6 * hash(seed + k * 7 + i)); return [x + Math.cos(a) * q * (across ? 1.6 : 0.6), y + Math.sin(a) * q * (across ? 0.6 : 1.6)]; }), true, 3));
    P.detail(s, '#c8a68c', { clip: shape });
    P.stroke([[x - r * 0.5, y - r * 0.4], [x + r * 0.2, y + r * 0.6]], rgba('#8c6a60', 0.6), 0.9, { clip: [shape, s] });
  }
}
// a twisted rope along `pts`, `w(u)` thick
export function rope(P, pts, w, { C = STRAW, lay = null, lw = 2, red = null } = {}) {
  const wf = typeof w === 'function' ? w : () => w;
  const shape = P.add(poly(ribbon(pts, wf, { n: 8 })), C[2], true, { lw });
  const l = cr(pts, false, 12);
  let d = 0;
  const step = lay ?? wf(0.5) * 0.62;
  let n = 0;
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]];
    const q = Math.hypot(b[0] - a[0], b[1] - a[1]);
    d += q;
    if (d < step) continue;
    d = 0; n++;
    const [tx, ty] = [(b[0] - a[0]) / (q || 1), (b[1] - a[1]) / (q || 1)];
    const h = wf(i / l.length) * 0.62;
    const p = [[b[0] - tx * h * 0.7 - ty * h, b[1] - ty * h * 0.7 + tx * h], b, [b[0] + tx * h * 0.7 + ty * h, b[1] + ty * h * 0.7 - tx * h]];
    if (red && n % 3 === 0) P.stroke(p, red, step * 0.8, { clip: shape });
    P.stroke(p, rgba(C[4], 0.75), 1.3, { clip: shape });
    P.stroke(p.map(([x, y]) => [x + tx * 1.5, y + ty * 1.5]), rgba(C[0], 0.7), 1.1, { clip: shape });
  }
  return shape;
}
// a straw tassel hanging from (x, y)
export function tassel(P, x, y, s = 1, C = STRAW) {
  const b = P.add(poly(cr([[x - 2.6 * s, y], [x + 2.6 * s, y], [x + 5.4 * s, y + 15 * s], [x + 2 * s, y + 17 * s], [x - 2 * s, y + 16 * s], [x - 5.4 * s, y + 15 * s]], true, 4)), lin(0, y, 0, y + 17 * s, [[0, C[1]], [1, C[3]]]), true, { lw: 1.8 });
  for (let k = -2; k <= 2; k++) P.stroke([[x + k * 0.9 * s, y + 5 * s], [x + k * 2 * s, y + 16 * s]], rgba(C[4], 0.5), 0.9, { clip: b });
  P.stroke([[x - 3 * s, y + 4 * s], [x + 3 * s, y + 4 * s]], VERM[3], 1.8 * s);
}
// a folded paper streamer, its top at (0, 0)
export function shide(P, x, y, s = 1) {
  const q = [[0, 0], [6, 0], [6, 7], [11, 7], [11, 14], [7, 14], [7, 21], [12, 21], [12, 29], [4, 29], [4, 22], [1, 22], [1, 14], [4.4, 14], [4.4, 8], [0, 8]].map(([a, b]) => [x + (a - 5) * s, y + b * s]);
  P.add(poly(q), PAPER[0], true, { lw: 1.6, lc: rgba('#5c4a58', 0.9) });
  for (const [a, b] of [[7.4, 1], [14.4, 4], [21.6, 5]]) P.stroke([[x + (b - 5) * s, y + a * s], [x + (b + 2) * s, y + a * s]], rgba('#b8a8b8', 0.9), 1.2 * s);
}
