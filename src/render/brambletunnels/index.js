// The Bramble Tunnels (Rootwood Hollow's third room; data/maps/hollow3.js, `painted: 'brambletunnels'`): down in the
// earth under the oldest tree's roots. Built 2026-11-29 from the player's OK'd concept; repainted from scratch 2026-12-15
// (the player: "We need to polish the dungeon rooms now, heavily polish it, with no mistakes, needs to feel alive and
// lively fitting the dungeon it self"): the earth is cut through like a cake, and everyone in it is at home.
//   layout.js   where everything stands, and how each thing lives
//   earth.js    the burrows' back wall and the soil under each floor: its layers, stones, lost things and passages
//   pieces.js   the great roots, the floors, the stump house, the moles' rooms, the bramble, the deep's caps and pools, the doors
//   folk.js     the Sprouts and their cocoons, the moles, the dormice
//   life.js     the passages' ants and worms, lanterns, blossoms, spores, the knotted roots you climb
// and here, what's drawn when:
//   drawBrambleBack     the earth (scenery.js, in place of a sky)
//   drawBrambleGround   behind the walkers (scenery.js BEHIND_GROUND; the floor is painted)
//   drawBrambleLedge    the floors (terrain.js): 'btRoot', 'btEarth'
//   drawBrambleRope     the knotted roots (scenery.js drawRopes, `look.ropes: 'btRoot'`)
//   drawBrambleObject   a Sprout in its cocoon, and it leaping into line behind you (scene.js; world/dungeon.js)
// The scene tells it who's walking (map.btMovers, the hero first), how long ago each Sprout was freed (map.btHome,
// seconds, the first freed first) and whether the way on is open (map.btOpen, map.btOpenAt): scene.js drawDungeonBack.
import { phase } from '../phase.js';
import { cr, poly, clamp, lerp, smoothU } from '../bossart/kit.js';
import { stirrer } from '../paintedprops.js';
import { drawCarved, carvedWidth } from '../canopydoor/carve.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import hollow3 from '../../data/maps/hollow3.js';
import { ID, GROUND, SIZE, WEST, EAST, HOUSE, GRANNY, WINDOWS, BURROWS, LANTERNS, FAR, ROOTS, STEMS, HAMMOCK, POOLS, GIANTS, LEAVES, TUFTS, SIGN, PASSAGES, ceilY } from './layout.js';
import { drawEarth } from './earth.js';
import { rootPiece, rootFloorPiece, earthFloorPiece, deepFloorPiece, housePiece, barsPiece, postPiece, washPiece, signPiece, roomPiece, stemPiece, stemSpots, petalPiece, giantPiece, poolPiece, doorPath, peekPiece, stoneArchPiece, wreathPiece, barPiece, BAR_N, farPts, farPiece, bend, bendPath, farLipPiece, farMolePiece, tuftPiece, mugwortPiece, lanternPiece } from './pieces.js';
import { JOIN, stroke, drawSprout, drawCocoon, drawBedroom, drawPantry, drawShed, drawHammock, drawGranny } from './folk.js';
import { drawPassage, drawRootlet, drawBlossom, drawLantern, drawSpores, drawPoolLife, drawKnottedRoot } from './life.js';

const S = stirrer({ band: 70, fade: 1.3 });
const FLOORS = [300, 560, 820, GROUND];
const HS = 0.88; // the stump house's size
let VH = 360;
let walked = 0; // how briskly the hero is walking, eased
const youOf = (map) => map.btMovers?.[0] ?? null;

// ---------- The earth ----------
export function drawBrambleBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  VH = height;
  S.tick(time, map.btMovers);
  walked += (Math.min(1, Math.abs(youOf(map)?.vx ?? 0) / 90) - walked) * 0.12;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawEarth(ctx, cam, width, height);
  // each level's own light: lamplight, hearths, green shade, the pools
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, rx, ry, c, a] of [[420, 210, 420, 120, '#c87a38', 0.2], [1350, 210, 420, 130, '#d88a40', 0.22], [900, 480, 900, 110, '#c8702c', 0.16], [700, 740, 420, 100, '#8a58a0', 0.2], [1500, 740, 400, 100, '#8a58a0', 0.2], [860, 1040, 420, 150, '#2c9ca4', 0.34], [1380, 1040, 400, 150, '#2c9ca4', 0.34], [160, 1000, 260, 130, '#2c8c98', 0.26]]) {
    if (x + rx > cam.x && x - rx < cam.x + width && y + ry > cam.y && y - ry < cam.y + height) glow(ctx, x, y, rx, c, a * (1 + 0.12 * Math.sin(time * 0.8 + x)), ry);
  }
  ctx.restore();
  ctx.restore();
}

