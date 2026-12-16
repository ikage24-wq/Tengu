// Dawnlight Beach (redesigned and repainted 2026-12-15 in the manner of the Hollow's rooms, the player: "we need to do
// this to the first maps. same prompt as the one I sent"; "you can freely change the layout to make it better"). The
// first thing a new player ever sees: the cove you wake up in, your boat thrown up on it and bursting with pink fluff,
// and the crabs already helping themselves, carrying it off over the dune to roof their castle. The wind hasn't blown in
// weeks, so nothing here is moved by wind: the sail, the windsock and the flags hang straight down, and what moves is
// the sea, the light, the fire and the few who live here: kept few on purpose (the player, 2026-12-15: "need to chill on
// the added monsters/animals/critters").
//   layout.js where everything stands      paint.js  its colours, its fluff, driftwood and shells, words laid in shells
//   land.js   the sand, the headland       things.js the boat, the castle, the camp
//   folk.js   who lives here               heights.js the climbs, the lookout, the arch
//   back.js   the far view
//   drawDawnBack   (scenery.js) the far view          drawDawnStreet (town.js, every frame) notes who walks here
//   drawDawnGround (scenery.js BEHIND_GROUND) the land and what stands on it
//   drawDawnLife   (scenery.js drawCritters) who moves about on it
import { TAU, rgba, clamp, smoothU, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { stirrer } from '../paintedprops.js';
import { WATER_BED } from '../water.js';
import { layoutOf, groundY } from './layout.js';
import { hash, at, glow, tuftPiece } from './paint.js';
import { STRIP, SHAFT, sandPiece, logPiece, grottoPiece, headlandPiece, shelfPiece, shaftPiece, windowOf } from './land.js';
import {
  riggingPiece, sailPiece, hullPiece, boatSandPiece, fluffPiece, castlePiece, doorway, GATE_AT, WINDOWS, trunkPiece, frondPiece, heartPiece, cocoPiece,
  hammockPiece, hearthPiece, potPiece, boardPiece, tallyPiece, rimPiece,
} from './things.js';
import {
  jettyPiece, ropePiece, netPiece, lookoutPiece, ladderPiece, spyglassPiece, standPiece, lampPiece, polePiece, sockPiece, postPiece, arrowPiece,
  archPath, peekPiece, ribsPiece, stringPiece,
} from './heights.js';
import { drawCrab, crabLine, drawGull, drawTurtle, drawFish, drawAnemone, reefPiece } from './folk.js';
import { leanOff } from '../turning.js';
import { drawBack } from './back.js';

const isBeach = (map) => map?.look?.painted === 'dawnbeach';
const S = stirrer({ band: 60, fade: 1.6 });
// a thing standing in its floor: cut just under the floor's line, so no bottom edge shows
const plant = (ctx, pc, x, y, r = 0, cut = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
function shade(ctx, x, y, rx, a = 0.2, tone = '120,66,84') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.2);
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
const flicker = (time, ph = 0) => 0.5 + 0.28 * Math.sin(time * 7.3 + ph) + 0.22 * Math.sin(time * 12.1 + ph * 2);

export function drawDawnStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isBeach(map)) return false;
  map.dbYou = hero.x != null ? { x: hero.x, y: hero.y, rope: hero.rope } : null;
  return false;
}
export function drawDawnBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isBeach(map)) return;
  drawBack(ctx, cam, width, height, time, layerY, map, layoutOf(map));
}

