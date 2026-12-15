// Mother Alder's growing things (repainted 2026-12-15): one leaf and one blossom used all over her, the leaves that fall
// and drift round her, and the Heart Seed, her signature: a big acorn glowing from within, resting in her cupped hand.
import { heldMark } from '../bossart/held.js';
import { mixHex } from '../bossart/kit.js';
import { L, TAU, clamp, mix, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, dot, glow, stamp } from './tones.js';

// A leaf from its stem along `ang`, `len` long: round-shouldered, a soft point, lit along its upper half, a midrib and
// side veins thinning to nothing. C [pale, light, middle, deep].
const leafPts = (x, y, len, ang, wide) => {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return (u, v) => [x + c * u * len - s * v * len * wide, y + s * u * len + c * v * len * wide];
};
export function leaf(ctx, a, mode, x, y, len, ang, C = L.leaf, wide = 0.36, al = 1) {
  if (mode !== 'line') {
    // (painted once at each size; she wears some sixty of them)
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(len, len);
    stamp(ctx, a, `al:leaf${wide}${C[0]}${C[1]}${C[2]}${C[3]}`, [-0.08, -wide - 0.1, 1.08, wide + 0.1], (g) => leafArt(g, a, mode, 0, 0, 1, 0, C, wide));
    ctx.restore();
    return;
  }
  leafArt(ctx, a, mode, x, y, len, ang, C, wide);
}
function leafArt(ctx, a, mode, x, y, len, ang, C, wide) {
  const P = leafPts(x, y, len, ang, wide);
  const up = curve([P(0, 0), P(0.16, -0.62), P(0.42, -1), P(0.74, -0.62), P(1, 0)], 4);
  const dn = curve([P(1, 0), P(0.7, 0.66), P(0.4, 0.98), P(0.15, 0.58), P(0, 0)], 4);
  trace(ctx, up, dn);
  if (mode === 'line') return paint(ctx, a, mode, C[2], L.leafInk);
  ctx.fillStyle = flashed(a, C[2]);
  ctx.fill();
  trace(ctx, up, [P(0.5, 0.04), P(0, 0)]);
  ctx.fillStyle = flashed(a, C[1]);
  ctx.fill();
  crease(ctx, [P(0.1, -0.5), P(0.42, -0.72), P(0.8, -0.34)], rgbaOf(C[0], 0.85), len * 0.07);
  crease(ctx, [P(-0.02, 0), P(0.5, 0.05), P(0.97, 0)], rgbaOf(C[0], 0.9), len * 0.05);
  for (const u of [0.28, 0.5, 0.7]) crease(ctx, [P(u, 0.02), P(u + 0.1, 0.36), P(u + 0.18, 0.62)], rgbaOf(C[3], 0.55), len * 0.035);
  trace(ctx, up, dn);
  ctx.strokeStyle = rgbaOf(L.leafInk, 0.7);
  ctx.lineWidth = len * 0.035;
  ctx.stroke();
}
// A blossom: five round petals, each notched a little at its lip, blushing to the middle, a gold heart.
export function blossom(ctx, a, x, y, r, rot = 0.4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  // (its petals come round again every fifth of a turn)
  const q = Math.round((((rot % (TAU / 5)) + TAU / 5) % (TAU / 5)) * 20) / 20;
  stamp(ctx, a, `al:blossom${q}`, [-1.12, -1.12, 1.12, 1.12], (g) => blossomArt(g, a, 0, 0, 1, q));
  ctx.restore();
}
function blossomArt(ctx, a, x, y, r, rot) {
  for (let k = 0; k < 5; k++) {
    const an = rot + (k / 5) * TAU;
    const c = Math.cos(an);
    const s = Math.sin(an);
    const P = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r];
    trace(ctx, curve([P(0.08, 0), P(0.5, -0.4), P(0.95, -0.34), P(1, -0.04), P(0.95, 0.34), P(0.5, 0.4), P(0.08, 0)], 3));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, flashed(a, L.bloom[2]));
    g.addColorStop(0.55, flashed(a, L.bloom[1]));
    g.addColorStop(1, flashed(a, L.bloom[0]));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgbaOf(L.bloom[3], 0.75);
    ctx.lineWidth = r * 0.09;
    ctx.stroke();
  }
  dot(ctx, x, y, r * 0.27, flashed(a, '#e8a030'));
  dot(ctx, x - r * 0.04, y - r * 0.06, r * 0.18, flashed(a, '#ffe07a'));
}

