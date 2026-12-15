// Warden Nightquill's Watch Loft (Rootwood Hollow's fourth room, her boss room; built 2026-11-30 from the player's OK'd
// concept, repainted 2026-12-15 in the manner of the rooms round it: "heavily polish it ... needs to feel alive and
// lively fitting the dungeon it self"). The same loft: a watch post high inside the old tree's trunk where the owl warden
// keeps the night watch over his sleep. The great knothole lets her night in; her desk, her bell, her clock, her bed; and
// her cadets, at their posts, mostly asleep. The light turns with her fight's phases (map.nqNight: 0 moonlight, 1 lights
// out, 2 first light, eased by world/nightquill.js); Curfew's pools of light fall from the lantern posts (map.nqLit).
//   layout.js where everything stands    wall.js the wood, the window, her timber, the floor
//   pieces.js what stands in it          bed.js her bed, what's hung up      folk.js who keeps the watch with her
import { TAU, cr, rgba, clamp, smoothU, mixHex } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { drawVein } from '../canopydoor/life.js';
import { drawCarved } from '../canopydoor/carve.js';
import { stroke, candle } from '../brambletunnels/folk.js';
import { stirrer } from '../paintedprops.js';
import {
  ID, G, WEST, EAST, KNOT, BEAM, LAMPS, BELL, DESK, PERCH, SHELF, COUNT, CHART, SIGN, SILL, CLOCK, ROLLS, LOGS, BAT, ROOST, CAP, SLIPPERS, RUG, CHARMS, LAVENDER, NEST_SIGN, SCARF,
} from './layout.js';
import { drawWood, ribPiece, drawNight, rimPiece, limbPiece, VEINS, drawTimber, drawPosts, wainPiece, floorPiece, shaftPiece, archPiece } from './wall.js';
import {
  westPath, westPeekPiece, doorLeafPiece, eastPath, eastPeekPiece, leafPiece, leafEyePiece, curtainPiece, rodPiece, sillPiece, spyglassPiece, sillThingsPiece, starJarPiece,
  shelfPiece, nosyBookPiece, logsPiece, keyPiece, boardPiece, signPostPiece, CONST, chartPiece, clockPiece, clockEyePiece, pendulumPiece, yokePiece, bellPiece, leverPiece,
  deskPiece, deskThingsPiece, pagePiece, quillPiece, glassPath, hourglassPiece, lampPostPiece, lanternPiece, chainPiece, tubPiece, rollPiece, rugPiece,
} from './pieces.js';
import { roostLimbPiece, nestPiece, quiltPiece, capPiece, slippersPiece, charmPiece, lavenderPiece, scarfPiece, perchPiece } from './bed.js';
import { drawSentry, drawStargazer, drawRinger, drawRingerWings, drawDozer, drawBat, drawMouseInBed, drawJarStars, steam, shine } from './folk.js';

export const NQ_POSTS = LAMPS;
const S = stirrer({ band: 90, fade: 1.2 });

// ---------- The light of her night ----------
// 0 the night watch (moonlight), 1 lights out (the moon behind cloud), 2 first light (dawn through the knothole)
const NIGHT = [
  { skyT: '#10163c', skyB: '#4a4c94', moon: 1, beam: '#c8c8ff', beamA: 0.12, tint: '#8a88d0', tintA: 0.05, shade: 0.2, star: 1, cloud: 0, dawn: 0, dark: 0 },
  { skyT: '#080a1c', skyB: '#181a3c', moon: 0.25, beam: '#9a96d8', beamA: 0.05, tint: '#2e2a5a', tintA: 0.18, shade: 0.4, star: 0.6, cloud: 1, dawn: 0, dark: 1 },
  { skyT: '#3c4888', skyB: '#ffb07a', moon: 0.35, beam: '#ffd0a0', beamA: 0.15, tint: '#ffb890', tintA: 0.08, shade: 0.16, star: 0.15, cloud: 0.3, dawn: 1, dark: 0 },
];
function nightAt(v) {
  const k = clamp(v ?? 0, 0, 2);
  const i = Math.min(1, Math.floor(k));
  const [a, b, f] = [NIGHT[i], NIGHT[i + 1], k - i];
  return Object.fromEntries(Object.keys(a).map((n) => [n, typeof a[n] === 'string' ? mixHex(a[n], b[n], f) : a[n] + (b[n] - a[n]) * f]));
}

