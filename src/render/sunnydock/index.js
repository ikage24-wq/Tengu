// Sunny Dock (redesigned and repainted 2026-12-16, third of the first maps, after the Practice Field and in its manner;
// the player: "we need to do this to the first maps"; "you can freely change the layout to make it better"). The goodbye.
// The wind stopped weeks ago, so the sailors stuck here moved in: their boats are a village now, washing on the
// rigging, tomatoes up the shrouds, planks from one crow's nest to the next. Red and white here always means waiting
// for the wind: Kuro's pinwheels stand all along the quay, dead still, and spin only when you run by. Once Kuro has
// said goodbye and the first breeze has come (`map.sdBreeze`), they all turn, slowly, and the sails begin to lift.
// What moves until then goes straight up (bubbles, smoke, steam) or is worked by somebody (the ferry's wheel, the lamp).
//   layout.js where everything stands     paint.js  its colours, rope and its words, pinwheels, washing
//   sea.js    the bank, the pier, what's under it     boats.js  the two stuck boats, the bridge between
//   light.js  the lighthouse, the ferry   things.js the gate, the board of sailings, the luggage
//   back.js   the far view
//   drawDockBack   (scenery.js) the far view         drawDockStreet (town.js, every frame) notes who walks here
//   drawDockGround (scenery.js BEHIND_GROUND) the pier and what stands on it and behind it
//   drawDockLife   (scenery.js drawCritters) what moves in front
import { TAU, rgba, mixHex, clamp, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { stirrer } from '../paintedprops.js';
import { phase } from '../phase.js';
import { layoutOf, groundY, WHEELS } from './layout.js';
import { hash, at, glow, wheelPiece, stickPiece, washPiece, ROPE } from './paint.js';
import { STRIP, bankPiece, driftPiece, bedPiece, teapotPiece, lidPiece, pilePiece, pileCount, deckPiece, bollardPiece, coilPiece, polePiece, postPiece, lampPiece } from './sea.js';
import { WASH_MAST, GARDEN_MAST, washBoatPiece, gardenBoatPiece, sailPiece, pennantPiece, hammockPiece, hatPiece, bridgePiece, netPiece } from './boats.js';
import { rockPiece, towerAt, towerPiece, galleryPiece, lampRoomPiece, stepPiece, ferryPiece, paddlePiece, paddleFrontPiece, PADDLE, LAMPS, archPiece, gangwayPiece } from './light.js';
import { gatePath, gatePiece, fieldPeek, floatPiece, ROWS, boardPiece, rowPiece, luggagePiece, sackPiece, tuftPiece } from './things.js';
import { drawBack } from './back.js';

const isDock = (map) => map?.look?.painted === 'sunnydock';
const S = stirrer({ band: 60, fade: 1.6 });
const plant = (ctx, pc, x, y, r = 0, cut = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
const land = (pc) => {
  pc.plant = false; // (the ground itself, or afloat: nothing to plant it in)
  return pc;
};
function shade(ctx, x, y, rx, a = 0.2, tone = '74,44,72') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.16);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${tone},${a})`);
  g.addColorStop(0.6, `rgba(${tone},${a * 0.55})`);
  g.addColorStop(1, `rgba(${tone},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const line = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  if (pts.length === 3) ctx.quadraticCurveTo(...pts[1], ...pts[2]);
  else for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.stroke();
};
const cord = (ctx, pts, w = 2) => {
  line(ctx, pts, ROPE[3], w + 1.5);
  line(ctx, pts, ROPE[1], w);
};
const flicker = (time, ph = 0) => 0.5 + 0.28 * Math.sin(time * 5.3 + ph) + 0.22 * Math.sin(time * 9.1 + ph * 2);
// how much of the first breeze has come back, 0 to 1: let in over a few seconds, so nothing starts with a jump
const breezeOf = (map) => map.sdAir ?? 0;

export function drawDockStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isDock(map)) return false;
  map.sdYou = hero.x != null ? { x: hero.x, y: hero.y, rope: hero.rope } : null;
  const dt = clamp(time - (map.sdT ?? time), 0, 0.1);
  map.sdT = time;
  const want = hero.breezeBack ? 1 : 0;
  map.sdAir = map.sdAir == null ? want : clamp(map.sdAir + Math.sign(want - map.sdAir) * dt * 0.35, 0, 1);
  return false;
}
export function drawDockBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isDock(map)) return;
  drawBack(ctx, cam, width, height, time, layerY, map);
}

