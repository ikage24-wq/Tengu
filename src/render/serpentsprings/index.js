// Serpent Springs (remade from scratch 2026-12-07 from the player's pick "B", No Rent; docs/remakes/serpent-springs.md;
// data/maps.js springs, `painted: 'serpentsprings'`). Grandma's bathhouse is the whole map: a tower of bath floors by
// the waterfall, fed by one jade serpent of a standpipe. The Lamias moved in and don't pay rent (Marlo has asked).
// Every tub is OCCUPIED. Their answer, pinned over his notices: no.
//   drawSpringsBack    the far view (back.js; scenery.js)
//   drawSpringsGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the cliff, the falls'
//                      sheet, the rooms' walls, the floors and eaves, the roof and the Grand Bath, the ledges, the
//                      bridge, the yard and the pool, the doors, the standpipe, the ladders, and everything in the rooms
//   drawSpringsStreet  (town.js drawStreet, every frame): where you and the monsters are, and the story's state
//   drawSpringsLife    over it (scenery.js drawCritters, still behind the walkers): steam rising straight up from
//                      every hot thing, the falls' running water, the tap, the lanterns, and what stirs when you pass
//   drawSpringsFront   in front of the walkers (scenery.js drawSceneFront): the pool's and the Grand Bath's water round
//                      whoever is in it, the falls' veil over whoever walks behind it
// Everything still is painted once (bossart/kit.js pieces); only the steam, the water and the moving parts are drawn
// each frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there. No wind
// blows on the island: steam rises straight up and nothing sways by itself; things stir when someone passes.
import { TAU, rgba, mixHex, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { layoutOf, floorBelow, groundY, ledgeDeep, pipeAt, pipeNeck, DECK, BATH, PIPE } from './layout.js';
import {
  groundPiece, poolPiece, cliffPiece, cliffAt, TILE, ledgePiece, nubsOf, caveDoorPiece, TUNNEL, roomWallPiece, windowsOf,
  deckPiece, balconyPiece, bathBackPiece, pipePiece, pipeHeadPiece, PIPE_TILE, collarsOf, ladderPiece, plankPiece,
  jettyPiece, fallsPiece, fallsMid, fallsHalf, FALLS_TILE, rillPiece, peakDoorPiece, candyDoorPiece, grottoPiece, GROTTO,
  STRIP, WATER, ROSE, CANDY,
} from './pieces.js';
import {
  frontDoorPiece, deskPiece, DESK_BELL, pricesPiece, shopPiece, tubPiece, TUB, occupiedPiece, basketPiece, linePiece,
  lineY, LINE, veilPiece, VEILS, bucketsPiece, BUCKET_TOP, cubbiesPiece, pingpongPiece, TABLE, staffPiece, STAFF,
  staffCardPiece, scalePiece, SCALE, saunaPiece, SAUNA, milkPiece, MILK, chimneyPiece, CHIMNEY, trayPiece, trellisPiece,
  TRELLIS_ROSES, signPiece, paperLanternPiece, stoneLanternPiece,
} from './props.js';
import { drawSpringsFar, glow, twinkle, puff, mote, bubble, flake } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let STEAM = [];
let DRIPS = [];
let STREAKS = [];
let FLAKES = [];
let BANK = [];
let SHAFTS = [];
let MIST = [];
let BUBBLES = [];
let SNOW = [];
let TRICKLES = [];
let PAPERS = [];
let HANG = [];
let VIEWH = 360;
const isSprings = (map) => map?.look?.painted === 'serpentsprings';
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
const plant = (ctx, pc, x, y, r = 0, cut = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
const vis = (cam, width, x0, x1) => x1 - cam.x > -80 && x0 - cam.x < width + 80;
const visY = (cam, y0, y1) => y1 - cam.y > -80 && y0 - cam.y < VIEWH + 80;
const pmod = (a, b) => ((a % b) + b) % b;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const nightOf = (map) => clamp01(((map.night ?? 0) - 0.15) / 0.5);
// how much steam there is: thin while the springs' warmth is stolen (Chapter 8)
const warmOf = (map) => (map.spCold ? 0.36 : 1);

// What stirs when someone passes: each thing keeps a little energy, kicked up by whoever is near its floor spot and
// dying away after they've gone (a swing that damps, a rattle that settles).
const STIR = new Map();
let MOVERS = [];
let LAST = 0;
let DT = 0;
function stir(id, x, y, r = 48) {
  let near = 0;
  for (const m of MOVERS) {
    if (Math.abs(m.y - y) > 44) continue;
    near = Math.max(near, 1 - Math.abs(m.x - x) / r);
  }
  const e = Math.max((STIR.get(id) ?? 0) * Math.exp(-DT * 1.5), near);
  STIR.set(id, e);
  return e;
}

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STIR.clear();
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += STRIP) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + STRIP)]);
  const r = rng(53);
  // ---- where steam rises: { x, y, w (spread), h (how high), s (puff size), per, n, a } ----
  STEAM = [];
  const steam = (x, y, w, h, s, o = {}) => STEAM.push({ x, y, w, h, s, per: o.per ?? 4 + r() * 2, n: o.n ?? 3, a: o.a ?? 0.5, off: r() * 9, hot: o.hot ?? true, front: Boolean(o.front) });
  if (L.POOL) for (let x = L.POOL.x0 + 24; x < L.POOL.x1 - 10; x += 46) steam(x, L.POOL.y - 2, 14, 74, 15, { a: 0.4 });
  if (L.ROOF) for (let x = L.ROOF.b0 + 30; x < L.ROOF.b1 - 16; x += 58) steam(x, L.ROOF.y + BATH.surf - 2, 18, 96, 17, { a: 0.46 });
  for (const t of L.TUBS) for (const dx of [-18, 16]) steam(t.x + dx, t.y + TUB.top - 4, 10, 66, 13, { a: 0.5 });
  if (L.CHIMNEY) steam(L.CHIMNEY.x + CHIMNEY.top[0], L.CHIMNEY.y + CHIMNEY.top[1] - 8, 4, 130, 22, { a: 0.6, n: 4, per: 4.4 });
  if (L.SAUNA) steam(L.SAUNA.x + SAUNA.door[0] + SAUNA.door[2] / 2, L.SAUNA.y - 100, 20, 50, 11, { a: 0.42 });
  if (L.FRONTDOOR) steam(L.FRONTDOOR.x, L.FRONTDOOR.y - 76, 22, 44, 9, { a: 0.34, n: 2 });
  if (L.SHOP) steam(L.SHOP.x - 20, L.SHOP.y - 112, 30, 40, 9, { a: 0.3, n: 2 });
  if (L.FALLS) {
    // the mist where the falls land (it is cold water: it stays whatever the springs do)
    for (const dx of [-0.7, -0.25, 0.25, 0.7]) steam(L.FALLS.x + dx * L.FALLS.w * 0.6, L.FALLS.foot - 8, 16, 60, 22, { a: 0.42, per: 3.4, hot: false });
    for (const dx of [-0.5, 0.5]) steam(L.FALLS.x + dx * L.FALLS.w * 0.7, L.FALLS.foot - 4, 14, 40, 20, { a: 0.34, per: 3, hot: false, front: true });
  }
  // the leaky valve, on the pipe's lowest collar
  if (L.PIPE) {
    const cy = collarsOf(L)[0];
    steam(pipeAt(L, cy) - PIPE.r - 13, cy - 10, 3, 70, 10, { a: 0.6, n: 4, per: 2.2 });
  }
  // ---- vents: thin columns of steam off the yard's hot crust and the cliff's warm ledges (never the snowy top) ----
  const vents = (x0, x1, y) => {
    for (let x = x0 + 40 + r() * 50; x < x1 - 40; x += (y === L.GY ? 84 : 78) + r() * 56) {
      if (L.TOWER && y === L.GY && x > L.TOWER.x0 - 30 && x < L.TOWER.x1 + 30) continue;
      if (L.FALLS && x > L.FALLS.x0 - 30 && x < L.FALLS.x1 + 30) continue;
      if (L.POOL && y === L.GY && x > L.POOL.x0 - 20 && x < L.POOL.x1 + 20) continue;
      steam(x, y - 2, 12, 120 + r() * 60, 13, { per: 6.5 + r() * 3, n: 4, a: 0.56 });
    }
  };
  for (const [a, b, y] of L.FLATS) if (y === L.GY) vents(a, b, y);
  for (const f of L.LEDGES) vents(f.x0, f.x1, f.y);
  // (inside the bathhouse the steam shows by its cool shade against the pale walls; outside it has only a touch)
  for (const s of STEAM) s.shade = L.TOWER && s.x > L.TOWER.x0 && s.x < L.TOWER.x1 && s.y > L.TOWER.top && s.y <= L.GY ? 0.8 : 0.3;
  // ---- the rooms: steam gathered under every ceiling, creeping out along it and thinning; a sunbeam through every
  // round window with motes of steam turning gold in it; low mist over the wet floors of the bath rooms ----
  BANK = [];
  SHAFTS = [];
  MIST = [];
  BUBBLES = [];
  for (const [i, R] of L.ROOMS.entries()) {
    const w = R.x1 - R.x0;
    const n = Math.round(w / 46);
    for (let j = 0; j < n; j++) BANK.push({ room: i, x: R.x0 + 24 + ((w - 48) * (j + r())) / n, y: R.top + DECK.deep + 15 + r() * 24, dir: j % 2 ? 1 : -1, reach: 60 + r() * 70, per: 6.5 + r() * 4.5, off: r(), s: 17 + r() * 10 });
    for (const q of windowsOf(R.room, w)) {
      const motes = [];
      for (let k = 0; k < 17; k++) motes.push({ t: 0.12 + r() * 0.8, s: r() * 1.3 - 0.65, per: 5 + r() * 5, off: r(), size: 3.4 + r() * 2.2 });
      SHAFTS.push({ room: i, x: R.x0 + q.x, y: R.y + q.y, r: q.r, floor: R.y, motes });
    }
    for (let x = R.x0 + 40 + r() * 30; x < R.x1 - 40; x += 58 + r() * 36) MIST.push({ room: i, x, y: R.y, per: 6 + r() * 5, off: r(), s: 26 + r() * 14 });
    // (the tenants use all the soap too: bath bubbles wander up through every room and pop under the ceiling)
    const tall = R.y - R.top - DECK.deep;
    for (let j = Math.round(w / (R.room === 'hall' ? 20 : 26)); j > 0; j--) {
      const h = 80 + r() * (tall - 140);
      BUBBLES.push({ room: i, x: R.x0 + 30 + r() * (w - 60), y: R.y - 10 - r() * 50, h, per: h / (11 + r() * 8), off: r(), sw: 3 + r() * 2.5, s: 3.6 + r() * 3.6 });
    }
  }
  // (every tub is a bubble bath)
  for (const t of L.TUBS) {
    const i = L.ROOMS.findIndex((R) => t.x > R.x0 && t.x < R.x1 && t.y <= R.y && t.y > R.top);
    if (i < 0) continue;
    const top = t.y + TUB.top - 6;
    const room = top - (L.ROOMS[i].top + DECK.deep) - 30;
    for (let j = 0; j < 9; j++) {
      const h = 50 + r() * (room - 50);
      BUBBLES.push({ room: i, x: t.x + (r() - 0.5) * 64, y: top, h, per: h / (11 + r() * 8), off: r(), sw: 3 + r() * 2.5, s: 3.4 + r() * 3.4 });
    }
  }
  // (and the leaky valve blows them too: bubbles race up the steam lift, so its pull reads)
  if (L.LIFT) {
    const d = L.LIFT;
    const h = d.bottom - d.top - 30;
    for (let j = Math.round(h / 34); j > 0; j--) BUBBLES.push({ room: -2, x: d.x + (r() - 0.5) * d.w * 0.6, y: d.bottom - 10, h, per: h / (54 + r() * 26), off: r(), sw: 2 + r() * 1.5, s: 3.2 + r() * 3 });
  }
  // ---- the hot ground: mist rising a little way off the yard's crust and the cliff's warm ledges (never off the snowy
  // top, never in the falls or the pool) ----
  const mist = (x0, x1, y) => {
    for (let x = x0 + 26 + r() * 30; x < x1 - 26; x += 58 + r() * 40) {
      if (L.TOWER && y === L.GY && x > L.TOWER.x0 - 10 && x < L.TOWER.x1 + 10) continue;
      if (L.FALLS && y === L.GY && x > L.FALLS.x0 - 20 && x < L.FALLS.x1 + 20) continue;
      MIST.push({ room: -1, x, y, per: 6 + r() * 5, off: r(), s: 26 + r() * 14 });
    }
  };
  for (const [a, b, y] of L.FLATS) if (y === L.GY) mist(a, b, y);
  for (const f of L.LEDGES) mist(f.x0, f.x1, f.y);
  // ---- the Grand Bath is one big bubble bath: bubbles rise off it into the open air ----
  if (L.ROOF) for (let j = Math.round((L.ROOF.b1 - L.ROOF.b0) / 20); j > 0; j--) {
    const h = 70 + r() * 170;
    BUBBLES.push({ room: -1, x: L.ROOF.b0 + 24 + r() * (L.ROOF.b1 - L.ROOF.b0 - 48), y: L.ROOF.y - 8, h, per: h / (11 + r() * 8), off: r(), sw: 3 + r() * 2.5, s: 3.6 + r() * 3.6 });
  }
  // ---- snow in the valley's air, behind everything built: straight down from the cold top of the sky, and gone in
  // a hiss of steam a little above the hot ground (when the springs go cold it lands) ----
  SNOW = [];
  for (let j = Math.round((L.WIDTH * L.GY) / 6200); j > 0; j--) SNOW.push({ x: r() * L.WIDTH, per: (L.GY + 20) / (28 + r() * 16), off: r(), s: 1.7 + r() * 1.3, melt: 46 + r() * 60 });
  // ---- drips: off the ledges' dripstone nubs, down to the floor below ----
  DRIPS = [];
  for (const f of [...L.LEDGES, ...(L.TOPL ? [L.TOPL] : [])]) {
    for (const nb of nubsOf(f)) {
      const x = f.x0 + nb.x;
      const y0 = f.y + ledgeDeep(f, x) + nb.l;
      const y1 = floorBelow(L, x, y0 + 4);
      if (y1 - y0 > 30) DRIPS.push({ x, y0, y1, per: 3.2 + r() * 3.6, off: r() * 9 });
    }
  }
  // ---- snowmelt: here and there a nub's drip is a steady thread of meltwater down to the floor below (clear of the
  // ladders, the doors and the rose trellis) ----
  TRICKLES = [];
  const free = (d) => !L.LADDERS.some(([x, top, bottom]) => Math.abs(x - d.x) < 30 && top < d.y1 && bottom > d.y0) && !L.DOORS.some((p) => p.y === d.y1 && Math.abs(p.x - d.x) < 90) && !(L.TRELLIS && L.TRELLIS.y === d.y1 && Math.abs(L.TRELLIS.x - d.x) < 90) && !(L.FALLS && d.x > L.FALLS.x0 - 30 && d.x < L.FALLS.x1 + 30) && !L.STONE.some((s) => s.foot === d.y1 && Math.abs(s.x - d.x) < 40) && !L.SIGNS.some((s) => Math.abs(s.x - d.x) < 50 && Math.abs((s.y ?? d.y1) - d.y1) < 80);
  for (const d of DRIPS) {
    if (d.y1 - d.y0 < 150 || !free(d) || TRICKLES.some((t) => Math.abs(t.x - d.x) < 150 && Math.abs(t.y0 - d.y0) < 60)) continue;
    const gap = 24 + r() * 8;
    TRICKLES.push({ x: d.x, y0: d.y0, y1: d.y1, gap, per: gap / (60 + r() * 30), off: r() });
  }
  DRIPS = DRIPS.filter((d) => !TRICKLES.some((t) => t.x === d.x && t.y0 === d.y0));
  // ---- the falls' running streaks (q across their width, each at its own speed and place) ----
  STREAKS = [];
  if (L.FALLS) {
    const h = L.FALLS.foot - L.FALLS.top;
    const n = Math.round(h / 34);
    for (let i = 0; i < n; i++) STREAKS.push({ q: -0.86 + r() * 1.72, len: 34 + r() * 60, sp: 300 + r() * 160, off: r() * h, w: 1.2 + r() * 2, front: i % 3 === 0 });
  }
  // ---- snow glitter over the snowy top (falling straight down, melting as it nears the warm rock) ----
  FLAKES = [];
  if (L.TOPL) for (let i = 0; i < 38; i++) FLAKES.push({ x: L.TOPL.x0 + 20 + r() * (L.TOPL.x1 - L.TOPL.x0 - 30), h: 120 + r() * 200, per: 6 + r() * 6, off: r() * 12, s: 1.2 + r() * 1.2 });
  // ---- the paper lanterns: each hangs from the ceiling over it ----
  const floors = [...L.DECKS, ...(L.ROOF ? [L.ROOF] : [])];
  PAPERS = L.PAPER.map((l) => {
    const ceil = Math.max(...floors.filter((f) => f.y < l.y && l.x >= f.x0 && l.x <= f.x1).map((f) => f.y), l.y - 96);
    return { ...l, up: Math.round(l.y - ceil - DECK.deep) };
  });
  // ---- what hangs on the washing line (dx along it, which veil) ----
  HANG = [];
  if (L.LINE) {
    const r2 = rng(Math.round(L.LINE.x) + 3);
    for (let dx = -LINE.half + 30; dx < LINE.half - 20; dx += 34 + r2() * 30) {
      // (nothing hangs right over a tub's curtain ring: it would tangle)
      if (L.TUBS.some((t) => Math.abs(t.x - (L.LINE.x + dx)) < 44)) continue;
      HANG.push({ dx, kind: Math.floor(r2() * VEILS.length), ph: r2() * 6 });
    }
  }
}
// ---------- behind the walkers ----------
export function drawSpringsGround(ctx, map, cam, width, time) {
  if (!isSprings(map)) return;
  use(map);
  const open = Boolean(map.spaOpen);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the east cliff
  if (vis(cam, width, L.WIDTH - 60, L.WIDTH + 60)) {
    for (let ty = Math.floor((cam.y - 40) / TILE); ty * TILE < cam.y + VIEWH + 40; ty++) {
      if (ty * TILE > L.H + 80) break;
      both(ctx, cliffPiece(L, ty));
    }
  }
  // the falls' sheet, from the snowy top's tip down to the ground
  const A = L.FALLS;
  if (A && vis(cam, width, A.x0 - 10, A.x1 + 10)) {
    const h = A.foot - A.top;
    const lip = L.TOPL.x0 - A.x;
    // (each stretch is cut exactly at its rows: the water is see-through, so two stretches must never overlap)
    for (let ty = Math.max(0, Math.floor((cam.y - A.top - 20) / FALLS_TILE)); ty * FALLS_TILE < Math.min(h, cam.y + VIEWH - A.top + 20); ty++) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(A.x0 - 40, A.top + ty * FALLS_TILE, A.w + 80, Math.min(h, (ty + 1) * FALLS_TILE) - ty * FALLS_TILE);
      ctx.clip();
      at(ctx, fallsPiece(A.w, h, ty, lip), A.x, A.top);
      ctx.restore();
    }
  }
  // the tower: each room's back wall, and what hangs on it
  const T = L.TOWER;
  if (T && vis(cam, width, T.x0 - 80, T.x1 + 80)) {
    for (const R of L.ROOMS) {
      if (!visY(cam, R.top, R.y)) continue;
      const half = Math.ceil(T.w / 2);
      for (const [a, b] of [[0, half], [half, T.w]]) if (vis(cam, width, T.x0 + a, T.x0 + b)) at(ctx, roomWallPiece(R.room, T.w, R.y - R.top, a, b), T.x0, R.y);
    }
    if (L.PRICES && visY(cam, L.PRICES.y - 200, L.PRICES.y)) at(ctx, pricesPiece(), L.PRICES.x, L.PRICES.y);
    if (L.LINE && visY(cam, L.LINE.y - 240, L.LINE.y)) at(ctx, linePiece(), L.LINE.x, L.LINE.y);
    for (const l of PAPERS) if (vis(cam, width, l.x - 20, l.x + 20) && visY(cam, l.y - l.up, l.y + 30)) at(ctx, paperLanternPiece(l.up), l.x, l.y);
    // the floors' slabs and eaves; the roof with its valve balcony and the Grand Bath's back
    for (const d of L.DECKS) if (visY(cam, d.y - 10, d.y + 60)) at(ctx, deckPiece(d.x1 - d.x0), d.x0, d.y);
    const R = L.ROOF;
    if (R && visY(cam, R.y - 70, R.y + 90)) {
      plant(ctx, bathBackPiece(R.b0 - R.x0, R.b1 - R.x0, T.x0 - R.x0 + 8, R.x1 - R.x0 - 4), R.x0, R.y);
      at(ctx, deckPiece(T.w, R.x0 >= T.x0, !L.PLANKS.some((p) => p.y === R.y && Math.abs(p.x0 - T.x1) < 4)), T.x0, R.y);
    }
  }
  // the cliff's ledges and the snowy top
  for (const f of L.LEDGES) {
    if (!vis(cam, width, f.x0 - 20, f.x1 + 20) || !visY(cam, f.y - 30, f.y + 260)) continue;
    at(ctx, ledgePiece(f, -18, f.x1 - f.x0 + 6), f.x0, f.y);
  }
  if (L.TOPL && vis(cam, width, L.TOPL.x0 - 20, L.TOPL.x1 + 20) && visY(cam, L.TOPL.y - 30, L.TOPL.y + 260)) {
    const f = L.TOPL;
    at(ctx, ledgePiece(f, -18, f.x1 - f.x0 + 6, { snow: true, brook: brookLen(f) }), f.x0, f.y);
  }
  // the plank bridge behind the falls
  for (const p of L.PLANKS) {
    if (!vis(cam, width, p.x0, p.x1) || !visY(cam, p.y - 60, p.y + 40)) continue;
    const len = p.x1 - p.x0;
    const wet = A ? [A.x0 - p.x0 - 10, A.x1 - p.x0 + 10] : null;
    const half = Math.round(len / 26) * 13;
    for (const [a, b] of [[0, half], [half, len]]) at(ctx, plankPiece(len, a, b, wet), p.x0, p.y);
  }
  // the yard, the pool's basin, the falls' landing and its rill
  if (visY(cam, L.GY - 40, L.H + 200)) {
    const bottom = L.H + 160;
    for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(L, x0, x1, bottom));
    if (A && vis(cam, width, (L.POOL?.x1 ?? A.x0) - 10, A.x1 + 40)) both(ctx, rillPiece(L));
  }
  // the doors
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 180, d.x + 180) || !visY(cam, d.y - 460, d.y + 20)) continue;
    if (d.kind === 'cave') plant(ctx, caveDoorPiece(420, d.x), d.x, d.y);
    else if (d.kind === 'peak') plant(ctx, peakDoorPiece(), d.x, d.y);
    else if (d.kind === 'candy') plant(ctx, candyDoorPiece(), d.x, d.y);
    else if (d.kind === 'grotto') plant(ctx, grottoPiece(Boolean(map.grottoOpen)), d.x, d.y);
  }
  // the serpent standpipe up the west wall, its neck and head over the roof
  // (it goes up behind the valve balcony's planks and comes up through them in a brass flange, planted on them)
  const pipeSeen = L.PIPE && vis(cam, width, L.PIPE.x - 60, L.PIPE.pour + 40);
  if (pipeSeen) {
    for (let ty = Math.floor((Math.max(cam.y - 40, L.ROOF.y - 10)) / PIPE_TILE); ty * PIPE_TILE < Math.min(cam.y + VIEWH + 40, L.PIPE.foot + 14); ty++) {
      const pc = pipePiece(L, ty);
      drawPieceRows(ctx, pc, 'line', 0, -1e5, L.PIPE.foot + 1);
      drawPieceRows(ctx, pc, 'fill', 0, -1e5, L.PIPE.foot + 1);
    }
  }
  if (L.ROOF && T && L.ROOF.x0 < T.x0 && visY(cam, L.ROOF.y - 70, L.ROOF.y + 90) && vis(cam, width, L.ROOF.x0 - 20, T.x0 + 20)) at(ctx, balconyPiece(T.x0 - L.ROOF.x0), L.ROOF.x0, L.ROOF.y);
  if (pipeSeen && visY(cam, L.PIPE.top - 30, L.ROOF.y + 10)) {
    const pc = pipeHeadPiece(L);
    drawPieceRows(ctx, pc, 'line', 0, -1e5, L.ROOF.y + 1);
    drawPieceRows(ctx, pc, 'fill', 0, -1e5, L.ROOF.y + 1);
  }
  // the bamboo ladders
  for (const [x, top, bottom] of L.LADDERS) if (vis(cam, width, x - 20, x + 20) && visY(cam, top - 20, bottom + 10)) plant(ctx, ladderPiece(bottom - top), x, top, 0, bottom - top + 1);
  // the jetty over the pool
  if (L.JETTY && L.POOL && vis(cam, width, L.JETTY.x0 - 20, L.JETTY.x1 + 20) && visY(cam, L.JETTY.y - 30, L.POOL.bed + 10)) {
    const deep = L.POOL.bed - L.JETTY.y;
    plant(ctx, jettyPiece(L.JETTY.x1 - L.JETTY.x0, deep, Math.max(8, L.POOL.x0 - L.JETTY.x0 + 26)), L.JETTY.x0, L.JETTY.y, 0, deep + 1);
  }
  // what stands in the rooms and the yards
  const put = (o, half, tall, fn) => o && vis(cam, width, o.x - half, o.x + half) && visY(cam, o.y - tall, o.y + 12) && fn(o);
  put(L.FRONTDOOR, 60, 156, (o) => plant(ctx, frontDoorPiece(open), o.x, o.y));
  put(L.SHOP, 82, 150, (o) => plant(ctx, shopPiece(open), o.x, o.y));
  put(L.DESK, 52, 78, (o) => plant(ctx, deskPiece(), o.x, o.y));
  put(L.STAFF, 42, 132, (o) => plant(ctx, staffPiece(), o.x, o.y));
  put(L.CUBBIES, 48, 90, (o) => plant(ctx, cubbiesPiece(), o.x, o.y));
  put(L.SAUNA, 88, 154, (o) => plant(ctx, saunaPiece(), o.x, o.y));
  put(L.MILK, 36, 104, (o) => plant(ctx, milkPiece(), o.x, o.y));
  put(L.SCALE, 28, 82, (o) => plant(ctx, scalePiece(), o.x, o.y));
  put(L.PINGPONG, 64, 62, (o) => plant(ctx, pingpongPiece(), o.x, o.y));
  for (const t of L.TUBS) put(t, 60, 128, (o) => plant(ctx, tubPiece(o.n ?? 0), o.x, o.y));
  put(L.BASKET, 30, 38, (o) => plant(ctx, basketPiece(), o.x, o.y));
  put(L.BUCKETS, 30, 52, (o) => plant(ctx, bucketsPiece(), o.x, o.y));
  put(L.CHIMNEY, 38, 168, (o) => plant(ctx, chimneyPiece(), o.x, o.y));
  put(L.TRELLIS, 52, 132, (o) => plant(ctx, trellisPiece(), o.x, o.y));
  for (const s of L.SIGNS) put(s, 36, 96, (o) => plant(ctx, signPiece(o.say), o.x, o.y));
  for (const s of L.STONE) if (vis(cam, width, s.x - 20, s.x + 20) && visY(cam, s.foot - 60, s.foot + 12)) plant(ctx, stoneLanternPiece(), s.x, s.foot);
  ctx.restore();
}
// how far along the snowy top its brook runs (from its tip in): to just short of the first thing standing on it
const brookLen = (f) => Math.round(Math.min(f.x1 - f.x0 - 60, Math.max(40, Math.min(...L.LADDERS.filter(([, t]) => t === f.y).map(([x]) => x - f.x0 - 40), ...L.STONE.filter((s) => s.foot === f.y).map((s) => s.x - f.x0 - 30), 220))));

