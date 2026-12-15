// Warden Nightquill's legs, owl feet and sleeves (2026-12-15, the player: "the base might be holding her back, if so do
// the same to the base since it's the biggest weakness"). Until now these were the blank base's own tubes with clothes
// laid on in blocks: the seat of her breeches a hard-edged box over the legs, her shins and down cuffs separate lumps.
// Each is one shape of its own now, traced round the rig's joints (blShapes, skin.js):
//   leg     a cream feathered shin slimming to the ankle, a bell of down falling over the foot, then an owl's foot:
//           three plump scaled toes forward and one back, each with its curved talon
//   breeches  an owl's feathered "trousers": full thighs whose edges break into soft feather tips, rows of rounded
//           feathers lapping down them, gathered into a buckled strap below the knee
//   sleeve  shoulder to wrist in one shape, rounded through the elbow; a turn-back piped in gold with a button; then a
//           ruff of cream feathers over the glove's wrist
// Sizes are in the body's own units (body.js).
import { mixHex } from '../bossart/kit.js';
import { L, clamp, mix, lerp2, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, dot, glow, U, frameOf, widthAt, beside } from './tones.js';

// Rows of rounded feathers lapping down a form. `M(x, v)`: a point on it, x -1..1 across, v 0..1 down. rows: [v, how
// many across, where they start]. Each row a soft shade under its tips, the tips lit, a short shaft in each.
function rowsOf(ctx, M, rows, { amp = 0.05, dark, light, al = 0.5, w = 1, sag = 0.02 }) {
  for (const [v, n, ph] of rows) {
    const lip = [];
    const N = n * 9;
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * 2 - 1;
      const t = (((x + 1) / 2) * n + ph) % 1;
      lip.push([x, v + amp * Math.sin(Math.PI * t) ** 0.62 - sag * x * x]);
    }
    soft(ctx, lip.map(([x, y]) => M(x, y + 0.016)), dark, 1.5 * w, al, 5);
    fine(ctx, lip.map(([x, y]) => M(x, y - 0.008)), rgbaOf(light, 0.3), 0.26 * w);
    for (let k = 0; k < n + 1; k++) {
      const x = ((k + 0.5 - ph) / n) * 2 - 1;
      if (Math.abs(x) > 0.92) continue;
      crease(ctx, [M(x, v - amp * 0.9), M(x, v), M(x, v + amp * 0.72)], rgbaOf(light, 0.34), 0.24 * w);
    }
  }
}
// an edge broken into soft feather tips: each swells out and tucks back in under the next, pointing down
const feathered = (n, ph, amp) => (u) => {
  const v = (u * n + ph) % 1;
  return amp * (v < 0.76 ? (v / 0.76) ** 1.6 : ((1 - v) / 0.24) ** 1.1);
};

