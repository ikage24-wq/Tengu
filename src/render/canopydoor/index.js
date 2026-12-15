// The Canopy Door (Rootwood Hollow's first room; data/maps/hollow1.js, `painted: 'canopydoor'`): inside the oldest tree,
// from the knothole door high in its trunk down to the sap well among its roots. Built 2026-11-29 from the player's OK'd
// concept; repainted from scratch 2026-12-15 (the player: "We need to polish the dungeon rooms now, heavily polish it,
// with no mistakes, needs to feel alive and lively fitting the dungeon it self"): the tree is asleep and alive, its sap
// going up the walls like a slow heartbeat, its dreams floating up out of the well, small sleepers in every nook.
//   layout.js   where everything stands, and how each thing lives
//   paint.js    the colours, the soft light, ways of painting this wood and moss
//   wall.js     the trunk's wall: one field of grain for the whole room, parting round every gap, ring and knot
//   pieces.js   the limbs, shelf fungus and leaf, the cut branches, trumpets, well, roots and doors
//   plants.js   glowcaps, sleepbells, curled ferns, vines, hanging moss, the nest
//   carve.js    words cut into the wood with a knife: the rings', the trumpets', the mat's
//   life.js     the owls, the small lives on the rings, the dreams, the sap's light, what shows through the gaps
// and here, what's drawn when:
//   drawCanopyBack     the wall and everything in it (scenery.js, in place of a sky)
//   drawCanopyGround   behind the walkers (scenery.js BEHIND_GROUND; the floor is painted)
//   drawCanopyLedge    the floors (terrain.js): 'cdLimb', 'cdFungus', 'cdLeaf'
//   drawCanopyVine     the vines you climb (scenery.js drawRopes, `look.ropes: 'cdVine'`)
//   drawCanopyObject   a Listening Trumpet: his word is carved over it as you listen (scene.js; world/dungeon.js)
// The scene tells it who's walking (map.cdMovers, the hero first), which trumpets are heard (map.cdHeard, by their x)
// and whether the way out is open (map.cdOpen, map.cdOpenAt): scene.js drawDungeonBack.
import { TAU, poly, rgba, clamp, smoothU } from '../bossart/kit.js';
import { stirrer } from '../paintedprops.js';
import { ID, GROUND, DOOR, OUT, HOLES, RINGS, SPOUT, WELL, VEINS, CAPS, FERNS, BELLS, NEST } from './layout.js';
import { SAP, hash, at, glow } from './paint.js';
import { drawWall, lipPiece, holePts } from './wall.js';
import { ringPiece, limbPiece, fungusPiece, leafPiece, bugPiece, matPiece, nightPiece, cloudPiece, treesPiece, DOORLIP, trumpetPiece, spoutPiece, fallPiece, poolPiece, rootPiece, ROOT_N, floorPiece, outPath, peekPiece, archPiece, weavePiece, WEAVE_N, beadPiece } from './pieces.js';
import { drawCaps, drawBells, drawFern, drawStrand, drawIvy, nestPiece, drawCanopyVine as vine } from './plants.js';
import { drawCarved, carvedWidth } from './carve.js';
import { drawDeep, drawRingLife, drawDreams, drawVein, drawOwl } from './life.js';

const S = stirrer({ band: 60, fade: 1.3 });
let VH = 360;
let walked = 0; // how briskly the hero is walking, eased (shelf fungus puffs under quick feet)
const heardOf = (map, x) => map.cdHeard?.[x] ?? 0;
const youOf = (map) => map.cdMovers?.[0] ?? null;

