// The Fox Shrine Path (remade from scratch 2026-12-07 from the player's pick "A, Round and Round";
// studio/concept/fox-shrine-path-concepts.png, docs/remakes/fox-shrine-path.md; data/maps.js shrine,
// `painted: 'shrinepath'`). The sacred hill past the Twilight Ruins at dusk, climbing in switchbacks: rows of red gate
// tunnels along its face, steep shrine stairs at alternating ends, the forgotten Fox Shrine on its summit. The foxes
// bent the path into circles, and a lost pilgrim has been walking round the hill for a week: his camps get more
// moved-in the higher you go (day 1 a tidy bedroll; day 3 a campfire and socks on a line; day 7 a hut with a pumpkin
// patch and a doormat), his chalk arrow loops back on itself, and a Nekomata at the great gate wears his hat.
//   drawShrineBack    the far view (back.js; scenery.js)
//   drawShrineGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the hill's banks and
//                     kerbs, its foot, the stairs, the gate tunnels, the great gate, the camps, the shrine, the props
//   drawShrineStreet  (town.js drawStreet, every frame): where you and the monsters are, and the story's state
//   drawShrineLife    over it all (scenery.js drawCritters): the foxfire, the campfire, steam and smoke, lamplight
// Everything still is painted once (bossart/kit.js pieces); only flames, light, cloth and the moving parts are drawn
// each frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { layoutOf, floorsOf, ROWS, SHRINE, TUNNEL, GREAT, HALF } from './layout.js';
import {
  facePiece, earthPiece, stairPiece, tunnelGatePiece, tunnelShadePiece, greatGatePiece, gateLanternPiece, shidePiece, ropePiece,
  camp1Piece, CAMP1, camp3Piece, CAMP3, sockPiece, towelPiece, hutPiece, HUT, scarecrowPiece, sleevePiece, shrinePiece, HALL,
  charmPiece, bellsPiece, toroPiece, foxStatuePiece, FOX, bibPiece, mapleTrunkPiece, mapleCrownPiece, MAPLE_H, chalkPiece,
  pathDoorPiece, roadDoorPiece, polePiece, POLE, MOSS, MAPLE,
} from './pieces.js';
import { drawShrineFar } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let FACES = [];
let TUFTS = [];
let LEAVES = [];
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
// the longest stretch one bank piece covers
const SEG = 640;

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  // the hill's banks, back to front (the summit's first, the first row's last), each row cut into stretches; the
  // summit's east reach, where no rows stand in front of it, is its great wall down to the hill's foot
  FACES = [];
  const rows = ROWS.map((k) => L[k.toUpperCase()]).filter(Boolean);
  const rowsEnd = Math.max(...rows.map((r) => r.x1));
  const tiers = [L.SUMMIT, ...[...rows].reverse()].filter(Boolean);
  for (const t of tiers) {
    const below = [...rows].filter((r) => r.top > t.top).sort((a, b) => a.top - b.top)[0];
    const cuts = [t.x0];
    const split = t === L.SUMMIT && rowsEnd > t.x0 && rowsEnd < t.x1 ? rowsEnd : null;
    for (const [a, b] of split ? [[t.x0, split], [split, t.x1]] : [[t.x0, t.x1]]) {
      const n = Math.ceil((b - a) / SEG);
      for (let i = 1; i <= n; i++) cuts.push(Math.round(a + ((b - a) * i) / n));
    }
    for (let i = 0; i < cuts.length - 1; i++) {
      const x0 = cuts[i];
      const x1 = cuts[i + 1];
      const wall = split != null && x0 >= split;
      const band = wall ? L.GY - t.top : (below ? below.top : L.GY) - t.top;
      // what stands on the floor at its foot (only low ferns and grass grow behind those)
      const foot = t.top + band;
      const busy = [];
      for (const tn of L.TUNNELS) if (tn.y === foot) busy.push([tn.x0 - 10, tn.x1 + 30]);
      for (const [sx, , sb] of L.STAIRS) if (sb === foot) busy.push([sx - 40, sx + 40]);
      for (const [p, half] of [[L.CAMP1, HALF.camp1], [L.CAMP3, HALF.camp3], [L.CAMP7, HALF.camp7], [L.GREATGATE, HALF.greatgate]]) if (p && p.y === foot) busy.push([p.x - half - 10, p.x + half + 10]);
      for (const d of L.DOORS) if (d.y === foot) busy.push([d.x - 70, d.x + 70]);
      for (const p of [...L.MAPLES, ...L.CHERRIES, ...L.PLUMS, ...L.BOUGHS, ...L.LILIES, ...L.BOULDERS]) if (p.y === foot) busy.push([p.x - 50, p.x + 50]);
      if (L.CHALK && L.CHALK.y === foot) busy.push([L.CHALK.x - 20, L.CHALK.x + 150]);
      if (L.FOXFIRE) busy.push([L.FOXFIRE.x - 40, L.FOXFIRE.x + 40]);
      const low = busy.filter(([a, b]) => b > x0 && a < x1).map(([a, b]) => [a - x0, b - x0]);
      FACES.push({ x0, x1, top: t.top, band, wall, west: i === 0, east: x1 === t.x1 && t !== L.SUMMIT, seed: Math.round(x0 / 10 + t.top), ox: x0, low });
    }
  }
  const r = rng(91);
  // grass tufts along the rows and the summit (they part for whoever passes)
  TUFTS = [];
  const busy = (x, y) => L.DOORS.some((d) => d.y === y && Math.abs(d.x - x) < 60) || L.STAIRS.some(([sx, t, b]) => (b === y || t === y) && Math.abs(sx - x) < 30);
  for (const [a, b, y] of floorsOf(L)) for (let x = a + 14; x < b - 14; x += 40 + r() * 60) if (!busy(x, y)) TUFTS.push({ x, y, h: 6 + r() * 7, red: r() < 0.25 });
  // maple leaves drifting down over the hill (a few at a time)
  LEAVES = [];
  for (let i = 0; i < 26; i++) LEAVES.push({ x: r() * L.WIDTH, y0: 300 + r() * 700, sp: 14 + r() * 10, sw: 18 + r() * 22, ph: r() * TAU, s: 3 + r() * 2, c: r() < 0.5 ? MAPLE[2] : MAPLE[3] });
}

