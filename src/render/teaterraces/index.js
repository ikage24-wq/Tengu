// The Tanuki Tea Terraces (remade from scratch 2026-12-07 from the player's pick "b", Hot at the Top;
// docs/remakes/tanuki-tea-terraces.md; data/maps.js tea, `painted: 'teaterraces'`). A tall tea mountain. On its summit
// the Grand Kettle's giant teapot hut boils over forever: the tea pours off the summit into the hot pool, spills into
// the warm pool, then the cool one, and lands in the iced pond at the bottom, cooling all the way down; Master Sencha
// sells it at the bottom as "iced tea, ancient recipe (new)". Tea rows on terraces either side, bamboo ladders between
// the tiers, a kettle lid to bounce on, the hot pool's steam to ride up to the summit.
//   drawTeaBack    the far view (back.js; scenery.js)
//   drawTeaGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the mountain, its terraces,
//                  pools and pond, the hut, the stall, the signs, the lanterns, the ladders, the doors
//   drawTeaStreet  (town.js drawStreet, every frame): where you and the monsters are, and the story's state
//   drawTeaLife    over it (scenery.js drawCritters, still behind the walkers): the falls, the steam, the snoring,
//                  the slurping straw, the mist, lamplight
//   drawTeaFront   in front of the walkers (scenery.js drawSceneFront): the tea round the feet of whoever wades
// Everything still is painted once (bossart/kit.js pieces); only the tea, steam, light and the moving parts are drawn
// each frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, mixHex, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { driftOffset } from '../../world/physics.js';
import { layoutOf, floorsOf, HUT, STALL } from './layout.js';
import {
  facePiece, TILE, groundPiece, pondPiece, rowsPiece, summitPiece, poolPiece, POOL, hedgePiece, hutPiece, lidPiece,
  stallPiece, signPiece, SIGN, BEAD, toroPiece, strawPiece, strawFootPiece, STRAW_TUBE, icePiece, lemonPiece, ladderPiece,
  kettleLidPiece, postPiece, POST, lanternPiece, roadDoorPiece, caveDoorPiece, MOUTH, TEA, LEAF, HEDGE, CRYSTAL,
  looseFlowerPiece, CAVE_CRYSTALS, ARCH_CRYSTALS,
} from './pieces.js';
import { drawTeaFar } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let HEDGES = [];
let TUFTS = [];
let GLINTS = [];
let MIST = [];
let WISPS = [];
let RISE = [];
let PETALS = [];
let SPRAY = [];
let DROPS = [];
let VIEWH = 720;
// a loose tea flower's reach from its middle (pieces.js looseFlowerPiece: petals 2.05 round at 2.3 out, and its outline)
const FLOWER_R = 4.6;
const isTea = (map) => map?.look?.painted === 'teaterraces';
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
  g.addColorStop(0, `rgba(70,84,60,${a})`);
  g.addColorStop(0.55, `rgba(70,84,60,${a * 0.6})`);
  g.addColorStop(1, 'rgba(70,84,60,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
// the widest stretch one ground piece covers
const SEG = 660;
// where a pool's tea is, and its temper, at (x, y): the pool whose basin is under x on that floor
const poolAt = (x, y) => L.POOLS.find((p) => Math.abs(p.y - y) < 3 && x > p.b0 && x < p.b1) ?? null;

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += SEG) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + SEG)]);
  // the tea hedges along the back of the tea rows (and a short one either end of the summit): broken where a ladder
  // comes up or goes down, round the kettle lid, the gathering spots, the lanterns and the doors
  const nodes = map.nodes ?? [];
  HEDGES = [];
  const gaps = (y) => {
    const g = [];
    for (const [x, t, b] of L.LADDERS) if (t === y || b === y) g.push([x - 24, x + 24]);
    for (const s of L.LIDS) if (s.y === y) g.push([s.x - 34, s.x + 34]);
    for (const n of nodes) if (Math.abs(n.y - y) < 3) g.push([n.x - 44, n.x + 44]);
    for (const l of L.ROW_LAMPS) if (Math.abs(l.y + 44 - y) < 4) g.push([l.x - 30, l.x + 10]);
    for (const d of L.DOORS) if (Math.abs(d.y - y) < 3) g.push(d.kind === 'cave' ? [d.x - 220, d.x + 200] : [d.x - 80, d.x + 180]);
    return g.sort((a, b) => a[0] - b[0]);
  };
  const runs = (x0, x1, y) => {
    let s = x0;
    for (const [a, b] of [...gaps(y), [x1, x1]]) {
      const e = Math.min(a, x1);
      if (e - s > 40) HEDGES.push({ x: s, len: Math.round(e - s), y, seed: HEDGES.length + 1 });
      s = Math.max(s, b);
    }
  };
  for (const r of L.ROWS) runs(r.x0 + 18, Math.min(r.x1, L.WIDTH + 30) - 18, r.y);
  // grass tufts along every dry floor (they part for whoever passes)
  const r = rng(91);
  TUFTS = [];
  const busy = (x, y) => L.DOORS.some((d) => Math.abs(d.y - y) < 4 && Math.abs(d.x - x) < 60)
    || L.LADDERS.some(([lx, t, b]) => (b === y || t === y) && Math.abs(lx - x) < 18)
    || L.POOLS.some((p) => p.y === y && x > p.b0 - 6 && x < p.b1 + 6)
    || (L.STALL && Math.abs(L.STALL.y - y) < 3 && Math.abs(x - L.STALL.x) < STALL.half + 6)
    || (L.HUT && Math.abs(L.HUT.y - y) < 3 && Math.abs(x - L.HUT.x) < HUT.half);
  for (const [a, b, y] of floorsOf(L)) for (let x = a + 14; x < Math.min(b, L.WIDTH) - 14; x += 34 + r() * 50) if (!busy(x, y)) TUFTS.push({ x, y, h: 6 + r() * 6, pale: r() < 0.35 });
  // dew glints on the tea hedges all over the mountain's face, each twinkling on its own
  GLINTS = [];
  const g = rng(33);
  // (the mountain's span at a height, from its outline's corners: near enough to place things on its face)
  const lineAt = (pts, y) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      if (y >= Math.min(ay, by) && y <= Math.max(ay, by)) return by === ay ? ax : ax + ((bx - ax) * (y - ay)) / (by - ay);
    }
    return null;
  };
  const span = (y) => [lineAt(L.SIL.west, y) ?? 1e4, lineAt(L.SIL.east, y) ?? -1e4];
  const onFace = (x, y, m = 30) => {
    const [a, b] = span(y);
    return x > a + m && x < b - m;
  };
  for (let y = L.SIL.top + 50; y < L.GY - 20; y += 48) for (let x = 30 + g() * 40; x < L.WIDTH - 30; x += 70 + g() * 70) if (onFace(x, y, 10)) GLINTS.push({ x, y: y + g() * 40, per: 2.4 + g() * 2.2, off: g() * 7, s: 1.6 + g() * 1.3 });
  // and on the crowns of the hedges along the floors (off the face too: the flanks' rows)
  for (const h of HEDGES) for (let x = h.x + 10 + g() * 30; x < h.x + h.len - 8; x += 34 + g() * 40) GLINTS.push({ x, y: h.y - 12 - g() * 10, per: 2.4 + g() * 2.2, off: g() * 7, s: 1.6 + g() * 1.3 });
  // the morning mist rising off the tea rows: soft wisps lifting and fading, each on its own breath
  RISE = [];
  const q = rng(51);
  for (let y = L.SIL.top + 80; y < L.GY - 20; y += 92) for (let x = 40 + q() * 80; x < L.WIDTH; x += 130 + q() * 80) if (onFace(x, y)) RISE.push({ x, y: y + q() * 50, per: 5 + q() * 4, off: q() * 9, w: 30 + q() * 24 });
  // tea flowers letting go of a petal now and then: it drops straight down (no wind), turning, and fades
  PETALS = [];
  const pq = rng(61);
  for (let y = L.SIL.top + 40; y < L.GY - 50; y += 68) for (let x = 40 + pq() * 90; x < L.WIDTH; x += 88 + pq() * 80) if (onFace(x, y, 20)) PETALS.push({ x, y, per: 7 + pq() * 5, off: pq() * 12, fall: 100 + pq() * 80, sw: 3 + pq() * 5, s: 1.7 + pq() * 0.8, spin: pq() * TAU });
  // and off the hedges along the floors: a flower lets go of a crown, flutters down to the floor at its foot, lies
  // there a moment and fades
  DROPS = [];
  const dq = rng(67);
  for (const h of HEDGES) for (let x = h.x + 16 + dq() * 40; x < h.x + h.len - 12; x += 60 + dq() * 70) DROPS.push({ x, y: h.y - 1, top: h.y - 15 - dq() * 7, per: 5 + dq() * 4, off: dq() * 9, sw: 3 + dq() * 4, s: 1.7 + dq() * 0.6, spin: dq() * TAU });
  // the spray off each fall: fine mist rising along it and drifting off its sides
  SPRAY = [];
  const sq = rng(71);
  for (const f of L.FALLS) for (let y = f.top + 30; y < f.bottom - 10; y += 34) SPRAY.push({ x: f.x + (f.kind === 'pour' ? 6 : 0), y: y + sq() * 20, side: sq() < 0.5 ? -1 : 1, per: 2.6 + sq() * 1.6, off: sq() * 5, hot: f.from === 'hut' || f.from === 'hot' });
  // the cold mist off the iced pond, lying along the bottom (no wind: it breathes where it is and creeps a little)
  MIST = [];
  const m = rng(17);
  for (let x = -40; x < L.WIDTH + 60; x += 90 + m() * 70) {
    const over = L.POND && x > L.POND.x0 - 60 && x < L.POND.x1 + 60;
    MIST.push({ x, y: L.GY - 4 - m() * 14, rx: 70 + m() * 60, ry: 12 + m() * 10, a: over ? 0.34 : 0.2 + m() * 0.08, ph: m() * TAU, sp: 0.15 + m() * 0.12 });
  }
  // steam wisps off the hot pool all along it, fainter ones off the warm pool
  WISPS = [];
  const w = rng(29);
  for (const p of L.POOLS) {
    if (p.temp !== 'hot' && p.temp !== 'warm') continue;
    for (let x = p.b0 + 40 + w() * 30; x < p.b1 - 30; x += (p.temp === 'hot' ? 110 : 190) + w() * 60) {
      if (L.STEAM && Math.abs(x - L.STEAM.x) < 50) continue;
      WISPS.push({ x, y: p.y + POOL.surf, h: p.temp === 'hot' ? 70 + w() * 30 : 46 + w() * 20, a: p.temp === 'hot' ? 0.5 : 0.28, per: 3.2 + w() * 1.6, off: w() * 5 });
    }
  }
}

