// Mother Alder's legs, root feet, arms, sleeves and hands (2026-12-15, the player: "the base might be holding her back, if
// so do the same to the base since it's the biggest weakness"). Until now these were the blank base's own tubes with
// clothes laid on in blocks: both legs one brown slab, her feet black hooks, her sleeves torn zigzags over bare sticks.
// Each is one shape of its own now, traced round the rig's joints (blShapes, skin.js):
//   trousers  wide soft bark-brown cloth, full at the shin, drawn in at the ankle by a band of woven leaves
//   rootFoot  a slim foot of living bark, three toes running on into roots that curl at their tips, one behind, moss at
//             the ankle, a green shoot on one root
//   arm       skin at the elbow turning to smooth bark at the wrist and back to skin across the palm, no hard cut
//   sleeve    a sheer sage sleeve close to the upper arm, opening past the elbow into a wide bell. Its low corner hangs
//             in the world whatever the arm does, and it slides back to the elbow as the arm goes up, like real cloth;
//             its inside seen past its lip; the lip cut in leaf points
//   handF     her free hand, every finger rigged; cupHand her near hand, the Heart Seed resting in it
// Sizes are in the body's own units (body.js) along a limb's frame, in the rig's pixels for the bell.
import { mixHex } from '../bossart/kit.js';
import { L, TAU, clamp, mix, lerp2, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, glow, U, frameOf, widthAt, beside } from './tones.js';
import { leaf } from './seed.js';

const e2 = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
// A root or a finger of bark: a line narrowing to a soft tip
const tapered = (line, w0, w1, p = 1) => {
  const n = line.length - 1;
  const W = line.map((_, i) => mix(w0, w1, (i / n) ** p));
  const e = line[n];
  const q = line[n - 1];
  const an = Math.atan2(e[1] - q[1], e[0] - q[0]);
  const tip = Array.from({ length: 5 }, (_, i) => [e[0] + (Math.cos(an - Math.PI / 2 + (Math.PI * (i + 1)) / 6) * W[n]) / 2, e[1] + (Math.sin(an - Math.PI / 2 + (Math.PI * (i + 1)) / 6) * W[n]) / 2]);
  return { l: beside(line, W, 0.5), r: beside(line, W, -0.5), tip, W };
};

