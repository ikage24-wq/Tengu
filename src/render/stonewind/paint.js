// Windy Canyon's own paints. The rock is wind gone hard: beds of cream, apricot, coral and rose that never lie flat but
// stream, bunch together and curl, with plum in the folds and a pale crust where the sun and your feet are. Everything
// people put there is bright striped cloth, string and painted deal, and the words on it lean, as if it still blew.
import { TAU, OWN, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, piece as anyPiece } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow, cord } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';

export { hash, rect, soft, smooth, both, at, stand, glow, cord };
// Each thing's outline is its own colour, deeper (bossart/kit.js OWN); INK is for what's written or sewn, never an outline.
export const piece = (key, box, build, o = {}) => anyPiece(key, box, build, { out: OWN, lw: 2, ...o });
export const INK = '#84507c';
export const ROPE = ['#fffaf0', '#f6e0bc', '#dcb490', '#b48878', '#b48484'];
export const SIGN = '#8c4470'; // words painted dark
export const EDGE = '#a86c84'; // round what's drawn live
export const ST = { crust: '#fffbf0', cream: '#fff1dc', apricot: '#ffdcb2', peach: '#ffc6a0', coral: '#fda88a', rose: '#f28c90', plum: '#cc7aa0', deep: '#94588c' };
// the beds, top to bottom of any body of rock: [colour, how thick]
export const BEDS = [
  [ST.peach, 1.3], [ST.cream, 0.3], [ST.coral, 1.4], [ST.apricot, 0.8], [ST.rose, 0.9], [ST.peach, 0.5], [ST.coral, 1.2], [ST.cream, 0.26], [ST.peach, 1.1], [ST.rose, 1.2],
  [ST.apricot, 0.6], [ST.coral, 1.1], [ST.plum, 0.4], [ST.peach, 1], [ST.cream, 0.28], [ST.rose, 1.1], [ST.coral, 0.9],
];
export const SOCK = ['#fffdf6', '#ff9078', '#ea6464', '#a84868'];
// painted deal: [light, body, shade, deep, what's written on it]
export const WOOD = ['#fff4da', '#f2d0a2', '#d4a478', '#a47668', '#84546c'];
export const TEAL = ['#ecfff8', '#a4ecdc', '#60c8c4', '#3c98a4', '#34748c'];
export const BLUE = ['#f2faff', '#b4dcfc', '#7cb4ee', '#5484cc', '#4866a4'];
export const GOLD = ['#fffce0', '#ffe894', '#fac45c', '#d8904c', '#a0664c'];
export const GREEN = ['#f0ffd8', '#bce8a4', '#7ccc9c', '#4ca090', '#3c7c80'];
export const CLOUD = ['#ffffff', '#fbf6ff', '#e0dcf8', '#b8b8e8', '#9494cc'];

