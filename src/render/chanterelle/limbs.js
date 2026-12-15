// Lady Chanterelle's arms, legs, boots, shorts and tail (2026-12-15, the player: "polish the dungeon bosses, art,
// animations ... the base might be holding her back, if so do the same to the base since it's the biggest
// weakness"). Until now these were the blank base's own tubes with clothes laid over them in blocks: a boot was
// three pieces, a forearm a tube cut off at its elbow. Here every limb is one shape of its own, drawn round the
// rig's joints (blShapes, skin.js), so it bends as one thing and nothing shows a seam:
//   legs    a stocking with a shaped knee, then the boot: shaft, ankle, instep, toe and heel in one outline, the
//           folded cuff over its top; the dungarees' leg with a straight hem, a turned-up cuff and scalloped lace
//   seat    the dungarees below the waist, the same cloth and the same light as their legs (one gradient, the
//           hips' own), so seat and leg are one garment
//   arm     shoulder to wrist in one shape, rounded through the elbow, skin into charcoal down the forearm; its
//           puffed sleeve over the top (both arms alike; the far one is drawn in front of her, index.js)
//   tail    her brush, its colour running down its bent length
// Sizes are in the body's own units (body.js), U of them to the drawing's pixel.
import { bendMap } from '../bossart/parts.js';
import { mixHex } from '../bossart/kit.js';
import { L, clamp, mix, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, dot, glow } from './tones.js';

const U = 1 / 3;
// (body units along a bone from `o` toward `q`, and across it: + the side she faces when the bone hangs down)
const frameOf = (o, q) => {
  const l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
  const x = (q[0] - o[0]) / l;
  const y = (q[1] - o[1]) / l;
  const f = (al, ac) => [o[0] + (x * al + y * ac) * U, o[1] + (y * al - x * ac) * U];
  f.len = l / U;
  f.dir = [x, y];
  return f;
};
const lerp2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const widthAt = (stops, u) => {
  let i = 0;
  while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const v = clamp((u - stops[i][0]) / (stops[i + 1][0] - stops[i][0]), 0, 1);
  return mix(stops[i][1], stops[i + 1][1], v * v * (3 - 2 * v));
};

// ---------- Legs ----------
export function legs(ctx, a, mode, D, side) {
  const lg = a.blShapes?.[`leg${side}`];
  const ft = a.blShapes?.[`foot${side}`];
  if (!lg || !ft) return;
  stocking(ctx, a, mode, D, side, lg);
  boot(ctx, a, mode, side, lg, ft);
}
// (the dungarees' legs are drawn after the seat and over it, the same cloth in the same light, so no edge shows
// where one becomes the other: index.js)
export function shorts(ctx, a, mode, D) {
  for (const side of ['F', 'N']) {
    const lg = a.blShapes?.[`leg${side}`];
    if (lg) shortLeg(ctx, a, mode, D, side, lg);
  }
  if (mode === 'fill') fork(ctx, a, D);
}
function stocking(ctx, a, mode, D, side, { hip, knee, ank }) {
  const near = side === 'N';
  const mid = curve([hip, lerp2(hip, knee, 0.55), knee, lerp2(knee, ank, 0.45)], 6);
  const n = mid.length - 1;
  const w = mid.map((_, i) => widthAt([[0, 14.6], [0.34, 12.6], [0.62, 10.2], [0.72, 10.6], [1, 10]], i / n) * U);
  D.skin.tubePath(ctx, mid, w);
  paint(ctx, a, mode, near ? L.stock[1] : L.stock[2]);
  if (mode !== 'fill') return;
  ctx.save();
  D.skin.tubePath(ctx, mid, w);
  ctx.clip('nonzero');
  const off = (k) => mid.map((p, i) => {
    const A = mid[Math.max(0, i - 1)];
    const B = mid[Math.min(n, i + 1)];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    return [p[0] + ((B[1] - A[1]) / d) * w[i] * k, p[1] - ((B[0] - A[0]) / d) * w[i] * k];
  });
  soft(ctx, off(-0.42), '#14101c', 1.9, near ? 0.5 : 0.6);
  soft(ctx, off(0.24), L.stock[0], 1.2, near ? 0.75 : 0.4);
  glow(ctx, ...frameOf(knee, ank)(-1, 1.6), 1.5, '#8a8298', near ? 0.5 : 0.25);
  ctx.restore();
}

