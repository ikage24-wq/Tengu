// Frozen Peak (remade from scratch 2026-12-08 from the player's pick "B", Summer, Kept Inside;
// docs/remakes/frozen-peak.md; data/maps.js peak, `painted: 'frozenpeak'`). A blizzard outside; cut into the
// mountain's middle, the snow women's summer holiday home, warmed by the cut of the island's warmth they kept back.
//   drawPeakBack    the far view (back.js; scenery.js)
//   drawPeakGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the mountain, the summer
//                   room and what stands in it, the ledges, the summit, the cloud step, the foot and its frozen pond,
//                   the ways out, the room's doors, the ice ladders, the props (pines, signs and the rest sway or rock
//                   a little, live)
//   drawPeakStreet  (town.js drawStreet, every frame): where you and the monsters are
//   drawPeakLife    over it (scenery.js drawCritters, still behind the walkers): the blizzard (snow blowing in from
//                   the west, melting to drops at the room's open doors, never inside), spindrift off the ledges,
//                   drips off the icicles, the gem sun's light and its warm motes, the pond's steam and its swim
//                   ring, the parasol and the sunflowers, the door leaves, the stall's steam, the lanterns, the Tail
//                   Star in the mirror pool, the cloud column up to the Sky Garden, the springs' warm breath
//   drawPeakFront   in front of the walkers (scenery.js drawSceneFront): the warm pond's water round whoever wades in it
// Everything still is painted once (bossart/kit.js pieces); only what moves is drawn each frame, by turning or moving
// a painted piece or by soft dots and puffs. Every position is read from the map (layout.js), so whatever the studio
// moves, this draws there.
import { TAU, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng, both, at, plant, vis, visY as visYk, stirrer, sway } from '../paintedprops.js';
import { layoutOf, POND, ROOM } from './layout.js';
import {
  mountainPiece, mountRows, MTILE, leakOf, crestOf, roomPiece, roomDoorPiece, doorLeafPiece, DOOR, ledgePiece, ledgeDrips, summitPiece, STAR_AT,
  cloudPiece, ladderPiece, groundPiece, STRIP, springsDoorPiece, skyDoorPiece, signPiece, luggagePiece, LUGGAGE_TAGS,
  pinePiece, chairPiece, towelPiece, TOWEL, parasolPolePiece, parasolCanopyPiece, CANOPY, flowerStemsPiece, sunflowerHeadPiece, SUNFLOWERS,
  stallPiece, CONES, sunPiece, SUN_GLOW, gemLampPiece, ringPiece, iceLanternPiece, FLAME, WATER, GEM, WARM,
  ICE, STRIPE, loungerPiece, shutDoorPiece,
} from './pieces.js';
import { drawResidents } from './residents.js';
import { drawPeakFar, glow, twinkle, puff, flake, mote } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let FLAKES = [];
let STREAKS = [];
let MOTES = [];
let VIEWH = 360;
const isPeak = (map) => map?.look?.painted === 'frozenpeak';
// (drawing, planting, on screen: the painted maps' prop kit, render/paintedprops.js)
const visY = (cam, y0, y1) => visYk(cam, VIEWH, y0, y1);
const pmod = (a, b) => ((a % b) + b) % b;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const nightOf = (map) => clamp01(((map.night ?? 0) - 0.15) / 0.5);
const inRoom = (x, y) => L.ROOM && x > L.ROOM.x0 && x < L.ROOM.x1 && y > L.ROOM.top && y < L.ROOM.y + ROOM.turf;

// What stirs when someone passes: each thing keeps a little energy, kicked up by whoever is near its floor spot and
// dying away after they've gone (the prop kit's stirrer).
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
  const r = rng(83);
  // the blizzard's flakes: each at its own depth (`z`: nearer ones bigger, faster, drifting more with the camera)
  FLAKES = [];
  for (let i = 0; i < 120; i++) FLAKES.push({ x: r(), y: r(), z: 0.5 + r() * 0.9, vx: 46 + r() * 40, vy: 54 + r() * 34, w: r() * TAU, ws: 1 + r() * 1.6 });
  // long faint gust streaks sweeping across the faces
  STREAKS = [];
  for (let i = 0; i < 7; i++) STREAKS.push({ y: r(), per: 2.6 + r() * 2.4, off: r() * 9, len: 90 + r() * 120 });
  // warm motes rising in the summer room
  MOTES = [];
  if (L.ROOM) for (let i = 0; i < 26; i++) MOTES.push({ x: L.ROOM.x0 + 30 + r() * (L.ROOM.x1 - L.ROOM.x0 - 60), per: 7 + r() * 6, off: r() * 13, s: 1.6 + r() * 2.2, sway: 6 + r() * 10 });
}

