// Lady Chanterelle's Kitchen Garden (hollow2; rebuilt 2026-11-29 from the player's OK'd concept, repainted 2026-12-15 in
// the manner of the rooms round it: "heavily polish it ... needs to feel alive and lively fitting the dungeon it self").
// The same garden: a root cellar under the oldest tree, tidy to a fault, laid for visitors who never come. Her potting
// shed, its green door the way in; her beds, the good sorted from the bad and the better from the worse; tea for two, one
// cup never used; her drying; the root arch on. The light of her day turns with her phases (map.kgDay, 0 morning,
// 1 afternoon, 2 harvest: world/chanterelle.js).
//   layout.js where everything stands    wall.js the cellar, the great roots, her preserves
//   pieces.js what stands in it          folk.js who lives in it, what grows and what hangs
import { TAU, ell, lin, piece, cr, poly, clamp, smoothU, rgba, mixHex } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { drawVein } from '../canopydoor/life.js';
import { drawCarved } from '../canopydoor/carve.js';
import { stroke, candle } from '../brambletunnels/folk.js';
import { stirrer } from '../paintedprops.js';
import { ID, G, WEST, EAST, SHED, HOG, TEA, NICHE, SIGN, BARROW, BEDS, SHELF, RACK, LANTERNS, BUNCHES, POLE, BUNTING, SHAFT, DAISIES } from './layout.js';
import { drawEarth, rootPiece, under, crackPiece, shaftPiece, VEINS, nichePiece, nicheLipPiece, JARS } from './wall.js';
import {
  shedPiece, westPath, westPeekPiece, doorLeafPiece, matPiece, potPiece, bedPiece, bedW, stakePiece, teaPiece, signPiece, barrowPiece,
  shelfPiece, rackPiece, eastPath, eastBackPiece, eastPeekPiece, eastArchPiece, barPiece, BAR_N, floorPiece, daisyPiece, rnd,
} from './pieces.js';
import { chantPiece, toadPiece, clochePiece, drawWorst, drawMole, drawHog, drawDormouse, drawSeedling, drawJar, bunchPiece, dryPiece, driedPiece, flagPiece } from './folk.js';

const S = stirrer({ band: 70, fade: 1.3 });

// the light of her day
const DAY = [
  { shaft: '#ffe08c', shaftA: 0.19, tint: '#fff0c0', tintA: 0.03, lamp: 0.36, shade: 0.1 },
  { shaft: '#ffc060', shaftA: 0.19, tint: '#ffc060', tintA: 0.09, lamp: 0.48, shade: 0.18 },
  { shaft: '#ff8a48', shaftA: 0.18, tint: '#ff7a48', tintA: 0.14, lamp: 0.66, shade: 0.3 },
];
function dayAt(v) {
  const i = Math.min(1, Math.floor(v));
  const f = clamp(v - i, 0, 1);
  const [a, b] = [DAY[i], DAY[i + 1]];
  return Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'string' ? mixHex(a[k], b[k], f) : a[k] + (b[k] - a[k]) * f]));
}

// ---------- The cellar ----------
export function drawKitchenBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawEarth(ctx, cam, width, height);
  const day = dayAt(clamp(map.kgDay ?? 0, 0, 2));
  at(ctx, rootPiece(2), 0, 0);
  glow(ctx, SHAFT.x, SHAFT.y, 150, day.shaft, 0.5);
  at(ctx, crackPiece(), SHAFT.x, SHAFT.y);
  at(ctx, rootPiece(0), 0, 0);
  at(ctx, rootPiece(1), 0, 0);
  VEINS.forEach((v, i) => drawVein(ctx, `kg${i}`, v, cam, width, height, time + i * 3, 0.5, 0.6));
  ctx.restore();
}

