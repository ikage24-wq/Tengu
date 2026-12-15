// Warden Nightquill's watch coat (2026-12-15, redrawn with her limbs.js and plumes.js): chocolate, double-breasted, piped
// in gold, her cravat and stand collar over it. Before this its hem stood out past her hips on both sides like a shelf,
// its embroidery hanging in the air beyond the cloth; the buckle was as big as her face, the tails two flat boards.
//   coat      the front, cut to her body (a.blTorsoPts): a crossing flap, two rows of buttons, the warden's badge, her
//             whistle on its chain
//   hem       a short coat hem, never a skirt: six feather panels over her hips, open at the front
//   tails     two long swallow tails behind her legs, cream lining showing as they swing
//   collar    two standing leaves round her neck, the cravat's knot, moon pin and ruffles between them
import { mixHex } from '../bossart/kit.js';
import { L, TAU, clamp, mix, lerp2, rgbaOf, flashed, paint, curve, trace, soft, fine, crease, dot } from './tones.js';

const CX = 80.7; // her middle, in the rig's own units
const PANELS = 6;
const SPLIT = 4; // (the coat's front opening: the panels either side of it fall apart, her breeches showing between)

const button = (ctx, a, x, y, r) => {
  dot(ctx, x + r * 0.12, y + r * 0.22, r * 1.16, rgbaOf(L.tunic[3], 0.75));
  dot(ctx, x, y, r, flashed(a, L.brass[3]));
  dot(ctx, x - r * 0.03, y - r * 0.06, r * 0.84, flashed(a, L.brass[1]));
  ctx.beginPath();
  ctx.arc(x, y, r * 0.52, 0, TAU);
  ctx.strokeStyle = rgbaOf(L.brass[3], 0.55);
  ctx.lineWidth = r * 0.16;
  ctx.stroke();
  dot(ctx, x - r * 0.3, y - r * 0.36, r * 0.3, flashed(a, L.brass[0]));
};
// a crescent moon, its horns round: r its size, turned by `an`
export function crescent(ctx, x, y, r, an, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(an);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0.72, TAU - 0.72);
  ctx.quadraticCurveTo(r * -0.28, -r * 0.5, r * -0.28, 0);
  ctx.quadraticCurveTo(r * -0.28, r * 0.5, Math.cos(0.72) * r, Math.sin(0.72) * r);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.restore();
}

