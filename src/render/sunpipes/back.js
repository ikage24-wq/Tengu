// The far view of the Crystal Cave: the hill is hollow a long way back. Great crystals lean across each other in the haze,
// his pipes go on and on, and lamps he's forgotten about blink at the end of them. With the lights out it's another place:
// every edge shines, and right at the back a sleeper made of glow-worms, curled round the whole cave, breathes in and out.
import { drawPiece } from '../bossart/kit.js';
import { dot, line, star } from '../livekit.js';
import { piece, poly, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, crystal, cluster, glow, mod, ease, pick, LIGHT, NEON, NONE, BRASS } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
export const WIDE = 900; // how far along each layer before it comes round again
const tall = (f) => Math.ceil(360 * (1 + 4 * f)) + 4;

// the far wall of the hollow: daylight lying in the haze under the crack, and crystals standing in it like a town a long way
// off, nothing of them but their lit sides
export const deep = (w) => piece(`cave:far:deep:${w}`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#7cc4cc'], [0.4, '#62acc4'], [0.75, '#5690b8'], [1, '#5c7cac']]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.56, 96, w * 0.5, [[0, rgba('#f6f6d2', 0.78)], [0.4, rgba('#cfe8cc', 0.44)], [1, rgba('#8cccc8', 0)]]));
  for (const [n, y0, hi, c, a, seed] of [[17, 372, 190, '#8cc8d0', 0.5, 3], [13, 372, 150, '#74b0c8', 0.6, 19]]) for (let k = 0; k < n; k++) {
    const x = (w / n) * (k + 0.5 + 0.6 * (hash(seed + k) - 0.5)); const h = hi * (0.45 + 0.7 * hash(seed + k * 2.3)) * (0.7 + 0.5 * Math.abs(Math.sin(k * 0.8 + seed))); const r = 15 + 13 * hash(seed + k * 1.7); const t = 16 * (hash(seed + k * 3.1) - 0.5) + (x / w - 0.5) * 50;
    const top = y0 - h; const g = (q, b) => lin(0, top, 0, y0, [[0, rgba(q, a * b)], [1, rgba(q, 0)]]);
    P.detail(poly([[x - r, y0], [x + t - r * 0.9, top + r], [x + t, top], [x + t + r * 0.1, top + r * 1.1], [x + r * 0.1, y0]]), g(mixHex(c, '#ffffff', 0.4), 1));
    P.detail(poly([[x + r * 0.1, y0], [x + t + r * 0.1, top + r * 1.1], [x + t, top], [x + t + r * 0.9, top + r * 0.8], [x + r, y0]]), g(c, 1));
  }
  P.detail(rect(0, 0, w, 360), rad(w * 0.12, 330, w * 0.34, [[0, rgba('#ffd8ac', 0.34)], [1, rgba('#ffd8ac', 0)]]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.9, 300, w * 0.3, [[0, rgba('#d4c0ee', 0.34)], [1, rgba('#d4c0ee', 0)]]));
}, NONE);

