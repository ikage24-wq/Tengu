// The Sky Garden's far view (index.js drawBottleBack; layout.js BACK lists it for the checks): the high sky and four
// painted layers at their own depths, each with life, all drawn new for the Bottle Garden:
//   sky   a high bright blue, deeper and bluer as you climb; the sun up in the east; tiny far islands bobbing; long
//         high wisps drifting; a high cloud sliding across (stars and a round moon at night)
//   far   towering white cloud mountains on the horizon, their tops billowing; Frozen Peak's white tip poking up out of
//         them in the east, snow glitter twinkling on it; other bottle gardens far away, bobbing in the cloud sea
//   mid   fluffy cloud clumps out in the blue, flocks of tiny far albatrosses gliding over them in long slow loops
//   near  little cloudlets drifting right behind the floor at their own speeds, bobbing as they go
// As you climb, the cloud country sinks below you (each layer by its depth: the near puffs fastest, the far range least).
import { TAU, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';
import { BACK } from './layout.js';
import { FROST, aroundEll, aroundPts } from './pieces.js';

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
// A soft puff of cloud or mist (from a picture painted once per colour).
const PUFFS = new Map();
function puffOf(c) {
  let cv = PUFFS.get(c);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    gr.addColorStop(0, rgba(c, 0.95));
    gr.addColorStop(0.5, rgba(c, 0.6));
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

const HORIZON = 700;
const SKY = [
  ['#9ccfff', '#c6e4ff', '#f2f9ff'],
  ['#5e9ef0', '#8cc0fa', '#d4ebff'],
];
const NIGHT = ['#141a46', '#28327a', '#4e5a9a'];
const skyAt = (c, k, night) => mixHex(mixHex(SKY[0][k], SKY[1][k], c), NIGHT[k], night * 0.9);
const STARS = [];
{
  const r = rng(91);
  for (let i = 0; i < 34; i++) STARS.push({ x: r(), y: r() * 0.6, s: 1 + r() * 1.7, per: 3 + r() * 4, off: r() * 9 });
}

// ---------- tiny far islands ----------
const ISLES = [[0.08, 0.3, 0.4], [0.2, 0.16, 0.7], [0.34, 0.1, 0.45], [0.55, 0.36, 0.35], [0.7, 0.24, 0.55], [0.93, 0.42, 0.3]];
// the long high wisps: [height (screen share), length, speed, phase]
const WISPS = [[0.08, 340, 3, 0.1], [0.15, 260, 4.4, 0.55], [0.22, 420, 2.2, 0.3], [0.31, 220, 5, 0.8], [0.4, 300, 3.6, 0.15]];
function islePiece() {
  return piece('bg:back:isle', [-60, -34, 60, 70], (P) => {
    const rock = curve([[-54, 0], [-40, 12], [-20, 40], [-4, 64], [8, 56], [24, 34], [44, 12], [56, 0], [20, -4], [-20, -4]]);
    P.add(rock, lin(-54, 0, 56, 0, [[0, '#d8d0ec'], [1, '#a8a0cc']]), true, { lw: 1, lc: '#8a82b4' });
    const top = curve([[-58, 2], [-40, -10], [0, -14], [40, -10], [58, 2], [0, 8]]);
    P.add(top, lin(0, -14, 0, 8, [[0, '#dcf6c0'], [1, '#9cd488']]), true, { lw: 1, lc: '#74ac74' });
    for (const [x, s] of [[-26, 10], [6, 13], [30, 8]]) P.add(ell(x, -12 - s * 0.6, s, s * 0.85), lin(0, -12 - s * 1.5, 0, -10, [[0, '#d0f0b8'], [1, '#86c27c']]), true, { lw: 0.8, lc: '#66a26a' });
  }, { out: '#8a82b4', lw: 1 });
}

// ---------- the far cloud mountains ----------
const FAR_SPAN = 2600;
// (a row of billows, a smaller one heaped on most of them: [x, y, r, heaped])
const farTops = [];
{
  const r = rng(13);
  for (let x = 0; x < FAR_SPAN; x += 64 + r() * 60) {
    const R = 46 + r() * 40;
    const y = 540 - r() * 110;
    farTops.push([x, y, R, 0]);
    if (r() < 0.7) farTops.push([x + (r() - 0.5) * R * 0.8, y - R * 0.6, 22 + r() * 16, 1]);
  }
}
const farBase = farTops.filter((t) => !t[3]);
// the rows of billows below the tops
const farRows = [];
{
  const r = rng(17);
  for (let k = 0; k < 13; k++) for (let x = -20 + r() * 40; x < FAR_SPAN + 40; x += 50 + r() * 40) farRows.push([x, 506 + k * 30 + r() * 10, 30 + r() * 24, k]);
}
// (Every shading and fold below is clipped to the whole cloud range, 2600 wide: each is clipped first to a box around
// itself (pieces.js `around`). Clipped to the range alone, the first entry into the Sky Garden froze the game for 11 s.)
// Frozen Peak's tip, poking up out of the cloud range
export const PEAK_TIP = { u: 0.78, top: 360, w: 120 };
function farPiece() {
  return piece(`bg:back:far:${FAR_SPAN}`, [-40, 260, FAR_SPAN + 40, 900], (P) => {
    const px = FAR_SPAN * PEAK_TIP.u;
    const peak = curve([[px - PEAK_TIP.w * 1.6, 620], [px - PEAK_TIP.w * 0.4, PEAK_TIP.top + 40], [px - 10, PEAK_TIP.top], [px + 14, PEAK_TIP.top + 6], [px + PEAK_TIP.w * 0.5, PEAK_TIP.top + 56], [px + PEAK_TIP.w * 1.7, 620]]);
    P.add(peak, lin(px - PEAK_TIP.w, 0, px + PEAK_TIP.w, 0, [[0, '#ffffff'], [0.5, FROST[1]], [1, FROST[3]]]), true, { lw: 1, lc: FROST[4] });
    P.band(peak, [[px - 4, PEAK_TIP.top + 8], [px + 30, PEAK_TIP.top + 90], [px + 50, PEAK_TIP.top + 170]], 10, rgba(FROST[3], 0.3), { clip: peak, blur: 4 });
    const range = new Path2D();
    for (const [x, y, r] of farTops) {
      range.addPath(ell(x, y + r * 0.5, r, r * 0.8));
      if (x < 100) range.addPath(ell(x + FAR_SPAN, y + r * 0.5, r, r * 0.8));
    }
    // (its body's top a smooth line through the billows' middles: tucked under them, never a flat edge between them)
    const mids = farBase.map(([x, y, r]) => [x, y + r * 0.5]);
    range.addPath(curve([[-40, mids[0][1]], ...mids, [FAR_SPAN + 40, mids[0][1]], [FAR_SPAN + 40, 900], [-40, 900]]));
    P.add(range, lin(0, 340, 0, 760, [[0, '#ffffff'], [0.6, '#eaf2fe'], [1, '#c8daf4']]), true, { lw: 1, lc: '#a8bce0' });
    for (const [x, y, r] of farTops) {
      P.detail(ell(x + r * 0.2, y + r * 0.85, r * 0.9, r * 0.3), rgba('#a8bce0', 0.4), { clip: [aroundEll(x + r * 0.2, y + r * 0.85, r * 0.9, r * 0.3, 3 * 5), range], blur: 3 });
      P.detail(ell(x - r * 0.25, y + r * 0.05, r * 0.5, r * 0.2), rgba('#ffffff', 0.9), { clip: [aroundEll(x - r * 0.25, y + r * 0.05, r * 0.5, r * 0.2, 2.5 * 5), range], blur: 2.5 });
      // a soft fold under each billow, where it rolls over the one below
      const fold = [];
      for (let t = 0.2; t <= 0.8 + 1e-9; t += 0.1) fold.push([x + Math.cos(Math.PI * t) * r * 0.92, y + r * 0.5 + Math.sin(Math.PI * t) * r * 0.74]);
      P.band(range, fold, 1.1, rgba('#a8bce0', 0.7), { clip: [aroundPts(fold, 1.1 + 0.5 * 5 + 1), range], blur: 0.5 });
    }
    // deeper down, more billows rolling on below the tops, each with its lit crown and its soft blue underside, fading
    // into the haze
    // (each row a line of round cloud tops, the nearer rows lower down and over the ones behind: a sea of scallops)
    for (const [x, y, r, k] of farRows) {
      const a = 1 - k * 0.03;
      P.add(ell(x, y, r, r * 0.6), lin(0, y - r * 0.6, 0, y + r * 0.6, [[0, '#ffffff'], [0.5, '#eef2fd'], [1, '#c8d0f0']]), false, { clip: [aroundEll(x, y, r, r * 0.6, 2), range], stroke: rgba('#94a6d8', 0.9 * a), slw: 1.1 });
      P.detail(ell(x + r * 0.1, y + r * 0.42, r * 0.8, r * 0.16), rgba('#aab0e0', 0.6 * a), { clip: [aroundEll(x + r * 0.1, y + r * 0.42, r * 0.8, r * 0.16, 1.5 * 5), range], blur: 1.5 });
      P.detail(ell(x - r * 0.2, y - r * 0.32, r * 0.5, r * 0.14), rgba('#ffffff', 0.95), { clip: [aroundEll(x - r * 0.2, y - r * 0.32, r * 0.5, r * 0.14, 1.5 * 5), range], blur: 1.5 });
    }
  }, { out: '#a8bce0', lw: 1 });
}
// Other bottle gardens far away, lying in the cloud sea (bobbing in drawBottleFar): a tiny bottle with
// a green garden in it and a cork, the glass catching the sun.
const FAR_BOTTLES = [[0.18, 0.8, 0], [0.47, 0.6, 1], [0.9, 0.7, 0]];
function farBottlePiece(flip) {
  return piece(`bg:back:bottle:${flip}`, [-40, -18, 40, 18], (P) => {
    const k = flip ? -1 : 1;
    const glass = curve([[-30 * k, -12], [8 * k, -12], [16 * k, -5], [28 * k, -5], [28 * k, 5], [16 * k, 5], [8 * k, 12], [-30 * k, 12], [-34 * k, 0]]);
    P.add(glass, lin(0, -12, 0, 12, [[0, rgba('#e8fbff', 0.9)], [1, rgba('#9cdad8', 0.9)]]), true, { lw: 0.8, lc: '#6aa8b4' });
    P.detail(curve([[-30 * k, 4], [-14 * k, -2], [4 * k, 2], [8 * k, 11], [-30 * k, 11]]), '#8cc878', { clip: glass });
    P.detail(ell(-12 * k, -2, 5, 4), '#6cb064', { clip: glass });
    P.add(poly([[28 * k, -5], [36 * k, -5.5], [36 * k, 5.5], [28 * k, 5]]), '#e0b878', true, { lw: 0.7, lc: '#a07a44' });
    P.band(glass, [[-24 * k, -8], [4 * k, -8]], 2, rgba('#ffffff', 0.85), { clip: glass });
  }, { out: '#6aa8b4', lw: 0.8 });
}
const FAR_GLINTS = [[-6, 24], [16, 52], [-24, 70], [30, 96]];

// ---------- the middle cloud banks ----------
const MID_TILE = 900;
// (the cloud clumps out in the blue between here and the far range: each a heap of round lobes on a flat lavender
// underside, white on top; [x, y (its underside), width, height])
const CLUMPS = [];
{
  const r = rng(41);
  for (let x = 40; x < MID_TILE - 60; x += 150 + r() * 90) CLUMPS.push([x, 720 + r() * 70, 110 + r() * 90, 34 + r() * 22]);
}
// A heap of round cloud lobes, the middle ones biggest, on a flattened base (x, y: its underside's west end): white on
// top, a lavender underside, each lobe's crown catching the sun.
function heapInto(P, x, y, w, h, n, i) {
  const lobes = [];
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n;
    const r = h * (0.5 + 0.5 * Math.sin(Math.PI * u)) * (0.85 + 0.15 * Math.sin(k * 2.3 + i));
    lobes.push([x + w * u, y - r * 0.75, r]);
  }
  const heap = new Path2D();
  for (const [cx, cy, r] of lobes) heap.addPath(ell(cx, cy, r, r * 0.86));
  heap.addPath(ell(x + w / 2, y - h * 0.28, w * 0.56, h * 0.3));
  P.add(heap, lin(0, y - h * 1.5, 0, y + 2, [[0, '#ffffff'], [0.6, '#f2f2ff'], [1, '#d2cef0']]), true, { lw: 1, lc: '#b4bce4' });
  P.detail(ell(x + w / 2, y - 2, w * 0.5, h * 0.16), rgba('#c0b8e6', 0.5), { clip: heap, blur: 3 });
  for (const [cx, cy, r] of lobes) {
    P.detail(ell(cx + r * 0.15, cy + r * 0.55, r * 0.8, r * 0.22), rgba('#c8c2ea', 0.4), { clip: heap, blur: 2 });
    P.detail(ell(cx - r * 0.2, cy - r * 0.38, r * 0.5, r * 0.18), rgba('#ffffff', 0.95), { clip: heap, blur: 2 });
  }
}
// a near cloudlet drifting by (local 0, 0: the middle of its underside)
function cloudletPiece(i, w, h) {
  return piece(`bg:back:cloudlet:${i}`, [-w / 2 - 10, -h * 1.8, w / 2 + 10, 12], (P) => heapInto(P, -w / 2, 0, w, h, 3 + (i % 2), i), { out: '#b4bce4', lw: 1 });
}
function midPiece() {
  return piece(`bg:back:mid:${MID_TILE}`, [-10, 600, MID_TILE + 10, 840], (P) => {
    CLUMPS.forEach(([x, y, w, h], i) => heapInto(P, x, y, w, h, 3 + (i % 3), i));
  }, { out: '#b4bce4', lw: 1 });
}
// a far albatross: a soft white gull shape, its wings beating slowly (`w` from -1 to 1)
function albatross(ctx, x, y, s, w, a) {
  ctx.fillStyle = rgba('#ffffff', a);
  ctx.strokeStyle = rgba('#7a8cb4', a * 0.8);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, y + w * 3 * s);
  ctx.quadraticCurveTo(x - 3 * s, y - 2.6 * s + w * s, x, y);
  ctx.quadraticCurveTo(x + 3 * s, y - 2.6 * s + w * s, x + 7 * s, y + w * 3 * s);
  ctx.quadraticCurveTo(x + 3 * s, y - 0.6 * s, x, y + 1.2 * s);
  ctx.quadraticCurveTo(x - 3 * s, y - 0.6 * s, x - 7 * s, y + w * 3 * s);
  ctx.fill();
  ctx.stroke();
}
const FLOCKS = [{ y: 560, per: 70, off: 0, n: 5, s: 1 }, { y: 610, per: 95, off: 0.45, n: 4, s: 0.8 }, { y: 520, per: 120, off: 0.75, n: 3, s: 0.65 }];

