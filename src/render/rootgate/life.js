// What moves in the Root Gate (render/rootgate/): the heartbeat running out along the roots, the lamp-beetles, the pods,
// the fall of sap and its pools, her breath, the vines you climb, the sap rising. `e` is how stirred a thing is by
// someone passing, 0..1. (The mice, the chick, the bookworm and the snail: folk.js.)
import { TAU, cr, poly, ell, rgba, lin, rad, piece, clamp, lerp, smoothU } from '../bossart/kit.js';
import { MOSS, SAP, hash, at, glow } from '../canopydoor/paint.js';
import { stroke } from '../brambletunnels/folk.js';
import { GROUND, SIZE, ROOTS, BEETLES, pulse } from './layout.js';
import { ROOT_LINES, rootW, acorn, oakLeaf, podPiece, padPiece, mossPad } from './pieces.js';

// ---------- The heartbeat ----------
// how far along each root every point of its line is, in px from the door (a branch counts from where it leaves)
const DIST = ROOT_LINES.map((c, i) => {
  const o = [ROOTS[i].branch == null ? 0 : 480];
  for (let k = 1; k < c.length; k++) o.push(o[k - 1] + Math.hypot(c[k][0] - c[k - 1][0], c[k][1] - c[k - 1][1]));
  return o;
});
// (how far apart its points are, so a root with many is no brighter than one with few)
const STEP = DIST.map((o) => (o[o.length - 1] - o[0]) / (o.length - 1));
const SPEED = 620; // px a second
export const beatAt = (time, d) => pulse(time, d / SPEED);
// its light going out along one root
export function drawBeat(ctx, i, time, seen) {
  const c = ROOT_LINES[i];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < c.length; k++) {
    const b = beatAt(time, DIST[i][k]);
    if (b < 0.04 || !seen(c[k][0], c[k][1])) continue;
    const r = rootW(i, k / (c.length - 1));
    const n = Math.min(1, STEP[i] / (r * 0.34));
    glow(ctx, c[k][0], c[k][1], r * 0.9, '#ff8c34', 0.3 * b * n);
    glow(ctx, c[k][0], c[k][1], r * 0.4, '#ffc078', 0.3 * b * n);
  }
  ctx.restore();
}

