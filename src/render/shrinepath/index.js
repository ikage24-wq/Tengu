// The Fox Shrine Path (remade 2026-12-07 from the player's pick "A, Leaf Money";
// studio/concept/fox-shrine-path-concepts-3.png, docs/remakes/fox-shrine-path.md; data/maps.js shrine,
// `painted: 'shrinepath'`). The sacred hill past the Twilight Ruins at dusk. To the foxes leaves are money, so the
// hill's middle is their bank: the Great Maple, its trunk the vault (a round brass door, a crack open), its four boughs
// the ledges you climb, its crown the bank's whole fortune, which keeps falling off (the island has had no wind since
// festival night, so it just drops; once the wind is back it blows east). At its foot the exchange booth (1 gold = 1
// leaf, fair rates!) with a Kitsune Miko at the counter, and the reserves, a heap of leaves with a Nekomata asleep on
// top. The stone stair up the hill's flank runs through the one tunnel of red gates to the forgotten Fox Shrine.
//   drawShrineBack    the far view (back.js; scenery.js)
//   drawShrineGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the hill, the stair and
//                     its gates, the Great Maple and its crown, the vines, the bank, the great gate, the shrine
//   drawShrineStreet  (town.js drawStreet, every frame): where you and the monsters are, and the story's state
//   drawShrineLife    over it all (scenery.js drawCritters): the falling money, the foxfire, lamplight
// Everything still is painted once (bossart/kit.js pieces); only flames, light, leaves, cloth and the moving parts are
// drawn each frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { layoutOf, floorsOf, hillY, SHRINE, GREAT, TREE } from './layout.js';
import {
  hillPiece, wallPiece, stairPiece, tunnelGatePiece, greatGatePiece, gateLanternPiece, shidePiece, ropePiece, greatMaplePiece,
  crownPiece, vinePiece, vaultDoorPiece, boothBackPiece, boothFrontPiece, BOOTH, stampPiece, stampedLeafPiece,
  reservesPiece, HEAP, shrinePiece, HALL, charmPiece, bellsPiece, toroPiece, foxStatuePiece, FOX, bibPiece,
  pathDoorPiece, roadDoorPiece, boughUnder, MOSS, MAPLE, LEAF,
} from './pieces.js';
import { drawShrineFar } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let TUFTS = [];
let GRASS = [];
let WISPS = [];
let DRIFT = [];
let MONEY = [];
let REL = [];
const isShrine = (map) => map?.look?.painted === 'shrinepath';
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, pc, x, y, r = 0) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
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
  g.addColorStop(0, `rgba(92,58,96,${a})`);
  g.addColorStop(0.55, `rgba(92,58,96,${a * 0.6})`);
  g.addColorStop(1, 'rgba(92,58,96,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
const ease = (u) => u * u * (3 - 2 * u);
// the longest stretch one hill piece covers
const SEG = 600;

// The Great Maple's crown, relative to its trunk's foot: [x, y, rx, ry, leaf family]. The back masses stand behind the
// trunk and boughs, the front ones over the trunk's top (all above the highest bough's walkers), a small mass of leaf
// at each bough's tip.
const CROWN_BACK = [[-340, -880, 190, 130, 'wine'], [310, -900, 200, 135, 'wine'], [0, -1000, 230, 130, 'red'], [-560, -760, 120, 90, 'red'], [580, -800, 130, 90, 'red']];
const CROWN_FRONT = [[-200, -940, 150, 100, 'orange'], [190, -960, 150, 100, 'gold'], [0, -1064, 170, 80, 'gold'], [-420, -990, 120, 85, 'orange'], [420, -1010, 120, 85, 'orange'], [-40, -850, 120, 58, 'gold']];
const TIP = { rx: 46, ry: 34, up: 22, out: 26 };

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += SEG) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + SEG)]);
  REL = L.TREE ? L.BOUGHS.map((b) => ({ x0: b.x0 - L.TREE.x, x1: b.x1 - L.TREE.x, y: b.y - L.TREE.y, root: b.root })) : [];
  const r = rng(91);
  // grass tufts along the level ground and the boughs (they part for whoever passes)
  TUFTS = [];
  const busy = (x, y) => L.DOORS.some((d) => Math.abs(d.y - y) < 4 && Math.abs(d.x - x) < 60)
    || L.VINES.some(([vx, t, b]) => (b === y || t === y) && Math.abs(vx - x) < 20)
    || (L.TREE && y === L.TREE.y && Math.abs(x - L.TREE.x) < TREE.flare)
    || (L.EXCHANGE && y === L.EXCHANGE.y && Math.abs(x - L.EXCHANGE.x) < 96)
    || (L.RESERVES && y === L.RESERVES.y && Math.abs(x - L.RESERVES.x) < 58);
  for (const [a, b, y] of floorsOf(L)) for (let x = a + 14; x < b - 14; x += 40 + r() * 60) if (!busy(x, y)) TUFTS.push({ x, y, h: 6 + r() * 7, red: r() < 0.3 });
  // the grass along the hill's turf lip (all but the stair), each tuft's blades leaning their own way
  GRASS = [];
  const g = rng(57);
  const T = L.TERRAIN;
  for (let i = 1; i < T.length; i++) {
    const [ax, ay] = T[i - 1];
    const [bx, by] = T[i];
    if (L.STAIR && ax >= L.STAIR.x0 - 1 && bx <= L.STAIR.x1 + 1) continue;
    for (let x = ax + g() * 14; x < bx; x += 9 + g() * 12) {
      const y = ay + ((by - ay) * (x - ax)) / Math.max(1, bx - ax) + 9;
      const h = 6 + g() * 5;
      GRASS.push({ x, y, h, c: g() < 0.5 ? MOSS[3] : MOSS[2], blades: [0, 1, 2, 3].map((k) => [(k - 1.5) * 2.4, (k - 1.5) * 0.35 + (g() - 0.5) * 0.3, 0.85 + g() * 0.3]) });
    }
  }
  // the money: leaves letting go of the crown one by one, spinning down to whatever is under them, lying a while
  MONEY = [];
  if (L.TREE) {
    for (let i = 0; i < 30; i++) {
      const fam = ['gold', 'orange', 'red', 'wine'][i % 4];
      MONEY.push({ x: L.TREE.x + (r() - 0.5) * 1000, y: L.TREE.y - 560 - r() * 260, per: 9 + r() * 7, off: r() * 20, sp: 34 + r() * 18, sw: 14 + r() * 16, turns: 2 + Math.floor(r() * 3), s: 3.4 + r() * 1.6, c: LEAF[fam][1 + Math.floor(r() * 2)], ph: r() * TAU });
    }
  }
  // strays fluttering straight down across the rest of the hill (no wind to carry them; once it's back, east)
  DRIFT = [];
  for (let i = 0; i < 30; i++) DRIFT.push({ x: r() * L.WIDTH, y0: 300 + r() * 600, sp: 14 + r() * 10, sw: 10 + r() * 14, ph: r() * TAU, s: 3 + r() * 2, c: r() < 0.5 ? MAPLE[2] : MAPLE[3] });
  // fox fires: soft blue-white flames that come and go over the path at dusk, each wandering its own slow loop above a
  // floor (the hill, a bough), brighter as night comes
  WISPS = [];
  const f = rng(77);
  for (let x = 120 + f() * 80; x < L.WIDTH - 80; x += 150 + f() * 110) {
    const y = hillY(L, x);
    if (L.FOXFIRE && Math.abs(x - L.FOXFIRE.x) < 90) continue;
    WISPS.push({ x, y: y - 26 - f() * 30, rx: 26 + f() * 30, ry: 6 + f() * 8, sp: 0.25 + f() * 0.2, ph: f() * TAU, s: 0.75 + f() * 0.35, on: 0.12 + f() * 0.1 });
  }
  // (and they gather at the shrine: a few wandering wide loops round the hall)
  if (L.SHRINE) for (let k = 0; k < 6; k++) {
    WISPS.push({ x: L.SHRINE.x + (k - 2.5) * 52 + (f() - 0.5) * 20, y: L.SHRINE.y - 70 - f() * 90, rx: 30 + f() * 40, ry: 10 + f() * 14, sp: 0.2 + f() * 0.2, ph: f() * TAU, s: 0.8 + f() * 0.3 });
  }
  for (const b of L.BOUGHS) for (let k = 0; k < 2; k++) {
    const x = b.x0 + (b.x1 - b.x0) * (0.3 + k * 0.4) + (f() - 0.5) * 40;
    WISPS.push({ x, y: b.y - 28 - f() * 20, rx: 20 + f() * 20, ry: 5 + f() * 6, sp: 0.25 + f() * 0.2, ph: f() * TAU, s: 0.7 + f() * 0.3, on: 0.12 + f() * 0.1 });
  }
}