// ---------- Falling leaves (behind her): fixed slots, each its own path, fading in as the count rises (parts: leaves) so
// a changing count never moves a leaf ----------
export function fallingLeaves(ctx, a, mode, top) {
  if (mode !== 'fill') return;
  const k = clamp(a.parts?.leaves ?? 1, 0, 3);
  if (k < 0.05) return;
  const t = a.t ?? 0;
  for (let i = 0; i < 12; i++) {
    const vis = clamp(3 * k - i, 0, 1);
    if (vis <= 0) continue;
    const ph = (t * 0.09 + i * 0.2 + ((i * 0.37) % 0.13)) % 1;
    const al = Math.min(1, ph * 6, (1 - ph) * 5) * vis;
    // (each swings from side to side as it comes down, tipping into each swing)
    const sw = Math.sin(t * 1.3 + i * 2.1);
    const x = top[0] + (((i * 0.618) % 1) - 0.5) * 70 + sw * 5;
    const y = top[1] - 10 + ph * (Math.abs(top[1]) + 14) - Math.abs(sw) * 1.4;
    leaf(ctx, a, 'fill', x, y, 3.2, 0.5 + i * 1.3 + Math.cos(t * 1.3 + i * 2.1) * 0.9, i % 4 === 3 ? L.fresh : L.leaf, 0.36, al * 0.9);
  }
}
// ---------- A slow ring of leaves and pollen round her waist (parts: orbit): those behind her drawn behind, those in
// front in front, cross-fading as each passes her sides ----------
export function orbitLeaves(ctx, a, mode, c, front) {
  if (mode !== 'fill') return;
  const k = clamp(a.parts?.orbit ?? 1, 0, 3);
  if (k < 0.05) return;
  const t = a.t ?? 0;
  for (let i = 0; i < 8; i++) {
    const vis = clamp(4 + 4 * k - i, 0, 1);
    if (vis <= 0) continue;
    const th = t * 0.45 + (i / 8) * TAU;
    const wf = clamp(0.5 + Math.sin(th) * 3, 0, 1);
    const x = c[0] + Math.cos(th) * 24;
    const y = c[1] + Math.sin(th) * 6 - 6 + Math.sin(t * 1.2 + i) * 1.6;
    leaf(ctx, a, 'fill', x, y, 2.9, th + Math.PI / 2 + Math.sin(t + i) * 0.5, i % 2 ? L.fresh : L.leaf, 0.36, vis * (front ? 0.95 * wf : 0.7 * (1 - wf)));
  }
  for (let i = 0; i < 10; i++) {
    const th = -t * 0.3 + (i / 10) * TAU + i * 0.3;
    const wf = clamp(0.5 + Math.sin(th) * 3, 0, 1);
    const x = c[0] + Math.cos(th) * 28;
    const y = c[1] + Math.sin(th) * 8 - 14 + Math.sin(t * 0.9 + i * 1.7) * 6;
    const al = (0.35 + 0.3 * Math.sin(t * 2 + i)) * Math.min(1, k) * (front ? wf : 1 - wf);
    glow(ctx, x, y, 2, '#fff4b0', al * 0.6);
    dot(ctx, x, y, 0.35, `rgba(255,252,220,${Math.max(0, al).toFixed(2)})`);
  }
}

