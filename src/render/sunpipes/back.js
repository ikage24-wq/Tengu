// The far view of the Crystal Cave: the hill is hollow a long way back. Great crystals lean across each other in the haze,
// his pipes go on and on, and lamps he's forgotten about blink at the end of them. With the lights out it's another place:
// every edge shines, and right at the back a sleeper made of glow-worms, curled round the whole cave, breathes in and out.
import { drawPiece } from '../bossart/kit.js';
import { dot, line, star } from '../livekit.js';
import { piece, poly, cr, lin, rad, rgba, mixHex, clamp, hash, rect, crystal, cluster, glow, mod, ease, pick, LIGHT, NEON, NONE } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
export const WIDE = 900; // how far along each layer before it comes round again
const tall = (f) => Math.ceil(360 * (1 + 4 * f)) + 4;

export const deep = (w) => piece(`cave:far:deep:${w}`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#5cb4c8'], [0.36, '#4494ba'], [0.72, '#3a70a8'], [1, '#42568f']]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.56, 110, w * 0.42, [[0, rgba('#d6f0d2', 0.62)], [0.5, rgba('#9cd4cc', 0.28)], [1, rgba('#7cc0c4', 0)]]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.14, 300, w * 0.3, [[0, rgba('#ffc890', 0.3)], [1, rgba('#ffc890', 0)]]));
}, NONE);

// the crystals of a layer, in fans: some stand on the bottom of it, some hang from the top, and between them there's air.
// [x, up (1) or down (-1), tallest, how wide, how many, kind]; each also drawn a whole turn either side, so it joins up
const fan = (f, seed, list) => list.flatMap(([x, d, h, w, n, kind], j) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) - 0.5 : 0; const s = seed + j * 7 + i; return { x: x + u * w * n * 0.5, y: d > 0 ? tall(f) + 14 : -14, l: h * (1 - 1.1 * Math.abs(u) + 0.24 * (hash(s) - 0.5)), w: w * (0.7 + 0.5 * hash(s * 1.7)), a: (d > 0 ? 0 : Math.PI) + d * (u * 1.05 + 0.1 * (hash(s * 2.3) - 0.5)), k: i % 3 === 1 ? kind : 'ice', s, z: Math.abs(u) }; }).sort((p, q) => q.z - p.z));
const FAR = fan(F[1], 3, [[110, 1, 250, 40, 5, 'violet'], [330, -1, 190, 34, 5, 'aqua'], [470, 1, 200, 34, 4, 'rose'], [640, -1, 150, 30, 4, 'gold'], [760, 1, 280, 44, 5, 'aqua'], [860, -1, 210, 34, 4, 'violet']]);
const MID = fan(F[2], 21, [[40, -1, 230, 46, 4, 'rose'], [270, 1, 260, 52, 5, 'mint'], [500, -1, 170, 40, 4, 'violet'], [690, 1, 210, 48, 4, 'gold']]);
const turns = (t, draw) => { for (const d of [-WIDE, 0, WIDE]) if (t.x + d > -600 && t.x + d < WIDE + 600) draw(t.x + d); };
const hazed = (k, c, u) => LIGHT[k].map((v) => mixHex(v, c, u));
export const farCrystals = () => piece('cave:far:crystals', [0, 0, WIDE, tall(F[1])], (P) => { for (const t of FAR) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, hazed(t.k, '#5aa0c0', t.k === 'ice' ? 0.6 : 0.66), { seed: t.s, line: false })); }, NONE);
export const farGlow = () => piece('cave:far:glow:crystals', [0, 0, WIDE, tall(F[1])], (P) => { for (const t of FAR) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, LIGHT.ice, { seed: t.s, neon: t.k })); }, NONE);

