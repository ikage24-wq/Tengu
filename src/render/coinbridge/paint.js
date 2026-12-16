// Coinbridge's own paints: honey-gold stone cut in big square blocks, copper roofs gone half green, plum shade, and coins.
// Words are struck into coins, one letter to each, nailed up in a row.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow } from '../harbor/paint.js';
import { LETTERS } from '../canopydoor/carve.js';

export { hash, rect, soft, smooth, both, at, stand, glow };
export const INK = '#33203f';
// [light, body, shade, deep, ink]
export const STONE = ['#fff3cf', '#f2d59c', '#d2a572', '#936a5e', '#4c3247'];
export const DUSK = ['#d8b890', '#b08a78', '#80626c', '#574458', '#33243e']; // the same stone in its own shadow
export const COPPER = ['#ffdcb8', '#ea966a', '#c06150', '#803c4a', '#45203c'];
export const PATINA = ['#e2fff0', '#9bdac0', '#5caf9c', '#367a7c', '#1e4656'];
export const GOLD = ['#fffbd0', '#ffd654', '#eca026', '#a85f22', '#5a2c28'];
export const SILVER = ['#ffffff', '#dfe6f2', '#a9b4cc', '#6b7596', '#363a58'];
export const BRONZE = ['#ffe0c0', '#e2945c', '#b4623c', '#743a34', '#40202c'];
export const MITHRIL = ['#f0ffff', '#a8ecf0', '#62bcd8', '#3a7ab0', '#243a6a'];
export const WOOD = ['#f6d2a2', '#c38a5c', '#935a46', '#603a40', '#362236'];
export const IRON = ['#c8cede', '#8088a4', '#525a7c', '#33385a', '#1c1c38'];
export const PLASTER = {
  rose: ['#fff0e4', '#f8bfa4', '#e08a80', '#a85668', '#5c2c4c'],
  teal: ['#f0fff8', '#a4dccc', '#66b0ac', '#3c7888', '#22445e'],
  butter: ['#fffbe0', '#ffe192', '#ecb054', '#b0703e', '#5e3638'],
  wine: ['#ffd8d8', '#d8607c', '#a83a62', '#6e2450', '#3a1638'],
  cream: ['#ffffff', '#fff2d8', '#ecd2ac', '#b8937e', '#624458'],
};