// ---------- Shin and foot ----------
export function lowerLeg(ctx, a, mode, side) {
  const lg = a.blShapes?.[`leg${side}`];
  const ft = a.blShapes?.[`foot${side}`];
  if (!lg || !ft) return;
  const near = side === 'N';
  const { knee, ank } = lg;
  const S = frameOf(knee, ank);
  const k = S.len;
  const M = ft.M;
  const F = (x, y) => [M[0] * x * U + M[2] * y * U + M[4], M[1] * x * U + M[3] * y * U + M[5]];
  // (the pads sit where the base's foot met the ground)
  const YB = Math.max(...ft.pts.map((p) => p[1])) / U + 0.3;
  foot(ctx, a, mode, F, YB, near);

  // the shin
  const C = near ? L.cream : [L.cream[1], '#eadbc0', '#d2bd9a', '#a88e6c'];
  const wf = [5.6, 6, 5.7, 4.8, 4];
  const wb = [5.6, 6.3, 6.1, 5, 4];
  const us = [-0.06, 0.18, 0.42, 0.68, 0.94];
  const front = curve(us.map((u, i) => S(k * u, wf[i])), 6);
  const back = curve(us.map((u, i) => S(k * u, -wb[i])).reverse(), 6);
  trace(ctx, front, back);
  paint(ctx, a, mode, C[1]);
  if (mode === 'fill') {
    ctx.save();
    trace(ctx, front, back);
    ctx.clip();
    soft(ctx, back, C[3], 2.6, 0.55);
    soft(ctx, front.map(([x, y]) => [x - 0.9, y]), '#ffffff', 1.1, near ? 0.75 : 0.35);
    rowsOf(ctx, (x, v) => S(k * v, x * 6.2), [[0.2, 2, 0.3], [0.42, 2, 0.8], [0.63, 2, 0.3]], { amp: 0.1, dark: L.feather[1], light: '#ffffff', al: near ? 0.24 : 0.3, w: 0.8 });
    ctx.restore();
  }

  if (mode === 'fill' && near) fine(ctx, back, rgbaOf(L.feather[3], 0.75), 0.34);

  // the down: a bell from mid-shin, its lower edge five soft tips falling over the toes' roots
  const top = [S(k * 0.66, 5), S(k * 0.74, 5.9), S(k * 0.86, 7.1), F(7.2, 0.4)];
  const topB = [F(-7.4, 0.6), S(k * 0.86, -7), S(k * 0.74, -5.9), S(k * 0.66, -5)];
  const hem = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x0 = mix(8.2, -8, i / n);
    const x1 = mix(8.2, -8, (i + 1) / n);
    const y0 = 2.6 + Math.sin((Math.PI * i) / n) * 1.2;
    const y1 = 2.6 + Math.sin((Math.PI * (i + 1)) / n) * 1.2;
    const len = [2.2, 2.9, 3.2, 2.8, 2][i];
    for (let j = 0; j < 8; j++) {
      const t = j / 8;
      hem.push(F(mix(x0, x1, t), mix(y0, y1, t) + len * Math.sin(Math.PI * t) ** 0.7));
    }
  }
  const bell = () => trace(ctx, curve(top, 6), hem, curve(topB, 6));
  bell();
  paint(ctx, a, mode, C[0]);
  if (mode !== 'fill') return;
  ctx.save();
  bell();
  ctx.clip();
  ctx.fillStyle = flashed(a, mixHex(C[0], C[1], 0.5));
  ctx.fill();
  soft(ctx, curve([S(k * 0.6, -5), S(k * 0.84, -7.2), F(-7.8, 3), F(-5, 6)], 6), C[3], 3, 0.5, 11);
  glow(ctx, ...F(2.4, -1.6), 2.5, '#ffffff', near ? 1 : 0.5);
  soft(ctx, hem, C[2], 1.2, 0.7);
  // (its tufts: soft parted locks, each a crease running down to a notch of the hem)
  for (const [x0, y0, x1, y1] of [[3.6, -5, 5, 2.4], [0.8, -6, 1.8, 3.6], [-2, -5.4, -1.6, 3.6], [-4.6, -4, -4.8, 2.6]]) {
    crease(ctx, [F(x0, y0), F((x0 + x1) / 2 + 0.5, (y0 + y1) / 2), F(x1, y1)], rgbaOf(C[3], 0.6), 0.34);
  }
  for (const [x, y] of [[6.2, -0.4], [3.2, 1.2], [0, 1.6], [-3.2, 1]]) crease(ctx, [F(x - 0.5, y - 2.6), F(x, y), F(x + 0.2, y + 2.2)], rgbaOf('#ffffff', 0.9), 0.4);
  ctx.restore();
  if (near) fine(ctx, curve(topB, 6), rgbaOf(L.feather[3], 0.75), 0.34);
  // (where the bell grows out of the shin: feather tips, no cut)
  ctx.save();
  trace(ctx, front, back);
  ctx.clip();
  rowsOf(ctx, (x, v) => S(k * v, x * 5.6), [[0.64, 3, 0.2]], { amp: 0.09, dark: C[3], light: '#ffffff', al: 0.25, w: 0.8 });
  ctx.restore();
}

