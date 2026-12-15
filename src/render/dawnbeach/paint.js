// Dawnlight Beach's own paints: colours, fluff, driftwood, rock, shells, and words laid in shells (no font: the beach's
// own stuff, as the Hollow's words are carved in its wood).
import { cr, poly, ell, rgba, lin, rad, ribbon, piece } from '../bossart/kit.js';
import { hash, at } from '../canopydoor/paint.js';
import { LETTERS } from '../canopydoor/carve.js';

export { hash, at, glow } from '../canopydoor/paint.js';
export const SAND = ['#fff6dc', '#fce6ba', '#f3cf98', '#dba878', '#b5795e'];
export const ROCK = ['#ffdcb0', '#f6b48a', '#d98a6c', '#a85e5c', '#6a3c4c'];
export const WOOD = ['#f7ead8', '#dcc6ac', '#b4957e', '#7e6056', '#4a3436'];
export const FLUFF = ['#fffafc', '#ffe0ee', '#ffb8d6', '#ee8ab8', '#a84c82'];
export const CORAL = ['#ffc4a8', '#ff8a70', '#e45a5a', '#9c3448'];
export const TEAL = ['#d8fff2', '#8ceadc', '#44bcc0', '#2a7e98', '#1c4a6c'];
export const LEAF = ['#d6f09a', '#94d070', '#4fa868', '#2c7460', '#1e4c4c'];

// Fluff: lumps heaped up, soft and lit from the upper left, one thin outline round the lot.
export function fluff(P, lumps, { lw = 1.4, deep = 0.5 } = {}) {
  for (const [x, y, r, ry = r] of lumps) P.add(ell(x, y, r, ry), FLUFF[2], true, { lw, lc: FLUFF[4] });
  for (const [x, y, r, ry = r] of lumps) {
    P.detail(ell(x, y, r, ry), rad(x, y, r * 1.5, [[0, FLUFF[0]], [0.45, FLUFF[1]], [0.82, FLUFF[2]], [1, FLUFF[3]]], x - r * 0.35, y - ry * 0.45));
    // (a curl of shade where it tucks under)
    P.stroke(cr([[x - r * 0.1, y + ry * 0.62], [x + r * 0.45, y + ry * 0.5], [x + r * 0.72, y + ry * 0.08]], false, 5), rgba(FLUFF[3], deep), Math.max(0.8, r * 0.12));
  }
}
// A driftwood plank or spar along a line, silvered, its grain running with it.
export function drift(P, line, w, seed = 1, { lw = 1.5, caps = true } = {}) {
  const W = typeof w === 'function' ? w : () => w;
  const b = poly(ribbon(line, W, { n: 8, caps }));
  P.add(b, WOOD[2], true, { lw, lc: WOOD[4] });
  const off = (k) => {
    const c = cr(line, false, 8);
    return c.map((p, i) => {
      const a = c[Math.max(0, i - 1)];
      const q = c[Math.min(c.length - 1, i + 1)];
      const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
      let [nx, ny] = [(q[1] - a[1]) / l, -(q[0] - a[0]) / l];
      if (nx * 0.5 + ny > 0) [nx, ny] = [-nx, -ny];
      const h = (W(i / (c.length - 1)) / 2) * k;
      return [p[0] - nx * -h, p[1] - ny * -h];
    });
  };
  const m = W(0.5);
  P.stroke(off(0.42), WOOD[1], m * 0.56, { clip: b });
  P.stroke(off(0.66), WOOD[0], m * 0.2, { clip: b });
  P.stroke(off(-0.72), rgba(WOOD[3], 0.75), m * 0.34, { clip: b });
  for (let k = 0; k < Math.max(1, Math.round(m / 4)); k++) P.stroke(off(-0.4 + k * 0.42 + 0.1 * hash(seed + k)), rgba(WOOD[3], 0.5), 0.9, { clip: b });
  return b;
}
export function plank(P, x0, y0, x1, y1, seed, { c = WOOD, lw = 1.4 } = {}) {
  const b = poly(cr([[x0, y0 + 0.6], [x0 + 3, y0], [(x0 + x1) / 2, y0 + (hash(seed) - 0.5) * 1.4], [x1 - 3, y0], [x1, y0 + 0.6], [x1 + (hash(seed + 2) - 0.5) * 2, y1 - 0.6], [x1 - 3, y1], [(x0 + x1) / 2, y1 + (hash(seed + 3) - 0.5) * 1.4], [x0 + 3, y1], [x0 + (hash(seed + 5) - 0.5) * 2, y1 - 0.6]], true, 4));
  const flat = x1 - x0 > y1 - y0;
  P.add(b, flat ? lin(0, y0, 0, y1, [[0, c[0]], [0.35, c[1]], [1, c[2]]]) : lin(x0, 0, x1, 0, [[0, c[0]], [0.35, c[1]], [1, c[2]]]), true, { lw, lc: c[4] });
  for (let k = 1; k < 3; k++) {
    const u = k / 3 + (hash(seed + k) - 0.5) * 0.16;
    P.stroke(flat ? cr([[x0 + 2, y0 + (y1 - y0) * u], [(x0 + x1) / 2, y0 + (y1 - y0) * u + (hash(seed * 3 + k) - 0.5) * 2], [x1 - 2, y0 + (y1 - y0) * u]], false, 5) : cr([[x0 + (x1 - x0) * u, y0 + 2], [x0 + (x1 - x0) * u + (hash(seed * 3 + k) - 0.5) * 2, (y0 + y1) / 2], [x0 + (x1 - x0) * u, y1 - 2]], false, 5), rgba(c[3], 0.42), 0.9, { clip: b });
  }
  return b;
}

