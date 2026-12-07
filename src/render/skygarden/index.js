// The Mochi Garden, "Mind the Edge" (remade from scratch 2026-12-07 from the player's pick, round three's B expanded;
// docs/remakes/mochi-garden.md; world/garden.js gardenMap, `painted: 'skygarden'`). The garden floats: a home island
// with the nursery, an open meadow for laps and a playground at the beanstalk's foot; the crater lake spilling off
// the east edge into a rain-cloud pool; the Lookout up the beanstalk with kites, a glide board and a rainbow slide
// back down into the lake; a rope bridge from the Cloud Lift, with a net under it, JUST IN CASE.
//   drawSkyBack    the far view (back.js; scenery.js)
//   drawSkyGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the dock and its balloon
//                  lift, the cloud bank and the pool's basin, the island, the lake and the pool, the falls, the
//                  Lookout and its things, the beanstalk, the rainbow, the jetty, the bridge and the net, the nest,
//                  the signs, the cloud steps and the Perch
//   drawSkyStreet  (town.js drawStreet, every frame): notes where you are, for the grass and the leaves to part
//   drawSkyLife    over it (still behind the walkers): grass and flowers swaying and parting, roots dangling,
//                  pebbles floating under the island, the falls' spray rising, kites, the windsock, splashes, drizzle
//   drawSkyFront   in front of the walkers: the lake's and the pool's water round whoever is in it
// Everything still is painted once (bossart/kit.js pieces); only what moves is drawn each frame, and every position
// is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, rgba, mixHex, drawPiece, drawPieceRows, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords } from '../lettering.js';
import { layoutOf, islandBottom } from './layout.js';
import {
  islandPiece, lookoutPiece, lookoutDepth, dockPiece, basketPiece, liftLanternPiece, balloonPiece, plankRowPiece, postPiece, signPiece, tagPiece,
  lostFoundPiece, stalkPiece, rainbowPiece, jettyPiece, bankPiece, stepPiece, perchPiece, perchFlagAt, pennantPiece, pinStickPiece, pinWheelPiece, swimRingPiece, beachBallPiece, puffPiece, nestPiece,
  telescopePiece, benchPiece, windsockPolePiece, sockPiece, glideBoardPiece, kitePiece, lanternPiece, rainCloudPiece,
  rootPiece, pebblePiece, tuftPiece, flowerPiece, vinePiece, crystalSpots, lineAt, ROPE, WATER, CLOUD, SAKURA, INK,
} from './pieces.js';
import { drawSkyFar } from './back.js';
import { driftOffset } from '../../world/physics.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let BANKS = [];
let TUFTS = [];
let ROOTS = [];
let PEBBLES = [];
let VINES = [];
let GLINTS = [];
let WISPS = [];
const isSky = (map) => map?.look?.painted === 'skygarden';
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
// The ground itself (the island, the dock, the cloud bank): never cut as if it were a prop standing on a floor.
const mass = (ctx, pc) => {
  pc.plant = false;
  both(ctx, pc);
};
const at = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, pc);
  ctx.restore();
};
// Planted: a prop standing on a floor is cut at the floor line, its body running on below it (the player, 2026-12-06).
const PLANT = 2;
const plant = (ctx, pc, x, y, r = 0, cut = PLANT) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
const vis = (cam, width, x0, x1) => x1 - cam.x > -80 && x0 - cam.x < width + 80;
const visY = (cam, y0, y1) => y1 - cam.y > -80 && y0 - cam.y < 360 + 80;
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// (how dark it is, for the lamps and the water)
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));