// Her tall boots: one outline down the front of the shin, over the instep and round the toe, back along the sole
// (a low stacked heel, a lifted arch) and up the calf. The foot's part turns with the foot, the shaft's with the
// shin, the curve through the ankle between them taking up the bend.
function boot(ctx, a, mode, side, { knee, ank }, ft) {
  const near = side === 'N';
  const B = near ? L.boot : [L.boot[1], '#80522e', '#573319', '#331d0f'];
  const S = frameOf(knee, ank);
  const k = S.len;
  const M = ft.M;
  const F = (x, y) => [M[0] * x * U + M[2] * y * U + M[4], M[1] * x * U + M[3] * y * U + M[5]];
  // (the sole sits where the base's foot met the ground)
  const YB = Math.max(...ft.pts.map((p) => p[1])) / U + 0.55;
  const front = curve([S(k * 0.07, 5.6), S(k * 0.24, 5.5), S(k * 0.46, 5), S(k * 0.7, 4.5), S(k * 0.9, 4.5), F(5.4, 0.7), F(8.2, 2), F(11, 3.2), F(12.7, 5.2), F(12.4, YB - 1.1)], 6);
  const back = curve([F(-5.5, YB - 1.1), F(-5.7, 4.2), F(-4.8, 0.4), S(k * 0.86, -4.2), S(k * 0.64, -4.7), S(k * 0.4, -5.9), S(k * 0.22, -6), S(k * 0.07, -5.5)], 6);
  const sole = [F(11.8, YB), F(5.4, YB), F(3.4, YB - 0.8), F(1.2, YB - 1), F(0.2, YB - 0.9), F(-0.2, YB), F(-5.2, YB)];
  const shape = () => trace(ctx, front, sole, back);
  shape();
  paint(ctx, a, mode, B[1]);

  // the folded cuff: its top dipping at the front where the leather stands away from her leg, its edge turned down
  // (on the parts rig, cuffN/F: it flares as she steps and stamps)
  const cf = clamp(a.parts?.[`cuff${side}`] ?? 0, -0.35, 0.35);
  const top = [-6.6, -3.4, 0, 3.4, 6.6].map((x, i) => S(0.2 + [0, 0.9, 1.2, 0.9, 0][i], x));
  const lw = 7.5 + cf * 2.4;
  const low = [lw, 4, 0, -4, -lw].map((x, i) => S(k * 0.2 + [0.4, 1.5, 1.9, 1.5, 0.4][i], x));
  const cuff = () => trace(ctx, curve(top, 5), curve([top[4], S(k * 0.1, 7.5 + cf), low[0]], 4), curve(low, 5), curve([low[4], S(k * 0.1, -7.5 - cf), top[0]], 4));
  if (mode !== 'fill') {
    cuff();
    paint(ctx, a, mode, B[0]);
    return;
  }
  ctx.save();
  shape();
  ctx.clip();
  // the leather's turn: shade up the calf and round the heel, light down the shin and over the toe
  soft(ctx, back, B[3], 4.4, near ? 0.85 : 0.8, 14);
  soft(ctx, front.slice(4, 34).map(([x, y]) => [x - 0.75, y + 0.1]), B[0], 1.5, near ? 0.85 : 0.6);
  soft(ctx, [F(6.4, 2.6), F(9.4, 4), F(11.4, 5.6)], B[0], 1.5, near ? 0.8 : 0.5);
  glow(ctx, ...F(9.6, 4.2), 1, '#ffe9cc', near ? 0.75 : 0.35);
  // (under the cuff, its shadow)
  soft(ctx, curve(low, 4), B[3], 2, 0.75);
  // the heel's counter and the toe cap, each a seam with its stitching
  const heel = curve([F(-6, 1.6), F(-2.6, 2.4), F(-1, 5), F(-1.2, YB - 1.4)], 5);
  const cap = curve([F(7.4, 1), F(6.6, 3.6), F(7.2, YB - 1.2)], 5);
  fine(ctx, heel, rgbaOf(B[3], 0.75), 0.22);
  fine(ctx, cap, rgbaOf(B[3], 0.8), 0.24);
  ctx.setLineDash([0.34, 0.3]);
  fine(ctx, heel.map(([x, y]) => [x - 0.32, y + 0.12]), 'rgba(255,232,196,0.65)', 0.13);
  fine(ctx, cap.map(([x, y]) => [x + 0.36, y]), 'rgba(255,232,196,0.65)', 0.13);
  ctx.setLineDash([]);
  // two soft creases where the ankle bends
  crease(ctx, [S(k * 0.8, -3.6), S(k * 0.85, 0), S(k * 0.82, 3.2)], rgbaOf(B[3], 0.5), 0.36);
  crease(ctx, [S(k * 0.92, -3), F(1.4, 0.8), F(4.6, 0.6)], rgbaOf(B[3], 0.45), 0.34);
  crease(ctx, [S(k * 0.83, -2.8), S(k * 0.88, 0.4), S(k * 0.86, 3)], rgbaOf(B[0], 0.5), 0.2);
  // the sole: a dark welt, a lit line along its top edge
  const welt = curve([F(-6.2, YB - 1.25), F(-0.4, YB - 1.35), F(2.4, YB - 1.9), F(5.6, YB - 1.4), F(13, YB - 1.5)], 5);
  trace(ctx, welt, [F(13.4, YB + 1), F(-6.6, YB + 1)]);
  ctx.fillStyle = flashed(a, near ? '#54321c' : '#3c2413');
  ctx.fill();
  fine(ctx, welt, rgbaOf('#e6b67c', near ? 0.75 : 0.4), 0.16);
  // the laced front: a darker tongue, brass eyelets, the cream lace crossing up it
  const at = (u, x) => {
    if (u <= 0.94) return S(k * u, x);
    const v = clamp((u - 0.94) / 0.2, 0, 1);
    return F(mix(1.6, 6.2, v) + (x - 1.9) * 0.5, mix(-0.4, 1.8, v) - (x - 1.9) * 0.4);
  };
  const cx = 1.9;
  const hw = 1.5;
  trace(ctx, curve([S(k * 0.2, cx + hw), S(k * 0.55, cx + hw * 0.9), at(0.9, cx + hw * 0.8), at(1.08, cx + 0.6)], 5), curve([at(1.08, cx - 0.6), at(0.9, cx - hw * 0.8), S(k * 0.55, cx - hw * 0.9), S(k * 0.2, cx - hw)], 5));
  ctx.fillStyle = rgbaOf(B[3], near ? 0.6 : 0.55);
  ctx.fill();
  const rows = [0.34, 0.48, 0.62, 0.76, 0.9];
  const eye = (i, sd) => at(rows[i], cx + sd * hw * (1.1 - i * 0.05));
  const lace = near ? '#fff0d7' : '#dcc7a8';
  for (const [col, w] of [[rgbaOf(B[3], 0.6), 0.4], [flashed(a, lace), 0.22]]) {
    for (let i = 0; i < rows.length - 1; i++) {
      fine(ctx, [eye(i, -1), eye(i + 1, 1)], col, w);
      fine(ctx, [eye(i, 1), eye(i + 1, -1)], col, w);
    }
  }
  for (let i = 0; i < rows.length; i++) for (const sd of [-1, 1]) {
    const [x, y] = eye(i, sd);
    dot(ctx, x, y, 0.24, flashed(a, L.brass[2]));
    dot(ctx, x - 0.04, y - 0.06, 0.13, flashed(a, L.brass[0]));
  }
  ctx.restore();

  // the cuff
  cuff();
  ctx.fillStyle = flashed(a, mixHex(B[0], B[1], 0.35));
  ctx.fill();
  ctx.save();
  cuff();
  ctx.clip();
  soft(ctx, [S(-1, -7.4), S(k * 0.12, -7.6), S(k * 0.28, -7)], B[3], 2.6, 0.75);
  soft(ctx, [S(1, 4.6), S(k * 0.16, 5)], '#eebd88', 1.2, near ? 0.65 : 0.3);
  soft(ctx, curve(low, 4), B[2], 0.9, 0.5);
  fine(ctx, curve(top, 5).map(([x, y]) => [x + S.dir[0] * 0.22, y + S.dir[1] * 0.22]), rgbaOf('#ffdcae', near ? 0.85 : 0.5), 0.2);
  ctx.setLineDash([0.42, 0.34]);
  fine(ctx, curve(low.map(([x, y]) => [x - S.dir[0] * 0.5, y - S.dir[1] * 0.5]), 5), 'rgba(255,236,205,0.8)', 0.16);
  ctx.setLineDash([]);
  ctx.restore();
  // the lace tied in a bow just under it
  const kb = S(k * 0.3, cx);
  for (const sd of [-1, 1]) {
    const loop = curve([kb, S(k * 0.3 - 1.7, cx + sd * 2), S(k * 0.3 - 0.6, cx + sd * 3.5), S(k * 0.3 + 0.8, cx + sd * 2.4), kb], 6);
    fine(ctx, loop, rgbaOf(B[3], 0.55), 0.46);
    fine(ctx, loop, flashed(a, lace), 0.27);
    const end = curve([kb, S(k * 0.3 + 1.7, cx + sd * 1.1), S(k * 0.3 + 3.4, cx + sd * 1.7 + cf * 1.5)], 5);
    fine(ctx, end, rgbaOf(B[3], 0.55), 0.42);
    fine(ctx, end, flashed(a, lace), 0.24);
  }
  dot(ctx, ...kb, 0.3, flashed(a, lace));
}