// ---------- stone ----------
// Squared blocks in courses over a shape: `h` a course's height, the light along each block's top and left, dark under
// it; here and there one is paler, rosier, or has a fossil coin stuck in it.
export function ashlar(P, clip, [x0, y0, x1, y1], { h = 15, w = 30, C = STONE, seed = 1, k = 1, yAt = null, odd = 0.16 } = {}) {
  const up = (x, y) => (yAt ? yAt(x, y) : y);
  for (let y = y0, r = 0; y < y1; y += h, r++) {
    const off = (r % 2 ? 0.5 : 0) * w + (hash(seed + r * 1.9) - 0.5) * w * 0.3;
    P.stroke([[x0, up(x0, y)], [(x0 + x1) / 2, up((x0 + x1) / 2, y)], [x1, up(x1, y)]], rgba(C[3], 0.55 * k), 1.3, { clip });
    P.stroke([[x0, up(x0, y) + 1.4], [(x0 + x1) / 2, up((x0 + x1) / 2, y) + 1.4], [x1, up(x1, y) + 1.4]], rgba(C[0], 0.5 * k), 1.1, { clip });
    for (let x = x0 - off, n = 0; x < x1; n++) {
      const bw = w * (0.74 + 0.6 * hash(seed + r * 7.3 + n * 3.1));
      const t = hash(seed * 2 + r * 5.1 + n * 2.7);
      const [a, b] = [up(x, y), up(x + bw, y)];
      if (t < odd) P.detail(poly([[x + 1, a + 1], [x + bw - 1, b + 1], [x + bw - 1, b + h - 1], [x + 1, a + h - 1]]), rgba(t < odd * 0.4 ? C[0] : t < odd * 0.7 ? '#f0a080' : C[2], 0.34 * k), { clip });
      P.stroke([[x, a + 1], [x, a + h]], rgba(C[3], 0.5 * k), 1.2, { clip });
      P.stroke([[x + 1.3, a + 2], [x + 1.3, a + h - 1]], rgba(C[0], 0.45 * k), 1, { clip });
      x += bw;
    }
  }
}
// a wall of it: lit from the upper left, shaded down its right side
export function wall(P, shape, box, { C = STONE, seed = 1, h = 15, w = 30, lw = 2.2, side = 0.3, k = 1, line = true, odd } = {}) {
  const [x0, y0, x1, y1] = box;
  P.add(shape, lin(0, y0, 0, y1, [[0, mixHex(C[1], C[0], 0.35)], [0.5, C[1]], [1, mixHex(C[1], C[2], 0.6)]]), line, { lw, lc: C[4] });
  ashlar(P, shape, box, { C, seed, h, w, k, odd });
  if (side) P.detail(rect(x0, y0 - 4, x1 - x0, y1 - y0 + 8), lin(x0, 0, x1, 0, [[0, rgba(C[0], 0.25)], [0.3, rgba(C[0], 0)], [0.62, rgba(C[3], 0)], [1, rgba(C[3], side)]]), { clip: shape });
  return shape;
}
// a cut stone ledge (a string course, a cornice, a sill): [x, y, w, h]
export function course(P, x, y, w, h, C = STONE, o = {}) {
  const s = soft(x, y, w, h, Math.min(2, h / 3));
  P.add(s, lin(0, y, 0, y + h, [[0, C[0]], [0.45, C[1]], [1, C[2]]]), true, { lw: 1.7, lc: C[4], ...o });
  P.stroke([[x + 2, y + 1.6], [x + w - 2, y + 1.6]], rgba('#ffffff', 0.55), 1.1, { clip: s });
  return s;
}
// the stones round an arch of radius r springing from (x, y): `n` of them, `t` thick
export function voussoirs(P, x, y, r, t, n, { C = STONE, ry = r, seed = 1, lw = 1.5, key = true } = {}) {
  for (let k = 0; k < n; k++) {
    const [a, b] = [Math.PI + (Math.PI * k) / n, Math.PI + (Math.PI * (k + 1)) / n];
    const mid = key && k === (n - 1) / 2;
    const T = t + (mid ? t * 0.3 : 0);
    const q = (ang, e) => [x + Math.cos(ang) * (r + e), y + Math.sin(ang) * (ry + e)];
    const s = poly([q(a, -0.5), q((a + b) / 2, -0.5), q(b, -0.5), q(b, T), q((a + b) / 2, T), q(a, T)]);
    const lit = 0.5 - 0.5 * Math.cos((a + b) / 2 - 0.9);
    P.add(s, mixHex(mixHex(C[1], C[0], 0.5 * hash(seed + k)), C[2], 0.15 + 0.6 * (1 - lit)), true, { lw, lc: C[4] });
    P.stroke([q(a + 0.02, T - 1.6), q(b - 0.02, T - 1.6)], rgba(C[0], 0.7), 1.2, { clip: s });
  }
}

// ---------- copper ----------
// Copper sheets, new and bright low down where hands and ladders reach, run green from the top: scales in rows, each with
// its lit lip. `shape` the roof, box its bounds.
export function copper(P, shape, [x0, y0, x1, y1], { rows = 11, w = 15, seed = 1, green = 0.5, lw = 2.2, lean = 0 } = {}) {
  P.add(shape, lin(0, y0, 0, y1, [[0, mixHex(COPPER[1], COPPER[0], 0.2)], [1, COPPER[2]]]), true, { lw, lc: COPPER[4] });
  const n = Math.ceil((y1 - y0) / rows);
  for (let r = 0; r <= n; r++) {
    const y = y0 + r * rows;
    const off = r % 2 ? w / 2 : 0;
    for (let x = x0 - w + off, k = 0; x < x1 + w; x += w, k++) {
      const u = r / Math.max(1, n);
      const g = green * 1.5 - u * 1.1 + (hash(seed + Math.floor(k / 2) * 1.7) - 0.5) * 0.8;
      const c = g > 0.35 ? PATINA : g > 0.1 ? [mixHex(COPPER[0], PATINA[0], 0.5), mixHex(COPPER[1], PATINA[1], 0.6), mixHex(COPPER[2], PATINA[2], 0.6)] : COPPER;
      const px = x + lean * r;
      const s = smooth([[px, y - 2], [px + w, y - 2], [px + w, y + rows * 0.6], [px + w / 2, y + rows * 1.16], [px, y + rows * 0.6]], 4);
      P.detail(s, lin(px, y, px + w * 0.6, y + rows, [[0, mixHex(c[1], c[0], 0.18 + 0.3 * hash(seed + r * 3 + k))], [1, mixHex(c[1], c[2], 0.55)]]), { clip: shape });
      P.stroke(cr([[px, y + rows * 0.6], [px + w / 2, y + rows * 1.16], [px + w, y + rows * 0.6]], false, 4), rgba(COPPER[4], 0.5), 1.1, { clip: shape });
      P.stroke(cr([[px + 2, y + rows * 0.5], [px + w * 0.42, y + rows * 0.94]], false, 3), rgba(c[0], 0.6), 1, { clip: shape });
    }
  }
}