export function drawTeaGround(ctx, map, cam, width, time) {
  if (!isTea(map)) return;
  use(map);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // ---- the mountain's face, then the ground and the iced pond's bed ----
  const tx0 = Math.max(-1, Math.floor((cam.x - 40) / TILE));
  const tx1 = Math.floor((cam.x + width + 40) / TILE);
  const ty0 = Math.max(Math.floor((L.SIL.top - 30) / TILE), Math.floor((cam.y - 40) / TILE));
  const ty1 = Math.min(Math.floor(L.GY / TILE), Math.floor((cam.y + VIEWH + 40) / TILE));
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) both(ctx, facePiece(L, tx, ty, bottom));
  if (visY(cam, L.GY - 40, bottom)) for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(L, x0, x1, bottom));
  // ---- the terraces: the tea rows, the pools, the summit ----
  for (const f of L.ROWS) if (vis(cam, width, f.x0 - 40, f.x1 + 40) && visY(cam, f.y - 30, f.y + 80)) at(ctx, rowsPiece(f.x1 - f.x0, f.side), f.x0, f.y);
  for (const p of L.POOLS) if (vis(cam, width, p.x0 - 40, p.x1 + 40) && visY(cam, p.y - 30, p.y + 80)) at(ctx, poolPiece(p.x1 - p.x0, p.b0 - p.x0, p.b1 - p.x0, p.spill == null ? -1 : p.spill - p.x0, p.temp), p.x0, p.y);
  if (L.SUMMIT && visY(cam, L.SUMMIT.y - 240, L.SUMMIT.y + 80)) at(ctx, summitPiece(L.SUMMIT.x1 - L.SUMMIT.x0), L.SUMMIT.x0, L.SUMMIT.y);
  // ---- the ladders, the kettle lid ----
  for (const [x, t, b] of L.LADDERS) if (vis(cam, width, x - 20, x + 20) && visY(cam, t - 20, b + 10)) plant(ctx, ladderPiece(b - t), x, t, 0, b - t + 1);
  for (const s of L.LIDS) if (vis(cam, width, s.x - 40, s.x + 40) && visY(cam, s.y - 40, s.y + 20)) drawLid(ctx, map, s, time);
  // ---- the tea hedges along the rows ----
  for (const h of HEDGES) if (vis(cam, width, h.x, h.x + h.len) && visY(cam, h.y - 40, h.y + 10)) plant(ctx, hedgePiece(h.len, h.seed), h.x, h.y);
  // ---- the summit: the teapot hut and its lid ----
  if (L.HUT && vis(cam, width, L.HUT.x - 220, L.HUT.x + 300) && visY(cam, L.HUT.y - 240, L.HUT.y + 20)) drawHut(ctx, map, time);
  // ---- the signs in the pools and by the pond ----
  for (const s of L.SIGNS) if (vis(cam, width, s.x - 40, s.x + 40) && visY(cam, s.y - 90, s.y + 10)) drawSign(ctx, s, time);
  // ---- the bottom: the stall, the stone lanterns, the row lanterns, the pond's things ----
  if (L.STALL && vis(cam, width, L.STALL.x - 110, L.STALL.x + 110) && visY(cam, L.STALL.y - 170, L.STALL.y + 10)) drawStall(ctx, map, time);
  for (const t of L.TOROS) if (vis(cam, width, t.x - 40, t.x + 40) && visY(cam, t.y - 70, t.y + 10)) {
    shade(ctx, t.x, t.y + 1, 28, 0.2);
    plant(ctx, toroPiece(), t.x, t.y);
  }
  for (const l of L.ROW_LAMPS) {
    const fy = l.y + 44;
    if (!vis(cam, width, l.x - 40, l.x + 20) || !visY(cam, fy - 80, fy + 10)) continue;
    plant(ctx, postPiece(), l.x - 14, fy);
    at(ctx, lanternPiece(), l.x, fy - POST + 2, map.spWind ? Math.sin(time * 1.3 + l.x) * 0.06 : 0);
  }
  drawPondThings(ctx, map, cam, width, time);
  // ---- the doors ----
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 220, d.x + 180) || !visY(cam, d.y - 140, d.y + 10)) continue;
    if (d.kind === 'road') plant(ctx, roadDoorPiece(), d.x, d.y);
    if (d.kind === 'cave') plant(ctx, caveDoorPiece(), d.x, d.y);
  }
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}

