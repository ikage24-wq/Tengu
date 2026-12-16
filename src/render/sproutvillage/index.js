// Sprout Village (2026-12-02, laid out afresh on its hill 2026-12-16 in the manner of the beach, the field and the dock;
// the player: "we need to do this to the first maps"; "you can freely change the layout to make it better"). What
// happened here: the wind stopped on festival night, so the windmill can't turn; everybody takes turns heaving it round
// by hand on one long rope, and everything in the village is hitched to that rope. Yellow wheels turn with it. On every
// heave the whole hill moves a notch: the sails, the sacks on the flour line, the fountain, the dough in the cellar.
// Once the wind is back (`map.sproutWind`) it all runs by itself, and the rest of the bunting goes up.
//   layout.js where everything stands     ground.js shared paints, the stream, its bridge
//   hill.js   the hill, cut open          cellars.js what's under the houses
//   machine.js the rope and all it turns  words.js  its words, clipped out of hedge
//   buildings.js the houses and props     doors.js  the doorways, with a peek of where each goes
//   back.js   the far view
//   drawSproutBack    (scenery.js) the far view
//   drawSproutGround  (scenery.js BEHIND_GROUND; the map's floor is `painted`) everything behind the walkers
//   drawSproutStreet  (town.js drawStreet) what stands in front of the buildings: stove, fountain, bench, machine, rope
//   drawSproutLife    (scenery.js drawCritters) lamplight at dusk, drifting petals
//   drawSproutFront   (scenery.js) the near petals
// Everything still is painted once (bossart/kit.js pieces); only light, water, smoke and the turning parts are drawn
// each frame.
import { TAU, cr, rgba, mixHex, poly, ell, lin, rad, ribbon, piece, drawPiece, drawPieceRows, OWN } from '../bossart/kit.js';
import { soft } from '../sunnydock/paint.js';
import { OUT, WOOD, GRASS, PETAL, SKYW, SQ, LANE, RIVER, WATER_Y, RIVER_BED, groundY, riverBedPiece, bridgePiece } from './ground.js';
import { timber, GLOBE, ANVIL_AT, gachaBodyPiece, gachaGlassPiece, crankPiece, benchPiece, MILL, FOUNTAIN, TOWER, WARM, PINK, CROWN_AT, BALLOONS, blossomCrownPiece, balloonPiece, blossomTreePiece, mochiGatePiece, welcomeArchPiece, kioskPiece, roadGatePiece, farmhousePiece, bakeryPiece, stallPiece, windmillPiece, ladderPiece, stovePiece, potLidPiece, fountainPiece, workshedPiece, villainTowerPiece, boardPiece, lodgePiece, watchtowerPiece, targetPiece, rangeBitsPiece, trellisPiece, lampPiece, cushionPiece, deckPiece, planksPiece, porchPiece, MINT } from './buildings.js';
import { PLACES, LAMPS, CUSHIONS, TARGETS, TREES, LANE_BITS, PULLEY, CELLARS, DECK, PLANKS, PORCH, HOIST, WIDTH } from './layout.js';
import { drawDoorPeeks, drawDoorLife } from './doors.js';
import { STRIP, STRIPS, DEEP, stripPiece, matPiece, chalkPiece } from './hill.js';
import { drawCellar, drawSpyglass, cellarPiece } from './cellars.js';
import { turnOf, drawFlourLine, drawEastRope, drawHoist, drawRunners, drawGear, cord } from './machine.js';
import { tipsOf, bloom } from './words.js';
import { drawBack, AHEAD } from './back.js';
import { drawGlobe } from '../gacha.js';
import { puff } from '../fxkit.js';
import { phase } from '../phase.js';
export { PLACES, LAMPS };

const ID = 'sprout';
const ease = (u) => u * u * (3 - 2 * u);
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

export function drawSproutBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id === ID) drawBack(ctx, cam, width, height, time, layerY, map);
}

// The big pictures, painted one a frame as soon as the map opens, out of sight, so none holds the game up later.
const ahead = () => [...Array.from({ length: STRIPS }, (_, i) => () => stripPiece(i)), ...CELLARS.map((c) => () => cellarPiece(c.id)), deckPiece, planksPiece, porchPiece, windmillPiece, riverBedPiece, bridgePiece, watchtowerPiece, fountainPiece,
  () => farmhousePiece(PLACES.farm), () => bakeryPiece(PLACES.bakery), () => workshedPiece(PLACES.shed), () => villainTowerPiece(PLACES.malvina), () => lodgePiece(PLACES.lodge), () => trellisPiece(PLACES.east), () => boardPiece(PLACES.board), ...AHEAD];