export function drawSpringsStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isSprings(map)) return false;
  use(map);
  springsState(map, hero);
  map.spMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}
// The story's state at the springs: where you are; whether their warmth is stolen (Chapter 8, from the moment the
// springs go cold until Lilith's fight is won: thin steam, the tap a sad drip, the warmth running rose-pink to her
// grotto); whether the bathhouse is open again (after Marlo's Spa Day: the front door open, the gift shop open); whether
// the rose arch behind the falls is open (the story opens it).
export function springsState(map, hero = {}) {
  map.spYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.spCold = Boolean(hero.springsCold);
  map.spaOpen = Boolean(hero.spaOpen);
  map.grottoOpen = Boolean(hero.grottoOpen);
}

// ---------- the far view ----------
export function drawSpringsBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isSprings(map)) return;
  use(map);
  VIEWH = height;
  drawSpringsFar(ctx, cam, width, height, time, map, L);
  snowAt(ctx, cam, width, time, map);
}

// ---------- over it all (behind the walkers) ----------
// One column of steam: soft puffs rising straight up, growing and thinning as they go.
function steamAt(ctx, s, time, k) {
  const n = s.n + 2;
  for (let j = 0; j < n; j++) {
    const u = pmod(time / s.per + j / n + s.off, 1);
    const e = 1 - (1 - u) * (1 - u);
    const dx = (((j * 7 + Math.floor(s.off * 10)) % 5) / 4 - 0.5) * s.w;
    puff(ctx, s.x + dx, s.y - e * s.h, s.s * (0.7 + 1.1 * u), s.a * k * 0.8 * Math.sin(u * Math.PI), s.shade ?? 0);
  }
}
// A bath bubble on its way up: fading in off the suds, wobbling a little, swelling and gone where it pops.
function bubbleAt(ctx, b, time) {
  const u = pmod(time / b.per + b.off, 1);
  const pop = clamp01((u - 0.95) / 0.05);
  bubble(ctx, b.x + 5 * Math.sin(TAU * (time / b.sw + b.off)), b.y - u * b.h, b.s * (0.7 + 0.3 * Math.min(1, u * 6)) * (1 + 0.5 * pop), Math.min(1, u * 12) * (1 - pop));
}
// The valley's snow (drawn on the screen, behind everything built).
function snowAt(ctx, cam, width, time, map) {
  const cold = Boolean(map.spCold);
  const k = 1 - 0.35 * nightOf(map);
  for (const f of SNOW) {
    if (!vis(cam, width, f.x - 12, f.x + 12)) continue;
    const y = (L.GY + 20) * pmod(time / f.per + f.off, 1) - 20;
    if (!visY(cam, y - 80, y + 30)) continue;
    const end = cold ? L.GY - 3 : L.GY - f.melt;
    const d = end - y;
    if (d > 0) flake(ctx, f.x - cam.x, y - cam.y, f.s, k * Math.min(1, d / (cold ? 8 : 36)));
    else if (!cold) {
      const dt = (-d * f.per) / (L.GY + 20);
      if (dt < 2.4) puff(ctx, f.x - cam.x, end - cam.y - dt * 10, 4 + dt * 3.4, 0.6 * (1 - dt / 2.4), 0.36);
    }
  }
}
// A low flat puff of mist (a puff drawn wide), rising a little and widening as it thins.
function mistAt(ctx, m, time, k, shade) {
  const u = pmod(time / m.per + m.off, 1);
  const ry = 8 + u * 6;
  ctx.save();
  ctx.translate(m.x, m.y - 6 - u * 17);
  ctx.scale((m.s * (0.8 + 0.7 * u)) / ry, 1);
  puff(ctx, 0, 0, ry, 0.5 * k * Math.sin(u * Math.PI), shade);
  ctx.restore();
}

