// What Ember Crag is made of: the First Smith's iron (cool indigo, thick, round-shouldered, warm along its under edge from all
// the fires), iron that's still hot, her brass, brick, wood gone dark with smoke, red cloth; and letters bent out of hot bar.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp } from '../bossart/kit.js';
import { drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow, cord } from '../harbor/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, stand, glow, cord };
// something hung from its own top that stands on a floor `h` down: cut off just under that floor
export const drop = (ctx, pc, x, y, h) => {
  ctx.save();
  ctx.translate(x, y);
  drawPlanted(ctx, pc, h + 1.5);
  ctx.restore();
};
export const INK = '#1f1a38';
export const IRON = ['#e4ecfa', '#a3aecb', '#68719b', '#434973', '#282a50', '#191838'];
export const STEEL = ['#ffffff', '#dbe6f2', '#aab8d4', '#7482ac', '#454f80', '#23264e'];
export const HOT = ['#fffde4', '#ffe98a', '#ffc04a', '#ff8434', '#ea4a34', '#8c2440'];
export const BRASS = ['#fffbd4', '#ffdc74', '#eaa83e', '#a8662e', '#5c3030'];
export const BRICK = ['#ffd2b8', '#ea9c84', '#c87468', '#8e4a56', '#54304a'];
export const OAK = ['#ffe2ba', '#d8a678', '#a87452', '#70463f', '#3c2436'];
export const RED = ['#ffd8c0', '#f4705a', '#cc4048', '#862a48', '#3e1832'];
export const CREAM = ['#ffffff', '#fff6e6', '#f0dcca', '#c8a8a8', '#6a4c62'];
export const ASH = ['#fffaf4', '#f2e2dc', '#d4bcc0', '#9c829a', '#564468'];
export const LEAF = ['#f0ffc8', '#aada84', '#68b47c', '#347868', '#1c4450'];
export const HIDE = ['#ffe0b4', '#d89a62', '#a86846', '#70403c', '#3a2034'];

// Fills: iron lit from the upper left, its far side taking the fires' glow.
export const iron = (x0, x1, y0 = 0, y1 = 0, C = IRON) => lin(x0, y0, x1, y1, [[0, C[2]], [0.16, mixHex(C[1], C[0], 0.25)], [0.36, C[2]], [0.74, C[3]], [0.94, C[4]], [1, mixHex(C[4], HOT[4], 0.28)]]);
// hot at one end and cold at the other
export const hot = (x0, y0, x1, y1, k = 1) => lin(x0, y0, x1, y1, [[0, HOT[0]], [0.14 * k, HOT[1]], [0.3 * k, HOT[2]], [0.48 * k, HOT[3]], [0.66 * k, HOT[4]], [0.82 * k, HOT[5]], [Math.min(1, 0.98 * k), IRON[4]], [1, IRON[3]]]);