// his pipes, going off into the dark; each a list of points in a layer WIDE long
const LINES = [['gold', [[-20, 120], [210, 120], [210, 300], [470, 300], [470, 180], [800, 180], [800, 120], [WIDE + 20, 120]]], ['rose', [[90, -10], [90, 420], [330, 420], [330, 620]]], ['aqua', [[620, -10], [620, 360], [780, 360], [780, 620]]], ['mint', [[-20, 500], [180, 500], [180, 460], [560, 460], [560, 500], [WIDE + 20, 500]]]];
export const midCrystals = () => piece('cave:far:pipes', [0, 0, WIDE, tall(F[2])], (P) => {
  for (const t of MID) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, hazed(t.k, '#4480b0', t.k === 'ice' ? 0.44 : 0.5), { seed: t.s, line: false }));
  for (const [c, l] of LINES) {
    const r = cr(l.flatMap((p, i) => (i && i < l.length - 1 ? [p, p, p] : [p])), false, 1);
    P.stroke(r, '#34689c', 10); P.stroke(r, mixHex(LIGHT[c][3], '#4480b0', 0.4), 6.6); P.stroke(r.map(([x, y]) => [x - 1.4, y - 1.4]), rgba('#e4fbff', 0.6), 1.5);
    for (const [x, y] of l.slice(1, -1)) for (const [q, r2] of [['#34689c', 17], ['#8f9a8c', 13], ['#b9bb9c', 7]]) P.stroke([[x - 0.1 - (r2 < 8 ? 1.6 : 0), y - (r2 < 8 ? 1.6 : 0)], [x + 0.1 - (r2 < 8 ? 1.6 : 0), y - (r2 < 8 ? 1.6 : 0)]], q, r2);
  }
}, NONE);
export const midGlow = () => piece('cave:far:glow:pipes', [0, 0, WIDE, tall(F[2])], (P) => { for (const t of MID) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, LIGHT.ice, { seed: t.s, neon: t.k })); }, NONE);
// the nearest: pillars of rock, cut like everything else here, wide at the top and the bottom, crystals in their cracks
const COLS = [[150, 70], [600, 88]];
const colW = (w, y, c) => { const u = y / tall(F[3]); return w * (0.5 + 1.5 * (u - 0.5) ** 2) + 9 * (hash(Math.round(y) + c) - 0.5); };
const nearPaint = (neon) => (P) => {
  const H = tall(F[3]);
  for (const [c, w] of COLS) turns({ x: c }, (x) => {
    const ys = Array.from({ length: 10 }, (_, i) => -30 + (i * (H + 60)) / 9);
    const lean = (y) => 16 * Math.sin(y * 0.006 + c);
    const edge = (s, q = 1) => ys.map((y) => [x + lean(y) + s * q * colW(w, y, c + s), y]);
    for (let k = 1; k < 8; k++) { const y = ys[k] + 30 * hash(c + k); const s = k % 2 ? 1 : -1; cluster(P, x + lean(y) + s * (colW(w, y, c + s) - 9), y, 11, 26 + 22 * hash(k + c), s * (1.1 - 0.5 * hash(k * 3 + c)), { seed: c + k * 3, n: 4, neon, lw: 1 }); }
    const [l, r, m0, m1] = [edge(-1), edge(1), edge(-1, 0.36), edge(1, 0.3)];
    if (neon) { for (const [q, k] of [[l, 0.3], [r, 0.3]]) P.stroke(q, rgba(NEON.ice[1], k), 1.5); return; }
    const b = poly([...l, ...r.slice().reverse()]);
    P.detail(b, lin(0, 0, 0, H, [[0, '#4c92bc'], [1, '#4668a4']]));
    P.detail(poly([...l, ...m0.slice().reverse()]), lin(0, 0, 0, H, [[0, '#74bcd4'], [1, '#5c84bc']]));
    P.detail(poly([...m1, ...r.slice().reverse()]), lin(0, 0, 0, H, [[0, '#3470a0'], [1, '#34508c']]));
    ys.forEach((y, i) => { if (!i) return; P.stroke([l[i], m0[i], m1[i], r[i]], rgba('#244878', 0.28), 1.4, { clip: b }); if (i % 3 === 1) for (const [d, k] of [[8, '#f0d0b4'], [14, '#d88ca0'], [19, '#f4ecd8']]) P.stroke([l[i], m0[i], m1[i], r[i]].map(([a2, b2]) => [a2, b2 + d]), rgba(k, 0.42), 3, { clip: b }); });
    P.stroke(m0, rgba('#d4f4fa', 0.5), 1.4, { clip: b }); P.stroke(l, rgba('#d4f4fa', 0.6), 1.8); P.stroke(m1, rgba('#244878', 0.3), 1.3, { clip: b });
  });
};
export const nearColumns = () => piece('cave:far:columns', [0, 0, WIDE, tall(F[3])], nearPaint(false), NONE);
export const nearGlow = () => piece('cave:far:glow:columns', [0, 0, WIDE, tall(F[3])], nearPaint(true), NONE);

