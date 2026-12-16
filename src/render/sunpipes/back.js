// The far view of the Crystal Cave: the hill is hollow a long way back, and the light gets in everywhere. Hall opens behind
// hall, each paler than the last, with crystals as big as houses standing about in them, and one of his pipes going off
// through the lot with the sun in it. With the lights out it's another place: every edge shines, and right at the back a
// sleeper drawn in glow-worm light, curled round the whole cave, breathes in and out.
import { drawPiece } from '../bossart/kit.js';
import { dot, line, star } from '../livekit.js';
import { TAU, piece, poly, cr, lin, rad, rgba, mixHex, clamp, hash, rect, crystal, worn, glow, mod, ease, pick, LIGHT, NEON, NONE } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
export const WIDE = 900; // how far along each layer before it comes round again
const tall = (f) => Math.ceil(360 * (1 + 4 * f)) + 4;

export const deep = (w) => piece(`cave:far:deep:${w}`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#a8dcdc'], [0.4, '#92cbdc'], [0.74, '#8cb0de'], [1, '#989edc']]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.56, 96, w * 0.46, [[0, rgba('#fff6d0', 0.94)], [0.42, rgba('#e4f6dc', 0.46)], [1, rgba('#b0e0dc', 0)]]));
  P.detail(rect(0, 0, w, 360), rad(w * 0.12, 310, w * 0.36, [[0, rgba('#f4b8cc', 0.5)], [1, rgba('#f4b8cc', 0)]]));
}, NONE);

