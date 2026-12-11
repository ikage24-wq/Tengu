// Starfall Heights (remade from scratch 2026-12-11 from the player's pick "C", The Moon, In for Repairs; data/maps.js
// starfall, `painted: 'starfall'`). The real moon is in for repairs, up on two red jacks in a workshop on the clouds
// under the night sky, its phases painted on by hand.
//   drawStarBack    the far view (back.js; scenery.js)
//   drawStarGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the Sky Whale swimming over,
//                   the jacks, the moon, the scaffold decks and the boards across its face, the ladders, the cloud
//                   floor, the ways out, the props (the board rocks, the timber's top plank, the hatch's door, the
//                   TEMPORARY BULB board, the lantern, the pier lamp, the jack handles, all a little, live)
//   drawStarStreet  (town.js drawStreet, every frame): where you and the monsters are, and how far the story has got
//   drawStarLife    over it (scenery.js drawCritters, still behind the walkers): Twinkle's light out of the hatch, the
//                   work lamps, the crew (the painter up his ladder, the lambs polishing from their cradle), the wet
//                   paint's glints, drops off the moon into the puddle and its rings, the pots' paint, the jacks' hiss,
//                   the moonlight stair (barred until the terrace opens), petals up the garden stair, dream motes
//                   past the crown, wisps over the floor
//   drawStarFront   in front of the walkers (scenery.js drawSceneFront): the pool of night sky round whoever wades in
//                   it (its water, its stars, rings round them, the cloud's lip at its ends), the wet moon paint round
//                   the soles of whoever stands in the puddle, and a few near stars drifting down past the view
// Everything still is painted once (bossart/kit.js pieces); only what moves is drawn each frame, by turning or moving
// a painted piece or by soft dots and puffs. Every position is read from the map (layout.js), so whatever the studio
// moves, this draws there.
import { TAU, rgba, drawPieceRows } from '../bossart/kit.js';
import { both, at, plant, vis, visY as visYk, stirrer, sway } from '../paintedprops.js';
import { layoutOf, postsOf, bracketsOf, HATCH, moonUnder } from './layout.js';
import {
  moonPiece, moonRows, MOONROW, phaseX, jackPiece, jackHandlePiece, JACK_HANDLE, deckPiece, boardPiece, ladderPiece,
  groundPiece, STRIP, gardenDoorPiece, pierDoorPiece, pierLampPiece, PIER_LAMP, terraceDoorPiece, TERRACE_ARCH,
  potsPiece, POT_XS, POT_TOP, puddlePiece, PUDDLE_W, easelPiece, noticePiece, NOTICE, timberPiece,
  plankPiece, TIMBER_TOP, hookPiece, HOOK, lanternPostPiece, lanternPiece, LANTERN_ARM, LANTERN_FLAME, hatchLeafPiece,
  bulbSignPiece, cradlePiece, CRADLE, bulbPiece, BULB_GLOW, whalePiece, whaleFinPiece, whaleTailPiece, WHALE_SIZE,
  postPiece, WHALE_FIN, WHALE_TAIL, WHALE_EYE, WHALE_LAMP, MOON, PAINT, LAMP, PETAL, CLOUD,
  poolOf, poolWaterPiece,
} from './pieces.js';
import { drawCrew, brushTip } from './residents.js';
import { drawStarFar, glow, twinkle, puff, spark } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let MOTES = [];
let VIEWH = 1e4; // (the view's height, from the far view each frame)
const isStar = (map) => map?.look?.painted === 'starfall';
const visY = (cam, y0, y1) => visYk(cam, VIEWH, y0, y1);
const pmod = (a, b) => ((a % b) + b) % b;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const nightOf = (map) => clamp01(((map.night ?? 0) - 0.15) / 0.5);
// How far the story has got for whoever is looking (drawStarStreet): the terrace open, the whale awake, her lantern lit,
// the dream net hung.
const storyOf = (map) => map.sfStory ?? {};

// What stirs when someone passes (the prop kit's stirrer).
const STIR = stirrer();
const stir = (id, x, y, r = 48) => STIR.at(id, x, y, r);

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STIR.clear();
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += STRIP) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + STRIP)]);
  // dream motes drifting up past the crown
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  MOTES = [];
  if (L.CROWN) for (let i = 0; i < 10; i++) MOTES.push({ x: L.CROWN.x0 - 60 + r() * (L.CROWN.x1 - L.CROWN.x0 + 120), per: 7 + r() * 6, off: r() * 13, s: 1.6 + r() * 2 });
}

