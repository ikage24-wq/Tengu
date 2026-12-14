// Twilight Ruins (remade from scratch 2026-12-06 from the player's pick "A, Nobody Told Them";
// studio/concept/twilight-ruins-concepts.png, docs/remakes/twilight-ruins.md; data/maps.js ruins,
// `painted: 'twilightruins'`). The old Moon Guard's fortress round the Moon Temple, at dusk. The war ended twenty years
// ago and nobody told the Pangolin Sentries, so the ruin is still held with total seriousness: the HALT! sign at the
// gate (password: please), a bugler on the watchtower with his teacup, sandbags at the guard post, the sentry board in
// the barracks (DAYS WITHOUT INCIDENT: 7,300), and the surrender letter that never came, stuck in a Gargoyle Kids' nest
// on the temple's eaves.
//   drawRuinsBack    the far view (back.js; scenery.js)
//   drawRuinsGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the walls, the watchtower,
//                    the crypt, the courtyard's slab, the Moon Temple, the ladders and ropes, the doors, the props
//   drawRuinsStreet  (town.js drawStreet, every frame): where you and the monsters are, and the story's state
//   drawRuinsLife    over it all (scenery.js drawCritters): the wisp-light, the flames, the lamplight at dusk, dust
// Everything still is painted once (bossart/kit.js pieces); only flames, light, cloth and the moving parts are drawn
// each frame. Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { layoutOf, floorsOf, WALLS, TEMPLE } from './layout.js';
import {
  wallPiece, watchtowerPiece, cryptPiece, yardPiece, ladderPiece, ropePiece, templeLines, stepsPiece, cellaPiece, columnPiece,
  lintelPiece, LINTEL_H, roofPiece, nestPiece, censerPiece, haltPiece, sandbagsPiece, capeCandlePiece, bunkPiece, blanketPiece,
  helmetPiece, boardPiece, mailboxPiece, mailFlagPiece, MAILBOX, gatePiece, gateLeafPiece, GATE, toriiPiece, TORII, tunnelPiece, crookPiece, CROOK, lanternPiece,
  hangLampPiece, paperLanternPiece, mintPiece, lilyPiece, CLOTH, BRONZE, RED, MOSS, STONE, RIM,
} from './pieces.js';
import { drawRuinsFar } from './back.js';
import { dateOf } from '../../world/calendar.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let TUFTS = [];
let BANNERS = [];
let GAPS = {};
const isRuins = (map) => map?.look?.painted === 'twilightruins';
const ease = (u) => u * u * (3 - 2 * u);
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
  g.addColorStop(0, `rgba(60,46,110,${a})`);
  g.addColorStop(0.55, `rgba(60,46,110,${a * 0.6})`);
  g.addColorStop(1, 'rgba(60,46,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
// the walls' own seeds (each wall its own courses, slits and ivy)
const SEED = { gatehouse: 3, rampart: 5, post: 7, eastwall: 11, tower: 13 };
// how far past the crypt's ceiling a wall runs down (its foot under the crypt's cut)
const WALL_FOOT = 20;

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  const r = rng(83);
  // moss and grass tufts along the open floors (the crypt's floor is indoors: none): they part for whoever passes
  TUFTS = [];
  const busy = (x, y) => L.DOORS.some((d) => d.y === y && Math.abs(d.x - x) < 60) || L.ROPES.some(([rx, t, b]) => (b === y || t === y) && Math.abs(rx - x) < 18);
  for (const [a, b, y] of floorsOf(L)) {
    if (y === L.GY) continue;
    for (let x = a + 14; x < b - 14; x += 34 + r() * 46) if (!busy(x, y)) TUFTS.push({ x, y, h: 6 + r() * 7, moss: r() < 0.45 });
  }
  // where each wall's walk has no merlons: where a ladder or rope comes up onto it or goes down from it, and where the
  // watchtower stands on the rampart
  GAPS = {};
  for (const k of WALLS) {
    const w = L[k.toUpperCase()];
    if (!w) continue;
    const g = L.ROPES.filter(([x, t, b]) => (t === w.top || b === w.top) && x > w.x0 - 30 && x < w.x1 + 30).map(([x]) => [Math.round(x - w.x0 - 26), Math.round(x - w.x0 + 26)]);
    if (k === 'rampart' && L.WATCH) g.push([L.WATCH.x0 - w.x0 - 8, L.WATCH.x1 - w.x0 + 8]);
    GAPS[k] = g;
  }
  // the Moon Guard's banners hung from the wall walks: one on the gatehouse, one down the last tower, one on the east wall
  BANNERS = [];
  for (const [k, u, len] of [['GATEHOUSE', 0.62, 150], ['EASTWALL', 0.3, 120], ['TOWER', 0.22, 170]]) {
    const w = L[k];
    if (w) BANNERS.push({ x: Math.round(lerp(w.x0, w.x1, u)), y: w.top + 12, len, seed: BANNERS.length });
  }
}

