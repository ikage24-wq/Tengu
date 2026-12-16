// Petal Meadow's own paints: the colours of a late golden afternoon, petals with the sun behind them, stems as thick as
// trunks, and words made of petals laid out on a leaf.
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, drawPiece, clamp } from '../bossart/kit.js';
import { LETTERS } from '../canopydoor/carve.js';

export const INK = '#7a3a4c';
export const INKG = '#2f5a48';
export const STEM = ['#f2f8a8', '#b8dc70', '#74b45c', '#3f8454', '#285c4c'];
export const LEAF = ['#f6fbb0', '#c0e270', '#7cbc5c', '#44905a', '#2a6450'];
// [light through it, body, its root, its shade, ink]
export const POPPY = ['#ffd08c', '#ff8858', '#f04c4c', '#b82c50', '#701c40'];
export const ROSE = ['#ffe8dc', '#ffb0bc', '#f87ca4', '#cc4c88', '#782858'];
export const BUTTER = ['#fffbd0', '#ffe480', '#fcbc48', '#dc8034', '#8c4430'];
export const VIOLET = ['#f4dcff', '#cca0f4', '#9c6cdc', '#6c44ac', '#402868'];
export const CREAM = ['#ffffff', '#fff6dc', '#f8dcb8', '#d8a890', '#8c5c5c'];
export const HONEY = ['#fff6b0', '#ffd648', '#f8a42c', '#cc6c24', '#743418'];
export const TWIG = ['#f8d8a4', '#d49c68', '#9c6448', '#643c38'];
export const DRIFT = ['#ffe9d8', '#ffc4c0', '#fb98ac', '#d86c94', '#964874'];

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
// root, veins running out; `curl` bends its tip.
export function petal(P, x, y, a, l, w, C, { curl = 0, lw = 1.5, veins = 3, tone = 0, line = true, notch = 0 } = {}) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const q = (u, v) => {
    const b = curl * u * u * l;
    return [x + c * u * l - s * (v * w + b), y + s * u * l + c * (v * w + b)];
  };
  const pts = [q(0, -0.1), q(0.22, -0.34), q(0.55, -0.52), q(0.86, -0.4), q(1, -0.14), ...(notch ? [q(1 - notch, 0)] : []), q(1, 0.14), q(0.86, 0.4), q(0.55, 0.52), q(0.22, 0.34), q(0, 0.1)];
  const p = poly(cr(pts, true, 6));
  P.add(p, rad(...q(0, 0), l * 1.06, [[0, mixHex(C[2], C[3], 0.35 + tone)], [0.35, mixHex(C[2], C[3], tone)], [0.74, mixHex(C[1], C[2], tone)], [1, mixHex(C[0], C[1], tone)]]), line, { lw, lc: C[4] });
  for (let k = 0; k < veins; k++) {
    const v = veins === 1 ? 0 : (k / (veins - 1) - 0.5) * 0.62;
    P.stroke(cr([q(0.08, v * 0.2), q(0.45, v * 0.8), q(0.84, v)], false, 5), rgba(C[3], 0.28), Math.max(0.7, l * 0.012), { clip: p });
  }
  P.band(p, cr([q(0.5, -0.46), q(0.8, -0.36), q(0.95, -0.1)], false, 4), Math.max(1, w * 0.06), rgba('#ffffff', 0.55), { n: 4 });
  return p;
}
// A stem along a line, round, lit from the left, fine hairs of light down it, joints where its leaves grow.
export function stalk(P, line, w0, w1, { lc = INKG, lw = 1.8, joints = [], down = 1 } = {}) {
  const l = cr(line, false, 8);
  const w = (u) => w0 + (w1 - w0) * u;
  const b = poly(ribbon(l, w, { n: 1, caps: false }));
  const x0 = Math.min(...l.map((p) => p[0])) - w0 / 2;
  const x1 = Math.max(...l.map((p) => p[0])) + w0 / 2;
  P.add(b, lin(x0, 0, x1, 0, [[0, STEM[1]], [0.45, STEM[2]], [1, STEM[3]]]), true, { lw, lc });
  const side = (k) => l.map((p, i) => {
    const [a, c] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
    const d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    const h = (w(i / (l.length - 1)) / 2) * k * down;
    return [p[0] + ((c[1] - a[1]) / d) * h, p[1] - ((c[0] - a[0]) / d) * h];
  });
  P.stroke(side(0.78), rgba(STEM[4], 0.45), w0 * 0.24, { clip: b });
  P.stroke(side(-0.5), rgba(STEM[0], 0.85), w0 * 0.15, { clip: b });
  P.stroke(side(0.12), rgba(STEM[3], 0.35), Math.max(0.8, w0 * 0.05), { clip: b });
  P.stroke(side(-0.16), rgba(STEM[3], 0.28), Math.max(0.8, w0 * 0.04), { clip: b });
  for (const u of joints) {
    const i = Math.round(clamp(u, 0, 1) * (l.length - 1));
    const [x, y] = l[i];
    P.add(ell(x, y, w(u) * 0.55, w(u) * 0.15), lin(x - w0, 0, x + w0, 0, [[0, STEM[0]], [0.5, STEM[1]], [1, STEM[3]]]), true, { lw: lw * 0.8, lc });
  }
  return b;
}
// blades of grass from (x, y), leaning a little
export function blade(P, x, y, h, lean, w = 3, C = LEAF, lw = 1) {
  P.add(poly(ribbon(cr([[x, y + 1], [x + lean * 0.35, y - h * 0.55], [x + lean, y - h]], false, 5), (u) => w * (1 - u) ** 0.7 + 0.3)), lin(0, y - h, 0, y, [[0, C[0]], [0.5, C[1]], [1, C[3]]]), true, { lw, lc: C[4] });
}

