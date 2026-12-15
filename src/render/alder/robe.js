// Mother Alder's clothes over her body (2026-12-15, redrawn with her limbs: limbs.js). The same outfit she was picked with:
//   robe     long and ivory, open down the front, falling from her waist in deep soft folds that open toward the hem; its
//            front edges turned back in fresh green, wider as they fall; a vine with blossoms embroidered round the hem,
//            the hem cut in leaf points; rose petals under it; a train behind her that runs out into two curling roots
//   bodice   an ivory blouse crossing over above a fitted bark-brown bodice laced in cream through brass eyelets; under
//            the sash the blouse's tail, a short petalled peplum
//   sash     rose, wound twice round her waist, a full bow at her far hip, its two tails ending in acorn charms
//   cape     sage, over her shoulders, cut in broad leaves; a carved locket at her throat; two green leaves for a collar
// `K`: how to find her bones (index.js): K.J, K.pt(a, bone, p), K.enter(ctx, a, bone).
import { mixHex } from '../bossart/kit.js';
import { L, TAU, clamp, mix, lerp2, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, dot, glow, stamp } from './tones.js';
import { leaf, blossom } from './seed.js';
import { sleeveShape } from './limbs.js';

const CX = 80.7;
export const GORES = 8;

// ---------- The robe's shape: each hem point led by the nearer leg and lagging on its own spring ----------
function robeGeo(a, K) {
  if (a.alGeo) return a.alGeo;
  const st = a.mo?.rig ?? {};
  const wl = K.pt(a, 'torso', [69.8, 87.6]);
  const wr = K.pt(a, 'torso', [91.6, 87.6]);
  const kf = K.pt(a, 'shinF', K.J.kneeF);
  const kn = K.pt(a, 'shinN', K.J.kneeN);
  // (to mid-calf, so her trousers and root feet show)
  const af = lerp2(kf, K.pt(a, 'shinF', K.J.ankF), 0.55);
  const an = lerp2(kn, K.pt(a, 'shinN', K.J.ankN), 0.55);
  const hemY = Math.max(af[1], an[1]);
  const cx = (af[0] + an[0]) / 2;
  const hw = 10.4 + Math.abs(af[0] - an[0]) * 0.3;
  const P = a.parts ?? {};
  const waist = [];
  const hem = [];
  for (let i = 0; i <= GORES; i++) {
    const u = i / GORES;
    waist.push([mix(wl[0], wr[0], u), mix(wl[1], wr[1], u) + Math.sin(u * Math.PI) * 0.8]);
    const lead = u < 0.5 ? af[0] - cx : an[0] - cx;
    const sw = (st[`alG${i}`] ?? 0) + (u < 0.5 ? P.robeF ?? 0 : P.robeN ?? 0) * Math.sin(u * Math.PI * 0.5 + 0.4);
    hem.push([cx + (u - 0.5) * 2 * hw + lead * 0.3 * Math.sin(u * Math.PI) + sw, hemY + Math.sin(u * Math.PI) * 1.2]);
  }
  a.alGeo = { waist, hem, hemY, cx, hw, top: (wl[1] + wr[1]) / 2 };
  return a.alGeo;
}
const bez = (p, q, r, s, v) => {
  const w = 1 - v;
  return [0, 1].map((k) => w * w * w * p[k] + 3 * w * w * v * q[k] + 3 * w * v * v * r[k] + v * v * v * s[k]);
};
// A run of gores as one cloth: M(u, v), u across it 0..1, v down it 0 the waist, 1 the hem (a little past is below it)
function cloth(g, i0, i1) {
  const side = (i) => {
    const w = g.waist[i];
    const h = g.hem[i];
    const s = i === 0 ? -1 : i === GORES ? 1 : 0;
    if (s) return (v) => bez(w, [w[0] + s * 3.6, mix(w[1], h[1], 0.22)], [h[0] - s * 1.2, mix(w[1], h[1], 0.6)], h, v);
    const b = i < GORES / 2 ? 0.6 : -0.6;
    return (v) => bez(w, [mix(w[0], h[0], 0.33) + b, mix(w[1], h[1], 0.33)], [mix(w[0], h[0], 0.66) + b, mix(w[1], h[1], 0.66)], h, v);
  };
  const A = side(i0);
  const B = side(i1);
  const run = curve(g.hem.slice(i0, i1 + 1), 8);
  const M = (u, v) => {
    const vv = Math.min(1, v);
    const a0 = A(vv);
    const b0 = B(vv);
    const h = run[Math.round(clamp(u, 0, 1) * (run.length - 1))];
    const k = vv ** 2.2;
    const base = lerp2(g.hem[i0], g.hem[i1], u);
    return [mix(a0[0], b0[0], u) + (h[0] - base[0]) * k, mix(a0[1], b0[1], u) + (h[1] - base[1]) * k + (v - vv) * (g.hemY - g.top)];
  };
  return { M, w: Math.abs(g.hem[i1][0] - g.hem[i0][0]) };
}
const down = (M, u, v0 = 0, v1 = 1, n = 14) => Array.from({ length: n + 1 }, (_, i) => M(u, mix(v0, v1, i / n)));
// its lower edge in `n` leaf points
const leafHem = (M, n, amp) => Array.from({ length: n * 8 + 1 }, (_, i) => {
  const t = i / (n * 8);
  const f = (t * n) % 1;
  const [x, y] = M(t, 1);
  return [x, y + amp * Math.sin(Math.PI * f) ** 0.72 + amp * 0.22 * Math.max(0, 1 - Math.abs(f - 0.5) * 4)];
});
// One deep fold: a shade opening from nothing at the top to its full width at the hem, sharp on its near side, melting
// away on the other, a light along its crest.
function fold(ctx, M, u, w, v0, col, al, lt = 0.8) {
  for (let i = 0; i < 4; i++) {
    const k = w * (1 - i * 0.24);
    trace(ctx, down(M, u, v0, 1.06), Array.from({ length: 12 }, (_, j) => {
      const s = 1 - j / 11;
      return M(u + k * s ** 1.3, mix(v0, 1.06, s));
    }));
    ctx.fillStyle = rgbaOf(col, al * 0.36);
    ctx.fill();
  }
  crease(ctx, [M(u - 0.012, v0 + 0.05), M(u - w * 0.24, 0.55), M(u - w * 0.34, 1)], `rgba(255,255,255,${lt})`, 0.95);
  crease(ctx, [M(u, v0), M(u, 0.6), M(u, 1.05)], rgbaOf(col, 0.6), 0.3);
}