// ---------- The moon's light through the knothole ----------
const BEAMS = new Map();
function beam(i) {
  let c = BEAMS.get(i);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 440;
    c.height = 420;
    const g = c.getContext('2d');
    g.scale(0.5, 0.5);
    g.filter = 'blur(7px)';
    const [a, w0, w1] = [[-46, 34, 92], [4, 46, 130], [56, 22, 64]][i];
    const gr = g.createLinearGradient(60, 60, 720, 760);
    for (const [o, k] of [[0, 0.5], [0.3, 0.3], [0.7, 0.13], [1, 0]]) gr.addColorStop(o, `rgba(176,196,255,${k})`);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(90 + a * 0.7 - w0 * 0.7, 100 - a * 0.7 + w0 * 0.7);
    g.lineTo(90 + a * 0.7 + w0 * 0.7, 100 - a * 0.7 - w0 * 0.7);
    g.lineTo(740 + a * 1.4 + w1 * 0.7, 780 - a * 1.1 - w1 * 0.7);
    g.lineTo(740 + a * 1.4 - w1 * 0.7, 780 - a * 1.1 + w1 * 0.7);
    g.closePath();
    g.fill();
    BEAMS.set(i, c);
  }
  return c;
}
function drawDoorNight(ctx, cam, width, height, time) {
  ctx.save();
  ctx.translate(DOOR.x, DOOR.y);
  ctx.clip(poly(holePts(DOORLIP, 2)));
  const px = clamp((cam.x + width / 2 - DOOR.x) * 0.06, -22, 22);
  const py = clamp((cam.y + height / 2 - DOOR.y) * 0.05, -12, 12);
  at(ctx, nightPiece(), px, py);
  for (let k = 0; k < 8; k++) glow(ctx, -70 + hash(k + 2) * 140 + px, -88 + hash(k + 20) * 90 + py, 3.4, '#fffbe8', 0.4 + 0.6 * Math.sin(time * (1.2 + hash(k)) + k * 2) ** 2);
  // a star falls every quarter of a minute
  const f = (time % 15) / 0.9;
  if (f < 1) for (let k = 0; k < 9; k++) glow(ctx, 60 - f * 110 + k * 5 + px, -86 + f * 46 - k * 2.1 + py, 4 - k * 0.35, '#fffdf0', Math.sin(f * Math.PI) * (1 - k / 9));
  for (const [v, y, sp, o, k] of [[1, -38, 5, 0, 1], [0, -70, 3.4, 130, 0.8], [0, -10, 7, 60, 1.1]]) at(ctx, cloudPiece(v), ((time * sp + o) % 260) - 130 + px * 0.7, y + py * 0.7, 0, k);
  at(ctx, treesPiece(0), px * 0.6 + 2 * Math.sin(time * 0.5), 62 + py * 0.5);
  at(ctx, treesPiece(1), px * 0.25 + 3 * Math.sin(time * 0.7 + 1), 84 + py * 0.2);
  for (let k = 0; k < 5; k++) glow(ctx, -60 + hash(k + 40) * 120 + Math.sin(time * 0.7 + k * 2) * 9, 70 + Math.sin(time * 0.9 + k) * 7, 4.5, '#d8ff9a', 0.5 + 0.5 * Math.sin(time * 1.9 + k * 2.4));
  ctx.restore();
}

