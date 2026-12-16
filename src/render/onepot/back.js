// The far view of the Tea Terraces: you are inside a cup. The sky is white glaze, crackled all over, with a gold rim at the
// very top of it, and somebody has painted it: clouds, mountains, a willow, a bridge, and two birds that never catch each
// other. At night the glaze goes cobalt and the painting goes white. Nearer than that the hills are really there.
import { drawPiece } from '../bossart/kit.js';
import { phase } from '../phase.js';
import { dot, line, star } from '../livekit.js';
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, COBALT, GOLD, leaf, curl, glow, mod } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const NONE = { out: 'rgba(0,0,0,0)', lw: 0 };
const PEN = [[COBALT[0], COBALT[1], COBALT[2], COBALT[3]], ['#7f9be0', '#c4d4ff', '#f0f5ff', '#ffffff']]; // by day, by night
const st = (P, pts, c, w, o) => P.stroke(cr(pts, false, 8), c, w, o);

export const glaze = (w) => piece(`tea:far:glaze:${w}`, [0, 0, w, 360], (P) => {
  const b = rect(0, 0, w, 360);
  P.detail(b, lin(0, 0, 0, 360, [[0, '#cfe6ea'], [0.4, '#e9f4ee'], [0.75, '#f8f8ea'], [1, '#fdf4dc']]));
  // the crackle: fine lines that fork
  const rand = (k) => hash(k * 1.618 + 4);
  for (let k = 0; k < 34; k++) { let [x, y, a] = [w * rand(k), 360 * rand(k + 50), TAU * rand(k + 90)]; const p = [[x, y]]; for (let n = 0; n < 9; n++) { a += 1.1 * (rand(k * 9 + n) - 0.5); const l = 12 + 16 * rand(k * 5 + n); x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y]); if (n % 3 === 1) { const q = a + (rand(n + k) > 0.5 ? 1.2 : -1.2); P.stroke([[x, y], [x + Math.cos(q) * 22, y + Math.sin(q) * 22], [x + Math.cos(q + 0.4) * 38, y + Math.sin(q + 0.4) * 38]], rgba('#7c9cac', 0.2), 0.7); } } P.stroke(p, rgba('#7c9cac', 0.26), 0.8); }
}, NONE);
export const rim = (w) => piece(`tea:far:rim:${w}`, [0, -90, w, 34], (P) => {
  P.detail(rect(0, -90, w, 92), lin(0, -90, 0, 0, [[0, '#ffffff'], [1, '#eaf4fb']]));
  P.detail(rect(0, -2, w, 10), lin(0, -2, 0, 8, [[0, GOLD[0]], [0.35, GOLD[1]], [0.7, GOLD[2]], [1, GOLD[3]]]));
  P.detail(rect(0, 8, w, 20), lin(0, 8, 0, 28, [[0, rgba('#5c84a0', 0.34)], [1, rgba('#5c84a0', 0)]]));
}, NONE);
// the painting
const CLOUDW = [210, 170, 240];
export const cloud = (k, n) => piece(`tea:far:cloud${k}:${n}`, [-20, -50, CLOUDW[k] + 20, 30], (P) => {
  const c = PEN[n]; const w = CLOUDW[k];
  const u = [[0, 8], [w * 0.16, -6], [w * 0.32, 0], [w * 0.5, -18], [w * 0.7, -4], [w * 0.86, -8], [w, 8]];
  P.detail(poly([...cr(u, false, 8), [w * 0.8, 14], [w * 0.2, 14]]), rgba(c[1], n ? 0.2 : 0.22));
  st(P, u, rgba(c[2], 0.75), 1.8);
  for (const [x, y, r, s] of [[0.2, 2, 9, 1], [0.5, -8, 12, -1], [0.82, 1, 8, 1]]) curl(P, w * x, y, r, { c: rgba(c[2], 0.7), w: 1.5, s });
  for (let m = 0; m < 4; m++) P.stroke([[w * (0.06 + m * 0.1), 12 + m * 4], [w * (0.7 + 0.1 * m), 12 + m * 4]], rgba(c[2], 0.4 - m * 0.07), 1.2);
}, NONE);
const MW = 780;
export const mountains = (n) => piece(`tea:far:mount:${n}`, [-120, -150, MW + 120, 110], (P) => {
  const c = PEN[n];
  for (const [x, h, w, a] of [[90, 62, 120, 0.34], [300, 88, 150, 0.4], [520, 56, 130, 0.32], [690, 78, 120, 0.4], [200, 46, 100, 0.55], [420, 60, 120, 0.6], [610, 42, 110, 0.55]]) {
    const l = [[x - w, 30], [x - w * 0.5, -h * 0.35], [x - w * 0.16, -h * 0.9], [x + w * 0.08, -h], [x + w * 0.36, -h * 0.5], [x + w * 0.62, -h * 0.28], [x + w, 30]];
    const s = poly(cr(l, false, 8));
    P.detail(s, lin(0, -h, 0, 24, [[0, rgba(c[1], a)], [1, rgba(c[0], 0)]]));
    // (each line fades into the mist at its own foot)
    for (let k = 0; k < 2; k++) P.detail(poly(ribbon(l.slice(1, 6).map(([px, py]) => [px, py + k]), (u) => 2.6 * Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, u))), { n: 8 })), rgba(c[2], a * 0.9));
    for (let k = 0; k < 8; k++) { const u = -0.4 + 0.1 * k; const y0 = -h * (0.86 - Math.abs(u) * 1.4); P.stroke(cr([[x + u * w * 0.5, y0], [x + u * w * 0.62, y0 + 14], [x + u * w * 0.66, y0 + 24]], false, 4), rgba(c[2], a * 0.5), 1.4, { clip: s }); }
  }
}, NONE);
const BW = 860;
// the bridge scene: an island with a pagoda on it, a bridge over to a willow
export const SPAN = [[258, 4], [290, -14], [330, -22], [372, -22], [412, -14], [446, 4]];
export const scene = (n) => piece(`tea:far:scene:${n}`, [-10, -170, BW + 10, 70], (P) => {
  const c = PEN[n]; const al = n ? 0.9 : 0.8;
  const isle = (x0, x1, d = 0) => { const l = [[x0, 14 + d], [lerp(x0, x1, 0.15), 4 + d], [lerp(x0, x1, 0.45), 1 + d], [lerp(x0, x1, 0.85), 4 + d], [x1, 14 + d]]; const s = poly([...cr(l, false, 8), ...cr([[x1, 14 + d], [lerp(x0, x1, 0.6), 24 + d], [x0, 14 + d]], false, 6)]); P.detail(s, rgba(c[1], 0.55)); st(P, l, rgba(c[2], al), 2); for (let k = 0; k < 7; k++) P.stroke([[lerp(x0, x1, 0.08 + k * 0.12), 12 + d], [lerp(x0, x1, 0.12 + k * 0.12), 20 + d]], rgba(c[2], 0.45), 1.4, { clip: s }); };
  isle(60, 280); isle(430, 620); isle(690, 800, 6);
  // the pagoda
  for (let k = 0; k < 4; k++) { const [x, y, w] = [150, 2 - k * 25, 34 - k * 5.4]; P.detail(rect(x - w * 0.62, y - 19, w * 1.24, 19), rgba(c[0], n ? 0.28 : 0.9)); P.stroke([[x - w * 0.62, y], [x - w * 0.62, y - 19]], rgba(c[2], al), 1.5); P.stroke([[x + w * 0.62, y], [x + w * 0.62, y - 19]], rgba(c[2], al), 1.5); for (const d of [-0.28, 0.28]) P.detail(rect(x + d * w - 2.4, y - 13, 5, 9), rgba(c[3], al)); P.detail(poly([...cr([[x - w - 9, y - 22], [x - w * 0.5, y - 20], [x, y - 33], [x + w * 0.5, y - 20], [x + w + 9, y - 22]], false, 6), ...cr([[x + w + 4, y - 17.6], [x, y - 17], [x - w - 4, y - 17.6]], false, 5)]), rgba(c[2], al)); }
  P.stroke([[150, -104], [150, -124]], rgba(c[3], al), 2); for (const y of [-110, -115, -120]) P.detail(ell(150, y, 3.6, 1.6), rgba(c[3], al));
  for (const [x, h] of [[212, 34], [232, 26], [84, 28], [744, 30], [762, 22]]) { st(P, [[x, 5], [x + 2, 5 - h]], rgba(c[3], al), 2); for (let m = 0; m < 3; m++) P.detail(ell(x + 2, 5 - h + m * 8, 13 + m * 3, 5), rgba(c[2], 0.75)); }
  // the bridge
  P.detail(poly([...cr(SPAN, false, 8), ...cr(SPAN, false, 8).reverse().map(([x, y]) => [x, y + 6])]), rgba(c[2], al)); for (const x of [298, 352, 406]) P.detail(poly([[x - 4, -12], [x + 4, -12], [x + 6, 26], [x - 6, 26]]), rgba(c[2], 0.7));
  st(P, SPAN.map(([x, y]) => [x, y - 13]), rgba(c[2], al), 1.5); for (const [x, y] of cr(SPAN, false, 3)) P.stroke([[x, y], [x, y - 13]], rgba(c[2], 0.7), 1.2);
  // the willow, leaning out over the water
  P.detail(poly(ribbon([[520, 8], [512, -34], [528, -72], [506, -104]], (u) => lerp(13, 5, u), { n: 8 })), rgba(c[3], al)); st(P, [[522, -62], [552, -86], [574, -92]], rgba(c[3], al), 3.4);
  for (const l of [[[512, -70], [496, -104], [458, -100]], [[508, -96], [504, -116], [520, -116]], [[526, -74], [550, -104], [584, -98], [596, -88]], [[518, -84], [536, -112], [560, -110]]]) P.detail(poly(ribbon(l, (u) => lerp(5, 1.6, u), { n: 8 })), rgba(c[3], al));
  for (let k = 0; k < 17; k++) { const x = 452 + k * 9; const y = -94 - 20 * Math.sin((k / 16) * Math.PI); const l = 46 + 34 * hash(k * 1.7); const s = [[x, y], [x - 3, y + l * 0.5], [x + 2 * Math.sin(k), y + l]]; st(P, s, rgba(c[2], 0.7), 1.2); const q = cr(s, false, 6); for (let m = 1; m < q.length; m += 1) for (const d of [-1, 1]) P.detail(leaf(q[m][0], q[m][1], 6.4, 1.57 + d * 0.6, 0.28), rgba(m % 2 ? c[2] : c[3], 0.75)); }
  for (let k = 0; k < 22; k++) { const x = BW * hash(k * 1.9); const y = 24 + 34 * hash(k * 2.7); P.stroke([[x, y], [x + 18 + 26 * hash(k), y]], rgba(c[2], 0.3), 1.3); }
}, NONE);
// the hills that are really there: steps of tea going up into the mist
const HW = 620;
export const jade = (k) => piece(`tea:far:jade${k}`, [0, -190, HW, 250], (P) => {
  const ridge = (x) => -60 - 52 * Math.sin((x / HW) * TAU + k * 2.4) - 26 * Math.sin((x / HW) * TAU * 2 + k);
  const top = k ? (x) => ridge(x) * 0.8 + 26 : ridge;
  const xs = Array.from({ length: 63 }, (_, i) => i * 10);
  const s = poly([...xs.map((x) => [x, top(x)]), [HW, 260], [0, 260]]);
  P.detail(s, lin(0, -150, 0, 200, k ? [[0, '#a9d3b4'], [0.5, '#8fc0aa'], [1, '#c4dcd0']] : [[0, '#c0dfcc'], [0.5, '#b0d4c8'], [1, '#d4e6dc']]));
  const [hi, lo] = k ? ['#cde8a8', '#6ba890'] : ['#dcefc4', '#94c0b0'];
  for (let m = 0; m < 12; m++) { const y = (x) => top(x) * (1 - m * 0.04) + 12 + m * 17 + 4 * Math.sin((x / HW) * TAU * 3 + m); P.stroke(xs.map((x) => [x, y(x) + 5]), rgba(lo, 0.5 - m * 0.034), 6, { clip: s }); for (let n = 0; n < 48; n++) { const x = (n + 0.5) * (HW / 48); P.detail(ell(x, y(x), 7.2, 4.4), rgba(hi, 0.62 - m * 0.044), { clip: s }); } }
  if (k) for (let n = 0; n < 9; n++) { const x = 20 + (HW - 40) * hash(n * 2.3 + 1); const y = top(x) + 4; for (let m = 0; m < 3; m++) { const h = 34 + 20 * hash(n + m); st(P, [[x + m * 6, y], [x + m * 6 + 2, y - h * 0.6], [x + m * 6 + 8, y - h]], '#6ba088', 2); for (let q = 0; q < 4; q++) P.detail(leaf(x + m * 6 + 4, y - h * (0.5 + q * 0.14), 9, q % 2 ? 0.3 : 2.8, 0.28), '#7cb094'); } }
}, NONE);
export const sunny = (n) => piece(`tea:far:disc:${n}`, [-44, -44, 44, 44], (P) => {
  if (n) { const s = ell(0, 0, 30, 30); P.detail(s, rad(-8, -10, 44, [[0, '#ffffff'], [0.7, '#f2f6ff'], [1, '#c8d6f4']])); P.stroke(Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * TAU) * 26, Math.sin((i / 40) * TAU) * 26]), COBALT[1], 2); P.stroke(Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * TAU) * 13, Math.sin((i / 40) * TAU) * 13]), rgba(COBALT[1], 0.8), 1.2); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; P.detail(leaf(Math.cos(a) * 15, Math.sin(a) * 15, 8, a, 0.3), rgba(COBALT[1], 0.8), { clip: s }); } return; }
  P.detail(ell(0, 0, 25, 25), lin(-20, -20, 20, 20, [[0, '#fff6c0'], [0.5, '#f8d878'], [1, '#eab85c']])); P.stroke(Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * TAU) * 31, Math.sin((i / 40) * TAU) * 31]), '#f0c86c', 1.8); for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; P.stroke([[Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a) * 39, Math.sin(a) * 39]], '#f0c86c', 1.8); }
}, NONE);
export const farPieces = () => [0, 1].flatMap((n) => [cloud(0, n), cloud(1, n), cloud(2, n), mountains(n), scene(n), sunny(n)]).concat([jade(0), jade(1)]);

