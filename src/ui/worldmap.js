// The world map (M), a page of her satchel: Windbag Island embroidered on night felt. The coast is a
// gold running stitch, each region a felt patch in a soft night shade of its colour, the roads gold
// stitches, and the route you're shown a pink thread pulled along them. A picked place (or a friend's
// face) gets a cream luggage tag tied to it with what it holds and the way there.
// (The layout under it, from the 2026-11-03 redesign:) Windbag Island laid out on a grid, each region a block of its own colour with
// its places in a row, Ember Crag the big landmark in the middle, and the sky places on a row of
// clouds along the top. Every place shows its name and level range, and no road crosses another.
// Your party and your friends show as little faces by the place each is at (tap one to warp to
// them or ask to join their party), and a bubble by your pin counts the players around you.
// Tap any place for its monsters and how far it is, then "Show the way" to have the guide arrow
// lead you there (world/routes.js), or fly there from any town.

import { MAPS, TOWNS, getMap } from '../data/maps.js';
import { MOBS } from '../data/mobs.js';
import { shade } from '../render/pixel.js';
import { JOBS } from '../data/jobs.js';
import { travelTo } from '../world/world.js';
import { levelRange, routeBetween, setRoute } from '../world/routes.js';
import { COLORS, windowFrame, button, roundRect, tooltip, hover } from './kit.js';
import { NIGHT, T, TN, TW, serif, stitch, stars, twinkle, tag, ease, rr as nrr } from './night.js';
import { touchText } from './kit.js';
import { online, othersHere } from '../net/online.js';
import { inParty, warpTo, warpBlocker, askParty, partyBlocker, askJoinParty, joinPartyBlocker, leaderOf } from '../net/together.js';
import { partyMembers } from '../world/party.js';
import { PINGS } from '../world/grouping.js';
import { COL, ROW, cell, SPOT, BY_SEA, ISLE, REGION, REGION_OF, routePoints, HIDDEN, LANES, DRAW_VIA } from '../data/worldgrid.js';

// The map is drawn in its own 500x260 frame, shown K times its size: as big as the satchel holds
// above the skill patches.
const K = 0.96;
const W = 488;
const H = 274;
const MAP_W = 500;
const MAP_H = 260;
const INK = '#5a3f7a';
// A colour pulled toward the night felt (k = how far).
const toNight = (c, k = 0.5) => {
  const a = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const b = [0x3b, 0x32, 0x82];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
};

// The plan (the world map redesign, 2026-11-03; the rules are in docs/art/research/env.md, G).
// The map is a grid: seven columns on one 70 px pitch and six rows on shared baselines, so every
// row reads as a row and every name sits in the same place under its stop. Each place sits on a
// tile of its region's ground colour, and tiles of one region join into one block: the meadows in
// the west, the highlands through the middle round Ember Crag (the one big landmark), the harbor
// and the woods along the south coast, the crystal cliffs in the north-west, the moonlit east
// round Moonleaf Grove, the snowy north shore, and the sky row of clouds along the top.
// Roads run along a row between neighbours; a road between rows leaves its stop sideways and turns
// in the gap between two columns, where no name ever sits, so no road crosses another or runs
// behind a name. (When moving a place, check every road against every stop and name pill.)
const spot = (m) => SPOT[m.id] ?? m.world;
// The island's middle and size (a rounded, squarish island that fills the frame).
const CX = 250;
const CY = 160;
const RX = 226;
const RY = 72;
// The dungeon gates (a little arch for a stop, not a dot), and the places up in the air (on
// clouds, their roads dotted).
const GATES = new Set(['hollow_gate', 'manor_gate', 'tidepool_pier', 'carnival_gate', 'observatory_steps', 'sugar_trail', 'theatre_row', 'cloudcatch_pier']);
const AIR = new Set(['theatre_row', 'sky', 'starfall', 'cloudcatch_pier']);
// Traces a road's corners onto the current path, rounding each turn.
function traceRoad(ctx, ox, oy, a, b, start = true) {
  const pts = routePoints(a, b);
  if (start) ctx.moveTo(ox + pts[0].x, oy + pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) ctx.arcTo(ox + pts[i].x, oy + pts[i].y, ox + pts[i + 1].x, oy + pts[i + 1].y, 7);
  ctx.lineTo(ox + pts[pts.length - 1].x, oy + pts[pts.length - 1].y);
}
// Each region's colour for its name pill's edge.
const EDGE = {
  meadow: '#7fc98a', forest: '#5fae7a', ruins: '#9a82d8', cave: '#7a6ad0', crag: '#e88a4c', sky: '#8fb8ff',
  shrine: '#e8708a', tea: '#7cb86a', ridge: '#6a7ad0', springs: '#4fb8a4', snow: '#8fb8e8', harbor: '#d9a060', grove: '#8a72d8',
  manor: '#7a6ab8', carnival: '#e0709a', observatory: '#6a8ad8', candy: '#e889b4', theatre: '#c0607a', skywhale: '#5aa8d8',
};
// The places on the map (not the queens' trial arenas, which belong to their regions).
const onMap = (m) => (m.world || BY_SEA.has(m.id)) && !m.trial;
// Each job town's colour.
const JOB_COLORS = { archer: '#6fcf8a', thief: '#9b7cd6', warrior: '#ff8a5c', mage: '#7fa8ff' };
// A town with no job of its own: Lantern Lagoon in its lagoon teal.
const TOWN_COLORS = { lagoon: '#4fbfcf', coinbridge: '#e0a040' };

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const ROADS = (() => {
  const seen = new Set();
  const out = [];
  for (const m of Object.values(MAPS)) {
    if (!onMap(m)) continue;
    for (const p of m.portals) {
      if (!p.to || !MAPS[p.to] || !onMap(MAPS[p.to])) continue;
      const key = [m.id, p.to].sort().join('|');
      if (seen.has(key) || HIDDEN.has(key)) continue;
      seen.add(key);
      out.push([m.id, p.to]);
    }
  }
  return out;
})();