// ---------- The palms ----------
// (the first three stand at the back of the crown, in its shade)
const FRONDS = [[-1.9, 5], [-1.12, 3], [-1.5, 5], [-2.96, 2], [0.3, 2], [-2.5, 0], [-0.24, 0], [-2.1, 1], [-0.8, 1]];
function drawPalm(ctx, L, p, time) {
  const y = groundY(L, p.x);
  const e = S.at(`palm${p.x}`, p.x, y, 34);
  shade(ctx, p.x, y + 1, 26, 0.2);
  plant(ctx, trunkPiece(p.h, p.lean, 0), p.x, y);
  const [tx, ty] = [p.x + p.lean, y - p.h];
  // (no wind: each frond only breathes in the warm air, and shivers when somebody leans on the trunk)
  FRONDS.forEach(([a, v], i) => {
    const left = Math.cos(a) < 0;
    const r = 0.024 * Math.sin(time * (0.7 + 0.08 * i) + i * 1.9 + p.x) + 0.05 * e * Math.sin(time * 11 + i);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(left ? -p.s : p.s, p.s);
    ctx.rotate((left ? Math.PI - a : a) % TAU + r);
    drawPiece(ctx, frondPiece(v), 'line');
    drawPiece(ctx, frondPiece(v), 'fill');
    ctx.restore();
  });
  at(ctx, heartPiece(), tx, ty + 1, p.lean * 0.004, p.s);
  for (let k = 0; k < (p.coco ?? 0); k++) at(ctx, cocoPiece(), tx - 6 + k * 6.4, ty + 4 + (k % 2) * 3, 0.1 * e * Math.sin(time * 12 + k));
}
const trunkAt = (L, p, u) => {
  // (the same line trunkPiece paints)
  const y = groundY(L, p.x);
  const q = [[0, 0], [p.lean * 0.06, -p.h * 0.28], [p.lean * 0.4, -p.h * 0.66], [p.lean, -p.h]];
  const f = clamp(u, 0, 0.999) * 3;
  const i = Math.floor(f);
  const k = f - i;
  return { x: p.x + q[i][0] + (q[i + 1][0] - q[i][0]) * k, y: y + q[i][1] + (q[i + 1][1] - q[i][1]) * k, a: Math.atan2(q[i + 1][0] - q[i][0], -(q[i + 1][1] - q[i][1])) };
};

// ---------- The boat ----------
// the fluff pushing out of her side, and the sand along her foot (drawn again in front of a crab burrowing into it)
function burst(ctx, L, time) {
  ctx.save();
  ctx.translate(L.BOAT + 80, L.GY);
  ctx.scale(1 + 0.02 * Math.sin(time * 1.1 + 1), 1 + 0.04 * Math.sin(time * 1.1 + 1));
  plant(ctx, fluffPiece(1), 0, -9, 0, 8);
  ctx.restore();
  at(ctx, boatSandPiece(), L.BOAT, L.GY);
}
function drawBoat(ctx, map, L, time) {
  const [x, y] = [L.BOAT, L.GY];
  const sp = map.springs?.[0];
  const ago = sp?.firedAt == null ? 9 : (map.clock ?? 0) - sp.firedAt;
  const boing = ago >= 0 && ago < 1.4 ? Math.exp(-ago * 3.4) * Math.cos(ago * 15) : 0;
  const br = Math.sin(time * 1.3);
  shade(ctx, x, y + 2, 130, 0.26);
  at(ctx, riggingPiece(), x, y);
  at(ctx, sailPiece(), x - 4, y - 176, -0.16 + 0.006 * Math.sin(time * 0.6));
  const e = S.at('gull', x + 10, y - 60, 70);
  drawGull(ctx, x - 48, y - 172, time, e, { dir: 1, seed: 1 });
  at(ctx, fluffPiece(5), x + 77, y - 214, 0, 1, 1 + 0.03 * br);
  plant(ctx, hullPiece(), x, y);
  // the fluff on deck: it breathes; jumped on, it dips and wobbles back
  at(ctx, fluffPiece(0), x + 26, y - 70 + 5 * Math.max(0, boing), 0, 1 + 0.014 * br + 0.07 * boing, 1 + 0.03 * br - 0.16 * boing);
  // and more of it pushing out of her side
  burst(ctx, L, time);
  for (const [dx, v, s] of [[-150, 3, 0.8], [-96, 2, 0.9], [148, 4, 1]]) {
    const q = S.at(`f${dx}`, x + dx, y, 26);
    at(ctx, fluffPiece(v), x + dx, y + 1 - 5 * q * Math.abs(Math.sin(time * 7 + dx)), 0.1 * q * Math.sin(time * 9), s, s * (1 + 0.03 * Math.sin(time * 1.5 + dx)));
  }
}