const turns = (t, draw) => { for (const d of [-WIDE, 0, WIDE]) if (t.x + d > -700 && t.x + d < WIDE + 700) draw(t.x + d); };
const hazed = (k, c, u) => LIGHT[k].map((v) => mixHex(v, c, u));
// One wall of a hall, pillars and all: rock with wide openings in it, flat underfoot, the pillars spreading where they meet
// the roof and the floor. `cols`: each pillar's [x, half its waist]. Gives back the edge of every opening, all the way round.
const hall = (cols, H, roof, floor, seed) => cols.map(([c, w], i) => {
  const [e, v] = i + 1 < cols.length ? cols[i + 1] : [cols[0][0] + WIDE, cols[0][1]];
  const roofAt = (x) => roof + 9 * Math.sin((x / WIDE) * TAU * 3 + seed) + 5 * Math.sin((x / WIDE) * TAU * 8 + seed * 2);
  const floorAt = (x) => floor + 5 * Math.sin((x / WIDE) * TAU * 2 + seed) + 3 * Math.sin((x / WIDE) * TAU * 5 + seed);
  // how far a pillar stands out at y: a quarter round into the roof, a longer one into the floor
  const out = (y, k, top, foot) => { const [r, q] = [64 + 50 * hash(k + seed), 46 + 40 * hash(k * 2 + seed)]; const [t, u] = [Math.min(1, (y - top) / (r * 1.5)), Math.min(1, (foot - y) / q)]; return r * (1 - Math.sqrt(Math.max(0, 1 - (1 - t) ** 2))) + q * 1.5 * (1 - Math.sqrt(Math.max(0, 1 - (1 - u) ** 2))) + 5 * Math.sin(y * 0.016 + k * 3); };
  const side = (x, d, k) => { const [top, foot] = [roofAt(x), floorAt(x)]; return Array.from({ length: 61 }, (_, j) => { const u = j / 60; const y = top + (foot - top) * (0.5 - 0.5 * Math.cos(u * Math.PI)); return [x + d * out(y, k, top, foot), y]; }); };
  const [l, r] = [side(c + w, 1, i + 1), side(e - v, -1, i + 5)];
  // (the floor and the roof set off level with the pillars they meet, and only then go their own way)
  const run = ([x0, y0], [x1, y1], at) => { const q = []; for (let x = x0 + 12; x < x1 - 6; x += 12) { const [a, b] = [ease((x - x0) / 90), ease((x1 - x) / 90)]; q.push([x, y0 * (1 - a) + y1 * (1 - b) + at(x) * (a + b - 1)]); } return q; };
  return [...l, ...run(l.at(-1), r.at(-1), floorAt), ...r.slice().reverse(), ...run(l[0], r[0], roofAt).reverse()];
});
const hallPaint = (P, holes, cols, H, [c0, c1], lit, shade, band) => {
  const all = new Path2D();
  all.rect(-240, -60, WIDE + 480, H + 120);
  const edges = holes.flatMap((h) => [-WIDE, 0, WIDE].map((d) => [...h, h[0]].map(([x, y]) => [x + d, y]))).filter((l) => l.some(([x]) => x > -240 && x < WIDE + 240));
  for (const l of edges) all.addPath(poly(l)); // (run the other way round, so they are cut out)
  const b = { clip: all };
  P.detail(all, lin(0, 0, 0, H, [[0, c0], [1, c1]]));
  // each pillar rounds from the light to the shade, a soft seam or two of agate going right through it
  for (const [c, w] of cols) for (const d of [-WIDE, 0, WIDE]) P.detail(rect(c + d - w * 2.6, -60, w * 5.2, H + 120), lin(c + d - w * 2.6, 0, c + d + w * 2.6, 0, [[0, rgba(lit, 0)], [0.36, rgba(lit, 0.4)], [0.56, rgba(shade, 0)], [0.72, rgba(shade, 0.26)], [1, rgba(shade, 0)]]), b);
  for (const [u, k, q, a] of [[0.36, 22, band[0], 0.34], [0.36, 5, '#ffffff', 0.34], [0.78, 30, band[1], 0.3], [0.78, 6, '#ffffff', 0.26]]) P.stroke(Array.from({ length: 121 }, (_, i) => { const x = -60 + i * 8.5; return [x, H * u + (k < 10 ? 18 : 0) + 11 * Math.sin((x / WIDE) * TAU * 2 + u * 9) + 5 * Math.sin((x / WIDE) * TAU * 5 + u * 4)]; }), rgba(q, a), k, b);
  for (const l of edges) { P.stroke(l, rgba(shade, 0.22), 30, { ...b, blur: 10 }); P.stroke(l, rgba(lit, 0.7), 6, { ...b, blur: 2 }); P.stroke(l, rgba(lit, 0.8), 1.5, b); }
};
const FARCOLS = [[236, 30], [760, 42]];
const FARHALL = hall(FARCOLS, tall(F[1]), 34, tall(F[1]) - 62, 1);
// the crystals standing about in the halls: [x, up (1) or down (-1), tall, wide, lean, kind]
const grow = (f, list) => list.map(([x, d, l, w, a, k], i) => ({ x, y: d > 0 ? tall(f) + 8 : -8, l, w, a: (d > 0 ? 0 : Math.PI) + a, k, s: i * 4.1 + w }));
const FAR = grow(F[1], [[432, 1, 190, 48, -0.2, 'aqua'], [496, 1, 290, 66, 0.08, 'ice'], [562, 1, 160, 42, 0.3, 'rose'], [30, 1, 230, 54, -0.12, 'violet'], [84, 1, 150, 38, 0.22, 'ice'], [640, -1, 150, 46, 0.1, 'ice'], [120, -1, 130, 42, -0.14, 'aqua']]);
export const farCrystals = () => piece('cave:far:crystals', [0, 0, WIDE, tall(F[1])], (P) => {
  for (const t of FAR) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, hazed(t.k, '#cfe6ee', t.k === 'ice' ? 0.5 : 0.62), { seed: t.s, line: false }));
  hallPaint(P, FARHALL, FARCOLS, tall(F[1]), ['#a2d0dc', '#92aedc'], '#dcf6f2', '#7890ce', ['#f2c4cc', '#b8acec']);
}, NONE);
export const farGlow = () => piece('cave:far:glow:crystals', [0, 0, WIDE, tall(F[1])], (P) => { for (const t of FAR) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, LIGHT.ice, { seed: t.s, neon: t.k })); }, NONE);

