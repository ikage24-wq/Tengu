// The Canopy Door's own paints: colours, the soft glow, and ways of painting this tree's wood, moss and bark.
import { cr, poly, ell, rgba, lin, ribbon, drawPiece, clamp } from '../bossart/kit.js';

export const OUTC = '#3a2214';
export const BARK = ['#b98a5c', '#966440', '#704a2e', '#4e301e', '#321d12'];
export const HEART = ['#ffe6b4', '#f2c484', '#d89c5c', '#a86c3a', '#6e4222'];
export const MOSS = ['#c6ec9a', '#93cf72', '#5fa656', '#3f7c48', '#2b5a3a'];
export const SAP = ['#fff8d0', '#ffdf8a', '#ffb84a', '#e88a26', '#a4541a'];
export const TEAL = ['#e6fff8', '#a4f4e4', '#5ddccc', '#2fa8a4', '#1e6a70'];
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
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
// a soft round light, from a picture of its own (one a colour), so a hundred of them cost nothing
const GLOWS = new Map();
export function glow(ctx, x, y, r, c, a, ry = r) {
  if (a <= 0.005 || r <= 0.5) return;
  let s = GLOWS.get(c);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = 96;
    const g = s.getContext('2d');
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [o, k] of [[0, 1], [0.25, 0.68], [0.5, 0.32], [0.75, 0.1], [1, 0]]) gr.addColorStop(o, rgba(c, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 96, 96);
    GLOWS.set(c, s);
  }
  const k = ctx.globalAlpha;
  ctx.globalAlpha = k * Math.min(1, a);
  ctx.drawImage(s, x - r, y - ry, r * 2, ry * 2);
  ctx.globalAlpha = k;
}

