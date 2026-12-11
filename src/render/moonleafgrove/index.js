// Moonleaf Grove (remade from scratch 2026-12-06 from the player's pick "A, Mind the Candles";
// studio/concept/moonleaf-grove-concepts.png, docs/remakes/moonleaf-grove.md; data/maps.js grove,
// `painted: 'moonleafgrove'`). The mages' town in a moonlit wood, grown round one enormous Moon Tree. Years ago Nim's
// floating candles got loose and nobody could catch them, so now they are the town's street lights: they drift where
// they like, crowd under the tree's crown, roost on the tree home's roof, and drift over, curious, to whoever passes.
//   drawGroveBack       the far view (back.js; scenery.js)
//   drawGroveGround     behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the ground, the roots,
//                       the Moon Tree and its homes, the shops and houses, the towers, signs, ropes, ladders, doors
//   drawGroveStreet     (town.js drawStreet, in place of the town's generic pieces): the stove, the bench, the capsule
//                       machine; it hands the town's state to the painters (where you stand)
//   drawGroveLife       over it all (scenery.js drawCritters): the loose candles, lanterns, the moon crystal, the
//                       chimes, the water, the grass, the lamplight at dusk
//   drawGroveTrunkOver  the trunk drawn over Fawnelle as she hides behind it (scene.js)
// Everything still is painted once (bossart/kit.js pieces); only flames, light, water and the moving parts are drawn
// each frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { drawGlobe } from '../gacha.js';
import { layoutOf, TRUNK_HALF, SIZE, sized } from './layout.js';
import {
  groundPiece, lapPiece, rootPiece, trunkPiece, TRUNK, boughPiece, crownPiece, crownFrontPiece, CROWN, treeLanternPiece, candlePiece,
  treeHomePiece, TREEHOME, capHomePiece, nimShopPiece, NIM, netPiece, yuzuPiece, YUZU_HOUSE, moonDialPiece, DIAL,
  crystalPiece, boardPiece, stovePiece, STOVE, kettlePiece, benchPiece, magePiece, MAGE, celestePiece, CELESTE_HOUSE,
  scopePiece, starchimePiece, CHIME, chimePiece, crossingPiece, lostPiece, gachaPiece, GACHA, ropePiece, ladderPiece,
  woodsRoadPiece, rootGatePiece, starArchPiece, chanterellePiece, runeRingPiece,
} from './pieces.js';
import { drawGroveFar } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let CANDLES = [];
const isGrove = (map) => map?.look?.painted === 'moonleafgrove';
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  both(ctx, pc);
  ctx.restore();
};
// Planted: a prop standing on a floor is cut at the floor line (`cut`, local), its body running on below it, so no
// bottom outline ever shows (the player, 2026-12-06).
const PLANT = 1;
const plant = (ctx, pc, x, y, r = 0, cut = PLANT) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
const vis = (cam, width, x0, x1) => x1 - cam.x > -80 && x0 - cam.x < width + 80;
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// A soft contact shadow on the floor under a prop, so nothing floats.
function shade(ctx, x, y, rx, a = 0.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.22);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(70,56,120,${a})`);
  g.addColorStop(0.55, `rgba(70,56,120,${a * 0.6})`);
  g.addColorStop(1, 'rgba(70,56,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
// a fixed little random per index (the candles' own speeds and places)
const hash = (i, k = 0) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  CANDLES = candlesOf(L);
}
// Where the loose candles drift: a crowd under the Moon Tree's crown, street lights strung along the lane, the plaza and
// the garden (each its own height and pace), and the ones roosting on the tree home's roof.
function candlesOf(L) {
  const out = [];
  const add = (x, y, s, roost = false) => out.push({ x, y, s, roost, i: out.length });
  if (L.TREE && L.CROWN) {
    const n = 22;
    const y0 = L.CROWN.y + 120;
    const y1 = Math.min(...L.BOUGHS.map((b) => b.y), L.TREE.y - 120) - 30;
    // (each its own room: never two crowding into one another)
    const crowd = [];
    for (let i = 0; crowd.length < n && i < n * 12; i++) {
      const x = L.TREE.x + (hash(i, 1) - 0.5) * 1000;
      const y = y0 + hash(i, 2) * Math.max(20, y1 - y0);
      if (Math.abs(x - L.TREE.x) < TRUNK_HALF + 30 || crowd.some(([cx, cy]) => Math.hypot(cx - x, (cy - y) * 1.6) < 64)) continue;
      crowd.push([x, y]);
      add(x, y, 0.8 + hash(i, 3) * 0.5);
    }
  }
  for (let x = 140; x < L.WIDTH - 100; x += 96 + hash(x, 4) * 70) {
    // (the tree's own crowd covers its crown; the street lights run everywhere else)
    if (L.TREE && Math.abs(x - L.TREE.x) < 420) continue;
    add(x, L.floorAt(x) - 130 - hash(x, 5) * 110, 0.85 + hash(x, 6) * 0.4);
  }
  if (L.TREEHOME) for (const [k, p] of TREEHOME.roof.entries()) {
    const [rx, ry] = sized('treehome', p);
    add(L.TREEHOME.x + rx, L.TREEHOME.y + ry, 0.62 + (k % 2) * 0.12, true);
  }
  return out;
}

export function drawGroveGround(ctx, map, cam, width, time) {
  if (!isGrove(map)) return;
  use(map);
  const night = nightOf(map);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(x0, x1, bottom, L.floorAt, L.LAP, L.GY));
  if (L.LAP && vis(cam, width, L.LAP.x0 - 40, L.LAP.x1 + 40)) both(ctx, lapPiece(L.LAP.x0, L.LAP.x1, L.LAP.y, L.GY));
  for (const r of L.ROOTS) if (vis(cam, width, Math.min(r.x0, r.x1) - 160, Math.max(r.x0, r.x1) + 160)) both(ctx, rootPiece(r.x0, r.x1, r.y0, r.y1));
  // ---- the Moon Tree: its crown, its trunk, its boughs, its lookout, the homes on its boughs ----
  if (L.TREE && vis(cam, width, L.TREE.x - 600, L.TREE.x + 600)) {
    const { x, y } = L.TREE;
    const top = L.CROWN ? L.CROWN.y : y - 500;
    const sway = Math.sin(time * 0.25) * 0.004;
    at(ctx, crownPiece(), x, top, sway);
    // (the boughs go in behind the trunk: their roots hide under its bark collars)
    for (const b of L.BOUGHS) {
      const dir = (b.x0 + b.x1) / 2 < x ? -1 : 1;
      const join = x + dir * TRUNK_HALF * 0.5;
      const tip = dir < 0 ? b.x0 : b.x1;
      at(ctx, boughPiece(Math.round(Math.abs(tip - join)), dir), join, b.y);
    }
    shade(ctx, x, y + 1, 220, 0.2);
    plant(ctx, treeTrunk(), x, y);
    at(ctx, crownFrontPiece(), x, top, sway);
  }
  if (L.TREEHOME && vis(cam, width, L.TREEHOME.x - 100, L.TREEHOME.x + 100)) plant(ctx, treeHomePiece(), L.TREEHOME.x, L.TREEHOME.y);
  if (L.CAPHOME && vis(cam, width, L.CAPHOME.x - 100, L.CAPHOME.x + 100)) plant(ctx, capHomePiece(), L.CAPHOME.x, L.CAPHOME.y);
  // ---- Lantern Lane ----
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 130, d.x + 130)) continue;
    if (d.kind === 'woodsroad') plant(ctx, woodsRoadPiece(), d.x, d.y);
    if (d.kind === 'rootgate') plant(ctx, rootGatePiece(), d.x, d.y);
  }
  if (L.CROSSING && vis(cam, width, L.CROSSING.x - 50, L.CROSSING.x + 50)) {
    shade(ctx, L.CROSSING.x, L.CROSSING.y + 1, 30 * SIZE.crossing, 0.18);
    plant(ctx, crossingPiece(), L.CROSSING.x, L.CROSSING.y, bump(map, L.CROSSING.x, time, 0.05));
  }
  if (L.YUZU && vis(cam, width, L.YUZU.x - 130, L.YUZU.x + 130)) {
    const { x, y } = L.YUZU;
    shade(ctx, x, y + 1, 110 * SIZE.yuzu, 0.18);
    plant(ctx, yuzuPiece(), x, y);
    for (const [k, p] of YUZU_HOUSE.lanterns.entries()) {
      const [lx, ly] = sized('yuzu', p);
      at(ctx, treeLanternPiece(8, SIZE.yuzu), x + lx, y + ly, Math.sin(time * 0.9 + k * 2) * 0.08);
    }
  }
  if (L.NIM && vis(cam, width, L.NIM.x - 130, L.NIM.x + 130)) {
    const { x, y } = L.NIM;
    shade(ctx, x, y + 1, 110 * SIZE.nim, 0.18);
    plant(ctx, nimShopPiece(), x, y);
    const [nx, ny] = sized('nim', NIM.net);
    at(ctx, netPiece(), x + nx, y + ny, Math.sin(time * 0.7) * 0.05);
  }
  if (L.LOST && vis(cam, width, L.LOST.x - 60, L.LOST.x + 60)) {
    shade(ctx, L.LOST.x, L.LOST.y + 1, 40 * SIZE.lost, 0.18);
    plant(ctx, lostPiece(), L.LOST.x, L.LOST.y);
  }
  for (const [x, y] of L.CHANTERELLES) if (vis(cam, width, x - 50, x + 50)) plant(ctx, chanterellePiece(), x, y);
  // ---- the Moon Tree Plaza ----
  if (L.BOARD && vis(cam, width, L.BOARD.x - 60, L.BOARD.x + 60)) {
    shade(ctx, L.BOARD.x, L.BOARD.y + 1, 50 * SIZE.board, 0.18);
    plant(ctx, boardPiece(), L.BOARD.x, L.BOARD.y);
  }
  if (L.DIAL && vis(cam, width, L.DIAL.x - 60, L.DIAL.x + 60)) {
    shade(ctx, L.DIAL.x, L.DIAL.y + 1, 50 * SIZE.dial, 0.2);
    plant(ctx, moonDialPiece(), L.DIAL.x, L.DIAL.y);
  }
  // ---- the Rune Garden ----
  if (L.MAGE && vis(cam, width, L.MAGE.x - 120, L.MAGE.x + 120)) {
    shade(ctx, L.MAGE.x, L.MAGE.y + 1, 110 * SIZE.mage, 0.18);
    plant(ctx, magePiece(), L.MAGE.x, L.MAGE.y);
  }
  if (L.CELESTE && vis(cam, width, L.CELESTE.x - 120, L.CELESTE.x + 120)) {
    const { x, y } = L.CELESTE;
    shade(ctx, x, y + 1, 110 * SIZE.celeste, 0.18);
    // her telescope behind the dome's slit, turning slowly
    const [sx, sy] = sized('celeste', CELESTE_HOUSE.scope);
    at(ctx, scopePiece(), x + sx, y + sy, -0.5 + Math.sin(time * 0.15) * 0.3);
    plant(ctx, celestePiece(), x, y);
  }
  for (const [x, y] of L.DUSKCAPS) if (vis(cam, width, x - 70, x + 70)) plant(ctx, runeRingPiece(night > 0.5), x, y);
  if (L.STARCHIME && vis(cam, width, L.STARCHIME.x - 160, L.STARCHIME.x + 160)) {
    const { x, y } = L.STARCHIME;
    const deck = L.DECK ? y - L.DECK.y : 500;
    const bal = L.BALCONY ? y - L.BALCONY.y : 240;
    const bw = L.BALCONY ? L.BALCONY.x1 - L.BALCONY.x0 : 220;
    const dw = L.DECK ? L.DECK.x1 - L.DECK.x0 : 200;
    shade(ctx, x, y + 1, 90, 0.2);
    plant(ctx, starchimePiece(deck, bal, bw, dw), x, y);
    // the crystal chimes hung still under the balcony (no wind to ring them)
    for (const [k, cx] of CHIME.chimes.entries()) at(ctx, chimePiece(18 + (k % 2) * 12), x + cx, y - bal + 12, Math.sin(time * 0.6 + k) * 0.01);
  }
  for (const d of L.DOORS) if (d.kind === 'stararch' && vis(cam, width, d.x - 70, d.x + 70)) plant(ctx, starArchPiece(), d.x, d.y);
  // ---- the climbs ----
  for (const [x, t, b] of L.ROPES) if (vis(cam, width, x - 20, x + 20)) plant(ctx, ropePiece(b - t), x, t, Math.sin(time * 0.6 + x) * 0.004, b - t + PLANT);
  for (const [x, t, b] of L.LADDERS) if (vis(cam, width, x - 20, x + 20)) plant(ctx, ladderPiece(b - t), x, t, 0, b - t + PLANT);
  // the Moon Tree's lanterns, each hung off the bough over it (its light is drawn in the life pass)
  for (const l of L.LAMPS) {
    if (l.art !== 'treelantern' || !vis(cam, width, l.x - 40, l.x + 40)) continue;
    const top = hangFrom(l.x, l.y);
    at(ctx, treeLanternPiece(Math.max(6, l.y - top - 18)), l.x, top + 10, Math.sin(time * 0.8 + l.x) * 0.05);
  }
  ctx.restore();
}
// The Moon Tree's trunk: up to its crown's saddle, a bark collar where each bough leaves it.
function treeTrunk() {
  const { x, y } = L.TREE;
  const top = L.CROWN ? L.CROWN.y : y - 500;
  return trunkPiece(y - top, TRUNK_HALF, L.BOUGHS.map((b) => [(b.x0 + b.x1) / 2 < x ? -1 : 1, b.y - y]));
}
// where a lantern at x hangs from: the underside of the bough (or crown) over it
function hangFrom(x, y) {
  const over = L.BOUGHS.filter((b) => x >= b.x0 && x <= b.x1 && b.y < y).sort((a, b) => b.y - a.y)[0];
  return over ? over.y : y - 60;
}
// A sign bumped by a passing candle now and then: a little wobble that settles (eased, never snapping).
function bump(map, x, time, k) {
  const u = (time * 0.13 + x * 0.001) % 1;
  return u < 0.2 ? Math.sin((u / 0.2) * Math.PI * 3) * (1 - u / 0.2) * k : 0;
}

// ---------- in front of the buildings (town.js drawStreet) ----------
// The town's state from the hero's world: where you stand (the candles drift over to see who it is).
export function groveState(map, hero = {}) {
  map.mgYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
}
export function drawGroveStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isGrove(map)) return false;
  use(map);
  groveState(map, hero);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.STOVE && vis(cam, width, L.STOVE.x - 50, L.STOVE.x + 50)) {
    const { x, y } = L.STOVE;
    shade(ctx, x, y + 1, 40 * SIZE.stove, 0.2);
    plant(ctx, stovePiece(), x, y);
    const rattle = Math.max(0, Math.sin(time * 1.2)) ** 6;
    at(ctx, kettlePiece(), x - 2 * SIZE.stove, y + STOVE.kettle * SIZE.stove - rattle * 1.5, Math.sin(time * 20) * 0.05 * rattle);
  }
  if (L.BENCH && vis(cam, width, L.BENCH.x - 60, L.BENCH.x + 60)) {
    shade(ctx, L.BENCH.x, L.BENCH.y + 1, 54 * SIZE.bench, 0.2);
    plant(ctx, benchPiece(), L.BENCH.x, L.BENCH.y);
  }
  if (L.GACHA && vis(cam, width, L.GACHA.x - 50, L.GACHA.x + 50)) {
    const { x, y } = L.GACHA;
    shade(ctx, x, y + 1, 36 * SIZE.gacha, 0.2);
    plant(ctx, gachaPiece(), x, y);
    drawGlobe(ctx, x, y + GACHA.globe * SIZE.gacha, GACHA.r * SIZE.gacha, { time, theme: 'grove' });
  }
  ctx.restore();
  return true;
}

// ---------- the far view ----------
export function drawGroveBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isGrove(map)) return;
  use(map);
  drawGroveFar(ctx, cam, width, height, time, map, L, nightOf(map));
}

// ---------- the trunk over Fawnelle ----------
// As she hides behind the Moon Tree (world/fawnelle.js stands her just round its trunk), the trunk is drawn again over
// her, clipped to the trunk's own width, so only her face peeks round its edge. True on the Grove (the old town's own
// tree code is skipped).
export function drawGroveTrunkOver(ctx, map, cam, nx) {
  if (!isGrove(map)) return false;
  use(map);
  if (!L.TREE || Math.abs(nx - L.TREE.x) > TRUNK_HALF + 40) return true;
  const { x, y } = L.TREE;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.beginPath();
  ctx.rect(x - TRUNK_HALF + 2, y - 150, TRUNK_HALF * 2 - 4, 150);
  ctx.clip();
  plant(ctx, treeTrunk(), x, y);
  ctx.restore();
  return true;
}

// ---------- over it all ----------
// The loose candles drifting and bobbing (curious about whoever passes), their flames dancing and glowing at dusk; the
// Moon Tree's lanterns; the moon crystal floating and turning; the chimes twinkling; water running down the Mage Tower;
// the kettle's steam; grass swaying along every floor; leaves glinting; lamplight and lit windows at dusk.
export function drawGroveLife(ctx, map, cam, width, height, time) {
  if (!isGrove(map)) return;
  use(map);
  const dusk = nightOf(map);
  const you = map.mgYou;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = 'round';
  // grass along every floor (the lane, the lap, the garden, the boughs, the lookout), each clump swaying in its own time
  const floors = [...L.FLATS, ...L.BOUGHS.map((b) => [b.x0 + 10, b.x1 - 10, b.y]), ...(L.CROWN ? [[L.CROWN.x0 + 10, L.CROWN.x1 - 10, L.CROWN.y]] : [])];
  for (const [x0, x1, fy] of floors) {
    const a = Math.max(x0, cam.x - 20);
    const b = Math.min(x1, cam.x + width + 20);
    if (b <= a || fy < cam.y - 20 || fy > cam.y + height + 40) continue;
    for (let gx = Math.floor(a / 15) * 15; gx < b; gx += 15) {
      const h = hash(gx, fy);
      if (h < 0.35) continue;
      const near = you && Math.abs(you.x - gx) < 26 && Math.abs(you.y - fy) < 40 ? Math.sign(gx - you.x) * (1 - Math.abs(you.x - gx) / 26) : 0;
      const tall = 5 + h * 7;
      const sway = Math.sin(time * (1 + h * 0.6) + gx * 0.3) * (1.2 + h) + near * 6;
      ctx.strokeStyle = `rgba(${170 - dusk * 40},${232 - dusk * 50},${206 - dusk * 30},0.9)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx + h * 6, fy + 3);
      ctx.quadraticCurveTo(gx + h * 6 + sway * 0.3, fy - tall * 0.5, gx + h * 6 + sway, fy - tall);
      ctx.stroke();
    }
  }
  // the loose candles
  for (const c of CANDLES) {
    const sp = 0.25 + hash(c.i, 7) * 0.25;
    let x = c.x;
    let y = c.y;
    if (c.roost) y += Math.sin(time * 1.4 + c.i) * 1.2;
    else {
      // (by day they bob slow and low, as if dozing; at night they wander wider)
      const wide = 0.5 + 0.5 * dusk;
      x += Math.sin(time * sp + c.i * 1.7) * (26 + hash(c.i, 8) * 30) * wide;
      y += Math.sin(time * sp * 1.6 + c.i * 2.3) * (8 + hash(c.i, 9) * 10) * (0.6 + 0.4 * dusk);
      // curious: drifting over a little toward whoever passes, eased by distance (never snapping)
      if (you) {
        const dx = you.x - x;
        const dy = you.y - 40 - y;
        const w = Math.exp(-(dx * dx + dy * dy) / (110 * 110));
        x += dx * 0.18 * w;
        y += dy * 0.1 * w;
      }
    }
    if (x < cam.x - 40 || x > cam.x + width + 40 || y < cam.y - 40 || y > cam.y + height + 40) continue;
    const tilt = c.roost ? 0 : Math.sin(time * sp * 1.3 + c.i) * 0.12;
    const fh = 18 * c.s;
    const flick = 0.85 + 0.15 * Math.sin(time * 9 + c.i * 3.1) * Math.sin(time * 4.3 + c.i);
    glow(ctx, x, y - fh - 4 * c.s, (22 + 18 * dusk) * c.s, '#ffd890', (0.18 + 0.42 * dusk) * flick);
    at(ctx, candlePiece(Math.round(c.s * 10) / 10), x, y, tilt);
    // its flame: a soft teardrop, dancing
    const fx = x + Math.sin(tilt) * fh;
    const fy = y - Math.cos(tilt) * fh - 4 * c.s;
    const fl = (4.6 + 1.2 * flick) * c.s * (0.8 + 0.2 * dusk);
    ctx.fillStyle = '#ffc860';
    ctx.beginPath();
    ctx.moveTo(fx, fy - fl * 1.5);
    ctx.quadraticCurveTo(fx + fl * 0.75, fy - fl * 0.2, fx, fy + fl * 0.35);
    ctx.quadraticCurveTo(fx - fl * 0.75, fy - fl * 0.2, fx, fy - fl * 1.5);
    ctx.fill();
    ctx.fillStyle = '#fff6d0';
    ctx.beginPath();
    ctx.ellipse(fx, fy - fl * 0.15, fl * 0.28, fl * 0.5, 0, 0, TAU);
    ctx.fill();
  }
  // the candle napping in the trunk's low hollow: its glow breathing, slower by day
  if (L.TREE) {
    const [hx, hy] = TRUNK.hollows[0];
    glow(ctx, L.TREE.x + hx, L.TREE.y + hy + 4, 18, '#ffd890', 0.25 + 0.25 * ((1 - dusk) * Math.sin(time * 0.6) ** 2 + dusk * Math.sin(time * 1.2) ** 2) + 0.2 * dusk);
  }
  // the moon crystal floating over the dial, turning and breathing light
  if (L.DIAL && vis(cam, width, L.DIAL.x - 60, L.DIAL.x + 60)) {
    const cy = L.DIAL.y + DIAL.crystal * SIZE.dial + Math.sin(time * 1.1) * 4;
    glow(ctx, L.DIAL.x, cy, 40, '#cfeaff', 0.3 + 0.2 * Math.sin(time * 1.1) + 0.25 * dusk);
    at(ctx, crystalPiece(), L.DIAL.x, cy, 0, Math.cos(time * 0.7) * 0.25 + 0.75, 1);
  }
  // the Starchime's chimes twinkling, its crown crystal glowing, the star arch's swirl of starlight turning
  if (L.STARCHIME && L.BALCONY) {
    for (const [k, cx] of CHIME.chimes.entries()) {
      const T = (time * 0.35 + k * 0.27) % 1;
      if (T < 0.2) glow(ctx, L.STARCHIME.x + cx, L.BALCONY.y + 12 + 18 + (k % 2) * 12 + 10, 10, '#ffffff', 0.8 * Math.sin((T / 0.2) * Math.PI));
    }
  }
  for (const d of L.DOORS) {
    if (d.kind !== 'stararch' || !vis(cam, width, d.x - 80, d.x + 80)) continue;
    glow(ctx, d.x, d.y - 60, 46, '#c8dcff', 0.25 + 0.25 * dusk);
    for (let i = 0; i < 7; i++) {
      const a = time * 0.8 + (i / 7) * TAU;
      const rr = 14 + ((i * 7) % 12);
      glow(ctx, d.x + Math.cos(a) * rr, d.y - 58 + Math.sin(a) * rr * 1.3, 4, '#ffffff', 0.7);
    }
  }
  // water pouring from the Mage Tower's spout, a soft shimmer running down the stream, rings wheeling where it lands
  if (L.MAGE && vis(cam, width, L.MAGE.x - 120, L.MAGE.x + 120)) {
    const S = SIZE.mage;
    const [sx, sy] = sized('mage', MAGE.spout);
    const x0 = L.MAGE.x + sx;
    const y0 = L.MAGE.y + sy;
    const yb = L.MAGE.y - 8 * S;
    const xb = x0 + 1 * S;
    const wob = Math.sin(time * 4.3) * 0.5 * S;
    const stream = () => {
      ctx.beginPath();
      ctx.moveTo(x0 + 3 * S, y0 + 1 * S);
      ctx.bezierCurveTo(x0 + 9 * S, y0 + 4 * S, x0 + 7 * S + wob, (y0 + yb) / 2, xb, yb);
    };
    ctx.save();
    ctx.lineCap = 'round';
    stream();
    ctx.strokeStyle = 'rgba(150,206,255,0.85)';
    ctx.lineWidth = 4.4 * S;
    ctx.stroke();
    const g = ctx.createLinearGradient(0, y0, 0, yb);
    const ph = (time * 0.8) % 1;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      let a = 0.2;
      for (const b of [ph, ph - 1, (ph + 0.5) % 1, ((ph + 0.5) % 1) - 1]) a = Math.max(a, 0.2 + 0.7 * Math.exp(-(((t - b) / 0.1) ** 2)));
      g.addColorStop(t, `rgba(255,255,255,${a.toFixed(3)})`);
    }
    stream();
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.8 * S;
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const u = (time * 0.5 + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(0.6 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(xb, yb + 1 * S, (4 + u * 18) * S, 1 + u * 2 * S, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // the kettle's steam
  if (L.STOVE && vis(cam, width, L.STOVE.x - 60, L.STOVE.x + 60)) {
    for (let i = 0; i < 5; i++) {
      const u = (time * 0.25 + i / 5) % 1;
      glow(ctx, L.STOVE.x + 18 * SIZE.stove + Math.sin(u * 6 + i) * 5, L.STOVE.y + (STOVE.kettle - 22) * SIZE.stove - u * 60, 5 + u * 12, '#ffffff', 0.4 * Math.min(1, u * 5, (1 - u) * 2));
    }
  }
  // silver glints running over the crown's leaves now and then
  if (L.TREE && L.CROWN) {
    for (let i = 0; i < 12; i++) {
      const T = (time / (2.2 + (i % 4) * 0.5) + i * 0.31) % 1;
      if (T > 0.22) continue;
      const [cx, cy, rx, ry] = CROWN.clumps[Math.floor(hash(i, 10) * CROWN.clumps.length)];
      const gx = L.TREE.x + cx + (hash(i, 11) - 0.5) * rx;
      const gy = L.CROWN.y + cy + (hash(i, 12) - 0.7) * ry;
      const a = Math.sin((T / 0.22) * Math.PI);
      ctx.fillStyle = `rgba(255,255,255,${(0.85 * a).toFixed(3)})`;
      ctx.beginPath();
      const r = 1.5 + a * 3;
      ctx.moveTo(gx, gy - r);
      ctx.quadraticCurveTo(gx + r * 0.2, gy - r * 0.2, gx + r, gy);
      ctx.quadraticCurveTo(gx + r * 0.2, gy + r * 0.2, gx, gy + r);
      ctx.quadraticCurveTo(gx - r * 0.2, gy + r * 0.2, gx - r, gy);
      ctx.quadraticCurveTo(gx - r * 0.2, gy - r * 0.2, gx, gy - r);
      ctx.fill();
    }
  }
  // the lamplight at dusk: the Moon Tree's lanterns, the crystals, the glowcaps, lit windows
  for (const l of L.LAMPS) {
    const f = 0.85 + 0.15 * Math.sin(time * 5 + l.x);
    const always = l.art === 'crystal' || l.art === 'glowcap' ? 0.15 : 0;
    glow(ctx, l.x, l.y, l.art === 'crystal' ? 60 : 70, l.c ?? '#ffd890', (always + dusk * 0.45) * f);
  }
  if (dusk > 0.01) {
    const win = (x, y, c = '#ffd890') => glow(ctx, x, y, 26, c, dusk * (0.5 + 0.06 * Math.sin(time * 1.4 + x)));
    const winAt = (o, k, p, c) => {
      const [dx, dy] = sized(k, p);
      win(o.x + dx, o.y + dy, c);
    };
    if (L.TREEHOME) winAt(L.TREEHOME, 'treehome', [30, -58]);
    if (L.CAPHOME) for (const dx of [-26, 26]) winAt(L.CAPHOME, 'caphome', [dx, -60]);
    if (L.NIM) winAt(L.NIM, 'nim', [-38, -68]);
    if (L.YUZU) winAt(L.YUZU, 'yuzu', [-38, -62]);
    if (L.CELESTE) winAt(L.CELESTE, 'celeste', [-30, -62]);
    if (L.MAGE) winAt(L.MAGE, 'mage', MAGE.window, '#bfe6ff');
    if (L.YUZU) for (const p of YUZU_HOUSE.lanterns) {
      const [lx, ly] = sized('yuzu', p);
      glow(ctx, L.YUZU.x + lx, L.YUZU.y + ly + 26 * SIZE.yuzu, 30 * SIZE.yuzu, '#ffc890', dusk * 0.5);
    }
  }
  ctx.restore();
}

// ---------- in front of everyone ----------
// Two of Nim's loose candles drifted close to the view: big and soft, nearer than the town (on screen, sliding a little
// faster than the lane), wandering slowly across the upper sky of the screen where nobody stands, bobbing, their flames
// dancing, their glow warm at dusk. By day they doze low and dim; at night they wander wider and glow.
const pmod = (a, b) => ((a % b) + b) % b;
const NEAR = 1.45;
export function drawGroveFront(ctx, map, cam, width, height, time) {
  if (!isGrove(map)) return;
  use(map);
  const dusk = nightOf(map);
  const SP = 900;
  const nx = cam.x * NEAR;
  for (let i = Math.floor((nx - 200) / SP); i * SP < nx + width + 200; i++) {
    const h = pmod(Math.sin(i * 29.31) * 43758.5453, 1);
    const wide = 0.5 + 0.5 * dusk;
    const x = i * SP + h * SP * 0.6 - nx + Math.sin(time * (0.11 + h * 0.06) + i * 1.7) * 90 * wide;
    const y = height * (0.12 + h * 0.16) + Math.sin(time * (0.21 + h * 0.08) + i * 2.3) * 16 * (0.6 + 0.4 * dusk);
    if (x < -80 || x > width + 80) continue;
    const s = 1.9 + h * 0.5;
    const tilt = Math.sin(time * (0.3 + h * 0.1) + i) * 0.1;
    const fh = 18 * s;
    const flick = 0.85 + 0.15 * Math.sin(time * 9 + i * 3.1) * Math.sin(time * 4.3 + i);
    const a = 0.6 + 0.3 * dusk;
    glow(ctx, x, y - fh - 4 * s, (24 + 26 * dusk) * s, '#ffd890', (0.14 + 0.36 * dusk) * flick);
    ctx.save();
    ctx.globalAlpha = a;
    at(ctx, candlePiece(Math.round(s * 10) / 10), x, y, tilt);
    ctx.restore();
    const fx = x + Math.sin(tilt) * fh;
    const fy = y - Math.cos(tilt) * fh - 4 * s;
    const fl = (4.6 + 1.2 * flick) * s * (0.8 + 0.2 * dusk);
    ctx.fillStyle = rgba('#ffc860', a + 0.1);
    ctx.beginPath();
    ctx.moveTo(fx, fy - fl * 1.5);
    ctx.quadraticCurveTo(fx + fl * 0.75, fy - fl * 0.2, fx, fy + fl * 0.35);
    ctx.quadraticCurveTo(fx - fl * 0.75, fy - fl * 0.2, fx, fy - fl * 1.5);
    ctx.fill();
    ctx.fillStyle = rgba('#fff6d0', a + 0.1);
    ctx.beginPath();
    ctx.ellipse(fx, fy - fl * 0.15, fl * 0.28, fl * 0.5, 0, 0, TAU);
    ctx.fill();
  }
}