// ---------- His words, in the wall over each trumpet ----------
// As you listen each is cut into the wood, stroke by stroke, chips flying from the knife; heard whole, the sap runs into
// it and it stays, glowing with the tree's own slow breath.
const FULL = new Map();
function drawWord(ctx, o, heard, time) {
  if (heard <= 0) {
    FULL.delete(o);
    return;
  }
  const [x, y, size] = [o.x - 24, o.y - 148, 19];
  if (heard < 1) {
    FULL.delete(o);
    const tip = drawCarved(ctx, o.word, x, y, size, 'wall', heard / 0.9);
    if (tip) for (let k = 0; k < 6; k++) {
      const u = (time * 1.7 + k / 6) % 1;
      const s = hash(k * 3 + 1) - 0.4;
      ctx.save();
      ctx.translate(tip[0] + s * 34 * u, tip[1] - 16 * u + 44 * u * u);
      ctx.rotate(u * 7 * (s > 0 ? 1 : -1) + k);
      ctx.globalAlpha = 1 - u * u;
      ctx.fillStyle = k % 2 ? '#f2cf98' : '#d89a5c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.6, 1.1, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    return;
  }
  if (!FULL.has(o)) FULL.set(o, time);
  const a = smoothU(clamp((time - FULL.get(o)) / 1.2, 0, 1));
  glow(ctx, x, y - size / 2, 54, '#ffb84a', a * (0.4 + 0.1 * Math.sin(time * 1.3)), 28);
  drawCarved(ctx, o.word, x, y, size, 'wall');
  ctx.globalAlpha = a;
  drawCarved(ctx, o.word, x, y, size, 'sap');
  ctx.globalAlpha = 1;
}

// ---------- The trunk's inner wall ----------
export function drawCanopyBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  VH = height;
  S.tick(time, map.cdMovers);
  const you = youOf(map);
  walked += (Math.min(1, Math.abs(you?.vx ?? 0) / 90) - walked) * 0.12;
  const seen = (x, y, rx, ry = rx) => x + rx > cam.x && x - rx < cam.x + width && y + ry > cam.y && y - ry < cam.y + height;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawWall(ctx, cam, width, height);
  // the floors' shadows on it
  for (const p of map.platforms) if (!p.drift && seen(p.x + p.w / 2, p.y + 40, p.w * 0.6, 60)) glow(ctx, p.x + p.w / 2, p.y + 34, p.w * 0.6, '#1c0a12', 0.5, 52);
  // the sap's own light, breathing
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (seen(WELL.x, 960, 560, 380)) glow(ctx, WELL.x, 980, 560, '#e8822a', 0.3 + 0.07 * Math.sin(time * 0.9), 360);
  ctx.restore();
  for (const v of VEINS) {
    const lit = heardOf(map, v.to);
    drawVein(ctx, `a${v.to}`, v.pts, cam, width, height, time, lit);
    drawVein(ctx, `b${v.to}`, v.on, cam, width, height, time, lit >= 1 ? 1 : 0, 0.72);
  }
  // through the gaps in it, and the bark rolled round each
  for (const h of HOLES) if (seen(h.x, h.y, h.rx + 30, h.ry + 30)) drawDeep(ctx, h, cam, width, height, time, S, you);
  const door = seen(DOOR.x, DOOR.y, 140, 150);
  if (door) drawDoorNight(ctx, cam, width, height, time);
  for (const h of HOLES) if (seen(h.x, h.y, h.rx + 40, h.ry + 40)) at(ctx, lipPiece(h, h.id === 'spring' ? '#b8fff0' : '#ffd8a0'), h.x, h.y);
  if (door) {
    at(ctx, lipPiece(DOORLIP), DOOR.x, DOOR.y);
    // ivy hanging across its brow, stirred as someone comes through
    const e = S.at('ivy', DOOR.x, 300, 90);
    for (let k = 0; k < 7; k++) {
      const a = -2.62 + k * 0.35;
      drawIvy(ctx, DOOR.x + Math.cos(a) * (DOOR.rx + 3), DOOR.y + Math.sin(a) * (DOOR.ry + 3), k, time, e);
    }
  }
  // the cut branches, each with the one word said that day, each with something small living on it
  RINGS.forEach((R, i) => {
    if (!seen(R.x, R.y, R.r + 40, R.r + 50)) return;
    at(ctx, ringPiece(R.r, i + 1), R.x, R.y);
    const e = drawRingLife(ctx, R, i, time, S);
    if (e > 0.02) glow(ctx, R.x, R.y, R.r * 1.1, '#ffd070', 0.5 * e);
    // (as big as fits inside its bark)
    const size = Math.min(R.r * 0.56, (R.r * 1.5) / carvedWidth(R.word, 1));
    drawCarved(ctx, R.word, R.x, R.y + size * 0.5, size);
    if (e > 0.02) {
      ctx.globalAlpha = e;
      drawCarved(ctx, R.word, R.x, R.y + size * 0.5, size, 'sap');
      ctx.globalAlpha = 1;
    }
  });
  for (const o of map.objects ?? []) if (o.word && seen(o.x - 24, o.y - 150, 70, 40)) drawWord(ctx, o, heardOf(map, o.x), time);
  // the moonlight coming in, dust turning in it
  if (cam.y < 960) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.62 + 0.3 * Math.sin(time * (0.35 + i * 0.12) + i * 2);
      ctx.drawImage(beam(i), DOOR.x - 90, DOOR.y - 100, 880, 840);
    }
    ctx.restore();
    for (let i = 0; i < 26; i++) {
      const u = (time * (0.012 + 0.012 * hash(i + 9)) + hash(i)) % 1;
      const x = DOOR.x + 10 + u * 560 + (hash(i + 5) - 0.5) * (90 + 150 * u) + Math.sin(time * 0.5 + i) * 8;
      const y = DOOR.y + u * 590 + Math.sin(time * 0.7 + i) * 8;
      if (seen(x, y, 8)) glow(ctx, x, y, 2.2 + hash(i + 2) * 2, '#f0f4ff', (0.35 + 0.5 * Math.sin(time * 1.4 + i * 2) ** 2) * Math.sin(u * Math.PI));
    }
  }
  // pollen adrift everywhere, cool up in the crown, gold down by the sap
  const [C, R] = [92, 78];
  for (let gy = Math.floor(cam.y / R) - 1; gy * R < cam.y + height; gy++) for (let gx = Math.floor(cam.x / C) - 1; gx * C < cam.x + width; gx++) {
    const n = gx * 7.3 + gy * 13.7;
    const x = (gx + hash(n)) * C + 26 * Math.sin(time * (0.16 + 0.12 * hash(n + 1)) + n);
    const y = (gy + hash(n + 2)) * R + 20 * Math.sin(time * (0.2 + 0.1 * hash(n + 3)) + n * 2);
    glow(ctx, x, y, 2.4 + 1.6 * hash(n + 4), y < 420 ? '#dfe6ff' : '#ffe0a0', 0.15 + 0.6 * Math.sin(time * 0.8 + n * 3) ** 2);
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawCanopyGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  const you = youOf(map);
  const near = (x, y, rx = 60, ry = 80) => x + rx > cam.x && x - rx < cam.x + width && y + 20 > cam.y && y - ry < cam.y + VH;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const low = cam.y + VH > GROUND - 290;
  if (low) for (let i = 0; i < ROOT_N; i++) at(ctx, rootPiece(i), WELL.x, GROUND);
  if (near(WELL.x, GROUND, 190, 230)) {
    const h = GROUND - SPOUT.y - 6;
    at(ctx, spoutPiece(), SPOUT.x, SPOUT.y);
    at(ctx, fallPiece(h), SPOUT.x, SPOUT.y + 4);
    // the sap sliding down it: slow bright clots and the light running through them
    ctx.save();
    ctx.beginPath();
    ctx.rect(SPOUT.x - 30, SPOUT.y + 6, 60, h);
    ctx.clip();
    for (let k = 0; k < 7; k++) {
      const u = (time * 0.11 + k / 7) % 1;
      const y = SPOUT.y + 4 + (u * 0.7 + 0.3 * u * u) * h;
      const x = SPOUT.x + 2.4 * Math.sin((y - SPOUT.y) / 46) + (hash(k) - 0.5) * 9;
      glow(ctx, x, y, 8, SAP[0], 0.7, 14);
      ctx.fillStyle = 'rgba(255,250,220,0.75)';
      ctx.beginPath();
      ctx.ellipse(x - 1.6, y, 1.5, 6.5, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    glow(ctx, SPOUT.x, SPOUT.y + 6, 44, SAP[1], 0.5 + 0.12 * Math.sin(time * 1.4));
  }
  drawDreams(ctx, cam, width, VH, time, WELL, you);
  drawOut(ctx, map, cam, width, time);
  // hanging moss under the limbs, and everything that grows on the floors (the floors' moss comes over its feet)
  for (const p of map.platforms) {
    if (p.style !== 'cdLimb' || p.y + 80 < cam.y || p.y > cam.y + VH + 20) continue;
    const s = Math.round(p.x + p.y);
    for (let x = 34, k = 0; x < p.w - 20; x += 62 + hash(s + k) * 70, k++) if (p.x + x > cam.x - 20 && p.x + x < cam.x + width + 20) drawStrand(ctx, p.x + x, p.y + 27, Math.floor(hash(s + k * 3) * 4), time, S.at(`st${s}${k}`, p.x + x, p.y + 60, 40));
  }
  for (const [x, y, v] of FERNS) if (near(x, y)) drawFern(ctx, x, y, v, time + x, S.at(`f${x}${y}`, x, y, 70));
  for (const [x, y, v] of BELLS) if (near(x, y)) drawBells(ctx, x, y, v, time, S.at(`b${x}${y}`, x, y, 40));
  for (const [x, y, v] of CAPS) if (near(x, y)) drawCaps(ctx, x, y, v, time, S.at(`c${x}${y}`, x, y, 54));
  if (near(NEST.x, NEST.y, 70)) {
    const e = S.at('nest', NEST.x, NEST.y, 110);
    at(ctx, nestPiece(false), NEST.x, NEST.y);
    drawOwl(ctx, NEST.x, NEST.y - 5, 2, time, { wake: e, tx: you?.x ?? NEST.x, cap: 1, ph: 3.1, snore: true });
    at(ctx, nestPiece(true), NEST.x, NEST.y);
  }
  if (low) {
    const fx = Math.max(0, Math.floor(cam.x / 400));
    for (let k = fx; k * 400 < Math.min(map.width, cam.x + width + 10); k++) at(ctx, floorPiece(k % 4), k * 400, GROUND);
  }
  if (near(WELL.x, GROUND, 220, 60)) drawPool(ctx, time, map);
  ctx.restore();
}
function drawPool(ctx, time, map) {
  const { x, y, rx } = WELL;
  at(ctx, poolPiece(), x, y);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 1, 12.8, 0, 0, TAU);
  ctx.clip();
  ctx.lineCap = 'round';
  // light turning slowly over the sap, rings where the fall comes in
  for (let k = 0; k < 9; k++) {
    const u = hash(k * 3 + 1);
    const px = x - rx * 0.86 + u * rx * 1.72 + 14 * Math.sin(time * 0.35 + k * 2);
    const py = y - 8 + hash(k + 7) * 16;
    const w = 14 + 12 * Math.sin(time * 0.6 + k * 1.3);
    ctx.strokeStyle = `rgba(255,250,214,${0.32 + 0.3 * Math.sin(time * 0.8 + k * 2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px - w, py);
    ctx.quadraticCurveTo(px, py + 2.6 * Math.sin(time + k), px + w, py);
    ctx.stroke();
  }
  const ring = (rxx, cx, cy, a) => {
    ctx.strokeStyle = `rgba(255,252,226,${a})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rxx, rxx * 0.15 + 0.6, 0, 0, TAU);
    ctx.stroke();
  };
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.22 + k / 4) % 1;
    ring(20 + u * 92, SPOUT.x, y - 5, 0.75 * (1 - u) * Math.min(1, u * 6));
  }
  // and from whoever wades through it
  (map.cdMovers ?? []).forEach((m, i) => {
    if (Math.abs(m.y - y) > 4 || Math.abs(m.x - x) > rx) return;
    for (let k = 0; k < 2; k++) {
      const u = (time * 0.8 + k / 2 + i * 0.3) % 1;
      ring(6 + u * 26, m.x, y + 1, 0.9 * (1 - u));
    }
  });
  ctx.restore();
  // bubbles swelling at its skin: the small ones burst, the rest are dreams on their way up
  for (let k = 0; k < 7; k++) {
    const T = 2.6 + hash(k) * 2.2;
    const q = time / T + hash(k + 4);
    const u = q % 1;
    const bx = x - rx * 0.8 + hash(k * 5 + Math.floor(q)) * rx * 1.6;
    const by = y - 5 + hash(k + Math.floor(q) * 3) * 11;
    if (u < 0.8) {
      const r = 1.2 + 4.4 * smoothU(u / 0.8);
      ctx.fillStyle = 'rgba(255,214,120,0.85)';
      ctx.strokeStyle = 'rgba(166,82,18,0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(bx, by, r, r * 0.92, 0, Math.PI, TAU);
      ctx.ellipse(bx, by, r, r * 0.3, 0, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
      glow(ctx, bx - r * 0.3, by - r * 0.55, r * 0.5, '#ffffff', 1);
    } else {
      const v = (u - 0.8) / 0.2;
      for (let j = -1; j <= 1; j++) glow(ctx, bx + j * 8 * v, by - 4 - 8 * Math.sin(v * Math.PI), 2.4, SAP[0], 1 - v);
    }
  }
}

