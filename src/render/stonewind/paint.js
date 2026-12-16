// Windy Canyon's own paints. The rock is wind gone hard: beds of cream, apricot, coral and rose that never lie flat but
// stream, bunch together and curl, with plum in the folds and a pale crust where the sun and your feet are. Everything
// people put there is bright striped cloth, string and painted deal, and the words on it lean, as if it still blew.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, piece } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow, cord } from '../harbor/paint.js';
import { LETTERS } from '../canopydoor/carve.js';

export { hash, rect, soft, smooth, both, at, stand, glow, cord };
export const INK = '#3b1d44';
export const ST = { crust: '#fffaea', cream: '#fff0d4', apricot: '#ffd3a0', peach: '#ffb88a', coral: '#f6946f', rose: '#df6f74', plum: '#a8527e', deep: '#653161' };
// the beds, top to bottom of any body of rock: [colour, how thick]
export const BEDS = [
  [ST.peach, 1], [ST.cream, 0.36], [ST.coral, 1.1], [ST.apricot, 0.7], [ST.rose, 0.9], [ST.cream, 0.22], [ST.coral, 1.2], [ST.peach, 0.6], [ST.cream, 0.4], [ST.rose, 1.1],
  [ST.apricot, 0.55], [ST.coral, 0.9], [ST.plum, 0.42], [ST.peach, 1], [ST.cream, 0.3], [ST.rose, 1.2], [ST.coral, 0.8],
];
export const SOCK = ['#fffdf4', '#ff7a5c', '#d8483f', '#7a2440'];
// painted deal: [light, body, shade, deep, ink]
export const WOOD = ['#fff0d0', '#eac490', '#c08c60', '#80524a', '#3f2338'];
export const TEAL = ['#e4fff4', '#8ce4d4', '#3cb0b4', '#1f7486', '#17384e'];
export const BLUE = ['#eef8ff', '#a4d4fa', '#5c9ce4', '#3464b0', '#22315e'];
export const GOLD = ['#fffbd8', '#ffe07a', '#f4ac3c', '#b8682c', '#573034'];
export const GREEN = ['#e8ffd0', '#a4dc98', '#5cb48a', '#2c7c74', '#1c4450'];
export const CLOUD = ['#ffffff', '#f4f4ff', '#ccd4f2', '#9aa4d4', '#6c6aa6'];

