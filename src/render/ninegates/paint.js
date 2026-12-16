// What the Fox Shrine Path is painted with: an old scroll's colours. Vermilion lacquer, black caps, gold leaf, crimson maple,
// cedar and moss, straw rope, paper; ink-blue earth; and foxfire. Every outline is its own thing's deeper colour (kit.js OWN).
// Its words are brushed on in a hand of its own (`word`).
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted, OWN, ownLine } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
// INK: brushed words and small strokes, a warm plum; NIGHT: the darkest dark, inside doorways
export const INK = '#4e3448';
export const NIGHT = '#33223f';
export const edge = ownLine;
// [glint, lit, body, shade, deep, dark]
export const VERM = ['#ffd9a8', '#ff9462', '#ea5838', '#bf3c36', '#862a3a', '#521d33'];
export const CAP = ['#b9aabd', '#84748f', '#655572', '#503f5d', '#40304c', '#33263f'];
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
export const O = { out: OWN, lw: 1.8 };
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
// The hill's own hand: a temple brush. A stem comes down with a slanted head, a crossbar climbs a little and is pressed at
// its end, a stroke falling left sharpens to a point, one falling right spreads into a foot, and a ring never quite closes.
const GAP = 0.13;
const SPACE = 0.4;
const bone = (c) => BONES[c] ?? null;
export const wordWidth = (s, h) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : (bone(c)?.[0] ?? 0.4) + GAP), -GAP) * h;
function brushed(P, pts, w, c, o, curved) {
  const [a, b] = [pts[0], pts.at(-1)];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const put = (line, wd) => P.detail(poly(ribbon(line, wd, { n: 6 })), c, o);
  const press = (x, y, k, t) => P.detail(ell(x, y, w * 0.62 * k, w * 0.42 * k, t), c, o);
  if (curved) { put(pts, (u) => w * (0.5 + 0.5 * Math.sin(Math.PI * clamp(0.16 + u * 0.8, 0, 1)) + 0.2 * Math.exp(-u * 9))); press(a[0], a[1], 0.8, 0.7); return; }
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (Math.abs(dx) > Math.abs(dy) * 2.2) {
    // a crossbar
    const up = Math.abs(dx) * 0.05;
    const [l, r] = dx > 0 ? [a, b] : [b, a];
    put([[l[0], l[1] + up], [m[0], m[1] - up * 0.5], [r[0], r[1] - up]], (u) => w * (0.6 + 0.2 * Math.exp(-u * 8)));
    press(r[0] - w * 0.1, r[1] - up + w * 0.08, 0.94, 0.75);
  } else if (Math.abs(dx) < Math.abs(dy) * 0.16) {
    // a stem
    put([a, [m[0] - w * 0.05, m[1]], b], (u) => w * (0.9 + 0.12 * Math.exp(-u * 8) + 0.1 * Math.exp(-(1 - u) * 8)));
    press(a[0] - w * 0.14, a[1] + w * 0.2, 1.04, 0.62);
  } else if (dx * dy < 0) {
    // falling left: off to a point (whichever end it was written from)
    const [t, e] = dy > 0 ? [a, b] : [b, a];
    put([t, [m[0] + w * 0.16, m[1] + w * 0.12], e], (u) => w * (1.06 - 0.66 * u ** 1.5));
    press(t[0] - w * 0.06, t[1] + w * 0.16, 0.9, 0.7);
  } else {
    // falling right: thin at first, then a foot
    const [t, e] = dy > 0 ? [a, b] : [b, a];
    put([t, [m[0] - w * 0.16, m[1] + w * 0.1], [lerp(m[0], e[0], 0.7), lerp(m[1], e[1], 0.74)], [e[0] + w * 0.3, e[1] - w * 0.1]], (u) => w * (0.52 + 0.78 * Math.sin(Math.PI * clamp(u * 0.94, 0, 1) ** 2.1)));
  }
}
// `s` brushed, its middle at (x, y) (y its foot), `h` high: every letter sits a little its own way
export function word(P, s, x, y, h, { c = INK, clip = null, seed = 1, w = 0.2 } = {}) {
  let u = x - wordWidth(s, h) / 2;
  const o = clip ? { clip } : {};
  [...s].forEach((q, i) => {
    if (q === ' ') { u += SPACE * h; return; }
    const g = bone(q);
    if (!g) { u += 0.4 * h; return; }
    const lean = 0.06 * (hash(seed + i * 3.3) - 0.5);
    const up = h * 0.05 * (hash(seed * 2 + i) - 0.5);
    const p = ([a, b]) => [u + (a - b * lean) * h, y + b * h + up];
    const t = h * w;
    for (const [kind, ...pts] of g.slice(1)) {
      const l = pts.map(p);
      if (kind === '.') P.detail(ell(l[0][0], l[0][1], t * 0.6, t * 0.5, -0.4), c, o);
      else if (kind === 'o') brushed(P, [[l[0][0] + t * 0.5, l[0][1] + t * 0.1], ...l.slice(1), [l[0][0] + t * 0.9, l[0][1] - t * 0.06]], t, c, o, true);
      else brushed(P, l, t, c, o, kind === 'c');
    }
    u += (g[0] + GAP) * h;
  });
}