// The round-shouldered look of anything cast: a pale edge inside its upper left, a warm one inside its lower right.
export function cast(P, shape, pts, { C = IRON, w = 3, warm = 0.5, dents = 0, seed = 1, box = null } = {}) {
  P.stroke(pts.map(([x, y]) => [x + w * 0.62, y + w * 0.62]), rgba(C[0], 0.6), w * 0.7, { clip: shape });
  P.stroke([...pts, pts[0]].map(([x, y]) => [x - w * 0.5, y - w * 0.5]), rgba(HOT[3], warm * 0.5), w * 0.5, { clip: shape });
  if (dents && box) for (let k = 0; k < dents; k++) {
    const [x, y, r] = [lerp(box[0], box[2], hash(seed + k * 1.7)), lerp(box[1], box[3], hash(seed + k * 3.1)), 2.4 + 4 * hash(seed + k)];
    P.detail(ell(x, y, r, r * 0.8, hash(k) * 2), rgba(C[4], 0.2), { clip: shape });
    P.stroke(Array.from({ length: 7 }, (_, i) => [x + Math.cos(0.3 + i * 0.28) * r, y + Math.sin(0.3 + i * 0.28) * r * 0.8]), rgba(C[0], 0.34), 1, { clip: shape });
  }
}
// A closed outline with softened corners: `pts` the corners, `r` how round.
export const rounded = (pts, r = 5) => {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n]];
    const q = b[2] ?? r;
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const [ra, rc] = [Math.min(q, la / 2) / la, Math.min(q, lc / 2) / lc];
    const [p, s] = [[lerp(b[0], a[0], ra), lerp(b[1], a[1], ra)], [lerp(b[0], c[0], rc), lerp(b[1], c[1], rc)]];
    for (let k = 0; k <= 4; k++) {
      const u = k / 4;
      out.push([(1 - u) ** 2 * p[0] + 2 * u * (1 - u) * b[0] + u * u * s[0], (1 - u) ** 2 * p[1] + 2 * u * (1 - u) * b[1] + u * u * s[1]]);
    }
  }
  return out;
};
// a cast plate with soft corners, shaded and edged. Returns its path.
export function plate(P, pts, { r = 5, C = IRON, fill = null, lw = 2.6, w = 3, warm = 0.5, dents = 0, seed = 1, lc = INK } = {}) {
  const o = rounded(pts, r);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const b = P.add(poly(o), fill ?? iron(box[0], box[2], box[1], box[3] * 0.6 + box[1] * 0.4, C), true, { lw, lc });
  cast(P, b, o, { C, w, warm, dents, seed, box });
  return b;
}
export function rivet(P, x, y, r = 3, C = BRASS, clip = null) {
  const o = clip ? { clip } : {};
  P.detail(ell(x + r * 0.2, y + r * 0.5, r * 1.2, r * 1.15), rgba(INK, 0.5), o);
  P.detail(ell(x, y, r, r), rad(x - r * 0.4, y - r * 0.5, r * 1.7, [[0, C[0]], [0.4, C[1]], [1, C[3] ?? C[2]]]), o);
}
// a round bar along a line: dark edge, body, shine
export function bar(P, pts, w, { C = IRON, n = 8, lw = 2.4, lc = INK, hotEnd = 0, caps = true, widths = null } = {}) {
  const wf = widths ?? (() => w);
  const b = P.add(poly(ribbon(pts, wf, { n, caps })), C[2], true, { lw, lc });
  const l = cr(pts, false, n);
  const N = l.length - 1;
  const off = (k) => l.map(([x, y], i) => {
    const [p, q] = [l[Math.max(0, i - 1)], l[Math.min(N, i + 1)]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    // (always toward the upper left, whichever way the bar runs; round a bend it crosses over, never jumps)
    const [nx, ny] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
    const h = wf(i / N) * k * clamp(-(nx + ny * 1.4) * 2.4, -1, 1);
    return [x + nx * h, y + ny * h];
  });
  P.stroke(off(-0.3), rgba(C[4] ?? C[3], 0.75), w * 0.46, { clip: b });
  P.stroke(off(-0.46), rgba(HOT[3], 0.3), w * 0.12, { clip: b });
  P.stroke(off(0.2), rgba(C[1], 0.9), w * 0.24, { clip: b });
  P.stroke(off(0.26), rgba(C[0], 0.85), w * 0.1, { clip: b });
  if (hotEnd) {
    const cut = Math.round(N * (1 - Math.abs(hotEnd)));
    const seg = hotEnd > 0 ? l.slice(cut) : l.slice(0, N - cut).reverse();
    const m = seg.length;
    for (let i = 1; i < m; i++) {
      const u = i / (m - 1);
      const c = u < 0.4 ? mixHex(C[2], HOT[4], u / 0.4) : u < 0.7 ? mixHex(HOT[4], HOT[3], (u - 0.4) / 0.3) : mixHex(HOT[3], HOT[1], (u - 0.7) / 0.3);
      P.stroke([seg[i - 1], seg[i], seg[Math.min(m - 1, i + 1)]], rgba(c, Math.min(1, u * 2.4)), w, { clip: b });
    }
  }
  return b;
}
// Chain links along a line, `r` half a link's length: every other one seen on edge.
export function chain(P, pts, r, { C = IRON, lw = 1.8, start = 0 } = {}) {
  const l = cr(pts, false, 10);
  const d = [0];
  for (let i = 1; i < l.length; i++) d.push(d[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const n = Math.max(2, Math.round(d.at(-1) / (r * 1.36)));
  const spot = (t) => {
    let i = 1;
    while (i < d.length - 1 && d[i] < t) i++;
    const u = clamp((t - d[i - 1]) / (d[i] - d[i - 1] || 1), 0, 1);
    return [lerp(l[i - 1][0], l[i][0], u), lerp(l[i - 1][1], l[i][1], u), Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0])];
  };
  const all = Array.from({ length: n }, (_, k) => [...spot((d.at(-1) * (k + 0.5)) / n), (k + start) % 2]);
  for (const flat of [1, 0]) for (const [x, y, a, f] of all) {
    if (f !== flat) continue;
    const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    if (f) bar(P, [q(-r * 0.72, 0), q(0, 0), q(r * 0.72, 0)], r * 0.44, { C, n: 2, lw });
    else {
      const ring = Array.from({ length: 17 }, (_, i) => {
        const t = (i / 16) * TAU + 0.4;
        return q(Math.cos(t) * r * 0.82 + Math.sign(Math.cos(t)) * r * 0.1, Math.sin(t) * r * 0.5);
      });
      P.stroke(ring, INK, r * 0.34 + lw * 2);
      P.stroke(ring, C[2], r * 0.34);
      P.stroke(ring.map(([px, py]) => [px - r * 0.06, py - r * 0.07]), rgba(C[0], 0.75), r * 0.1);
    }
  }
}
// Courses of brick filling a shape, some lighter, some burnt.
export function bricks(P, clip, [x0, y0, x1, y1], { C = BRICK, w = 22, h = 10, seed = 1, worn = 0.2 } = {}) {
  P.detail(rect(x0, y0, x1 - x0, y1 - y0), C[3], { clip });
  for (let r = 0, y = y0; y < y1; y += h, r++) {
    for (let x = x0 - (r % 2) * w * 0.5 - 3; x < x1; x += w) {
      const k = hash(seed + r * 7.1 + Math.round(x) * 0.37);
      const c = k < 0.16 ? mixHex(C[2], C[3], 0.45) : k > 0.8 ? mixHex(C[1], C[0], 0.4) : mixHex(C[1], C[2], k);
      P.detail(soft(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 2.2), c, { clip });
      P.stroke([[x + 3, y + 2], [x + w - 4, y + 2]], rgba(C[0], 0.5), 1, { clip });
      if (k < worn) P.detail(ell(x + w * 0.7, y + h * 0.6, 3, 2), rgba(C[4], 0.25), { clip });
    }
  }
}

// ---------- letters bent out of hot bar ----------
// Each letter: [width, strokes], each stroke a run of points 0..width across and -1..0 down.
const G = {
  A: [0.74, [[0, 0], [0.37, -1], [0.74, 0]], [[0.14, -0.34], [0.6, -0.34]]],
  B: [0.62, [[0.06, 0], [0.06, -1]], [[0.06, -1], [0.44, -0.98], [0.54, -0.78], [0.42, -0.56], [0.08, -0.54]], [[0.3, -0.54], [0.54, -0.46], [0.6, -0.24], [0.46, -0.02], [0.06, 0]]],
  C: [0.64, [[0.62, -0.84], [0.4, -1], [0.14, -0.86], [0.04, -0.5], [0.14, -0.14], [0.4, 0], [0.62, -0.16]]],
  D: [0.68, [[0.06, 0], [0.06, -1]], [[0.06, -1], [0.4, -0.96], [0.62, -0.7], [0.62, -0.3], [0.4, -0.04], [0.06, 0]]],
  E: [0.54, [[0.52, -1], [0.06, -1], [0.06, 0], [0.54, 0]], [[0.06, -0.52], [0.42, -0.52]]],
  F: [0.52, [[0.52, -1], [0.06, -1], [0.06, 0]], [[0.06, -0.5], [0.42, -0.5]]],
  G: [0.68, [[0.62, -0.84], [0.4, -1], [0.14, -0.86], [0.04, -0.5], [0.14, -0.14], [0.4, 0], [0.64, -0.14], [0.64, -0.42], [0.4, -0.42]]],
  H: [0.66, [[0.06, 0], [0.06, -1]], [[0.6, 0], [0.6, -1]], [[0.06, -0.5], [0.6, -0.5]]],
  I: [0.16, [[0.08, 0], [0.08, -1]]],
  K: [0.62, [[0.06, 0], [0.06, -1]], [[0.58, -1], [0.1, -0.46]], [[0.24, -0.6], [0.6, 0]]],
  L: [0.52, [[0.06, -1], [0.06, 0], [0.54, 0]]],
  M: [0.86, [[0.04, 0], [0.1, -1], [0.43, -0.3], [0.76, -1], [0.82, 0]]],
  N: [0.68, [[0.06, 0], [0.06, -1], [0.62, 0], [0.62, -1]]],
  O: [0.74, [[0.37, -1], [0.1, -0.84], [0.03, -0.5], [0.1, -0.16], [0.37, 0], [0.64, -0.16], [0.71, -0.5], [0.64, -0.84], [0.37, -1]]],
  P: [0.58, [[0.06, 0], [0.06, -1]], [[0.06, -1], [0.42, -0.97], [0.56, -0.74], [0.42, -0.48], [0.06, -0.44]]],
  R: [0.62, [[0.06, 0], [0.06, -1]], [[0.06, -1], [0.42, -0.97], [0.54, -0.76], [0.42, -0.52], [0.06, -0.48]], [[0.28, -0.48], [0.62, 0]]],
  S: [0.58, [[0.54, -0.84], [0.34, -1], [0.08, -0.88], [0.08, -0.64], [0.3, -0.52], [0.52, -0.38], [0.52, -0.12], [0.28, 0], [0.04, -0.14]]],
  T: [0.6, [[0, -1], [0.6, -1]], [[0.3, -1], [0.3, 0]]],
  U: [0.66, [[0.06, -1], [0.06, -0.26], [0.2, -0.02], [0.46, -0.02], [0.6, -0.26], [0.6, -1]]],
  V: [0.68, [[0, -1], [0.34, 0], [0.68, -1]]],
  W: [0.96, [[0, -1], [0.22, 0], [0.48, -0.74], [0.74, 0], [0.96, -1]]],
  Y: [0.66, [[0, -1], [0.33, -0.46], [0.66, -1]], [[0.33, -0.46], [0.33, 0]]],
  "'": [0.14, [[0.08, -1], [0.04, -0.76]]],
  '!': [0.16, [[0.08, -1], [0.08, -0.32]], [[0.08, -0.06], [0.08, -0.02]]],
  '-': [0.4, [[0.04, -0.5], [0.36, -0.5]]],
};
const ROUND = new Set(['B', 'C', 'D', 'G', 'O', 'P', 'R', 'S', 'U']);
const GAP = 0.2;
const wide = (c) => (c === ' ' ? 0.36 : G[c]?.[0] ?? 0.5);
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + wide(c) + GAP, 0) - GAP) * size;
// `mode` 'hot' glowing bar on a dark plate; 'cut' struck into cold metal with a punch; 'iron' cold bar on a pale ground.
export function forged(P, word, cx, y, size, { mode = 'hot', fat = 0.17, clip = null, seed = 1, a = 0, gap = 0 } = {}) {
  const o = clip ? { clip } : {};
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  let px = -(wordWide(word, size) + gap * (word.length - 1)) / 2;
  const list = [];
  [...word].forEach((ch, i) => {
    const jig = (hash(seed + i * 2.7) - 0.5) * size * 0.05;
    for (const st of (G[ch] ?? [0]).slice(1)) {
      let l = st;
      if (ROUND.has(ch) && st.length > 3) l = cr(st, false, 5);
      list.push(l.map(([x, yy]) => {
        const [u, v] = [px + x * size, yy * size + jig];
        return [cx + u * ca - v * sa, y + u * sa + v * ca];
      }));
    }
    px += (wide(ch) + GAP) * size + gap;
  });
  const w = size * fat;
  // a bar's cut ends are splayed a little, as a hammered end is
  const feet = (l, k) => {
    const ends = [];
    for (const [p, q] of [[l[0], l[1]], [l.at(-1), l.at(-2)]]) {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
      const [dx, dy] = [(p[0] - q[0]) / d, (p[1] - q[1]) / d];
      ends.push([[p[0] - dy * k - dx * w * 0.1, p[1] + dx * k - dy * w * 0.1], [p[0] + dy * k - dx * w * 0.1, p[1] - dx * k - dy * w * 0.1]]);
    }
    return ends;
  };
  if (mode === 'cut') {
    for (const l of list) { P.stroke(l.map(([x, yy]) => [x + w * 0.26, yy + w * 0.34]), rgba(IRON[0], 0.75), w, o); for (const e of feet(l, w * 0.6)) P.stroke(e.map(([x, yy]) => [x + w * 0.26, yy + w * 0.34]), rgba(IRON[0], 0.75), w * 0.7, o); }
    for (const l of list) { P.stroke(l, '#1e1c3c', w, o); for (const e of feet(l, w * 0.6)) P.stroke(e, '#1e1c3c', w * 0.7, o); }
    return;
  }
  const C = mode === 'hot' ? ['#4c1430', HOT[4], HOT[3], HOT[2], HOT[0]] : [INK, IRON[3], IRON[3], IRON[2], IRON[0]];
  if (mode === 'hot') for (const l of list) P.stroke(l, rgba(HOT[3], 0.2), w * 3, o);
  for (const l of list) { P.stroke(l, C[0], w + Math.max(2, size * 0.14), o); for (const e of feet(l, w * 0.62)) P.stroke(e, C[0], w * 0.6 + Math.max(2, size * 0.14), o); }
  for (const l of list) { P.stroke(l, C[2], w, o); for (const e of feet(l, w * 0.62)) P.stroke(e, C[1], w * 0.6, o); }
  for (const l of list) P.stroke(l.map(([x, yy]) => [x - w * 0.1, yy - w * 0.12]), C[3], w * 0.56, o);
  for (const l of list) P.stroke(l.map(([x, yy]) => [x - w * 0.16, yy - w * 0.2]), rgba(C[4], mode === 'hot' ? 1 : 0.8), w * 0.22, o);
}
// A dark plate with a word on it, hung by whatever the caller draws. Centre (cx, cy).
export function nameplate(P, word, cx, cy, size, { pad = 9, seed = 1, h = null, mode = 'hot', C = IRON, skew = 0 } = {}) {
  const w = wordWide(word, size) + pad * 2 + size * 0.5;
  const H = h ?? size + pad * 1.5;
  const [x, y] = [cx - w / 2, cy - H / 2];
  const j = (k) => (hash(seed * 2.3 + k) - 0.5) * 2;
  const b = plate(P, [[x + j(1), y + j(2) + skew], [x + w + j(3), y + j(4) - skew], [x + w + j(5), y + H + j(6) - skew], [x + j(7), y + H + j(8) + skew]], { r: 5, fill: lin(0, y, 0, y + H, [[0, mixHex(C[4], C[3], 0.5)], [0.5, C[4]], [1, C[5] ?? INK]]), w: 2, lw: 2.4, dents: 3, seed });
  for (const s of [-1, 1]) rivet(P, cx + s * (w / 2 - 5.5), cy - s * skew * 0.8, 2.2);
  forged(P, word, cx, cy + size * 0.5, size, { mode, clip: b, seed, a: -Math.atan2(skew * 2, w) });
  return b;
}
// a dark round-shouldered pole of oak
export function pole(P, x0, y0, x1, y1, w, C = OAK, lw = 2) {
  return bar(P, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], w, { C: [...C, INK], n: 2, lw, lc: INK });
}
// Soft flame shapes drawn live. (x, y) the middle of its foot.
export function fire(ctx, x, y, w, h, time, { k = 1, seed = 0, lean = 0, C = [HOT[4], HOT[3], HOT[2], HOT[0]] } = {}) {
  if (k <= 0.02) return;
  const n = Math.max(3, Math.round(w / 15));
  C.forEach((c, r) => {
    const s = [1, 0.82, 0.58, 0.3][r];
    ctx.fillStyle = c;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const beat = 0.72 + 0.28 * Math.sin(time * (3.1 + hash(i + seed) * 1.6) + i * 2.3 + seed);
      const fh = h * k * s * beat * (0.5 + 0.5 * Math.sin(Math.PI * u));
      const fw = (w / n) * (0.56 + 0.3 * s);
      const fx = x + (u - 0.5) * w * (0.94 - r * 0.07);
      const sw = Math.sin(time * 2.6 + i * 1.7 + seed) * fw * 0.36 + lean * fh * 0.6;
      ctx.beginPath();
      ctx.moveTo(fx - fw, y + 1);
      ctx.bezierCurveTo(fx - fw * 1.1, y - fh * 0.42, fx - fw * 0.1 + sw * 0.4, y - fh * 0.5, fx + sw, y - fh);
      ctx.bezierCurveTo(fx + fw * 0.4 + sw * 0.5, y - fh * 0.62, fx + fw * 1.15, y - fh * 0.4, fx + fw, y + 1);
      ctx.fill();
    }
  });
}
// coals in a heap, glowing in turn. Painted once; the glow over it is live.
export function coals(P, x0, x1, y, h, { seed = 1, clip = null } = {}) {
  const o = clip ? { clip } : {};
  const n = Math.round((x1 - x0) / 7);
  for (let r = 0; r < 3; r++) for (let k = 0; k <= n; k++) {
    const u = k / n;
    const x = lerp(x0, x1, u) + 4 * hash(seed + k + r * 9);
    const yy = y - h * Math.sin(Math.PI * clamp(u, 0.06, 0.94)) * (1 - r * 0.36) + 2;
    const q = 4 + 3 * hash(seed + k * 3 + r);
    P.add(ell(x, yy, q, q * 0.8, hash(k) * 2), [HOT[5], HOT[4], '#4a2444', HOT[3]][Math.floor(hash(seed + k * 5 + r * 3) * 4)], true, { lw: 1.4, lc: '#3a1434', ...o });
    P.stroke([[x - q * 0.4, yy - q * 0.4], [x + q * 0.3, yy - q * 0.5]], HOT[2], 1.2, o);
  }
}