// [root, knuckle, pad, tip] each toe (x forward, y down, in the foot's frame; YB the ground), its width, how dark
const TOES = [
  { p: (B) => [[-2, 3.6], [-5, 4], [-7.6, B - 2], [-9, B - 1.5]], w: 3.9, d: 0.35 },
  { p: (B) => [[3, 2.4], [8, 1.2], [12.2, B - 4], [14.4, B - 2.7]], w: 4, d: 0.3 },
  { p: (B) => [[2.6, 3.2], [8, 2.4], [13.4, B - 2.8], [16.4, B - 1.9]], w: 4.7, d: 0.06 },
  { p: (B) => [[0.6, 3.8], [4.4, 4.2], [8.2, B - 1.5], [10.6, B - 0.9]], w: 4.5, d: 0 },
];
function foot(ctx, a, mode, F, YB, near) {
  const C = L.scale.map((c) => mixHex(c, L.scale[3], near ? 0 : 0.28));
  for (const { p, w, d } of TOES) {
    const line = curve(p(YB), 6);
    const n = line.length - 1;
    const W = line.map((_, i) => widthAt([[0, w * 1.05], [0.35, w * 0.92], [0.7, w * 1.06], [1, w * 0.74]], i / n));
    const L1 = beside(line, W, 0.5);
    const R1 = beside(line, W, -0.5);
    const e = line[n];
    const q = line[n - 2];
    const an = Math.atan2(e[1] - q[1], e[0] - q[0]);
    const cap = Array.from({ length: 7 }, (_, i) => {
      const t = an - Math.PI / 2 + (Math.PI * (i + 1)) / 8;
      return [e[0] + (Math.cos(t) * W[n]) / 2, e[1] + (Math.sin(t) * W[n]) / 2];
    });
    const on = (pts) => pts.map(([x, y]) => F(x, y));
    // the talon: thick at the toe, curling down to a point that rests on the ground
    const c = Math.cos(an);
    const s = Math.sin(an);
    const T = (x, y) => F(e[0] + x * c - y * s * Math.sign(c), e[1] + x * s * Math.sign(c) * Math.sign(c) + y * Math.abs(c));
    const claw = () => trace(ctx, curve([T(0.4, -W[n] * 0.44), T(2.6, -W[n] * 0.42), T(4.4, 0.6), T(4.7, 2.3)], 5), curve([T(4.7, 2.3), T(3.2, 1.2), T(1.6, W[n] * 0.4), T(0.3, W[n] * 0.44)], 5));
    const toe = () => trace(ctx, on(L1), on(cap), on(R1.slice().reverse()));
    claw();
    paint(ctx, a, mode, L.claw[2]);
    if (mode === 'fill') {
      ctx.save();
      claw();
      ctx.clip();
      soft(ctx, curve([T(0.6, -W[n] * 0.2), T(2.4, -W[n] * 0.16), T(3.8, 0.8)], 5), L.claw[0], 0.55, 0.8);
      ctx.restore();
    }
    toe();
    paint(ctx, a, mode, C[1]);
    if (mode !== 'fill') continue;
    ctx.save();
    toe();
    ctx.clip();
    ctx.fillStyle = flashed(a, mixHex(C[1], C[3], d));
    ctx.fill();
    const up = line[n][0] > line[0][0] ? 1 : -1;
    soft(ctx, on(beside(line, W, -0.46 * up)), C[3], 0.9, 0.75);
    soft(ctx, on(beside(line, W, 0.26 * up)), C[0], 0.6, 0.85 - d);
    // (its scutes: short bands over the top of the toe, as an owl's foot has)
    for (const u of [0.42, 0.58, 0.74, 0.89]) {
      const i = Math.round(u * n);
      const t1 = beside(line, W, 0.46 * up)[i];
      const t2 = beside(line, W, -0.08 * up)[i];
      crease(ctx, [F(...t1), F(mix(t1[0], t2[0], 0.5) + 0.35 * up, mix(t1[1], t2[1], 0.5)), F(...t2)], rgbaOf(C[3], 0.8), 0.28);
    }
    ctx.restore();
  }
}

