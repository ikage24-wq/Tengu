// Ember Crag (remade from scratch 2026-12-06 from the player's pick "A, The Sword in the Crag", the sword a display
// only; studio/concept/ember-crag-concepts.png, docs/remakes/ember-crag.md; data/maps.js crag, `painted: 'embercrag'`).
// The warriors' town of warm adobe on its crag, round a giant sword standing in a rock knuckle behind the plaza's
// hearth, its crossguard the town's lookout. The Great Forge's giant bellows hang slack (no wind), so its fire burns
// low; after the finale the bellows heave and it roars.
//   drawCragBack    the far view (back.js; scenery.js)
//   drawCragGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the ground and the plateau's
//                   terrace, the buildings, the arena, the sword and its rock, the hearth, the forge, ladders, roads
//   drawCragStreet  (town.js drawStreet, in place of the town's generic pieces): the stove, the bench, the capsule
//                   machine; it hands the town's state to the painters (you, the wind, Brann's shield)
//   drawCragLife    over it all (scenery.js drawCritters): heat, embers, sparks, smoke, glints, lamplight at dusk
// Everything still is painted once (bossart/kit.js pieces); only fire, light, smoke and the moving parts are drawn each
// frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { drawGlobe } from '../gacha.js';
import { layoutOf, HALL_H, DOME_H } from './layout.js';
import {
  groundPiece, stepsPiece, dummyPiece, rackPiece, RACK, hallPiece, HALL, bannerPiece, shieldPiece, rowanPiece, ROWAN, washingPiece,
  arenaPiece, ARENA, pennantPiece, knucklePiece, knuckleLipPiece, swordPiece, SWORD, ropeLadderPiece, hearthPiece, HEARTH,
  partyBoardPiece, NOTES, notePiece, housePiece, HOUSE, toraPiece, TORA, domePiece, FORGE, chimneyPiece, terracePiece, bellowsFramePiece,
  bellowsPiece, stovePiece, potPiece, lidPiece, benchPiece, gachaPiece, GACHA, ladderPiece, lanternPiece, bracketPiece,
  canyonRoadPiece, ridgeRoadPiece,
} from './pieces.js';
import { drawCragFar } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
const isCrag = (map) => map?.look?.painted === 'embercrag';
const ease = (u) => u * u * (3 - 2 * u);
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
  g.addColorStop(0, `rgba(120,64,56,${a})`);
  g.addColorStop(0.55, `rgba(120,64,56,${a * 0.6})`);
  g.addColorStop(1, 'rgba(120,64,56,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
const winds = (map) => Boolean(map.ecWind);
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
}
// The phases that run at a changing speed are carried, never the clock times a speed (the clock-speed rule).
function phases(map, time) {
  const wind = winds(map);
  const ph = (map.ecPh ??= { t: time, mill: 0, cloud: 0, bellows: 0, fill: 0 });
  const dt = Math.max(0, Math.min(0.1, time - ph.t));
  ph.t = time;
  ph.mill += dt * (wind ? 1.2 : 0.35);
  ph.cloud += dt * (wind ? 1 : 0);
  ph.bellows += dt * (wind ? 1.6 : 0);
  // the bellows' fill: slack (no wind), heaving full and empty once the wind is back
  const want = wind ? 0.5 + 0.5 * Math.sin(ph.bellows * 2.2) : 0;
  ph.fill += (want - ph.fill) * (1 - Math.exp(-dt * 4));
  ph.dt = dt;
  return ph;
}
// Who is near a thing (you, and the town's walkers the street hands over), for the dummies' wobble.
function nearOf(map, x, y, r = 34) {
  const you = map.ecYou;
  if (you && Math.abs(you.x - x) < r && Math.abs(you.y - y) < 60) return Math.sign(you.x - x) || 1;
  return 0;
}
// the wobble each dummy carries (it rocks back after a bump, eased)
function wobble(map, i, x, y, time, dt) {
  const st = (map.ecWob ??= {});
  const s = (st[i] ??= { a: 0, v: 0 });
  const hit = nearOf(map, x, y);
  if (hit) s.v += -hit * dt * 2.4;
  s.v += -s.a * dt * 26 - s.v * dt * 3.2;
  s.a += s.v * dt;
  s.a = Math.max(-0.22, Math.min(0.22, s.a));
  return s.a + Math.sin(time * 0.9 + i * 1.7) * 0.025;
}
// A living fire (its base at x,y, `w` wide, `h` tall, `k` how hot): soft tongues of flame licking up, eased.
function flames(ctx, x, y, w, h, time, k = 1, seed = 0) {
  ctx.save();
  glow(ctx, x, y - h * 0.4, w * 1.2 + h * 0.6, '#ff9a4a', 0.22 * k);
  const n = Math.max(3, Math.round(w / 14));
  for (const [col, sc] of [['#ff7a3a', 1], ['#ffb050', 0.72], ['#fff0a0', 0.42]]) {
    ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const fx = x - w / 2 + u * w;
      const lick = 0.75 + 0.25 * Math.sin(time * (5.2 + i * 0.7) + seed + i * 2.1) * Math.sin(time * 2.3 + i);
      const fh = h * sc * lick * (0.6 + 0.4 * Math.sin(Math.PI * u)) * k;
      const fw = (w / n) * 0.9 * (sc + 0.2);
      const sway = Math.sin(time * 3.1 + i + seed) * fw * 0.25;
      ctx.beginPath();
      ctx.moveTo(fx - fw, y);
      ctx.quadraticCurveTo(fx - fw * 0.9, y - fh * 0.6, fx + sway, y - fh);
      ctx.quadraticCurveTo(fx + fw * 0.9, y - fh * 0.6, fx + fw, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}
// The domed top of the forge at local x (its height over the floor), for the terrace's posts.
const domeTop = (xl) => {
  const W = FORGE.w / 2;
  if (Math.abs(xl) >= W) return 0;
  return DOME_H * 0.45 + Math.sqrt(1 - (xl / W) ** 2) * DOME_H * 0.55;
};

export function drawCragGround(ctx, map, cam, width, time) {
  if (!isCrag(map)) return;
  use(map);
  const wind = winds(map);
  const ph = phases(map, time);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(x0, x1, bottom, L.floorAt, L.PLATEAU, L.GY));
  // (the steps planted: cut at the lower floor's line, so their feet go into it, no bottom outline lying on the sand;
  // the tips check's 'sunk', 2026-12-07)
  for (const r of L.RAMPS) if (vis(cam, width, r.x0 - 40, r.x1 + 40)) plant(ctx, stepsPiece(r.x0, r.x1, r.y0, r.y1), 0, 0, 0, Math.max(r.y0, r.y1) + 1);
  // ---- the Training Yard ----
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 110, d.x + 110)) continue;
    if (d.kind === 'canyonroad') plant(ctx, canyonRoadPiece(), d.x, d.y);
    if (d.kind === 'ridgeroad') {
      plant(ctx, ridgeRoadPiece(), d.x, d.y);
      at(ctx, lanternPiece(), d.x - 22, d.y - 120, Math.sin(time * 1.1) * 0.04);
    }
  }
  if (L.HALL && vis(cam, width, L.HALL.x - 200, L.HALL.x + 160)) {
    const { x, y } = L.HALL;
    const h = L.ROOF ? y - L.ROOF.y : HALL_H;
    shade(ctx, x, y + 1, 170, 0.18);
    plant(ctx, hallPiece(h), x, y);
    // its banners, hanging still, breathing a little (flying once the wind is back)
    for (const [i, bx] of HALL.banners.entries()) {
      ctx.save();
      ctx.translate(x + bx, y - h + 22);
      const sw = wind ? Math.sin(time * 2.4 + i) * 0.06 : Math.sin(time * 0.7 + i * 2) * 0.012;
      ctx.transform(1, 0, sw, 1, 0, 0);
      both(ctx, bannerPiece(100));
      ctx.restore();
    }
    // Hearthguard back on its hook, once Brann has it
    if (map.ecShield) at(ctx, shieldPiece(), x, y + HALL.hook + 6, Math.sin(time * 0.8) * 0.02);
  }
  if (L.ROWAN && vis(cam, width, L.ROWAN.x - 130, L.ROWAN.x + 130)) {
    const { x, y } = L.ROWAN;
    shade(ctx, x, y + 1, 120, 0.18);
    plant(ctx, rowanPiece(), x, y);
    // his washing line on the roof: the huge shirt and the little socks, swaying
    const [la, lb] = ROWAN.line;
    const ly = y - ROWAN.h - ROWAN.lineY;
    ctx.strokeStyle = '#b08a5e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + la, ly);
    ctx.quadraticCurveTo(x, ly + 14, x + lb, ly);
    ctx.stroke();
    for (const [k, [u, kind]] of [[0.3, 'shirt'], [0.62, 'sock'], [0.76, 'sock']].entries()) {
      const px = x + la + (lb - la) * u;
      const py = ly + 14 * 2 * u * (1 - u) * 2 * 0.5 + 1;
      at(ctx, washingPiece(kind), px, py, (wind ? Math.sin(time * 3 + k) * 0.2 : Math.sin(time * 0.9 + k * 1.6) * 0.04));
    }
  }
  for (const [i, d] of L.DUMMIES.entries()) {
    if (!vis(cam, width, d.x - 40, d.x + 40)) continue;
    shade(ctx, d.x, d.y + 1, 30, 0.2);
    plant(ctx, dummyPiece(i + 3), d.x, d.y, wobble(map, i, d.x, d.y, time, ph.dt));
  }
  if (L.RACK && vis(cam, width, L.RACK.x - 60, L.RACK.x + 60)) {
    shade(ctx, L.RACK.x, L.RACK.y + 1, 50, 0.18);
    plant(ctx, rackPiece(), L.RACK.x, L.RACK.y);
  }
  // ---- the Arena Plateau ----
  if (L.ARENA && vis(cam, width, L.ARENA.x - 320, L.ARENA.x + 320)) {
    const { x, y } = L.ARENA;
    plant(ctx, arenaPiece(), x, y);
    for (const [i, px] of ARENA.poles.entries()) {
      const side = px < 0 ? 1 : -1;
      const twitch = wind ? Math.sin(time * 4 + i) * 0.08 : Math.max(0, Math.sin(time * 0.6 + i * 2)) ** 10 * 0.14;
      at(ctx, pennantPiece(side, wind), x + px, y - 146, twitch * side);
    }
    for (const s of [-1, 1]) flames(ctx, x + s * ARENA.brazier, y - ARENA.tiers * ARENA.step - 34, 30, 30, time, 1, s * 3);
  }
  if (L.ROCK && L.SWORD && vis(cam, width, L.ROCK.x0 - 140, L.ROCK.x1 + 140)) {
    const R = L.ROCK;
    const base = L.floorAt((R.x0 + R.x1) / 2);
    plant(ctx, knucklePiece(R.x1 - R.x0, base - R.y), R.x0, R.y, 0, base - R.y + PLANT);
    const sx = L.SWORD.x;
    const g = L.GUARD ? R.y - L.GUARD.y : 320;
    at(ctx, swordPiece(g), sx, R.y);
    at(ctx, knuckleLipPiece(), sx, R.y);
  }
  if (L.HEARTH && vis(cam, width, L.HEARTH.x - 80, L.HEARTH.x + 80)) {
    const { x, y } = L.HEARTH;
    shade(ctx, x, y + 1, 60, 0.22);
    plant(ctx, hearthPiece(), x, y);
    flames(ctx, x, y + HEARTH.bowl - 4, 96, 54, time, 1, 1);
  }
  if (L.BOARD && vis(cam, width, L.BOARD.x - 60, L.BOARD.x + 60)) {
    shade(ctx, L.BOARD.x, L.BOARD.y + 1, 50, 0.18);
    plant(ctx, partyBoardPiece(), L.BOARD.x, L.BOARD.y);
    // the two loose notes lift on a breath of hot air now and then and settle back (eased, never snapping)
    for (const i of [0, 3]) {
      const gust = Math.max(0, Math.sin(time * 0.7 + i * 1.9)) ** 6;
      at(ctx, notePiece(i), L.BOARD.x + NOTES[i][0], L.BOARD.y + NOTES[i][1] - 11, gust * (0.16 + 0.05 * Math.sin(time * 6 + i)) * (i ? -1 : 1));
    }
  }
  for (const [i, hs] of L.HOUSES.entries()) if (vis(cam, width, hs.x - 120, hs.x + 120)) {
    shade(ctx, hs.x, hs.y + 1, 100, 0.18);
    plant(ctx, housePiece(hs.c ?? 'sand', i), hs.x, hs.y);
  }
  // ---- Forge Row ----
  if (L.TORA && vis(cam, width, L.TORA.x - 130, L.TORA.x + 130)) {
    const { x, y } = L.TORA;
    shade(ctx, x, y + 1, 120, 0.18);
    plant(ctx, toraPiece(), x, y);
    const [a0, a1] = TORA.arch;
    flames(ctx, (x + (a0 + a1) / 2), y + TORA.coals - 2, (a1 - a0) * 0.6, 24, time, wind ? 1.3 : 1, 5);
  }
  if (L.FORGE && vis(cam, width, L.FORGE.x - 280, L.FORGE.x + 360)) {
    const fx = L.FORGE.x;
    const y = L.FORGE.y;
    if (L.CHIMNEY) {
      const c = L.CHIMNEY;
      plant(ctx, chimneyPiece(y - c.y, c.x1 - c.x0), (c.x0 + c.x1) / 2, y);
    }
    shade(ctx, fx, y + 1, 230, 0.2);
    plant(ctx, domePiece(DOME_H), fx, y);
    flames(ctx, fx, y - 4, 120, wind ? 70 : map.ecCores ? 48 : 24, time, wind ? 1.4 : map.ecCores ? 1.15 : 0.8, 9);
    if (L.TERRACE) {
      const t = L.TERRACE;
      // the deck runs up to the chimney's face and stops there (you walk on past it, in front of the chimney)
      const end = L.CHIMNEY && L.CHIMNEY.x0 < t.x1 ? L.CHIMNEY.x0 : t.x1;
      const posts = [t.x0 + 16, (t.x0 + end) / 2, end - 16].map((px) => [Math.round(px - fx), Math.round(y - domeTop(px - fx) - t.y)]);
      at(ctx, terracePiece(t.x0 - fx, end - fx, posts), fx, t.y);
    }
    // the bellows: its frame, and the great bellows hanging slack from it (twitching now and then), heaving with the wind
    const bx = fx + FORGE.bellows[0];
    plant(ctx, bellowsFramePiece(), bx, y);
    const twitch = Math.max(0, Math.sin(time * 0.45)) ** 14;
    at(ctx, bellowsPiece(ph.fill), bx, y + FORGE.bellows[1], Math.sin(time * 6) * 0.02 * twitch, 1, 1 + twitch * 0.03);
  }
  for (const [x, t, bt] of L.LADDERS) {
    if (!vis(cam, width, x - 20, x + 20)) continue;
    if (L.GUARD && t === L.GUARD.y) {
      at(ctx, ropeLadderPiece(bt - t - SWORD.gh), x, t + SWORD.gh, Math.sin(time * 0.7) * 0.004);
      continue;
    }
    plant(ctx, ladderPiece(bt - t), x, t, 0, bt - t + PLANT);
  }
  // the lanterns on their brackets (their light is drawn in the life pass)
  for (const l of L.LAMPS) {
    if (l.art !== 'lantern' || !vis(cam, width, l.x - 40, l.x + 40)) continue;
    const side = l.x > (L.TORA?.x ?? 0) && Math.abs(l.x - (L.TORA?.x ?? -1e5)) < 200 ? 1 : -1;
    at(ctx, bracketPiece(side), l.x - side * 26, l.y - 22);
    at(ctx, lanternPiece(), l.x, l.y - 22, Math.sin(time * 1.2 + l.x) * 0.04);
  }
  ctx.restore();
}

