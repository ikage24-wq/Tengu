// The Root Gate (Rootwood Hollow's fifth room; data/maps/hollow5.js, `painted: 'rootgate'`): the last climb before her
// heart. Built 2026-11-29 from the player's OK'd concept; repainted from scratch 2026-12-15 (the player: "We need to
// polish the dungeon rooms now, heavily polish it, with no mistakes, needs to feel alive and lively fitting the dungeon
// it self"): the heart beats just behind its door, and every root in the room runs out from there, so every beat is
// seen going out along them all.
//   layout.js   where everything stands, how each thing lives, and the heartbeat itself
//   wall.js     the woven wall
//   pieces.js   the great roots, the ledges, the floor and its pools, the door, the way back, the holes in the wood
//   folk.js     the mice and their syrup and pancakes, the magpie chick, the bookworm, the snail
//   life.js     the beat along the roots, beetles, pods, the sap falling and rising, her breath, the vines, the keys
// and here, what's drawn when:
//   drawRootGateBack    the weave (scenery.js, in place of a sky)
//   drawRootGateGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is painted)
//   drawRootGateLedge   the ledges (terrain.js, 'rgShelf')
//   drawRootGateRope    the vines (scenery.js drawRopes, `look.ropes: 'rgVine'`)
//   drawRootGateSap     the sap over the floor, in front of everyone (render/hollow.js)
//   drawAcornKey        a key a magpie dropped (scene.js)
// The scene tells it (scene.js drawDungeonBack): who's walking (map.rgMovers, the hero first), how many keys are in
// (map.rootKeys), whether the way on is open (map.rootGateOpen, map.rootGateAt) and how far the sap's up (map.sapRise).
import { clamp, smoothU, poly } from '../bossart/kit.js';
import { stirrer } from '../paintedprops.js';
import { drawCarved, carvedWidth } from '../canopydoor/carve.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { doorPath as wayPath, peekPiece } from '../brambletunnels/pieces.js';
import { ID, GROUND, SIZE, DOOR, LOCKS, WORDS, WEST, ROOTS, NOOKS, POOLS, PODS, TUFTS, VENT, pulse } from './layout.js';
import { drawWeave } from './wall.js';
import { rootPiece, shelfPiece, floorPiece, poolPiece, framePiece, leafPiece, barPiece, lockPiece, beyondPiece, doorPath, BANDR, SPRING, hoopPiece, featherPiece, nookPiece, nookPts, nookLipPiece, tuftPiece } from './pieces.js';
import { drawBeat, drawBeetles, drawPod, drawFall, drawPoolLife, drawPad, drawBreath, ventPiece, drawVine, drawMotes } from './life.js';
import { drawNest, drawBooks, drawStall, drawTap, drawBoat, drawSnail, drawBarrels } from './folk.js';

export { drawAcornKey } from './life.js';

const S = stirrer({ band: 70, fade: 1.3 });
let VH = 360;
const youOf = (map) => map.rgMovers?.[0] ?? null;

// ---------- The weave ----------
export function drawRootGateBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  VH = height;
  S.tick(time, map.rgMovers);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawWeave(ctx, cam, width, height);
  // the beat's light behind the door, and the sap's from below
  ctx.globalCompositeOperation = 'lighter';
  const b = pulse(time);
  glow(ctx, DOOR.x, DOOR.y - 80, 330 + 40 * b, '#ffa24a', 0.2 + 0.2 * b);
  for (const [x, y, rx, ry, a] of [[800, 1050, 520, 260, 0.3], [434, 1050, 320, 170, 0.22], [1190, 1050, 320, 170, 0.22], [1500, 1050, 200, 200, 0.16], [130, 800, 260, 120, 0.12]]) {
    if (x + rx > cam.x && x - rx < cam.x + width && y + ry > cam.y && y - ry < cam.y + height) glow(ctx, x, y, rx, '#ff9a38', a * (0.9 + 0.1 * Math.sin(time * 0.8 + x) + 0.16 * pulse(time, 1.1)), ry);
  }
  ctx.restore();
}