// ---------- coins ----------
// A struck coin: a milled rim, a ring, whatever is on it. `C` its metal; `face` draws its middle (P, x, y, r, clip).
export function coin(P, x, y, r, { C = GOLD, lw = 1.5, face = null, mill = true, a = 0.5 } = {}) {
  const s = P.add(ell(x, y, r, r), lin(x - r * 0.7, y - r, x + r * 0.7, y + r, [[0, C[0]], [0.35, C[1]], [0.75, C[2]], [1, mixHex(C[2], C[3], 0.5)]]), true, { lw, lc: C[4] });
  if (mill && r > 6) for (let k = 0; k < Math.round(r * 1.7); k++) {
    const q = (k / Math.round(r * 1.7)) * TAU;
    P.stroke([[x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.9], [x + Math.cos(q) * r, y + Math.sin(q) * r]], rgba(C[3], 0.55), 0.8, { clip: s });
  }
  P.detail(ell(x, y, r * 0.84, r * 0.84), rgba(C[3], 0.5), { clip: s });
  const m = ell(x + r * 0.03, y + r * 0.05, r * 0.79, r * 0.79);
  P.detail(m, rad(x - r * 0.3, y - r * 0.35, r * 1.5, [[0, mixHex(C[1], C[0], 0.6)], [0.5, C[1]], [1, C[2]]]), { clip: s });
  if (face) face(P, x, y, r, m);
  P.stroke(cr([[x - r * 0.9 * Math.cos(a), y - r * 0.9 * Math.sin(a)], [x - r * 0.64, y - r * 0.66], [x - r * 0.1, y - r * 0.93]], false, 5), rgba('#ffffff', 0.9), Math.max(0.8, r * 0.1), { clip: s });
  return s;
}
// the town's own face: an arch of the bridge over two lines of water
export const archface = (C = GOLD) => (P, x, y, r, clip) => {
  const w = r * 0.5;
  P.stroke(cr([[x - w, y + r * 0.22], [x - w * 0.9, y - r * 0.12], [x, y - r * 0.42], [x + w * 0.9, y - r * 0.12], [x + w, y + r * 0.22]], false, 5), C[3], r * 0.17, { clip });
  P.stroke(cr([[x - w, y + r * 0.2], [x - w * 0.9, y - r * 0.15], [x, y - r * 0.46], [x + w * 0.9, y - r * 0.15]], false, 5), rgba(C[0], 0.8), r * 0.06, { clip });
  P.stroke([[x - r * 0.6, y - r * 0.5], [x + r * 0.6, y - r * 0.5]], C[3], r * 0.13, { clip });
  for (const q of [0.3, 0.5]) P.stroke(cr([[x - r * 0.5, y + r * q], [x - r * 0.2, y + r * (q - 0.07)], [x + r * 0.12, y + r * q], [x + r * 0.46, y + r * (q - 0.06)]], false, 4), C[3], r * 0.09, { clip });
};
// one letter struck into a coin
function struck(P, ch, x, y, size, C, clip) {
  const [w, cuts] = LETTERS[ch] ?? [0.4, []];
  const q = (px, py) => [x + (px - w / 2) * size, y + (py + 0.5) * size];
  for (const [dx, dy, c, k] of [[0.7, 0.9, rgba(C[0], 0.95), 0.2], [0, 0, C[4], 0.2]]) for (const [x0, y0, x1, y1] of cuts) {
    const [a, b] = [q(x0, y0), q(x1, y1)];
    P.stroke([[a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy]], c, size * k, { clip });
  }
}
// A word, a coin for each letter, centred on (cx, cy): `r` a coin's size, `lift(u)` how far the row bows.
// Returns where each coin sits, [x, y].
export const GAPPED = 1.94;
export const wordWide = (word, r) => ([...word].reduce((s, c) => s + (c === ' ' ? r * 0.9 : r * GAPPED), 0) - r * GAPPED + r * 2);
export function coinWord(P, word, cx, cy, r, { C = GOLD, bow = 0, jig = 1, nails = false, seed = 1 } = {}) {
  const W = wordWide(word, r);
  let x = cx - W / 2 + r;
  const out = [];
  [...word].forEach((ch, i) => {
    if (ch === ' ') {
      x += r * 0.9;
      return;
    }
    const u = (x - cx) / (W / 2);
    const y = cy + bow * u * u + (hash(seed + i * 3.3) - 0.5) * 1.4 * jig;
    coin(P, x, y, r, { C, lw: 1.5, mill: r > 7.5, face: (Q, a, b, R, clip) => struck(Q, ch, a, b, R * 1.16, C, clip) });
    if (nails) P.detail(ell(x, y - r * 0.8, 0.8, 0.8), C[4]);
    out.push([x, y]);
    x += r * GAPPED;
  });
  return out;
}
// a stack of old coins, n of them, w wide, its foot on (x, y): each a little off the last
export function stack(P, x, y, w, n, { C = GOLD, h = 4, seed = 1, lw = 1.2, mix = null } = {}) {
  for (let k = 0; k < n; k++) {
    const M = mix ? mix[Math.floor(hash(seed + k * 2.3) * mix.length)] : C;
    const q = (hash(seed + k * 4.1) - 0.5) * Math.min(3, w * 0.12);
    const yy = y - (k + 1) * h;
    const s = P.add(soft(x - w / 2 + q, yy, w, h + 0.6, Math.min(2, h / 2)), lin(x - w / 2, 0, x + w / 2, 0, [[0, M[1]], [0.24, M[0]], [0.5, M[1]], [1, M[2]]]), true, { lw, lc: M[4] });
    if (h > 3) for (let j = 0; j < w / 3; j++) P.stroke([[x - w / 2 + q + 2 + j * 3, yy + 1], [x - w / 2 + q + 2 + j * 3, yy + h - 0.6]], rgba(M[3], 0.45), 0.7, { clip: s });
  }
  return y - n * h;
}

