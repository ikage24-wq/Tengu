// Petal Meadow's own paints: the colours of a late golden afternoon, petals with the sun behind them, stems as thick as
// trunks, and words made of petals laid out on a leaf.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, drawPiece, clamp, OWN } from '../bossart/kit.js';
import { BONES } from '../nibletters.js';

// (every outline is the thing's own deeper colour, thin: the player, 2026-12-16, "there is to much ugly dark outlines")
export const SOFT = { out: OWN, lw: 1.9 };
// each [light through it, body, its root, its shade, its deepest]
export const STEM = ['#f0f8a8', '#bce478', '#80c468', '#50a06c', '#3a7e70'];
export const LEAF = ['#f2faac', '#bee876', '#80c868', '#4ea472', '#388074'];
export const POPPY = ['#ffd49c', '#ff9868', '#f86464', '#d04470', '#a0386c'];
export const ROSE = ['#ffece2', '#ffb6c2', '#fa82aa', '#d85698', '#a84488'];
export const BUTTER = ['#fffac8', '#ffe284', '#fdbe50', '#ea8c48', '#c06c50'];
export const CREAM = ['#ffffff', '#fffdf4', '#fff0dc', '#f0d4cc', '#c8a0a8'];
export const HONEY = ['#fff8c8', '#ffe480', '#fbbc50', '#e48c48', '#b8684c'];
export const TWIG = ['#fbe4bc', '#e0b48c', '#b88878', '#946c70'];
export const DRIFT = ['#ffece0', '#ffc6c4', '#fca0b4', '#e078a0', '#b45c98'];

export const hash = (n) => {
  const s = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return s - Math.floor(s);
};
export const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
export const at = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, pc);
  ctx.restore();
};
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

