// Moonlit Ridge (remade from scratch 2026-12-06 from the player's pick "B, Still Warm",
// studio/concept/moonlit-ridge-concepts.png, docs/remakes/moonlit-ridge.md; data/maps.js ridge,
// `painted: 'moonlitridge'`). A frosty blue night ridge, rime on everything, except one ring on top: the fallen star's
// crater on Howling Rock still glows like an oven, and the whole pack has moved out of the den to sleep curled round
// it, on green grass with flowers blooming out of season; a sign begs you not to toast marshmallows on the star, beside
// a bucket of toasting sticks. Only one sulky wolf stayed in the den, hugging a hot-water bottle. After the star goes
// home (Lumen's "Send It Home") the crater cools into a small star-shaped pool holding the new star's reflection, and
// the pack goes back to the den.
//   drawRidgeBack    the far view (back.js; scenery.js)
//   drawRidgeGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`)
//   drawRidgeStreet  (town.js drawStreet, every frame) notes where you and the monsters are, and the story's state
//   drawRidgeLife    behind the walkers, over the ground (scenery.js drawCritters): glows, heat, frost, breath
// Everything still is painted once (bossart/kit.js pieces); only light, air and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { layoutOf, floorsOf, HALF, PACK } from './layout.js';
import { earthPiece, hillPiece, torPiece, peakPiece, gatePiece, denPiece, craterPiece, flowerPiece, pinePiece, signPiece, bucketPiece, mallowPiece, roadPiece, pathPiece, lanternPiece, ropePiece, thymePiece, lilyPiece, RING } from './pieces.js';
import { drawRidgeBack as drawFarBack } from './back.js';
import { drawWolf } from './wolves.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let TUFTS = [];
let FLOWERS = [];
const isRidge = (map) => map?.look?.painted === 'moonlitridge';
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
function twinkle(ctx, x, y, r, a, col = '255,252,240') {
  ctx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
// A soft contact shadow on the floor under a prop, so nothing floats.
function shade(ctx, x, y, rx, a = 0.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(40,34,90,${a})`);
  g.addColorStop(0.55, `rgba(40,34,90,${a * 0.6})`);
  g.addColorStop(1, 'rgba(40,34,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
// a planted prop shows this far below its floor line
const PLANT = 1;
const homeOf = (map) => Boolean(map.mrHome);
// the frost's glints' spacing along each floor; the den's sleepers after the star goes home, heaped inside its mouth
const GLINT_STEP = 34;
const DEN_PACK = [[-38, 0.85, 1], [40, 0.9, -1]];
// the sulky wolf's spot in the den's nest, and how big the wolves are drawn
const DEN_NEST = -6;
const WOLF_S = 1.7;

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  const r = rng(61);
  // stiff frosted grass along every floor: it parts for whoever passes (and is green in the crater's warm ring)
  TUFTS = [];
  const busy = (x, y) => L.DOORS.some((d) => d.y === y && Math.abs(d.x - x) < 50) || L.ROPES.some(([rx, t, b]) => (b === y || t === y) && Math.abs(rx - x) < 18) || (L.CRATER && y === L.CRATER.y && Math.abs(x - L.CRATER.x) < 120);
  for (const [a, b, y] of floorsOf(L)) for (let x = a + 12; x < b - 12; x += (y === L.GY ? 30 : 40) + r() * 36) {
    if (busy(x, y)) continue;
    const warm = L.CRATER && y === L.CRATER.y && Math.abs(x - L.CRATER.x) < RING;
    TUFTS.push({ x, y, h: 7 + r() * 8, warm });
  }
  // the warm ring's flowers, in little clusters either side of the rim
  FLOWERS = [];
  if (L.CRATER) for (const [dx, k, t] of [[-192, 0, 18], [-184, 1, 24], [-150, 2, 15], [-52, 1, 14], [150, 1, 20], [186, 0, 26], [193, 2, 16]]) FLOWERS.push({ x: L.CRATER.x + dx, y: L.CRATER.y, k, t });
}

// How near you are to each place (0 far .. 1 at it), eased: the wolves peek at you, the den's wolf flicks an ear, the
// doors' lights brighten.
function nearness(map, cam, width, time) {
  const st = (map.mrNear ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.mrYou ?? { x: cam.x + width / 2, y: L.GY };
  const want = (id, x, y, rx = 120) => {
    const w = Math.abs(you.x - x) < rx && Math.abs(you.y - y) < 90 ? 1 : 0;
    const k = st.k[id] ?? 0;
    st.k[id] = k + (w - k) * (1 - Math.exp(-dt * 3));
  };
  for (const d of L.DOORS) want(d.id, d.x, d.y);
  if (L.CRATER) PACK.forEach(([dx], i) => want(`pack${i}`, L.CRATER.x + dx, L.CRATER.y, 90));
  if (L.DEN) want('den', L.DEN.x, L.DEN.y, 110);
  return st.k;
}
// The wolves (live puppets, wolves.js): their springs live here, one per sleeper.
const WOLVES = {};
const wolfOf = (id, seed, dir) => (WOLVES[id] ??= { seed, dir });

export function drawRidgeGround(ctx, map, cam, width, time) {
  if (!isRidge(map)) return;
  use(map);
  const home = homeOf(map);
  const near = nearness(map, cam, width, time);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, earthPiece(x0, x1, bottom, L.GY));
  // the den hill, then the den in its foot (the sulky wolf in its nest; after the star goes home, the pack too)
  if (L.HILL && vis(cam, width, L.HILL.x0 - 100, L.HILL.x1 + 100)) {
    const h = L.GY - L.HILL.top;
    plant(ctx, hillPiece(L.HILL.x1 - L.HILL.x0, h, 1), L.HILL.x0, L.HILL.top, 0, h + PLANT);
  }
  if (L.DEN && vis(cam, width, L.DEN.x - 140, L.DEN.x + 140)) {
    const { x, y } = L.DEN;
    plant(ctx, denPiece(), x, y);
    // (home: the pack back in, curled up in a heap behind the sulky one, who has stopped sulking)
    if (home) DEN_PACK.forEach(([dx, s, dir], i) => {
      drawWolf(ctx, Object.assign(wolfOf(`denpack${i}`, 11 + i * 7, dir), { near: near.den ?? 0 }), x + dx, y + DEN_NEST - 6, time, WOLF_S * s);
    });
    drawWolf(ctx, Object.assign(wolfOf('den', 5, 1), { near: near.den ?? 0, bottle: !home }), x - 4, y + DEN_NEST, time, WOLF_S);
  }
  // the tor, then Howling Rock over its east edge
  for (const [r, fn, seed] of [[L.TOR, torPiece, 2], [L.PEAK, peakPiece, 3]]) {
    if (!r || !vis(cam, width, r.x0 - 80, r.x1 + 120)) continue;
    const h = L.GY - r.top;
    plant(ctx, fn(r.x1 - r.x0, h, seed), r.x0, r.top, 0, h + PLANT);
  }
  // the moon gate round its lintel
  if (L.LINTEL && vis(cam, width, L.LINTEL.x0 - 40, L.LINTEL.x1 + 40)) {
    const h = L.GY - L.LINTEL.top;
    plant(ctx, gatePiece(L.LINTEL.x1 - L.LINTEL.x0, h), L.LINTEL.x0, L.LINTEL.top, 0, h + PLANT);
  }
  // the crater on the crown, its warm ring and flowers, and the pack curled round it (until the star goes home)
  if (L.CRATER && vis(cam, width, L.CRATER.x - RING - 40, L.CRATER.x + RING + 40)) {
    const { x, y } = L.CRATER;
    plant(ctx, craterPiece(home), x, y);
    for (const f of FLOWERS) at(ctx, flowerPiece(f.k, f.t), f.x, f.y + 2, Math.sin(time * 1.1 + f.x * 0.05) * 0.08 + (home ? 0 : Math.sin(time * 2.4 + f.x) * 0.03));
    if (!home) PACK.forEach(([dx, s, dir], i) => drawWolf(ctx, Object.assign(wolfOf(`pack${i}`, 20 + i * 9, dir), { near: near[`pack${i}`] ?? 0 }), x + dx, y, time, WOLF_S * s));
  }
  // the pines (boughs swaying slow, dipping as you brush past)
  for (const [i, p] of L.PINES.entries()) {
    const s = p.s ?? 1;
    if (!vis(cam, width, p.x - 60 * s, p.x + 60 * s)) continue;
    shade(ctx, p.x, p.y + 1, 50 * s, 0.2);
    const you = map.mrYou;
    const brush = you && Math.abs(you.y - p.y) < 20 && Math.abs(you.x - p.x) < 40 * s ? Math.sign(p.x - you.x || 1) * (1 - Math.abs(you.x - p.x) / (40 * s)) * 0.03 : 0;
    plant(ctx, pinePiece(s, i + 1), p.x, p.y, Math.sin(time * 0.6 + i * 1.7) * 0.012 + brush);
  }
  // the marshmallow sign, the bucket of sticks (they rattle when a wolf snores; the marshmallow wobbles)
  if (L.SIGN && vis(cam, width, L.SIGN.x - 90, L.SIGN.x + 90)) {
    shade(ctx, L.SIGN.x, L.SIGN.y + 1, 80, 0.16);
    plant(ctx, signPiece(), L.SIGN.x, L.SIGN.y, Math.sin(time * 0.8) * 0.004);
  }
  if (L.BUCKET && vis(cam, width, L.BUCKET.x - 40, L.BUCKET.x + 40)) {
    const { x, y } = L.BUCKET;
    shade(ctx, x, y + 1, 30, 0.18);
    plant(ctx, bucketPiece(), x, y);
    const snore = Math.max(0, Math.sin(time * 1.25)) ** 8;
    at(ctx, mallowPiece(), x - 2 + Math.sin(0.05) * 58, y - 12 - 58 * Math.cos(0.05) - 2, Math.sin(time * 3.2) * 0.12 * (0.4 + snore));
  }
  // (each rope runs on a little into its floor and is cut at the floor line: planted, its end never sitting on it)
  for (const [x, t, b] of L.ROPES) if (vis(cam, width, x - 20, x + 20)) plant(ctx, ropePiece(b - t), x, t, Math.sin(time * 0.7 + x) * 0.004, b - t + PLANT);
  // the doors: the road down to the crag, the path up to the Observatory (its lantern swaying)
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 140, d.x + 140)) continue;
    if (d.kind === 'road') plant(ctx, roadPiece(), d.x, d.y);
    if (d.kind === 'path') plant(ctx, pathPiece(), d.x, d.y);
  }
  for (const l of L.PATH_LAMPS) if (vis(cam, width, l.x - 30, l.x + 30)) at(ctx, lanternPiece(), l.x, l.y - 30, Math.sin(time * 1.1) * 0.06);
  // the herb spots' patches: moon thyme, the foxfire lilies (open at night)
  for (const [x, y] of L.THYME) if (vis(cam, width, x - 40, x + 40)) plant(ctx, thymePiece(Math.round(x)), x, y, Math.sin(time * 0.9 + x) * 0.02);
  const night = map.night ?? 0;
  for (const [x, y] of L.LILIES) if (vis(cam, width, x - 40, x + 40)) plant(ctx, lilyPiece(night > 0.4), x, y, Math.sin(time * 0.8 + x) * 0.02);
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}
// Stiff frosted grass that parts for whoever passes and springs back; green and softer in the warm ring.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.mrYou ? [map.mrYou] : []), ...(map.mrMobs ?? [])];
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 0.7 + t.x * 0.05) * (t.warm ? 0.06 : 0.025);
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
    ctx.lineTo(0.5, -t.h * 1.15);
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(4, -t.h * 0.6, 6, -t.h * 0.9);
    ctx.strokeStyle = t.warm ? rgba('#4e8670', 0.6) : rgba('#6a72b0', 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = t.warm ? '#94d09a' : '#e4ecff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- every frame, in the street pass: where you and the monsters are, and the story's state ----------
export function drawRidgeStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isRidge(map)) return false;
  use(map);
  ridgeState(map, hero);
  map.mrMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}
// The story's state on the map: where you are, and whether the star has gone home (Lumen's "Send It Home" done).
export function ridgeState(map, hero = {}) {
  map.mrYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.mrHome = Boolean(hero.starHome);
}

// ---------- the far view ----------
export function drawRidgeBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isRidge(map)) return;
  use(map);
  drawFarBack(ctx, cam, width, height, time, map, L, homeOf(map));
}

// ---------- over it all (behind the walkers) ----------
export function drawRidgeLife(ctx, map, cam, width, height, time) {
  if (!isRidge(map)) return;
  use(map);
  const home = homeOf(map);
  const near = nearness(map, cam, width, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the moonbeam through the gate: a soft column of moonlight breathing (its motes are the updraft's own)
  if (L.BEAM && vis(cam, width, L.BEAM.x - 80, L.BEAM.x + 80)) {
    const b = L.BEAM;
    const k = 0.22 + 0.06 * Math.sin(time * 0.8);
    const g = ctx.createLinearGradient(0, b.bottom, 0, b.top - 120);
    g.addColorStop(0, `rgba(226,236,255,${k.toFixed(3)})`);
    g.addColorStop(1, 'rgba(226,236,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - b.w * 0.7, b.top - 120, b.w * 1.4, b.bottom - b.top + 120);
    glow(ctx, b.x, b.bottom - 6, 50, '#e2ecff', 0.25);
  }
  // the crater: glowing like an oven, its heat wavering up, warm motes rising (or, cooled, its pool's glints)
  for (const l of L.CRATER_LAMPS) {
    if (!vis(cam, width, l.x - 260, l.x + 260)) continue;
    if (home) {
      const T = (time * 0.4) % 1;
      twinkle(ctx, l.x + 8, l.y + 21, 3 + Math.sin(T * TAU) * 1.4, 0.8);
      glow(ctx, l.x, l.y + 22, 70, '#b8c8ff', 0.12);
      continue;
    }
    const br = 0.5 + 0.08 * Math.sin(time * 1.3) + 0.05 * Math.sin(time * 3.1);
    glow(ctx, l.x, l.y + 30, 260, '#ffb878', 0.28 * br + 0.06);
    glow(ctx, l.x, l.y + 26, 120, '#ffe6a6', 0.5 * br);
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let j = 0; j < 7; j++) {
      const u = (time * 0.3 + j / 7) % 1;
      const x0 = l.x - 84 + j * 28;
      const yy = l.y + 20 - u * 150;
      ctx.strokeStyle = `rgba(255,236,200,${(0.36 * Math.sin(u * Math.PI)).toFixed(3)})`;
      ctx.beginPath();
      for (let t = 0; t <= 8; t++) {
        const px = x0 + Math.sin(t * 0.95 + time * 2.6 + j * 2) * 2.4;
        const py = yy - t * 4;
        if (t) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const u = (time * 0.12 + i / 9) % 1;
      const mx = l.x + Math.sin(i * 2.3) * 80 + Math.sin(time * 0.8 + i) * 10;
      const my = l.y + 20 - u * 200;
      glow(ctx, mx, my, 5, '#ffd890', 0.7 * Math.sin(u * Math.PI));
    }
  }
  // the den's warm glow (the sulky wolf's lamp), the path's lantern
  for (const l of L.DEN_LAMPS) if (vis(cam, width, l.x - 90, l.x + 90)) glow(ctx, l.x, l.y - 10, 70, '#ffd6a0', 0.22 + 0.04 * Math.sin(time * 1.6) + 0.12 * ease(near.den ?? 0));
  for (const l of L.PATH_LAMPS) if (vis(cam, width, l.x - 60, l.x + 60)) glow(ctx, l.x, l.y - 10, 44, '#ffe8a8', 0.45 + 0.06 * Math.sin(time * 2) + 0.1 * ease(near.observatory ?? 0));
  // the road's warmth from the crag far down it
  for (const d of L.DOORS) if (d.kind === 'road' && vis(cam, width, d.x - 80, d.x + 80)) glow(ctx, d.x + 20, d.y - 40, 60, '#ffc89a', 0.14 + 0.06 * Math.sin(time * 1.7) + 0.2 * ease(near[d.id] ?? 0));
  // the den wolf's breath, little cold puffs from its nose in the frost (the pack by the crater is too warm for that)
  if (L.DEN && vis(cam, width, L.DEN.x - 80, L.DEN.x + 80)) {
    for (let i = 0; i < 3; i++) {
      const u = (time * 0.32 + i / 3) % 1;
      const x = L.DEN.x + 30 + u * 14;
      const y = L.DEN.y + DEN_NEST - 26 - u * 22;
      glow(ctx, x, y, 5 + u * 8, '#f4f8ff', 0.4 * Math.sin(u * Math.PI));
    }
  }
  // frost glinting along every floor (none in the warm ring), each a soft four-pointed twinkle
  for (const [x0, x1, y] of floorsOf(L)) for (let x = Math.ceil((x0 + 20) / GLINT_STEP) * GLINT_STEP; x < x1 - 20; x += GLINT_STEP) {
    if (!vis(cam, width, x - 10, x + 10)) continue;
    if (L.CRATER && y === L.CRATER.y && Math.abs(x - L.CRATER.x) < RING && !home) continue;
    const h = (((Math.round(x / GLINT_STEP) * 7919 + y * 13) % 89) + 89) % 89 / 89;
    const T = (time / (1.8 + h * 1.6) + h) % 1;
    if (T > 0.28) continue;
    const k = Math.sin((T / 0.28) * Math.PI);
    twinkle(ctx, x + h * 30 - 15, y + 3 + h * 7, 1.4 + k * 3.2, 0.9 * k, '240,246,255');
  }
  // moonlight catching the frost on the rock faces: soft twinkles coming and going across the hill, the tor and the rock
  for (const r of [L.HILL, L.TOR, L.PEAK]) {
    if (!r || !vis(cam, width, r.x0, r.x1)) continue;
    for (let x = r.x0 + 30; x < r.x1 - 20; x += FACE_GLINT) for (let y = r.top + 40; y < L.GY - 30; y += FACE_GLINT) {
      if (!vis(cam, width, x - 10, x + 10)) continue;
      if (L.DEN && Math.abs(x - L.DEN.x) < HALF.den && y > L.DEN.y - 200) continue;
      const h = (((Math.round(x) * 7919 + Math.round(y) * 104729) % 97) + 97) % 97 / 97;
      const T = (time / (2.2 + h * 1.8) + h) % 1;
      if (T > 0.4) continue;
      const k = Math.sin((T / 0.4) * Math.PI);
      twinkle(ctx, x + (h - 0.5) * 50, y + (h * 13 % 1 - 0.5) * 50, 1.2 + k * 2.6, 0.8 * k, '236,242,255');
    }
  }
  // low mist drifting along every floor, slow soft banks in the moonlight (none in the warm ring)
  for (const [x0, x1, y] of floorsOf(L)) for (let i = 0; i < Math.ceil((x1 - x0) / MIST_STEP); i++) {
    const len = x1 - x0;
    const h = ((i * 37 + y) % 23) / 23;
    const x = x0 + ((((i * MIST_STEP + h * 200 + time * (9 + h * 6)) % len) + len) % len);
    if (!vis(cam, width, x - 160, x + 160)) continue;
    if (L.CRATER && y === L.CRATER.y && Math.abs(x - L.CRATER.x) < RING && !home) continue;
    const fade = Math.min(1, (x - x0) / 120, (x1 - x) / 120);
    ctx.save();
    ctx.translate(x, y - 14);
    ctx.scale(1, 0.16);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 150);
    g.addColorStop(0, `rgba(230,236,255,${(0.3 * fade).toFixed(3)})`);
    g.addColorStop(0.7, `rgba(220,228,255,${(0.22 * fade).toFixed(3)})`);
    g.addColorStop(1, 'rgba(220,228,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 150, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // rime drifting down, slow soft flakes in the cold air (they melt away over the warm ring)
  const r0 = Math.floor(cam.x / FLAKE_STEP);
  for (let i = r0 - 1; i < r0 + width / FLAKE_STEP + 2; i++) for (let j = 0; j < 3; j++) {
    const h = ((((i * 7919 + j * 389) % 97) + 97) % 97) / 97;
    const u = (time * (0.03 + h * 0.02) + h + j / 3) % 1;
    const mx = i * FLAKE_STEP + 20 + j * 13 + Math.sin(time * 0.35 + i + j * 2) * 22;
    const my = cam.y - 20 + u * 760;
    const warm = !home && L.CRATER && Math.abs(mx - L.CRATER.x) < RING && my > L.CRATER.y - 200 && my < L.CRATER.y + 10;
    ctx.fillStyle = `rgba(244,248,255,${((warm ? 0.1 : 0.6) * Math.sin(u * Math.PI)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.5 + h * 1.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
// the spacing of the rock faces' frost twinkles, the mist banks along a floor, the drifting flakes
const FACE_GLINT = 46;
const MIST_STEP = 420;
const FLAKE_STEP = 36;
export { lerp, HALF };

// ---------- in front of everyone ----------
// The frosty air, near: soft rime flakes drifting down past the view, nearer than the ridge (on screen, sliding a little
// faster than it), catching the moonlight now and then. Near the fallen star's crater the air is warm: there the flakes
// melt to drops and fade, and warm motes rise off the ring instead. Once the star has gone home the crater is cool and
// the flakes fall on it too.
const pmod = (a, b) => ((a % b) + b) % b;
const NEAR = 1.4;
export function drawRidgeFront(ctx, map, cam, width, height, time) {
  if (!isRidge(map)) return;
  use(map);
  const home = Boolean(map.mrHome);
  const C = L.CRATER;
  // the crater's place on screen (at NEAR), and how warm a screen point is (1 at the ring, 0 well away)
  const cx = C ? (C.x - cam.x) * NEAR + width * (1 - NEAR) * 0.5 : -1e4;
  const cy = C ? C.y - cam.y : -1e4;
  const warm = (x, y) => (home || !C ? 0 : Math.max(0, 1 - Math.hypot(x - cx, (y - cy) * 1.4) / 300));
  const SP = 120;
  const nx = cam.x * NEAR;
  for (let i = Math.floor((nx - 40) / SP); i * SP < nx + width + 40; i++) {
    const h = pmod(Math.sin(i * 63.71) * 43758.5453, 1);
    if (h < 0.3) continue;
    const h2 = pmod(h * 9.37 + 0.13, 1);
    const x = i * SP + h * SP * 0.8 - nx + Math.sin(time * (0.35 + h * 0.3) + h2 * 8) * 16;
    const y = pmod(h2 * 1e3 + time * (11 + h * 7) - cam.y * NEAR, height + 120) - 60;
    const w = warm(x, y);
    const r = 2 + h2 * 1.8;
    if (w < 0.55) {
      // a rime flake: a soft round tuft of frost, a glint when the moon catches it
      const a = (1 - w / 0.55) * 0.7;
      const tw = Math.max(0, Math.sin(time * (0.8 + h) + h2 * 30)) ** 6;
      glow(ctx, x, y, r * 3.2, '#dceaff', 0.22 * a);
      ctx.fillStyle = rgba('#f4f8ff', a);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba('#ffffff', a * (0.4 + 0.6 * tw));
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, TAU);
      ctx.fill();
      if (w > 0.3) {
        // melting: a drop gathering under it
        ctx.fillStyle = rgba('#bfe4ff', (w - 0.3) * 2.4 * a);
        ctx.beginPath();
        ctx.ellipse(x, y + r + 1.4, 1.1, 1.6, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  // warm motes rising off the ring (only while the star is here)
  if (!home && C && cx > -200 && cx < width + 200) {
    for (let k = 0; k < 7; k++) {
      const h = pmod(Math.sin(k * 21.7) * 43758.5453, 1);
      const u = pmod(time * (0.05 + h * 0.03) + k / 7, 1);
      const x = cx + (h - 0.5) * 380 + Math.sin(time * (0.7 + h * 0.4) + k) * 12;
      const y = cy - 20 - u * 260;
      const a = Math.min(1, u * 5, (1 - u) * 2) * 0.6;
      glow(ctx, x, y, 9, '#ffd38a', 0.3 * a);
      ctx.fillStyle = rgba('#fff0c8', a);
      ctx.beginPath();
      ctx.arc(x, y, 1.6 + h, 0, TAU);
      ctx.fill();
    }
  }
}