// A long soft wisp of steam (a puff drawn tall and thin).
function wisp(ctx, x, y, rx, ry, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx / ry, 1);
  puff(ctx, 0, 0, ry, a);
  ctx.restore();
}
function drop(ctx, x, y, s, a, c = '#e8fbff') {
  if (a <= 0.01) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.ellipse(x, y, s, s * 1.5, 0, 0, TAU);
  ctx.fill();
}
function ring(ctx, x, y, r, t, c, a = 0.55) {
  for (let k = 0; k < 2; k++) {
    const u = pmod(t / 1.8 + k / 2, 1);
    ctx.strokeStyle = rgba(c, a * (1 - u));
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y, r + u * 16, 1.4 + u * 2.4, 0, 0, TAU);
    ctx.stroke();
  }
}
// The falls' running streaks (in the falls' own frame): soft pale strokes sliding down its fan.
function fallStreaks(ctx, A, lip, time, cam, front) {
  const h = A.foot - A.top;
  const v0 = cam.y - A.top - 100;
  const v1 = cam.y + VIEWH - A.top + 20;
  ctx.lineCap = 'round';
  for (const s of STREAKS) {
    if (s.front !== front) continue;
    const y = pmod(s.off + time * s.sp, h + s.len) - s.len;
    if (y > v1 || y + s.len < v0) continue;
    const ya = Math.max(0, y);
    const yb = Math.min(h, y + s.len);
    if (yb - ya < 6) continue;
    const xa = fallsMid(lip, ya) + s.q * fallsHalf(A.w, ya);
    const ym = (ya + yb) / 2;
    const xm = fallsMid(lip, ym) + s.q * fallsHalf(A.w, ym);
    const xb = fallsMid(lip, yb) + s.q * fallsHalf(A.w, yb);
    ctx.strokeStyle = rgba('#ffffff', front ? 0.4 : 0.5);
    ctx.lineWidth = s.w + 0.6;
    ctx.beginPath();
    ctx.moveTo(xa, ya);
    ctx.quadraticCurveTo(xm * 2 - (xa + xb) / 2, ym, xb, yb);
    ctx.stroke();
  }
}