// ---------- Her things ----------
function drawWest(ctx, time) {
  const e = S.at('west', WEST.x, WEST.y, 120);
  const open = smoothU(clamp(e * 1.6 - 0.2, 0, 1));
  ctx.save();
  ctx.translate(WEST.x, WEST.y);
  ctx.save();
  ctx.clip(westPath());
  at(ctx, westPeekPiece(), 0, 0);
  glow(ctx, 2, -50, 60, '#ffe6a0', 0.4 + 0.1 * Math.sin(time * 2.2));
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.11 + k / 5) % 1;
    glow(ctx, -26 + hash(k * 3) * 56 + 4 * Math.sin(time + k * 2), -6 - u * 90, 3.4, '#fff6c8', Math.sin(u * Math.PI) * 0.95);
  }
  // (its leaf swings in, its edge turning to you)
  const w = Math.cos(open * 1.36);
  at(ctx, doorLeafPiece(), -WEST.hw + 0.5, 0, 0, w, 1);
  if (open > 0.02) {
    ctx.fillStyle = `rgba(20,30,18,${0.45 * open})`;
    ctx.fillRect(-WEST.hw, -WEST.h, WEST.hw * 2 * w, WEST.h + 4);
    ctx.fillStyle = '#31552f';
    ctx.fillRect(-WEST.hw + WEST.hw * 2 * w - 1, -WEST.h + 22 * w, 4 * open, WEST.h);
  }
  ctx.restore();
  ctx.restore();
  if (open > 0) glow(ctx, WEST.x, WEST.y - 40, 90, '#ffe0a0', 0.3 * open);
}
// the kettle on the sill, and the lamp behind it
const kettlePiece = () => piece('kg:kettle', [-16, -24, 16, 3], (P) => {
  P.stroke(cr([[-7, -12], [-5, -19], [0, -20.6], [5, -19], [7, -12]], false, 5), '#6a3424', 2.4);
  P.stroke(cr([[7, -7], [11, -8.6], [13, -13]], false, 4), '#6a3424', 4.4);
  P.stroke(cr([[7, -7], [11, -8.6], [13, -13]], false, 4), '#e88c5c', 2.2);
  P.add(poly(cr([[-9, 0], [-9.6, -7], [-6, -12.6], [0, -14], [6, -12.6], [9.6, -7], [9, 0]], true, 5)), lin(-9, 0, 9, 0, [[0, '#ffc090'], [0.5, '#e2804e'], [1, '#a84e34']]), true, { lw: 1.4 });
  P.detail(ell(-4.6, -8, 1.8, 3.2, 0.3), 'rgba(255,255,255,0.65)');
}, { out: '#6a3424', lw: 1.4 });
const bloomPiece = (v) => piece(`kg:bloom${v}`, [-9, -22, 9, 3], (P) => {
  const c = [['#ff9ab8', '#fff0a8'], ['#ffffff', '#ffc84a'], ['#ffd868', '#e8843a']][v];
  P.stroke(cr([[0, 2], [0.8, -5], [0, -11]], false, 4), '#3f7c48', 2);
  P.add(ell(3.6, -4.6, 3.8, 1.7, -0.5), '#79b85c', true, { lw: 1 });
  for (let k = 0; k < 6; k++) P.add(ell(Math.cos((k * TAU) / 6) * 3.4, -12 + Math.sin((k * TAU) / 6) * 3.3, 2.6, 2.3), c[0], true, { lw: 1 });
  for (let k = 0; k < 6; k++) P.detail(ell(Math.cos((k * TAU) / 6) * 3, -12 + Math.sin((k * TAU) / 6) * 3, 2.2, 2), c[0]);
  P.detail(ell(0, -12, 2, 2), c[1], { stroke: 'rgba(120,60,30,0.5)', slw: 0.6 });
}, { out: '#5a3c40', lw: 1 });
function drawShed(ctx, time, D) {
  at(ctx, shedPiece(), 0, G);
  ctx.save();
  ctx.beginPath();
  ctx.rect(185, G - 200, 38, 46);
  ctx.clip();
  at(ctx, kettlePiece(), 203 + 0.3 * Math.sin(time * 19), G - 154);
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.42 + k / 3) % 1;
    glow(ctx, 216 + u * 4 + 2 * Math.sin(time * 2 + k * 2), G - 168 - u * 24, 4 + u * 7, '#ffffff', 0.85 * Math.sin(u * Math.PI));
  }
  ctx.restore();
  glow(ctx, 204, G - 172, 78, '#ffd88a', 0.3 + D.lamp * 0.4 + 0.04 * Math.sin(time * 5.1) + 0.03 * Math.sin(time * 8.7));
  const e = S.at('box', 204, G - 90, 60);
  for (let i = 0; i < 6; i++) at(ctx, bloomPiece(i % 3), 173 + i * 12.4, G - 144, (0.09 + 0.16 * e) * Math.sin(time * (1.3 + 0.1 * (i % 3)) + i * 1.1), 0.84, 0.74 + 0.16 * hash(i));
}
function drawBeds(ctx, time) {
  const bad = potPiece(13, 1);
  for (let t = BEDS.tiers.length - 1; t >= 0; t--) {
    const [inset, h, n, good, worse, turn] = BEDS.tiers[t];
    const x0 = BEDS.x0 + inset;
    const w = bedW(t);
    const y = G - h;
    const grow = y - 5;
    // her two signs, at its two ends
    for (const [x, word] of [[x0 + 30, good], [x0 + w - 30, worse]]) {
      const e = S.at(`s${t}${word}`, x, G, 34);
      const r = 0.03 * e * Math.sin(time * 9);
      ctx.save();
      ctx.translate(x, grow + 2);
      ctx.rotate(r + (word === worse ? 0.03 : -0.02));
      at(ctx, stakePiece(52), 0, 0);
      drawCarved(ctx, word, 0, -23.6, 10.5, 'ring');
      ctx.restore();
    }
    // what's in it: the good from the left, the bad from the right
    const from = x0 + 76;
    const gap = (w - 152) / (n - 1);
    for (let i = 0; i < n; i++) {
      const x = from + i * gap + (hash(i * 5 + t) - 0.5) * 5;
      const e = S.at(`m${t},${i}`, x, G, 46);
      const ph = i * 1.3 + t * 2;
      const size = 0.92 + 0.14 * hash(i * 3 + t * 7);
      if (i < turn) {
        // (they stand up straight as you pass)
        const tall = size * (1 + 0.13 * smoothU(e) + 0.018 * Math.sin(time * 1.6 + ph));
        const best = t === 2 && i === 1;
        at(ctx, chantPiece(best ? 2 : (i * 3 + t) % 4), x, grow, (1 - e) * 0.07 * Math.sin(time * 1.1 + ph), size * (1 - 0.05 * e), best ? size : tall);
        if (best) {
          at(ctx, clochePiece(), x, grow);
          const g = (time * 0.35) % 1;
          if (g < 0.3) glow(ctx, x - 9 + g * 50, grow - 30 + g * 20, 8, '#ffffff', Math.sin((g / 0.3) * Math.PI) * 0.9);
        }
      } else if (t === 2 && i === n - 1) drawWorst(ctx, x, grow + 1, time, e, bad);
      else {
        // (and these pull a face, and go down into the soil)
        const d = smoothU(clamp(e * 1.5 - 0.3, 0, 1));
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 24, grow - 60, 48, 61);
        ctx.clip();
        at(ctx, toadPiece((i + t) % 3, e > 0.22 ? 1 : 0), x, grow + 10 * d, 0.05 * Math.sin(time * 0.9 + ph) + 0.05 * d * Math.sin(time * 17), size * (1 + 0.04 * d), size * (1 - 0.05 * d));
        ctx.restore();
      }
    }
    at(ctx, bedPiece(t, 0), x0, y);
    at(ctx, bedPiece(t, 1), x0, y);
  }
}
function drawNiche(ctx, time, D) {
  ctx.save();
  ctx.translate(NICHE.x, NICHE.y);
  at(ctx, nichePiece(), 0, 0);
  candle(ctx, 12, -7, time, 1);
  glow(ctx, 12, -12, 62, '#ffcf80', 0.3 + D.lamp * 0.4 + 0.05 * Math.sin(time * 7.3));
  // (bubbles going up in the jars)
  for (const [i, [x, y, , h]] of JARS.entries()) {
    const u = (time * (0.2 + 0.1 * hash(i)) + hash(i * 7)) % 1;
    ctx.fillStyle = `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`;
    ctx.beginPath();
    ctx.arc(x + 3 + Math.sin(time * 2 + i), y - 2 - u * (h - 9), 0.9, 0, TAU);
    ctx.fill();
  }
  at(ctx, nicheLipPiece(), 0, 0);
  ctx.restore();
}
function drawTea(ctx, time) {
  const e = S.at('tea', TEA.x, TEA.y, 74);
  at(ctx, teaPiece(0), TEA.x, TEA.y);
  drawDormouse(ctx, TEA.x + 33, TEA.y, time, e);
  at(ctx, teaPiece(1), TEA.x, TEA.y);
  // steam off her cup, and none off the other
  for (let i = 0; i < 3; i++) {
    const v = (time * 0.32 + i / 3) % 1;
    const [x, y] = [TEA.x - 21, TEA.y - 47 - v * 24];
    stroke(ctx, cr([[x + 2.4 * Math.sin(time * 1.8 + i), y + 5], [x + 3.4 * Math.sin(time * 1.8 + i + 1), y], [x + 3 * Math.sin(time * 1.8 + i + 2), y - 6]], false, 4), `rgba(255,255,255,${0.6 * Math.sin(Math.PI * v)})`, 2.2);
  }
}
function drawEast(ctx, map, time) {
  const open = map.kgOpen ? smoothU(clamp((time - (map.kgOpenAt ?? -9)) / 1.8, 0, 1)) : 0;
  ctx.save();
  ctx.translate(EAST.x, EAST.y);
  at(ctx, eastBackPiece(), 0, 0);
  ctx.save();
  ctx.clip(eastPath());
  at(ctx, eastPeekPiece(), 0, 0);
  glow(ctx, -9, -28, 34, '#8ff4ec', 0.5 + 0.16 * Math.sin(time * 1.6));
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.13 + k / 4) % 1;
    glow(ctx, -20 + hash(k * 5) * 42 + 3 * Math.sin(time + k), -8 - u * 76, 3, '#f0d4ff', Math.sin(u * Math.PI));
  }
  if (open < 1) {
    ctx.fillStyle = `rgba(24,10,30,${0.42 * (1 - open)})`;
    ctx.fillRect(-50, -120, 100, 140);
    for (let v = 0; v < BAR_N; v++) {
      const s = v % 2 ? 1 : -1;
      const b = 0.9 * Math.sin(time * 0.9 + v * 1.4);
      const u = clamp(open * 1.5 - v * 0.1, 0, 1);
      at(ctx, barPiece(v), s * u * 84 + b * 0.5, (v === 1 ? 0.6 : -0.7) * u * 66 + b, s * u * 0.5);
    }
  }
  ctx.restore();
  at(ctx, eastArchPiece(), 0, 0);
  if (open > 0) glow(ctx, 0, -46, 92, '#e4c4ff', 0.4 * open);
  ctx.restore();
}
function drawHanging(ctx, time) {
  for (const [i, [x, root, k, drop]] of BUNCHES.entries()) {
    const top = under(root, x);
    const e = S.at(`b${i}`, x, G, 40);
    ctx.save();
    ctx.translate(x, top);
    ctx.rotate((0.035 + 0.05 * e) * Math.sin(time * (1.1 + 0.07 * i) + i * 2));
    stroke(ctx, [[0, -3], [0, drop + 2]], '#4a2c1c', 2.8);
    stroke(ctx, [[0, -3], [0, drop + 2]], '#c89a62', 1.2);
    at(ctx, bunchPiece(k), 0, drop);
    ctx.restore();
  }
  // the pole and its strings
  const b = 0.8 * Math.sin(time * 0.9);
  for (const x of [POLE.x0 + 12, POLE.x1 - 12]) {
    const top = under(0, x) - 3;
    stroke(ctx, [[x, top], [x, POLE.y + b]], '#4a2c1c', 3);
    stroke(ctx, [[x, top], [x, POLE.y + b]], '#c89a62', 1.3);
  }
  for (const [i, [dx, n, kind]] of POLE.strings.entries()) {
    const x = POLE.x0 + dx;
    const e = S.at(`p${i}`, x, RACK.y, 36);
    ctx.save();
    ctx.translate(x, POLE.y + b);
    for (let k = 0; k < n; k++) {
      // (each cap a little behind the one above it)
      const a = (0.05 + 0.1 * e) * Math.sin(time * 1.3 + i * 1.7 - k * 0.5);
      ctx.rotate(a * (k ? 0.4 : 1));
      stroke(ctx, [[0, k ? 6 : 0], [0, 10]], '#8a6440', 1.4);
      at(ctx, kind ? driedPiece(kind) : dryPiece((i + k) % 3), 0, 13, kind === 2 ? (k % 2 ? 0.5 : -0.5) : 0);
      ctx.translate(0, kind ? 16 : 14);
    }
    ctx.restore();
  }
  at(ctx, polePiece(), POLE.x0, POLE.y + b);
}
const polePiece = () => piece('kg:pole', [-8, -7, POLE.x1 - POLE.x0 + 8, 7], (P) => {
  const w = POLE.x1 - POLE.x0;
  P.add(rnd([[-4, -3.4], [w * 0.4, -2.8], [w + 4, -3.4], [w + 4, 3], [w * 0.6, 3.4], [-4, 3]], 3), lin(0, -4, 0, 4, [[0, '#e0aa70'], [1, '#8a5836']]), true, { lw: 1.5 });
  for (const x of [12, w - 12]) for (const d of [-2.4, 0.4, 3]) P.stroke([[x + d, -4], [x + d - 1, 4]], '#e8c890', 1.8);
}, { out: '#472a1e', lw: 1.5 });
function drawBunting(ctx, time) {
  const [x0, y0, x1, root, sag, n] = BUNTING;
  const y1 = under(root, x1) - 2;
  const spot = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * Math.sin(u * Math.PI) + 0.9 * Math.sin(time * 1.2 + u * 5)];
  const L = [...Array(21)].map((_, i) => spot(i / 20));
  stroke(ctx, L, '#5c3a22', 2.4);
  stroke(ctx, L, '#d8b078', 1.1);
  for (let i = 0; i < n; i++) {
    const [x, y] = spot((i + 0.5) / n);
    const lean = Math.atan2(y1 - y0 + sag * Math.PI * Math.cos(((i + 0.5) / n) * Math.PI), x1 - x0);
    at(ctx, flagPiece(i % 3), x, y, lean * 0.7 + 0.1 * Math.sin(time * 1.9 + i * 0.8), 1 - 0.06 * Math.sin(time * 2.3 + i), 1);
  }
  for (const [x, y] of [[x0, y0], [x1, y1]]) {
    ctx.fillStyle = '#f4dca4';
    ctx.strokeStyle = '#472a1e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}
const basketPiece = (v) => piece(`kg:basket${v}`, [-28, -44, 28, 4], (P) => {
  const w = v ? 17 : 22;
  const h = v ? 17 : 21;
  P.stroke(cr([[-w, -h + 1], [-w * 0.7, -h - 14], [0, -h - 20], [w * 0.7, -h - 14], [w, -h + 1]], false, 6), '#54301c', 5);
  P.stroke(cr([[-w, -h + 1], [-w * 0.7, -h - 14], [0, -h - 20], [w * 0.7, -h - 14], [w, -h + 1]], false, 6), '#d8a05c', 2.8);
  const b = rnd([[-w, -h], [w, -h], [w * 0.76, 1], [-w * 0.76, 1]], 5);
  P.add(b, lin(0, -h, 0, 0, [[0, '#f0c47c'], [1, '#b07840']]), true, { lw: 1.6 });
  for (let r = 0; r < 4; r++) for (let k = -6; k < 6; k++) P.stroke(cr([[k * 5 + (r % 2) * 2.5, -h + 5 + r * 4.4], [k * 5 + 2.5 + (r % 2) * 2.5, -h + 3.4 + r * 4.4], [k * 5 + 5 + (r % 2) * 2.5, -h + 5 + r * 4.4]], false, 3), 'rgba(110,62,30,0.6)', 1.3, { clip: b });
  P.add(rnd([[-w - 2, -h - 2], [w + 2, -h - 2], [w + 1.4, -h + 3], [-w - 1.4, -h + 3]], 2), lin(0, -h - 2, 0, -h + 3, [[0, '#ffdca0'], [1, '#c48a4c']]), true, { lw: 1.5 });
}, { out: '#54301c', lw: 1.6 });
function drawShaft(ctx, time, D, day) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const i = Math.min(1, Math.floor(day));
  for (const [v, a] of [[i, 1 - (day - i)], [i + 1, day - i]]) {
    if (a < 0.01) continue;
    ctx.globalAlpha = a * D.shaftA * 3 * (1 + 0.08 * Math.sin(time * 0.6));
    at(ctx, shaftPiece(v, DAY[v].shaft), 0, 0);
  }
  ctx.restore();
  for (let i = 0; i < 22; i++) {
    const v = (time * 0.035 + hash(i * 3.1)) % 1;
    const y = 190 + v * (G - 200);
    const half = 26 + (y - 150) * 0.36;
    glow(ctx, SHAFT.x + (hash(i * 7.3) - 0.5) * half * 1.8 + Math.sin(time * 0.5 + i) * 7, y, 2.6 + 1.6 * hash(i), '#fff8dc', 0.9 * Math.sin(Math.PI * v) * (0.6 + 0.4 * Math.sin(time * 1.7 + i * 2)));
  }
}