// ---------- in front of the buildings (town.js drawStreet) ----------
// The town's states from the hero's world: where you stand (the dummies wobble), the wind back (after the finale),
// Hearthguard hung over the Hall's door (once Brann has it back) and the Great Forge lit by Tora's Geode Cores (once
// that quest is done: burning high and gold, its bellows still slack till the wind is back).
export function cragState(map, hero = {}) {
  map.ecYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.ecWind = Boolean(hero.wind);
  map.ecShield = Boolean(hero.shieldHung);
  map.ecCores = Boolean(hero.coresLit);
}
export function drawCragStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isCrag(map)) return false;
  use(map);
  cragState(map, hero);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.STOVE && vis(cam, width, L.STOVE.x - 50, L.STOVE.x + 50)) {
    const { x, y } = L.STOVE;
    shade(ctx, x, y + 1, 40, 0.2);
    plant(ctx, stovePiece(), x, y);
    flames(ctx, x, y - 2, 18, 16, time, 1, 2);
    at(ctx, potPiece(), x, y - 52);
    const rattle = Math.max(0, Math.sin(time * 1.3)) ** 6;
    at(ctx, lidPiece(), x, y - 72 - rattle * 2, Math.sin(time * 22) * 0.08 * rattle);
  }
  if (L.BENCH && vis(cam, width, L.BENCH.x - 60, L.BENCH.x + 60)) {
    shade(ctx, L.BENCH.x, L.BENCH.y + 1, 54, 0.2);
    plant(ctx, benchPiece(), L.BENCH.x, L.BENCH.y);
  }
  if (L.GACHA && vis(cam, width, L.GACHA.x - 50, L.GACHA.x + 50)) {
    const { x, y } = L.GACHA;
    shade(ctx, x, y + 1, 36, 0.2);
    plant(ctx, gachaPiece(), x, y);
    drawGlobe(ctx, x, y + GACHA.globe, GACHA.r, { time, theme: 'crag' });
  }
  ctx.restore();
  return true;
}