// ---------- The castle ----------
function drawCastle(ctx, map, L, time) {
  const [x, y] = [L.CASTLE, L.GY];
  const night = map.night ?? 0;
  const e = S.at('castle', x, y, 78);
  shade(ctx, x, y + 2, 80, 0.2);
  at(ctx, castlePiece(0), x, y);
  // what they've got so far: the keep's roof is on
  at(ctx, fluffPiece(3), x + 4, y - 100, 0, 1.15, 1.15 * (1 + 0.03 * Math.sin(time * 1.4)));
  // its king, on the wall, crowned with a bottle top: he's not afraid of you (he is)
  const duck = smoothU(clamp(e * 1.7 - 0.45, 0, 1));
  const peek = smoothU(clamp(duck * 2 - 0.6, 0, 1));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 40, y - 110, 90, 110 - 28);
  ctx.clip();
  const ky = y - 29 + duck * 15;
  const you = map.dbYou;
  drawCrab(ctx, x + 12, ky, time, { v: 1, s: 1.15, up: 1 - duck, wave: clamp(1 - duck * 6, 0, 1), look: you ? clamp((you.x - x) / 80, -1, 1) : 0, seed: 3, glad: duck < 0.2 });
  // (it sits across both his eyes: there's nowhere else on a crab to put one)
  ctx.translate(x + 12.4, ky - 24.6 - 1.2 * peek * Math.abs(Math.sin(time * 3)));
  ctx.rotate(-0.08 + 0.05 * Math.sin(time * 2.2));
  ctx.scale(0.95, 0.95);
  crown(ctx);
  ctx.restore();
  at(ctx, castlePiece(1), x, y);
  at(ctx, fluffPiece(2), x + GATE_AT, y - 46, 0, 1.1, 1.1 * (1 + 0.03 * Math.sin(time * 1.6 + 1)));
  at(ctx, fluffPiece(4), x + 50, y - 43, 0, 1.2, 1.2 * (1 + 0.03 * Math.sin(time * 1.5 + 2)));
  if (night > 0.05) WINDOWS.forEach(([wx, wy], i) => glow(ctx, x + wx, y + wy, 8, '#ffd880', night * (0.7 + 0.3 * flicker(time, i * 2))));
}
function crown(ctx) {
  ctx.fillStyle = '#ffd45c';
  ctx.strokeStyle = '#94582c';
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 1);
  for (let k = 0; k <= 6; k++) ctx.lineTo(-7 + k * 2.33, k % 2 ? -4.6 : -2.2);
  ctx.lineTo(6, 1);
  ctx.quadraticCurveTo(0, 3, -6, 1);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff7c8c';
  ctx.beginPath();
  ctx.arc(0, -1, 1.4, 0, TAU);
  ctx.fill();
}
// ---------- Kuro's camp ----------
function drawFlames(ctx, x, y, time) {
  for (const [c, k, w] of [['#ff7c4c', 1, 1], ['#ffb84c', 0.74, 0.74], ['#fff0a0', 0.44, 0.46]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 10 * w, y);
    for (const [i, dx] of [-6, 0, 6].entries()) {
      const h = (12 + 7 * Math.sin(time * (6.1 + i) + i * 2.2) + (i === 1 ? 8 : 0)) * k;
      const cx = x + dx * w;
      const tip = cx + 2.4 * Math.sin(time * 5 + i * 1.7);
      ctx.bezierCurveTo(cx - 5 * w, y - h * 0.5, tip - 1.6, y - h * 0.8, tip, y - h);
      ctx.bezierCurveTo(tip + 1.8, y - h * 0.8, cx + 5 * w, y - h * 0.4, cx + 3.4 * w, y - 3 * k);
    }
    ctx.lineTo(x + 10 * w, y);
    ctx.quadraticCurveTo(x, y + 4, x - 10 * w, y);
    ctx.fill();
  }
}
function drawCamp(ctx, map, L, time, palms) {
  const [x, y] = [L.CAMP, L.GY];
  const night = map.night ?? 0;
  // her board, her seat, the fire with its coconut pot
  shade(ctx, x - 56, y + 1, 20);
  plant(ctx, boardPiece(), x - 44, y, 0.1 + 0.02 * S.at('board', x - 44, y, 30) * Math.sin(time * 9));
  const fx = x - 8;
  shade(ctx, fx, y + 1, 32, 0.2);
  plant(ctx, hearthPiece(0), fx, y);
  glow(ctx, fx, y - 12, 46 + 5 * flicker(time), '#ffb45c', 0.34 + 0.3 * night);
  drawFlames(ctx, fx, y - 1, time);
  plant(ctx, hearthPiece(1), fx, y);
  at(ctx, potPiece(), fx, y - 22 + 0.4 * Math.sin(time * 15), 0.03 * Math.sin(time * 2));
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.42 + k / 5) % 1;
    glow(ctx, fx + 4 * Math.sin(u * 4 + k * 2), y - 32 - u * 44, 4 + u * 9, '#ffffff', 0.5 * Math.sin(u * Math.PI));
  }
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.9 + k / 3) % 1;
    ctx.strokeStyle = `rgba(160,96,60,${1 - u})`;
    ctx.fillStyle = `rgba(255,240,196,${0.9 * (1 - u)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(fx - 6 + k * 6, y - 29.6 - u * 3, 1 + u * 1.8, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  const [a, b] = palms.filter((p) => p.hang);
  shade(ctx, L.TALLY, y + 1, 34, 0.18);
  plant(ctx, tallyPiece(), L.TALLY, y, 0.018 * S.at('tally', L.TALLY, y, 40) * Math.sin(time * 10));
  drawPalm(ctx, L, a, time);
  drawPalm(ctx, L, b, time);
  // the hammock between them
  const p = trunkAt(L, a, 0.34);
  const q = trunkAt(L, b, 0.4);
  const w = Math.round(q.x - p.x - 8);
  const e = S.at('hammock', (p.x + q.x) / 2, y, 50);
  at(ctx, hammockPiece(w), (p.x + q.x) / 2, (p.y + q.y) / 2, 0.02 * Math.sin(time * 1.1) + 0.05 * e * Math.sin(time * 3.4));
  // her shell lantern
  const l = trunkAt(L, a, 0.62);
  at(ctx, lampPiece(), l.x - 12, l.y, 0.05 * Math.sin(time * 1.3));
  ctx.strokeStyle = '#6c4a40';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(l.x, l.y);
  ctx.lineTo(l.x - 12, l.y);
  ctx.stroke();
  glow(ctx, l.x - 12, l.y + 14, 22, '#ffdc94', 0.4 + 0.5 * night + 0.06 * flicker(time, 4));
}
// ---------- The land, and what stands on it ----------
const TUFTS = [[478, 0], [866, 1], [952, 2], [1020, 3], [1070, 4], [1236, 0], [1410, 2], [1494, 5], [1684, 1], [1740, 3]];
const TOPTUFTS = [1812, 1852, 1990, 2034, 2100, 2156, 2270, 2384];
// The big pictures, painted one a frame as soon as the map opens, out of sight: left to be painted as they came into
// view, the headland held the game up for a quarter of a second the first time you walked to it.
const land = (pc) => {
  pc.plant = false; // (it is the ground: nothing to plant it in)
  return pc;
};
const ahead = (L) => [
  () => land(headlandPiece(L)), () => land(grottoPiece(L)), () => shaftPiece(L),
  ...Array.from({ length: Math.ceil((L.TOP.x + 60) / STRIP) }, (_, i) => () => land(sandPiece(L, i * STRIP))),
  () => castlePiece(1), () => castlePiece(0), () => hullPiece(), () => ribsPiece(), () => peekPiece(), () => lookoutPiece(L.LOOKOUT.w, L.TOP.y - L.LOOKOUT.y),
  ...[0, 1, 2, 3, 5].map((v) => () => frondPiece(v)), () => tallyPiece(), () => netPiece(L.NET.bottom - L.NET.top), () => sailPiece(),
];
function paintAhead(ctx, map, L) {
  if (map.dbAhead === true) return;
  map.dbAhead ??= ahead(L);
  const next = map.dbAhead.shift();
  if (!next) {
    map.dbAhead = true;
    return;
  }
  const pc = next();
  ctx.save();
  ctx.translate(-1e5, -1e5);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
export function drawDawnGround(ctx, map, cam, width, time) {
  if (!isBeach(map)) return;
  const L = layoutOf(map);
  const near = (x, r) => x + r > cam.x - 10 && x - r < cam.x + width + 10;
  S.tick(time, map.dbYou ? [map.dbYou] : []);
  const palms = L.PALMS;
  paintAhead(ctx, map, L);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  // the grotto first (its mouth opens on to the sand), then the sand
  if (near(L.TOP.x + 300, 380)) {
    at(ctx, land(grottoPiece(L)), 0, 0);
    drawGrotto(ctx, map, L, time);
  }
  for (const p of palms) if (p.back && near(p.x, 130)) drawPalm(ctx, L, p, time);
  for (let x0 = 0; x0 < L.TOP.x + 60; x0 += STRIP) if (near(x0 + STRIP / 2, STRIP / 2)) at(ctx, land(sandPiece(L, x0)), 0, 0);
  if (near(L.JETTY.x + 110, 160)) plant(ctx, jettyPiece(L.JETTY.w), L.JETTY.x, L.JETTY.y, 0, 90);
  for (const p of palms) if (!p.back && !p.hang && near(p.x, 130)) drawPalm(ctx, L, p, time);
  if (near(L.LOG, 100)) {
    ctx.save();
    ctx.translate(L.LOG, groundY(L, L.LOG) + 3);
    ctx.scale(0.6, 0.6);
    at(ctx, logPiece(), 0, 0);
    ctx.restore();
  }
  if (near(L.BOAT, 190)) drawBoat(ctx, map, L, time);
  if (near(L.CASTLE, 90)) drawCastle(ctx, map, L, time);
  if (near(L.TIDE.x1 + 60, 120)) {
    plant(ctx, rimPiece(0), L.TIDE.x1 - 27, L.GY, 0, 3);
    plant(ctx, rimPiece(1), L.TIDE.x2 + 27, L.GY, 0, 3);
  }
  if (near(L.CAMP, 220)) drawCamp(ctx, map, L, time, palms);
  // the headland over the grotto's roof, its shelves, the climbs
  if (near(L.TOP.x + 300, 420)) {
    for (const [i, s] of L.SHELVES.entries()) at(ctx, shelfPiece(s.w, i), s.x, s.y);
    const n = L.NET;
    ctx.save();
    ctx.translate(n.x, n.top);
    ctx.transform(1, 0, 0.004 * Math.sin(time * 0.8), 1, 0, 0);
    at(ctx, netPiece(n.bottom - n.top), 0, 4);
    ctx.restore();
    at(ctx, land(headlandPiece(L)), 0, 0);
    drawTop(ctx, map, L, time, near);
  }
  const r = L.ROPE;
  if (near(r.x, 30)) {
    const on = map.dbYou?.rope && Math.abs(map.dbYou.x - r.x) < 10;
    plant(ctx, ropePiece(r.bottom - r.top), r.x, r.top, on ? 0.006 * Math.sin(time * 5) : 0.005 * Math.sin(time * 0.7), r.bottom - r.top + 2);
  }
  ctx.restore();
}
function drawGrotto(ctx, map, L, time) {
  const px = (L.POOL.x1 + L.POOL.x2) / 2;
  const [, s1] = SHAFT(L);
  const day = 1 - 0.7 * (map.night ?? 0);
  const win = windowOf(L);
  // its light on the rock: nets of it, sliding over each other
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 1.6;
  for (let k = 0; k < 15; k++) {
    const u = k / 14;
    const x = L.TOP.x + 60 + u * 490;
    const y = L.GY - 60 - 96 * hash(k * 3);
    const d = Math.abs(x - px) / 280;
    if (Math.abs(x - win.at[0]) < 84 && y > win.at[1] - 66 && y < win.at[1] + 50) continue; // (not across the view)
    const a = 0.3 * (1 - d * 0.7) * (0.5 + 0.5 * Math.sin(time * 1.1 + k * 2.3));
    if (a < 0.02) continue;
    ctx.strokeStyle = rgba('#8cf8e4', a);
    ctx.beginPath();
    const w = 16 + 12 * hash(k);
    ctx.moveTo(x - w, y + 3 * Math.sin(time + k));
    ctx.bezierCurveTo(x - w * 0.4, y - 7 + 3 * Math.sin(time * 1.3 + k), x + w * 0.2, y + 8 + 3 * Math.sin(time * 0.9 + k * 2), x + w, y - 2 + 3 * Math.sin(time * 1.2 + k));
    ctx.stroke();
  }
  // the morning, down the skylight and across on to the pool
  // (falling past the hole in the wall, not through it)
  ctx.beginPath();
  ctx.rect(L.TOP.x - 80, L.TOP.y - 10, 800, L.GY - L.TOP.y + 40);
  win.pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
  ctx.closePath();
  ctx.clip('evenodd');
  ctx.globalAlpha = day * (0.9 + 0.1 * Math.sin(time * 0.4));
  at(ctx, shaftPiece(L), 0, 0);
  ctx.restore();
  for (let k = 0; k < 22; k++) {
    const u = (time * (0.03 + 0.02 * hash(k)) + hash(k * 3)) % 1;
    const x = s1 - 10 + (px - s1) * u + (hash(k * 5) - 0.5) * (40 + 80 * u);
    glow(ctx, x + 4 * Math.sin(time * 0.6 + k), L.TOP.y + 40 + (L.GY - L.TOP.y - 50) * u, 1.6 + hash(k * 7) * 1.4, '#fffbe0', 0.85 * Math.sin(u * Math.PI) * day);
  }
  glow(ctx, px, L.GY - 4, 130, '#7cf4e0', 0.3 + 0.07 * Math.sin(time * 0.9), 46);
  drawTurtle(ctx, L.TURTLE, L.GY + 1, time, S.at('turtle', L.TURTLE, L.GY, 80));
  // the roof drips, and the pool answers
  for (let k = 0; k < 3; k++) {
    const T = 2.7 + k * 0.9;
    const u = ((time + k * 1.3) % T) / T;
    const x = L.POOL.x1 + 26 + k * 44;
    if (u < 0.3) {
      const f = u / 0.3;
      ctx.fillStyle = 'rgba(214,255,250,0.95)';
      ctx.beginPath();
      ctx.ellipse(x, L.TOP.y + 118 + f * f * (L.POOL.y - L.TOP.y - 120), 1.3, 2.6, 0, 0, TAU);
      ctx.fill();
    }
  }
}
function drawTop(ctx, map, L, time, near) {
  const y = L.TOP.y;
  const night = map.night ?? 0;
  // the lookout, its ladder, the spyglass, shells on strings
  const o = L.LOOKOUT;
  if (near(o.x + 50, 90)) {
    shade(ctx, o.x + o.w / 2, y + 1, 60, 0.2, '40,70,60');
    plant(ctx, lookoutPiece(o.w, y - o.y), o.x, o.y, 0, y - o.y + 1);
    plant(ctx, ladderPiece(y - L.LADDER.top), L.LADDER.x, L.LADDER.top, 0, y - L.LADDER.top + 1);
    const e = S.at('look', o.x + 50, y, 70) + S.at('look2', o.x + 50, o.y, 70);
    for (const [i, dx] of [70, 82, 94, 106].entries()) at(ctx, stringPiece(2 + (i % 2), i), o.x + dx, o.y + 8, 0.015 * Math.sin(time * 0.9 + i) + 0.1 * clamp(e, 0, 1) * Math.sin(time * 6 + i * 1.4));
    at(ctx, standPiece(), o.x + 10, o.y);
    at(ctx, spyglassPiece(), o.x + 10, o.y - 26, 0.16 + 0.05 * Math.sin(time * 0.5));
    const gl = Math.max(0, Math.sin(time * 1.1)) ** 14;
    glow(ctx, o.x - 10, o.y - 29, 12, '#ffffff', gl);
    at(ctx, lampPiece(), o.x + o.w - 10, o.y - 42, 0.04 * Math.sin(time * 1.2));
    glow(ctx, o.x + o.w - 10, o.y - 28, 24, '#ffdc94', 0.3 + 0.6 * night);
  }
  // the windsock: straight down
  const k = L.SOCK;
  if (near(k.x, 30)) {
    const e = S.at('sock', k.x, y, 34);
    plant(ctx, polePiece(72), k.x, y);
    at(ctx, sockPiece(), k.x + 2, y - 69, 0.01 * Math.sin(time * 0.7) - 0.24 * e * Math.abs(Math.sin(time * 4)));
  }
  // the signpost
  const p = L.POST;
  if (near(p.x, 50)) {
    const e = S.at('post', p.x, y, 44);
    shade(ctx, p.x, y + 1, 20, 0.2, '40,70,60');
    plant(ctx, postPiece(), p.x, y);
    at(ctx, arrowPiece(0), p.x - 4, y - 58, -0.05 + 0.04 * e * Math.sin(time * 8));
    at(ctx, arrowPiece(1), p.x + 4, y - 37, 0.04 + 0.04 * e * Math.sin(time * 7 + 1));
  }
  // the arch, the meadow through it
  const g = L.GATE;
  if (near(g.x, 70)) {
    const e = S.at('gate', g.x, y, 90);
    shade(ctx, g.x, y + 1, 56, 0.22, '40,70,60');
    ctx.save();
    ctx.translate(g.x, y);
    ctx.save();
    ctx.clip(archPath());
    at(ctx, peekPiece(), clamp(((map.dbYou?.x ?? g.x) - g.x) * -0.02, -3, 3), 0);
    for (const [bx, v] of [[-23, 1], [-14, 4], [15, 2], [24, 0]]) at(ctx, tuftPiece(v), bx, 3, 0.05 * Math.sin(time * 1.4 + bx), 0.5);
    glow(ctx, 0, -40, 60, '#fffbe0', 0.22 + 0.3 * e + 0.05 * Math.sin(time * 1.6));
    ctx.restore();
    plant(ctx, ribsPiece(), 0, 0);
    for (const [i, dx] of [-15, 15].entries()) at(ctx, stringPiece(2 + i, 4 + i), dx, -81, 0.03 * Math.sin(time * 1.1 + i * 2) + 0.14 * e * Math.sin(time * 5 + i));
    ctx.restore();
    // petals finding their way out of it
    for (let i = 0; i < 7; i++) {
      const u = (time * 0.12 + i / 7) % 1;
      const a = Math.sin(u * Math.PI);
      ctx.save();
      ctx.translate(g.x - 8 - u * 84 + 8 * Math.sin(time + i * 2), y - 62 + u * 56 + 6 * Math.sin(u * 9 + i));
      ctx.rotate(time * 1.3 + i);
      ctx.fillStyle = `rgba(255,170,206,${a})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}

