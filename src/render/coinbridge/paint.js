// Coinbridge's own paints: honey-gold stone cut in big square blocks, copper roofs gone half green, plum shade, and coins.
// Words are struck into coins, one letter to each, nailed up in a row: plump letters with a light lip where the die bit.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon, OWN } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, stand, glow } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';
import { crown } from '../farkit.js';

export { hash, rect, soft, smooth, both, at, stand, glow };
// Every outline is the thing's own deeper colour (bossart/kit.js OWN); INK is only for the thin lines drawn live.
export const SOFT = { out: OWN, lw: 1.8 };
export const INK = '#8a5a68';
// [light, body, shade, deep, deepest]
export const STONE = ['#fff3d6', '#f8d8a4', '#e2ac7e', '#b87c6c', '#8e5a62'];
export const DUSK = ['#e8c0a0', '#c4968c', '#967288', '#6e567e', '#58466e']; // the same stone in its own shadow
export const COPPER = ['#ffdcc0', '#f69a74', '#d66a5a', '#a44a56', '#843a4e'];
export const PATINA = ['#dcfff0', '#92e2c6', '#52b8a6', '#388a90', '#30707e'];
export const GOLD = ['#fff8bc', '#ffd64e', '#f4a832', '#c87032', '#a0542e'];
export const SILVER = ['#ffffff', '#e2eaf6', '#b0bedb', '#7c88b0', '#646e96'];
export const BRONZE = ['#ffe0c4', '#ec9a68', '#c66e4e', '#964e4a', '#7a4046'];
export const MITHRIL = ['#f0ffff', '#a4eef2', '#62c4e2', '#448ec2', '#3870a2'];
export const WOOD = ['#ffdaa4', '#d89a62', '#b0704e', '#845048', '#6c424c'];
export const IRON = ['#d6dff0', '#98a6c6', '#6a789e', '#4e5a84', '#444e78'];
export const CHAINS = ['#fff2bc', '#f0bc66', '#c88a4c', '#9c684a', '#865648'];
export const PLASTER = {
  rose: ['#fff0e4', '#ffc0a6', '#ee8e82', '#c26674', '#a2546c'],
  teal: ['#ecfff8', '#9ae4d2', '#5cbab6', '#408e9e', '#347084'],
  butter: ['#fffbdc', '#ffe28e', '#f6b858', '#ce8048', '#a66444'],
  wine: ['#ffdcdc', '#ee6c84', '#c2486c', '#8e3862', '#703054'],
  cream: ['#ffffff', '#fff4dc', '#f2d8b6', '#cea890', '#a6827a'],
};