function use(map) {
  L = layoutOf(map);
  if (LKEY === L.key) return;
  LKEY = L.key;
  // the island in stretches (no seams: one outline cut to each), the cloud mass in the east the same way
  STRETCHES = [];
  for (let x = L.ISLAND.x0 - 20; x < L.ISLAND.x1 + 20; x += 600) STRETCHES.push([x, Math.min(x + 600, L.ISLAND.x1 + 20)]);
  BANKS = [];
  for (let x = L.POOL.x1 - 270; x < L.WIDTH; x += 600) BANKS.push([x, Math.min(x + 600, L.WIDTH)]);
  const r = rng(4242);
  // grass tufts and flower clusters along the island's grass (not in doorways or the lake), and the Lookout's
  TUFTS = [];
  const clear = (x) => Math.abs(x - L.NURSERY) > 24 && !(x > L.LAKE.x1 - 6 && x < L.LAKE.x2 + 6) && Math.abs(x - L.STALK.x) > 16;
  for (let x = L.ISLAND.x0 + 10; x < L.ISLAND.x1 - 8; x += 22 + r() * 20) if (clear(x)) TUFTS.push({ x, y: L.TOP, k: Math.floor(r() * 6), flower: r() < 0.22 });
  for (let x = L.LOOKOUT.x0 + 8; x < L.LOOKOUT.x1 - 8; x += 24 + r() * 22) TUFTS.push({ x, y: L.LOOKOUT.y, k: Math.floor(r() * 6), flower: r() < 0.3 });
  // roots dangling from the underside, and pebbles floating under it, bobbing
  ROOTS = [];
  for (let x = L.ISLAND.x0 + 60; x < L.ISLAND.x1 - 40; x += 70 + r() * 80) ROOTS.push({ x, y: islandBottom(L, x) - 6, len: 18 + r() * 46, k: Math.floor(r() * 5) });
  for (let x = L.LOOKOUT.x0 + 60; x < L.LOOKOUT.x1 - 40; x += 90 + r() * 70) ROOTS.push({ x, y: L.LOOKOUT.y + lookoutDepth((x - L.LOOKOUT.x0) / (L.LOOKOUT.x1 - L.LOOKOUT.x0)) * 0.94 - 9, len: 14 + r() * 30, k: Math.floor(r() * 5) });
  // vines hanging over the clay from the grass lip, in loose groups, and down the island's two sides and the Lookout's
  VINES = [];
  for (let x = L.ISLAND.x0 + 30; x < L.ISLAND.x1 - 20; x += 60 + r() * 220) {
    if (x > L.LAKE.x1 - 10 && x < L.LAKE.x2 + 10) continue;
    for (let i = 0, n = 1 + Math.floor(r() * 3); i < n; i++) VINES.push({ x: x + i * (7 + r() * 6), y: L.TOP + 10, len: Math.round(18 + r() * 52), k: Math.floor(r() * 5) });
  }
  for (const x of [L.ISLAND.x0 + 3, L.ISLAND.x1 - 3]) VINES.push({ x, y: L.TOP + 8, len: 96, k: 2 });
  for (let x = L.LOOKOUT.x0 + 40; x < L.LOOKOUT.x1 - 30; x += 110 + r() * 120) VINES.push({ x, y: L.LOOKOUT.y + 10, len: Math.round(16 + r() * 36), k: Math.floor(r() * 5) });
  GLINTS = crystalSpots(L);
  // wisps of cloud fluff drifting slowly across the cloud dock's and the cloud bank's sides (and under the pool), each
  // in its own lane, fading in and out at the lane's ends: the clouds are soft and alive, never a painted wall
  WISPS = [];
  const lanes = [
    [L.DOCK.x0 - 60, L.DOCK.x1 - 30, L.TOP + 40, L.H - 30],
    [L.POOL.x1 + 30, L.POOL.x2 - 10, L.POOL.bed + 40, L.H - 30],
    [L.POOL.x2 + 20, L.WIDTH - 10, L.RIM + 40, L.H - 30],
  ];
  for (const [x0, x1, y0, y1] of lanes) {
    for (let y = y0; y < y1; y += 36 + r() * 22) {
      for (let n = 0, m = 1 + Math.floor((x1 - x0) / 190); n < m; n++) WISPS.push({ x0, x1, y: y + r() * 14, ph: r(), v: 6 + r() * 7, s: 0.7 + r() * 0.6, dir: r() < 0.5 ? -1 : 1 });
    }
  }
  PEBBLES = [];
  for (let i = 0; i < 11; i++) {
    const x = L.ISLAND.x0 + 160 + r() * (L.ISLAND.x1 - L.ISLAND.x0 - 320);
    PEBBLES.push({ x, y: islandBottom(L, x) + 24 + r() * 90, k: i % 6, ph: r() * TAU });
  }
}

// ---------- the street pass: where you are ----------
export function drawSkyStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isSky(map)) return false;
  use(map);
  map.sgYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.TOP } : null;
  return false;
}

// ---------- the far view ----------
export function drawSkyBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isSky(map)) return;
  use(map);
  drawSkyFar(ctx, cam, width, height, time, map, L);
  // near: big soft clouds drifting by under the island
  const f = 0.3;
  // (and a few up high, drifting past the Perch and the Lookout)
  const high = [L.PERCH.y - 150, L.LOOKOUT.y - 170, L.LOOKOUT.y - 60, L.RIM - 230, L.RIM - 150, L.PERCH.y - 40];
  for (let i = 0; i < 11; i++) {
    const sp = width + 600;
    const x = (((i * 470 + 200 - cam.x * f + time * (5 + i * 2)) % sp) + sp) % sp - 300;
    const y = (i < 5 ? L.TOP + 380 + (i % 3) * 110 : high[i - 5]) - cam.y * 0.92 + Math.sin(time * 0.5 + i) * 3;
    ctx.save();
    ctx.globalAlpha = 0.85 - nightOf(map) * 0.3;
    at(ctx, puffPiece(i), x, y, 0, 1.4 + (i % 2) * 0.5);
    ctx.restore();
  }
}