// ---------- Who's about ----------
// the wash of each wave up the sand, and back: where its edge has got to
const washAt = (time) => 400 + 22 * Math.sin(time * 0.8) + 7 * Math.sin(time * 0.47 + 1);
export function drawDawnLife(ctx, map, cam, width, height, time) {
  if (!isBeach(map)) return;
  const L = layoutOf(map);
  const near = (x, r) => x + r > cam.x - 10 && x - r < cam.x + width + 10;
  const you = map.dbYou;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  // the wash of the waves up the sand
  if (near(410, 120)) {
    const ex = washAt(time);
    const film = [];
    for (let x = 352; x <= ex; x += 4) film.push([x, groundY(L, x)]);
    film.push([ex, groundY(L, ex)]);
    const g = ctx.createLinearGradient(352, 0, ex, 0);
    g.addColorStop(0, 'rgba(120,224,216,0)');
    g.addColorStop(1, 'rgba(176,244,232,0.75)');
    ctx.fillStyle = g;
    ctx.beginPath();
    film.forEach(([x, y], i) => (i ? ctx.lineTo(x, y - 2.2) : ctx.moveTo(x, y - 0.5)));
    film.slice().reverse().forEach(([x, y]) => ctx.lineTo(x, y + 3));
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let k = 0; k < 6; k++) {
      const x = ex - k * 5.4;
      ctx.beginPath();
      ctx.ellipse(x, groundY(L, x) - 1.2, 4.4 - k * 0.45, 2 - k * 0.2, 0, 0, TAU);
      ctx.fill();
    }
  }
  // the crabs and your fluff
  if (near((L.ROAD[0] + L.ROAD[1]) / 2, 260)) {
    const list = crabLine(map, time, L.ROAD, you);
    const len = L.ROAD[1] - L.ROAD[0];
    // (the ones coming back walk behind the ones going)
    for (const i of list.map((_, k) => k).sort((a, b) => list[b].back - list[a].back)) {
      const c = list[i];
      // At either end it really goes in, and comes out again. At the castle it walks up to the gate, getting smaller, and
      // on into the dark of it; at the boat it burrows into the fluff.
      const p = c.inside ? smoothU(c.inside < 0.5 ? c.inside * 2 : 2 - c.inside * 2) : 0;
      const home = c.u > 0.5;
      const x = L.ROAD[0] + c.u * len + (home ? L.CASTLE + GATE_AT - L.ROAD[1] : L.BOAT + 78 - L.ROAD[0]) * Math.min(1, home ? p * 1.5 : p);
      const y = groundY(L, x) - 0.8 * (1 - c.face) - (home ? 1.4 * p : 0);
      const full = c.inside ? (c.inside < 0.5) === !c.back : !c.back;
      if (p > 0.99) continue;
      ctx.save();
      if (c.inside && home) {
        // (the gate's own edges close round it as it passes them)
        const m = 44 * (1 - smoothU(clamp((p - 0.5) / 0.3, 0, 1)));
        ctx.clip(doorway(L.CASTLE + GATE_AT, L.GY + 0.6 + m * 0.2, 8 + m, 19.4 + m));
      }
      const s = 1 - (home ? 0.5 : 0.3) * p;
      const lean = (groundY(L, x + 5) - groundY(L, x - 5)) / 10;
      if (c.sink > 0.04 && c.sink < 0.96) for (let q = 0; q < 6; q++) {
        ctx.fillStyle = 'rgba(243,207,152,0.95)';
        ctx.beginPath();
        ctx.arc(x - 13 + q * 5.2, y - 5 * Math.sin(c.sink * Math.PI) * (0.5 + hash(q)), 1.7, 0, TAU);
        ctx.fill();
      }
      drawCrab(ctx, x, y, time, { v: 0, s, step: c.step, up: full ? 1 : 0, look: c.face + ((you ? clamp((you.x - x) / 30, -1, 1) : 0) - c.face) * smoothU(c.sink), face: c.face * (1 - c.sink), walk: c.go / 40, sink: c.sink, seed: i * 1.3, lean: clamp(lean, -0.6, 0.6) * 0.6, glad: full && c.sink < 0.2 });
      if (c.sink > 0.5) {
        ctx.fillStyle = '#fce6ba';
        ctx.strokeStyle = '#c88c68';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(x, y + 0.6, 11 * c.sink, 2.6 * c.sink, 0, Math.PI, TAU);
        ctx.fill();
        ctx.stroke();
      }
      if (full) at(ctx, fluffPiece(i % 2 ? 2 : 3), x + Math.sin(lean) * 10, y - 22 * s + c.sink * 13 - 0.8 * Math.abs(Math.sin(c.step / 5.2)), 0.06 * Math.sin(c.step / 9 + i), (i % 2 ? 1 : 0.72) * s);
      if (c.inside && home && p > 0.55) {
        const g = ctx.createLinearGradient(0, L.GY - 20, 0, L.GY);
        g.addColorStop(0, '#64405a');
        g.addColorStop(1, '#a06c5c');
        ctx.globalAlpha = smoothU((p - 0.55) / 0.4);
        ctx.fillStyle = g;
        ctx.fill(doorway(L.CASTLE + GATE_AT, L.GY, 8.1, 19.5));
      }
      ctx.restore();
    }
  }
  if (map.dbCrabs?.list.some((c) => c.u * (L.ROAD[1] - L.ROAD[0]) < 45) && near(L.BOAT + 80, 60)) burst(ctx, L, time);
  // fluff drifting up off the boat, the way warm air goes
  if (near(L.BOAT + 30, 120)) for (let k = 0; k < 6; k++) {
    const u = (time * 0.055 + k / 6) % 1;
    // (it puffs up out of the heap and dwindles away: never half see-through, or its inside shows)
    const k1 = Math.min(1, u * 7, (1 - u) * 2.6);
    if (k1 > 0.06) at(ctx, fluffPiece(4), L.BOAT - 14 + hash(k * 3) * 96 + 10 * Math.sin(time * 0.6 + k * 2), L.GY - 84 - u * 150, 0.3 * Math.sin(time * 0.8 + k), (0.44 + 0.3 * hash(k)) * k1);
  }
  // grass: it leans off whoever goes through it
  const tuft = (x, y, v, i) => {
    const e = S.at(`t${x}`, x, y, 26);
    const d = you ? leanOff(x, you.x) : 1;
    plant(ctx, tuftPiece(v), x, y, 0.02 * Math.sin(time * 0.9 + i * 1.7) + 0.26 * e * d + 0.04 * e * Math.sin(time * 12));
  };
  TUFTS.forEach(([x, v], i) => near(x, 30) && tuft(x, groundY(L, x), v, i));
  TOPTUFTS.forEach((x, i) => near(x, 30) && tuft(x, L.TOP.y, i % 6, i));
  ctx.restore();
}