// The floor right under (x, y): the hill, or a bough between.
function floorUnder(x, y) {
  let best = hillY(L, x);
  for (const b of L.BOUGHS) if (x >= b.x0 && x <= b.x1 && b.y >= y && b.y < best) best = b.y;
  return best;
}

export function drawShrineGround(ctx, map, cam, width, time) {
  if (!isShrine(map)) return;
  use(map);
  const bottom = MAPH(map);
  const wind = Boolean(map.spWind);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // ---- the hill, its stair and the stair's gate tunnel ----
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, hillPiece(x0, x1, bottom, L.TERRAIN, L.STAIR, L.TREE?.x));
  // the summit's stone wall (from the stair's top on east) and the stair up to it: one build of the same stone, drawn
  // as one (every outline, then every fill), so no line runs between them
  const s = L.STAIR;
  const summit = s ? L.FLATS.find((f) => f[2] === s.y1 && f[0] >= s.x1 - 1) : null;
  const stone = [];
  if (summit && vis(cam, width, summit[0] - (summit[0] === s.x1 ? s.x1 - s.x0 + 60 : 60), summit[1])) stone.push([wallPiece(summit[1] - summit[0] + 10, summit[0] === s.x1 ? { dx: s.x1 - s.x0, dy: s.y0 - s.y1 } : null), summit[0], summit[2]]);
  if (s && vis(cam, width, s.x0 - 40, s.x1 + 40)) stone.push([stairPiece(s.x1 - s.x0, s.y0 - s.y1), s.x0, s.y0]);
  for (const pass of ['line', 'fill']) {
    for (const [pc, x, y] of stone) {
      ctx.save();
      ctx.translate(x, y);
      drawPiece(ctx, pc, pass);
      ctx.restore();
    }
  }
  drawGrass(ctx, map, cam, width, time);
  if (s && vis(cam, width, s.x0 - 40, s.x1 + 40)) for (const [i, g] of L.GATES.entries()) plant(ctx, tunnelGatePiece(i * 7 + Math.round(g.x / 30)), g.x, g.y, 0, 3);
  // ---- the Great Maple: its crown's back, the tree, its vault, its vines, its lanterns, its crown's front ----
  if (L.TREE && vis(cam, width, L.TREE.x - 720, L.TREE.x + 720)) drawTree(ctx, map, time, wind);
  // ---- the bank: the exchange booth and its teller, the reserves and their sleeper ----
  if (L.EXCHANGE && vis(cam, width, L.EXCHANGE.x - 130, L.EXCHANGE.x + 130)) drawBooth(ctx, L.EXCHANGE.x, L.EXCHANGE.y, time);
  if (L.RESERVES && vis(cam, width, L.RESERVES.x - 80, L.RESERVES.x + 80)) drawReserves(ctx, L.RESERVES.x, L.RESERVES.y, time, wind);
  // ---- the great gate, the shrine, the doors ----
  if (L.GREATGATE && vis(cam, width, L.GREATGATE.x - 140, L.GREATGATE.x + 140)) drawGreatGate(ctx, L.GREATGATE.x, L.GREATGATE.y, time);
  if (L.SHRINE && vis(cam, width, L.SHRINE.x - SHRINE.guard - 60, L.SHRINE.x + SHRINE.guard + 60)) drawShrine(ctx, map, time);
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 180, d.x + 180)) continue;
    if (d.kind === 'path') plant(ctx, pathDoorPiece(), d.x, d.y);
    if (d.kind === 'road') plant(ctx, roadDoorPiece(), d.x, d.y);
  }
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}