// ---------- The dungarees below the waist ----------
// (the one light on all of them: across the hips, in the hips' own frame; D.hips enters it)
function cloth(ctx, a, D, dark = 0) {
  ctx.save();
  D.hips(ctx, a);
  const g = ctx.createLinearGradient(66, 0, 95, 0);
  const C = [L.moss[3], L.moss[2], L.moss[1], '#a3bb78', L.moss[2]].map((c) => flashed(a, mixHex(c, L.moss[4], dark)));
  [0, 0.34, 0.66, 0.84, 1].forEach((s, i) => g.addColorStop(s, C[i]));
  ctx.fillStyle = g;
  ctx.fillRect(20, 40, 130, 110);
  ctx.restore();
}
function shortLeg(ctx, a, mode, D, side, { hip, knee }) {
  const near = side === 'N';
  const T = frameOf(hip, knee);
  const h = T.len * 0.48;
  // (its outer side a little fuller than its inner; + across is her front)
  const [wo, wi] = near ? [8.7, 8.1] : [8, 8.7];
  const hem = (x) => h + 1.2 * (1 - (x / 9) ** 2);
  const body = () => trace(ctx, curve([T(-4, wo - 1), T(h * 0.4, wo - 0.2), T(hem(wo), wo + 0.4)], 5), curve([wo, 4, 0, -4, -wi].map((x) => T(hem(x), x)), 4), curve([T(hem(-wi), -wi - 0.4), T(h * 0.4, -wi + 0.2), T(-4, -wi + 1)], 5));
  // the turned-up cuff
  const cw = [wo + 0.9, wi + 0.9];
  const up = (x) => T(hem(x) - 3.1, x);
  const dn = (x) => T(hem(x) + 0.5, x * 1.02);
  const xs = [cw[0], cw[0] * 0.5, 0, -cw[1] * 0.5, -cw[1]];
  const cuff = () => trace(ctx, curve(xs.map(dn), 4), curve(xs.slice().reverse().map(up), 4));
  // scalloped lace under it: six soft round scallops hanging from the hem (its own chain, frillN/F: a flutter runs
  // along it)
  const N = 6;
  const ch = a.parts?.[`frill${side}Chain`] ?? [];
  let acc = 0;
  const scal = [];
  for (let i = 0; i < N; i++) {
    acc += ch[Math.min(i, 4)] ?? 0;
    const x0 = mix(-wi + 0.2, wo - 0.2, i / N);
    const x1 = mix(-wi + 0.2, wo - 0.2, (i + 1) / N);
    const c = (x0 + x1) / 2 + acc * 0.6;
    const r = (x1 - x0) / 2;
    const y = hem(c) + 0.4 + acc * 0.8;
    const pts = Array.from({ length: 9 }, (_, j) => {
      const an = Math.PI * (1 - j / 8);
      return T(y + Math.sin(an) * 2, c + Math.cos(an) * r);
    });
    scal.push({ c, y, pts });
  }
  const lace = () => trace(ctx, [T(hem(-wi) - 1, -wi + 0.2)], ...scal.map((s) => s.pts), [T(hem(wo) - 1, wo - 0.2)]);
  if (mode !== 'fill') {
    for (const p of [body, cuff, lace]) {
      p();
      paint(ctx, a, mode, L.moss[2]);
    }
    return;
  }
  // (its shadow on the stocking)
  ctx.save();
  D.skin.tubePath(ctx, [hip, T(h + 9, 0)], [15 * U, 11.6 * U]);
  ctx.clip('nonzero');
  soft(ctx, [T(hem(-9) + 1.6, -9), T(hem(0) + 2.2, 0), T(hem(9) + 1.6, 9)], '#100c16', 2.2, 0.7);
  ctx.restore();
  lace();
  ctx.fillStyle = flashed(a, near ? L.apron[0] : L.apron[2]);
  ctx.fill();
  fine(ctx, scal.flatMap((s) => s.pts), rgbaOf('#a98a66', 0.7), 0.15);
  for (const s of scal) dot(ctx, ...T(s.y + 0.85, s.c), 0.17, rgbaOf('#a98a66', 0.75));
  ctx.save();
  body();
  ctx.clip();
  cloth(ctx, a, D, near ? 0 : 0.3);
  // the inside of the thigh in shade, the cloth's pull from the hip
  soft(ctx, near ? [T(0, -wi), T(h, -wi)] : [T(0, wo + 0.5), T(h, wo + 0.5)], L.moss[4], 2.2, near ? 0.6 : 0.8);
  crease(ctx, [T(h * 0.2, -wi * 0.7), T(h * 0.45, -wi * 0.1), T(h * 0.6, wo * 0.5)], rgbaOf(L.moss[4], 0.3), 0.24);
  soft(ctx, xs.map(up), L.moss[4], 1.3, 0.55);
  // (a darned patch on the far leg, a lighter square stitched on round its edge)
  if (!near) {
    const q = [T(h * 0.22, -4.6), T(h * 0.22, -0.4), T(h * 0.6, -0.6), T(h * 0.6, -4.8)];
    trace(ctx, q);
    ctx.fillStyle = flashed(a, L.moss[1]);
    ctx.fill();
    ctx.setLineDash([0.3, 0.26]);
    fine(ctx, [...q, q[0]], rgbaOf(L.moss[0], 0.95), 0.15);
    ctx.setLineDash([]);
  }
  ctx.restore();
  ctx.save();
  cuff();
  ctx.clip();
  cloth(ctx, a, D, near ? 0 : 0.26);
  ctx.fillStyle = rgbaOf('#e6f0c0', near ? 0.3 : 0.16);
  ctx.fillRect(-500, -500, 1000, 1000);
  soft(ctx, [T(h - 4, -cw[1]), T(h + 3, -cw[1])], L.moss[4], 1.8, 0.6);
  soft(ctx, xs.map(dn), L.moss[4], 0.7, 0.5);
  fine(ctx, curve(xs.map((x) => T(hem(x) - 2.85, x)), 4), rgbaOf('#f2f8d8', near ? 0.75 : 0.45), 0.17);
  ctx.setLineDash([0.38, 0.3]);
  fine(ctx, curve(xs.map((x) => T(hem(x) - 0.55, x)), 4), rgbaOf(L.moss[0], 0.95), 0.15);
  ctx.setLineDash([]);
  ctx.restore();
  fine(ctx, curve(xs.map(up), 4), rgbaOf(L.moss[4], 0.55), 0.16);
}
// The seat, inside her body's outline (index.js bodice clips to it): the same cloth, a waistband with belt loops, a
// slanted pocket, two brass buttons down her near side, the cloth gathered a little toward the middle.
export function seat(ctx, a, D) {
  ctx.save();
  ctx.save();
  D.hips(ctx, a);
  ctx.beginPath();
  // (a plain straight-edged cut, the waistband laid over it: a curved one inside her outline's own cut let a faint
  // bar of it show beside her waist in some frames)
  ctx.rect(40, 88, 82, 62);
  ctx.restore();
  ctx.clip();
  cloth(ctx, a, D);
  ctx.restore();
  ctx.save();
  D.hips(ctx, a);
  // the pocket, its opening slanting down to her side
  const pk = [[84.4, 91.2], [86, 94], [90.4, 96.4]];
  soft(ctx, curve(pk, 5).map(([x, y]) => [x + 0.3, y + 0.5]), L.moss[4], 1.3, 0.5);
  fine(ctx, curve(pk, 5), rgbaOf(L.moss[4], 0.8), 0.4);
  ctx.setLineDash([0.7, 0.55]);
  fine(ctx, curve(pk.map(([x, y]) => [x - 0.7, y + 0.8]), 5), rgbaOf(L.moss[0], 0.85), 0.28);
  ctx.setLineDash([]);
  // the waistband
  const bandY = (x) => 88.1 - ((x - 80.7) / 20) ** 2 * 1.4;
  const xs = [60, 68, 74, 80.7, 87, 93, 101];
  soft(ctx, xs.map((x) => [x, bandY(x) + 3.4]), L.moss[4], 2, 0.6);
  trace(ctx, curve(xs.map((x) => [x, bandY(x)]), 4), curve(xs.slice().reverse().map((x) => [x, bandY(x) + 2.8]), 4));
  ctx.fillStyle = rgbaOf('#c4d894', 0.34);
  ctx.fill();
  fine(ctx, curve(xs.map((x) => [x, bandY(x) + 2.8]), 4), rgbaOf(L.moss[4], 0.6), 0.32);
  fine(ctx, curve(xs.map((x) => [x, bandY(x) + 0.3]), 4), rgbaOf('#eef6cc', 0.6), 0.3);
  ctx.setLineDash([0.7, 0.55]);
  fine(ctx, curve(xs.map((x) => [x, bandY(x) + 2.2]), 4), rgbaOf(L.moss[0], 0.85), 0.26);
  ctx.setLineDash([]);
  for (const x of [74.4, 87.4]) {
    ctx.beginPath();
    ctx.roundRect(x - 0.7, bandY(x) - 0.5, 1.4, 3.9, 0.4);
    ctx.fillStyle = flashed(a, L.moss[1]);
    ctx.fill();
    ctx.strokeStyle = rgbaOf(L.moss[4], 0.7);
    ctx.lineWidth = 0.24;
    ctx.stroke();
  }
  for (const [x, y] of [[91.6, 89], [92.2, 92.8]]) {
    dot(ctx, x, y, 0.95, flashed(a, L.brass[3]));
    dot(ctx, x, y - 0.1, 0.8, flashed(a, L.brass[1]));
    dot(ctx, x - 0.22, y - 0.34, 0.34, flashed(a, L.brass[0]));
  }
  ctx.restore();
}