// his pipe, going off into the distance, bending like any other plumbing: a list of points in a layer WIDE long
const bent = (l) => [l[0], ...worn(l, (i) => (i && i < l.length - 1 ? 34 : 0.01), 7).slice(8, -8), l.at(-1)];
const LINES = [['gold', bent([[-20, 176], [330, 176], [330, 372], [650, 372], [650, 176], [WIDE + 20, 176]])]];
const MID = grow(F[2], [[140, 1, 210, 60, -0.16, 'mint'], [204, 1, 130, 46, 0.2, 'ice'], [520, -1, 150, 50, 0.08, 'violet'], [760, 1, 170, 54, 0.14, 'rose'], [704, 1, 96, 38, -0.26, 'ice']]);
const DROPS = [[470, 372], [820, 176]]; // the lamps hanging off it
export const midCrystals = () => piece('cave:far:pipes', [0, 0, WIDE, tall(F[2])], (P) => {
  for (const t of MID) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, hazed(t.k, '#9cc0e0', t.k === 'ice' ? 0.4 : 0.5), { seed: t.s, line: false }));
  for (const [c, l] of LINES) {
    P.stroke(l, '#94b4d2', 12.4); P.stroke(l, '#dceef2', 10); P.stroke(l, mixHex(LIGHT[c][1], '#e4eef0', 0.3), 6); P.stroke(l.map(([x, y]) => [x - 2.6, y - 2.6]), rgba('#ffffff', 0.8), 1.6);
    for (const x of [150, 500, 770]) { const y = x === 500 ? 372 : 176; P.detail(poly(worn([[x - 5, y - 8], [x + 5, y - 8], [x + 5, y + 8], [x - 5, y + 8]], 2.4)), lin(0, y - 8, 0, y + 8, [[0, '#fbf0d0'], [1, '#d8c4a8']])); }
  }
  for (const [x, y] of DROPS) { P.stroke([[x, y + 6], [x, y + 42]], '#a4b8d0', 1.8); P.detail(poly(cr([[x - 5, y + 42], [x - 10, y + 54], [x, y + 66], [x + 10, y + 54], [x + 5, y + 42]], true, 6)), lin(0, y + 42, 0, y + 66, [[0, '#fff0c4'], [1, '#ffe2a4']])); }
}, NONE);
export const midGlow = () => piece('cave:far:glow:pipes', [0, 0, WIDE, tall(F[2])], (P) => { for (const t of MID) turns(t, (x) => crystal(P, x, t.y, t.w, t.l, t.a, LIGHT.ice, { seed: t.s, neon: t.k })); }, NONE);
// the nearest hall, its pillar thick as a tower
const NEARCOLS = [[400, 46]];
const NEARHALL = hall(NEARCOLS, tall(F[3]), 40, tall(F[3]) - 60, 4);
export const nearColumns = () => piece('cave:far:columns', [0, 0, WIDE, tall(F[3])], (P) => { hallPaint(P, NEARHALL, NEARCOLS, tall(F[3]), ['#82b4ce', '#7c92d0'], '#c8ecf0', '#6076bc', ['#e8a8bc', '#a294e0']); }, NONE);
export const nearGlow = () => piece('cave:far:glow:columns', [0, 0, WIDE, tall(F[3])], (P) => { for (const h of NEARHALL) for (const d of [-WIDE, 0]) { const l = [...h, h[0]].map(([x, y]) => [x + d, y]); P.stroke(l, rgba(NEON.ice[2], 0.14), 8); P.stroke(l, rgba(NEON.ice[1], 0.34), 1.4); } }, NONE);

