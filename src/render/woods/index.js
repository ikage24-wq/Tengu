// Mossy Woods (remade from scratch 2026-12-02 from the player's pick "B, Sad Is Catching", studio/concept/mossy-woods-
// concepts.png, docs/remakes/mossy-woods.md; data/maps.js woods, `painted: 'woods'`).
// The woods nearest the Whispering Glade have caught its sadness. The weeping willow in the middle sobs, theatrically:
// a sniffle, a shudder, a great wail, tears rolling down its bark and running off in a little stream into the tear pond
// at its foot. The mossy giant trees either side sniffle along (a drip from each knothole). A carved sign promises SAD
// POETRY READINGS NIGHTLY, a soggy poem pinned under it; a line of hankies hangs drying between the willow and the east
// tree. Up in the crowns rope bridges join the canopy decks; the root arches lead out (Pastel Harbour west, Moonleaf
// Grove east, Manor Hill up the west tree, the Glade up the east tree). The leaves turn paler and bluer toward the Glade.
//   drawWoodsBack    the far view (back.js; scenery.js)
//   drawWoodsGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`)
//   drawWoodsStreet  (town.js drawStreet, every frame) notes where you and the monsters are
//   drawWoodsLife    behind the walkers, over the ground (scenery.js drawCritters): jar fireflies, the arches' lanterns, motes
//   drawWoodsFront   in front of everyone (scenery.js drawSceneFront): the pond's near water, the leaves before the gecko
// Everything still is painted once (bossart/kit.js pieces); only light, water and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, cr, poly, ell, lin, rgba, mixHex, piece, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { layoutOf, OAK_TRUNK, WILLOW_TRUNK } from './layout.js';
import { LEAF, BARK, MOSS, WILL, INK, blueOf, tint, oakTrunkPiece, crownPiece, canopyDeckPiece, branchPiece, rungsPiece, willowTrunkPiece, willowCrownPiece, strandLeavesPiece, FACE_Y, bridgePiece, dockPiece, twigPiece, rootArchPiece, peekPiece, openingPath, LANTERN_AT, twigLeavesPiece, poetrySignPiece, poemPiece, floorBitPiece, placePiece, jarPiece } from './pieces.js';
import { drawWoodsBack as drawFarBack } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let TUFTS = [];
let HANGS = [];
let FLIES = [];
let MOSSY = [];
let FALL = [];
let FLECKS = [];
const isWoods = (map) => map?.look?.painted === 'woods';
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
// Planted: a thing standing in the floor is cut at the floor's line (`cut`, local), so its foot goes into it and no
// bottom outline lies on the grass or the pond's bed (the player 2026-12-07, the Tea Terraces' straw: "not merged ...
// look for other not merged"; the tips check's 'sunk' found these: the dock's posts, the poetry board's stakes, the
// root arches' feet, the floor's bits and the gathering spots' beds).
const plant = (ctx, pc, x, y, cut = 0) => {
  ctx.save();
  ctx.translate(x, y);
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
// the ground line (the map's terrain) under x
function groundAt(x) {
  const t = L.TERRAIN;
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][0] === t[i][0] ? t[i][1] : t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0] || 1);
  return t[t.length - 1][1];
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
// the crowns: each giant tree's canopy deck, and the willow's top limb
const crownOf = (o) => L.CANOPIES.find(([, , , t]) => t === o.x);
const BLUE = (x) => blueOf(x, L.WIDTH);

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  const r = rng(57);
  // grass tufts along the floor (not in the pond) and on the canopy decks: they part for whoever passes
  TUFTS = [];
  for (let x = 10; x < L.WIDTH - 10; x += 22 + r() * 26) {
    if (L.POND && x > L.POND.x1 - 14 && x < L.POND.x2 + 14) continue;
    if (L.DOORS.some((d) => d.y === L.GY && Math.abs(d.x - x) < 30)) continue;
    TUFTS.push({ x, y: L.GY, h: 8 + r() * 8, c: r() < 0.5 ? 2 : 3, f: r() < 0.2 ? (r() < 0.5 ? '#ffffff' : '#d8e8ff') : null });
  }
  for (const [a, b, y] of L.CANOPIES) for (let x = a + 10; x < b - 10; x += 30 + r() * 30) if (!L.DOORS.some((d) => d.y === y && Math.abs(d.x - x) < 30)) TUFTS.push({ x, y, h: 6 + r() * 6, c: 2, f: null });
  // the willow's decorative hanging strands (the climbable ones are the map's ropes): off its top limb and side limbs
  HANGS = [];
  const climbs = L.STRANDS.map(([x]) => x);
  if (L.WILLOWTOP) {
    const [a, b, y] = L.WILLOWTOP;
    for (let x = a + 8; x < b - 8; x += 16 + r() * 14) if (!climbs.some((c) => Math.abs(c - x) < 14)) HANGS.push({ x, y: y + 18, len: 50 + r() * 110, ph: r() * TAU, seed: Math.round(x) });
  }
  for (const [a, b, y] of L.LIMBS) for (let x = a + 6; x < b - 6; x += 18 + r() * 16) if (!climbs.some((c) => Math.abs(c - x) < 14) && Math.abs(x - L.WILLOW.x) > WILLOW_TRUNK) HANGS.push({ x, y: y + 16, len: 40 + r() * 90, ph: r() * TAU, seed: Math.round(x) + 7 });
  // moss strands hanging under every branch and canopy deck, swaying (clear of the climbs)
  MOSSY = [];
  const climbsAll = [...L.LADDERS, ...L.STRANDS].map(([x]) => x);
  for (const [a, b, y] of [...L.BRANCHES, ...L.CANOPIES]) for (let x = a + 14; x < b - 10; x += 22 + r() * 26) if (!climbsAll.some((c) => Math.abs(c - x) < 22) && !L.OAKS.some((o) => Math.abs(o.x - x) < OAK_TRUNK)) MOSSY.push({ x, y: y + 16, len: 16 + r() * 34, ph: r() * TAU, w: 1.8 + r() * 1.4 });
  // leaves drifting down from the crowns, one family per stretch of the map
  FALL = [];
  for (let x = 60; x < L.WIDTH; x += 70 + r() * 60) FALL.push({ x, top: L.GY - 480 + r() * 80, ph: r(), sp: 0.05 + r() * 0.04, c: r() < 0.6 ? 2 : r() < 0.5 ? 1 : 3 });
  // dew twinkling along the moss's top edge and glints in the soil (the earth is never still)
  FLECKS = [];
  for (let x = 6; x < L.WIDTH; x += 10 + r() * 16) {
    FLECKS.push({ x, dy: 2 + r() * 8, ph: r() * 7, dew: true });
    for (let k = 0; k < 2; k++) FLECKS.push({ x: x + r() * 10, dy: 24 + r() * 120, ph: r() * 7, dew: false });
  }
  // the fireflies in each jar
  FLIES = L.JARS.map(() => Array.from({ length: 4 }, () => ({ ph: r() * TAU, sp: 0.6 + r() * 0.8 })));
}