// A petal from its root (x, y) along `a`, `l` long and `w` wide, the sun shining through it: pale at its rim, full at its
// root, two or three broad soft folds running out; `curl` bends its tip.
export function petal(P, x, y, a, l, w, C, { curl = 0, lw = 1.7, veins = 3, tone = 0, line = true, notch = 0 } = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const q = (u, v) => {
    const b = curl * u * u * l;
    return [x + c * u * l - s * (v * w + b), y + s * u * l + c * (v * w + b)];
  };
  const pts = [q(0, -0.1), q(0.22, -0.34), q(0.55, -0.52), q(0.86, -0.4), q(1, -0.14), ...(notch ? [q(1 - notch, 0)] : []), q(1, 0.14), q(0.86, 0.4), q(0.55, 0.52), q(0.22, 0.34), q(0, 0.1)];
  const p = poly(cr(pts, true, 6));
  P.add(p, rad(...q(0, 0), l * 1.06, [[0, mixHex(C[2], C[3], Math.min(1, 0.35 + tone))], [0.35, mixHex(C[2], C[3], tone)], [0.74, mixHex(C[1], C[2], tone)], [1, mixHex(C[0], C[1], tone)]]), line, { lw });
  // (the side turned from the sun)
  if (w > 9) P.detail(poly(ribbon(cr([q(0.04, 0.2), q(0.5, 0.5), q(0.96, 0.22)], false, 5), () => w * 0.24, { n: 1 })), rgba(C[3], 0.3), { clip: p, blur: w * 0.08 });
  for (let k = 0; k < veins && w > 7; k++) {
    const v = veins === 1 ? 0 : (k / (veins - 1) - 0.5) * 0.62;
    P.detail(poly(ribbon(cr([q(0.06, v * 0.2), q(0.45, v * 0.8), q(0.86, v)], false, 5), (u) => Math.max(0.7, w * 0.05) * (1 - u * 0.7), { n: 1 })), rgba(C[3], 0.26), { clip: p });
  }
  if (l > 12) P.detail(poly(ribbon(cr([q(0.36, -0.36), q(0.7, -0.38), q(0.95, -0.12)], false, 5), (u) => Math.max(1.1, w * 0.15) * Math.sin(Math.PI * u) + 0.2, { n: 1 })), rgba('#ffffff', 0.5), { clip: p, blur: w * 0.025 });
  return p;
}
// A stem along a line, round, lit from the left, fine hairs of light down it, joints where its leaves grow.
export function stalk(P, line, w0, w1, { lw = 1.9, joints = [], down = 1 } = {}) {
  const l = cr(line, false, 8);
  const w = (u) => w0 + (w1 - w0) * u;
  const b = poly(ribbon(l, w, { n: 1, caps: false }));
  const x0 = Math.min(...l.map((p) => p[0])) - w0 / 2;
  const x1 = Math.max(...l.map((p) => p[0])) + w0 / 2;
  P.add(b, lin(x0, 0, x1, 0, [[0, STEM[1]], [0.45, STEM[2]], [1, STEM[3]]]), true, { lw });
  const side = (k) => l.map((p, i) => {
    const [a, c] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
    const d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const h = (w(i / (l.length - 1)) / 2) * k * down;
    return [p[0] + ((c[1] - a[1]) / d) * h, p[1] - ((c[0] - a[0]) / d) * h];
  });
  P.stroke(side(0.74), rgba(STEM[4], 0.4), w0 * 0.34, { clip: b, blur: w0 * 0.07 });
  P.stroke(side(-0.42), rgba(STEM[0], 0.8), w0 * 0.22, { clip: b, blur: w0 * 0.05 });
  for (const u of joints) {
    const i = Math.round(clamp(u, 0, 1) * (l.length - 1));
    const [x, y] = l[i];
    P.add(ell(x, y, w(u) * 0.55, w(u) * 0.15), lin(x - w0, 0, x + w0, 0, [[0, STEM[0]], [0.5, STEM[1]], [1, STEM[3]]]), true, { lw: lw * 0.8 });
  }
  return b;
}
// blades of grass from (x, y), leaning a little
export function blade(P, x, y, h, lean, w = 3, C = LEAF, lw = 1) {
  P.add(poly(ribbon(cr([[x, y + 1], [x + lean * 0.35, y - h * 0.55], [x + lean, y - h]], false, 5), (u) => w * (1 - u) ** 0.7 + 0.3)), lin(0, y - h, 0, y, [[0, C[0]], [0.5, C[1]], [1, C[3]]]), true, { lw });
}