// The kettle lid set in the tea row: it jumps when someone bounces off it (the spring's own `firedAt`), rattles back
// down; between bounces a little steam leaks from under it now and then.
function drawLid(ctx, map, s, time) {
  const sp = (map.springs ?? []).find((q) => q.kind === 'lid' && q.x === s.x && q.y === s.y);
  const since = sp?.firedAt != null ? (map.clock ?? 0) - sp.firedAt : 99;
  let up = 0;
  let tilt = 0;
  if (since >= 0 && since < 0.9) {
    const u = since / 0.9;
    // (up fast, then a couple of eased clattering bounces down)
    up = Math.sin(Math.min(1, u * 2.2) * Math.PI) * 14 * (1 - u * 0.4) + Math.abs(Math.sin(u * 3 * Math.PI)) * 3 * (1 - u);
    tilt = Math.sin(u * 5 * Math.PI) * 0.12 * (1 - u);
  }
  shade(ctx, s.x, s.y + 1, 30, 0.22 - Math.min(0.1, up * 0.01));
  // (planted: cut at its floor line however high it's popped, so its rim never shows a bottom edge on the floor)
  plant(ctx, kettleLidPiece(), s.x, s.y - up, tilt, 1 + up);
  // its puff of steam (each bounce, and a small leak every few seconds)
  const leak = (time % 5.2) / 5.2;
  const puffs = since < 1.2 ? [[since / 1.2, 1.4]] : leak < 0.3 ? [[leak / 0.3, 0.7]] : [];
  for (const [u, k] of puffs) for (const side of [-1, 1]) {
    const x = s.x + side * (22 + u * 16 * k);
    const y = s.y - 4 - u * 22 * k;
    glow(ctx, x, y, (8 + u * 12) * k, '#ffffff', 0.45 * (1 - u));
  }
}

// The teapot hut: the hut, and its lid. Until he's beaten he sleeps: the lid lifts with every snore, a puff of steam
// slips out under it, a "z" drifts up, and it drops back with a clatter. Once he's awake (his fight done), it only
// simmers, and his window glows.
const SNORE = 4.6;
function drawHut(ctx, map, time) {
  const { x, y } = L.HUT;
  shade(ctx, x - 10, y + 1, HUT.half + 30, 0.24);
  plant(ctx, hutPiece(), x, y);
  const awake = Boolean(map.spAwake);
  let up = 0;
  let tilt = 0;
  const u = (time % SNORE) / SNORE;
  if (!awake) {
    // breathe in (still), then the snore: up and tilting, held, then down with a small bounce
    if (u > 0.45) {
      const v = (u - 0.45) / 0.55;
      up = v < 0.25 ? ease(v / 0.25) * 9 : v < 0.6 ? 9 + Math.sin(((v - 0.25) / 0.35) * Math.PI * 3) * 0.8 : 9 * (1 - ease((v - 0.6) / 0.4)) + Math.abs(Math.sin(((v - 0.6) / 0.4) * Math.PI * 2)) * 1.6 * (1 - (v - 0.6) / 0.4);
      tilt = (v < 0.6 ? Math.min(1, v / 0.25) : 1 - ease((v - 0.6) / 0.4)) * -0.07;
    }
  } else {
    // simmering: little rattles in bursts
    const b = (time % 1.7) / 1.7;
    up = b < 0.3 ? Math.abs(Math.sin(b * 40)) * 1.6 : 0;
    tilt = b < 0.3 ? Math.sin(b * 31) * 0.02 : 0;
  }
  at(ctx, lidPiece(), x, y + HUT.lid - up, tilt);
}

// A temperature sign: its board and post (painted), its thermometer's red (or blue) column: the hot one creeps up and
// pops back, the iced one shivers at the bottom, the others rise and fall a little with the tea pouring in.
function drawSign(ctx, s, time) {
  plant(ctx, signPiece(s.temp), s.x, s.y);
  const [tx, ty0, ty1] = SIGN.tube;
  let lvl = BEAD[s.temp];
  if (s.temp === 'hot') lvl = 0.8 + ((time % 6) / 6) * 0.2;
  else if (s.temp === 'iced') lvl = 0.08 + Math.sin(time * 23) * 0.015;
  else lvl += Math.sin(time * 0.7 + s.x) * 0.05;
  const top = s.y + ty1 - (ty1 - ty0) * clamp01(lvl);
  ctx.strokeStyle = s.temp === 'iced' ? '#6ab0e0' : '#e8604a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s.x + tx, s.y + ty1 + 2);
  ctx.lineTo(s.x + tx, top);
  ctx.stroke();
}

// Sencha's stall: the stall, its lantern on the eave, drips off the sweating cups, ice glinting in the big jar.
function drawStall(ctx, map, time) {
  const { x, y } = L.STALL;
  shade(ctx, x, y + 1, STALL.half + 16, 0.22);
  plant(ctx, stallPiece(), x, y);
  for (const l of L.STALL_LAMPS) {
    const hang = y - STALL.h + 18;
    ctx.strokeStyle = '#6a5a4a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(l.x, hang - 2);
    ctx.lineTo(l.x, l.y - 16);
    ctx.stroke();
    at(ctx, lanternPiece(), l.x, l.y - 16, map.spWind ? Math.sin(time * 1.2 + l.x) * 0.06 : 0);
  }
  // a drip off the counter's edge under the cups every few seconds
  for (let k = 0; k < 3; k++) {
    const per = 3.4 + k * 0.9;
    const c = (time + k * 1.3) % per;
    const dx = x + 8 + k * 20;
    if (c < 0.9) {
      const u = c / 0.9;
      const yy = y - 44 + u * u * 44;
      ctx.fillStyle = rgba(TEA.iced[1], 0.9 * (1 - u * 0.3));
      ctx.beginPath();
      ctx.ellipse(dx, yy, 1.3, 1.8 + u, 0, 0, TAU);
      ctx.fill();
    } else if (c < 1.3) {
      const v = (c - 0.9) / 0.4;
      ctx.strokeStyle = rgba(TEA.iced[2], 0.6 * (1 - v));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(dx, y - 0.5, 2 + v * 5, 0.8 + v, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // the big jar: bubbles rising through its tea, beads of cold sweat sliding down its glass and the cups'
  const jx = x - 46;
  for (let k = 0; k < 5; k++) {
    const u = ((time * 0.42 + k * 0.23) % 1);
    const bx = jx - 8 + ((k * 7) % 17) + Math.sin(u * 9 + k) * 1.2;
    ctx.strokeStyle = rgba('#ffffff', 0.75 * Math.min(1, (1 - u) * 4));
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(bx, y - 54 - u * 21, 1.1 + u * 0.6, 0, TAU);
    ctx.stroke();
  }
  for (const [bx, top, bot, per, off] of [[jx - 10, -80, -54, 4.2, 0], [jx + 11, -78, -55, 5.1, 2.2], [x + 4, -63, -53, 3.7, 1.1], [x + 40, -62, -53, 4.6, 3]]) {
    const u = ((time + off) % per) / per;
    if (u > 0.8) continue;
    const v = ease(u / 0.8);
    const by = y + lerp(top, bot, v);
    ctx.strokeStyle = rgba('#ffffff', 0.45 * (1 - v));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, y + top);
    ctx.lineTo(bx, by - 1.5);
    ctx.stroke();
    ctx.fillStyle = rgba('#ffffff', 0.9 * Math.min(1, (1 - v) * 3));
    ctx.beginPath();
    ctx.ellipse(bx, by, 1.2, 1.6, 0, 0, TAU);
    ctx.fill();
  }
  // a glint on the jar's ice now and then
  const gl = (time % 3.1) / 3.1;
  if (gl < 0.25) twinkle(ctx, x - 50, y - 70, 3.4 * Math.sin((gl / 0.25) * Math.PI), 0.95);
}

// The iced pond's things: the straw, the ice cubes, the lemon slice gliding to and fro (it's a drifting ledge: drawn
// where the game has it), ripples round each.
function drawPondThings(ctx, map, cam, width, time) {
  const P0 = L.POND;
  if (!P0 || !vis(cam, width, P0.x0 - 60, P0.x1 + 60) || !visY(cam, P0.y - 170, P0.bed + 10)) return;
  // (the straw pushed into the bed: cut at the bed's line, its end never drawn over the earth: the player 2026-12-07,
  // its flat end sitting on the pebbles, "not merged")
  if (L.STRAW) {
    plant(ctx, strawPiece(), L.STRAW.x, L.STRAW.y, 0, 0.5);
    // (the heap's pebbles half sunk: it's cut at the bed's line like everything standing on it)
    plant(ctx, strawFootPiece(L, MAPH(map)), 0, 0, 0, L.STRAW.y + 1);
  }
  for (const c of L.ICE) at(ctx, icePiece(c.w), c.x, c.y, ((Math.round(c.x * 13) % 7) - 3) * 0.012);
  for (const lm of L.LEMONS) at(ctx, lemonPiece(lm.w), lm.x + (lm.drift ? driftOffset(lm, map.clock ?? time) : 0), lm.y);
}

// Grass tufts along the floors: they part for whoever passes and spring back (no wind: otherwise still).
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  const lean0 = map.spWind ? 0.12 : 0;
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10) || !visY(cam, t.y - 20, t.y + 4)) continue;
    let lean = lean0 + (map.spWind ? Math.sin(time * 1.6 + t.x * 0.05) * 0.05 : 0);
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
    ctx.strokeStyle = rgba(LEAF[4], 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = t.pale ? LEAF[2] : HEDGE[3];
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- every frame, in the street pass: where you and the monsters are, and the story's state ----------
export function drawTeaStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isTea(map)) return false;
  use(map);
  teaState(map, hero);
  map.spMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}