// ---------- The loft itself ----------
export function drawLoftBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  const N = nightAt(map.nqNight);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  drawWood(ctx, cam, width, height);
  for (const i of [0, 1]) at(ctx, ribPiece(i), 0, 0);
  for (const i of [0, 1, 2]) at(ctx, wainPiece(i), 0, 0);
  drawTimber(ctx);
  for (const i of [0, 1]) at(ctx, limbPiece(i), 0, 0);
  VEINS.forEach((v, i) => drawVein(ctx, `nq${i}`, v, cam, width, height, time + i * 2.1, 0.5, 0.62));
  drawNight(ctx, N, time);
  at(ctx, rimPiece(), 0, 0);
  ctx.restore();
}

// ---------- Her doors ----------
function drawWest(ctx, time) {
  const open = smoothU(clamp(S.at('west', WEST.x, WEST.y, 110) * 1.6 - 0.2, 0, 1));
  ctx.save();
  ctx.translate(WEST.x, WEST.y);
  ctx.save();
  ctx.clip(westPath());
  at(ctx, westPeekPiece(), 0, 0);
  glow(ctx, 16, -42, 30, '#8ff4e4', 0.5 + 0.12 * Math.sin(time * 1.7));
  glow(ctx, -6, -28, 20, '#8ff4e4', 0.4 + 0.1 * Math.sin(time * 2 + 2));
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.12 + k / 5) % 1;
    glow(ctx, -24 + hash(k * 3) * 52 + 4 * Math.sin(time + k * 2), -6 - u * 92, 3.2, '#e8fff6', 0.9 * Math.sin(u * Math.PI));
  }
  // (its leaf swings in, its edge turning to you)
  const w = Math.cos(open * 1.36);
  at(ctx, doorLeafPiece(), -WEST.hw + 0.5, 0, 0, w, 1);
  if (open > 0.02) {
    ctx.fillStyle = '#5a3830';
    ctx.strokeStyle = '#2c1c22';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-WEST.hw + WEST.hw * 2 * w - 1.4, -WEST.h + WEST.hw - 8, 4.4 * open, WEST.h, [2, 2, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(-WEST.hw, 0);
    ctx.scale(w, 1);
    ctx.translate(WEST.hw, 0);
    ctx.fillStyle = `rgba(20,12,24,${0.45 * open})`;
    ctx.fill(westPath());
    ctx.restore();
  }
  ctx.restore();
  at(ctx, archPiece('W', WEST), 0, 0);
  if (open > 0) glow(ctx, 4, -40, 80, '#a4f4e4', 0.22 * open);
  ctx.restore();
}
function drawEast(ctx, map, time) {
  const since = map.nqOpen ? time - (map.nqOpenAt ?? -9) : -1;
  // (the owl's eyes open first, then the leaves draw apart)
  const open = smoothU(clamp((since - 0.8) / 1.6, 0, 1));
  const eyes = since > 0.15;
  const e = S.at('east', EAST.x, EAST.y, 90);
  ctx.save();
  ctx.translate(EAST.x, EAST.y);
  ctx.save();
  ctx.clip(eastPath());
  at(ctx, eastPeekPiece(), 0, 0);
  glow(ctx, 2, -50, 56, '#ffd070', 0.4 + 0.1 * Math.sin(time * 1.6));
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.13 + k / 4) % 1;
    glow(ctx, -20 + hash(k * 5) * 42 + 3 * Math.sin(time + k), -8 - u * 80, 3, '#fff0c0', Math.sin(u * Math.PI));
  }
  if (open < 1) {
    const b = 0.5 * Math.sin(time * 1.2);
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * open * (EAST.hw + 8), 0);
      at(ctx, leafPiece(s), 0, 0);
      // (asleep, its brows going up a little if you stand there)
      at(ctx, leafEyePiece(s, eyes ? 1 : 0), s * 12, -65 + (eyes ? 0 : b * 0.6 - 0.8 * e));
      ctx.restore();
    }
  }
  ctx.restore();
  at(ctx, archPiece('E', EAST), 0, 0);
  if (eyes && open < 1) for (const s of [-1, 1]) glow(ctx, s * (12 + open * 42), -65, 20, '#ffd860', 0.6 * (1 - open));
  if (open > 0) glow(ctx, 0, -46, 88, '#ffd890', 0.36 * open);
  ctx.restore();
}