// ---------- Breeches ----------
// (one light on both thighs, across the hips, in the hips' own frame; D.hips enters it)
function down(ctx, a, D, near) {
  ctx.save();
  D.hips(ctx, a);
  const g = ctx.createLinearGradient(near ? 72 : 66, 0, near ? 97 : 90, 0);
  const C = [L.tawny[3], L.tawny[2], L.tawny[1], mixHex(L.tawny[1], L.tawny[0], 0.6), L.tawny[1]].map((c) => flashed(a, mixHex(c, L.tawny[3], near ? 0 : 0.42)));
  [0, 0.3, 0.62, 0.84, 1].forEach((s, i) => g.addColorStop(s, C[i]));
  ctx.fillStyle = g;
  ctx.fillRect(10, 40, 150, 130);
  ctx.restore();
}
// (her body between the two thighs and up under the coat, in the same cloth)
export function seat(ctx, a, mode, D) {
  if (mode !== 'fill' || !a.blTorsoPts) return;
  ctx.save();
  trace(ctx, a.blTorsoPts);
  ctx.clip();
  down(ctx, a, D, false);
  ctx.restore();
}
export function breeches(ctx, a, mode, D) {
  for (const side of ['F', 'N']) thigh(ctx, a, mode, D, side);
}
function thigh(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  if (!lg) return;
  const near = side === 'N';
  const { hip, knee, ank } = lg;
  const T = frameOf(hip, knee);
  const h = T.len;
  const Q = frameOf(knee, ank);
  // (down the thigh, then through the knee along the shin, so the gather turns with the bend)
  const P = (v, x) => {
    const al = h * v;
    if (al < h * 0.86) return T(al, x);
    const u = clamp((al - h * 0.86) / (h * 0.28), 0, 1);
    const p = T(al, x);
    const q = Q(al - h, x);
    const e = u * u * (3 - 2 * u);
    return [mix(p[0], q[0], e), mix(p[1], q[1], e)];
  };
  const wF = [[0, near ? 8.4 : 7.4], [0.3, 10.4], [0.58, 10.8], [0.82, 9.2], [1, 6.4], [1.1, 6]];
  const wB = [[0, near ? 7.2 : 8.4], [0.3, 9.8], [0.58, 10.6], [0.82, 9.4], [1, 6.6], [1.1, 6.2]];
  const edge = (W, sd, fe) => Array.from({ length: 45 }, (_, i) => {
    const v = (i / 44) * 1.08 - 0.06;
    const u = clamp(v, 0, 1);
    return P(v, sd * (widthAt(W, v) + fe(u) * Math.sin(Math.PI * Math.min(1, u * 1.02))));
  });
  const E1 = edge(wF, 1, feathered(4.4, 0.4, 1.25));
  const E2 = edge(wB, -1, feathered(4.4, 0.75, 1.35));
  const shape = () => trace(ctx, E1, E2.slice().reverse());
  shape();
  paint(ctx, a, mode, L.tawny[2]);
  // the frill below the strap: four feather tips over the shin
  const tips = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j <= 7; j++) {
      const t = j / 7;
      tips.push(P(1.1 + 0.075 * Math.sin(Math.PI * t) ** 0.7, mix(6.5, -6.6, (i + t) / 4)));
    }
  }
  const frill = () => trace(ctx, [P(1.02, 6.3)], tips, [P(1.02, -6.4)]);
  frill();
  paint(ctx, a, mode, L.tawny[1]);
  const bw = 7.1;
  const band = () => trace(ctx, curve([P(1, bw), P(1.016, bw * 0.4), P(1.016, -bw * 0.4), P(1, -bw)], 5), curve([P(1.088, -bw + 0.2), P(1.108, -bw * 0.4), P(1.108, bw * 0.4), P(1.088, bw - 0.2)], 5));
  if (mode !== 'fill') {
    band();
    paint(ctx, a, mode, L.leather[2]);
    return;
  }
  ctx.save();
  shape();
  ctx.clip();
  down(ctx, a, D, near);
  // the turn of it: shade down its back and inner side, light down the front of the thigh
  soft(ctx, E2, L.tawny[3], 4.2, near ? 0.62 : 0.8, 13);
  if (!near) soft(ctx, E1, L.feather[4], 2.4, 0.55);
  else soft(ctx, [P(0.12, 5), P(0.4, 6.2), P(0.66, 6), P(0.84, 4.6)], '#fff0d0', 2.2, 0.34);
  rowsOf(ctx, (x, v) => P(v, x * 11.4), [[0.2, 3, 0.1], [0.4, 3, 0.6], [0.6, 3, 0.1], [0.78, 3, 0.6]], { amp: 0.085, dark: near ? L.tawny[3] : L.feather[4], light: near ? '#ffe9c4' : '#dcb68a', al: near ? 0.42 : 0.4, w: 1 });
  // (gathered into the strap)
  for (const x of [-4.6, -1.8, 1.2, 4.2]) crease(ctx, [P(0.86, x * 1.45), P(0.94, x * 1.1), P(1.02, x * 0.9)], rgbaOf(L.feather[4], near ? 0.55 : 0.7), 0.42);
  ctx.restore();

  if (near) fine(ctx, E2.filter((_, i) => i > 5), rgbaOf(L.feather[4], 0.6), 0.26);

  frill();
  ctx.fillStyle = flashed(a, near ? L.tawny[1] : L.tawny[2]);
  ctx.fill();
  ctx.save();
  frill();
  ctx.clip();
  soft(ctx, [P(1.09, 7), P(1.11, 0), P(1.09, -7)], L.feather[4], 1.4, 0.6);
  fine(ctx, tips, rgbaOf('#ffe9c4', near ? 0.8 : 0.4), 0.3);
  ctx.restore();

  // the strap and its brass buckle
  band();
  ctx.fillStyle = flashed(a, near ? L.leather[2] : mixHex(L.leather[2], L.leather[3], 0.4));
  ctx.fill();
  ctx.save();
  band();
  ctx.clip();
  soft(ctx, [P(1.0, -7.4), P(1.1, -7.2)], L.leather[3], 2.6, 0.8);
  soft(ctx, [P(1.03, 1), P(1.03, 5.4)], L.leather[0], 0.8, near ? 0.7 : 0.35);
  ctx.setLineDash([0.36, 0.32]);
  fine(ctx, curve([P(1.018, bw), P(1.034, 0), P(1.018, -bw)], 6), 'rgba(246,214,170,0.6)', 0.13);
  fine(ctx, curve([P(1.075, bw), P(1.092, 0), P(1.075, -bw)], 6), 'rgba(246,214,170,0.6)', 0.13);
  ctx.setLineDash([]);
  ctx.restore();
  const bx = 2;
  const c = [P(1.0, bx - 2.3), P(1.0, bx + 2.3), P(1.112, bx + 2.3), P(1.112, bx - 2.3)];
  const ring = curve([...c.flatMap((p, i) => [lerp2(p, c[(i + 1) % 4], 0.18), lerp2(p, c[(i + 1) % 4], 0.82)]), lerp2(c[0], c[1], 0.18)], 4);
  fine(ctx, ring, rgbaOf('#4a2e0e', 1), 0.82);
  fine(ctx, ring, flashed(a, L.brass[2]), 0.5);
  fine(ctx, ring.slice(0, 14), flashed(a, L.brass[0]), 0.26);
  fine(ctx, [P(1.056, bx - 2.2), P(1.056, bx + 1.8)], flashed(a, L.brass[1]), 0.26);
}