// ---------- behind the walkers ----------
export function drawSkyGround(ctx, map, cam, width, time) {
  if (!isSky(map)) return;
  use(map);
  const night = nightOf(map);
  const clock = map.clock ?? time;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the cloud dock at the west end and its deck
  if (vis(cam, width, L.DOCK.x0 - 80, L.DOCK.x1 + 20)) mass(ctx, dockPiece(L.DOCK.x0, L.DOCK.x1, L.TOP, L.NETY, L.H));
  // the cloud mass in the east: the pool's basin and the bank
  for (const [x0, x1] of BANKS) if (vis(cam, width, x0 - 40, x1 + 40)) mass(ctx, bankPiece(L, x0, x1));
  // the island
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) mass(ctx, islandPiece(L, x0, x1));
  // the lake and the pool
  drawWater(ctx, L.LAKE, cam, width, time, night, 'lake');
  // (the pool's swim ring and beach ball, bobbing and drifting about, half sunk by the water drawn over them)
  if (vis(cam, width, L.POOL.x1, L.POOL.x2)) {
    const mid = (L.POOL.x1 + L.POOL.x2) / 2;
    // (each in its own half of the pool, so they never ride up on each other)
    at(ctx, swimRingPiece(), (L.POOL.x1 + mid) / 2 + Math.sin(time * 0.21) * 70, L.POOL.y - 2 + Math.sin(time * 1.7) * 1.2, Math.sin(time * 1.3) * 0.06);
    at(ctx, beachBallPiece(), (mid + L.POOL.x2) / 2 - 20 + Math.sin(time * 0.17 + 2) * 60, L.POOL.y - 5 + Math.sin(time * 1.9 + 1) * 1.4, time * 0.5 + Math.sin(time * 0.17 + 2) * 2);
  }
  drawWater(ctx, L.POOL, cam, width, time, night, 'pool');
  // the spill over the rim and the falls down the island's side
  if (vis(cam, width, L.LAKE.x2 - 20, L.FALLS.x + 60)) drawFalls(ctx, time);
  // the jetty
  if (L.JETTY && vis(cam, width, L.JETTY.x0, L.JETTY.x1)) at(ctx, jettyPiece(L.JETTY.x0, L.JETTY.x1 - L.JETTY.x0, L.JETTY.y, (x) => lineAt(L.TERRAIN, x)), L.JETTY.x0, L.JETTY.y);
  // the signs on the grass
  if (vis(cam, width, L.EDGE_SIGN - 60, L.EDGE_SIGN + 60)) plant(ctx, signPiece('edge', 'MIND THE EDGE', "(they can fly, it's fine)", 'sgEdge', 34, 70), L.EDGE_SIGN, L.TOP, Math.sin(time * 1.1) * 0.012);
  if (vis(cam, width, L.RIM_SIGN - 50, L.RIM_SIGN + 50)) plant(ctx, signPiece('rim', 'THE FALLS →', '(wheee)', 'sgEdge', 26, 52), L.RIM_SIGN, L.TOP, Math.sin(time * 1.7) * 0.015);
  // the bridge and the net under it
  drawBridge(ctx, cam, width, time);
  drawNet(ctx, map, cam, width, time, clock);
  // the balloon lift
  if (L.GATE && vis(cam, width, L.GATE.x - 50, L.GATE.x + 50)) drawLift(ctx, time, night);
  // the Lookout and the rainbow (the beanstalk: drawSkyLife)
  drawLookout(ctx, map, cam, width, time, night);
  if (vis(cam, width, L.RAINBOW.x0 - 40, L.RAINBOW.x1 + 40)) both(ctx, rainbowPiece());
  // the rain-cloud over the pool, and the cloud steps and the Perch
  if (vis(cam, width, L.POOL.x1, L.POOL.x2 + 60)) at(ctx, rainCloudPiece(), (L.POOL.x1 + L.POOL.x2) / 2 + 40, L.TOP - 70 + Math.sin(time * 0.6) * 3);
  for (const [k, s] of L.STEPS.entries()) {
    const o = s.drift ? driftOffset({ drift: s.drift }, clock) : 0;
    if (vis(cam, width, s.x0 + o - 30, s.x1 + o + 30)) at(ctx, stepPiece(s.x1 - s.x0, k), s.x0 + o, s.y);
  }
  if (L.PERCH && vis(cam, width, L.PERCH.x0 - 30, L.PERCH.x1)) {
    const pw = L.PERCH.x1 - L.PERCH.x0;
    at(ctx, perchPiece(pw), L.PERCH.x0, L.PERCH.y);
    // its pennant flutters in the high wind, swinging out from the pole and back
    const [fx, fy] = perchFlagAt(pw);
    at(ctx, pennantPiece(), L.PERCH.x0 + fx, L.PERCH.y + fy, Math.sin(time * 3.1) * 0.12 + Math.sin(time * 7.3) * 0.04, 1, 1 + Math.sin(time * 5.2) * 0.06);
    // bunting strung from the pennant's pole to the Perch's far end, its little flags flapping
    const ax = L.PERCH.x0 + fx;
    const ay = L.PERCH.y + fy + 16;
    const bx = L.PERCH.x1 - 26;
    const by = L.PERCH.y - 12;
    // (tied to a little post of its own at the far end)
    plant(ctx, pinStickPiece(22), bx, L.PERCH.y);
    const sag = 18 + Math.sin(time * 1.4) * 3;
    const at2 = (u) => [ax + (bx - ax) * u, ay + (by - ay) * u + sag * 4 * u * (1 - u)];
    ctx.strokeStyle = ROPE[3];
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) ctx[i ? 'lineTo' : 'moveTo'](...at2(i / 16));
    ctx.stroke();
    const cols = ['#ff9ab8', '#ffd86a', '#a8dcf8', '#c8f0a8', '#cab8f4'];
    for (let i = 1; i < 10; i++) {
      const [x, y] = at2(i / 10);
      const fl = Math.sin(time * 4.2 + i * 1.3) * 2.6;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.quadraticCurveTo(x + fl * 0.5, y + 6, x + fl, y + 11);
      ctx.quadraticCurveTo(x + fl * 0.5 + 1, y + 6, x + 5, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // the pinwheels in the cloud bank, each spinning at its own pace, quicker in the gusts
  for (const [k, [x, h]] of L.PINWHEELS.entries()) {
    if (!vis(cam, width, x - 20, x + 20)) continue;
    plant(ctx, pinStickPiece(h), x, L.RIM);
    const spin = time * (2.2 + k * 0.45) + Math.sin(time * 0.6 + k * 1.9) * 1.6;
    at(ctx, pinWheelPiece(k), x, L.RIM - h, spin * (k % 2 ? -1 : 1));
  }
  ctx.restore();
}

// The water in a bowl (`w`: its banks, surface and bed): see-through blue going deeper, a lit surface line, glints
// sliding along it; the lake has lily pads.
function drawWater(ctx, w, cam, width, time, night, kind) {
  if (!w || !vis(cam, width, w.x1, w.x2)) return;
  const swell = (x) => Math.sin(x * 0.05 + time * 1.6) * 0.8 + Math.sin(x * 0.021 - time * 0.9) * 0.6;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w.x1, w.y + swell(w.x1));
  for (let x = w.x1; x <= w.x2; x += 6) ctx.lineTo(x, w.y + swell(x));
  ctx.lineTo(w.x2, w.y);
  for (let x = w.x2; x >= w.x1; x -= 6) ctx.lineTo(x, Math.max(w.y, lineAt(L.TERRAIN, x) + 2));
  ctx.closePath();
  const g = ctx.createLinearGradient(0, w.y, 0, w.bed + 10);
  const c = kind === 'pool' ? ['#e8f8ff', '#b4e4f6', '#8ac8e8'] : [WATER[1], WATER[2], WATER[4]];
  g.addColorStop(0, rgba(mixHex(c[0], '#6a6aa8', night * 0.5), 0.85));
  g.addColorStop(0.4, rgba(mixHex(c[1], '#5a5a98', night * 0.5), 0.8));
  g.addColorStop(1, rgba(mixHex(c[2], '#3a3a78', night * 0.5), 0.9));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  // light ripples drifting across the body
  ctx.strokeStyle = rgba('#ffffff', 0.25);
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const y = w.y + 10 + i * 14;
    const off = (time * (8 + i * 2)) % 60;
    ctx.beginPath();
    for (let x = w.x1 - 60 + off; x < w.x2; x += 60) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 10, y - 2, x + 20, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  // the surface: a bright line and glints sliding along it
  ctx.strokeStyle = rgba('#ffffff', 0.85);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let x = w.x1 + 3; x <= w.x2 - 3; x += 6) (x === w.x1 + 3 ? ctx.moveTo(x, w.y + swell(x)) : ctx.lineTo(x, w.y + swell(x)));
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const u = ((time * 0.05 + i * 0.21) % 1);
    const x = w.x1 + 10 + u * (w.x2 - w.x1 - 20);
    ctx.fillStyle = rgba('#ffffff', 0.7 * Math.sin(Math.PI * u));
    ctx.fillRect(x - 4, w.y + 2 + swell(x), 8, 1.2);
  }
  if (kind === 'lake') {
    // lily pads riding the swell, one with a flower
    for (const [k, u] of [[0, 0.3], [1, 0.52], [2, 0.7]]) {
      const x = w.x1 + u * (w.x2 - w.x1);
      const y = w.y + swell(x) + 0.5;
      ctx.fillStyle = '#9ed67a';
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 3, Math.sin(time * 0.6 + k) * 0.05, 0.25, TAU - 0.05);
      ctx.lineTo(x, y);
      ctx.fill();
      ctx.strokeStyle = '#6aa25c';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      if (k === 1) {
        ctx.fillStyle = SAKURA[1];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * TAU;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 2.6, y - 3 + Math.sin(a) * 1.2, 2.4, 1.6, a, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = '#ffd86a';
        ctx.beginPath();
        ctx.arc(x, y - 3, 1.2, 0, TAU);
        ctx.fill();
      }
    }
  }
}