// ---------- Shells ----------
const SHELL = [['#fff6f0', '#ffc8c8', '#d87c90'], ['#fffdf0', '#ffe0a8', '#c88c5c'], ['#f8f4ff', '#d4c4f4', '#8c78bc'], ['#f4fffc', '#b4e8dc', '#5c9c9c'], ['#ffffff', '#f4e4dc', '#b08c90']];
// a fan shell, its hinge at the bottom
export function fan(P, x, y, r, a = 0, v = 0, lw = 1) {
  const C = SHELL[v % 5];
  const q = (u, k) => [x + Math.sin(a + u) * r * k, y - Math.cos(a + u) * r * k];
  const b = poly(cr([q(Math.PI, 0.5), q(-1.5, 0.72), q(-1.05, 1), q(-0.5, 1.06), q(0, 1.1), q(0.5, 1.06), q(1.05, 1), q(1.5, 0.72)], true, 4));
  P.add(b, rad(x, y, r * 1.3, [[0, C[0]], [0.6, C[1]], [1, C[2]]], x - r * 0.3, y - r * 0.4), true, { lw, lc: C[2] });
  for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) P.stroke([q(Math.PI, 0.3), q(u, 0.92)], rgba(C[2], 0.55), Math.max(0.5, r * 0.1));
}
// a little spiral
export function whelk(P, x, y, r, v = 1, lw = 1) {
  const C = SHELL[v % 5];
  P.add(poly(cr([[x - r, y + r * 0.5], [x - r * 0.5, y - r * 0.5], [x + r * 0.4, y - r * 1.2], [x + r * 0.8, y - r * 0.2], [x + r, y + r * 0.6], [x, y + r * 0.9]], true, 5)), lin(x - r, y, x + r, y, [[0, C[0]], [1, C[1]]]), true, { lw, lc: C[2] });
  P.stroke(cr([[x - r * 0.6, y + r * 0.4], [x, y - r * 0.3], [x + r * 0.5, y - r * 0.2], [x + r * 0.4, y + r * 0.3], [x, y + r * 0.2]], false, 5), rgba(C[2], 0.8), r * 0.2);
}
export function starfish(P, x, y, r, a = 0, c = CORAL) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const u = a + (k / 10) * Math.PI * 2;
    pts.push([x + Math.sin(u) * r * (k % 2 ? 0.5 : 1), y - Math.cos(u) * r * (k % 2 ? 0.5 : 1)]);
  }
  const b = poly(cr(pts, true, 5));
  P.add(b, rad(x, y, r, [[0, c[0]], [1, c[1]]]), true, { lw: 1.1, lc: c[3] });
  for (let k = 0; k < 5; k++) for (const u of [0.3, 0.6]) P.detail(ell(x + Math.sin(a + (k / 5) * Math.PI * 2) * r * u, y - Math.cos(a + (k / 5) * Math.PI * 2) * r * u, r * 0.08, r * 0.08), rgba('#ffffff', 0.8));
}