// ---------- Feet ----------
// [from the instep, along the ground, its length forward, how tight its curl], far to near
const ROOTS = [
  { from: [1.4, 1], mid: [8, 1.4], run: 17, w: 4, curl: 2.1, d: 0.3 },
  { from: [-1.6, 1.4], mid: [-5.6, 3.2], run: -12, w: 3.8, curl: 2, d: 0.22 },
  { from: [1.6, 1.8], mid: [8.4, 3], run: 21, w: 4.6, curl: 2.5, d: 0.06 },
  { from: [0.2, 2.2], mid: [4.4, 4.4], run: 13.6, w: 4.2, curl: 1.9, d: 0 },
];
export function rootFoot(ctx, a, mode, side) {
  const lg = a.blShapes?.[`leg${side}`];
  const ft = a.blShapes?.[`foot${side}`];
  if (!lg || !ft) return;
  const near = side === 'N';
  const M = ft.M;
  const F = (x, y) => [M[0] * x * U + M[2] * y * U + M[4], M[1] * x * U + M[3] * y * U + M[5]];
  const on = (pts) => pts.map(([x, y]) => F(x, y));
  const YB = Math.max(...ft.pts.map((p) => p[1])) / U + 0.2;
  const reach = 1 + (a.parts?.roots ?? 0) * 0.3;
  const dark = near ? 0 : 0.35;
  const C = L.bark.map((c) => mixHex(c, L.bark[3], dark));
  const S = frameOf(lg.knee, lg.ank);
  const k = S.len;

  const roots = ROOTS.map(({ from, mid, run, w, curl, d }) => {
    const sd = Math.sign(run);
    const R = Math.abs(run) * reach;
    const g = YB - w * 0.16;
    const line = [from, [mid[0] * (0.7 + 0.3 * reach), Math.min(mid[1], g - 0.6)], [sd * R * 0.72, g], [sd * R * 0.9, g - 0.2]];
    // the tip curls up and back over itself
    for (let i = 1; i <= 7; i++) {
      const th = Math.PI / 2 - (i / 7) * 3.9;
      const r = curl * (1 - (i / 7) * 0.5);
      line.push([sd * (R * 0.96 + Math.cos(th) * r), g - curl + Math.sin(th) * r]);
    }
    const c = curve(line, 5);
    return { ...tapered(c, w, 0.7, 0.8), c, d, w, sd, g };
  });
  const ankle = () => trace(ctx, curve([S(k * 0.84, 3.4), F(3.2, -0.6), F(4.8, 2), F(6.2, 3.6), F(3, 5.2)], 5), curve([F(-3.4, 5), F(-4, 2.2), F(-3.3, -0.4), S(k * 0.84, -3.2)], 5));
  for (const r of roots) {
    trace(ctx, on(r.l), on(r.tip), on(r.r.slice().reverse()));
    paint(ctx, a, mode, C[1], L.barkInk);
    if (mode !== 'fill') continue;
    ctx.save();
    trace(ctx, on(r.l), on(r.tip), on(r.r.slice().reverse()));
    ctx.clip();
    ctx.fillStyle = flashed(a, mixHex(C[1], C[3], r.d));
    ctx.fill();
    const lo = r.sd > 0 ? -0.44 : 0.44;
    soft(ctx, on(beside(r.c, r.W, lo)), C[3], 0.9, 0.75);
    soft(ctx, on(beside(r.c, r.W, -lo * 0.55)), C[0], 0.5, 0.8 - r.d);
    // (grain along it)
    const n = r.c.length - 1;
    crease(ctx, on(beside(r.c, r.W, lo * 0.1).slice(Math.round(n * 0.16), Math.round(n * 0.62))), rgbaOf(C[3], 0.7), 0.24);
    ctx.restore();
  }
  ankle();
  paint(ctx, a, mode, C[1], L.barkInk);
  if (mode !== 'fill') return;
  ctx.save();
  ankle();
  ctx.clip();
  const g = ctx.createLinearGradient(...F(-4, 0), ...F(5, 0));
  [[0, C[3]], [0.4, C[2]], [0.75, C[1]], [1, mixHex(C[1], C[0], 0.7)]].forEach(([s, c]) => g.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fill();
  for (const x of [-1.8, 0.2, 2]) crease(ctx, [S(k * 0.86, x), F(x + 0.2, 0.4), F(x * 1.7 + 0.8, 4.6)], rgbaOf(C[3], 0.6), 0.28);
  crease(ctx, [S(k * 0.88, 2.4), F(2.9, 0.6), F(5, 3.2)], rgbaOf(C[0], 0.8), 0.4);
  ctx.restore();
  // (moss grown over the instep, soft round tufts, lit on top)
  for (const [x, y, r, c] of [[-3.2, 1.4, 1.7, 2], [3.6, 2, 1.7, 1], [-1.2, 2.3, 1.9, 1], [1.2, 2.4, 2, 1], [-0.1, 1.2, 1.5, 0]]) {
    const p = F(x, y);
    ctx.beginPath();
    ctx.arc(p[0], p[1], r * U, 0, TAU);
    ctx.fillStyle = flashed(a, mixHex(L.moss[c], L.moss[2], dark));
    ctx.fill();
    glow(ctx, p[0] + 0.1, p[1] - 0.2, r * U * 0.8, L.moss[0], near ? 0.8 : 0.3);
  }
  if (near) {
    const q = roots[2].c[Math.round(roots[2].c.length * 0.42)];
    for (const [an, l] of [[-2, 2], [-1, 2.4]]) leaf(ctx, a, 'fill', ...F(q[0], q[1] - 1.4), l, an + Math.sin((a.t ?? 0) * 1.4) * 0.08, L.fresh, 0.42);
  }
}

// ---------- Trousers ----------
export function trousers(ctx, a, mode, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  const near = side === 'N';
  const { hip, knee, ank } = lg;
  const T = frameOf(hip, knee);
  const Q = frameOf(knee, ank);
  const h = T.len;
  const q = Q.len;
  // (v 0 the hip, 1 the knee, 2 the ankle: the cloth turning smoothly through the knee)
  const P = (v, x) => {
    const p0 = T(h * v, x);
    const p1 = Q(q * (v - 1), x);
    const e = e2((v - 0.8) / 0.4);
    return [mix(p0[0], p1[0], e), mix(p0[1], p1[1], e)];
  };
  const wF = [[-0.1, 7], [0.5, 8.6], [1, 9.2], [1.42, 10.4], [1.7, 9.4], [1.86, 5.6]];
  const wB = [[-0.1, 7.4], [0.5, 8.4], [1, 9], [1.42, 10.2], [1.7, 9.2], [1.86, 5.4]];
  const edge = (W, s) => Array.from({ length: 40 }, (_, i) => {
    const v = -0.1 + (i / 39) * 1.96;
    return P(v, s * widthAt(W, v));
  });
  const E1 = edge(wF, 1);
  const E2 = edge(wB, -1);
  const shape = () => trace(ctx, E1, E2.slice().reverse());
  const C = L.bark.map((c) => mixHex(c, L.bark[3], near ? 0 : 0.4));
  shape();
  paint(ctx, a, mode, C[1]);
  // the frill under the band: leaf points over her ankle
  const frill = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j <= 6; j++) {
    const t = j / 6;
    frill.push(P(1.93 + 0.1 * Math.sin(Math.PI * t) ** 0.8, mix(5.4, -5.2, (i + t) / 5)));
  }
  const cuff = () => trace(ctx, [P(1.85, 5.2)], frill, [P(1.85, -5)]);
  cuff();
  paint(ctx, a, mode, C[2]);
  const band = () => trace(ctx, curve([P(1.83, 5.9), P(1.845, 2), P(1.845, -2), P(1.83, -5.7)], 5), curve([P(1.925, -5.6), P(1.945, -2), P(1.945, 2), P(1.925, 5.8)], 5));
  band();
  paint(ctx, a, mode, L.fresh[2], L.leafInk);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip();
  const b0 = P(1.3, -10);
  const b1 = P(1.3, 10.4);
  const g = ctx.createLinearGradient(...b0, ...b1);
  [[0, C[3]], [0.3, C[2]], [0.62, C[1]], [0.84, mixHex(C[1], C[0], 0.6)], [1, C[1]]].forEach(([s, c]) => g.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fill();
  soft(ctx, E2, L.barkInk, 3, near ? 0.5 : 0.6, 11);
  if (!near) soft(ctx, E1, L.barkInk, 2.2, 0.5);
  // long folds falling from the hip, swelling over the shin, gathered into the band: each a shade with its light beside it
  for (const [x, v0, w] of [[-5, 0.5, 0.9], [-1.6, 0.2, 1], [2, 0.7, 1], [5.2, 0.4, 0.8]]) {
    const L1 = (dx) => [P(v0, x * 0.7 + dx), P(1, x * 0.95 + dx), P(1.45, x * 1.25 + dx), P(1.72, x * 1.05 + dx), P(1.87, x * 0.7 + dx)];
    crease(ctx, L1(0), rgbaOf(L.barkInk, near ? 0.5 : 0.55), w);
    crease(ctx, L1(1.5), rgbaOf(C[0], near ? 0.5 : 0.22), w * 0.8);
  }
  for (const x of [-6.6, -3.4, 0.4, 3.8, 6.8]) crease(ctx, [P(1.66, x * 1.2), P(1.78, x * 0.92), P(1.86, x * 0.72)], rgbaOf(L.barkInk, 0.65), 0.45);
  ctx.restore();
  cuff();
  ctx.fillStyle = flashed(a, C[2]);
  ctx.fill();
  fine(ctx, frill, rgbaOf(C[0], near ? 0.8 : 0.3), 0.24);
  // the band: leaves woven nose to tail round her ankle
  band();
  ctx.fillStyle = flashed(a, near ? L.fresh[3] : mixHex(L.fresh[3], L.leafInk, 0.4));
  ctx.fill();
  ctx.save();
  band();
  ctx.clip();
  const dir = Math.atan2(P(1.89, 6)[1] - P(1.89, -6)[1], P(1.89, 6)[0] - P(1.89, -6)[0]);
  for (let i = 0; i < 5; i++) leaf(ctx, a, 'fill', ...P(1.89 + (i % 2 ? 0.02 : -0.02), -6.6 + i * 2.6), 1.35, dir + (i % 2 ? 0.28 : -0.28), near ? L.fresh : L.leaf, 0.42);
  ctx.restore();
}

// ---------- Arms ----------
export function arm(ctx, a, mode, side) {
  const s = a.blShapes?.[`arm${side}`];
  if (!s) return;
  const near = side === 'N';
  const E = frameOf(s.el, s.wr);
  const l = E.len;
  const f = curve([[-1, 2.7], [l * 0.24, 3.1], [l * 0.66, 2.4], [l, 2], [l + 1.6, 2.1]].map(([x, y]) => E(x, y)), 6);
  const b = curve([[l + 1.6, -2.1], [l, -2], [l * 0.66, -2.5], [l * 0.24, -3.3], [-1, -2.9]].map(([x, y]) => E(x, y)), 6);
  trace(ctx, f, b);
  paint(ctx, a, mode, L.bark[1], L.barkInk);
  if (mode !== 'fill') return;
  const C = near ? L.bark : L.bark.map((c) => mixHex(c, L.bark[3], 0.25));
  const g = ctx.createLinearGradient(...s.el, ...s.wr);
  [[0, L.skin[1]], [0.22, mixHex(L.skin[2], C[0], 0.5)], [0.55, C[1]], [0.86, mixHex(C[1], C[0], 0.3)], [1, mixHex(C[0], L.skin[2], 0.5)]].forEach(([u, c]) => g.addColorStop(u, flashed(a, c)));
  ctx.save();
  trace(ctx, f, b);
  ctx.clip();
  ctx.fillStyle = g;
  ctx.fill();
  soft(ctx, b, C[3], 1, 0.7);
  soft(ctx, f.map((p, i) => lerp2(p, b[b.length - 1 - i], 0.24)), '#f4dcc0', 0.5, near ? 0.7 : 0.35);
  for (const [x0, x1, y] of [[0.34, 0.86, -0.7], [0.46, 0.98, 0.5]]) crease(ctx, [E(l * x0, y), E(l * (x0 + x1) * 0.5, y * 1.3), E(l * x1, y * 0.8)], rgbaOf(C[3], 0.6), 0.2);
  ctx.restore();
}

// ---------- Sleeves ----------
// (its shape for this frame, in the rig's pixels)
export function sleeveShape(a, side) {
  const s = a.blShapes?.[`arm${side}`];
  if (!s) return null;
  const { sh, el, wr } = s;
  const dirOf = (p, q) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const u = dirOf(sh, el);
  const d = dirOf(el, wr);
  const nu = [-u[1], u[0]];
  const n = [-d[1], d[0]];
  let ne = [nu[0] + n[0], nu[1] + n[1]];
  const nl = Math.max(0.6, Math.hypot(...ne));
  ne = [ne[0] / nl, ne[1] / nl];
  const sw = a.parts?.[`sleeve${side}`] ?? 0;
  // (as the arm goes up the bell slides back to the elbow)
  const f = mix(0.9, 0.36, e2(-d[1] * 1.1));
  const o = lerp2(el, wr, f);
  const down = Math.max(0, d[1]);
  const rim = (k) => {
    const drop = 7.6 * e2((k * n[1] + 0.45) / 1.45);
    const w = 2 + 1.5 * down;
    return [o[0] + n[0] * k * w + d[0] * 1.5 * down + sw * drop * 0.22 + sw * 0.5 * down, o[1] + n[1] * k * w + d[1] * 1.5 * down + drop];
  };
  const side1 = (k) => {
    const R = rim(k);
    const e0 = [el[0] + ne[0] * k * 2.35, el[1] + ne[1] * k * 2.35];
    const on = (p, w) => [p[0] + nu[0] * k * w, p[1] + nu[1] * k * w];
    const m = lerp2(e0, R, 0.5);
    const hang = Math.max(0, R[1] - o[1]) * 0.1;
    return [on(lerp2(sh, el, -0.1), 0.8), on(lerp2(sh, el, -0.05), 1.9), on(sh, 2.35), on(lerp2(sh, el, 0.4), 2.35), e0, [m[0] + n[0] * k * 0.35, m[1] + n[1] * k * 0.35 + hang], R];
  };
  return { sh, el, wr, u, d, n, o, A: side1(-1), B: side1(1), down };
}
export function sleeve(ctx, a, mode, side, part) {
  const S = sleeveShape(a, side);
  if (!S) return;
  const near = side === 'N';
  const { el, d, o } = S;
  const A = curve(S.A, 6);
  const B = curve(S.B, 6);
  const p0 = A[A.length - 1];
  const p1 = B[B.length - 1];
  const span = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  // a lip from one corner to the other, bowed `b` along the arm; `pt` how deep its leaf points
  const lip = (b, pt, N = 5) => Array.from({ length: N * 7 + 1 }, (_, i) => {
    const t = i / (N * 7);
    const bow = 4 * t * (1 - t) * b + pt * Math.sin(Math.PI * ((t * N) % 1)) ** 0.8;
    return [mix(p0[0], p1[0], t) + d[0] * bow, mix(p0[1], p1[1], t) + d[1] * bow];
  });
  const C = near ? L.gauze : L.gauze.map((c) => mixHex(c, L.gauze[3], 0.28));
  if (part === 'inside') {
    const far = lip(0.5 + span * 0.16, 0.5);
    const nearLip = lip(-0.5 - span * 0.05, 0);
    const hole = () => trace(ctx, far, nearLip.slice().reverse());
    hole();
    paint(ctx, a, mode, C[3], L.leafInk);
    if (mode !== 'fill') return;
    ctx.save();
    hole();
    ctx.clip();
    ctx.fillStyle = flashed(a, mixHex(C[3], '#3c5a3a', 0.35));
    ctx.fill();
    soft(ctx, nearLip, '#33502e', 2.4, 0.6);
    soft(ctx, far, C[1], 0.9, 0.5);
    ctx.restore();
    fine(ctx, far, flashed(a, L.fresh[3]), 0.34);
    return;
  }
  const front = lip(-0.5 - span * 0.05, 0.95);
  const shape = () => trace(ctx, A, front, B.slice().reverse());
  shape();
  paint(ctx, a, mode, C[1], L.leafInk);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip();
  const low = p1[1] > p0[1] ? p1 : p0;
  const g = ctx.createLinearGradient(...lerp2(S.sh, el, 0.3), low[0], low[1] + 0.5);
  [[0, mixHex(C[0], C[1], 0.5)], [0.35, C[1]], [0.75, C[2]], [1, mixHex(C[2], C[3], 0.45)]].forEach(([s, c]) => g.addColorStop(s, flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fill();
  // (sheer: her arm showing softly through it)
  soft(ctx, curve([S.sh, lerp2(S.sh, el, 0.6), el, lerp2(el, o, 0.6), o], 5), '#c8a888', 2.6, near ? 0.34 : 0.24);
  // its folds: from the bend of the elbow fanning out to the leaf points, a shade and its light
  const root = lerp2(el, o, 0.1);
  const lowSide = (p1[1] > p0[1] ? B : A).slice(Math.round(A.length * 0.4));
  soft(ctx, lowSide, C[3], 1.7, 0.6);
  for (const [t, w] of [[0.2, 0.5], [0.4, 0.8], [0.6, 0.9], [0.8, 0.8]]) {
    const e = front[Math.round(t * (front.length - 1))];
    const m = lerp2(root, e, 0.5);
    const b = 0.06 * span;
    crease(ctx, [lerp2(root, e, 0.1), [m[0], m[1] + b], e], rgbaOf(C[3], 0.75), w);
    crease(ctx, [lerp2(root, e, 0.2), [m[0] + 0.6, m[1] + b - 0.3], [e[0] + 0.7, e[1] - 0.2]], rgbaOf('#ffffff', near ? 0.6 : 0.35), w * 0.6);
  }
  for (const [x, y] of [[0.5, 1], [0.9, -0.6]]) crease(ctx, [lerp2(S.sh, el, x), [el[0] + S.n[0] * y, el[1] + S.n[1] * y], lerp2(el, o, 0.3)], rgbaOf(C[3], 0.5), 0.4);
  soft(ctx, (p1[1] > p0[1] ? A : B).map((p) => [p[0], p[1] + 0.5]), '#ffffff', 0.8, near ? 0.5 : 0.25);
  // a vine embroidered round the bell, following its lip
  if (span > 4) {
    const N = 34;
    const vine = Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N;
      const q = [mix(p0[0], p1[0], t), mix(p0[1], p1[1], t)];
      const back = -2.1 - 4 * t * (1 - t) * span * 0.05 + 0.34 * Math.sin(t * span * 1.5);
      return [q[0] + d[0] * back, q[1] + d[1] * back];
    });
    fine(ctx, vine, rgbaOf(L.fresh[3], 0.75), 0.17);
    for (let i = 3; i < N; i += 4) {
      const e = vine[i];
      const v = vine[i + 1];
      leaf(ctx, a, 'fill', ...e, 0.95, Math.atan2(v[1] - e[1], v[0] - e[0]) + (i % 8 < 4 ? 0.9 : -0.9), L.fresh, 0.42, 0.9);
    }
  }
  ctx.restore();
  // the lip: a turned band of fresh green, lit along its edge
  fine(ctx, front, rgbaOf(L.leafInk, 0.7), 0.66);
  fine(ctx, front, flashed(a, near ? L.fresh[2] : L.fresh[3]), 0.48);
  fine(ctx, front.map(([x, y]) => [x - d[0] * 0.12, y - d[1] * 0.12]), rgbaOf(L.fresh[0], near ? 0.8 : 0.35), 0.14);
}

// ---------- Hands ----------
const HAND_SHAPES = {
  relaxed: { c: [0.25, 0.15, 0.2, 0.26, 0.34], s: 0 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  grip: { c: [0.7, 0.78, 0.84, 0.88, 0.92], s: -0.3 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
  rub: { c: [0.3, 0.45, 0.55, 0.62, 0.7], s: -0.2 },
};
function spring(st, key, goal, k, c, dt) {
  const v = (st[key + 'V'] ?? 0) + ((goal - (st[key] ?? goal)) * k - (st[key + 'V'] ?? 0) * c) * dt;
  st[key + 'V'] = v;
  st[key] = (st[key] ?? goal) + v * dt;
  return st[key];
}
function handTargets(m, a, dead, posed) {
  const test = m.handTest;
  if (test) return typeof test === 'string' ? { F: test, N: test } : test;
  if (dead) return { F: 'limp', N: 'limp' };
  if ((a.hurtAgo ?? 9) < 0.5) return { F: 'open', N: 'grip' };
  if (posed) return posed;
  return { F: 'relaxed', N: 'grip' };
}
export function handRig(m, a, st, dt, dead, posed) {
  const tg = handTargets(m, a, dead, posed);
  const out = {};
  const t = a.t ?? 0;
  for (const side of ['F', 'N']) {
    const sh = HAND_SHAPES[tg[side]] ?? HAND_SHAPES.relaxed;
    const c = [];
    for (let i = 0; i < 5; i++) {
      const k = i === 0 ? 60 : 64 + i * 12;
      // (her fingers are never quite still: a slow ripple along them, as if to a tune)
      const rip = dead ? 0 : 0.05 * Math.sin(t * 1.7 - i * 0.7 + (side === 'N' ? 1.4 : 0));
      c.push(clamp(spring(st, `alH${side}${i}`, sh.c[i] + rip, k, 2 * Math.sqrt(k) * 0.72, dt), -0.05, 1.05));
    }
    out[side] = { c, s: spring(st, `alHs${side}`, sh.s, 120, 2 * Math.sqrt(120) * 0.75, dt) };
  }
  a.alHands = out;
}
export function handInfo(a, side) {
  const hs = a.blShapes?.[`hand${side}`];
  if (!hs) return null;
  const hd = a.alHands?.[side] ?? { c: HAND_SHAPES.relaxed.c, s: 0 };
  const [cx, cy] = hs.c;
  const r = hs.r * 1.04;
  return { hs, hd, cx, cy, r, ky: cy + r * 0.05 };
}
// one finger: from [x, y] at angle `ang` (0 pointing down), its joints curling it toward the palm
function digit(ctx, kx, ky0, ang, len, w0, w1, curl) {
  const c = clamp(curl, -0.05, 1.05);
  const line = [[kx - Math.sin(ang) * w0 * 0.45, ky0 - Math.cos(ang) * w0 * 0.45]];
  const n = [Math.cos(ang), -Math.sin(ang)];
  let th = 0;
  let along = w0 * 0.45;
  let across = 0;
  for (const [k, q] of [[0.46, 1.15], [0.32, 1.35], [0.22, 0.9]]) {
    th += c * q;
    along += Math.max(len * k * Math.cos(th), w0 * 0.12);
    across -= len * k * Math.sin(th) * 0.24;
    line.push([line[0][0] + Math.sin(ang) * along + n[0] * across, line[0][1] + Math.cos(ang) * along + n[1] * across]);
  }
  const p = curve(line, 5);
  const T = tapered(p, w0, mix(w1, w0 * 0.96, clamp(c * 1.3, 0, 1)));
  trace(ctx, T.l, T.tip, T.r.slice().reverse());
  return { p, W: T.W, mid: line[1], n };
}
const DIGITS = [
  { x: 0.47, len: 0.92, w: 0.38, ang: 0.07 },
  { x: 0.16, len: 1.04, w: 0.39, ang: 0.02 },
  { x: -0.16, len: 0.96, w: 0.38, ang: -0.03 },
  { x: -0.47, len: 0.76, w: 0.34, ang: -0.1 },
];
// (her skin, a breath of bark at the wrist and at each fingertip)
function handSkin(ctx, a, far) {
  return L.skin.map((c) => mixHex(c, L.skin[3], far ? 0.22 : 0));
}
export function handF(ctx, a, mode) {
  const H = handInfo(a, 'F');
  if (!H) return;
  const { hs, hd, cx, cy, r, ky } = H;
  const C = handSkin(ctx, a, true);
  const sp = hd.s;
  const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
  ctx.save();
  ctx.transform(...hs.M);
  const palm = () => trace(ctx, curve([[cx - r * 0.42, cy - r * 1.1], [cx - r * 0.58, cy - r * 0.6], [cx - r * 0.64, cy - r * 0.2], [cx - r * 0.6, ky], [cx, ky + r * (0.1 + fist * 0.08)], [cx + r * 0.6, ky], [cx + r * 0.66, cy - r * 0.25], [cx + r * 0.56, cy - r * 0.62], [cx + r * 0.42, cy - r * 1.1]], 5));
  const finger = (i) => {
    const f = DIGITS[i];
    return digit(ctx, cx + f.x * r * (1 + sp * 0.12), ky - Math.abs(f.x) * r * 0.08, f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, f.len * r, f.w * r, f.w * r * 0.72, hd.c[i + 1]);
  };
  const tc = hd.c[0];
  const thumb = () => digit(ctx, cx + r * 0.46, cy - r * 0.42, mix(0.75 + sp * 0.25, -0.5, clamp(tc, 0, 1)), r * 0.82, r * 0.42, r * 0.3, tc * 0.5);
  const pieces = [...[3, 2, 1, 0].map((i) => () => finger(i)), thumb, palm];
  if (mode === 'line') {
    for (const p of pieces) {
      p();
      paint(ctx, a, mode, C[1]);
    }
    ctx.restore();
    return;
  }
  pieces.forEach((p, n) => {
    const f = p();
    ctx.fillStyle = flashed(a, C[1]);
    ctx.fill();
    ctx.save();
    p();
    ctx.clip();
    if (n === 5) {
      const g = ctx.createLinearGradient(cx, cy - r * 1.1, cx, ky);
      g.addColorStop(0, rgbaOf(L.bark[0], 0.95));
      g.addColorStop(0.65, rgbaOf(L.bark[0], 0));
      ctx.fillStyle = g;
      ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
      soft(ctx, [[cx - r * 0.64, cy - r * 0.6], [cx - r * 0.62, ky]], C[3], r * 0.34, 0.5);
      glow(ctx, cx + r * 0.16, cy - r * 0.2, r * 0.6, C[0], 0.8);
    } else {
      const N = f.p.length - 1;
      const g = ctx.createLinearGradient(...f.p[0], ...f.p[N]);
      g.addColorStop(0.45, rgbaOf(L.bark[0], 0));
      g.addColorStop(1, rgbaOf(L.bark[0], 0.7));
      ctx.fillStyle = g;
      ctx.fill();
      fine(ctx, beside(f.p, f.W, 0.42), rgbaOf(C[3], 0.65), r * 0.08);
      fine(ctx, beside(f.p, f.W, -0.14).slice(1, -1), rgbaOf(C[0], 0.8), r * 0.07);
    }
    ctx.restore();
    if (n < 5) {
      p();
      ctx.strokeStyle = rgbaOf(L.skin[3], 0.6);
      ctx.lineWidth = r * 0.05;
      ctx.stroke();
    }
  });
  ctx.restore();
}

// Her near hand under the Heart Seed: drawn upright like the seed, whatever the arm does. part 'back': her wrist, palm and
// the fingers behind the seed; 'front': her thumb and first finger over its foot. `curl` opens and closes them.
export function cupHand(ctx, a, mode, r, wrist, part, hd) {
  const C = handSkin(ctx, a, false);
  const o = (0.8 - clamp((hd.c[1] + hd.c[2] + hd.c[3]) / 3, 0, 1)) * 0.5;
  // [root, middle, tip] in hand sizes; + x the side she faces
  const F = (pts, w0, w1, lean) => {
    const line = curve(pts.map(([x, y]) => [(x + lean * Math.max(0, -y) * o) * r, y * r]), 6);
    return { line, T: tapered(line, w0 * r, w1 * r) };
  };
  const draw = ({ line, T }) => {
    const path = () => trace(ctx, T.l, T.tip, T.r.slice().reverse());
    path();
    paint(ctx, a, mode, C[1]);
    if (mode !== 'fill') return;
    ctx.save();
    path();
    ctx.clip();
    const n = line.length - 1;
    const g = ctx.createLinearGradient(...line[0], ...line[n]);
    g.addColorStop(0.5, rgbaOf(L.bark[0], 0));
    g.addColorStop(1, rgbaOf(L.bark[0], 0.6));
    ctx.fillStyle = g;
    ctx.fill();
    fine(ctx, beside(line, T.W, 0.4), rgbaOf(C[3], 0.6), r * 0.1);
    fine(ctx, beside(line, T.W, -0.12).slice(2, -2), rgbaOf(C[0], 0.9), r * 0.08);
    ctx.restore();
    path();
    ctx.strokeStyle = rgbaOf(L.skin[3], 0.7);
    ctx.lineWidth = r * 0.055;
    ctx.stroke();
  };
  if (part === 'back') {
    draw(F([[-0.3, 0.3], [-0.9, -0.1], [-1.14, -0.66], [-1, -1.16]], 0.44, 0.28, -0.5));
    draw(F([[0.5, 0.2], [1.02, -0.3], [1.2, -0.9], [1.04, -1.5]], 0.44, 0.28, 0.5));
    return;
  }
  // the palm, its heel running on into the wrist
  const wl = Math.hypot(...wrist) || 1;
  const w = [wrist[0] / wl, wrist[1] / wl];
  const nx = -w[1];
  const ny = w[0];
  const e = [w[0] * Math.max(wl, r * 0.9), w[1] * Math.max(wl, r * 0.9)];
  const stub = () => trace(ctx, curve([[e[0] + nx * r * 0.45, e[1] + ny * r * 0.45], [nx * r * 0.56 + w[0] * r * 0.4, ny * r * 0.56 + w[1] * r * 0.4], [nx * r * 0.5, ny * r * 0.5 + r * 0.16]], 4), curve([[-nx * r * 0.5, -ny * r * 0.5 + r * 0.16], [-nx * r * 0.56 + w[0] * r * 0.4, -ny * r * 0.56 + w[1] * r * 0.4], [e[0] - nx * r * 0.45, e[1] - ny * r * 0.45]], 4));
  const palm = () => trace(ctx, curve([[-0.86, -0.16], [-0.8, 0.28], [-0.44, 0.66], [0.06, 0.78], [0.56, 0.6], [0.88, 0.2], [0.9, -0.2], [0.5, 0], [0, 0.1], [-0.46, 0.02], [-0.86, -0.16]].map(([x, y]) => [x * r, y * r]), 5));
  for (const p of [stub, palm]) {
    p();
    paint(ctx, a, mode, C[1]);
  }
  if (mode === 'fill') {
    ctx.save();
    stub();
    ctx.clip();
    const g = ctx.createLinearGradient(...e, 0, 0);
    g.addColorStop(0, rgbaOf(L.bark[0], 1));
    g.addColorStop(0.9, rgbaOf(L.bark[0], 0));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    ctx.save();
    palm();
    ctx.clip();
    soft(ctx, curve([[-0.8, 0.28], [-0.44, 0.66], [0.06, 0.8], [0.56, 0.62]].map(([x, y]) => [x * r, y * r]), 4), C[3], r * 0.4, 0.5);
    glow(ctx, r * 0.3, r * 0.14, r * 0.6, '#fffbe0', 0.8);
    ctx.restore();
  }
  draw(F([[0.28, 0.42], [0.62, -0.02], [0.72, -0.56], [0.5, -1.02]], 0.46, 0.3, 0.4));
  draw(F([[-0.12, 0.46], [0.14, 0.02], [0.2, -0.46], [0.04, -0.86]], 0.46, 0.3, 0.2));
  draw(F([[-0.5, 0.36], [-0.62, -0.1], [-0.5, -0.56], [-0.26, -0.84]], 0.46, 0.32, -0.3));
}