// The story's state on the map: where you are; whether the Grand Kettle is awake (his fight won: tea_grandkettle
// done); whether the wind is back (the finale).
export function teaState(map, hero = {}) {
  map.spYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.spAwake = Boolean(hero.kettleAwake);
  map.spWind = Boolean(hero.wind);
}

// ---------- the far view ----------
export function drawTeaBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isTea(map)) return;
  use(map);
  VIEWH = height;
  drawTeaFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
export function drawTeaLife(ctx, map, cam, width, height, time) {
  if (!isTea(map)) return;
  use(map);
  VIEWH = height;
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // dew glints twinkling on the tea hedges (by day)
  if (night < 0.9) for (const g of GLINTS) {
    if (g.x - cam.x < -10 || g.x - cam.x > width + 10 || g.y - cam.y < -10 || g.y - cam.y > height + 10) continue;
    const c = (time + g.off) % g.per;
    if (c > 0.7) continue;
    twinkle(ctx, g.x, g.y, g.s * Math.sin((c / 0.7) * Math.PI), 0.85 * (1 - night));
  }
  // the morning mist lifting off the rows (thinner by night)
  for (const m of RISE) {
    if (m.x - cam.x < -60 || m.x - cam.x > width + 60 || m.y - cam.y < -60 || m.y - cam.y > height + 60) continue;
    const u = ((time + m.off) % m.per) / m.per;
    const a = Math.sin(u * Math.PI) * 0.3 * (1 - night * 0.5);
    const rx = m.w * (0.6 + u * 0.7);
    ctx.save();
    ctx.translate(m.x + Math.sin(u * 3 + m.off) * 5, m.y - u * 36);
    ctx.scale(1, 0.34);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rgba('#ffffff', a));
    g.addColorStop(1, rgba('#ffffff', 0));
    ctx.fillStyle = g;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }
  // tea flowers letting go: each drops slowly, fluttering side to side as it tumbles, and fades
  const flower = looseFlowerPiece();
  for (const p of PETALS) {
    if (p.x - cam.x < -20 || p.x - cam.x > width + 20 || p.y + p.fall - cam.y < -20 || p.y - cam.y > height + 20) continue;
    const u = ((time + p.off) % p.per) / p.per;
    if (u > 0.85) continue;
    const v = u / 0.85;
    const a = Math.min(1, v * 8, (1 - v) * 5);
    const x = p.x + Math.sin(v * TAU * 1.5 + p.spin) * p.sw;
    const y = p.y + v * p.fall;
    // (it flips over as it flutters: its face narrows and widens through a real turn, never to a line)
    const flip = Math.cos(v * TAU * 1.5 + p.spin);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(Math.sin(v * TAU * 1.5 + p.spin) * 0.5 + p.spin);
    ctx.scale((p.s / 2) * (0.3 + 0.7 * Math.abs(flip)), p.s / 2);
    both(ctx, flower);
    ctx.restore();
  }
  for (const p of DROPS) {
    if (p.x - cam.x < -20 || p.x - cam.x > width + 20 || p.y - cam.y < -40 || p.top - cam.y > height + 20) continue;
    const u = ((time + p.off) % p.per) / p.per;
    if (u > 0.78) continue;
    const k = p.s / 2;
    const R = FLOWER_R * k;
    const end = Math.round(p.spin / (TAU / 5)) * (TAU / 5);
    ctx.save();
    if (u < 0.42) {
      // down, fluttering, its flutter settling as it comes to the floor: it lands face up, petals the way it lies
      const v = u / 0.42;
      const e = ease(clamp01((v - 0.7) / 0.3));
      const ph = v * TAU * 1.2 + p.spin;
      const x = p.x + Math.sin(ph) * p.sw * (1 - v * 0.6);
      const y = lerp(p.top, p.y - R + 1.2, v * v);
      ctx.globalAlpha = Math.min(1, u * 14);
      ctx.translate(x, y);
      // (its turn eases to none: five petals round, so a turn of a fifth looks the same as none)
      ctx.rotate((Math.sin(ph) * 0.5 + p.spin - end) * (1 - e));
      ctx.scale(k * lerp(0.3 + 0.7 * Math.abs(Math.cos(ph)), 1, e), k);
      const cut = (p.y - y) / k;
      drawPieceRows(ctx, flower, 'line', 0, -1e5, cut);
      drawPieceRows(ctx, flower, 'fill', 0, -1e5, cut);
    } else {
      // then it tips over flat and lies in the grass a moment (cut at the floor line: it's in the grass, not on it),
      // fading
      const lie = (u - 0.42) / 0.36;
      const sq = lerp(1, 0.5, ease(clamp01(lie / 0.12)));
      const x = p.x + Math.sin(TAU * 1.2 + p.spin) * p.sw * 0.4;
      const y = p.y - R * sq + 1.2;
      ctx.globalAlpha = 1 - lie * lie;
      ctx.translate(x, y);
      ctx.scale(k, k * sq);
      const cut = (p.y - y) / (k * sq);
      drawPieceRows(ctx, flower, 'line', 0, -1e5, cut);
      drawPieceRows(ctx, flower, 'fill', 0, -1e5, cut);
    }
    ctx.restore();
  }
  // the falls, and the spray rising off them
  for (const f of L.FALLS) if (vis(cam, width, f.x - 50, f.x + 50) && visY(cam, f.top - 20, f.bottom + 30)) drawFall(ctx, f, time);
  for (const sp of SPRAY) {
    if (sp.x - cam.x < -60 || sp.x - cam.x > width + 60 || sp.y - cam.y < -40 || sp.y - cam.y > height + 40) continue;
    const u = ((time + sp.off) % sp.per) / sp.per;
    const x = sp.x + sp.side * (10 + u * 22);
    const y = sp.y - u * 16;
    glow(ctx, x, y, 6 + u * 10, '#ffffff', (sp.hot ? 0.34 : 0.26) * Math.sin(u * Math.PI));
    if (u < 0.5) {
      ctx.fillStyle = rgba('#ffffff', 0.7 * (1 - u * 2));
      ctx.beginPath();
      ctx.arc(sp.x + sp.side * (8 + u * 30), sp.y + 4 - Math.sin(u * 2 * Math.PI) * 6, 1.1, 0, TAU);
      ctx.fill();
    }
  }
  // the steam off the hot pool you can ride up to the summit, and the wisps off the hot and warm pools
  if (L.STEAM && vis(cam, width, L.STEAM.x - 60, L.STEAM.x + 60) && visY(cam, L.STEAM.top - 60, L.STEAM.bottom + 10)) drawLift(ctx, L.STEAM, time);
  for (const w of WISPS) {
    if (!vis(cam, width, w.x - 20, w.x + 20) || !visY(cam, w.y - w.h - 10, w.y + 5)) continue;
    const u = ((time + w.off) % w.per) / w.per;
    curl(ctx, w.x, w.y - 4 - u * w.h, 18 + u * 10, w.a * Math.sin(u * Math.PI), time + w.off, 3.2);
  }
  // the pools: light shimmering on the tea, bubbles popping in the hot one
  for (const p of L.POOLS) if (vis(cam, width, p.b0, p.b1) && visY(cam, p.y - 20, p.y + 10)) drawShimmer(ctx, p, time);
  // the soaker: a Whisk Spider dozing in the hot pool, up to its eyes
  drawSoaker(ctx, cam, width, time);
  // the hut: its snores (a puff out from under the lid, a "z" drifting up), its window glowing once he's awake, its
  // spout's last drop of tea hanging and falling
  if (L.HUT && vis(cam, width, L.HUT.x - 200, L.HUT.x + 300) && visY(cam, L.HUT.y - 300, L.HUT.y + 20)) drawSnores(ctx, map, time, night);
  // the straw's slurp now and then: the tea rising up it, bubbles at its foot, a pop at its mouth
  if (L.STRAW && vis(cam, width, L.STRAW.x - 60, L.STRAW.x + 30) && visY(cam, L.STRAW.y - 170, L.STRAW.y + 10)) drawSlurp(ctx, time);
  // the hot sign steams; frost sparkles on the iced one
  for (const s of L.SIGNS) {
    if (!vis(cam, width, s.x - 30, s.x + 30) || !visY(cam, s.y - 120, s.y + 5)) continue;
    if (s.temp === 'hot') for (let k = 0; k < 2; k++) {
      const u = ((time + k * 1.1) % 2.2) / 2.2;
      curl(ctx, s.x - 6 + k * 12, s.y + SIGN.board[1] - 4 - u * 26, 8, 0.45 * Math.sin(u * Math.PI), time + k, 2);
    }
    if (s.temp === 'iced') {
      const c = (time % 2.6) / 2.6;
      if (c < 0.3) twinkle(ctx, s.x - 12 + ((Math.floor(time / 2.6) * 7) % 24), s.y + SIGN.board[1] + 3, 3 * Math.sin((c / 0.3) * Math.PI), 0.95);
    }
  }
  // the cave's mouth: a cool glow breathing out of it, crystals glinting in it, a drip off its lip
  if (L.CAVE && vis(cam, width, L.CAVE.x - 260, L.CAVE.x + 260) && visY(cam, L.CAVE.y - 380, L.CAVE.y + 10)) {
    const { x, y } = L.CAVE;
    glow(ctx, x, y - MOUTH.h * 0.4, 70, '#a8ecff', 0.16 + 0.06 * Math.sin(time * 0.9) + 0.2 * night);
    const c = (time % 3.3) / 3.3;
    if (c < 0.5) {
      const u = c / 0.5;
      ctx.fillStyle = rgba(CRYSTAL[1], 0.9);
      ctx.beginPath();
      ctx.ellipse(x + 18, y - MOUTH.h + 4 + u * u * (MOUTH.h - 4), 1.4, 2 + u, 0, 0, TAU);
      ctx.fill();
    }
    // the cave's cold breath rolling out of its mouth and along the floor either way, fading as it goes
    for (let k = 0; k < 6; k++) {
      const u = ((time + k * 0.85) % 5.1) / 5.1;
      const side = k % 2 ? 1 : -1;
      const bx = x + side * (10 + ease(u) * 96);
      const by = y - 10 - u * 14;
      const rx = 14 + u * 34;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(1, 0.42);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      const a = Math.sin(u * Math.PI) * (0.42 - 0.1 * night);
      g.addColorStop(0, rgba('#e4f8ff', a));
      g.addColorStop(0.6, rgba('#d0eefc', a * 0.5));
      g.addColorStop(1, rgba('#d0eefc', 0));
      ctx.fillStyle = g;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }
    // little lights of the cave's crystals drifting out of its mouth and up its rock, wandering, fading as they go
    for (let k = 0; k < 14; k++) {
      const per = 6 + (k % 4) * 0.9;
      const u = ((time + k * 0.79) % per) / per;
      const side = ((k * 5) % 3) - 1 - (k > 8 ? 1 : 0);
      const mx = x + side * 26 + Math.sin(u * 5 + k) * 14 + side * ease(u) * 120;
      const my = y - 30 - ease(u) * (150 + (k % 3) * 60);
      const a = Math.min(1, u * 6, (1 - u) * 3) * (0.75 + 0.25 * night);
      glow(ctx, mx, my, 11, '#b8f0ff', 0.45 * a);
      ctx.fillStyle = rgba('#f4fdff', 0.95 * a);
      ctx.beginPath();
      ctx.arc(mx, my, 2.2 + 0.5 * Math.sin(time * 3 + k), 0, TAU);
      ctx.fill();
    }
    // and off each crystal on the rock, now and then a light lifts off its tip and wanders up a little way
    for (const [i, [dx, dy, cs]] of CAVE_CRYSTALS.entries()) for (let q = 0; q < 2; q++) {
      const per = 3.6 + ((i * 3 + q) % 4) * 0.5;
      const u = ((time + i * 0.77 + q * per * 0.5) % per) / per;
      const mx = x + dx + 1.5 * cs + Math.sin(u * 4 + i + q * 2) * 8;
      const my = y + dy - 30 * cs - ease(u) * 64;
      const a = Math.min(1, u * 6, (1 - u) * 2.5);
      glow(ctx, mx, my, 9, '#b8f0ff', 0.4 * a);
      ctx.fillStyle = rgba('#f4fdff', 0.9 * a);
      ctx.beginPath();
      ctx.arc(mx, my, 1.8, 0, TAU);
      ctx.fill();
    }
    // light running up the crystals round the mouth, a sparkle off each tip when it gets there
    for (const [list, big] of [[CAVE_CRYSTALS, 1], [ARCH_CRYSTALS, 0]]) {
      for (let i = 0; i < list.length; i++) crystalGlint(ctx, x + list[i][0], y + list[i][1], list[i][2], time + i * 1.37 + big * 0.6, 3.4 + ((i * 7 + big * 3) % 5) * 0.45);
    }
  }
  // the cold mist lying along the bottom, thickest over the iced pond
  if (visY(cam, L.GY - 60, L.GY + 20)) for (const m of MIST) {
    if (!vis(cam, width, m.x - m.rx, m.x + m.rx)) continue;
    const x = m.x + Math.sin(time * m.sp + m.ph) * 26;
    const a = m.a * (0.75 + 0.25 * Math.sin(time * m.sp * 1.7 + m.ph * 2));
    ctx.save();
    ctx.translate(x, m.y);
    ctx.scale(1, m.ry / m.rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, m.rx);
    const c = mixHex('#f4fffa', '#c8d8f0', night);
    g.addColorStop(0, rgba(c, a));
    g.addColorStop(0.6, rgba(c, a * 0.5));
    g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-m.rx, -m.rx, m.rx * 2, m.rx * 2);
    ctx.restore();
  }
  // lamplight as night comes: the stall's lantern, the stone lanterns', the rows', the cave's (the hut's window glows
  // by night, and all the time once he's awake)
  const flick = (l) => 0.82 + 0.1 * Math.sin(time * 7.3 + l.x) + 0.08 * Math.sin(time * 11.7 + l.x * 1.7);
  for (const l of [...L.STALL_LAMPS, ...L.ROW_LAMPS]) glow(ctx, l.x, l.y, 44, '#ffd8a0', (0.08 + 0.42 * night) * flick(l));
  for (const l of L.TORO_LAMPS) glow(ctx, l.x, l.y, 40, '#ffd090', (0.04 + 0.46 * night) * flick(l));
  for (const l of L.HUT_LAMPS) glow(ctx, l.x, l.y, 46, '#ffd890', ((map.spAwake ? 0.4 : 0) + 0.45 * night) * flick(l));
  ctx.restore();
}

// A fall of tea: a ribbon of it from the lip it spills over (or the spout's tip, arcing out first) down to the pool or
// pond it lands in, its colour cooling from the one it leaves to the one it lands in. It's liquid: its edges ripple
// with waves running down them, a glossy streak and flecks of light race down it, it swells a little as it falls.
// A splash and rings where it lands; the hot ones steam as they fall.
const FALL_SP = 170;
function drawFall(ctx, f, time) {
  const from = f.from === 'hut' ? 'hot' : f.from;
  const to = f.to ?? from;
  const A = TEA[from];
  const B = TEA[to];
  const pour = f.kind === 'pour';
  const top = pour ? f.top - 7 : f.top + POOL.surf + 1;
  const land = f.bottom + (to === 'iced' ? 0 : POOL.surf);
  const len = land - top;
  const w0 = pour ? 10 : 22;
  const w1 = pour ? 12 : 20;
  // its middle: a pour arcs out east from the spout's tip before it drops straight
  const cx = (y) => (pour ? f.x + 7 * Math.sqrt(Math.min(1, Math.max(0, (y - top) / 34))) : f.x);
  const N = Math.max(8, Math.ceil(len / 7));
  // (its outline at a width `k` of its own: a soft see-through sheet at full width, a fuller core inside it)
  const bodyAt = (k) => {
    const Lp = [];
    const Rp = [];
    for (let i = 0; i <= N; i++) {
      const y = top + (len * i) / N;
      const u = i / N;
      const half = (lerp(w0, w1, u) / 2) * k * (pour && i < 2 ? 0.8 : 1);
      const wv = (Math.sin(y * 0.11 - time * 9.5 + f.x) * 1.1 + Math.sin(y * 0.043 - time * 5.1) * 0.9) * Math.min(1, u * 6);
      const x = cx(y);
      Lp.push([x - half + wv, y]);
      Rp.push([x + half + wv * 0.55 - Math.sin(y * 0.09 - time * 8 + 1) * 0.8 * Math.min(1, u * 6), y]);
    }
    const p = new Path2D();
    const pts = [...Lp, ...Rp.reverse()];
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    p.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    p.closePath();
    return p;
  };
  const body = bodyAt(1);
  const core = bodyAt(0.6);
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, land);
  g.addColorStop(0, rgba(mixHex(A[0], A[1], 0.4), 0.42));
  g.addColorStop(1, rgba(mixHex(B[0], B[1], 0.4), 0.36));
  ctx.fillStyle = g;
  ctx.fill(body);
  const gc = ctx.createLinearGradient(0, top, 0, land);
  gc.addColorStop(0, rgba(mixHex(A[0], A[1], 0.75), 0.6));
  gc.addColorStop(1, rgba(mixHex(B[0], B[1], 0.75), 0.52));
  ctx.fillStyle = gc;
  ctx.fill(core);
  ctx.clip(body);
  ctx.lineCap = 'round';
  // strands of it, lighter and darker, each wavering on its own as it streams down
  for (let k = 0; k < 3; k++) {
    const off = (k - 1) * 0.3;
    ctx.strokeStyle = k === 1 ? rgba(mixHex(A[0], '#ffffff', 0.4), 0.45) : rgba(mixHex(A[2], B[2], 0.5), 0.22);
    ctx.lineWidth = k === 1 ? 2.2 : 3;
    ctx.beginPath();
    for (let i = 0; i <= N; i += 2) {
      const y = top + (len * i) / N;
      const x = cx(y) + off * lerp(w0, w1, i / N) + Math.sin(y * 0.06 - time * 6 + k * 2) * 1.4 * Math.min(1, (i / N) * 6);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = rgba('#ffffff', 0.5);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= N; i += 2) {
    const y = top + (len * i) / N;
    const x = cx(y) + lerp(w0, w1, i / N) * 0.2 + Math.sin(y * 0.08 - time * 7) * 0.6;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  // long white streaks racing down it, each its own lane, length and speed (as falling water's are)
  const n = Math.max(5, Math.round(len / 15));
  for (let k = 0; k < n; k++) {
    const sp = FALL_SP * (0.85 + ((k * 37) % 10) / 30);
    const u = ((time * sp) / len + k / n + (k % 3) * 0.13) % 1;
    const y = top + u * len;
    const lane = (((k * 7) % 5) - 2) / 2;
    const x = cx(y) + lane * lerp(w0, w1, u) * 0.32;
    const l = 14 + ((k * 13) % 4) * 10;
    ctx.strokeStyle = rgba('#ffffff', 0.45 + ((k * 5) % 3) * 0.13);
    ctx.lineWidth = 1 + ((k * 3) % 2) * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(y * 0.05) * 0.6, y + l);
    ctx.stroke();
  }
  ctx.restore();
  // where a spill tips over the edge: a curl of white foam churning on the lip
  if (!pour) {
    const fy = f.top + POOL.lip;
    for (let k = 0; k < 4; k++) {
      const b = Math.sin(time * 7.1 + k * 1.9) * 1.2;
      ctx.fillStyle = rgba('#ffffff', 0.7 - k * 0.1);
      ctx.beginPath();
      ctx.ellipse(f.x + (k - 1.5) * w0 * 0.24, fy - 1 + (k % 2) * 1.5, w0 * 0.2 + b * 0.5, 3 + b * 0.4, 0, 0, TAU);
      ctx.fill();
    }
  }
  // the splash where it lands: a foam mound breathing, drops flung out either side, rings spreading
  const fc = to === 'iced' ? '#fbfff6' : mixHex(B[0], '#ffffff', 0.45);
  const lx = cx(land);
  for (let k = 0; k < 3; k++) {
    const b = Math.sin(time * 8.3 + k * 2.1 + f.x) * 1.3;
    ctx.fillStyle = rgba(fc, 0.85 - k * 0.15);
    ctx.beginPath();
    ctx.ellipse(lx + (k - 1) * w1 * 0.45, land - 1, w1 * 0.42 + b, 3.6 + b * 0.5 + (k === 1 ? 1.5 : 0), 0, Math.PI, TAU);
    ctx.fill();
  }
  for (let k = 0; k < 5; k++) {
    const per = 0.7 + k * 0.15;
    const u = ((time + k * 0.31) % per) / per;
    const side = k % 2 ? 1 : -1;
    const dx = side * (w1 * 0.5 + u * (9 + k * 3));
    const dy = -Math.sin(u * Math.PI) * (8 + k * 2);
    ctx.fillStyle = rgba(fc, 0.85 * (1 - u));
    ctx.beginPath();
    ctx.arc(lx + dx, land - 2 + dy, 1.4 + (k % 2) * 0.5, 0, TAU);
    ctx.fill();
  }
  for (let k = 0; k < 2; k++) {
    const u = (time / 1.6 + k / 2) % 1;
    ctx.strokeStyle = rgba(fc, 0.5 * (1 - u));
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(lx, land + 1, w1 * 0.7 + u * 30, 1.4 + u * 2.6, 0, 0, TAU);
    ctx.stroke();
  }
  // hot tea steams as it falls; the iced fall breathes cold mist at its foot
  if (from === 'hot') for (let k = 0; k < 3; k++) {
    const u = (time / 2.4 + k / 3) % 1;
    curl(ctx, f.x + (k - 1) * 9, top + len * (0.15 + 0.3 * k) - u * 30, 11, 0.34 * Math.sin(u * Math.PI), time + k * 2, 2.4);
  }
  if (to === 'iced') glow(ctx, lx, land - 6, 46, '#f6fffa', 0.3 + 0.06 * Math.sin(time * 0.8));
}