// The spill: the lake running out east in a shallow channel over the rim, and the falls down the island's side into
// the pool, streaks sliding down it, foam at its foot.
function drawFalls(ctx, time) {
  const x0 = L.LAKE.x2 - 4;
  const x1 = L.FALLS.x;
  const top = L.TOP;
  ctx.fillStyle = rgba(WATER[2], 0.85);
  ctx.beginPath();
  ctx.moveTo(x0, top - 0.5);
  ctx.lineTo(x1 + 1, top + 1);
  ctx.lineTo(x1 + 1, top + 5);
  ctx.lineTo(x0, top + 4);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const u = (time * 0.9 + i / 4) % 1;
    ctx.fillStyle = rgba('#ffffff', 0.8 * Math.sin(Math.PI * u));
    ctx.fillRect(x0 + u * (x1 - x0) - 3, top + 1.2, 6, 1);
  }
  // the sheet: out from the lip and down, a little wider as it falls
  const foot = L.FALLS.foot;
  const xOf = (y) => x1 + 2 + 16 * Math.sqrt(Math.max(0, (y - top) / (foot - top)));
  const wOf = (y) => 8 + 10 * ((y - top) / (foot - top));
  ctx.beginPath();
  for (let y = top; y <= foot; y += 10) ctx.lineTo(xOf(y) - wOf(y) / 2, y);
  for (let y = foot; y >= top; y -= 10) ctx.lineTo(xOf(y) + wOf(y) / 2, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(x1, 0, x1 + 30, 0);
  g.addColorStop(0, rgba('#e8fbff', 0.85));
  g.addColorStop(0.5, rgba(WATER[1], 0.9));
  g.addColorStop(1, rgba(WATER[2], 0.85));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba('#7ab8d8', 0.6);
  ctx.lineWidth = 0.9;
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const u = (time * 0.55 + i / 9) % 1;
    const y = top + u * (foot - top);
    const x = xOf(y) + ((i % 3) - 1) * wOf(y) * 0.25;
    ctx.fillStyle = rgba('#ffffff', 0.75 * Math.sin(Math.PI * u));
    ctx.fillRect(x - 1, y, 2, 10 + u * 8);
  }
  // foam at its foot
  for (let i = 0; i < 6; i++) {
    const a = time * 2 + i * 1.1;
    const x = xOf(foot) + Math.cos(a) * (8 + i * 2);
    ctx.fillStyle = rgba('#ffffff', 0.75);
    ctx.beginPath();
    ctx.ellipse(x, foot + 1 + Math.sin(a * 1.3) * 1.2, 5 + (i % 3), 2.4, 0, 0, TAU);
    ctx.fill();
  }
}