// ---------- the Sky Whale ----------
// She swims over the top of the Heights west to east, low over the crown, then is gone a while: awake (once the Sky
// Whale's story is done: her tail beating, her fin paddling, blinking), or before that asleep and drifting, slower;
// her star lantern on her brow once Nimbus's last voyage is done.
const WHALE_PER = 70;
function whaleAt(time, awake) {
  const span = L.WIDTH + WHALE_SIZE.len * 2;
  const secs = awake ? 40 : 58;
  const u = pmod(time, WHALE_PER) / WHALE_PER;
  const k = Math.min(1, u * (WHALE_PER / secs));
  return { x: -WHALE_SIZE.len + k * span, on: k < 1 };
}
// (her bob and her beat carry their own phases forward, and waking eases in: the clock is never multiplied by a speed
// that changes, or she'd jump the moment her story is done)
const WHALE_ST = {};
function whaleStep(st, time, awake) {
  const dt = st.t == null ? 0 : Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  st.wake = st.wake == null ? +awake : st.wake + (+awake - st.wake) * (1 - Math.exp(-dt * 1.5));
  const a = st.wake;
  st.bob = (st.bob ?? 0) + dt * (0.4 + a * 0.4);
  st.beat = (st.beat ?? 0) + dt * (0.9 + a * 1.3);
  return st;
}
function drawWhale(ctx, cam, width, time, st) {
  if (!L.WHALE) return;
  const awake = Boolean(st.whaleAwake);
  const ph = whaleStep(WHALE_ST, time, awake);
  const w = whaleAt(time, awake);
  if (!w.on || !vis(cam, width, w.x - WHALE_SIZE.len / 2 - 120, w.x + WHALE_SIZE.len / 2 + 40)) return;
  const y = L.WHALE.y + Math.sin(ph.bob) * 6;
  if (!visY(cam, y - 120, y + 120)) return;
  const tilt = Math.sin(ph.bob + 1.2) * 0.02;
  ctx.save();
  ctx.translate(w.x, y);
  ctx.rotate(tilt);
  const [tx, ty] = WHALE_TAIL;
  at(ctx, whaleTailPiece(), tx, ty, Math.sin(ph.beat) * (0.08 + ph.wake * 0.14));
  both(ctx, whalePiece(awake, Boolean(st.whaleLamp)));
  const [fx, fy] = WHALE_FIN;
  at(ctx, whaleFinPiece(), fx, fy, 0.1 + Math.sin(ph.beat + 1.4) * (0.08 + ph.wake * 0.17));
  const [ex, ey] = WHALE_EYE;
  // (a blink: her lid closes over the eye, then opens; asleep, little dream bubbles rise off her brow)
  if (awake) {
    const b = pmod(time, 5.3);
    if (b < 0.16) {
      ctx.fillStyle = '#6676c4';
      ctx.beginPath();
      ctx.ellipse(ex, ey - 11 + 11 * Math.sin((b / 0.16) * Math.PI), 10, 11 * Math.sin((b / 0.16) * Math.PI), 0, 0, TAU);
      ctx.fill();
    }
  } else {
    for (let q = 0; q < 3; q++) {
      const u = pmod(time / 3.4 + q / 3, 1);
      const bx = ex + 20 + u * 30 + Math.sin(u * 6 + q) * 4;
      const by = ey - 40 - u * 60;
      ctx.strokeStyle = rgba('#ffffff', 0.7 * Math.sin(u * Math.PI));
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 3 + u * 5, 0, TAU);
      ctx.stroke();
    }
  }
  if (st.whaleLamp) {
    const [lx, ly] = WHALE_LAMP;
    glow(ctx, lx, ly, 40, '#ffe08a', 0.5 + 0.1 * Math.sin(time * 5));
  }
  ctx.restore();
}