// ---------- Behind the walkers ----------
export function drawKitchenGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  S.tick(time, map.kgMovers);
  const today = clamp(map.kgDay ?? 0, 0, 2);
  const D = dayAt(today);
  const near = (x, r) => x + r > cam.x && x - r < cam.x + width;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (near(NICHE.x, 110)) drawNiche(ctx, time, D);
  if (near(SHED.w / 2, 190)) drawShed(ctx, time, D);
  if (near(WEST.x, 130)) drawWest(ctx, time);
  if (near(EAST.x, 100)) drawEast(ctx, map, time);
  drawShaft(ctx, time, D, today);
  drawHanging(ctx, time);
  if (near((BUNTING[0] + BUNTING[2]) / 2, 140)) drawBunting(ctx, time);
  LANTERNS.forEach(([x, root, drop], i) => {
    if (near(x, 100)) drawJar(ctx, x, root < 0 ? G - 200 : under(root, x), drop + 26, time, S.at(`l${i}`, x, G, 40), D.lamp, i);
  });
  if (near((BEDS.x0 + BEDS.x1) / 2, 270)) drawBeds(ctx, time);
  // the floor, and what stands on it
  at(ctx, floorPiece(), 0, G);
  for (const [i, [x, v]] of DAISIES.entries()) if (near(x, 30)) at(ctx, daisyPiece(v), x, G + 1, (0.05 + 0.16 * S.at(`d${i}`, x, G, 36)) * Math.sin(time * 1.5 + i * 2));
  at(ctx, matPiece(), WEST.x, G + 3);
  if (near(HOG.x, 60)) drawHog(ctx, HOG.x, G, time, S.at('hog', HOG.x, G, 80), potPiece(16, 0));
  if (near(TEA.x, 80)) drawTea(ctx, time);
  if (near(SIGN.x, 60)) {
    at(ctx, signPiece(), SIGN.x, G);
    drawCarved(ctx, 'PLEASE', SIGN.x, G - 60.8, 9.1, 'ring');
    drawCarved(ctx, 'WIPE YOUR', SIGN.x, G - 48, 9.1, 'ring');
    drawCarved(ctx, 'PAWS', SIGN.x, G - 35.2, 9.1, 'ring');
  }
  if (near(BARROW.x, 70)) {
    at(ctx, barrowPiece(0), BARROW.x, G);
    drawMole(ctx, BARROW.x + 2, G - 29, time, S.at('mole', BARROW.x, G, 84));
    at(ctx, barrowPiece(1), BARROW.x, G);
  }
  // what she's picked, under the rack
  if (near(RACK.x + RACK.w / 2, 100)) {
    for (const [x, v] of [[RACK.x + 46, 0], [RACK.x + 102, 1]]) {
      for (const [k, d] of (v ? [-9, 1, 10] : [-14, -5, 5, 14]).entries()) at(ctx, chantPiece((k + v) % 4), x + d, G - (v ? 10 : 14), 0.14 * (d / 8) + 0.02 * Math.sin(time * 1.4 + d), 0.62);
      at(ctx, basketPiece(v), x, G);
    }
  }
  // the light of her day over the whole room
  const g = ctx.createLinearGradient(0, 120, 0, G + 60);
  g.addColorStop(0, rgba(D.tint, D.tintA));
  g.addColorStop(1, rgba(D.tint, D.tintA * 0.6));
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, 0, width, G + 80);
  const v = ctx.createLinearGradient(0, 120, 0, 400);
  v.addColorStop(0, `rgba(46,14,32,${D.shade})`);
  v.addColorStop(1, 'rgba(46,14,32,0)');
  ctx.fillStyle = v;
  ctx.fillRect(cam.x, 0, width, 400);
  ctx.restore();
}