// How near you are to each place (0 far .. 1 at it), eased: the gate creaks open a crack, the sentry board, the bunks.
function nearness(map, time) {
  const st = (map.trNear ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.trYou;
  const want = (id, x, y, rx = 110) => {
    const w = you && Math.abs(you.x - x) < rx && Math.abs(you.y - y) < 90 ? 1 : 0;
    const k = st.k[id] ?? 0;
    st.k[id] = k + (w - k) * (1 - Math.exp(-dt * 3));
  };
  for (const d of L.DOORS) want(d.id, d.x, d.y, 130);
  if (L.MAILBOX) want('mail', L.MAILBOX.x, L.MAILBOX.y, 120);
  return st.k;
}

export function drawRuinsGround(ctx, map, cam, width, time) {
  if (!isRuins(map)) return;
  use(map);
  const near = nearness(map, time);
  const night = nightOf(map);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // ---- the walls stepping down east, the watchtower on the rampart ----
  for (const k of WALLS) {
    const w = L[k.toUpperCase()];
    if (!w || !vis(cam, width, w.x0 - 40, w.x1 + 40)) continue;
    at(ctx, wallPiece(k, w.x1 - w.x0, L.CRYPT - w.top + WALL_FOOT, SEED[k], GAPS[k] ?? []), w.x0, w.top);
    if (k === 'rampart' && L.WATCH && vis(cam, width, L.WATCH.x0 - 30, L.WATCH.x1 + 30)) {
      const h = w.top - L.WATCH.top;
      plant(ctx, watchtowerPiece(L.WATCH.x1 - L.WATCH.x0, h), L.WATCH.x0, L.WATCH.top, 0, h + PLANT);
    }
  }
  // ---- the courtyard: its slab over the crypt ----
  if (L.YARD && vis(cam, width, L.YARD.x0, L.YARD.x1)) {
    const rings = L.ROPES.filter(([x, t]) => t === L.YARD.top && x >= L.YARD.x0 && x <= L.YARD.x1).map(([x]) => x - L.YARD.x0);
    at(ctx, yardPiece(L.YARD.x1 - L.YARD.x0, L.CRYPT - L.YARD.top + WALL_FOOT, rings), L.YARD.x0, L.YARD.top);
  }
  // ---- the crypt under it all ----
  const zones = [[0, L.YARD ? L.YARD.x0 : 0, 'barracks'], [L.YARD ? L.YARD.x0 : 0, L.YARD ? L.YARD.x1 : 0, 'hall'], [L.YARD ? L.YARD.x1 : 0, L.WIDTH, 'passage']];
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, cryptPiece(x0, x1, L.CRYPT, L.GY, bottom, zones.filter(([a, b]) => b > x0 - 10 && a < x1 + 10)));
  // ---- the Moon Temple ----
  if (L.TEMPLE && vis(cam, width, L.TEMPLE.x - TEMPLE.eaves - 40, L.TEMPLE.x + TEMPLE.eaves + 40)) drawTemple(ctx, map, time, night);
  // ---- the crypt's furniture: the bunks, the sentry board, the barracks lamp ----
  for (const [i, b] of L.BUNKS.entries()) {
    if (!vis(cam, width, b.x - 80, b.x + 80)) continue;
    shade(ctx, b.x, b.y + 1, 70, 0.2);
    plant(ctx, bunkPiece(), b.x, b.y);
    // the sleeper-bump breathes under the lower blanket; the helmet on the post swings a little
    const br = Math.sin(time * 1.3 + i * 2.1);
    ctx.save();
    ctx.translate(b.x - 6, b.y - 22);
    ctx.scale(1, 1 + br * 0.05);
    both(ctx, blanketPiece());
    ctx.restore();
    at(ctx, helmetPiece(), b.x - 58, b.y - 84, Math.sin(time * 0.9 + i) * 0.06);
  }
  if (L.BOARD && vis(cam, width, L.BOARD.x - 80, L.BOARD.x + 80)) {
    shade(ctx, L.BOARD.x, L.BOARD.y + 1, 60, 0.18);
    plant(ctx, boardPiece(daysOf(map)), L.BOARD.x, L.BOARD.y);
  }
  // the sentries' letterbox in the east passage: its flag perks up hopefully as you come near, then droops again
  if (L.MAILBOX && vis(cam, width, L.MAILBOX.x - 50, L.MAILBOX.x + 50)) {
    const { x, y } = L.MAILBOX;
    shade(ctx, x, y + 1, 26, 0.2);
    plant(ctx, mailboxPiece(), x, y);
    const k = ease(near.mail ?? 0);
    at(ctx, mailFlagPiece(), x + MAILBOX.flag[0], y + MAILBOX.flag[1], 1.45 * (1 - k) + Math.sin(time * 7) * 0.07 * k + Math.sin(time * 1.1) * 0.02);
  }
  for (const l of L.BARRACKS_LAMPS) if (vis(cam, width, l.x - 30, l.x + 30)) at(ctx, hangLampPiece(Math.max(20, Math.round(l.y - L.CRYPT - 12))), l.x, L.CRYPT, Math.sin(time * 0.6) * 0.015);
  // ---- climbing: the sentries' ladders, the ropes (each runs on into its floor and is cut at the floor line) ----
  for (const [x, t, b, ladder] of L.ROPES) {
    if (!vis(cam, width, x - 20, x + 20)) continue;
    if (ladder) plant(ctx, ladderPiece(b - t), x, t, 0, b - t + PLANT);
    else plant(ctx, ropePiece(b - t), x, t, Math.sin(time * 0.7 + x) * 0.004, b - t + PLANT);
  }
  // ---- the doors ----
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 160, d.x + 160)) continue;
    if (d.kind === 'gate') {
      plant(ctx, gatePiece(), d.x, d.y);
      // its leaves: the west one shut, the east one open a crack (wider as you come near, with a creak of a wobble)
      const k = ease(near[d.id] ?? 0);
      plant(ctx, gateLeafPiece(-1), d.x, d.y);
      ctx.save();
      ctx.translate(d.x + GATE.arch - 2, d.y);
      ctx.scale(1 - 0.18 - k * 0.32 + Math.sin(time * 2.2) * 0.01 * k, 1);
      ctx.translate(-(GATE.arch - 2), 0);
      drawPieceRows(ctx, gateLeafPiece(1), 'line', 0, -1e5, PLANT);
      drawPieceRows(ctx, gateLeafPiece(1), 'fill', 0, -1e5, PLANT);
      ctx.restore();
    }
    if (d.kind === 'torii') plant(ctx, toriiPiece(), d.x, d.y);
    if (d.kind === 'tunnel') plant(ctx, tunnelPiece(), d.x, d.y);
  }
  for (const l of L.SHRINE_LAMPS) if (vis(cam, width, l.x - 30, l.x + 30)) at(ctx, paperLanternPiece(), l.x, l.y - 20, Math.sin(time * 1.2) * 0.07);
  // ---- the jokes on the walls ----
  if (L.HALT && vis(cam, width, L.HALT.x - 80, L.HALT.x + 80)) {
    shade(ctx, L.HALT.x, L.HALT.y + 1, 60, 0.16);
    plant(ctx, haltPiece(), L.HALT.x, L.HALT.y, 0.03 + Math.sin(time * 0.8) * 0.005);
  }
  if (L.SANDBAGS && vis(cam, width, L.SANDBAGS.x - 70, L.SANDBAGS.x + 70)) {
    const { x, y } = L.SANDBAGS;
    shade(ctx, x, y + 1, 56, 0.2);
    plant(ctx, sandbagsPiece(), x, y);
    pennant(ctx, x + 14, y - 60, time);
  }
  for (const l of L.LANTERNS) {
    if (!vis(cam, width, l.x - 40, l.x + 40)) continue;
    const fy = floorUnder(l.x - 16, l.y);
    plant(ctx, crookPiece(), l.x - 16, fy);
    at(ctx, lanternPiece(), l.x, fy - CROOK, Math.sin(time * 1.1 + l.x) * 0.06);
  }
  // ---- the bugler on his watchtower (a live Pangolin Sentry, his own rig) ----
  if (L.BUGLER && vis(cam, width, L.BUGLER.x - 60, L.BUGLER.x + 60)) drawBugler(ctx, L.BUGLER.x, L.BUGLER.y, time);
  // ---- the gathering spots' places: temple mint, the moon lilies (open at night) ----
  for (const [x, y] of L.MINT) if (vis(cam, width, x - 40, x + 40)) plant(ctx, mintPiece(Math.round(x)), x, y, Math.sin(time * 0.9 + x) * 0.02);
  for (const [x, y] of L.LILIES) if (vis(cam, width, x - 40, x + 40)) plant(ctx, lilyPiece(night > 0.4), x, y, Math.sin(time * 0.8 + x) * 0.02);
  drawBanners(ctx, cam, width, time);
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}
// The sentry board's count: twenty years (7,300 days) on the day the game's calendar began, one more every game day.
function daysOf(map) {
  const d = map.dayMs != null ? Math.max(0, dateOf(map.dayMs).gameDay) : 0;
  return String(7300 + d);
}
// The floor right under (x, y): the nearest floor top at or below y.
function floorUnder(x, y) {
  let best = L.GY;
  for (const [a, b, fy] of floorsOf(L)) if (x >= a && x <= b && fy >= y && fy < best) best = fy;
  return best;
}