// ---------- stone ----------
// The line a bed runs along, `f` of the way from the outer edge to the inner. Inside the rock it never turns a corner: where
// an edge does, the beds behind it come round easily.
const lie = (O, I, f, wob = null) => {
  let l = O.map(([x, y], i) => {
    const u = i / (O.length - 1);
    const g = clamp(f + (wob ? wob(u, f) : 0), -0.02, 1.02);
    return [lerp(x, I[i][0], g), lerp(y, I[i][1], g)];
  });
  const passes = Math.round(14 * clamp(4 * f * (1 - f), 0, 1));
  for (let k = 0; k < passes; k++) l = l.map((q, i) => (i && i < l.length - 1 ? [(l[i - 1][0] + 2 * q[0] + l[i + 1][0]) / 4, (l[i - 1][1] + 2 * q[1] + l[i + 1][1]) / 4] : q));
  return l;
};
// A body of rock between its outer line and its inner one (the same number of points each): every bed runs the whole way
// along between them, so where the body narrows they bunch, and where it curls they curl.
export function flow(P, O, I, { beds = BEDS, seed = 1, n = null, wob = 0.012, line = true, crust = 5, shade = 1, lw = 2.4, base = ST.coral, dark = '#d86c9c' } = {}) {
  const body = P.add(poly([...O, ...[...I].reverse()]), base, line, { lw });
  const list = Array.from({ length: n ?? beds.length }, (_, k) => beds[(k + Math.floor(seed * 3)) % beds.length]);
  const sum = list.reduce((s, b) => s + b[1], 0);
  const w = (u, f) => wob * Math.sin(u * 11 + f * 9 + seed * 2.3) + wob * 0.6 * Math.sin(u * 23 - f * 5 + seed);
  const thick = O.reduce((s, [x, y], i) => s + Math.hypot(x - I[i][0], y - I[i][1]), 0) / O.length; // (about how wide the whole of it is)
  let f = 0;
  list.forEach(([c, t], k) => {
    const g = f + t / sum;
    const [a, b] = [lie(O, I, f, w), lie(O, I, g + 0.004, w)];
    P.detail(poly([...a, ...b.reverse()]), c, { clip: body });
    // each bed has light on its upper lip and goes a little deeper under the next one
    const bed = (t / sum) * thick;
    if (bed > 5) {
      P.stroke(lie(O, I, lerp(f, g, 0.86), w), rgba(dark, 0.14), bed * 0.34, { clip: body, blur: Math.min(5, bed * 0.12) });
      if (k) P.stroke(lie(O, I, lerp(f, g, 0.1), w), rgba(ST.crust, 0.5), Math.min(3, bed * 0.12), { clip: body, blur: 0.5 });
      if (t > 0.9) P.stroke(lie(O, I, lerp(f, g, 0.5 + 0.1 * Math.sin(k * 2)), w), rgba(ST.crust, 0.2), 1.1, { clip: body });
    }
    f = g;
  });
  // the far side of it turns away from the sun, all of it together
  if (shade) for (const [q, al] of [[0.52, 0.16], [0.74, 0.2], [0.9, 0.22]]) P.detail(poly([...lie(O, I, q, w), ...[...I].reverse()]), rgba(dark, al * shade), { clip: body, blur: Math.min(16, thick * 0.07) });
  if (crust) {
    P.stroke(O, rgba(ST.crust, 0.5), crust * 6, { clip: body, blur: crust * 1.1 });
    P.stroke(O, ST.crust, crust * 1.7, { clip: body });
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
    flow(P, O, I, { seed: -y * 0.037, n: 8, crust: 2, wob: 0.02, lw: 2.2 });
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
    const out = 0.6 + 0.007 * r;
    const gap = Math.abs(tilt[k] - tilt[k + 1]) * r * flat(b) * 0.28;
    const lo = arc(a, tilt[k], out).map(([x, y]) => [x, y + 1 + gap]);
    const hi = arc(b, tilt[k + 1], 0);
    if (below) P.stroke(lo.map(([x, y]) => [x + 1, y + 3]), rgba('#c05c94', 0.34), 7, { clip: below, blur: 2 });
    const body = P.add(poly([...lo, ...[...hi].reverse()]), lin(m - r, 0, m + r, 0, [[0, mixHex(c, ST.rose, 0.24)], [light, mixHex(c, ST.crust, 0.5)], [0.56, c], [0.82, mixHex(c, ST.plum, 0.5)], [1, mixHex(c, '#b072a8', 0.62)]]), line, { lw: 2.4 });
    // the grain streams along it and runs together at the thin end
    for (const q of [0.12, 0.6]) P.stroke(lo.map(([x, y], i) => [lerp(hi[i][0], x, q), lerp(hi[i][1], y, q)]), rgba(ST.crust, q < 0.3 ? 0.55 : 0.22), q < 0.3 ? 1.8 : 1.1, { clip: body, blur: 0.3 });
    // here and there a long pale lick of it, laid across the turn
    if (k % 4 === 2 && r > 40) {
      const [u0, u1] = [0.08 + 0.3 * hash(seed + k), 0.62 + 0.3 * hash(seed + k * 3)];
      const l = lo.map(([x, y], i) => [lerp(x, hi[i][0], 0.2 + 0.5 * (i / 22)), lerp(y, hi[i][1], 0.2 + 0.5 * (i / 22))]).slice(Math.round(u0 * 22), Math.round(u1 * 22));
      P.detail(poly(ribbon(l, (u) => 5 * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), { n: 2 })), rgba(ST.crust, 0.6), { clip: body });
    }
    below = body;
  }
  const [r, m] = [half(-H), mid(-H)];
  // its rim: one smooth pale lip, the shade of it under
  P.stroke([[m - r + 6, -H + 7], [m + r - 6, -H + 7]], rgba('#c05c94', 0.3), 5, { blur: 2 });
  P.add(soft(m - r - 2, -H - 0.6, r * 2 + 4, 6, 3), lin(0, -H, 0, -H + 5, [[0, ST.crust], [1, ST.apricot]]), true, { lw: 2.2 });
}