// How near you are to each doorway (0 far .. 1 at it), eased: the arches' lanterns brighten as you come.
function nearness(map, cam, width, time) {
  const st = (map.wdDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.wdYou ?? { x: cam.x + width / 2, y: L.GY };
  for (const d of L.DOORS) {
    const want = Math.abs(you.x - d.x) < 120 && Math.abs(you.y - d.y) < 90 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}

// ---------- the forest floor, the tear pond in it ----------
function earthPiece(x0, x1, bottom) {
  const bits = L.POND ? [L.POND.x1, L.POND.x2] : [];
  return piece(`wd:earth:${x0}:${x1}:${bottom}:${JSON.stringify([L.TERRAIN, bits])}`, [x0 - 6, L.GY - 30, x1 + 6, bottom + 2], (P) => {
    const r = rng(x0 + 21);
    const top = [];
    for (let x = x0 - 5; x <= x1 + 5; x += 6) top.push([x, groundAt(x)]);
    const land = poly([...top, [x1 + 5, bottom], [x0 - 5, bottom]]);
    P.add(land, lin(0, L.GY, 0, bottom, [[0, '#a8846a'], [0.2, '#8e6e5e'], [1, '#6a5250']]), false);
    // the moss along the top, its light edge, and soft strata in the soil under it
    P.band(land, top.map(([x, y]) => [x, y + 5]), 12, MOSS[2]);
    P.band(land, top.map(([x, y]) => [x, y + 1]), 4, rgba(MOSS[0], 0.8));
    P.band(land, top.map(([x, y]) => [x, y + 13]), 3, rgba(MOSS[4], 0.35));
    for (let i = 0; i < 4; i++) P.band(land, top.map(([x, y]) => [x, y + 34 + i * 26 + Math.sin(x / 80 + i) * 5]), 5 - i, rgba(i % 2 ? '#5a4444' : '#c8a88a', 0.14));
    // roots threading through the soil, small pebbles
    for (let i = 0; i < (x1 - x0) / 160; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = L.GY + 30 + r() * 60;
      P.stroke(cr([[x, y], [x + 20 + r() * 20, y + 8 + r() * 10], [x + 40 + r() * 30, y + 4]], false, 4), rgba('#c8a88a', 0.35), 2);
    }
    for (let i = 0; i < (x1 - x0) / 90; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = L.GY + 24 + r() * 100;
      P.detail(ell(x, y, 3, 2, r() - 0.5), rgba('#5a4444', 0.3));
      P.detail(ell(x - 0.6, y - 0.8, 1.4, 0.7), rgba('#ffffff', 0.25));
    }
  }, { out: INK, lw: 0 });
}
function drawPond(ctx, time) {
  const P0 = L.POND;
  const y = P0.water;
  // the water: from its surface down to the pond's bed, clear blue with the willow's tears plopping in
  const pts = [[P0.x1 - 14, y]];
  for (let x = P0.x1 - 14; x <= P0.x2 + 14; x += 6) pts.push([x, Math.max(y, groundAt(x) + 3)]);
  pts.push([P0.x2 + 14, y]);
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, P0.bed + 4);
  g.addColorStop(0, 'rgba(168,214,240,0.92)');
  g.addColorStop(1, 'rgba(110,160,214,0.95)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, yy] of pts) ctx.lineTo(x, yy);
  ctx.closePath();
  ctx.fill();
  // the surface shimmering, the ripples from a falling tear
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const x = lerp(P0.x1, P0.x2, (i + 0.5) / 6) + Math.sin(time * 0.6 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 2);
    ctx.lineTo(x + 8, y + 2);
    ctx.stroke();
  }
  const u = (time % 3.2) / 3.2;
  const rx = P0.x1 + 30;
  ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u)})`;
  ctx.beginPath();
  ctx.ellipse(rx, y + 1, 4 + u * 30, 1 + u * 4, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
// reeds and lily pads at the pond's banks, painted once
function bankPiece() {
  const P0 = L.POND;
  return piece(`wd:bank:${P0.x1}:${P0.x2}:${P0.water}:${L.DOCK ? 1 : 0}`, [P0.x1 - 40, P0.water - 50, P0.x2 + 40, P0.water + 12], (P) => {
    const y = P0.water;
    // (reeds at the west bank; the east bank has the dock)
    for (const [x, sd] of L.DOCK ? [[P0.x1 + 6, 1]] : [[P0.x1 + 6, 1], [P0.x2 - 6, -1]]) for (let k = 0; k < 5; k++) {
      const rx = x + sd * k * 5;
      const h = 22 + ((k * 7) % 5) * 5;
      P.stroke(cr([[rx, y + 4], [rx + sd * 2, y - h * 0.5], [rx + sd * 4, y - h]], false, 4), k % 2 ? MOSS[3] : MOSS[4], 2);
      if (k === 2) P.add(ell(rx + sd * 4, y - h - 4, 2.6, 7), '#a8806a', true, { lw: 0.7 });
    }
    for (const [x, s] of [[lerp(P0.x1, P0.x2, 0.3), 1], [lerp(P0.x1, P0.x2, 0.62), 0.8]]) {
      P.add(poly(cr([[x - 12 * s, y + 1], [x, y - 3 * s], [x + 12 * s, y + 1], [x + 2, y + 3], [x, y]], true, 3)), MOSS[2], true, { lw: 0.8, lc: MOSS[4] });
      P.add(ell(x + 3, y - 3 * s, 3 * s, 2.4 * s), '#ffd0e0', true, { lw: 0.6 });
    }
  }, { out: INK, lw: 1 });
}

// ---------- the weeping willow's face and tears ----------
// The sob's beat (a 9 s cycle): a sniffle, a wobble, the wail building (its mouth opens, it shudders), then it
// subsides into hiccups. 0 calm .. 1 full wail.
function sobOf(time) {
  const u = (time % 9) / 9;
  if (u < 0.45) return 0.15 * Math.max(0, Math.sin(u * 40)) ** 8;
  if (u < 0.6) return ease((u - 0.45) / 0.15);
  if (u < 0.75) return 1;
  return 1 - ease((u - 0.75) / 0.25);
}
// Everything the willow's crying moves, carried forward frame to frame (2026-12-02, the player: "animation gets weird
// here"): the tears fell at `time * (speed that grows with the sob)`, so every change in the sob made every tear
// jump, and the face jittered on its own over still bark. Now the sob is eased, the tears' fall is a phase carried
// forward (phase += dt * speed: the speed may change, the tears never jump), a fixed set of tear slots fades in and
// out instead of the count popping, and the shudder is one smooth sway of the crown and strands (the face and its
// tears move as one with the bark). tests/woods.test.js steps it frame by frame; tests/clock-speed.test.js keeps the pattern out.
export const TEAR_SLOTS = 6;
export function willowStep(st, time) {
  const dt = st.t == null ? 0 : Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const want = sobOf(time);
  st.sob = st.sob == null ? want : st.sob + (want - st.sob) * (1 - Math.exp(-dt * 6));
  const s = st.sob;
  st.fall = (st.fall ?? 0) + dt * (0.35 + s * 0.4);
  st.wob = (st.wob ?? 0) + dt * (5 + s * 4);
  // the shudder: a smooth sway, only in the wail, faded in and out with it
  const k = Math.max(0, (s - 0.55) / 0.45);
  st.shake = Math.sin(time * 15) * 1.3 * k * k;
  // the tears: each slot falls on the shared phase; how many show grows with the sob, each fading in and out
  const shown = 2 + s * 4;
  st.drops = [];
  for (const sd of [-1, 1]) for (let j = 0; j < TEAR_SLOTS; j++) {
    const u = (st.fall + j / TEAR_SLOTS + (sd > 0 ? 0.5 / TEAR_SLOTS : 0)) % 1;
    const on = Math.max(0, Math.min(1, shown - j));
    // (each drop wells up at the eye and soaks into the floor at the bottom: no pop at either end)
    const a = on * Math.min(1, u / 0.08, (1 - u) / 0.08);
    st.drops.push({ sd, u, a });
  }
  return st;
}
const WILLOW_ST = {};
function drawWillowFace(ctx, time) {
  const W = L.WILLOW;
  const h = L.GY - L.WILLOWTOP[2];
  const st = WILLOW_ST;
  const s = st.sob ?? 0;
  const fx = W.x;
  const fy = L.GY - h * FACE_Y;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.lineCap = 'round';
  // the eyes squeezed shut, curving down at the outer ends (the brows knit up in the middle)
  for (const sd of [-1, 1]) {
    ctx.strokeStyle = '#5a4448';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sd * 8, -2 - s * 2);
    ctx.quadraticCurveTo(sd * 20, -8 - s * 3, sd * 30, 2);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sd * 10, -20 - s * 3);
    ctx.quadraticCurveTo(sd * 18, -26 - s * 5, sd * 30, -18 + s * 2);
    ctx.stroke();
  }
  // the mouth: a wobbly frown at rest, a wide wail at the sob's height
  const mw = 14 + s * 6;
  const mh = 3 + s * 18;
  const wob = Math.sin(st.wob ?? 0) * (1 + s);
  ctx.fillStyle = '#6a3a48';
  ctx.strokeStyle = '#5a4448';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-mw, 28 + wob * 0.5);
  ctx.quadraticCurveTo(0, 20 - mh * 0.2, mw, 28 - wob * 0.5);
  ctx.quadraticCurveTo(0, 28 + mh, -mw, 28 + wob * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (s > 0.05) {
    ctx.fillStyle = `rgba(255,159,184,${Math.min(1, s * 1.5)})`;
    ctx.beginPath();
    ctx.ellipse(0, 28 + mh * 0.62, mw * 0.45, mh * 0.18, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // the tears: two streams running down its bark from the eyes' outer corners, more in a wail, each drop rolling down
  // to the floor and away along the stream to the pond
  for (const sd of [-1, 1]) {
    ctx.strokeStyle = 'rgba(190,226,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx + sd * 30, fy + 4);
    ctx.lineTo(fx + sd * 36, L.GY - 2);
    ctx.stroke();
  }
  for (const d of st.drops ?? []) {
    if (d.a < 0.02) continue;
    const x = fx + d.sd * (30 + d.u * 6);
    const y = fy + 4 + d.u * (L.GY - fy - 6);
    ctx.fillStyle = `rgba(190,226,255,${0.9 * d.a})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 2.4, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.8 * d.a})`;
    ctx.beginPath();
    ctx.arc(x - 0.8, y - 1.2, 0.8, 0, TAU);
    ctx.fill();
  }
  const fxs = W.x;
  // the stream along the floor's top from its roots to the pond, sparkling
  if (L.POND) {
    const x0 = fxs + WILLOW_TRUNK;
    const x1 = L.POND.x1 - 4;
    ctx.strokeStyle = 'rgba(170,214,250,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 10) ctx[x === x0 ? 'moveTo' : 'lineTo'](x, groundAt(x) + 3 + Math.sin(x * 0.05) * 1.2);
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const u = ((time * 0.25 + k / 5) % 1);
      const x = lerp(x0, x1, u);
      ctx.fillStyle = `rgba(255,255,255,${Math.sin(u * Math.PI) * 0.9})`;
      ctx.fillRect(x - 1, groundAt(x) + 2, 3, 1.4);
    }
  }
}

// ---------- the hanky line ----------
function drawHankies(ctx, time) {
  const H = L.HANKIES;
  const sag = (u) => Math.sin(u * Math.PI) * 26;
  const pt = (u) => [lerp(H.x0, H.x1, u), lerp(H.y0, H.y1, u) + sag(u)];
  ctx.strokeStyle = 'rgba(138,112,88,0.9)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) ctx[i ? 'lineTo' : 'moveTo'](...pt(i / 20));
  ctx.stroke();
  const n = Math.max(3, Math.round(Math.hypot(H.x1 - H.x0, H.y1 - H.y0) / 34));
  const cols = ['#ffffff', '#d8ecff', '#ffe0ec', '#eef8e0', '#efe4ff'];
  for (let i = 1; i < n; i++) {
    const [x, y] = pt(i / n);
    const sw = Math.sin(time * 1.8 + i * 1.3) * 0.14;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sw);
    ctx.fillStyle = cols[i % cols.length];
    ctx.strokeStyle = '#a89ab0';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, 0);
    ctx.lineTo(8, 17);
    ctx.quadraticCurveTo(0, 19, -8, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // the lace edge, a tear stain, a pin
    ctx.strokeStyle = 'rgba(200,170,200,0.8)';
    ctx.setLineDash([1.6, 1.6]);
    ctx.beginPath();
    ctx.moveTo(-7, 15);
    ctx.quadraticCurveTo(0, 16.6, 7, 15);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(140,180,230,0.3)';
    ctx.beginPath();
    ctx.ellipse(2, 9, 3.4, 2.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c8a070';
    ctx.fillRect(-1, -2, 2, 4);
    ctx.restore();
  }
}

// ---------- Behind the walkers ----------
export function drawWoodsGround(ctx, map, cam, width, time) {
  if (!isWoods(map)) return;
  use(map);
  const near = nearness(map, cam, width, time);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the floor and the pond
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, earthPiece(x0, x1, bottom));
  if (L.POND && vis(cam, width, L.POND.x1 - 40, L.POND.x2 + 40)) {
    drawPond(ctx, time);
    both(ctx, bankPiece());
    if (L.DOCK) plant(ctx, dockPiece(L.DOCK[0], L.DOCK[1], L.DOCK[2], L.POND.bed), 0, 0, L.POND.bed + 1);
  }
  // the giant trees: the crown (breathing), the trunk, the ladder's rungs, the branches, the canopy deck
  for (const o of L.OAKS) {
    const C = crownOf(o);
    const top = C ? C[2] : L.GY - 480;
    const a = C ? C[0] : o.x - 200;
    const b = C ? C[1] : o.x + 200;
    if (!vis(cam, width, a - 80, b + 80)) continue;
    const blue = Math.round(BLUE(o.x) * 10) / 10;
    ctx.save();
    ctx.translate(o.x, top);
    const u = time * 0.45 + o.x * 0.01;
    ctx.transform(1 + 0.008 * Math.sin(u), 0, 0.01 * Math.sin(u * 0.7 + 1), 1 + 0.008 * Math.sin(u + 0.6), 0, 0);
    both(ctx, crownPiece(a - o.x, b - o.x, o.seed, blue));
    ctx.restore();
    at(ctx, oakTrunkPiece(L.GY - top, o.s, o.seed, OAK_TRUNK), o.x, L.GY);
    // its knothole sniffles: a drip gathers and falls now and then
    const ky = L.GY - (L.GY - top) * 0.38 + 8;
    const kx = o.x + OAK_TRUNK * 0.68 * o.s * 0.2;
    const d = ((time + o.seed * 1.3) % 4.2) / 4.2;
    ctx.fillStyle = 'rgba(190,226,255,0.9)';
    ctx.beginPath();
    if (d < 0.7) ctx.ellipse(kx, ky + d * 3, 1.4 + d * 1.6, 2 + d * 2, 0, 0, TAU);
    else ctx.ellipse(kx, ky + 4 + ((d - 0.7) / 0.3) ** 2 * (L.GY - ky - 6), 1.6, 2.6, 0, 0, TAU);
    ctx.fill();
    for (const [x, t, bt] of L.LADDERS) if (x === o.x) at(ctx, rungsPiece(bt - t), x, t);
    for (const [ba, bb, by, t] of L.BRANCHES) if (t === o.x) both(ctx, branchPiece(ba, bb, by, t, tint(LEAF, blue)));
    if (C) both(ctx, canopyDeckPiece(C[0], C[1], C[2], blue));
  }
  // the weeping willow: its crown, trunk and face, its limbs and top limb, its strands swaying
  if (L.WILLOW && L.WILLOWTOP && vis(cam, width, L.WILLOWTOP[0] - 100, L.WILLOWTOP[1] + 100)) {
    const W = L.WILLOW;
    const [a, b, y] = L.WILLOWTOP;
    // (the sob, stepped once a frame; the shudder sways the crown and the hanging strands, never the bark: the trunk,
    // its face and its tears stay one piece, and its limbs are floors)
    const st = willowStep(WILLOW_ST, time);
    ctx.save();
    ctx.translate(W.x + st.shake, y);
    const u = time * 0.4;
    ctx.transform(1 + 0.008 * Math.sin(u), 0, 0.01 * Math.sin(u * 0.7), 1 + 0.01 * Math.sin(u + 0.4), 0, 0);
    both(ctx, willowCrownPiece(a - W.x, b - W.x, 5));
    ctx.restore();
    const bark = ['#e0d2c0', '#c0ae9c', '#a08e80', '#7e6c66', '#5e4e4e'];
    // (its limbs grow out from behind the trunk: their butts hidden in it, never stuck on its bark)
    for (const [la, lb, ly] of L.LIMBS) both(ctx, branchPiece(la, lb, ly, W.x, WILL, bark, 'limb'));
    at(ctx, willowTrunkPiece(L.GY - y, WILLOW_TRUNK), W.x, L.GY);
    drawWillowFace(ctx, time);
    both(ctx, branchPiece(a, b, y, W.x, WILL, bark, 'wtop'));
    for (const hg of HANGS) {
      const sw = Math.sin(time * 0.9 + hg.ph) * 0.05 + st.shake * 0.012 * Math.cos(hg.ph);
      at(ctx, strandLeavesPiece(Math.round(hg.len / 10) * 10, hg.seed % 9, false), hg.x, hg.y - 6, sw);
    }
  }
  // the dew and the soil's glints twinkling
  for (const f of FLECKS) {
    if (!vis(cam, width, f.x - 4, f.x + 4)) continue;
    const u = ((time * 0.5 + f.ph) % 2) / 0.7;
    if (u > 1) continue;
    const a = Math.sin(u * Math.PI);
    const y = groundAt(f.x) + f.dy;
    ctx.fillStyle = f.dew ? `rgba(240,255,255,${0.95 * a})` : `rgba(255,236,200,${0.7 * a})`;
    const s2 = f.dew ? 2.6 : 2;
    ctx.fillRect(f.x - 0.7, y - s2 * a, 1.4, s2 * 2 * a);
    ctx.fillRect(f.x - s2 * a, y - 0.7, s2 * 2 * a, 1.4);
  }
  // the moss strands under the branches, swaying
  ctx.lineCap = 'round';
  for (const m of MOSSY) {
    if (!vis(cam, width, m.x - 10, m.x + 10)) continue;
    const sw = Math.sin(time * 0.9 + m.ph) * 4;
    ctx.strokeStyle = rgba(MOSS[3], 0.85);
    ctx.lineWidth = m.w;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.quadraticCurveTo(m.x + sw * 0.4, m.y + m.len * 0.5, m.x + sw, m.y + m.len);
    ctx.stroke();
    ctx.strokeStyle = rgba(MOSS[1], 0.7);
    ctx.lineWidth = m.w * 0.45;
    ctx.stroke();
  }
  // the climbable strands (the map's ropes off the willow): braided, a hair of sway in their leaves only
  for (const [i, [x, t, bt]] of L.STRANDS.entries()) if (vis(cam, width, x - 20, x + 20)) at(ctx, strandLeavesPiece(bt - t, i + 3, true), x, t);
  // the rope bridges and the gecko's twig
  for (const [a, b, y] of L.BRIDGES) if (vis(cam, width, a, b)) both(ctx, bridgePiece(a, b, y));
  if (L.TWIG && vis(cam, width, L.TWIG[0] - 60, L.TWIG[1] + 40)) {
    const east = L.CANOPIES.reduce((m, c) => (c[1] > m[1] ? c : m), L.CANOPIES[0]);
    both(ctx, twigPiece(L.TWIG[0], L.TWIG[1], L.TWIG[2], east[1] - 16, Math.round(BLUE(L.TWIG[0]) * 10) / 10));
  }
  // the root arches: the view through each first, then the arch round it
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 80, d.x + 80)) continue;
    const shift = Math.max(-12, Math.min(12, (d.x - (cam.x + width / 2)) * 0.04));
    ctx.save();
    ctx.clip(openingPath(d, d.x, d.y));
    ctx.translate(d.x + shift, d.y);
    both(ctx, peekPiece(d.peek));
    ctx.restore();
    const k = ease(near[d.id] ?? 0);
    glow(ctx, d.x, d.y - 40, 50, d.light ?? '#ffffff', 0.15 + 0.25 * k);
    plant(ctx, rootArchPiece(d, d.y !== L.GY), d.x, d.y, 1);
  }
  // the poetry sign, its soggy poem fluttering
  if (L.SIGN && vis(cam, width, L.SIGN.x - 60, L.SIGN.x + 60)) {
    plant(ctx, poetrySignPiece(), L.SIGN.x, L.GY + 1);
    at(ctx, poemPiece(), L.SIGN.x - 30, L.GY - 52, Math.sin(time * 1.6) * 0.12 + Math.max(0, Math.sin(time * 0.4)) ** 10 * 0.3);
  }
  if (L.HANKIES && vis(cam, width, Math.min(L.HANKIES.x0, L.HANKIES.x1), Math.max(L.HANKIES.x0, L.HANKIES.x1))) drawHankies(ctx, time);
  // the floor's marks, and each gathering spot's bed
  for (const [x, kind] of L.FLOOR_BITS) if (vis(cam, width, x - 50, x + 50)) plant(ctx, floorBitPiece(kind, Math.round(x)), x, groundAt(x) + 1, -1);
  for (const [list, kind] of [[L.LOGS, 'wood'], [L.SHROOMS, 'herb'], [L.BELLS, 'bell'], [L.MOSSES, 'fiber'], [L.HIVES, 'honey']]) for (const [x, y] of list) if (vis(cam, width, x - 40, x + 40)) {
    // (the beds on a floor planted in it; silkmoss and the honey drip hang under a branch, drawn whole)
    if (kind === 'fiber' || kind === 'honey') at(ctx, placePiece(kind, Math.round(x)), x, y + 1);
    else plant(ctx, placePiece(kind, Math.round(x)), x, y + 1, -1);
  }
  // the firefly jars, hung from the crowns on their strings, a hair of sway
  for (const j of L.JARS) {
    if (!vis(cam, width, j.x - 20, j.x + 20)) continue;
    const deck = [...L.CANOPIES, ...(L.WILLOWTOP ? [L.WILLOWTOP] : [])].find(([a, b, y]) => j.x > a && j.x < b && j.y > y && j.y < y + 60);
    const hook = deck ? deck[2] + 18 : j.y - 14;
    const sw = Math.sin(time * 1.1 + j.x) * 0.04;
    ctx.save();
    ctx.translate(j.x, hook);
    ctx.rotate(sw);
    ctx.strokeStyle = 'rgba(138,112,88,0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, j.y - 12 - hook);
    ctx.stroke();
    ctx.translate(0, j.y - 12 - hook);
    both(ctx, jarPiece());
    ctx.restore();
  }
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}
// Grass tufts that part for whoever passes (you, or a monster on the same floor), and spring back.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.wdYou ? [map.wdYou] : []), ...(map.wdMobs ?? [])];
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 1.3 + t.x * 0.05) * 0.08;
    for (const m of movers) {
      if (Math.abs(m.y - t.y) > 6) continue;
      const d = t.x - m.x;
      if (Math.abs(d) < 26) lean += Math.sign(d || 1) * (1 - Math.abs(d) / 26) * 0.7;
    }
    const pal = tint(MOSS, BLUE(t.x));
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(lean);
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(-4, -t.h * 0.6, -6, -t.h);
    ctx.moveTo(0, 0);
    ctx.lineTo(0.5, -t.h * 1.15);
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(4, -t.h * 0.6, 6, -t.h * 0.9);
    ctx.strokeStyle = rgba(pal[t.c + 1], 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = pal[t.c];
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

// ---------- every frame, in the street pass: where you and the monsters are ----------
export function drawWoodsStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isWoods(map)) return false;
  use(map);
  map.wdYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.GY } : null;
  map.wdMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}

// ---------- the far view ----------
export function drawWoodsBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isWoods(map)) return;
  use(map);
  drawFarBack(ctx, cam, width, height, time, map, L);
}

// ---------- over it all ----------
export function drawWoodsLife(ctx, map, cam, width, height, time) {
  if (!isWoods(map)) return;
  use(map);
  const night = map.night ?? 0;
  const near = nearness(map, cam, width, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the jars' fireflies, blinking and bumping round inside (brighter at night)
  for (const [i, j] of L.JARS.entries()) {
    if (!vis(cam, width, j.x - 30, j.x + 30)) continue;
    const cx = j.x;
    glow(ctx, cx, j.y + 2, 26 + night * 14, '#f6ffb0', 0.2 + 0.4 * night);
    for (const f of FLIES[i]) {
      const a = 0.5 + 0.5 * Math.sin(time * 3 * f.sp + f.ph);
      ctx.fillStyle = `rgba(250,255,190,${0.4 + 0.6 * a})`;
      ctx.beginPath();
      ctx.arc(cx + Math.sin(time * f.sp + f.ph) * 4, j.y + 2 + Math.cos(time * f.sp * 1.3 + f.ph) * 5, 1.4, 0, TAU);
      ctx.fill();
    }
  }
  // the arches' moss-lanterns: a soft glow, brightening as you come near
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 60, d.x + 60)) continue;
    const k = ease(near[d.id] ?? 0);
    for (const [lx, ly] of LANTERN_AT) glow(ctx, d.x + lx, d.y + ly, 14 + k * 10, '#e8ffb0', 0.35 + 0.45 * k + 0.25 * night);
  }
  // sunbeams slanting down through the crowns, shimmering as the leaves above stir, and the dappled light they lay
  // on the floor (by day; the light fades at dusk)
  if (night < 0.95) {
    const k = 1 - night;
    const b0 = Math.floor((cam.x - 200) / 230);
    for (let i = b0; i < b0 + width / 230 + 3; i++) {
      const bx = i * 230 + ((i * 97) % 80);
      const a = (0.1 + 0.08 * Math.sin(time * 0.9 + i * 1.9) + 0.04 * Math.sin(time * 2.3 + i)) * k;
      const top = L.GY - 470;
      const g = ctx.createLinearGradient(0, top, 0, L.GY);
      g.addColorStop(0, `rgba(255,250,214,0)`);
      g.addColorStop(0.3, `rgba(255,250,214,${a})`);
      g.addColorStop(1, `rgba(255,250,214,${a * 0.6})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, top);
      ctx.lineTo(bx + 46, top);
      ctx.lineTo(bx - 70, L.GY);
      ctx.lineTo(bx - 150, L.GY);
      ctx.closePath();
      ctx.fill();
      // its pool of dappled light on the floor
      for (let j = 0; j < 5; j++) {
        const dx = bx - 120 + j * 18 + Math.sin(time * 0.8 + i + j) * 6;
        ctx.fillStyle = `rgba(255,248,200,${(0.2 + 0.18 * Math.sin(time * 1.6 + j * 2 + i)) * k})`;
        ctx.beginPath();
        ctx.ellipse(dx, groundAt(dx) + 3, 8 + (j % 2) * 4, 2.2, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  // leaves drifting down from the crowns, turning over as they fall, paler and bluer toward the Glade
  for (const f of FALL) {
    if (!vis(cam, width, f.x - 60, f.x + 60)) continue;
    const u = (time * f.sp + f.ph) % 1;
    const x = f.x + Math.sin(u * 9 + f.ph * 6) * 26;
    const y = f.top + u * (L.GY - f.top);
    const pal = tint(LEAF, BLUE(f.x));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(u * 7 + f.ph) * 1.2);
    ctx.scale(1, Math.abs(Math.cos(u * 11 + f.ph * 3)) * 0.7 + 0.3);
    ctx.globalAlpha = Math.min(1, (1 - u) * 6, u * 10);
    ctx.fillStyle = pal[f.c];
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 2.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // motes drifting in the light under the crowns (by day), fireflies over the floor (at night)
  const r0 = Math.floor(cam.x / 140);
  for (let i = r0 - 1; i < r0 + width / 140 + 2; i++) {
    const h = ((i * 7919) % 97) / 97;
    const x = i * 140 + 40 + Math.sin(time * 0.3 + i) * 30;
    const y = L.GY - 80 - h * 360 + Math.sin(time * 0.5 + i * 2) * 20;
    if (night < 0.5) {
      ctx.fillStyle = `rgba(255,250,210,${(0.35 + 0.3 * Math.sin(time + i)) * (1 - night)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, TAU);
      ctx.fill();
    }
    if (night > 0.05) glow(ctx, x, y + 60, 7, '#f6ffb0', night * (0.5 + 0.5 * Math.sin(time * 2.2 + i)));
  }
  ctx.restore();
}
// ---------- in front of everyone (scenery.js drawSceneFront) ----------
// The tear pond's near water over whoever wades in it, and the leaves the gecko peeks out from behind.
export function drawWoodsFront(ctx, map, cam, width, height, time) {
  if (!isWoods(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the leaves in front of the gecko's twig: it only peeks out from behind them
  if (L.TWIG && vis(cam, width, L.TWIG[0] - 60, L.TWIG[1] + 40)) at(ctx, twigLeavesPiece(Math.round(BLUE(L.TWIG[0]) * 10) / 10), L.TWIG[0] + 2, L.TWIG[2] - 8, Math.sin(time * 0.8) * 0.03);
  // the tear pond's near water, over whoever wades in it (they stand in it to their knees), its surface glinting
  if (L.POND && vis(cam, width, L.POND.x1 - 20, L.POND.x2 + 20)) {
    const P0 = L.POND;
    ctx.fillStyle = 'rgba(150,200,236,0.5)';
    ctx.beginPath();
    ctx.moveTo(P0.x1, P0.water);
    for (let x = P0.x1; x <= P0.x2; x += 6) ctx.lineTo(x, P0.water + Math.sin(time * 1.4 + x * 0.06) * 0.8);
    for (let x = P0.x2; x >= P0.x1; x -= 6) ctx.lineTo(x, Math.max(P0.water, groundAt(x) + 2));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = P0.x1 + 4; x <= P0.x2 - 4; x += 6) ctx[x === P0.x1 + 4 ? 'moveTo' : 'lineTo'](x, P0.water + Math.sin(time * 1.4 + x * 0.06) * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}
export { mixHex, BARK };