// A carpet of moss along a floor from x0 to x1 (its top at y): tufted above, hanging over the front edge in uneven
// soft lobes below, lit on top, deep at its hem, a few blades and starry specks in it.
export function mossCarpet(P, x0, x1, y, seed, { drape = 11, lift = 3.2, lc = MOSS[4] } = {}) {
  const top = [];
  for (let x = x0; x <= x1 + 0.1; x += 5) {
    const e = Math.min(1, (x - x0) / 14, (x1 - x) / 14);
    top.push([x, y - (1.2 + lift * (0.35 + 0.65 * hash(seed + Math.round(x / 5)))) * Math.max(0.15, e)]);
  }
  const hem = [];
  let x = x1;
  let k = 0;
  while (x > x0 + 8) {
    const w = 11 + hash(seed * 3 + k) * 15;
    const deep = 4 + drape * hash(seed * 7 + k * 5) ** 1.4;
    // (round lobes, never points)
    for (const [f, dy] of [[0.24, deep * 0.86], [0.5, deep], [0.76, deep * 0.84], [1, 3]]) {
      const px = x - w * f;
      // (shallow toward both ends, so it thins out into what it grows on)
      const e = Math.sin((Math.PI / 2) * Math.max(0, Math.min(1, (px - x0) / 16, (x1 - px) / 16)));
      hem.push([px, y + 1.6 + (dy - 1.6) * e]);
    }
    x -= w;
    k++;
  }
  const line = [...cr(top, false, 3), [x1 + 2, y + 0.6], ...cr([[x1 + 0.6, y + 1.5], ...hem.filter((p) => p[0] > x0 + 4), [x0 - 0.6, y + 1.5]], false, 4), [x0 - 2, y + 0.6]];
  const shape = poly(line);
  P.add(shape, lin(0, y - 5, 0, y + drape + 3, [[0, MOSS[0]], [0.25, MOSS[1]], [0.6, MOSS[2]], [1, MOSS[3]]]), true, { lw: 1.3, lc });
  for (let q = x0 + 4, i = 0; q < x1 - 4; q += 5 + hash(seed + i * 11) * 9, i++) {
    const h = 2.5 + hash(seed + i * 5) * 4;
    P.stroke([[q, y + 2], [q + (hash(i + seed) - 0.5) * 3, y - h + 1]], rgba(i % 3 ? MOSS[0] : MOSS[3], 0.5), 1.1, { clip: shape });
    if (hash(i * 3 + seed) < 0.4) P.detail(ell(q + 2, y + 2 + hash(i) * 6, 2.6, 1.6, 0.3), rgba(i % 2 ? MOSS[3] : MOSS[0], 0.35), { clip: shape });
  }
  return shape;
}
// The normals along a line, all on its lit side (up and a little west), never flipping part way.
export function litNormals(c) {
  const N = c.length - 1;
  const n = c.map((p, i) => {
    const q = c[Math.min(N, i + 1)];
    const o = c[Math.max(0, i - 1)];
    const l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
    return [(q[1] - o[1]) / l, -(q[0] - o[0]) / l];
  });
  const s = n.reduce((t, v) => t - v[0] * 0.35 - v[1], 0) < 0 ? -1 : 1;
  return n.map(([x, y]) => [x * s, y * s]);
}
// moss sat along a root or a branch's back, from u0 to u1 of its line (`w(u)` its width)
export function mossAlong(P, line, w, u0, u1, seed, thick = 5) {
  const c = cr(line, false, 14);
  const N = c.length - 1;
  const nm = litNormals(c);
  // (even steps of about 5 px, whatever the line's points)
  const D = [0];
  for (let i = 1; i <= N; i++) D.push(D[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const [d0, d1] = [u0 * D[N], u1 * D[N]];
  const m = Math.max(6, Math.round((d1 - d0) / 5));
  const a = [];
  const b = [];
  let i = 0;
  let lobe = 0;
  for (let k = 0; k <= m; k++) {
    const d = d0 + ((d1 - d0) * k) / m;
    while (i < N && D[i + 1] < d) i++;
    const p = c[i];
    const n = nm[i];
    const t = clamp(Math.min(k, m - k) / Math.min(6, m * 0.4), 0, 1);
    const e = t * t * (3 - 2 * t);
    const h = w(i / N) / 2;
    const up = h - 1 + (thick * 0.42 + 1) * e * (0.7 + 0.5 * hash(seed + k));
    if (k % 5 === 0) lobe = hash(seed * 3 + k);
    const dn = h - 1 - thick * e * (0.5 + (0.45 + 0.6 * lobe) * Math.sin(((k % 5) / 5) * Math.PI) ** 2);
    a.push([p[0] + n[0] * up, p[1] + n[1] * up]);
    b.push([p[0] + n[0] * dn, p[1] + n[1] * dn]);
  }
  const ys = [...a, ...b].map((p) => p[1]);
  const shape = poly([...cr(a, false, 4), ...cr(b.slice().reverse(), false, 4)]);
  P.add(shape, lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, MOSS[0]], [0.4, MOSS[1]], [1, MOSS[2]]]), false, { stroke: rgba(MOSS[4], 0.75), slw: 1.1 });
  // its lit crown, its soft deep hem, a few blades
  P.stroke(cr(a.slice(1, -1).map(([x, y], k) => [x - nm[0][0] * 1.4, y + 1.6 + (k % 2) * 0.4]), false, 4), rgba(MOSS[0], 0.8), 1.5, { clip: shape });
  P.stroke(cr(b.slice(1, -1), false, 4), rgba(MOSS[3], 0.55), 2.6, { clip: shape, blur: 0.7 });
  for (let k = 1; k < m; k++) if (hash(seed + k * 5) < 0.6) P.stroke([[(a[k][0] * 2 + b[k][0]) / 3, (a[k][1] * 2 + b[k][1]) / 3], [a[k][0] + 1.4, a[k][1] + 0.6]], rgba(k % 2 ? MOSS[3] : MOSS[0], 0.55), 1, { clip: shape });
}
// A root or branch: a tapering body lit along its back, furrowed along its length, deep underneath.
export function woodLimb(P, line, w, { C = BARK, seed = 1, lines = 4, caps = true } = {}) {
  const body = poly(ribbon(line, w, { n: 16, caps }));
  P.detail(poly(ribbon(line, (u) => w(u) + 2.4, { n: 16, caps })), C[4]);
  P.detail(body, C[2]);
  const c = cr(line, false, 16);
  const N = c.length - 1;
  const nm = litNormals(c);
  const off = (k) => c.map((p, i) => {
    const h = (w(i / N) / 2) * k;
    return [p[0] + nm[i][0] * h, p[1] + nm[i][1] * h];
  });
  P.detail(poly(ribbon(off(-0.62), (u) => w(u) * 0.55, { n: 1 })), rgba(C[4], 0.55), { clip: body, blur: 2 });
  P.detail(poly(ribbon(off(0.5), (u) => w(u) * 0.42, { n: 1 })), rgba(C[1], 0.85), { clip: body, blur: 1.6 });
  P.detail(poly(ribbon(off(0.76), (u) => w(u) * 0.14 + 0.4, { n: 1 })), rgba(C[0], 0.85), { clip: body, blur: 0.7 });
  for (let k = 0; k < lines; k++) {
    const f = -0.7 + (1.5 * (k + 0.5)) / lines;
    const s0 = Math.floor(hash(seed + k * 3) * N * 0.35);
    const s1 = N - Math.floor(hash(seed + k * 7) * N * 0.3);
    const L = off(f).slice(s0, s1).map((p, i) => [p[0], p[1] + Math.sin(i * 0.35 + k * 2 + seed) * 0.9]);
    if (L.length > 4) {
      P.stroke(L, rgba(C[4], 0.42), 1.2, { clip: body });
      P.stroke(L.map((p) => [p[0], p[1] + 1.3]), rgba(C[0], 0.2), 0.8, { clip: body });
    }
  }
  return body;
}