// ---------- Sleeves ----------
export function sleeve(ctx, a, mode, D, side) {
  const s = a.blShapes?.[`arm${side}`];
  if (!s) return;
  const near = side === 'N';
  const { sh, el, wr } = s;
  const pts = [];
  for (let i = 0; i < 8; i++) pts.push(lerp2(sh, el, (i / 8) * 0.8));
  const [b0, b1] = [lerp2(sh, el, 0.8), lerp2(el, wr, 0.2)];
  for (let i = 0; i <= 8; i++) pts.push(lerp2(lerp2(b0, el, i / 8), lerp2(el, b1, i / 8), i / 8));
  for (let i = 1; i <= 10; i++) pts.push(lerp2(b1, wr, i / 10));
  const n = pts.length - 1;
  const W = pts.map((_, i) => widthAt([[0, 9.6], [0.16, 10], [0.36, 8.7], [0.5, 8.6], [0.66, 9], [0.86, 8.4], [1, 8.2]], i / n) * U);
  const C = near ? L.tunic : L.tunic.map((c) => mixHex(c, L.tunic[3], 0.4));
  const cap = (i, an0) => Array.from({ length: 9 }, (_, j) => [pts[i][0] + Math.cos(an0 + (Math.PI * j) / 8) * W[i] * 0.5, pts[i][1] + Math.sin(an0 + (Math.PI * j) / 8) * W[i] * 0.5]);
  const dirAt = (i, j) => Math.atan2(pts[j][1] - pts[i][1], pts[j][0] - pts[i][0]);
  const shape = () => trace(ctx, beside(pts, W, 0.5), cap(n, dirAt(n - 1, n) - Math.PI / 2), beside(pts, W, -0.5).reverse(), cap(0, dirAt(0, 1) + Math.PI / 2));
  shape();
  paint(ctx, a, mode, C[1]);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip('nonzero');
  // (the same side of the arm all the way down, its underside, so no bend ever crosses the shade over)
  soft(ctx, beside(pts, W, -0.46), L.tunic[3], 1.9, 0.75);
  soft(ctx, beside(pts, W, 0.24), C[0], 1.2, near ? 0.85 : 0.5);
  soft(ctx, beside(pts, W, 0.34).slice(2, -2), '#c08a68', 0.5, near ? 0.6 : 0.3);
  // the cloth's pull at the bend, and from the shoulder seam
  const A1 = frameOf(el, sh);
  const A2 = frameOf(el, wr);
  const bent = clamp(1 - (A1.dir[0] * A2.dir[0] + A1.dir[1] * A2.dir[1] + 1) * 0.9, 0.25, 1);
  for (const [f, al, x0, x1] of [[A2, 1.4, 4.4, -1.8], [A1, 2.4, 4.4, -0.8]]) {
    crease(ctx, [f(al, x0), f(al + 1.2, (x0 + x1) / 2), f(al + 0.4, x1)], rgbaOf(L.tunic[3], 0.55 * bent), 0.4);
  }
  const S = frameOf(sh, el);
  crease(ctx, [S(1.6, -2.8), S(5, -1.8), S(9, -2.2)], rgbaOf(L.tunic[3], 0.5), 0.34);
  crease(ctx, [S(1.4, 2), S(4.6, 2.2), S(8, 1.4)], rgbaOf(L.tunic[3], 0.45), 0.32);
  // the turn-back: a deeper band piped in gold, one brass button
  const E = frameOf(el, wr);
  const l = E.len;
  trace(ctx, curve([E(l - 6.8, 5.4), E(l - 6.2, 0), E(l - 6.8, -5.4)], 5), [E(l + 2, -5.4), E(l + 2, 5.4)]);
  ctx.fillStyle = rgbaOf(L.tunic[3], 0.5);
  ctx.fill();
  const pipe = curve([E(l - 6.8, 5.4), E(l - 6.2, 0), E(l - 6.8, -5.4)], 5);
  fine(ctx, pipe, rgbaOf('#2a1608', 0.7), 0.56);
  fine(ctx, pipe, flashed(a, L.brass[2]), 0.36);
  fine(ctx, pipe.map(([x, y]) => [x - 0.04, y - 0.06]), flashed(a, L.brass[0]), 0.13);
  ctx.restore();
  // (its own edge where it lies over the coat, brown on brown)
  if (near) {
    fine(ctx, beside(pts, W, 0.5).slice(4), rgbaOf('#24130d', 0.55), 0.26);
    fine(ctx, beside(pts, W, -0.5).slice(5), rgbaOf('#24130d', 0.55), 0.26);
  }
  const b = E(l - 4.4, -1.6);
  dot(ctx, ...b, 0.46, flashed(a, '#4a2e0e'));
  dot(ctx, ...b, 0.36, flashed(a, L.brass[1]));
  dot(ctx, b[0] - 0.1, b[1] - 0.12, 0.15, flashed(a, L.brass[0]));
}