// ---------- The lamp-beetles ----------
const dropPiece = () => piece('rg:drop', [-5, -5, 5, 5], (P) => {
  P.add(ell(0, 0, 3.3, 3.3), rad(-1, -1, 4.4, [[0, SAP[0]], [0.6, SAP[2]], [1, SAP[3]]]), true, { lw: 1 });
  P.detail(ell(-1, -1.3, 1, 0.7), 'rgba(255,255,255,0.95)');
}, { out: SAP[4], lw: 1 });
const beetlePiece = () => piece('rg:beetle', [-10, -9, 10, 4], (P) => {
  P.add(ell(5.4, -2.4, 2.8, 2.6), '#5a2c38', true, { lw: 1 });
  const b = poly(cr([[-6.6, -0.6], [-5, -5], [0, -6.6], [4.4, -4], [4.6, -0.6]], true, 5));
  P.add(b, lin(0, -7, 0, 0, [[0, '#ff9a6a'], [1, '#c84a4a']]), true, { lw: 1.1 });
  for (const [x, y] of [[-3.4, -3], [0.4, -4.4], [1.6, -1.8]]) P.detail(ell(x, y, 1, 0.9), 'rgba(74,20,36,0.85)', { clip: b });
  P.detail(ell(-2, -5.2, 1.8, 0.7, -0.3), 'rgba(255,255,255,0.6)', { clip: b });
  P.detail(ell(6.2, -3, 0.8, 0.9), '#fff6e0');
}, { out: '#48182a', lw: 1.1 });
export function drawBeetles(ctx, time, seen) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const { root, n } of BEETLES) {
    const c = ROOT_LINES[root];
    const D = DIST[root];
    const total = D[D.length - 1];
    for (let k = 0; k < n; k++) {
      // (from the far end up to the door, and away into the dark behind its frame)
      const d = total - ((time * 15 + (k / n) * total) % total);
      const j = clamp(D.findIndex((v) => v >= d), 1, D.length - 1);
      const u = (d - D[j - 1]) / (D[j] - D[j - 1] || 1);
      const [x, y] = [lerp(c[j - 1][0], c[j][0], u), lerp(c[j - 1][1], c[j][1], u)];
      if (!seen(x, y)) continue;
      const a = Math.atan2(c[j - 1][1] - c[j][1], c[j - 1][0] - c[j][0]);
      const left = Math.cos(a) < -0.2;
      // (along the backs of the arms, up the middle of the pillars)
      const h = root < 2 ? rootW(root, d / total) / 2 - 1 : 0;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, d / 34, (total - d) / 60);
      ctx.translate(x, y - h);
      ctx.rotate(left ? a + Math.PI : a);
      if (left) ctx.scale(-1, 1);
      const w = Math.sin(time * 11 + k * 2);
      stroke(ctx, [[-3, -1], [-3.6 + w, 2]], '#48182a', 1);
      stroke(ctx, [[0, -1], [0.4 - w, 2]], '#48182a', 1);
      stroke(ctx, [[3, -1], [3.6 + w, 2]], '#48182a', 1);
      at(ctx, beetlePiece(), 0, 0.3 * Math.abs(w));
      glow(ctx, -0.5, -9.4, 11, '#ffc45a', 0.65 + 0.15 * Math.sin(time * 3 + k));
      at(ctx, dropPiece(), -0.5, -9.4 + 0.4 * w);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- A pod, on its stalk ----------
export function drawPod(ctx, x, top, drop, time, e) {
  const a = 0.05 * Math.sin(time * 0.85 + x) + e * 0.13 * Math.sin(time * 4.2);
  const b = beatAt(time, Math.hypot(x - 800, top - 300));
  glow(ctx, x - Math.sin(a) * drop, top + drop + 12, 72 + 8 * b, '#ffc468', 0.34 + 0.2 * b + e * 0.12);
  ctx.save();
  ctx.translate(x, top);
  ctx.rotate(a);
  ctx.lineCap = 'round';
  const L = cr([[0, -6], [-1.8, drop * 0.35], [1.6, drop * 0.7], [0, drop + 1]], false, 8);
  stroke(ctx, L, '#34190f', 3.6);
  stroke(ctx, L, '#8f6a3c', 1.9);
  at(ctx, podPiece(), 0, drop, 0, 1 + 0.05 * b, 1 + 0.05 * b);
  glow(ctx, 0, drop + 13, 11, '#fffbe0', 0.5 + 0.4 * b);
  ctx.restore();
}

// ---------- The sap falling from under the door ----------
export function drawFall(ctx, x, y0, y1, time, rise) {
  const bot = y1 + 4 - rise * 14;
  // (it gathers in slow beads that go down it, as thick as honey)
  // (its two sides not in step, so it never looks turned on a lathe)
  const W = (y, s = 0) => {
    const u = (y - y0) / (bot - y0);
    const t = y / 92 - time * 0.62 + s * 0.17;
    return (9 + 3.4 * Math.sin(y / 71 + time * 0.5 + s * 1.3) + 6.4 * Math.max(0, Math.sin(t * TAU * 0.5)) ** 6) * (u < 0.06 ? 1 + (0.06 - u) * 12 : 1) + Math.max(0, u - 0.95) * 130;
  };
  const X = (y) => x + 3 * Math.sin(y / 83 + time * 0.35);
  const side = (s, k, grow = 0) => {
    const o = [];
    for (let y = y0; y <= bot; y += 6) o.push([X(y) + s * (W(y, s) * k + grow), y]);
    return o;
  };
  const shape = (k, g) => poly([...side(-1, k, g), ...side(1, k, g).reverse()]);
  glow(ctx, x, (y0 + y1) / 2, 70, '#ffb04a', 0.3 + 0.08 * Math.sin(time), (y1 - y0) * 0.62);
  ctx.fillStyle = rgba(SAP[4], 0.95);
  ctx.fill(shape(1, 1.5));
  const g = ctx.createLinearGradient(x - 15, 0, x + 15, 0);
  for (const [o, c] of [[0, SAP[3]], [0.3, SAP[1]], [0.55, SAP[2]], [1, SAP[3]]]) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fill(shape(1, 0));
  ctx.lineCap = 'round';
  // light running down its left side, in lengths
  const L = side(-1, 0.45);
  for (let k = 0; k < 7; k++) {
    const u = (k / 7 + time * 0.07) % 1;
    const a = Math.floor(u * L.length);
    const seg = L.slice(a, a + 9);
    if (seg.length > 3) stroke(ctx, seg, `rgba(255,253,228,${0.75 * Math.sin(u * Math.PI) + 0.1})`, 2.4);
  }
}
// bubbles in a pool, rings round whoever stands in it
export function drawPoolLife(ctx, P, y, time, movers) {
  const r = P.w / 2;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(P.x, y + 4, r - 1, 9.6, 0, 0, TAU);
  ctx.clip();
  const ring = (cx, cy, w, a) => {
    ctx.strokeStyle = `rgba(255,252,226,${a})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, w * 0.18 + 0.4, 0, 0, TAU);
    ctx.stroke();
  };
  if (P.fall) for (let k = 0; k < 3; k++) {
    const u = (time * 0.4 + k / 3) % 1;
    ring(P.x, y + 4, 14 + u * (r - 10), 0.8 * (1 - u));
  }
  for (const m of movers ?? []) if (Math.abs(m.y - y) < 5 && Math.abs(m.x - P.x) < r) for (let k = 0; k < 2; k++) {
    const u = (time * 0.8 + k / 2) % 1;
    ring(m.x, y + 5, 7 + u * 24, 0.9 * (1 - u));
  }
  ctx.restore();
  for (let k = 0; k < 4; k++) {
    const q = time * 0.3 + k / 4 + hash(P.x);
    const u = q % 1;
    const bx = P.x + (hash(k * 5 + Math.floor(q) * 3 + P.x) - 0.5) * r * 1.5;
    const s = 1.5 + 3.4 * Math.min(1, u / 0.8);
    if (u < 0.84) {
      ctx.fillStyle = 'rgba(255,224,140,0.85)';
      ctx.strokeStyle = rgba(SAP[4], 0.75);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, y + 5, s, Math.PI, TAU);
      ctx.fill();
      ctx.stroke();
      glow(ctx, bx - s * 0.3, y + 5 - s * 0.6, 1.6, '#ffffff', 0.95);
    } else for (let j = 0; j < 3; j++) glow(ctx, bx + (j - 1) * 14 * (u - 0.84) * 6, y - 22 * Math.sin(((u - 0.84) / 0.16) * Math.PI * 0.6), 2.2, SAP[1], (1 - u) * 6);
  }
}
export const drawPad = (ctx, x, y, w, time, rise, e) => at(ctx, padPiece(w), x + 2 * Math.sin(time * 0.5 + x), y - rise * 23 + 1.1 * Math.sin(time * 1.5 + x * 0.03), 0.03 * Math.sin(time * 1.1 + x) + 0.07 * e * Math.sin(time * 6));

// ---------- Her breath, coming up out of the floor: winged seeds and fluff whirling on it ----------
const seedPiece = () => piece('rg:mapleseed', [-4, -15, 8, 5], (P) => {
  P.add(poly(cr([[0, 0], [-1.6, -6], [0, -12], [4, -13.4], [6, -9], [3.4, -4]], true, 5)), lin(0, -13, 0, 0, [[0, '#fff0b4'], [1, '#e0a04c']]), true, { lw: 1.1 });
  P.stroke(cr([[0.4, -1], [1.4, -7], [4, -11]], false, 4), 'rgba(140,76,30,0.6)', 0.9);
  P.add(ell(0.4, 1, 2.4, 2.8), '#a86a34', true, { lw: 1.1 });
}, { out: '#6e3a18', lw: 1.1 });
const fluffPiece = () => piece('rg:fluff', [-8, -10, 8, 8], (P) => {
  P.stroke([[0, 6], [0, -1]], '#b08a58', 1);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.42;
    const [x, y] = [Math.cos(a) * 6.4, -1 + Math.sin(a) * 6.4];
    P.stroke([[0, -1], [x, y]], 'rgba(255,250,232,0.9)', 0.9);
    P.detail(ell(x, y, 1, 1), '#fffdf0');
  }
  P.detail(ell(0, 6.4, 1, 1.5), '#8a5a30');
}, { lw: 0 });
// (the hole it comes out of: a knot in the floor, its bark lips worn round and smooth by it)
export const ventPiece = () => piece('rg:vent', [-62, -12, 62, 20], (P) => {
  P.add(ell(0, 4, 50, 10.4), lin(0, -8, 0, 15, [[0, '#a8744a'], [0.5, '#7a4c30'], [1, '#4a2a1c']]), true, { lw: 2.4, lc: '#2e140e' });
  P.stroke([...Array(33)].map((_, i) => [Math.cos((i / 32) * TAU) * 44, 3.6 + Math.sin((i / 32) * TAU) * 8.4]), 'rgba(46,20,14,0.4)', 1.4);
  P.stroke([...Array(17)].map((_, i) => [Math.cos(Math.PI + (i / 16) * Math.PI) * 46, 3 + Math.sin(Math.PI + (i / 16) * Math.PI) * 8.6]), 'rgba(255,226,172,0.7)', 1.6);
  P.add(ell(0, 4, 36, 6.6), '#2a100c', true, { lw: 1.8, lc: '#2e140e' });
  P.detail(ell(0, 6.6, 30, 4), rad(0, 7, 30, [[0, '#ffd890'], [0.5, 'rgba(240,150,60,0.8)'], [1, 'rgba(160,80,30,0)']]));
  for (const s of [-1, 1]) mossPad(P, s < 0 ? -60 : 37, s < 0 ? -37 : 60, 6);
}, { lw: 0 });
export function drawBreath(ctx, u, cam, height, time, on) {
  const top = u.top - 30;
  const h = u.bottom - top;
  if (u.x + 80 < cam.x || u.x - 80 > cam.x + 700) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let y = u.bottom - 24; y > top; y -= 60) {
    const q = y - ((time * 38) % 60);
    if (q > cam.y - 70 && q < cam.y + height + 70) glow(ctx, u.x + 6 * Math.sin(time * 0.7 + q / 70), q, u.w * 0.74, '#e8b060', (0.17 + on * 0.08) * clamp((q - top) / 90, 0, 1) * clamp((u.bottom + 20 - q) / 80, 0, 1), 64);
  }
  ctx.restore();
  // the air itself, in long soft curls
  ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const p = (time * 0.2 + k / 7) % 1;
    const y = u.bottom - p * h;
    const L = [];
    for (let j = 0; j < 12; j++) L.push([u.x + Math.sin(j * 0.34 + k * 2 + time * 1.2) * u.w * 0.36, y - j * 7]);
    stroke(ctx, L, `rgba(255,246,216,${0.5 * Math.sin(p * Math.PI)})`, 2.4);
  }
  for (let i = 0; i < 26; i++) {
    const p = ((time * (46 + 16 * hash(i))) / h + i / 26) % 1;
    const y = u.bottom - 4 - p * h;
    if (y < cam.y - 14 || y > cam.y + height + 14) continue;
    const a = p * 13 + i * 2.4 + time * 0.8;
    const s = Math.sin(a) > 0 ? 1 : 0.74;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, p * 9, (1 - p) * 6) * (s === 1 ? 1 : 0.7);
    const x = u.x + Math.cos(a) * (u.w / 2 - 5) * (0.5 + 0.5 * Math.min(1, p * 5));
    if (i % 3) at(ctx, fluffPiece(), x, y, 0.4 * Math.sin(time * 1.6 + i), s * 0.9);
    else at(ctx, seedPiece(), x, y, 0.3 * Math.sin(time + i), s * Math.cos(time * 7 + i), s);
    ctx.restore();
  }
}

// ---------- The vines you climb: two green stems twined, oak leaves on them, a bead of sap at every turn ----------
const hitchPiece = () => piece('rg:hitch', [-26, -12, 26, 12], (P) => {
  for (const [L, c] of [[[[-14, 4], [-9, -5], [0, -7], [8, -3], [5, 8]], MOSS[3]], [[[14, 4], [9, -5], [0, -5], [-7, 0], [-4, 9]], MOSS[2]]]) {
    P.stroke(cr(L, false, 8), '#1e3a26', 6.6);
    P.stroke(cr(L, false, 8), c, 4.2);
    P.stroke(cr(L.map(([a, b]) => [a - 0.6, b - 1]), false, 8), rgba(MOSS[0], 0.75), 1.1);
  }
  oakLeaf(P, -11, 1, -1.5, 7);
  oakLeaf(P, 11, 1, 1.5, 7);
}, { lw: 0 });
const vineLeaf = () => piece('rg:vineleaf', [-3, -13, 20, 13], (P) => oakLeaf(P, 1, 0, 1.45, 9.4), { lw: 0 });
export function drawVine(ctx, r, cam, time, you) {
  const [x, top, bot] = [r.x - cam.x, r.top - cam.y - 4, r.bottom - cam.y];
  if (x < -40 || x > 700) return;
  // (someone on it: it gives a little round them)
  const on = you?.rope && Math.abs(you.x - r.x) < 14 && you.y > r.top - 10 && you.y < r.bottom + 60 ? you.y - cam.y : null;
  const X = (y) => {
    const u = clamp((y - top) / (bot - top), 0, 1);
    return x + 2.4 * Math.sin(time * 0.75 + r.x + u * 3) * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7 * (on == null ? 1 : 0.5) + (on == null ? 0 : 1.6 * Math.sin(time * 7) * Math.max(0, 1 - Math.abs(y - on) / 70));
  };
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  const L = (ph, lift = 0) => {
    const o = [];
    for (let y = top; y <= bot; y += 4) o.push([X(y) + 3 * Math.sin((y - top) * 0.12 + ph) - lift, y]);
    return o;
  };
  for (const [ph, c] of [[Math.PI, MOSS[3]], [0, '#74b25c']]) {
    stroke(ctx, L(ph), '#1e3a26', 6);
    stroke(ctx, L(ph), c, 3.8);
    stroke(ctx, L(ph, 0.9), rgba(MOSS[0], 0.7), 1.1);
  }
  for (let y = top + 26, k = 0; y < bot - 8; y += 26, k++) {
    if (k % 2) {
      const b = beatAt(time, Math.hypot(r.x - 800, y + cam.y - 300));
      glow(ctx, X(y), y, 11 + 3 * b, '#ffc45a', 0.4 + 0.45 * b);
      at(ctx, dropPiece(), X(y), y, 0, 0.95);
      continue;
    }
    const s = k % 4 ? 1 : -1;
    ctx.save();
    ctx.translate(X(y) + s * 3, y);
    ctx.scale(s, 1);
    at(ctx, vineLeaf(), 0, 0, -0.1 + 0.13 * Math.sin(time * 1.3 + k + r.x));
    ctx.restore();
  }
  at(ctx, hitchPiece(), x, r.top - cam.y);
  ctx.restore();
}

// ---------- The sap over the floor, in front of everyone: `level` px deep; `warn` 0..1 while it's on its way ----------
export function drawSapRise(ctx, cam, width, gy, level, warn, time) {
  const Y = (x) => gy - level + 1.8 * Math.sin(time * 1.9 + (x + cam.x) * 0.034) + 1.1 * Math.sin(time * 2.7 - (x + cam.x) * 0.071);
  const top = [];
  for (let x = -10; x <= width + 10; x += 8) top.push([x, Y(x)]);
  ctx.save();
  glow(ctx, width / 2, gy, width * 0.75, '#ffb03c', 0.22 + 0.1 * Math.sin(time * 4) * warn, 70);
  const g = ctx.createLinearGradient(0, gy - level - 2, 0, gy + 16);
  g.addColorStop(0, 'rgba(255,224,132,0.9)');
  g.addColorStop(0.35, 'rgba(255,178,66,0.82)');
  g.addColorStop(1, 'rgba(196,98,24,0.9)');
  ctx.fillStyle = g;
  ctx.fill(poly([...top, [width + 10, gy + 16], [-10, gy + 16]]));
  ctx.lineCap = ctx.lineJoin = 'round';
  stroke(ctx, top, rgba(SAP[4], 0.65), 3.4);
  stroke(ctx, top.map(([x, y]) => [x, y - 0.6]), '#fff6c8', 1.7);
  // long glints going by on it
  if (level > 5) for (let k = 0; k < 8; k++) {
    const x = (((k * 97 + time * 11 - cam.x) % 776) + 776) % 776 - 60;
    stroke(ctx, [0, 1, 2, 3].map((j) => [x + j * 9, Y(x + j * 9) + 5]), 'rgba(255,255,236,0.5)', 1.8);
  }
  // and bubbles, swelling and popping all along it
  const span = width + 80;
  for (let k = 0; k < 16; k++) {
    const q = time * (0.6 + 0.3 * hash(k)) + hash(k + 9);
    const u = q % 1;
    const x = ((((hash(k * 7 + Math.floor(q) * 3) * span - cam.x) % span) + span) % span) - 40;
    const s = (1.6 + 3.6 * Math.min(1, u / 0.8)) * (0.8 + 0.5 * hash(k + 4));
    if (u < 0.86) {
      ctx.fillStyle = 'rgba(255,230,150,0.9)';
      ctx.strokeStyle = rgba(SAP[4], 0.75);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, Y(x) + 1, s, Math.PI, TAU);
      ctx.fill();
      ctx.stroke();
      glow(ctx, x - s * 0.3, Y(x) + 1 - s * 0.55, 1.7, '#ffffff', 0.95);
    } else for (let j = 0; j < 3; j++) glow(ctx, x + (j - 1) * (u - 0.86) * 70, Y(x) - 10 * Math.sin(((u - 0.86) / 0.14) * Math.PI * 0.7) - 2, 2.4, SAP[1], (1 - u) * 7);
  }
  ctx.restore();
}

// ---------- An acorn key, waiting: gold, on its magpie's blue ribbon ----------
const goldKey = () => piece('rg:key', [-17, -24, 17, 26], (P) => {
  for (const s of [-1, 1]) {
    P.add(poly(cr([[0, -13], [s * 8, -20], [s * 14, -17], [s * 12, -10], [s * 4, -11]], true, 5)), lin(0, -20, 0, -9, [[0, '#a8ccff'], [1, '#4f78d0']]), true, { lw: 1.5, lc: '#2c3f86' });
    P.add(poly(cr([[0, -12], [s * 4, -8], [s * 9, 1], [s * 5, 1.4], [s * 1, -7]], true, 4)), '#5f88dc', true, { lw: 1.4, lc: '#2c3f86' });
  }
  P.add(poly(cr([[-2.2, 4], [2.2, 4], [2.2, 20], [0, 22], [-2.2, 20]], true, 3)), lin(-3, 0, 3, 0, [[0, '#fff0a8'], [1, '#d8922c']]), true, { lw: 1.5 });
  for (const y of [13, 17.6]) P.add(poly(cr([[1.6, y - 1.4], [7, y - 1.6], [7.4, y + 1.4], [1.6, y + 1.4]], true, 3)), '#f0b43e', true, { lw: 1.4 });
  acorn(P, 0, -13, 1.16, 0, true);
}, { out: '#8e5212', lw: 1.5 });
export function drawAcornKey(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const b = Math.sin(time * 2.6);
  const by = -34 + b * 3;
  ctx.fillStyle = `rgba(40,16,10,${0.3 - 0.05 * b})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12 - b, 2.8, 0, 0, TAU);
  ctx.fill();
  glow(ctx, 0, by, 40, '#ffd878', 0.6 + 0.12 * Math.sin(time * 4));
  for (let k = 0; k < 5; k++) {
    const a = time * 1.1 + (k / 5) * TAU;
    glow(ctx, Math.cos(a) * 21, by + Math.sin(a) * 15, 3.4, '#fffbe0', 0.5 + 0.5 * Math.sin(time * 5 + k * 2));
  }
  at(ctx, goldKey(), 0, by, 0.12 * Math.sin(time * 1.7), 0.92);
  ctx.restore();
}

// ---------- Sparks of amber going up in the warm air ----------
export function drawMotes(ctx, cam, width, height, time) {
  for (let k = 0; k < 46; k++) {
    const v = 7 + 10 * hash(k * 3);
    const x = hash(k) * SIZE.w + 22 * Math.sin(time * 0.3 + k * 2);
    const y = GROUND - ((time * v + hash(k + 60) * GROUND) % GROUND);
    if (x < cam.x - 10 || x > cam.x + width + 10 || y < cam.y - 10 || y > cam.y + height + 10) continue;
    glow(ctx, x, y, 3 + 2.4 * hash(k + 7), '#ffe0a0', (0.4 + 0.4 * Math.sin(time * 1.7 + k * 3)) * smoothU(clamp((GROUND - y) / 60, 0, 1)));
  }
}