// ---------- leaves ----------
// a maple leaf, its stalk at (x, y): five pointed fingers, deep cut, the bottom two small
export function momiji(x, y, r, a = 0) {
  const tips = [[-1.86, 0.66], [-0.92, 0.98], [0, 1.14], [0.92, 0.98], [1.86, 0.66]];
  const p = (q, l) => [x + Math.sin(a + q) * l * r, y - Math.cos(a + q) * l * r];
  const path = new Path2D();
  path.moveTo(...p(Math.PI - 0.5, 0.16));
  tips.forEach(([q, l], i) => {
    path.quadraticCurveTo(...p(q - 0.34, l * 0.58), ...p(q, l));
    const n = tips[i + 1];
    path.quadraticCurveTo(...p(q + 0.34, l * 0.58), ...(n ? p((q + n[0]) / 2, 0.36) : p(Math.PI + 0.5, 0.16)));
  });
  path.closePath();
  return path;
}
// the hill's mark: a fox's face in one colour, its eyes shut. `s` 1 is about 12 across
export function foxmark(P, x, y, s, c, paper, o = {}) {
  const at = (l) => l.map(([a, b]) => [x + a * s, y + b * s]);
  const path = new Path2D();
  const [A, B, C, D, E, F, G] = at([[-5.6, -7.4], [-2.2, -3.2], [2.2, -3.2], [5.6, -7.4], [6.2, 0.6], [0, 6.6], [-6.2, 0.6]]);
  path.moveTo(...A); path.quadraticCurveTo(...at([[-3.4, -5.6]])[0], ...B); path.quadraticCurveTo(...at([[0, -4]])[0], ...C); path.quadraticCurveTo(...at([[3.4, -5.6]])[0], ...D);
  path.quadraticCurveTo(...at([[6.6, -3]])[0], ...E); path.quadraticCurveTo(...at([[2.6, 3]])[0], ...F); path.quadraticCurveTo(...at([[-2.6, 3]])[0], ...G); path.quadraticCurveTo(...at([[-6.6, -3]])[0], ...A); path.closePath();
  P.detail(path, c, o);
  for (const d of [-1, 1]) P.stroke(cr(at([[d * 1.5, 0.9], [d * 2.7, 0.2], [d * 4.2, -0.9]]), false, 4), paper, 1 * s, o);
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
  // one pile, thin at both its ends, its edge all small sprigs; never a row of balls
  const l = cr(pts, false, 14);
  const on = [];
  for (let i = 0; i < l.length; i++) {
    const u = i / (l.length - 1);
    on.push([l[i][0], l[i][1], r * (0.4 + 0.6 * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) ** 0.6) * (0.9 + 0.16 * Math.sin(i * 0.31 + seed * 2.3))]);
  }
  const o = clip ? { clip } : {};
  const all = new Path2D();
  for (const [x, y, q] of on) all.addPath(ell(x, y, q * 1.1, q * 0.8));
  const ys = on.map((q) => q[1]);
  const [y0, y1] = [Math.min(...ys) - r, Math.max(...ys) + r];
  const sprig = (x, y, a, h, c) => P.detail(poly([[x - Math.cos(a) * h * 0.4, y - Math.sin(a) * h * 0.4], [x + Math.sin(a) * h, y - Math.cos(a) * h], [x + Math.cos(a) * h * 0.4, y + Math.sin(a) * h * 0.4]]), c, o);
  let d = 0;
  for (let i = 1; i < on.length; i++) {
    const [x, y, q] = on[i];
    d += Math.hypot(x - on[i - 1][0], y - on[i - 1][1]);
    if (d < r * 0.3) continue;
    d = 0;
    for (const a of [-1.9, -0.6, 0.6, 1.9]) { const b = a + 0.9 * (hash(seed + i * 1.7 + a) - 0.5); sprig(x + Math.sin(b) * q * 0.92, y - Math.cos(b) * q * 0.66, b, q * (0.34 + 0.26 * hash(seed * 3 + i + a)), Math.abs(a) > 1 ? C[3] : C[2]); }
  }
  P.detail(all, y1 - y0 > r * 5 ? lin(Math.min(...on.map((q) => q[0])) - r, 0, Math.max(...on.map((q) => q[0])) + r, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]) : lin(0, y0, 0, y1, [[0, C[1]], [0.55, C[2]], [1, C[3]]]), o);
  const inside = clip ? [].concat(clip, all) : all;
  for (let i = 4; i < on.length; i += 9) { const [x, y, q] = on[i]; P.detail(ell(x + q * 0.3, y + q * 0.4, q * 0.9, q * 0.36), rgba(C[4], 0.22), { clip: inside, blur: q * 0.22 }); P.detail(ell(x - q * 0.3, y - q * 0.36, q * 0.8, q * 0.26), rgba(C[0], 0.5), { clip: inside, blur: q * 0.16 }); }
}