export function drawSpringsLife(ctx, map, cam, width, height, time) {
  if (!isSprings(map)) return;
  use(map);
  VIEWH = height;
  DT = Math.max(0, Math.min(0.1, time - LAST));
  LAST = time;
  MOVERS = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  const night = nightOf(map);
  const warm = warmOf(map);
  const open = Boolean(map.spaOpen);
  const A = L.FALLS;
  const T = L.TOWER;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const seen = (x, y, rx = 80, up = 160, dn = 40) => vis(cam, width, x - rx, x + rx) && visY(cam, y - up, y + dn);

  // ---- the windows at night: deep blue glass ----
  if (T && night > 0.02) {
    for (const R of L.ROOMS) {
      if (!visY(cam, R.top, R.y)) continue;
      for (const q of windowsOf(R.room, T.w)) {
        ctx.fillStyle = rgba('#22366a', night * 0.72);
        ctx.beginPath();
        ctx.arc(T.x0 + q.x, R.y + q.y, q.r, 0, TAU);
        ctx.fill();
      }
    }
  }
  // ---- inside the bathhouse, room by room (kept inside its walls): the sunbeams and their gold motes, the steam
  // under the ceiling, the mist over the wet floors ----
  if (T && vis(cam, width, T.x0, T.x1)) {
    for (const [i, R] of L.ROOMS.entries()) {
      if (!visY(cam, R.top, R.y)) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(R.x0 + DECK.post, R.top + DECK.deep, R.x1 - R.x0 - DECK.post * 2, R.y - R.top - DECK.deep);
      ctx.clip();
      const day = 1 - night;
      for (const sh of SHAFTS) {
        if (sh.room !== i || day < 0.05 || !vis(cam, width, sh.x - 40, sh.x + 140)) continue;
        // (the sun is in the west: the beam slants down to the east, widening a little, thinning toward the floor)
        const len = sh.floor - sh.y - 4;
        const [dx, dy] = [len * 0.56, len];
        const [nx, ny] = [0.87, -0.49];
        for (const [wd, al] of [[1, 0.07], [0.78, 0.07], [0.5, 0.08]]) {
          const g = ctx.createLinearGradient(sh.x, sh.y, sh.x + dx, sh.y + dy);
          g.addColorStop(0, rgba('#fff2b4', al * 1.5 * day));
          g.addColorStop(1, rgba('#fff2b4', al * 0.4 * day));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(sh.x - nx * sh.r * wd, sh.y - ny * sh.r * wd);
          ctx.lineTo(sh.x + nx * sh.r * wd, sh.y + ny * sh.r * wd);
          ctx.lineTo(sh.x + dx + nx * sh.r * wd * 1.25, sh.y + dy + ny * sh.r * wd * 1.25);
          ctx.lineTo(sh.x + dx - nx * sh.r * wd * 1.25, sh.y + dy - ny * sh.r * wd * 1.25);
          ctx.closePath();
          ctx.fill();
        }
        for (const m of sh.motes) {
          const u = pmod(time / m.per + m.off, 1);
          const x = sh.x + dx * m.t + nx * sh.r * m.s;
          const y = sh.y + dy * m.t + ny * sh.r * m.s - u * 30;
          mote(ctx, x, y, m.size * (0.8 + 0.4 * Math.sin(u * Math.PI)), 0.85 * day * warm ** 0.5 * Math.sin(u * Math.PI));
        }
      }
      for (const b of BANK) {
        if (b.room !== i || !vis(cam, width, b.x - 160, b.x + 160)) continue;
        const u = pmod(time / b.per + b.off, 1);
        puff(ctx, b.x + b.dir * u * b.reach, b.y - 3 * Math.sin(u * Math.PI), b.s * (0.75 + 0.7 * u), 0.7 * warm * Math.sin(u * Math.PI), 0.62);
      }
      for (const m of MIST) if (m.room === i && vis(cam, width, m.x - 70, m.x + 70)) mistAt(ctx, m, time, warm * 0.9, 0.5);
      for (const b of BUBBLES) if (b.room === i && vis(cam, width, b.x - 20, b.x + 20)) bubbleAt(ctx, b, time);
      ctx.restore();
    }
  }
  // ---- the hot ground's mist ----
  for (const m of MIST) if (m.room < 0 && vis(cam, width, m.x - 70, m.x + 70) && visY(cam, m.y - 60, m.y + 10)) mistAt(ctx, m, time, warm, 0.3);
  if (!map.spCold) for (const b of BUBBLES) if (b.room < 0 && vis(cam, width, b.x - 20, b.x + 20) && visY(cam, b.y - b.h - 20, b.y + 10)) bubbleAt(ctx, b, time);
  // ---- the falls: their running water, the brook over the tip, the foam where they land ----
  if (A && vis(cam, width, A.x0 - 40, A.x1 + 40)) {
    const lip = L.TOPL.x0 - A.x;
    ctx.save();
    ctx.translate(A.x, A.top);
    fallStreaks(ctx, A, lip, time, cam, false);
    ctx.restore();
    if (visY(cam, A.top - 20, A.top + 30)) {
      // the brook's glints running to the tip
      const f = L.TOPL;
      const len = brookLen(f);
      for (let q = 0; q < 4; q++) {
        const u = pmod(time * 0.5 + q / 4, 1);
        drop(ctx, f.x0 + len * (1 - u), f.y + 0.6, 2.4, 0.8 * Math.sin(u * Math.PI), '#ffffff');
      }
    }
    if (visY(cam, A.foot - 80, A.foot + 20)) {
      // foam: soft white heaps breathing along the pan, droplets hopping out of it in round arcs
      for (let q = 0; q < 6; q++) {
        const x = A.x0 + 6 + ((A.w - 12) * q) / 5;
        const b = 0.5 + 0.5 * Math.sin(time * 5 + q * 1.9);
        puff(ctx, x, A.foot - 3 - b * 3, 11 + b * 5, 0.8);
      }
      for (let q = 0; q < 5; q++) {
        const per = 0.9 + q * 0.13;
        const u = pmod(time + q * 0.37, per) / per;
        const dir = q % 2 ? 1 : -1;
        drop(ctx, A.x + dir * (20 + q * 9) + dir * u * 22, A.foot - 4 - Math.sin(u * Math.PI) * (16 + q * 3), 1.7, 0.9 * (1 - u * u));
      }
      // the rill running west to the pool: glints sliding along it
      if (L.POOL) {
        const x0 = L.POOL.x1;
        const x1 = A.x0 - 12;
        for (let q = 0; q < 4; q++) {
          const u = pmod(time * 0.45 + q / 4, 1);
          drop(ctx, x1 + (x0 - x1) * u, L.GY + 2.4, 1.3, 0.85 * Math.sin(u * Math.PI), '#ffffff');
        }
      }
    }
  }
  // ---- the tap: the serpent's head pouring into the Grand Bath (a sad drip while the springs are cold) ----
  if (L.PIPE && L.ROOF) {
    const neck = pipeNeck(L);
    const [hx, hy] = neck[neck.length - 1];
    const sy = L.ROOF.y + BATH.surf;
    if (seen(hx, sy, 60, 120)) {
      const x = hx + 1;
      const y0 = hy + 19;
      if (map.spCold) {
        const u = pmod(time, 1.7) / 1.7;
        if (u < 0.45) drop(ctx, x, y0 + 1, 1 + u * 2.4, 0.9, WATER[1]);
        else {
          const v = (u - 0.45) / 0.55;
          drop(ctx, x, y0 + 2 + v * v * (sy - y0 - 2), 1.9, 0.9, WATER[1]);
        }
      } else {
        const g = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
        g.addColorStop(0, rgba(WATER[2], 0.85));
        g.addColorStop(0.45, rgba('#ffffff', 0.95));
        g.addColorStop(1, rgba(WATER[2], 0.85));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 3.2, y0);
        ctx.quadraticCurveTo(x - 4.2, (y0 + sy) / 2, x - 3.6 + Math.sin(time * 9) * 0.5, sy);
        ctx.lineTo(x + 3.6 + Math.sin(time * 9 + 1) * 0.5, sy);
        ctx.quadraticCurveTo(x + 4.2, (y0 + sy) / 2, x + 3.2, y0);
        ctx.closePath();
        ctx.fill();
        for (let q = 0; q < 3; q++) {
          const u = pmod(time * 2.2 + q / 3, 1);
          drop(ctx, x + (q - 1) * 1.4, y0 + u * (sy - y0), 0.9, 0.8 * Math.sin(u * Math.PI), '#ffffff');
        }
        puff(ctx, x, sy - 2, 9 + Math.sin(time * 6) * 1.5, 0.8);
      }
    }
  }
  // ---- steam, straight up, from every hot thing ----
  for (const s of STEAM) {
    if (s.front || !vis(cam, width, s.x - 40, s.x + 40) || !visY(cam, s.y - s.h - 30, s.y + 20)) continue;
    steamAt(ctx, s, time, s.hot ? warm : 1);
  }
  // the steam lift off the leaky valve's vent: a steady tall column, its puffs racing up (you ride it)
  if (L.LIFT && vis(cam, width, L.LIFT.x - 60, L.LIFT.x + 60)) {
    for (const b of BUBBLES) {
      if (b.room !== -2) continue;
      const yb = b.y - pmod(time / b.per + b.off, 1) * b.h;
      if (yb > cam.y - 30 && yb < cam.y + VIEWH + 30) bubbleAt(ctx, b, time);
    }
    const d = L.LIFT;
    const h = d.bottom - d.top;
    const n = Math.round(h / 46);
    for (let j = 0; j < n; j++) {
      const u = pmod(time * 0.5 + j / n, 1);
      const y = d.bottom - u * h;
      if (y < cam.y - 40 || y > cam.y + VIEWH + 40) continue;
      const fade = Math.min(1, u * 8, (1 - u) * 5);
      puff(ctx, d.x + Math.sin(j * 2.4) * d.w * 0.2, y, d.w * (0.34 + 0.12 * Math.sin(j * 1.3)), 0.5 * fade * (0.6 + 0.4 * warm));
    }
    // long soft wisps racing up in it, so its pull reads
    for (let j = 0; j < 9; j++) {
      const u = pmod(time * 0.8 + j / 9, 1);
      const y = d.bottom - u * h;
      if (y < cam.y - 60 || y > cam.y + VIEWH + 60) continue;
      const x = d.x + ((j * 37) % 9 - 4) * d.w * 0.07;
      wisp(ctx, x, y, 5, 26, 0.55 * Math.min(1, u * 8, (1 - u) * 5));
    }
    // the vent it comes from: a round brass grate in the yard, and its landing's wet shine
    if (visY(cam, d.bottom - 20, d.bottom + 10)) puff(ctx, d.x, d.bottom - 6, d.w * 0.5 + Math.sin(time * 7) * 2, 0.7);
  }
  // ---- drips off the ledges ----
  for (const d of DRIPS) {
    if (!vis(cam, width, d.x - 10, d.x + 10) || !visY(cam, d.y0, d.y1)) continue;
    const u = pmod(time + d.off, d.per) / d.per;
    if (u < 0.5) drop(ctx, d.x, d.y0 + 1 + u * 2, 0.9 + u * 1.6, 0.85);
    else if (u < 0.86) {
      const v = (u - 0.5) / 0.36;
      drop(ctx, d.x, d.y0 + 2 + v * v * (d.y1 - d.y0 - 4), 1.6, 0.85);
    } else {
      const v = (u - 0.86) / 0.14;
      ctx.strokeStyle = rgba('#e8fbff', 0.7 * (1 - v));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y1 - 0.5, 2 + v * 8, 0.8 + v * 1.4, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // ---- the threads of snowmelt: a thin run of water, glints sliding down it, a ring and a breath of steam where it
  // lands on the warm rock ----
  for (const t of TRICKLES) {
    if (!vis(cam, width, t.x - 14, t.x + 14) || !visY(cam, t.y0, t.y1)) continue;
    ctx.strokeStyle = rgba('#dff6ff', 0.36);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y0);
    ctx.lineTo(t.x, t.y1 - 1);
    ctx.stroke();
    ctx.fillStyle = rgba('#ffffff', 0.85);
    for (let y = pmod(time / t.per + t.off, 1) * t.gap; y < t.y1 - t.y0 - 4; y += t.gap) {
      ctx.beginPath();
      ctx.ellipse(t.x, t.y0 + y, 1.3, 4.4, 0, 0, TAU);
      ctx.fill();
    }
    const v = pmod(time / 1.1 + t.off, 1);
    ctx.strokeStyle = rgba('#e8fbff', 0.6 * (1 - v));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(t.x, t.y1 - 0.5, 2 + v * 9, 0.8 + v * 1.5, 0, 0, TAU);
    ctx.stroke();
    puff(ctx, t.x, t.y1 - 6 - v * 12, 5 + v * 6, 0.4 * warm * Math.sin(v * Math.PI), 0.3);
  }
  // ---- snow glitter over the snowy top: straight down, melting as it nears the warm rock ----
  if (L.TOPL && visY(cam, L.TOPL.y - 340, L.TOPL.y)) {
    for (const f of FLAKES) {
      if (!vis(cam, width, f.x - 10, f.x + 10)) continue;
      const u = pmod(time + f.off, f.per) / f.per;
      const y = L.TOPL.y - 8 - f.h * (1 - u);
      const a = Math.min(1, u * 5) * (1 - clamp01((u - 0.8) / 0.2));
      twinkle(ctx, f.x, y, f.s * (1.3 + 0.5 * Math.sin(time * 3 + f.off)), 0.85 * a);
    }
  }
  // ---- the lanterns: paper ones flicker under the ceilings, stone ones in the yards; all warmer at night ----
  for (const [i, l] of PAPERS.entries()) {
    if (!seen(l.x, l.y, 80, 80, 80)) continue;
    const fl = 0.85 + 0.1 * Math.sin(time * 7.3 + i * 2.1) + 0.05 * Math.sin(time * 13.1 + i);
    glow(ctx, l.x, l.y + 1, 30 + night * 34, '#ffd890', (0.2 + night * 0.34) * fl * (open ? 1 : 0.8));
    glow(ctx, l.x, l.y + 1, 9, '#fff6d8', 0.5 * fl);
  }
  for (const [i, s] of L.STONE.entries()) {
    if (!seen(s.x, s.foot, 70, 90, 30)) continue;
    const fl = 0.8 + 0.14 * Math.sin(time * 6.1 + i * 1.7) + 0.06 * Math.sin(time * 11.7 + i * 3);
    glow(ctx, s.x, s.foot - 24, 22 + night * 30, '#ffe0a0', (0.22 + night * 0.36) * fl);
    glow(ctx, s.x, s.foot - 24, 5, '#fffbe4', 0.75 * fl);
  }
  // ---- the hall ----
  const o1 = L.FRONTDOOR;
  if (o1 && seen(o1.x, o1.y)) {
    const e = stir('door', o1.x, o1.y, 60);
    if (!open) {
      // one more notice slides down the door to the heap now and then, rocking as it goes (sooner when you pass)
      const per = 8.5;
      const u = pmod(time + e * 0.0, per) / per;
      if (u < 0.3) {
        const v = u / 0.3;
        const y = o1.y - 58 + ease(v) * 58;
        const an = Math.sin(v * 9) * 0.34 * (1 - v);
        ctx.save();
        ctx.translate(o1.x + 18 + Math.sin(v * 9) * 5 + v * 10, y);
        ctx.rotate(an);
        ctx.fillStyle = '#fffbf2';
        ctx.strokeStyle = rgba('#84503e', 0.6);
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.roundRect(-10, -3.4, 20, 6.8, 1.6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = rgba('#d45642', 0.7);
        ctx.fillRect(-6.5, -0.7, 13, 1.4);
        ctx.restore();
      }
      // the pinned ones lift at their corners as you pass: little pale flickers of paper catching the light
      if (e > 0.04) for (const [dx, dy, q] of [[-15, -60, 0], [17, -66, 1], [-8, -40, 2], [6, -22, 3], [13, -47, 4]]) twinkle(ctx, o1.x + dx + 14, o1.y + dy + 6, 3 * e * Math.abs(Math.sin(time * 6 + q * 1.3)), 0.8 * e);
    } else {
      // open: the warm hall light breathing in the doorway
      glow(ctx, o1.x, o1.y - 56, 52, '#ffe6b0', 0.2 + 0.06 * Math.sin(time * 1.3));
    }
  }
  const o2 = L.DESK;
  if (o2 && seen(o2.x, o2.y)) {
    // the bell rings itself when you pass: two little ring arcs pop off it, a glint on its dome
    const e = stir('desk', o2.x, o2.y, 50);
    const [bx, by] = [o2.x + DESK_BELL[0], o2.y + DESK_BELL[1]];
    if (e > 0.03) {
      const sh = Math.sin(time * 34) * 1.2 * e;
      ctx.strokeStyle = rgba('#d0a44c', 0.9 * e);
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) for (const k of [0, 1]) {
        const rr = 11 + k * 5 + (1 - e) * 6;
        ctx.beginPath();
        ctx.arc(bx + sh, by + 5, rr, s < 0 ? Math.PI * 1.08 : Math.PI * 1.68, s < 0 ? Math.PI * 1.32 : Math.PI * 1.92);
        ctx.stroke();
      }
    }
    const g = pmod(time, 5.2) / 5.2;
    if (g < 0.2) twinkle(ctx, bx - 3, by + 4, 3.4 * Math.sin((g / 0.2) * Math.PI), 0.9);
  }
  const o3 = L.SHOP;
  if (o3 && seen(o3.x, o3.y)) {
    if (open) {
      glow(ctx, o3.x, o3.y - 78, 60, '#ffe6b0', 0.2 + 0.05 * Math.sin(time * 1.1));
      for (let q = 0; q < 4; q++) {
        const u = pmod(time + q * 1.1, 4.4) / 4.4;
        if (u < 0.22) twinkle(ctx, o3.x - 46 + q * 30, o3.y - 100 + (q % 2) * 24, 3 * Math.sin((u / 0.22) * Math.PI), 0.9);
      }
    } else {
      // its shutter rattles a touch as you pass: pale lines shiver along its slats
      const e = stir('shop', o3.x, o3.y, 70);
      if (e > 0.04) {
        ctx.strokeStyle = rgba('#fff2d8', 0.6 * e);
        ctx.lineWidth = 0.8;
        for (let k = 0; k < 4; k++) {
          const y = o3.y - 98 + k * 14 + Math.sin(time * 30 + k) * 0.8 * e;
          ctx.beginPath();
          ctx.moveTo(o3.x - 54, y);
          ctx.lineTo(o3.x + 54, y);
          ctx.stroke();
        }
      }
    }
  }
  // ---- the small baths' floor ----
  for (const [i, t] of L.TUBS.entries()) {
    if (!seen(t.x, t.y)) continue;
    const e = stir(`tub${i}`, t.x, t.y, 60);
    at(ctx, occupiedPiece(), t.x + TUB.hook[0], t.y + TUB.hook[1], Math.sin(time * 6.4 + i) * 0.34 * e);
    // soap bubbles drift up over the curtain and pop; a splash leaps over the rim now and then
    for (let q = 0; q < 3; q++) {
      const per = 4.6 + q * 0.9 + i * 0.4;
      const u = pmod(time + q * 1.7 + i * 2.3, per) / per;
      const bx = t.x - 22 + q * 22 + Math.sin(u * 5 + q) * 3;
      const by = t.y + TUB.top - 4 - u * 60;
      if (u < 0.9) {
        ctx.strokeStyle = rgba('#ffffff', 0.85 * Math.min(1, u * 6));
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(bx, by, 2.4 + q * 0.7, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = rgba('#ffffff', 0.7);
        ctx.beginPath();
        ctx.arc(bx - 0.9, by - 0.9, 0.7, 0, TAU);
        ctx.fill();
      } else twinkle(ctx, bx, by, 4 * Math.sin(((u - 0.9) / 0.1) * Math.PI), 0.8);
    }
    const su = pmod(time + i * 3.1, 6.2) / 6.2;
    if (su < 0.12) {
      const v = su / 0.12;
      for (const s of [-1, 0, 1]) drop(ctx, t.x - 30 + i * 14 + s * (3 + v * 7), t.y + TUB.rim - 2 - Math.sin(v * Math.PI) * (12 - Math.abs(s) * 4), 1.7, 0.9 * (1 - v * v), WATER[0]);
    }
  }
  if (L.LINE && visY(cam, L.LINE.y - 240, L.LINE.y)) {
    // the veils on the washing line: still, until someone passes under them
    for (const [i, hg] of HANG.entries()) {
      const x = L.LINE.x + hg.dx;
      if (!vis(cam, width, x - 30, x + 30)) continue;
      const e = stir(`veil${i}`, x, L.LINE.y, 40);
      at(ctx, veilPiece(hg.kind), x, L.LINE.y + lineY(hg.dx), Math.sin(time * 4.6 + hg.ph) * 0.2 * e);
    }
  }
  if (L.BASKET && seen(L.BASKET.x, L.BASKET.y)) {
    const u = pmod(time, 3.8) / 3.8;
    if (u < 0.2) twinkle(ctx, L.BASKET.x - 10 + (Math.floor(time / 3.8) % 2) * 3, L.BASKET.y - 17, 2.8 * Math.sin((u / 0.2) * Math.PI), 0.95);
  }
  if (L.BUCKETS && seen(L.BUCKETS.x, L.BUCKETS.y)) {
    // a drip from the top bucket into the one below, ringing
    const o = L.BUCKETS;
    const u = pmod(time, 2.9) / 2.9;
    const x = o.x + BUCKET_TOP[0] + 11;
    const y = o.y + BUCKET_TOP[1];
    if (u < 0.4) drop(ctx, x, y + 3 + u * 2, 0.8 + u * 1.6, 0.9, WATER[1]);
    else if (u < 0.6) drop(ctx, x, y + 4 + ((u - 0.4) / 0.2) ** 2 * 13, 1.4, 0.9, WATER[1]);
    else {
      const v = (u - 0.6) / 0.4;
      ctx.strokeStyle = rgba(WATER[0], 0.8 * (1 - v));
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(x, y + 19.5, 1.6 + v * 4, 0.6 + v * 0.7, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // ---- the games floor ----
  if (L.PINGPONG && seen(L.PINGPONG.x, L.PINGPONG.y)) {
    // the ball plays on by itself: over the net and back, a bounce on each side (livelier when you pass)
    const o = L.PINGPONG;
    const e = stir('pingpong', o.x, o.y, 70);
    const per = 1.9;
    const u = pmod(time, per) / per;
    const side = u < 0.5 ? 1 : -1;
    const v = u < 0.5 ? u * 2 : (u - 0.5) * 2;
    const bx = o.x + side * (-38 + 76 * v);
    // (one flat arc over the net landing three quarters across, then a short hop to the end)
    const hgt = v < 0.72 ? Math.sin((v / 0.72) * Math.PI) * (17 + e * 8) : Math.sin(((v - 0.72) / 0.28) * Math.PI) * 6;
    const by = o.y + TABLE.top - 2.6 - hgt;
    ctx.fillStyle = rgba('#3a2440', 0.14);
    ctx.beginPath();
    ctx.ellipse(bx, o.y + TABLE.top + 0.6, 2.6, 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.strokeStyle = '#c8a878';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(bx, by, 2.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  if (L.STAFF && seen(L.STAFF.x, L.STAFF.y)) {
    const o = L.STAFF;
    const e = stir('staff', o.x, o.y, 44);
    // light breathing in its little window; the Lamias' card swinging when you pass
    glow(ctx, o.x + STAFF.win[0], o.y + STAFF.win[1], 20, '#ffe6b0', 0.3 + 0.12 * Math.sin(time * 1.6));
    at(ctx, staffCardPiece(), o.x + STAFF.card[0], o.y + STAFF.card[1], Math.sin(time * 5.8) * 0.3 * e);
  }
  if (L.CUBBIES && seen(L.CUBBIES.x, L.CUBBIES.y)) {
    const g = pmod(time, 6.4) / 6.4;
    if (g < 0.16) twinkle(ctx, L.CUBBIES.x - 8, L.CUBBIES.y - 79, 3 * Math.sin((g / 0.16) * Math.PI), 0.9);
  }
  // ---- the sauna floor ----
  if (L.SCALE && seen(L.SCALE.x, L.SCALE.y)) {
    // its needle: swings round and wobbles when you step by, then settles back
    const o = L.SCALE;
    const e = stir('scale', o.x, o.y, 34);
    const an = -Math.PI * 0.72 + e * (1.5 + Math.sin(time * 9) * 0.4 * e);
    const [cx, cy] = [o.x + SCALE.dial[0], o.y + SCALE.dial[1]];
    ctx.strokeStyle = '#d45642';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(an) * (SCALE.r - 3), cy + Math.sin(an) * (SCALE.r - 3));
    ctx.stroke();
    ctx.fillStyle = '#9c7434';
    ctx.beginPath();
    ctx.arc(cx, cy, 1.7, 0, TAU);
    ctx.fill();
  }
  if (L.SAUNA && seen(L.SAUNA.x, L.SAUNA.y)) {
    const o = L.SAUNA;
    // its little window fogs and clears; its coals glow, breathing (steam seeps out over its door: the steam list)
    const fog = 0.5 + 0.5 * Math.sin(time * 0.7);
    ctx.fillStyle = rgba('#ffffff', 0.5 * fog * warm);
    ctx.beginPath();
    ctx.roundRect(o.x + SAUNA.win[0] - 8.4, o.y + SAUNA.win[1] - 11.4, 16.8, 22.8, 3.4);
    ctx.fill();
    glow(ctx, o.x + SAUNA.coal[0], o.y + SAUNA.coal[1], 20, '#ffa860', (0.3 + 0.2 * Math.sin(time * 1.9)) * (0.5 + 0.5 * warm));
  }
  if (L.MILK && seen(L.MILK.x, L.MILK.y)) {
    const o = L.MILK;
    // its light hums (a soft flicker); the caps glint in turn; cold mist rolls off its foot
    const [gx, gy, gw, gh] = MILK.glass;
    const hum = 0.2 + 0.05 * Math.sin(time * 23) + 0.05 * Math.sin(time * 3.1);
    glow(ctx, o.x + gx + gw / 2, o.y + gy + gh / 2, 40, '#e8fbff', hum + night * 0.16);
    const k = Math.floor(time / 0.9) % 12;
    const u = pmod(time, 0.9) / 0.9;
    twinkle(ctx, o.x + gx + 6 + (k % 4) * 8.8, o.y + gy + 4 + Math.floor(k / 4) * 15, 2.4 * Math.sin(u * Math.PI), 0.9);
    for (let q = 0; q < 3; q++) {
      const v = pmod(time * 0.22 + q / 3, 1);
      puff(ctx, o.x - 20 + q * 20 + (q - 1) * v * 16, o.y - 3, 7 + v * 7, 0.4 * Math.sin(v * Math.PI));
    }
  }
  // ---- the roof ----
  if (L.CHIMNEY && seen(L.CHIMNEY.x, L.CHIMNEY.y, 60, 180)) {
    const o = L.CHIMNEY;
    glow(ctx, o.x + CHIMNEY.fire[0], o.y + CHIMNEY.fire[1], 18, '#ffa860', 0.3 + 0.16 * Math.sin(time * 2.3));
    if (night > 0.05) glow(ctx, o.x + CHIMNEY.top[0], o.y + CHIMNEY.top[1], 20, '#ffc890', night * 0.3);
  }
  if (L.TRAY && L.ROOF && seen(L.TRAY.x, L.ROOF.y, 40, 60)) {
    // the tray afloat on the bath: bobbing a little, turning a little
    const b = Math.sin(time * 1.3);
    at(ctx, trayPiece(), L.TRAY.x + Math.sin(time * 0.23) * 9, L.ROOF.y + BATH.surf + 0.6 + b * 0.8, Math.sin(time * 0.9) * 0.03);
  }
  for (const [i, s] of L.SIGNS.entries()) {
    if (!seen(s.x, s.y, 40, 100)) continue;
    // steam beads on it: a drop runs down its board now and then; a glint on it
    const per = 5 + i * 1.3;
    const u = pmod(time + i * 2, per) / per;
    if (u < 0.3) drop(ctx, s.x - 14 + i * 9, s.y - 76 + ease(u / 0.3) * 26, 1.1, 0.8 * (1 - u / 0.3));
    else if (u > 0.8) twinkle(ctx, s.x + 12, s.y - 74, 3 * Math.sin(((u - 0.8) / 0.2) * Math.PI), 0.85);
  }
  // ---- Lilith's rose trellis: its roses breathe rose-pink and shed petals straight down ----
  if (L.TRELLIS && seen(L.TRELLIS.x, L.TRELLIS.y, 70, 140)) {
    const o = L.TRELLIS;
    glow(ctx, o.x, o.y - 66, 70, ROSE[1], 0.12 + 0.06 * Math.sin(time * 0.9) + night * 0.12);
    TRELLIS_ROSES.forEach(([dx, dy], q) => {
      if (q % 2) return;
      const per = 5.5 + q * 0.8;
      const u = pmod(time + q * 1.3, per) / per;
      petal(ctx, o.x + dx + Math.sin(u * 7 + q) * 3, o.y + dy + 4 + u * u * (-dy - 6), u * 5 + q, 0.9 * (1 - clamp01((u - 0.85) / 0.15)));
    });
  }
  // ---- the doors ----
  for (const d of L.DOORS) {
    if (!seen(d.x, d.y, 180, 160)) continue;
    if (d.kind === 'cave') {
      // the springs' steam drawn into its mouth in long curls; a cool lilac glow breathing inside; its crystals glinting
      glow(ctx, d.x - 8, d.y - TUNNEL.h * 0.45, 46, '#c8b0ff', 0.2 + 0.08 * Math.sin(time * 1.1));
      for (let q = 0; q < 4; q++) {
        const u = pmod(time * 0.22 + q / 4, 1);
        const x = d.x + 150 - ease(u) * 150;
        const y = d.y - 26 - q * 13 - Math.sin(u * Math.PI) * 8 - u * 6;
        puff(ctx, x, y, 12 - u * 7, 0.42 * warm * Math.sin(u * Math.PI));
      }
      for (const [q, [gx, gy]] of [[TUNNEL.w + 12, -TUNNEL.h * 0.72], [TUNNEL.w, -TUNNEL.h - 12], [-TUNNEL.w - 9, -TUNNEL.h * 0.84]].entries()) {
        const u = pmod(time + q * 1.5, 4.1) / 4.1;
        if (u < 0.22) twinkle(ctx, d.x + gx, d.y + gy, 3.6 * Math.sin((u / 0.22) * Math.PI), 0.9);
      }
    } else if (d.kind === 'peak') {
      // cold daylight breathing inside; its icicles drip; its little pine sheds a pat of snow when you pass
      glow(ctx, d.x + 6, d.y - 40, 44, '#eef6ff', 0.2 + 0.08 * Math.sin(time * 0.9));
      for (const [q, [ix, il]] of [[-118, 8], [-70, 9]].entries()) {
        const u = pmod(time + q * 1.9, 3.3) / 3.3;
        if (u < 0.5) drop(ctx, d.x + ix, d.y - 74 + il + 1, 0.8 + u * 1.4, 0.85);
        else drop(ctx, d.x + ix, d.y - 73 + il + ((u - 0.5) / 0.5) ** 2 * (66 - il), 1.4, 0.85 * (1 - (u - 0.5) * 1.6));
      }
      const e = stir('pine', d.x - 132, d.y, 30);
      if (e > 0.5) puff(ctx, d.x - 132, d.y - 40 + (1 - e) * 60, 8, e - 0.4);
    } else if (d.kind === 'candy') {
      // a warm caramel glow breathing inside; its sugar crystals twinkling in turn
      glow(ctx, d.x + 8, d.y - 36, 44, '#ffd0a0', 0.22 + 0.08 * Math.sin(time * 1.2));
      const k = Math.floor(time / 0.8) % 6;
      const u = pmod(time, 0.8) / 0.8;
      const [gx, gy] = [[-60, -96], [-20, -118], [34, -124], [70, -92], [-70, -40], [84, -44]][k];
      twinkle(ctx, d.x + gx, d.y + gy, 3.8 * Math.sin(u * Math.PI), 0.95, CANDY[0]);
      // the sweet warm air of the road beyond leaks out: soft sugar-pink motes rising from its mouth
      for (let j = 0; j < 10; j++) {
        const v = pmod(time / (5 + (j % 4)) + j * 0.37, 1);
        mote(ctx, d.x + 8 + (((j * 37) % 60) - 30) * (0.5 + 0.7 * v), d.y - 18 - v * (90 + (j % 3) * 26), 3.6 + (j % 3) * 0.9, 0.75 * Math.sin(v * Math.PI), j % 2 ? '#ff9ec4' : '#ffd9a8');
      }
    } else if (d.kind === 'grotto') {
      // its roses glow and breathe; petals drift straight down from its wreath
      glow(ctx, d.x, d.y - GROTTO.h * 0.5, 70, ROSE[1], 0.16 + 0.07 * Math.sin(time * 0.8) + night * 0.1 + (map.spCold ? 0.14 : 0));
      for (let q = 0; q < 4; q++) {
        const per = 5 + q * 0.9;
        const u = pmod(time + q * 1.6, per) / per;
        petal(ctx, d.x - 34 + q * 23 + Math.sin(u * 6 + q) * 3, d.y - GROTTO.h - 4 + u * u * (GROTTO.h - 2), u * 5 + q, 0.9 * (1 - clamp01((u - 0.85) / 0.15)));
      }
    }
  }
  // ---- while the springs are cold: their stolen warmth runs along the yard to the grotto, rose-pink ----
  if (map.spCold && L.GROTTO && T && visY(cam, L.GY - 60, L.GY + 20)) {
    const x0 = T.x1 + 10;
    const x1 = L.GROTTO.x;
    for (let q = 0; q < 12; q++) {
      const u = pmod(time * 0.11 + q / 12, 1);
      const x = x0 + (x1 - x0) * u;
      if (x < cam.x - 20 || x > cam.x + width + 20) continue;
      const y = Math.min(groundY(L, x), L.POOL && x > L.POOL.x0 && x < L.POOL.x1 ? L.POOL.y : 1e9) - 5 - Math.sin(u * 40 + q) * 2;
      glow(ctx, x, y, 7, ROSE[1], 0.6 * Math.min(1, u * 8, (1 - u) * 8));
      glow(ctx, x, y, 2.4, '#ffffff', 0.7 * Math.min(1, u * 8, (1 - u) * 8));
    }
  }
  ctx.restore();
}
// A rose petal falling: a small blunt petal, turning as it goes.
function petal(ctx, x, y, an, a) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(an);
  ctx.fillStyle = rgba(ROSE[1], a);
  ctx.beginPath();
  ctx.ellipse(0, 0, 3, 1.7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rgba(ROSE[0], a * 0.8);
  ctx.beginPath();
  ctx.ellipse(-0.8, -0.4, 1.3, 0.6, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---------- in front of the walkers ----------
function ripple(ctx, x0, x1, y, time, c, a) {
  ctx.strokeStyle = rgba(c, a);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 6) {
    const yy = y + 0.8 + Math.sin(x * 0.06 - time * 1.4) * 0.7 + Math.sin(x * 0.021 + time * 0.9) * 0.5;
    if (x === x0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();
}
export function drawSpringsFront(ctx, map, cam, width, height, time) {
  if (!isSprings(map)) return;
  use(map);
  VIEWH = height;
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  const cold = Boolean(map.spCold);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the quiet hot pool: its water, see-through, its surface rippling, a ring round the jetty's post
  const K = L.POOL;
  if (K && vis(cam, width, K.x0, K.x1) && visY(cam, K.y - 20, K.bed + 10)) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    both(ctx, poolPiece(L));
    ctx.restore();
    if (cold) {
      ctx.fillStyle = rgba('#a8c4f0', 0.16);
      ctx.fillRect(K.x0, K.y, K.x1 - K.x0, K.bed - K.y);
    }
    ripple(ctx, Math.max(K.x0 + 4, cam.x - 10), Math.min(K.x1 - 4, cam.x + width + 10), K.y, time, WATER[0], 0.75);
    if (L.JETTY) ring(ctx, L.JETTY.x1 - 12, K.y + 1, 5, time + 0.6, WATER[0]);
    // slow glints on it
    for (let q = 0; q < 3; q++) {
      const u = pmod(time + q * 1.7, 4.4) / 4.4;
      if (u < 0.25) twinkle(ctx, K.x0 + (K.x1 - K.x0) * (0.24 + q * 0.26), K.y + 3, 3 * Math.sin((u / 0.25) * Math.PI), 0.85);
    }
  }
  // the Grand Bath: its water over whoever wades in it, rings round them, its front lip
  const R = L.ROOF;
  if (R && vis(cam, width, R.b0 - 10, R.b1 + 10) && visY(cam, R.y - 40, R.y + 20)) {
    const y0 = R.y + BATH.surf;
    const y1 = R.y + BATH.lip;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, rgba(cold ? mixHex(WATER[1], '#c4d8f4', 0.5) : WATER[1], 0.6));
    g.addColorStop(1, rgba(cold ? mixHex(WATER[3], '#7a9ad0', 0.4) : WATER[3], 0.78));
    ctx.fillStyle = g;
    ctx.fillRect(R.b0, y0, R.b1 - R.b0, y1 - y0);
    ripple(ctx, Math.max(R.b0 + 3, cam.x - 10), Math.min(R.b1 - 3, cam.x + width + 10), y0, time, WATER[0], 0.85);
    for (const m of movers) if (m.x > R.b0 && m.x < R.b1 && Math.abs(m.y - R.y) < 6) ring(ctx, m.x, y0 + 1, 13, time + m.x * 0.03, WATER[0], 0.7);
    if (L.PIPE && !cold) ring(ctx, L.PIPE.pour + 1, y0 + 1, 6, time * 1.6, '#ffffff', 0.7);
    if (L.TRAY) ring(ctx, L.TRAY.x + Math.sin(time * 0.23) * 9, y0 + 1, 20, time * 0.7, WATER[0], 0.4);
  }
  // the falls' veil over whoever walks behind them: thin, see-through, its own streaks; spray where it meets the
  // bridge; mist rolling at its foot
  const A = L.FALLS;
  if (A && vis(cam, width, A.x0 - 30, A.x1 + 30)) {
    const lip = L.TOPL.x0 - A.x;
    const h = A.foot - A.top;
    const ya = Math.max(0, cam.y - A.top - 30);
    const yb = Math.min(h, cam.y + VIEWH - A.top + 30);
    if (yb > ya) {
      ctx.save();
      ctx.translate(A.x, A.top);
      ctx.beginPath();
      for (let y = ya; y <= yb; y += 16) ctx.lineTo(fallsMid(lip, y) - fallsHalf(A.w, y), y);
      ctx.lineTo(fallsMid(lip, yb) - fallsHalf(A.w, yb), yb);
      ctx.lineTo(fallsMid(lip, yb) + fallsHalf(A.w, yb), yb);
      for (let y = yb; y >= ya; y -= 16) ctx.lineTo(fallsMid(lip, y) + fallsHalf(A.w, y), y);
      ctx.closePath();
      // (its edges thin away to nothing: mist, never a ruled line)
      const vg = ctx.createLinearGradient(-A.w / 2, 0, A.w / 2, 0);
      for (const [u, a] of [[0, 0], [0.22, 0.2], [0.5, 0.3], [0.78, 0.2], [1, 0]]) vg.addColorStop(u, rgba('#e8fcff', a));
      ctx.fillStyle = vg;
      ctx.fill();
      fallStreaks(ctx, A, lip, time, cam, true);
      ctx.restore();
    }
    for (const p of L.PLANKS) {
      if (p.x0 > A.x1 || p.x1 < A.x0 || !visY(cam, p.y - 40, p.y + 20)) continue;
      for (let q = 0; q < 4; q++) {
        const b = 0.5 + 0.5 * Math.sin(time * 5.4 + q * 1.7);
        puff(ctx, A.x0 + 12 + ((A.w - 24) * q) / 3, p.y - 2 - b * 3, 9 + b * 4, 0.6);
      }
    }
    for (const s of STEAM) if (s.front && visY(cam, s.y - s.h - 30, s.y + 20)) steamAt(ctx, s, time, 1);
  }
  ctx.restore();
}
export { ease, groundY, cliffAt };