// The rope bridge: posts at each end, the planks, the hand ropes sagging and swaying, their hangers.
function drawBridge(ctx, cam, width, time) {
  const B = L.BRIDGE;
  if (!B || !vis(cam, width, B.x0 - 20, B.x1 + 20)) return;
  const sway = Math.sin(time * 1.2) * 1.5;
  for (const side of [-1, 1]) {
    // (the far rope a little higher and paler, behind)
    const h = side < 0 ? 30 : 26;
    const sag = 12 + sway * (side < 0 ? 0.6 : 1);
    ctx.strokeStyle = side < 0 ? rgba(ROPE[3], 0.6) : ROPE[3];
    ctx.lineWidth = side < 0 ? 1.4 : 2;
    ctx.beginPath();
    ctx.moveTo(B.x0, B.y - h);
    ctx.quadraticCurveTo((B.x0 + B.x1) / 2, B.y - h + sag * 2, B.x1, B.y - h);
    ctx.stroke();
    if (side > 0) {
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = rgba(ROPE[3], 0.8);
      for (let x = B.x0 + 40; x < B.x1 - 20; x += 40) {
        const u = (x - B.x0) / (B.x1 - B.x0);
        const ry = B.y - h + sag * 2 * 2 * u * (1 - u);
        ctx.beginPath();
        ctx.moveTo(x, ry);
        ctx.lineTo(x, B.y + 1);
        ctx.stroke();
      }
    }
  }
  at(ctx, plankRowPiece(B.x1 - B.x0), B.x0, B.y);
  plant(ctx, postPiece(34), B.x0 + 4, B.y);
  plant(ctx, postPiece(34), B.x1 + 2, B.y);
}

// The net under the bridge: a top rope from the dock's long piling to a ring in the island's side, the mesh sagging
// down to the walked line, the lost & found basket and the tag. Wherever it bounces someone it dips and springs back,
// and a BOING pops up there.
function drawNet(ctx, map, cam, width, time, clock) {
  const N = L.NET;
  if (!vis(cam, width, N.x0 - 20, N.x1 + 20) || !visY(cam, L.TOP + 200, L.TOP + 320)) return;
  const sp = N.spring;
  const since = sp?.firedAt == null ? 9 : Math.max(0, clock - sp.firedAt);
  const hit = sp?.firedX ?? sp?.x ?? 0;
  const dipAt = (x) => (sp ? 10 * Math.exp(-since * 3.5) * Math.cos(since * 13) * Math.exp(-(((x - hit) / 120) ** 2)) : 0);
  const topY = L.NETY - 14;
  const bot = (x) => lineAt(L.TERRAIN, x) + dipAt(x) + 3;
  ctx.strokeStyle = rgba(ROPE[3], 0.85);
  ctx.lineWidth = 0.9;
  // the mesh: diagonals both ways between the top rope and the sagging bottom
  ctx.beginPath();
  for (let x = N.x0 - 40; x < N.x1; x += 20) {
    for (const d of [1, -1]) {
      const a = x;
      const b = x + d * 40;
      if (Math.max(a, b) < N.x0 || Math.min(a, b) > N.x1) continue;
      const ca = Math.max(N.x0, Math.min(N.x1, a));
      const cb = Math.max(N.x0, Math.min(N.x1, b));
      ctx.moveTo(ca, topY + (ca - a) * 0 + (a === ca ? 0 : (bot(ca) - topY) * Math.abs(ca - a) / 40));
      ctx.lineTo(cb, bot(cb) - (b === cb ? 0 : (bot(cb) - topY) * Math.abs(cb - b) / 40));
    }
  }
  ctx.stroke();
  ctx.strokeStyle = ROPE[3];
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let x = N.x0; x <= N.x1; x += 10) (x === N.x0 ? ctx.moveTo(x, bot(x)) : ctx.lineTo(x, bot(x)));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(N.x0, topY);
  ctx.quadraticCurveTo((N.x0 + N.x1) / 2, topY + 10, N.x1, topY);
  ctx.stroke();
  // the ring in the island's side the net hangs from
  ctx.strokeStyle = '#c8a070';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(N.x1 + 2, topY, 4, 0, TAU);
  ctx.stroke();
  // BOING, popping up where it bounced someone and fading as they fly
  if (sp && since < 0.9) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (0.9 - since) * 3);
    const s = 0.7 + 0.5 * Math.min(1, since * 6) - Math.max(0, since - 0.2) * 0.2;
    at(ctx, boingPiece(), hit, bot(hit) - 16 - since * 30, Math.sin(since * 12) * 0.08, s);
    ctx.restore();
  }
  // the basket and the tag
  const bx = N.x1 - 70;
  at(ctx, lostFoundPiece(), bx, bot(bx) - 2, (bot(bx + 10) - bot(bx - 10)) / 60);
  at(ctx, tagPiece('justincase', 'JUST IN CASE', 'sgTag', 54), N.x0 + 52, topY + 1, Math.sin(time * 1.3) * 0.06);
}
const boingPiece = () => piece('sg:boing', [-20, -8, 20, 8], (P) => letterWords(P, 0, 0, 'BOING', 'sgBoing', 36), { out: '#ffffff', lw: 1 });