// The Moon Temple: the cella and its door, its steps, its columns (the pair under the fallen lintel broken off), the
// lintel, the roof and the ridge walk, the nest with the surrender letter on the east eaves, the Acolytes' great censer
// at its door, and on the ridge walk the Caped Candle (until it goes home).
function drawTemple(ctx, map, time, night) {
  const { x, y } = L.TEMPLE;
  const H = y - L.RIDGE.top;
  const ridge = (L.RIDGE.x1 - L.RIDGE.x0) / 2;
  const lines = templeLines(H);
  plant(ctx, cellaPiece(H), x, y);
  // the door's sanctum glows a little at night
  if (night > 0.05) glow(ctx, x, y + lines.step - 70, 90, '#b8c8ff', 0.18 * night);
  plant(ctx, stepsPiece(), x, y);
  const colH = lines.step - lines.colTop;
  for (const [i, dx] of [TEMPLE.cols[0], TEMPLE.cols[2]].flatMap((c) => [-c, c]).entries()) plant(ctx, columnPiece(colH, false, i + 1), x + dx, y + lines.step);
  if (L.LINTEL) {
    const under = y - (L.LINTEL.top + LINTEL_H);
    for (const s of [-1, 1]) plant(ctx, columnPiece(under + lines.step, true, s + 5), x + s * TEMPLE.broken, y + lines.step);
    at(ctx, lintelPiece(L.LINTEL.x1 - L.LINTEL.x0), L.LINTEL.x0, L.LINTEL.top);
  }
  at(ctx, roofPiece(H, ridge), x, y);
  at(ctx, nestPiece(), x + TEMPLE.eaves - 34, y + lines.eaves);
  if (L.BEAM) {
    shade(ctx, L.BEAM.x, L.BEAM.bottom + 1, 40, 0.22);
    plant(ctx, censerPiece(), L.BEAM.x, L.BEAM.bottom);
  }
  // the Caped Candle on the ridge walk: its cape flutters, its flame breathes (gone home once Nim's quest is done)
  if (L.CAPE && !map.trCapeHome) {
    const { x: cx, y: cy } = L.CAPE;
    cape(ctx, cx, cy, time);
    shade(ctx, cx, cy + 1, 16, 0.2);
    plant(ctx, capeCandlePiece(), cx, cy);
    flame(ctx, cx + 0.6, cy - 60, 1, time, 1);
  }
}
// The Caped Candle's little red cape, tied at its neck, streaming out behind it in the breeze.
function cape(ctx, x, y, time) {
  const f = Math.sin(time * 2.6) * 0.5 + Math.sin(time * 4.1 + 1) * 0.3;
  const tipX = x - 30 - f * 4;
  const tipY = y - 22 + f * 5;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 46);
  ctx.quadraticCurveTo(x - 22, y - 44 + f * 2, tipX, tipY - 6);
  ctx.quadraticCurveTo(tipX - 4, tipY + 2, tipX + 2, tipY + 8);
  ctx.quadraticCurveTo(x - 18, y - 22 - f * 2, x - 9, y - 26);
  ctx.closePath();
  const g = ctx.createLinearGradient(x, y - 46, tipX, tipY);
  g.addColorStop(0, RED[2]);
  g.addColorStop(1, RED[3]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = RED[4];
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 46);
  ctx.quadraticCurveTo(x - 1, y - 49, x + 10, y - 46);
  ctx.strokeStyle = BRONZE[1];
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}
// A candle flame: a soft teardrop, warm core, breathing (s its size).
function flame(ctx, x, y, s, time, a = 1) {
  const fl = 1 + Math.sin(time * 9 + x) * 0.06 + Math.sin(time * 13.7 + x * 2) * 0.04;
  const lean = Math.sin(time * 3.1 + x) * 1.4;
  glow(ctx, x, y - 4 * s, 26 * s, '#ffd8a0', 0.35 * a);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s * fl);
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-5.5, -2, -1 + lean * 0.3, -9);
  ctx.quadraticCurveTo(lean, -14, lean * 1.2, -15);
  ctx.quadraticCurveTo(5.5 + lean * 0.3, -6, 0, 2);
  ctx.fillStyle = rgba('#ffc46a', 0.95 * a);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-2.6, -3, lean * 0.4, -8);
  ctx.quadraticCurveTo(2.6, -3, 0, 0);
  ctx.fillStyle = rgba('#fffbe6', a);
  ctx.fill();
  ctx.restore();
}
// The little Moon Guard pennant on the sandbags (its pole's top at x, y): indigo, a crescent, fluttering.
function pennant(ctx, x, y, time) {
  ctx.save();
  ctx.beginPath();
  const f = (u) => Math.sin(time * 4 - u * 4) * 2.4 * u;
  ctx.moveTo(x, y);
  for (let u = 0; u <= 1; u += 0.25) ctx.lineTo(x + u * 22, y + 1 + u * 4 + f(u));
  for (let u = 1; u >= 0; u -= 0.25) ctx.lineTo(x + u * 22, y + 11 - u * 4 + f(u));
  ctx.closePath();
  ctx.fillStyle = CLOTH[2];
  ctx.fill();
  ctx.strokeStyle = CLOTH[4];
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = BRONZE[1];
  ctx.beginPath();
  ctx.arc(x + 8, y + 6 + f(0.35), 2.4, 0.6, 5.6);
  ctx.fill();
  ctx.restore();
}
// The Moon Guard's banners down the walls: long indigo cloth, a bronze crescent, a frayed hem, rippling slow.
function drawBanners(ctx, cam, width, time) {
  for (const b of BANNERS) {
    if (!vis(cam, width, b.x - 40, b.x + 40)) continue;
    const w = 34;
    const wave = (u) => Math.sin(time * 1.3 - u * 3 + b.seed) * 4 * u + Math.sin(time * 0.7 + b.seed) * 2 * u;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(b.x - w / 2, b.y);
    for (let u = 0; u <= 1.001; u += 0.1) ctx.lineTo(b.x - w / 2 + wave(u), b.y + u * b.len);
    // the frayed hem: a soft swallow-tail
    ctx.lineTo(b.x + wave(1) - 3, b.y + b.len - 14);
    ctx.lineTo(b.x + w / 2 + wave(1), b.y + b.len);
    for (let u = 1; u >= 0; u -= 0.1) ctx.lineTo(b.x + w / 2 + wave(u), b.y + u * b.len);
    ctx.closePath();
    const g = ctx.createLinearGradient(b.x - w / 2, 0, b.x + w / 2, 0);
    g.addColorStop(0, CLOTH[1]);
    g.addColorStop(0.5, CLOTH[2]);
    g.addColorStop(1, CLOTH[3]);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = CLOTH[4];
    ctx.lineWidth = 1;
    ctx.stroke();
    // its gold edging and the crescent
    ctx.clip();
    ctx.strokeStyle = rgba(BRONZE[1], 0.9);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x - w / 2 + 5, b.y);
    for (let u = 0; u <= 1; u += 0.1) ctx.lineTo(b.x - w / 2 + 5 + wave(u), b.y + u * (b.len - 18));
    ctx.moveTo(b.x + w / 2 - 5, b.y);
    for (let u = 0; u <= 1; u += 0.1) ctx.lineTo(b.x + w / 2 - 5 + wave(u), b.y + u * (b.len - 18));
    ctx.stroke();
    const cu = 0.35;
    const cx = b.x + wave(cu);
    const cy = b.y + cu * b.len;
    ctx.fillStyle = BRONZE[1];
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, TAU);
    ctx.arc(cx + 4, cy - 3, 7.5, 0, TAU, true);
    ctx.fill('evenodd');
    ctx.restore();
    // the rod it hangs from
    ctx.fillStyle = BRONZE[3];
    ctx.fillRect(b.x - w / 2 - 4, b.y - 2, w + 8, 4);
  }
}
// Moss and grass tufts along the open floors: they part for whoever passes and spring back.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.trYou ? [map.trYou] : []), ...(map.trMobs ?? [])];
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
    ctx.strokeStyle = t.moss ? MOSS[1] : MOSS[2];
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
}
// The bugler: a Pangolin Sentry on lookout, a live puppet on his own rig (render/pangolin/), never prop art.
// (his own act: the evening call on his bugle twice in every round, a salute, a nap he was NOT having, a polish; no
// digging up on a tower)
const BUGLER = { def: null, hp: 1, uid: 9420, x: 0, y: 0, dir: 1, heading: 1, state: 'idle', stagger: 0, flash: 0, phase: 0, acts: ['bugle', 'salute', 'nap', 'bugle', 'polish'] };
function drawBugler(ctx, x, y, time) {
  // (the field's sentries are Moon Moths now, 2026-12-14: the bugler keeps the old pangolin's own art and moves)
  BUGLER.def ??= MOBS.boneknight && { ...MOBS.boneknight, name: 'Pangolin Sentry', art: 'pangolinbugler', fly: false, slick: undefined, speed: 22, w: 30, h: 49, moves: ['bash', 'dig', 'tail'] };
  if (!BUGLER.def) return;
  // (a puppet at full health, so no "nearly beaten" sweat drop over him)
  BUGLER.hp = BUGLER.def.hp;
  BUGLER.x = x;
  BUGLER.y = y;
  drawMonster(ctx, BUGLER, x, y, time, time);
}