// the crystals of a layer, in fans: some stand on the bottom of it, some hang from the top, and between them there's air.
// [x, up (1) or down (-1), tallest, how wide, how many, kind]; each also drawn a whole turn either side, so it joins up
const fan = (f, seed, list) => list.flatMap(([x, d, h, w, n, kind], j) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) - 0.5 : 0; const s = seed + j * 7 + i; const lead = 0.4 * (hash(seed + j * 3.3) - 0.5); const q = Math.abs(u - lead); return { x: x + u * w * n * 0.62, y: d > 0 ? tall(f) + 14 : -14, l: h * Math.max(0.3, 1 - 1.5 * q ** 0.9), w: w * (1.3 - 0.9 * q) * (0.8 + 0.3 * hash(s * 1.7)), a: (d > 0 ? 0 : Math.PI) + d * ((u - lead) * 0.86), k: q < 0.22 ? kind : 'ice', s, z: q }; }).sort((p, q) => q.z - p.z));
const FAR = fan(F[1], 3, [[150, 1, 300, 46, 5, 'violet'], [400, -1, 170, 36, 4, 'aqua'], [640, 1, 210, 40, 5, 'rose'], [850, -1, 230, 40, 4, 'ice']]);
const MID = fan(F[2], 21, [[70, -1, 190, 48, 4, 'ice'], [330, 1, 290, 58, 5, 'mint'], [770, 1, 200, 50, 4, 'violet']]);
const turns = (t, draw) => { for (const d of [-WIDE, 0, WIDE]) if (t.x + d > -600 && t.x + d < WIDE + 600) draw(t.x + d); };
const hazed = (k, c, u) => LIGHT[k].map((v, i) => mixHex(v, c, Math.min(0.94, u + (i > 2 ? 0.16 : 0))));
// haze lying at the foot of a layer, and under its roof: its crystals come up out of it
const haze = (P, f, c, a) => { const H = tall(f); P.detail(rect(0, H * 0.5, WIDE, H * 0.5 + 4), lin(0, H * 0.5, 0, H, [[0, rgba(c, 0)], [1, rgba(c, a)]])); P.detail(rect(0, 0, WIDE, H * 0.26), lin(0, 0, 0, H * 0.26, [[0, rgba(c, a * 0.7)], [1, rgba(c, 0)]])); };
export const farCrystals = () => piece('cave:far:crystals', [0, 0, WIDE, tall(F[1])], (P) => { for (const t of FAR) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, hazed(t.k, '#6cb0c6', 0.62), { seed: t.s, line: false })); haze(P, F[1], '#6c9cc0', 0.6); }, NONE);
export const farGlow = () => piece('cave:far:glow:crystals', [0, 0, WIDE, tall(F[1])], (P) => { for (const t of FAR) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, LIGHT.ice, { seed: t.s, neon: t.k })); }, NONE);