// The Great Maple, its crown breathing (a slow sway; a little more once the wind is back).
function drawTree(ctx, map, time, wind) {
  const { x, y } = L.TREE;
  const amp = wind ? 0.024 : 0.014;
  const sway = (i, k = 1) => (Math.sin(time * 0.45 + i * 1.9) * 0.7 + Math.sin(time * 0.71 + i) * 0.3) * amp * k + (wind ? 0.01 : 0);
  for (const [i, [cx, cy, rx, ry, fam]] of CROWN_BACK.entries()) at(ctx, crownPiece(rx, ry, fam, i + 1), x + cx, y + cy, sway(i, 0.6));
  shade(ctx, x, y + 1, TREE.flare + 20, 0.24);
  plant(ctx, greatMaplePiece(REL), x, y);
  // the vault door, a crack open, breathing on its hinge (the hinge on the hollow's west edge)
  const hx = x - TREE.door - 2;
  const hy = y - TREE.vault;
  const open = 0.2 + Math.sin(time * 0.6) * 0.04;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(Math.cos(open * 1.4), 1);
  both(ctx, vaultDoorPiece(TREE.door + 2));
  ctx.restore();
  // the vines off the boughs
  for (const [i, [vx, t, b]] of L.VINES.entries()) {
    ctx.save();
    ctx.translate(vx, t);
    ctx.rotate(Math.sin(time * 0.9 + i * 1.3) * (wind ? 0.012 : 0.005));
    both(ctx, vinePiece(b - t));
    ctx.restore();
  }
  // the paper lanterns hanging under the boughs
  for (const l of L.BOUGH_LAMPS) {
    const b = L.BOUGHS.filter((q) => l.x >= q.x0 && l.x <= q.x1 && q.y < l.y).sort((p, q) => q.y - p.y)[0];
    const hook = b ? boughUnder(b, l.x) - 1 : l.y - 22;
    at(ctx, gateLanternPiece(), l.x, hook, Math.sin(time * 1.1 + l.x * 0.1) * (wind ? 0.1 : 0.05));
  }
  for (const [i, [cx, cy, rx, ry, fam]] of CROWN_FRONT.entries()) at(ctx, crownPiece(rx, ry, fam, i + 11), x + cx, y + cy, sway(i + 5));
  // a small mass of leaf at each bough's tip
  for (const [i, b] of REL.entries()) {
    const s = b.root === 'right' ? -1 : 1;
    const tip = s > 0 ? b.x1 : b.x0;
    at(ctx, crownPiece(TIP.rx, TIP.ry, i % 2 ? 'orange' : 'red', i + 21), x + tip + s * TIP.out, y + b.y - TIP.up, sway(i + 9, 1.2));
  }
}