// ---------- wood, lacquer, rope ----------
// Lacquer over a post or a beam: lit down one side (`across`: a beam, lit along its top), old brushmarks under the gloss.
export function lacquer(P, shape, [x0, y0, x1, y1], { C = VERM, across = false, seed = 1, lw = 1.8, worn = 0, lc } = {}) {
  const g = across ? lin(0, y0, 0, y1, [[0, C[1]], [0.3, C[2]], [1, C[3]]]) : lin(x0, 0, x1, 0, [[0, C[2]], [0.22, C[1]], [0.5, C[2]], [1, C[3]]]);
  P.add(shape, g, true, { lw, lc });
  const [w, h] = [x1 - x0, y1 - y0];
  for (let k = 0; k < (across ? w : h) / 9; k++) {
    const u = hash(seed + k * 1.7);
    const v = hash(seed + k * 2.9);
    const l = (across ? w : h) * (0.06 + 0.14 * hash(seed + k * 4.1));
    const [x, y] = [x0 + w * u, y0 + h * v];
    P.stroke(across ? [[x - l / 2, y], [x + l / 2, y + 0.4]] : [[x, y - l / 2], [x + 0.4, y + l / 2]], rgba(k % 3 ? C[3] : C[0], k % 3 ? 0.14 : 0.2), 1 + 1.4 * hash(k + seed), { clip: shape });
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
export function rope(P, pts, w, { C = STRAW, lay = null, lw = 1.8 } = {}) {
  const wf = typeof w === 'function' ? w : () => w;
  const shape = P.add(poly(ribbon(pts, wf, { n: 8 })), C[2], true, { lw });
  const l = cr(pts, false, 12);
  let d = 0;
  const step = lay ?? wf(0.5) * 0.62;
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]];
    const q = Math.hypot(b[0] - a[0], b[1] - a[1]);
    d += q;
    if (d < step) continue;
    d = 0;
    const [tx, ty] = [(b[0] - a[0]) / (q || 1), (b[1] - a[1]) / (q || 1)];
    const h = wf(i / l.length) * 0.62;
    const p = [[b[0] - tx * h * 0.7 - ty * h, b[1] - ty * h * 0.7 + tx * h], b, [b[0] + tx * h * 0.7 + ty * h, b[1] + ty * h * 0.7 - tx * h]];
    P.stroke(p, rgba(C[3], 0.6), 1.2, { clip: shape });
    P.stroke(p.map(([x, y]) => [x + tx * 1.5, y + ty * 1.5]), rgba(C[0], 0.5), 1.1, { clip: shape });
  }
  return shape;
}
// a straw tassel hanging from (x, y)
export function tassel(P, x, y, s = 1, C = STRAW) {
  const b = P.add(poly(cr([[x - 2.6 * s, y], [x + 2.6 * s, y], [x + 5.4 * s, y + 15 * s], [x + 2 * s, y + 17 * s], [x - 2 * s, y + 16 * s], [x - 5.4 * s, y + 15 * s]], true, 4)), lin(0, y, 0, y + 17 * s, [[0, C[1]], [1, C[3]]]), true, { lw: 1.8 });
  for (let k = -2; k <= 2; k++) P.stroke([[x + k * 0.9 * s, y + 5 * s], [x + k * 2 * s, y + 16 * s]], rgba(C[3], 0.5), 0.9, { clip: b });
  P.stroke([[x - 3 * s, y + 4 * s], [x + 3 * s, y + 4 * s]], VERM[3], 1.8 * s);
}
// a folded paper streamer, its top at (0, 0)
export function shide(P, x, y, s = 1) {
  const q = [[0, 0], [6, 0], [6, 7], [11, 7], [11, 14], [7, 14], [7, 21], [12, 21], [12, 29], [4, 29], [4, 22], [1, 22], [1, 14], [4.4, 14], [4.4, 8], [0, 8]].map(([a, b]) => [x + (a - 5) * s, y + b * s]);
  P.add(poly(q), PAPER[0], true, { lw: 1.5 });
  for (const [a, b] of [[7.4, 1], [14.4, 4], [21.6, 5]]) P.stroke([[x + (b - 5) * s, y + a * s], [x + (b + 2) * s, y + a * s]], rgba('#b8a8b8', 0.9), 1.2 * s);
}