// ---------- stone ----------
// Squared blocks in courses over a shape, `h` a course's height. They show in groups, where the light catches them, each a
// soft block a little proud of the wall; between the groups the stone is plain and worn. `k` how strongly.
export function ashlar(P, clip, [x0, y0, x1, y1], { h = 15, w = 30, C = STONE, seed = 1, k = 1, yAt = null } = {}) {
  const up = (x, y) => (yAt ? yAt(x, y) : y);
  for (let y = y0, r = 0; y < y1; y += h, r++) {
    const off = (r % 2 ? 0.5 : 0) * w + (hash(seed + r * 1.9) - 0.5) * w * 0.3;
    for (let x = x0 - off, n = 0; x < x1; n++) {
      const bw = w * (0.8 + 0.5 * hash(seed + r * 7.3 + n * 3.1));
      const t = hash(seed * 2 + r * 5.1 + n * 2.7);
      const group = Math.sin((x + bw / 2) * 0.031 + seed * 1.3) + Math.sin(y * 0.043 + x * 0.011 + seed * 2.1) + (t - 0.5) * 0.7;
      if (group > -0.15) {
        const a = Math.min(1, 0.4 + group * 0.6) * k;
        const [p, q] = [up(x, y), up(x + bw, y)];
        const b = poly(cr([[x + 2.4, p + 1], [x + bw - 2.4, q + 1], [x + bw - 1, q + 2.6], [x + bw - 1, q + h - 2.6], [x + bw - 2.6, q + h - 1], [x + 2.6, p + h - 1], [x + 1, p + h - 2.6], [x + 1, p + 2.6]], true, 2));
        P.detail(poly([[x + 1.4, p + h * 0.5], [x + bw + 0.6, q + h * 0.5], [x + bw + 0.6, q + h + 0.8], [x + 1.4, p + h + 0.8]]), rgba(C[3], 0.24 * a), { clip, blur: 0.8 });
        P.detail(b, lin(0, y, 0, y + h, [[0, rgba(mixHex(C[1], C[0], 0.3 + 0.5 * t), 0.9 * a)], [1, rgba(mixHex(C[1], t > 0.72 ? '#f4a888' : C[2], 0.3 + 0.3 * t), 0.75 * a)]]), { clip });
        P.stroke([[x + 4, p + 1.9], [x + bw - 5, q + 1.9]], rgba('#ffffff', 0.4 * a), 1.2, { clip });
      }
      x += bw;
    }
  }
}
// a wall of it: lit from the upper left, shaded down its right side
export function wall(P, shape, box, { C = STONE, seed = 1, h = 15, w = 30, lw = 2.2, side = 0.3, k = 1, line = true, odd } = {}) {
  const [x0, y0, x1, y1] = box;
  P.add(shape, lin(0, y0, 0, y1, [[0, mixHex(C[1], C[0], 0.35)], [0.5, C[1]], [1, mixHex(C[1], C[2], 0.6)]]), line, { lw });
  ashlar(P, shape, box, { C, seed, h, w, k, odd });
  if (side) P.detail(rect(x0, y0 - 4, x1 - x0, y1 - y0 + 8), lin(x0, 0, x1, 0, [[0, rgba(C[0], 0.25)], [0.3, rgba(C[0], 0)], [0.62, rgba(C[3], 0)], [1, rgba(C[3], side)]]), { clip: shape });
  return shape;
}
// a cut stone ledge (a string course, a cornice, a sill): [x, y, w, h]
export function course(P, x, y, w, h, C = STONE, o = {}) {
  const s = soft(x, y, w, h, Math.min(2, h / 3));
  P.add(s, lin(0, y, 0, y + h, [[0, C[0]], [0.45, C[1]], [1, C[2]]]), true, { lw: 1.7, ...o });
  P.stroke([[x + 2, y + 1.6], [x + w - 2, y + 1.6]], rgba('#ffffff', 0.55), 1.1, { clip: s });
  return s;
}
// the stones round an arch of radius r springing from (x, y): `n` of them, `t` thick
export function voussoirs(P, x, y, r, t, n, { C = STONE, ry = r, seed = 1, lw = 1.2, key = true } = {}) {
  for (let k = 0; k < n; k++) {
    const [a, b] = [Math.PI + (Math.PI * k) / n, Math.PI + (Math.PI * (k + 1)) / n];
    const mid = key && k === (n - 1) / 2;
    const T = t + (mid ? t * 0.3 : 0);
    const q = (ang, e) => [x + Math.cos(ang) * (r + e), y + Math.sin(ang) * (ry + e)];
    const s = poly([q(a, -0.5), q((a + b) / 2, -0.5), q(b, -0.5), q(b, T), q((a + b) / 2, T), q(a, T)]);
    const lit = 0.5 - 0.5 * Math.cos((a + b) / 2 - 0.9);
    P.add(s, mixHex(mixHex(C[1], C[0], 0.5 * hash(seed + k)), C[2], 0.15 + 0.6 * (1 - lit)), true, { lw });
    P.stroke([q(a + 0.03, T - 2), q(b - 0.03, T - 2)], rgba(C[0], 0.4), 2.4, { clip: s });
  }
}