// The fork of them: the front seam down the middle and a few soft pulls away from where the legs part.
function fork(ctx, a, D) {
  ctx.save();
  D.hips(ctx, a);
  const cx = 80.9;
  soft(ctx, [[cx, 97], [cx, 104]], L.moss[4], 4.4, 0.4, 12);
  crease(ctx, [[cx - 0.3, 90.6], [cx + 0.2, 97], [cx, 104.6]], rgbaOf(L.moss[4], 0.65), 0.42);
  for (const sd of [-1, 1]) {
    crease(ctx, [[cx + sd * 0.8, 101.6], [cx + sd * 3.6, 100], [cx + sd * 7, 99.8]], rgbaOf(L.moss[4], 0.24), 0.46);
  }
  ctx.setLineDash([0.7, 0.55]);
  fine(ctx, [[cx + 0.9, 91.6], [cx + 1.1, 97], [cx + 0.9, 101]], rgbaOf(L.moss[0], 0.5), 0.24);
  ctx.setLineDash([]);
  ctx.restore();
}

// ---------- Arms ----------
// Shoulder to wrist in one shape: the elbow rounded, the forearm a little fuller below it, narrowing to the wrist;
// the forearm's skin darkening into charcoal toward the hand, like a badger's (the player: "just make it a gradient
// to fit").
export function arm(ctx, a, mode, D, side) {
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
  const W = pts.map((_, i) => widthAt([[0, 8], [0.28, 7.4], [0.46, 7.3], [0.64, 7.7], [0.84, 6.6], [1, 5.7]], i / n) * U);
  const shape = () => D.skin.tubePath(ctx, pts, W);
  shape();
  paint(ctx, a, mode, L.skin[1]);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip('nonzero');
  // (the same side of the arm all the way down, its underside, so no bend ever crosses the shade over)
  const off = (k) => pts.map((p, i) => {
    const A = pts[Math.max(0, i - 1)];
    const B = pts[Math.min(n, i + 1)];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    return [p[0] - ((B[1] - A[1]) / d) * W[i] * k, p[1] + ((B[0] - A[0]) / d) * W[i] * k];
  });
  const under = off(0.46);
  soft(ctx, under, L.skin[3], 1.5, near ? 0.6 : 0.72);
  soft(ctx, off(-0.3), '#ffffff', 0.7, 0.5);
  glow(ctx, ...lerp2(el, under[12], 0.5), 1.3, '#f0a090', 0.4);
  // the charcoal: along the forearm only, cut square at the elbow so none of it reaches the upper arm
  const f = frameOf(el, wr);
  const C = L.glove[1];
  const g = ctx.createLinearGradient(...el, ...wr);
  for (const [u, al] of [[0, 0], [0.14, 0.05], [0.3, 0.38], [0.46, 0.82], [0.6, 1], [1, 1]]) g.addColorStop(u, rgbaOf(C, al));
  trace(ctx, [f(0, -30), f(0, 30), f(40, 30), f(40, -30)]);
  ctx.clip();
  ctx.fillStyle = a.flash > 0 ? flashed(a, C) : g;
  ctx.fill();
  soft(ctx, under.slice(12), L.glove[3], 1.2, 0.75, 9, [el, wr, 0.2, 0.55]);
  soft(ctx, off(-0.24).slice(12), '#8c84a0', 0.8, near ? 0.7 : 0.55, 9, [el, wr, 0.3, 0.65]);
  ctx.restore();
}
// Her blouse's puffed sleeve: a full round over the shoulder, its cloth gathered at the top and into a rolled cuff
// above the elbow (puffN/F: it swells and squashes as she moves, keeping its size).
export function sleeve(ctx, a, mode, D, side) {
  const s = a.blShapes?.[`arm${side}`];
  if (!s) return;
  const near = side === 'N';
  const pf = clamp(a.parts?.[`puff${side}`] ?? 0, -0.6, 0.6);
  const c = s.sh;
  const T = frameOf(c, s.el);
  const P = (al, ac) => T(al / U, ac / U);
  const r = s.ball + 0.9;
  const lp = Math.hypot(s.el[0] - c[0], s.el[1] - c[1]) * 0.62 * (1 - pf * 0.06);
  const wp = (r + 0.5) * (1 + pf * 0.08);
  // (one smooth round from cuff to cuff over the shoulder)
  const rim = [P(lp, -wp * 0.84), P(lp * 0.74, -wp * 1.08), P(lp * 0.36, -wp * 1.1)];
  for (const d of [-72, -40, 0, 40, 72]) rim.push(P(-Math.cos((d * Math.PI) / 180) * r, Math.sin((d * Math.PI) / 180) * r * 1.04));
  rim.push(P(lp * 0.36, wp * 1.1), P(lp * 0.74, wp * 1.08), P(lp, wp * 0.84));
  const puff = () => trace(ctx, curve(rim, 7), curve([P(lp, wp * 0.84), P(lp + 0.5, 0), P(lp, -wp * 0.84)], 5));
  const b0 = [P(lp - 0.35, -wp * 0.88), P(lp + 0.25, 0), P(lp - 0.35, wp * 0.88)];
  const b1 = [P(lp + 0.85, wp * 0.86), P(lp + 1.5, 0), P(lp + 0.85, -wp * 0.86)];
  const band = () => trace(ctx, curve(b0, 5), curve(b1, 5));
  if (mode === 'fill') {
    // (the cuff's shadow on her arm)
    ctx.save();
    D.skin.tubePath(ctx, [c, s.el], [8 * U, 7.2 * U]);
    ctx.clip('nonzero');
    soft(ctx, curve(b1, 4), L.skin[3], 1.5, 0.75);
    ctx.restore();
  }
  puff();
  paint(ctx, a, mode, near ? L.apron[1] : '#f6ebd6');
  if (mode === 'fill') {
    ctx.save();
    puff();
    ctx.clip();
    const shade = near ? '#c2a680' : '#b89a74';
    soft(ctx, curve([P(-r * 0.5, -r * 0.95), P(lp * 0.4, -wp * 1.05), P(lp, -wp * 0.8)], 5), shade, 2, 0.5);
    soft(ctx, curve([P(lp - 0.2, -wp), P(lp + 0.2, 0), P(lp - 0.2, wp)], 4), shade, 1.6, 0.6);
    glow(ctx, ...P(-r * 0.1, r * 0.25), r * 1.1, '#ffffff', near ? 1 : 0.75);
    // gathers: folds opening down from the shoulder seam and up from the cuff
    const fold = near ? '#d3bb95' : '#c4a880';
    for (const [k, l, w] of [[-0.66, 0.5, 0.26], [-0.3, 0.72, 0.32], [0.08, 0.58, 0.28], [0.4, 0.74, 0.3], [0.7, 0.44, 0.22]]) {
      crease(ctx, [P(lp + 0.5, k * wp * 0.84), P(lp * (1 - l * 0.5), k * wp * 1.02), P(lp * (1 - l), k * wp + 0.15)], rgbaOf(fold, 0.85), w);
    }
    for (const [k, l] of [[-0.5, 0.5], [-0.05, 0.62], [0.42, 0.5]]) crease(ctx, [P(-r * 1.02, k * r * 0.4), P(-r * 0.6, k * r * 0.85), P(-r + r * l * 1.7, k * r * 1.1)], rgbaOf(fold, 0.75), 0.24);
    ctx.restore();
    // (its own edge where it lies over the blouse, cream on cream)
    puff();
    ctx.strokeStyle = rgbaOf('#a88662', 0.5);
    ctx.lineWidth = 0.22;
    ctx.stroke();
  }
  band();
  paint(ctx, a, mode, near ? '#fbf1dd' : '#eadabd');
  if (mode !== 'fill') return;
  ctx.save();
  band();
  ctx.clip();
  soft(ctx, [P(lp - 1, -wp * 0.95), P(lp + 2, -wp * 0.95)], '#b89a74', 1.8, 0.6);
  ctx.restore();
  fine(ctx, curve(b0, 5), rgbaOf('#a88662', 0.75), 0.2);
  fine(ctx, curve(b1, 5), rgbaOf('#a88662', 0.6), 0.16);
  ctx.setLineDash([0.4, 0.32]);
  fine(ctx, curve(b0.map((p, i) => lerp2(p, b1[2 - i], 0.62)), 5), rgbaOf('#a88662', 0.65), 0.14);
  ctx.setLineDash([]);
}