// ---------- every frame, in the street pass: where you and the monsters are, and the story's state ----------
export function drawRuinsStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isRuins(map)) return false;
  use(map);
  ruinsState(map, hero);
  map.trMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}
// The story's state on the map: where you are, and whether the Caped Candle has gone home (Nim's "The Caped Candle"
// done).
export function ruinsState(map, hero = {}) {
  map.trYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.trCapeHome = Boolean(hero.capeHome);
}

// ---------- the far view ----------
export function drawRuinsBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isRuins(map)) return;
  use(map);
  drawRuinsFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
export function drawRuinsLife(ctx, map, cam, width, height, time) {
  if (!isRuins(map)) return;
  use(map);
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the Acolytes' wisp-light: soft motes spiralling up out of the great censer to the ridge walk, a column of glow
  if (L.BEAM && vis(cam, width, L.BEAM.x - 80, L.BEAM.x + 80)) {
    const { x, w, top, bottom } = L.BEAM;
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, rgba('#e8f0ff', 0));
    g.addColorStop(0.2, rgba('#e0e8ff', 0.12));
    g.addColorStop(1, rgba('#fff0d0', 0.22));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.3, bottom - 70);
    ctx.quadraticCurveTo(x - w * 0.7, (top + bottom) / 2, x - w * 0.5, top);
    ctx.lineTo(x + w * 0.5, top);
    ctx.quadraticCurveTo(x + w * 0.7, (top + bottom) / 2, x + w * 0.3, bottom - 70);
    ctx.closePath();
    ctx.fill();
    const n = 18;
    const span = bottom - 70 - top;
    for (let i = 0; i < n; i++) {
      const u = (time * 0.09 + i / n) % 1;
      const yy = bottom - 70 - u * span;
      const xx = x + Math.sin(time * 1.6 + i * 2.3 + u * 6) * w * 0.4 * (0.4 + u);
      const a = Math.sin(u * Math.PI) * 0.85;
      glow(ctx, xx, yy, 10, '#f0f4ff', a * 0.5);
      sparkle(ctx, xx, yy, 2.6 + (i % 3) * 0.8, a);
    }
    glow(ctx, x, bottom - 78, 50, '#ffe2b0', 0.4);
  }
  // the gate's torch
  for (const l of L.TORCHES) if (vis(cam, width, l.x - 40, l.x + 40)) flame(ctx, l.x, l.y + 4, 1.4, time, 1);
  // lamplight as dusk turns to night: the lanterns, the paper lantern, the barracks lamp, the censer, the tunnel
  if (night > 0.02) {
    for (const l of L.LANTERNS) glow(ctx, l.x, l.y, 60, '#ffd8a0', 0.4 * night);
    for (const l of L.SHRINE_LAMPS) glow(ctx, l.x, l.y, 54, '#ffb894', 0.42 * night);
    for (const l of L.TORCHES) glow(ctx, l.x, l.y, 80, '#ffc890', 0.35 * night);
  }
  for (const l of L.BARRACKS_LAMPS) glow(ctx, l.x, l.y, 140, '#ffd6a0', 0.22 + 0.12 * night);
  ctx.restore();
}
// a soft four-point sparkle (the game's curvy one)
function sparkle(ctx, x, y, r, a) {
  if (a <= 0.01) return;
  ctx.fillStyle = rgba('#ffffff', a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
export { STONE, RIM };

// ---------- in front of everyone ----------
// The low dusk sun through the ruin, near: a few long soft shafts of light slanting down across the view from the east
// (where it sets behind the temple's hill), nearer than the walls (on screen, sliding a little faster than them), faint
// and warm, breathing as the high cloud passes, dust turning slowly in them. They fade as the dusk turns to night; a little dust stays, catching the moon.
const pmod = (a, b) => ((a % b) + b) % b;
const NEAR = 1.3;
export function drawRuinsFront(ctx, map, cam, width, height, time) {
  if (!isRuins(map)) return;
  use(map);
  const night = nightOf(map);
  const sun = 1 - night;
  const SP = 340;
  const nx = cam.x * NEAR;
  const slant = -0.42;
  ctx.save();
  for (let i = Math.floor((nx - 200) / SP); i * SP < nx + width + 400; i++) {
    const h = pmod(Math.sin(i * 17.93) * 43758.5453, 1);
    if (h < 0.15) continue;
    const x = i * SP + h * SP * 0.5 - nx;
    const w = 40 + h * 50;
    const breath = 0.75 + 0.25 * Math.sin(time * (0.15 + h * 0.08) + i * 2.1);
    if (sun > 0.02) {
      // the shaft: a slanting band, brightest at its top, fading out down the screen and at both its sides
      const top = -20;
      const bot = height * (0.75 + h * 0.2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + w, top);
      ctx.lineTo(x + w + (bot - top) * slant, bot);
      ctx.lineTo(x + (bot - top) * slant, bot);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, rgba('#ffd8a8', 0.17 * sun * breath));
      g.addColorStop(0.6, rgba('#ffc890', 0.08 * sun * breath));
      g.addColorStop(1, rgba('#ffc890', 0));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    // dust turning in it
    for (let k = 0; k < 6; k++) {
      const hs = pmod(Math.sin(i * 7.1 + k * 3.7) * 43758.5453, 1);
      const u = pmod(hs + time * (0.012 + hs * 0.01), 1);
      const yy = 10 + u * height * 0.7;
      const xx = x + w * (0.2 + hs * 0.6) + yy * slant + Math.sin(time * (0.5 + hs * 0.4) + k) * 6;
      const tw = 0.5 + 0.5 * Math.sin(time * (1 + hs) + k * 2);
      ctx.fillStyle = rgba(night > 0.5 ? '#e4ecff' : '#fff0d0', (0.35 + 0.35 * tw) * (0.4 + 0.6 * sun) * Math.sin(u * Math.PI));
      ctx.beginPath();
      ctx.arc(xx, yy, 1 + hs * 0.9, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
