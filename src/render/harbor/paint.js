// Pastel Harbor's own paints: black tarred ship's timber, the cheerful enamel slapped over it by people in a hurry
// (brushmarks, a ragged edge where the ladder ended, drips), words done with a fat brush over older words, brass and rope.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, drawPiece, drawPlanted, lerp, piece, OWN } from '../bossart/kit.js';
import { nibShapes, nibWide } from '../nibletters.js';

// (the darkest line anything here is drawn with: a soft plum. A piece's outline is its own colour, OWN in bossart/kit.js)
export const INK = '#6d5f90';
// [light, body, shade, deep, ink]
export const TAR = ['#b3a8cf', '#7f739f', '#675a88', '#54486f', '#463b60'];
export const PAINTS = {
  pink: ['#fff0f0', '#ffb6c6', '#f388a8', '#c85888', '#9a4a7c'],
  mint: ['#f0fff0', '#aeeccb', '#74cfae', '#3e988e', '#2f7a80'],
  butter: ['#fffce0', '#ffe48c', '#f6c052', '#cc8438', '#9c6238'],
  sky: ['#eefaff', '#a8daff', '#72b2ee', '#4478c4', '#3c5a9c'],
  lilac: ['#faf0ff', '#d8bfff', '#b08ee8', '#7858b6', '#5c4892'],
  coral: ['#ffe8d8', '#ffa084', '#f26c5c', '#b63c54', '#903a58'],
  cream: ['#ffffff', '#fff4de', '#f0d8b8', '#c49c90', '#8c6878'],
};
PAINTS.tar = TAR;
export const BRASS = ['#fffad0', '#fcd25c', '#e09a30', '#9c5626', '#8a5034'];
export const RAW = ['#ffe8c4', '#e6b684', '#ba7f58', '#7a4c46', '#6e4a50'];
export const ROPE = ['#fff2cc', '#e8c48c', '#b08658', '#6e4a44', '#7a5850'];
export const IRON = ['#d2dcec', '#8a94b0', '#56608a', '#343a60', '#46507c'];
export const SAIL = ['#ffffff', '#fff6e6', '#f0dcc8', '#c8a8a4', '#947488'];
export const STONE = ['#fff0dc', '#e4ccbc', '#bca4a4', '#86748a', '#6c5f80'];
export const SEA = ['#d8fff0', '#7cdcd0', '#3cacb8', '#23789c', '#1a4a7a'];
export const VIOLET = ['#f0dcff', '#b088f0', '#7850c4', '#4a2e8c', '#44327c'];

export const hash = (n) => {
  const s = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return s - Math.floor(s);
};
export const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const placed = (how) => (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  how(ctx, pc);
  ctx.restore();
};
export const at = placed(both);
// something standing on a floor: cut off just under its own floor line
export const stand = placed((ctx, pc) => drawPlanted(ctx, pc, 1.5));
const GLOWS = new Map();
export function glow(ctx, x, y, r, c, a, ry = r) {
  if (a <= 0.005 || r <= 0.5) return;
  let s = GLOWS.get(c);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = 96;
    const g = s.getContext('2d');
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [o, k] of [[0, 1], [0.3, 0.6], [0.6, 0.22], [1, 0]]) gr.addColorStop(o, rgba(c, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 96, 96);
    GLOWS.set(c, s);
  }
  const k = ctx.globalAlpha;
  ctx.globalAlpha = k * Math.min(1, a);
  ctx.drawImage(s, x - r, y - ry, r * 2, ry * 2);
  ctx.globalAlpha = k;
}
export const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
// a box with its corners eased off
export const soft = (x, y, w, h, r = 3) => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};
export const smooth = (pts, n = 5) => poly(cr(pts, true, n));