// the sleeper, curled up with its chin on its own tail, its middle at (0, 0): what it's made of, back to front
const CURL = {
  body: cr([[-112, 54], [-136, 14], [-120, -36], [-72, -74], [-6, -86], [54, -70], [96, -34], [110, 16], [70, 52], [-30, 62]], true, 7),
  haunch: cr([[-96, 44], [-92, 2], [-54, -20], [-14, 0], [-8, 40]], false, 7),
  tail: cr([[-124, 30], [-110, 58], [-56, 74], [20, 74], [92, 62], [140, 46], [168, 24], [140, 22], [84, 34], [20, 40], [-52, 40], [-96, 30]], true, 7),
  head: cr([[66, -10], [66, -34], [72, -54], [76, -82], [84, -86], [104, -64], [124, -64], [146, -84], [154, -78], [156, -50], [164, -28], [162, -2], [144, 20], [112, 28], [82, 18]], true, 6),
};
const FUR = [[[-104, -8], [-84, -38], [-52, -56]], [[-26, -66], [8, -70], [38, -60]], [[-30, 52], [10, 56], [56, 52]], [[78, 50], [110, 42], [136, 32]]].map((l) => cr(l, false, 6));
const FACE = [cr([[92, -18], [100, -11], [109, -17]], false, 5), cr([[126, -19], [135, -13], [143, -21]], false, 5), cr([[114, -4], [118, -1], [122, -4]], false, 4)];
// (every worm of it: where along which line, and how big; nowhere regular)
const WORMS = Object.values(CURL).flatMap((l, n) => Array.from({ length: n === 1 ? 3 : 8 }, (_, i) => { const q = l[Math.floor(((i + 0.8 * hash(n * 9 + i)) / (n === 1 ? 3 : 8)) * (l.length - 1))]; return [q[0] + 5 * (hash(i * 3 + n) - 0.5), q[1] + 5 * (hash(i * 5 + n) - 0.5), 1.2 + 1.5 * hash(i * 7 + n)]; })).filter(([x, y]) => Math.abs(x - 117) > 38 || Math.abs(y + 14) > 26);
// (all one picture, laid over the dark thin enough to see what's standing in front of it)
const asleep = () => piece('cave:far:sleeper', [-150, -96, 180, 84], (P) => {
  for (const [k, y0, y1, c0, c1] of [['body', -86, 62, '#6cacdc', '#4464ac'], ['tail', 22, 74, '#84c4e4', '#5080bc'], ['head', -86, 28, '#90d2ea', '#5890c8']]) {
    const b = poly(CURL[k]); const l = [...CURL[k], CURL[k][0]];
    P.detail(b, lin(0, y0, 0, y1, [[0, c0], [1, c1]]));
    P.stroke(l, rgba('#c4f4ff', 0.5), 12, { clip: b, blur: 5 }); P.stroke(l, '#dcf8ff', 1.6);
    if (k === 'body') P.stroke(CURL.haunch, rgba('#b4ecff', 0.5), 1.8, { clip: b });
  }
  for (const l of FUR) P.stroke(l, rgba('#d8f8ff', 0.4), 3);
}, NONE);
function sleeper(ctx, x, y, time, a) {
  const b = 1 + 0.022 * Math.sin(time * 0.9);
  ctx.save();
  ctx.translate(x, y + 60);
  ctx.scale(1, b);
  ctx.translate(0, -60);
  glow(ctx, 4, -4, 260, '#5cc8ff', 0.4 * a, 170);
  ctx.save(); ctx.globalAlpha *= 0.62 * a; drawPiece(ctx, asleep(), 0, 0); ctx.restore();
  for (const e of FACE) line(ctx, e, rgba('#fff6cc', 0.95 * a), 2);
  for (const [i, [p, q, r]] of WORMS.entries()) { const u = 0.5 + 0.5 * Math.sin(time * (0.8 + 0.5 * hash(i)) + i * 1.9); glow(ctx, p, q, 7 * r, '#c8f6ff', a * (0.4 + 0.6 * u)); dot(ctx, p, q, r * 0.8, r * 0.8, rgba('#fffef0', a * (0.5 + 0.5 * u))); }
  // what it dreams of goes up in bubbles
  for (let k = 0; k < 3; k++) { const u = mod(time * 0.16 + k / 3, 1); dot(ctx, 168 + 18 * Math.sin(u * 5), -26 - 84 * u, 2 + 3 * u, 2 + 3 * u, rgba('#d8fbff', 0.5 * a * Math.sin(u * Math.PI))); }
  ctx.restore();
}