// ---------- The Heart Seed. Drawn upright, its middle at the origin, `k` its size ----------
const body = (ctx, k) => trace(ctx, curve([[-0.8, -0.22], [-0.86, 0.2], [-0.66, 0.68], [-0.3, 1.04], [0, 1.3], [0.3, 1.04], [0.66, 0.68], [0.86, 0.2], [0.8, -0.22]].map(([x, y]) => [x * k, y * k]), 6));
const cap = (ctx, k) => trace(ctx, curve([[-1, -0.1], [-1.02, -0.42], [-0.74, -0.8], [-0.3, -0.98], [0, -1.02], [0.3, -0.98], [0.74, -0.8], [1.02, -0.42], [1, -0.1]].map(([x, y]) => [x * k, y * k]), 6), curve([[1, -0.1], [0.72, 0.06], [0.36, 0.13], [0, 0.15], [-0.36, 0.13], [-0.72, 0.06], [-1, -0.1]].map(([x, y]) => [x * k, y * k]), 5));
export function heartSeed(ctx, a, mode, k, lift) {
  const P = a.parts ?? {};
  const t = a.t ?? 0;
  const gl = clamp(P.glow ?? 1, 0, 3);
  ctx.save();
  heldMark(ctx, a, 'heartSeed', 'up', [0, 0], [0, lift]);
  ctx.translate(0, lift);
  if (mode === 'line') {
    body(ctx, k);
    paint(ctx, a, mode, L.seed[1], L.barkInk);
    cap(ctx, k);
    paint(ctx, a, mode, L.wood[1], L.barkInk);
    ctx.restore();
    return;
  }
  // (a warm halo about the seed itself, never over her face: 2026-11-30, "mother alder face get heavily lit up bug")
  const g0 = Math.min(1.6, Math.max(0.4, gl));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, k * 0.4, k * (2.4 + 0.9 * g0), L.seed[2], 0.085 * g0);
  ctx.restore();
  // the body: light gathered low in its heart, deepening to its rim, the veins in it like a leaf's held to the sun
  body(ctx, k);
  const g = ctx.createRadialGradient(-k * 0.08, k * 0.46, 0, 0, k * 0.36, k * 1.05);
  [[0, '#fffef0'], [0.36, '#fbf7b0'], [0.72, L.seed[2]], [1, '#7da23c']].forEach(([s, c]) => g.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  body(ctx, k);
  ctx.clip();
  for (const x of [-0.56, -0.2, 0.2, 0.56]) crease(ctx, [[x * k * 0.8, -k * 0.1], [x * k * 1.2, k * 0.5], [x * k * 0.2, k * 1.2]], rgbaOf('#86ac3e', 0.6), k * 0.07);
  for (const [x, y, s] of [[-0.24, 0.34, -1], [-0.24, 0.62, -1], [0.24, 0.46, 1], [0.22, 0.74, 1]]) crease(ctx, [[x * k, y * k], [(x + s * 0.16) * k, (y - 0.1) * k], [(x + s * 0.3) * k, (y - 0.12) * k]], rgbaOf('#86ac3e', 0.45), k * 0.045);
  // its heartbeat: a slow double swell of light
  const b = (t * 0.55) % 1;
  const beat = Math.exp(-(((b - 0.14) / 0.07) ** 2)) + 0.6 * Math.exp(-(((b - 0.36) / 0.08) ** 2));
  glow(ctx, 0, k * 0.46, k * (0.8 + 0.12 * beat), '#ffffff', Math.min(1, 0.4 * Math.min(1.5, gl) + 0.3 * beat));
  // the cap's shade across its shoulders; light down its near side; one glint
  soft(ctx, curve([[-k, -k * 0.02], [0, k * 0.2], [k, -k * 0.02]], 5), '#5e7a28', k * 0.3, 0.6);
  crease(ctx, [[k * 0.62, k * 0.14], [k * 0.64, k * 0.46], [k * 0.4, k * 0.86]], 'rgba(255,255,255,0.85)', k * 0.13);
  ctx.restore();
  ctx.save();
  ctx.translate(-k * 0.44, k * 0.34);
  ctx.rotate(0.25);
  ctx.beginPath();
  ctx.ellipse(0, 0, k * 0.1, k * 0.2, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();
  ctx.restore();
  // the cap: rows of rounded wooden scales lapping upward, each lit along its lip, a rolled rim
  cap(ctx, k);
  const cg = ctx.createLinearGradient(-k * 0.7, 0, k * 0.8, -k * 0.5);
  [[0, L.wood[3]], [0.35, L.wood[2]], [0.75, L.wood[1]], [1, L.wood[0]]].forEach(([s, c]) => cg.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.save();
  cap(ctx, k);
  ctx.clip();
  for (const [y, n, ph, w] of [[-0.8, 3, 0, 0.62], [-0.56, 5, 0.5, 0.92], [-0.3, 6, 0, 1.04], [-0.04, 7, 0.5, 1.06]]) {
    for (let i = -1; i <= n; i++) {
      const u = (i + 0.5 + ph) / n;
      const v = u * 2 - 1;
      if (Math.abs(v) > 1.15) continue;
      const x = Math.sin((v * Math.PI) / 2.3) * 1.02 * w * k;
      const r = (k * w * 0.92 * Math.cos((v * Math.PI) / 2.5)) / n + k * 0.02;
      const yy = (y - 0.1 * v * v) * k;
      const sc = curve([[x - r, yy - k * 0.2], [x - r * 0.96, yy - k * 0.04], [x, yy + k * 0.1], [x + r * 0.96, yy - k * 0.04], [x + r, yy - k * 0.2]], 4);
      trace(ctx, sc);
      const lit = clamp(0.5 + v * 0.55, 0, 1);
      ctx.fillStyle = flashed(a, mixHex(L.wood[2], L.wood[0], lit * 0.8));
      ctx.fill();
      fine(ctx, sc, rgbaOf(L.wood[3], 0.85), k * 0.045);
      crease(ctx, [[x - r * 0.5, yy - k * 0.02], [x, yy + k * 0.045], [x + r * 0.5, yy - k * 0.02]], rgbaOf('#ffe6b8', 0.3 + 0.5 * lit), k * 0.04);
    }
  }
  soft(ctx, curve([[-k, -k * 0.1], [-k * 0.36, k * 0.12], [k * 0.36, k * 0.12], [k, -k * 0.1]], 6), L.wood[3], k * 0.1, 0.5);
  ctx.restore();
  // the sprout: a stem bowing out of the cap, two round seed leaves that open with `sprout`, a tendril that uncurls
  const sp = clamp(P.sprout ?? 0.6, 0, 1.4);
  const st = [k * 0.12, -k * (1.1 + 0.62 * sp)];
  const stem = curve([[-k * 0.02, -k * 0.94], [-k * 0.02, mix(-k, st[1], 0.55)], st], 6);
  fine(ctx, stem, L.leafInk, k * 0.2);
  fine(ctx, stem, flashed(a, L.fresh[2]), k * 0.12);
  const tc = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const an = -0.3 - u * 5.2 * (0.5 + sp * 0.5);
    const r = k * 0.34 * (1 - u * 0.78);
    tc.push([k * 0.42 + Math.cos(an) * r, -k * (1.12 + 0.2 * sp) + Math.sin(an) * r]);
  }
  fine(ctx, curve([[k * 0.04, -k * 1.06], [k * 0.3, -k * 0.98], tc[0]], 4).concat(tc), flashed(a, L.fresh[3]), k * 0.06);
  const fl = Math.sin(t * 1.9) * 0.06;
  for (const s of [-1, 1]) leaf(ctx, a, 'fill', st[0], st[1], k * (0.62 + 0.24 * sp), -Math.PI / 2 + s * (0.5 + 0.56 * sp) + fl, L.fresh, 0.5);
  blossom(ctx, a, -k * 0.5, -k * 0.86, k * 0.34, 0.4);
  ctx.restore();
}