// ---------- The pinwheels ----------
// Each keeps its own turn: your running past sets it going, the breeze keeps it going, and left alone it runs down.
function drawWheel(ctx, map, id, x, y, h, s, v, time, r = 44) {
  const all = (map.sdSpin ??= {});
  const w = (all[id] ??= { a: hash(x) * 6, v: 0, t: time });
  const dt = clamp(time - w.t, 0, 0.1);
  w.t = time;
  const e = S.at(id, x, y - h * 0.4, r);
  const you = map.sdYou;
  const pace = you && w.x != null && dt > 0 ? Math.abs(you.x - w.x) / dt : 0;
  w.x = you?.x;
  const dir = v === 1 ? -1 : 1;
  const want = Math.max(breezeOf(map) * (1.5 + 0.8 * Math.sin(time * 0.35 + x * 0.01)), e * Math.min(1, pace / 120) * 15);
  w.v += (want - w.v) * Math.min(1, dt * (want > w.v ? 6 : 0.75));
  if (w.v < 0.02) w.v = 0;
  w.a = (w.a + w.v * dt * dir) % TAU;
  const lean = 0.03 * breezeOf(map) * Math.sin(time * 1.1 + x) + 0.07 * e * Math.sin(time * 9 + x) * Math.min(1, w.v / 4);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  plant(ctx, stickPiece(h), 0, 0);
  at(ctx, wheelPiece(v), 0, -h, w.a, s);
  // (turning fast, it blurs into one soft round of pink)
  const b = clamp((w.v - 6) / 9, 0, 0.5);
  if (b > 0) {
    ctx.fillStyle = `rgba(255,208,200,${b})`;
    ctx.beginPath();
    ctx.arc(0, -h, 15 * s, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- Under the pier ----------
const FISH = [[430, 40, 0], [1010, 58, 1], [1560, 44, 2], [2120, 60, 0]]; // (small, and only under the pier: they keep to its shade)
function fish(ctx, x, y, d, v, time) {
  const c = [['#ffd47c', '#f09a54'], ['#ffb4c4', '#e87c9c'], ['#c4f0e0', '#6cc4b8']][v];
  const w = Math.sin(time * 6 + x);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(d, 1);
  ctx.strokeStyle = 'rgba(44,72,108,0.75)';
  ctx.lineWidth = 1.1;
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-10, -4 + w, -13, -4.4 + w * 2);
  ctx.quadraticCurveTo(-11.4, w, -13, 4.4 + w * 2);
  ctx.quadraticCurveTo(-10, 4 + w, -6, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 4.6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.ellipse(-0.6, 0.8, 3, 1.5, 0.5 + 0.3 * w, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#34405c';
  ctx.beginPath();
  ctx.arc(4.4, -0.9, 1.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function drawUnder(ctx, map, L, cam, width, time, near) {
  const night = map.night ?? 0;
  const x0 = Math.max(L.PIER + 4, cam.x - 10);
  const x1 = cam.x + width + 10;
  if (x1 < x0) return;
  // the cut face of the water
  const g = ctx.createLinearGradient(0, L.SEA, 0, L.H + 30);
  for (const [o, d, n] of [[0, '#8ceae4', '#4468a8'], [0.3, '#58cdd8', '#2c4c90'], [0.7, '#3cacc8', '#243c78'], [1, '#3490b4', '#1e3064']]) g.addColorStop(o, mixHex(d, n, night));
  ctx.fillStyle = g;
  ctx.fillRect(x0, L.SEA, x1 - x0, L.H + 40 - L.SEA);
  // light let down between the boards
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = Math.floor((x0 - 60) / 74); k < (x1 + 40) / 74; k++) {
    const x = k * 74 + hash(k * 3) * 46;
    if (x < L.PIER + 40) continue;
    const a = (0.1 + 0.07 * Math.sin(time * 0.7 + k * 2.3)) * (1 - 0.8 * night);
    const w = 5 + hash(k * 5) * 11;
    const gg = ctx.createLinearGradient(0, L.SEA, 0, L.BED + 10);
    gg.addColorStop(0, rgba('#e8fff0', a));
    gg.addColorStop(1, rgba('#e8fff0', 0));
    ctx.fillStyle = gg;
    for (const q of [1, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(x - w * 0.4 * q, L.SEA);
      ctx.lineTo(x + w * 0.4 * q, L.SEA);
      ctx.lineTo(x + 32 + w * q, L.BED + 10);
      ctx.lineTo(x + 32 - w * q, L.BED + 10);
      ctx.fill();
    }
  }
  ctx.restore();
  for (let q = 0; q < L.W + 30; q += STRIP) if (near(q + STRIP / 2, STRIP / 2) && q + STRIP > L.PIER) at(ctx, land(bedPiece(L, q)), 0, 0);
  // the light off the ripples, wandering on the sand
  for (let k = Math.floor(x0 / 44); k < x1 / 44; k++) {
    const x = k * 44 + 8 * Math.sin(time * 0.6 + k * 1.7);
    if (x < L.PIER + 150) continue;
    ctx.strokeStyle = rgba('#fffff0', (0.22 + 0.2 * Math.sin(time * 1.1 + k * 2.1)) * (1 - 0.7 * night));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, L.BED + 12 + 6 * hash(k), 17 + 5 * Math.sin(time * 0.8 + k), 3.4, 0.08, 0.4, 3.6);
    ctx.stroke();
  }
  // the teapot, and somebody small looking out from under its lid, till you come along overhead
  const tx = 1150;
  if (near(tx, 40)) {
    const y = L.BED + 8;
    const shy = S.at('teapot', tx, L.GY, 90);
    const up = clamp(0.62 + 0.38 * Math.sin(time * 0.5), 0, 1) * (1 - Math.min(1, shy * 1.3)) * 8;
    at(ctx, teapotPiece(), tx, y);
    if (up > 0.6) for (const s of [-1, 1]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#4c3c70';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(tx + s * 3.4, y - 18.6 - up * 0.45, 2.4 * Math.min(1, up / 4), 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a2d4f';
      ctx.beginPath();
      ctx.arc(tx + s * 3.4 + 0.8 * Math.sin(time * 0.7), y - 18.4 - up * 0.45, 1.2 * Math.min(1, up / 4), 0, TAU);
      ctx.fill();
    }
    at(ctx, lidPiece(), tx, y - 18.6 - up, 0.05 * up * 0.2);
  }
  for (const [i, [x, dy, v]] of FISH.entries()) {
    const ph = time * 0.22 + i * 1.9;
    const px = x + 90 * Math.sin(ph);
    if (near(px, 20)) fish(ctx, px, L.SEA + dy - 14 + 5 * Math.sin(time * 0.7 + i), Math.cos(ph) < 0 ? -1 : 1, v, time);
  }
  for (let k = 0; k < pileCount(L); k++) {
    const p = pilePiece(L, k);
    if (near(p.x, 30)) at(ctx, land(p.pc), p.x, L.GY);
  }
  // its top: a bright line that hardly stirs, a ring round every pile
  ctx.fillStyle = rgba('#ffffff', 0.75 - 0.35 * night);
  ctx.beginPath();
  ctx.moveTo(x0, L.SEA + 2);
  for (let x = x0; x <= x1 + 8; x += 8) ctx.lineTo(x, L.SEA - 0.8 + 0.7 * Math.sin(x * 0.05 + time * 0.9) + 0.4 * Math.sin(x * 0.13 - time));
  for (let x = x1 + 8; x >= x0; x -= 8) ctx.lineTo(x, L.SEA + 1.4 + 0.7 * Math.sin(x * 0.05 + time * 0.9));
  ctx.fill();
  for (let k = 0; k < pileCount(L); k++) {
    const { x } = pilePiece(L, k);
    if (!near(x, 30)) continue;
    const u = (time * 0.24 + hash(k)) % 1;
    ctx.strokeStyle = rgba('#ffffff', 0.7 * (1 - u));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, L.SEA + 1, 9 + u * 17, 1 + u * 1.8, 0, 0, TAU);
    ctx.stroke();
  }
}

// ---------- Boats ----------
// everything afloat rises and falls by less than a pixel, and never at your feet: the ledges you stand on don't move
function wash(ctx, map, x, y, v, i, time) {
  const e = S.at(`wash${i}`, x, y - 4, 40);
  const b = breezeOf(map);
  at(ctx, washPiece(v), x, y, 0.012 * Math.sin(time * 0.7 + x) + 0.2 * e * Math.sin(time * 6 + x) + b * (-0.09 + 0.07 * Math.sin(time * 1.6 + x)));
}
// the boom's end lifts and falls with the sail once there's air in it
function drawSail(ctx, map, x, y, v, time, flip = 1) {
  const b = breezeOf(map);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((-0.1 * b + 0.02 * b * Math.sin(time * 1.3 + x)) * flip);
  ctx.scale(flip * (1 + 0.28 * b + 0.05 * b * Math.sin(time * 1.3 + x)), 1);
  at(ctx, sailPiece(v), 0, 0);
  ctx.restore();
}
function drawWash(ctx, map, L, time) {
  const x = L.WASH;
  const y = L.LINEUP;
  const b = breezeOf(map);
  drawSail(ctx, map, x + WASH_MAST + 4, y - 136, 0, time);
  at(ctx, land(washBoatPiece()), x, y);
  at(ctx, pennantPiece(), x + WASH_MAST + 1, y - 300, -b * (1.1 + 0.2 * Math.sin(time * 3)) + 0.02 * Math.sin(time));
  // smoke up the pipe, straight as a string
  for (let k = 0; k < 18; k++) {
    const u = (time * 0.06 + k / 18) % 1;
    glow(ctx, x + 112 + b * u * 40 + 2.4 * Math.sin(u * 8 + time * 0.4), y - 104 - u * 104, 7 + u * 11, '#ffffff', 0.7 * Math.sin(Math.min(1, u * 5) * 1.57) * (1 - u));
  }
  // bubbles off the tub
  for (let k = 0; k < 11; k++) {
    const u = (time * (0.08 + 0.03 * hash(k)) + hash(k * 3)) % 1;
    const q = 2 + 3.4 * hash(k * 7);
    const bx = x - 90 + (hash(k * 5) - 0.5) * 26 + 5 * Math.sin(u * 7 + k) + b * u * 60;
    const by = y - 64 - u * 170;
    const al = u > 0.94 ? (1 - u) / 0.06 : Math.min(1, u * 9);
    ctx.globalAlpha = al;
    ctx.fillStyle = 'rgba(236,248,255,0.35)';
    ctx.strokeStyle = ['rgba(255,160,210,0.95)', 'rgba(120,190,255,0.95)', 'rgba(140,220,190,0.95)'][k % 3];
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(bx, by, q, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(bx - q * 0.35, by - q * 0.4, q * 0.3, q * 0.2, -0.6, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
function drawGarden(ctx, map, L, time) {
  const x = L.GARDEN;
  const y = L.LINEUP;
  const b = breezeOf(map);
  drawSail(ctx, map, x + GARDEN_MAST + 4, y - 190, 1, time);
  at(ctx, land(gardenBoatPiece()), x, y);
  at(ctx, pennantPiece(), x + GARDEN_MAST + 1, y - 300, -b * (1.1 + 0.2 * Math.sin(time * 3 + 1)) + 0.02 * Math.sin(time + 1));
  // the sleeper: the hammock swings a hair, and a push from you running by
  const e = S.at('sleeper', x + 72, L.GY, 46);
  const snore = Math.sin(time * 1.5);
  ctx.save();
  ctx.translate(x + 72, y - 82);
  ctx.rotate(0.012 * Math.sin(time * 0.8) + 0.05 * e * Math.sin(time * 4));
  at(ctx, hammockPiece(84), -42, 0, 0, 1, 1 + 0.03 * snore);
  at(ctx, hatPiece(), -20, 12 - 1.9 * snore, -0.12 + 0.05 * snore);
  ctx.restore();
  // what they're dreaming of: a little breath of sleep, going straight up
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.24 + k / 3) % 1;
    const s = 2.6 + u * 4;
    const zx = x + 50 + 5 * Math.sin(u * 5) + b * u * 20;
    const zy = y - 84 - u * 30;
    ctx.globalAlpha = Math.sin(u * Math.PI);
    for (const [c, w] of [['#4c5484', 3.4], ['#ffffff', 1.6]]) line(ctx, [[zx - s, zy - s], [zx + s, zy - s], [zx - s, zy + s], [zx + s, zy + s]], c, w * (0.6 + u * 0.5));
    ctx.globalAlpha = 1;
  }
}
const BRIDGE_WASH = [[24, 3], [66, 0], [102, 2], [140, 1], [176, 4], [212, 2]];

// ---------- The lighthouse ----------
const towerHalf = (L, y) => towerAt((L.GY - 18 - y) / (L.GY - 18 - L.GALLERY.y - 8));
// (a step, its bracket standing against the wall at whatever height it is)
const stepOf = (L, p) => {
  const from = p.x < L.LIGHT ? 1 : -1;
  return stepPiece(p.w, from, Math.round(L.LIGHT - from * towerHalf(L, p.y + 37) - p.x));
};
function drawLight(ctx, map, L, time) {
  const x = L.LIGHT;
  const g = L.GALLERY;
  const night = map.night ?? 0;
  const foot = L.GY - 18;
  at(ctx, land(rockPiece()), x, L.GY - 3);
  at(ctx, land(towerPiece(foot - g.y - 8)), x, foot);
  at(ctx, lampRoomPiece(), x, g.y + 1);
  // the lamp, turning; its beam swings through you and away
  const turn = time * 0.8;
  const c = Math.cos(turn);
  const face = Math.max(0, Math.sin(turn));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const s of [1, -1]) {
    const w = 230 * c * s;
    const a = (0.2 + 0.3 * night) * Math.abs(c);
    const bg = ctx.createLinearGradient(x, 0, x + w, 0);
    bg.addColorStop(0, rgba('#fff4b8', a));
    bg.addColorStop(1, rgba('#fff4b8', 0));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(x, g.y - 32);
    ctx.lineTo(x + w, g.y - 58);
    ctx.lineTo(x + w, g.y - 4);
    ctx.fill();
  }
  ctx.restore();
  glow(ctx, x, g.y - 29, 20 + 22 * face, '#fff6c0', 0.5 + 0.45 * face);
  // the biggest pinwheel of all, on its roof
  drawWheel(ctx, map, 'great', x, g.y - 84, 2, 1.9, 0, time, 70);
  at(ctx, galleryPiece(g.w), g.x, g.y);
}

// ---------- The ferry ----------
function drawFerry(ctx, map, L, time) {
  const night = map.night ?? 0;
  const x = L.FERRY;
  const y = L.LINEUP + 0.5 * Math.sin(time * 0.9);
  // steam: a ring at a time, straight up out of the funnel, each one wider than the last
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.1 + k / 4) % 1;
    const q = 7 + u * 17;
    ctx.save();
    ctx.globalAlpha = Math.min(1, u * 6) * (1 - u);
    for (const [c, w] of [['rgba(164,188,224,0.8)', 7 - u * 2.4], ['#ffffff', 4.6 - u * 1.8]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(x + 33 + breezeOf(map) * u * 50, y - 186 - u * 108, q, q * 0.36, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
  at(ctx, land(ferryPiece()), x, y);
  at(ctx, paddlePiece(), x + PADDLE[0], y + PADDLE[1], time * 0.7);
  at(ctx, paddleFrontPiece(), x + PADDLE[0], y + PADDLE[1]);
  // what the wheel throws
  for (let k = 0; k < 9; k++) {
    const u = (time * 0.8 + k / 9) % 1;
    const s = k % 2 ? 1 : -1;
    ctx.fillStyle = rgba('#ffffff', 0.85 * (1 - u));
    ctx.beginPath();
    ctx.arc(x + PADDLE[0] + s * (30 + u * 18 + hash(k) * 7), y - 2 - 17 * Math.sin(u * Math.PI) * (0.5 + hash(k * 3)), 1.9 - u, 0, TAU);
    ctx.fill();
  }
  // her lamps, each on its own little beat
  const tint = ['#ffe08c', '#ffb0bc', '#b4f0dc'];
  LAMPS.forEach(([[ax, ay], [cx, cy], n], i) => {
    const mid = [(ax + cx) / 2, (ay + cy) / 2 + 13];
    line(ctx, [[x + ax, y + ay], [x + mid[0], y + mid[1]], [x + cx, y + cy]], 'rgba(84,56,74,0.85)', 1.3);
    for (let k = 1; k < n; k++) {
      const u = k / n;
      bulb(x + (1 - u) ** 2 * ax + 2 * u * (1 - u) * mid[0] + u * u * cx, y + (1 - u) ** 2 * ay + 2 * u * (1 - u) * mid[1] + u * u * cy, k + i * 8);
    }
  });
  function bulb(bx, by, k) {
    const on = 0.55 + 0.45 * Math.sin(time * 2.2 - k * 0.7);
    ctx.fillStyle = tint[k % 3];
    ctx.strokeStyle = '#8c5468';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by + 2, 2.8, 0, TAU);
    ctx.fill();
    ctx.stroke();
    glow(ctx, bx, by + 2, 8 + 4 * night, tint[k % 3], on * (0.45 + 0.5 * night));
  }
}
// her arch at the edge of the quay, the gangway up behind it
function drawArch(ctx, map, L, time, part) {
  const g = L.BOARDING;
  if (part === 'behind') {
    at(ctx, gangwayPiece(), g.x, g.y - 1);
    return;
  }
  const e = S.at('arch', g.x, g.y, 90);
  shade(ctx, g.x, g.y + 1, 52, 0.22);
  glow(ctx, g.x + 4, g.y - 46, 54, '#fff0b8', 0.2 + 0.3 * e + 0.05 * Math.sin(time * 1.6));
  plant(ctx, archPiece(), g.x, g.y);
  // lamps down both posts, a light running up them: this way
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
    const y = g.y - 16 - k * 19;
    const on = Math.max(0, Math.sin(time * 3.4 - k * 0.9)) ** 3;
    ctx.fillStyle = mixHex('#f4b45c', '#fffbd8', on);
    ctx.strokeStyle = '#8c4c44';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(g.x + s * 34, y, 3, 0, TAU);
    ctx.fill();
    ctx.stroke();
    glow(ctx, g.x + s * 34, y, 11, '#ffe494', 0.25 + 0.7 * on);
  }
}

// ---------- On the quay ----------
function drawGate(ctx, map, L, time) {
  const g = L.GATE;
  const e = S.at('gate', g.x, g.y, 90);
  shade(ctx, g.x, g.y + 1, 52, 0.22, '40,80,50');
  ctx.save();
  ctx.translate(g.x, g.y);
  ctx.save();
  ctx.clip(gatePath());
  at(ctx, fieldPeek(), clamp(((map.sdYou?.x ?? g.x) - g.x) * -0.02, -3, 3), 0);
  glow(ctx, 0, -40, 54, '#fffbe0', 0.2 + 0.3 * e + 0.05 * Math.sin(time * 1.6));
  for (let k = 0; k < 6; k++) {
    const u = (time * 0.12 + hash(k * 3)) % 1;
    ctx.fillStyle = rgba('#ffc4dc', Math.sin(u * Math.PI));
    ctx.beginPath();
    ctx.ellipse(-22 + hash(k * 5) * 40, -70 + u * 60, 1.9, 1.1, time * 1.2 + k, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  plant(ctx, gatePiece(), 0, 0);
  for (const s of [-1, 1]) at(ctx, floatPiece(s > 0 ? 1 : 0), s * 31, -89, 0.02 * Math.sin(time * 1.1 + s) + 0.2 * e * Math.sin(time * 5 + s));
  ctx.restore();
}
function drawBoard(ctx, map, L, time) {
  const x = L.BOARD;
  const y = L.GY;
  const e = S.at('board', x, y, 60);
  shade(ctx, x, y + 1, 54, 0.22);
  plant(ctx, boardPiece(), x, y);
  // the rows hang one from the next, so they swing a little more the lower they are
  ROWS.forEach((up, i) => {
    const r = (0.006 * Math.sin(time * 0.9 + i) + 0.035 * e * Math.sin(time * 4.4 - i * 0.6)) * (0.6 + i * 0.25);
    const top = i ? ROWS[i - 1] + 6 : -104;
    for (const s of [-1, 1]) cord(ctx, [[x + s * 25, y + top], [x + s * 25 - r * 18, y + up - 12]], 1.4);
    at(ctx, rowPiece(i), x, y + up + 4, r);
  });
  // the one lit lamp, over NOW
  const on = 0.5 + 0.5 * Math.sin(time * 4);
  glow(ctx, x, y - 24, 46, '#ffe08c', 0.16 + 0.2 * on, 16);
}
function drawLuggage(ctx, map, L, time) {
  const x = L.LUGGAGE;
  const y = L.GY;
  const e = S.at('luggage', x, y, 46);
  shade(ctx, x, y + 1, 54, 0.22);
  plant(ctx, luggagePiece(), x, y);
  ctx.save();
  ctx.translate(x - 21, y - 22);
  ctx.scale(1 + 0.06 * e * Math.sin(time * 8), 1 - 0.07 * e * Math.sin(time * 8) + 0.012 * Math.sin(time * 1.4));
  at(ctx, sackPiece(), 0, 0);
  ctx.restore();
  // a bit of fluff gets out
  if (e > 0.05) for (let k = 0; k < 6; k++) {
    const u = (time * 0.5 + k / 6) % 1;
    ctx.globalAlpha = e * Math.sin(u * Math.PI);
    ctx.fillStyle = k % 2 ? '#ffc4dc' : '#fff0f6';
    ctx.strokeStyle = 'rgba(200,100,150,0.7)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(x - 21 + (hash(k * 3) - 0.5) * 34 * (0.5 + u) + 3 * Math.sin(time * 2 + k), y - 62 - u * 30, 2.2 + hash(k) * 1.6, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
const POLES = [560, 1250, 1864];
const BOLLARDS = [[664, 0], [968, 1], [1184, 0], [1520, 1], [2046, 0], [2420, 1]];
// the ropes the boats are tied up by: [bollard x, the boat's end x, its height over the pier]
const MOOR = [[664, 674, 40], [968, 900, 44], [1184, 1212, 48], [2046, 2106, 44], [2420, 2432, 46]];

// ---------- The signal flags ----------
const FLAGS = [['#f05c54', '#fff8e8'], ['#ffdc6c', '#5478b8'], ['#fff8e8', '#58b8ac'], ['#5478b8', '#fff8e8'], ['#f05c54', '#ffdc6c']];
function drawFlags(ctx, map, L, time) {
  const z = L.LINE;
  const you = map.sdYou;
  const slope = (z.y2 - z.y1) / (z.x2 - z.x1);
  const on = you && you.x > z.x1 + 14 && you.x < z.x2 - 4 && Math.abs(you.y - (z.y1 + slope * (you.x - z.x1) + z.hang)) < 8;
  const sag = (u) => 9 * Math.sin(u * Math.PI) * (on ? 0.4 : 1);
  const P = (u) => [z.x1 + (z.x2 - z.x1) * u, z.y1 + (z.y2 - z.y1) * u + sag(u)];
  // the post it comes down to
  shade(ctx, z.x2 + 8, L.GY + 1, 16, 0.2);
  plant(ctx, postPiece(), z.x2 + 8, L.GY);
  for (const [c, w] of [[ROPE[3], 3.4], [ROPE[1], 1.9]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(z.x1 - 30, z.y1 + 6);
    ctx.lineTo(z.x1 - 12, z.y1 + 1);
    for (let i = 0; i <= 24; i++) ctx.lineTo(...P(i / 24));
    ctx.lineTo(z.x2 + 6, z.y2 - 1);
    ctx.stroke();
  }
  // (made fast to an iron eye in the lamp room's corner)
  ctx.fillStyle = '#5478b8';
  ctx.strokeStyle = '#243060';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(z.x1 - 31, z.y1 + 6, 3.2, 0, TAU);
  ctx.fill();
  ctx.stroke();
  const b = breezeOf(map);
  const n = 17;
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const [x, y] = P(u);
    const near = on ? Math.max(0, 1 - Math.abs(you.x - x) / 60) : 0;
    const r = 0.04 * Math.sin(time * 0.8 + i * 1.4) + near * 0.5 * Math.sin(time * 14 + i) + b * (-0.25 + 0.14 * Math.sin(time * 2 + i));
    const [c0, c1] = FLAGS[i % 5];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#54384a';
    ctx.fillStyle = c0;
    ctx.beginPath();
    if (i % 3 === 2) {
      ctx.moveTo(-6.4, 0);
      ctx.lineTo(6.4, 0);
      ctx.lineTo(0, 15);
      ctx.closePath();
    } else {
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.quadraticCurveTo(5 + Math.sin(time + i), 6, 6, 12.6);
      ctx.quadraticCurveTo(0, 13.8, -6, 12.6);
      ctx.quadraticCurveTo(-5 + Math.sin(time + i), 6, -6, 0);
    }
    ctx.stroke();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = c1;
    if (i % 3 === 0) ctx.fillRect(-7, 4.4, 14, 4);
    else if (i % 3 === 1) {
      ctx.beginPath();
      ctx.arc(0, 6.4, 3.2, 0, TAU);
      ctx.fill();
    } else ctx.fillRect(-7, 0, 14, 4);
    ctx.restore();
    ctx.restore();
  }
  // the ring you hold
  const rx = on ? you.x : z.x1;
  const ry = on ? z.y1 + slope * (you.x - z.x1) + 3 : z.y1 + 2;
  ctx.strokeStyle = '#74203c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(rx, ry + 7, 5, 6.4, on ? -0.2 : 0.06 * Math.sin(time * 1.4), 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#f05c54';
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

// the rope up the lighthouse
function drawRope(ctx, map, r, time) {
  const on = map.sdYou?.rope && Math.abs(map.sdYou.x - r.x) < 10;
  const sway = 3 * Math.sin(phase(map, 'sd:rope', time, on ? 4 : 0.8)) * (on ? 1 : 0.4);
  cord(ctx, [[r.x, r.top + 1], [r.x + sway, (r.top + r.bottom) / 2], [r.x, r.bottom]], 3.4);
  for (const dy of [-1, 3, 7]) cord(ctx, [[r.x - 6, r.top + dy + 1], [r.x + 6, r.top + dy - 1]], 2.8);
  for (let y = r.top + 26; y < r.bottom - 6; y += 22) {
    const u = (y - r.top) / (r.bottom - r.top);
    ctx.fillStyle = ROPE[2];
    ctx.strokeStyle = ROPE[3];
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(r.x + sway * 2 * u * (1 - u), y, 4.4, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}

// ---------- All of it ----------
const TUFTS = [[128, 3], [158, 0], [206, 1], [258, 4]];
const ahead = (L) => [
  () => land(bankPiece(L)), () => land(driftPiece(L)), ...Array.from({ length: Math.ceil((L.W + 30) / STRIP) }, (_, i) => () => land(deckPiece(L, i * STRIP))),
  ...Array.from({ length: Math.ceil((L.W + 30) / STRIP) }, (_, i) => () => land(bedPiece(L, i * STRIP))),
  () => land(washBoatPiece()), () => land(gardenBoatPiece()), () => bridgePiece(L.BRIDGE.w), () => land(towerPiece(L.GY - 18 - L.GALLERY.y - 8)), () => lampRoomPiece(), () => land(rockPiece()), () => galleryPiece(L.GALLERY.w),
  () => land(ferryPiece()), () => paddlePiece(), () => paddleFrontPiece(), () => archPiece(), () => gangwayPiece(), () => luggagePiece(), () => boardPiece(), ...ROWS.map((_, i) => () => rowPiece(i)),
  () => sailPiece(0), () => sailPiece(1), () => netPiece(L.NET.bottom - L.NET.top), ...[0, 1, 2].map((v) => () => wheelPiece(v)), ...[0, 1, 2, 3, 4].map((v) => () => washPiece(v)),
  ...Array.from({ length: pileCount(L) }, (_, k) => () => land(pilePiece(L, k).pc)), () => hammockPiece(84), () => gatePiece(), () => fieldPeek(),
  ...[polePiece, postPiece, lampPiece, bollardPiece, coilPiece, teapotPiece, lidPiece, hatPiece, pennantPiece, sackPiece].map((f) => () => f()),
  ...L.STEPS.map((p) => () => stepOf(L, p)), ...[...new Set(WHEELS(L).map((w) => w[1]))].map((h) => () => stickPiece(h)), () => floatPiece(0), () => floatPiece(1), ...TUFTS.map(([, v]) => () => tuftPiece(v)),
];
// The big pictures, painted one a frame as soon as the map opens, out of sight, so none holds the game up later.
function paintAhead(ctx, map, L) {
  if (map.sdAhead === true) return;
  map.sdAhead ??= ahead(L);
  const next = map.sdAhead.shift();
  if (!next) {
    map.sdAhead = true;
    return;
  }
  const pc = next();
  ctx.save();
  ctx.translate(-1e5, -1e5);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
export function drawDockGround(ctx, map, cam, width, time) {
  if (!isDock(map)) return;
  const L = layoutOf(map);
  const y = L.GY;
  const night = map.night ?? 0;
  const near = (x, r) => x + r > cam.x - 10 && x - r < cam.x + width + 10;
  S.tick(time, map.sdYou ? [map.sdYou] : []);
  paintAhead(ctx, map, L);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  // what floats and stands behind the pier
  if (near(L.WASH, 160)) drawWash(ctx, map, L, time);
  if (near(L.GARDEN, 160)) drawGarden(ctx, map, L, time);
  if (near(L.LIGHT, 250)) drawLight(ctx, map, L, time);
  if (near(L.FERRY, 200)) drawFerry(ctx, map, L, time);
  if (near(L.BOARDING.x, 90)) drawArch(ctx, map, L, time, 'behind');
  const b = L.BRIDGE;
  if (near(b.x + b.w / 2, b.w / 2 + 20)) {
    BRIDGE_WASH.forEach(([dx, v], i) => wash(ctx, map, b.x + dx, b.y + 12, v, i, time));
    at(ctx, bridgePiece(b.w), b.x, b.y);
  }
  // the sea under the pier, the pier, the bank
  drawUnder(ctx, map, L, cam, width, time, near);
  for (let q = 0; q < L.W + 30; q += STRIP) if (q + STRIP > L.PIER && near(q + STRIP / 2, STRIP / 2)) at(ctx, land(deckPiece(L, q)), 0, 0);
  if (near(260, 290)) {
    at(ctx, land(bankPiece(L)), 0, 0);
    at(ctx, land(driftPiece(L)), 0, 0);
  }
  for (const [bx, ex, up] of MOOR) if (near(bx, 90)) cord(ctx, [[bx, y - 6], [(bx + ex) / 2, y + 4 - up * 0.1], [ex, y - up]], 2.4);
  // ways up
  L.STEPS.forEach((p) => near(p.x + 40, 60) && at(ctx, stepOf(L, p), p.x, p.y));
  if (near(L.NET.x, 30)) at(ctx, netPiece(L.NET.bottom - L.NET.top), L.NET.x, L.NET.top);
  if (near(L.ROPE.x, 30)) drawRope(ctx, map, L.ROPE, time);
  if (near((L.LINE.x1 + L.LINE.x2) / 2, 200)) drawFlags(ctx, map, L, time);
  // what stands on it
  if (near(L.GATE.x, 80)) drawGate(ctx, map, L, time);
  if (near(L.BOARD, 70)) drawBoard(ctx, map, L, time);
  for (const x of POLES) if (near(x, 50)) {
    const e = S.at(`pole${x}`, x, y, 40);
    shade(ctx, x, y + 1, 16, 0.2);
    plant(ctx, polePiece(), x, y);
    at(ctx, lampPiece(), x + 19, y - 69, 0.03 * Math.sin(time * 1.1 + x) + 0.14 * e * Math.sin(time * 4.6));
    glow(ctx, x + 19, y - 56, 28, '#ffd890', 0.2 + 0.6 * night + 0.06 * flicker(time, x));
  }
  for (const [x, coil] of BOLLARDS) if (near(x, 50)) {
    shade(ctx, x, y + 1, 18, 0.2);
    if (coil) {
      shade(ctx, x + 32, y + 1, 24, 0.2);
      plant(ctx, coilPiece(), x + 32, y - 3, 0, 99);
    }
    plant(ctx, bollardPiece(), x, y);
  }
  if (near(L.LUGGAGE, 70)) drawLuggage(ctx, map, L, time);
  if (near(L.BOARDING.x, 80)) drawArch(ctx, map, L, time, 'front');
  for (const [i, [x, h, s, v]] of WHEELS(L).entries()) if (near(x, 30)) {
    shade(ctx, x, y + 1, 9, 0.18);
    drawWheel(ctx, map, `w${i}`, x, y, h, s, v, time);
  }
  ctx.restore();
}

// ---------- What stirs in front ----------
export function drawDockLife(ctx, map, cam, width, height, time) {
  if (!isDock(map)) return;
  const L = layoutOf(map);
  const near = (x, r) => x + r > cam.x - 10 && x - r < cam.x + width + 10;
  const you = map.sdYou;
  const night = map.night ?? 0;
  const b = breezeOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  // light off the water, playing up over the pier's boards and the boats
  for (let k = Math.floor(cam.x / 60); k < (cam.x + width) / 60; k++) {
    if (k * 60 < L.PIER) continue;
    const a = Math.max(0, Math.sin(time * 0.9 + k * 2.2)) * (0.5 - 0.3 * night);
    glow(ctx, k * 60 + 10 * Math.sin(time * 0.5 + k), L.GY - 12 - 30 * hash(k * 3), 15, '#f0ffff', a * 0.4, 6);
  }
  // the first breeze, once it's come: thin curls of air going by, a petal or two in them
  if (b > 0.02) for (let k = 0; k < 5; k++) {
    const u = (time * 0.11 + k / 5) % 1;
    const x = cam.x - 80 + u * (width + 160);
    const y0 = L.GY - 60 - hash(k * 3) * 190 + 10 * Math.sin(u * 7 + k);
    ctx.globalAlpha = b * 0.8 * Math.sin(u * Math.PI);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(x - 44, y0 + 3);
    ctx.bezierCurveTo(x - 20, y0 - 5, x, y0 + 5, x + 20, y0 - 2);
    ctx.bezierCurveTo(x + 32, y0 - 7, x + 26, y0 - 14, x + 20, y0 - 10);
    ctx.stroke();
    ctx.fillStyle = '#ffb4d0';
    ctx.beginPath();
    ctx.ellipse(x + 30, y0 + 6 + 4 * Math.sin(time * 2 + k), 3, 1.8, time * 2 + k, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  TUFTS.forEach(([x, v], i) => {
    if (!near(x, 30)) return;
    const e = S.at(`t${x}`, x, groundY(L, x), 26);
    const d = you ? Math.sign(x - you.x) || 1 : 1;
    plant(ctx, tuftPiece(v), x, groundY(L, x), 0.02 * Math.sin(time * 0.9 + i * 1.7) + 0.26 * e * d + 0.04 * e * Math.sin(time * 12));
  });
  ctx.restore();
}