// ---------- copper ----------
// Copper sheets, new and bright low down where hands and ladders reach, run green from the top: scales in rows, each with
// its lit lip. `shape` the roof, box its bounds.
export function copper(P, shape, [x0, y0, x1, y1], { rows = 11, w = 15, seed = 1, green = 0.5, lw = 2.2, lean = 0 } = {}) {
  P.add(shape, lin(0, y0, 0, y1, [[0, mixHex(COPPER[1], COPPER[0], 0.2)], [1, COPPER[2]]]), true, { lw });
  const n = Math.ceil((y1 - y0) / rows);
  for (let r = 0; r <= n; r++) {
    const y = y0 + r * rows;
    const off = r % 2 ? w / 2 : 0;
    for (let x = x0 - w + off, k = 0; x < x1 + w; x += w, k++) {
      const u = r / Math.max(1, n);
      const g = green * 1.5 - u * 1.1 + (hash(seed + Math.floor(k / 2) * 1.7) - 0.5) * 0.8;
      const c = g > 0.35 ? PATINA : g > 0.1 ? [mixHex(COPPER[0], PATINA[0], 0.5), mixHex(COPPER[1], PATINA[1], 0.6), mixHex(COPPER[2], PATINA[2], 0.6), mixHex(COPPER[3], PATINA[3], 0.6)] : COPPER;
      const px = x + lean * r;
      const s = smooth([[px, y - 2], [px + w, y - 2], [px + w, y + rows * 0.6], [px + w / 2, y + rows * 1.16], [px, y + rows * 0.6]], 4);
      P.detail(s, lin(px, y, px + w * 0.6, y + rows, [[0, mixHex(c[1], c[0], 0.18 + 0.3 * hash(seed + r * 3 + k))], [1, mixHex(c[1], c[2], 0.55)]]), { clip: shape });
      P.stroke(cr([[px, y + rows * 0.6], [px + w / 2, y + rows * 1.16], [px + w, y + rows * 0.6]], false, 4), rgba(c[3], 0.4), 1.5, { clip: shape });
      P.stroke(cr([[px + 2, y + rows * 0.5], [px + w * 0.42, y + rows * 0.94]], false, 3), rgba(c[0], 0.7), 1.3, { clip: shape });
    }
  }
}