// ---------- Words in shells ----------
export const shellWidth = (word, size) => [...word].reduce((w, c) => w + (LETTERS[c][0] + 0.24) * size, -0.24 * size);
// Laid by someone with a bucket of shells: each letter's strokes followed with little ones, no two alike, a bit crooked.
// (its middle at x, its feet on y)
export function shellWord(P, word, x, y, size, seed = 1) {
  let px = x - shellWidth(word, size) / 2;
  const dots = [];
  const cutsAt = [];
  [...word].forEach((c, i) => {
    const [w, cuts] = LETTERS[c];
    const r = (hash(seed + i * 3.1) - 0.5) * 0.12;
    const dy = (hash(seed + i * 5.7) - 0.5) * 0.08 * size;
    for (const [x0, y0, x1, y1] of cuts) {
      cutsAt.push([[x0, y0], [x1, y1]].map(([a, b]) => [px + a * size - b * size * r, y + dy + b * size + (a * size - (w * size) / 2) * r]));
      const l = Math.hypot(x1 - x0, y1 - y0) * size;
      const n = Math.max(1, Math.round(l / (size * 0.2)));
      for (let k = 0; k <= n; k++) {
        const qx = (x0 + ((x1 - x0) * k) / n) * size;
        const qy = (y0 + ((y1 - y0) * k) / n) * size;
        const d = [px + qx - qy * r, y + dy + qy + (qx - (w * size) / 2) * r];
        if (!dots.some((o) => Math.hypot(o[0] - d[0], o[1] - d[1]) < size * 0.125)) dots.push(d);
      }
    }
    px += (w + 0.24) * size;
  });
  // (pressed into a dark bed, so they read from across the beach)
  for (const c of cutsAt) P.stroke(c, '#5c3038', size * 0.4);
  const R = size * 0.13;
  for (const [dx, dy] of dots) P.detail(ell(dx + R * 0.35, dy + R * 0.7, R * 1.25, R * 1.1), 'rgba(70,36,40,0.5)');
  dots.forEach(([dx, dy], k) => {
    // (mostly pale, so the word holds together)
    const C = SHELL[k % 7 === 3 ? 0 : k % 7 === 5 ? 1 : 4];
    const e = R * (0.92 + 0.3 * hash(k * 5 + seed));
    P.detail(ell(dx, dy, e * 1.06, e * 0.96, hash(k) * 3), rad(dx, dy, e * 1.3, [[0, '#ffffff'], [0.5, C[0]], [1, C[1]]], dx - e * 0.4, dy - e * 0.4), { stroke: C[2], slw: Math.max(0.5, size * 0.04) });
  });
}

// ---------- Grass ----------
// a tuft of dune grass, seven blades from one root, each its own curve
export const tuftPiece = (v) => piece(`db:tuft${v}`, [-20, -30, 20, 4], (P) => {
  const n = 6 + (v % 3);
  for (let k = 0; k < n; k++) {
    const u = n === 1 ? 0 : k / (n - 1) - 0.5;
    const h = (15 + 10 * hash(v * 9 + k)) * (1 - Math.abs(u) * 0.5);
    const tip = [u * 26 + (hash(v + k * 3) - 0.5) * 6, -h];
    P.add(poly(ribbon([[u * 6, 2], [u * 9, -h * 0.5], tip], (q) => 2.5 * (1 - q * 0.75), { n: 6 })), lin(0, 0, 0, -h, [[0, '#8fae68'], [0.6, k % 2 ? '#c4d484' : '#a8c474'], [1, '#f2e6a8']]), true, { lw: 1, lc: '#5c7a50' });
  }
}, { out: '#5c7a50', lw: 1 });
export const plantAt = at;