// ---------- behind the walkers ----------
export function drawPeakGround(ctx, map, cam, width, time) {
  if (!isPeak(map)) return;
  use(map);
  const now = time;
  STIR.tick(now, [...(map.fpYou ? [map.fpYou] : []), ...(map.fpMobs ?? [])]);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the mountain
  const M = L.MOUNT;
  if (M) {
    if (vis(cam, width, M.x0 - 60, M.x1 + 60)) mountRows(L).forEach(([y0, y1], row) => {
      if (!visY(cam, y0 - 4, y1 + 4)) return;
      const pc = mountainPiece(L, row);
      drawPieceRows(ctx, pc, 'line', 0, y0 - MTILE.lap, y1);
      drawPieceRows(ctx, pc, 'fill', 0, y0 - MTILE.lap, y1);
    });
  }
  // the pond's leak: a glint running down the icefall now and then, and a drop swelling on the crack's lip, letting go
  // and falling down the ice to freeze on the mound at its foot
  const leak = leakOf(L);
  if (leak && vis(cam, width, leak.x - 40, leak.x + 40) && visY(cam, leak.top - 20, leak.foot)) {
    const { x, top, mound } = leak;
    const g = pmod(now / 3.3, 1);
    if (g < 0.4) {
      const k = g / 0.4;
      const e = k * k * (3 - 2 * k);
      const y = top + 6 + e * (mound - top - 6);
      const u = (y - top) / (leak.foot - top);
      twinkle(ctx, x + Math.sin(u * 3 + 4.4) * 2 - 1.5, y, 2.6 * Math.sin(k * Math.PI), 0.85);
    }
    const d = pmod(now / 4.6, 1);
    if (d < 0.55) {
      const k = d / 0.55;
      const sw = 1 + 0.12 * Math.sin(now * 9) * k;
      drop(ctx, x, top + 8 + k * 3, (1 + 2.2 * k * k) * sw, 0.95, ICE[3]);
      drop(ctx, x - 0.5, top + 7.5 + k * 3, (1 + 2.2 * k * k) * sw * 0.4, 0.9, '#ffffff');
    } else if (d < 0.78) {
      const k = (d - 0.55) / 0.23;
      const y = top + 11 + k * k * (mound - top - 11);
      drop(ctx, x + 1, y, 3, 0.95, ICE[3]);
      drop(ctx, x + 0.5, y - 0.6, 1.2, 0.9, '#ffffff');
    } else if (d < 0.92) {
      const k = (d - 0.78) / 0.14;
      twinkle(ctx, x + 1, mound + 1, 3.2 * Math.sin(k * Math.PI), 0.9);
    }
  }
  // the crest: now and then a frost glint runs round its ring and out along one arm to its tip
  if (L.ROOM) {
    const C = crestOf(L);
    if (vis(cam, width, C.x - C.r, C.x + C.r) && visY(cam, C.y - C.r, C.y + C.r)) {
      const g = pmod(now / 5.2, 1);
      if (g < 0.5) {
        const k = g / 0.5;
        const e = k * k * (3 - 2 * k);
        const a = -Math.PI / 2 + e * TAU;
        twinkle(ctx, C.x + Math.cos(a) * C.r - 0.9, C.y + Math.sin(a) * C.r - 1, 2.8 * Math.sin(k * Math.PI), 0.9);
      } else if (g > 0.6 && g < 0.75) {
        const k = (g - 0.6) / 0.15;
        const arm = Math.floor(pmod(now / 5.2, 6)) * (TAU / 6) - Math.PI / 2;
        const d = C.r * 0.76 + 6;
        twinkle(ctx, C.x + Math.cos(arm) * d - 1.2, C.y + Math.sin(arm) * d - 1.4, 3 * Math.sin(k * Math.PI), 0.95);
      }
    }
  }
  // the summer room: its two halves, the gem sun and the gem lamps under its ceiling, the snow-cone stall
  const R = L.ROOM;
  if (R && vis(cam, width, R.x0 - 40, R.x1 + 40) && visY(cam, R.top - 40, R.y + 30)) {
    const mid = Math.round((R.x0 + R.x1) / 2);
    for (const [a, b] of [[R.x0 - ROOM.rim - 8, mid], [mid, R.x1 + ROOM.rim + 8]]) if (vis(cam, width, a, b)) both(ctx, roomPiece(L, a, b));
    if (L.SUN) at(ctx, sunPiece(), L.SUN.x, L.SUN.y);
    for (const g of L.GEMS) at(ctx, gemLampPiece(Math.round(g.y - R.top)), g.x, g.y);
    if (L.STALL) plant(ctx, stallPiece(), L.STALL.x, L.STALL.y);
  }
  // the ledges, the summit, the cloud step
  for (const f of L.LEDGES) if (vis(cam, width, f.x0 - 20, f.x1 + 20) && visY(cam, f.y - 30, f.y + 160)) at(ctx, ledgePiece(f), f.x0, f.y);
  const S = L.SUMMIT;
  if (S && vis(cam, width, S.x0 - 40, S.x1 + 40) && visY(cam, S.y - 30, S.y + 90)) at(ctx, summitPiece(S), S.x0, S.y);
  const C = L.CLOUD;
  // (the Sky Garden's arch is cloud grown out of the cloud step: the two drawn as one, both outlines first, then both
  // fills, so no outline shows between them)
  const skyOn = C && L.DOORS.find((d) => d.kind === 'sky' && d.y === C.y && d.x >= C.x0 && d.x <= C.x1);
  if (C && vis(cam, width, C.x0 - 30, C.x1 + 160) && visY(cam, C.y - 180, C.y + 50)) {
    const bob = Math.sin(time * 0.9) * 0.6;
    const cp = cloudPiece(C.x1 - C.x0);
    for (const pass of ['line', 'fill']) {
      ctx.save();
      ctx.translate(C.x0, C.y + bob);
      drawPiece(ctx, cp, pass);
      ctx.restore();
      if (!skyOn) continue;
      ctx.save();
      ctx.translate(skyOn.x, skyOn.y + bob);
      drawPieceRows(ctx, skyDoorPiece(), pass, 0, -1e5, 1);
      ctx.restore();
    }
  }
  // the snowy foot and its frozen pond
  if (visY(cam, L.GY - 40, L.H + 200)) {
    const bottom = L.H + 160;
    for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(L, x0, x1, bottom));
  }
  // the ways out
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 180, d.x + 180) || !visY(cam, d.y - 200, d.y + 20)) continue;
    if (d.kind === 'springs') plant(ctx, springsDoorPiece(), d.x, d.y);
    else if (d.kind === 'sky' && d !== skyOn) plant(ctx, skyDoorPiece(), d.x, d.y);
  }
  // the room's doors in its walls
  for (const d of L.RDOORS) if (vis(cam, width, d.x - 60, d.x + 60) && visY(cam, d.y - 120, d.y + 10)) plant(ctx, roomDoorPiece(d.side), d.x, d.y);
  // the ice ladders
  for (const [x, top, bottom] of L.LADDERS) if (vis(cam, width, x - 20, x + 20) && visY(cam, top - 20, bottom + 10)) plant(ctx, ladderPiece(bottom - top), x, top, 0, bottom - top + 1);
  // the props
  const put = (o, half, tall, fn) => o && vis(cam, width, o.x - half, o.x + half) && visY(cam, o.y - tall, o.y + 12) && fn(o);
  put(L.LUGGAGE, 50, 90, (o) => plant(ctx, luggagePiece(), o.x, o.y));
  for (const [i, p] of L.PINES.entries()) {
    put(p, 44, 140, (o) => {
      const e = stir(`pine${i}`, o.x, o.y, 50);
      plant(ctx, pinePiece(), o.x, o.y, sway(time, o.x, { amp: 0.022 }, e));
    });
  }
  for (const [i, c] of L.CHAIRS.entries()) {
    // (Lady Fubuki's long lounger: she lies out on it, residents.js)
    if (c.queen) {
      put(c, 80, 80, (o) => plant(ctx, loungerPiece(Boolean(o.flip)), o.x, o.y));
      continue;
    }
    put(c, 44, 60, (o) => {
      const e = stir(`chair${i}`, o.x, o.y, 40);
      const r = 0.03 * e * Math.sin(time * 10);
      plant(ctx, chairPiece(Boolean(o.flip)), o.x, o.y, r);
      // its towel over the back, stirring in the warm air off the gem sun, flapping when someone brushes by
      const s = o.flip ? -1 : 1;
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(r);
      at(ctx, towelPiece(Boolean(o.flip)), TOWEL.x * s, TOWEL.y, s * (0.07 * Math.sin(time * 1.3 + i * 2) + 0.03 * Math.sin(time * 3.1 + i)) + 0.25 * e * Math.sin(time * 9 + i));
      ctx.restore();
    });
  }
  put(L.PARASOL, 56, 120, (o) => plant(ctx, parasolPolePiece(), o.x, o.y));
  put(L.FLOWERS, 36, 90, (o) => plant(ctx, flowerStemsPiece(), o.x, o.y));
  for (const [i, s] of L.SIGNS.entries()) {
    put(s, 40, 90, (o) => {
      const e = stir(`sign${i}`, o.x, o.y, 40);
      const out = !inRoom(o.x, o.y - 10);
      plant(ctx, signPiece(o.say), o.x, o.y, (out ? 0.014 * Math.sin(time * 1.4 + o.x) : 0) + 0.05 * e * Math.sin(time * 9));
    });
  }
  for (const s of L.LANTERNS) if (vis(cam, width, s.x - 20, s.x + 20) && visY(cam, s.foot - 50, s.foot + 12)) plant(ctx, iceLanternPiece(), s.x, s.foot);
  ctx.restore();
}