// ---------- the near puffs ----------
const NEAR_TILE = 760;
const NEAR_PUFFS = [];
{
  const r = rng(29);
  for (let i = 0; i < 7; i++) NEAR_PUFFS.push({ i, x: r() * NEAR_TILE, y: 790 + r() * 60, r: 26 + r() * 22, sp: 3 + r() * 6, ph: r() * TAU });
}

export function drawBottleFar(ctx, cam, width, height, time, map, L) {
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const camBottom = Math.max(1, (map.height ?? L.GY + 100) - height);
  const c = Math.max(0, Math.min(1, 1 - cam.y / camBottom));
  // (where each layer's horizon sits on screen, at the cloud floor and at the top: the near ones sink fastest)
  const dyOf = (f) => (f >= NEAR_F ? height * (0.72 + c * 0.58) - 820 : f >= MID_F ? height * (0.5 + c * 0.45) - HORIZON : height * (0.3 + c * 0.32) - 430);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyAt(c, 0, night));
  sky.addColorStop(0.55, skyAt(c, 1, night));
  sky.addColorStop(1, skyAt(c, 2, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the stars come out at night, and a little up by the terrace even by day's end
  const starA = Math.max(night, c * 0.2 * (1 - night));
  if (starA > 0.05) {
    for (const s of STARS) {
      const u = pmod(time + s.off, s.per) / s.per;
      twinkle(ctx, s.x * width, s.y * height, s.s * (1.4 + Math.sin(u * Math.PI)), starA * 1.1 * (0.4 + 0.6 * Math.sin(u * Math.PI)), '#f6f6ff');
    }
  }
  // the sun up in the east (a round moon at night)
  {
    const sx = width * 0.82;
    const sy = height * 0.14 + (1 - c) * 22;
    glow(ctx, sx, sy, 190 + Math.sin(time * 0.4) * 10, '#fffbe6', 0.42 * (1 - night) + 0.12 * night);
    ctx.fillStyle = rgba(night > 0.5 ? '#f4f4ff' : '#fffdf0', 0.95);
    ctx.beginPath();
    ctx.arc(sx, sy, 22 - night * 4, 0, TAU);
    ctx.fill();
  }
  // the tiny far islands, bobbing
  ISLES.forEach(([u, v, s], i) => {
    const x = width * u - cam.x * 0.015 * s;
    const y = height * v + dyOf(0) * 0.2 + Math.sin(time * (0.35 + i * 0.08) + i * 2.4) * 4 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * 0.5, s * 0.5);
    ctx.globalAlpha = 0.85 - night * 0.3;
    both(ctx, islePiece());
    ctx.restore();
  });
  // the long high wisps, drifting slowly east and thinning as night comes
  WISPS.forEach(([v, len, sp, ph]) => {
    const x = pmod(ph * (width + len) + time * sp - cam.x * 0.01, width + len * 2) - len;
    const y = height * v + dyOf(0) * 0.1;
    const pa = ctx.globalAlpha;
    ctx.globalAlpha = pa * (0.55 - night * 0.35);
    ctx.drawImage(puffOf('#ffffff'), x, y - 7, len, 14);
    ctx.drawImage(puffOf('#ffffff'), x + len * 0.25, y - 2, len * 0.6, 8);
    ctx.globalAlpha = pa;
  });
  // a high cloud sliding across
  {
    const x = pmod(time * 5, width + 500) - 250;
    const y = height * 0.26 + dyOf(0) * 0.15;
    for (const [dx, dy, r] of [[-40, 6, 24], [-8, -6, 32], [30, 0, 26], [60, 8, 16]]) puff(ctx, x + dx, y + dy, r * 1.4, 0.6 * (1 - night * 0.6), '#ffffff');
  }
  // the far cloud mountains, their tops billowing, Frozen Peak's tip glittering
  {
    const dy = dyOf(FAR_F);
    const ox = -cam.x * FAR_F;
    for (const k of [-1, 0, 1]) {
      const bx = pmod(ox, FAR_SPAN) + k * FAR_SPAN;
      if (bx > width || bx + FAR_SPAN < 0) continue;
      ctx.save();
      ctx.translate(bx, dy);
      both(ctx, farPiece());
      // (sunk into the night by the night sky's own colour laid over it, never by fading it: faded, the outlines under
      // its billows would show through them as rings)
      if (night) {
        const sink = ctx.createLinearGradient(0, 300, 0, 900);
        sink.addColorStop(0, rgba(skyAt(c, 2, night), 0));
        sink.addColorStop(0.3, rgba(skyAt(c, 2, night), night * 0.35));
        sink.addColorStop(1, rgba(skyAt(c, 2, night), night * 0.35));
        ctx.fillStyle = sink;
        ctx.fillRect(-40, 300, FAR_SPAN + 80, 640);
      }
      farTops.forEach(([x, y, r], i) => {
        if (bx + x < -200 || bx + x > width + 200) return;
        const b = Math.sin(time * 0.25 + i * 1.9);
        puff(ctx, x - r * 0.1, y + r * 0.2 - b * 6, r * (0.55 + 0.06 * b), 0.55, '#ffffff');
      });
      FAR_BOTTLES.forEach(([u, s, flip], i) => {
        const x = FAR_SPAN * u;
        const t = farBase.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m));
        const y = t[1] - t[2] * 0.2 + Math.sin(time * 0.5 + i * 2) * 2.4;
        if (bx + x < -60 || bx + x > width + 60) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time * 0.4 + i) * 0.05);
        ctx.scale(s, s);
        both(ctx, farBottlePiece(flip));
        ctx.restore();
        const g = pmod(time / 5 + i * 0.37, 1);
        if (g < 0.16) twinkle(ctx, x - 8 * s, y - 8 * s, 2.6 * Math.sin((g / 0.16) * Math.PI), 0.9);
      });
      const px = FAR_SPAN * PEAK_TIP.u;
      FAR_GLINTS.forEach(([gx, gy], i) => {
        const u = pmod(time + i * 1.4, 4.6) / 4.6;
        if (u < 0.22) twinkle(ctx, px + gx, PEAK_TIP.top + gy, 3.2 * Math.sin((u / 0.22) * Math.PI), 0.9);
      });
      ctx.restore();
    }
  }
  // the middle cloud banks, the albatross flocks gliding over them in long slow loops
  {
    const f = MID_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / MID_TILE) - 1;
    for (let i = first; i < first + width / MID_TILE + 3; i++) {
      ctx.save();
      ctx.translate(i * MID_TILE + ox, dy);
      both(ctx, midPiece());
      ctx.restore();
    }
    for (const F of FLOCKS) {
      const u = pmod(time / F.per + F.off, 1);
      const cx = -200 + u * (width + 400);
      const cy = F.y + dy + Math.sin(u * TAU * 2) * 26;
      for (let b = 0; b < F.n; b++) {
        const w = Math.sin(time * 1.6 + b * 1.1);
        albatross(ctx, cx - b * 16 * F.s, cy + Math.abs(b - (F.n - 1) / 2) * 6 * F.s + (b % 2) * 4, F.s, w, 0.85 - night * 0.4);
      }
    }
  }
  // the near puffs, drifting at their own speeds and swelling as they go
  {
    const f = NEAR_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / NEAR_TILE) - 1;
    for (let i = first; i < first + width / NEAR_TILE + 3; i++) {
      for (const p of NEAR_PUFFS) {
        const x = i * NEAR_TILE + ox + pmod(p.x + time * p.sp, NEAR_TILE);
        if (x < -150 || x > width + 150) continue;
        ctx.save();
        ctx.translate(x, p.y + dy + 20 + Math.sin(time * 0.4 + p.ph) * 3);
        // (never faded at night, which would show its lobes' outlines through it: the night's own tint dims it)
        both(ctx, cloudletPiece(p.i, Math.round(p.r * 2.6), Math.round(p.r * 0.9)));
        ctx.restore();
      }
    }
  }
}