function paintAhead(ctx, map) {
  if (map.svAhead === true) return;
  map.svAhead ??= ahead();
  const next = map.svAhead.shift();
  if (!next) {
    map.svAhead = true;
    return;
  }
  ctx.save();
  ctx.translate(-1e5, -1e5);
  both(ctx, next());
  ctx.restore();
}
// The words that flower as you come: [word, middle, its foot over the ground, size, seed] (keep with buildings.js).
const WORDS = [
  ['PALACE', PLACES.palace, 121, 12, PLACES.palace], ['SPROUT VILLAGE', PLACES.arch, 158, 10.6, 5], ['INFO', PLACES.kiosk, 111, 12, 3],
  ['COINBRIDGE', PLACES.road, 74, 8, 4], ['LULU', PLACES.lulu, 124, 12, PLACES.lulu], ['PIP', PLACES.pip, 124, 12, PLACES.pip],
  ['PARTY', PLACES.board, 119, 11, 9], ['WORKSHOP', PLACES.shed, 111, 9.6, 8], ['MARKET', PLACES.market, 121, 12, PLACES.market],
  ['KESTREL', PLACES.lodge, 141, 11, 10], ['PETAL MEADOW', PLACES.east, 145, 8, 11],
].map(([w, x, h, size, seed]) => ({ x, size, tips: tipsOf(w, x, groundY(x) - h, size, seed).filter((_, i) => i % 2 === 0) }));
function drawWordBlooms(ctx, map, cam, width, time) {
  const you = map.svYou;
  const st = (map.svWords ??= { t: time, k: WORDS.map(() => 0) });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  WORDS.forEach((w, i) => {
    const want = you && Math.abs(you.x - w.x) < 120 ? 1 : 0;
    st.k[i] += Math.max(-dt * 0.5, Math.min(dt * 1.1, want - st.k[i]));
    if (st.k[i] < 0.01 || !vis(cam, width, w.x - 90, w.x + 90)) return;
    w.tips.forEach(([x, y, n], j) => bloom(ctx, x, y, ease(Math.max(0, Math.min(1, st.k[i] * 1.7 - (j / w.tips.length) * 0.7))), n, time, w.size));
  });
}