// ---------- The window ----------
function drawWindow(ctx, time, N) {
  at(ctx, sillPiece(), SILL.x, SILL.y);
  for (const s of [-1, 1]) at(ctx, curtainPiece(s), KNOT.x + s * 112, 218, 0.006 * Math.sin(time * 0.8 + s), 1 + 0.025 * Math.sin(time * 0.9 + s * 1.3), 1);
  at(ctx, rodPiece(), KNOT.x, 217);
  const e = S.at('sill', 620, G, 80);
  at(ctx, sillThingsPiece(), SILL.x, SILL.y);
  drawStargazer(ctx, SILL.x - 94, SILL.y - 10, time, e, N);
  at(ctx, spyglassPiece(), SILL.x - 48, SILL.y);
  // (the moon in its glass)
  glow(ctx, SILL.x - 24, SILL.y - 53, 9, '#ffffff', (0.4 + 0.4 * Math.sin(time * 1.3)) * Math.max(0.2, N.moon));
  candle(ctx, SILL.x - 16, SILL.y - 16, time, 0.8);
  const j = S.at('jar', 750, G, 70);
  at(ctx, starJarPiece(0), SILL.x + 50, SILL.y);
  drawJarStars(ctx, SILL.x + 50, SILL.y, time, j);
  at(ctx, starJarPiece(1), SILL.x + 50, SILL.y);
  steam(ctx, SILL.x + 97, SILL.y - 18, time, 0.3);
}