// ---------- The rose petals under the hem: a row behind, a row in front between them ----------
function petals(ctx, a, mode, { M }, u0, u1, n, shade) {
  for (const back of [1, 0]) {
    for (let i = 0; i < n - back; i++) {
      const c = mix(u0, u1, (i + 0.5 + back * 0.5) / n);
      const h = ((u1 - u0) / n) * 0.6;
      const len = back ? 0.135 : 0.12;
      const P = (x, y) => M(c + x * h, 0.95 + y * len);
      const path = () => trace(ctx, curve([P(-1, 0), P(-1.02, 0.7), P(-0.62, 1.16), P(-0.12, 1.28), P(0, 1.2), P(0.12, 1.28), P(0.62, 1.16), P(1.02, 0.7), P(1, 0)], 4));
      path();
      paint(ctx, a, mode, L.rose[0]);
      if (mode !== 'fill') continue;
      const g = ctx.createLinearGradient(...P(0, 0.4), ...P(0, 1.3));
      g.addColorStop(0, flashed(a, mixHex(L.rose[2], L.rose[3], shade)));
      g.addColorStop(0.5, flashed(a, mixHex(L.rose[1], L.rose[2], back * 0.5 + shade)));
      g.addColorStop(1, flashed(a, mixHex(L.rose[0], L.rose[1], back * 0.4 + shade)));
      ctx.fillStyle = g;
      ctx.fill();
      crease(ctx, [P(0, 0.3), P(0.04, 0.8), P(0, 1.14)], rgbaOf(L.rose[2], 0.7), 0.24);
      path();
      ctx.strokeStyle = rgbaOf(L.rose[3], 0.6);
      ctx.lineWidth = 0.16;
      ctx.stroke();
    }
  }
}