// ---------- The ground: everything behind the walkers ----------
const vis = (cam, width, x0, x1) => x1 - cam.x > -60 && x0 - cam.x < width + 60;
export function drawSproutGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  turnOf(map, time);
  paintAhead(ctx, map);
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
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
  breatheAt(ctx, cam, width, P.palace, time, 0, mochiGatePiece('palace', P.palace, 'PALACE'));
  // (the arch planted at its floor's line: its pillars' rounded feet once hung below the lawn's edge, outlined: the tips
  // check's 'sunk', 2026-12-07)
  if (vis(cam, width, P.arch - 92, P.arch + 92)) {
    const arch = welcomeArchPiece(P.arch);
    drawPieceRows(ctx, arch, 'line', 0, -1e5, groundY(P.arch) + 1);
    drawPieceRows(ctx, arch, 'fill', 0, -1e5, groundY(P.arch) + 1);
  }
  draw(P.kiosk - 60, P.kiosk + 60, kioskPiece(P.kiosk));
  draw(P.road - 70, P.road + 70, roadGatePiece(P.road));
  draw(P.farm - 136, P.farm + 136, farmhousePiece(P.farm));
  draw(P.bakery - 112, P.bakery + 112, bakeryPiece(P.bakery));
  draw(P.lulu - 70, P.lulu + 70, stallPiece('lulu', P.lulu, 'salon', 'LULU', PINK[2], ['#fff0fa', '#f4c4e8']));
  draw(P.pip - 70, P.pip + 70, stallPiece('pip', P.pip, 'goods', 'PIP', '#ffa05c', ['#fff6ea', '#f4d0a4']));
  if (vis(cam, width, P.pip, P.pip + 60)) drawCompass(ctx, turnOf(map, time));
  if (vis(cam, width, MILL.x - 160, MILL.x + 160)) {
    both(ctx, windmillPiece());
    drawSails(ctx, time, map);
    both(ctx, ladderPiece('mill', 2758, MILL.balcony, SQ));
  }
  draw(P.board - 50, P.board + 56, boardPiece(P.board));
  if (vis(cam, width, P.board - 50, P.board + 70)) drawBalloons(ctx, P.board, groundY(P.board), time);
  draw(P.shed - 88, P.shed + 88, workshedPiece(P.shed));
  draw(P.malvina - 70, P.malvina + 76, villainTowerPiece(P.malvina));
  breatheAt(ctx, cam, width, P.market, time, 2.3, mochiGatePiece('market', P.market, 'MARKET'));
  draw(P.lodge - 112, P.lodge + 112, lodgePiece(P.lodge));
  if (vis(cam, width, TOWER.x - 76, TOWER.x + 76)) {
    both(ctx, watchtowerPiece());
    both(ctx, ladderPiece('tower', 4194, TOWER.deck, groundY(4194)));
  }
  drawRunners(ctx, map, time, (x, r) => vis(cam, width, x - r, x + r));
  draw(P.rack - 100, P.hay + 50, rangeBitsPiece(P.rack, P.hay));
  PENNANTS.forEach((p, i) => vis(cam, width, p[0] - 34, p[0] + 34) && drawPennant(ctx, p, i, turnOf(map, time), time));
  drawTargets(ctx, map, cam, width, time);
  draw(P.east - 72, P.east + 72, trellisPiece(P.east));
  // over the roofs
  draw(PORCH.x - 12, PORCH.x + PORCH.w, porchPiece());
  draw(PLANKS.x, PLANKS.x + PLANKS.w, planksPiece());
  draw(DECK.x, DECK.x + DECK.w, deckPiece());
  if (vis(cam, width, HOIST.x - 10, HOIST.x + 10)) drawHoist(ctx, map, time);
  // the hill itself, and what's under the houses
  ctx.fillStyle = DEEP;
  ctx.beginPath();
  ctx.moveTo(cam.x - 20, cam.y + 1200);
  for (let x = Math.max(0, Math.floor(cam.x / 40) * 40 - 40); x <= Math.min(WIDTH, cam.x + width + 60); x += 40) ctx.lineTo(x, groundY(x) + 150);
  ctx.lineTo(cam.x + width + 60, cam.y + 1200);
  ctx.closePath();
  ctx.fill();
  for (let i = Math.max(0, Math.floor((cam.x - 10) / STRIP)); i < STRIPS && i * STRIP - 20 < cam.x + width; i++) both(ctx, stripPiece(i));
  for (const c of CELLARS) if (vis(cam, width, c.x - c.w / 2 - 12, c.x + c.w / 2 + 12)) drawCellar(ctx, map, c.id, time);
  for (const b of LANE_BITS) if (vis(cam, width, b.x - 50, b.x + 90)) at(ctx, b.kind === 'mat' ? matPiece(b.dark) : chalkPiece(), b.x, groundY(b.x) + 1);
  if (vis(cam, width, RIVER[0] - 40, RIVER[1] + 60)) {
    both(ctx, riverBedPiece());
    drawRiver(ctx, time);
    drawWheel(ctx, time);
    both(ctx, bridgePiece());
  }
  for (const x of LAMPS) if (vis(cam, width, x - 14, x + 14)) at(ctx, lampPiece(), x, groundY(x) + 1);
  drawLittleLife(ctx, map, cam, width, time);
  if (vis(cam, width, 3500, 3600)) drawSpyglass(ctx, map, time);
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
function drawLittleLife(ctx, map, cam, width, time) {
  const { beat } = turnOf(map, time);
  const mx = PLACES.malvina;
  const my = groundY(mx);
  if (vis(cam, width, mx - 60, mx + 60)) {
    const g = 0.5 + 0.5 * Math.sin(time * 1.3);
    glow(ctx, mx, my - 98, 22, '#c88aff', 0.18 + 0.2 * g);
    const tw = Math.max(0, Math.sin(time * 2.2)) ** 3;
    glow(ctx, mx + 18, my - 202, 16, '#fff0a0', 0.5 * tw);
    sparkle(ctx, mx + 18, my - 202, 3 + 4 * tw, tw);
  }
  // Lulu's hair dryer on its hook, hitched to the rope: a puff of warm air on every heave
  const lx = PLACES.lulu + 38;
  if (vis(cam, width, lx - 30, lx + 30)) {
    for (let k = 0; k < 3; k++) {
      const v = (time * 0.9 + k / 3) % 1;
      ctx.strokeStyle = `rgba(255,130,90,${0.9 * beat * (1 - v)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(lx + 4 + v * 16, LANE - 54 + Math.sin(v * 6 + k) * 2, 2 + v * 3, Math.PI * 0.2, Math.PI * 1.6);
      ctx.stroke();
    }
  }
  for (const [x, y, k] of [[PLACES.lulu - 20, groundY(PLACES.lulu) - 72, 0], [PLACES.pip - 24, groundY(PLACES.pip) - 58, 1], [PLACES.pip + 8, groundY(PLACES.pip) - 58, 2]]) {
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
      puff(ctx, bx + 10 + Math.sin(u * 5 + k) * 6 + u * 10, groundY(bx) - 40 - u * 50, 3 + u * 6, '#fff6ea', '#f6e6ee', u > 0.6 ? (u - 0.6) / 0.4 : 0, k * 0.4);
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
      const y = groundY(tx) - 150 * s + u * 150 * s;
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
  return piece('sv:sail', [-12, -132, 18, 4], (P) => {
    // the cloth first, bellied a little, laced to the frame; then the frame's laths over it
    const c = poly(cr([[3, -22], [13, -23], [14.6, -72], [13.6, -126], [3, -127]], true, 5));
    P.add(c, lin(2, 0, 15, 0, [[0, '#ffffff'], [0.5, '#fff6ee'], [1, '#f4d8dc']]), true, { lw: 1.2 });
    for (let k = 0; k < 4; k++) P.detail(poly(ribbon([[5, -34 - k * 25], [9, -40 - k * 25], [14, -40 - k * 25]], (u) => 5 * Math.sin(Math.PI * u), { n: 4 })), 'rgba(212,160,184,0.34)', { clip: c, blur: 1.4 });
    for (let y = -32; y > -126; y -= 15.4) timber(P, 1, y, 13.6, 2, { lw: 0.8 });
    timber(P, -2.8, -129, 5.6, 129);
  }, { out: OWN, lw: 1.3 });
}
function drawSails(ctx, time, map) {
  // (they turn with the rope: machine.js turnOf, a notch for each heave, or by themselves once the wind is back)
  const { a: pulled, wind } = turnOf(map, time);
  const a = pulled * 0.24;
  if (!wind) {
    // (in the team's hands the rope is drawn with them, render/townlife.js; nobody on it, it hangs from the pulley
    // down to its peg at the windmill's foot)
    if (!map.svHeave?.count) {
      const [px, py] = PULLEY.peg;
      cord(ctx, [[PULLEY.x, PULLEY.y], [PULLEY.x + 2, (PULLEY.y + py) / 2], [px, py - 6]], 2.2);
      ctx.fillStyle = WOOD[3];
      ctx.fillRect(px - 2, py - 9, 4, 9);
    }
    // the rope from the team's pulley on the tower's side up to the hub, and the pulley wheel turning
    cord(ctx, [[PULLEY.x - 2, PULLEY.y], [MILL.x + 6, MILL.hubY + 6]], 2.2);
    drawGear(ctx, PULLEY.x, PULLEY.y, 8, pulled * 2.4);
  }
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.translate(MILL.x, MILL.hubY);
    ctx.rotate(a + (k * Math.PI) / 2);
    both(ctx, sailPiece());
    ctx.restore();
  }
  drawGear(ctx, MILL.x, MILL.hubY, 11, a);
  // the plaque over its door, with the name of the one who brought the wind back (two short lines, clear of the ladder)
  if (wind && map.sproutHero) {
    const lines = [map.sproutHero, 'the One Who Showed Up'];
    const x = MILL.x + 6;
    ctx.font = '800 6.4px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    const pw = Math.min(84, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 10);
    ctx.fillStyle = '#fce4ac';
    ctx.strokeStyle = '#cc9c70';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, SQ - 82, pw, 19, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4a3220';
    ctx.textAlign = 'center';
    lines.forEach((l, i) => ctx.fillText(l, x, SQ - 74 + i * 7.8, pw - 6));
  }
}
const reedPiece = (v) => piece(`sv:reed${v}`, [-12, -34, 12, 3], (P) => {
  for (const [a, b, w] of [[-7, -21, 3.4], [6, -17, 3]]) P.add(poly(ribbon(cr([[0, 1], [a * 0.3, b * 0.5], [a, b]], false, 5), (u) => w * (1 - u) ** 0.7 + 0.2, { n: 2 })), lin(0, b, 0, 0, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 0.8 });
  P.add(poly(ribbon(cr([[0, 1], [0.8, -14], [0, -31]], false, 5), () => 1.5, { n: 2 })), GRASS[2], true, { lw: 0.8 });
  const h = v ? -23 : -25;
  P.add(ell(0, h, 2.5, 5.4), lin(-2.5, 0, 2.5, 0, [[0, '#e4b494'], [0.5, '#c88c74'], [1, '#a46c64']]), true, { lw: 0.9 });
}, { out: OWN, lw: 0.9 });
// The river: clear water between the banks, a lit surface line, slow ripples flowing east.
function drawRiver(ctx, time) {
  const [x0, x1] = RIVER;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0 + 2, WATER_Y);
  for (const [x, y] of RIVER_BED) if (y > WATER_Y) ctx.lineTo(x, y);
  ctx.lineTo(x1 - 2, WATER_Y);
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
    for (const [dy, k, col] of [[0.9, 1.04, '#4c9c84'], [0, 1, '#84cc94'], [-0.5, 0.66, '#b0e4a4']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x - (1 - k) * 4, y + dy, 10 * k, 2.8 * k, 0, 0.35, TAU - 0.1);
      ctx.lineTo(x, y + dy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = c;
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
    at(ctx, reedPiece(k % 2), 0, 0);
    ctx.restore();
  }
}
// The mill's water wheel, turning in the river by the east bank (behind the bridge): its paddles lift water that
// falls back in drops, rings spreading where they land.
function wheelPiece() {
  return piece('sv:wheel', [-56, -56, 56, 56], (P) => {
    // spokes, then two rims with the paddles let in between them, then the hub
    const spoke = (a, r0, r1, w) => {
      const [c, s] = [Math.cos(a), Math.sin(a)];
      P.add(poly(ribbon([[c * r0, s * r0], [(c * (r0 + r1)) / 2, (s * (r0 + r1)) / 2], [c * r1, s * r1]], () => w, { n: 3, caps: false })), lin(-s * -w + c * r1 * 0.5, c * -w + s * r1 * 0.5, -s * w + c * r1 * 0.5, c * w + s * r1 * 0.5, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
    };
    for (let i = 0; i < 10; i++) spoke((i / 10) * TAU + 0.31, 6, 40, 3.2);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const q = (u, v) => [c * u - s * v, s * u + c * v];
      const b = poly(soft([q(36, -5.4), q(52, -6.4), q(52, 6.4), q(36, 5.4)], 2));
      P.add(b, lin(...q(44, -6), ...q(44, 6), [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.1 });
      P.stroke([q(38, 1.4), q(50, 2)], rgba(WOOD[3], 0.45), 0.9, { clip: b });
    }
    const ring = [...Array(61)].map((_, i) => [Math.cos((i / 60) * TAU) * 41, Math.sin((i / 60) * TAU) * 41]);
    P.add(poly(ribbon(ring, () => 5.4, { n: 1, caps: false })), lin(-40, -40, 40, 40, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    P.add(ell(0, 0, 8.6, 8.6), rad(-2.6, -2.6, 11, [[0, WOOD[0]], [0.6, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.3 });
    P.add(ell(0, 0, 3.4, 3.4), rad(-1, -1, 4.6, [[0, '#fff8d4'], [1, '#f4c078']]), true, { lw: 0.9 });
  }, { out: OWN, lw: 1.3 });
}
const axlePiece = () => piece('sv:axle', [-8, -8, 64, 8], (P) => {
  timber(P, 0, -3.6, 60, 7.2);
  P.add(ell(0, 0, 4.6, 4.6), rad(-1.4, -1.4, 6, [[0, '#fff8d4'], [1, '#f4c078']]), true, { lw: 1 });
}, { out: OWN, lw: 1.2 });
const WHEEL = { x: 2626, y: LANE - 22 };
function drawWheel(ctx, time) {
  ctx.save();
  ctx.translate(WHEEL.x, WHEEL.y);
  ctx.rotate(time * 0.5);
  both(ctx, wheelPiece());
  ctx.restore();
  // its axle into the east bank
  at(ctx, axlePiece(), WHEEL.x, WHEEL.y);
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

// The pennants on the watchtower and over the range: with no wind they hang straight down, giving a little kick when
// the rope heaves the hill; once it's back they fly.
const PENNANTS = [[TOWER.x, TOWER.deck - 116, 20, PINK], [(PLACES.rack + PLACES.hay) / 2 + 10, groundY(PLACES.rack) - 110, 28, MINT]];
function drawPennant(ctx, [x, y, l, C], i, { beat, wind }, time) {
  const h = l * 0.62;
  const s = Math.sin(time * 1.1 + i * 2) * 0.8 + beat * 2.2 * Math.sin(time * 5 + i);
  const w = Math.sin(time * 6.4 + i);
  const v = Math.sin(time * 6.4 - 1.3 + i);
  // its fold along the top, its tip, its fold along the bottom
  const [a, tip, b] = wind
    ? [[x + l * 0.5, y - 1 + 3 * v], [x + l, y + h * 0.5 + 3.4 * w], [x + l * 0.5, y + h * 0.86 + 3 * v]]
    : [[x + l * 0.46 + s, y + h * 0.2], [x + l * 0.26 + s * 1.6, y + h * 0.7 + l * 0.72], [x + l * 0.02 + s * 0.6, y + h * 1.25]];
  const g = ctx.createLinearGradient(x, y, x + l * 0.5, y + h);
  g.addColorStop(0, C[1]);
  g.addColorStop(0.5, C[2]);
  g.addColorStop(1, C[3]);
  ctx.fillStyle = g;
  ctx.strokeStyle = C[3];
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(...a, ...tip);
  ctx.quadraticCurveTo(...b, x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
// Pip's compass, its needle going round with the rope (which is why it isn't for sale).
function drawCompass(ctx, { a }) {
  const [x, y] = [PLACES.pip + 38, groundY(PLACES.pip) - 59];
  const [dx, dy] = [Math.cos(a * 1.1) * 3.1, Math.sin(a * 1.1) * 3.1];
  for (const [s, c] of [[1, '#e0404c'], [-1, '#5c6cb0']]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx * s, y + dy * s);
    ctx.stroke();
  }
}
const arrowPiece = (i) => piece(`sv:arrow${i}`, [-2, -13, 15, 3], (P) => {
  const c = [PINK[2], MINT[2], '#ffe08c'][i % 3];
  P.add(poly(ribbon([[0, 0], [5, -3.6], [9, -6.6]], () => 1.6, { n: 2 })), WOOD[2], true, { lw: 0.7 });
  for (const s of [-1, 1]) P.add(poly(cr([[6.4, -4.8], [7.6 + s * 2.2, -5.6 + s * 2.6], [11 + s * 1.8, -8.2 + s * 2.4], [10.4, -7.8]], true, 3)), s < 0 ? mixHex(c, '#ffffff', 0.5) : c, true, { lw: 0.7 });
}, { out: OWN, lw: 0.8 });
// Kestrel's targets, hitched to the rope like everything else: round they go a notch, just as you've got your eye in.
function drawTargets(ctx, map, cam, width, time) {
  const { a } = turnOf(map, time);
  for (const [i, x] of TARGETS.entries()) if (vis(cam, width, x - 22, x + 22)) {
    at(ctx, targetPiece(), x, groundY(x) + 1);
    ctx.save();
    ctx.translate(x, groundY(x) - 33);
    ctx.rotate(a * 0.5 + i);
    // somebody's three best arrows, going round with it
    for (const [r, q] of [[3, 0.4], [8, 2.2], [11, 4.4]].slice(0, 3 - i)) {
      ctx.save();
      ctx.rotate(q);
      ctx.translate(r, 0);
      at(ctx, arrowPiece(i), 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
}

// ---------- The capsule machine and the bench, live ----------
function drawGacha(ctx, map, x, gy, time) {
  const turn = performance.now() / 1000 - (map.gachaTurn ?? -99);
  const pulling = turn >= 0 && turn < 0.75;
  const shake = pulling || turnOf(map, time).beat > 0.6;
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
  map.svYou = hero.x == null ? null : hero;
  const near = (x, r) => vis(cam, width, x - r, x + r);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  drawEastRope(ctx, map, time, near);
  // the stove: its fire breathing in the arch, the pot's lid rattling on the boil, steam puffs
  const sx = map.stove;
  if (sx != null && vis(cam, width, sx - 50, sx + 50)) {
    const gy = groundY(sx);
    const ph = sx * 0.017;
    both(ctx, stovePiece(sx));
    const fl = 0.75 + 0.25 * Math.sin(time * 7 + ph) * Math.sin(time * 3.1);
    glow(ctx, sx, gy - 10, 30, '#ffb35a', 0.5 * fl);
    ctx.fillStyle = '#ffac5c';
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
    drawFountainWater(ctx, time, turnOf(map, time).beat);
  }
  // the craft bench in the workshop: sparks off its anvil now and then, a shower with each blow while someone works
  if (map.bench != null && vis(cam, width, map.bench - 60, map.bench + 60)) drawBench(ctx, map.bench, groundY(map.bench), time, map.benchWork ?? null);
  // the capsule machine: its capsules breathing and hopping in the glass (tumbling while someone pulls), the crank
  // turning, a ring of little lights chasing round the globe
  if (map.gacha != null && vis(cam, width, map.gacha - 60, map.gacha + 60)) drawGacha(ctx, map, map.gacha, groundY(map.gacha), time);
  // chimney smoke: the farmhouse's and the bakery's
  if (vis(cam, width, PLACES.farm, PLACES.farm + 120)) smoke(ctx, PLACES.farm + 53, groundY(PLACES.farm) - 184, time, 1, '#ffffff', map.sproutWind);
  if (vis(cam, width, PLACES.bakery - 80, PLACES.bakery + 40)) smoke(ctx, PLACES.bakery - 37, groundY(PLACES.bakery) - 204, time, 2, '#fff2e6', map.sproutWind);
  drawFlourLine(ctx, map, time, near);
  drawWordBlooms(ctx, map, cam, width, time);
  ctx.restore();
  return true;
}
// (straight up, with no wind; leaning away once it's back)
function smoke(ctx, x, y, time, seed, c, wind) {
  for (let k = 0; k < 5; k++) {
    const u = (time * 0.18 + k / 5 + seed * 0.13) % 1;
    const px = x + Math.sin(u * 4 + k + time * 0.5) * (1.5 + u * 4) + (wind ? u * 40 : 0);
    const py = y - u * 70;
    ctx.save();
    ctx.globalAlpha = Math.min(1, u * 4) * (1 - u) * 0.85;
    puff(ctx, px, py, 3 + u * 9, c, '#ece6fa', u > 0.6 ? (u - 0.6) / 0.4 : 0, k * 0.29 + seed);
    ctx.restore();
  }
}
// The fountain's water: thin falls from the sprout's leaves into the shell and from the shell into the basin,
// flowing (dashes running down), rings widening in the basin.
function drawFountainWater(ctx, time, beat) {
  const x = FOUNTAIN.x;
  const y = groundY(x);
  ctx.save();
  ctx.lineCap = 'round';
  const fall = (sx0, sy0, ex, ey, w) => {
    const cx = sx0 + (ex - sx0) * 0.75;
    const cy = sy0 - 4 - 16 * beat;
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
  // (the rope works the pump: on a heave it leaps)
  ctx.fillStyle = 'rgba(160,232,255,0.9)';
  for (let k = 0; k < 9; k++) {
    const u = (time * 1.1 + k / 9) % 1;
    const s = (k % 3) - 1;
    ctx.beginPath();
    ctx.arc(x + s * (3 + u * 13), y - 104 - (10 + 34 * beat) * 4 * u * (1 - u), 1.9 * (1 - u * 0.4), 0, TAU);
    ctx.fill();
  }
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

// One petal in the colour set, its middle turned a little to the light.
function petal(ctx) {
  for (const k of [1, 0.62]) {
    if (k < 1) ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(0, -4 * k);
    ctx.quadraticCurveTo(4 * k, -2 * k, 2.4 * k, 3 * k);
    ctx.quadraticCurveTo(0, 4.4 * k, -2.4 * k, 3 * k);
    ctx.quadraticCurveTo(-4 * k, -2 * k, 0, -4 * k);
    ctx.fill();
  }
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
    for (const [x, y] of [[PLACES.farm - 59, 90], [PLACES.farm + 61, 90], [PLACES.bakery - 48, 53], [PLACES.bakery + 48, 53], [MILL.x, 128], [PLACES.lodge - 40, 54], [PLACES.lodge + 40, 54], [PLACES.malvina, 100]].map(([x, h]) => [x, groundY(x) - h])) {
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
    petal(ctx);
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
    petal(ctx);
    ctx.restore();
  }
}