// The ruff at her wrist, drawn over the glove: two layers of cream feathers lying toward the hand (cuffN/F: it fluffs)
export function ruff(ctx, a, mode, side) {
  const s = a.blShapes?.[`arm${side}`];
  if (!s) return;
  const near = side === 'N';
  const E = frameOf(s.el, s.wr);
  const l = E.len;
  const cf = clamp(a.parts?.[`cuff${side}`] ?? 0, -0.4, 0.6);
  const C = near ? L.cream : L.cream.map((c) => mixHex(c, L.cream[3], 0.3));
  for (const [root, len, hw, n, ph] of [[-2.6, 5.6, 5.5, 4, 0], [-4.6, 4.8, 5.1, 3, 0]]) {
    const w1 = hw * (1 + cf * 0.28);
    const rim = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= 8; j++) {
        const t = j / 8;
        const x = mix(w1, -w1, (i + t + ph) / n);
        rim.push(E(l + root + len * (0.5 + cf * 0.12) + len * 0.5 * Math.sin(Math.PI * t) ** 0.62 - (x / w1) ** 2 * 0.7, x));
      }
    }
    const top = curve([E(l + root, -4.6), E(l + root - 0.7, 0), E(l + root, 4.6)], 5);
    const shape = () => trace(ctx, top, rim);
    shape();
    paint(ctx, a, mode, C[1]);
    if (mode !== 'fill') continue;
    ctx.save();
    shape();
    ctx.clip();
    soft(ctx, [E(l + root - 1, -w1), E(l + root + len, -w1)], C[3], 2.2, 0.6);
    glow(ctx, ...E(l + root + len * 0.45, 1.6), 1.5, '#ffffff', near ? 1 : 0.5);
    for (let i = 0; i < n; i++) {
      const x = mix(w1, -w1, (i + 0.5) / n);
      crease(ctx, [E(l + root + len * 0.15, x * 0.8), E(l + root + len * 0.5, x * 0.95), E(l + root + len * 0.9, x)], rgbaOf(C[3], 0.65), 0.26);
      if (i) {
        const d = mix(w1, -w1, i / n);
        crease(ctx, [E(l + root + len * 0.1, d * 0.8), E(l + root + len * 0.35, d * 0.95), E(l + root + len * 0.62, d)], rgbaOf(L.feather[2], 0.75), 0.34);
      }
    }
    ctx.restore();
    shape();
    ctx.strokeStyle = rgbaOf(L.feather[2], 0.55);
    ctx.lineWidth = 0.2;
    ctx.stroke();
  }
}