// The balloon lift: the basket on the dock, its ropes up to the balloon bobbing over it, its lantern.
function drawLift(ctx, time, night) {
  const x = L.GATE.x;
  const y = L.TOP;
  const bob = Math.sin(time * 0.9) * 3;
  const by = y - 96 + bob;
  const bx = x + Math.sin(time * 0.5) * 2;
  ctx.strokeStyle = ROPE[3];
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(x + s * 20, y - 33);
    ctx.lineTo(bx + s * 6, by + 2);
  }
  ctx.stroke();
  at(ctx, balloonPiece(), bx, by, Math.sin(time * 0.5) * 0.03);
  plant(ctx, basketPiece(), x, y, Math.sin(time * 0.9 + 1) * 0.01);
  // its lantern, tied on the right rope a third of the way up, swinging a little under its knot
  const kx = x + 20 + (bx + 6 - x - 20) * 0.3;
  const ky = y - 33 + (by + 2 - y + 33) * 0.3;
  const sw = Math.sin(time * 1.3) * 1.5;
  ctx.beginPath();
  ctx.moveTo(kx, ky);
  ctx.lineTo(kx + sw, ky + 6);
  ctx.stroke();
  at(ctx, liftLanternPiece(), kx + sw, ky + 6, sw * 0.04);
  glow(ctx, kx + sw, ky + 12, 22, '#ffd6a0', 0.15 + night * 0.5);
  // the signpost beside it on the dock
  plant(ctx, signPiece('lift', 'Mochi Market', '(all the way down)', 'sgEdge', 30, 58), x - 58, y, Math.sin(time * 1.3) * 0.012);
}

// The Lookout: its island, the glide board, the telescope (turning slowly), the bench, the windsock's pole, the
// lantern, the sign at its east end.
function drawLookout(ctx, map, cam, width, time, night) {
  const O = L.LOOKOUT;
  if (!O || !vis(cam, width, O.x0 - 100, O.x1 + 40) || !visY(cam, O.y - 140, O.y + 200)) return;
  if (L.GLIDE) at(ctx, glideBoardPiece(L.GLIDE.x1 - L.GLIDE.x0), L.GLIDE.x0, L.GLIDE.y);
  at(ctx, lookoutPiece(O.x0, O.x1), O.x0, O.y);
  const tx = O.x0 + 150;
  plant(ctx, telescopePiece(), tx, O.y);
  plant(ctx, benchPiece(), O.x0 + 330, O.y);
  plant(ctx, windsockPolePiece(), O.x1 - 150, O.y);
  plant(ctx, lanternPiece(), O.x1 - 90, O.y);
  glow(ctx, O.x1 - 83, O.y - 38, 26, '#ffd6a0', 0.12 + night * 0.55);
  plant(ctx, signPiece('really', 'REALLY MIND', 'this edge', 'sgEdge', 30, 56), O.x1 - 44, O.y, Math.sin(time * 1.6) * 0.03);
}