// ---------- The stump house ----------
// (the rest of the family's in: at every Sprout freed another of them puts a light on and waves)
function drawHouse(ctx, map, time) {
  const { x, y } = HOUSE;
  const home = (map.btHome ?? []).map((t) => smoothU(clamp((t - JOIN) / 0.8, 0, 1)));
  // its washing
  const line = (u) => [1500 + u * 112, 300 - 88 + 15 * Math.sin(Math.PI * u) + 1.4 * Math.sin(time * 1.3 + u * 3)];
  for (const px of [1500, 1612]) at(ctx, postPiece(), px, y);
  ctx.lineCap = 'round';
  const L = [];
  for (let k = 0; k <= 14; k++) L.push(line(k / 14));
  stroke(ctx, L, '#4a2c20', 2.4);
  stroke(ctx, L, '#e8c898', 1.2);
  for (let k = 0; k < 4; k++) {
    const [wx, wy] = line(0.16 + k * 0.225);
    const e = S.at(`w${k}`, wx, y, 44);
    at(ctx, washPiece(k), wx, wy, 0.07 * Math.sin(time * 1.5 - k * 0.8) + e * 0.22 * Math.sin(time * 6 - k));
  }
  drawGranny(ctx, GRANNY.x, GRANNY.y, time, S.at('gran', GRANNY.x, y, 90), map.btOpen);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(HS, HS);
  // smoke, in soft round puffs
  for (let k = 0; k < 6; k++) {
    const u = (time * 0.13 + k / 6) % 1;
    ctx.fillStyle = `rgba(255,240,226,${0.5 * Math.sin(Math.PI * u ** 0.6)})`;
    ctx.beginPath();
    ctx.arc(47 + 9 * Math.sin(u * 5 + time * 0.3) + u * 10, -244 - u * 26, 3 + u * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  at(ctx, housePiece(), 0, 0);
  const size = 60 / carvedWidth('SPROUTS', 1);
  drawCarved(ctx, 'SPROUTS', 0, -68 + size / 2, size);
  WINDOWS.forEach(([wx, wy], i) => {
    const a = home[i] ?? 0;
    if (a > 0) {
      glow(ctx, wx, wy, 46, '#ffd47a', a * (0.6 + 0.06 * Math.sin(time * 2.1 + i)));
      ctx.save();
      ctx.beginPath();
      ctx.arc(wx, wy, 13.2, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe6a0';
      ctx.fillRect(wx - 14, wy - 14, 28, 28);
      glow(ctx, wx, wy - 4, 18, '#fffbe0', 0.9);
      const j = Math.abs(Math.sin(phase(null, `bt:hop${i}`, time, map.btOpen ? 4.4 : 2) + i * 1.3));
      drawSprout(ctx, wx, wy + 18 + (1 - a) * 20 - j * (map.btOpen ? 4 : 1.4), time, { face: map.btOpen ? 1 : 0, wave: 1, ph: i * 2.1, k: 0.72 });
      ctx.restore();
    }
    at(ctx, barsPiece(), wx, wy);
  });
  ctx.restore();
}

// ---------- The two doors ----------
const BUDS = [[-45, -62, -0.6], [-24, -106, -0.3], [24, -106, 0.3], [44, -62, 0.6]];
function drawWest(ctx, time) {
  ctx.save();
  ctx.translate(WEST.x, WEST.y);
  ctx.save();
  ctx.clip(doorPath());
  at(ctx, peekPiece(false), 0, 0);
  glow(ctx, -8, -62, 40, '#fff0b8', 0.55 + 0.1 * Math.sin(time * 5.1) + 0.06 * Math.sin(time * 8.3));
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.12 + k / 5) % 1;
    glow(ctx, -22 + hash(k) * 44 + 3 * Math.sin(time + k * 2), -4 - u * 76, 2.8, '#fff4c8', Math.sin(u * Math.PI) * 0.9);
  }
  ctx.restore();
  at(ctx, stoneArchPiece(), 0, 0);
  ctx.restore();
}
function drawEast(ctx, map, time) {
  const open = map.btOpen ? smoothU(clamp((time - (map.btOpenAt ?? -9)) / 1.6, 0, 1)) : 0;
  ctx.save();
  ctx.translate(EAST.x, EAST.y);
  ctx.save();
  ctx.clip(doorPath());
  at(ctx, peekPiece(true), 0, 0);
  for (const [k, x, y] of [[0, -16, -70], [1, -8, -54], [2, -20, -40], [3, 18, -40], [4, 0, -80]]) glow(ctx, x, y, 4, '#ffffff', 0.5 + 0.5 * Math.sin(time * 1.7 + k * 2));
  if (open < 1) {
    ctx.fillStyle = `rgba(26,14,44,${0.4 * (1 - open)})`;
    ctx.fillRect(-50, -110, 100, 130);
    // the bramble across it, each stem drawn back its own way
    for (let v = 0; v < BAR_N; v++) {
      const s = v % 2 ? 1 : -1;
      const b = 0.7 * Math.sin(time * 1.1 + v * 1.4);
      const u = clamp(open * 1.5 - v * 0.1, 0, 1);
      at(ctx, barPiece(v), s * u * 78 + b * 0.4, (v > 2 ? -1 : 0.3) * u * 60 + b, s * u * 0.5);
    }
  }
  ctx.restore();
  at(ctx, wreathPiece(), 0, 0);
  // a bud for each Sprout, opening as it's freed
  BUDS.forEach(([x, y, r], i) => {
    const t = map.btHome?.[i];
    const o = t == null ? 0 : smoothU(clamp(t / 1.1, 0, 1));
    if (o > 0) glow(ctx, x, y, 26, '#ffc0dc', o * (0.6 + 0.12 * Math.sin(time * 2 + i)));
    drawBlossom(ctx, x, y, r + 0.06 * Math.sin(time * 1.2 + i * 2), o, 1.15 + 0.2 * Math.sin(o * Math.PI));
  });
  if (open > 0) glow(ctx, 0, -44, 84, '#d8ccff', 0.42 * open);
  ctx.restore();
}

// ---------- The tunnels further in ----------
function drawFar(ctx, F, time) {
  const s = F.x * 0.37;
  ctx.save();
  ctx.translate(F.x, F.y);
  at(ctx, farPiece(F), 0, 0);
  ctx.save();
  ctx.clip(poly(farPts(F.rx, F.ry, F.x)));
  const c = F.cool ? '#a8f4ff' : '#ffdc98';
  const [near1, end] = [bend(F, 1), bend(F, 4)];
  glow(ctx, end.x, 0, F.rx * 0.6, c, 0.5 + 0.08 * Math.sin(time * 4.3 + s) + 0.05 * Math.sin(time * 7.1 + s), F.ry * 0.7);
  // a little lamp on the first beam
  const [lx, ly] = [near1.x - near1.d * near1.w * 0.45, near1.top * 0.6];
  const sw = 0.12 * Math.sin(time * 1.3 + s);
  glow(ctx, lx - sw * 8, ly + 10, 20, c, 0.8 + 0.1 * Math.sin(time * 5 + s));
  ctx.strokeStyle = F.cool ? '#2a2450' : '#42221e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx - sw * 8, ly + 8);
  ctx.stroke();
  ctx.fillStyle = '#fffbe0';
  ctx.beginPath();
  ctx.ellipse(lx - sw * 8, ly + 10.4, 2.3, 2.9, 0, 0, Math.PI * 2);
  ctx.fill();
  // (by it goes, one way and then the other, with a good while between)
  const q = time / 17 + hash(s);
  const u = (q % 1) / 0.42;
  if (u < 1) {
    const b = bend(F, 2);
    const d = Math.floor(q) % 2 ? -1 : 1;
    const x = b.x + d * (u * 2 - 1) * (b.w + 20);
    const y = b.floor + 0.5 - Math.abs(Math.sin(time * 5)) * 1.1;
    ctx.save();
    ctx.clip(bendPath(F, 2));
    glow(ctx, x + d * 9, y - 6, 18, '#fff0b0', 0.85);
    at(ctx, farMolePiece(F.cool), x, y, 0.05 * Math.sin(time * 5), d * 0.62, 0.62);
    ctx.restore();
  }
  for (let k = 0; k < 4; k++) {
    const v = (time * 0.1 + k / 4 + hash(k + s)) % 1;
    glow(ctx, (hash(k * 3 + s) - 0.5) * F.rx * 1.4, F.ry * 0.5 - v * F.ry * 1.2, 2.6, c, Math.sin(v * Math.PI) * 0.8);
  }
  ctx.restore();
  at(ctx, farLipPiece(F), 0, 0);
  ctx.restore();
}

// ---------- Behind the walkers ----------
let under = null;
const UNDER2 = () => {
  if (!under) {
    under = new Path2D();
    under.moveTo(-20, GROUND);
    for (let x = -20; x <= 1820; x += 10) under.lineTo(x, ceilY(2, x) - 1);
    under.lineTo(1820, GROUND);
    under.closePath();
  }
  return under;
};
// where a lantern hangs from: the soil's underside, or the great root under it there
const HANGS = LANTERNS.map(([x, l]) => {
  let y = ceilY(l, x);
  for (const r of ROOTS) for (const [a, b] of cr(r.pts, false, 14)) if (Math.abs(a - x) < 8 && Math.abs(b - y) < 90) y = Math.max(y, b + Math.min(...r.w) * 0.4);
  return y;
});
const ROOT_LINES = ROOTS.map((r) => cr(r.pts, false, 14));
const CORDS = [...hollow3.ropes.map((r) => r.x), ...LANTERNS.map((l) => l[0]), ...hollow3.spawns.map((p) => p.x)];
// rootlets off each one's underside, every fifty or so along the thick of it
const DEW = ROOTS.map((r, i) => {
  const c = ROOT_LINES[i];
  const o = [];
  for (let k = 0, x = 60 + hash(i) * 40; x < SIZE.w - 40; x += 34 + hash(k + i * 7) * 46, k++) {
    const j = c.findIndex((p) => p[0] >= x);
    const u = j / c.length;
    if (j < 1 || u < 0.2 || u > 0.8 || c[j][1] < 30) continue;
    // (none against a rope, a lantern's cord or a spider's root)
    if (CORDS.some((v) => Math.abs(v - x) < 22)) continue;
    o.push([x, c[j][1] + lerp(r.w[0], r.w[1], u) / 2 - 1, k + i * 50]);
  }
  return o;
});
export function drawBrambleGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  const you = youOf(map);
  const seen = (x0, x1, y0, y1) => x1 > cam.x && x0 < cam.x + width && y1 > cam.y && y0 < cam.y + VH;
  const near = (x, y, rx = 40, up = 60) => seen(x - rx, x + rx, y - up, y + 20);
  const tx = you?.x ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const F of FAR) if (near(F.x, F.y, F.rx + 20, F.ry + 20) || near(F.x, F.y + F.ry, F.rx + 20)) drawFar(ctx, F, time);
  for (const p of PASSAGES) if (seen(p.x0, p.x1, p.y - 24, p.y + 20)) drawPassage(ctx, p, time);
  for (const B of BURROWS) {
    if (!near(B.x, B.y, 120, 170)) continue;
    at(ctx, roomPiece(B.id), B.x, B.y);
    const e = S.at(B.id, B.x, B.y, 110);
    if (B.id === 'bed') drawBedroom(ctx, B.x, B.y, time, e);
    else if (B.id === 'pantry') drawPantry(ctx, B.x, B.y, time, e);
    else drawShed(ctx, B.x, B.y, time, e, tx);
  }
  // his great roots, and his dreams going along them as slow light
  ROOTS.forEach((r, i) => {
    const ys = r.pts.map((p) => p[1]);
    if (!seen(r.pts[0][0], r.pts[r.pts.length - 1][0], Math.min(...ys) - 50, Math.max(...ys) + 60)) return;
    at(ctx, rootPiece(i), 0, 0);
    const c = ROOT_LINES[i];
    for (const [x, y, n] of DEW[i]) if (near(x, y, 20, 10) || near(x, y + 60, 20)) drawRootlet(ctx, x, y, n, time, S.at(`d${n}`, x, FLOORS.find((f) => f > y), 36), i > 3 && i !== 5);
    const u = (time * 0.11 + i * 0.37) % 1.4;
    for (let k = 0; k < 9; k++) {
      const v = u - k * 0.022;
      if (v <= 0 || v >= 1) continue;
      const f = v * (c.length - 1);
      const [a, b] = [c[Math.floor(f)], c[Math.min(c.length - 1, Math.floor(f) + 1)]];
      const q = f - Math.floor(f);
      glow(ctx, lerp(a[0], b[0], q), lerp(a[1], b[1], q), 18 - k, i > 2 ? '#a8f0e0' : '#ffd890', 0.36 * (1 - k / 9) * Math.sin(v * Math.PI));
    }
  });
  if (seen(HOUSE.x - 140, 1630, 40, 320)) drawHouse(ctx, map, time);
  if (near(WEST.x, WEST.y, 80, 140)) drawWest(ctx, time);
  // the bramble, its blossoms opening and closing as it breathes, and wide as someone passes
  if (seen(0, 1830, 610, 840)) {
    // (its tops go up into the soil, so they're cut to its underside)
    ctx.save();
    ctx.clip(UNDER2());
    STEMS.forEach((pts, i) => {
      const xs = pts.map((p) => p[0]);
      if (!seen(Math.min(...xs) - 30, Math.max(...xs) + 30, 610, 840)) return;
      at(ctx, stemPiece(i), 0, 0);
      for (const [x, y, a, n] of stemSpots(i)) {
        const e = S.at(`s${n}`, x, 820, 70);
        const o = clamp(0.5 + 0.34 * Math.sin(time * 0.6 + n) + e * 0.6, 0, 1);
        if (e > 0.05) glow(ctx, x, y, 20, '#ffc6e0', e * 0.5);
        drawBlossom(ctx, x, y - 2, a * 0.2 + 0.1 * Math.sin(time * 0.9 + n) + e * 0.2 * Math.sin(time * 7 + n), o, 0.86 + 0.3 * hash(n));
      }
    });
    ctx.restore();
    if (near(HAMMOCK.x, HAMMOCK.y, 80, 70) || near(HAMMOCK.x, HAMMOCK.y + 50, 80)) drawHammock(ctx, HAMMOCK, time, S.at('ham', HAMMOCK.x, 820, 110));
    // a petal let go now and then
    for (let k = 0; k < 9; k++) {
      const q = time * (0.1 + 0.03 * hash(k)) + hash(k + 3);
      const u = q % 1;
      const sp = STEMS[k % STEMS.length][2];
      const [x, y] = [sp[0] + (hash(k + Math.floor(q) * 5) - 0.5) * 90 + 14 * Math.sin(u * 8 + k), sp[1] + u * (814 - sp[1])];
      if (!near(x, y, 10, 10)) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, u * 8, (1 - u) * 6);
      at(ctx, petalPiece(), x, y, Math.sin(u * 9 + k) * 1.2 + k, 0.62);
      ctx.restore();
    }
  }
  // the deep
  if (cam.y + VH > 900) {
    for (const [x, h, r, v] of GIANTS) {
      if (!near(x, GROUND, r + 40, h + r + 30)) continue;
      const e = S.at(`g${x}`, x, GROUND, r + 24);
      const b = 0.5 + 0.5 * Math.sin(time * 1.1 + x);
      glow(ctx, x, GROUND - h, r * 2.5, v ? '#b49cff' : '#6cf0e0', 0.28 + 0.12 * b + 0.26 * e);
      // (it breathes; brushed, its cap nods)
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - r - 60, GROUND - h - r - 40, r * 2 + 120, h + r + 43);
      ctx.clip();
      at(ctx, giantPiece(h, r, v), x, GROUND + 1, 0.008 * Math.sin(time * 0.8 + x) + e * 0.025 * Math.sin(time * 6), 1 - 0.008 * Math.sin(time * 1.1 + x), 1 + 0.01 * Math.sin(time * 1.1 + x));
      ctx.restore();
      for (let k = 0; k < 7; k++) {
        const u = (time * (0.12 + 0.06 * hash(k)) + hash(k + x)) % 1;
        glow(ctx, x + (hash(k * 3 + x) - 0.5) * r * 1.8 + 5 * Math.sin(time + k), GROUND - h + r * 0.2 + u * h * 0.7, 3, v ? '#e4d8ff' : '#d0fff4', Math.sin(u * Math.PI) * (0.55 + 0.45 * e));
      }
    }
  }
  for (const u of map.updrafts ?? []) drawSpores(ctx, u, cam, VH, time, you && Math.abs(you.x - u.x) < u.w / 2 && you.y > u.top - 10 ? 1 : 0);
  LANTERNS.forEach(([x, l, drop], i) => {
    const top = HANGS[i];
    if (near(x, top + drop, 80, drop + 80)) drawLantern(ctx, x, top, drop, time, S.at(`l${i}`, x, FLOORS[l], 50), lanternPiece());
  });
  if (near(SIGN.x, SIGN.y, 60, 80)) {
    at(ctx, signPiece(), SIGN.x, SIGN.y);
    const size = 46 / carvedWidth('BURROWS', 1);
    drawCarved(ctx, 'BURROWS', SIGN.x + 1, SIGN.y - 42 + size / 2, size);
  }
  if (near(EAST.x, EAST.y, 90, 150)) drawEast(ctx, map, time);
  // the trail of mugwort leaves: a light running along it, each leaf the next one's lead
  LEAVES.forEach(([x, y], i) => {
    if (!near(x, y, 40, 50)) return;
    const e = S.at(`m${i}`, x, y, 40);
    const p = Math.max(0, Math.sin(time * 1.5 - i * 0.6)) ** 4;
    glow(ctx, x, y - 15, 34, '#b4ffb4', 0.34 + 0.4 * p + 0.2 * e);
    at(ctx, mugwortPiece(), x, y + 1, 0.05 * Math.sin(time * 1.2 + x) + e * 0.16 * Math.sin(time * 8), 1 + 0.06 * p);
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.3 + k / 3 + i * 0.2) % 1;
      glow(ctx, x - 8 + k * 8 + 3 * Math.sin(time + k), y - 18 - u * 26, 2.8, '#e2ffc8', Math.sin(u * Math.PI) * 0.8);
    }
  });
  for (const [x, y, k] of TUFTS) if (near(x, y, 30, 40)) {
    const e = S.at(`t${x}${y}`, x, y, 34);
    at(ctx, tuftPiece(k), x, y + 1, 0.03 * Math.sin(time * 1.1 + x) + e * 0.14 * Math.sin(time * 9), 1, 1 + 0.015 * Math.sin(time * 1.6 + x));
  }
  if (cam.y + VH > GROUND - 20) {
    at(ctx, deepFloorPiece(map.width), 0, GROUND);
    for (const P of POOLS) if (near(P.x, GROUND, 110, 160)) {
      glow(ctx, P.x, GROUND, 120, '#7ff0e0', 0.4 + 0.07 * Math.sin(time * 1.2 + P.x), 70);
      at(ctx, poolPiece(P.w), P.x, GROUND + 4);
      drawPoolLife(ctx, P, GROUND + 4, time, map.btMovers);
    }
  }
  // crumbs shaken out of the roof of the level below by someone walking over it
  const l = you ? FLOORS.findIndex((f) => Math.abs(f - you.y) < 5) + 1 : 0;
  if (walked > 0.06 && l > 0 && l < 4) for (let k = 0; k < 7; k++) {
    const u = (time * 0.9 + k / 7) % 1;
    const x = you.x + (hash(k + Math.floor(time * 0.9 + k / 7) * 3) - 0.5) * 70;
    ctx.fillStyle = `rgba(206,158,112,${walked * (1 - u) * 0.9})`;
    ctx.beginPath();
    ctx.ellipse(x, ceilY(l, x) + 3 + u * u * 66, 1.8, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // motes adrift: dust in the lamplight above, spore light below
  const [C, R] = [88, 74];
  for (let gy = Math.floor(cam.y / R) - 1; gy * R < cam.y + VH; gy++) for (let gx = Math.floor(cam.x / C) - 1; gx * C < cam.x + width; gx++) {
    const n = gx * 7.3 + gy * 13.7;
    const x = (gx + hash(n)) * C + 24 * Math.sin(time * (0.18 + 0.14 * hash(n + 1)) + n);
    const y = (gy + hash(n + 2)) * R + 18 * Math.sin(time * (0.22 + 0.1 * hash(n + 3)) + n * 2);
    glow(ctx, x, y, 2.3 + 1.6 * hash(n + 4), y < 590 ? '#ffe2a8' : y < 850 ? '#f4d0ff' : '#b8fff0', 0.14 + 0.6 * Math.sin(time * 0.8 + n * 3) ** 2);
  }
  ctx.restore();
}

// ---------- The floors ----------
export function drawBrambleLedge(ctx, x, y, w, style, cam = null) {
  const wx = x + (cam?.x ?? 0);
  const deep = y + (cam?.y ?? 0) > 700;
  at(ctx, style === 'btEarth' ? earthFloorPiece(Math.round(w)) : rootFloorPiece(Math.round(w), deep, wx < 1, wx + w > 1799), x, y);
}
export const drawBrambleRope = (ctx, r, cam, time, map) => drawKnottedRoot(ctx, r, cam, time, youOf(map));

// ---------- A Sprout in its cocoon (x, y on screen, at its foot; `to` its place in line behind you) ----------
export const drawBrambleObject = (ctx, o, x, y, time, now, to) => drawCocoon(ctx, o, x, y, time, now, to);