// The exchange: its back (posts, roof, sign), its teller behind the counter, the counter, the stack of sealed leaves
// growing one every few seconds (cleared away when it gets tall), the booth's lantern on its eave.
const TELLER = { def: null, hp: 1, uid: 9440, x: 0, y: 0, dir: 1, heading: 1, state: 'idle', stagger: 0, flash: 0, phase: 0 };
const SEAL = 2.8;
function drawBooth(ctx, x, y, time) {
  shade(ctx, x, y + 1, 96, 0.2);
  plant(ctx, boothBackPiece(), x, y);
  TELLER.def ??= MOBS.kitsunemiko;
  // (a puppet at full health, so no "nearly beaten" sweat drop over her)
  TELLER.hp = TELLER.def.hp;
  TELLER.x = x + BOOTH.teller[0];
  TELLER.y = y + BOOTH.teller[1];
  drawMonster(ctx, TELLER, TELLER.x, TELLER.y, time, time);
  plant(ctx, boothFrontPiece(), x, y);
  // the stack: one more sealed leaf every SEAL seconds, ten high, then cleared and begun again
  const n = Math.floor(time / SEAL);
  const k = n % 11;
  const u = (time % SEAL) / SEAL;
  const [sx, sy] = BOOTH.stack;
  for (let i = 0; i < k; i++) at(ctx, stampedLeafPiece(i + n - k), x + sx + Math.sin(i * 2.3) * 1.6, y + sy - 2 - i * 2.2, Math.sin(i * 1.7) * 0.12);
  // the newest one dropping onto the stack, a soft red pop as it's sealed
  if (k < 10) {
    const d = ease(Math.min(1, u / 0.18));
    at(ctx, stampedLeafPiece(n), x + sx + Math.sin(k * 2.3) * 1.6, y + sy - 2 - k * 2.2 - (1 - d) * 10, Math.sin(k * 1.7) * 0.12 + (1 - d) * 0.6);
    if (u > 0.18 && u < 0.4) {
      const p = (u - 0.18) / 0.22;
      ctx.strokeStyle = rgba('#e0504a', 0.6 * (1 - p));
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x + sx, y + sy - 2 - k * 2.2, 4 + p * 9, 2 + p * 4, 0, 0, TAU);
      ctx.stroke();
    }
  }
  at(ctx, stampPiece(), x + BOOTH.stamp[0], y + BOOTH.stamp[1] - 5);
  // the lantern on its eave
  for (const l of L.BOOTH_LAMPS) {
    const ey = y + BOOTH.roof + 4;
    ctx.strokeStyle = '#7a5a6a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(l.x, ey);
    ctx.lineTo(l.x, l.y - 22);
    ctx.stroke();
    at(ctx, gateLanternPiece(), l.x, l.y - 22, Math.sin(time * 1.2 + l.x) * 0.06);
  }
}

// The reserves: the heap in its tray, a Nekomata asleep on top (breathing, her z's drifting up).
const SLEEPER = { def: null, hp: 1, uid: 9441, x: 0, y: 0, dir: -1, heading: -1, state: 'idle', stagger: 0, flash: 0, phase: 0, habit: { kind: 'nap', until: Infinity } };
function drawReserves(ctx, x, y, time) {
  shade(ctx, x, y + 1, 60, 0.22);
  plant(ctx, reservesPiece(), x, y);
  SLEEPER.def ??= MOBS.nekomata;
  SLEEPER.hp = SLEEPER.def.hp;
  SLEEPER.x = x - 6;
  SLEEPER.y = y + HEAP.top + 6;
  drawMonster(ctx, SLEEPER, SLEEPER.x, SLEEPER.y, time, time);
}

