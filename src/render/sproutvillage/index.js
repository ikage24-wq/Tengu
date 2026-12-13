// Sprout Village (redrawn 2026-12-02 to the Manor's quality, from the player's OK'd concept,
// studio/concept/sprout-village-concept.png; data/maps.js sprout, `painted: 'sprout'`). Your first town, along a
// lane west to east: Gate Lane (the Mochi gate up to the palace, the welcome arch, Mira's kiosk, the Coinbridge road,
// the farmhouse, Poppy's bakery), Market Lane (the capsule machine, Lulu's and Pip's stalls), the little river under
// its footbridge with the mill's water wheel turning (the windmill can't, no wind), Windmill Square a step up (the
// windmill, the stove, the fountain, Posy's party board, the workshop, Malvina's tower), the Mochi Market gate, and
// the Archers' Range (Kestrel's lodge, the watchtower, the targets) out to the meadow gate.
//   drawSproutBack    the far view (scenery.js, in place of the flat silhouettes): the hills, the Queen's palace on
//                     the west hill, the far village among blossom trees
//   drawSproutGround  everything behind the walkers (scenery.js BEHIND_GROUND; the map's floor is `painted`): the
//                     trees, the buildings, the lanes, the river and its water, the wheel, the bridge, the windmill's
//                     sails, the lamps and the cushions
//   drawSproutStreet  what stands in front of the buildings (town.js drawStreet): the stove's fire and pot, the
//                     fountain and its water, the craft bench, the capsule machine, the chimneys' smoke
//   drawSproutLife    over it all (scenery.js drawCritters): lamplight at dusk, drifting petals
// Everything still is painted once (bossart/kit.js pieces); only light, water, smoke and the turning parts are drawn
// each frame.
import { TAU, rgba, cr, poly, ell, lin, rad, piece, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { LANE, SQ, RIVER, WATER_Y, SQUARE, groundY, lanePiece, vergePiece, riverBedPiece, bridgePiece, squarePiece, rampPiece, endStonePiece, laneBitsPiece, OUT, WOOD, PETAL, SKYW } from './ground.js';
import { GLOBE, ANVIL_AT, gachaBodyPiece, gachaGlassPiece, crankPiece, benchPiece, MILL, FOUNTAIN, TOWER, WARM, PINK, CROWN_AT, BALLOONS, blossomCrownPiece, balloonPiece, blossomTreePiece, mochiGatePiece, welcomeArchPiece, kioskPiece, roadGatePiece, farmhousePiece, bakeryPiece, stallPiece, windmillPiece, ladderPiece, stovePiece, potLidPiece, fountainPiece, workshedPiece, villainTowerPiece, boardPiece, lodgePiece, watchtowerPiece, targetPiece, rangeBitsPiece, trellisPiece, lampPiece, cushionPiece } from './buildings.js';
import { HEAVE } from './layout.js';
const ease = (u) => u * u * (3 - 2 * u);
import { drawDoorPeeks, drawDoorLife } from './doors.js';
import { drawGlobe } from '../gacha.js';
import { puff } from '../fxkit.js';

const ID = 'sprout';
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, pc, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const breathe = (time, k) => 0.9 + 0.1 * Math.sin(time * 1.7 + k * 2.3) * Math.sin(time * 0.6 + k);

// ---------- Where everything stands (layout.js, shared with the studio's overlap check) ----------
import { PLACES, LAMPS, CUSHIONS, TARGETS, TREES, LANE_BITS, PULLEY } from './layout.js';
import { phase } from '../phase.js';
export { PLACES, LAMPS };
// The lanes in stretches (no piece grows huge), the square in two.
const LANES = [[-10, 600], [600, 1200], [1200, 1800], [1800, 2480], [2680, 2750], [3650, 4300], [4300, 4910]];
const SQUARES = [[2750, 3200], [3200, 3650]];
const VERGES = [[-10, 1200], [1200, 2400], [2400, 3600], [3600, 4910]];

// ---------- The far view ----------
// The village's far side: lilac hills far off with the Queen's palace on the west hill (pink domes, white walls, a
// flag), nearer green hills dotted with little roofs and blossom puffs, a soft haze at their feet.
function farHill(x) {
  return 322 + Math.sin(x * 0.004) * 22 + Math.sin(x * 0.011) * 7 - 60 * Math.exp(-(((x - 300) / 220) ** 2));
}
function nearHill(x) {
  return 382 + Math.sin(x * 0.006 + 1) * 18 + Math.sin(x * 0.017) * 6;
}
function palacePiece() {
  return piece('sv:palace2', [-240, -124, 240, 150], (P) => {
    const W = ['#ffffff', '#fff6fb', '#f6e4f0', '#e2c8dc'];
    // its own hill, travelling with it (so it never hangs over a dip in the hills behind): lilac, a green crest
    const hill = poly(cr([[-236, 150], [-200, 70], [-120, 22], [-40, 2], [40, 2], [120, 22], [200, 70], [236, 150]], false, 6));
    P.detail(hill, lin(0, 0, 0, 150, [[0, '#cbe8c8'], [0.18, '#c8dcd8'], [0.4, '#d2c2f0'], [1, '#c2b0e6']]));
    P.add(poly([[-56, 0], [-56, -36], [56, -36], [56, 0]]), lin(-56, 0, 56, 0, [[0, W[0]], [1, W[2]]]), true, { lw: 1.4 });
    for (let k = -5; k <= 5; k++) P.add(poly([[k * 10 - 3, -36], [k * 10 + 3, -36], [k * 10 + 3, -41], [k * 10 - 3, -41]]), W[1], true, { lw: 1 });
    for (const [dx, r, h] of [[-44, 11, 64], [44, 11, 64], [-20, 9, 52], [20, 9, 52], [0, 18, 86]]) {
      P.add(poly([[dx - r * 0.7, -30], [dx - r * 0.7, -h + 6], [dx + r * 0.7, -h + 6], [dx + r * 0.7, -30]]), lin(dx - r, 0, dx + r, 0, [[0, W[0]], [1, W[2]]]), true, { lw: 1.2 });
      const dome = poly(cr([[dx - r, -h + 8], [dx - r * 0.9, -h - r * 0.6], [dx, -h - r * 1.3], [dx + r * 0.9, -h - r * 0.6], [dx + r, -h + 8]], true, 4));
      P.add(dome, rad(dx - r * 0.3, -h - r * 0.5, r * 1.6, [[0, '#ffe0ee'], [0.6, '#ffaacb'], [1, '#e880aa']]), true, { lw: 1.2 });
      P.add(ell(dx, -h - r * 1.3 - 2, 2, 2), '#ffd86a', true, { lw: 0.8 });
      P.add(poly(cr([[dx - 2.4, -h + 18], [dx - 2.4, -h + 12], [dx, -h + 9], [dx + 2.4, -h + 12], [dx + 2.4, -h + 18]], true, 3)), '#c8e4ff', true, { lw: 0.8 });
    }
    P.stroke([[0, -106], [0, -120]], '#a87a8a', 1.2);
    P.add(poly(cr([[0, -120], [12, -117], [0, -113]], true, 3)), '#ff9ec0', true, { lw: 0.8 });
    P.add(poly(cr([[-7, 0], [-7, -14], [0, -20], [7, -14], [7, 0]], true, 4)), '#f6b8d0', true, { lw: 1 });
  }, { out: '#9a7aa0', lw: 1.4 });
}
// (its own parallax, quicker than the hills', so it stays over the palace end of town: 0.12 kept it in view all the way
// to the square)
const PALACE = { x: 300, f: 0.32 };
export function drawSproutBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  // (like the other backdrops: planted just above the ground with the camera at the map's foot, barely moving up and
  // down as it climbs)
  const camBottom = Math.max(0, map.height - height);
  const dy = -camBottom - (cam.y - camBottom) * 0.1;
  const hills = (f, fn, c0, c1, y0) => {
    ctx.beginPath();
    ctx.moveTo(-10, height + 10);
    for (let sx = -10; sx <= width + 16; sx += 16) ctx.lineTo(sx, fn(sx + cam.x * f) + dy);
    ctx.lineTo(width + 16, height + 10);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y0 + dy, 0, y0 + 160 + dy);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fill();
  };
  // the far lilac hills and the palace on the west one
  hills(0.12, farHill, '#d2c2f0', '#c2b0e6', 270);
  // a soft green crest on the palace's hill, so it stands on grass
  ctx.save();
  ctx.beginPath();
  for (let sx = -10; sx <= width + 16; sx += 16) ctx.lineTo(sx, farHill(sx + cam.x * 0.12) + dy);
  ctx.lineTo(width + 16, height + 10);
  ctx.lineTo(-10, height + 10);
  ctx.closePath();
  ctx.clip();
  const cpx = PALACE.x - cam.x * PALACE.f;
  const cpy = farHill(cpx + cam.x * 0.12) + dy;
  const cg = ctx.createRadialGradient(cpx, cpy, 0, cpx, cpy, 260);
  cg.addColorStop(0, 'rgba(196,232,200,0.9)');
  cg.addColorStop(1, 'rgba(196,232,200,0)');
  ctx.fillStyle = cg;
  ctx.fillRect(-10, 0, width + 30, height);
  ctx.restore();
  const px = PALACE.x - cam.x * PALACE.f;
  if (px > -120 && px < width + 120) {
    ctx.save();
    ctx.translate(px, farHill(px + cam.x * 0.12) + 8 + dy);
    ctx.scale(0.62, 0.62);
    ctx.globalAlpha = 0.9;
    both(ctx, palacePiece());
    ctx.restore();
  }
  const hg = ctx.createLinearGradient(0, 330 + dy, 0, 400 + dy);
  hg.addColorStop(0, rgba('#fff0f6', 0));
  hg.addColorStop(1, rgba('#fff0f6', 0.5));
  ctx.fillStyle = hg;
  ctx.fillRect(0, 330 + dy, width, 70);
  // the near green hills with the far village on them: little houses and blossom puffs
  const f = 0.22;
  hills(f, nearHill, '#ccecd2', '#b6e0c0', 360);
  const x0 = Math.floor((cam.x * f - 40) / 70) * 70;
  for (let wx = x0; wx < cam.x * f + width + 80; wx += 70) {
    const h = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1;
    const sx = wx - cam.x * f + (h - 0.5) * 30;
    const sy = nearHill(wx) + dy + 6;
    if (h < 0.5) {
      const roofC = ['#ffb0cc', '#a8c4ff', '#ffc49a', '#c4b0ff'][Math.floor(h * 8) % 4];
      ctx.fillStyle = '#fff6ec';
      ctx.fillRect(sx - 9, sy - 12, 18, 12);
      ctx.fillStyle = roofC;
      ctx.beginPath();
      ctx.moveTo(sx - 12, sy - 11);
      ctx.lineTo(sx, sy - 22);
      ctx.lineTo(sx + 12, sy - 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(150,190,230,0.8)';
      ctx.fillRect(sx - 3, sy - 8, 5, 4);
    } else if (h < 0.85) {
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = k === 1 ? '#ffd0e2' : '#ffc0d8';
        ctx.beginPath();
        ctx.ellipse(sx + (k - 1) * 8, sy - 8 - (k % 2) * 5, 9, 7, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  const hg2 = ctx.createLinearGradient(0, 390 + dy, 0, 470 + dy);
  hg2.addColorStop(0, rgba('#fff6ea', 0));
  hg2.addColorStop(1, rgba('#fff6ea', 0.55));
  ctx.fillStyle = hg2;
  ctx.fillRect(0, 390 + dy, width, 90);
}

// ---------- The ground: everything behind the walkers ----------
const vis = (cam, width, x0, x1) => x1 - cam.x > -60 && x0 - cam.x < width + 60;
export function drawSproutGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  TREES.forEach(([x, s, seed], i) => {
    if (!vis(cam, width, x - 110 * s, x + 110 * s)) return;
    const gy = groundY(x) + 2;
    at(ctx, blossomTreePiece(`${x}`, s, seed), x, gy);
    // the crown breathing over its trunk: a slow soft swell and the faintest lean, each tree on its own beat
    const u = time * 0.55 + i * 1.7;
    ctx.save();
    ctx.translate(x, gy - CROWN_AT * s);
    ctx.transform(1 + 0.012 * Math.sin(u), 0, 0.018 * Math.sin(u * 0.7 + 1), 1 + 0.016 * Math.sin(u + 0.6), 0, 0);
    both(ctx, blossomCrownPiece(`${x}`, s, seed));
    ctx.restore();
  });
  const P = PLACES;
  // the views through the doorways first: the gates frame them
  drawDoorPeeks(ctx, map, cam, width, time);
  const draw = (x0, x1, pc) => vis(cam, width, x0, x1) && both(ctx, pc);
  // (the Mochi gates breathe, slow and squishy, like the sleeping Mochi they're made of)
  breatheAt(ctx, cam, width, P.palace, time, 0, mochiGatePiece('palace', P.palace, "Queen's Palace"));
  // (the arch planted at its floor's line: its pillars' rounded feet once hung below the lawn's edge, outlined: the tips
  // check's 'sunk', 2026-12-07)
  if (vis(cam, width, P.arch - 92, P.arch + 92)) {
    const arch = welcomeArchPiece(P.arch);
    drawPieceRows(ctx, arch, 'line', 0, -1e5, groundY(P.arch) + 1);
    drawPieceRows(ctx, arch, 'fill', 0, -1e5, groundY(P.arch) + 1);
  }
  draw(P.kiosk - 60, P.kiosk + 60, kioskPiece(P.kiosk));
  draw(P.road - 104, P.road + 70, roadGatePiece(P.road));
  draw(P.farm - 120, P.farm + 120, farmhousePiece(P.farm));
  draw(P.bakery - 100, P.bakery + 112, bakeryPiece(P.bakery));
  draw(P.lulu - 70, P.lulu + 70, stallPiece('lulu', P.lulu, 'salon', "Lulu's Salon", PINK[2], ['#fff0fa', '#f6d6ec']));
  draw(P.pip - 70, P.pip + 70, stallPiece('pip', P.pip, 'goods', "Pip's Goods", '#ffb38a', ['#fff6ea', '#f6e0c6']));
  if (vis(cam, width, MILL.x - 160, MILL.x + 160)) {
    both(ctx, windmillPiece());
    drawSails(ctx, time, Boolean(map.sproutWind), map);
    both(ctx, ladderPiece('mill', 2758, 308, SQ));
  }
  draw(P.board - 50, P.board + 56, boardPiece(P.board));
  if (vis(cam, width, P.board - 50, P.board + 70)) drawBalloons(ctx, P.board, groundY(P.board), time);
  draw(P.shed - 76, P.shed + 76, workshedPiece(P.shed));
  draw(P.malvina - 70, P.malvina + 76, villainTowerPiece(P.malvina));
  breatheAt(ctx, cam, width, P.market, time, 2.3, mochiGatePiece('market', P.market, 'Mochi Market'));
  draw(P.lodge - 96, P.lodge + 96, lodgePiece(P.lodge));
  if (vis(cam, width, TOWER.x - 60, TOWER.x + 60)) {
    both(ctx, watchtowerPiece());
    both(ctx, ladderPiece('tower', 4194, TOWER.deck, LANE));
  }
  draw(P.rack - 100, P.hay + 50, rangeBitsPiece(P.rack, P.hay));
  for (const x of TARGETS) if (vis(cam, width, x - 22, x + 22)) at(ctx, targetPiece(), x, LANE + 1);
  draw(P.east - 66, P.east + 66, trellisPiece(P.east));
  // the ground itself
  for (const [x0, x1] of LANES) if (vis(cam, width, x0, x1)) both(ctx, lanePiece(x0, x1, x0 + 3));
  for (const [x0, x1] of SQUARES) if (vis(cam, width, x0, x1)) both(ctx, squarePiece(x0, x1, x0 + 5));
  // the lane's own marks: mats, ruts, puddles, chalk, worn stones, flowers between the cobbles
  for (const [x0, x1] of [...LANES, ...SQUARES]) if (vis(cam, width, x0, x1)) both(ctx, laneBitsPiece(x0, x1, x0 + 9, LANE_BITS));
  // the ramps laid on the lane, and the end stones closing the square's wall (each ramp cut at the lane's line, so its
  // foot goes into the cobbles and no bottom outline lies along them: the tips check's 'sunk', 2026-12-07, after the
  // player's "not merged ... look for other not merged")
  for (const [a, b, dir] of [[SQUARE[0], SQUARE[1], 1], [SQUARE[2], SQUARE[3], -1]]) if (vis(cam, width, a, b)) {
    const pc = rampPiece(a, b, dir);
    drawPieceRows(ctx, pc, 'line', 0, -1e5, LANE + 0.5);
    drawPieceRows(ctx, pc, 'fill', 0, -1e5, LANE + 0.5);
  }
  for (const x of [SQUARE[1] + 10, SQUARE[2] - 10]) if (vis(cam, width, x - 14, x + 14)) both(ctx, endStonePiece(x));
  if (vis(cam, width, RIVER[0] - 40, RIVER[1] + 60)) {
    both(ctx, riverBedPiece());
    drawRiver(ctx, time);
    drawWheel(ctx, time);
    both(ctx, bridgePiece());
  }
  for (const [x0, x1] of VERGES) if (vis(cam, width, x0, x1)) both(ctx, vergePiece(x0, x1, x0 + 11));
  for (const x of LAMPS) if (vis(cam, width, x - 14, x + 14)) at(ctx, lampPiece(), x, groundY(x) + 1);
  drawLittleLife(ctx, cam, width, time);
  drawDoorLife(ctx, map, cam, width, time);
  for (const [x, c] of CUSHIONS) if (vis(cam, width, x - 16, x + 16)) at(ctx, cushionPiece(c), x, groundY(x) + 1);
  ctx.restore();
}

// A piece breathing up and down from its foot (soft, volume kept: a little taller, a little narrower).
function breatheAt(ctx, cam, width, x, time, ph, pc) {
  if (!vis(cam, width, x - 70, x + 70)) return;
  const k = 0.014 * Math.sin(time * 1.1 + ph);
  const gy = groundY(x);
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(1 - k * 0.6, 1 + k);
  ctx.translate(-x, -gy);
  both(ctx, pc);
  ctx.restore();
}
// ---------- Little life ----------
// (the player, 2026-12-02: "props look so dead, needs to feel alive". No wind blows in the story, so nothing flaps:
// the life is in what breathes, bobs, hops, flutters, glints and steams, each on its own eased beat.)
// Posy's three balloons bobbing on their strings, each on its own slow beat, leaning a little as they rise.
function drawBalloons(ctx, x, y, time) {
  const kx = x + 37;
  const ky = y - 60;
  BALLOONS.forEach(([dx, dy, c], i) => {
    const u = time * 0.9 + i * 2.1;
    const bx = x + dx + Math.sin(u * 0.6) * 2.2;
    const by = y + dy + 9 + Math.sin(u) * 2.4;
    ctx.strokeStyle = rgba(OUT, 0.55);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.quadraticCurveTo((kx + bx) / 2 + 3 + Math.sin(u) * 1.5, (ky + by) / 2, bx, by);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(u * 0.6 + 0.8) * 0.08);
    both(ctx, balloonPiece(c));
    ctx.restore();
  });
}
// (No hand-drawn animals: every animal is a puppet on the creature rig, and the town's own birds and butterflies,
// scenery.js critters, already fly here.) Malvina's window breathing a purple glow and the star on her hat twinkling; a glint running over Lulu's mirror and Pip's bottles; warm bread steam
// curling out of the bakery's door.
function drawLittleLife(ctx, cam, width, time) {
  const mx = PLACES.malvina;
  if (vis(cam, width, mx - 60, mx + 60)) {
    const g = 0.5 + 0.5 * Math.sin(time * 1.3);
    glow(ctx, mx, LANE - 98, 22, '#c88aff', 0.18 + 0.2 * g);
    const tw = Math.max(0, Math.sin(time * 2.2)) ** 3;
    glow(ctx, mx + 18, LANE - 202, 16, '#fff0a0', 0.5 * tw);
    sparkle(ctx, mx + 18, LANE - 202, 3 + 4 * tw, tw);
  }
  // Lulu's hair dryer on its hook puffing little curls of warm air now and then
  const lx = PLACES.lulu + 38;
  if (vis(cam, width, lx - 30, lx + 30)) {
    const u = (time % 4.6) / 1.4;
    if (u < 1) for (let k = 0; k < 3; k++) {
      const v = Math.min(1, Math.max(0, u * 1.4 - k * 0.2));
      if (v <= 0 || v >= 1) continue;
      ctx.strokeStyle = `rgba(255,190,150,${0.7 * (1 - v)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(lx + 4 + v * 16, LANE - 54 + Math.sin(v * 6 + k) * 2, 2 + v * 3, Math.PI * 0.2, Math.PI * 1.6);
      ctx.stroke();
    }
  }
  for (const [x, y, k] of [[PLACES.lulu - 20, LANE - 72, 0], [PLACES.pip - 24, LANE - 58, 1], [PLACES.pip + 8, LANE - 58, 2]]) {
    if (!vis(cam, width, x - 20, x + 20)) continue;
    const u = ((time + k * 1.3) % 3.4) / 0.6;
    if (u < 1) sparkle(ctx, x + (k === 0 ? (u - 0.5) * 10 : 0), y - u * 4, 3.2 * Math.sin(u * Math.PI), Math.sin(u * Math.PI));
  }
  const bx = PLACES.bakery - 2;
  if (vis(cam, width, bx - 40, bx + 40)) {
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.22 + k / 3) % 1;
      ctx.save();
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.45;
      puff(ctx, bx + 10 + Math.sin(u * 5 + k) * 6 + u * 10, LANE - 40 - u * 50, 3 + u * 6, '#fff6ea', '#f6e6ee', u > 0.6 ? (u - 0.6) / 0.4 : 0, k * 0.4);
      ctx.restore();
    }
  }
}
function sparkle(ctx, x, y, r, a) {
  if (a <= 0.02 || r <= 0.2) return;
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * TAU;
    const rr = i % 2 ? r * 0.3 : r;
    if (i) ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    else ctx.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
  }
  ctx.closePath();
  ctx.fill();
}
// Now and then a petal letting go of each blossom tree.
function drawFlutter(ctx, cam, width, time, night) {
  TREES.forEach(([tx, s], i) => {
    for (let k = 0; k < 2; k++) {
      const u = (time * 0.12 + i * 0.31 + k * 0.5) % 1;
      const x = tx + (k ? 30 : -40) * s + u * 70 + Math.sin(u * 9 + i) * 8;
      const y = LANE - 150 * s + u * 150 * s;
      if (!vis(cam, width, x - 6, x + 6)) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(u * 6 + i);
      ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(time * 1.6 + i + k)));
      ctx.globalAlpha = Math.min(1, (1 - u) * 4);
      ctx.fillStyle = PETAL[1];
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.6, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  });
}

// The windmill's four sails round the hub: lattice frames with cloth, turning so slowly they barely move (the wind
// has stopped), a creak of a nudge now and then; with the wind back, a steady sweep that gusts a little.
function sailPiece() {
  return piece('sv:sail', [-12, -132, 14, 4], (P) => {
    P.add(poly([[-2.4, 0], [2.4, 0], [2.4, -128], [-2.4, -128]]), lin(-3, 0, 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    const cloth = poly([[3, -24], [12, -24], [12, -126], [3, -126]]);
    P.add(cloth, lin(3, 0, 12, 0, [[0, '#fffaf2'], [1, '#f0e2d0']]), true, { lw: 1.2 });
    for (let y = -34; y > -126; y -= 12) P.stroke([[3, y], [12, y]], WOOD[2], 1);
    P.stroke([[7.5, -24], [7.5, -126]], WOOD[2], 0.8);
  }, { out: OUT, lw: 1.4 });
}
function drawSails(ctx, time, wind, map) {
  // (no wind: the windmill team heaves on the rope, render/townlife.js heave, and with each pull the sails turn a
  // notch, eased in, then settle while the team draws breath)
  // (with the townspeople's brain running, the sails turn with whoever is on the rope, map.svHeave; without it, to
  // the team's own beat)
  const hv = map.svHeave;
  const c = ((time % HEAVE.period) + HEAVE.period) % HEAVE.period;
  const pulled = hv ? hv.angle / 0.24 : Math.floor(time / HEAVE.period) + ease(Math.min(1, c / HEAVE.pull));
  const a = wind ? time * 0.7 + Math.sin(time * 0.4) * 0.3 : pulled * 0.24;
  if (!wind) {
    // (in the team's hands the rope is drawn with them, render/townlife.js; nobody on it, it hangs from the pulley
    // down to its peg at the windmill's foot)
    if (!hv?.count) {
      const [px, py] = PULLEY.peg;
      ctx.strokeStyle = '#a8784a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(PULLEY.x, PULLEY.y);
      ctx.quadraticCurveTo(PULLEY.x + 3, (PULLEY.y + py) / 2, px, py - 6);
      ctx.stroke();
      ctx.fillStyle = WOOD[3];
      ctx.fillRect(px - 2, py - 9, 4, 9);
    }
    // the rope from the team's pulley on the tower's side up to the hub, and the pulley wheel turning
    ctx.strokeStyle = '#a8784a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MILL.x + 46, SQ - 52);
    ctx.lineTo(MILL.x + 6, MILL.hubY + 6);
    ctx.stroke();
    ctx.save();
    ctx.translate(MILL.x + 48, SQ - 52);
    ctx.rotate(pulled * 2.4);
    ctx.fillStyle = WOOD[2];
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.restore();
  }
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.translate(MILL.x, MILL.hubY);
    ctx.rotate(a + (k * Math.PI) / 2);
    both(ctx, sailPiece());
    ctx.restore();
  }
  ctx.fillStyle = WOOD[3];
  ctx.beginPath();
  ctx.arc(MILL.x, MILL.hubY, 7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffd36b';
  ctx.beginPath();
  ctx.arc(MILL.x, MILL.hubY, 3, 0, TAU);
  ctx.fill();
  // the plaque at its foot, with the name of the one who brought the wind back
  if (wind && map.sproutHero) {
    ctx.font = '800 6px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    const label = `${map.sproutHero}, the One Who Showed Up`;
    const pw = ctx.measureText(label).width + 12;
    ctx.fillStyle = '#e8c88a';
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(MILL.x - pw / 2, SQ - 74, pw, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4a3220';
    ctx.textAlign = 'center';
    ctx.fillText(label, MILL.x, SQ - 65.5);
  }
}
// The river: clear water between the banks, a lit surface line, slow ripples flowing east.
function drawRiver(ctx, time) {
  const [x0, x1] = RIVER;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0 + 8, WATER_Y);
  ctx.lineTo(x1 - 8, WATER_Y);
  ctx.lineTo(x1 - 40, WATER_Y + 32);
  ctx.lineTo(x0 + 40, WATER_Y + 32);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, WATER_Y, 0, WATER_Y + 32);
  g.addColorStop(0, rgba(SKYW[1], 0.92));
  g.addColorStop(1, rgba(SKYW[3], 0.85));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillRect(x0, WATER_Y - 0.5, x1 - x0, 1.6);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) {
    const y = WATER_Y + 7 + k * 8;
    const off = (time * 14 + k * 30) % 60;
    ctx.beginPath();
    for (let x = x0 - 60 + off; x < x1; x += 60) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 9, y - 1.6, x + 20, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  // lily pads riding the current a little, each with a flower, bobbing
  for (const [lx, c, ph] of [[x0 + 34, '#ffc4da', 0], [x0 + 78, '#ffffff', 2], [x0 + 112, '#fff2a8', 4]]) {
    const x = lx + Math.sin(time * 0.35 + ph) * 5;
    const y = WATER_Y + 1 + Math.sin(time * 1.1 + ph) * 0.6;
    ctx.fillStyle = '#6ab07a';
    ctx.strokeStyle = '#3e7a5a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 2.8, 0, 0.35, TAU - 0.1);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c;
    ctx.strokeStyle = '#c86a96';
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      ctx.beginPath();
      ctx.ellipse(x + 2 + Math.cos(a) * 2, y - 2 + Math.sin(a) * 1.2, 1.8, 1.4, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd86a';
    ctx.beginPath();
    ctx.arc(x + 2, y - 2, 1, 0, TAU);
    ctx.fill();
  }
  // cattails at the banks, leaning a touch, each on its own beat
  for (const [bx, k] of [[x0 + 14, 0], [x0 + 20, 1], [x1 - 70, 2], [x1 - 64, 3]]) {
    const lean = Math.sin(time * 0.7 + k * 1.7) * 0.05;
    ctx.save();
    ctx.translate(bx, WATER_Y + 6);
    ctx.rotate(lean + (k % 2 ? 0.12 : -0.08));
    ctx.strokeStyle = '#5e9a6a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(1, -14, 0, -28);
    ctx.stroke();
    ctx.fillStyle = '#9a6a4a';
    ctx.strokeStyle = '#5e3e3a';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, -24, 2.2, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7ab88a';
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.quadraticCurveTo(-7, -10, -6, -20);
    ctx.quadraticCurveTo(-3, -10, 1, 0);
    ctx.fill();
    ctx.restore();
  }
}
// The mill's water wheel, turning in the river by the east bank (behind the bridge): its paddles lift water that
// falls back in drops, rings spreading where they land.
function wheelPiece() {
  return piece('sv:wheel', [-54, -54, 54, 54], (P) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const c = Math.cos(a);
      const s = Math.sin(a);
      P.add(poly([[c * 38 - s * 5, s * 38 + c * 5], [c * 51 - s * 5, s * 51 + c * 5], [c * 51 + s * 5, s * 51 - c * 5], [c * 38 + s * 5, s * 38 - c * 5]]), WOOD[1], true, { lw: 1.2 });
    }
    P.add(ell(0, 0, 42, 42), 'rgba(0,0,0,0)', true, { lw: 5, lc: WOOD[3] });
    P.add(ell(0, 0, 42, 42), 'rgba(0,0,0,0)', true, { lw: 2.6, lc: WOOD[1] });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI;
      P.stroke([[-Math.cos(a) * 40, -Math.sin(a) * 40], [Math.cos(a) * 40, Math.sin(a) * 40]], WOOD[3], 3);
    }
    P.add(ell(0, 0, 8, 8), WOOD[2], true, { lw: 1.4 });
    P.detail(ell(0, 0, 3, 3), '#ffd36b');
  }, { out: OUT, lw: 1.4 });
}
const WHEEL = { x: 2626, y: 470 };
function drawWheel(ctx, time) {
  ctx.save();
  ctx.translate(WHEEL.x, WHEEL.y);
  ctx.rotate(time * 0.5);
  both(ctx, wheelPiece());
  ctx.restore();
  // its axle into the east bank
  ctx.fillStyle = WOOD[3];
  ctx.fillRect(WHEEL.x - 3, WHEEL.y - 3.5, 62, 7);
  for (let k = 0; k < 4; k++) {
    const u = (time * 1.4 + k * 0.25) % 1;
    const x = WHEEL.x - 34 - k * 4;
    const y = WHEEL.y - 30 + u * 50;
    ctx.fillStyle = `rgba(230,248,255,${0.85 * (1 - u)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 1.6, 3, 0, 0, TAU);
    ctx.fill();
  }
  for (let k = 0; k < 3; k++) {
    const u = (time * 0.6 + k / 3) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(WHEEL.x - 36, WATER_Y + 2, 6 + u * 20, 1.4 + u * 2, 0, 0, TAU);
    ctx.stroke();
  }
}

// ---------- The capsule machine and the bench, live ----------
function drawGacha(ctx, map, x, gy, time) {
  const turn = performance.now() / 1000 - (map.gachaTurn ?? -99);
  const pulling = turn >= 0 && turn < 0.75;
  const shake = pulling || ((time % 6.5) < 0.3);
  ctx.save();
  ctx.translate(x, gy + 1);
  glow(ctx, 0, GLOBE.y, GLOBE.r * 1.6, '#fff6c4', 0.2 + 0.1 * Math.sin(time * 1.8));
  both(ctx, gachaGlassPiece());
  drawGlobe(ctx, 0, GLOBE.y, GLOBE.r - 1, { theme: 'sprout', time, shake });
  both(ctx, gachaBodyPiece());
  ctx.save();
  ctx.translate(23, -34);
  ctx.rotate(pulling ? ease(turn / 0.75) * TAU * 2 : Math.sin(time * 0.6) * 0.08);
  both(ctx, crankPiece());
  ctx.restore();
  // the little lights round the globe, every third lit, chasing round (faster while it turns)
  const n = 14;
  const step = Math.floor(phase(map, 'sprout:bulbs', time, pulling ? 14 : 4));
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1.08 + (i / (n - 1)) * 0.84);
    const lx = Math.cos(a) * (GLOBE.r + 4);
    const ly = GLOBE.y + Math.sin(a) * (GLOBE.r + 4);
    const on = (i + step) % 3 === 0;
    if (on) glow(ctx, lx, ly, 5, '#fff0a0', 0.6);
    ctx.fillStyle = on ? '#fff6c0' : '#e0b860';
    ctx.beginPath();
    ctx.arc(lx, ly, 1.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
function drawBench(ctx, x, gy, time, working) {
  ctx.save();
  ctx.translate(x, gy + 1);
  both(ctx, benchPiece());
  const [ax, ay] = ANVIL_AT;
  const beat = working != null ? 0.55 : 3.1;
  const k = Math.floor(time / beat);
  const since = time - k * beat;
  const h = (n) => Math.abs(Math.sin(n * 127.1 + 311.7) * 43758.5453) % 1;
  if (working != null || h(k) < 0.45) {
    for (let j = 0; j < (working != null ? 5 : 3); j++) {
      const v = since / (0.5 + 0.2 * h(k * 3 + j));
      if (v >= 1) continue;
      const dir = (h(k * 7 + j * 3) - 0.5) * 2;
      const sx = ax + dir * 12 * v;
      const sy = ay - 5 - (14 + 8 * h(j + k)) * v + 26 * v * v;
      ctx.fillStyle = j % 2 ? `rgba(255,227,107,${1 - v})` : `rgba(255,179,90,${1 - v})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.4 * (1 - v * 0.5), 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- In front of the buildings ----------
export function drawSproutStreet(ctx, map, cam, width, time, hero = {}) {
  if (map.id !== ID) return false;
  map.sproutWind = Boolean(hero.wind);
  map.sproutHero = hero.name ?? null;
  map.svYouX = hero.x ?? null;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the stove: its fire breathing in the arch, the pot's lid rattling on the boil, steam puffs
  const sx = map.stove;
  if (sx != null && vis(cam, width, sx - 50, sx + 50)) {
    const gy = groundY(sx);
    const ph = sx * 0.017;
    both(ctx, stovePiece(sx));
    const fl = 0.75 + 0.25 * Math.sin(time * 7 + ph) * Math.sin(time * 3.1);
    glow(ctx, sx, gy - 10, 30, '#ffb35a', 0.5 * fl);
    ctx.fillStyle = '#ffb040';
    ctx.beginPath();
    ctx.moveTo(sx - 8, gy);
    ctx.quadraticCurveTo(sx - 9, gy - 10 * fl, sx - 2, gy - 18 * fl);
    ctx.quadraticCurveTo(sx + 1, gy - 10, sx + 4, gy - 16 * fl);
    ctx.quadraticCurveTo(sx + 9, gy - 8, sx + 8, gy);
    ctx.fill();
    ctx.fillStyle = '#ffe68a';
    ctx.beginPath();
    ctx.ellipse(sx, gy - 4, 4, 6 * fl, 0, 0, TAU);
    ctx.fill();
    map.stoveHeat = (map.stoveHeat ?? 0) + ((map.stoveBusy ? 1 : 0) - (map.stoveHeat ?? 0)) * 0.05;
    const boil = Math.max(Math.max(0, Math.sin(time * 0.9 + ph)) ** 6, map.stoveHeat * (0.75 + 0.25 * Math.sin(time * 5.3 + ph)));
    ctx.save();
    ctx.translate(sx, gy - 64 - boil * Math.abs(Math.sin(time * 19)) * 1.4);
    ctx.rotate(boil * Math.sin(time * 38) * 0.05);
    both(ctx, potLidPiece());
    ctx.restore();
    for (let k = 0; k < 4; k++) {
      const u = (((time * 0.6 + k / 4 + ph) % 1) + 1) % 1;
      const px = sx - 5 + k * 3.5 + Math.sin(u * 5 + k * 1.7 + time * 0.8) * (2 + u * 4);
      const py = gy - 72 - u * (30 + 10 * boil);
      ctx.save();
      ctx.globalAlpha = Math.min(1, u * 5) * (1 - u) ** 1.4 * 0.9;
      puff(ctx, px, py, 2.2 + u * (4.5 + 2.5 * boil), '#ffffff', '#ece6fa', u > 0.55 ? (u - 0.55) / 0.45 : 0, k * 0.37);
      ctx.restore();
    }
  }
  // the fountain and its water
  if (vis(cam, width, FOUNTAIN.x - 70, FOUNTAIN.x + 70)) {
    both(ctx, fountainPiece());
    drawFountainWater(ctx, time);
  }
  // the craft bench in the workshop: sparks off its anvil now and then, a shower with each blow while someone works
  if (map.bench != null && vis(cam, width, map.bench - 60, map.bench + 60)) drawBench(ctx, map.bench, groundY(map.bench), time, map.benchWork ?? null);
  // the capsule machine: its capsules breathing and hopping in the glass (tumbling while someone pulls), the crank
  // turning, a ring of little lights chasing round the globe
  if (map.gacha != null && vis(cam, width, map.gacha - 60, map.gacha + 60)) drawGacha(ctx, map, map.gacha, groundY(map.gacha), time);
  // chimney smoke: the farmhouse's and the bakery's
  if (vis(cam, width, PLACES.farm, PLACES.farm + 120)) smoke(ctx, PLACES.farm + 53, LANE - 184, time, 1, '#ffffff');
  if (vis(cam, width, PLACES.bakery - 40, PLACES.bakery + 80)) smoke(ctx, PLACES.bakery + 58, LANE - 172, time, 2, '#fff2e6');
  ctx.restore();
  return true;
}
function smoke(ctx, x, y, time, seed, c) {
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.18 + k / 5 + seed * 0.13) % 1;
    const px = x + Math.sin(u * 4 + k + time * 0.5) * (3 + u * 8) + u * 14;
    const py = y - u * 70;
    ctx.save();
    ctx.globalAlpha = Math.min(1, u * 4) * (1 - u) * 0.85;
    puff(ctx, px, py, 3 + u * 9, c, '#ece6fa', u > 0.6 ? (u - 0.6) / 0.4 : 0, k * 0.29 + seed);
    ctx.restore();
  }
}
// The fountain's water: thin falls from the sprout's leaves into the shell and from the shell into the basin,
// flowing (dashes running down), rings widening in the basin.
function drawFountainWater(ctx, time) {
  const x = FOUNTAIN.x;
  const y = groundY(x);
  ctx.save();
  ctx.lineCap = 'round';
  const fall = (sx0, sy0, ex, ey, w) => {
    const cx = sx0 + (ex - sx0) * 0.75;
    const cy = sy0 - 6;
    ctx.strokeStyle = 'rgba(200,232,255,0.6)';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = w * 0.45;
    ctx.setLineDash([5, 9]);
    ctx.lineDashOffset = -time * 40;
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  for (const s of [-1, 1]) {
    fall(x + s * 9, y - 102, x + s * 24, y - 68, 2.2);
    fall(x + s * 33, y - 66, x + s * 52, y - 30, 2.8);
  }
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.5 + k * 0.25) % 1;
    const s = k % 2 ? 1 : -1;
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - u)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x + s * 50, y - 28, 3 + u * 10, 0.8 + u * 1.8, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Over it all ----------
// Lamplight as the day goes (map.night), the windows' warm glow, and a few blossom petals drifting down the lane.
export function drawSproutLife(ctx, map, cam, width, height, time) {
  if (map.id !== ID) return;
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawFlutter(ctx, cam, width, time, night);
  if (night > 0.02) {
    LAMPS.forEach((x, i) => {
      if (!vis(cam, width, x - 80, x + 80)) return;
      const y = groundY(x) - 70;
      const b = breathe(time, i) * night;
      glow(ctx, x, y, 60, WARM, 0.3 * b);
      glow(ctx, x, y, 14, '#fff6dc', 0.7 * b);
    });
    for (const [x, y] of [[PLACES.farm - 59, LANE - 90], [PLACES.farm + 61, LANE - 90], [PLACES.bakery - 48, LANE - 53], [PLACES.bakery + 48, LANE - 53], [MILL.x, SQ - 128], [PLACES.lodge - 40, LANE - 54], [PLACES.malvina, LANE - 100]]) {
      if (vis(cam, width, x - 40, x + 40)) glow(ctx, x, y, 34, WARM, 0.4 * night * breathe(time, x));
    }
  }
  ctx.restore();
  for (let k = 0; k < 5; k++) {
    const u = (time * (0.025 + k * 0.004) + k * 0.23) % 1;
    const sx = width * (1.1 - u * 1.3) + Math.sin(time * 0.8 + k * 2) * 24;
    const sy = height * (0.12 + 0.14 * k) + Math.sin(time * 1.1 + k) * 16 + u * 50;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 0.8 + k);
    ctx.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(time * 1.2 + k)));
    ctx.fillStyle = k % 2 ? PETAL[1] : PETAL[0];
    ctx.strokeStyle = rgba(PETAL[4], 0.6);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(4, -2, 2.4, 3);
    ctx.quadraticCurveTo(0, 4.4, -2.4, 3);
    ctx.quadraticCurveTo(-4, -2, 0, -4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- In front of everyone ----------
// A few near petals off the square's blossom trees drifting down past the view, big, soft and slow (on screen, sliding
// faster than the lane). (The river over whoever wades in it is the shared water's front, render/water.js.)
const pmod = (a, b) => ((a % b) + b) % b;
export function drawSproutFront(ctx, map, cam, width, height, time) {
  if (map.id !== ID) return;
  const night = map.night ?? 0;
  // the near petals (fewer at night, and dimmer)
  const SP = 260;
  const nx = cam.x * 1.5;
  const a0 = 0.55 * (1 - 0.6 * night);
  for (let i = Math.floor((nx - 40) / SP); i * SP < nx + width + 40; i++) {
    const h = pmod(Math.sin(i * 91.7) * 43758.5453, 1);
    if (h < 0.35) continue;
    const h2 = pmod(h * 7.31 + 0.27, 1);
    const x = i * SP + h * SP * 0.7 - nx + Math.sin(time * (0.4 + h * 0.3) + h2 * 9) * 22;
    const y = pmod(h2 * 1e3 + time * (16 + h * 10), height + 120) - 60;
    const s = 1.8 + h2 * 0.8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (0.5 + h * 0.4) + h * 6);
    ctx.scale(s, s * (0.45 + 0.55 * Math.abs(Math.cos(time * (0.9 + h * 0.5) + h2 * 5))));
    ctx.globalAlpha = a0;
    ctx.fillStyle = h > 0.7 ? PETAL[1] : PETAL[0];
    ctx.strokeStyle = rgba(PETAL[3], 0.5);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(4, -2, 2.4, 3);
    ctx.quadraticCurveTo(0, 4.4, -2.4, 3);
    ctx.quadraticCurveTo(-4, -2, 0, -4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