// ---------- words the wind has got into ----------
// The canyon's own hand: every upright fills like a sail, every cross-stroke and loop runs on past its end and thins away
// downwind. The bones are render/nibletters.js; how they blow is here.
const wide = (c) => (BONES[c] ?? BONES['?'])[0];
const GAP = 0.12;
export const wordWide = (word, size) => [...word].reduce((s, c) => s + wide(c) + GAP, -GAP) * size;
// `bow(x)` lifts or drops each letter (a word on a sagging cloth), x measured from the middle of the word.
export function gust(P, word, cx, y, size, c, { seed = 1, fat = 0.2, lean = 0.2, tail = 0.16, edge = null, clip = null, bow = null, streaks = true, hi = null } = {}) {
  const o = clip ? { clip } : {};
  let px = cx - wordWide(word, size) / 2;
  const list = [];
  const n = word.length;
  [...word].forEach((ch, i) => {
    const [w, ...strokes] = BONES[ch] ?? BONES['?'];
    const dy = (hash(seed + i * 3.7) - 0.5) * size * 0.05 + (bow ? bow(px - cx + (w * size) / 2) : 0);
    const q = (x, yy) => [px + (x - yy * lean) * size, y + yy * size + dy];
    for (const [kind, ...pts] of strokes) {
      if (kind === '.') {
        list.push({ dot: q(...pts[0]) });
        continue;
      }
      if (kind === 'o') {
        // (a loop: round once, and its end laps over the start and flies off)
        const loop = [...pts.slice(5), ...pts.slice(0, 5), pts[5], [pts[5][0] + 0.13, pts[5][1] + 0.02 - 0.12]];
        list.push({ line: loop.map(([x, yy]) => q(x, yy)), w: (u) => 0.74 + 0.34 * Math.sin(u * 6.3 + 0.6) * (u < 0.9 ? 1 : 0.6) - (u > 0.86 ? (u - 0.86) * 3.4 : 0) });
        continue;
      }
      if (kind === 'c') {
        list.push({ line: pts.map(([x, yy]) => q(x, yy)), w: (u) => 1.04 - 0.5 * u ** 2.4 });
        continue;
      }
      let [a, b] = pts;
      const level = Math.abs(a[1] - b[1]) < 0.12;
      if (level) {
        if (a[0] > b[0]) [a, b] = [b, a];
        const run = tail * (0.5 + hash(seed + list.length)) * (i === n - 1 ? 1.4 : 0.7);
        list.push({ line: [q(a[0] - 0.02, a[1] + 0.02), q(lerp(a[0], b[0], 0.5), a[1] - 0.035), q(b[0], b[1] - 0.01), q(b[0] + run, b[1] - 0.07)], w: (u) => 0.94 - 0.66 * u ** 1.8 });
      } else {
        // (an upright: filled like a sail, broad at the belly)
        const belly = 0.05 * (Math.abs(a[0] - b[0]) < 0.1 ? 1 : 0.5);
        list.push({ line: [q(...a), q(lerp(a[0], b[0], 0.45) + belly, lerp(a[1], b[1], 0.45)), q(...b)], w: (u) => 0.82 + 0.3 * Math.sin(Math.PI * clamp(u * 1.1, 0, 1)) });
      }
    }
    px += (w + GAP) * size;
  });
  const W = size * fat;
  const shape = (l, g) => (l.dot ? ell(l.dot[0], l.dot[1], W * 0.62 + g / 2, W * 0.62 + g / 2) : poly(ribbon(l.line, (u) => W * Math.max(0.16, l.w(u)) + g, { n: 8 })));
  if (edge) for (const l of list) P.detail(shape(l, Math.max(1.8, size * 0.17)), edge, o);
  if (streaks) {
    // two breaths of it, coming in from the left
    const x0 = cx - wordWide(word, size) / 2;
    const at0 = bow ? bow(x0 - cx) : 0;
    for (const [yy, l, r] of [[-0.74, 0.95, 0.17], [-0.3, 0.62, 0.13]]) {
      const [ex, ey] = [x0 - size * 0.24 - yy * lean * size, y + yy * size + at0];
      const curl = Array.from({ length: 9 }, (_, i) => [ex - size * r + Math.sin(i * 0.62) * size * r * (1 - i * 0.07), ey + size * r - Math.cos(i * 0.62) * size * r * (1 - i * 0.07)]);
      P.detail(poly(ribbon([[ex - size * l, ey + 0.6], [ex - size * (l * 0.5 + r * 0.5), ey - 0.5], ...curl], (u) => W * 0.46 * Math.sin(Math.PI * clamp(0.04 + u * 0.92, 0, 1)) ** 0.7, { n: 4 })), c, o);
    }
  }
  for (const l of list) P.detail(shape(l, 0), c, o);
  if (hi) for (const l of list) if (l.line) P.stroke(l.line.map(([x, yy]) => [x - W * 0.12, yy - W * 0.16]), hi, W * 0.2, o);
}
// A painted board: deal planks in one colour, its corners worn, two nails. Returns its path.
export function board(P, x, y, w, h, C, { lw = 2, seed = 1, skew = 0.04, planks = 2 } = {}) {
  const j = (k) => (hash(seed * 3.1 + k) - 0.5) * 2;
  // (its ends are cut like a pennant's: a soft dip at the left, a swell at the right)
  const b = P.add(poly(cr([[x + 2 + j(1), y + j(2)], [x + w * 0.3, y - h * skew * 0.6], [x + w * 0.7, y - h * skew], [x + w - 2 + j(3), y - h * skew + j(4)], [x + w + 1.6, y + h * 0.5], [x + w - 2 + j(6), y + h + j(7)], [x + w * 0.7, y + h + 0.4], [x + w * 0.3, y + h + 0.6], [x + 2 + j(8), y + h + j(9)], [x - 0.6, y + h * 0.5]], true, 6)), lin(0, y, 0, y + h, [[0, mixHex(C[1], C[0], 0.6)], [0.5, C[1]], [1, mixHex(C[1], C[2], 0.62)]]), true, { lw });
  P.stroke([[x + 4, y + 2.2], [x + w / 2, y - h * skew + 2.2], [x + w - 4, y - h * skew + 2.4]], rgba('#ffffff', 0.7), 1.8, { clip: b, blur: 0.5 });
  for (let k = 1; k < planks; k++) {
    const l = [[x - 2, y + (h * k) / planks + 0.6], [x + w / 2, y + (h * k) / planks - 0.6], [x + w + 2, y + (h * k) / planks]];
    P.stroke(l, rgba(C[3], 0.3), 1.1, { clip: b });
    P.stroke(l.map(([a, c]) => [a, c + 1.2]), rgba(C[0], 0.55), 1, { clip: b });
  }
  for (let k = 0; k < Math.round(w / 34); k++) {
    const [gx, gy] = [x + w * hash(seed + k * 1.7), y + h * (0.12 + 0.76 * hash(seed + k * 2.9))];
    P.detail(poly(ribbon([[gx, gy], [gx + 7, gy - 0.8], [gx + 16 + 8 * hash(seed + k), gy]], (u) => 1.6 * Math.sin(Math.PI * u), { n: 4 })), rgba(k % 2 ? C[0] : C[2], 0.5), { clip: b });
  }
  return b;
}
// A round pole from (x0, y0) to (x1, y1)
export function pole(P, x0, y0, x1, y1, w, C = WOOD, { lw = 1.8, wrap = null } = {}) {
  const l = [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]];
  const b = P.add(poly(ribbon(l, () => w, { n: 2 })), C[1], true, { lw });
  P.stroke(l.map(([x, y]) => [x + w * 0.3, y]), rgba(C[2], 0.8), w * 0.5, { clip: b, blur: w * 0.1 });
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
export { TAU, OWN, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp };
