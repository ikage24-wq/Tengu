// Pastel Harbor (remade from scratch 2026-12-02 from the player's pick "B, Thieves' Honest Harbour",
// studio/concept/pastel-harbor-concepts.png, docs/remakes/pastel-harbor.md; data/maps.js harbor, `painted: 'harbor'`).
// A thieves' port at dusk trying very hard to look honest: a padlock on the clock tower, a bench chained to the street,
// "NOT STOLEN" tags on the fish, the great galleon in the middle of town freshly renamed THE HONEST MAIDEN (the old
// name still shows under the paint), a warehouse "definitely empty" whose doors rattle now and then.
//   drawHarborBack    the far view (back.js; scenery.js)
//   drawHarborGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the bay's water and the
//                     galleon, the buildings, the street and its quay wall, the boardwalk, lamps, gates
//   drawHarborStreet  (town.js drawStreet, in place of the town's generic pieces): the stove, the bench, the capsule
//                     machine, the fountain's water, chimney smoke
//   drawHarborLife    over it all (scenery.js drawCritters): lamplight and lit windows at dusk, moth lanterns, drips
// Everything still is painted once (bossart/kit.js pieces); only light, water and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, cr, poly, ell, lin, rgba, piece, drawPiece } from '../bossart/kit.js';
import { rng, rect } from '../sproutvillage/ground.js';
import { GLOBE, ANVIL_AT, gachaBodyPiece, gachaGlassPiece, crankPiece, benchPiece, potLidPiece, PINK } from '../sproutvillage/buildings.js';
import { drawGlobe } from '../gacha.js';
import { puff } from '../fxkit.js';
import { layoutOf } from './layout.js';
import { INK, CLOCK, nightMarketPiece, canalHousePiece, fishStallPiece, cartPiece, chainBenchPiece, clockTowerPiece, padlockPiece, officePiece, fishVanePiece, fountainPiece, boardPiece, stovePiece, workshedPiece, boardwalkPiece, galleonPiece, mothHallPiece, mothLanternPiece, marloweHousePiece, warehousePiece, warehouseDoorsPiece, netRackPiece, berthPiece, steamerPiece, lighthousePiece, lampPiece, gatePiece, peekPiece, openingPath } from './buildings.js';
import { drawHarborFar } from './back.js';
import { phase } from '../phase.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  // the street in stretches of about 650, cut round the bay
  STRETCHES = [];
  const cuts = L.BAY ? [[-10, L.BAY.x0], [L.BAY.x1, L.WIDTH + 10]] : [[-10, L.WIDTH + 10]];
  for (const [a, b] of cuts) for (let x = a; x < b; x += 650) STRETCHES.push([x, Math.min(b, x + 650)]);
}
const isHarbor = (map) => map?.look?.painted === 'harbor';
const ease = (u) => u * u * (3 - 2 * u);
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, pc, x, y, r = 0, s = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (s !== 1) ctx.scale(s, s);
  both(ctx, pc);
  ctx.restore();
};
const vis = (cam, width, x0, x1) => x1 - cam.x > -60 && x0 - cam.x < width + 60;
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const MARKET_S = 0.72;
const BRICK = ['#ffe4dc', '#f4c4b6', '#e4a294', '#c47e74', '#8a5656'];
// (where the harbour's water comes up the quay wall, below the street)
const WATER = 62;
const QUAY = ['#efe0e6', '#d8c4cc', '#bca6b2', '#9a8292', '#6e5a6a'];

// ---------- the street: rose brick paving along the top, the stone quay wall below it ----------
function streetPiece(x0, x1, bottom) {
  return piece(`hb:street:${x0}:${x1}:${L.GY}:${bottom}`, [x0 - 6, L.GY - 6, x1 + 6, bottom], (P) => {
    const GY = L.GY;
    const r = rng(x0 + 31);
    const pave = rect(x0 - 30, GY - 2, x1 - x0 + 60, 16);
    P.add(pave, lin(0, GY - 2, 0, GY + 14, [[0, BRICK[0]], [0.4, BRICK[1]], [1, BRICK[2]]]), false);
    // herringbone-ish bricks, lit edge along the top
    for (let x = x0 - 24; x < x1 + 24; x += 12) P.stroke([[x, GY + 1], [x + 6, GY + 12]], rgba(BRICK[3], 0.28), 0.8, { clip: pave });
    P.band(pave, [[x0 - 30, GY], [x1 + 30, GY]], 1.6, rgba('#ffffff', 0.7));
    // the quay wall: big soft stone blocks, a few with moss, darker toward the water
    const wall = rect(x0 - 30, GY + 14, x1 - x0 + 60, bottom - GY - 14);
    P.add(wall, lin(0, GY + 14, 0, bottom, [[0, QUAY[1]], [0.6, QUAY[2]], [1, QUAY[3]]]), false);
    for (let row = 0, y = GY + 14; y < bottom; y += 22, row++) {
      P.stroke([[x0 - 30, y], [x1 + 30, y]], rgba(QUAY[4], 0.3), 1, { clip: wall });
      for (let x = x0 - 30 + (row % 2) * 24; x < x1 + 30; x += 48) P.stroke([[x, y], [x, y + 22]], rgba(QUAY[4], 0.25), 1, { clip: wall });
    }
    for (let i = 0; i < (x1 - x0) / 220; i++) {
      const x = x0 + r() * (x1 - x0);
      P.detail(ell(x, GY + 20 + r() * 4, 10, 2.6), rgba('#8cc890', 0.45), { clip: wall });
    }
    P.band(wall, [[x0 - 30, GY + 15], [x1 + 30, GY + 15]], 3, rgba(QUAY[4], 0.3));
    // iron mooring rings on the wall, and the dark wet line where the tide comes up
    for (let x = Math.ceil(x0 / 260) * 260 + 60; x < x1; x += 260) {
      P.add(ell(x, GY + 34, 4, 2), '#7a6a80', true, { lw: 0.8 });
      P.stroke(cr([[x - 4, GY + 35], [x - 5, GY + 44], [x, GY + 47], [x + 5, GY + 44], [x + 4, GY + 35]], false, 3), '#625878', 1.6);
    }
    P.band(wall, [[x0 - 30, GY + WATER - 8], [x1 + 30, GY + WATER - 8]], 10, rgba('#6a8a90', 0.3));
    for (let i = 0; i < (x1 - x0) / 90; i++) P.detail(ell(x0 + r() * (x1 - x0), GY + WATER - 4, 8, 1.6), rgba('#9ac890', 0.5), { clip: wall });
  }, { out: INK, lw: 1.2 });
}
// The bay's water: behind the boardwalk (where the galleon floats, its far edge against the quay walls either side)
// and under it, between the piles. Drawn live: a breathing surface line, glints drifting, the galleon's reflection.
function drawBayWater(ctx, map, time, bottom, front, B = L.BAY) {
  const top = L.GY - 40;
  const y0 = front ? L.GY + 8 : top;
  const g = ctx.createLinearGradient(0, y0, 0, bottom);
  g.addColorStop(0, front ? '#7cc0e0' : '#a8daf0');
  g.addColorStop(1, '#5a9ac8');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(B.x0, y0);
  for (let x = B.x0; x <= B.x1; x += 8) ctx.lineTo(x, y0 + Math.sin(x * 0.05 + time * 1.4) * 1.2);
  ctx.lineTo(B.x1, bottom);
  ctx.lineTo(B.x0, bottom);
  ctx.fill();
  const night = map.night ?? 0;
  for (let i = 0; i < 18; i++) {
    const x = B.x0 + 10 + ((i * 73.3 + time * 9) % (B.x1 - B.x0 - 20));
    const y = y0 + 6 + ((i * 29) % Math.max(8, (bottom - y0) - 12));
    ctx.fillStyle = `rgba(255,255,255,${(0.35 + 0.35 * Math.sin(time * 2 + i)) * (1 - night * 0.4)})`;
    ctx.fillRect(x, y, 7, 1.2);
  }
}

// ---------- Behind the walkers ----------
export function drawHarborGround(ctx, map, cam, width, time) {
  if (!isHarbor(map)) return;
  use(map);
  const bottom = (map.height ?? L.GY + 80) + 120;
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the harbour's water behind the street (behind the docks): the steamer and the lighthouse stand in it
  for (const w of L.BACKWATER) if (w !== L.BACKWATER[0] || !L.BAY) if (vis(cam, width, w.x0, w.x1)) drawBayWater(ctx, map, time, L.GY + 10, false, w);
  // the lighthouse out on the breakwater, behind everything on the docks
  if (L.LIGHTHOUSE && vis(cam, width, L.LIGHTHOUSE.x - 60, L.LIGHTHOUSE.x + 60)) at(ctx, lighthousePiece(), L.LIGHTHOUSE.x, L.GY - 34, 0, 0.62);
  // the bay: its water behind the boardwalk, the galleon moored in it, bobbing gently on the swell
  if (L.BAY && vis(cam, width, L.BAY.x0, L.BAY.x1)) {
    drawBayWater(ctx, map, time, L.GY + 10, false);
    if (L.GALLEON && L.DECKS.length >= 3) {
      const gx = L.GALLEON.x;
      const decks = L.DECKS.slice().sort((a, b) => b[2] - a[2]);
      const [main, stern, nest] = [decks.find((d) => d[1] - d[0] > 150), decks.find((d) => d[1] - d[0] <= 150 && d[1] - d[0] > 60), decks.find((d) => d[1] - d[0] <= 60)];
      const water = L.GY - 26;
      const local = [stern, main, nest].map(([a, b, y]) => [a - gx, b - gx, y - water]);
      const bob = Math.sin(time * 0.8) * 0.6;
      ctx.save();
      ctx.translate(gx, water + bob);
      ctx.rotate(Math.sin(time * 0.5) * 0.002);
      both(ctx, galleonPiece(L.GALLEON, local));
      ctx.restore();
      // her flag at the masthead, rippling
      const fx = (nest[0] + nest[1]) / 2;
      const fy = nest[2] - 40 + bob;
      ctx.fillStyle = PINK[2];
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      for (let k = 0; k <= 6; k++) ctx.lineTo(fx + k * 4, fy + 2 + Math.sin(time * 4 - k * 0.8) * 1.6);
      for (let k = 6; k >= 0; k--) ctx.lineTo(fx + k * 4, fy + 12 + Math.sin(time * 4 - k * 0.8) * 1.6);
      ctx.fill();
    }
  }
  // Slick's night market on the galleon's main deck, opening as the dark comes on (it folds away by day)
  if (L.NIGHTMARKET && vis(cam, width, L.NIGHTMARKET.x - 80, L.NIGHTMARKET.x + 80)) {
    const open = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.3) / 0.3));
    const deck = L.DECKS.filter((d) => L.NIGHTMARKET.x > d[0] && L.NIGHTMARKET.x < d[1]).sort((a, b) => a[2] - b[2]).pop();
    if (open > 0.01 && deck) {
      ctx.save();
      ctx.globalAlpha = open;
      // (at 0.72: it fits between the galleon's middle and fore masts)
      at(ctx, nightMarketPiece(), L.NIGHTMARKET.x, deck[2] + Math.sin(time * 0.8) * 0.6, 0, MARKET_S);
      ctx.restore();
    }
  }
  // the Sea Biscuit at her berth, bobbing (behind the berth's posts)
  if (L.BERTH && vis(cam, width, L.BERTH.x - 120, L.BERTH.x + 120)) at(ctx, steamerPiece(), L.BERTH.x - 10, L.GY - 22 + Math.sin(time * 1.1) * 0.8, Math.sin(time * 0.7) * 0.006, 0.8);
  // the buildings along the street
  for (const h of L.HOUSES) if (vis(cam, width, h.x - h.w, h.x + h.w)) at(ctx, canalHousePiece(h), h.x, L.GY + 1);
  if (L.CLOCK && vis(cam, width, L.CLOCK.x - 50, L.CLOCK.x + 50)) {
    at(ctx, clockTowerPiece(), L.CLOCK.x, L.GY + 1);
    drawClock(ctx, L.CLOCK.x, L.GY + 1 + CLOCK.face, time);
  }
  if (L.OFFICE && vis(cam, width, L.OFFICE.x - 80, L.OFFICE.x + 80)) {
    at(ctx, officePiece(), L.OFFICE.x, L.GY + 1);
    // its fish weathervane turning a little this way and that
    ctx.save();
    ctx.translate(L.OFFICE.x, L.GY - 158);
    ctx.strokeStyle = '#625878';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.scale(Math.cos(Math.sin(time * 0.3) * 1.2), 1);
    both(ctx, fishVanePiece());
    ctx.restore();
  }
  if (L.BOARD && vis(cam, width, L.BOARD.x - 60, L.BOARD.x + 70)) at(ctx, boardPiece(), L.BOARD.x, L.GY + 1);
  if (L.BENCH != null && vis(cam, width, L.BENCH - 80, L.BENCH + 80)) at(ctx, workshedPiece(), L.BENCH, L.GY + 1);
  if (L.MOTHHALL && vis(cam, width, L.MOTHHALL.x - 90, L.MOTHHALL.x + 90)) at(ctx, mothHallPiece(), L.MOTHHALL.x, L.GY + 1);
  if (L.MARLOWE && vis(cam, width, L.MARLOWE.x - 70, L.MARLOWE.x + 70)) at(ctx, marloweHousePiece(), L.MARLOWE.x, L.GY + 1);
  if (L.WAREHOUSE && vis(cam, width, L.WAREHOUSE.x - 120, L.WAREHOUSE.x + 120)) {
    const wx = L.WAREHOUSE.x;
    at(ctx, warehousePiece(L.GALLERY.slice().sort((a, b) => b[2] - a[2]).map(([a, b, y]) => [a - wx, b - wx, y - L.GY])), wx, L.GY + 1);
    // the doors rattle now and then (something inside), the crane hook swings
    const k = (time + wx * 0.01) % 7.3;
    const rattle = k < 0.5 ? Math.sin(time * 55) * 1.1 * (1 - k / 0.5) : 0;
    at(ctx, warehouseDoorsPiece(), wx + rattle, L.GY + 1);
    const top = L.GALLERY.reduce((m, g) => Math.min(m, g[2]), L.GY);
    const hx = wx + 56;
    const sw = Math.sin(time * 0.9) * 0.12;
    ctx.save();
    ctx.translate(hx, top + 10);
    ctx.rotate(sw);
    ctx.strokeStyle = '#8a7060';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 46);
    ctx.stroke();
    ctx.strokeStyle = '#625878';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 52, 5, -Math.PI * 0.1, Math.PI * 1.2);
    ctx.stroke();
    ctx.restore();
  }
  if (L.STALL && vis(cam, width, L.STALL.x - 70, L.STALL.x + 70)) at(ctx, fishStallPiece(), L.STALL.x, L.GY + 1);
  if (L.PEOPLE.marlo != null && vis(cam, width, L.PEOPLE.marlo - 60, L.PEOPLE.marlo + 60)) at(ctx, cartPiece(), L.PEOPLE.marlo, L.GY + 1);
  if (L.NETRACK && vis(cam, width, L.NETRACK.x - 60, L.NETRACK.x + 60)) at(ctx, netRackPiece(), L.NETRACK.x, L.GY + 1, Math.sin(time * 0.8) * 0.01);
  if (L.BERTH && vis(cam, width, L.BERTH.x - 60, L.BERTH.x + 60)) at(ctx, berthPiece(), L.BERTH.x, L.GY + 1);
  for (const x of L.BENCHES) if (vis(cam, width, x - 40, x + 40)) at(ctx, chainBenchPiece(), x, L.GY + 1);
  // the doorways: the views first, the gates frame them
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 90, d.x + 90)) continue;
    const shift = Math.max(-14, Math.min(14, (d.x - (cam.x + width / 2)) * 0.05));
    ctx.save();
    ctx.clip(openingPath(d));
    ctx.translate(d.x + shift, d.y);
    both(ctx, peekPiece(d.peek));
    ctx.restore();
    at(ctx, gatePiece(d), d.x, d.y + 1);
  }
  // the street and its quay wall; the bay's water under the boardwalk, the boardwalk
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, streetPiece(x0, x1, bottom));
  {
    const a = Math.max(0, cam.x - 20);
    const b = Math.min(L.WIDTH, cam.x + width + 20);
    const wy = L.GY + WATER;
    const g = ctx.createLinearGradient(0, wy, 0, bottom);
    g.addColorStop(0, '#8cc8e4');
    g.addColorStop(1, '#5a90c0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(a, bottom);
    for (let x = a; x <= b; x += 8) ctx.lineTo(x, wy + Math.sin(x * 0.04 + time * 1.3) * 1.6);
    ctx.lineTo(b, bottom);
    ctx.fill();
    // the lap of the water against the wall, glints drifting
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = a; x <= b; x += 8) ctx.lineTo(x, wy - 1 + Math.sin(x * 0.04 + time * 1.3) * 1.6);
    ctx.stroke();
    for (let i = 0; i < 20; i++) {
      const gx = a + ((i * 97.7 + time * 7) % (b - a));
      ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(time * 2 + i)})`;
      ctx.fillRect(gx, wy + 8 + (i % 4) * 7, 7, 1.2);
    }
  }
  if (L.BAY && vis(cam, width, L.BAY.x0, L.BAY.x1)) {
    drawBayWater(ctx, map, time, bottom, true);
    both(ctx, boardwalkPiece(L.BAY.x0, L.BAY.x1, L.GY, bottom));
  }
  // the joints where the ground changes kind: no hard cuts
  for (const j of L.JOINTS) if (vis(cam, width, j.x - 40, j.x + 40)) at(ctx, jointPiece(j.kind, j.side, bottom - L.GY), j.x, L.GY);
  // the fishing nook at the boardwalk's end
  if (L.FISHNOOK && vis(cam, width, L.FISHNOOK.x - 40, L.FISHNOOK.x + 40)) both(ctx, fishNookPiece(L.FISHNOOK.x));
  // the gangway and the mast line
  for (const [x, top, bot] of L.LADDERS) if (vis(cam, width, x - 20, x + 20)) both(ctx, gangwayPiece(x, top, bot));
  ctx.strokeStyle = '#b89070';
  ctx.lineWidth = 2;
  for (const [x, top, bot] of L.LINES) if (vis(cam, width, x - 10, x + 10)) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.quadraticCurveTo(x + Math.sin(time) * 2, (top + bot) / 2, x, bot);
    ctx.stroke();
  }
  // the lamps, swaying a hair
  for (const x of L.LAMPS) if (vis(cam, width, x - 20, x + 20)) at(ctx, lampPiece(), x, L.GY + 1, Math.sin(time * 0.9 + x) * 0.006);
  ctx.restore();
}
// A joint (round its place on the street line, `side` the way the water lies): for the bay, the stone pier-head column
// standing in the water from the quay wall up to the street, its cap and bollard, the bay's side wall going back into
// the water behind (hiding where the water starts); for the water behind the docks, a rounded stone end rising out of it.
function jointPiece(kind, side, depth) {
  return piece(`hb:joint:${kind}:${side}:${depth}`, [-40, -48, 40, depth], (P) => {
    const s = side;
    if (kind === 'bay') {
      // the bay's side wall going back into the water behind the boardwalk (seen past the street's back edge)
      const side = poly([[0, -2], [s * 2, -40], [s * 34, -40], [s * 30, -2]]);
      P.add(side, lin(0, -40, 0, 0, [[0, QUAY[1]], [1, QUAY[3]]]), true, { lw: 1.1, lc: QUAY[4] });
      for (const y of [-28, -15]) P.stroke([[s * 1, y], [s * 32, y]], rgba(QUAY[4], 0.3), 0.9, { clip: side });
      for (const [x, y0, y1] of [[14, -40, -28], [24, -28, -15], [10, -15, -2]]) P.stroke([[s * x, y0], [s * x, y1]], rgba(QUAY[4], 0.25), 0.9, { clip: side });
      P.add(poly([[s * 1, -40], [s * 35, -40], [s * 35, -44], [s * 1, -44]]), lin(0, -44, 0, -40, [[0, QUAY[0]], [1, QUAY[1]]]), true, { lw: 0.9, lc: QUAY[4] });
      // the pier-head column: squared stone from the water up past the street, a cap, a bollard on it
      const c0 = -s * 2;
      const c1 = s * 18;
      const [a, b] = [Math.min(c0, c1), Math.max(c0, c1)];
      const col = poly([[a, -6], [b, -6], [b + s * 1, depth], [a - s * 1, depth]]);
      P.add(col, lin(a, 0, b, 0, [[0, QUAY[1]], [0.6, QUAY[2]], [1, QUAY[3]]]), true, { lw: 1.2, lc: QUAY[4] });
      for (let y = 16; y < depth; y += 22) P.stroke([[a, y], [b, y]], rgba(QUAY[4], 0.35), 1, { clip: col });
      P.band(col, [[a + 2, -4], [a + 2, depth]], 2.4, rgba('#ffffff', 0.35));
      P.detail(poly([[a, WATER - 10], [b, WATER - 10], [b, WATER + 2], [a, WATER + 2]]), rgba('#6a8a90', 0.35), { clip: col });
      P.add(poly(cr([[a - 3, -6], [a - 3, -12], [b + 3, -12], [b + 3, -6]], true, 2)), lin(0, -12, 0, -6, [[0, QUAY[0]], [1, QUAY[2]]]), true, { lw: 1.1, lc: QUAY[4] });
      const bx = (a + b) / 2;
      P.add(poly(cr([[bx - 5, -12], [bx - 4, -22], [bx - 6, -25], [bx + 6, -25], [bx + 4, -22], [bx + 5, -12]], true, 2)), lin(bx - 5, 0, bx + 5, 0, [[0, '#9a90a8'], [1, '#5a5268']]), true, { lw: 0.9 });
      // its rope looped to the boardwalk's rail
      P.stroke(cr([[bx, -20], [bx + s * 14, -12], [bx + s * 30, -22]], false, 4), '#c8a070', 1.6);
    } else {
      // a rounded stone end where the water behind the docks begins: big soft stones stepping down into it
      for (const [dx, dy, r] of [[0, -8, 12], [s * 12, -4, 9], [s * 22, -1, 6]]) P.add(poly(cr(Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * Math.PI * 2; return [dx + Math.cos(t) * r, dy + Math.sin(t) * r * 0.7]; }), true, 2)), lin(0, dy - r, 0, dy + r, [[0, QUAY[0]], [1, QUAY[2]]]), true, { lw: 1, lc: QUAY[4] });
      P.detail(poly([[-8, -14], [4, -16], [6, -12], [-6, -10]]), rgba('#9ac890', 0.5));
    }
  }, { out: INK, lw: 1.2 });
}
// The fishing nook at the boardwalk's end (round its place on the deck): a little stool, a bait bucket, a rod rest.
function fishNookPiece(x) {
  return piece(`hb:fishnook:${x}`, [x - 30, L.GY - 40, x + 30, L.GY + 4], (P) => {
    const y = L.GY;
    for (const dx of [-16, -6]) P.add(rect(x + dx - 1.5, y - 14, 3, 14), '#a8744a', true, { lw: 0.8 });
    P.add(poly(cr([[x - 20, y - 14], [x - 2, y - 14], [x - 2, y - 18], [x - 20, y - 18]], true, 2)), '#e8bf8e', true, { lw: 1 });
    P.add(poly(cr([[x + 4, y], [x + 3, y - 14], [x + 17, y - 14], [x + 16, y]], true, 2)), lin(x + 3, 0, x + 17, 0, [[0, '#c8d8e8'], [1, '#8aa0b8']]), true, { lw: 1 });
    P.add(rect(x + 2, y - 16, 16, 3), '#6a80a0', true, { lw: 0.8 });
    P.add(rect(x + 22, y - 30, 3, 30), '#a8744a', true, { lw: 0.8 });
    P.stroke([[x + 23, y - 30], [x + 28, y - 34]], '#a8744a', 1.6);
  }, { out: INK, lw: 1.2 });
}
function gangwayPiece(x, top, bot) {
  return piece(`hb:gangway:${x}:${top}:${bot}`, [x - 14, top - 4, x + 14, bot + 4], (P) => {
    for (const dx of [-9, 9]) P.add(rect(x + dx - 2, top, 4, bot - top), lin(0, top, 0, bot, [[0, '#e8bf8e'], [1, '#a8744a']]), true, { lw: 1 });
    for (let y = top + 12; y < bot; y += 16) P.add(rect(x - 9, y - 2, 18, 4), '#cf9a68', true, { lw: 0.8 });
  }, { out: INK, lw: 1.2 });
}
// The clock's hands (turning slowly) and the padlock hanging off the clock face, swinging a little.
function drawClock(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#5a4a5a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(time * 0.02 - 1.2) * 9, Math.sin(time * 0.02 - 1.2) * 9);
  ctx.stroke();
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(time * 0.24) * 13, Math.sin(time * 0.24) * 13);
  ctx.stroke();
  ctx.restore();
  at(ctx, padlockPiece(), x + 12, y + 20, Math.sin(time * 1.3) * 0.18);
}

// ---------- in front of the buildings (town.js drawStreet, in place of the town's generic pieces) ----------
export function drawHarborStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHarbor(map)) return false;
  use(map);
  map.hbYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.GY } : null;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const GY = L.GY;
  // the stove: its fire, the pot's lid rattling on the boil, steam
  if (L.STOVE != null && vis(cam, width, L.STOVE - 50, L.STOVE + 60)) {
    const sx = L.STOVE;
    const ph = sx * 0.017;
    at(ctx, stovePiece(), sx, GY + 1);
    const fl = 0.75 + 0.25 * Math.sin(time * 7 + ph) * Math.sin(time * 3.1);
    glow(ctx, sx, GY - 26, 26, '#ffb35a', 0.55 * fl);
    ctx.fillStyle = '#ffb040';
    ctx.beginPath();
    ctx.moveTo(sx - 8, GY - 12);
    ctx.quadraticCurveTo(sx - 9, GY - 22 * fl, sx - 2, GY - 30 * fl);
    ctx.quadraticCurveTo(sx + 1, GY - 22, sx + 4, GY - 28 * fl);
    ctx.quadraticCurveTo(sx + 9, GY - 20, sx + 8, GY - 12);
    ctx.fill();
    map.stoveHeat = (map.stoveHeat ?? 0) + ((map.stoveBusy ? 1 : 0) - (map.stoveHeat ?? 0)) * 0.05;
    const boil = Math.max(Math.max(0, Math.sin(time * 0.9 + ph)) ** 6, map.stoveHeat * (0.75 + 0.25 * Math.sin(time * 5.3 + ph)));
    ctx.save();
    ctx.translate(sx, GY - 64 - boil * Math.abs(Math.sin(time * 19)) * 1.4);
    ctx.rotate(boil * Math.sin(time * 38) * 0.05);
    both(ctx, potLidPiece());
    ctx.restore();
    for (let k = 0; k < 4; k++) {
      const u = (((time * 0.6 + k / 4 + ph) % 1) + 1) % 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, u * 5) * (1 - u) ** 1.4 * 0.9;
      puff(ctx, sx - 5 + k * 3.5 + Math.sin(u * 5 + k) * (2 + u * 4), GY - 70 - u * (30 + 10 * boil), 2.2 + u * (4.5 + 2.5 * boil), '#ffffff', '#ece6fa', u > 0.55 ? (u - 0.55) / 0.45 : 0, k * 0.37);
      ctx.restore();
      // the chimney pipe's smoke too
      const v = (((time * 0.4 + k / 4 + ph) % 1) + 1) % 1;
      ctx.fillStyle = `rgba(240,236,250,${0.5 * (1 - v)})`;
      ctx.beginPath();
      ctx.arc(sx + 22 + v * 10, GY - 100 - v * 36, 2 + v * 4, 0, TAU);
      ctx.fill();
    }
  }
  // the craft bench in the workshop: sparks off its anvil
  if (L.BENCH != null && vis(cam, width, L.BENCH - 60, L.BENCH + 60)) drawBench(ctx, L.BENCH, GY, time, map.benchWork ?? null);
  // the capsule machine
  if (L.GACHA != null && vis(cam, width, L.GACHA - 60, L.GACHA + 60)) drawGacha(ctx, map, L.GACHA, GY, time);
  // the fountain and its water
  if (L.FOUNTAIN && vis(cam, width, L.FOUNTAIN.x - 70, L.FOUNTAIN.x + 70)) {
    at(ctx, fountainPiece(), L.FOUNTAIN.x, GY + 1);
    drawFountainWater(ctx, L.FOUNTAIN.x, GY, time);
  }
  ctx.restore();
  return true;
}
function drawFountainWater(ctx, x, gy, time) {
  // the stream from the stone fish's mouth into the upper bowl, the spill over its rim into the pool, rings in the pool
  ctx.strokeStyle = 'rgba(200,236,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, gy - 64);
  ctx.quadraticCurveTo(x + 18, gy - 66, x + 18, gy - 52);
  ctx.stroke();
  for (let k = 0; k < 6; k++) {
    const u = ((time * 0.9 + k / 6) % 1);
    ctx.fillStyle = `rgba(220,244,255,${0.8 * (1 - u)})`;
    ctx.beginPath();
    ctx.arc(x - 18 + k * 7, gy - 50 + u * 28, 1.4, 0, TAU);
    ctx.fill();
  }
  for (let k = 0; k < 2; k++) {
    const u = ((time * 0.5 + k * 0.5) % 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x + (k ? 20 : -20), gy - 20, 4 + u * 14, 1 + u * 2, 0, 0, TAU);
    ctx.stroke();
  }
}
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
  const n = 14;
  const step = Math.floor(phase(map, 'harbor:bulbs', time, pulling ? 14 : 4));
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
      ctx.fillStyle = j % 2 ? `rgba(255,227,107,${1 - v})` : `rgba(255,179,90,${1 - v})`;
      ctx.beginPath();
      ctx.arc(ax + dir * 12 * v, ay - 5 - (14 + 8 * h(j + k)) * v + 26 * v * v, 1.4 * (1 - v * 0.5), 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- the far view ----------
export function drawHarborBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHarbor(map)) return;
  use(map);
  drawHarborFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all ----------
export function drawHarborLife(ctx, map, cam, width, height, time) {
  if (!isHarbor(map)) return;
  use(map);
  const night = map.night ?? 0;
  const dusk = Math.max(0.35, night);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // lit windows breathing warm light (it's dusk: always a little, more at night)
  for (const h of L.HOUSES) if (vis(cam, width, h.x - 80, h.x + 80)) glow(ctx, h.x, L.GY - h.h * 0.55, h.w * 0.7, '#ffe9a6', (0.08 + 0.05 * Math.sin(time * 1.3 + h.seed)) * dusk * 1.6);
  // bunting strung from gable to gable along the canal houses (and out to the gate), each flag swinging on its own
  {
    const hs = L.HOUSES.slice().sort((p, q) => p.x - q.x);
    const ends = [];
    if (L.PLACES.west != null && hs.length && hs[0].x - L.PLACES.west < 260) ends.push([[L.PLACES.west + 30, L.GY - 96], [hs[0].x - hs[0].w * 0.3, L.GY - hs[0].h + 18]]);
    for (let i = 1; i < hs.length; i++) if (hs[i].x - hs[i - 1].x < 220) ends.push([[hs[i - 1].x + hs[i - 1].w * 0.3, L.GY - hs[i - 1].h + 18], [hs[i].x - hs[i].w * 0.3, L.GY - hs[i].h + 18]]);
    const COLS = ['#ffb0cc', '#bfe4ff', '#fff2a0', '#c8f0d8', '#e0ccff'];
    for (const [[ax, ay], [bx, by]] of ends) {
      if (!vis(cam, width, ax, bx)) continue;
      const sag = 18 + Math.sin(time * 0.7 + ax) * 1.5;
      const at2 = (u) => [ax + (bx - ax) * u, ay + (by - ay) * u + Math.sin(u * Math.PI) * sag];
      ctx.strokeStyle = 'rgba(120,100,110,0.8)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) { const [x, y] = at2(k / 12); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      const n = Math.max(3, Math.floor((bx - ax) / 16));
      for (let k = 1; k < n; k++) {
        const [x, y] = at2(k / n);
        const sw = Math.sin(time * 2.2 + k * 0.9 + ax * 0.01) * 0.3;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sw);
        ctx.fillStyle = COLS[(k + Math.round(ax)) % COLS.length];
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 11);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  // now and then a curtain drawn across a lit window, and drawn back (someone at home)
  for (const h of L.HOUSES) {
    if (!vis(cam, width, h.x - 80, h.x + 80)) continue;
    const fTop = -h.h + 14;
    const floors = Math.max(1, Math.floor((-62 - fTop - 10) / 52));
    const fh = (-62 - fTop - 10) / floors;
    const ww = h.w * 0.17;
    const xs = h.w > 100 ? [-h.w * 0.36, -ww / 2, h.w * 0.36 - ww] : [-h.w * 0.3, h.w * 0.3 - ww];
    for (let f = 0; f < floors; f++) for (const [k, wx] of xs.entries()) {
      // each lit window's own candle-light, breathing on its own beat
      const wy0 = L.GY + fTop + f * fh + 10;
      const fl = 0.5 + 0.5 * Math.sin(time * (1.1 + k * 0.37 + f * 0.21) + h.seed + k * 2.1);
      glow(ctx, h.x + wx + ww / 2, wy0 + 12, 22, '#ffe2a0', (0.12 + 0.34 * fl) * dusk);
      const u = ((time * 0.11 + h.seed * 0.37 + f * 0.29 + k * 0.53) % 1);
      if (u > 0.3) continue;
      const cover = Math.sin((u / 0.3) * Math.PI);
      const wy = L.GY + fTop + f * fh + 10;
      const wh = Math.min(30, fh - 20);
      ctx.fillStyle = 'rgba(255,214,226,0.85)';
      ctx.fillRect(h.x + wx + 1, wy + 1, (ww - 2) * cover * 0.5, wh - 2);
      ctx.fillRect(h.x + wx + ww - 1 - (ww - 2) * cover * 0.5, wy + 1, (ww - 2) * cover * 0.5, wh - 2);
    }
    // the flowers in the top floor's boxes, nodding each on its own beat
    {
      const f = floors - 1;
      const wy = L.GY + fTop + f * fh + 10 + Math.min(30, fh - 20) + 1;
      for (const [k, wx] of xs.entries()) for (let j = 0; j < 4; j++) {
        const fx = h.x + wx + 1 + j * (ww / 3.4);
        const a = Math.sin(time * 1.7 + j * 1.3 + k + h.seed) * 0.35;
        ctx.save();
        ctx.translate(fx, wy);
        ctx.rotate(a);
        ctx.strokeStyle = '#6cbc72';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -6);
        ctx.stroke();
        ctx.fillStyle = ['#ff9ec0', '#fff2a0', '#ffffff', '#c8a8ff'][(j + k) % 4];
        ctx.beginPath();
        ctx.arc(0, -7, 2.2, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    // a little shop sign hanging off its bracket by the door, swinging
    {
      const sx = h.x - h.w * 0.12;
      const sy = L.GY - 74;
      ctx.strokeStyle = '#625878';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - 12, sy);
      ctx.lineTo(sx + 12, sy);
      ctx.stroke();
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.sin(time * 1.1 + h.seed) * 0.12);
      ctx.strokeStyle = '#8a7a8a';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-6, 5);
      ctx.moveTo(6, 0);
      ctx.lineTo(6, 5);
      ctx.stroke();
      ctx.fillStyle = '#fff6ea';
      ctx.fillRect(-9, 5, 18, 12);
      ctx.strokeStyle = '#a08a7a';
      ctx.strokeRect(-9, 5, 18, 12);
      ctx.fillStyle = ['#ff9ec0', '#7cc8e8', '#ffd06a'][Math.abs(Math.round(h.seed)) % 3];
      ctx.beginPath();
      ctx.arc(0, 11, 3.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  // the night market's lanterns strung along its awning, each breathing warm, its jars glowing
  if (L.NIGHTMARKET && night > 0.3 && vis(cam, width, L.NIGHTMARKET.x - 90, L.NIGHTMARKET.x + 90)) {
    const open = Math.min(1, (night - 0.3) / 0.3);
    const deck = L.DECKS.filter((d) => L.NIGHTMARKET.x > d[0] && L.NIGHTMARKET.x < d[1]).sort((a, b) => a[2] - b[2]).pop();
    if (deck) {
      const mx = L.NIGHTMARKET.x;
      const my = deck[2];
      for (let k = 0; k < 4; k++) {
        const lx = mx + (-48 + k * 32) * MARKET_S;
        const ly = my - 84 * MARKET_S + Math.sin(k * 1.3) * 2 + Math.sin(time * 1.2 + k) * 0.8;
        const b = 0.8 + 0.2 * Math.sin(time * 2.6 + k * 1.7);
        glow(ctx, lx, ly, 26, '#ffcf80', 0.4 * b * open);
        ctx.fillStyle = rgba(['#ffb0cc', '#fff2a0', '#a8f4ea', '#d8c4ff'][k], 0.95 * open);
        ctx.beginPath();
        ctx.ellipse(lx, ly, 4, 5, 0, 0, TAU);
        ctx.fill();
      }
      for (const [dx, c] of [[-40, '#a8f4ea'], [-30, '#ffd0f0'], [-20, '#fff2a0']]) glow(ctx, mx + dx * MARKET_S, my - 36 * MARKET_S, 10, c, (0.4 + 0.2 * Math.sin(time * 1.9 + dx)) * open);
    }
  }
  // the lamps' light
  for (const [i, x] of L.LAMPS.entries()) if (vis(cam, width, x - 80, x + 80)) {
    const b = (0.85 + 0.15 * Math.sin(time * 2.1 + i)) * dusk;
    glow(ctx, x, L.GY - 98, 60, '#ffd99a', 0.35 * b);
    glow(ctx, x, L.GY - 98, 12, '#fff6dc', 0.8 * b);
  }
  // the moth lanterns by the Moth Hall's door: wings opening and closing, a violet glow
  if (L.MOTHHALL && vis(cam, width, L.MOTHHALL.x - 90, L.MOTHHALL.x + 90)) {
    const mx = L.MOTHHALL.x;
    glow(ctx, mx, L.GY - 110, 50, '#d8b8ff', (0.18 + 0.08 * Math.sin(time * 1.6)) * (0.6 + dusk));
    for (const [k, dx] of [[0, -34], [1, 34]]) {
      const lx = mx + dx;
      const ly = L.GY - 78;
      // its iron bracket out from the wall beside the door, a scroll under it
      const out = dx < 0 ? 1 : -1;
      ctx.strokeStyle = '#3a2e52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx + out * 14, ly - 6);
      ctx.lineTo(lx, ly - 6);
      ctx.lineTo(lx, ly - 2);
      ctx.moveTo(lx + out * 14, ly + 4);
      ctx.quadraticCurveTo(lx + out * 6, ly + 2, lx + out * 3, ly - 6);
      ctx.stroke();
      ctx.save();
      ctx.translate(lx, ly + Math.sin(time * 1.3 + k) * 1.5);
      both(ctx, mothLanternPiece());
      const flap = 0.4 + 0.6 * Math.abs(Math.sin(time * 3.2 + k * 1.4));
      ctx.fillStyle = 'rgba(232,216,255,0.9)';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * 9 * flap, 10, 7 * flap, 5, s * 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      glow(ctx, lx, ly + 10, 18, '#ffe8a0', 0.4 * (0.5 + dusk));
    }
  }
  // the ship in Marlowe's round window bobbing
  if (L.MARLOWE && vis(cam, width, L.MARLOWE.x - 70, L.MARLOWE.x + 70)) {
    const sx = L.MARLOWE.x;
    const sy = L.GY - 170 + Math.sin(time * 1.6) * 1.2;
    ctx.fillStyle = '#ff9ec0';
    ctx.beginPath();
    ctx.moveTo(sx - 5, sy);
    ctx.lineTo(sx + 5, sy);
    ctx.lineTo(sx + 3, sy + 3);
    ctx.lineTo(sx - 3, sy + 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx - 0.5, sy - 7, 4, 6);
  }
  // the Sea Biscuit's funnel puffing
  if (L.BERTH && vis(cam, width, L.BERTH.x - 100, L.BERTH.x + 100)) for (let k = 0; k < 4; k++) {
    const u = ((time * 0.35 + k / 4) % 1);
    ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - u)})`;
    ctx.beginPath();
    ctx.arc(L.BERTH.x + 3 + u * 14 + Math.sin(u * 5 + k) * 3, L.GY - 22 - 88 - u * 44, 3 + u * 6, 0, TAU);
    ctx.fill();
  }
  // drips off the net rack's kelp, landing in little splashes
  if (L.NETRACK && vis(cam, width, L.NETRACK.x - 60, L.NETRACK.x + 60)) for (const [k, dx] of [[0, -20], [1, 4], [2, 26]]) {
    const u = ((time * 0.6 + k * 0.37) % 1);
    ctx.fillStyle = 'rgba(190,230,250,0.85)';
    ctx.beginPath();
    ctx.ellipse(L.NETRACK.x + dx, L.GY - 40 + u * u * 38, 1.2, 2, 0, 0, TAU);
    ctx.fill();
  }
  // the lighthouse's lamp, its beam sweeping at dusk
  if (L.LIGHTHOUSE && vis(cam, width, L.LIGHTHOUSE.x - 200, L.LIGHTHOUSE.x + 200)) {
    const lx = L.LIGHTHOUSE.x;
    const ly = L.GY - 34 - 245 * 0.62;
    glow(ctx, lx, ly, 40, '#fff2a0', 0.4 + 0.4 * dusk);
    ctx.save();
    ctx.globalAlpha = 0.18 * dusk;
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time * 0.4) * 1.1 + Math.PI);
    ctx.fillStyle = '#fff6c0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(260, -26);
    ctx.lineTo(260, 26);
    ctx.fill();
    ctx.restore();
  }
  // the gates' light, brighter as you come
  for (const d of L.DOORS) if (vis(cam, width, d.x - 80, d.x + 80)) {
    const you = map.hbYou ?? { x: cam.x + width / 2 };
    const k = ease(Math.max(0, 1 - Math.abs(you.x - d.x) / 140));
    glow(ctx, d.x, d.y - 40, 46, d.light, 0.08 + 0.18 * k + 0.1 * dusk);
  }
  ctx.restore();
}
// ---------- in front of everyone ----------
// The harbour water in front of the quay wall (below the street, so no one's feet or name): a near swell rolling along
// it, the lamps' warm light wobbling in it at dusk, and a few honest-looking things bobbing past (a crate with its
// "NOT STOLEN" tag hanging off it, a bottle with a note in it), drifting slowly with the tide.
const pmod = (a, b) => ((a % b) + b) % b;
const CRATE = ['#f2dcc0', '#d8b48e', '#b48c6a', '#8a6650', '#5e4438'];
export function drawHarborFront(ctx, map, cam, width, height, time) {
  if (!isHarbor(map)) return;
  use(map);
  const wy = L.GY + WATER;
  if (wy - cam.y > height + 10) return;
  const night = map.night ?? 0;
  const dusk = Math.min(1, 0.35 + night);
  const a = Math.max(0, cam.x - 20);
  const b = Math.min(L.WIDTH, cam.x + width + 20);
  const bottom = cam.y + height + 20;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the lamps in the water: a warm wobbling column under each, broken into short strokes
  for (const [i, x] of L.LAMPS.entries()) {
    if (x < a - 40 || x > b + 40) continue;
    for (let k = 0; k < 7; k++) {
      const y = wy + 5 + k * 6;
      const w = (9 - k) * (0.8 + 0.4 * Math.sin(time * 2.3 + k * 1.7 + i));
      const dx = Math.sin(time * 1.6 + k * 0.9 + i * 2) * 3;
      ctx.fillStyle = rgba(k % 2 ? '#ffe2a8' : '#fff2d0', (0.5 - k * 0.05) * dusk);
      ctx.fillRect(x + dx - w, y, w * 2, 1.6);
    }
  }
  // the near swell: a soft crest rolling along the wall's foot, its foam, the deeper water in front of it
  const crest = (x) => wy + 7 + Math.sin(x * 0.027 - time * 0.9) * 2.2 + Math.sin(x * 0.061 + time * 1.4) * 1.1;
  ctx.beginPath();
  ctx.moveTo(a, bottom);
  for (let x = a; x <= b; x += 6) ctx.lineTo(x, crest(x));
  ctx.lineTo(b, bottom);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, wy + 4, 0, wy + 70);
  g.addColorStop(0, rgba('#7cbce0', 0.5 - 0.15 * night));
  g.addColorStop(1, rgba('#4a7cb4', 0.72 - 0.15 * night));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba('#ffffff', 0.62 - 0.25 * night);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = a; x <= b; x += 6) {
    const on = Math.sin(x * 0.05 - time * 0.9) > -0.3;
    if (on) {
      ctx.moveTo(x, crest(x) + 0.3);
      ctx.lineTo(x + 6, crest(x + 6) + 0.3);
    }
  }
  ctx.stroke();
  // the flotsam, each riding the swell where it is (a slow drift east with the tide, round the harbour's length)
  const SPAN = L.WIDTH + 400;
  for (let k = 0; k < 4; k++) {
    const x = pmod(300 + k * 937 + time * (4 + k * 1.3), SPAN) - 200;
    if (x < a - 40 || x > b + 40) continue;
    const y = crest(x) + 3;
    const tilt = Math.sin(time * 1.2 + k * 2) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    if (k % 2 === 0) {
      // a crate, low in the water, its tag on a string, flapping a little
      ctx.fillStyle = CRATE[1];
      ctx.strokeStyle = CRATE[4];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-11, -9, 22, 13, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = CRATE[3];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-11, -3.5);
      ctx.lineTo(11, -3.5);
      ctx.moveTo(-5, -9);
      ctx.lineTo(-5, -3.5);
      ctx.moveTo(4, -3.5);
      ctx.lineTo(4, 4);
      ctx.stroke();
      const f = Math.sin(time * 2.4 + k) * 0.2;
      ctx.strokeStyle = rgba(CRATE[4], 0.8);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(9, -8);
      ctx.quadraticCurveTo(13, -9, 15, -6 + f * 4);
      ctx.stroke();
      ctx.save();
      ctx.translate(15, -6 + f * 4);
      ctx.rotate(0.3 + f);
      ctx.fillStyle = '#fff4e8';
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(6, -2.6);
      ctx.lineTo(7.4, 0);
      ctx.lineTo(6, 2.6);
      ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e05a6a';
      ctx.fillRect(1.6, -0.6, 3.4, 1.2);
      ctx.restore();
    } else {
      // a bottle lying in the water, its note rolled inside, a glint on the glass
      ctx.fillStyle = rgba('#a8e0c8', 0.85);
      ctx.strokeStyle = '#4a8a7a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, -2, 8, 3.4, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(7, -3.6, 6, 3.2, 1.4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c89a6a';
      ctx.beginPath();
      ctx.roundRect(12, -3.4, 2.6, 2.8, 1);
      ctx.fill();
      ctx.fillStyle = '#fff4e0';
      ctx.fillRect(-4, -3.2, 7, 2.2);
      ctx.fillStyle = rgba('#ffffff', 0.8);
      ctx.fillRect(-5, -4.6, 5, 0.9);
    }
    ctx.restore();
    // the water lapping over its lower half
    ctx.fillStyle = rgba('#6aa8d4', 0.55 - 0.15 * night);
    ctx.beginPath();
    ctx.ellipse(x, y + 2.5, 14, 2.6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
export { L as HARBOR_LAYOUT };
