// Windy Canyon (remade from scratch 2026-12-06 from the player's pick "A, The Windiest Spot on the Island",
// studio/concept/windy-canyon-concepts.png, docs/remakes/windy-canyon.md; data/maps.js canyon,
// `painted: 'windycanyon'`). Once the island's most famous wind sight; since festival night there is no wind, and the
// Rockhound Kids keep the show going by hand. Their giant homemade bellows stands beside the Great Arch: two Kids
// headbutt its handles in turns and its puff is your lift up to the long bridge; a Kid walks the windmill's wheel up
// top so its sails still turn; the banner across the arch hangs limp, the stall in its shade sells jars of wind bottled
// before it stopped, the forecast board says NONE. After the finale the wind is back: the banner, the windsock and the
// sails fly on their own, the board says WINDY!, the Kids take it easy.
//   drawWindyBack    the far view (back.js; scenery.js)
//   drawWindyGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`)
//   drawWindyStreet  (town.js drawStreet, every frame) notes where you and the monsters are, and the story's state
//   drawWindyLife    behind the walkers, over the ground (scenery.js drawCritters): the puffs, lights, rumbles, motes
//   drawWindyFront   in front of everyone (scenery.js drawSceneFront)
// Everything still is painted once (bossart/kit.js pieces); only light, air and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { rumbleAt } from '../../world/rumble.js';
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';
import { layoutOf, floorsOf, HALF } from './layout.js';
import { earthPiece, rockPiece, shelfPiece, bridgePiece, postPiece, ladderPiece, cradlePiece, leatherPiece, boardPiece, handlePiece, stallPiece, awningPiece, jarPiece, stallLampPiece, bannerPiece, forecastPiece, cardPiece, sockPolePiece, sockPiece, towerPiece, sailsPiece, wheelPiece, TOWER_H, WHEEL, chimesGatePiece, chimesOpening, meadowPeekPiece, chimePiece, CHIME_XS, cavePiece, roadPiece, pearPiece, rockFace, rockBands } from './pieces.js';
import { drawWindyBack as drawFarBack } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let TUFTS = [];
const isCanyon = (map) => map?.look?.painted === 'windycanyon';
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
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(120,70,60,${a})`);
  g.addColorStop(0.55, `rgba(120,70,60,${a * 0.6})`);
  g.addColorStop(1, 'rgba(120,70,60,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
// a planted prop shows this far below its floor line
const PLANT = 1;
const winds = (map) => Boolean(map.wcWind);

// ---------- the Kids' pumping (shared by the bellows, its handles, the puffs and the Kids themselves) ----------
// Two Kids headbutt the handles in turns, one every PUMP s; the board squeezes as a head lands (HIT s into the move).
// the heat shimmer's spacing along each floor; one sand trickle's cycle (s)
const HEAT_STEP = 84;
// the sun's glints' spacing along each floor
const GLINT_STEP = 38;
const TRICKLE = 7;
const PUMP = 1.5;
const HIT = 0.46;
// where the Kids stand either side of the bellows' middle (their noses at the handles' knobs)
const KID_DX = 104;
// the handles' roots on the board, either side, up from the floor
const HANDLE = { dx: 60, up: 52 };
// How squeezed the bellows is just now (0 .. 1), and which Kid's handle is down: a quick squash as a head lands,
// easing back.
function pumpOf(time) {
  const out = { s: 0, side: 0, k: [0, 0] };
  for (const side of [0, 1]) {
    const T = ((time - side * PUMP) % (PUMP * 2) + PUMP * 2) % (PUMP * 2);
    const d = T - HIT;
    const k = d < 0 ? 0 : d < 0.08 ? d / 0.08 : Math.max(0, 1 - (d - 0.08) / 0.55);
    const kk = ease(Math.min(1, k));
    out.k[side] = kk;
    if (kk > out.s) {
      out.s = kk;
      out.side = side;
    }
  }
  return out;
}

// The decorative Kids: live puppets on their own rig (the Rockhound Kid's, render/pebblet/), never prop art.
const KIDS = [0, 1].map((i) => ({ def: null, hp: 1, uid: 9300 + i, x: 0, y: 0, dir: i ? -1 : 1, heading: i ? -1 : 1, state: 'idle', stagger: 0, flash: 0, phase: 0, act: null }));
const WALKER = { def: null, hp: 1, uid: 9310, x: 0, y: 0, dir: 1, heading: 1, state: 'walk', stagger: 0, flash: 0, phase: 0 };
function drawKids(ctx, b, time, wind) {
  for (const [i, k] of KIDS.entries()) {
    k.def ??= MOBS.pebblet;
    // (puppets at full health, so no "nearly beaten" sweat drop over them)
    k.hp = k.def.hp;
    const s = i ? 1 : -1;
    k.x = b.x + s * KID_DX;
    k.y = L.GY;
    // (with the wind back they're off duty: idling, a yodel now and then)
    if (!wind) {
      const at0 = Math.floor((time - i * PUMP) / (PUMP * 2)) * PUMP * 2 + i * PUMP;
      k.act = { name: 'headbutt', at: at0 };
    } else {
      const at0 = Math.floor((time + i * 3) / 7) * 7 - i * 3;
      k.act = { name: 'yodel', at: at0 };
    }
    drawMonster(ctx, k, k.x, k.y, time, time);
  }
}

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  const r = rng(43);
  // dry grass tufts along the riverbed and the rock tops: they part for whoever passes
  TUFTS = [];
  const floors = [[0, L.WIDTH, L.GY], ...L.ROCKS.map((k) => [k.x0 + 16, k.x1 - 16, k.top])];
  const busy = (x, y) => L.DOORS.some((d) => d.y === y && Math.abs(d.x - x) < 50) || L.LADDERS.some(([lx, t, bt]) => (bt === y || t === y) && Math.abs(lx - x) < 18) || L.BELLOWS.some((b) => y === b.bottom && Math.abs(b.x - x) < HALF.bellows + 30);
  for (const [a, b, y] of floors) for (let x = a + 10; x < b - 10; x += (y === L.GY ? 34 : 54) + r() * 40) {
    if (busy(x, y)) continue;
    TUFTS.push({ x, y, h: 6 + r() * 8, f: r() < 0.15 ? (r() < 0.5 ? '#ffd27a' : '#ffb0c8') : null });
  }
}

// How near you are to each doorway (0 far .. 1 at it), eased: the cave's glow and the road's warmth brighten, the
// chimes stir as you pass.
function nearness(map, cam, width, time) {
  const st = (map.wcDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.wcYou ?? { x: cam.x + width / 2, y: L.GY };
  for (const d of L.DOORS) {
    const want = Math.abs(you.x - d.x) < 120 && Math.abs(you.y - d.y) < 90 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}
// The rock face a shelf grows out of, as the rock's piece draws it, moved into the shelf's units (measured from its
// root end, down from its floor line).
const faces = new WeakMap();
function faceOf(s) {
  if (!faces.has(s)) faces.set(s, findFace(s));
  return faces.get(s);
}
function findFace(s) {
  for (const [i, r] of L.ROCKS.entries()) {
    const side = s.root === 'left' ? 'east' : 'west';
    if (side === 'east' ? !(r.x1 > s.x0 && r.x1 < s.x1) : !(r.x0 > s.x0 && r.x0 < s.x1)) continue;
    const face = rockFace(r.kind, r.x1 - r.x0, L.GY - r.top, i + 1, side);
    return face.map(([x, y]) => [x + r.x0 - s.x0, y + r.top - s.y]).filter(([, y]) => y > -20 && y < 80)
      .map(([x, y]) => [Math.round((s.root === 'left' ? x : s.x1 - s.x0 - x) * 2) / 2, y]);
  }
  return [[0, -20], [0, 80]];
}
// The floor at x and height y (a rock top or the riverbed), for posts and props.
const onRock = (x, y) => L.ROCKS.some((r) => r.top === y && x >= r.x0 && x <= r.x1) || L.SHELVES.some((s) => s.y === y && x >= s.x0 && x <= s.x1);

export function drawWindyGround(ctx, map, cam, width, time) {
  if (!isCanyon(map)) return;
  use(map);
  const wind = winds(map);
  const near = nearness(map, cam, width, time);
  const bottom = MAPH(map);
  // (the phases that run at a changing speed are carried, never the clock times a speed: the clock-speed rule)
  const ph = (map.wcPh ??= { t: time, sails: 0, wheel: 0, sock: 0, card: 0 });
  const dt = Math.max(0, Math.min(0.1, time - ph.t));
  ph.t = time;
  ph.sails += dt * (wind ? 2.4 : 0.7);
  ph.wheel += dt * 1.1;
  ph.card += dt * (wind ? 3 : 0.9);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, earthPiece(x0, x1, bottom, L.GY));
  // the rock, west to east (each planted in the riverbed), then its shelves
  for (const [i, r] of L.ROCKS.entries()) {
    if (!vis(cam, width, r.x0 - 40, r.x1 + 40)) continue;
    const h = L.GY - r.top;
    plant(ctx, rockPiece(r.kind, r.x1 - r.x0, h, i + 1), r.x0, r.top, 0, h + PLANT);
  }
  for (const s of L.SHELVES) if (vis(cam, width, s.x0 - 40, s.x1 + 40)) at(ctx, shelfPiece(s.x1 - s.x0, s.root, faceOf(s)), s.x0, s.y);
  // the banner across the arch (hanging over its face)
  if (L.ARCH && vis(cam, width, L.ARCH.x0, L.ARCH.x1)) {
    const a = L.ARCH;
    const x0 = a.x0 + 46;
    const w = a.x1 - a.x0 - 92;
    ctx.save();
    ctx.translate(x0, a.top + 14);
    // (it hangs still, a breath of a sway; with the wind back it billows)
    const sw = wind ? Math.sin(time * 2.6) * 0.03 : Math.sin(time * 0.5) * 0.006;
    ctx.transform(1, 0, sw, 1 + (wind ? Math.sin(time * 3.1) * 0.03 : 0), 0, 0);
    both(ctx, bannerPiece(w, wind));
    ctx.restore();
  }
  // the bridges and their posts
  for (const [x0, x1, y] of L.BRIDGES) {
    if (!vis(cam, width, x0 - 20, x1 + 20)) continue;
    ctx.save();
    ctx.translate(x0, y);
    both(ctx, bridgePiece(x1 - x0));
    ctx.restore();
    for (const x of [x0 - 6, x1 + 6]) if (onRock(x, y)) plant(ctx, postPiece(), x, y);
  }
  for (const [x, t, bt] of L.LADDERS) if (vis(cam, width, x - 20, x + 20)) plant(ctx, ladderPiece(bt - t), x, t, 0, bt - t + PLANT);
  // the forecast board and its swinging card
  if (L.FORECAST && vis(cam, width, L.FORECAST.x - 110, L.FORECAST.x + 110)) {
    const { x, y } = L.FORECAST;
    shade(ctx, x, y + 1, 100, 0.16);
    plant(ctx, forecastPiece(wind), x, y);
    at(ctx, cardPiece(wind), x + 44, y - 110, Math.sin(ph.card) * (wind ? 0.18 : 0.06));
  }
  // the souvenir stall: counter, jars (rattling, a cork popping now and then), awning, lantern
  if (L.STALL && vis(cam, width, L.STALL.x - 110, L.STALL.x + 110)) {
    const { x, y } = L.STALL;
    shade(ctx, x, y + 1, 96, 0.18);
    plant(ctx, stallPiece(wind), x, y);
    const pump = pumpOf(time);
    for (const [k, dx] of [2, 26, 50, 74].entries()) {
      const pop = ((time * 0.13 + k * 0.29) % 1) < 0.05 ? Math.sin(((time * 0.13 + k * 0.29) % 1) / 0.05 * Math.PI) : 0;
      at(ctx, jarPiece(k), x + dx, y - 66, Math.sin(time * 9 + k) * 0.03 * pump.s + pop * 0.06);
    }
    const flap = wind ? Math.sin(time * 4) * 0.05 : pump.s * 0.02;
    ctx.save();
    ctx.translate(x, y - 130);
    ctx.transform(1, 0, 0, 1 + flap, 0, 0);
    both(ctx, awningPiece());
    ctx.restore();
    for (const l of L.STALL_LAMPS) {
      ctx.strokeStyle = '#76523e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 84, l.y - 16);
      ctx.lineTo(l.x + 2, l.y - 16);
      ctx.stroke();
      at(ctx, stallLampPiece(), l.x, l.y - 16, Math.sin(time * 1.1) * 0.04);
    }
  }
  // the Kids' bellows: the cradle, the leather (it spreads as the board squeezes down), the board, the handles, the Kids
  for (const b of L.BELLOWS) {
    if (!vis(cam, width, b.x - 160, b.x + 160)) continue;
    const p = wind ? { s: 0, side: 0, k: [0, 0] } : pumpOf(time);
    shade(ctx, b.x, b.bottom + 1, 110, 0.2);
    plant(ctx, cradlePiece(), b.x, b.bottom);
    at(ctx, leatherPiece(), b.x, b.bottom, 0, 1 + p.s * 0.16, 1 - p.s * 0.1);
    at(ctx, boardPiece(), b.x, b.bottom, 0, 1 + p.s * 0.06, 1 - p.s * 0.1);
    for (const [side, s] of [[0, -1], [1, 1]]) at(ctx, handlePiece(s), b.x + s * HANDLE.dx, b.bottom - HANDLE.up * (1 - p.s * 0.1), s * 0.22 * p.k[side]);
    drawKids(ctx, b, time, wind);
  }
  // the windsock on the spire
  if (L.WINDSOCK && vis(cam, width, L.WINDSOCK.x - 20, L.WINDSOCK.x + 70)) {
    const { x, y } = L.WINDSOCK;
    plant(ctx, sockPolePiece(), x, y);
    const twitch = wind ? Math.sin(time * 5) * 0.08 : Math.max(0, Math.sin(time * 0.7)) ** 12 * 0.18;
    at(ctx, sockPiece(wind), x + 15, y - 78, twitch);
  }
  // the windmill: its sails turning as fast as the Kid walks its wheel (by themselves, once the wind is back)
  if (L.WINDMILL && vis(cam, width, L.WINDMILL.x - 140, L.WINDMILL.x + 90)) {
    const { x, y } = L.WINDMILL;
    shade(ctx, x - 20, y + 1, 90, 0.16);
    plant(ctx, towerPiece(), x, y);
    at(ctx, sailsPiece(), x, y - TOWER_H, ph.sails);
    const wx = x + WHEEL.dx;
    const wy = y - WHEEL.up;
    at(ctx, wheelPiece(), wx, wy, -ph.wheel);
    // (the Kid walks the bottom of the wheel: his walk keeps pace with its turning)
    WALKER.def ??= MOBS.pebblet;
    WALKER.hp = WALKER.def.hp;
    WALKER.x = (WALKER.x || 0) + dt * 1.1 * (WHEEL.r - 6);
    WALKER.y = wy + WHEEL.r - 6;
    if (wind) WALKER.state = 'idle';
    else WALKER.state = 'walk';
    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, wy, WHEEL.r - 3, 0, TAU);
    ctx.clip();
    drawMonster(ctx, WALKER, wx, wy + WHEEL.r - 6, time, time);
    ctx.restore();
  }
  // the doors: the meadow's chime gate (the meadow through it), the cave, the road
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 100, d.x + 100)) continue;
    if (d.kind === 'chimes') {
      const shift = Math.max(-8, Math.min(8, (d.x - (cam.x + width / 2)) * 0.03));
      ctx.save();
      ctx.clip(chimesOpening(d.x, d.y));
      ctx.translate(d.x + shift, d.y);
      both(ctx, meadowPeekPiece());
      ctx.restore();
      glow(ctx, d.x, d.y - 50, 56, d.light ?? '#ffffff', 0.12 + 0.2 * ease(near[d.id] ?? 0));
      plant(ctx, chimesGatePiece(), d.x, d.y);
      const k = ease(near[d.id] ?? 0);
      for (const [i, dx] of CHIME_XS.entries()) {
        const sw = (wind ? Math.sin(time * 3 + i) * 0.25 : 0) + Math.sin(time * 4.2 + i * 1.7) * 0.12 * k;
        at(ctx, chimePiece(16 + (i % 2) * 6), d.x + dx, d.y - 128 + Math.abs(dx) * 0.18, sw);
      }
    }
    if (d.kind === 'cave') plant(ctx, cavePiece(), d.x, d.y);
    if (d.kind === 'road') plant(ctx, roadPiece(), d.x, d.y);
  }
  for (const [x, y] of L.PEARS) if (vis(cam, width, x - 40, x + 40)) {
    shade(ctx, x, y + 1, 30, 0.16);
    plant(ctx, pearPiece(Math.round(x)), x, y);
  }
  drawTufts(ctx, map, cam, width, time, wind);
  ctx.restore();
}
// Dry grass tufts that part for whoever passes, and spring back (and lean over in the wind, once it's back).
function drawTufts(ctx, map, cam, width, time, wind) {
  const movers = [...(map.wcYou ? [map.wcYou] : []), ...(map.wcMobs ?? [])];
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 0.9 + t.x * 0.05) * 0.04 + (wind ? 0.35 + Math.sin(time * 3 + t.x * 0.02) * 0.12 : 0);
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
    ctx.strokeStyle = rgba('#a07a4e', 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#d8b878';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (t.f) {
      ctx.fillStyle = t.f;
      ctx.beginPath();
      ctx.arc(0.5, -t.h * 1.15 - 1.5, 2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ---------- every frame, in the street pass: where you and the monsters are, and the story's state ----------
export function drawWindyStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isCanyon(map)) return false;
  use(map);
  map.wcYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.GY } : null;
  map.wcMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  map.wcWind = Boolean(hero.wind);
  map.wcCalm = Boolean(hero.alderCalm);
  return false;
}

// ---------- the far view ----------
export function drawWindyBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isCanyon(map)) return;
  use(map);
  const wind = winds(map);
  const st = (map.wcBackPh ??= { t: time, cloud: 0, tumble: 0 });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const p = wind ? 0 : pumpOf(time).s;
  st.cloud += dt * (wind ? 1 : 0);
  st.tumble += dt * (wind ? 1.6 : p * 0.6);
  map.wcCloud = st.cloud;
  map.wcTumble = st.tumble;
  drawFarBack(ctx, cam, width, height, time, map, L, wind, p);
}

// ---------- over it all (behind the walkers) ----------
// Over the banner across the arch (x, from y0 down to y1): no sand pours or heat lines across its letters.
const onBanner = (x, y0, y1) => Boolean(L.ARCH) && x > L.ARCH.x0 + 36 && x < L.ARCH.x1 - 36 && y1 > L.ARCH.top && y0 < L.ARCH.top + BANNER_DROP;
// (how far down the arch's face the banner hangs, its sag and its cloth)
const BANNER_DROP = 140;
export function drawWindyLife(ctx, map, cam, width, height, time) {
  if (!isCanyon(map)) return;
  use(map);
  const night = map.night ?? 0;
  const wind = winds(map);
  const near = nearness(map, cam, width, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the bellows' puff: curls of air rising up the column from the nozzle to the bridge, a burst with every squeeze
  for (const b of L.BELLOWS) {
    if (!vis(cam, width, b.x - 80, b.x + 80)) continue;
    const pump = wind ? 0 : pumpOf(time).s;
    const top = b.top;
    const from = b.bottom - 250;
    for (let i = 0; i < 12; i++) {
      const u = (time * 0.42 + i / 12) % 1;
      const y = lerp(from, top, u);
      const x = b.x + Math.sin(u * 7 + i) * (4 + u * b.w * 0.4);
      const a = (wind ? 0.2 : 0.42 + pump * 0.3) * Math.min(1, u * 6, (1 - u) * 3);
      glow(ctx, x, y, 10 + u * 20, '#ffffff', a);
      // a curl drawn round the puff
      ctx.strokeStyle = `rgba(255,255,255,${a * 1.4})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y, 6 + u * 10, i % 2 ? 0.3 : Math.PI + 0.3, (i % 2 ? 0.3 : Math.PI + 0.3) + 4.2);
      ctx.stroke();
    }
    // the burst out of the nozzle as a head lands
    if (pump > 0.05) glow(ctx, b.x, from - 10 - pump * 20, 18 + pump * 24, '#ffffff', 0.6 * pump);
  }
  // the stall's lantern, the cave's breathing glow, the road's forge warmth
  for (const l of L.STALL_LAMPS) if (vis(cam, width, l.x - 40, l.x + 40)) glow(ctx, l.x, l.y, 18 + night * 18, '#ffe6a8', 0.3 + 0.5 * night + 0.06 * Math.sin(time * 2));
  for (const l of L.CAVE_LAMPS) if (vis(cam, width, l.x - 80, l.x + 80)) {
    const k = ease(near.hollow ?? 0);
    glow(ctx, l.x, l.y, 46 + k * 14, '#9fe8d8', 0.3 + 0.2 * Math.sin(time * 1.2) + 0.2 * k + 0.2 * night);
  }
  for (const d of L.DOORS) if (d.kind === 'road' && vis(cam, width, d.x - 80, d.x + 80)) glow(ctx, d.x + 30, d.y - 40, 60, '#ffc89a', 0.2 + 0.1 * Math.sin(time * 1.7) + 0.25 * ease(near[d.id] ?? 0) + 0.15 * night);
  // the rumbles at night (Gnarlroot tossing in his sleep, far below; quiet once Mother Alder is calmed): pebbles hop at
  // the rocks' feet, sand trickles off the shelves
  const rum = map.wcCalm ? 0 : rumbleAt(time, night);
  if (rum > 0.01) {
    for (const r of L.ROCKS) for (let k = 0; k < 4; k++) {
      const x = lerp(r.x0 - 10, r.x1 + 10, (k + 0.5) / 4) + ((k * 37) % 20);
      if (!vis(cam, width, x - 10, x + 10)) continue;
      const hop = Math.abs(Math.sin(time * 14 + k * 2.1)) * 6 * rum;
      ctx.fillStyle = '#d8b898';
      ctx.beginPath();
      ctx.ellipse(x, L.GY - 3 - hop, 3, 2.2, 0, 0, TAU);
      ctx.fill();
    }
    for (const s of L.SHELVES) {
      if (!vis(cam, width, s.x0, s.x1)) continue;
      const x = (s.x0 + s.x1) / 2;
      for (let k = 0; k < 6; k++) {
        const u = (time * 1.5 + k / 6) % 1;
        ctx.fillStyle = `rgba(240,210,170,${rum * (1 - u)})`;
        ctx.fillRect(x + Math.sin(k * 3) * 6, s.y + 34 + u * 60, 1.6, 3);
      }
    }
  }
  // the heat: soft wavy shimmer lines rising off the sun-baked sand and rock tops, and up the hot rock faces, fading as
  // they go (the air is dead still, so they rise straight up; once the wind is back they lean and thin out), none at night
  const heat = (1 - night) * (wind ? 0.5 : 1);
  if (heat > 0.05) {
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    const line = (x, y, h, rise, a) => {
      for (let j = 0; j < 2; j++) {
        const u = (time * 0.32 + h + j * 0.5) % 1;
        const yy = y - u * rise;
        ctx.strokeStyle = `rgba(255,250,236,${(a * heat * Math.sin(u * Math.PI)).toFixed(3)})`;
        ctx.beginPath();
        // (upright, wavering as it rises: lying flat it would read as a gust of wind, the one thing the canyon hasn't got)
        for (let t = 0; t <= 8; t++) {
          const px = x - 12 + h * 24 + j * 14 + Math.sin(t * 0.95 + time * 3 + h * 6) * 2.2 + (wind ? u * 24 : 0);
          const py = yy - t * 4;
          if (t) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
    };
    const seed = (x, y) => (((Math.round(x / HEAT_STEP) * 7919 + y * 31) % 97) + 97) % 97 / 97;
    for (const [x0, x1, y] of floorsOf(L)) for (let x = Math.ceil((x0 + 30) / HEAT_STEP) * HEAT_STEP; x < x1 - 30; x += HEAT_STEP) {
      if (!vis(cam, width, x - 60, x + 60)) continue;
      line(x, y - 10, seed(x, y), 100, 0.3);
      // (a second, higher row of shimmer over the baking sand and rock)
      line(x + HEAT_STEP / 2, y - 80, (seed(x, y) + 0.37) % 1, 120, 0.26);
    }
    // up the faces: fainter, from every other band, staggered
    for (const r of L.ROCKS) for (let x = Math.ceil((r.x0 + 40) / HEAT_STEP) * HEAT_STEP; x < r.x1 - 40; x += HEAT_STEP) {
      if (!vis(cam, width, x - 40, x + 40)) continue;
      for (let y = r.top + 110 + (Math.round(x / HEAT_STEP) % 2) * 60; y < L.GY - 30; y += 120) {
        if (L.ARCH && r.kind === 'arch' && x > r.x0 + L.ARCH.foot - 20 && x < r.x1 - L.ARCH.foot + 20 && y > L.ARCH.inner - 20) continue;
        if (onBanner(x, y - 120, y)) continue;
        line(x, y, seed(x, y), 110, 0.32);
      }
    }
  }
  // the sun glinting off bits of mica in the sand and on the rock tops, a soft four-pointed twinkle here and there
  if (night < 0.6) for (const [x0, x1, y] of floorsOf(L)) for (let x = Math.ceil((x0 + 20) / GLINT_STEP) * GLINT_STEP; x < x1 - 20; x += GLINT_STEP) {
    if (!vis(cam, width, x - 10, x + 10)) continue;
    const h = (((Math.round(x / GLINT_STEP) * 7919 + y * 13) % 89) + 89) % 89 / 89;
    const T = (time / (1.6 + h * 1.4) + h) % 1;
    if (T > 0.3) continue;
    const k = Math.sin((T / 0.3) * Math.PI) * (1 - night / 0.6);
    const gx = x + h * 40 - 20;
    const gy = y + 3 + h * 6;
    const r = 1.5 + k * 3.5;
    ctx.fillStyle = `rgba(255,252,236,${(0.9 * k).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(gx, gy - r);
    ctx.quadraticCurveTo(gx + r * 0.18, gy - r * 0.18, gx + r, gy);
    ctx.quadraticCurveTo(gx + r * 0.18, gy + r * 0.18, gx, gy + r);
    ctx.quadraticCurveTo(gx - r * 0.18, gy + r * 0.18, gx - r, gy);
    ctx.quadraticCurveTo(gx - r * 0.18, gy - r * 0.18, gx, gy - r);
    ctx.fill();
  }
  // sand trickling off the rock's hard bands now and then, a thin soft pour down the face (by day: the rock is drying
  // out in the heat; at night the rumbles shake more loose, below)
  if (night < 0.8) for (const [i, r] of L.ROCKS.entries()) {
    if (!vis(cam, width, r.x0 - 20, r.x1 + 20)) continue;
    const bands = rockBands(L.GY - r.top, i + 1);
    const pours = Math.max(3, Math.round((r.x1 - r.x0) / 44));
    for (let k = 0; k < pours; k++) {
      const h = ((k * 7919 + i * 131) % 97) / 97;
      const by = bands[Math.floor(h * bands.length)];
      if (by == null) continue;
      const x = lerp(r.x0 + 24, r.x1 - 24, ((k + 0.5) / pours + h * 0.1) % 1);
      if (L.ARCH && r.kind === 'arch' && x > r.x0 + L.ARCH.foot && x < r.x1 - L.ARCH.foot && r.top + by > L.ARCH.inner - 10) continue;
      if (onBanner(x, r.top + by, r.top + by + 70)) continue;
      // each pours for a while, then rests (a slow cycle of its own)
      const T = (time / TRICKLE + h) % 1;
      if (T > 0.5) continue;
      const u = T / 0.5;
      const y0 = r.top + by + Math.max(0, u - 0.6) * 90;
      const y1 = r.top + by + Math.min(1, u * 2.2) * 64;
      if (y1 - y0 < 2) continue;
      ctx.strokeStyle = `rgba(255,236,206,${(0.75 * (1 - night)).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.quadraticCurveTo(x + 1.5, (y0 + y1) / 2, x + 0.5, y1);
      ctx.stroke();
      if (u > 0.4 && u < 0.85) glow(ctx, x, y1, 6, '#fff0dc', 0.35 * (1 - night));
    }
  }
  // dust motes drifting in the still air (blowing along once the wind is back)
  const r0 = Math.floor(cam.x / 140);
  for (let i = r0 - 1; i < r0 + width / 140 + 2; i++) {
    const h = ((i * 7919) % 97) / 97;
    const mx = i * 140 + 70 + Math.sin(time * 0.25 + i) * 30 + (wind ? ((time * 40 + h * 140) % 140) : 0);
    const my = L.GY - 60 - h * 520 + Math.sin(time * 0.4 + i * 2) * 16;
    if (night < 0.6) {
      ctx.fillStyle = `rgba(255,248,228,${(0.35 + 0.3 * Math.sin(time + i)) * (1 - night)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- in front of everyone (scenery.js drawSceneFront) ----------
// (nothing hangs in front of the walkers in the canyon: kept for the hook, and for sand blown past once the wind is back)
export function drawWindyFront(ctx, map, cam, width, height, time) {
  if (!isCanyon(map) || !winds(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (let i = 0; i < 10; i++) {
    const u = (time * 0.5 + i / 10) % 1;
    const x = cam.x + u * (width + 200) - 100;
    const y = cam.y + 80 + ((i * 97) % 300);
    ctx.strokeStyle = `rgba(255,250,240,${0.35 * Math.sin(u * Math.PI)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 30, y - 6, x + 60, y);
    ctx.stroke();
  }
  ctx.restore();
}