// more of his pipes, slung from pillar to pillar and sagging a bit in the middle the way glass does that nobody has looked
// at for years; a lamp hangs at the bottom of every sag. [colour, its height, how deep it sags, how many to a turn]
const SLUNG = [['gold', 150, 44, 2, 0.08], ['aqua', 428, 52, 2, 0.34]];
const PILLARS = [[150, 78], [600, 96]];
const slungAt = ([, y, d, n, o], x) => { const u = mod(x / (WIDE / n) + o, 1); return y + d * 4 * u * (1 - u); };
const slung = (q, x0, x1, step = 12) => { const l = []; for (let x = x0; x <= x1; x += step) l.push([x, slungAt(q, x)]); return l; };
const lows = ([, y, d, n, o]) => Array.from({ length: n }, (_, k) => [mod((k + 0.5 - o) * (WIDE / n), WIDE), y + d]);
const hooks = ([, y, , n, o]) => Array.from({ length: n }, (_, k) => [mod((k - o) * (WIDE / n), WIDE), y]);
export const midCrystals = () => piece('cave:far:pipes', [0, 0, WIDE, tall(F[2])], (P) => {
  for (const t of MID) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, hazed(t.k, '#5a9cbe', 0.5), { seed: t.s, line: false }));
  haze(P, F[2], '#5c8cb8', 0.62);
  for (const q of SLUNG) {
    const l = slung(q, -24, WIDE + 24);
    P.stroke(l, '#86bccb', 7.6); P.stroke(l, mixHex(LIGHT[q[0]][2], '#8cc4cc', 0.34), 5); P.stroke(l, mixHex(LIGHT[q[0]][1], '#c4e4dc', 0.3), 2.4); P.stroke(l.map(([x, y]) => [x, y - 2.5]), rgba('#f8fffc', 0.7), 1.1);
    for (const [a, b] of hooks(q)) for (const x of [a - WIDE, a, a + WIDE]) { P.detail(rect(x - 0.8, b - 74, 1.6, 74), lin(0, b - 74, 0, b, [[0, rgba('#7cb0bc', 0)], [1, '#7cb0bc']])); P.detail(poly([[x - 6, b - 5], [x + 6, b - 5], [x + 5, b + 6], [x - 5, b + 6]]), mixHex(BRASS[2], '#6ca4b8', 0.44)); P.detail(rect(x - 5, b - 4, 10, 2), rgba('#fff6d0', 0.5)); }
    for (const [a, b] of lows(q)) { P.stroke([[a, b + 3], [a, b + 17]], mixHex(BRASS[3], '#5c94b4', 0.5), 1.4); P.detail(poly(cr([[a - 3, b + 16], [a - 6, b + 23], [a, b + 31], [a + 6, b + 23], [a + 3, b + 16]], true, 5)), mixHex(LIGHT[q[0]][1], '#ffffff', 0.3)); }
  }
}, NONE);
export const midGlow = () => piece('cave:far:glow:pipes', [0, 0, WIDE, tall(F[2])], (P) => { for (const t of MID) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, LIGHT.ice, { seed: t.s, neon: t.k })); }, NONE);
// the nearest: pillars where a drip from the roof and the heap under it met in the middle a very long time ago, soft as
// candle wax, the light down one side of them
const pillarW = (w, y, c, H) => { const u = y / H; return w * (0.4 + 2.1 * Math.abs(u - 0.54) ** 1.9) + 5 * Math.sin(y * 0.023 + c) + 3 * Math.sin(y * 0.061 + c * 2); };
const nearPaint = (neon) => (P) => {
  const H = tall(F[3]);
  for (const [c, w] of PILLARS) turns({ x: c }, (x) => {
    const ys = Array.from({ length: 120 }, (_, i) => -30 + (i * (H + 60)) / 119);
    const lean = (y) => 13 * Math.sin(y * 0.0056 + c);
    const at2 = (y, u) => x + lean(y) + u * pillarW(w, y, c, H);
    const side = (u) => ys.map((y) => [at2(y, u), y]);
    const foot = H - 24;
    for (const q of [-1, 1]) cluster(P, at2(foot, q * 0.86), H + 6, 24, 92 + 40 * hash(c + q), q * 0.26, { seed: c + q, n: 5, fam: q > 0 ? ['aqua', 'ice'] : ['ice', 'violet'], neon, lw: 1, line: false });
    if (!neon) P.detail(rect(x - 130, H - 170, 260, 176), lin(0, H - 170, 0, H, [[0, rgba('#5c90bc', 0)], [0.4, rgba('#5c90bc', 0.44)], [1, rgba('#5c84b4', 0.66)]]), { comp: 'source-atop' });
    if (neon) { for (const u of [-1, 1]) P.stroke(side(u), rgba(NEON.ice[1], 0.3), 1.5); return; }
    const band = (u0, u1) => poly([...side(u0), ...side(u1).reverse()]);
    const b = band(-1, 1);
    P.detail(b, lin(x - w, 0, x + w, 0, [[0, '#8ccad6'], [0.34, '#6aaccb'], [0.7, '#5890bc'], [1, '#5282b4']]));
    // the folds it ran down in
    for (const [u, k, col, a] of [[-0.62, 0.12, '#c2e8e6', 0.5], [-0.3, 0.08, '#a4d8e0', 0.42], [0.02, 0.1, '#4c84b0', 0.3], [0.3, 0.08, '#8cc4d8', 0.26], [0.56, 0.14, '#44749f', 0.3]]) P.detail(poly([...ys.map((y) => [at2(y, u + 0.06 * Math.sin(y * 0.017 + u * 9)), y]), ...ys.slice().reverse().map((y) => [at2(y, u + 0.06 * Math.sin(y * 0.017 + u * 9) + k * (0.6 + 0.5 * Math.sin(y * 0.02 + u * 5))), y])]), rgba(col, a), { clip: b });
    // where a ring of it stopped, one over another
    for (let k = 0; k < 5; k++) { const y = H * (0.14 + 0.18 * k + 0.06 * hash(c + k)); const l = Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return [at2(y, u), y + 12 * (1 - u * u)]; }); P.detail(poly([...l, ...l.slice().reverse().map(([a, q]) => [a, q + 34])]), lin(0, y, 0, y + 44, [[0, rgba('#3f74a4', 0.22)], [1, rgba('#3f74a4', 0)]]), { clip: b }); P.detail(poly([...l, ...l.slice().reverse().map(([a, q]) => [a, q - 16])]), lin(0, y - 14, 0, y + 12, [[0, rgba('#d8f2ea', 0)], [1, rgba('#d8f2ea', 0.26)]]), { clip: b }); }
    P.stroke(side(-0.985), rgba('#e2f8f0', 0.6), 1.6, { clip: b });
    P.detail(b, lin(0, H * 0.6, 0, H, [[0, rgba('#5c84b4', 0)], [1, rgba('#5c84b4', 0.6)]]));
  });
};
export const nearColumns = () => piece('cave:far:columns', [0, 0, WIDE, tall(F[3])], nearPaint(false), NONE);
export const nearGlow = () => piece('cave:far:glow:columns', [0, 0, WIDE, tall(F[3])], nearPaint(true), NONE);