// ---------- The front ----------
export function coat(ctx, a, mode, K) {
  if (mode !== 'line' && a.blTorsoPts) {
    ctx.save();
    trace(ctx, a.blTorsoPts);
    ctx.clip();
    ctx.save();
    K.enter(ctx, a, 'chest');
    front(ctx, a);
    ctx.restore();
    // (its turn away from the light, down her far side; the near edge caught by the lantern)
    const pts = a.blTorsoPts;
    const far = pts.filter(([x, y]) => x < -2 && y < -26);
    const near = pts.filter(([x, y]) => x > 2 && y < -26);
    if (far.length > 3) soft(ctx, far, L.tunic[3], 2.6, 0.75);
    if (near.length > 3) soft(ctx, near, L.tunic[3], 0.9, 0.5);
    ctx.restore();
  }
  hem(ctx, a, mode, K);
}
function front(ctx, a) {
  const g = ctx.createLinearGradient(CX - 11, 0, CX + 11, 0);
  [L.tunic[2], L.tunic[1], mixHex(L.tunic[1], L.tunic[0], 0.6), L.tunic[1], L.tunic[2]].forEach((c, i) => g.addColorStop([0, 0.3, 0.66, 0.86, 1][i], flashed(a, c)));
  ctx.fillStyle = g;
  ctx.fillRect(40, 40, 82, 52.5);
  // the soft light over her chest, the shade under it
  soft(ctx, curve([[CX - 8, 77.4], [CX - 4, 79], [CX, 78.2], [CX + 4, 79], [CX + 8, 77]], 5), L.tunic[3], 3, 0.42);
  soft(ctx, curve([[CX + 3.4, 72.4], [CX + 5.6, 74.6], [CX + 6, 76.6]], 5), '#b57a58', 2.8, 0.3);
  soft(ctx, curve([[CX - 5.4, 72], [CX - 4, 74], [CX - 3.6, 75.6]], 5), '#b57a58', 2.4, 0.22);
  // the flap crossing to her near side: its shadow, its cream turn, its gold piping
  const E = curve([[CX + 5.6, 65], [CX + 4.6, 72], [CX + 3.6, 79], [CX + 2.9, 85], [CX + 2.6, 90]], 6);
  soft(ctx, E.map(([x, y]) => [x + 0.9, y + 0.2]), L.tunic[3], 2.4, 0.7);
  fine(ctx, E.map(([x, y]) => [x + 0.36, y]), flashed(a, L.cream[2]), 0.62);
  fine(ctx, E, flashed(a, '#4a2e0e'), 0.62);
  fine(ctx, E, flashed(a, L.brass[2]), 0.42);
  fine(ctx, E.map(([x, y]) => [x - 0.07, y]), flashed(a, L.brass[0]), 0.15);
  ctx.setLineDash([0.5, 0.42]);
  fine(ctx, E.map(([x, y]) => [x - 1, y]), rgbaOf('#c99a74', 0.6), 0.16);
  ctx.setLineDash([]);
  // the cloth drawn in at her waist
  crease(ctx, [[CX - 5.8, 78.8], [CX - 5, 82.6], [CX - 5.2, 88]], rgbaOf(L.tunic[3], 0.75), 0.7);
  crease(ctx, [[CX - 1.4, 81.4], [CX - 1.5, 84.6], [CX - 1.2, 88]], rgbaOf(L.tunic[3], 0.6), 0.55);
  crease(ctx, [[CX + 5.6, 79.4], [CX + 5, 83], [CX + 5.2, 88]], rgbaOf(L.tunic[3], 0.65), 0.6);
  crease(ctx, [[CX - 4.9, 80.4], [CX - 4.2, 84], [CX - 4.3, 88]], rgbaOf('#b57a58', 0.5), 0.5);
  crease(ctx, [[CX - 8.6, 70.4], [CX - 6.6, 72.6], [CX - 5.6, 75.6]], rgbaOf(L.tunic[3], 0.5), 0.5);
  crease(ctx, [[CX + 8.4, 70], [CX + 6.8, 72.4], [CX + 6.2, 75.6]], rgbaOf(L.tunic[3], 0.5), 0.5);
  // two rows of buttons, closing toward her waist
  for (const [y, s] of [[76, 3.5], [80.2, 3.1], [84.2, 2.75]]) {
    button(ctx, a, CX - s * 0.96, y, 0.72);
    button(ctx, a, CX + s * 0.48, y, 0.72);
  }
  // the warden's badge: a little brass shield, a moon on it
  const bx = CX - 6.4;
  const by = 74.4;
  const shield = (k) => trace(ctx, curve([[bx - 1.5 * k, by - 1.3 * k], [bx, by - 1.62 * k], [bx + 1.5 * k, by - 1.3 * k], [bx + 1.42 * k, by + 0.5 * k], [bx, by + 2 * k], [bx - 1.42 * k, by + 0.5 * k], [bx - 1.5 * k, by - 1.3 * k]], 5));
  shield(1.16);
  ctx.fillStyle = rgbaOf(L.tunic[3], 0.9);
  ctx.fill();
  shield(1);
  const bg = ctx.createLinearGradient(bx - 1.4, by - 1.5, bx + 1.3, by + 1.8);
  [L.brass[0], L.brass[1], L.brass[2]].forEach((c, i) => bg.addColorStop(i / 2, flashed(a, c)));
  ctx.fillStyle = bg;
  ctx.fill();
  crescent(ctx, bx + 0.14, by + 0.1, 0.8, -0.5, flashed(a, L.tunic[2]));
  whistle(ctx, a);
}
// her whistle, on a fine chain from the top button, swinging about it
function whistle(ctx, a) {
  const o = [CX + 1.7, 76];
  const w = a.parts?.whistle ?? 0;
  const R = ([x, y]) => [o[0] + x * Math.cos(w) - y * Math.sin(w), o[1] + x * Math.sin(w) + y * Math.cos(w)];
  ctx.setLineDash([0.2, 0.26]);
  fine(ctx, curve([o, R([1.4, 3.4]), R([3.1, 4.6])], 6), flashed(a, L.brass[0]), 0.26);
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(...R([3.1, 4.6]));
  ctx.rotate(0.25 + w * 1.3);
  const body = (k) => {
    ctx.beginPath();
    ctx.roundRect(-0.52 * k, -0.1, 1.04 * k, 2.4, 0.42 * k);
    ctx.moveTo(1.14 * k, 2.7);
    ctx.arc(0.1, 2.7, 1.04 * k, 0, TAU);
  };
  body(1.25);
  ctx.fillStyle = rgbaOf(L.tunic[3], 0.9);
  ctx.fill();
  body(1);
  ctx.fillStyle = flashed(a, L.brass[1]);
  ctx.fill();
  dot(ctx, 0.15, 2.75, 0.4, flashed(a, L.brass[3]));
  fine(ctx, [[-0.2, 0.3], [-0.2, 2]], flashed(a, L.brass[0]), 0.24);
  ctx.restore();
}