function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// The sea: the night felt itself, deeper toward the edges, little pale wave crests drifting by,
// stars caught on the water, and a gold running stitch just inside its edge.
function drawSea(ctx, ox, oy, time) {
  const g = ctx.createRadialGradient(ox + CX, oy + CY, 60, ox + CX, oy + CY, 270);
  g.addColorStop(0, '#2c2670');
  g.addColorStop(1, '#1b1648');
  ctx.fillStyle = g;
  roundRect(ctx, ox, oy, MAP_W, MAP_H, 12);
  ctx.fill();
  ctx.save();
  roundRect(ctx, ox, oy, MAP_W, MAP_H, 12);
  ctx.clip();
  stars(ctx, ox, oy, MAP_W, MAP_H, 70, 77, 0.55, time);
  // Wave crests: little pale arcs in loose rows, drifting slowly.
  ctx.strokeStyle = 'rgba(185,174,224,0.55)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 40; i++) {
    const x = ox + ((hash(i) * MAP_W + time * (3 + hash(i + 5) * 3)) % (MAP_W + 20)) - 10;
    const y = oy + hash(i + 9) * MAP_H;
    const dx = (x - ox - CX) / (RX + 34);
    const dy = (y - oy - CY) / (RY + 34);
    if (dx ** 4 + dy ** 4 < 1) continue;
    const s = 0.6 + 0.4 * Math.sin(time * 1.6 + i);
    ctx.globalAlpha = 0.3 + 0.4 * s;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.quadraticCurveTo(x - 2, y - 2 * s, x, y);
    ctx.quadraticCurveTo(x + 2, y - 2 * s, x + 4, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // (The boats sail the sea lanes: drawLanes.)
  ctx.restore();
  stitch(ctx, ox + 3, oy + 3, MAP_W - 6, MAP_H - 6, 10, NIGHT.gold2, 0.8, [2.6, 2.2]);
}

function sparkleAt(ctx, x, y, r) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.3, y - r * 0.3);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.3, y + r * 0.3);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.3, y + r * 0.3);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - r * 0.3, y - r * 0.3);
  ctx.closePath();
  ctx.fill();
}