// A curl of steam rising straight up: a soft wavy stroke (the cute ♨ kind), `h` tall, with a soft haze round it.
function curl(ctx, x, y, h, a, t, lw = 3) {
  if (a <= 0.02) return;
  glow(ctx, x, y - h * 0.4, h * 0.9, '#ffffff', a * 0.35);
  ctx.strokeStyle = rgba('#ffffff', a);
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const sway = Math.sin(t * 1.7) * 2;
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 5 - sway, y - h * 0.3, x + 5 + sway, y - h * 0.6, x + sway * 0.4, y - h);
  ctx.stroke();
}
// The lift: three soft wavy columns of steam rising out of the hot pool to the summit and past it, puffs swelling as
// they climb, so you can see it's the way up.
function drawLift(ctx, s, time) {
  const { x, w, top, bottom } = s;
  const g = ctx.createLinearGradient(0, top - 40, 0, bottom);
  g.addColorStop(0, rgba('#ffffff', 0));
  g.addColorStop(0.3, rgba('#ffffff', 0.12));
  g.addColorStop(1, rgba('#ffffff', 0.22));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.45, bottom);
  ctx.quadraticCurveTo(x - w * 0.8, (top + bottom) / 2, x - w * 0.6, top - 40);
  ctx.lineTo(x + w * 0.6, top - 40);
  ctx.quadraticCurveTo(x + w * 0.8, (top + bottom) / 2, x + w * 0.45, bottom);
  ctx.closePath();
  ctx.fill();
  const span = bottom - top + 40;
  for (let k = 0; k < 9; k++) {
    const u = ((time * 0.32) + k / 9) % 1;
    const y = bottom - 6 - u * span;
    const lane = ((k % 3) - 1) * w * 0.32;
    const a = Math.sin(u * Math.PI) * 0.7;
    curl(ctx, x + lane, y, 26 + u * 14, a, time + k * 1.3, 4);
  }
  for (let k = 0; k < 6; k++) {
    const u = ((time * 0.22) + k / 6) % 1;
    glow(ctx, x + Math.sin(time * 0.8 + k * 2) * w * 0.3, bottom - u * span, 14 + u * 16, '#ffffff', 0.3 * Math.sin(u * Math.PI));
  }
}
// Light on a pool's tea: slow glints sliding along it; bubbles in the hot pool rising and popping.
function drawShimmer(ctx, p, time) {
  const y = p.y + POOL.surf + 2;
  const T = TEA[p.temp];
  ctx.lineCap = 'round';
  for (let x = p.b0 + 24; x < p.b1 - 24; x += 70) {
    const k = Math.sin(time * 0.9 + x * 0.05);
    const a = 0.35 + 0.35 * k;
    ctx.strokeStyle = rgba(T[0], a);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + k * 6, y);
    ctx.lineTo(x + k * 6 + 12, y);
    ctx.stroke();
  }
  if (p.temp === 'hot') for (let x = p.b0 + 30; x < p.b1 - 30; x += 57) {
    const per = 1.4 + ((x * 7) % 10) / 10;
    const u = ((time + x * 0.013) % per) / per;
    if (u < 0.75) {
      const r = 1 + u * 2.2;
      ctx.strokeStyle = rgba(T[0], 0.8);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y - r * 0.6, r, Math.PI, TAU);
      ctx.stroke();
    } else {
      const v = (u - 0.75) / 0.25;
      ctx.strokeStyle = rgba(T[0], 0.7 * (1 - v));
      ctx.beginPath();
      ctx.ellipse(x, y, 3 + v * 6, 1 + v, 0, 0, TAU);
      ctx.stroke();
    }
  }
}
// A Whisk Spider soaking in the hot pool up to its eyes, dozing, rings spreading round it (the Kettle Tanuki's
// place since 2026-12-14).
const SOAKER = { def: null, hp: 1, uid: 9450, x: 0, y: 0, dir: 1, heading: 1, state: 'idle', stagger: 0, flash: 0, phase: 0, habit: { kind: 'nap', until: Infinity } };
// (sunk so the Whisk Spider's eyes and leaf stay above the tea: it is far shorter than the tanuki was)
const SOAK = { dx: 70, sink: -6 };
function drawSoaker(ctx, cam, width, time) {
  const p = L.POOLS.find((q) => q.temp === 'hot');
  if (!p) return;
  const x = p.b0 + SOAK.dx;
  if (!vis(cam, width, x - 40, x + 40) || !visY(cam, p.y - 60, p.y + 10)) return;
  SOAKER.def ??= MOBS.kettletanuki;
  if (!SOAKER.def) return;
  SOAKER.hp = SOAKER.def.hp;
  SOAKER.x = x;
  SOAKER.y = p.y + SOAK.sink;
  const bob = Math.sin(time * 1.1) * 1.2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 60, p.y - 120, 120, 120 + POOL.surf + 1);
  ctx.clip();
  drawMonster(ctx, SOAKER, x, SOAKER.y + bob, time, time);
  ctx.restore();
  const y = p.y + POOL.surf + 1;
  for (let k = 0; k < 2; k++) {
    const u = ((time / 2.2) + k / 2) % 1;
    ctx.strokeStyle = rgba(TEA.hot[0], 0.6 * (1 - u));
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + u * 22, 1.5 + u * 2, 0, 0, TAU);
    ctx.stroke();
  }
}
// The hut's snores: a puff from under the lid and a "z" drifting up on each one, until he's awake. The tea pouring
// from its spout is a fall (drawFall).
function drawSnores(ctx, map, time, night) {
  const { x, y } = L.HUT;
  const lidY = y + HUT.lid;
  if (!map.spAwake) {
    const n = Math.floor(time / SNORE);
    const u = (time % SNORE) / SNORE;
    if (u > 0.5) {
      const v = (u - 0.5) / 0.5;
      for (const s of [-1, 1]) glow(ctx, x + s * (HUT.half * 0.62 + v * 18), lidY - 4 - v * 20, 10 + v * 14, '#ffffff', 0.5 * Math.sin(v * Math.PI));
    }
    // the z's: each snore lets one go; it drifts up and off to the east, swelling and fading
    for (let k = 0; k < 2; k++) {
      const age = ((time - (n - k) * SNORE) - 0.62 * SNORE) / (SNORE * 1.4);
      if (age < 0 || age > 1) continue;
      zee(ctx, x + 20 + age * 50 + Math.sin(age * 5) * 6, lidY - 50 - age * 70, 6 + age * 6, Math.min(1, age * 5) * (1 - age));
    }
  } else {
    for (let k = 0; k < 2; k++) {
      const u = ((time / 2.8) + k / 2) % 1;
      curl(ctx, x + (k ? 10 : -6), lidY - 46 - u * 40, 16, 0.4 * Math.sin(u * Math.PI), time + k, 3);
    }
  }
  void night;
}
// A soft rounded "z" (three strokes, round caps).
function zee(ctx, x, y, s, a) {
  if (a <= 0.02) return;
  ctx.strokeStyle = rgba('#ffffff', a);
  ctx.lineWidth = s * 0.28;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y - s * 0.5);
  ctx.quadraticCurveTo(x, y - s * 0.58, x + s * 0.5, y - s * 0.5);
  ctx.lineTo(x - s * 0.5, y + s * 0.5);
  ctx.quadraticCurveTo(x, y + s * 0.42, x + s * 0.5, y + s * 0.5);
  ctx.stroke();
}
// The straw's slurp: every so often the iced tea climbs its tube to the bend, bubbles crowd round its foot, then it
// drains back down with a little pop at its mouth.
const SLURP = 9;
function drawSlurp(ctx, time) {
  const { x, y } = L.STRAW;
  const u = (time % SLURP) / SLURP;
  const dur = 0.34;
  if (u < dur) {
    const v = u / dur;
    const fill = v < 0.5 ? ease(v / 0.5) : 1 - ease((v - 0.5) / 0.5);
    // the tea in the tube, up to `fill` of the way to the bend
    const pts = STRAW_TUBE.slice(0, 2);
    const yy = lerp(pts[0][1], pts[1][1], fill);
    ctx.strokeStyle = rgba(TEA.iced[2], 0.7);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, L.POND.y);
    ctx.lineTo(x, Math.min(L.POND.y, y + yy));
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const b = (v * 3 + k / 5) % 1;
      ctx.strokeStyle = rgba('#ffffff', 0.75 * (1 - b));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + ((k % 3) - 1) * 8, L.POND.bed - 4 - b * (L.POND.bed - L.POND.y - 4), 1.6 + b, 0, TAU);
      ctx.stroke();
    }
  } else if (u < dur + 0.05) {
    const v = (u - dur) / 0.05;
    const [mx, my] = STRAW_TUBE[STRAW_TUBE.length - 1];
    ctx.strokeStyle = rgba('#ffffff', 0.8 * (1 - v));
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + mx - 4, y + my, 3 + v * 7, 0, TAU);
    ctx.stroke();
  }
}