// The great gate: its posts and beams, its sacred rope and paper zigzags fluttering, its lanterns swaying.
function drawGreatGate(ctx, x, y, time) {
  const { post, h } = GREAT;
  shade(ctx, x - post, y + 1, 22, 0.22);
  shade(ctx, x + post, y + 1, 22, 0.22);
  plant(ctx, greatGatePiece(), x, y);
  const ry = y - h + 86;
  at(ctx, ropePiece(post * 2 - 12, 12), x - post + 6, ry);
  for (const [i, u] of [0.25, 0.5, 0.75].entries()) {
    const sx = x - post + 6 + (post * 2 - 12) * u;
    const sy = ry + Math.sin(u * Math.PI) * 12 + 3;
    at(ctx, shidePiece(4), sx, sy, Math.sin(time * 2.2 + i * 1.7) * 0.12 + Math.sin(time * 3.7 + i) * 0.05);
  }
  for (const l of L.GATE_LAMPS) at(ctx, gateLanternPiece(), l.x, l.y - 22, Math.sin(time * 1.1 + l.x * 0.1) * 0.06);
}
// The shrine: its hall, its sacred rope and zigzags, the charm on its door until the sanctum opens, the bells on its
// rope once someone hangs them, its stone lanterns (lit once someone relights them), its fox guardians and their bibs.
function drawShrine(ctx, map, time) {
  const { x, y } = L.SHRINE;
  const lit = Boolean(map.spLit);
  shade(ctx, x, y + 1, SHRINE.half + 10, 0.2);
  plant(ctx, shrinePiece(lit), x, y);
  const top = y - HALL.plinth - HALL.wall + 6;
  at(ctx, ropePiece(HALL.half * 2 - 20, 10), x - HALL.half + 10, top);
  for (const [i, u] of [0.15, 0.38, 0.62, 0.85].entries()) {
    const sx = x - HALL.half + 10 + (HALL.half * 2 - 20) * u;
    at(ctx, shidePiece(3), sx, top + Math.sin(u * Math.PI) * 10 + 3, Math.sin(time * 2 + i * 1.9) * 0.12);
  }
  if (map.spBells) at(ctx, bellsPiece(), x + HALL.bell[0], y + HALL.bell[1] + 6, Math.sin(time * 1.4) * 0.05);
  if (!map.spOpen) at(ctx, charmPiece(), x, y - HALL.plinth - HALL.wall / 2 + 4, Math.sin(time * 1.7) * 0.03);
  for (const s of [-1, 1]) plant(ctx, toroPiece(lit), x + s * SHRINE.lamp, y);
  for (const st of L.STATUES) {
    shade(ctx, st.x, st.y + 1, 26, 0.2);
    plant(ctx, foxStatuePiece(st.face), st.x, st.y);
    at(ctx, bibPiece(), st.x + FOX.bib[0] * st.face, st.y + FOX.bib[1], Math.sin(time * 1.5 + st.x) * 0.1);
  }
}
// The hill's grass along its turf lip: it parts for whoever walks through and springs back; still while the island has
// no wind, rippling in long waves rolling east once the wind is back.
function drawGrass(ctx, map, cam, width, time) {
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  const wind = Boolean(map.spWind);
  ctx.lineCap = 'round';
  for (const t of GRASS) {
    if (!vis(cam, width, t.x - 12, t.x + 12)) continue;
    let bend = wind ? 0.1 + Math.sin(time * 1.7 - t.x * 0.021) * 0.12 + Math.max(0, Math.sin(time * 0.55 - t.x * 0.006)) * 0.22 : 0;
    for (const m of movers) {
      if (Math.abs(m.y - (t.y - 9)) > 8) continue;
      const d = t.x - m.x;
      if (Math.abs(d) < 24) bend += Math.sign(d || 1) * (1 - Math.abs(d) / 24) * 0.8;
    }
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? t.c : rgba(MOSS[4], 0.55);
      ctx.lineWidth = pass ? 1.3 : 2.2;
      ctx.beginPath();
      for (const [dx, lean, tip] of t.blades) {
        const x = t.x + dx;
        ctx.moveTo(x, t.y + 1);
        ctx.quadraticCurveTo(x + (lean + bend * 0.5) * t.h * 0.4, t.y - t.h * 0.6, x + (lean + bend) * t.h, t.y - t.h * tip);
      }
      ctx.stroke();
    }
  }
}
// Grass tufts along the floors: they part for whoever passes and spring back.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  const lean0 = map.spWind ? 0.12 : 0;
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 0.8 + t.x * 0.05) * 0.04 + lean0;
    for (const m of movers) {
      if (Math.abs(m.y - t.y) > 6) continue;
      const d = t.x - m.x;
      if (Math.abs(d) < 26) lean += Math.sign(d || 1) * (1 - Math.abs(d) / 26) * 0.7;
    }
    ctx.save();
    ctx.translate(t.x, t.y + 1);
    ctx.rotate(lean);
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(-4, -t.h * 0.6, -6, -t.h);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(1, -t.h * 0.7, 0.5, -t.h * 1.15);
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(4, -t.h * 0.6, 6, -t.h * 0.9);
    ctx.strokeStyle = rgba(MOSS[4], 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = t.red ? MAPLE[3] : MOSS[2];
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- every frame, in the street pass: where you and the monsters are, and the story's state ----------
export function drawShrineStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isShrine(map)) return false;
  use(map);
  shrineState(map, hero);
  map.spMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}
// The story's state on the map: where you are; whether the shrine's lanterns are relit (story 4.2 done), whether the
// Nekomata's bells hang on its rope (Elowen's "foxfire" errand done), whether the sanctum is open (story 4.3 begun),
// whether the wind is back (the finale: the falling money blows east).
export function shrineState(map, hero = {}) {
  map.spYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.spLit = Boolean(hero.shrineLit);
  map.spBells = Boolean(hero.bellsHung);
  map.spOpen = Boolean(hero.sanctumOpen);
  map.spWind = Boolean(hero.wind);
}

// ---------- the far view ----------
export function drawShrineBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isShrine(map)) return;
  use(map);
  drawShrineFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