export function drawPeakStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isPeak(map)) return false;
  use(map);
  map.fpYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.fpMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}

// ---------- the far view ----------
export function drawPeakBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isPeak(map)) return;
  use(map);
  VIEWH = height;
  drawPeakFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
function drop(ctx, x, y, s, a, c = ICE[1]) {
  if (a <= 0.01) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.6);
  ctx.quadraticCurveTo(x + s, y, x, y + s);
  ctx.quadraticCurveTo(x - s, y, x, y - s * 1.6);
  ctx.fill();
}
// a sunflower petal: a soft yellow oval with a warmer middle, turned by `rot`
function petal(ctx, x, y, rot, a) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = rgba('#ffd84e', a);
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.2, 1.9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rgba('#f2a92e', a * 0.6);
  ctx.beginPath();
  ctx.ellipse(-0.6, 0.3, 2.2, 0.8, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}
export function drawPeakLife(ctx, map, cam, width, height, time) {
  if (!isPeak(map)) return;
  use(map);
  VIEWH = height;
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const R = L.ROOM;
  const F = L.FLOOR;
  // the gem sun: its warm light breathing over the room, glints running over its crystals
  if (R && L.SUN && vis(cam, width, R.x0, R.x1) && visY(cam, R.top, R.y)) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(R.x0, R.top, R.x1 - R.x0, R.y - R.top + ROOM.turf);
    ctx.clip();
    const b = 0.85 + 0.15 * Math.sin(time * 0.7);
    const [gx, gy] = SUN_GLOW;
    glow(ctx, L.SUN.x + gx, L.SUN.y + gy, 260 * b, WARM[2], 0.3 * b);
    glow(ctx, L.SUN.x + gx, L.SUN.y + gy, 90, GEM[1], 0.5 * b);
    for (let k = 0; k < 4; k++) {
      const u = pmod(time / 2.6 + k * 0.27, 1);
      if (u < 0.3) twinkle(ctx, L.SUN.x - 40 + k * 26, L.SUN.y + 26 + (k % 2) * 30, 4 * Math.sin((u / 0.3) * Math.PI), 0.95);
    }
    // the gem lamps, each breathing on its own beat (brighter at night)
    L.GEMS.forEach((g, i) => glow(ctx, g.x, g.y + 10, 40 + night * 20, GEM[2], (0.28 + night * 0.3) * (0.8 + 0.2 * Math.sin(time * (1.1 + i * 0.17) + i))));
    // warm motes rising slowly through the room
    for (const m of MOTES) {
      const u = pmod(time / m.per + m.off, 1);
      const y = R.y - 10 - u * (R.y - R.top - 30);
      mote(ctx, m.x + Math.sin(u * TAU + m.off) * m.sway, y, m.s, 0.7 * Math.sin(u * Math.PI), WARM[1]);
    }
    ctx.restore();
  }
  // the warm pond: soft steam rising off it, the swim ring bobbing on it
  if (F && vis(cam, width, F.b0, F.b1) && visY(cam, F.y - 120, F.y + 20)) {
    for (let x = F.b0 + 30, k = 0; x < F.b1 - 20; x += 52, k++) {
      for (let q = 0; q < 3; q++) {
        const u = pmod(time / (4.2 + (k % 3) * 0.6) + q / 3 + k * 0.31, 1);
        puff(ctx, x + Math.sin(u * 5 + k) * 6, F.y + POND.surf - 4 - u * 70, 6 + u * 12, 0.4 * Math.sin(u * Math.PI), '#ffffff');
      }
    }
    if (L.RING) {
      const span = (F.b1 - F.b0) / 2 - 40;
      const x = L.RING.x + Math.sin(time * 0.23) * Math.min(span, 60);
      // (it floats: cut a little under the water line, the front water covering the rest)
      plant(ctx, ringPiece(), x, F.y + POND.surf + 1 + Math.sin(time * 1.6) * 1.2, Math.sin(time * 1.1) * 0.05, 5);
    }
  }
  // the shut room's residents (residents.js): under the parasol's canopy
  if (map.shut?.length && F && visY(cam, F.y - 160, F.y + 10)) drawResidents(ctx, map, time, (x0, x1) => vis(cam, width, x0, x1));
  // the parasol's canopy, rippling in the warm air (a jiggle when someone passes)
  if (L.PARASOL && vis(cam, width, L.PARASOL.x - 60, L.PARASOL.x + 60) && visY(cam, L.PARASOL.y - 140, L.PARASOL.y)) {
    const o = L.PARASOL;
    const e = stir('parasol', o.x, o.y, 50);
    at(ctx, parasolCanopyPiece(), o.x, o.y + CANOPY.y, 0.025 * Math.sin(time * 1.2) + 0.06 * e * Math.sin(time * 11));
  }
  // the sunflowers' heads, nodding, turned up toward the gem sun
  if (L.FLOWERS && vis(cam, width, L.FLOWERS.x - 40, L.FLOWERS.x + 40) && visY(cam, L.FLOWERS.y - 100, L.FLOWERS.y)) {
    const o = L.FLOWERS;
    const e = stir('flowers', o.x, o.y, 40);
    const toSun = L.SUN ? Math.sign(L.SUN.x - o.x) * -0.25 : 0;
    SUNFLOWERS.forEach(([dx, top], i) => {
      const r = [9, 11, 8][i];
      at(ctx, sunflowerHeadPiece(r), o.x + dx, o.y + top, toSun + 0.08 * Math.sin(time * (0.9 + i * 0.2) + i * 1.7) + 0.2 * e * Math.sin(time * 8 + i));
      // now and then a petal lets go and rocks down through the warm air, one at a time a head
      const u = pmod(time / (5.5 + i * 1.3) + i * 0.37, 1);
      if (u < 0.6) {
        const k = u / 0.6;
        const px = o.x + dx + r * 0.8 + Math.sin(k * 7 + i) * 7 + k * 10 * (i % 2 ? 1 : -1);
        const py = o.y + top + k * (-top - 3);
        petal(ctx, px, py, Math.sin(k * 7 + i) * 0.9, Math.min(1, (1 - k) * 4) * 0.95);
      }
    });
  }
  // the stall: steam curling up off the warm cones, a syrup drop now and then, its flag waving
  if (L.STALL && vis(cam, width, L.STALL.x - 70, L.STALL.x + 70) && visY(cam, L.STALL.y - 140, L.STALL.y)) {
    const o = L.STALL;
    CONES.forEach(([cx, cy], i) => {
      for (let q = 0; q < 2; q++) {
        const u = pmod(time / 2.8 + q / 2 + i * 0.29, 1);
        puff(ctx, o.x + cx + Math.sin(u * 6 + i) * 3, o.y + cy - 10 - u * 30, 2.5 + u * 6, 0.5 * Math.sin(u * Math.PI), '#ffffff');
      }
      const u = pmod(time / 3.6 + i * 0.41, 1);
      if (u < 0.5) drop(ctx, o.x + cx + 4, o.y + cy - 2 + u * 14, 1.4, 0.8 * Math.sin((u / 0.5) * Math.PI), [GEM[2], ICE[3], '#ffd060'][i]);
    });
  }
  // the room's door leaves standing open, creaking a touch as someone passes; warm light breathing out of the
  // doorway onto the snow
  for (const [i, d] of L.RDOORS.entries()) {
    if (!vis(cam, width, d.x - 80, d.x + 80) || !visY(cam, d.y - 120, d.y + 10)) continue;
    // (shut, while the room is: data/maps.js peak `shut`; a thin warm glow round it)
    if ((map.shut ?? []).some((s) => Math.abs(s.y - d.y) < 4 && Math.abs(d.x - s.x0) < 40 || Math.abs(s.y - d.y) < 4 && Math.abs(d.x - s.x1) < 40)) {
      plant(ctx, shutDoorPiece(d.side), d.x, d.y);
      glow(ctx, d.x, d.y - 40, 46, WARM[2], 0.12 + night * 0.1);
      continue;
    }
    const e = stir(`door${i}`, d.x, d.y, 70);
    // (Lady Fubuki's snap, world/fubuki.js: the door the blizzard blows in at banged wide and flapping in the gust,
    // easing back as it dies)
    const G = map.fpGust;
    let g = 0;
    if (G && Math.abs(G.x - d.x) < 60) {
      G.t0 ??= time;
      const u = time - G.t0;
      g = u < G.from ? 0 : Math.min(1, (u - G.from) / 0.12) * Math.max(0, Math.min(1, (G.from + G.secs + 0.6 - u) / 0.6));
      if (u > G.from + G.secs + 1) map.fpGust = null;
    }
    const hinge = d.x + d.side * (DOOR.w / 2 + 7);
    ctx.save();
    ctx.translate(hinge, d.y);
    ctx.transform(0.85 + 0.15 * Math.sin(time * 0.6 + i) * 0.4 + 0.12 * e * Math.sin(time * 6) + g * (0.12 + 0.1 * Math.sin(time * 9 + Math.sin(time * 3.7))), 0, 0, 1, 0, 0);
    plant(ctx, doorLeafPiece(d.side), 0, 0);
    ctx.restore();
    glow(ctx, d.x + d.side * 40, d.y - 30, 70, WARM[2], 0.26 * (0.85 + 0.15 * Math.sin(time * 0.8 + i)) + night * 0.14);
  }
  // the blizzard: snow blowing in from the west, thicker up high; it melts to drops in the warm air at the room's
  // open doors and never falls inside
  {
    const c = clamp01(1 - (cam.y - L.TOP) / Math.max(1, L.GY - L.TOP));
    const n = Math.round(FLAKES.length * (0.55 + 0.45 * c) * Math.min(1.4, width / 640));
    const W = width + 80;
    const Hh = VIEWH + 80;
    for (let i = 0; i < n; i++) {
      const f = FLAKES[i % FLAKES.length];
      const sx = pmod(f.x * W + (i >= FLAKES.length ? W * 0.55 : 0) + time * f.vx * (0.8 + c * 0.4) - cam.x * (f.z - 1) * 0.5, W) - 40;
      const sy = pmod(f.y * Hh + time * f.vy - cam.y * (f.z - 1) * 0.5, Hh) - 40;
      const x = cam.x + sx + Math.sin(time * f.ws + f.w) * 6;
      const y = cam.y + sy;
      if (inRoom(x, y)) continue;
      let melt = 0;
      for (const d of L.RDOORS) if (Math.abs(y - (d.y - DOOR.h / 2)) < DOOR.h / 2 + 10 && Math.abs(x - d.x) < 46) melt = 1;
      if (melt) drop(ctx, x, y, 1.3 * f.z, 0.7);
      else flake(ctx, x, y, 1.1 * f.z, 0.85);
    }
    // gust streaks sweeping across, west to east
    for (const s of STREAKS) {
      const u = pmod(time / s.per + s.off, 1);
      const y = cam.y + s.y * VIEWH;
      const x = cam.x - 200 + u * (width + 2 * 200);
      if (inRoom(x, y)) continue;
      const g = ctx.createLinearGradient(x - s.len, y - s.len * 0.3, x, y);
      g.addColorStop(0, rgba('#ffffff', 0));
      g.addColorStop(1, rgba('#ffffff', 0.35 * Math.sin(u * Math.PI) * (0.5 + c * 0.5)));
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - s.len, y - s.len * 0.3);
      ctx.quadraticCurveTo(x - s.len * 0.4, y - s.len * 0.18, x, y);
      ctx.stroke();
    }
  }
  // spindrift whipping off the ledges' tips; drips falling off their icicles
  for (const [i, f] of L.LEDGES.entries()) {
    if (!vis(cam, width, f.x0 - 40, f.x1 + 120) || !visY(cam, f.y - 40, f.y + 80)) continue;
    const tipX = f.wall < 0 ? f.x1 : f.x0;
    const dir = 1;
    for (let q = 0; q < 4; q++) {
      const u = pmod(time / 2.2 + q / 4 + i * 0.37, 1);
      puff(ctx, tipX + dir * u * 60 + (f.wall < 0 ? 0 : -10), f.y - 6 - Math.sin(u * Math.PI) * 12 + u * 8, 4 + u * 9, 0.5 * Math.sin(u * Math.PI), '#ffffff');
    }
    ledgeDrips(f).forEach((dx, k) => {
      const u = pmod(time / (3.4 + k * 0.7) + i * 0.23, 1);
      if (u < 0.35) drop(ctx, f.x0 + dx, f.y + 22 + (u / 0.35) ** 2 * 40, 1.4, 0.8 * (1 - u / 0.35));
    });
  }
  // the luggage's tags fluttering in the blizzard
  if (L.LUGGAGE && vis(cam, width, L.LUGGAGE.x - 50, L.LUGGAGE.x + 50) && visY(cam, L.LUGGAGE.y - 90, L.LUGGAGE.y)) {
    const o = L.LUGGAGE;
    LUGGAGE_TAGS.forEach(([tx, ty], i) => {
      const a = 0.5 + 0.35 * Math.sin(time * 5 + i * 2) + 0.15 * Math.sin(time * 11 + i);
      ctx.save();
      ctx.translate(o.x + tx, o.y + ty);
      ctx.rotate(a);
      ctx.strokeStyle = rgba(STRIPE[3], 0.9);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 7);
      ctx.stroke();
      ctx.fillStyle = i ? ICE[1] : '#fff6ea';
      ctx.strokeStyle = rgba(STRIPE[3], 0.9);
      ctx.beginPath();
      ctx.roundRect?.(-3, 7, 6, 9, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    const u = pmod(time / 4, 1);
    if (u < 0.2) twinkle(ctx, o.x - 22, o.y - 16, 3 * Math.sin((u / 0.2) * Math.PI), 0.9);
  }
  // the ice lanterns' flames, flickering; their soft blue glow at night
  L.LANTERNS.forEach((s, i) => {
    if (!vis(cam, width, s.x - 30, s.x + 30) || !visY(cam, s.foot - 60, s.foot + 10)) return;
    const [fx, fy] = FLAME;
    const fl = 0.8 + 0.2 * Math.sin(time * 9 + i * 2) * Math.sin(time * 5.3 + i);
    glow(ctx, s.x + fx, s.foot + fy, 9 * fl, '#ffd890', 0.7);
    glow(ctx, s.x, s.foot - 14, 30 + night * 20, ICE[2], 0.12 + night * 0.4);
  });
  // the Tail Star, shining up out of the mirror pool (the sky over it is empty); a shimmer crossing the ice
  if (S_VIS(cam, width)) {
    const S = L.SUMMIT;
    const [sx, sy] = STAR_AT(S);
    const b = 0.75 + 0.25 * Math.sin(time * 1.7);
    twinkle(ctx, S.x0 + sx, S.y + sy, 4.6 * b, 1, '#fff8d8');
    glow(ctx, S.x0 + sx, S.y + sy, 18, '#fff2b0', 0.5 * b);
    const u = pmod(time / 5, 1);
    const px = S.p0 + 10 + u * (S.p1 - S.p0 - 20);
    ctx.fillStyle = rgba('#ffffff', 0.35 * Math.sin(u * Math.PI));
    ctx.beginPath();
    ctx.ellipse(px, S.y + 1, 10, 1.2, 0, 0, TAU);
    ctx.fill();
  }
  // the cloud column rising from the cloud arch toward the Sky Garden
  for (const d of L.DOORS) {
    if (d.kind === 'sky' && vis(cam, width, d.x - 80, d.x + 80) && visY(cam, d.y - 260, d.y + 20)) {
      for (let q = 0; q < 7; q++) {
        const u = pmod(time / 5 + q / 7, 1);
        puff(ctx, d.x + Math.sin(u * 5 + q) * 10, d.y - 70 - u * 180, 12 + u * 16, 0.7 * Math.sin(u * Math.PI), '#ffffff');
      }
      glow(ctx, d.x, d.y - 50, 60, '#ffffff', 0.3 + 0.1 * Math.sin(time * 1.3));
    }
    if (d.kind === 'springs' && vis(cam, width, d.x - 80, d.x + 120) && visY(cam, d.y - 200, d.y + 20)) {
      for (let q = 0; q < 5; q++) {
        const u = pmod(time / 4.4 + q / 5, 1);
        puff(ctx, d.x + 8 + u * 30 + Math.sin(u * 6 + q) * 6, d.y - 40 - u * 90, 7 + u * 14, 0.55 * Math.sin(u * Math.PI), '#fff4ec');
      }
      glow(ctx, d.x + 50, d.y - 74, 16, '#ffd890', 0.6 + 0.15 * Math.sin(time * 3.1) + night * 0.3);
      glow(ctx, d.x, d.y - 40, 60, WARM[2], 0.2 + night * 0.25);
    }
  }
  ctx.restore();
}
const S_VIS = (cam, width) => L.SUMMIT && vis(cam, width, L.SUMMIT.p0, L.SUMMIT.p1) && visY(cam, L.SUMMIT.y - 20, L.SUMMIT.y + 20);

// ---------- in front of the walkers ----------
// The warm pond's water over whoever wades in it: a teal skin up to their ankles, its bright line rippling, rounded
// in at the beaches.
export function drawPeakFront(ctx, map, cam, width, height, time) {
  if (!isPeak(map)) return;
  use(map);
  const F = L.FLOOR;
  if (!F || !vis(cam, width, F.b0, F.b1) || !visY(cam, F.y - 30, F.y + 30)) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const top = F.y + POND.surf;
  const bot = F.y + POND.lip + 4;
  const a = F.b0 + 6;
  const b = F.b1 - 6;
  ctx.beginPath();
  ctx.moveTo(a, top + 3);
  ctx.quadraticCurveTo(a + 8, top, a + 22, top);
  for (let x = a + 22; x <= b - 22; x += 12) ctx.lineTo(x, top + Math.sin(x * 0.08 + time * 2.2) * 0.8);
  ctx.lineTo(b - 22, top);
  ctx.quadraticCurveTo(b - 8, top, b, top + 3);
  ctx.quadraticCurveTo(b - 6, bot, b - 26, bot);
  ctx.lineTo(a + 26, bot);
  ctx.quadraticCurveTo(a + 6, bot, a, top + 3);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, top, 0, bot);
  g.addColorStop(0, rgba(WATER[2], 0.72));
  g.addColorStop(1, rgba(WATER[4], 0.85));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba(WATER[5], 0.6);
  ctx.lineWidth = 1;
  ctx.stroke();
  // its bright line and little ripple marks sliding along
  ctx.strokeStyle = rgba('#ffffff', 0.85);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(a + 22, top + 1);
  ctx.lineTo(b - 22, top + 1);
  ctx.stroke();
  for (let k = 0; k < 5; k++) {
    const u = pmod(time / 6 + k / 5, 1);
    const x = a + 30 + u * (b - a - 60);
    ctx.strokeStyle = rgba('#ffffff', 0.6 * Math.sin(u * Math.PI));
    ctx.beginPath();
    ctx.moveTo(x - 6, top + 5 + (k % 2) * 3);
    ctx.quadraticCurveTo(x, top + 3 + (k % 2) * 3, x + 6, top + 5 + (k % 2) * 3);
    ctx.stroke();
  }
  ctx.restore();
}