// ---------- timber and enamel ----------
// The grain and seams of planks running across a shape: `ys` the seam lines, each a list of points (bowed how the
// shape bows); light just under each seam, butt joints here and there.
export function seams(P, clip, lines, C, { seed = 1, joints = true, k = 1 } = {}) {
  lines.forEach((l, i) => {
    const c = cr(l, false, 6);
    P.stroke(c, rgba(C[3], 0.62), 1.3 * k, { clip });
    P.stroke(c.map(([x, y]) => [x, y + 1.3 * k]), rgba(C[0], 0.4), 0.9 * k, { clip });
    if (joints && lines[i + 1]) {
      const n = cr(lines[i + 1], false, 6);
      for (let j = 0; j < 2; j++) {
        const u = Math.floor((0.12 + 0.36 * j + 0.3 * hash(seed + i * 3.1 + j)) * (c.length - 1));
        P.stroke([c[u], n[u]], rgba(C[3], 0.5), 1 * k, { clip });
        for (const q of [-3, 3]) P.detail(ell(c[u][0] + q * k, lerp(c[u][1], n[u][1], 0.5), 0.8 * k, 0.8 * k), rgba(C[4], 0.5), { clip });
      }
    }
  });
}
// Wet enamel over a shape: pale above, deeper below, long brushmarks along `a`, a bright window of gloss.
export function enamel(P, shape, C, [x0, y0, x1, y1], { seed = 1, line = true, lw = 2.2, a = 0, marks = 12, clip = null, shine = 0.55, lc } = {}) {
  const clips = clip ? [].concat(clip, shape) : shape;
  P.add(shape, lin(0, y0, 0, y1, [[0, mixHex(C[1], C[0], 0.45)], [0.4, C[1]], [1, mixHex(C[1], C[2], 0.85)]]), line, { lw, ...(lc ? { lc } : {}), ...(clip ? { clip } : {}) });
  const [w, h] = [x1 - x0, y1 - y0];
  for (let k = 0; k < marks; k++) {
    const x = lerp(x0, x1, hash(seed + k * 1.7));
    const y = lerp(y0, y1, hash(seed + k * 2.9));
    const l = (a ? h : w) * (0.2 + 0.4 * hash(seed + k * 4.1));
    const pts = a ? [[x, y - l / 2], [x + 2 * (hash(k) - 0.5), y], [x, y + l / 2]] : [[x - l / 2, y], [x, y + 1.6 * (hash(k) - 0.5)], [x + l / 2, y]];
    P.stroke(cr(pts, false, 4), rgba(k % 3 ? C[0] : C[2], k % 3 ? 0.32 : 0.24), 1.2 + 2.6 * hash(seed + k * 5.3), { clip: clips });
  }
  if (shine) P.detail(ell(x0 + w * 0.3, y0 + h * 0.12, w * 0.24, Math.min(h * 0.07, 5)), rgba('#ffffff', shine), { clip: clips, blur: 1.2 });
}
// Where the paint stops: a ragged line left by a brush, [x0, x1] at y, `up` -1 if the paint lies above the line (its
// drips run down over the tar) or 1 if below it (bristle ends stick up).
export function brushEdge(x0, x1, y, seed, { amp = 5, step = 5, up = -1 } = {}) {
  const out = [];
  for (let x = x0, k = 0; x < x1 + step; x += step, k++) {
    // (long easy waves and small soft scallops, as a loaded brush leaves it: never a saw's teeth)
    const b = Math.sin(x * 0.041 + seed) * amp * 0.75 + Math.sin(x * 0.113 + seed * 2) * amp * 0.4;
    out.push([Math.min(x, x1), (typeof y === 'function' ? y(x) : y) + b + up * Math.abs(Math.sin(x * 0.29 + seed * 3)) * amp * 0.3]);
  }
  return out;
}
// Drips of wet paint running down from (x, y), `l` long.
export function drip(P, x, y, l, w, C, o = {}) {
  P.detail(poly(ribbon([[x, y - w], [x + 0.3, y + l * 0.5], [x, y + l]], (u) => w * (u < 0.7 ? 1 - 0.35 * u : 0.78 + 0.9 * Math.sin(Math.PI * Math.min(1, (u - 0.7) / 0.42))), { n: 6 })), o.c ?? mixHex(C[1], C[2], 0.45), o);
  P.detail(ell(x - w * 0.16, y + l - w * 0.3, w * 0.16, w * 0.34), rgba('#ffffff', 0.85), o);
}
// A plain board [x, y, w, h] in C, its ends cut by eye.
export function board(P, x, y, w, h, n, C = RAW, { lw = 1.6, nails = true, grain = 3 } = {}) {
  const j = (k) => (hash(n * 7 + k) - 0.5) * Math.min(2, Math.min(w, h) * 0.12);
  const b = poly([[x + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]]);
  const long = w >= h;
  const t = hash(n * 3.3) * 0.28;
  P.add(b, long ? lin(0, y, 0, y + h, [[0, mixHex(C[1], C[0], 0.5)], [0.5, mixHex(C[1], C[2], t)], [1, mixHex(C[1], C[2], 0.6 + t)]]) : lin(x, 0, x + w, 0, [[0, mixHex(C[1], C[0], 0.4)], [0.5, mixHex(C[1], C[2], t)], [1, mixHex(C[1], C[2], 0.7 + t)]]), true, { lw });
  for (let k = 0; k < grain; k++) {
    const u = (k + 0.7) / (grain + 0.4);
    const q = (i) => (hash(n * 2 + k * 5 + i) - 0.5) * 1.5;
    P.stroke(cr(long ? [[x + w * 0.05, y + h * u + q(1)], [x + w * 0.5, y + h * u + q(2)], [x + w * 0.95, y + h * u + q(3)]] : [[x + w * u + q(1), y + h * 0.05], [x + w * u + q(2), y + h * 0.5], [x + w * u + q(3), y + h * 0.95]], false, 4), rgba(C[3], 0.32), 0.8, { clip: b });
  }
  if (nails) for (const u of [0, 1]) P.detail(long ? ell(x + 3.4 + (w - 6.8) * u, y + h * 0.5, 1, 1) : ell(x + w * 0.5, y + 3.4 + (h - 6.8) * u, 1, 1), C[4]);
  return b;
}
// a rope, twisted, along points
export function rope(P, pts, w = 3, C = ROPE, lw = 1.2) {
  const l = cr(pts, false, 10);
  const b = poly(ribbon(l, () => w, { n: 1 }));
  P.add(b, C[1], true, { lw });
  let d = 0;
  for (let i = 1; i < l.length; i++) {
    d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    if (d > w * 1.15) {
      d = 0;
      const a = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]) + 0.8;
      P.stroke([[l[i][0] - Math.cos(a) * w, l[i][1] - Math.sin(a) * w], [l[i][0] + Math.cos(a) * w, l[i][1] + Math.sin(a) * w]], rgba(C[3], 0.7), 0.8, { clip: b });
    }
  }
  return b;
}
// a live rope, drawn each frame
export function cord(ctx, pts, w = 2.4, C = ROPE) {
  const path = new Path2D();
  pts.forEach(([x, y], i) => {
    if (!i) path.moveTo(x, y);
    else if (i < pts.length - 1) path.quadraticCurveTo(x, y, (x + pts[i + 1][0]) / 2, (y + pts[i + 1][1]) / 2);
    else path.lineTo(x, y);
  });
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [c, k] of [[C[4], w + 2], [C[1], w], [rgba(C[0], 0.8), w * 0.35]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = k;
    ctx.stroke(path);
  }
}