// ---------- timber, glass, cloth ----------
export function beam(P, pts, w, C = WOOD, { lw = 1.7, grain = true, seed = 1 } = {}) {
  const l = pts.length > 2 ? cr(pts, false, 6) : pts;
  const b = P.add(poly(ribbon(l, () => w / 2, { n: 1 })), C[1], true, { lw, lc: C[4] });
  const [a, z] = [l[0], l.at(-1)];
  const [dx, dy] = [z[0] - a[0], z[1] - a[1]];
  const n = Math.hypot(dx, dy) || 1;
  let [nx, ny] = [-dy / n, dx / n];
  if (nx + ny * 1.4 > 0) [nx, ny] = [-nx, -ny];
  const off = (k) => l.map(([x, y]) => [x + nx * k, y + ny * k]);
  P.stroke(off(w * 0.3), rgba(C[0], 0.75), w * 0.22, { clip: b });
  P.stroke(off(-w * 0.32), rgba(C[2], 0.9), w * 0.4, { clip: b });
  if (grain && w > 4) P.stroke(off(w * 0.02 * hash(seed)), rgba(C[3], 0.5), 0.8, { clip: b });
  return b;
}
export function planksDown(P, clip, x0, y0, x1, y1, w, C = WOOD, seed = 1) {
  for (let x = x0, k = 0; x < x1; x += w, k++) {
    P.detail(rect(x, y0, w, y1 - y0), mixHex(C[1], hash(seed + k) > 0.5 ? C[0] : C[2], 0.28 * hash(seed + k * 2)), { clip });
    P.stroke([[x, y0], [x, y1]], rgba(C[3], 0.8), 1.2, { clip });
    P.stroke([[x + 1.4, y0], [x + 1.4, y1]], rgba(C[0], 0.5), 0.9, { clip });
    if (hash(seed + k * 3) > 0.4) P.stroke(cr([[x + w * 0.5, y0 + (y1 - y0) * 0.15], [x + w * 0.62, (y0 + y1) / 2], [x + w * 0.48, y1 - (y1 - y0) * 0.1]], false, 4), rgba(C[3], 0.35), 0.9, { clip });
  }
}
// A window of small leaded panes, arched (`arch`) or square; warm inside
export function pane(P, x, y, w, h, { arch = true, C = STONE, lit = 1, seed = 1, sill = true, lw = 1.7 } = {}) {
  const r = w / 2;
  const shape = (e) => {
    const p = new Path2D();
    if (arch) {
      p.moveTo(x - r - e, y + e);
      p.lineTo(x - r - e, y - h + r);
      p.arc(x, y - h + r, r + e, Math.PI, 0);
      p.lineTo(x + r + e, y + e);
      p.closePath();
    } else p.rect(x - r - e, y - h - e, w + e * 2, h + e * 2);
    return p;
  };
  P.add(shape(3), lin(x - r, 0, x + r, 0, [[0, C[0]], [1, C[2]]]), true, { lw, lc: C[4] });
  const g = P.add(shape(0), lit ? lin(0, y - h, 0, y, [[0, '#8a6a7e'], [0.35, '#e0a060'], [1, '#ffe09a']]) : lin(0, y - h, 0, y, [[0, '#4a3c5c'], [1, '#7c6478']]), true, { lw: 1.1, lc: C[4] });
  const n = Math.max(2, Math.round(w / 6));
  for (let k = 1; k < n; k++) P.stroke([[x - r + (w * k) / n, y - h], [x - r + (w * k) / n, y]], rgba(INK, 0.6), 0.9, { clip: g });
  for (let q = y - 6; q > y - h; q -= 6.4) P.stroke([[x - r, q], [x + r, q]], rgba(INK, 0.6), 0.9, { clip: g });
  P.stroke([[x - r * 0.7, y - h * 0.3], [x + r * 0.2, y - h * 0.86]], rgba('#ffffff', 0.5), 2, { clip: g });
  if (sill) course(P, x - r - 5, y + 1, w + 10, 4.4, C, { lw: 1.4 });
  void seed;
  return g;
}
// a strip of awning: stripes of cloth from its rail at y0 out to a scalloped edge at y1
export function awningCloth(P, x0, x1, y0, y1, [A, B], { n = 7, flare = 6, lw = 2 } = {}) {
  const W = x1 - x0;
  const X = (u, v) => lerp(lerp(x0 + flare, x0, v), lerp(x1 - flare, x1, v), u);
  const edge = [];
  // (its hem: round scallops, one a stripe)
  for (let k = 0; k < n; k++) for (let j = 0; j <= 8; j++) edge.push([X((k + 0.03 + 0.94 * (j / 8)) / n, 1), y1 + 7.4 * Math.sqrt(Math.max(0, 1 - ((j - 4) / 4) ** 2))]);
  const s = P.add(poly([[X(0, 0), y0], [X(1, 0), y0], [X(1, 1), y1], ...edge.reverse(), [X(0, 1), y1]]), A[1], true, { lw, lc: A[4] });
  for (let k = 0; k < n; k++) {
    const c = k % 2 ? B : A;
    P.detail(poly([[X(k / n, 0), y0 - 2], [X((k + 1) / n, 0), y0 - 2], [X((k + 1) / n, 1), y1], [X((k + 1) / n, 1), y1 + 10], [X(k / n, 1), y1 + 10], [X(k / n, 1), y1]]), lin(0, y0, 0, y1 + 6, [[0, c[0]], [0.4, c[1]], [1, mixHex(c[1], c[2], 0.6)]]), { clip: s });
    if (k) P.stroke([[X(k / n, 0), y0], [X(k / n, 1), y1 + 2]], rgba(A[4], 0.28), 1, { clip: s });
  }
  P.stroke([[X(0, 1), y1], [X(1, 1), y1]], rgba(A[4], 0.28), 1.3, { clip: s });
  P.detail(poly([[X(0, 0), y0], [X(1, 0), y0], [X(1, 0.2), lerp(y0, y1, 0.2)], [X(0, 0.2), lerp(y0, y1, 0.2)]]), rgba('#ffffff', 0.4), { clip: s });
  void W;
  return s;
}
export const bolt = (P, x, y, r = 1.5, C = IRON) => {
  P.add(ell(x, y, r, r), C[1], true, { lw: 0.9, lc: C[4] });
  P.detail(ell(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4), rgba('#ffffff', 0.8));
};