// ---------- the far view ----------
export function drawCragBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isCrag(map)) return;
  use(map);
  drawCragFar(ctx, cam, width, height, time, map, L, winds(map), phases(map, time));
}

// ---------- over it all ----------
// Heat rising off the hot street and the fires, embers drifting up from the hearth and the forges, sparks off Tora's
// anvil, the chimneys' smoke, a glint running up the sword's blade now and then, and the lamplight at dusk.
export function drawCragLife(ctx, map, cam, width, height, time) {
  if (!isCrag(map)) return;
  use(map);
  const wind = winds(map);
  const dusk = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = 'round';
  // embers rising off the hearth, the braziers and the forges, winking out
  const fires = [];
  if (L.HEARTH) fires.push([L.HEARTH.x, L.HEARTH.y + HEARTH.bowl - 20, 70, 6]);
  if (L.ARENA) for (const s of [-1, 1]) fires.push([L.ARENA.x + s * ARENA.brazier, L.ARENA.y - ARENA.tiers * ARENA.step - 50, 20, 3]);
  if (L.TORA) fires.push([L.TORA.x + (TORA.arch[0] + TORA.arch[1]) / 2, L.TORA.y + TORA.coals - 20, 40, 4]);
  if (L.FORGE) fires.push([L.FORGE.x, L.FORGE.y - 40, 90, wind ? 10 : map.ecCores ? 7 : 4]);
  if (L.STOVE) fires.push([L.STOVE.x, L.STOVE.y - 60, 24, 2]);
  // heat: soft wavy shimmer rising off each fire only (over the street it read as cracks), faint by night
  for (const [fi, [fx, fy, w]] of fires.entries()) {
    if (!(fx > cam.x - 100 && fx < cam.x + width + 100)) continue;
    for (let j = 0; j < 3; j++) {
      const hx = fx + (j - 1) * w * 0.35;
      const u = (time * 0.35 + j * 0.33 + fi * 0.21) % 1;
      const a = 0.3 * Math.sin(Math.PI * u) * (1 - dusk * 0.8);
      if (a < 0.02) continue;
      ctx.strokeStyle = `rgba(255,250,236,${a.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const yy = fy - 20 - u * 30 - (k / 8) * 50;
        const xx = hx + Math.sin(k * 1.3 + time * 2.4 + hx) * 3 + (wind ? k * 3 : 0);
        if (k === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
  }
  // embers rising off the fires, winking out
  for (const [fi, [fx, fy, w, n]] of fires.entries()) {
    if (!(fx > cam.x - 100 && fx < cam.x + width + 100)) continue;
    for (let i = 0; i < n; i++) {
      const u = (time * 0.22 + i / n + fi * 0.37) % 1;
      const ex = fx + Math.sin(i * 7.3 + fi) * w * 0.4 + Math.sin(time * 1.6 + i) * 8 + (wind ? u * 60 : 0);
      const ey = fy - u * 170;
      const a = Math.min(1, u * 6, (1 - u) * 2.5);
      ctx.fillStyle = `rgba(255,${180 - Math.round(u * 60)},90,${(0.85 * a).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8 * (1 - u * 0.5), 0, TAU);
      ctx.fill();
    }
  }
  // sparks off Tora's anvil, in bursts as if she's just struck it
  if (L.TORA) {
    const ax = L.TORA.x + TORA.anvil;
    const ay = L.TORA.y - 37;
    const beat = (time * 0.7) % 1;
    if (beat < 0.25) for (let i = 0; i < 7; i++) {
      const u = beat / 0.25;
      const a = -Math.PI / 2 + (i - 3) * 0.4;
      const d = u * (18 + i * 3);
      ctx.fillStyle = `rgba(255,220,140,${(1 - u).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ax + Math.cos(a) * d, ay + Math.sin(a) * d + u * u * 14, 1.5, 0, TAU);
      ctx.fill();
    }
  }
  // chimney smoke: the homes' stovepipes and the Great Forge, threads rising dead straight (leaning with the wind)
  const smokes = L.HOUSES.map((h) => [h.x + HOUSE.pipe, h.y - HOUSE.h - 42, 0.5]);
  if (L.CHIMNEY) smokes.push([(L.CHIMNEY.x0 + L.CHIMNEY.x1) / 2, L.CHIMNEY.y - 34, wind ? 1.2 : 0.7]);
  for (const [si, [sx, sy, k]] of smokes.entries()) {
    if (!(sx > cam.x - 120 && sx < cam.x + width + 120)) continue;
    for (let i = 0; i < 8; i++) {
      const u = (time * 0.09 + i / 8 + si * 0.21) % 1;
      const lean = wind ? u * u * 90 : Math.sin(u * 5 + i) * 3;
      glow(ctx, sx + lean, sy - u * 150 * k, 6 + u * 20 * k, dusk > 0.5 ? '#c8c0d8' : '#fff2ea', 0.5 * Math.min(1, u * 5, (1 - u) * 2));
    }
  }
  // sun glints running up the rack's steel blades and winking off the spear's tip, one after another
  if (L.RACK && vis(cam, width, L.RACK.x - 60, L.RACK.x + 60) && dusk < 0.9) {
    for (const [k, [bx, len, steel]] of RACK.blades.entries()) {
      if (!steel) continue;
      const u = (time * 0.4 + k * 0.37) % 1;
      if (u < 0.35) glow(ctx, L.RACK.x + bx, L.RACK.y - 20 - (u / 0.35) * (len - 26), 9, '#ffffff', 0.7 * Math.sin(Math.PI * u / 0.35) * (1 - dusk));
    }
    const w2 = Math.max(0, Math.sin(time * 1.1 + 2)) ** 12;
    glow(ctx, L.RACK.x + RACK.spear[0], L.RACK.y + RACK.spear[1], 12, '#ffffff', 0.8 * w2 * (1 - dusk));
  }
  // the canyon's warm haze shimmering up the road from below
  for (const d of L.DOORS) {
    if (d.kind !== 'canyonroad' || !vis(cam, width, d.x - 80, d.x + 160)) continue;
    for (let j = 0; j < 5; j++) {
      const hx = d.x - 30 + j * 34;
      const u = (time * 0.3 + j * 0.23) % 1;
      const a = 0.24 * Math.sin(Math.PI * u) * (1 - dusk * 0.8);
      ctx.strokeStyle = `rgba(255,250,236,${a.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const yy = d.y - 6 - u * 40 - (k / 8) * 60;
        const xx = hx + Math.sin(k * 1.2 + time * 2 + j) * 3;
        if (k === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
  }
  // the ridge road's lantern glowing violet at dusk, motes of moonlight drifting up the road at night
  for (const d of L.DOORS) {
    if (d.kind !== 'ridgeroad' || dusk < 0.02 || !vis(cam, width, d.x - 160, d.x + 60)) continue;
    glow(ctx, d.x - 22, d.y - 104, 46, '#c8a8ff', dusk * (0.5 + 0.08 * Math.sin(time * 1.7)));
    for (let j = 0; j < 6; j++) {
      const u = (time * 0.12 + j / 6) % 1;
      glow(ctx, d.x - 120 + j * 22 + Math.sin(time * 0.8 + j) * 10, d.y - 10 - u * 160, 3.5, '#e8dcff', dusk * 0.8 * Math.min(1, u * 5, (1 - u) * 2));
    }
  }
  // the stew pot steaming on the stove, and a hiss of steam off the quench barrel after each blow on Tora's anvil
  const steam = (x, y, n, rise, a0, phase) => {
    for (let i = 0; i < n; i++) {
      const u = (phase + i / n) % 1;
      glow(ctx, x + Math.sin(u * 6 + i) * 5, y - u * rise, 5 + u * 14, '#ffffff', a0 * Math.min(1, u * 5, (1 - u) * 2));
    }
  };
  if (L.STOVE && vis(cam, width, L.STOVE.x - 60, L.STOVE.x + 60)) steam(L.STOVE.x, L.STOVE.y - 76, 5, 70, 0.4, time * 0.25);
  if (L.TORA && vis(cam, width, L.TORA.x - 140, L.TORA.x + 160)) {
    const beat = (time * 0.7) % 1;
    const hiss = beat > 0.3 && beat < 0.9 ? Math.sin(Math.PI * (beat - 0.3) / 0.6) : 0;
    if (hiss > 0.01) steam(L.TORA.x + TORA.barrel, L.TORA.y - 32, 4, 50 * hiss + 20, 0.45 * hiss, time * 0.8);
  }
  // a glint running up the sword's blade now and then
  if (L.SWORD && L.ROCK && L.GUARD) {
    const u = (time * 0.18) % 1;
    if (u < 0.3) {
      const k = u / 0.3;
      const gy = L.ROCK.y - k * (L.ROCK.y - L.GUARD.y - SWORD.gh);
      glow(ctx, L.SWORD.x - 8, gy, 22, '#ffffff', 0.55 * Math.sin(Math.PI * k));
    }
  }
  // the lamplight at dusk: lanterns, braziers, the hearth, the forges' mouths, lit windows
  if (dusk > 0.01) {
    for (const l of L.LAMPS) {
      const f = 0.85 + 0.15 * Math.sin(time * 6 + l.x);
      glow(ctx, l.x, l.y, l.art === 'forge' ? 110 : 70, l.c ?? '#ffd890', dusk * 0.45 * f);
    }
    const win = (x, y) => glow(ctx, x, y, 28, '#ffd890', dusk * (0.55 + 0.06 * Math.sin(time * 1.4 + x)));
    if (L.HALL) for (const [dx, dy] of [[-78, -(L.ROOF ? L.HALL.y - L.ROOF.y : HALL_H) + 62], [78, -(L.ROOF ? L.HALL.y - L.ROOF.y : HALL_H) + 62], [-82, -46], [82, -46]]) win(L.HALL.x + dx, L.HALL.y + dy);
    if (L.ROWAN) for (const dx of [-60, 60]) win(L.ROWAN.x + dx, L.ROWAN.y - ROWAN.h + 58);
    for (const hs of L.HOUSES) for (const dx of [-52, 52]) win(hs.x + dx, hs.y - HOUSE.h + 62);
  }
  ctx.restore();
}

// ---------- in front of everyone ----------
// Near embers: a few big soft sparks off the hearth and the Great Forge drifting up past the view, out of focus, nearer
// than the town (on screen, sliding a little faster than the street), winking out as they rise; many more once the
// bellows heave again, blown along with the wind. Only near the fires, so the rest of the town stays clear.
const pmod = (a, b) => ((a % b) + b) % b;
const NEAR = 1.35;
export function drawCragFront(ctx, map, cam, width, height, time) {
  if (!isCrag(map)) return;
  use(map);
  const wind = winds(map);
  const dusk = nightOf(map);
  const fires = [];
  if (L.HEARTH) fires.push([L.HEARTH.x, L.HEARTH.y + HEARTH.bowl - 20, 60, 5]);
  if (L.FORGE) fires.push([L.FORGE.x, L.FORGE.y - 40, 80, wind ? 12 : map.ecCores ? 7 : 5]);
  for (const [fi, [fx, fy, w, n]] of fires.entries()) {
    const sx = (fx - cam.x) * NEAR + width * (1 - NEAR) * 0.5;
    if (sx < -200 || sx > width + 200) continue;
    const sy0 = fy - cam.y;
    for (let i = 0; i < n; i++) {
      const h = pmod(Math.sin(i * 12.97 + fi * 3.1) * 43758.5453, 1);
      const u = pmod(time * (0.08 + h * 0.04) + i / n + fi * 0.29, 1);
      const x = sx + (h - 0.5) * w * 1.6 + Math.sin(time * (0.9 + h * 0.5) + i * 2) * 14 + (wind ? u * 220 : u * 18);
      const y = sy0 + 30 - u * (height * 0.9 + 120);
      const a = Math.min(1, u * 5, (1 - u) * 2.2) * (0.75 + 0.25 * Math.sin(time * (5 + h * 3) + i));
      if (a < 0.03) continue;
      const r = 3 + h * 2;
      glow(ctx, x, y, r * 5, '#ff9a4a', 0.34 * a * (0.8 + 0.4 * dusk));
      ctx.fillStyle = rgba(u < 0.5 ? '#fff0c0' : '#ffc070', 0.85 * a);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.8, r, Math.sin(time + i) * 0.4, 0, TAU);
      ctx.fill();
    }
  }
}