// ---------- Words of petals ----------
// Petal Meadow's own letters: every stroke is one long petal, pressed flat and laid down, narrow where it was joined to
// its flower, full past its middle, a soft point at its end; a round letter is two petals curled to meet. Nothing else in
// the game is lettered like it (the village's are hedges, the dock's a rope, the beach's shells).
const HAND = { wide: 1.06, gap: 0.2, bounce: 0.05 };
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + BONES[c][0] * HAND.wide + HAND.gap, 0) - HAND.gap) * size;
// Each petal of a word: its middle line, root to tip
export function wordPetals(word, cx, y, size) {
  let px = cx - wordWide(word, size) / 2;
  const out = [];
  [...word].forEach((ch, i) => {
    const [w, ...strokes] = BONES[ch];
    const r = (hash(i * 3.1 + w) - 0.5) * 2 * HAND.bounce;
    const dy = (hash(i * 5.7 + w) - 0.5) * 2 * HAND.bounce * size;
    const q = ([a, b]) => [px + a * HAND.wide * size - b * size * r, y + dy + b * size + a * size * r];
    for (const [kind, ...pts] of strokes) {
      const l = pts.map(q);
      if (kind === '.') out.push([l[0], [l[0][0] + size * 0.02, l[0][1] + size * 0.1]]);
      else if (kind === 'o') {
        const ring = cr(l, true, 6);
        const h = Math.round(ring.length / 2);
        out.push(ring.slice(0, h + 2), [...ring.slice(h), ring[0], ring[1]].reverse());
      } else if (kind === 'c') out.push(cr(l, false, 7));
      else {
        // (a straight stroke bows a hair, as a petal does)
        const [a, b] = [l[0], l[l.length - 1]];
        const k = (hash(out.length * 2.3 + i) - 0.5) * 0.1;
        out.push(cr([a, [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) * k], b], false, 7));
      }
    }
    px += (w * HAND.wide + HAND.gap) * size;
  });
  return out;
}
// The word on its board: one broad pale leaf lying level, its point to one side, the petals laid on it.
export function petalWord(P, word, cx, y, size, { C = ROSE, flip = 1, pad = size * 1.1 } = {}) {
  const w = wordWide(word, size) / 2 + pad;
  const t = y - size * 1.6;
  const b = y + size * 0.62;
  const m = (t + b) / 2;
  const X = (k) => cx + k * w * flip;
  const leaf = poly(cr([[X(-1.02), m + 1], [X(-0.9), t + size * 0.4], [X(-0.45), t], [X(0.2), t - size * 0.02], [X(0.8), t + size * 0.2], [X(1.22), m - size * 0.16], [X(0.84), b - size * 0.2], [X(0.2), b], [X(-0.5), b], [X(-0.92), b - size * 0.34]], true, 7));
  P.add(leaf, lin(0, t, 0, b, [[0, '#fdffe8'], [0.55, '#eef8c8'], [1, '#c8e6a0']]), true, { lw: 1.9 });
  P.detail(ell(cx, b + size * 0.1, w * 1.1, size * 0.5), rgba(LEAF[2], 0.5), { clip: leaf, blur: size * 0.2 });
  P.stroke(cr([[X(-1), m + size * 0.1], [X(0), m + size * 0.2], [X(1.16), m - size * 0.1]], false, 6), rgba(LEAF[2], 0.4), size * 0.1, { clip: leaf });
  for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) P.stroke(cr([[X(k * 0.28), m + size * 0.18], [X(k * 0.28 + 0.1), m + size * 0.18 + s * size * 0.5], [X(k * 0.28 + 0.22), m + size * 0.18 + s * size * 1.2]], false, 4), rgba(LEAF[2], 0.2), size * 0.08, { clip: leaf });
  const L = wordPetals(word, cx, y, size);
  const wide = (l) => {
    let d = 0;
    for (let i = 1; i < l.length; i++) d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    return size * Math.min(0.27, 0.16 + (d / size) * 0.11);
  };
  const one = (l, g) => poly(ribbon(l, (u) => (wide(l) + g) * (0.46 + 0.54 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.02))) * (u > 0.86 ? 1 - ((u - 0.86) / 0.14) ** 2 * 0.55 : 1) + g, { n: 1 }));
  for (const l of L) P.detail(one(l, 0), rgba('#7c9c60', 0.4), { blur: size * 0.05, clip: leaf });
  for (const l of L) {
    const p = one(l, 0);
    // (a hair of the pale board round each, so one laid over another still reads as two)
    P.detail(one(l, size * 0.035), '#f8fce0');
    P.detail(p, lin(0, y - size, 0, y, [[0, '#ee6c98'], [1, '#b04488']]));
    P.stroke(l.slice(Math.floor(l.length * 0.3), Math.ceil(l.length * 0.86)).map(([x, yy]) => [x - size * 0.035, yy - size * 0.03]), rgba('#ffd8dc', 0.55), size * 0.045, { clip: p });
  }
  return L;
}
// a twinkle of light, four soft points
export function spark(ctx, x, y, r, a) {
  if (a <= 0.02) return;
  ctx.globalAlpha = a;
  ctx.fillStyle = '#fffbe0';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * TAU;
    const q = i % 2 ? r * 0.24 : r;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * q, y + Math.sin(an) * q);
  }
  ctx.fill();
  ctx.globalAlpha = 1;
}