// ---------- Her shelf and rack ----------
const canPiece = () => piece('kg:can', [-22, -30, 24, 3], (P) => {
  P.stroke(cr([[-8, -14], [-15, -13], [-15, -4], [-9, -3]], false, 5), '#3c524e', 4.6);
  P.stroke(cr([[-8, -14], [-15, -13], [-15, -4], [-9, -3]], false, 5), '#b4ccc0', 2.2);
  P.stroke([[7, -6], [19, -17]], '#3c524e', 6);
  P.stroke([[7, -6], [19, -17]], '#b4ccc0', 3.4);
  P.add(poly(cr([[15.4, -19.6], [20.4, -14.6], [22.6, -17.6], [18.4, -22]], true, 3)), '#e8f4ec', true, { lw: 1.3 });
  const b = rnd([[-9.6, -17], [9.6, -17], [10.6, 0], [-10.6, 0]], 2.4);
  P.add(b, lin(-10, 0, 10, 0, [[0, '#f4faf6'], [0.35, '#b4ccc0'], [1, '#7c9a90']]), true, { lw: 1.6 });
  P.stroke([[-10, -4], [10, -4]], 'rgba(60,82,78,0.5)', 1.2, { clip: b });
  P.detail(ell(0, -10, 3, 2.6), '#f0a03c', { stroke: '#7c3e16', slw: 0.8 });
}, { out: '#3c524e', lw: 1.6 });
export function drawKitchenLedge(ctx, x, y, w, style, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (style === 'kgRack') {
    // (y here is on screen: the rack's legs are its height off the floor, 78)
    at(ctx, rackPiece(Math.round(w), 78), 0, 0);
    for (let k = 0; k < 6; k++) {
      const cx = 17 + k * ((w - 34) / 5);
      const e = S.at(`r${k}`, RACK.x + cx, RACK.y, 34);
      at(ctx, dryPiece(k % 3), cx, -6.4 - 3 * e * Math.abs(Math.sin(time * 8 + k)), 0.05 * Math.sin(time * 1.2 + k * 2) + (k % 2 ? 0.12 : -0.1));
    }
  } else {
    at(ctx, shelfPiece(Math.round(w)), 0, 0);
    at(ctx, potPiece(8, 1), 17, 1);
    at(ctx, chantPiece(0), 17, -13.4, 0.05 * Math.sin(time * 1.2), 0.62);
    at(ctx, canPiece(), 66, 0);
    at(ctx, potPiece(7, 0), 94, 1);
    // a drop swells on the can, falls, and the seedling sits up for it
    const u = (time * 0.4) % 1;
    const sip = u > 0.62 ? Math.sin(clamp((u - 0.62) / 0.34, 0, 1) * Math.PI) : 0;
    drawSeedling(ctx, 94, -12, time, sip);
    if (u < 0.62) {
      const f = clamp((u - 0.5) / 0.12, 0, 1);
      ctx.fillStyle = '#bfeaff';
      ctx.strokeStyle = '#4a84a0';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(87, -16.4 + (f * f) * 5, 1.1 + 0.5 * Math.min(1, u * 2), 0.7 + 1.4 * Math.min(1, u * 2), 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    at(ctx, potPiece(6, 0), 124, 1);
    at(ctx, toadPiece(1, S.at('sh', SHELF.x + 120, SHELF.y, 40) > 0.3 ? 1 : 0), 124, -10, 0.05 * Math.sin(time * 1.1 + 2), 0.56);
  }
  ctx.restore();
}