// ---------- The door ----------
// its sentence, letter by letter round the band: how far round it each one is (radians from the top), and its word
const LETTER = 17;
const LETTERS = (() => {
  const o = [];
  let d = 0;
  WORDS.forEach((w, i) => {
    for (const c of w) {
      const l = carvedWidth(c, LETTER);
      o.push({ c, w: i, d: d + l / 2 });
      d += l + 3.6;
    }
    d += 14;
  });
  for (const L of o) L.a = (L.d - (d - 17.6) / 2) / BANDR;
  return o;
})();
function drawDoor(ctx, map, time) {
  const open = map.rootGateOpen ? clamp((time - (map.rootGateAt ?? time)) / 2.2, 0, 1) : 0;
  const keys = map.rootKeys ?? 0;
  const full = (map.rgFull ??= [0, 0, 0]);
  full.forEach((v, i) => {
    full[i] = v + ((keys > i ? 1 : 0) - v) * 0.05;
  });
  const b = pulse(time);
  ctx.save();
  ctx.translate(DOOR.x, DOOR.y);
  ctx.save();
  ctx.clip(doorPath());
  if (open > 0) {
    at(ctx, beyondPiece(), 0, 0);
    glow(ctx, 0, -58, 60 + 26 * b, '#fffbe0', 0.6 + 0.4 * b);
    for (let k = 0; k < 10; k++) {
      const u = (time * 0.16 + k / 10) % 1;
      glow(ctx, (hash(k) - 0.5) * 150 * (0.3 + u), -56 + (hash(k + 5) - 0.3) * 80 * u, 2 + 3 * u, '#fffbe0', Math.sin(u * Math.PI));
    }
  }
  // the leaves, swinging in on their hinges
  const sw = smoothU(clamp((open - 0.3) / 0.7, 0, 1));
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * DOOR.hw, 0);
    ctx.transform(1 - sw * 0.86, -s * sw * 0.1, 0, 1, 0, 0);
    ctx.translate(-s * DOOR.hw, 0);
    at(ctx, leafPiece(s), 0, 0);
    if (sw > 0) {
      ctx.fillStyle = `rgba(40,16,20,${0.45 * sw})`;
      ctx.fillRect(s < 0 ? -DOOR.hw - 4 : 0, -DOOR.h - 4, DOOR.hw + 4, DOOR.h + 8);
    }
    ctx.restore();
  }
  // the beat showing through the carved heart, and down the split
  if (sw < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - sw;
    glow(ctx, 0, -68, 34 + 10 * b, '#ffb44e', 0.3 + 0.55 * b);
    glow(ctx, 0, -76, 12 + 3 * b, '#fff4c8', 0.18 + 0.6 * b);
    glow(ctx, 0, -70, 7, '#ffd67c', 0.25 + 0.5 * b, 80);
    ctx.restore();
  }
  // the bar across it: it draws back into the frame once the room's done
  const bar = smoothU(clamp(open / 0.34, 0, 1));
  if (bar < 1) {
    ctx.translate(bar * 208, 0);
    at(ctx, barPiece(), 0, LOCKS[0][1]);
    LOCKS.forEach(([x, y], i) => {
      if (full[i] > 0.02) glow(ctx, x, y, 26, '#ffdc80', full[i] * (0.6 + 0.3 * b));
      at(ctx, lockPiece(keys > i), x, y, 0, 1 + 0.25 * Math.sin(Math.PI * full[i]));
    });
  }
  ctx.restore();
  at(ctx, framePiece(), 0, 0);
  // her sentence: pale cuts, each word running full of sap as its key goes in; the last still to come
  for (const L of LETTERS) {
    ctx.save();
    ctx.translate(0, -SPRING);
    ctx.rotate(L.a);
    ctx.translate(0, -BANDR);
    const f = full[L.w] ?? 0;
    if (f < 0.99) drawCarved(ctx, L.c, 0, LETTER * 0.5, LETTER, 'ring');
    if (f > 0.01) {
      ctx.globalAlpha = f;
      // (the wood round it warmed dark, or pale gold on pale wood wouldn't show)
      const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 16);
      g.addColorStop(0, `rgba(176,72,12,${0.62 + 0.16 * b})`);
      g.addColorStop(1, 'rgba(176,72,12,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-16, -16, 32, 32);
      drawCarved(ctx, L.c, 0, LETTER * 0.5, LETTER, 'ember');
      glow(ctx, 0, 0, 9, '#ffb040', 0.25 + 0.3 * b);
    }
    ctx.restore();
  }
  if (open > 0) glow(ctx, 0, -60, 170, '#fff0b8', 0.4 * sw * (0.8 + 0.2 * b));
  ctx.restore();
}

// ---------- The way back ----------
const FEATHERS = [[-44, -54, 0], [-36, -74, 1], [44, -54, 1], [36, -74, 0]];
function drawWay(ctx, time, e) {
  ctx.save();
  ctx.translate(WEST.x, WEST.y);
  ctx.save();
  ctx.clip(wayPath());
  at(ctx, peekPiece(true), 0, 0);
  for (const [k, x, y] of [[0, -16, -70], [1, -8, -54], [2, -20, -40], [3, 18, -40], [4, 0, -80]]) glow(ctx, x, y, 4, '#ffffff', 0.5 + 0.5 * Math.sin(time * 1.7 + k * 2));
  ctx.restore();
  at(ctx, hoopPiece(), 0, 0);
  glow(ctx, 0, -40, 66, '#b4acff', 0.22 + 0.05 * Math.sin(time * 1.3));
  FEATHERS.forEach(([x, y, k], i) => at(ctx, featherPiece(k), x, y, 0.16 * Math.sin(time * 1.2 + i * 1.7) + e * 0.3 * Math.sin(time * 6 + i), Math.cos(time * 0.6 + i) * 0.25 + 0.75, 1));
  ctx.restore();
}