// How near you are to each place (0 far .. 1 at it), eased.
function nearness(map, time) {
  const st = (map.spNear ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.spYou;
  const want = (id, x, y, rx = 110) => {
    const w = you && Math.abs(you.x - x) < rx && Math.abs(you.y - y) < 90 ? 1 : 0;
    const k = st.k[id] ?? 0;
    st.k[id] = k + (w - k) * (1 - Math.exp(-dt * 3));
  };
  for (const d of L.DOORS) want(d.id, d.x, d.y, 130);
  return st.k;
}

export function drawShrineGround(ctx, map, cam, width, time) {
  if (!isShrine(map)) return;
  use(map);
  const night = nightOf(map);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // ---- the hill: its banks back to front, its foot ----
  for (const f of FACES) if (vis(cam, width, f.x0 - 40, f.x1 + 40)) at(ctx, facePiece(f.x1 - f.x0, f.band, f.seed, f), f.x0, f.top);
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, earthPiece(x0, x1, bottom, L.GY));
  // ---- the gate tunnels along the rows ----
  for (const t of L.TUNNELS) {
    if (!vis(cam, width, t.x0 - 20, t.x1 + 30)) continue;
    at(ctx, tunnelShadePiece(t.x1 - t.x0), t.x0, t.y);
    let i = 0;
    for (let x = t.x0; x <= t.x1; x += TUNNEL.gap, i++) plant(ctx, tunnelGatePiece(Math.round(x / TUNNEL.gap) + i * 7), x, t.y, 0, 3);
  }
  // ---- the stairs ----
  for (const [x, t, b] of L.STAIRS) if (vis(cam, width, x - 40, x + 40)) plant(ctx, stairPiece(b - t), x, t, 0, b - t + PLANT);
  // ---- the doors ----
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 180, d.x + 180)) continue;
    if (d.kind === 'path') plant(ctx, pathDoorPiece(), d.x, d.y);
    if (d.kind === 'road') plant(ctx, roadDoorPiece(), d.x, d.y);
  }
  for (const l of L.ROAD_LAMPS) {
    if (!vis(cam, width, l.x - 40, l.x + 40)) continue;
    const fy = floorUnder(l.x - 14, l.y);
    shade(ctx, l.x - 14, fy + 1, 10, 0.18);
    plant(ctx, polePiece(), l.x - 14, fy);
    at(ctx, gateLanternPiece(), l.x, fy - POLE + 2, Math.sin(time * 1.2 + l.x) * 0.07);
  }
  // ---- the great gate ----
  if (L.GREATGATE && vis(cam, width, L.GREATGATE.x - 140, L.GREATGATE.x + 140)) drawGreatGate(ctx, L.GREATGATE.x, L.GREATGATE.y, time);
  // ---- the pilgrim's camps ----
  if (L.CAMP1 && vis(cam, width, L.CAMP1.x - 90, L.CAMP1.x + 90)) {
    shade(ctx, L.CAMP1.x - 20, L.CAMP1.y + 1, 50, 0.2);
    plant(ctx, camp1Piece(), L.CAMP1.x, L.CAMP1.y);
  }
  if (L.CAMP3 && vis(cam, width, L.CAMP3.x - 110, L.CAMP3.x + 110)) drawCamp3(ctx, L.CAMP3.x, L.CAMP3.y, time);
  if (L.CAMP7 && vis(cam, width, L.CAMP7.x - 160, L.CAMP7.x + 160)) drawHut(ctx, L.CAMP7.x, L.CAMP7.y, time);
  // ---- the Fox Shrine ----
  if (L.SHRINE && vis(cam, width, L.SHRINE.x - SHRINE.guard - 60, L.SHRINE.x + SHRINE.guard + 60)) drawShrine(ctx, map, time);
  // ---- the maples ----
  for (const [i, m] of L.MAPLES.entries()) {
    if (!vis(cam, width, m.x - 120 * m.s, m.x + 120 * m.s)) continue;
    shade(ctx, m.x, m.y + 1, 30 * m.s, 0.2);
    plant(ctx, mapleTrunkPiece(m.s), m.x, m.y);
    at(ctx, mapleCrownPiece(m.s, i + 1), m.x, m.y + MAPLE_H.crown * m.s, Math.sin(time * 0.5 + i * 1.7) * 0.012);
  }
  // ---- his chalk arrow ----
  if (L.CHALK && vis(cam, width, L.CHALK.x - 90, L.CHALK.x + 130)) at(ctx, chalkPiece(), L.CHALK.x, L.CHALK.y);
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
  void night;
}
// The floor right under (x, y): the nearest floor top at or below y.
function floorUnder(x, y) {
  let best = L.GY;
  for (const [a, b, fy] of floorsOf(L)) if (x >= a && x <= b && fy >= y && fy < best) best = fy;
  return best;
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
// Day 3: the fire ring, the pot, the sock line with his socks and towel swaying.
function drawCamp3(ctx, x, y, time) {
  shade(ctx, x, y + 1, 80, 0.2);
  plant(ctx, camp3Piece(), x, y);
  const [a, b] = CAMP3.poles;
  const hang = [[0.2, 'sock', '#8ab4e8', 0], [0.4, 'sock', '#8ab4e8', 1], [0.58, 'towel'], [0.8, 'sock', '#f4a0b8', 0]];
  for (const [i, [u, kind, c, k]] of hang.entries()) {
    const hx = x + lerp(a, b, u);
    const hy = y + CAMP3.line + Math.sin(u * Math.PI) * 7;
    const sw = Math.sin(time * 1.6 + i * 1.3) * 0.1 + Math.sin(time * 2.9 + i) * 0.04;
    at(ctx, kind === 'towel' ? towelPiece() : sockPiece(c, k), hx, hy, sw);
  }
}
// Day 7: the hut, its scarecrow's sleeves flapping.
function drawHut(ctx, x, y, time) {
  shade(ctx, x + HUT.x, y + 1, 80, 0.22);
  plant(ctx, hutPiece(), x, y);
  const sx = x + HUT.scare;
  at(ctx, scarecrowPiece(), sx, y - 86);
  for (const s of [-1, 1]) at(ctx, sleevePiece(s), sx + s * 10, y - 70, s * (Math.sin(time * 2.1 + s) * 0.14 + 0.05));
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
// Grass tufts along the floors: they part for whoever passes and spring back.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 0.8 + t.x * 0.05) * 0.04;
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
// Nekomata's bells hang on its rope (Elowen's "foxfire" errand done), whether the sanctum is open (story 4.3 begun).
export function shrineState(map, hero = {}) {
  map.spYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.spLit = Boolean(hero.shrineLit);
  map.spBells = Boolean(hero.bellsHung);
  map.spOpen = Boolean(hero.sanctumOpen);
}

// ---------- the far view ----------
export function drawShrineBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isShrine(map)) return;
  use(map);
  drawShrineFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
export function drawShrineLife(ctx, map, cam, width, height, time) {
  if (!isShrine(map)) return;
  use(map);
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the foxes' foxfire: a column of soft blue-white fox flames spiralling up the hill to the summit's edge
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
  // the campfire: its flames, its glow, a soft curl of smoke; the teacup's steam; the hut's chimney smoke
  if (L.CAMP3 && vis(cam, width, L.CAMP3.x - 120, L.CAMP3.x + 120)) {
    const fx = L.CAMP3.x + CAMP3.fire;
    const fy = L.CAMP3.y - 6;
    glow(ctx, fx, fy - 10, 60, '#ffc890', 0.3 + 0.25 * night);
    for (const [dx, s] of [[-6, 1], [5, 0.8], [0, 1.25]]) fire(ctx, fx + dx, fy, s, time + dx);
    steam(ctx, fx, fy - 50, time, 0.18, 3);
  }
  if (L.CAMP1 && vis(cam, width, L.CAMP1.x - 60, L.CAMP1.x + 60)) steam(ctx, L.CAMP1.x + CAMP1.cup[0], L.CAMP1.y + CAMP1.cup[1] - 2, time, 0.35, 1);
  if (L.CAMP7 && vis(cam, width, L.CAMP7.x - 150, L.CAMP7.x + 150)) {
    steam(ctx, L.CAMP7.x + HUT.pipe[0], L.CAMP7.y - HUT.roof - 14, time, 0.3, 2.4);
    for (const l of L.HUT_LAMPS) glow(ctx, l.x, l.y, 26 + night * 30, '#ffd8a0', 0.25 + 0.5 * night);
  }
  // lamplight as dusk turns to night: the gate's lanterns, the road's lanterns, the shrine's (once relit)
  for (const l of L.GATE_LAMPS) glow(ctx, l.x, l.y, 46, '#ffc890', 0.12 + 0.4 * night);
  for (const l of L.ROAD_LAMPS) glow(ctx, l.x, l.y, 46, '#ffd8a0', 0.12 + 0.4 * night);
  if (map.spLit) for (const l of L.SHRINE_LAMPS) glow(ctx, l.x, l.y, 54, '#ffd8a0', 0.25 + 0.45 * night);
  // maple leaves drifting down
  for (const lf of LEAVES) {
    const span = 900;
    const yy = lf.y0 + ((time * lf.sp + lf.ph * 100) % span);
    const xx = lf.x + Math.sin(time * 0.7 + lf.ph) * lf.sw + ((time * 6) % 200);
    if (!vis(cam, width, xx - 10, xx + 10)) continue;
    const a = Math.min(1, Math.sin(((yy - lf.y0) / span) * Math.PI) * 2);
    leafAt(ctx, xx, yy, lf.s, time * 1.6 + lf.ph, lf.c, a * 0.9);
  }
  ctx.restore();
}
// A fox flame: a soft teardrop of blue-white fire with a curled tip, breathing.
function foxflame(ctx, x, y, s, a, t) {
  if (a <= 0.02) return;
  glow(ctx, x, y, 14 * s, '#d8ecff', 0.35 * a);
  const lean = Math.sin(t * 3) * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.quadraticCurveTo(-6, 1, -2, -6);
  ctx.quadraticCurveTo(lean, -10, lean + 3, -13);
  ctx.quadraticCurveTo(6, -4, 0, 5);
  ctx.fillStyle = rgba('#bcd8ff', 0.85 * a);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.quadraticCurveTo(-3, 0, lean * 0.5, -6);
  ctx.quadraticCurveTo(3, -1, 0, 3);
  ctx.fillStyle = rgba('#ffffff', a);
  ctx.fill();
  ctx.restore();
}
// A campfire flame: a warm teardrop, licking up and breathing.
function fire(ctx, x, y, s, t) {
  const fl = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 13.7) * 0.05;
  const lean = Math.sin(t * 3.1) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s * fl);
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-7, -8, lean * 0.4 - 1, -14);
  ctx.quadraticCurveTo(lean, -20, lean * 1.2, -22);
  ctx.quadraticCurveTo(8 + lean * 0.3, -9, 6, 0);
  ctx.closePath();
  ctx.fillStyle = rgba('#ffa860', 0.95);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.quadraticCurveTo(-3.5, -6, lean * 0.5, -12);
  ctx.quadraticCurveTo(4, -5, 3, 0);
  ctx.closePath();
  ctx.fillStyle = rgba('#fff2c0', 0.95);
  ctx.fill();
  ctx.restore();
}
// Soft curls of steam or smoke rising from (x, y), `n`... `s` their size.
function steam(ctx, x, y, time, a, s) {
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.25 + k / 3) % 1;
    const yy = y - u * 30 * s;
    const xx = x + Math.sin(time * 1.3 + k * 2 + u * 4) * 4 * s;
    const r = (4 + u * 8) * s * 0.5 + 2;
    glow(ctx, xx, yy, r * 2, '#fffaf4', a * Math.sin(u * Math.PI));
  }
}
// A small falling maple leaf at (x, y), tumbling.
function leafAt(ctx, x, y, s, spin, c, a) {
  if (a <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.scale(1, 0.55 + 0.45 * Math.cos(spin * 0.7));
  ctx.fillStyle = rgba(c, a);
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
  ctx.fill();
  ctx.restore();
}