// ---------- Her brush ----------
// Drawn down its own straight length and carried along its chain of five joints (tail, tail#1..#4), so it curls and
// waves along itself: thick soft fur in overlapping locks, charcoal at the root through silver to an ivory tip.
export function tail(ctx, a, mode, root) {
  const chain = a.parts?.tailChain ?? [a.parts?.tail ?? 0];
  const mp = bendMap([0, 0], [0, 1], [0, 3, 6.2, 9.4, 12.4], chain, 2.6);
  ctx.save();
  ctx.translate(...root);
  ctx.rotate(0.5);
  ctx.scale(1.04, 1.04);
  const LEN = 15.6;
  const W = (u) => (1.5 + 2.75 * Math.sin(Math.PI * clamp(u * 0.82 + 0.06, 0, 1)) ** 0.9) * (u > 0.7 ? Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.3) ** 2.4)) : 1);
  // (each side in locks: every lock swells out and tucks back in under the next, pointing down the tail)
  const edge = (sd, n, ph) => {
    const out = [];
    for (let k = 0; k <= 60; k++) {
      // (closer together toward the tip, so its round end stays round)
      const u = 1 - (1 - k / 60) ** 2;
      const v = (u * n + ph) % 1;
      const lock = 0.6 * (v < 0.78 ? (v / 0.78) ** 1.7 : ((1 - v) / 0.22) ** 1.2) * Math.sin(Math.PI * Math.min(1, u * 1.08 + 0.05));
      out.push([sd * (W(u) + lock), u * LEN]);
    }
    return out;
  };
  const outline = [edge(1, 5, 0.35), edge(-1, 5, 0.75).reverse()].map((r) => r.map(mp));
  trace(ctx, ...outline);
  paint(ctx, a, mode, L.glove[2]);
  if (mode === 'fill') {
    ctx.save();
    trace(ctx, ...outline);
    ctx.clip();
    const stops = [[0, '#2a2534'], [0.26, '#37313f'], [0.5, '#544e62'], [0.68, '#8a8498'], [0.8, '#c9c3cf'], [0.9, '#f4eef0'], [1, '#fffaf2']];
    const colAt = (u) => {
      let k = 0;
      while (k < stops.length - 2 && u > stops[k + 1][0]) k++;
      return mixHex(stops[k][1], stops[k + 1][1], clamp((u - stops[k][0]) / (stops[k + 1][0] - stops[k][0]), 0, 1));
    };
    // (lengths across it, each its own run of colour along the bend, starting on the colour the last one reached,
    // and each running on a little under the next: no step and no seam)
    const N = 12;
    const R = 7;
    for (let k = 0; k <= N; k++) {
      const [u0, u1] = [k / N, (k + 1) / N];
      const g = ctx.createLinearGradient(...mp([0, u0 * LEN]), ...mp([0, u1 * LEN]));
      for (let j = 0; j <= 4; j++) g.addColorStop(j / 4, flashed(a, colAt(clamp(mix(u0, u1, j / 4), 0, 1))));
      trace(ctx, [[-R, k ? u0 * LEN : -3], [R, k ? u0 * LEN : -3], [R, u1 * LEN + 1.5], [-R, u1 * LEN + 1.5]].map(mp));
      ctx.fillStyle = g;
      ctx.fill();
    }
    const dn = (off) => [0.02, 0.2, 0.4, 0.6, 0.8, 0.96].map((u) => mp([off * W(u), u * LEN]));
    // (its fur in overlapping rows: each row's locks end in soft points over the next, a breath darker than it)
    for (const [u, nL, ph, al] of [[0.9, 3, 0.2, 0.5], [0.78, 4, 0.6, 0.6], [0.64, 4, 0.1, 0.6], [0.49, 4, 0.55, 0.65], [0.34, 3, 0.15, 0.7], [0.19, 3, 0.6, 0.7]]) {
      const w = W(u) + 0.9;
      const y = u * LEN;
      const lip = [];
      for (let i = 0; i <= 40; i++) {
        const x = (i / 40) * 2 - 1;
        const v = (((x + 1) / 2) * nL + ph) % 1;
        // (a lock's tip: round-shouldered, its point off to one side)
        const tipY = (v < 0.62 ? Math.sin((v / 0.62) * Math.PI * 0.5) ** 1.3 : Math.cos(((v - 0.62) / 0.38) * Math.PI * 0.5) ** 1.3) * 1.5;
        lip.push([x * w, y - 0.5 + tipY - x * x * 0.9]);
      }
      const col = mixHex(colAt(clamp(u - 0.1, 0, 1)), '#17121f', 0.12);
      const g = ctx.createLinearGradient(...mp([0, y - 2.6]), ...mp([0, y + 1]));
      g.addColorStop(0, rgbaOf(col, 0));
      g.addColorStop(1, rgbaOf(col, al));
      trace(ctx, [[-w, y - 2.6], [w, y - 2.6]].map(mp), lip.reverse().map(mp));
      ctx.fillStyle = g;
      ctx.fill();
    }
    soft(ctx, curve(dn(-0.95), 4), '#17121f', 3.6, 0.5, 14);
    soft(ctx, curve(dn(0.5), 4), '#e2dcec', 2, 0.24, 12);
    glow(ctx, ...mp([0.5, LEN - 0.4]), 2, '#ffffff', 0.7);
    ctx.restore();
  }
  ctx.restore();
}