// The island's coastline: a rounded, squarish island (it holds the grid of places) with a gently
// wobbling edge, so it still reads as a real island.
function coast(ctx, x, y, grow, time = 0, breathe = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const k = 1 + 0.018 * Math.sin(a * 5 + 1.2) + 0.01 * Math.sin(a * 11 + 0.4) + breathe * Math.sin(time * 1.4 + a * 2);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    const px = x + Math.sign(c) * Math.sqrt(Math.abs(c)) * (RX + grow) * k;
    const py = y + Math.sign(sn) * Math.sqrt(Math.abs(sn)) * (RY + grow) * k;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

// A place's tile: the cell round its stop and its name, reaching to meet the tiles of its own
// region beside, above and below it, so one region reads as one block.
function tileRect(id) {
  const p = SPOT[id];
  const r = REGION_OF[id];
  const c = COL.indexOf(p.x);
  const rows = Object.values(ROW);
  const ri = rows.indexOf(p.y);
  const same = (cc, rr) => Object.keys(SPOT).some((k) => REGION_OF[k] === r && SPOT[k].x === COL[cc] && SPOT[k].y === rows[rr]);
  const left = same(c - 1, ri) ? 35 : 32;
  const right = same(c + 1, ri) ? 35 : 32;
  const up = same(c, ri - 1) ? (p.y - rows[ri - 1]) / 2 + 6 : 18;
  const down = same(c, ri + 1) ? (rows[ri + 1] - p.y) / 2 - 6 : 26;
  return { x: p.x - left, y: p.y - up, w: left + right, h: up + down };
}

// The island: surf breathing round it, a soft felt shore, the land in night felt, a gold running
// stitch along the coast, and each region appliquéd on as a patch of its own colour (pulled into
// the night) with its own stitched edge.
function drawIsland(ctx, ox, oy, time = 0) {
  const x = ox + CX;
  const y = oy + CY;
  ctx.fillStyle = 'rgba(8,4,30,0.35)';
  coast(ctx, x + 2, y + 5, 30);
  ctx.fill();
  ctx.fillStyle = 'rgba(185,174,224,0.16)';
  coast(ctx, x, y, 35, time, 0.006);
  ctx.fill();
  ctx.fillStyle = '#5a4f9c';
  coast(ctx, x, y, 30);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y - RY - 24, 0, y + RY + 24);
  g.addColorStop(0, '#463d92');
  g.addColorStop(1, '#3a3282');
  ctx.fillStyle = g;
  coast(ctx, x, y, 24);
  ctx.fill();
  ctx.save();
  ctx.setLineDash([2.6, 2.2]);
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 0.9;
  coast(ctx, x, y, 27.5);
  ctx.stroke();
  ctx.restore();
  // Each place's patch in its region's colour, on the land.
  ctx.save();
  coast(ctx, x, y, 24);
  ctx.clip();
  const tiles = Object.keys(SPOT).filter((id) => REGION_OF[id]).map((id) => [tileRect(id), REGION[REGION_OF[id]].fill]);
  ctx.fillStyle = 'rgba(10,6,34,0.3)';
  for (const [t] of tiles) {
    roundRect(ctx, ox + t.x, oy + t.y + 1.6, t.w, t.h, 10);
    ctx.fill();
  }
  for (const [t, fill] of tiles) {
    ctx.fillStyle = toNight(fill, 0.4);
    roundRect(ctx, ox + t.x, oy + t.y, t.w, t.h, 10);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- The places, drawn as little pictures ----------

function tree(ctx, x, y, r, c, time, seed) {
  const sw = Math.sin(time * 1.2 + seed) * 0.3;
  ctx.fillStyle = 'rgba(60,90,60,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 1, y + 0.6, r * 0.9, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a7356';
  ctx.fillRect(x - 0.6, y - r * 0.6, 1.2, r * 0.6);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x + sw, y - r, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35 + sw, y - r * 1.35, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
}
function grove(ctx, x, y, c, time, n = 7, spread = 18) {
  for (let i = 0; i < n; i++) tree(ctx, x + (hash(i * 3 + x) - 0.5) * spread * 2, y + (hash(i * 5 + y) - 0.5) * spread * 0.9, 3 + hash(i + x) * 2, c, time, i);
}
function peak(ctx, x, y, w, h, c, snow) {
  ctx.fillStyle = shade(c, -14);
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + w * 0.15, y);
  ctx.closePath();
  ctx.fill();
  if (snow) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.32, y - h * 0.68);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w * 0.32, y - h * 0.68);
    ctx.lineTo(x + w * 0.12, y - h * 0.6);
    ctx.lineTo(x, y - h * 0.7);
    ctx.lineTo(x - w * 0.14, y - h * 0.6);
    ctx.closePath();
    ctx.fill();
  }
}
function house(ctx, x, y, s, roof) {
  ctx.fillStyle = '#fff6ec';
  ctx.fillRect(x - 3 * s, y - 4 * s, 6 * s, 4 * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 3.6 * s);
  ctx.lineTo(x, y - 7 * s);
  ctx.lineTo(x + 4 * s, y - 3.6 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe36b';
  ctx.fillRect(x + 0.8 * s, y - 2.8 * s, 1.4 * s, 1.4 * s);
}

// Each place's little picture, sitting just behind its stop.
function drawPlaces(ctx, ox, oy, time) {
  const at = (id, dx = 0, dy = 0) => {
    const p = SPOT[id];
    return [ox + p.x + dx, oy + p.y + dy];
  };
  // The mountains in the middle: the crag's warm peaks, the ridge's blue ones by moonlight.
  {
    const [x, y] = at('crag', 0, 8);
    peak(ctx, x - 20, y, 16, 26, '#f2b27a', false);
    peak(ctx, x + 18, y + 2, 14, 22, '#f6c08a', false);
    peak(ctx, x, y, 22, 40, '#eea36a', true);
  }
  {
    const [x, y] = at('ridge', 4, 4);
    peak(ctx, x - 8, y, 10, 18, '#a8b0e6', true);
    peak(ctx, x + 6, y + 1, 9, 14, '#b8c0ee', false);
  }
  // The frozen peak in the far north.
  {
    const [x, y] = at('peak', 0, 6);
    peak(ctx, x - 9, y, 9, 14, '#dfe8fa', true);
    peak(ctx, x + 5, y, 11, 20, '#e8f0ff', true);
  }
  // Woods, glade and grove: clusters of round trees in their own greens (the grove's violet).
  grove(ctx, ...at('woods', -6, -10), '#5fb878', time);
  grove(ctx, ...at('glade', 6, -8), '#7fd0a0', time, 5, 12);
  grove(ctx, ...at('grove', 0, -14), '#a98ae0', time);
  grove(ctx, ...at('hollow_gate', 0, -6), '#c088b8', time, 4, 10);
  // Meadows: flowers dotted over the grass.
  for (const id of ['meadow1', 'meadow2']) {
    const [x, y] = at(id);
    for (let i = 0; i < 14; i++) {
      const fx = x + (hash(i * 7 + x) - 0.5) * 36;
      const fy = y - 4 + (hash(i * 11 + y) - 0.5) * 14;
      ctx.fillStyle = ['#ffb3cf', '#fff3a6', '#ffffff', '#c9b6ff'][i % 4];
      ctx.beginPath();
      ctx.arc(fx, fy + Math.sin(time * 2 + i) * 0.3, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Sprout Village: a huddle of cottages and its cherry tree.
  {
    const [x, y] = at('sprout', 0, -6);
    house(ctx, x - 10, y + 2, 1, '#f29ab4');
    house(ctx, x + 10, y + 3, 1, '#9fb8f2');
    tree(ctx, x, y - 4, 4, '#ffc0d8', time, 3);
  }
  // Pastel Harbor: a pier into the sea and a lighthouse whose light turns.
  {
    const [x, y] = at('harbor', 0, 10);
    ctx.fillStyle = '#c99a6b';
    ctx.fillRect(x + 8, y + 4, 3, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 18, y - 12, 5, 13);
    ctx.fillStyle = '#ff8fa8';
    ctx.fillRect(x - 18, y - 8, 5, 2.4);
    ctx.fillStyle = '#ffe36b';
    ctx.fillRect(x - 17.5, y - 15, 4, 3);
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(time * 2);
    ctx.beginPath();
    ctx.moveTo(x - 15.5, y - 13.5);
    ctx.lineTo(x - 15.5 + Math.cos(time) * 22, y - 18);
    ctx.lineTo(x - 15.5 + Math.cos(time) * 22, y - 9);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Lantern Lagoon: stilt houses over the water and a string of lanterns glowing between them.
  {
    const [x, y] = at('lagoon', 0, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 30, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [dx, roof] of [[-22, '#ff9fb8'], [22, '#9fd8e8']]) {
      ctx.fillStyle = '#a8764a';
      ctx.fillRect(x + dx - 3.5, y - 1, 1, 5);
      ctx.fillRect(x + dx + 2.5, y - 1, 1, 5);
      house(ctx, x + dx, y, 0.8, roof);
    }
    ctx.strokeStyle = 'rgba(90,63,122,0.45)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x - 19, y - 5);
    ctx.quadraticCurveTo(x, y + 1, x + 19, y - 5);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const u = (i + 1) / 6;
      const lx = x - 19 + 38 * u;
      const ly = y - 5 + 6 * 4 * u * (1 - u) * 0.5 + 1;
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 3 + i * 1.7);
      ctx.fillStyle = ['#ffd27a', '#ff9fb8', '#ffe36b'][i % 3];
      circle(ctx, lx, ly, 1.1);
    }
    ctx.globalAlpha = 1;
  }
  // The ruins: broken columns.
  {
    const [x, y] = at('ruins', 0, -4);
    ctx.fillStyle = '#e6dcff';
    for (const [dx, h] of [[-8, 9], [-2, 6], [5, 11], [10, 4]]) ctx.fillRect(x + dx, y - h, 3, h);
  }
  // The crystal cave: a dark mouth in the rock with a crystal glinting.
  {
    const [x, y] = at('cave', 0, -6);
    ctx.fillStyle = '#9a8ac8';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 8, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3f3380';
    ctx.beginPath();
    ctx.ellipse(x, y, 5, 5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#a8e8ff';
    ctx.beginPath();
    ctx.moveTo(x + 7, y);
    ctx.lineTo(x + 9, y - 6);
    ctx.lineTo(x + 11, y);
    ctx.fill();
  }
  // The springs: steaming pools.
  {
    const [x, y] = at('springs', 0, -2);
    ctx.fillStyle = '#7fe0d0';
    ctx.beginPath();
    ctx.ellipse(x - 5, y, 6, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 6, y + 2, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 3; i++) {
      const u = (time * 0.4 + i / 3) % 1;
      ctx.globalAlpha = 0.6 * (1 - u);
      ctx.beginPath();
      ctx.arc(x - 4 + i * 4, y - 2 - u * 10, 1.5 + u * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // The tea terraces: a little iron teapot.
  {
    const [x, y] = at('tea', 0, -3);
    ctx.fillStyle = '#4a5262';
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 6, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 4, y - 7, 4, 1.6);
    ctx.fillRect(x - 3, y - 9.6, 6, 1.6);
  }
  // The fox shrine: a red gate.
  {
    const [x, y] = at('shrine', 0, -3);
    ctx.fillStyle = '#e0303e';
    ctx.fillRect(x - 6, y - 9, 1.6, 9);
    ctx.fillRect(x + 4.4, y - 9, 1.6, 9);
    ctx.fillRect(x - 8, y - 10, 16, 1.8);
    ctx.fillRect(x - 6.5, y - 7.2, 13, 1.2);
  }
  // The throne: a dark castle tower.
  {
    const [x, y] = at('bossroom', 0, -4);
    ctx.fillStyle = '#6a5aa8';
    ctx.fillRect(x - 4, y - 9, 8, 9);
    for (const dx of [-4, -1, 2]) ctx.fillRect(x + dx, y - 11, 2, 2);
  }
}

// Dawnlight Isle off the north-west coast: a long sandy islet with a palm, the practice field's
// grass and Sunny Dock's planks reaching into the sea, the surf breathing round it.
function drawIsle(ctx, ox, oy, time) {
  const a = SPOT[ISLE[0]];
  const b = SPOT[ISLE[2]];
  const cx = ox + (a.x + b.x) / 2 - 4;
  const cy = oy + a.y + 6;
  const rx = (b.x - a.x) / 2 + 24;
  const blob = (grow, wob = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      const k = 1 + 0.05 * Math.sin(t * 3 + 0.7) + wob * Math.sin(time * 1.4 + t * 2);
      const x = cx + Math.cos(t) * (rx + grow) * k;
      const y = cy + Math.sin(t) * (13 + grow) * k;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  ctx.fillStyle = 'rgba(8,4,30,0.35)';
  blob(4);
  ctx.save();
  ctx.translate(1.5, 3);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(185,174,224,0.16)';
  blob(6, 0.01);
  ctx.fill();
  ctx.fillStyle = '#5a4f9c';
  blob(3);
  ctx.fill();
  ctx.fillStyle = '#463d92';
  blob(-2);
  ctx.fill();
  ctx.save();
  ctx.setLineDash([2.6, 2.2]);
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 0.9;
  blob(0.5);
  ctx.stroke();
  ctx.restore();
  // The beach end you wake up on (warm sand), a palm leaning over it, and the dock's planks.
  const [bx, by] = [ox + a.x, oy + a.y];
  ctx.fillStyle = '#6a5ea8';
  ctx.beginPath();
  ctx.ellipse(bx - 6, by + 4, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const sw = Math.sin(time * 1.3) * 0.6;
  ctx.strokeStyle = '#a8764a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(bx - 14, by + 4);
  ctx.quadraticCurveTo(bx - 15, by - 4, bx - 11 + sw, by - 9);
  ctx.stroke();
  ctx.fillStyle = '#6fbf7a';
  for (const ang of [-2.6, -1.9, -1.1, -0.4]) {
    ctx.beginPath();
    ctx.ellipse(bx - 11 + sw + Math.cos(ang) * 4, by - 9 + Math.sin(ang) * 2.4, 4, 1.3, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  const [dx, dy] = [ox + b.x, oy + b.y];
  ctx.fillStyle = '#c99a6b';
  ctx.fillRect(dx + 8, dy - 1.5, 16, 3);
  ctx.fillStyle = '#a8764a';
  for (const k of [10, 15, 20]) ctx.fillRect(dx + k, dy + 1.5, 1.2, 3);
}

// The boat routes: dashed sea lanes in white over the water, drifting the way the boats go, with a
// little sailboat bobbing along each.
function drawLanes(ctx, ox, oy, time) {
  for (const [key, pts] of Object.entries(LANES)) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // (Sea blue, so a boat's lane never reads as one of the white sky roads.)
    ctx.strokeStyle = 'rgba(143,208,255,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(ox + q.x, oy + q.y) : ctx.moveTo(ox + q.x, oy + q.y)));
    ctx.stroke();
    ctx.strokeStyle = '#8fd0ff';
    ctx.lineWidth = 1;
    ctx.setLineDash([2.5, 3.5]);
    ctx.lineDashOffset = -time * 6;
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(ox + q.x, oy + q.y) : ctx.moveTo(ox + q.x, oy + q.y)));
    ctx.stroke();
    ctx.restore();
    // The boat, gliding to and fro along the lane's middle stretch.
    const [p, q] = [pts[1], pts[2]];
    const u = 0.5 + 0.42 * Math.sin(time * 0.35 + key.length);
    const x = ox + p.x + (q.x - p.x) * u;
    const y = oy + p.y + (q.y - p.y) * u + Math.sin(time * 2 + key.length) * 0.6;
    const dir = Math.cos(time * 0.35 + key.length) >= 0 ? 1 : -1;
    ctx.fillStyle = '#c98a5a';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 1);
    ctx.lineTo(x + 4, y - 1);
    ctx.lineTo(x + 2.5, y + 1.6);
    ctx.lineTo(x - 2.5, y + 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x + 3.2 * dir, y - 1.6);
    ctx.lineTo(x, y - 1.6);
    ctx.closePath();
    ctx.fill();
  }
}

// Clouds drifting slowly over the island, their shadows on the land below.
function drawClouds(ctx, ox, oy, time) {
  for (let i = 0; i < 4; i++) {
    const x = ox + ((hash(i + 60) * MAP_W + time * (2 + i)) % (MAP_W + 80)) - 40;
    const y = oy + 30 + hash(i + 61) * 160;
    const s = 0.8 + hash(i + 62) * 0.6;
    const puffs = [[-10, 2, 7], [-2, -1, 9], [8, 1, 8], [15, 3, 6]];
    ctx.fillStyle = 'rgba(8,4,30,0.12)';
    for (const [dx, dy, r] of puffs) circle(ctx, x + dx * s + 6, y + dy * s + 14, r * s);
    ctx.fillStyle = 'rgba(214,206,255,0.16)';
    for (const [dx, dy, r] of puffs) circle(ctx, x + dx * s, y + dy * s, r * s);
  }
}

// A road: a gold running stitch along a soft sunken line in the felt.
function stroke(ctx, path) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(16,10,48,0.35)';
  ctx.lineWidth = 3.4;
  path();
  ctx.stroke();
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 1.1;
  ctx.setLineDash([2.2, 2.4]);
  path();
  ctx.stroke();
  ctx.restore();
}

// Every road: along a row, or turning in the gap between two columns; the roads up into the air
// are dotted.
function drawRoads(ctx, ox, oy, time) {
  for (const [ida, idb] of ROADS) {
    const a = spot(MAPS[ida]);
    const b = spot(MAPS[idb]);
    if (AIR.has(ida) || AIR.has(idb)) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -time * 8;
      ctx.strokeStyle = 'rgba(214,206,255,0.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoad(ctx, ox, oy, a, b);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    stroke(ctx, () => {
      ctx.beginPath();
      traceRoad(ctx, ox, oy, a, b);
    });
  }
}

// The planned route over the roads: a pink thread pulled along toward where you're going.
function drawRoute(ctx, ox, oy, time, path) {
  if (!path || path.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ff8fb8';
  ctx.lineWidth = 2.8;
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  const first = spot(MAPS[path[0]]);
  ctx.moveTo(ox + first.x, oy + first.y);
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1];
    const to = path[i];
    const key = [from, to].sort().join('|');
    // A hidden road is drawn along the shown roads it runs beside, or (a lift up to the sky or a
    // long hop) straight across.
    const via = DRAW_VIA[key];
    if (via) {
      const stops = [from, ...(from < to ? via : [...via].reverse()), to];
      for (let k = 1; k < stops.length; k++) traceRoad(ctx, ox, oy, SPOT[stops[k - 1]], SPOT[stops[k]], false);
    } else if (LANES[key]) {
      const pts = from < to ? LANES[key] : [...LANES[key]].reverse();
      for (const q of pts) ctx.lineTo(ox + q.x, oy + q.y);
      const b = spot(MAPS[to]);
      ctx.lineTo(ox + b.x, oy + b.y);
    } else if (HIDDEN.has(key)) {
      const b = spot(MAPS[to]);
      ctx.lineTo(ox + b.x, oy + b.y);
    } else traceRoad(ctx, ox, oy, spot(MAPS[from]), spot(MAPS[to]), false);
  }
  ctx.stroke();
  ctx.strokeStyle = '#fff3f7';
  ctx.lineWidth = 1;
  ctx.setLineDash([2.4, 4]);
  ctx.lineDashOffset = -time * 14;
  ctx.stroke();
  ctx.restore();
}

// The places in the air: each a little floating island on its own cloud (the Sky Garden's the
// biggest), bobbing on its own beat.
function drawSky(ctx, ox, oy, time) {
  let i = 0;
  for (const id of AIR) {
    const p = SPOT[id];
    const s = id === 'sky' ? 1 : 0.7;
    const x = ox + p.x;
    const y = oy + p.y + Math.sin(time * 1.2 + i++ * 1.3) * 1.5;
    ctx.fillStyle = 'rgba(214,206,255,0.75)';
    for (const [dx, dy, r] of [[-12, 4, 7], [-4, 1, 9], [7, 3, 8], [14, 5, 6]]) circle(ctx, x + dx * s, y + dy * s, r * s);
    ctx.fillStyle = '#7fae8a';
    ctx.beginPath();
    ctx.ellipse(x, y - 3 * s, 13 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A town's stop: a felt round in its colour with a gold stitched ring and a little paper house on
// it, its name under it in gold in the title voice (no box: a soft night halo).
function drawTown(ctx, x, y, m, picked, time, lx = x) {
  const color = JOB_COLORS[m.job] ?? TOWN_COLORS[m.id] ?? COLORS.accent;
  const r = picked ? 10.5 + Math.sin(time * 5) * 0.7 : 9.5;
  ctx.fillStyle = 'rgba(10,6,34,0.4)';
  circle(ctx, x + 0.8, y + 1.8, r);
  ctx.fillStyle = toNight(color, 0.3);
  circle(ctx, x, y, r);
  ctx.strokeStyle = NIGHT.seam;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([1.6, 1.4]);
  ctx.strokeStyle = picked ? '#ffffff' : NIGHT.gold;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(x, y, r - 1.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // The roof and the door.
  ctx.fillStyle = NIGHT.paper;
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x, y - 4.6);
  ctx.lineTo(x + 5, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 3.6, y, 7.2, 4.4);
  ctx.fillStyle = toNight(color, 0.3);
  ctx.fillRect(x - 1.1, y + 1.4, 2.2, 3);
  TN(ctx, m.name, lx, y + r + 9.5, serif(8, picked ? '#ffffff' : NIGHT.gold, { align: 'center' }));
}

// A place's name right under its stop in pale thread, its level range small in gold under it (no
// pill: a soft night halo keeps it readable on any patch).
// (On a phone the words are bigger, so they read at 9 points on the screen: LABEL_TOUCH.)
const LABEL_TOUCH = 7.9;
const labelSize = (size) => (touchText() ? Math.max(size, LABEL_TOUCH) : size);
function drawLabel(ctx, x, y, m, picked, lx = x) {
  const lv = levelRange(m)?.replace('Lv ', '');
  TN(ctx, m.name, lx, y + 13, { size: labelSize(5.8), wt: 900, color: picked ? '#ffb3cf' : NIGHT.text, align: 'center' });
  if (lv) TN(ctx, lv, lx, y + (touchText() ? 20.5 : 19), { size: labelSize(4.9), wt: 800, color: picked ? '#ffb3cf' : NIGHT.gold, align: 'center' });
}

// Where each stop's name sits across: under its stop, unless that brings it within a few units of a neighbour's on the
// same row (the bigger words on a phone), when the two ease apart, half each, never off the map. Returns id -> x.
function labelSpots(ctx, stops) {
  const at = new Map();
  const rows = new Map();
  for (const mp of stops) {
    const p = spot(mp);
    const w = mp.isTown
      ? TW(ctx, mp.name, serif(8))
      : Math.max(TW(ctx, mp.name, { size: labelSize(5.8), wt: 900 }), TW(ctx, levelRange(mp)?.replace('Lv ', '') ?? '', { size: labelSize(4.9), wt: 800 }));
    const row = Math.round(p.y / 6);
    if (!rows.has(row)) rows.set(row, []);
    rows.get(row).push({ id: mp.id, x: p.x, w });
  }
  for (const row of rows.values()) {
    row.sort((a, b) => a.x - b.x);
    for (let pass = 0; pass < 3; pass++)
      for (let i = 1; i < row.length; i++) {
        const a = row[i - 1];
        const b = row[i];
        const over = a.x + a.w / 2 + 6 - (b.x - b.w / 2);
        if (over <= 0) continue;
        a.x -= over / 2;
        b.x += over / 2;
      }
    for (const l of row) at.set(l.id, Math.max(l.w / 2 + 2, Math.min(500 - l.w / 2 - 2, l.x)));
  }
  return at;
}

// A field's stop: a small cream bead ringed in its region's colour (the throne room's in red with
// a red heart). A dungeon gate's stop: a little white arch, so gates read apart from fields.
function drawField(ctx, x, y, m, hot) {
  const edge = m.id === 'bossroom' ? '#ff6b8a' : EDGE[m.theme] ?? '#8c76b8';
  const r = hot ? 4.6 : 3.8;
  ctx.fillStyle = NIGHT.paper;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  if (GATES.has(m.id)) {
    const s = r + 0.6;
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.8);
    ctx.lineTo(x - s, y - s * 0.1);
    ctx.arc(x, y - s * 0.1, s, Math.PI, 0);
    ctx.lineTo(x + s, y + s * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = edge;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.4, y + s * 0.8);
    ctx.lineTo(x - s * 0.4, y + s * 0.05);
    ctx.arc(x, y + s * 0.05, s * 0.4, Math.PI, 0);
    ctx.lineTo(x + s * 0.4, y + s * 0.8);
    ctx.closePath();
    ctx.fill();
    return;
  }
  circle(ctx, x, y, r);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  if (m.id === 'bossroom') {
    ctx.fillStyle = '#ff6b8a';
    circle(ctx, x, y, 1.8);
  }
}

// Where a tag tied to a spot on the map goes (screen units): beside it, on the side with more room,
// kept inside the map.
const TAG_W = 172;
const TAG_H = 56;
function tagSpot(fx, fy, p) {
  const sx = fx + p.x * K;
  const sy = fy + p.y * K;
  const right = sx < fx + (MAP_W * K) / 2;
  const x = right ? sx + 18 : sx - 18 - TAG_W;
  const y = Math.max(fy + 6, Math.min(fy + MAP_H * K - TAG_H - 6, sy - TAG_H / 2));
  return { x, y, sx, sy, right };
}

// A cream luggage tag tied by a gold thread to a spot on the map, swinging in when it first shows.
function drawTag(ui, at, born, time) {
  const { ctx } = ui;
  const age = Math.max(0, time - born);
  const k = Math.min(1, age / 0.22);
  const swing = Math.sin(age * 11) * Math.exp(-age * 6) * 0.06;
  const hx = at.right ? at.x : at.x + TAG_W;
  const hy = at.y + TAG_H / 2;
  ctx.strokeStyle = NIGHT.gold2;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(at.sx, at.sy);
  ctx.quadraticCurveTo((at.sx + hx) / 2, Math.max(at.sy, hy) + 8, hx, hy);
  ctx.stroke();
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(swing);
  ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  ctx.translate(-hx, -hy);
  ctx.globalAlpha *= k;
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  if (at.right) tag(ctx, at.x, at.y, TAG_W, TAG_H);
  else {
    // (Pointing the other way: mirrored, so the hole is by the thread.)
    ctx.translate(at.x + TAG_W / 2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-(at.x + TAG_W / 2), 0);
    tag(ctx, at.x, at.y, TAG_W, TAG_H);
  }
  ctx.restore();
  return k;
}

export function worldMapWindow(ui, state, world) {
  const win = state.windows.worldmap;
  if (!windowFrame(ui, win, W, H, 'World Map', { page: 'night' })) return;
  const { ctx } = ui;
  const time = world.now;
  const here = world.map.id;
  const pick = state.travelPick && MAPS[state.travelPick] && onMap(MAPS[state.travelPick]) ? MAPS[state.travelPick] : null;
  const path = pick ? routeBetween(here, pick.id) : null;
  const pathIds = path ? [here, ...path.map((p) => p.to)] : null;
  // The map, drawn in its 500x260 frame, K times its size; the mouse is brought into that frame.
  const fx = win.x + 4;
  const fy = win.y + 22;
  const m = { x: (ui.mouse.x - fx) / K, y: (ui.mouse.y - fy) / K };
  // The tag showing now (a picked place, or a tapped face), so a click on it never picks what's
  // under it.
  const people0 = state.mapFriend ? peopleSpots(world, here, time) : [];
  if (state.mapFriend && !people0.length) state.mapFriend = null;
  const friendSpot = state.mapFriend ? people0.find((q) => q.kind === state.mapFriend.kind && q.id === state.mapFriend.id) : null;
  const tagAt = friendSpot ? tagSpot(fx, fy, friendSpot) : pick ? tagSpot(fx, fy, spot(pick)) : null;
  const key = friendSpot ? `f:${friendSpot.id}` : pick ? `p:${pick.id}` : null;
  if (key !== win.tagKey) {
    win.tagKey = key;
    win.tagAt = time;
  }
  const onTag = tagAt && ui.mouse.x >= tagAt.x && ui.mouse.x < tagAt.x + TAG_W && ui.mouse.y >= tagAt.y && ui.mouse.y < tagAt.y + TAG_H;
  const over = (x, y, r) => !onTag && Math.abs(m.x - x) <= r && Math.abs(m.y - y) <= r;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(K, K);
  drawSea(ctx, 0, 0, time);
  ctx.save();
  roundRect(ctx, 0, 0, MAP_W, MAP_H, 12);
  ctx.clip();
  drawIsland(ctx, 0, 0, time);
  drawIsle(ctx, 0, 0, time);
  drawLanes(ctx, 0, 0, time);
  drawPlaces(ctx, 0, 0, time);
  drawRoads(ctx, 0, 0, time);
  drawRoute(ctx, 0, 0, time, pathIds?.filter((id) => onMap(MAPS[id])));
  drawSky(ctx, 0, 0, time);
  drawClouds(ctx, 0, 0, time);
  ctx.restore();
  // (The island's name in the south-east corner of the sea, with a little compass star.)
  twinkle(ctx, MAP_W - 18, MAP_H - 18, 6, NIGHT.gold);
  twinkle(ctx, MAP_W - 18, MAP_H - 18, 2.4, NIGHT.seam);
  TN(ctx, 'Windbag Island', MAP_W - 28, MAP_H - 14.5, serif(10, NIGHT.gold, { align: 'right' }));

  // The stops (fields first, then towns over them), then every name on top.
  let hovered = null;
  let tapped = null;
  // The people on the map, so a tap on a face goes to them, not the place under it.
  const people = people0.length ? people0 : peopleSpots(world, here, time);
  const personHot = onTag ? null : people.find((q) => Math.abs(m.x - q.x) <= 7 && Math.abs(m.y - q.y) <= 7) ?? null;
  if (personHot && ui.mouse.clicked && !ui.used) {
    state.mapFriend = { kind: personHot.kind, id: personHot.id };
    state.travelPick = null;
    ui.mouse.clicked = false;
    ui.used = true;
  }
  const stops = Object.values(MAPS).filter(onMap).sort((a, b) => Number(Boolean(a.isTown)) - Number(Boolean(b.isTown)));
  const lx = labelSpots(ctx, stops);
  for (const mp of stops) {
    const p = spot(mp);
    const r = mp.isTown ? 12 : 8;
    if (over(p.x, p.y, r)) hovered = mp;
    if (mp.isTown) drawTown(ctx, p.x, p.y, mp, pick?.id === mp.id, time, lx.get(mp.id));
    else drawField(ctx, p.x, p.y, mp, hovered === mp || pick?.id === mp.id);
  }
  for (const mp of stops) if (!mp.isTown) drawLabel(ctx, spot(mp).x, spot(mp).y, mp, pick?.id === mp.id, lx.get(mp.id));
  if (hovered && ui.mouse.clicked && !ui.used) {
    tapped = hovered;
    state.mapFriend = null;
    ui.mouse.clicked = false;
    ui.used = true;
  }

  // You are here: a pink pin bouncing over your stop.
  const cur = getMap(here);
  const curOn = onMap(cur) ? cur : cur.trial ? MAPS[cur.portals[0]?.to] : null;
  if (curOn) {
    const p = spot(curOn);
    const bob = Math.abs(Math.sin(time * 4)) * 3;
    const px = p.x;
    const py = p.y - (curOn.isTown ? 14 : 7) - bob;
    ctx.fillStyle = '#ff6b9a';
    ctx.strokeStyle = NIGHT.paper;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(px, py - 6, 5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(px, py + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = NIGHT.paper;
    circle(ctx, px, py - 6, 2);
  }
  // Pings from your party elsewhere: rings going out from that place.
  for (const p of world.pings ?? []) {
    const mp = getMap(p.map);
    const stop = mp && (onMap(mp) ? mp : MAPS[mp.portals[0]?.to]);
    if (!stop || !onMap(stop) || p.map === here) continue;
    const sp = spot(stop);
    const u = ((time - p.at) * 1.1) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - u) * Math.max(0, Math.min(1, (p.until - time) / 0.8));
    ctx.strokeStyle = PINGS[p.kind].color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 5 + u * 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Your party and friends: little faces by the place each is at; the players around you as a
  // count by your pin.
  drawPeople(ctx, people, personHot, time);
  const crowd = crowdHere(world);
  let crowdHot = false;
  if (curOn && crowd.length) {
    const p = spot(curOn);
    const cx = p.x - (curOn.isTown ? 17 : 13);
    const cy = p.y - (curOn.isTown ? 17 : 11);
    const pulse = 1 + Math.sin(time * 2.4) * 0.04;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    nrr(ctx, -8, -5.5, 16, 11, 5.5);
    ctx.fillStyle = NIGHT.paper;
    ctx.fill();
    ctx.strokeStyle = NIGHT.brassD;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.fillStyle = '#c99a1f';
    circle(ctx, -4, -0.6, 1.5);
    ctx.beginPath();
    ctx.arc(-4, 3.2, 2.4, Math.PI, Math.PI * 2);
    ctx.fill();
    T(ctx, `${crowd.length}`, 2.5, 2.6, { size: 6.5, wt: 900, align: 'center', color: '#8a6a1a' });
    ctx.restore();
    crowdHot = !onTag && Math.abs(m.x - cx) <= 8 && Math.abs(m.y - cy) <= 6;
  }
  ctx.restore();
  if (personHot) {
    const r = personHot.ref;
    tooltip(ui, [{ text: r.name, bold: true, color: personHot.party ? '#e0659f' : '#3fae86' }, { text: `Lv${r.char?.level ?? r.level ?? 1} ${JOBS[r.char?.job ?? r.job]?.name ?? ''}`, size: 8, color: COLORS.muted }, { text: `In ${getMap(r.map)?.name ?? '...'}${personHot.party ? ' · your party' : personHot.kind === 'bot' ? ' · friend' : ' · online'}`, size: 8 }, { text: 'Click to warp or party up', size: 7, color: COLORS.muted }]);
  } else if (crowdHot) tooltip(ui, [{ text: `${crowd.length} player${crowd.length === 1 ? '' : 's'} here with you`, bold: true }, { text: crowd.slice(0, 6).map((b) => b.name).join(', ') + (crowd.length > 6 ? '...' : ''), size: 7.5, color: COLORS.muted }]);
  else if (hovered && hovered.id !== pick?.id) tooltip(ui, [{ text: hovered.name, bold: true }, { text: levelRange(hovered) ?? (hovered.isTown ? 'Town' : ''), size: 8, color: COLORS.muted }]);
  if (tapped) state.travelPick = tapped.id === state.travelPick ? null : tapped.id;

  // On the flap: what to do, or where the guide is taking you.
  const fl = ui.flap;
  if (fl) {
    if (world.route && MAPS[world.route.to]) {
      const tw = T(ctx, `Guiding you to ${MAPS[world.route.to].name}`, fl.x + 4, fl.y + 10.5, { size: 6.5, color: '#ffb3cf', max: fl.w - 50 });
      if (button(ui, fl.x + Math.min(tw, fl.w - 50) + 10, fl.y + 0.5, 38, 14, 'Stop', { size: 6.5 })) setRoute(world, null);
    } else T(ctx, 'Tap a place to see what lives there', fl.x + 4, fl.y + 10.5, { size: 6.3, color: NIGHT.mute, max: fl.w - 6 });
  }

  // The tag: a friend's, or the picked place's (its level, monsters, how far, the way there, and a
  // flight if you're in a town).
  if (friendSpot && state.mapFriend && personTag(ui, state, world, win, tagAt)) return;
  // (A friend who has gone from the map since the tap: their tag goes too.)
  if (people0.length && state.mapFriend && !friendSpot) state.mapFriend = null;
  if (!pick || !tagAt || friendSpot) return;
  const k = drawTag(ui, tagAt, win.tagAt, time);
  if (k < 1) return;
  const mobs = [...new Set((pick.spawns ?? []).filter((s) => !s.after && !MOBS[s.mob].boss).map((s) => MOBS[s.mob].name))];
  const lv = levelRange(pick);
  const isle = ISLE.includes(pick.id);
  const far = pick.id === here ? 'You are here' : isle ? 'Off the coast, where you washed up' : path ? `${path.length} map${path.length === 1 ? '' : 's'} away${BY_SEA.has(pick.id) ? ', by boat' : ''}` : 'No road from here yet';
  const x = tagAt.x + (tagAt.right ? 14 : 7);
  const w = TAG_W - 21;
  const y = tagAt.y;
  const kind = pick.isTown ? (JOBS[pick.job] ? `${JOBS[pick.job].name} town` : 'Town') : lv ?? '';
  const nw = T(ctx, pick.name, x, y + 12, serif(9, NIGHT.ink, { max: w - TW(ctx, kind, { size: 6 }) - 6 }));
  T(ctx, kind, x + Math.min(nw, w - TW(ctx, kind, { size: 6 }) - 6) + 5, y + 12, { size: 6, color: '#c43c78' });
  // (As many monsters as fit, then how many more.)
  let mobLine = pick.isTown ? 'No monsters: a safe place' : 'Quiet here';
  if (mobs.length) {
    const o = { size: 6, wt: 700 };
    let n = mobs.length;
    const line = (k) => mobs.slice(0, k).join(', ') + (k < mobs.length ? `  +${mobs.length - k} more` : '');
    while (n > 1 && TW(ctx, line(n), o) > w) n--;
    mobLine = line(n);
  }
  T(ctx, mobLine, x, y + 22, { size: 6, wt: 700, color: NIGHT.inkMute, max: w });
  T(ctx, far, x, y + 31, { size: 6.2, color: NIGHT.ink, max: w });
  let bx = x + w;
  const by = y + TAG_H - 20;
  // (Fly goes to any place on the map, but only takes off from a town.)
  if (pick.id !== here && BY_SEA.has(pick.id)) {
    // (No flying over the sea: the ferry from Pastel Harbor goes to the lagoon.)
    const note = isle ? 'No boat back there' : 'By ferry from Pastel Harbor';
    T(ctx, note, bx, by + 11, { size: 6.3, color: '#2f8f6a', align: 'right' });
    bx -= TW(ctx, note, { size: 6.3 }) + 6;
  } else if (pick.id !== here) {
    const can = world.map.isTown;
    const fw = can ? 34 : 64;
    bx -= fw;
    if (button(ui, bx, by, fw, 16, can ? 'Fly' : 'Fly (from town)', { primary: true, enabled: can, size: 7 })) {
      const reason = travelTo(world, pick.id);
      if (reason) world.log(reason, '#ffb3c6');
      else {
        state.travelPick = null;
        win.open = false;
      }
    }
    bx -= 4;
  }
  if (pick.id !== here && path) {
    const guiding = world.route?.to === pick.id;
    bx -= 66;
    if (button(ui, bx, by, 66, 16, guiding ? 'Stop guide' : 'Show the way', { primary: !guiding, theme: 'pink', size: 7 })) {
      setRoute(world, guiding ? null : pick.id);
      if (!guiding) win.open = false;
    }
  }
}

// Your party, your friends (online in your room, or on the friends list), and where each is:
// one spot per face, side by side by the place they're at.
function peopleSpots(world, here, time) {
  const at = new Map();
  const add = (mapId, entry) => {
    const mp = mapId && getMap(mapId);
    if (!mp) return;
    const stop = onMap(mp) ? mp : MAPS[mp.portals[0]?.to];
    if (!stop || !onMap(stop)) return;
    if (!at.has(stop.id)) at.set(stop.id, []);
    at.get(stop.id).push(entry);
  };
  if (online.status === 'on') for (const g of online.ghosts.values()) add(g.map, { kind: 'ghost', id: g.id, ref: g, party: inParty(g.id), look: g.look });
  for (const b of partyMembers(world.bots)) add(b.away ? null : world.map.id, { kind: 'bot', id: b.id, ref: b, party: true, look: b.char?.appearance });
  const out = [];
  for (const [id, list] of at) {
    const mp = MAPS[id];
    const p = spot(mp);
    // Beside the stop (and beside your own pin there), side by side, party first.
    list.sort((a, b) => Number(b.party) - Number(a.party));
    const base = p.x + (mp.isTown ? 13 : 9) + (id === here ? 4 : 0);
    list.slice(0, 5).forEach((e, i) => {
      const seed = hash([...String(e.ref.name ?? e.id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100000, 7)) * 1000;
      out.push({ ...e, x: base + 2 + i * 11, y: p.y - (mp.isTown ? 10 : 6) - Math.abs(Math.sin(time * 3 + i)) * 1.5, seed });
    });
  }
  return out;
}

// Everyone around you on your map who isn't in your party.
function crowdHere(world) {
  const id = world.map.id;
  const bots = (world.bots?.list ?? []).filter((b) => b.map === id && b.body && !b.party && !b.gone);
  return [...bots, ...othersHere(world).filter((g) => !inParty(g.id))];
}

// A tiny chibi face: their own skin and hair colour, blinking on their own beat, in a ring (rose
// for your party, sky blue for friends).
function face(ctx, x, y, look, ringColor, time, seed, hot) {
  const r = hot ? 6.6 : 6;
  ctx.fillStyle = NIGHT.paper;
  circle(ctx, x, y, r + 1.2);
  ctx.fillStyle = ringColor;
  circle(ctx, x, y, r);
  const skin = look?.skinTone ?? '#fbd9bf';
  const hair = look?.hairColor ?? '#7a5238';
  ctx.fillStyle = skin;
  circle(ctx, x, y + 0.6, r - 1.6);
  // Hair: a cap with a swept fringe.
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(x, y + 0.4, r - 1.3, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x + 1.5, y - 0.6, x, y - 1.2);
  ctx.quadraticCurveTo(x - 1.5, y - 0.4, x - (r - 1.3), y + 0.3);
  ctx.closePath();
  ctx.fill();
  const blink = ((time + (seed % 97) / 23) % 3.4) < 0.12;
  ctx.fillStyle = '#4a3560';
  for (const sx of [-1.6, 1.6]) {
    if (blink) ctx.fillRect(x + sx - 0.7, y + 1.3, 1.4, 0.45);
    else {
      ctx.beginPath();
      ctx.ellipse(x + sx, y + 1.4, 0.6, 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,120,150,0.55)';
  circle(ctx, x - 2.6, y + 2.6, 0.7);
  circle(ctx, x + 2.6, y + 2.6, 0.7);
}

function drawPeople(ctx, people, hot, time) {
  for (const q of people) face(ctx, q.x, q.y, q.look, q.party ? '#ff6b9a' : '#3fae86', time, q.seed, q === hot);
}

// The tag for the person you tapped: where they are, and Warp, Join or Invite. Returns false (so the
// place's tag shows) once they're gone.
function personTag(ui, state, world, win, at) {
  const f = state.mapFriend;
  const g = f.kind === 'ghost' ? online.ghosts.get(f.id) : world.bots?.list.find((b) => b.id === f.id && !b.gone);
  if (!g || (f.kind === 'bot' && !g.party)) {
    state.mapFriend = null;
    return false;
  }
  const { ctx } = ui;
  if (drawTag(ui, at, win.tagAt, world.now) < 1) return true;
  const party = f.kind === 'ghost' ? inParty(g.id) : g.party;
  const job = JOBS[g.char?.job ?? g.job];
  const where = g.away ? 'in town' : g.map === world.map.id ? 'here with you' : `in ${getMap(g.map)?.name ?? '...'}`;
  const x = at.x + (at.right ? 14 : 7);
  const w = TAG_W - 21;
  T(ctx, g.name, x, at.y + 12, serif(9, party ? '#c43c78' : '#2f8f6a', { max: w - 60 }));
  T(ctx, `Lv${g.char?.level ?? g.level ?? 1} ${job?.name ?? ''}`, x + w, at.y + 12, { size: 6, color: NIGHT.inkMute, align: 'right', max: 56 });
  T(ctx, `${party ? 'Your party' : f.kind === 'ghost' ? 'Online with you' : 'Friend'}  ·  ${where}`, x, at.y + 23, { size: 6.2, color: NIGHT.ink, max: w });
  let bx = x + w;
  const by = at.y + TAG_H - 20;
  const btn = (label, why, run, opts = {}) => {
    bx -= 50;
    if (button(ui, bx, by, 48, 16, label, { size: 7, enabled: !why, ...opts })) {
      const no = run();
      if (no) world.log(no, '#ffb3c6');
    }
    if (why && hover(ui, bx, by, 48, 16)) tooltip(ui, [{ text: why, size: 8 }]);
  };
  if (!party) {
    if (f.kind === 'ghost') {
      const theirs = leaderOf(g.id) !== g.id || online.rosters?.has(g.id);
      if (theirs && !online.party) btn('Join', joinPartyBlocker(g), () => askJoinParty(world, g.id), { theme: 'pink', primary: true });
      else btn('Invite', partyBlocker(g), () => askParty(world, g.id), { theme: 'pink', primary: true });
    }
  }
  if (g.map !== world.map.id) {
    btn('Warp', warpBlocker(world, g), () => {
      const no = warpTo(world, g);
      if (!no) {
        win.open = false;
        state.mapFriend = null;
      }
      return no;
    }, { theme: 'sky', primary: true });
  }
  return true
}