// ---------- The root door out ----------
const BEADS = [[-13, -36], [13, -36], [0, -60]];
function drawOut(ctx, map, cam, width, time) {
  if (OUT.x + 110 < cam.x || OUT.x - 110 > cam.x + width || cam.y + VH < GROUND - 170) return;
  const open = map.cdOpen ? smoothU(clamp((time - (map.cdOpenAt ?? -9)) / 1.5, 0, 1)) : 0;
  ctx.save();
  ctx.translate(OUT.x, OUT.y);
  ctx.save();
  ctx.clip(outPath());
  at(ctx, peekPiece(), 0, 0);
  glow(ctx, 5, -40, 44, '#ffe2a0', 0.4 + 0.12 * Math.sin(time * 1.7));
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.14 + k / 5) % 1;
    glow(ctx, -20 + hash(k) * 44 + Math.sin(time + k * 2) * 3, -4 - u * 74, 3, '#fff4c8', Math.sin(u * Math.PI) * 0.9);
  }
  if (open < 1) {
    ctx.fillStyle = `rgba(40,18,16,${0.42 * (1 - open)})`;
    ctx.fillRect(-60, -120, 120, 140);
    // the weave of roots, each drawn back its own way
    for (let v = 0; v < WEAVE_N; v++) {
      const s = v % 2 ? 1 : -1;
      const b = 0.6 * Math.sin(time * 0.9 + v * 1.4);
      const u = clamp(open * 1.5 - v * 0.08, 0, 1);
      at(ctx, weavePiece(v), s * u * 74 + b * 0.4, (v > 3 ? -1 : 0.3) * u * 60 + b, s * u * 0.5);
    }
  }
  ctx.restore();
  at(ctx, archPiece(), 0, 0);
  // a bead of sap for each trumpet
  const xs = VEINS.map((v) => v.to);
  BEADS.forEach(([x, y], i) => {
    const p = map.cdOpen ? 1 : heardOf(map, xs[i]);
    const a = 1 - open;
    if (a <= 0.02) return;
    ctx.globalAlpha = a;
    if (p >= 1) glow(ctx, x, y, 22 + 3 * Math.sin(time * 2 + i), SAP[1], 0.85);
    at(ctx, beadPiece(p >= 1), x, y + 0.6 * Math.sin(time * 0.9 + i));
    ctx.globalAlpha = 1;
  });
  if (open > 0) glow(ctx, 0, -44, 80, '#ffd68a', 0.4 * open);
  ctx.restore();
}