// the sleeper: lines of glow-worms, its middle at (0, 0)
const SLEEPER = [
  cr([[-128, 34], [-138, -6], [-112, -56], [-56, -88], [8, -92], [66, -72], [98, -42]], false, 8), // its back
  cr([[98, -42], [92, -70], [106, -82], [116, -56], [134, -54], [146, -78], [156, -62], [152, -36]], false, 5), // two ears
  cr([[152, -36], [164, -10], [156, 16], [132, 28], [104, 26], [84, 8]], false, 7), // a cheek, a chin
  cr([[-128, 34], [-96, 58], [-30, 66], [50, 62], [112, 52], [138, 42], [128, 30]], false, 8), // its tail, round to its nose
  cr([[60, 40], [78, 50], [98, 40]], false, 5), // a paw
];
const EYES = [cr([[106, -14], [113, -8], [121, -13]], false, 4), cr([[132, -16], [139, -10], [147, -16]], false, 4)];
function sleeper(ctx, x, y, time, a) {
  const b = 1 + 0.022 * Math.sin(time * 0.9);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, b);
  glow(ctx, 0, 0, 230, '#5cc8ff', 0.3 * a, 140);
  ctx.fillStyle = rgba('#7cd8ff', 0.15 * a); ctx.beginPath(); [...SLEEPER[0], ...SLEEPER[1], ...SLEEPER[2].slice(0, 12), [112, 52], [50, 62], [-30, 66], [-96, 58]].forEach(([p, q], i) => ctx[i ? 'lineTo' : 'moveTo'](p, q)); ctx.fill();
  for (const l of SLEEPER) line(ctx, l, rgba('#8ce0ff', 0.34 * a), 1.4);
  for (const l of SLEEPER) for (let i = 0; i < l.length; i += 2) { const q = 0.6 + 0.4 * Math.sin(time * 1.7 + i * 1.9 + l.length); dot(ctx, l[i][0], l[i][1], 2.4 * q + 1, 2.4 * q + 1, rgba(i % 6 ? '#b4f4ff' : '#fff6c0', a * (0.55 + 0.45 * q))); if (i % 8 === 0) line(ctx, [[l[i][0], l[i][1]], [l[i][0] + 2 * Math.sin(time * 0.7 + i), l[i][1] + 9 + 7 * hash(i)]], rgba('#b4f4ff', 0.4 * a), 0.9); }
  for (const e of EYES) line(ctx, e, rgba('#fff6c0', a), 2.8);
  // what it dreams of goes up in bubbles
  for (let k = 0; k < 3; k++) { const u = mod(time * 0.16 + k / 3, 1); dot(ctx, 164 + 22 * Math.sin(u * 5), -20 - 90 * u, 2 + 3 * u, 2 + 3 * u, rgba('#d8fbff', 0.6 * a * Math.sin(u * Math.PI))); }
  ctx.restore();
}