// the sleeper: drawn in the light of glow-worms, its middle at (0, 0)
const SLEEPER = [
  cr([[-130, 36], [-142, -4], [-119, -54], [-62, -89], [4, -95], [60, -79], [97, -46]], false, 8), // its back
  cr([[97, -46], [95, -74], [101, -87], [110, -76], [117, -61], [126, -63], [135, -57]], false, 5), // an ear, and the top of its head
  cr([[135, -57], [145, -72], [154, -82], [158, -66], [155, -38]], false, 5), // the other
  cr([[155, -38], [168, -13], [161, 13], [137, 27], [109, 25], [89, 8], [85, -15]], false, 7), // a cheek, a chin
  cr([[-130, 36], [-106, 62], [-38, 75], [44, 74], [112, 65], [154, 48], [172, 30], [160, 20], [138, 33], [104, 44], [58, 50]], false, 8), // its tail, right round to its nose
  cr([[-44, 62], [-90, 40], [-96, -2], [-62, -32], [-20, -24], [4, 8], [2, 34]], false, 7), // a haunch
  cr([[40, 46], [56, 36], [78, 36], [92, 46]], false, 5), // a paw, tucked in
];
// the fur along it, a few strokes
const FUR = [[-112, -22, 0.9], [-88, -50, 0.6], [-52, -66, 0.3], [-12, -74, 0.1], [28, -68, -0.2], [58, -52, -0.5], [20, -36, -0.1], [52, -20, -0.5], [-70, 8, 1], [-44, -8, 0.4], [-20, 14, -0.1], [36, 8, -0.3], [-60, 58, 0.3], [0, 62, 0], [64, 60, -0.15], [-118, 14, 1.2]].map(([x, y, a], i) => Array.from({ length: 4 }, (_, k) => [x + Math.cos(a) * k * 5, y + Math.sin(a) * k * 5 + 1.2 * Math.sin(k + i)]));
const EYES = [cr([[105, -14], [112, -8], [121, -13]], false, 4), cr([[133, -15], [141, -9], [149, -16]], false, 4)];
function sleeper(ctx, x, y, time, a) {
  const b = 1 + 0.022 * Math.sin(time * 0.9);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, b);
  glow(ctx, 0, 0, 230, '#5cc8ff', 0.3 * a, 140);
  glow(ctx, 124, -14, 70, '#8ce0ff', 0.34 * a); glow(ctx, -50, 6, 90, '#5cc8ff', 0.24 * a);
  // its outline, drawn in their light: a soft wide stroke, a fine bright one, and here and there a worm you can make out
  for (const [k, l] of SLEEPER.entries()) { const m = k < 5 ? 1 : 0.66; line(ctx, l, rgba('#5cc8ff', 0.2 * a * m), 7); line(ctx, l, rgba('#8ce0ff', 0.34 * a * m), 3.4); line(ctx, l, rgba('#d8fbff', 0.8 * a * m), 1.3); }
  for (const [k, l] of SLEEPER.entries()) for (let i = 5; i < l.length; i += 14) { const q = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.9 + l.length); const r = 1.6 + 1.2 * q; dot(ctx, l[i][0], l[i][1], r * 2.4, r * 2.4, rgba('#fff0a8', a * 0.16 * (0.4 + q))); dot(ctx, l[i][0], l[i][1], r, r, rgba(k % 2 ? '#fff6c0' : '#ffffff', a * (0.6 + 0.4 * q))); }
  // (a ripple of light goes along the fur as it breathes)
  for (const [k, l] of FUR.entries()) { const b2 = 0.5 + 0.5 * Math.sin(time * 0.9 - l[0][0] * 0.03); line(ctx, l, rgba(k % 4 ? '#a8ecff' : '#d4c8ff', a * (0.16 + 0.5 * b2)), 1.6); }
  dot(ctx, 128, 2, 2.6, 1.8, rgba('#ffc8dc', a)); for (const [p, q] of [[1, -2], [1, 4]]) { line(ctx, [[142, 5], [160, 5 + q + p], [176, 4 + q * 2.4]], rgba('#d8fbff', 0.5 * a), 0.9); line(ctx, [[112, 6], [96, 7 + q], [82, 8 + q * 2.2]], rgba('#d8fbff', 0.4 * a), 0.9); }
  for (const e of EYES) line(ctx, e, rgba('#fff6c0', a), 2.8);
  // what it dreams of goes up in bubbles
  for (let k = 0; k < 3; k++) { const u = mod(time * 0.16 + k / 3, 1); dot(ctx, 164 + 22 * Math.sin(u * 5), -20 - 90 * u, 2 + 3 * u, 2 + 3 * u, rgba('#d8fbff', 0.6 * a * Math.sin(u * Math.PI))); }
  ctx.restore();
}