// ---------- The floors ----------
// The knothole door's mat, for the visitors who never come, on the limb's moss at its sill.
function drawMat(ctx, x) {
  at(ctx, matPiece(), x, 1.5);
  drawCarved(ctx, 'VISITORS WELCOME', x, 3.4, 4.6);
}
export function drawCanopyLedge(ctx, x, y, w, style, time = 0, cam = null, map = null) {
  const wx = x + (cam?.x ?? 0);
  const wy = y + (cam?.y ?? 0);
  const you = map && youOf(map);
  const on = you && Math.abs(you.y - wy) < 5 && you.x > wx - 6 && you.x < wx + w + 6 ? you.x - wx : null;
  ctx.save();
  ctx.translate(x, y);
  if (style === 'cdFungus') {
    at(ctx, fungusPiece(Math.round(w), Math.round(wx / 40) + 2), 0, 0);
    // spores shaken out of its gills: a few always, a cloud under quick feet
    for (let k = 0; k < Math.round(w / 70); k++) {
      const u = (time * (0.1 + 0.05 * hash(k + wx)) + hash(k * 3 + wx)) % 1;
      glow(ctx, 14 + hash(k + wx * 3) * (w - 28) + Math.sin(time * 0.8 + k) * 6, 30 + u * 46, 2.6, '#ffe6b8', 0.75 * Math.sin(u * Math.PI));
    }
    if (on != null && walked > 0.06) for (let k = 0; k < 12; k++) {
      const u = (time * 0.75 + k / 12) % 1;
      const q = clamp(on + (hash(k) - 0.5) * 60, 10, w - 10);
      glow(ctx, q + Math.sin(u * 5 + k) * 5, 26 + u * 34, 2 + 2.6 * u, '#fff0cc', walked * 0.9 * (1 - u));
    }
  } else if (style === 'cdLeaf') {
    // it rocks on the air, and dips a little where you stand
    const a = 0.014 * Math.sin(time * 0.9) + (on == null ? 0 : ((on - w / 2) / w) * 0.04);
    ctx.translate(w / 2, 0);
    ctx.rotate(a);
    ctx.translate(-w / 2, 0.8 * Math.sin(time * 1.3));
    at(ctx, leafPiece(Math.round(w)), 0, 0);
    at(ctx, bugPiece(), 22, 2.8, 0, 1, 1 + 0.03 * Math.sin(time * 1.6));
    // a dewdrop rolling to and fro
    const d = w * (0.56 + 0.2 * Math.sin(time * 0.45 + a * 12));
    ctx.fillStyle = 'rgba(226,250,255,0.85)';
    ctx.strokeStyle = 'rgba(70,130,140,0.8)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(d, -2, 3.8, 2.9, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    glow(ctx, d - 1.2, -3.2, 1.8, '#ffffff', 1);
  } else {
    const pc = limbPiece(Math.round(w), Math.round(wx / 90) + Math.round(wy / 130));
    if (wx > 400) at(ctx, pc, w, 0, 0, -1, 1);
    else at(ctx, pc, 0, 0);
    if (wx < 400 && Math.abs(wy - 300) < 2) drawMat(ctx, DOOR.x - wx);
  }
  ctx.restore();
}
export const drawCanopyVine = (ctx, r, cam, time, map) => vine(ctx, r, cam, time, youOf(map));