// ---------- over it (behind the walkers) ----------
export function drawSkyLife(ctx, map, cam, width, height, time) {
  if (!isSky(map)) return;
  use(map);
  const you = map.sgYou;
  const night = nightOf(map);
  const clock = map.clock ?? time;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the egg nest by the nursery and the beanstalk (here, not with the ground: in front of the garden's fences and
  // lantern strings, which may run on behind them; under the eggs and the Mochi)
  if (vis(cam, width, L.NEST.x0, L.NEST.x1)) plant(ctx, nestPiece(L.NEST.x1 - L.NEST.x0), (L.NEST.x0 + L.NEST.x1) / 2, L.TOP);
  if (L.STALK && vis(cam, width, L.STALK.x - 50, L.STALK.x + 50)) {
    // It grows up behind the Lookout's rock (never pasted over its face) and spills its top leaves over the grass:
    // drawn twice, once everywhere but the rock, once over the grass line only.
    const O = L.LOOKOUT;
    const rock = new Path2D();
    rock.moveTo(O.x0 - 4, O.y + 2);
    for (let i = 0; i <= 24; i++) {
      const x = O.x0 + ((O.x1 - O.x0) * i) / 24;
      rock.lineTo(x, O.y + lookoutDepth(i / 24) * 0.96);
    }
    rock.lineTo(O.x1 + 4, O.y + 2);
    rock.closePath();
    for (const pass of ['under', 'over']) {
      ctx.save();
      const clip = new Path2D();
      if (pass === 'under') {
        clip.rect(L.STALK.x - 80, L.STALK.top - 60, 160, L.STALK.bottom - L.STALK.top + 80);
        clip.addPath(rock);
        ctx.clip(clip, 'evenodd');
      } else {
        clip.rect(L.STALK.x - 80, L.STALK.top - 60, 160, 62);
        ctx.clip(clip);
      }
      ctx.translate(L.STALK.x, L.STALK.bottom);
      // (the whole stalk sways from its root, its top a few px either way)
      ctx.transform(1, 0, Math.sin(time * 0.7) * 0.004, 1, 0, 0);
      drawPieceRows(ctx, stalkPiece(L.STALK.bottom - L.STALK.top), 'line', 0, -1e5, PLANT);
      drawPieceRows(ctx, stalkPiece(L.STALK.bottom - L.STALK.top), 'fill', 0, -1e5, PLANT);
      ctx.restore();
    }
  }
  // the cloud fluff drifting across the clouds' sides
  const lit = rgba('#ffffff', 0.85 - night * 0.3);
  const shade = rgba('#9a90d0', 0.22 - night * 0.08);
  for (const w of WISPS) {
    const span = w.x1 - w.x0;
    const u = (((w.ph + (time * w.v * w.dir) / span) % 1) + 1) % 1;
    const x = w.x0 + u * span;
    const y = w.y + Math.sin(time * 0.8 + w.ph * TAU) * 2.5;
    if (!vis(cam, width, x - 40, x + 40) || !visY(cam, y - 20, y + 20)) continue;
    // (fading in and out at its lane's ends)
    const fade = Math.min(1, u * 6, (1 - u) * 6);
    ctx.globalAlpha = fade;
    // (its soft lavender shadow on the cloud under it, then the fluff itself)
    for (const [fill, oy] of [[shade, 3.5], [lit, 0]]) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (const [dx, dy, rx, ry] of [[-14, 2, 16, 6], [2, -2, 20, 8], [18, 2, 13, 5]]) {
        ctx.moveTo(x + (dx + rx) * w.s, y + oy + dy * w.s);
        ctx.ellipse(x + dx * w.s, y + oy + dy * w.s, rx * w.s, ry * w.s, 0, 0, TAU);
      }
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // grass tufts and flowers, swaying, parting round you as you pass
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 20, t.x + 20) || !visY(cam, t.y - 30, t.y + 4)) continue;
    let a = Math.sin(time * 1.3 + t.x * 0.05) * 0.06;
    if (you && Math.abs(you.y - t.y) < 30) {
      const d = t.x - you.x;
      if (Math.abs(d) < 22) a += Math.sign(d || 1) * 0.35 * (1 - Math.abs(d) / 22);
    }
    plant(ctx, t.flower ? flowerPiece(t.k) : tuftPiece(t.k), t.x, t.y, a);
  }
  // roots dangling from the undersides, swaying
  for (const r of ROOTS) {
    if (!vis(cam, width, r.x - 20, r.x + 20) || !visY(cam, r.y, r.y + r.len)) continue;
    at(ctx, rootPiece(Math.round(r.len), r.k), r.x, r.y, Math.sin(time * 0.8 + r.x * 0.03) * 0.08);
  }
  // vines over the clay, swaying a little, each in its own time
  for (const v of VINES) {
    if (!vis(cam, width, v.x - 20, v.x + 20) || !visY(cam, v.y, v.y + v.len)) continue;
    at(ctx, vinePiece(v.len, v.k), v.x, v.y, Math.sin(time * 0.9 + v.x * 0.02) * 0.06);
  }
  // the crystals glinting in turn
  for (const [k, [x, y]] of GLINTS.entries()) {
    const u = (time * 0.18 + k * 0.29) % 1;
    if (u < 0.1 && vis(cam, width, x - 20, x + 20)) glow(ctx, x + 2, y - 10, 12, '#ffffff', Math.sin((u / 0.1) * Math.PI) * 0.8);
  }
  // pebbles floating under the island, bobbing and turning slowly
  for (const p of PEBBLES) {
    if (!vis(cam, width, p.x - 20, p.x + 20) || !visY(cam, p.y - 20, p.y + 20)) continue;
    at(ctx, pebblePiece(p.k), p.x + Math.sin(time * 0.3 + p.ph) * 4, p.y + Math.sin(time * 0.7 + p.ph) * 5, Math.sin(time * 0.4 + p.ph) * 0.2);
  }
  // the falls' spray rising up its column (the updraft you ride up), sparkles in it
  const S = L.SPRAY;
  if (S && vis(cam, width, S.x - 50, S.x + 50)) {
    // (rising from the water's surface: the air reaches on down to the bed, under the water)
    const sb = Math.min(S.bottom, L.POOL.y);
    for (let i = 0; i < 18; i++) {
      const u = (time * 0.32 + i / 18) % 1;
      const y = sb - u * (sb - S.top);
      const x = S.x + Math.sin(i * 2.3 + time * 1.4) * S.w * 0.4;
      const a = Math.sin(Math.PI * u) * 0.5;
      ctx.fillStyle = rgba('#ffffff', a);
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, TAU);
      ctx.fill();
    }
    glow(ctx, S.x - 20, sb - 6, 40, '#ffffff', 0.35);
  }
  // drizzle from the rain-cloud into the pool, little rings where it lands
  if (vis(cam, width, L.POOL.x1, L.POOL.x2 + 60)) {
    const cx = (L.POOL.x1 + L.POOL.x2) / 2 + 40;
    ctx.strokeStyle = rgba('#9ab8e0', 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const x = cx - 50 + ((i * 37) % 100);
      const u = (time * 1.1 + i * 0.37) % 1;
      const y0 = L.TOP - 58 + u * (L.POOL.y - L.TOP + 58);
      if (y0 > L.POOL.y - 8) continue;
      ctx.moveTo(x, y0);
      ctx.lineTo(x - 1, y0 + 7);
    }
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const u = (time * 0.8 + i * 0.27) % 1;
      const x = cx - 40 + ((i * 29) % 80);
      ctx.strokeStyle = rgba('#ffffff', 0.7 * (1 - u));
      ctx.beginPath();
      ctx.ellipse(x, L.POOL.y + 1, 2 + u * 8, 0.8 + u * 1.6, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // the Lookout's kites on their strings from the bench, and the windsock filling and flopping
  const O = L.LOOKOUT;
  if (O && vis(cam, width, O.x0 + 200, O.x1) && visY(cam, O.y - 200, O.y + 10)) {
    const bx = O.x0 + 330;
    for (const k of [0, 1]) {
      const kx = bx + 70 + k * 60 + Math.sin(time * 0.9 + k * 2) * 14;
      const ky = O.y - 130 - k * 30 + Math.sin(time * 1.3 + k) * 10;
      ctx.strokeStyle = rgba('#a88a6a', 0.7);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(bx + 24 - k * 48, O.y - 25);
      ctx.quadraticCurveTo((bx + kx) / 2, ky + 70, kx, ky + 12);
      ctx.stroke();
      // the tail: little bows streaming behind
      ctx.fillStyle = k ? '#6a9ad8' : '#e07a9a';
      for (let i = 1; i <= 4; i++) {
        const tx = kx - i * 7 + Math.sin(time * 4 + i + k) * 2;
        const ty = ky + 14 + i * 5;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 2.4, 1.3, 0.5, 0, TAU);
        ctx.fill();
      }
      at(ctx, kitePiece(k), kx, ky, Math.sin(time * 1.1 + k) * 0.25);
    }
    const sx = O.x1 - 150;
    const fill = 0.55 + 0.45 * Math.sin(time * 0.8);
    at(ctx, sockPiece(Math.max(0, Math.min(4, Math.round(fill * 4)))), sx + 1, O.y - 54, Math.sin(time * 2.2) * 0.06);
    // the telescope's lens glinting now and then
    const gl = (time * 0.2) % 1;
    if (gl < 0.08) glow(ctx, O.x0 + 168, O.y - 32, 8, '#ffffff', Math.sin((gl / 0.08) * Math.PI) * 0.9);
  }
  // a splash where a Mochi lands in the water (the rainbow, the falls)
  const sp = map.skySplash;
  if (sp) {
    const age = clock - sp.t0;
    if (age >= 0 && age < 1.2) {
      for (let i = 0; i < 8; i++) {
        const a = Math.PI + (i / 7) * Math.PI;
        const d = age * (30 + (i % 3) * 10);
        ctx.fillStyle = rgba('#ffffff', 0.85 * (1 - age / 1.2));
        ctx.beginPath();
        ctx.arc(sp.x + Math.cos(a) * d, sp.y + Math.sin(a) * d * 0.8 + age * age * 60, 2, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = rgba('#ffffff', 0.7 * (1 - age / 1.2));
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 1, 6 + age * 26, 1.5 + age * 3, 0, 0, TAU);
      ctx.stroke();
    } else if (age >= 1.2) map.skySplash = null;
  }
  ctx.restore();
}

// ---------- in front of the walkers ----------
// The water round whoever is in it: a see-through layer from just under the surface down, so a swimmer sits in it.
export function drawSkyFront(ctx, map, cam, width, height, time) {
  if (!isSky(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const w of [L.LAKE, L.POOL]) {
    if (!w || !vis(cam, width, w.x1, w.x2)) continue;
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y + 3);
    for (let x = w.x1; x <= w.x2; x += 8) ctx.lineTo(x, w.y + 3 + Math.sin(x * 0.05 + time * 1.6) * 0.8);
    for (let x = w.x2; x >= w.x1; x -= 8) ctx.lineTo(x, Math.max(w.y + 3, lineAt(L.TERRAIN, x)));
    ctx.closePath();
    ctx.fillStyle = rgba(w === L.POOL ? '#b4e4f6' : WATER[2], 0.42);
    ctx.fill();
  }
  ctx.restore();
}
export { CLOUD, INK };