// ---------- stone ----------
const lie = (O, I, f, wob = null) => O.map(([x, y], i) => {
  const u = i / (O.length - 1);
  const g = clamp(f + (wob ? wob(u, f) : 0), -0.02, 1.02);
  return [lerp(x, I[i][0], g), lerp(y, I[i][1], g)];
});
// A body of rock between its outer line and its inner one (the same number of points each): every bed runs the whole way
// along between them, so where the body narrows they bunch, and where it curls they curl.
export function flow(P, O, I, { beds = BEDS, seed = 1, n = null, wob = 0.012, line = true, crust = 5, shade = 1, lw = 2.5, base = ST.coral } = {}) {
  const body = P.add(poly([...O, ...[...I].reverse()]), base, line, { lw, lc: INK });
  const list = Array.from({ length: n ?? beds.length }, (_, k) => beds[(k + Math.floor(seed * 3)) % beds.length]);
  const sum = list.reduce((s, b) => s + b[1], 0);
  const w = (u, f) => wob * Math.sin(u * 11 + f * 9 + seed * 2.3) + wob * 0.6 * Math.sin(u * 23 - f * 5 + seed);
  let f = 0;
  list.forEach(([c, t], k) => {
    const g = f + t / sum;
    const [a, b] = [lie(O, I, f, w), lie(O, I, g + 0.004, w)];
    P.detail(poly([...a, ...b.reverse()]), c, { clip: body });
    // the fine grain inside a bed, and the dark joint over it with light under
    if (t > 0.5) for (const q of [0.34, 0.66]) P.stroke(lie(O, I, lerp(f, g, q + 0.08 * Math.sin(k)), w), rgba(k % 2 ? ST.crust : ST.deep, k % 2 ? 0.3 : 0.1), 0.9, { clip: body });
    if (k) P.stroke(a, rgba(ST.deep, 0.34), 1.1, { clip: body });
    f = g;
  });
  if (shade) for (const [q, al] of [[0.56, 0.1], [0.7, 0.13], [0.83, 0.17], [0.93, 0.2]]) P.detail(poly([...lie(O, I, q, w), ...[...I].reverse()]), rgba(ST.deep, al * shade), { clip: body });
  if (crust) {
    P.stroke(O, ST.crust, crust * 2, { clip: body });
    P.stroke(lie(O, I, 0, null).map(([x, y]) => [x, y + crust]), rgba(ST.plum, 0.4), 1.1, { clip: body });
  }
  return body;
}
export { lie };
// The same number of points along two halves: a run of control points, then a curl (its outer and inner lines).
export const sample = (pts, n) => {
  const c = cr(pts, false, 14);
  const d = [0];
  for (let i = 1; i < c.length; i++) d.push(d[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const out = [];
  for (let k = 0, i = 1; k < n; k++) {
    const t = (d.at(-1) * k) / (n - 1);
    while (i < d.length - 1 && d[i] < t) i++;
    const u = clamp((t - d[i - 1]) / (d[i] - d[i - 1] || 1), 0, 1);
    out.push([lerp(c[i - 1][0], c[i][0], u), lerp(c[i - 1][1], c[i][1], u)]);
  }
  return out;
};
// A curl from the top of a circle round and in: `dir` 1 to the right, -1 to the left. Returns [outer, inner].
export function curl(cx, cy, r, { dir = 1, turns = 1.5, w0 = r * 0.42, gap = r * 0.2, n = 70 } = {}) {
  const [O, I] = [[], []];
  for (let k = 1; k <= n; k++) {
    const u = k / n;
    const a = -Math.PI / 2 + dir * u * turns * TAU;
    const w = w0 * (1 - u) ** 0.8;
    const ro = Math.max(1.5, r - (w0 + gap) * u * turns * (1 - 0.22 * u));
    O.push([cx + Math.cos(a) * ro, cy + Math.sin(a) * ro]);
    I.push([cx + Math.cos(a) * Math.max(0.5, ro - w), cy + Math.sin(a) * Math.max(0.5, ro - w)]);
  }
  return [O, I];
}

// Wind going round and round, gone hard. `prof`: [[y, half width], …] from the foot (y = 0) up (y < 0). Each turn is a wrap
// that comes round thick on one side and runs out thin on the other, the next one lying over its end; `whips` [[y, side, r],
// …] are gusts that got away from it: a curl of stone standing off its side.
export function funnel(P, prof, { seed = 1, step = [9, 26], sway = 5, sag = 0.17, slant = 0.16, line = true, light = 0.28, whips = [] } = {}) {
  const H = -prof.at(-1)[0];
  const half = (y) => {
    const i = Math.max(1, prof.findIndex(([q]) => q <= y));
    const [a, b] = [prof[i - 1], prof[i] ?? prof.at(-1)];
    const u = clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    return lerp(a[1], b[1], u * u * (3 - 2 * u) * 0.4 + u * 0.6);
  };
  const mid = (y) => sway * Math.sin((-y / H) * 6.4 + seed) * Math.min(1, (-y / H) * 4) * clamp((H + y) / 90, 0, 1);
  const flat = (y) => clamp((H + y) / 34, 0, 1); // the last turn lies level, to be walked on
  const arc = (y, tilt, g = 0) => {
    const [r, m] = [half(y) + g, mid(y)];
    return Array.from({ length: 23 }, (_, i) => {
      const a = ((i / 22) * 2 - 1) * Math.PI * 0.5;
      return [m + Math.sin(a) * r, Math.max(-H, y + (Math.cos(a) * r * sag + Math.sin(a) * r * tilt) * flat(y))];
    });
  };
  for (const [y, side, r, turns = 1.3] of whips) {
    const [m, h] = [mid(y), half(y)];
    const [cO, cI] = curl(m + side * (h + r * 0.72), y - r * 0.1, r, { dir: side, turns, w0: r * 0.56, gap: r * 0.22, n: 40 });
    const O = [...sample([[m + side * h * 0.1, y + r * 0.5], [m + side * h * 0.6, y - r * 0.5], [m + side * (h + r * 0.2), y - r * 1.04], [m + side * (h + r * 0.72), y - r * 1.1]], 24), ...cO];
    const I = [...sample([[m + side * h * 0.1, y + r * 1.3], [m + side * h * 0.7, y + r * 0.74], [m + side * (h + r * 0.04), y - r * 0.1], [m + side * (h + r * 0.72), y - r * 0.54]], 24), ...cI];
    flow(P, O, I, { seed: -y * 0.037, n: 8, crust: 2.4, wob: 0.02, lw: 2.3 });
  }
  const ys = [0];
  while (ys.at(-1) > -H + 8) ys.push(Math.max(-H, ys.at(-1) - lerp(step[0], step[1], (-ys.at(-1) / H) ** 0.8) * (0.7 + 0.6 * hash(seed + ys.length))));
  // every seam between two turns has its own tilt, so a turn is a wedge, not a hoop
  const tilt = ys.map((_, k) => slant * (0.5 + 1 * hash(seed * 1.7 + k * 2.3)));
  let below = null;
  for (let k = 0; k < ys.length - 1; k++) {
    const [a, b] = [ys[k], ys[k + 1]];
    const [r, m] = [half((a + b) / 2), mid((a + b) / 2)];
    const c = BEDS[(k * 5 + Math.floor(seed * 4)) % BEDS.length][0];
    const out = 1.5 + 0.018 * r;
    const gap = Math.abs(tilt[k] - tilt[k + 1]) * r * flat(b) * 0.28;
    const lo = arc(a, tilt[k], out).map(([x, y]) => [x, y + 1 + gap]);
    const hi = arc(b, tilt[k + 1], 0);
    if (below) P.stroke(lo.map(([x, y]) => [x + 2, y + 3.6]), rgba(ST.deep, 0.3), 6, { clip: below });
    const body = P.add(poly([...lo, ...[...hi].reverse()]), lin(m - r, 0, m + r, 0, [[0, mixHex(c, ST.plum, 0.2)], [light, mixHex(c, ST.crust, 0.42)], [0.58, c], [0.82, mixHex(c, ST.plum, 0.42)], [1, mixHex(c, ST.deep, 0.5)]]), line, { lw: 2.5, lc: INK });
    // the grain streams along it and runs together at the thin end
    for (const q of [0.22, 0.45, 0.7]) P.stroke(lo.map(([x, y], i) => [lerp(x, hi[i][0], q), lerp(y, hi[i][1], q)]), rgba(q === 0.45 ? ST.deep : ST.crust, q === 0.45 ? 0.16 : 0.4), 1, { clip: body });
    P.stroke(lo, rgba(ST.deep, 0.5), 1.1, { clip: body });
    // here and there a long pale lick of it, laid across the turn
    if (k % 4 === 2 && r > 40) {
      const [u0, u1] = [0.08 + 0.3 * hash(seed + k), 0.62 + 0.3 * hash(seed + k * 3)];
      const l = lo.map(([x, y], i) => [lerp(x, hi[i][0], 0.2 + 0.5 * (i / 22)), lerp(y, hi[i][1], 0.2 + 0.5 * (i / 22))]).slice(Math.round(u0 * 22), Math.round(u1 * 22));
      P.detail(poly(ribbon(l, (u) => 5 * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), { n: 2 })), rgba(ST.crust, 0.6), { clip: body });
    }
    below = body;
  }
  const [r, m] = [half(-H), mid(-H)];
  P.stroke([[m - r, -H + 1.6], [m + r, -H + 1.6]], INK, 7.6);
  P.stroke([[m - r, -H + 1.8], [m + r, -H + 1.8]], ST.crust, 4.6);
  P.stroke([[m - r + 4, -H + 3.4], [m + r - 4, -H + 3.4]], rgba(ST.coral, 0.6), 1.2);
}

// ---------- words that lean ----------
const wide = (c) => (c === ' ' ? 0.42 : c === "'" || c === '!' ? 0.2 : LETTERS[c]?.[0] ?? 0.5);
export const wordWide = (word, size) => [...word].reduce((s, c) => s + wide(c) + 0.17, -0.17) * size;
// Letters as a gust would paint them: leaning over, every cross-stroke carried on past where it should stop.
// `bow(x)` lifts or drops each letter (a word on a sagging cloth), x measured from the middle of the word.
export function gust(P, word, cx, y, size, c, { seed = 1, fat = 0.17, lean = 0.2, tail = 0.22, edge = null, clip = null, bow = null, streaks = true, hi = null } = {}) {
  const o = clip ? { clip } : {};
  let px = cx - wordWide(word, size) / 2;
  const list = [];
  [...word].forEach((ch, i) => {
    const dy = (hash(seed + i * 3.7) - 0.5) * size * 0.07 + (bow ? bow(px - cx + (wide(ch) * size) / 2) : 0);
    const S = ch === '!' ? [[0.1, -1, 0.1, -0.34], [0.1, -0.06, 0.1, 0]] : ch === "'" ? [[0.1, -1, 0.06, -0.76]] : LETTERS[ch]?.[1] ?? [];
    for (const [x0, y0, x1, y1] of S) {
      const q = (x, yy) => [px + (x - yy * lean) * size, y + yy * size + dy];
      let [a, b] = [[x0, y0], [x1, y1]];
      if (a[0] > b[0]) [a, b] = [b, a];
      const level = Math.abs(y1 - y0) < 0.12 && Math.abs(x1 - x0) > 0.2;
      if (level) b = [b[0] + tail * (0.5 + hash(seed + list.length)), b[1] - 0.05];
      const [A, B] = [q(...a), q(...b)];
      const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + (level ? -size * 0.04 : 0)];
      list.push([A, mid, B, level]);
    }
    px += (wide(ch) + 0.17) * size;
  });
  const w = size * fat;
  const shape = ([A, m, B, level], g) => poly(ribbon([A, m, B], (u) => (w + g) * (level ? 1.02 - 0.62 * u ** 2 : 0.96 + 0.1 * Math.sin(u * 3)), { n: 6 }));
  if (edge) for (const l of list) P.detail(shape(l, Math.max(1.8, size * 0.15)), edge, o);
  if (streaks) {
    const x0 = cx - wordWide(word, size) / 2;
    for (const [k, yy] of [[0, -0.78], [1, -0.42], [2, -0.1]]) P.detail(poly(ribbon([[x0 - size * (1.1 - 0.3 * k), y + yy * size + (bow ? bow(x0 - cx) : 0)], [x0 - size * 0.5, y + yy * size - 1 + (bow ? bow(x0 - cx) : 0)], [x0 - size * 0.2, y + yy * size + (bow ? bow(x0 - cx) : 0)]], (u) => w * 0.5 * Math.sin(Math.PI * (0.1 + 0.8 * u)), { n: 4 })), c, o);
  }
  for (const l of list) P.detail(shape(l, 0), c, o);
  if (hi) for (const [A, m, B] of list) P.stroke([[A[0] - w * 0.14, A[1] - w * 0.16], [m[0] - w * 0.14, m[1] - w * 0.16], [B[0] - w * 0.2, B[1] - w * 0.16]], hi, w * 0.2, o);
}
// A painted board: deal planks in one colour, its corners worn, two nails. Returns its path.
export function board(P, x, y, w, h, C, { lw = 2, seed = 1, skew = 0.04, planks = 2 } = {}) {
  const j = (k) => (hash(seed * 3.1 + k) - 0.5) * 2.2;
  const b = P.add(smooth([[x + 1 + j(1), y + j(2)], [x + w / 2, y - h * skew], [x + w + j(3), y - h * skew + j(4)], [x + w + j(5) + 1, y + h / 2], [x + w + j(6), y + h + j(7)], [x + w / 2, y + h + 0.6], [x + j(8), y + h + j(9)], [x - 1, y + h / 2]].flatMap((p, i, a) => [p, [(p[0] * 3 + a[(i + 1) % a.length][0]) / 4, (p[1] * 3 + a[(i + 1) % a.length][1]) / 4]]), 3), lin(0, y, 0, y + h, [[0, mixHex(C[1], C[0], 0.5)], [0.5, C[1]], [1, mixHex(C[1], C[2], 0.7)]]), true, { lw, lc: C[4] });
  for (let k = 1; k < planks; k++) P.stroke([[x - 2, y + (h * k) / planks + 0.6], [x + w / 2, y + (h * k) / planks - 0.6], [x + w + 2, y + (h * k) / planks]], rgba(C[3], 0.45), 1, { clip: b });
  for (let k = 0; k < 5; k++) {
    const [gx, gy] = [x + w * hash(seed + k * 1.7), y + h * hash(seed + k * 2.9)];
    P.stroke([[gx, gy], [gx + 8 + 12 * hash(seed + k), gy - 0.6]], rgba(k % 2 ? C[0] : C[3], k % 2 ? 0.6 : 0.22), 1, { clip: b });
  }
  return b;
}
// A round pole from (x0, y0) to (x1, y1)
export function pole(P, x0, y0, x1, y1, w, C = WOOD, { lw = 1.8, wrap = null } = {}) {
  const l = [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]];
  const b = P.add(poly(ribbon(l, () => w, { n: 2 })), C[1], true, { lw, lc: C[4] });
  P.stroke(l.map(([x, y]) => [x + w * 0.24, y]), rgba(C[2], 0.9), w * 0.45, { clip: b });
  P.stroke(l.map(([x, y]) => [x - w * 0.24, y]), rgba(C[0], 0.9), w * 0.2, { clip: b });
  // a barber's stripe of sock cloth up it
  if (wrap) {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (w * 2.4));
    for (let k = 0; k < n; k++) {
      const q = (u) => [lerp(x0, x1, u), lerp(y0, y1, u)];
      const [a, c] = [q((k + 0.1) / n), q((k + 0.6) / n)];
      P.stroke([[a[0] - w, a[1] + w * 0.4], [c[0] + w, c[1] - w * 0.4]], wrap, w * 0.8, { clip: b });
    }
  }
  return b;
}
export { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, piece };