// ---------- coins ----------
// A struck coin: a milled rim, a ring, whatever is on it. `C` its metal; `face` draws its middle (P, x, y, r, clip).
export function coin(P, x, y, r, { C = GOLD, lw = 1.5, face = null, mill = true, a = 0.5 } = {}) {
  const s = P.add(ell(x, y, r, r), lin(x - r * 0.7, y - r, x + r * 0.7, y + r, [[0, C[0]], [0.35, C[1]], [0.75, C[2]], [1, mixHex(C[2], C[3], 0.5)]]), true, { lw });
  const teeth = Math.round(r * 1.1);
  if (mill && r > 9) for (let k = 0; k < teeth; k++) {
    const q = (k / teeth) * TAU;
    P.stroke([[x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.9], [x + Math.cos(q) * r, y + Math.sin(q) * r]], rgba(C[3], 0.4), 1.3, { clip: s });
  }
  P.detail(ell(x, y, r * 0.84, r * 0.84), rgba(C[3], 0.42), { clip: s });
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
// One letter struck into a coin: the hollow the die left, deep and plump, and the bright lip on its lower side.
function struck(P, ch, x, y, size, C, clip) {
  const [w, ...bones] = BONES[ch] ?? [0.4];
  const z = size * 0.86;
  const at2 = ([px, py]) => [x + (px - w / 2) * z, y + (py + 0.5) * z];
  for (const [dx, dy, c, k] of [[0.08, 0.1, rgba(C[0], 0.95), 0.21], [0, 0, mixHex(C[4], '#5a2038', 0.4), 0.2]]) for (const [kind, ...pts] of bones) {
    const l = pts.map(at2).map(([a, b]) => [a + dx * z, b + dy * z]);
    P.stroke(kind === 'c' && l.length > 2 ? cr(l, false, 6) : l, c, z * k, { clip });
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
    const s = P.add(soft(x - w / 2 + q, yy, w, h + 0.6, Math.min(2, h / 2)), lin(x - w / 2, 0, x + w / 2, 0, [[0, M[1]], [0.24, M[0]], [0.5, M[1]], [1, M[2]]]), true, { lw });
    if (h > 3) for (let j = 0; j < w / 4.4; j++) P.stroke([[x - w / 2 + q + 2 + j * 4.4, yy + 1.2], [x - w / 2 + q + 2 + j * 4.4, yy + h - 0.8]], rgba(M[3], 0.3), 1, { clip: s });
  }
  return y - n * h;
}

// a tuft of grass standing on (x, y), `h` tall: broad soft blades, the tallest in the middle
export function tuft(P, x, y, h, seed = 1) {
  for (const [k, a] of [[0, -0.85], [1, 0.8], [2, -0.4], [3, 0.45], [4, 0.05]]) {
    const l = h * (0.7 + 0.1 * k + 0.15 * hash(seed + k));
    P.add(poly(ribbon(cr([[x + a * 3, y + 1], [x + a * l * 0.4, y - l * 0.6], [x + a * l * 0.95, y - l * 0.98]], false, 5), (u) => 1.7 * Math.sin(Math.PI * (0.22 + 0.76 * u)), { n: 2 })), k % 2 ? '#b4e094' : '#74bc88', k === 4, { lw: 1 });
  }
}

// what a ledge rests on: half-round brackets in a row under it, from x0 to x1, hanging from y
export function brackets(P, x0, x1, y, { C = STONE, gap = 25, w = 8, line = true } = {}) {
  const n = Math.max(1, Math.round((x1 - x0) / gap));
  for (let k = 0; k < n; k++) {
    const x = x0 + ((x1 - x0) * (k + 0.5)) / n;
    const b = P.add(poly([[x - w, y - 1], [x + w, y - 1], ...Array.from({ length: 11 }, (_, i) => [x + w * Math.cos((i / 10) * Math.PI), y + 1.6 + w * 0.86 * Math.sin((i / 10) * Math.PI)])]), lin(x - w, 0, x + w, 0, [[0, C[0]], [0.4, C[1]], [1, C[2]]]), line, { lw: 1.3 });
    P.detail(ell(x, y + 1, w * 0.46, w * 0.34), rgba(C[3], 0.3), { clip: b });
  }
}

// ---------- timber, glass, cloth ----------
export function beam(P, pts, w, C = WOOD, { lw = 1.7, grain = true, seed = 1 } = {}) {
  const l = pts.length > 2 ? cr(pts, false, 6) : pts;
  const b = P.add(poly(ribbon(l, () => w / 2, { n: 1 })), C[1], true, { lw });
  const [a, z] = [l[0], l.at(-1)];
  const [dx, dy] = [z[0] - a[0], z[1] - a[1]];
  const n = Math.hypot(dx, dy) || 1;
  let [nx, ny] = [-dy / n, dx / n];
  if (nx + ny * 1.4 > 0) [nx, ny] = [-nx, -ny];
  const off = (k) => l.map(([x, y]) => [x + nx * k, y + ny * k]);
  P.stroke(off(w * 0.3), rgba(C[0], 0.75), w * 0.22, { clip: b });
  P.stroke(off(-w * 0.32), rgba(C[2], 0.9), w * 0.4, { clip: b });
  if (grain && w > 6) P.stroke(off(w * 0.02 * hash(seed)), rgba(C[3], 0.28), 1, { clip: b });
  return b;
}
export function planksDown(P, clip, x0, y0, x1, y1, w, C = WOOD, seed = 1) {
  for (let x = x0, k = 0; x < x1; x += w, k++) {
    P.detail(rect(x, y0, w, y1 - y0), mixHex(C[1], hash(seed + k) > 0.5 ? C[0] : C[2], 0.28 * hash(seed + k * 2)), { clip });
    P.stroke([[x, y0], [x, y1]], rgba(C[3], 0.5), 1.2, { clip });
    P.stroke([[x + 1.4, y0], [x + 1.4, y1]], rgba(C[0], 0.5), 0.9, { clip });
    if (hash(seed + k * 3) > 0.4) P.stroke(cr([[x + w * 0.5, y0 + (y1 - y0) * 0.15], [x + w * 0.62, (y0 + y1) / 2], [x + w * 0.48, y1 - (y1 - y0) * 0.1]], false, 4), rgba(C[3], 0.35), 0.9, { clip });
  }
}
// A window with somebody living behind it: warm glass, one bar across, lace tied back either side, something on the sill.
export function pane(P, x, y, w, h, { arch = true, C = STONE, lit = 1, seed = 1, sill = true, box = null, lw = 1.5 } = {}) {
  const r = w / 2;
  const shape = (e) => {
    if (arch) {
      const p = new Path2D();
      p.moveTo(x - r - e, y + e);
      p.lineTo(x - r - e, y - h + r);
      p.arc(x, y - h + r, r + e, Math.PI, 0);
      p.lineTo(x + r + e, y + e);
      p.closePath();
      return p;
    }
    return soft(x - r - e, y - h - e, w + e * 2, h + e * 2, 2.6);
  };
  P.add(shape(3.4), lin(x - r, y - h, x + r, y, [[0, C[0]], [0.4, mixHex(C[0], C[1], 0.7)], [1, C[2]]]), true, { lw });
  const g = P.add(shape(0), lit ? lin(0, y - h, 0, y, [[0, '#f0a078'], [0.4, '#ffc870'], [1, '#fff0b8']]) : lin(0, y - h, 0, y, [[0, '#8c7c9c'], [1, '#b89cac']]), true, { lw: 1 });
  // what's on the sill inside, against the lamp: a plant, a jar, a candle
  const t = Math.floor(hash(seed * 3.7 + x) * 3);
  const q = x + r * (hash(seed + x) > 0.5 ? 0.26 : -0.26);
  if (lit && w > 12) {
    if (t === 0) {
      for (const a of [-0.7, 0, 0.7]) P.detail(poly(ribbon(cr([[q, y - 5], [q + a * 3, y - 10], [q + a * 8, y - 13]], false, 4), (u) => 1.7 * (1 - u * 0.7), { n: 2 })), rgba('#a8704c', 0.6), { clip: g });
      P.detail(soft(q - 3, y - 6, 6, 7, 1.4), rgba('#b8684c', 0.7), { clip: g });
    } else if (t === 1) P.detail(smooth([[q - 4, y + 1], [q - 4.6, y - 5], [q - 2, y - 8], [q - 2.4, y - 10.5], [q + 2.4, y - 10.5], [q + 2, y - 8], [q + 4.6, y - 5], [q + 4, y + 1]], 4), rgba('#c07850', 0.55), { clip: g });
    else P.detail(ell(q, y - h * 0.4, r * 0.5, r * 0.6), rad(q, y - h * 0.4, r * 0.7, [[0, '#ffffff'], [1, rgba('#fff0b8', 0)]]), { clip: g });
  }
  // lace
  if (lit && w > 12) for (const s of [-1, 1]) P.detail(poly(cr([[x + s * (r + 1), y - h - 2], [x + s * r * 0.06, y - h - 2], [x + s * r * 0.3, y - h * 0.62], [x + s * r * 0.86, y - h * 0.34], [x + s * r * 0.78, y + 1], [x + s * (r + 2), y + 1]], true, 5)), lin(0, y - h, 0, y, [[0, rgba('#fff6e8', 0.95)], [1, rgba('#ffe0d0', 0.8)]]), { clip: g });
  const bar = rgba(mixHex(C[2], C[3], 0.5), 0.95);
  if (w > 12) P.stroke([[x, y - h], [x, y]], bar, 1.7, { clip: g });
  P.stroke([[x - r, y - h * 0.52], [x + r, y - h * 0.52]], bar, 1.7, { clip: g });
  P.detail(poly([[x - r * 0.9, y - h * 0.1], [x - r * 0.4, y - h * 0.1], [x + r * 0.5, y - h], [x, y - h]]), rgba('#ffffff', 0.22), { clip: g });
  if (sill) course(P, x - r - 5, y + 1, w + 10, 4.8, C, { lw: 1.3 });
  if (box) blooms(P, x, y + 3, w + 8, box, seed);
  return g;
}
// a box of flowers in full cry, hung under a window: `w` wide, its rim at y
export function blooms(P, x, y, w, cols, seed = 1) {
  for (let k = 0; k < 4; k++) {
    const a = x - w / 2 + (w * (k + 0.5)) / 4;
    P.detail(poly(ribbon(cr([[a, y + 2], [a + 2 * (hash(seed + k) - 0.5), y + 9], [a + 4 * (hash(seed + k * 3) - 0.5), y + 13 + 5 * hash(k + seed * 2)]], false, 4), (u) => 2.6 * (1 - u * 0.8), { n: 2 })), '#7cc08c');
  }
  crown(P, x, y - 2, w * 0.46, 3.4, 13, 3.8, ['#d4f0a0', '#8ccc8c', '#54a488'], seed, { line: true, gloss: 0.3 });
  P.add(soft(x - w / 2, y + 1, w, 7, 2.4), lin(0, y + 1, 0, y + 8, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.3 });
  const n = Math.round(w / 4.6);
  for (let k = 0; k < n; k++) {
    const [a, b, c] = [x - w * 0.46 + (w * 0.92 * (k + 0.5)) / n, y - 2 - 5 * hash(seed + k * 2.3), cols[k % cols.length]];
    for (let j = 0; j < 5; j++) P.detail(ell(a + Math.cos(j * 1.257 + k) * 1.7, b + Math.sin(j * 1.257 + k) * 1.7, 1.5, 1.5), c);
    P.detail(ell(a, b, 1, 1), '#fff2b0');
  }
}
// One crooked plastered storey between four corners [[x, y] bottom left, bottom right, top right, top left], its timbers
// grown to the shape they're in: stout posts, bent braces, the plaster gone here and there to the stone under it.
export function storey(P, [A, B, Ct, Dt], C, { seed = 1, braces = true, foot = true } = {}) {
  const on = (u, v) => [lerp(lerp(A[0], B[0], u), lerp(Dt[0], Ct[0], u), v), lerp(lerp(A[1], B[1], u), lerp(Dt[1], Ct[1], u), v)];
  const s = poly([A, B, Ct, Dt]);
  const [y0, y1] = [Math.min(Ct[1], Dt[1]), Math.max(A[1], B[1])];
  P.add(s, lin(A[0], 0, B[0], 0, [[0, mixHex(C[1], C[0], 0.6)], [0.45, C[1]], [1, mixHex(C[1], C[2], 0.8)]]), true, { lw: 2 });
  // brushed on by hand: soft broad patches, light and deep
  for (let k = 0; k < 9; k++) {
    const [x, y] = on(0.1 + 0.8 * hash(k * 2.1 + seed), 0.08 + 0.84 * hash(k * 3.3 + seed));
    P.detail(ell(x, y, 12 + 9 * hash(k), 6 + 5 * hash(k + seed), (hash(k * 5) - 0.5) * 0.6), rgba(k % 2 ? C[0] : C[2], 0.26), { clip: s, blur: 3 });
  }
  for (const [u, v] of [[0.14 + 0.1 * hash(seed), 0.2], [0.84 - 0.1 * hash(seed * 3), 0.74]]) {
    const [x, y] = on(u, v);
    const gone = P.detail(poly(cr([[x - 11, y - 3], [x - 4, y - 8], [x + 6, y - 6], [x + 11, y + 1], [x + 5, y + 7], [x - 5, y + 6]], true, 4)), mixHex(STONE[2], C[2], 0.3), { clip: s });
    P.detail(soft(x - 9, y - 5, 11, 5.4, 1.4), mixHex(STONE[1], C[1], 0.2), { clip: [s, gone] });
    P.detail(soft(x + 3, y - 5, 12, 5.4, 1.4), mixHex(STONE[0], C[1], 0.3), { clip: [s, gone] });
    P.detail(soft(x - 3, y + 1.4, 12, 5.4, 1.4), mixHex(STONE[1], C[1], 0.1), { clip: [s, gone] });
  }
  P.detail(poly([on(0, 1), on(1, 1), on(1, 0.84), on(0, 0.84)]), lin(0, y0, 0, y0 + (y1 - y0) * 0.18, [[0, rgba(C[4], 0.42)], [1, rgba(C[4], 0)]]), { clip: s });
  if (braces) for (const [a, b] of [[0.07, 0.3], [0.93, 0.7]]) {
    const [p, q, m] = [on(a, 0.46), on(b, 0.9), on(lerp(a, b, 0.2), 0.8)];
    beam(P, [p, m, q], 6.4, WOOD, { lw: 1.4, seed: a * 9 });
  }
  for (const u of [0.03, 0.97]) beam(P, [on(u, -0.02), on(u, 1.02)], 8.4, WOOD, { lw: 1.5, seed: u * 7 });
  if (foot) beam(P, [on(-0.04, 0.02), on(1.04, 0.02)], 8.6, WOOD, { lw: 1.6, seed });
  return on;
}
// a strip of awning: stripes of cloth from its rail at y0 out to a scalloped edge at y1
export function awningCloth(P, x0, x1, y0, y1, [A, B], { n = 7, flare = 6, lw = 2 } = {}) {
  const W = x1 - x0;
  const X = (u, v) => lerp(lerp(x0 + flare, x0, v), lerp(x1 - flare, x1, v), u);
  const edge = [];
  // (its hem: round scallops, one a stripe)
  for (let k = 0; k < n; k++) for (let j = 0; j <= 8; j++) edge.push([X((k + 0.03 + 0.94 * (j / 8)) / n, 1), y1 + 7.4 * Math.sqrt(Math.max(0, 1 - ((j - 4) / 4) ** 2))]);
  const s = P.add(poly([[X(0, 0), y0], [X(1, 0), y0], [X(1, 1), y1], ...edge.reverse(), [X(0, 1), y1]]), A[1], true, { lw });
  for (let k = 0; k < n; k++) {
    const c = k % 2 ? B : A;
    P.detail(poly([[X(k / n, 0), y0 - 2], [X((k + 1) / n, 0), y0 - 2], [X((k + 1) / n, 1), y1], [X((k + 1) / n, 1), y1 + 10], [X(k / n, 1), y1 + 10], [X(k / n, 1), y1]]), lin(0, y0, 0, y1 + 6, [[0, c[0]], [0.4, c[1]], [1, mixHex(c[1], c[2], 0.6)]]), { clip: s });
    if (k) P.stroke([[X(k / n, 0), y0], [X(k / n, 1), y1 + 2]], rgba(A[4], 0.16), 1.2, { clip: s });
  }
  P.stroke([[X(0, 1), y1], [X(1, 1), y1]], rgba(A[4], 0.2), 1.3, { clip: s });
  P.detail(poly([[X(0, 0), y0], [X(1, 0), y0], [X(1, 0.2), lerp(y0, y1, 0.2)], [X(0, 0.2), lerp(y0, y1, 0.2)]]), rgba('#ffffff', 0.4), { clip: s });
  void W;
  return s;
}
export const bolt = (P, x, y, r = 1.5, C = IRON) => {
  P.add(ell(x, y, r, r), C[1], true, { lw: 0.9 });
  P.detail(ell(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4), rgba('#ffffff', 0.8));
};