// ---------- A Listening Trumpet ----------
// (x, y on screen at its foot.) Listened to (its progress rising), sound curls drift out of its bell and his word is cut
// into the wall over it (drawWord, above).
export function drawCanopyObject(ctx, o, x, y, time) {
  if (o.kind !== 'trumpet') return false;
  const p = o.done ? 1 : o.progress ?? 0;
  // listening right now: its progress moved in the last moment
  if (p !== o.lastP) {
    o.lastP = p;
    o.heardAt = time;
  }
  const live = !o.done && p > 0 && time - (o.heardAt ?? -9) < 0.25;
  const bx = x - 24;
  const by = y - 108;
  if (p > 0) glow(ctx, bx, by, 40 + p * 22, '#ffe09a', 0.3 + p * 0.3);
  // it hums as he talks, and breathes a little in between
  const hum = live ? 0.03 * Math.sin(time * 26) : 0;
  at(ctx, trumpetPiece(), x, y - 78, 0.012 * Math.sin(time * 1.1 + o.x) + hum * 0.4, 1 + 0.008 * Math.sin(time * 1.5 + o.x) + hum);
  ctx.save();
  ctx.lineCap = 'round';
  // sound: long soft arcs while he talks, a sleepy breath now and then when nobody listens
  const n = live ? 4 : 1;
  for (let k = 0; k < n; k++) {
    const u = live ? (time * 0.8 + k / n) % 1 : (time * 0.3 + o.x * 0.37) % 2.4;
    if (u >= 1) continue;
    ctx.strokeStyle = rgba('#fff0c0', Math.sin(u * Math.PI) * (live ? 0.9 : 0.45));
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(bx + 8, by, 18 + u * 26, Math.PI * 0.8, Math.PI * 1.2);
    ctx.stroke();
  }
  // a ring of light filling as you listen
  if (p > 0 && !o.done) {
    const e = -Math.PI / 2 + TAU * p;
    for (const [c, w] of [['rgba(60,28,12,0.55)', 4.6], ['#ffd878', 2.6]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(bx + 2, by, 37, -Math.PI / 2, e);
      ctx.stroke();
    }
    glow(ctx, bx + 2 + Math.cos(e) * 37, by + Math.sin(e) * 37, 8, '#fff6d0', 0.95);
  }
  ctx.restore();
  return true;
}