const LIE = 4;
const FADE = 1.2;
export function drawShrineLife(ctx, map, cam, width, height, time) {
  if (!isShrine(map)) return;
  use(map);
  const night = nightOf(map);
  const wind = Boolean(map.spWind);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the foxes' foxfire: a column of soft blue-white fox flames rising beside the tree to its top bough
  if (L.FOXFIRE && vis(cam, width, L.FOXFIRE.x - 80, L.FOXFIRE.x + 80)) {
    const { x, w, top, bottom } = L.FOXFIRE;
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, rgba('#d8ecff', 0));
    g.addColorStop(0.15, rgba('#c8e0ff', 0.14));
    g.addColorStop(1, rgba('#b8d4ff', 0.2));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.4, bottom);
    ctx.quadraticCurveTo(x - w * 0.7, (top + bottom) / 2, x - w * 0.45, top);
    ctx.lineTo(x + w * 0.45, top);
    ctx.quadraticCurveTo(x + w * 0.7, (top + bottom) / 2, x + w * 0.4, bottom);
    ctx.closePath();
    ctx.fill();
    const n = 22;
    const span = bottom - top;
    for (let i = 0; i < n; i++) {
      const u = (time * 0.07 + i / n) % 1;
      const yy = bottom - u * span;
      const xx = x + Math.sin(time * 1.4 + i * 2.1 + u * 7) * w * 0.42;
      const a = Math.sin(u * Math.PI) * 0.9;
      foxflame(ctx, xx, yy, 1 + (i % 3) * 0.25, a, time + i);
    }
    glow(ctx, x, bottom - 20, 60, '#c8e0ff', 0.35);
  }
  // fox fires climbing the stair through its gates one after another, fading in at its foot and out at its top, as if
  // showing you the way up to the shrine
  if (L.STAIR && vis(cam, width, L.STAIR.x0 - 40, L.STAIR.x1 + 40)) {
    const s = L.STAIR;
    const n = 8;
    for (let k = 0; k < n; k++) {
      const u = (time / 22 + k / n) % 1;
      const a = Math.min(1, u * 6, (1 - u) * 6) * (0.65 + 0.35 * night);
      const x = lerp(s.x0, s.x1, u) + Math.sin(time * 0.9 + k * 1.7) * 6;
      const y = lerp(s.y0, s.y1, u) - 34 + Math.sin(time * 1.6 + k * 2) * 4;
      foxflame(ctx, x, y, 0.85, a, time + k * 1.3);
    }
  }
  // fox fires wandering over the path, each fading in and out on its own slow breath
  for (const w of WISPS) {
    if (!vis(cam, width, w.x - w.rx - 20, w.x + w.rx + 20)) continue;
    const u = time * w.sp + w.ph;
    const a = (0.35 + 0.65 * Math.max(0, Math.sin(time * 0.23 + w.ph * 1.7))) * (0.65 + 0.35 * night);
    foxflame(ctx, w.x + Math.sin(u) * w.rx, w.y + Math.sin(u * 2 + 1) * w.ry * 0.5 + Math.sin(time * 1.3 + w.ph) * 3, w.s, a, time + w.ph * 3);
  }
  // the money falling off the Great Maple: each leaf lets go, spins down to what's under it (east on the wind, once
  // it's back), lies there a while and fades
  for (const lf of MONEY) {
    const drift = wind ? 260 : 0;
    const lx = lf.x + drift;
    const ly = floorUnder(lx, lf.y) - 1;
    const fall = (ly - lf.y) / (lf.sp * (wind ? 1.5 : 1));
    // (its cycle always long enough to land, lie and fade: never snatched back up mid-fall)
    const c = (time + lf.off) % Math.max(lf.per, fall + LIE + FADE + 0.5);
    if (!vis(cam, width, Math.min(lf.x, lx) - 40, Math.max(lf.x, lx) + 40)) continue;
    if (c < fall) {
      const u = c / fall;
      const xx = lf.x + drift * ease(u) + Math.sin(u * lf.turns * TAU) * lf.sw * Math.sin(u * Math.PI);
      const yy = lerp(lf.y, ly, u);
      leafAt(ctx, xx, yy, lf.s, lf.ph + c * 3.2, lf.c, Math.min(1, u * 6));
    } else if (c < fall + LIE + FADE) {
      const a = c < fall + LIE ? 1 : 1 - (c - fall - LIE) / FADE;
      leafFlat(ctx, lx, ly, lf.s, lf.ph, lf.c, a);
    }
  }
  // now and then a leaf slips out of the vault's open door and flutters down in front of it
  if (L.TREE && vis(cam, width, L.TREE.x - 120, L.TREE.x + 120)) {
    for (let k = 0; k < 2; k++) {
      const per = 7;
      const c = (time + k * 3.5) % per;
      const x0 = L.TREE.x + TREE.door - 4;
      const y0 = L.TREE.y - TREE.vault + 8;
      const dur = 2.4;
      if (c < dur) {
        const u = c / dur;
        const xx = x0 + 10 + ease(u) * (26 + k * 18) + Math.sin(u * TAU * 1.5) * 8 * Math.sin(u * Math.PI);
        const yy = lerp(y0, L.TREE.y - 1, ease(u));
        leafAt(ctx, xx, yy, 3.6, c * 3 + k, k ? LEAF.gold[1] : LEAF.red[2], Math.min(1, u * 8));
      } else if (c < dur + 3) {
        leafFlat(ctx, x0 + 10 + 26 + k * 18, L.TREE.y - 1, 3.6, k, k ? LEAF.gold[1] : LEAF.red[2], c < dur + 2 ? 1 : 1 - (c - dur - 2));
      }
    }
  }
  // lamplight as dusk turns to night: the gate's lanterns, the booth's, the boughs', the shrine's (once relit)
  // (each flame flickers on its own)
  const flick = (l) => 0.82 + 0.1 * Math.sin(time * 7.3 + l.x) + 0.08 * Math.sin(time * 11.7 + l.x * 1.7);
  for (const l of [...L.GATE_LAMPS, ...L.BOOTH_LAMPS]) glow(ctx, l.x, l.y, 46, '#ffc890', (0.12 + 0.4 * night) * flick(l));
  for (const l of L.BOUGH_LAMPS) glow(ctx, l.x, l.y, 40, '#ffc890', (0.1 + 0.4 * night) * flick(l));
  if (map.spLit) for (const l of L.SHRINE_LAMPS) glow(ctx, l.x, l.y, 54, '#ffd8a0', (0.25 + 0.45 * night) * flick(l));
  // stray maple leaves fluttering down over the rest of the hill (carried east as they fall, once the wind is back)
  for (const lf of DRIFT) {
    const span = 900;
    const fallen = (time * lf.sp + lf.ph * 100) % span;
    const yy = lf.y0 + fallen;
    const xx = lf.x + Math.sin(time * 0.7 + lf.ph) * lf.sw + (wind ? fallen * 0.9 : 0);
    if (!vis(cam, width, xx - 10, xx + 10)) continue;
    const a = Math.min(1, Math.sin(((yy - lf.y0) / span) * Math.PI) * 2);
    if (yy > floorUnder(xx, lf.y0) - 2) continue;
    leafAt(ctx, xx, yy, lf.s, time * 1.6 + lf.ph, lf.c, a * 0.9);
  }
  ctx.restore();
}
// A fox flame: a soft teardrop of blue-white fire with a curled tip, breathing.
// (a fox fire, the old way: a round orb of cold blue flame with three tongues licking up off it, the middle one tall
// and curling, each flickering on its own, a paler flame inside and a white heart; never a one-pointed teardrop, which
// reads as a raindrop)
function foxflame(ctx, x, y, s, a, t) {
  if (a <= 0.02) return;
  glow(ctx, x, y - 3 * s, 20 * s, '#8fc4ff', 0.45 * a);
  const f1 = Math.sin(t * 4.3) * 1.5 + Math.sin(t * 7.1) * 0.7;
  const f2 = Math.sin(t * 5.2 + 1) * 1.4;
  const f3 = Math.sin(t * 4.7 + 2) * 1.4;
  const curl = Math.sin(t * 1.9) * 2.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.bezierCurveTo(-5.5, -4, -6 + f2 * 0.3, -7, -5 + f2 * 0.6, -10.5 + f2 * 0.4);
  ctx.bezierCurveTo(-3.5, -8, -2.5, -7, -1.6, -8);
  ctx.bezierCurveTo(-1.5 + f1 * 0.3, -12, curl - 1, -15, curl + 1.5, -19 + f1 * 0.5);
  ctx.bezierCurveTo(curl + 2.5, -15, 2.5, -11, 2, -8);
  ctx.bezierCurveTo(3, -8.5, 4 + f3 * 0.3, -9.5, 5 + f3 * 0.5, -12 + f3 * 0.4);
  ctx.bezierCurveTo(5.8, -7, 5.4, -3, 5, 0);
  ctx.bezierCurveTo(5, 3.4, 2.6, 5.4, 0, 5.4);
  ctx.bezierCurveTo(-2.6, 5.4, -5, 3.4, -5, 0);
  ctx.closePath();
  ctx.fillStyle = rgba('#a8d0ff', 0.9 * a);
  ctx.fill();
  // the paler flame inside
  ctx.beginPath();
  ctx.moveTo(-3, 1);
  ctx.bezierCurveTo(-3.4, -4, -1 + f1 * 0.2, -8, curl * 0.5 + 0.6, -12 + f1 * 0.3);
  ctx.bezierCurveTo(2, -7, 3.4, -3, 3, 1);
  ctx.bezierCurveTo(3, 3, 1.5, 3.6, 0, 3.6);
  ctx.bezierCurveTo(-1.5, 3.6, -3, 3, -3, 1);
  ctx.fillStyle = rgba('#e2f0ff', 0.85 * a);
  ctx.fill();
  // its white heart
  ctx.beginPath();
  ctx.ellipse(0, 0.6, 2.6, 2.3, 0, 0, TAU);
  ctx.fillStyle = rgba('#ffffff', a);
  ctx.fill();
  ctx.restore();
}
// A maple leaf's outline (five lobes) at the origin, `s` its size.
function leafPath(ctx, s) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const u = (k / 10) * TAU - Math.PI / 2;
    const r = (k % 2 ? 0.45 : 1) * s;
    const px = Math.cos(u) * r;
    const py = Math.sin(u) * r;
    if (k) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
}
// A small falling maple leaf at (x, y), tumbling.
function leafAt(ctx, x, y, s, spin, c, a) {
  if (a <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.scale(1, 0.55 + 0.45 * Math.cos(spin * 0.7));
  ctx.fillStyle = rgba(c, a);
  leafPath(ctx, s);
  ctx.fill();
  ctx.restore();
}
// A maple leaf lying on a floor at (x, y), flat.
function leafFlat(ctx, x, y, s, turn, c, a) {
  if (a <= 0.02) return;
  ctx.save();
  ctx.translate(x, y - s * 0.3);
  ctx.scale(1, 0.32);
  ctx.rotate(turn);
  ctx.fillStyle = rgba(c, a);
  leafPath(ctx, s);
  ctx.fill();
  ctx.restore();
}

// ---------- in front of everyone ----------
// The bank's money falling past the view: a few big maple leaves off the Great Maple's crown, nearer than the hill (on
// screen, sliding a little faster than it), tumbling straight down in the still air (no wind since festival night), each
// a soft five-lobed leaf with round lobes and a vein; thicker near the tree, a stray one elsewhere. Once the wind is back
// they blow east.
const pmod = (a, b) => ((a % b) + b) % b;
const NEAR = 1.4;
function nearLeaf(ctx, x, y, s, spin, flip, P, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.scale(1, flip);
  ctx.globalAlpha = a;
  // five lobes fanned over the top (the middle one longest, the lowest two short), each a narrow bulge ending in a
  // round tip, the gaps between them shallow notches; the stem's gap at the bottom
  const lobes = [[-90, 1], [-90 - 62, 0.86], [-90 + 62, 0.86], [-90 - 122, 0.58], [-90 + 122, 0.58]].sort((p, q) => p[0] - q[0]);
  const deg = (d) => (d * Math.PI) / 180;
  const pt = (d, r) => [Math.cos(deg(d)) * r * s, Math.sin(deg(d)) * r * s];
  ctx.beginPath();
  const base = pt(90, 0.12);
  ctx.moveTo(base[0] - s * 0.08, base[1]);
  for (const [d, r] of lobes) {
    const n0 = pt(d - 26, 0.36);
    const t0 = pt(d - 9, r * 0.92);
    const tip = pt(d, r);
    const t1 = pt(d + 9, r * 0.92);
    const n1 = pt(d + 26, 0.36);
    ctx.lineTo(n0[0], n0[1]);
    ctx.quadraticCurveTo(t0[0], t0[1], tip[0] + Math.cos(deg(d - 90)) * s * 0.07, tip[1] + Math.sin(deg(d - 90)) * s * 0.07);
    ctx.quadraticCurveTo(tip[0] + Math.cos(deg(d)) * s * 0.1, tip[1] + Math.sin(deg(d)) * s * 0.1, tip[0] + Math.cos(deg(d + 90)) * s * 0.07, tip[1] + Math.sin(deg(d + 90)) * s * 0.07);
    ctx.quadraticCurveTo(t1[0], t1[1], n1[0], n1[1]);
  }
  ctx.lineTo(base[0] + s * 0.08, base[1]);
  ctx.closePath();
  ctx.fillStyle = P[2];
  ctx.fill();
  ctx.strokeStyle = P[3];
  ctx.lineWidth = 1;
  ctx.stroke();
  // the veins out to each lobe, and the stem, in its own darker colour
  ctx.strokeStyle = rgba(P[4], 0.65);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (const [d, r] of lobes) {
    const e = pt(d, r * 0.78);
    ctx.moveTo(base[0], base[1]);
    ctx.lineTo(e[0], e[1]);
  }
  ctx.stroke();
  ctx.strokeStyle = P[4];
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(base[0], base[1]);
  ctx.quadraticCurveTo(s * 0.05, s * 0.42, s * 0.16, s * 0.62);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // a lit edge on the upper lobes
  ctx.fillStyle = rgba(P[0], 0.4);
  ctx.beginPath();
  ctx.ellipse(-s * 0.18, -s * 0.5, s * 0.18, s * 0.09, -0.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}
export function drawShrineFront(ctx, map, cam, width, height, time) {
  if (!isShrine(map)) return;
  use(map);
  const wind = Boolean(map.spWind);
  const dim = 1 - 0.45 * nightOf(map);
  const tree = L.TREE;
  const kinds = [LEAF.gold, LEAF.orange, LEAF.red, LEAF.wine];
  const SP = 150;
  const nx = cam.x * NEAR;
  for (let i = Math.floor((nx - 80) / SP); i * SP < nx + width + 80; i++) {
    const h = pmod(Math.sin(i * 47.13) * 43758.5453, 1);
    const h2 = pmod(h * 5.77 + 0.41, 1);
    // (how near the Great Maple this slot is, on screen: leaves fall thick under its crown, a stray one elsewhere)
    const wx = (i * SP) / NEAR;
    const near = tree ? Math.max(0, 1 - Math.abs(wx - tree.x) / 700) : 0;
    if (h > 0.25 + 0.7 * near) continue;
    const fall = time * (18 + h * 12);
    const x = i * SP + h * SP * 0.8 - nx + Math.sin(time * (0.6 + h * 0.4) + h2 * 7) * 26 + (wind ? pmod(time * (70 + h * 30), width + 300) - 150 : 0);
    const y = pmod(h2 * 1e3 + fall - cam.y * NEAR, height + 140) - 70;
    const spin = time * (0.7 + h * 0.6) + h2 * 9;
    // (turning over as it falls, but never edge-on: a leaf seen edge-on is a sliver)
    const turn = Math.cos(time * (1.1 + h * 0.5) + h * 5);
    nearLeaf(ctx, x, y, 9 + h2 * 5, spin, Math.sign(turn || 1) * (0.38 + 0.62 * Math.abs(turn)), kinds[Math.floor(h2 * 4) % 4], 0.85 * dim);
  }
}