const across = (ctx, pc, cam, f, width) => { for (let x = -mod(cam.x * f, WIDE); x < width; x += WIDE) { ctx.save(); ctx.translate(x, -cam.y * f); drawPiece(ctx, pc, 'fill'); ctx.restore(); } };
// `lit` how light the cave is just here, 0 to 1
export function drawFar(ctx, cam, width, height, time, lit) {
  drawPiece(ctx, deep(Math.ceil(width)), 'fill');
  // the sun moving about up there: broad soft bars of light, wandering slowly down the far wall
  if (lit > 0.02) for (let k = 0; k < 4; k++) {
    const w = 60 + 50 * hash(k * 2.7); const x = mod(k * 230 + time * (9 + 5 * hash(k)) - cam.x * 0.05, width + 420) - 210;
    ctx.save(); ctx.transform(1, 0, -0.42, 1, x + 80, 0);
    const g = ctx.createLinearGradient(-w, 0, w, 0); const q = (0.34 + 0.12 * Math.sin(time * 0.7 + k * 2)) * lit;
    for (const [u, v] of [[0, 0], [0.3, 0.4], [0.5, 1], [0.7, 0.4], [1, 0]]) g.addColorStop(u, rgba('#fffbe2', q * v));
    ctx.fillStyle = g; ctx.fillRect(-w, -10, w * 2, height + 20); ctx.restore();
  }
  across(ctx, farCrystals(), cam, F[1], width);
  // a glint running up one after another
  for (let k = 0; k < FAR.length; k++) {
    const t = FAR[k]; const u = mod(time * 0.16 + k * 0.31, 1) * 2.4;
    if (u > 1) continue;
    const x = mod(t.x - cam.x * F[1] + 100, WIDE) - 100; const [s, c] = [Math.sin(t.a), Math.cos(t.a)]; const p = (v) => [x - 0.14 * t.w * c + s * t.l * v, t.y - cam.y * F[1] - 0.14 * t.w * s - c * t.l * v];
    line(ctx, [p(0.34 + u * 0.42), p(0.4 + u * 0.46)], rgba('#ffffff', 0.85 * lit * Math.sin(u * Math.PI)), t.w * 0.1);
  }
  across(ctx, midCrystals(), cam, F[2], width);
  if (lit > 0.02) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let x = -mod(cam.x * F[2], WIDE); x < width; x += WIDE) {
      for (const [c, l] of LINES) { ctx.beginPath(); l.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a, b - cam.y * F[2])); ctx.setLineDash([]); ctx.strokeStyle = rgba(LIGHT[c][1], 0.7 * lit); ctx.lineWidth = 5.4; ctx.stroke(); ctx.setLineDash([70, 150]); ctx.lineDashOffset = -time * 40; ctx.strokeStyle = rgba('#ffffff', 0.75 * lit); ctx.lineWidth = 3; ctx.stroke(); }
      for (const [a, b] of DROPS) glow(ctx, x + a, b + 56 - cam.y * F[2], 34, '#ffeab0', (0.75 + 0.1 * Math.sin(time * 1.3 + a)) * lit);
    }
    ctx.restore();
  }
  across(ctx, nearColumns(), cam, F[3], width);
  // dust of light coming down between them
  for (let k = 0; k < 5; k++) { const u = mod(time * (0.035 + 0.02 * hash(k)) + hash(k * 2.3), 1); const x = mod(hash(k * 5.3) * width - cam.x * F[3] + 16 * Math.sin(u * 9 + k), width); glow(ctx, x, u * (height + 20) - 10, 8 + 3 * hash(k), '#fffbe4', 0.6 * lit * Math.min(1, u * 6, (1 - u) * 6)); }
}
// the same with the lights out: laid over the dark
export function drawFarDark(ctx, cam, width, height, time, a) {
  if (a < 0.01) return;
  sleeper(ctx, width * 0.5 + (width * 0.5 - cam.x * 0.06) * 0.22, 166 - cam.y * 0.02, time, a);
  ctx.save(); ctx.globalAlpha *= a * (0.34 + 0.05 * Math.sin(time * 1.1)); across(ctx, farGlow(), cam, F[1], width); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a * (0.5 + 0.07 * Math.sin(time * 0.8 + 2)); across(ctx, midGlow(), cam, F[2], width); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a * (0.8 + 0.1 * Math.sin(time * 1.3 + 4)); across(ctx, nearGlow(), cam, F[3], width); ctx.restore();
  for (let k = 0; k < 12; k++) { const x = mod(hash(k * 3.7) * width - cam.x * 0.2, width); const y = mod(hash(k * 6.1) * height - cam.y * 0.2 - time * 4 * (0.5 + hash(k)), height); const q = 0.5 + 0.5 * Math.sin(time * (1 + hash(k)) + k * 3); star(ctx, x, y, 2.4 + 2.4 * q, a * q, k % 3 ? '190,248,255' : '255,214,244'); }
}
export const farPieces = () => [deep(640), farCrystals(), midCrystals(), nearColumns(), farGlow(), midGlow(), nearGlow()];
export { clamp, ease, NEON };