// ---------- Behind the walkers ----------
const spans = ROOTS.map((r) => {
  const xs = r.pts.map((p) => p[0]);
  const ys = r.pts.map((p) => p[1]);
  return [Math.min(...xs) - 60, Math.max(...xs) + 60, Math.min(...ys) - 60, Math.max(...ys) + 60];
});
export function drawRootGateGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  const you = youOf(map);
  const rise = map.sapRise ?? 0;
  const seen = (x0, x1, y0, y1) => x1 > cam.x && x0 < cam.x + width && y1 > cam.y && y0 < cam.y + VH;
  const near = (x, y, rx = 40, up = 60) => seen(x - rx, x + rx, y - up, y + 20);
  const spot = (x, y) => seen(x - 50, x + 50, y - 50, y + 50);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const N of NOOKS) {
    if (!seen(N.x - N.rx - 20, N.x + N.rx + 20, N.y - N.ry - 20, N.y + N.ry + 20)) continue;
    ctx.save();
    ctx.translate(N.x, N.y);
    glow(ctx, 0, 0, N.rx * 1.9, '#ffb460', 0.3 + 0.04 * Math.sin(time * 3 + N.x));
    at(ctx, nookPiece(N), 0, 0);
    ctx.save();
    ctx.clip(poly(nookPts(N)));
    const e = S.at(N.id, N.x, 560, 120);
    if (N.id === 'nest') drawNest(ctx, N, time, e, (you?.x ?? 0) - N.x);
    else drawBooks(ctx, N, time, e);
    ctx.restore();
    at(ctx, nookLipPiece(N), 0, 0);
    ctx.restore();
  }
  drawMotes(ctx, cam, width, VH, time);
  // the branches behind, then the great roots, the beat going out along each
  for (const i of [6, 7, 4, 5, 0, 1, 2, 3]) {
    if (!seen(...spans[i])) continue;
    at(ctx, rootPiece(i), 0, 0);
    drawBeat(ctx, i, time, spot);
  }
  drawBeetles(ctx, time, spot);
  if (cam.y + VH > GROUND - 160) {
    if (near(WEST.x, GROUND, 80, 150)) drawWay(ctx, time, S.at('way', WEST.x, GROUND, 70));
    at(ctx, floorPiece(), 0, GROUND);
    for (const P of POOLS) if (near(P.x, GROUND, P.w, 60)) at(ctx, poolPiece(P.w), P.x, GROUND);
  }
  if (seen(720, 880, 400, GROUND + 20)) drawFall(ctx, DOOR.x, DOOR.y + 22, GROUND, time, rise);
  if (cam.y + VH > GROUND - 160) {
    for (const P of POOLS) {
      if (!near(P.x, GROUND, P.w, 60)) continue;
      drawPoolLife(ctx, P, GROUND, time, map.rgMovers);
      const e = S.at(`pool${P.x}`, P.x, GROUND, 60);
      if (P.boat) drawBoat(ctx, P.x, GROUND + 6 - rise * 22, time, e);
      else if (P.fall) for (const s of [-1, 1]) drawPad(ctx, P.x + s * 44, GROUND + 5, 34, time, rise, e);
      else drawPad(ctx, P.x - 14, GROUND + 5, 46, time, rise, e);
    }
    if (near(VENT.x, GROUND, 70)) at(ctx, ventPiece(), VENT.x, GROUND);
  }
  for (const u of map.updrafts ?? []) drawBreath(ctx, u, cam, VH, time, you && Math.abs(you.x - u.x) < u.w / 2 && you.y > u.top - 10 ? 1 : 0);
  for (const [x, y, d] of PODS) if (seen(x - 80, x + 80, y - 20, y + d + 90)) drawPod(ctx, x, y, d, time, S.at(`p${x}`, x, y + 180, 60));
  if (near(DOOR.x, DOOR.y, 200, 240)) drawDoor(ctx, map, time);
  drawTap(ctx, time, near, S);
  drawStall(ctx, time, near, S);
  drawSnail(ctx, time, near, S, you);
  drawBarrels(ctx, time, near, S);
  for (const [x, y, k] of TUFTS) {
    if (!near(x, y, 30, 50)) continue;
    const e = S.at(`t${x},${y}`, x, y, 30);
    at(ctx, tuftPiece(k), x, y + 1, (k === 2 ? 0 : 0.035) * Math.sin(time * 1.1 + x) + e * (k === 2 ? 0.03 : 0.13) * Math.sin(time * 7 + x));
    if (k === 3) glow(ctx, x + 2, y - 18, 26, '#ffd890', 0.4 + 0.25 * pulse(time, Math.hypot(x - DOOR.x, y - DOOR.y) / 620) + e * 0.2);
  }
  ctx.restore();
}

// ---------- The ledges, the vines, the sap over the floor ----------
export function drawRootGateLedge(ctx, x, y, w, style, time, cam = null) {
  const wx = x + (cam?.x ?? 0);
  at(ctx, shelfPiece(Math.round(w), wx < 1, wx + w > SIZE.w - 1), x, y);
}
export const drawRootGateRope = (ctx, r, cam, time, map) => drawVine(ctx, r, cam, time, youOf(map));
export { drawSapRise as drawRootGateSap } from './life.js';