const across = (ctx, pc, cam, f, width) => { for (let x = -mod(cam.x * f, WIDE); x < width; x += WIDE) { ctx.save(); ctx.translate(x, -cam.y * f); drawPiece(ctx, pc, 'fill'); ctx.restore(); } };
// `lit` how light the cave is just here, 0 to 1
export function drawFar(ctx, cam, width, height, time, lit) {
  drawPiece(ctx, deep(Math.ceil(width)), 'fill');
  // lamps, a long way off, that nobody's looked at for years
  for (let k = 0; k < 11; k++) { const x = mod(hash(k * 3.1) * (width + 60) - cam.x * 0.03, width + 60) - 30; const y = 30 + 290 * hash(k * 4.7) - cam.y * 0.02; const on = Math.sin(time * (0.5 + 0.4 * hash(k)) + k * 2) > -0.75 ? 1 : 0.15; glow(ctx, x, y, 13, pick(['#ffe08c', '#ffb4c4', '#b4ffd0', '#ffe08c'], k), 0.75 * on * lit); dot(ctx, x, y, 1.5, 1.5, rgba('#fffbe0', 0.95 * on * lit)); }
  across(ctx, farCrystals(), cam, F[1], width);
  // a glint running up one after another
  for (let k = 0; k < FAR.length; k++) {
    const t = FAR[k]; const u = mod(time * 0.16 + k * 0.31, 1) * 2.4;
    if (u > 1) continue;
    const x = mod(t.x - cam.x * F[1] + 100, WIDE) - 100; const [s, c] = [Math.sin(t.a), Math.cos(t.a)]; const p = (v) => [x + s * t.l * v, t.y - cam.y * F[1] - c * t.l * v];
    line(ctx, [p(u * 0.86), p(Math.min(0.9, u * 0.86 + 0.12))], rgba('#ffffff', 0.8 * lit * Math.sin(u * Math.PI)), t.w * 0.12);
  }
  across(ctx, midCrystals(), cam, F[2], width);
  if (lit > 0.02) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let x = -mod(cam.x * F[2], WIDE); x < width; x += WIDE) for (const [c, l] of LINES) { ctx.beginPath(); l.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a, b - cam.y * F[2])); ctx.setLineDash([]); ctx.strokeStyle = rgba(LIGHT[c][1], 0.5 * lit); ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([22, 40]); ctx.lineDashOffset = -time * 44; ctx.strokeStyle = rgba(LIGHT[c][0], 0.95 * lit); ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
  }
  across(ctx, nearColumns(), cam, F[3], width);
  // dust of light coming down between them
  for (let k = 0; k < 16; k++) { const u = mod(time * (0.035 + 0.02 * hash(k)) + hash(k * 2.3), 1); const x = mod(hash(k * 5.3) * width - cam.x * F[3] + 16 * Math.sin(u * 9 + k), width); dot(ctx, x, u * (height + 20) - 10, 1.4 + hash(k), 1.4 + hash(k), rgba('#fff8d8', 0.7 * lit * Math.min(1, u * 6, (1 - u) * 6))); }
}
// the same with the lights out: laid over the dark
export function drawFarDark(ctx, cam, width, height, time, a) {
  if (a < 0.01) return;
  sleeper(ctx, width * 0.5 + (width * 0.5 - cam.x * 0.06) * 0.22, 172 - cam.y * 0.02, time, a);
  ctx.save(); ctx.globalAlpha *= a * (0.4 + 0.06 * Math.sin(time * 1.1)); across(ctx, farGlow(), cam, F[1], width); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a * (0.62 + 0.08 * Math.sin(time * 0.8 + 2)); across(ctx, midGlow(), cam, F[2], width); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a * (0.86 + 0.1 * Math.sin(time * 1.3 + 4)); across(ctx, nearGlow(), cam, F[3], width); ctx.restore();
  for (let k = 0; k < 26; k++) { const x = mod(hash(k * 3.7) * width - cam.x * 0.2, width); const y = mod(hash(k * 6.1) * height - cam.y * 0.2 - time * 4 * (0.5 + hash(k)), height); const q = 0.5 + 0.5 * Math.sin(time * (1 + hash(k)) + k * 3); star(ctx, x, y, 2.4 + 2.4 * q, a * q, k % 3 ? '190,248,255' : '255,214,244'); }
}
export const farPieces = () => [deep(640), farCrystals(), midCrystals(), nearColumns(), farGlow(), midGlow(), nearGlow()];
export { clamp, ease, NEON };