// ---------- On the walls ----------
function drawChart(ctx, time) {
  const u = (time / 4) % CONST.length;
  const on = Math.floor(u);
  ctx.save();
  ctx.translate(CHART.x, CHART.y);
  at(ctx, chartPiece(), 0, 0);
  CONST.forEach((C, i) => {
    const a = i === on ? Math.sin(clamp(u - on, 0, 1) * Math.PI) : 0;
    const L = C.pts.map(([x, y]) => [x + C.at[0], y + C.at[1]]);
    if (a > 0.02) {
      // (its line drawn from star to star)
      const n = clamp((u - on) * 2.4, 0, 1) * (L.length - 1);
      const M = L.slice(0, Math.floor(n) + 1);
      if (n % 1 > 0.01) {
        const [p, q] = [L[Math.floor(n)], L[Math.floor(n) + 1]];
        M.push([p[0] + (q[0] - p[0]) * (n % 1), p[1] + (q[1] - p[1]) * (n % 1)]);
      }
      if (M.length > 1) stroke(ctx, M, `rgba(255,240,190,${a})`, 1.4);
    }
    for (const [k, [x, y]] of [...L.slice(0, -1), ...C.more.map(([x, y]) => [x + C.at[0], y + C.at[1]])].entries()) {
      glow(ctx, x, y, 5 + 2.4 * a, '#fff0b8', 0.4 + 0.55 * a + 0.12 * Math.sin(time * 3 + k * 2 + i));
      ctx.fillStyle = '#fffbe4';
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, TAU);
      ctx.fill();
    }
  });
  ctx.restore();
}
function drawClock(ctx, time, N) {
  const sw = Math.sin(time * 2.4);
  ctx.save();
  ctx.translate(CLOCK.x, CLOCK.y);
  at(ctx, pendulumPiece(), 0, 33, sw * 0.3);
  at(ctx, clockPiece(), 0, 0);
  const shut = (time * 0.21) % 1 > 0.965;
  for (const s of [-1, 1]) {
    at(ctx, clockEyePiece(shut ? 1 : 0), s * 11.4, -24);
    if (shut) continue;
    ctx.fillStyle = '#2a1826';
    ctx.beginPath();
    ctx.arc(s * 11.4 + clamp(sw * 1.5, -1, 1) * 3, -23.6, 3.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s * 11.4 + clamp(sw * 1.5, -1, 1) * 3 - 1.3, -25, 1.2, 0, TAU);
    ctx.fill();
    if (N.dark > 0.02) shine(ctx, s * 11.4, -24, 17, 0.4 * N.dark);
  }
  // its hand goes round with her night: the full moon, the dark of it, and on
  const a = Math.PI / 2 + N.k * Math.PI * 0.5 + 0.03 * sw;
  for (const [c, w] of [['#6a4320', 4], ['#ffd888', 1.8]]) stroke(ctx, [[0, 15], [Math.cos(a) * 9.4, 15 + Math.sin(a) * 9.4]], c, w);
  ctx.fillStyle = '#ffd888';
  ctx.strokeStyle = '#6a4320';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 15, 2.8, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
function drawShelves(ctx, time) {
  // the book that comes out for a look at you
  const e = S.at('shelf', SHELF.x + 60, G, 90);
  const out = smoothU(clamp(e * 2 - 0.5, 0, 1));
  ctx.save();
  ctx.translate(SHELF.x, SHELF.y);
  at(ctx, nosyBookPiece(), 38.5, -3 * out, -0.2 * out + 0.03 * out * Math.sin(time * 7));
  at(ctx, shelfPiece(), 0, 0);
  ctx.restore();
  candle(ctx, SHELF.x + 147, SHELF.y - 15.6, time, 0.8);
  const k = S.at('keys', LOGS.x + 50, G, 70);
  at(ctx, logsPiece(), LOGS.x, LOGS.y);
  for (const [i, x] of [26, 48, 70].entries()) at(ctx, keyPiece(i), LOGS.x + x + 2.6, LOGS.y + 9.6, 0.05 * Math.sin(time * 1.4 + i) + 0.3 * k * Math.sin(time * 11 + i * 1.8));
}
function drawBoards(ctx, map, time) {
  at(ctx, boardPiece('count', 84, 40, { pegs: [-36, 36] }), COUNT.x, COUNT.y);
  drawCarved(ctx, 'VISITORS', COUNT.x, COUNT.y - 3, 10.6, 'ring');
  // (the very first notch, cut once she's beaten)
  if (map.nqOpen) {
    const k = clamp((time - (map.nqOpenAt ?? -9) - 0.6) / 0.7, 0, 1);
    if (k > 0) drawCarved(ctx, 'I', COUNT.x - 30, COUNT.y + 15, 12, 'ember', k);
  }
}
function drawBell(ctx, map, time, N, lit) {
  // (rung in a scene: swung out to each stroke, map.bellSwing, world/director.js `ring`)
  const swing = map.bellSwing ?? 0;
  const ring = clamp(Math.abs(swing) * 8, 0, 1);
  const sw = Math.sin(time * 0.7) * 0.015 + (lit > 0.01 ? Math.sin(time * 9) * 0.05 * lit : 0) + swing;
  const y = BEAM + 12;
  // its rope hangs from an arm on the yoke, so it goes up and down as the bell swings; the cadet with it
  const [ax, ay] = [BELL.x + 40 * Math.cos(sw), y + 40 * Math.sin(sw)];
  const e = S.at('ringer', BELL.rope, G, 46);
  const foot = 462 + (ay - y) * 1.4 + 0.8 * Math.sin(time * 1.7 + 4);
  const dx = 1.6 * Math.sin(time * 0.9) * (1 + 2 * e);
  const L = cr([[ax, ay], [ax + dx * 0.3, (ay + foot) / 2], [BELL.rope + dx, foot + 8]], false, 8);
  for (const [c, w] of [['#4a2c1c', 4], ['#d8b078', 2]]) stroke(ctx, L, c, w);
  drawRinger(ctx, BELL.rope + dx, foot, time, e, N, ring);
  stroke(ctx, [[BELL.rope + dx, foot - 11], [BELL.rope + dx, foot + 5]], '#4a2c1c', 4);
  stroke(ctx, [[BELL.rope + dx, foot - 11], [BELL.rope + dx, foot + 5]], '#d8b078', 2);
  drawRingerWings(ctx, BELL.rope + dx, foot);
  // (the tassel on the end)
  ctx.fillStyle = '#8478c8';
  ctx.strokeStyle = '#2a2658';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(BELL.rope + dx - 3.4, foot + 4, 6.8, 10, 2.6);
  ctx.fill();
  ctx.stroke();
  at(ctx, leverPiece(), BELL.x, y, sw);
  at(ctx, bellPiece(), BELL.x, y, sw);
  at(ctx, yokePiece(), BELL.x, y - 5);
  glow(ctx, BELL.x, y + 44, 56, '#ffd890', 0.12 + 0.2 * lit + 0.3 * ring);
}

// ---------- Her corner ----------
function drawRoost(ctx, time) {
  const e = S.at('bed', ROOST.x + 20, G, 76);
  at(ctx, roostLimbPiece(), 0, 0);
  ctx.save();
  ctx.translate(ROOST.x, ROOST.y);
  at(ctx, nestPiece(0), 0, 0);
  drawMouseInBed(ctx, 50, -24, time, e);
  const b = Math.sin(time * 1.6);
  at(ctx, quiltPiece(), 0, 3, 0, 1 + 0.008 * b, 1 + 0.04 * b);
  at(ctx, nestPiece(1), 0, 0);
  ctx.restore();
}
function drawHung(ctx, time, N) {
  const sway = (id, x) => [0.04 * Math.sin(time * (0.7 + 0.2 * hash(x)) + x), S.at(id, x, G, 40)];
  for (const [x, len, v] of CHARMS) {
    const [a, e] = sway(`c${x}`, x);
    // (they turn on their threads)
    at(ctx, charmPiece(len, v), x, BEAM + 6, a + 0.08 * e * Math.sin(time * 5), 0.72 + 0.28 * Math.cos(time * 0.6 + x), 1);
  }
  for (const [x, len] of LAVENDER) {
    const [a, e] = sway(`v${x}`, x);
    at(ctx, lavenderPiece(len), x, BEAM + 6, a + 0.1 * e * Math.sin(time * 5));
  }
  const [a, e] = sway('scarf', SCARF.x);
  at(ctx, scarfPiece(), SCARF.x, SCARF.y, a * 0.6 + 0.06 * e * Math.sin(time * 4));
  drawBat(ctx, BAT.x, BAT.y, time, S.at('bat', BAT.x, G, 52));
  // DO NOT DISTURB
  const r = 0.018 * Math.sin(time * 0.9) + 0.05 * S.at('dnd', NEST_SIGN.x, G, 40) * Math.sin(time * 4);
  const h = NEST_SIGN.y - BEAM - 6;
  ctx.save();
  ctx.translate(NEST_SIGN.x, BEAM + 6);
  ctx.rotate(r);
  for (const x of [-30, 30]) for (const [c, w] of [['#4a2c1c', 3], ['#d8b078', 1.3]]) stroke(ctx, [[x, -3], [x, h - 10]], c, w);
  at(ctx, boardPiece('dnd', 78, 33, { pegs: [-30, 30] }), 0, h);
  drawCarved(ctx, 'DO NOT', 0, h - 1.6, 9, 'ring');
  drawCarved(ctx, 'DISTURB', 0, h + 11.4, 9, 'ring');
  ctx.restore();
  // her other nightcap
  const c = S.at('cap', CAP.x, G, 56);
  ctx.save();
  ctx.translate(CAP.x, CAP.y);
  ctx.rotate(0.03 * Math.sin(time * 0.8) + 0.04 * c * Math.sin(time * 6));
  at(ctx, capPiece(0), 0, 0);
  drawDozer(ctx, 0, 27, time, c, N);
  at(ctx, capPiece(1), 0, 0);
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawLoftGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  S.tick(time, map.nqMovers);
  const N = { ...nightAt(map.nqNight), k: clamp(map.nqNight ?? 0, 0, 2) };
  const lit = clamp(map.nqLit ?? 0, 0, 1);
  const near = (x, r) => x + r > cam.x && x - r < cam.x + width;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (near(1230, 260)) drawRoost(ctx, time);
  drawPosts(ctx);
  if (near(KNOT.x, 180)) drawWindow(ctx, time, N);
  if (near(WEST.x, 100)) drawWest(ctx, time);
  if (near(DESK.x + 70, 100)) drawLedge(ctx, DESK, 'nqDesk', time);
  if (near(PERCH.x + 95, 130)) drawLedge(ctx, PERCH, 'nqPerch', time);
  if (near(EAST.x, 100)) drawEast(ctx, map, time);
  if (near(SHELF.x + 80, 110) || near(LOGS.x + 50, 80)) drawShelves(ctx, time);
  if (near(COUNT.x, 60)) drawBoards(ctx, map, time);
  if (near(CHART.x, 60)) drawChart(ctx, time);
  if (near(CLOCK.x, 60)) drawClock(ctx, time, N);
  drawHung(ctx, time, N);
  if (near(BELL.x, 80)) drawBell(ctx, map, time, N, lit);
  // the moonlight through the knothole, soft all round, and the dust turning in it
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const i = Math.min(1, Math.floor(N.k));
  for (const [v, a] of [[i, 1 - (N.k - i)], [i + 1, N.k - i]]) {
    if (a < 0.01) continue;
    ctx.globalAlpha = a * NIGHT[v].beamA * 3 * (1 + 0.07 * Math.sin(time * 0.5));
    at(ctx, shaftPiece(v, NIGHT[v].beam), 0, 0);
  }
  ctx.restore();
  for (let k = 0; k < 18; k++) {
    const v = (time * 0.035 + hash(k * 3.1)) % 1;
    const y = KNOT.y + 60 + v * (G - KNOT.y - 70);
    const half = 70 + (y - KNOT.y) * 0.45;
    glow(ctx, KNOT.x + 24 + (hash(k * 7.3) - 0.5) * half * 1.6 + Math.sin(time * 0.5 + k) * 7, y, 2.4 + 1.6 * hash(k), '#f4f0ff', 0.85 * Math.sin(Math.PI * v) * (0.6 + 0.4 * Math.sin(time * 1.7 + k * 2)) * (1 - 0.5 * N.dark));
  }
  // the floor, and what stands on it
  for (const k of [0, 1]) at(ctx, floorPiece(k), 0, G);
  at(ctx, rugPiece(), RUG.x, G);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, KNOT.x + 24, G + 10, 210, N.beam, N.beamA * 1.8, 24);
  ctx.restore();
  (map.nqPosts ?? LAMPS).forEach((lx, k) => {
    if (!near(lx, 100)) return;
    // (under the knothole the lantern hangs from the sill on a short chain, no post)
    const sill = Math.abs(lx - KNOT.x) < KNOT.r;
    const hy = sill ? SILL.y + 34 : G - 126;
    if (sill) at(ctx, chainPiece(), lx, hy - 19);
    else at(ctx, lampPostPiece(), lx - 28, G);
    const e = S.at(`l${k}`, lx, G, 36);
    if (lit > 0.01) glow(ctx, lx, hy + 22, 84, '#ffd890', 0.6 * lit * (0.92 + 0.08 * Math.sin(time * 6 + k)));
    ctx.save();
    ctx.translate(lx, hy - 4);
    ctx.rotate(Math.sin(time * 0.9 + k * 1.7) * 0.05 * (1 - lit * 0.5) + 0.1 * e * Math.sin(time * 5));
    at(ctx, lanternPiece(lit > 0.5 ? 1 : 0), 0, 26);
    ctx.restore();
  });
  if (near(SIGN.x, 60)) {
    const e = S.at('sign', SIGN.x, G, 76);
    at(ctx, signPostPiece(), SIGN.x, G);
    at(ctx, boardPiece('sign', 88, 38, { pegs: [] }), SIGN.x, G - 62);
    drawCarved(ctx, 'QUIET HOURS', SIGN.x, G - 64, 9.4, 'ring');
    drawCarved(ctx, 'DUSK TO DAWN', SIGN.x, G - 49, 7.6, 'ring');
    drawSentry(ctx, SIGN.x + 2, G - 81, time, e, N);
  }
  if (near(ROLLS.x, 50)) {
    const e = S.at('rolls', ROLLS.x, G, 46);
    for (const [k, [x, a]] of [[-11, -0.16], [-3, 0.04], [5, -0.05], [12, 0.2]].entries()) at(ctx, rollPiece(k), ROLLS.x + x, G - 10, a * (1 + 0.5 * e) + 0.06 * e * Math.sin(time * 6 + k));
    at(ctx, tubPiece(), ROLLS.x, G);
  }
  if (near(SLIPPERS.x, 40)) at(ctx, slippersPiece(), SLIPPERS.x, G + 1);
  // down, drifting off her bed
  for (let k = 0; k < 3; k++) {
    const v = (time * 0.055 + k / 3) % 1;
    const a = Math.sin(time * 1.1 + k * 2);
    ctx.save();
    ctx.globalAlpha = clamp(Math.sin(Math.PI * v) * 2, 0, 1);
    ctx.translate(ROOST.x - 70 + k * 64 + a * 13, ROOST.y + 22 + v * (G - ROOST.y - 26));
    ctx.rotate(a * 0.9);
    ctx.fillStyle = '#fff0dc';
    ctx.strokeStyle = '#8a6a5c';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.2, 6, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // the light of her night over the whole room
  const tg = ctx.createLinearGradient(0, 120, 0, G + 60);
  tg.addColorStop(0, rgba(N.tint, N.tintA));
  tg.addColorStop(1, rgba(N.tint, N.tintA * 0.6));
  ctx.fillStyle = tg;
  ctx.fillRect(cam.x, 0, width, G + 80);
  const vg = ctx.createLinearGradient(0, 120, 0, 360);
  vg.addColorStop(0, `rgba(16,10,34,${N.shade})`);
  vg.addColorStop(1, 'rgba(16,10,34,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(cam.x, 0, width, 360);
  ctx.restore();
}

// ---------- Her desk and perch ----------
const SAND = 26;
function drawHourglass(ctx, x, y, time) {
  const t = time % SAND;
  const turn = smoothU(clamp((t - SAND + 0.9) / 0.8, 0, 1));
  const u = clamp(t / (SAND - 1), 0, 1);
  ctx.save();
  ctx.translate(x, y - 14.6 - 5 * Math.sin(turn * Math.PI));
  ctx.rotate(turn * Math.PI);
  at(ctx, hourglassPiece(0), 0, 0);
  ctx.save();
  ctx.clip(glassPath());
  ctx.fillStyle = '#ffd878';
  ctx.fillRect(-8, -9 + 8 * u, 16, 9 - 8 * u);
  ctx.fillRect(-8, 11 - 8 * u, 16, 8 * u + 1);
  if (u < 1) ctx.fillRect(-0.7, -1, 1.4, 12);
  ctx.restore();
  at(ctx, hourglassPiece(1), 0, 0);
  ctx.restore();
}
// (painted with the room, before the arch over the way on, which the branch grows out from behind; so the light of her night
// falls on them too. Nothing is left for the terrain to draw)
export function drawLoftLedge() {}
function drawLedge(ctx, { x, y, w }, style, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (style === 'nqPerch') {
    const e = S.at('perch', PERCH.x + 24, PERCH.y, 60);
    at(ctx, perchPiece(Math.round(w)), 0, 0);
    glow(ctx, 24, -13, 46, '#ffd890', 0.5 + 0.05 * Math.sin(time * 7));
    at(ctx, lanternPiece(1), 24, -15.4, 0, 1 + 0.04 * e * Math.sin(time * 12), 1);
    steam(ctx, w - 27, -15, time);
  } else {
    at(ctx, deskPiece(Math.round(w)), 0, 0);
    at(ctx, quillPiece(), 100.6, -7, 0.05 * Math.sin(time * 1.1) + 0.14 * S.at('quill', DESK.x + 100, DESK.y, 40) * Math.sin(time * 7));
    at(ctx, deskThingsPiece(), 0, 0);
    // (one for her, one for a visitor, kept hot every night just in case)
    steam(ctx, 13, -16, time);
    steam(ctx, 30, -16, time + 1.3);
    glow(ctx, 70, -8, 30, '#ffe6b8', 0.2 + 0.1 * Math.sin(time * 1.5));
    // a page of the log goes over by itself
    const u = clamp(((time % 7) - 5.8) / 1.1, 0, 1);
    if (u > 0 && u < 1) at(ctx, pagePiece(), 65, -4.4 - 2 * Math.sin(u * Math.PI), (u < 0.5 ? -1 : 1) * 0.9 * Math.sin(u * Math.PI), Math.cos(u * Math.PI), 1);
    drawHourglass(ctx, w - 13, 0, time);
  }
  ctx.restore();
}