// ---------- One side of the robe ----------
function panel(ctx, a, mode, g, i0, i1, C, { folds, n, edge, stops, rich = true }) {
  const { M, w } = cloth(g, i0, i1);
  const hem = leafHem(M, n, rich ? 1.15 : 1);
  const shape = () => trace(ctx, down(M, 0), hem, down(M, 1).reverse());
  shape();
  paint(ctx, a, mode, C[1]);
  if (mode !== 'fill') return;
  const row = (v) => Array.from({ length: 16 }, (_, i) => M(i / 15, v));
  ctx.save();
  shape();
  ctx.clip();
  const gr = ctx.createLinearGradient(...M(0, 0.7), ...M(1, 0.7));
  stops.forEach(([s, c]) => gr.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = gr;
  ctx.fill();
  for (const [u, wd, v0, al, lt] of folds) fold(ctx, M, u, wd, v0, C[3], al, lt);
  // (under the sash, where the cloth is drawn in)
  for (let i = 1; i < 7; i++) crease(ctx, [M(i / 7, -0.01), M(i / 7 + 0.01, 0.06), M(i / 7, 0.16)], rgbaOf(C[3], 0.7), 0.4);
  soft(ctx, [M(0, 0.015), M(1, 0.015)], C[3], 1.5, 0.5);
  if (rich) {
    // the hem's border: a band a breath deeper, two fine green lines, a vine rolling along it, leaves and blossoms
    trace(ctx, row(0.83), row(0.965).reverse());
    ctx.fillStyle = rgbaOf(L.sage[1], 0.28);
    ctx.fill();
    for (const v of [0.83, 0.965]) fine(ctx, row(v), rgbaOf(L.fresh[3], 0.8), 0.17);
    const turns = w / 3.1;
    const V = (s) => M(s, 0.898 + 0.03 * Math.sin(s * turns * Math.PI));
    fine(ctx, Array.from({ length: 49 }, (_, i) => V(i / 48)), flashed(a, L.leaf[3]), 0.24);
    const many = Math.round(turns * 2);
    for (let k = 0; k < many; k++) {
      const s = (k + 0.5) / many;
      const p = V(s);
      if (k % 4 === 1) blossom(ctx, a, p[0], p[1], 0.95, k);
      else leaf(ctx, a, 'fill', ...p, 1.5, (Math.sin(s * turns * Math.PI) > 0 ? 1 : -1) * 0.95 + (k % 2 ? 0.25 : -0.15), L.leaf, 0.4);
    }
    // a lighter sprig climbing up from the border, fading as it goes
    const su = edge > 0 ? 0.62 : 0.4;
    const S = (s) => M(su + 0.05 * Math.sin(s * 7), 0.83 - s * 0.5);
    const sg = ctx.createLinearGradient(...S(0), ...S(1));
    sg.addColorStop(0, rgbaOf(L.leaf[3], 0.7));
    sg.addColorStop(1, rgbaOf(L.leaf[3], 0.05));
    fine(ctx, Array.from({ length: 25 }, (_, i) => S(i / 24)), sg, 0.17);
    for (let i = 1; i < 9; i++) leaf(ctx, a, 'fill', ...S(i / 9), 1.35 * (1 - i * 0.05), -Math.PI / 2 + (i % 2 ? 0.95 : -0.95), L.leaf, 0.42, 0.8 * (1 - i / 11));
  }
  ctx.restore();
  // the hem's edge bound in green
  fine(ctx, hem, rgbaOf(L.leafInk, 0.75), 0.78);
  fine(ctx, hem, flashed(a, rich ? L.fresh[2] : L.fresh[3]), 0.56);
  if (rich) fine(ctx, hem.map(([x, y]) => [x, y - 0.12]), rgbaOf(L.fresh[0], 0.85), 0.16);
  // its front edge turned back: the green lining, wider toward the hem, rolling over at the fold
  if (!edge) return;
  const e = edge > 0 ? 1 : 0;
  const wOf = (v) => (edge * (0.9 + 1.9 * v ** 1.4)) / Math.max(4, w * (0.4 + 0.6 * v));
  const out = down(M, e, 0.005, 1.01, 18);
  const inn = Array.from({ length: 19 }, (_, i) => M(e - wOf(i / 18) * (1 + 0.1 * Math.sin(i * 0.9)), mix(0.005, 1, i / 18)));
  const tip = M(e - wOf(1) * 0.34, 1.085);
  const face = () => trace(ctx, out, [tip], inn.slice().reverse());
  ctx.save();
  shape();
  ctx.clip();
  soft(ctx, inn.map(([x, y]) => [x - edge * 0.4, y + 0.3]), C[3], 1.9, 0.6);
  ctx.restore();
  face();
  ctx.fillStyle = flashed(a, L.fresh[2]);
  ctx.fill();
  ctx.save();
  face();
  ctx.clip();
  const fg = ctx.createLinearGradient(...M(e - wOf(0.8), 0.8), ...M(e, 0.8));
  [[0, L.fresh[1]], [0.45, L.fresh[2]], [1, L.fresh[3]]].forEach(([s, c]) => fg.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = fg;
  ctx.fill();
  soft(ctx, inn.map(([x, y]) => [x + edge * 0.35, y]), L.fresh[0], 0.55, 0.85);
  for (let i = 2; i < 18; i += 2) leaf(ctx, a, 'fill', ...lerp2(inn[i], out[i], 0.55), 0.95 + i * 0.03, Math.PI / 2 + (i % 4 ? 0.6 : -0.6), [L.fresh[0], L.fresh[1], L.fresh[1], L.fresh[3]], 0.4, 0.8);
  ctx.restore();
  fine(ctx, inn, rgbaOf(L.leafInk, 0.6), 0.2);
  fine(ctx, out, rgbaOf(L.rose[2], 0.9), 0.26);
}
export function robeBack(ctx, a, mode, K) {
  const g = robeGeo(a, K);
  const I = L.inside;
  petals(ctx, a, mode, cloth(g, 0, GORES), 0.02, 0.98, 10, 0.28);
  panel(ctx, a, mode, g, 0, GORES, I, { folds: [[0.28, 0.06, 0.1, 0.8, 0.2], [0.42, 0.05, 0.1, 0.8, 0.2], [0.56, 0.06, 0.1, 0.8, 0.2], [0.7, 0.05, 0.1, 0.8, 0.2]], n: 10, edge: 0, rich: false, stops: [[0, I[2]], [0.3, I[3]], [0.5, I[2]], [0.7, I[3]], [1, I[2]]] });
}
export function robeFront(ctx, a, mode, K) {
  const g = robeGeo(a, K);
  const R = L.robe;
  petals(ctx, a, mode, cloth(g, 0, 3), 0.02, 0.95, 4, 0.08);
  petals(ctx, a, mode, cloth(g, 6, GORES), 0.06, 0.98, 3, 0);
  panel(ctx, a, mode, g, 0, 3, R, { folds: [[0.16, 0.14, 0.12, 0.75, 0.5], [0.44, 0.16, 0.2, 0.7, 0.8], [0.72, 0.12, 0.35, 0.6, 0.9]], n: 3, edge: 1, stops: [[0, R[3]], [0.3, mixHex(R[2], R[3], 0.3)], [0.65, R[1]], [1, R[0]]] });
  panel(ctx, a, mode, g, 6, GORES, R, { folds: [[0.34, 0.15, 0.24, 0.6, 0.95], [0.72, 0.2, 0.12, 0.7, 0.9]], n: 3, edge: -1, stops: [[0, R[1]], [0.3, R[0]], [0.66, R[1]], [1, R[2]]] });
}

// ---------- The train ----------
export function train(ctx, a, mode, K) {
  const g = robeGeo(a, K);
  const b = g.hem[0];
  const sw = a.parts?.train ?? 0;
  const gy = -0.1;
  const X = b[0] - sw * 0.4;
  const tip = [X - 12.4 - sw * 1.8, gy - 0.9];
  // the two roots it runs out into, curling over at their ends
  for (const [x0, y0, len, w, cu, d] of [[2.6, -1.9, 5.2, 1.7, 1.5, 0.35], [0.4, -0.9, 7.4, 1.9, 1.25, 0]]) {
    const o = [tip[0] + x0, tip[1] + y0 + 0.6];
    const e = o[0] - len;
    const lift = d ? 0.9 : 0;
    const pts = [[o[0] + 3, o[1] - 0.5], o, [o[0] - len * 0.5, gy - w * 0.42 - lift], [e, gy - w * 0.36 - lift]];
    const gy0 = pts[3][1];
    for (let i = 1; i <= 8; i++) {
      const th = Math.PI / 2 + (i / 8) * 4.2;
      const r = cu * (1 - (i / 8) * 0.55);
      pts.push([e - 0.3 + Math.cos(th) * r, gy0 - cu + Math.sin(th) * r + 0.1]);
    }
    const c = curve(pts, 5);
    const N = c.length - 1;
    const at = (i, k) => {
      const q = c[Math.min(N, i + 1)];
      const r = c[Math.max(0, i - 1)];
      const dl = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1;
      const h = mix(w, 0.34, (i / N) ** 0.8) * 0.5 * k;
      return [c[i][0] - ((q[1] - r[1]) / dl) * h, c[i][1] + ((q[0] - r[0]) / dl) * h];
    };
    const run = (k) => c.map((_, i) => at(i, k));
    const path = () => trace(ctx, run(1), run(-1).reverse());
    path();
    paint(ctx, a, mode, L.bark[1], L.barkInk);
    if (mode !== 'fill') continue;
    ctx.save();
    path();
    ctx.clip();
    ctx.fillStyle = flashed(a, mixHex(L.bark[1], L.bark[3], d));
    ctx.fill();
    soft(ctx, run(-0.95), L.bark[3], 0.5, 0.75);
    soft(ctx, run(0.4), L.bark[0], 0.3, 0.8 - d);
    ctx.restore();
    if (!d) for (const [u, an, s] of [[0.3, -2.2, 2], [0.42, -1.2, 1.7]]) leaf(ctx, a, 'fill', ...c[Math.round(N * u)], s, an, L.fresh, 0.42);
  }
  const top = curve([[b[0] + 3, b[1] - 11], [b[0] + 0.2, b[1] - 6], [X - 2.6, b[1] - 1.6], [X - 7.4, gy - 3], [tip[0], tip[1] - 0.6]], 7);
  // its edge along the floor, in soft petals
  const N = 5;
  const low = Array.from({ length: N * 8 + 1 }, (_, i) => {
    const t = i / (N * 8);
    return [mix(tip[0], b[0] + 6, t), gy - 0.5 * (1 - t) + 0.62 * Math.sin(Math.PI * ((t * N) % 1)) ** 0.8 - 0.4 - 3.4 * clamp((t - 0.66) / 0.34, 0, 1) ** 1.6];
  });
  const shape = () => trace(ctx, top, low);
  // (the rose under it)
  trace(ctx, low.map(([x, y]) => [x + 0.5, y + 0.75]), [[b[0] + 6, gy - 5], [tip[0] + 2, gy - 1.4]]);
  paint(ctx, a, mode, L.rose[2]);
  shape();
  paint(ctx, a, mode, L.robe[2]);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip();
  const gr = ctx.createLinearGradient(b[0], b[1] - 4, tip[0] + 3, gy);
  [[0, L.inside[2]], [0.3, L.robe[3]], [0.65, mixHex(L.robe[2], L.robe[3], 0.3)], [0.92, L.robe[2]], [1, mixHex(L.robe[3], L.bark[0], 0.5)]].forEach(([s, c]) => gr.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = gr;
  ctx.fill();
  for (const [x, w, k] of [[1.2, 0.9, 0.86], [3.2, 1, 0.64], [5.2, 1, 0.42]]) {
    const c = [[b[0] + x * 0.5, b[1] - 8], [mix(b[0] + x, tip[0], 0.34), mix(b[1] - 2, gy, 0.5 - k * 0.2)], [mix(b[0] + 3, tip[0], k), gy - 0.4]];
    crease(ctx, c, rgbaOf(L.inside[3], 0.7), w);
    crease(ctx, c.map(([px, py]) => [px - 0.8, py - 0.2]), 'rgba(255,255,255,0.7)', w * 0.7);
  }
  soft(ctx, [[b[0] + 2, b[1] - 10], [b[0] + 1, b[1] - 3], [b[0] + 1, gy]], L.inside[3], 4, 0.5, 11);
  const V = (s) => [mix(tip[0] + 1.4, b[0] + 3, s), gy - 1.7 + 0.34 * Math.sin(s * 15) - 0.3 * (1 - s)];
  fine(ctx, Array.from({ length: 40 }, (_, i) => V(i / 39)), flashed(a, L.leaf[3]), 0.2);
  for (let i = 0; i < 9; i++) leaf(ctx, a, 'fill', ...V((i + 0.5) / 9), 1.2, i % 2 ? 0.9 : -0.9, L.leaf, 0.4, 0.95);
  ctx.restore();
  fine(ctx, low, rgbaOf(L.leafInk, 0.7), 0.6);
  fine(ctx, low, flashed(a, L.fresh[3]), 0.42);
}

// ---------- Her bodice and blouse ----------
export function bodice(ctx, a, mode, K) {
  if (a.blTorsoPts && mode === 'fill') {
    ctx.save();
    trace(ctx, a.blTorsoPts);
    ctx.clip();
    ctx.fillStyle = flashed(a, L.bark[2]);
    ctx.fillRect(-300, -300, 600, 600);
    ctx.save();
    K.enter(ctx, a, 'chest');
    stamp(ctx, a, 'al:front', [CX - 17, 60, CX + 17, 92.5], (g) => front(g, a));
    ctx.restore();
    ctx.restore();
  }
  peplum(ctx, a, mode, K);
}
function front(ctx, a) {
  const B = L.blouse;
  const g = ctx.createLinearGradient(CX - 12, 0, CX + 12, 0);
  [B[2], B[1], B[0], B[1]].forEach((c, i) => g.addColorStop([0, 0.36, 0.7, 1][i], flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fillRect(40, 40, 82, 52.5);
  // the blouse gathered to its cross: soft folds running in from each shoulder
  for (const s of [-1, 1]) {
    soft(ctx, curve([[CX + s * 6.6, 74.4], [CX + s * 4.2, 76.6], [CX + s * 1, 75.6]], 5), B[3], 2, 0.55);
    for (const k of [0, 1, 2]) crease(ctx, [[CX + s * (9.6 - k * 1.3), 67.4 + k * 0.2], [CX + s * (6 - k * 0.9), 71.2 + k * 0.5], [CX + s * (2 - k * 0.6), 75 + k * 0.5]], rgbaOf(B[3], 0.85), 0.42);
    crease(ctx, [[CX + s * 8, 69.4], [CX + s * 5.2, 72], [CX + s * 2.6, 74.2]], 'rgba(255,255,255,0.95)', 0.7);
  }
  const E = curve([[CX - 7, 65.6], [CX - 3, 69.4], [CX + 1, 73], [CX + 3.4, 77]], 6);
  soft(ctx, E.map(([x, y]) => [x - 0.6, y + 0.5]), B[3], 1.4, 0.6);
  for (const e of [E, curve([[CX + 7.2, 65.6], [CX + 3.6, 69], [CX + 1.4, 71.6]], 6)]) {
    fine(ctx, e, rgbaOf(L.leafInk, 0.7), 0.74);
    fine(ctx, e, flashed(a, L.fresh[2]), 0.52);
    fine(ctx, e.map(([x, y]) => [x + 0.06, y - 0.1]), rgbaOf(L.fresh[0], 0.8), 0.15);
  }
  // the bodice: fitted, its top dipping between two soft peaks
  const top = curve([[CX - 14, 76.6], [CX - 8, 76.2], [CX - 4.2, 77.4], [CX, 79.2], [CX + 4.2, 77.4], [CX + 8, 76.2], [CX + 14, 76.6]], 6);
  const bod = () => trace(ctx, top, [[CX + 14, 94], [CX - 14, 94]]);
  soft(ctx, top.map(([x, y]) => [x, y - 0.5]), B[3], 1.3, 0.7);
  bod();
  const bg = ctx.createLinearGradient(CX - 10, 0, CX + 10, 0);
  [[0, L.bark[3]], [0.34, L.bark[2]], [0.66, L.bark[1]], [0.82, mixHex(L.bark[1], L.bark[0], 0.6)], [1, L.bark[2]]].forEach(([s, c]) => bg.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.save();
  bod();
  ctx.clip();
  // its seams, each with a light beside it
  for (const x of [-6.4, -3.5, 3.5, 6.4]) {
    const c = [[CX + x * 1.06, 76.6], [CX + x * 0.9, 82.6], [CX + x * 0.96, 89]];
    crease(ctx, c, rgbaOf(L.barkInk, 0.85), 0.44);
    crease(ctx, c.map(([px, py]) => [px + 0.42, py]), rgbaOf('#d8b490', 0.6), 0.36);
  }
  // laced up the front over a cream tongue
  trace(ctx, curve([[CX - 1, 78.8], [CX - 0.7, 83], [CX - 0.9, 88]], 4), curve([[CX + 0.9, 88], [CX + 0.7, 83], [CX + 1, 78.8]], 4));
  ctx.fillStyle = flashed(a, L.blouse[2]);
  ctx.fill();
  const ey = [80, 82.2, 84.4, 86.6];
  for (let i = 0; i < ey.length - 1; i++) for (const s of [-1, 1]) {
    const c = [[CX + s * 1.6, ey[i]], [CX, ey[i] + 0.8], [CX - s * 1.6, ey[i + 1]]];
    fine(ctx, c, rgbaOf(L.barkInk, 0.85), 0.62);
    fine(ctx, c, flashed(a, L.blouse[0]), 0.38);
  }
  for (const y of ey) for (const s of [-1, 1]) {
    dot(ctx, CX + s * 1.6, y, 0.46, flashed(a, L.brass[3]));
    dot(ctx, CX + s * 1.6 - 0.05, y - 0.06, 0.32, flashed(a, L.brass[1]));
  }
  ctx.restore();
  fine(ctx, top, rgbaOf(L.barkInk, 0.9), 0.62);
  fine(ctx, top.map(([x, y]) => [x, y + 0.1]), flashed(a, L.bark[0]), 0.3);
  // the robe's two fronts coming down her sides, their edges turned back in green
  for (const s of [-1, 1]) {
    const inn = curve([[CX + s * 8, 66], [CX + s * 7.2, 71], [CX + s * 7.4, 78], [CX + s * 8.2, 84], [CX + s * 8.6, 91]], 6);
    soft(ctx, inn.map(([x, y]) => [x - s * 0.5, y + 0.3]), '#4c3226', 1.1, 0.4);
    trace(ctx, inn, [[CX + s * 22, 91], [CX + s * 22, 62]]);
    ctx.fillStyle = flashed(a, s < 0 ? L.robe[2] : L.robe[0]);
    ctx.fill();
    crease(ctx, [[CX + s * 10, 70], [CX + s * 9.4, 78], [CX + s * 10, 90]], rgbaOf(L.robe[3], 0.9), 0.7);
    fine(ctx, inn, rgbaOf(L.leafInk, 0.7), 1.3);
    fine(ctx, inn, flashed(a, s < 0 ? L.fresh[3] : L.fresh[2]), 1.06);
    fine(ctx, inn.map(([x, y]) => [x - s * 0.2, y]), rgbaOf(L.fresh[0], s < 0 ? 0.4 : 0.8), 0.2);
  }
}
// The blouse's tail under the sash: short soft petals over the top of her trousers
function peplum(ctx, a, mode, K) {
  const M = (x, y) => K.pt(a, 'torso', [CX + x, y]);
  const n = 4;
  const sw = (a.parts?.sashA ?? 0) * 0.8;
  const low = Array.from({ length: n * 8 + 1 }, (_, i) => {
    const t = i / (n * 8);
    const x = mix(8.4, -8.4, t);
    return M(x + sw, 101.4 - (x / 8.4) ** 2 * 1.6 + 1.9 * Math.sin(Math.PI * ((t * n) % 1)) ** 0.8);
  });
  const shape = () => trace(ctx, [M(-7.4, 87.6)], [M(7.4, 87.6)], low);
  shape();
  paint(ctx, a, mode, L.blouse[1]);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip();
  const g = ctx.createLinearGradient(...M(-8, 94), ...M(8, 94));
  [[0, L.blouse[3]], [0.35, L.blouse[2]], [0.68, L.blouse[0]], [1, L.blouse[2]]].forEach(([s, c]) => g.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fill();
  soft(ctx, [M(-8, 89), M(0, 90), M(8, 89)], L.blouse[3], 1.4, 0.7);
  for (const x of [-4.2, 0, 4.2]) crease(ctx, [M(x * 0.8, 88), M(x * 0.92, 95), M(x + sw, 102.4)], rgbaOf(L.blouse[3], 0.95), 0.55);
  for (const x of [-2.4, 1.8, 5.6]) crease(ctx, [M(x * 0.8, 89), M(x * 0.9, 95), M(x + sw, 101.6)], 'rgba(255,255,255,0.9)', 0.6);
  ctx.restore();
  fine(ctx, low, rgbaOf(L.leafInk, 0.6), 0.46);
  fine(ctx, low, flashed(a, L.fresh[2]), 0.3);
}

// ---------- The sash ----------
export function sash(ctx, a, mode, K) {
  const M = (x, y) => K.pt(a, 'torso', [x, y]);
  const on = (pts) => pts.map(([x, y]) => M(x, y));
  const P = a.parts ?? {};
  const R = L.rose;
  const edge = (y, s) => curve(on([[69, y - 0.3], [74.6, y + s * 0.7], [CX, y + s], [86.8, y + s * 0.7], [90.8, y + (y < 87 ? 0.3 : -0.6)]]), 5);
  const up = edge(84.8, 0.9);
  const dn = edge(90, 1.5);
  const belt = () => trace(ctx, up, dn.slice().reverse());
  belt();
  paint(ctx, a, mode, R[1], R[3]);
  if (mode === 'fill') {
    ctx.save();
    belt();
    ctx.clip();
    const g = ctx.createLinearGradient(...M(69, 87), ...M(92.4, 87));
    [[0, R[3]], [0.24, R[2]], [0.62, R[1]], [0.8, R[0]], [1, R[1]]].forEach(([s, c]) => g.addColorStop(s, flashed(a, c)));
    ctx.fillStyle = g;
    ctx.fill();
    // (wound twice: the second turn crossing over the first, the cloth pulled toward the knot)
    const turn = curve(on([[69, 87.4], [76, 86.6], [84, 87.8], [93, 89.4]]), 6);
    soft(ctx, turn.map(([x, y]) => [x, y + 0.2]), R[3], 0.7, 0.6);
    fine(ctx, turn, rgbaOf(R[3], 0.8), 0.17);
    crease(ctx, on([[72, 86], [80, 86], [90, 87.4]]), rgbaOf('#fff2f4', 0.8), 0.36);
    for (const [y0, y1] of [[86.4, 85.6], [88.4, 89.8], [88, 88.4]]) crease(ctx, on([[70, y0], [76, (y0 + y1) / 2 + 0.3], [84, y1]]), rgbaOf(R[3], 0.6), 0.3);
    ctx.restore();
  }
  const b = M(70.4, 87.6);
  // its two tails, each falling on its own spring, widening to a soft point, an acorn charm at the end
  for (const [len, ang, w, sw, ch, d] of [[8.8, 2.2, 1.5, P.sashB ?? 0, P.charmB ?? 0, 1], [11.6, 1.86, 1.75, P.sashA ?? 0, P.charmA ?? 0, 0]]) {
    const an = ang + sw;
    const along = (k, q, o = 0) => [b[0] + Math.cos(an + q) * len * k + o, b[1] + Math.sin(an + q) * len * k];
    const c = curve([b, along(0.4, -0.2, -0.6), along(0.75, sw * 0.2), along(1, sw * 0.4)], 7);
    const N = c.length - 1;
    const at = (i, k) => {
      const p = c[Math.max(0, i - 1)];
      const q = c[Math.min(N, i + 1)];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const h = mix(0.7, w, (i / N) ** 0.8);
      return [c[i][0] - ((q[1] - p[1]) / l) * k * h, c[i][1] + ((q[0] - p[0]) / l) * k * h];
    };
    const l = c.map((_, i) => at(i, -1));
    const r = c.map((_, i) => at(i, 1));
    const pt = [c[N][0] + Math.cos(an) * 1.5, c[N][1] + Math.sin(an) * 1.5];
    const tail = () => trace(ctx, l, [pt], r.slice().reverse());
    tail();
    paint(ctx, a, mode, R[1], R[3]);
    // (the charm on its thread)
    const tx = pt[0] + Math.sin(ch) * 1.1;
    const ty = pt[1] + Math.cos(ch) * 1.1;
    const nut = () => trace(ctx, curve([[-0.62, 0], [-0.6, 0.7], [0, 1.6], [0.6, 0.7], [0.62, 0]].map(([x, y]) => [tx + x, ty + y]), 5));
    const cup = () => trace(ctx, curve([[-0.82, 0.14], [-0.7, -0.5], [0, -0.82], [0.7, -0.5], [0.82, 0.14], [0, 0.34], [-0.82, 0.14]].map(([x, y]) => [tx + x, ty + y]), 4));
    nut();
    paint(ctx, a, mode, L.wood[0], L.barkInk, 0.7);
    cup();
    paint(ctx, a, mode, L.wood[2], L.barkInk, 0.7);
    if (mode !== 'fill') continue;
    crease(ctx, [[tx + 0.2, ty + 0.4], [tx + 0.3, ty + 0.8], [tx + 0.1, ty + 1.3]], 'rgba(255,250,230,0.9)', 0.2);
    crease(ctx, [[tx - 0.5, ty - 0.36], [tx, ty - 0.6], [tx + 0.5, ty - 0.36]], rgbaOf(L.wood[0], 0.9), 0.18);
    fine(ctx, [pt, [tx, ty - 0.7]], flashed(a, L.wood[3]), 0.16);
    ctx.save();
    tail();
    ctx.clip();
    const g = ctx.createLinearGradient(...b, ...pt);
    [[0, R[3]], [0.3, mixHex(R[2], R[3], d * 0.4)], [0.75, mixHex(R[1], R[2], d * 0.7)], [1, mixHex(R[0], R[1], 0.3 + d * 0.5)]].forEach(([s, c2]) => g.addColorStop(s, flashed(a, c2)));
    ctx.fillStyle = g;
    ctx.fill();
    soft(ctx, l, R[3], 0.9, 0.6);
    crease(ctx, [at(2, 0.1), at(Math.round(N * 0.5), 0.2), at(N, 0)], rgbaOf(R[3], 0.7), 0.5);
    crease(ctx, [at(3, 0.6), at(Math.round(N * 0.5), 0.62), at(N - 1, 0.5)], rgbaOf('#fff2f4', 0.75 - d * 0.3), 0.5);
    ctx.restore();
  }
  // the bow: two full loops seen a little from the side, dark inside, folds running to the knot
  const jig = (P.sashA ?? 0) * 0.3;
  for (const [s, rot, k] of [[-1, 0.16, 1], [1, -0.22, 0.86]]) {
    const c = Math.cos(rot * s + jig);
    const n = Math.sin(rot * s + jig);
    const B = (x, y) => [b[0] + (s * x * c - y * n) * k, b[1] + (s * x * n + y * c) * k];
    const loop = () => trace(ctx, curve([B(0, -0.3), B(1.7, -2.3), B(3.9, -2.9), B(5.2, -1.6), B(5, 0.4), B(3.6, 1.6), B(1.6, 1.1), B(0, 0.5)], 6));
    loop();
    paint(ctx, a, mode, R[1], R[3]);
    if (mode !== 'fill') continue;
    ctx.save();
    loop();
    ctx.clip();
    const g = ctx.createLinearGradient(...B(2, -2.8), ...B(2.6, 1.6));
    [[0, R[0]], [0.45, R[1]], [1, R[2]]].forEach(([q, cc]) => g.addColorStop(q, flashed(a, s < 0 ? mixHex(cc, R[2], 0.3) : cc)));
    ctx.fillStyle = g;
    ctx.fill();
    trace(ctx, curve([B(4.9, -1.7), B(5.4, -0.8), B(4.9, 0.5), B(4, 0.1), B(3.9, -1), B(4.9, -1.7)], 5));
    ctx.fillStyle = flashed(a, R[3]);
    ctx.fill();
    for (const [x1, y1, x2, y2] of [[1.6, -1.2, 3.4, -1.7], [1.8, -0.4, 3.6, -0.3], [1.6, 0.4, 3.2, 0.8]]) crease(ctx, [B(0.3, 0), B(x1, y1), B(x2, y2)], rgbaOf(R[3], 0.7), 0.42);
    crease(ctx, [B(1.2, -1.5), B(2.6, -2.2), B(4.2, -2.1)], rgbaOf('#fff6f8', 0.95), 0.55);
    ctx.restore();
    loop();
    ctx.strokeStyle = rgbaOf(R[3], 0.7);
    ctx.lineWidth = 0.2;
    ctx.stroke();
  }
  const knot = () => trace(ctx, curve([[-1, -1], [0, -1.3], [1.1, -0.9], [1.3, 0.2], [0.9, 1.2], [-0.2, 1.4], [-1.1, 0.9], [-1.3, -0.1], [-1, -1]].map(([x, y]) => [b[0] + x, b[1] + y]), 4));
  knot();
  paint(ctx, a, mode, R[2], R[3]);
  if (mode !== 'fill') return;
  ctx.save();
  knot();
  ctx.clip();
  soft(ctx, [[b[0] - 1.2, b[1] + 1.2], [b[0] + 1, b[1] + 1.3]], R[3], 1.2, 0.8);
  soft(ctx, [[b[0] - 0.4, b[1] - 0.7], [b[0] + 0.8, b[1] - 0.4]], R[0], 0.8, 0.9);
  crease(ctx, [[b[0] - 0.4, b[1] - 1.1], [b[0] - 0.1, b[1]], [b[0] - 0.5, b[1] + 1.2]], rgbaOf(R[3], 0.8), 0.28);
  ctx.restore();
  knot();
  ctx.strokeStyle = rgbaOf(R[3], 0.8);
  ctx.lineWidth = 0.2;
  ctx.stroke();
}

// ---------- The cape ----------
// (one side of it, from her chest's frame: three broad leaves lapping from the throat out over the shoulder)
function capeHalf(a, K, s) {
  const sw = a.parts?.capelet ?? 0;
  // (it rides on her shoulder: its outer part goes part of the way with the arm under it)
  const bone = s > 0 ? 'armNu' : 'armFu';
  const M = (x, y) => {
    const p = [CX + s * x + sw * clamp((y - 64) / 9, 0, 1) * 1.5, y];
    const w = clamp((x - 5) / 9, 0, 1) ** 1.2 * 0.5;
    const q = K.pt(a, 'chest', p);
    return w > 0.01 ? lerp2(q, K.pt(a, bone, p), w) : q;
  };
  const neck = curve([M(1.2, 68.4), M(3.4, 65.8), M(5.6, 64)], 5);
  const over = curve([M(5.6, 64), M(9.4, 65.2), M(13, 67.6), M(15, 71), M(15.4, 73.6)], 6);
  const lobes = [[15.4, 73.6, 10.4, 74.6], [10.4, 74.6, 5.6, 74.4], [5.6, 74.4, 1.2, 72.4]];
  const hem = [];
  for (const [x0, y0, x1, y1] of lobes) for (let j = 0; j <= 9; j++) {
    const t = j / 9;
    const b = Math.sin(Math.PI * t) ** 0.8 * 2.2 + 0.7 * Math.max(0, 1 - Math.abs(t - 0.5) * 5);
    hem.push(M(mix(x0, x1, t), mix(y0, y1, t) + b));
  }
  return { M, neck, over, hem, all: [...neck, ...over, ...hem], lobes };
}
export function cape(ctx, a, mode, K) {
  for (const s of [-1, 1]) {
    const { M, neck, over, hem, lobes } = capeHalf(a, K, s);
    const C = L.cape;
    const shape = () => trace(ctx, neck, over, hem);
    shape();
    paint(ctx, a, mode, C[1], L.leafInk);
    if (mode !== 'fill') continue;
    ctx.save();
    shape();
    ctx.clip();
    const g = ctx.createLinearGradient(...M(s > 0 ? 0 : 15, 70), ...M(s > 0 ? 15 : 0, 70));
    (s > 0 ? [[0, C[1]], [0.5, C[0]], [0.8, C[1]], [1, C[2]]] : [[0, C[3]], [0.45, C[2]], [1, C[1]]]).forEach(([q, c]) => g.addColorStop(q, flashed(a, c)));
    ctx.fillStyle = g;
    ctx.fill();
    soft(ctx, curve([M(1, 67.6), M(4, 65), M(8, 64.4)], 5), L.cape[3], 2, 0.7);
    for (const [x0, y0, x1, y1] of lobes) {
      // each lobe a leaf: its midrib from the throat to its point, veins leaning off it
      const tip = [mix(x0, x1, 0.5), mix(y0, y1, 0.5) + 2.7];
      const root = [mix(5, tip[0], 0.2), 64.6];
      const rib = (t, dx = 0) => M(mix(root[0], tip[0], t) + dx, mix(root[1], tip[1], t) - Math.sin(Math.PI * t) * 0.5);
      crease(ctx, [rib(0.1), rib(0.55), rib(0.98)], rgbaOf(C[3], 0.8), 0.36);
      crease(ctx, [rib(0.1, 0.5), rib(0.55, 0.55), rib(0.94, 0.3)], rgbaOf('#f4ffe4', 0.8), 0.3);
      for (const t of [0.42, 0.62, 0.8]) for (const q of [-1, 1]) {
        const x = mix(root[0], tip[0], t);
        const y = mix(root[1], tip[1], t) - Math.sin(Math.PI * t) * 0.5;
        crease(ctx, [M(x, y), M(x + q * 0.9, y + 0.3), M(x + q * 1.6, y + 1.1)], rgbaOf(C[3], 0.5), 0.2);
      }
      // the shade where the next leaf laps over this one
      crease(ctx, [M(mix(5, x1, 0.4), 66.6), M(mix(5, x1, 0.8), 71), M(x1, y1 + 0.4)], rgbaOf(C[3], 0.8), 0.8);
    }
    ctx.restore();
    fine(ctx, hem, rgbaOf(L.leafInk, 0.8), 0.6);
    fine(ctx, hem, flashed(a, s > 0 ? L.fresh[2] : L.fresh[3]), 0.42);
    fine(ctx, hem.map(([x, y]) => [x, y - 0.1]), rgbaOf(L.fresh[0], s > 0 ? 0.85 : 0.4), 0.13);
  }
}
// Her near sleeve goes under the cape though it is drawn after it: `draw` the sleeve everywhere but there, then the cape's
// shade on it.
export function underCape(ctx, a, mode, K, draw) {
  const H = capeHalf(a, K, 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-400, -400, 800, 800);
  H.all.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.clip('evenodd');
  draw();
  const S = mode === 'fill' ? sleeveShape(a, 'N') : null;
  if (S) {
    trace(ctx, curve(S.A, 5), curve(S.B, 5).reverse());
    ctx.clip();
    soft(ctx, [...H.over, ...H.hem.slice(0, 22)].map(([x, y]) => [x, y + 0.5]), L.leafInk, 1.5, 0.45);
  }
  ctx.restore();
}

// ---------- Her throat: two green leaves for a collar, the carved locket ----------
export function collar(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk) return;
  const n = nk.pts.length - 1;
  const p = nk.pts[Math.round(n * 0.12)];
  const q = nk.pts[Math.round(n * 0.12) + 1];
  ctx.save();
  ctx.translate(...p);
  ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2);
  for (const s of [-1, 1]) {
    const on = (pts) => pts.map(([x, y]) => [x * s, y]);
    const out = curve(on([[0.5, 1.5], [2.6, 0.9], [4.6, -0.4], [5.6, -2.4]]), 6);
    const inn = curve(on([[5.6, -2.4], [3.6, -2.2], [1.9, -1.1], [0.5, 1.5]]), 6);
    const lf = () => trace(ctx, out, inn);
    lf();
    paint(ctx, a, mode, L.fresh[2], L.leafInk);
    if (mode !== 'fill') continue;
    ctx.save();
    lf();
    ctx.clip();
    const g = ctx.createLinearGradient(0, -2.4, 0, 1.4);
    [[0, s > 0 ? L.fresh[1] : L.fresh[2]], [0.6, L.fresh[2]], [1, L.fresh[3]]].forEach(([u, c]) => g.addColorStop(u, flashed(a, c)));
    ctx.fillStyle = g;
    ctx.fill();
    crease(ctx, on([[0.8, 1], [3, -0.6], [5.4, -2.3]]), rgbaOf(L.fresh[0], 0.95), 0.26);
    for (const [x, y] of [[2, 0.2], [3.2, -0.7], [4.2, -1.4]]) crease(ctx, on([[x, y], [x + 0.6, y + 0.3], [x + 0.9, y + 0.9]]), rgbaOf(L.fresh[3], 0.8), 0.17);
    ctx.restore();
  }
  // the locket on its cord, swinging
  ctx.translate(0, 0.6);
  ctx.rotate(a.parts?.locket ?? 0);
  const r = 1.55;
  const oval = (k, a0 = 0, a1 = TAU) => {
    ctx.beginPath();
    ctx.ellipse(0, 2.2, r * k, r * 1.12 * k, 0, a0, a1);
  };
  oval(1.06);
  paint(ctx, a, mode, L.wood[3], L.barkInk, 0.6);
  if (mode === 'fill') {
    oval(0.96);
    const g = ctx.createRadialGradient(0.5, 1.6, 0, 0, 2.2, r * 1.2);
    [[0, L.wood[0]], [0.5, L.wood[1]], [1, L.wood[2]]].forEach(([u, c]) => g.addColorStop(u, flashed(a, c)));
    ctx.fillStyle = g;
    ctx.fill();
    oval(0.76);
    ctx.strokeStyle = rgbaOf(L.wood[3], 0.8);
    ctx.lineWidth = 0.14;
    ctx.stroke();
    oval(0.88, -1.9, 0.1);
    ctx.strokeStyle = rgbaOf('#fff0c8', 0.95);
    ctx.lineWidth = 0.18;
    ctx.stroke();
    blossom(ctx, a, 0, 2.2, 0.95, 0.94);
    dot(ctx, 0, 0.44, 0.3, flashed(a, L.brass[3]));
    dot(ctx, 0, 0.42, 0.2, flashed(a, L.brass[1]));
  }
  ctx.restore();
}

// ---------- The neck, shaded round ----------
export function neckShade(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk || mode !== 'fill' || !nk.outline) return;
  ctx.save();
  trace(ctx, nk.outline);
  ctx.clip();
  const n = nk.pts.length - 1;
  const [bot, top] = [nk.pts[0], nk.pts[n]];
  const l = Math.hypot(top[0] - bot[0], top[1] - bot[1]) || 1;
  const N = [-(top[1] - bot[1]) / l, (top[0] - bot[0]) / l];
  const W = nk.wl[n];
  for (const s of [-1, 1]) {
    const c = nk.pts.map((p) => [p[0] + N[0] * W * 0.5 * s, p[1] + N[1] * W * 0.5 * s]);
    soft(ctx, c, L.skin[3], W * 0.36, c[0][0] < bot[0] ? 0.42 : 0.24, 9, [bot, top, 0.1, 0.5]);
  }
  // her chin's shade across the top of it
  soft(ctx, [[top[0] - W, top[1]], [top[0] + W, top[1]]], L.skin[3], W * 0.9, 0.5);
  glow(ctx, bot[0], bot[1], W * 0.7, L.skin[0], 0.5);
  ctx.restore();
}