// ---------- words ----------
// Pastel Harbor's own hand (2026-12-16, the player: "unique font matching its own area"): the fat slab letters every ship
// has her name in, laid on in house paint by somebody humming. `fat` a little bolder or lighter for one sign.
export const HAND = { thick: 0.235, thin: 0.125, serif: 'slab', slab: 0.155, gap: 0.17, bounce: 0.035, blunt: 0.5 };
export const wordWide = (word, size) => nibWide(word, size, HAND);
export function brushWord(P, word, cx, y, size, c, { seed = 1, drips = 1, clip = null, wet = true, hi = '#ffffff', edge = null, alpha = 1 } = {}) {
  const o = { ...(clip ? { clip } : {}), ...(alpha < 1 ? { alpha } : {}) };
  const { shapes, foot } = nibShapes(word, cx, y, size, HAND, seed);
  const path = new Path2D();
  for (const s of shapes) for (const pts of s.inner ? [s.pts, s.inner] : [s.pts]) {
    pts.forEach(([x, yy], i) => (i ? path.lineTo(x, yy) : path.moveTo(x, yy)));
    path.closePath();
  }
  // each stroke by itself, so where two cross nothing is cut out
  const one = (s) => {
    const p = new Path2D();
    for (const pts of s.inner ? [s.pts, s.inner] : [s.pts]) {
      pts.forEach(([x, yy], i) => (i ? p.lineTo(x, yy) : p.moveTo(x, yy)));
      p.closePath();
    }
    return p;
  };
  const ps = shapes.map((s) => [one(s), s.inner ? 'evenodd' : 'nonzero']);
  if (edge) for (const [p] of ps) P.detail(p, rgba(edge.startsWith('#') ? edge : TAR[3], 0), { ...o, stroke: edge, slw: Math.max(1.6, size * 0.13), rule: 'evenodd' });
  for (const [p, rule] of ps) P.detail(p, c, { ...o, rule });
  // a run or two of wet paint from the foot of a letter
  for (let k = 0; k < drips && foot.length; k++) {
    const [x, yy] = foot[Math.floor(hash(seed + k * 9.3) * foot.length)];
    const l = size * (0.2 + 0.22 * hash(seed + k * 4.7));
    P.detail(poly(ribbon([[x, yy - size * 0.1], [x, yy + l]], (u) => size * (0.1 + 0.05 * Math.max(0, u - 0.5)), { n: 4 })), c, o);
  }
  // light along the top of each stroke, while it's wet
  if (wet) for (const [p, rule] of ps) P.detail(p, lin(0, y - size, 0, y, [[0, rgba(hi, 0.34)], [0.42, rgba(hi, 0)]]), { ...o, rule });
}
// A painted signboard centred on (cx, cy): one thick plank with eased corners, enamel on its face and a lip of bare wood
// round it, the word in the harbor's hand, a brass nail at either end. Its edge is its own wood: no frame.
export function sign(P, word, cx, cy, size, { C = PAINTS.cream, c = TAR[3], pad = 8, seed = 3, drips = 1, was = null, h = null } = {}) {
  size *= 0.86;
  const w = wordWide(word, size) + pad * 2 + size * 1.1;
  const hh = h ?? size * 1.8;
  const [x0, y0] = [cx - w / 2, cy - hh / 2];
  P.add(soft(x0 - 2.4, y0 - 1.8, w + 4.8, hh + 4.6, 5), lin(0, y0 - 2, 0, y0 + hh + 3, [[0, RAW[0]], [0.5, RAW[1]], [1, RAW[2]]]), true, { lw: 1.7 });
  P.detail(soft(x0, y0 + 0.4, w, hh + 1, 3.6), rgba(RAW[3], 0.34));
  const b = soft(x0, y0, w, hh - 0.2, 3.6);
  enamel(P, b, C, [x0, y0, x0 + w, y0 + hh], { seed, marks: 5, line: false, shine: 0 });
  P.stroke([[x0 + 5, y0 + 1.5], [x0 + w - 5, y0 + 1.5]], rgba('#ffffff', 0.85), 1.2, { clip: b });
  if (was) brushWord(P, was, cx + size * 0.1, cy + size * 0.5, size, rgba(TAR[2], 0.12), { seed: seed + 5, drips: 0, wet: false, clip: b });
  brushWord(P, word, cx, cy + size * 0.5, size, c, { seed, drips, clip: b });
  for (const q of [-1, 1]) {
    P.detail(ell(cx + q * (w / 2 - 4.4), cy, 1.6, 1.6), BRASS[3]);
    P.detail(ell(cx + q * (w / 2 - 4.4) - 0.3, cy - 0.4, 1.1, 1.1), BRASS[1]);
  }
  return [w, hh];
}