// ---------- behind the walkers ----------
export function drawStarGround(ctx, map, cam, width, time) {
  if (!isStar(map)) return;
  use(map);
  const st = storyOf(map);
  STIR.tick(time, [...(map.sfYou ? [map.sfYou] : []), ...(map.sfMobs ?? [])]);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawWhale(ctx, cam, width, time, st);
  const M = L.MOON;
  // the moon's halo behind it, brighter at night (its face itself stays as painted)
  if (M && vis(cam, width, M.x - M.r - 200, M.x + M.r + 200) && visY(cam, M.y - M.r - 200, M.y + M.r + 200)) {
    glow(ctx, M.x - M.r * 0.2, M.y, M.r * 1.3, MOON[1], 0.08 + 0.14 * nightOf(map));
  }
  // the jacks under the moon (their saddles tucked under its rim), their pump handles rocking a touch
  for (const [i, j] of L.JACKS.entries()) {
    if (!vis(cam, width, j.x - 90, j.x + 90) || !visY(cam, j.top - 20, j.y + 12)) continue;
    plant(ctx, jackPiece(L, j), j.x, j.y);
    const e = stir(`jack${i}`, j.x, j.y, 70);
    at(ctx, jackHandlePiece(), j.x + JACK_HANDLE.x - 8, j.y + JACK_HANDLE.y, 0.18 + 0.03 * Math.sin(time * 0.5 + i) + 0.12 * e * Math.sin(time * 8));
  }
  // the moon, in its rows
  if (M && vis(cam, width, M.x - M.r - 20, M.x + M.r + 20)) {
    moonRows(L).forEach(([y0, y1], row) => {
      if (!visY(cam, y0 - 4, y1 + 4)) return;
      const pc = moonPiece(L, row);
      drawPieceRows(ctx, pc, 'line', 0, y0 - MOONROW.lap, y1);
      drawPieceRows(ctx, pc, 'fill', 0, y0 - MOONROW.lap, y1);
    });
  }
  // the hatch's door, swung open on its east hinge, rocking a touch
  if (L.HATCH && vis(cam, width, L.HATCH.x - 100, L.HATCH.x + 160) && visY(cam, L.HATCH.y - HATCH.h - 20, L.HATCH.y + 20)) {
    const e = stir('hatch', L.HATCH.x, L.HATCH.y, 90);
    ctx.save();
    ctx.translate(L.HATCH.x + HATCH.w / 2 + HATCH.frame, L.HATCH.y);
    ctx.transform(0.82 + 0.06 * Math.sin(time * 0.5) + 0.1 * e * Math.sin(time * 6), 0, 0, 1, 0, 0);
    plant(ctx, hatchLeafPiece(), 0, 0, 0, 3);
    ctx.restore();
  }
  // the scaffold decks and the boards across the moon
  // (their posts first, each planted in the floor under it)
  for (const f of [...L.DECKS, ...L.BOARDS]) for (const [x, t, b] of postsOf(L, f)) if (vis(cam, width, x - 14, x + 14) && visY(cam, t, b + 8)) plant(ctx, postPiece(b - t), x, b);
  for (const f of L.DECKS) if (vis(cam, width, f.x0 - 20, f.x1 + 20) && visY(cam, f.y - 20, floorDrop(f))) at(ctx, deckPiece(f, postsOf(L, f)), f.x0, f.y);
  for (const f of L.BOARDS) if (vis(cam, width, f.x0 - 20, f.x1 + 20) && visY(cam, f.y - 20, floorDrop(f))) at(ctx, boardPiece(f, postsOf(L, f), bracketsOf(L, f)), f.x0, f.y);
  // the TEMPORARY BULB board, hung under the board below the hatch on its strings, swinging
  if (L.HATCH && vis(cam, width, L.HATCH.x - 60, L.HATCH.x + 60) && visY(cam, L.HATCH.y, L.HATCH.y + 60)) {
    const e = stir('bulbsign', L.HATCH.x, L.HATCH.y, 60);
    at(ctx, bulbSignPiece(), L.HATCH.x, L.HATCH.y + 16, 0.03 * Math.sin(time * 1.1) + 0.08 * e * Math.sin(time * 7));
  }
  // the work lamps hung under the decks and boards
  for (const b of L.LAMPS) if (vis(cam, width, b.x - 12, b.x + 12) && visY(cam, b.y - 10, b.y + 30)) at(ctx, bulbPiece(), b.x, b.y, 0.05 * Math.sin(time * 0.9 + b.x));
  // the cloud floor
  if (visY(cam, L.GY - 40, L.H + 200)) {
    const bottom = L.H + 160;
    for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(L, x0, x1, bottom));
  }
  // (the pool of night sky let into it by the pier's gangway is painted with it; its water over whoever wades is
  // drawStarFront's)
  // the ladders
  for (const [x, top, bottom, painter] of L.LADDERS) if (vis(cam, width, x - 20, x + 20) && visY(cam, top - 20, bottom + 10)) plant(ctx, ladderPiece(bottom - top, painter), x, top, 0, bottom - top + 1);
  // the ways out
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 180, d.x + 180) || !visY(cam, d.y - 200, d.y + 20)) continue;
    if (d.kind === 'garden') plant(ctx, gardenDoorPiece(), d.x, d.y);
    else if (d.kind === 'pier') {
      plant(ctx, pierDoorPiece(), d.x, d.y);
      const e = stir('pierlamp', d.x, d.y, 60);
      at(ctx, pierLampPiece(), d.x + PIER_LAMP[0] + 6, d.y + PIER_LAMP[1], 0.12 * Math.sin(time * 1.3) + 0.2 * e * Math.sin(time * 6));
    } else if (d.kind === 'terrace') plant(ctx, terraceDoorPiece(), d.x, d.y);
  }
  // the props
  const put = (o, half, tall, fn) => o && vis(cam, width, o.x - half, o.x + half) && visY(cam, o.y - tall, o.y + 12) && fn(o);
  put(L.PUDDLE, PUDDLE_W + 20, 20, (o) => plant(ctx, puddlePiece(), o.x, o.y, 0, 8));
  put(L.POTS, 120, 90, (o) => plant(ctx, potsPiece(), o.x, o.y));
  put(L.BOARD, 80, 130, (o) => {
    const e = stir('board', o.x, o.y, 60);
    plant(ctx, easelPiece(), o.x, o.y, sway(time, o.x, { amp: 0.006, kick: 0.025 }, e));
    at(ctx, noticePiece(), o.x + NOTICE[0], o.y + NOTICE[1], 0.1 + 0.12 * Math.sin(time * 2.3) + 0.08 * Math.sin(time * 5.1));
  });
  put(L.TIMBER, 80, 60, (o) => {
    const e = stir('timber', o.x, o.y, 70);
    plant(ctx, timberPiece(), o.x, o.y);
    at(ctx, plankPiece(), o.x + 4, o.y + TIMBER_TOP, 0.015 * Math.sin(time * 0.7) + 0.06 * e * Math.sin(time * 8));
  });
  put(L.HOOK, 30, 110, (o) => plant(ctx, hookPiece(Boolean(st.netHung)), o.x, o.y));
  put(L.LANTERN, 30, 80, (o) => {
    plant(ctx, lanternPostPiece(), o.x, o.y);
    at(ctx, lanternPiece(), o.x + LANTERN_ARM[0], o.y + LANTERN_ARM[1], 0.06 * Math.sin(time * 1.2));
  });
  ctx.restore();
}
// how far down a deck's or a board's posts reach (for whether it's on screen)
const floorDrop = (f) => Math.max(...postsOf(L, f).map((p) => p[2]), f.y + 60);