const across = (ctx, pc, cam, f, width) => { for (let x = -mod(cam.x * f, WIDE); x < width; x += WIDE) { ctx.save(); ctx.translate(x, -cam.y * f); drawPiece(ctx, pc, 'fill'); ctx.restore(); } };
// `lit` how light the cave is just here, 0 to 1; `pass(x, y)` how much of the sheet of sunlight is on a spot of the screen
// daylight coming down into the hollow through a crack there must be somewhere: three shafts of it, wandering
function shafts(ctx, cam, width, height, time, lit) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const x = width * (0.2 + 0.3 * k) + 46 * Math.sin(time * (0.21 + 0.05 * k) + k * 2.1) - mod(cam.x * 0.03, 60); const a = 0.5 + 0.5 * Math.sin(time * (0.5 + 0.13 * k) + k * 1.7);
    const w = 34 + 16 * k + 10 * Math.sin(time * 0.33 + k); const lean = 70 + 26 * Math.sin(time * 0.17 + k); const g = ctx.createLinearGradient(0, -10, 0, height * 0.94);
    g.addColorStop(0, rgba('#fff0c4', (0.018 + 0.03 * a) * lit)); g.addColorStop(0.5, rgba('#e8f0c8', (0.01 + 0.02 * a) * lit)); g.addColorStop(1, rgba('#d0ecdc', 0)); ctx.fillStyle = g;
    for (const q of [1.5, 1.28, 1.08, 0.88, 0.66, 0.4]) { ctx.beginPath(); ctx.moveTo(x - w * 0.4 * q, -10); ctx.lineTo(x + w * 0.4 * q, -10); ctx.lineTo(x - lean + w * 1.3 * q, height); ctx.lineTo(x - lean - w * 1.3 * q, height); ctx.fill(); }
  }
  ctx.restore();
}
// wet stone: light slides slowly down the pillars' own folds
const FOLDS = [[-0.8, 190, 13, 4.4], [-0.46, 230, 19, 5.6], [-0.14, 210, 15, 4], [0.24, 250, 22, 4.6], [0.62, 220, 17, 3.4]];
function wet(ctx, cam, width, height, time, lit) {
  const H = tall(F[3]); const cy = cam.y * F[3];
  for (const [c, w] of PILLARS) for (let x0 = c - mod(cam.x * F[3], WIDE) - WIDE; x0 < width + 200; x0 += WIDE) {
    if (x0 < -200) continue;
    for (const [i, [u, gap, v, r]] of FOLDS.entries()) for (let k = Math.floor((cy - time * v - 90) / gap); k * gap + time * v < cy + height + 90; k++) {
      const y = k * gap + time * v; const l = 34 + 26 * hash(k * 1.7 + i + c); const a = [0.5, 0.42, 0.34, 0.3, 0.24][i] * lit; const left = []; const right = [];
      for (let j = 0; j <= 10; j++) { const q = y - l + (j / 10) * 2 * l; const x = x0 + 13 * Math.sin(q * 0.0056 + c) + (u + 0.06 * Math.sin(q * 0.017 + u * 9)) * pillarW(w, q, c, H); const t = r * Math.sin(Math.PI * j / 10); left.push([x - t, q - cy]); right.push([x + t, q - cy]); }
      for (const [m, b] of [[1, 0.4], [0.5, 0.7]]) { ctx.beginPath(); for (const [j, p] of left.entries()) { const mid = (p[0] + right[j][0]) / 2; const x = mid + (p[0] - mid) * m; if (j) ctx.lineTo(x, p[1]); else ctx.moveTo(x, p[1]); } for (let j = 10; j >= 0; j--) { const mid = (left[j][0] + right[j][0]) / 2; ctx.lineTo(mid + (right[j][0] - mid) * m, right[j][1]); } ctx.fillStyle = rgba('#dcf8f0', a * b); ctx.fill(); }
    }
  }
}
export function drawFar(ctx, cam, width, height, time, lit, pass = () => 0) {
  drawPiece(ctx, deep(Math.ceil(width)), 'fill');
  // lamps, a long way off, that nobody's looked at for years
  for (let k = 0; k < 7; k++) { const x = mod(hash(k * 3.1) * (width + 60) - cam.x * 0.03, width + 60) - 30; const y = 60 + 230 * hash(k * 4.7) - cam.y * 0.02; const on = Math.sin(time * (0.5 + 0.4 * hash(k)) + k * 2) > -0.75 ? 1 : 0.15; glow(ctx, x, y, 11, '#ffe8a8', 0.6 * on * lit); dot(ctx, x, y, 1.3, 1.3, rgba('#fffbe0', 0.9 * on * lit)); }
  across(ctx, farCrystals(), cam, F[1], width);
  // a glint up each of them when the light gets there, and a slow one of its own now and then
  for (let k = 0; k < FAR.length; k++) {
    const t = FAR[k]; const x = mod(t.x - cam.x * F[1] + 100, WIDE) - 100; const [s, c] = [Math.sin(t.a), Math.cos(t.a)]; const p = (v) => [x + s * t.l * v, t.y - cam.y * F[1] - c * t.l * v];
    const w = pass(...p(0.7)); const u = w > 0.02 ? 1 - w : mod(time * 0.07 + k * 0.31, 1) * 3;
    if (u > 1) continue;
    line(ctx, [p(0.2 + u * 0.6), p(Math.min(0.92, 0.34 + u * 0.6))], rgba('#ffffff', (w > 0.02 ? 0.85 : 0.4) * lit * Math.sin(u * Math.PI)), t.w * 0.1);
  }
  if (lit > 0.02) shafts(ctx, cam, width, height, time, lit);
  across(ctx, midCrystals(), cam, F[2], width);
  if (lit > 0.02) for (const q of SLUNG) {
    // beads of light going along the pipes, and the lamps at the bottom of each sag
    const ox = mod(cam.x * F[2], WIDE); const C = LIGHT[q[0]];
    for (let k = Math.floor((ox - time * 26 - 30) / 132); k * 132 + time * 26 < ox + width + 30; k++) { const x = k * 132 + time * 26; const y = slungAt(q, x) - cam.y * F[2]; if (y < -10 || y > height + 10) continue; const y1 = slungAt(q, x + 13) - cam.y * F[2]; line(ctx, [[x - ox, y], [x - ox + 13, y1]], rgba('#ffffff', 0.85 * lit), 2.6); }
    for (const [a, b] of lows(q)) for (const d of [0, WIDE]) { const x = a + d - ox; const y = b + 24 - cam.y * F[2]; if (x < -40 || x > width + 40 || y < -40 || y > height + 40) continue; const w = pass(x, y); glow(ctx, x, y, 30 + 22 * w, C[1], (0.6 + 0.4 * w) * lit * (0.9 + 0.1 * Math.sin(time * 2 + a))); dot(ctx, x, y - 1, 2.2, 3, rgba('#ffffff', 0.9 * lit)); }
  }
  across(ctx, nearColumns(), cam, F[3], width);
  if (lit > 0.02) wet(ctx, cam, width, height, time, lit);
  // dust of light coming down between them
  for (let k = 0; k < 14; k++) { const u = mod(time * (0.03 + 0.02 * hash(k)) + hash(k * 2.3), 1); const x = mod(hash(k * 5.3) * width - cam.x * F[3] + 16 * Math.sin(u * 9 + k), width); const y = u * (height + 20) - 10; const w = pass(x, y); dot(ctx, x, y, 1.2 + hash(k) + 1.2 * w, 1.2 + hash(k) + 1.2 * w, rgba('#fff8d8', (0.5 + 0.5 * w) * lit * Math.min(1, u * 6, (1 - u) * 6))); }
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