export const MOON = 0.27;
export const moonAt = (rise) => 62 + rise * 0.028;

export function drawFar(ctx, cam, width, height, time, map, L) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y;
  const W = Math.ceil(width);
  const put = (pc, x, y, s = 1, a = 1) => { if (a < 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (s !== 1) ctx.scale(s, s); drawPiece(ctx, pc, 'fill'); ctx.restore(); };
  // a painted thing, its day paint and its night paint
  const both = (fn, x, y, s = 1) => { put(fn(0), x, y, s, 1 - night); put(fn(1), x, y, s, night); };
  ctx.save(); ctx.scale(1, height / 360); drawPiece(ctx, glaze(W), 'fill'); ctx.restore();
  if (night > 0.01) { const g = ctx.createLinearGradient(0, 0, 0, height); g.addColorStop(0, `rgba(22,34,92,${0.95 * night})`); g.addColorStop(0.6, `rgba(40,66,150,${0.9 * night})`); g.addColorStop(1, `rgba(84,120,196,${0.84 * night})`); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); }
  if (night > 0.02) for (let k = 0; k < 46; k++) { const [x, y] = [mod(k * 83.7, width), 8 + 210 * hash(k * 2.9)]; const a = night * (0.35 + 0.6 * Math.abs(Math.sin(time * 0.7 + k))); if (k % 6 === 0) star(ctx, x, y, 4.4, a); else dot(ctx, x, y, 1, 1, rgba('#ffffff', a)); }
  put(sunny(0), width * 0.72, 84 + rise * 0.03, 1, 1 - night); put(sunny(1), width * MOON, moonAt(rise), 1, night);
  // painted clouds, going round the cup
  const blow = map.live?.wind ? 3 : 1;
  for (let k = 0; k < 5; k++) { const go = phase(map, `tea:cloud${k}`, time, (3 + 2 * hash(k)) * blow); const x = mod(k * 271 + go, width + 320) - 270; both((n) => cloud(k % 3, n), x, [40, 104, 24, 148, 78][k] + rise * 0.02, 0.62 + 0.3 * hash(k * 3 + 1)); }
  // the two birds: round and round, never any nearer
  for (const q of [0, 1]) {
    const a = time * 0.42 + q * 0.62;
    const [x, y] = [width * 0.47 + Math.cos(a) * 118, 108 + rise * 0.03 + Math.sin(a * 2) * 26];
    const [dx, dy] = [-Math.sin(a) * 118, Math.cos(a * 2) * 52];
    const r = Math.atan2(dy, dx); const f = Math.sin(time * 7 + q * 2);
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); if (Math.cos(r) < 0) ctx.scale(1, -1);
    const c = mixHex(COBALT[3], '#ffffff', night);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(13, 0); ctx.quadraticCurveTo(4, -5, -8, -1); ctx.lineTo(-22, -6); ctx.lineTo(-14, 0.5); ctx.lineTo(-22, 6); ctx.lineTo(-7, 2.6); ctx.quadraticCurveTo(4, 4.4, 13, 0); ctx.fill();
    for (const [s, b] of [[1, -2], [0.8, 3]]) { ctx.fillStyle = mixHex(b < 0 ? COBALT[2] : COBALT[3], '#eef4ff', night); ctx.beginPath(); ctx.moveTo(b + 5, -1); ctx.quadraticCurveTo(b + 2, -(16 * f + 5) * s, b - 12, -(20 * f + 2) * s); ctx.quadraticCurveTo(b - 4, -(8 * f) * s, b - 5, 0.5); ctx.fill(); }
    ctx.restore();
  }
  // painted mountains, and a painted boat along the foot of them
  {
    const go = cam.x * F[1]; const y = 206 + rise * 0.045;
    for (let i = Math.floor((go - 120) / MW); i * MW - go < width + 120; i++) both(mountains, i * MW - go, y);
    const bx = mod(time * 5 - go, width + 120) - 60; const by = y + 26 + Math.sin(time * 0.9); const c = (a) => rgba(mixHex(COBALT[2], '#ffffff', night), a);
    ctx.fillStyle = c(0.9); ctx.beginPath(); ctx.moveTo(bx - 17, by - 3); ctx.quadraticCurveTo(bx, by + 9, bx + 19, by - 4); ctx.lineTo(bx + 12, by); ctx.lineTo(bx - 12, by); ctx.fill();
    ctx.fillStyle = c(0.5); ctx.beginPath(); ctx.moveTo(bx + 1, by - 28); ctx.quadraticCurveTo(bx + 15, by - 16, bx + 13, by - 4); ctx.lineTo(bx + 1, by - 3); ctx.fill(); line(ctx, [[bx, by], [bx, by - 29]], c(0.95), 1.6); for (let k = 0; k < 3; k++) line(ctx, [[bx - 34 - k * 9, by + 3 + k * 2], [bx - 18 - k * 5, by + 3 + k * 2]], c(0.5), 1.1);
  }
  // the bridge, with three painted people always on their way across
  {
    const go = cam.x * F[2]; const y = 214 + rise * 0.085; const l = cr(SPAN, false, 8);
    for (let i = Math.floor(go / BW); i * BW - go < width; i++) {
      const x = i * BW - go; both(scene, x, y);
      for (let k = 0; k < 3; k++) { const u = mod(time * 0.028 + k * 0.1 + i * 0.37, 1); const a = Math.min(1, u * 12, (1 - u) * 12); const n = u * (l.length - 1.01); const p = l[Math.floor(n)], q = l[Math.floor(n) + 1]; const [px, py] = [x + lerp(p[0], q[0], n % 1), y + lerp(p[1], q[1], n % 1)]; const c = rgba(mixHex(COBALT[4], '#ffffff', night), 0.95 * a); const s = Math.sin(time * 5 + k * 2); line(ctx, [[px, py - 6], [px + 2.2 * s, py]], c, 1.4); line(ctx, [[px, py - 6], [px - 2.2 * s, py]], c, 1.4); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(px - 1.6, py - 13); ctx.lineTo(px + 1.6, py - 13); ctx.lineTo(px + 3.4, py - 4); ctx.lineTo(px - 3.4, py - 4); ctx.fill(); dot(ctx, px, py - 15, 2, 2.1, c); if (k === 1) line(ctx, [[px + 3, py - 1], [px + 4.6, py - 18]], c, 1.1); else if (k === 2) dot(ctx, px, py - 17, 4, 1.3, c); }
    }
  }
  // the real hills, the mist in them, and the light catching on the tea
  for (const k of [0, 1]) {
    const f = k ? F[3] : F[3] * 0.72; const go = cam.x * f; const y = (k ? 262 : 226) + rise * f * 0.5;
    if (y - 190 < height) for (let i = Math.floor(go / HW); i * HW - go < width; i++) put(jade(k), i * HW - go - 0.5, y, 1.002);
    if (night > 0.01) { /* (the night's shade is laid over everything together, below) */ }
    const go2 = phase(map, `tea:mist${k}`, time, (k ? 6 : -4) * blow);
    for (let n = 0; n < 5; n++) { const r = 160; const x = mod((n * (width + 2 * r)) / 5 + go2, width + 2 * r) - r; glow(ctx, x, y + 34 + 7 * Math.sin(time * 0.3 + n), r, '#f8faec', (0.62 - 0.1 * k) * (1 - 0.75 * night), 46); }
    if (night < 0.6) for (let n = 0; n < 7; n++) { const u = mod(time * 0.35 + hash(n * 3 + k), 1); const x = mod(hash(n * 7 + k) * width * 2 - go, width); star(ctx, x, y - 22 + 64 * hash(n * 5 + Math.floor(time * 0.35 + hash(n * 3 + k))), 4 * Math.sin(u * Math.PI), 0.8 * (1 - night)); }
  }
  if (night > 0.01) { const y = 100 + rise * 0.1; const g = ctx.createLinearGradient(0, y, 0, height); g.addColorStop(0, 'rgba(20,34,90,0)'); g.addColorStop(0.5, `rgba(20,38,92,${0.5 * night})`); g.addColorStop(1, `rgba(18,34,84,${0.62 * night})`); ctx.fillStyle = g; ctx.fillRect(0, y, width, height - y); }
  // and over all of it, when you're high enough up to see it, the rim of the cup
  const ry = -70 + rise * 0.062;
  if (ry > -32) { ctx.save(); ctx.translate(0, ry); drawPiece(ctx, rim(W), 'fill'); if (night > 0.01) { ctx.fillStyle = `rgba(24,36,96,${0.72 * night})`; ctx.fillRect(0, -90, width, 88); ctx.fillStyle = `rgba(24,36,96,${0.35 * night})`; ctx.fillRect(0, -2, width, 12); } ctx.restore(); }
}