// ---------- Words of petals ----------
const GAP = 0.24;
export const wordWide = (word, size) => ([...word].reduce((s, c) => s + LETTERS[c][0] + GAP, 0) - GAP) * size;
// Where each petal of a word lies: [x, y, angle, length, letter, n]
export function wordPetals(word, cx, y, size) {
  let px = cx - wordWide(word, size) / 2;
  const out = [];
  [...word].forEach((ch, i) => {
    const [w, list] = LETTERS[ch];
    for (const [x0, y0, x1, y1] of list) {
      const d = Math.hypot(x1 - x0, y1 - y0) * size;
      const n = Math.max(1, Math.round(d / (size * 0.5)));
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n;
        out.push([px + (x0 + (x1 - x0) * u) * size, y + (y0 + (y1 - y0) * u) * size, Math.atan2(y1 - y0, x1 - x0) + (hash(out.length * 3.3 + i) - 0.5) * 0.24, (d / n) * 1.04, i, out.length]);
      }
    }
    px += (w + GAP) * size;
  });
  return out;
}
// The word on its leaf: a broad leaf lying level, its point to one side, the petals laid on it.
export function petalWord(P, word, cx, y, size, { C = ROSE, flip = 1, pad = size * 1.1 } = {}) {
  const w = wordWide(word, size) / 2 + pad;
  const t = y - size * 1.62;
  const b = y + size * 0.66;
  const X = (k) => cx + k * w * flip;
  const leaf = poly(cr([[X(-1.04), (t + b) / 2 + 1], [X(-0.9), t + size * 0.34], [X(-0.45), t - size * 0.04], [X(0.2), t], [X(0.8), t + size * 0.22], [X(1.22), (t + b) / 2 - size * 0.1], [X(0.84), b - size * 0.2], [X(0.2), b], [X(-0.5), b], [X(-0.92), b - size * 0.3]], true, 7));
  P.add(leaf, lin(0, t, 0, b, [[0, LEAF[2]], [0.5, mixHex(LEAF[2], LEAF[3], 0.45)], [1, LEAF[3]]]), true, { lw: 1.8, lc: LEAF[4] });
  P.stroke(cr([[X(-1), (t + b) / 2], [X(0), (t + b) / 2 + size * 0.1], [X(1.16), (t + b) / 2 - size * 0.06]], false, 6), rgba(LEAF[1], 0.5), 1.5, { clip: leaf });
  for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) P.stroke([[X(k * 0.22), (t + b) / 2 + size * 0.06], [X(k * 0.22 + 0.16), (t + b) / 2 + s * size * 1.1]], rgba(LEAF[1], 0.28), 1, { clip: leaf });
  P.band(leaf, cr([[X(-0.86), t + size * 0.42], [X(-0.4), t + size * 0.12], [X(0.5), t + size * 0.2]], false, 5), 1.6, rgba(LEAF[0], 0.9), { n: 4 });
  const L = wordPetals(word, cx, y, size);
  const one = ([px, py, a, l], g) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const h = l / 2 + g;
    const r = size * 0.115 + g;
    return poly(cr([[px - c * h, py - s * h], [px - s * r - c * h * 0.2, py + c * r - s * h * 0.2], [px + c * h * 0.6 - s * r * 0.9, py + s * h * 0.6 + c * r * 0.9], [px + c * h, py + s * h], [px + c * h * 0.6 + s * r * 0.9, py + s * h * 0.6 - c * r * 0.9], [px + s * r - c * h * 0.2, py - c * r - s * h * 0.2]], true, 4));
  };
  for (const q of L) P.detail(one(q, 1.3), '#1c4438');
  for (const q of L) P.detail(one(q, 0), lin(q[0], q[1] - size * 0.2, q[0], q[1] + size * 0.2, [[0, '#ffffff'], [0.5, C[0]], [1, C[1]]]), { stroke: rgba(C[3], 0.5), slw: 0.5 });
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