// A soft four-point twinkle (curved, never spiky).
// A crystal (painted at x, y, size s; pieces.js crystal) catching the light: a glow breathing in it, a bright streak
// running up its tallest point every `per` seconds, a sparkle off the tip when it arrives.
function crystalGlint(ctx, x, y, s, t, per) {
  const tip = [x + 1.5 * s, y - 30 * s];
  glow(ctx, x + 0.6 * s, y - 14 * s, 20 * s, '#bff4ff', 0.12 + 0.08 * Math.sin(t * 1.3));
  const c = (t % per) / per;
  const run = 0.16;
  if (c < run) {
    const u = ease(c / run);
    const u0 = Math.max(0, u - 0.3);
    ctx.strokeStyle = rgba('#ffffff', 0.85 * Math.sin((c / run) * Math.PI));
    ctx.lineWidth = 2.2 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lerp(x, tip[0], u0), lerp(y - 4 * s, tip[1], u0));
    ctx.lineTo(lerp(x, tip[0], u), lerp(y - 4 * s, tip[1], u));
    ctx.stroke();
  } else if (c < run + 0.12) {
    const v = (c - run) / 0.12;
    twinkle(ctx, tip[0], tip[1], (3 + 2 * s) * Math.sin(v * Math.PI), 1);
  }
}
function twinkle(ctx, x, y, r, a) {
  if (a <= 0.01 || r <= 0.2) return;
  ctx.fillStyle = rgba('#fffef0', a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.fill();
}

// ---------- in front of the walkers ----------
// The tea round the feet of whoever wades in a pool, the iced pond's water over its bed and whoever stands in it,
// rings round the waders.
export function drawTeaFront(ctx, map, cam, width, height, time) {
  if (!isTea(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const p of L.POOLS) {
    if (!vis(cam, width, p.b0, p.b1) || !visY(cam, p.y - 20, p.y + 10)) continue;
    const T = TEA[p.temp];
    const y0 = p.y + POOL.surf;
    const y1 = p.y + POOL.lip + 2;
    // (clear above the waders' feet, deep below them, so they stand in it)
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, rgba(T[1], 0.22));
    g.addColorStop(0.7, rgba(T[1], 0.36));
    g.addColorStop(1, rgba(T[1], 0.12));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(p.b0, y0, p.b1 - p.b0, y1 - y0, 4);
    ctx.fill();
    // its surface, rippling
    ctx.strokeStyle = rgba('#ffffff', 0.7);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    const xa = Math.max(p.b0 + 4, cam.x - 10);
    const xb = Math.min(p.b1 - 4, cam.x + width + 10);
    for (let x = xa; x <= xb; x += 6) {
      const yy = y0 + 0.8 + Math.sin(x * 0.07 - time * 1.8) * 0.7 + Math.sin(x * 0.023 + time * 1.1) * 0.5;
      if (x === xa) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  const P0 = L.POND;
  if (P0 && vis(cam, width, P0.x0, P0.x1) && visY(cam, P0.y - 20, P0.bed + 10)) {
    ctx.save();
    ctx.globalAlpha = 0.78;
    at(ctx, pondPiece(P0.x1 - P0.x0, P0.bed - P0.y, 26, 26), P0.x0, P0.y);
    ctx.restore();
    // a faint cold haze hugging the water
    const hz = ctx.createLinearGradient(0, P0.y - 10, 0, P0.y + 4);
    hz.addColorStop(0, rgba('#f4fffa', 0));
    hz.addColorStop(1, rgba('#f4fffa', 0.22 + 0.05 * Math.sin(time * 0.7)));
    ctx.fillStyle = hz;
    ctx.fillRect(P0.x0, P0.y - 10, P0.x1 - P0.x0, 14);
    // rings round the ice cubes and the lemon
    for (const c of L.ICE) ring(ctx, c.x, P0.y + 1, c.w * 0.55, time + c.x * 0.01, TEA.iced[0]);
    for (const lm of L.LEMONS) ring(ctx, lm.x + (lm.drift ? driftOffset(lm, map.clock ?? time) : 0) + lm.w / 2, P0.y + 1, lm.w * 0.55, time + 0.7, TEA.iced[0]);
  }
  // rings round whoever wades
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  for (const m of movers) {
    const p = poolAt(m.x, m.y);
    if (p) ring(ctx, m.x, p.y + POOL.surf + 1, 12, time + m.x * 0.03, TEA[p.temp][0]);
    else if (P0 && m.x > P0.x0 && m.x < P0.x1 && m.y > P0.y + 6) ring(ctx, m.x, P0.y + 1, 14, time + m.x * 0.03, TEA.iced[0]);
  }
  ctx.restore();
}
function ring(ctx, x, y, r, t, c) {
  for (let k = 0; k < 2; k++) {
    const u = ((t / 1.8) + k / 2) % 1;
    ctx.strokeStyle = rgba(c, 0.55 * (1 - u));
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y, r + u * 16, 1.4 + u * 2.4, 0, 0, TAU);
    ctx.stroke();
  }
}