// ---------- The hem and the belt ----------
// (its springs nqG0..8 are set in index.js's pose: each panel drifts on its own)
function hemGeo(a, K) {
  const st = a.mo?.rig ?? {};
  const wl = K.pt(a, 'torso', [CX - 7.5, 87.4]);
  const wr = K.pt(a, 'torso', [CX + 7.5, 87.4]);
  const hl = K.pt(a, 'torso', [CX - 12.2, 97]);
  const hr = K.pt(a, 'torso', [CX + 12.2, 97]);
  const kf = K.pt(a, 'shinF', K.J.kneeF);
  const kn = K.pt(a, 'shinN', K.J.kneeN);
  const lead = (k) => clamp((k[0] - (wl[0] + wr[0]) / 2) * 0.12, -1.4, 1.4);
  const bell = (a.nqBell ?? 0) * 0.35;
  const waist = [];
  const low = [];
  for (let i = 0; i <= PANELS; i++) {
    const u = i / PANELS;
    const dip = Math.sin(u * Math.PI);
    const w = lerp2(wl, wr, u);
    const h = lerp2(hl, hr, u);
    waist.push([w[0], w[1] + dip * 0.55]);
    low.push([h[0] + mix(lead(kf), lead(kn), u) * dip + (st[`nqG${Math.round((i * 8) / PANELS)}`] ?? 0) * 0.42 + (u - 0.5) * 2 * bell, h[1] + dip * 0.9]);
  }
  return { waist, low };
}
// panel i: from the belt to one round feather tip, wider than its share so each laps the next
function panel(g, i) {
  const e = 0.2;
  const w0 = lerp2(g.waist[i], g.waist[i + 1], -e * 0.4);
  const w1 = lerp2(g.waist[i], g.waist[i + 1], 1 + e * 0.4);
  let b0 = lerp2(g.low[i], g.low[i + 1], i ? -e : 0);
  let b1 = lerp2(g.low[i], g.low[i + 1], i < PANELS - 1 ? 1 + e : 1);
  if (i === SPLIT) b0 = [g.low[i][0] + 0.5, g.low[i][1] - 0.5];
  if (i === SPLIT - 1) b1 = [g.low[i + 1][0] - 0.75, g.low[i + 1][1] - 0.3];
  const m = lerp2(b0, b1, 0.5);
  const len = 1.5 + Math.sin(((i + 0.5) / PANELS) * Math.PI) * 0.35;
  const bow = (i + 0.5) / PANELS - 0.5;
  const side = (p, q, k) => curve([p, [mix(p[0], q[0], 0.42) + bow * 1.5 + k * 0.2, mix(p[1], q[1], 0.42)], [mix(p[0], q[0], 0.8) + bow * 0.8 + k * 0.12, mix(p[1], q[1], 0.8)], q], 5);
  const tip = curve([b1, [mix(b1[0], m[0], 0.12), b1[1] + len * 0.5], [mix(b1[0], m[0], 0.55), b1[1] + len * 0.92], [m[0], m[1] + len], [mix(b0[0], m[0], 0.55), b0[1] + len * 0.92], [mix(b0[0], m[0], 0.12), b0[1] + len * 0.5], b0], 5);
  return { r: side(w1, b1, 1), tip, l: side(w0, b0, -1).reverse(), top: lerp2(w0, w1, 0.5), m, len };
}
function hem(ctx, a, mode, K) {
  const g = hemGeo(a, K);
  // (from both sides in toward the front, so the middle ones lie on top, as a bird's do)
  const order = Array.from({ length: PANELS }, (_, i) => i).sort((p, q) => Math.abs(q + 0.5 - PANELS * 0.6) - Math.abs(p + 0.5 - PANELS * 0.6));
  for (const i of order) {
    const p = panel(g, i);
    const shape = () => trace(ctx, p.r, p.tip, p.l);
    shape();
    if (mode === 'line') {
      paint(ctx, a, mode, L.tunic[1]);
      continue;
    }
    const lit = clamp(1 - Math.abs((i + 0.5) / PANELS - 0.64) * 2.1, 0, 1);
    const gr = ctx.createLinearGradient(p.top[0], p.top[1], p.m[0], p.m[1] + p.len);
    gr.addColorStop(0, flashed(a, L.tunic[3]));
    gr.addColorStop(0.42, flashed(a, mixHex(L.tunic[2], L.tunic[1], 0.3 + lit * 0.7)));
    gr.addColorStop(1, flashed(a, mixHex(L.tunic[1], L.tunic[0], lit)));
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.save();
    shape();
    ctx.clip();
    soft(ctx, p.l, L.tunic[3], 1.5, 0.8);
    soft(ctx, p.r, L.tunic[3], 0.7, 0.5);
    soft(ctx, [lerp2(p.top, p.m, 0.4), lerp2(p.top, p.m, 1.1)], '#c08a68', 0.9, 0.12 + lit * 0.36);
    // its quill, stitched
    crease(ctx, [lerp2(p.top, p.m, 0.1), lerp2(p.top, p.m, 0.6), [p.m[0], p.m[1] + p.len * 0.5]], rgbaOf(L.tunic[3], 0.5), 0.22);
    // gold piping round the tip, kept inside the cloth
    // (and up the two edges of the opening)
    const pipe = i === SPLIT ? [...p.tip, ...p.l] : i === SPLIT - 1 ? [...p.r, ...p.tip] : p.tip;
    fine(ctx, pipe, flashed(a, '#4a2e0e'), 0.96);
    fine(ctx, pipe, flashed(a, L.brass[2]), 0.64);
    fine(ctx, p.tip.slice(0, Math.round(p.tip.length * 0.6)), flashed(a, L.brass[0]), 0.24);
    // a moon stitched on every other one
    if (i % 2) crescent(ctx, p.m[0] - 0.06, p.m[1] - 0.4, 0.46, -0.5, flashed(a, L.brass[1]));
    ctx.restore();
  }
  belt(ctx, a, mode, g);
}
function belt(ctx, a, mode, g) {
  const W = curve(g.waist, 4);
  const up = W.map(([x, y]) => [x, y - 0.95]);
  const dn = W.map(([x, y]) => [x, y + 0.95]).reverse();
  const shape = () => trace(ctx, up, dn);
  shape();
  paint(ctx, a, mode, L.leather[2]);
  if (mode !== 'fill') return;
  ctx.save();
  shape();
  ctx.clip();
  soft(ctx, W.map(([x, y]) => [x, y - 0.5]), L.leather[0], 0.8, 0.7);
  soft(ctx, dn, L.leather[3], 0.9, 0.8);
  soft(ctx, [up[0], dn[dn.length - 1]], L.leather[3], 2.4, 0.7);
  ctx.setLineDash([0.36, 0.3]);
  for (const d of [-0.62, 0.62]) fine(ctx, W.map(([x, y]) => [x, y + d]), 'rgba(246,214,170,0.6)', 0.12);
  ctx.setLineDash([]);
  ctx.restore();
  // its buckle: a brass moon lying in a ring
  const c = W[Math.round((W.length - 1) * 0.6)];
  const R = 1.3;
  dot(ctx, c[0] + 0.08, c[1] + 0.22, R * 1.14, rgbaOf(L.tunic[3], 0.8));
  dot(ctx, c[0], c[1], R, flashed(a, L.brass[3]));
  dot(ctx, c[0], c[1], R * 0.9, flashed(a, L.brass[2]));
  dot(ctx, c[0], c[1], R * 0.72, flashed(a, L.tunic[3]));
  crescent(ctx, c[0] + 0.12, c[1], R * 0.64, -0.45, flashed(a, L.brass[1]));
  ctx.beginPath();
  ctx.arc(c[0], c[1], R * 0.81, Math.PI * 1.05, Math.PI * 1.7);
  ctx.strokeStyle = flashed(a, L.brass[0]);
  ctx.lineWidth = 0.2;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// ---------- The tails ----------
export function tails(ctx, a, mode, K) {
  const w0 = K.pt(a, 'torso', [CX - 6.6, 88.6]);
  const w1 = K.pt(a, 'torso', [CX - 1, 89.4]);
  const kf = K.pt(a, 'shinF', K.J.kneeF);
  const kn = K.pt(a, 'shinN', K.J.kneeN);
  const low = Math.max(kf[1], kn[1]) - 1.2;
  const sw = a.parts?.coat ?? 0;
  for (const [k, root, wd, lag] of [[1, w1, 4.9, 0.72], [0, w0, 5.3, 1]]) {
    const end = [root[0] - 3 + k * 1.6 + sw * lag, low - k * 1.4];
    const mid = [mix(root[0], end[0], 0.5) - 0.9 + sw * lag * -0.12, mix(root[1], end[1], 0.5)];
    const at = (u, x) => {
      const v = 1 - u;
      const px = v * v * root[0] + 2 * u * v * mid[0] + u * u * end[0];
      const py = v * v * root[1] + 2 * u * v * mid[1] + u * u * end[1];
      const tx = 2 * v * (mid[0] - root[0]) + 2 * u * (end[0] - mid[0]);
      const ty = 2 * v * (mid[1] - root[1]) + 2 * u * (end[1] - mid[1]);
      const d = Math.hypot(tx, ty) || 1;
      const w = wd * (0.36 + 0.2 * Math.sin(u * Math.PI * 0.62));
      return [px + (ty / d) * x * w, py - (tx / d) * x * w];
    };
    const us = [0, 0.2, 0.4, 0.6, 0.8, 0.94];
    const back = curve(us.map((u) => at(u, -1)), 5);
    const fore = curve(us.map((u) => at(u, 1)).reverse(), 5);
    const tip = curve([at(0.94, -1), at(1.03, -0.72), at(1.06, -0.2), at(1.03, 0.4), at(0.94, 1)], 6);
    const shape = () => trace(ctx, back, tip, fore);
    shape();
    paint(ctx, a, mode, L.tunic[2]);
    if (mode !== 'fill') continue;
    ctx.save();
    shape();
    ctx.clip();
    soft(ctx, back, L.tunic[3], 2.4, 0.85);
    for (const [w, al] of [[2.6, 0.35], [1.7, 0.35], [0.8, 0.3]]) crease(ctx, [at(0.02, 0), at(0.35, 0.06), at(0.7, 0.04), at(1, 0)], rgbaOf(w < 1 ? '#c08a68' : L.tunic[0], k ? al * 0.7 : al), w);
    crease(ctx, [at(0.04, -0.2), at(0.4, -0.42), at(0.86, -0.34)], rgbaOf(L.tunic[3], 0.85), 0.6);
    crease(ctx, [at(0.1, 0.42), at(0.5, 0.5), at(0.8, 0.44)], rgbaOf(L.tunic[3], 0.55), 0.4);
    // its lining, turned out along the front edge and wider toward the end
    trace(ctx, curve([at(0.1, 1.1), at(0.4, 0.86), at(0.7, 0.64), at(0.98, 0.5)], 6), curve([at(1.02, 1.2), at(0.6, 1.2), at(0.1, 1.2)], 5));
    ctx.fillStyle = flashed(a, L.cream[2]);
    ctx.fill();
    soft(ctx, curve([at(0.1, 1.1), at(0.4, 0.86), at(0.7, 0.64), at(0.98, 0.5)], 6), L.cream[3], 0.7, 0.8);
    soft(ctx, us.map((u) => at(u, 1)), '#ffffff', 0.5, 0.6);
    const pipe = curve([at(0.6, -1), at(0.8, -1), at(0.94, -1), at(1.03, -0.72), at(1.06, -0.2), at(1.03, 0.4), at(0.94, 1)], 6);
    fine(ctx, pipe, flashed(a, '#4a2e0e'), 1.2);
    fine(ctx, pipe, flashed(a, L.brass[2]), 0.8);
    fine(ctx, pipe.slice(-16), flashed(a, L.brass[0]), 0.26);
    ctx.restore();
  }
}

// ---------- The collar and the cravat ----------
export function collar(ctx, a, mode) {
  const nk = a.blShapes?.neck;
  if (!nk) return;
  const n = nk.pts.length - 1;
  const p = nk.pts[Math.round(n * 0.12)];
  const q = nk.pts[Math.round(n * 0.12) + 1];
  ctx.save();
  ctx.translate(...p);
  ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2);
  // the inside of it behind her neck, in shade; then its two leaves, standing and turned out at the top
  const behind = () => trace(ctx, curve([[-3.6, -5.9], [-1.8, -6.5], [1.8, -6.5], [3.6, -5.9]], 5), [[3.2, 0], [-3.2, 0]]);
  behind();
  paint(ctx, a, mode, L.tunic[3]);
  for (const s of [-1, 1]) {
    const on = (pts) => pts.map(([x, y]) => [x * s, y]);
    const out = curve(on([[2.5, -6.5], [3.9, -6.3], [4.35, -4.8], [4.75, -2.4], [5.1, -0.5], [4.6, 0.5]]), 6);
    const under = curve(on([[4.6, 0.5], [3, 0.95], [1.5, 1.7]]), 5);
    const inn = curve(on([[1.5, 1.7], [1.7, -0.6], [2, -3.4], [2.5, -6.5]]), 6);
    const leaf = () => trace(ctx, out, under, inn);
    leaf();
    paint(ctx, a, mode, L.tunic[1]);
    if (mode !== 'fill') continue;
    ctx.save();
    leaf();
    ctx.clip();
    const g = ctx.createLinearGradient(-5, 0, 5, 0);
    [L.tunic[2], L.tunic[1], L.tunic[1], L.tunic[0], L.tunic[1]].forEach((c, i) => g.addColorStop(i / 4, flashed(a, c)));
    ctx.fillStyle = g;
    ctx.fillRect(-6, -8, 12, 12);
    // (her chin's shade at the top, the roll where it turns from her neck onto her shoulder)
    soft(ctx, curve(on([[1.6, -6.6], [3, -6.4], [4.4, -5.8]]), 5), L.tunic[3], 2.2, 0.7);
    soft(ctx, curve(on([[3.1, -5.4], [3.3, -3], [4, -0.8], [4.4, 0.2]]), 6), s > 0 ? '#c08a68' : L.tunic[0], 0.9, s > 0 ? 0.5 : 0.4);
    crease(ctx, on([[2.3, -4.6], [2.5, -2.2], [2.6, 0.6]]), rgbaOf(L.tunic[3], 0.75), 0.42);
    soft(ctx, under, L.tunic[3], 0.9, 0.6);
    const edge = [...out, ...under];
    fine(ctx, edge, flashed(a, '#4a2e0e'), 0.9);
    fine(ctx, edge, flashed(a, L.brass[2]), 0.6);
    fine(ctx, s > 0 ? edge : edge.slice(0, 12), flashed(a, L.brass[0]), 0.2);
    ctx.restore();
  }
  cravat(ctx, a, mode);
  ctx.restore();
}
function cravat(ctx, a, mode) {
  const sw = a.parts?.cravat ?? 0;
  ctx.save();
  ctx.translate(0, -3.6);
  ctx.rotate(sw);
  // two falls of ruffle from the knot, the upper one swinging a little further
  for (const [len, w, n, extra] of [[7, 2.9, 4, 0], [4.4, 2.25, 3, 0.18]]) {
    ctx.save();
    ctx.rotate(sw * extra);
    const rim = [];
    const fold = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= 8; j++) {
        const t = j / 8;
        const x = mix(w, -w, (i + t) / n);
        const deep = 1 - (x / w) ** 2 * 0.32;
        rim.push([x, len * deep + 0.72 * Math.sin(Math.PI * t) ** 0.7 + (i % 2 ? 0.18 : 0)]);
      }
      if (i) fold.push(mix(w, -w, i / n));
    }
    const sideR = curve([[0.7, 0.4], [1.25, len * 0.3], [w * 0.96, len * 0.5], [w, len * 0.68]], 6);
    const sideL = sideR.map(([x, y]) => [-x, y]).reverse();
    const shape = () => trace(ctx, sideR, rim, sideL);
    shape();
    paint(ctx, a, mode, L.cream[1]);
    if (mode === 'fill') {
      ctx.save();
      shape();
      ctx.clip();
      const g = ctx.createLinearGradient(0, 0.6, 0, len);
      g.addColorStop(0, flashed(a, L.cream[2]));
      g.addColorStop(0.5, flashed(a, L.cream[1]));
      g.addColorStop(1, flashed(a, L.cream[0]));
      ctx.fillStyle = g;
      ctx.fillRect(-5, -1, 10, 12);
      soft(ctx, sideL, L.cream[3], 1.3, 0.65);
      fold.forEach((x) => {
        const y = len * (1 - (x / w) ** 2 * 0.32);
        const l = [[x * 0.25, 1], [x * 0.7, len * 0.5], [x, y + 0.1]];
        soft(ctx, curve(l, 5).map(([px, py]) => [px - 0.22, py]), L.cream[3], 0.8, 0.5);
        crease(ctx, l, rgbaOf('#8a6a48', 0.6), 0.2);
      });
      for (let i = 0; i < n; i++) {
        const x = mix(w, -w, (i + 0.42) / n);
        crease(ctx, [[x * 0.4, len * 0.3], [x * 0.8, len * 0.62], [x, len * 0.92]], 'rgba(255,255,255,0.95)', 0.5);
      }
      // a fine double hem
      fine(ctx, rim.map(([x, y]) => [x * 0.97, y - 0.42]), rgbaOf(L.cream[3], 0.75), 0.14);
      ctx.restore();
      shape();
      ctx.strokeStyle = rgbaOf(L.feather[3], 0.45);
      ctx.lineWidth = 0.18;
      ctx.stroke();
    }
    ctx.restore();
  }
  const knot = () => trace(ctx, curve([[-1.35, -1.5], [0, -1.9], [1.35, -1.5], [1.7, 0], [1.15, 1.3], [0, 1.6], [-1.15, 1.3], [-1.7, 0], [-1.35, -1.5]], 5));
  knot();
  paint(ctx, a, mode, L.cream[1]);
  if (mode === 'fill') {
    ctx.save();
    knot();
    ctx.clip();
    soft(ctx, curve([[-1.6, -0.6], [-1.3, 1], [0, 1.7], [1.3, 1.2]], 5), L.cream[3], 0.9, 0.75);
    soft(ctx, curve([[0.3, -1.3], [1, -0.8], [1.2, 0]], 5), '#ffffff', 0.8, 0.8);
    ctx.restore();
    // the moon pin
    crescent(ctx, 0.1, -0.08, 0.98, -0.5, flashed(a, '#7d5416'));
    crescent(ctx, 0.1, -0.1, 0.82, -0.5, flashed(a, L.brass[1]));
    dot(ctx, -0.5, -0.28, 0.16, '#ffffff');
  }
  ctx.restore();
}