// ---------- Under the water (water.js WATER_BED: in the water's body, behind whoever wades) ----------
WATER_BED.push((ctx, map, w, cam, time) => {
  if (!isBeach(map)) return;
  const L = layoutOf(map);
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (w === L.SEA || w.kind === 'sea') {
    for (const [x, v, s] of [[38, 0, 1], [168, 1, 0.86], [236, 0, 0.62]]) at(ctx, reefPiece(v), x, groundY(L, x) - 2, 0, s);
    for (let k = 0; k < 7; k++) {
      const x = 96 + k * 6;
      const h = 30 + 14 * hash(k);
      const y = groundY(L, x);
      ctx.strokeStyle = k % 2 ? '#3c9c74' : '#74c47c';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 5 * Math.sin(time * 1.1 + k), y - h * 0.4, x - 6 * Math.sin(time * 1.1 + k), y - h * 0.7, x + 6 * Math.sin(time * 1.1 + k + 0.8), y - h);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) drawFish(ctx, 130 + k * 7, 836 + k * 7, 84 - k * 6, 8, time, 0, 0.5, k * 0.42, 0.7);
  } else if (w.kind === 'tide') {
    drawAnemone(ctx, 1292, 818, time, S.at('an0', 1292, L.GY, 40), 0);
    drawAnemone(ctx, 1309, 819, time, S.at('an1', 1309, L.GY, 40), 2, 0.8);
    drawAnemone(ctx, 1350, 818, time, S.at('an2', 1350, L.GY, 40), 1);
  } else if (w.kind === 'grotto') {
    for (let k = 0; k < 3; k++) {
      const T = 2.7 + k * 0.9;
      const u = ((time + k * 1.3) % T) / T;
      if (u > 0.3 && u < 0.8) {
        const v = (u - 0.3) / 0.5;
        ctx.strokeStyle = `rgba(226,255,250,${0.8 * (1 - v)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(L.POOL.x1 + 26 + k * 44, w.y + 2, 3 + v * 16, 0.8 + v * 2, 0, 0, TAU);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
});
