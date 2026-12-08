// Frozen Peak's far view (index.js drawPeakBack; layout.js BACK lists it for the checks): the winter sky and four
// painted layers at their own depths, each with life, all drawn new for the Peak:
//   sky   a cold blue sky, deeper as you climb; a pale winter sun in the west; the Sky Garden's floating islands high
//         over the summit, bobbing on their own slow beats, their little waterfalls glinting; a cloud drifting past
//         (stars and a thin moon at night)
//   far   a row of far white peaks, snow glitter twinkling on them; Serpent Springs' steam rising in the far west in
//         slow soft columns
//   mid   snowy hills with pine woods, snow plumes lifting off the hilltops in the wind; the Candy Volcano's pink cone
//         peeping behind them, puffing a sugar-steam ring now and then
//   near  deep snowdrifts and frosted pines right behind the foot, spindrift whipping off the crests
// As you climb, the far country sinks a little below you (each layer by its depth).
import { TAU, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';
import { soft } from '../glade/pieces.js';
import { BACK } from './layout.js';
import { SNOW, ROCK, PINE, GEM } from './pieces.js';

const [, FAR_F, MID_F, NEAR_F] = BACK.map((b) => b.f);
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const pmod = (a, b) => ((a % b) + b) % b;
export function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
// A twinkle: a soft four-point glint (round-tipped, never a spike), its glow behind it.
export function twinkle(ctx, x, y, r, a, c = '#ffffff') {
  if (a <= 0.01 || r <= 0.2) return;
  glow(ctx, x, y, r * 2.4, c, a * 0.5);
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
// A soft puff of snow or steam (from a picture painted once per colour).
const PUFFS = new Map();
function puffOf(c) {
  let cv = PUFFS.get(c);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    gr.addColorStop(0, rgba(c, 0.95));
    gr.addColorStop(0.5, rgba(c, 0.55));
    gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    PUFFS.set(c, cv);
  }
  return cv;
}
export function puff(ctx, x, y, r, a, c = '#ffffff') {
  if (a <= 0.01 || r <= 0.5 || typeof document === 'undefined') return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * Math.min(1, a);
  ctx.drawImage(puffOf(c), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}
// A snowflake: a soft white dot with a breath of cool shade, so it shows on a pale sky and on snow too.
export function flake(ctx, x, y, r, a) {
  if (a <= 0.01 || typeof document === 'undefined') return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * a * 0.7;
  ctx.drawImage(puffOf(SNOW[4]), x - r * 1.9, y - r * 1.5, r * 3.8, r * 3.8);
  ctx.globalAlpha = pa * a;
  const w = puffOf('#ffffff');
  ctx.drawImage(w, x - r * 1.5, y - r * 1.5, r * 3, r * 3);
  ctx.drawImage(w, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}
// A warm mote: a soft gold dot.
export function mote(ctx, x, y, r, a, c = '#ffd890') {
  puff(ctx, x, y, r, a, c);
}

const HORIZON = 700;
const SKY = [
  ['#8a9ad8', '#b8c4ec', '#e6ecfa'],
  ['#5e6cb8', '#93a2dc', '#d4dcf6'],
];
const NIGHT = ['#18204a', '#2e3a74', '#56608e'];
function skyAt(c, k, night) {
  return mixHex(mixHex(SKY[0][k], SKY[1][k], c), NIGHT[k], night * 0.88);
}
const STARS = [];
{
  const r = rng(73);
  for (let i = 0; i < 26; i++) STARS.push({ x: r(), y: r() * 0.55, s: 1 + r() * 1.6, per: 3 + r() * 4, off: r() * 9 });
}

// ---------- the sky's floating islands (the Sky Garden) ----------
const ISLANDS = [[0.62, 0.1, 1], [0.8, 0.2, 0.62], [0.46, 0.22, 0.48]];
function islandPiece() {
  return piece('fp:back:island', [-90, -46, 90, 110], (P) => {
    const rock = curve([[-80, 0], [-60, 14], [-36, 50], [-10, 96], [10, 84], [30, 50], [60, 18], [82, 2], [40, -4], [-40, -4]]);
    P.add(rock, lin(-80, 0, 80, 0, [[0, ROCK[1]], [1, ROCK[3]]]), true, { lw: 1, lc: ROCK[4] });
    P.band(rock, [[-60, 16], [0, 30], [60, 18]], 6, rgba(ROCK[0], 0.4), { clip: rock, blur: 2 });
    const top = curve([[-84, 2], [-70, -12], [-30, -18], [20, -16], [70, -10], [86, 2], [40, 8], [-40, 8]]);
    P.add(top, lin(0, -18, 0, 8, [[0, '#d4f0b4'], [1, '#90cc80']]), true, { lw: 1, lc: '#6aa66a' });
    for (const [x, s] of [[-40, 14], [-18, 18], [30, 12]]) {
      P.add(ell(x, -16 - s * 0.6, s, s * 0.82), lin(0, -16 - s * 1.4, 0, -14, [[0, '#c8ecb0'], [1, '#7cbc78']]), true, { lw: 0.8, lc: '#5e9a66' });
    }
    P.add(soft([[50, -16], [64, -16], [64, -36], [57, -44], [50, -36]], 3), lin(0, -44, 0, -16, [[0, '#fff6f0'], [1, '#f4d8e0']]), true, { lw: 0.8, lc: '#b48aa0' });
  }, { out: ROCK[4], lw: 1 });
}
export const ISLAND_FALLS = [-6, 8];

// ---------- the far peaks ----------
const FAR_SPAN = 2400;
const farY = (x) => 600 - Math.abs(Math.sin((x / FAR_SPAN) * TAU * 3.5 + 0.6)) * 150 - Math.sin((x / FAR_SPAN) * TAU * 9) * 18;
const FAR_GLINTS = [];
{
  const r = rng(19);
  for (let i = 0; i < 14; i++) {
    const x = r() * FAR_SPAN;
    FAR_GLINTS.push([x, farY(x) + 10 + r() * 30]);
  }
}
function farPiece() {
  return piece(`fp:back:far:${FAR_SPAN}`, [-20, 420, FAR_SPAN + 20, 900], (P) => {
    const line = [];
    for (let x = -20; x <= FAR_SPAN + 20; x += 12) line.push([x, farY(x)]);
    const range = poly([...line, [FAR_SPAN + 20, 900], [-20, 900]]);
    P.add(range, lin(0, 440, 0, 760, [[0, '#e4e8f8'], [1, '#b8c0e2']]), false);
    // the snow on top and the shade down each peak's east side
    P.band(range, line.map(([x, y]) => [x, y + 4]), 8, rgba('#ffffff', 0.85), { blur: 2 });
    const r = rng(7);
    for (let x = 40; x < FAR_SPAN; x += 60 + r() * 60) {
      const y = farY(x);
      P.band(range, [[x, y + 6], [x + 20, y + 60], [x + 34, y + 140]], 10, rgba('#9aa4d4', 0.25), { blur: 4 });
    }
    P.detail(poly([[-20, 700], [FAR_SPAN + 20, 700], [FAR_SPAN + 20, 760], [-20, 760]]), lin(0, 700, 0, 760, [[0, rgba('#eef0fa', 0)], [1, rgba('#eef0fa', 0.8)]]));
  }, { out: '#a8b0d8', lw: 1 });
}

// ---------- the middle hills ----------
const MID_TILE = 700;
const midY = (x) => 724 - Math.sin((x * TAU) / (MID_TILE * 2) + 0.4) * 26 - Math.sin((x * TAU * 3) / (MID_TILE * 2)) * 8;
export const VOLCANO = { x: 460, top: 600 };
function midPiece(k) {
  return piece(`fp:back:mid:${k}`, [-10, 560, MID_TILE + 10, 900], (P) => {
    if (k === 1) {
      // the Candy Volcano's pink cone peeping behind the hills
      const { x, top } = VOLCANO;
      const cone = curve([[x - 120, 760], [x - 40, top + 26], [x - 18, top], [x + 18, top], [x + 40, top + 26], [x + 130, 760]]);
      P.add(cone, lin(x - 120, 0, x + 130, 0, [[0, '#ffc4dc'], [1, '#e48cb4']]), true, { lw: 1, lc: '#c46a94' });
      P.add(curve([[x - 22, top + 4], [x, top - 4], [x + 22, top + 4], [x + 30, top + 26], [x + 10, top + 16], [x - 8, top + 30], [x - 30, top + 20]]), '#fff4f8', true, { lw: 0.8, lc: '#d890b0' });
    }
    const line = [];
    for (let x = -10; x <= MID_TILE + 10; x += 10) line.push([x, midY(k * MID_TILE + x)]);
    const hills = poly([...line, [MID_TILE + 10, 900], [-10, 900]]);
    // (outlined along the crest only: never down the strip's own sides, where the next strip lies over it)
    const crest = poly([[-8, 560], [MID_TILE + 8, 560], [MID_TILE + 8, 890], [-8, 890]]);
    P.add(hills, lin(0, 680, 0, 820, [[0, '#f4f6fe'], [1, '#c8d0ee']]), true, { lw: 1, lc: '#a8b2dc', lineClip: crest });
    P.band(hills, line.map(([x, y]) => [x, y + 26]), 14, rgba('#a8b2dc', 0.22), { blur: 5 });
    // pine woods along the hills
    const r = rng(41 + k);
    for (let x = 20 + r() * 40; x < MID_TILE - 10; x += 22 + r() * 46) {
      if (r() < 0.3) continue;
      const y = midY(k * MID_TILE + x) + 14 + r() * 26;
      const s = 9 + r() * 7;
      for (const [dy, w] of [[0, 0.62], [-0.55, 0.48], [-1.05, 0.3]]) P.detail(poly([[x - s * w, y + dy * s], [x, y + dy * s - s * 0.8], [x + s * w, y + dy * s]]), rgba(PINE[3], 0.75));
      P.detail(poly([[x - s * 0.2, y - s * 1.6], [x, y - s * 1.9], [x + s * 0.2, y - s * 1.6]]), rgba('#ffffff', 0.85));
    }
  }, { out: '#a8b2dc', lw: 1 });
}
const midTops = (k) => [0.2, 0.55, 0.85].map((u) => [u * MID_TILE, midY(k * MID_TILE + u * MID_TILE)]);

// ---------- the near drifts ----------
const NEAR_TILE = 800;
const NEAR_BASE = 820;
const nearY = (x) => NEAR_BASE - 40 - Math.sin((x * TAU) / NEAR_TILE + 1) * 30 - Math.sin((x * TAU * 3) / NEAR_TILE) * 10;
function nearPiece() {
  return piece('fp:back:near', [-10, 640, NEAR_TILE + 10, 1000], (P) => {
    const line = [];
    for (let x = -10; x <= NEAR_TILE + 10; x += 10) line.push([x, nearY(x)]);
    const d = poly([...line, [NEAR_TILE + 10, 1000], [-10, 1000]]);
    // (outlined along the crest only: never down the strip's own sides, where the next strip lies over it)
    const crest = poly([[-8, 640], [NEAR_TILE + 8, 640], [NEAR_TILE + 8, 990], [-8, 990]]);
    P.add(d, lin(0, 740, 0, 900, [[0, SNOW[0]], [1, SNOW[3]]]), true, { lw: 1, lc: SNOW[4], lineClip: crest });
    P.band(d, line.map(([x, y]) => [x, y + 5]), 5, rgba('#ffffff', 0.95), { blur: 1.4 });
    P.band(d, line.map(([x, y]) => [x + 30, y + 40]), 12, rgba(SNOW[4], 0.24), { blur: 5 });
    for (const [x, s] of [[120, 1], [520, 0.8], [690, 1.15]]) {
      const y = nearY(x) + 10;
      for (const [dy, w] of [[0, 30], [-24, 24], [-46, 17], [-64, 9]]) {
        const t = curve([[x - w * s, y + dy * s], [x, y + (dy - 34) * s], [x + w * s, y + dy * s], [x, y + (dy + 6) * s]]);
        P.add(t, lin(x - w, 0, x + w, 0, [[0, PINE[2]], [1, PINE[4]]]), true, { lw: 0.9, lc: PINE[4] });
        P.add(curve([[x - w * s * 0.7, y + (dy - 4) * s], [x, y + (dy - 32) * s], [x + w * s * 0.4, y + (dy - 8) * s], [x, y + (dy - 2) * s]]), SNOW[0], true, { lw: 0.7, lc: SNOW[4] });
      }
    }
  }, { out: SNOW[4], lw: 1 });
}
const nearCrests = [0.15, 0.4, 0.66, 0.9].map((u) => [u * NEAR_TILE, nearY(u * NEAR_TILE)]);

export function drawPeakFar(ctx, cam, width, height, time, map, L) {
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const camBottom = Math.max(1, (map.height ?? L.GY + 40) - height);
  const c = Math.max(0, Math.min(1, 1 - cam.y / camBottom));
  const dyOf = (f) => height * (0.5 + c * (0.12 + 0.6 * f)) - HORIZON;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyAt(c, 0, night));
  sky.addColorStop(0.55, skyAt(c, 1, night));
  sky.addColorStop(1, skyAt(c, 2, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (night > 0.2) {
    for (const s of STARS) {
      const u = pmod(time + s.off, s.per) / s.per;
      twinkle(ctx, s.x * width, s.y * height, s.s * (1.4 + Math.sin(u * Math.PI)), (night - 0.2) * 1.25 * (0.4 + 0.6 * Math.sin(u * Math.PI)), '#f4f6ff');
    }
  }
  // the pale winter sun in the west (a thin moon at night)
  {
    const sx = width * 0.16;
    const sy = height * 0.16 + (1 - c) * 18;
    glow(ctx, sx, sy, 160 + Math.sin(time * 0.35) * 8, '#fff6e0', 0.36 * (1 - night));
    ctx.fillStyle = rgba('#fffcf0', 0.92 * (1 - night) + 0.7 * night);
    ctx.beginPath();
    ctx.arc(sx, sy, 20 - night * 6, 0, TAU);
    ctx.fill();
    if (night > 0.05) {
      ctx.fillStyle = skyAt(c, 0, night);
      ctx.beginPath();
      ctx.arc(sx + 6, sy - 3, 13, 0, TAU);
      ctx.fill();
    }
  }
  // the Sky Garden's floating islands, high over the summit, bobbing; their little falls glinting
  ISLANDS.forEach(([u, v, s], i) => {
    const x = width * u - cam.x * 0.02 * s;
    const y = height * v + dyOf(0) * 0.25 + Math.sin(time * (0.4 + i * 0.07) + i * 2) * 4 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * 0.6, s * 0.6);
    both(ctx, islandPiece());
    const [fx, fy] = ISLAND_FALLS;
    ctx.fillStyle = rgba('#eaf6ff', 0.75);
    ctx.fillRect(fx, fy, 3, 60);
    const g = pmod(time * 0.8 + i, 1);
    ctx.fillStyle = rgba('#ffffff', 0.9 * Math.sin(g * Math.PI));
    ctx.fillRect(fx, fy + g * 56, 3, 5);
    ctx.restore();
  });
  // a cloud drifting past
  {
    const x = pmod(time * 6, width + 400) - 200;
    const y = height * 0.3 + dyOf(0) * 0.2;
    for (const [dx, dy, r] of [[-30, 4, 22], [0, -6, 28], [32, 2, 22], [56, 8, 14]]) puff(ctx, x + dx, y + dy, r * 1.3, 0.55 * (1 - night * 0.5), '#ffffff');
  }
  // the far peaks, glitter on them; the springs' steam far in the west
  {
    const dy = dyOf(FAR_F);
    const ox = -cam.x * FAR_F;
    for (const k of [-1, 0, 1]) {
      const bx = pmod(ox, FAR_SPAN) + k * FAR_SPAN;
      if (bx > width || bx + FAR_SPAN < 0) continue;
      ctx.save();
      ctx.translate(bx, dy);
      both(ctx, farPiece());
      FAR_GLINTS.forEach(([gx, gy], i) => {
        const u = pmod(time + i * 1.3, 4.2) / 4.2;
        if (u < 0.22) twinkle(ctx, gx, gy, 3.4 * Math.sin((u / 0.22) * Math.PI), 0.9 * (1 - night * 0.4));
      });
      ctx.restore();
    }
    const sx = 140 + ox * 0.2;
    for (let q = 0; q < 8; q++) {
      const u = pmod(time / 9 + q / 8, 1);
      puff(ctx, sx + Math.sin(u * 4 + q) * 6, dy + 620 - u * 120, 10 + u * 24, 0.5 * Math.sin(u * Math.PI), '#fff4ec');
    }
  }
  // the middle hills, the volcano, snow plumes off the hilltops
  {
    const f = MID_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / MID_TILE) - 1;
    for (let i = first; i < first + width / MID_TILE + 3; i++) {
      const k = pmod(i, 3);
      ctx.save();
      ctx.translate(i * MID_TILE + ox, dy);
      both(ctx, midPiece(k));
      if (k === 1) {
        const per = 8;
        const u = pmod(time, per) / per;
        if (u < 0.6) {
          const v = u / 0.6;
          const e = 1 - (1 - v) * (1 - v);
          ctx.strokeStyle = rgba(GEM[1], 0.8 * Math.sin(v * Math.PI));
          ctx.lineWidth = 3.2 - v * 1.6;
          ctx.beginPath();
          ctx.ellipse(VOLCANO.x, VOLCANO.top - 6 - e * 40, 7 + e * 12, 2.2 + e * 2.4, 0, 0, TAU);
          ctx.stroke();
        }
      }
      midTops(k).forEach(([x, y], j) => {
        const u = pmod(time / 3.4 + j * 0.37 + k * 0.21, 1);
        for (let q = 0; q < 3; q++) puff(ctx, x + u * 60 + q * 8, y - 2 - q * 3 - u * 10, 5 + u * 10, 0.45 * Math.sin(u * Math.PI) * (1 - q * 0.25), '#ffffff');
      });
      ctx.restore();
    }
  }
  // the near drifts and pines, spindrift off the crests
  {
    const f = NEAR_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / NEAR_TILE) - 1;
    for (let i = first; i < first + width / NEAR_TILE + 3; i++) {
      ctx.save();
      ctx.translate(i * NEAR_TILE + ox, dy);
      both(ctx, nearPiece());
      nearCrests.forEach(([x, y], j) => {
        const u = pmod(time / 2.6 + j * 0.29 + i * 0.13, 1);
        for (let q = 0; q < 4; q++) puff(ctx, x + u * 90 + q * 10, y - 3 - q * 2 - Math.sin(u * Math.PI) * 10, 4 + u * 9, 0.55 * Math.sin(u * Math.PI) * (1 - q * 0.2), '#ffffff');
      });
      ctx.restore();
    }
  }
}