// ---------- things the fleet is full of ----------
// a round window: brass ring, dark glass with the sky in it (`lit` 0 dark, 1 lamplit inside)
export function porthole(P, x, y, r, { C = BRASS, lit = 0, glass = true } = {}) {
  P.add(ell(x, y, r + r * 0.32, r + r * 0.32), lin(x - r, y - r, x + r, y + r, [[0, C[0]], [0.4, C[1]], [1, C[3]]]), true, { lw: 1.6 });
  for (let k = 0; k < 6; k++) P.detail(ell(x + Math.cos(k * TAU / 6 + 0.5) * r * 1.16, y + Math.sin(k * TAU / 6 + 0.5) * r * 1.16, r * 0.07 + 0.3, r * 0.07 + 0.3), C[4]);
  const g = P.add(ell(x, y, r, r), glass ? (lit ? rad(x, y, r, [[0, '#fff6c0'], [0.6, '#ffce68'], [1, '#e88838']]) : lin(x, y - r, x, y + r, [[0, '#46406e'], [0.55, '#6c62a0'], [1, '#e0a0b0']])) : TAR[4], true, { lw: 1.2 });
  if (glass) {
    P.stroke(cr([[x - r * 0.62, y + r * 0.1], [x - r * 0.5, y - r * 0.42], [x - r * 0.04, y - r * 0.66]], false, 5), rgba('#ffffff', 0.85), r * 0.2, { clip: g });
    P.detail(ell(x + r * 0.42, y + r * 0.44, r * 0.14, r * 0.14), rgba('#ffffff', 0.6), { clip: g });
  }
  return g;
}
// the daisy somebody painted over every skull: petals round a yolk, two sockets still showing if `peek`
export function daisy(P, x, y, r, { c = '#ffffff', yolk = BRASS[1], n = 9, peek = false, clip, seed = 1 } = {}) {
  if (peek) {
    // what's under it: the old white skull, in paler tar
    const s = smooth([[x - r * 1.02, y - r * 0.3], [x - r * 0.62, y - r * 1.12], [x + r * 0.62, y - r * 1.12], [x + r * 1.02, y - r * 0.3], [x + r * 0.62, y + r * 0.5], [x + r * 0.46, y + r * 1.1], [x - r * 0.46, y + r * 1.1], [x - r * 0.62, y + r * 0.5]]);
    P.detail(s, rgba('#fff6e4', 0.5), { clip });
    for (const q of [-1, 1]) {
      P.stroke([[x - q * r * 1.5, y + r * 0.6], [x + q * r * 1.5, y + r * 1.7]], rgba('#fff6e4', 0.5), r * 0.26, { clip });
    }
  }
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + seed;
    const l = r * (0.86 + 0.16 * hash(seed + k));
    P.add(ell(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, l * 0.44, r * 0.25, a), k % 2 ? c : mixHex(c, '#ffc0d0', 0.16), true, { lw: 1, clip, ...(clip ? { lineClip: clip } : {}) });
  }
  P.add(ell(x, y, r * 0.34, r * 0.32), rad(x - r * 0.1, y - r * 0.1, r * 0.4, [[0, BRASS[0]], [1, yolk]]), true, { lw: 1 });
}
// A few flowers stuffed in something's mouth at (0, 0), standing up and leaning over it.
export function posy(P, n, r, seed = 1, cols = ['#ffffff', '#ff8ca4', '#ffe070', '#c8a0ff']) {
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (n === 1 ? 0 : lerp(-0.95, 0.95, k / (n - 1))) + (hash(seed + k) - 0.5) * 0.2;
    const l = r * (1.5 + 0.7 * hash(seed + k * 2));
    const [x, y] = [Math.cos(a) * l, Math.sin(a) * l];
    P.stroke(cr([[0, 0], [x * 0.4, y * 0.62], [x, y]], false, 5), '#2c6c58', 2.4);
    P.stroke(cr([[0, 0], [x * 0.4, y * 0.62], [x, y]], false, 5), '#6cc47c', 1.3);
    P.add(ell(x * 0.5 + 2, y * 0.5, r * 0.3, r * 0.13, a + 0.8), '#58b070', true, { lw: 0.9 });
  }
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (n === 1 ? 0 : lerp(-0.95, 0.95, k / (n - 1))) + (hash(seed + k) - 0.5) * 0.2;
    const l = r * (1.5 + 0.7 * hash(seed + k * 2));
    const c = cols[(k + Math.floor(seed)) % cols.length];
    for (let j = 0; j < 5; j++) {
      const b = (j / 5) * TAU + k;
      P.add(ell(Math.cos(a) * l + Math.cos(b) * r * 0.3, Math.sin(a) * l + Math.sin(b) * r * 0.3, r * 0.27, r * 0.2, b), c, true, { lw: 0.9 });
    }
    P.detail(ell(Math.cos(a) * l, Math.sin(a) * l, r * 0.17, r * 0.17), BRASS[1]);
  }
}
// a furled sail on its yard from x0 to x1 at y: plump canvas, tied every so often; `C` its cloth
export function furled(P, x0, x1, y, h, C = SAIL, seed = 1, ties = ROPE) {
  const n = Math.max(2, Math.round((x1 - x0) / 30));
  const M = 14;
  const top = [];
  const bot = [];
  for (let k = 0; k <= n * M; k++) {
    const u = k / (n * M);
    const s = Math.abs(Math.sin(u * n * Math.PI)) ** 0.75;
    const e = Math.sqrt(Math.min(1, u * 7, (1 - u) * 7));
    const r = Math.min(n - 1, Math.floor(u * n));
    top.push([lerp(x0, x1, u), y + 1]);
    bot.push([lerp(x0, x1, u), y + h * (0.46 + 0.5 * s * (0.86 + 0.26 * hash(seed + r))) * (0.3 + 0.7 * e)]);
  }
  const s = poly([...top, ...bot.slice().reverse()]);
  P.add(s, lin(0, y, 0, y + h, [[0, mixHex(C[1], C[2], 0.6)], [0.3, C[0]], [0.65, C[1]], [1, C[2]]]), true, { lw: 1.8 });
  // each roll gathered in at its ties, the cloth running from one to the next in soft swags
  for (let k = 0; k < n; k++) {
    const [a, b] = [lerp(x0, x1, k / n), lerp(x0, x1, (k + 1) / n)];
    const m = (a + b) / 2;
    for (const [v, w, q] of [[0.34, 1.8, 0.34], [0.62, 2.2, 0.28]]) P.detail(poly(ribbon([[a + 1, y + h * 0.26], [a + (b - a) * 0.22, y + h * v * 0.95], [m, y + h * (v + 0.08)], [b - (b - a) * 0.22, y + h * v * 0.95], [b - 1, y + h * 0.26]], (u) => w * Math.sin(Math.PI * u) + 0.1, { n: 7 })), rgba(C[3], q), { clip: s });
    P.detail(poly(ribbon([[a + 5, y + h * 0.3], [m, y + h * 0.28], [b - 5, y + h * 0.3]], (u) => 2.6 * Math.sin(Math.PI * u) + 0.1, { n: 6 })), rgba('#ffffff', 0.6), { clip: s, blur: 0.6 });
  }
  for (let k = 1; k < n; k++) {
    const x = lerp(x0, x1, k / n);
    P.add(poly([[x - 1.7, y - 5], [x + 1.7, y - 5], [x + 1.5, y + h * 0.6], [x - 1.5, y + h * 0.6]]), ties[1], true, { lw: 0.9 });
  }
}
// a ladder from y0 up to 0, `w` between its poles
export const ladder = (h, w = 20, C = 'raw') => piece(`hb:ladder:${h}:${w}:${C}`, [-w / 2 - 6, -10, w / 2 + 6, h + 4], (P) => {
  const K = C === 'raw' ? RAW : PAINTS[C];
  for (let y = 10, k = 0; y < h - 4; y += 13, k++) board(P, -w / 2 - 1, y + (hash(k) - 0.5) * 1.6, w + 2, 4.4, k + 3, K, { lw: 1.4, grain: 1, nails: false });
  for (const q of [-1, 1]) board(P, q * w / 2 - 2.6, -8, 5.2, h + 10, q + 5, K, { lw: 1.6, nails: false });
}, { out: OWN });