export function drawStarStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isStar(map)) return false;
  use(map);
  map.sfYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.sfMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  map.sfStory = { terraceOpen: Boolean(hero.terraceOpen), whaleAwake: Boolean(hero.whaleAwake), whaleLamp: Boolean(hero.whaleLamp), netHung: Boolean(hero.netHung) };
  return false;
}

// ---------- the far view ----------
export function drawStarBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isStar(map)) return;
  use(map);
  VIEWH = height;
  drawStarFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
function drop(ctx, x, y, s, a, c) {
  if (a <= 0.01) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.6);
  ctx.quadraticCurveTo(x + s, y, x, y + s);
  ctx.quadraticCurveTo(x - s, y, x, y - s * 1.6);
  ctx.fill();
}
function ring(ctx, x, y, rx, a, c) {
  if (a <= 0.01) return;
  ctx.strokeStyle = rgba(c, a);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.16, 0, 0, TAU);
  ctx.stroke();
}
export function drawStarLife(ctx, map, cam, width, height, time) {
  if (!isStar(map)) return;
  use(map);
  VIEWH = height;
  const night = nightOf(map);
  const st = storyOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const M = L.MOON;
  // the wet paint: a glint gliding slowly down its gloss now and then
  if (M && vis(cam, width, M.x - M.r, M.x + M.r) && visY(cam, M.y - M.r, M.y + M.r)) {
    for (let k = 0; k < 2; k++) {
      const u = pmod(time / (6 + k * 2.3) + k * 0.4, 1);
      if (u > 0.5) continue;
      const v = -0.75 + (u / 0.5) * 1.1;
      const y = M.y + v * M.r;
      const x = phaseX(L, y) + M.r * (0.18 + k * 0.32);
      twinkle(ctx, x, y, 3.4 * Math.sin((u / 0.5) * Math.PI), 0.85, '#efeaff');
    }
  }
  // Twinkle's light out of the hatch (she's the bulb), breathing; the work lamps
  if (L.HATCH && vis(cam, width, L.HATCH.x - 160, L.HATCH.x + 160) && visY(cam, L.HATCH.y - 200, L.HATCH.y + 60)) {
    const b = 0.85 + 0.15 * Math.sin(time * 1.4);
    glow(ctx, L.HATCH.x, L.HATCH.y - HATCH.h * 0.45, 130 * b, LAMP[1], (0.22 + night * 0.2) * b);
  }
  for (const [i, b] of L.LAMPS.entries()) {
    if (!vis(cam, width, b.x - 60, b.x + 60) || !visY(cam, b.y - 40, b.y + 80)) continue;
    const [gx, gy] = BULB_GLOW;
    const f = 0.9 + 0.1 * Math.sin(time * 7 + i * 2) * Math.sin(time * 3.1 + i);
    glow(ctx, b.x + gx, b.y + gy, 10, LAMP[0], 0.8 * f);
    glow(ctx, b.x + gx, b.y + gy + 10, 50 + night * 30, LAMP[2], (0.1 + night * 0.3) * f);
  }
  // the crew: the lambs polishing from their cradle, the painter up his ladder
  const crew = drawCrew(ctx, map, L, time, (x0, x1) => vis(cam, width, x0, x1), (y) => {
    const C = L.CRADLE;
    // its two ropes up to the board it hangs from, then the cradle
    ctx.strokeStyle = '#c8aa7a';
    ctx.lineWidth = 1.6;
    for (const dx of [-CRADLE.w / 2 + 8, CRADLE.w / 2 - 8]) {
      ctx.beginPath();
      ctx.moveTo(C.x + dx, C.from + 14);
      ctx.lineTo(C.x + dx, y - CRADLE.rail);
      ctx.stroke();
    }
    at(ctx, cradlePiece(), C.x, y);
  });
  // the polish: glints left on the moon where the lambs have rubbed
  if (L.CRADLE && vis(cam, width, L.CRADLE.x - 80, L.CRADLE.x + 80)) {
    for (let k = 0; k < 3; k++) {
      const u = pmod(time / 2.2 + k / 3, 1);
      if (u < 0.35) twinkle(ctx, L.CRADLE.x - 40 + k * 40, L.CRADLE.top + ((k * 97) % (L.CRADLE.bottom - L.CRADLE.top)) - 20, 3.6 * Math.sin((u / 0.35) * Math.PI), 0.9);
    }
  }
  // the painter's wet stroke: a sheen along where his brush just went, a drip now and then off it
  if (crew) {
    const [bx, by] = brushTip(crew.hand[0], crew.hand[1], crew.a);
    glow(ctx, bx, by, 14, '#d8d2ff', 0.25);
    const u = pmod(time / 3.1, 1);
    if (u < 0.4) drop(ctx, bx + 2, by + 10 + (u / 0.4) ** 2 * 60, 1.8, 0.9 * (1 - u / 0.4), PAINT[3]);
  }
  // drops off the moon's underside into the puddle of moon paint, and the rings they make; slow rings anyway
  if (L.PUDDLE && vis(cam, width, L.PUDDLE.x - PUDDLE_W, L.PUDDLE.x + PUDDLE_W) && visY(cam, M ? moonUnder(L, L.PUDDLE.x) : L.PUDDLE.y - 40, L.PUDDLE.y + 20)) {
    const o = L.PUDDLE;
    const top = M ? moonUnder(L, o.x + 18) : L.TOP;
    const u = pmod(time / 5.6, 1);
    if (u < 0.3) {
      const k = u / 0.3;
      drop(ctx, o.x + 18, top + 8 + k * k * (o.y - top - 8), 2.6, 0.95, MOON[1]);
    } else if (u < 0.6) ring(ctx, o.x + 18, o.y, 6 + ((u - 0.3) / 0.3) * 40, 0.8 * (1 - (u - 0.3) / 0.3), '#ffffff');
    for (let k = 0; k < 2; k++) {
      const v = pmod(time / 4.4 + k * 0.5, 1);
      ring(ctx, o.x - 50 + k * 70, o.y + 1, 8 + v * 24, 0.5 * Math.sin(v * Math.PI), MOON[0]);
    }
    glow(ctx, o.x, o.y - 4, PUDDLE_W, MOON[1], 0.12 + night * 0.2);
  }
  // the pots: the paint in each turning slowly (a soft glint going round)
  if (L.POTS && vis(cam, width, L.POTS.x - 120, L.POTS.x + 120) && visY(cam, L.POTS.y - 80, L.POTS.y)) {
    POT_XS.forEach((x, i) => {
      const a = time * 0.6 + i * 1.7;
      const t = POT_TOP + (i === 1 ? -4 : i === 3 ? 4 : 0);
      twinkle(ctx, L.POTS.x + x + Math.cos(a) * 12, L.POTS.y + t + Math.sin(a) * 2, 1.8 + 0.6 * Math.sin(time * 2 + i), 0.7, i === 3 ? '#d8d2ff' : '#ffffff');
    });
  }
  // the jacks: now and then a little hiss of air at the release knob
  for (const [i, j] of L.JACKS.entries()) {
    if (!vis(cam, width, j.x - 80, j.x + 80) || !visY(cam, j.y - 80, j.y)) continue;
    const u = pmod(time / 9 + i * 0.5, 1);
    if (u < 0.15) for (let q = 0; q < 3; q++) puff(ctx, j.x - 40 - u * 120 - q * 6, j.y - 40 - q * 3, 4 + u * 30, 0.5 * Math.sin((u / 0.15) * Math.PI), '#ffffff');
    const g = pmod(time / 4.4 + i * 0.37, 1);
    if (g < 0.2) twinkle(ctx, j.x - 6, j.top + 60 + (g / 0.2) * 120, 3 * Math.sin((g / 0.2) * Math.PI), 0.9);
  }
  // the lantern's flame, the dream motes drifting up past the crown (caught on the hook a moment)
  if (L.LANTERN && vis(cam, width, L.LANTERN.x - 60, L.LANTERN.x + 60) && visY(cam, L.LANTERN.y - 120, L.LANTERN.y + 20)) {
    const [ax, ay] = LANTERN_ARM;
    const [fx, fy] = LANTERN_FLAME;
    const f = 0.8 + 0.2 * Math.sin(time * 9) * Math.sin(time * 5.3);
    glow(ctx, L.LANTERN.x + ax + fx, L.LANTERN.y + ay + fy, 8 * f, '#ffd890', 0.85);
    glow(ctx, L.LANTERN.x + ax + fx, L.LANTERN.y + ay + fy, 40 + night * 30, LAMP[2], 0.15 + night * 0.35);
  }
  if (L.CROWN && visY(cam, L.CROWN.y - 300, L.CROWN.y + 40)) {
    for (const m of MOTES) {
      const u = pmod(time / m.per + m.off, 1);
      const x = m.x + Math.sin(u * TAU + m.off) * 14;
      const y = L.CROWN.y + 30 - u * 280;
      puff(ctx, x, y, m.s * 2, 0.6 * Math.sin(u * Math.PI), '#e8e0ff');
      if (L.HOOK && Math.abs(x - (L.HOOK.x + HOOK.tip[0])) < 10 && Math.abs(y - (L.HOOK.y + HOOK.tip[1])) < 14) twinkle(ctx, x, y, 2.6, 0.9, '#f4eeff');
    }
  }
  // the ways out: the moonlight stair shimmering upward (barred by soft moonlight until the terrace opens); petals
  // blowing up the garden stair; the pier lamp's glow
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 120, d.x + 160) || !visY(cam, d.y - 240, d.y + 20)) continue;
    if (d.kind === 'terrace') {
      const { w, h } = TERRACE_ARCH;
      for (let k = 0; k < 6; k++) {
        const u = pmod(time / 2.4 - k / 6, 1);
        ctx.fillStyle = rgba('#ffffff', 0.35 * Math.sin(u * Math.PI));
        ctx.fillRect(d.x - (w - 4 - k * 3.6), d.y - 9 - k * 18, (w - 4 - k * 3.6) * 2, 4);
      }
      if (!st.terraceOpen) {
        // (violet moonlight, a white core in each bar, so the barred door reads at a glance; the moon's crescent seal on
        // the middle one)
        for (let k = 0; k < 3; k++) {
          const y = d.y - 24 - k * 30;
          const a = 0.75 + 0.15 * Math.sin(time * 2 + k * 1.3);
          glow(ctx, d.x, y, 46, '#b8a4ff', 0.3 * a);
          ctx.fillStyle = rgba('#9c86f0', a);
          ctx.beginPath();
          ctx.roundRect(d.x - w - 6, y - 4, (w + 6) * 2, 8, 4);
          ctx.fill();
          ctx.fillStyle = rgba('#ffffff', 0.8 * a);
          ctx.beginPath();
          ctx.roundRect(d.x - w, y - 1, w * 2, 2, 1);
          ctx.fill();
        }
        const sy = d.y - 54;
        ctx.fillStyle = '#f4e2a0';
        ctx.strokeStyle = '#a8803a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(d.x, sy, 11, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#8c74e0';
        ctx.beginPath();
        ctx.arc(d.x, sy, 7, 0, TAU);
        ctx.arc(d.x + 3.4, sy - 1.6, 6, 0, TAU, true);
        ctx.fill();
      } else glow(ctx, d.x, d.y - h / 2, 70, '#fff4d8', 0.25 + 0.08 * Math.sin(time * 1.1));
    } else if (d.kind === 'garden') {
      for (let q = 0; q < 5; q++) {
        const u = pmod(time / 5 + q / 5, 1);
        const px = d.x - 30 + u * 140 + Math.sin(u * 7 + q) * 8;
        const py = d.y - 10 - Math.sin(u * Math.PI) * 50 - u * 20;
        const a = 0.9 * Math.sin(u * Math.PI);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(u * 6 + q);
        ctx.fillStyle = rgba(PETAL[q % 2 ? 1 : 2], a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.6, 1.8, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else if (d.kind === 'pier') glow(ctx, d.x + PIER_LAMP[0] + 6, d.y + PIER_LAMP[1] + 14, 26 + night * 20, '#ffd890', 0.35 + night * 0.35);
  }
  // the stardust: a fine fall of tiny stars drifting down over the whole workshop, each on its own slow sway, twinkling
  // (it's Starfall Heights); a few warm ones among the white
  {
    const SP = 22;
    const B = 260;
    for (let i = Math.floor((cam.x - 30) / SP); i * SP < cam.x + width + 30; i++) {
      const h = pmod(Math.sin(i * 12.9898) * 43758.5453, 1);
      const h2 = pmod(h * 7.31 + 0.17, 1);
      const sp = 12 + h2 * 16;
      for (let q = 0; q < 2; q++) {
        const off = pmod(h * B + q * B * 0.5 + time * sp, B);
        const x0 = i * SP + h2 * 16 + Math.sin(time * (0.5 + h) + h * 6 + q) * 7;
        for (let y = Math.floor((cam.y - 20) / B) * B + off; y < cam.y + VIEWH + 20; y += B) {
          const tw = 0.5 + 0.5 * Math.sin(time * (2 + h * 2) + h * 20 + q * 3);
          spark(ctx, x0, y, 1.1 + h * 1.4 + tw * 0.8, 0.35 + 0.5 * tw, (i + q) % 5 ? '#f4f0ff' : '#fff0c0');
        }
      }
    }
  }
  // wisps drifting over the cloud floor
  if (visY(cam, L.GY - 60, L.GY + 20)) {
    for (let q = 0; q < 6; q++) {
      const u = pmod(time / 14 + q / 6, 1);
      const x = cam.x - 100 + u * (width + 200);
      puff(ctx, x, L.GY + 2 - Math.sin(u * 9 + q) * 3, 18 + (q % 3) * 6, 0.35 * Math.sin(u * Math.PI), CLOUD[1]);
    }
  }
  ctx.restore();
}

// ---------- in front of the walkers ----------
// The pool of night sky round whoever wades in it, the wet moon paint round the soles of whoever stands in the puddle, a
// few near stars drifting down past the view. Nothing here covers more than a walker's shins (the pool, the paint, the
// cloud's lip at the pool's ends), and the near stars are few, small and soft, so fights, the doors and the hero stay
// clear. (The work lamps' light falling over passers-by was tried and dropped: soft enough not to wash the hero out, it
// couldn't be seen.)
const NEAR = 1.4; // (the near stars are nearer the eye than the floor: they slide past this much faster)
export function drawStarFront(ctx, map, cam, width, height, time) {
  if (!isStar(map)) return;
  use(map);
  VIEWH = height;
  const night = nightOf(map);
  const movers = [...(map.sfYou ? [map.sfYou] : []), ...(map.sfMobs ?? [])];
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the pool of night sky: its water over whoever wades (see-through, only down to the floor they stand on: their name
  // under their feet stays clear), its stars twinkling, its surface rippling, rings round whoever is in it, the cloud's
  // lip curled over its ends
  const Q = L.BASIN && poolOf(L);
  if (Q && vis(cam, width, Q.x0 - 30, Q.x1 + 30) && visY(cam, Q.y - 20, Q.deep + 10)) {
    ctx.save();
    ctx.globalAlpha = 0.78;
    at(ctx, poolWaterPiece(L), 0, 0);
    ctx.restore();
    for (let k = 0; k < 4; k++) {
      const u = pmod(time / (3.4 + k * 0.7) + k * 0.31, 1);
      if (u < 0.4) twinkle(ctx, Q.b0 + 16 + ((k * 53) % (Q.b1 - Q.b0 - 32)), Q.y + 3 + ((k * 7) % (Q.deep - Q.y - 7)), 2.6 * Math.sin((u / 0.4) * Math.PI), 0.9, k === 2 ? '#fff0c0' : '#ffffff');
    }
    ctx.strokeStyle = rgba('#efe8ff', 0.75);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = Q.x0 + 4; x <= Q.x1 - 4; x += 6) {
      const yy = Q.y + 0.6 + Math.sin(x * 0.07 - time * 1.3) * 0.5;
      if (x === Q.x0 + 4) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    for (const m of movers) if (m.x > Q.x0 && m.x < Q.x1 && m.y > Q.y) for (let k = 0; k < 2; k++) {
      const u = pmod(time / 1.8 + k / 2 + m.x * 0.01, 1);
      ring(ctx, m.x, Q.y + 1, 12 + u * 14, 0.55 * (1 - u), '#efe8ff');
    }
  }
  // the wet moon paint round the soles of whoever stands in the puddle: a glossy lip, a slow ring spreading off them
  const O = L.PUDDLE;
  if (O && vis(cam, width, O.x - PUDDLE_W, O.x + PUDDLE_W) && visY(cam, O.y - 20, O.y + 10)) {
    for (const m of movers) {
      if (Math.abs(m.x - O.x) > PUDDLE_W - 10 || Math.abs(m.y - O.y) > 4) continue;
      const u = pmod(time / 1.6 + m.x * 0.013, 1);
      ring(ctx, m.x, O.y, 10 + u * 18, 0.7 * (1 - u), MOON[0]);
      ctx.fillStyle = rgba(MOON[1], 0.95);
      ctx.strokeStyle = rgba(MOON[4], 0.7);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(m.x, O.y - 0.6, 10, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = rgba('#ffffff', 0.9);
      ctx.beginPath();
      ctx.ellipse(m.x - 3, O.y - 1.4, 4, 0.6, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  // a few near stars drifting down past the view, soft and out of focus (on screen, sliding faster than the floor)
  const SP = 190;
  const nx = cam.x * NEAR;
  const ny = cam.y * NEAR;
  const a0 = 0.5 + 0.5 * night;
  for (let i = Math.floor((nx - 40) / SP); i * SP < nx + width + 40; i++) {
    const h = pmod(Math.sin(i * 78.233) * 43758.5453, 1);
    const h2 = pmod(h * 9.13 + 0.41, 1);
    const x = i * SP + h * SP * 0.8 - nx + Math.sin(time * (0.3 + h * 0.3) + h2 * 9) * 10;
    const y = pmod(h2 * 1e3 + time * (9 + h * 8) - ny, height + 120) - 60;
    const tw = 0.5 + 0.5 * Math.sin(time * (1.4 + h) + h * 30);
    const r = 2 + h2 * 1.6;
    glow(ctx, x, y, r * 4, h > 0.8 ? '#fff0c0' : '#e8e0ff', (0.16 + 0.1 * tw) * a0);
    spark(ctx, x, y, r * (0.8 + 0.3 * tw), (0.3 + 0.25 * tw) * a0, h > 0.8 ? '#fff0c0' : '#f4f0ff');
  }
}
