// Clover Hills (remade from scratch 2026-12-02 from the player's pick "A, Barn Hill", studio/concept/clover-hills-
// concepts.png, docs/remakes/clover-hills.md; data/maps.js meadow2, `painted: 'cloverhills'`).
// The farm that overslept: the rooster slept in on the barn's weathervane, nightcap still on, so the whole farm naps at
// noon. The cow snores in her pen, the hens sleep in a heap, the scarecrow dozes on his pole, the sunflowers behind the
// field nod asleep. The Farm Fields run along the top of the earth; the hill climbs in three terraces to the big red
// barn (Old MacGoblin's, KEEP OUT on its doors); under the fields the Root Cellar is cut away: lanterns on chains,
// roots dangling from its ceiling, cellar props holding it up, root shelves, a spring at its west end.
//   drawCloverBack    the far view (back.js; scenery.js)
//   drawCloverGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`)
//   drawCloverStreet  (town.js drawStreet, every frame) notes where you and the monsters are
//   drawCloverLife    over it all (scenery.js drawCritters): sleepers' Zs, lamplight, dust, hay wisps, drips
// Everything still is painted once (bossart/kit.js pieces); only light, water and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, cr, poly, ell, lin, rgba, mixHex, piece, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { OUT, GRASS, SOIL, STONE, PETAL, rng, rect, flower } from '../sproutvillage/ground.js';
import { blossomCrownPiece } from '../sproutvillage/buildings.js';
import { drawFarmAnimal } from '../farmrigs.js';
import { layoutOf } from './layout.js';
import { LEAF, BARK, HAY, barnPiece, barnDoorsPiece, barnTall, barnVane, scarecrowPiece, scarecrowHeadPiece, fencePiece, haystackPiece, beehivesPiece, oakTrunkPiece, berriesPiece, cloverPatchPiece, moonbellPiece, flaxPiece, woodpilePiece, trapdoorPiece, ladderPiece, lampPostPiece, lanternPiece, gatePiece, gateLeafPiece, peekPiece, openingPath } from './farm.js';
import { drawFarBack } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let TUFTS = [];
let ROOTS = [];
let PROPS = [];
let FLECKS = [];
let DRIPS = [];
const sig = (v) => {
  const t = JSON.stringify(v);
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 650) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 650)]);
  // grass tufts along every walked top (the fields and the terraces): they part for whoever passes
  TUFTS = [];
  const r = rng(91);
  for (const [x0, x1, y] of [...L.FIELDS, ...L.TERRACES]) for (let x = x0 + 8; x < x1 - 8; x += 26 + r() * 30) TUFTS.push({ x, y, h: 8 + r() * 7, c: r() < 0.5 ? 2 : 3, f: r() < 0.25 ? (r() < 0.5 ? '#ffffff' : '#fff2a0') : null });
  // roots dangling from the cellar ceiling, each swaying on its own
  ROOTS = [];
  const C = L.CELLAR;
  for (let x = C.x0 + 30; x < C.x1 - 30; x += 20 + r() * 26) if (!L.HOLES.some(([a, b]) => x > a - 14 && x < b + 14)) ROOTS.push({ x, len: 14 + r() * 34, ph: r() * TAU, thick: 1.4 + r() * 1.6 });
  // flecks of mica in the soil and the cellar walls, twinkling (the earth between the fields and the cellar is never
  // still), and drips gathering on the ceiling
  FLECKS = [];
  for (let x = 10; x < L.WIDTH; x += 14 + r() * 22) {
    FLECKS.push({ x, y: L.FY + 22 + r() * (C.top - L.FY - 30), ph: r() * 7 });
    if (x > C.x0 + 20 && x < C.x1 - 20) for (let k = 0; k < 2; k++) FLECKS.push({ x: x + r() * 12, y: C.top + 40 + r() * (L.GY - C.top - 80), ph: r() * 7 });
  }
  DRIPS = [];
  for (let x = C.x0 + 120; x < C.x1 - 80; x += 150 + r() * 120) if (!L.HOLES.some(([a, b]) => x > a - 30 && x < b + 30)) DRIPS.push({ x, ph: r() * 6, per: 2.6 + r() * 2 });
  // the cellar's props holding up its ceiling (clear of the ladders, the shelves and the rocks)
  PROPS = [];
  for (let x = C.x0 + 260; x < C.x1 - 160; x += 520) {
    const clear = (px) => !L.HOLES.some(([a, b]) => Math.abs(px - (a + b) / 2) < 80) && !L.SHELVES.some(([a, b]) => px > a - 20 && px < b + 20) && !L.ROCKS.some(([rx]) => Math.abs(rx - px) < 60);
    const px = [x, x + 60, x - 60, x + 120].find(clear);
    if (px != null) PROPS.push(px);
  }
}
const isClover = (map) => map?.look?.painted === 'cloverhills';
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
// the cellar ceiling's line (a soft wobble), and the floor under a point
const ceilY = (x) => L.CELLAR.top + Math.sin(x * 0.011) * 7 + Math.sin(x * 0.037 + 1) * 3;
// the ground line (the map's terrain) under x
function groundAt(x) {
  const t = L.TERRAIN;
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][0] === t[i][0] ? t[i][1] : t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0] || 1);
  return t[t.length - 1][1];
}
const MAPH = (map) => (map.height ?? L.GY + 80) + 140;
const CELLAR_WALL = ['#9a7a64', '#7e6050', '#664c42', '#523c36', '#3e2e2c'];

// ---------- the earth, the fields on top of it, the cellar cut away under them ----------
function earthPiece(x0, x1, bottom) {
  const C = L.CELLAR;
  const key = `ch:earth:${x0}:${x1}:${sig([L.FIELDS, L.HOLES, C, L.SPRING, L.FLOOR_BITS.filter(([bx]) => bx > x0 - 40 && bx < x1 + 40), PROPS])}`;
  return piece(key, [x0 - 6, L.FY - 34, x1 + 6, bottom + 2], (P) => {
    const r = rng(x0 + 13);
    const FY = L.FY;
    const GY = L.GY;
    // the earth from the fields down to the bottom
    const land = poly([[x0 - 5, FY], [x1 + 5, FY], [x1 + 5, bottom], [x0 - 5, bottom]]);
    P.add(land, lin(0, FY, 0, bottom, [[0, SOIL[1]], [0.25, SOIL[2]], [1, SOIL[3]]]), false);
    // soft strata in the soil, a few small pebbles
    for (let i = 0; i < 4; i++) {
      const pts = [];
      for (let x = x0 - 40; x <= x1 + 40; x += 40) pts.push([x, FY + 26 + i * 18 + Math.sin(x / 90 + i * 1.7) * 4]);
      P.band(land, pts, 5 - i, rgba(i % 2 ? SOIL[3] : SOIL[0], 0.18));
    }
    for (let i = 0; i < (x1 - x0) / 140; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = FY + 30 + r() * (C.top - FY - 46);
      P.detail(ell(x, y, 2.6, 1.8, r() - 0.5), rgba(SOIL[3], 0.35));
      P.detail(ell(x - 0.6, y - 0.7, 1.2, 0.6), rgba('#ffffff', 0.3));
    }
    // the cellar hollow: its back wall of packed earth, darker toward its floor, its ceiling soft and rooty
    const a = Math.max(x0 - 30, C.x0);
    const b = Math.min(x1 + 30, C.x1);
    if (b > a) {
      const top = [];
      for (let x = a; x <= b; x += 10) top.push([x, ceilY(x) + (x - C.x0 < 60 ? (60 - (x - C.x0)) * 1.6 : 0) + (C.x1 - x < 60 ? (60 - (C.x1 - x)) * 1.6 : 0)]);
      const hollow = poly([...top, [b, GY + 2], [a, GY + 2]]);
      P.add(hollow, lin(0, C.top, 0, GY, [[0, CELLAR_WALL[3]], [0.4, CELLAR_WALL[2]], [1, CELLAR_WALL[1]]]), true, { lw: 1.6, lc: CELLAR_WALL[4] });
      // the wall's texture: soft bands of earth, embedded stones, fine roots
      for (let i = 0; i < 3; i++) P.band(hollow, top.map(([x, y]) => [x, y + 30 + i * 46 + Math.sin(x / 60 + i) * 6]), 6, rgba(CELLAR_WALL[0], 0.16));
      for (let i = 0; i < (b - a) / 120; i++) {
        const x = a + r() * (b - a);
        const y = ceilY(x) + 30 + r() * (GY - ceilY(x) - 70);
        P.detail(ell(x, y, 5 + r() * 4, 3 + r() * 2, r() - 0.5), rgba(CELLAR_WALL[0], 0.3), { clip: hollow });
        P.detail(ell(x - 1, y - 1.6, 2.6, 0.9), rgba('#ffffff', 0.1), { clip: hollow });
      }
      for (let i = 0; i < (b - a) / 30; i++) {
        const x = a + r() * (b - a);
        const y = ceilY(x) + 4;
        P.stroke(cr([[x, y], [x + (r() - 0.5) * 16, y + 16 + r() * 20], [x + (r() - 0.5) * 24, y + 30 + r() * 40]], false, 4), rgba(BARK[2], 0.55), 1 + r(), { clip: hollow });
      }
      // a few jars and turnips stored in niches dug in the wall
      for (let x = a + 140; x < b - 100; x += 380 + r() * 200) {
        if (L.HOLES.some(([h0, h1]) => x > h0 - 60 && x < h1 + 60) || L.SHELVES.some(([s0, s1]) => x > s0 - 40 && x < s1 + 40)) continue;
        const ny = GY - 120 - r() * 30;
        const niche = poly(cr([[x - 26, ny + 22], [x - 24, ny - 8], [x, ny - 18], [x + 24, ny - 8], [x + 26, ny + 22]], true, 4));
        P.add(niche, CELLAR_WALL[4], true, { lw: 1.4 });
        for (const [dx, c] of [[-12, '#ffe0a0'], [0, '#ffc8d8'], [12, '#d8f0c8']]) {
          P.add(poly(cr([[x + dx - 5, ny + 22], [x + dx - 5, ny + 8], [x + dx + 5, ny + 8], [x + dx + 5, ny + 22]], true, 3)), lin(x + dx - 5, 0, x + dx + 5, 0, [[0, mixHex(c, '#ffffff', 0.4)], [1, c]]), true, { lw: 0.9 });
          P.add(rect(x + dx - 5.5, ny + 6, 11, 3), '#c8a070', true, { lw: 0.7 });
        }
      }
      // the cellar's props: a post from the floor to a beam under the ceiling
      for (const px of PROPS) {
        if (px < a - 40 || px > b + 40) continue;
        const cy = ceilY(px) + 6;
        P.add(rect(px - 6, cy, 12, GY - cy), lin(px - 6, 0, px + 6, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.4 });
        P.add(rect(px - 46, cy - 4, 92, 10), lin(0, cy - 4, 0, cy + 6, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.4 });
        for (const s of [-1, 1]) P.add(poly([[px + s * 6, cy + 30], [px + s * 6, cy + 24], [px + s * 30, cy + 6], [px + s * 36, cy + 6]]), BARK[2], true, { lw: 1 });
      }
      // the cellar floor: packed earth, straw, stones
      // (its top follows the map's ground line: the spring's basin is sunk into it)
      const fa = a;
      const top2 = [[a, groundAt(a)], ...L.TERRAIN.filter(([x]) => x > a && x < b), [b, groundAt(b)]];
      const floor = poly([...top2, [b, bottom], [a, bottom]]);
      P.add(floor, lin(0, GY, 0, bottom, [[0, '#b89272'], [0.3, '#a07c60'], [1, SOIL[4]]]), true, { lw: 1.4, lc: '#6a4a3e' });
      P.band(floor, top2.map(([x, y]) => [x, y + 2]), 3, rgba('#e0c098', 0.6));
      for (let x = fa + 6; x < b; x += 14 + r() * 14) P.stroke([[x, GY + 1], [x + 6 + r() * 6, GY + 2 + r() * 2]], rgba(HAY[2], 0.55), 1);
      for (const [bx, kind, foot] of L.FLOOR_BITS) {
        if (foot !== GY || bx < a || bx > b) continue;
        if (kind === 'puddle') P.detail(ell(bx, GY + 6, 22, 3.4), rgba('#a8d8e8', 0.65));
        else for (let k = 0; k < 3; k++) P.detail(ell(bx - 8 + k * 8, GY + 6 + (k % 2) * 2, 3.6, 2), rgba(STONE.sh, 0.7));
      }
    }
    // the shafts down from the trapdoors (dark earth with the ladder's light at its foot)
    for (const [h0, h1, sides] of L.HOLES) {
      if (h1 < x0 - 30 || h0 > x1 + 30) continue;
      // (reaching a little under the field's lip on each side whose trapdoor frame holds a ladder)
      const w0 = sides.includes(-1);
      const e1 = sides.includes(1);
      const a0 = w0 ? h0 - 18 : h0;
      const a1 = e1 ? h1 + 18 : h1;
      P.add(poly([[a0, FY + (w0 ? 10 : 0)], [h0, FY], [h1, FY], [a1, FY + (e1 ? 10 : 0)], [a1, ceilY(a1) + 10], [a0, ceilY(a0) + 10]]), lin(0, FY, 0, ceilY(h0), [[0, '#4a362e'], [1, CELLAR_WALL[3]]]), true, { lw: 1.6 });
    }
    // the fields' top: a band of topsoil, the scalloped grass lip, clover and flowers, the floor's marks
    for (const [f0, f1] of L.FIELDS) {
      const s0 = Math.max(f0, x0 - 30);
      const s1 = Math.min(f1, x1 + 30);
      if (s1 <= s0) continue;
      const crust = poly([[s0, FY - 2], [s1, FY - 2], [s1, FY + 16], [s0, FY + 16]]);
      P.add(crust, lin(0, FY, 0, FY + 16, [[0, GRASS[2]], [1, SOIL[1]]]), false);
      const lip = [[s0, FY + 8]];
      for (let x = s0; x <= s1; x += 9) lip.push([x, FY - 4 - ((x / 9) % 2) * 1.6], [x + 4.5, FY + 4]);
      lip.push([s1, FY + 8]);
      P.add(poly(lip), lin(0, FY - 6, 0, FY + 6, [[0, GRASS[1]], [1, GRASS[2]]]), true, { lw: 1.1, lc: GRASS[3] });
      for (let x = s0 + 12; x < s1 - 8; x += 22 + r() * 30) {
        if (r() < 0.25) flower(P, x, FY - 3, 2.2, r() < 0.5 ? '#ffffff' : PETAL[1]);
      }
      for (const [bx, kind, foot] of L.FLOOR_BITS) {
        if (foot !== FY || bx < s0 || bx > s1) continue;
        if (kind === 'path') for (let k = 0; k < 5; k++) P.detail(ell(bx - 24 + k * 12, FY + 5, 5, 1.6), rgba('#e8cca4', 0.9));
        else if (kind === 'stone') for (let k = 0; k < 2; k++) P.detail(ell(bx - 5 + k * 10, FY + 6 + k * 2, 3.6, 2), rgba(STONE.sh, 0.6));
        else if (kind === 'clover') for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { const a2 = -Math.PI / 2 + (j - 1) * 1.3; P.add(ell(bx - 12 + k * 12 + Math.cos(a2) * 2.4, FY - 4 + Math.sin(a2) * 2.4, 2.4, 2, a2), GRASS[1], true, { lw: 0.5, lc: GRASS[3] }); }
      }
    }
  }, { out: '#6a4a3e', lw: 1.4 });
}
// The cellar spring: its stone lip and the pool's bank (the water itself is drawn live).
function springPiece() {
  const S = L.SPRING;
  const lip = L.LIP;
  return piece(`ch:spring:${sig([S, lip])}`, [S.x1 - 10, S.water - 40, S.x2 + 60, S.bed + 10], (P) => {
    if (lip) {
      for (let x = lip.x; x < lip.x + lip.w; x += 18) P.add(poly(cr([[x, lip.y + 10], [x + 1, lip.y + 1], [x + 9, lip.y - 1], [x + 17, lip.y + 1], [x + 18, lip.y + 10]], true, 3)), lin(0, lip.y, 0, lip.y + 10, [[0, STONE.lt], [1, STONE.sh]]), true, { lw: 1.2 });
    }
    for (let i = 0; i < 5; i++) P.add(ell(S.x2 + 10 + i * 9, L.GY - 2, 5, 3), GRASS[i % 2 ? 3 : 2], true, { lw: 0.8, lc: GRASS[4] });
  }, { out: '#6a4a3e', lw: 1.3 });
}
function drawSpring(ctx, time) {
  const S = L.SPRING;
  // the water fills the basin down to the ground line under it, deeper blue toward the bed
  const g = ctx.createLinearGradient(0, S.water, 0, S.bed);
  g.addColorStop(0, rgba('#a8e0f0', 0.85));
  g.addColorStop(1, rgba('#5aa8c8', 0.85));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(S.x1, S.water + 2);
  for (let x = S.x1; x <= S.x2; x += 6) ctx.lineTo(x, S.water + Math.sin(x * 0.1 + time * 1.6) * 0.8);
  for (let x = S.x2; x >= S.x1; x -= 6) ctx.lineTo(x, Math.max(S.water, groundAt(x)));
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const x = S.x1 + 20 + ((i * 47 + time * 8) % (S.x2 - S.x1 - 30));
    ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.3 * Math.sin(time * 2 + i)})`;
    ctx.fillRect(x, S.water - 0.5, 8, 1.2);
  }
  // a drip from the ceiling over it now and then, and its rings
  const dx = S.x1 + (S.x2 - S.x1) * 0.55;
  const u = (time % 3.2) / 3.2;
  const top = ceilY(dx) + 8;
  if (u < 0.55) {
    const y = top + ease(u / 0.55) * (S.water - top);
    ctx.fillStyle = rgba('#cfeeff', 0.9);
    ctx.beginPath();
    ctx.ellipse(dx, y, 1.6, 2.6, 0, 0, TAU);
    ctx.fill();
  } else {
    const k = (u - 0.55) / 0.45;
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(dx, S.water, 4 + k * 22, 1 + k * 2.4, 0, 0, TAU);
    ctx.stroke();
  }
}

// ---------- the hill: its terraces, each bank standing on the floor below it ----------
function hillPiece() {
  const T = L.TERRACES.slice().sort((a, b) => b[2] - a[2]);
  if (!T.length) return null;
  const x0 = Math.min(...T.map((t) => t[0])) - 80;
  const x1 = Math.max(...T.map((t) => t[1])) + 80;
  return piece(`ch:hill:${sig([T, L.FY])}`, [x0, Math.min(...T.map((t) => t[2])) - 30, x1, L.FY + 10], (P) => {
    const r = rng(T.length * 17);
    T.forEach(([a, b, y], i) => {
      const below = i === 0 ? L.FY : T[i - 1][2];
      const sl = Math.min(56, (below - y) * 0.7);
      // the bank: one soft green slope, lit along its top, shaded where it tucks under the lip and darker at its foot
      const bank = poly(cr([[a - sl, below + 2], [a - sl * 0.55, lerp(y, below, 0.5)], [a, y], [b, y], [b + sl * 0.55, lerp(y, below, 0.5)], [b + sl, below + 2]], true, 4));
      P.add(bank, lin(0, y, 0, below, [[0, GRASS[1]], [0.45, mixHex(GRASS[1], GRASS[2], 0.6)], [1, GRASS[2]]]), true, { lw: 1.4, lc: GRASS[3] });
      P.band(bank, [[a - sl, y + 7], [b + sl, y + 7]], 6, rgba(GRASS[3], 0.28));
      P.band(bank, [[a - sl, below - 2], [b + sl, below - 2]], 7, rgba(GRASS[3], 0.3));
      // fine blades of grass brushed down the slope (strokes, no outlines)
      for (let x = a - sl * 0.4; x < b + sl * 0.4; x += 7 + r() * 9) {
        const yy = lerp(y + 10, below - 6, r());
        P.stroke([[x, yy], [x + 1.4, yy - 4 - r() * 3]], rgba(r() < 0.5 ? GRASS[0] : GRASS[3], 0.5), 1, { clip: bank });
      }
      // a tilled bed along its face: soft furrows, its crops in little clusters with room between
      const bedY = lerp(y, below, 0.58);
      // (its ends follow the bank's slopes, just inside them: closed round as one curve they overshot into thin points
      // sticking out past the bank)
      const mid = lerp(y, below, 0.5);
      const edge = (yy, sd) => {
        const [ax, ay, bx, by] = yy < mid ? [sd < 0 ? a : b, y, sd < 0 ? a - sl * 0.55 : b + sl * 0.55, mid] : [sd < 0 ? a - sl * 0.55 : b + sl * 0.55, mid, sd < 0 ? a - sl : b + sl, below + 2];
        return lerp(ax, bx, (yy - ay) / (by - ay)) - sd * 6;
      };
      const bed = poly([[edge(bedY - 7, -1), bedY - 7], [edge(bedY - 7, 1), bedY - 7], [edge(bedY + 7, 1), bedY + 7], [edge(bedY + 7, -1), bedY + 7]]);
      P.add(bed, lin(0, bedY - 7, 0, bedY + 7, [[0, SOIL[1]], [1, mixHex(SOIL[1], SOIL[2], 0.6)]]), true, { lw: 1, lc: SOIL[3] });
      P.band(bed, [[a, bedY - 2], [b, bedY - 2]], 1.4, rgba(SOIL[0], 0.6));
      P.band(bed, [[a, bedY + 3], [b, bedY + 3]], 1.4, rgba(SOIL[3], 0.25));
      for (let x = a + 30; x < b - 30; x += 70 + r() * 50) {
        const pumpkins = r() < 0.4;
        const n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          const cx = x + k * 15 + (r() - 0.5) * 3;
          if (cx > b - 20) break;
          if (pumpkins) pumpkin(P, cx, bedY + 2, 0.9 + r() * 0.25);
          else cabbage(P, cx, bedY + 2, 0.9 + r() * 0.2);
        }
      }
      // its grass lip, a few flowers on it
      const lip = [[a - 4, y + 8]];
      for (let x = a - 4; x <= b + 4; x += 9) lip.push([x, y - 4 - ((x / 9) % 2) * 1.6], [x + 4.5, y + 4]);
      lip.push([b + 4, y + 8]);
      P.add(poly(lip), lin(0, y - 6, 0, y + 6, [[0, GRASS[1]], [1, GRASS[2]]]), true, { lw: 1.1, lc: GRASS[3] });
      for (let x = a + 30; x < b - 10; x += 70 + r() * 60) flower(P, x, y - 3, 2.2, r() < 0.5 ? '#ffffff' : '#fff2a0');
    });
  }, { out: GRASS[4], lw: 1.4 });
}
// A cabbage: layered leaves round a pale heart, the outer leaves curling open, a vein down each.
function cabbage(P, x, y, s = 1) {
  for (const [dx, dy, rx, ry, a, c] of [[-4.6, -2, 5, 3.6, -0.5, GRASS[3]], [4.6, -2, 5, 3.6, 0.5, GRASS[3]], [0, -3.4, 5.4, 4.2, 0, GRASS[2]]]) {
    P.add(ell(x + dx * s, y + dy * s, rx * s, ry * s, a), lin(0, y - 6 * s, 0, y, [[0, mixHex(c, '#ffffff', 0.25)], [1, c]]), true, { lw: 0.7, lc: GRASS[4] });
  }
  P.add(ell(x, y - 4.6 * s, 3.2 * s, 2.8 * s), lin(0, y - 7 * s, 0, y - 2 * s, [[0, '#f4ffe0'], [1, GRASS[1]]]), true, { lw: 0.6, lc: GRASS[3] });
  for (const d of [-1, 1]) P.stroke([[x + d * 1.4 * s, y - 2.6 * s], [x + d * 6 * s, y - 2 * s]], rgba(GRASS[0], 0.7), 0.6);
}
// A little pumpkin: three ribbed lobes, a curly stem, a leaf.
function pumpkin(P, x, y, s = 1) {
  const PUMP = ['#ffd8a0', '#ffb860', '#f0903a', '#c86a2a'];
  for (const [dx, rx, c] of [[-3.2, 3.6, PUMP[2]], [3.2, 3.6, PUMP[2]], [0, 4, PUMP[1]]]) P.add(ell(x + dx * s, y - 3.6 * s, rx * s, 3.8 * s), lin(0, y - 7.4 * s, 0, y, [[0, PUMP[0]], [0.4, c], [1, PUMP[3]]]), true, { lw: 0.7, lc: PUMP[3] });
  P.detail(ell(x - 1.2 * s, y - 5.4 * s, 1.4 * s, 0.8 * s), rgba('#ffffff', 0.55));
  P.stroke(cr([[x, y - 7 * s], [x + 0.6 * s, y - 9.4 * s], [x + 2.4 * s, y - 10 * s]], false, 3), GRASS[4], 1.2);
  P.add(ell(x + 3.6 * s, y - 8.6 * s, 2.4 * s, 1.2 * s, -0.4), GRASS[2], true, { lw: 0.5, lc: GRASS[4] });
}

// ---------- the oak's crown (green, breathing) ----------
const OAK_PAL = LEAF;
const crownAtOf = (o) => 120 * o.s;

// ---------- the sleepers' animals: live puppets (render/farmrigs.js), asleep ----------
const SLEEP_ANIMALS = new Map();
function sleeper(key, kind, seed) {
  if (!SLEEP_ANIMALS.has(key)) SLEEP_ANIMALS.set(key, { kind, x: 0, dir: 1, state: 'sleep', walked: 0, seed });
  return SLEEP_ANIMALS.get(key);
}
function drawAnimal(ctx, an, x, y, time, s = 1, dir = 1) {
  an.dir = dir;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  drawFarmAnimal(ctx, an, 0, 0, time);
  ctx.restore();
}
// Where the rooster sleeps: on the vane's arrow, over the barn's ridge.
const roosterAt = () => {
  const [, vy] = barnVane(L.BARN.w);
  return [L.BARN.x - 4, L.BARN.foot + vy + 2];
};

// How near you are to each doorway (0 far .. 1 at it), eased: the gates wake slowly and doze again.
function nearness(map, cam, width, time) {
  const st = (map.chDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.chYou ?? { x: cam.x + width / 2, y: L.FY };
  for (const d of L.DOORS) {
    const want = Math.abs(you.x - d.x) < 110 && Math.abs(you.y - d.y) < 90 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}

// ---------- Behind the walkers ----------
export function drawCloverGround(ctx, map, cam, width, time) {
  if (!isClover(map)) return;
  use(map);
  const near = nearness(map, cam, width, time);
  const bottom = MAPH(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the earth, the fields and the cellar
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, earthPiece(x0, x1, bottom));
  if (L.SPRING && vis(cam, width, L.SPRING.x1, L.SPRING.x2 + 60)) {
    drawSpring(ctx, time);
    both(ctx, springPiece());
  }
  // the roots dangling from the cellar ceiling, swaying
  ctx.lineCap = 'round';
  for (const rt of ROOTS) {
    if (!vis(cam, width, rt.x - 10, rt.x + 10)) continue;
    const y0 = ceilY(rt.x) + 4;
    const sw = Math.sin(time * 0.9 + rt.ph) * 6;
    ctx.strokeStyle = rgba(BARK[1], 0.75);
    ctx.lineWidth = rt.thick;
    ctx.beginPath();
    ctx.moveTo(rt.x, y0);
    ctx.quadraticCurveTo(rt.x + sw * 0.3, y0 + rt.len * 0.5, rt.x + sw, y0 + rt.len);
    ctx.stroke();
  }
  // the mica flecks twinkling, the drips gathering and falling
  for (const f of FLECKS) {
    if (!vis(cam, width, f.x - 4, f.x + 4)) continue;
    const u = ((time * 0.45 + f.ph) % 2.2) / 0.6;
    if (u > 1) continue;
    const a = Math.sin(u * Math.PI);
    ctx.fillStyle = `rgba(255,250,230,${0.95 * a})`;
    ctx.fillRect(f.x - 0.6, f.y - 2.4 * a, 1.2, 4.8 * a);
    ctx.fillRect(f.x - 2.4 * a, f.y - 0.6, 4.8 * a, 1.2);
  }
  for (const d of DRIPS) {
    if (!vis(cam, width, d.x - 6, d.x + 6)) continue;
    const top = ceilY(d.x) + 6;
    const u = ((time + d.ph) % d.per) / d.per;
    ctx.fillStyle = rgba('#cfeeff', 0.85);
    if (u < 0.6) {
      ctx.beginPath();
      ctx.ellipse(d.x, top + u * 3, 1.2 + u * 1.2, 1.6 + u * 1.6, 0, 0, TAU);
      ctx.fill();
    } else {
      const k = (u - 0.6) / 0.4;
      const y = top + 4 + k * k * (L.GY - top - 4);
      if (k < 0.95) {
        ctx.beginPath();
        ctx.ellipse(d.x, y, 1.4, 2.6, 0, 0, TAU);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(207,238,255,0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(d.x, L.GY - 1, 6, 1.4, 0, 0, TAU);
        ctx.stroke();
      }
    }
  }
  // the cellar shelves: planks on brackets, turnips and jars stored on them
  for (const [s0, s1, sy] of L.SHELVES) if (vis(cam, width, s0, s1)) both(ctx, shelfPiece(s0, s1, sy));
  // the lanterns on their chains, swaying a hair
  for (const [i, ln] of L.LANTERNS.entries()) {
    if (!vis(cam, width, ln.x - 30, ln.x + 30)) continue;
    const top = ceilY(ln.x) + 4;
    const sw = Math.sin(time * 1.1 + i * 1.7) * 0.05;
    ctx.save();
    ctx.translate(ln.x, top);
    ctx.rotate(sw);
    ctx.strokeStyle = '#625878';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, ln.y - top);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(0, ln.y - top);
    both(ctx, lanternPiece());
    ctx.restore();
  }
  // the trapdoors and their ladders down
  for (const [h0, h1, sides] of L.HOLES) if (vis(cam, width, h0 - 40, h1 + 40)) for (const side of sides) {
    // (a frame and an open lid on each ladder's side: mirrored for an east one; two make a double hatch)
    ctx.save();
    ctx.translate(side < 0 ? h0 : h1, L.FY);
    if (side > 0) ctx.scale(-1, 1);
    // (cut at the floor's line: the frame is a plank rim flush with the floor round the hole, never a box stuck onto the
    // earth beside it: the tips check, 2026-12-07, after the player's "not merged ... look for other not merged")
    const trap = trapdoorPiece(sides.length > 1 ? 0 : h1 - h0);
    drawPieceRows(ctx, trap, 'line', 0, -1e5, 1);
    drawPieceRows(ctx, trap, 'fill', 0, -1e5, 1);
    ctx.restore();
  }
  // the hill and its terraces
  const hill = hillPiece();
  if (hill) both(ctx, hill);
  // the barn on the hilltop: the barn, its doors (they rattle now and then: MacGoblin pacing inside), the rooster asleep
  // on the vane in his nightcap
  if (L.BARN && vis(cam, width, L.BARN.x - L.BARN.w, L.BARN.x + L.BARN.w)) {
    const B = L.BARN;
    const loft = L.LOFT ? [L.LOFT[0] - B.x, L.LOFT[1] - B.x, L.LOFT[2] - B.foot] : null;
    at(ctx, barnPiece(B.w, loft), B.x, B.foot);
    const rattle = (time % 9.5) < 0.6 ? Math.sin(time * 60) * 1.2 * (1 - (time % 9.5) / 0.6) : 0;
    at(ctx, barnDoorsPiece(B.w), B.x + rattle, B.foot);
    const [rx, ry] = roosterAt();
    drawAnimal(ctx, sleeper('rooster', 'rooster', 3), rx, ry, time, 1.3, 1);
  }
  // the ladders: down the trapdoors, and the one leaning on the barn's front up to the hayloft
  for (const [x, top, bottom2] of L.LADDERS) if (vis(cam, width, x - 20, x + 20)) at(ctx, ladderPiece(top, bottom2), x, top);
  // the old oak (its crown breathing), its woodpile
  for (const o of L.OAKS) {
    if (!vis(cam, width, o.x - 160, o.x + 160)) continue;
    const ca = crownAtOf(o);
    // (the trunk first, its forked top tucked up under the crown: drawn over it, the forks stood out like stuck-on prongs)
    at(ctx, oakTrunkPiece(o.s, ca), o.x, o.foot);
    ctx.save();
    ctx.translate(o.x, o.foot - ca);
    const u = time * 0.5 + o.x * 0.01;
    ctx.transform(1 + 0.01 * Math.sin(u), 0, 0.012 * Math.sin(u * 0.7 + 1), 1 + 0.012 * Math.sin(u + 0.6), 0, 0);
    both(ctx, blossomCrownPiece(`chOak${o.x}`, o.s * 1.1, o.seed, OAK_PAL));
    ctx.restore();
  }
  for (const [x, y] of L.WOODPILES) if (vis(cam, width, x - 40, x + 40)) at(ctx, woodpilePiece(), x, y + 1);
  // the fences, the haystack, the beehives, the scarecrow (his head nodding off)
  for (const f of L.FENCES) if (vis(cam, width, f.x0, f.x1)) at(ctx, fencePiece(f.x0, f.x1), f.x0, f.foot);
  for (const h of L.HAYSTACKS) if (vis(cam, width, h.x - 60, h.x + 60)) at(ctx, haystackPiece(), h.x, h.foot + 1);
  for (const h of L.HIVES) if (vis(cam, width, h.x - 60, h.x + 60)) at(ctx, beehivesPiece(), h.x, h.foot + 1);
  for (const [i, sc] of L.SCARECROWS.entries()) {
    if (!vis(cam, width, sc.x - 60, sc.x + 60)) continue;
    at(ctx, scarecrowPiece(), sc.x, sc.foot + 1, 0, 0.82);
    // his head lolls forward, catches itself, lolls again
    const nod = Math.sin(time * 0.7 + i) * 0.08 + Math.max(0, Math.sin(time * 0.35 + i)) ** 6 * 0.22;
    at(ctx, scarecrowHeadPiece(), sc.x, sc.foot - 92 * 0.82, nod, 0.82);
  }
  // the farm lamp
  for (const lp of L.LAMPS) if (vis(cam, width, lp.x - 20, lp.x + 30)) {
    at(ctx, lampPostPiece(), lp.x, lp.foot + 1);
    at(ctx, lanternPiece(), lp.x + 12, lp.foot - 76, Math.sin(time * 1.3 + lp.x) * 0.06);
  }
  // each gathering spot's place: the strawberries, the clover, the moonbell, the flax
  for (const [x, y] of L.BERRIES) if (vis(cam, width, x - 30, x + 30)) at(ctx, berriesPiece(), x, y + 1);
  for (const [x, y] of L.CLOVERS) if (vis(cam, width, x - 30, x + 30)) at(ctx, cloverPatchPiece(), x, y + 1);
  for (const [x, y] of L.MOONHERBS) if (vis(cam, width, x - 20, x + 20)) at(ctx, moonbellPiece(), x, y + 1, Math.sin(time * 0.9 + x) * 0.05);
  for (const [x, y] of L.FLAX) if (vis(cam, width, x - 30, x + 30)) at(ctx, flaxPiece(), x, y + 1, Math.sin(time * 1.1 + x) * 0.04);
  // the sleeping animals in the pen: the cow, the hens in a heap
  for (const [i, c] of L.COWS.entries()) if (vis(cam, width, c.x - 60, c.x + 60)) drawAnimal(ctx, sleeper(`cow${i}`, 'cow', 11 + i), c.x, c.foot + 1, time, 1.5, c.face);
  for (const [i, hn] of L.HENS.entries()) {
    if (!vis(cam, width, hn.x - 50, hn.x + 50)) continue;
    for (const [k, dx, dy, dir] of [[0, -14, 0, 1], [1, 14, 0, -1], [2, 0, -9, 1]]) drawAnimal(ctx, sleeper(`hen${i}:${k}`, 'hen', 5 + k), hn.x + dx, hn.foot + 1 + dy, time + k * 0.7, 1.2, dir);
  }
  // the doorways: the views first, the gates frame them; the farm gate's leaf swings open as you come
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 90, d.x + 90)) continue;
    const shift = Math.max(-14, Math.min(14, (d.x - (cam.x + width / 2)) * 0.05));
    ctx.save();
    ctx.clip(openingPath(d));
    ctx.translate(d.x + shift, d.y);
    both(ctx, peekPiece(d.peek));
    ctx.restore();
    at(ctx, gatePiece(d), d.x, d.y);
    if (d.kind === 'farmgate') {
      const k = ease(near[d.id] ?? 0);
      ctx.save();
      ctx.translate(d.x + 26, d.y);
      ctx.scale(Math.cos(0.3 + k * 1.1), 1);
      both(ctx, gateLeafPiece());
      ctx.restore();
    }
  }
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}
function shelfPiece(s0, s1, sy) {
  return piece(`ch:shelf:${s0}:${s1}:${sy}`, [s0 - 10, sy - 30, s1 + 10, L.GY + 2], (P) => {
    const r = rng(s0);
    P.add(rect(s0, sy, s1 - s0, 8), lin(0, sy, 0, sy + 8, [[0, BARK[0]], [1, BARK[2]]]), true, { lw: 1.4 });
    for (const x of [s0 + 14, s1 - 14]) P.add(rect(x - 5, sy + 8, 10, L.GY - sy - 8), lin(x - 5, 0, x + 5, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.2 });
    for (let x = s0 + 30; x < s1 - 24; x += 22 + r() * 16) {
      if (r() < 0.55) {
        P.add(ell(x, sy - 6, 7, 6), lin(0, sy - 12, 0, sy, [[0, '#fff2f6'], [0.6, '#f0c0e0'], [1, '#c888c0']]), true, { lw: 1 });
        for (const a of [-0.4, 0, 0.4]) P.add(ell(x + Math.sin(a) * 5, sy - 15, 1.8, 4, a), GRASS[2], true, { lw: 0.6, lc: GRASS[4] });
      } else {
        P.add(poly(cr([[x - 5, sy], [x - 5, sy - 12], [x + 5, sy - 12], [x + 5, sy]], true, 3)), lin(x - 5, 0, x + 5, 0, [[0, '#fff0c0'], [1, '#f0b860']]), true, { lw: 0.9 });
        P.add(rect(x - 5.5, sy - 15, 11, 3), '#e8a0b8', true, { lw: 0.7 });
      }
    }
  }, { out: '#6a4a3e', lw: 1.3 });
}
// Grass tufts that part for whoever passes (you, or a monster on the same floor), and spring back.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.chYou ? [map.chYou] : []), ...(map.chMobs ?? [])];
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 1.4 + t.x * 0.05) * 0.08;
    for (const m of movers) {
      if (Math.abs(m.y - t.y) > 6) continue;
      const d = t.x - m.x;
      if (Math.abs(d) < 26) lean += Math.sign(d || 1) * (1 - Math.abs(d) / 26) * 0.7;
    }
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(lean);
    ctx.strokeStyle = rgba(GRASS[t.c + 1], 0.55);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(-4, -t.h * 0.6, -6, -t.h);
    ctx.moveTo(0, 0);
    ctx.lineTo(0.5, -t.h * 1.15);
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(4, -t.h * 0.6, 6, -t.h * 0.9);
    ctx.stroke();
    ctx.strokeStyle = GRASS[t.c];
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
export function drawCloverStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isClover(map)) return false;
  use(map);
  map.chYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.FY } : null;
  map.chMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}

// ---------- the far view ----------
export function drawCloverBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isClover(map)) return;
  use(map);
  drawFarBack(ctx, cam, width, height, time, map, L);
}

// ---------- over it all ----------
export function drawCloverLife(ctx, map, cam, width, height, time) {
  if (!isClover(map)) return;
  use(map);
  const night = map.night ?? 0;
  const near = nearness(map, cam, width, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the sleepers' Zs rising, each at its own slow pace
  const zzz = (x, y, ph, s = 1) => {
    for (let k = 0; k < 3; k++) {
      const u = ((time * 0.32 + ph + k / 3) % 1);
      ctx.save();
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85;
      ctx.fillStyle = '#7a6ab8';
      ctx.font = `italic 700 ${(10 + u * 6) * s}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('z', x + u * 14 * s + Math.sin(u * 6 + ph) * 3, y - u * 30 * s);
      ctx.restore();
    }
  };
  if (L.BARN) {
    const [rx, ry] = roosterAt();
    if (vis(cam, width, rx - 40, rx + 40)) zzz(rx + 12, ry - 28, 0.1, 1.1);
    // MacGoblin's pacing: a puff of dust from under the doors when they rattle
    const k = time % 9.5;
    if (k < 1.2 && vis(cam, width, L.BARN.x - 60, L.BARN.x + 60)) for (let i = 0; i < 5; i++) glow(ctx, L.BARN.x - 30 + i * 15, L.BARN.foot - 4 - k * 6, 10 + k * 8, '#e8d0b0', 0.35 * (1 - k / 1.2));
    // hay wisps drifting down from the loft door
    for (let i = 0; i < 3; i++) {
      const u = ((time * 0.12 + i / 3) % 1);
      const lx = L.BARN.x - L.BARN.w * 0.05 + Math.sin(u * 9 + i) * 14 + u * 24;
      const ly = L.BARN.foot - barnTall(L.BARN.w) - L.BARN.w * 0.2 + u * 90;
      ctx.strokeStyle = rgba(HAY[2], Math.sin(u * Math.PI) * 0.9);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 6 * Math.cos(u * 8), ly + 2 + 3 * Math.sin(u * 8));
      ctx.stroke();
    }
  }
  for (const [i, c] of L.COWS.entries()) if (vis(cam, width, c.x - 40, c.x + 60)) zzz(c.x + 30 * c.face, c.foot - 36, 0.4 + i * 0.3, 1);
  for (const [i, hn] of L.HENS.entries()) if (vis(cam, width, hn.x - 40, hn.x + 40)) {
    zzz(hn.x + 4, hn.foot - 30, 0.7 + i * 0.2, 0.7);
    // a feather drifting down off the heap now and then
    const u = ((time * 0.09 + i * 0.3) % 1);
    if (u < 0.5) {
      const fx = hn.x - 6 + Math.sin(u * 12) * 8;
      const fy = hn.foot - 40 + u * 76;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(Math.sin(u * 12) * 0.8);
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 1.6, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  for (const [i, sc] of L.SCARECROWS.entries()) if (vis(cam, width, sc.x - 40, sc.x + 40)) zzz(sc.x + 14, sc.foot - 100, 0.2 + i * 0.4, 0.9);
  // wisps of hay lifting off the haystack and settling
  for (const h of L.HAYSTACKS) if (vis(cam, width, h.x - 60, h.x + 60)) for (let i = 0; i < 4; i++) {
    const u = ((time * 0.2 + i / 4) % 1);
    const wx = h.x - 30 + i * 18 + Math.sin(u * 6 + i) * 6;
    const wy = h.foot - 60 + Math.sin(u * Math.PI) * -14 + i * 8;
    ctx.strokeStyle = rgba(HAY[1], Math.sin(u * Math.PI) * 0.8);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 5, wy + 1.4 * Math.sin(u * 7));
    ctx.stroke();
  }
  // the cellar: each lantern's warm light breathing, dust motes turning in it
  for (const [i, ln] of L.LANTERNS.entries()) {
    if (!vis(cam, width, ln.x - 120, ln.x + 120)) continue;
    const b = 0.75 + 0.25 * Math.sin(time * 3.1 + i * 2) * Math.sin(time * 1.7 + i);
    glow(ctx, ln.x, ln.y + 12, 150, '#ffd99a', 0.3 * b);
    glow(ctx, ln.x, ln.y + 12, 18, '#fff6dc', 0.7 * b);
    for (let k = 0; k < 7; k++) {
      const a = time * 0.2 + k * 0.9 + i;
      const mx = ln.x + Math.cos(a) * (30 + k * 8);
      const my = ln.y + 40 + Math.sin(a * 1.3) * (16 + k * 4);
      ctx.fillStyle = `rgba(255,240,200,${0.35 + 0.3 * Math.sin(time * 2 + k)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.2, 0, TAU);
      ctx.fill();
    }
  }
  // daylight falling down through each open trapdoor into the cellar, dust turning in the beam
  for (const [h0, h1] of L.HOLES) {
    if (!vis(cam, width, h0 - 80, h1 + 80)) continue;
    const day = 1 - night;
    const mid = (h0 + h1) / 2;
    const breathe = 0.85 + 0.15 * Math.sin(time * 0.8 + h0);
    const g = ctx.createLinearGradient(0, L.FY, 0, L.GY);
    g.addColorStop(0, rgba('#fff6d8', 0.28 * day * breathe));
    g.addColorStop(1, rgba('#fff6d8', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(h0 + 4, L.FY);
    ctx.lineTo(h1 - 4, L.FY);
    ctx.lineTo(h1 + 50, L.GY);
    ctx.lineTo(h0 - 30, L.GY);
    ctx.fill();
    for (let k = 0; k < 14; k++) {
      const u = ((time * 0.05 + k / 14) % 1);
      const my = L.FY + 20 + u * (L.GY - L.FY - 40);
      const mx = mid + Math.sin(time * 0.6 + k * 1.7) * (10 + u * 30) + u * 10;
      ctx.fillStyle = `rgba(255,246,216,${(0.4 + 0.4 * Math.sin(time * 2.4 + k)) * day})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.3, 0, TAU);
      ctx.fill();
    }
  }
  // clover fluff and hay bits drifting over the fields on the breeze (by day)
  if (night < 0.8) for (let k = 0; k < 26; k++) {
    const span = width + 120;
    const u = ((time * (0.018 + (k % 5) * 0.004) + k * 0.137) % 1);
    const fx = cam.x - 60 + ((k * 211.7 + u * span) % span);
    const fy = L.FY - 30 - ((k * 53) % 190) + Math.sin(time * 1.1 + k) * 10;
    if (fy > cam.y + 460 || fy < cam.y - 20) continue;
    ctx.save();
    ctx.globalAlpha = 0.75 * (1 - night);
    ctx.translate(fx, fy);
    ctx.rotate(time * 0.7 + k);
    if (k % 3 === 0) {
      ctx.strokeStyle = HAY[2];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0.8);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 1.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 0.6;
      for (let a = 0; a < 6; a++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // the farm lamp and the gates' light at dusk; the moonbell glows at night; a glint on the strawberries by day
  for (const lp of L.LAMPS) if (night > 0.02 && vis(cam, width, lp.x - 60, lp.x + 60)) glow(ctx, lp.x + 12, lp.foot - 64, 60, '#ffd99a', 0.35 * night);
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 80, d.x + 80)) continue;
    const k = ease(near[d.id] ?? 0);
    glow(ctx, d.x, d.y - 10, 44, d.light, 0.06 + 0.14 * k + 0.1 * night);
  }
  for (const [x, y] of L.MOONHERBS) if (vis(cam, width, x - 30, x + 30)) glow(ctx, x + 10, y - 20, 16, '#e8e0ff', 0.15 + 0.6 * night * (0.8 + 0.2 * Math.sin(time * 2)));
  for (const [x, y] of L.BERRIES) if (vis(cam, width, x - 30, x + 30)) {
    const u = ((time * 0.4 + x * 0.01) % 2.4) / 0.5;
    if (u < 1) glow(ctx, x - 6, y - 8, 5, '#ffffff', 0.9 * Math.sin(u * Math.PI));
  }
  ctx.restore();
}
// ---------- in front of everyone ----------
// The cellar seen through the near earth: the cutaway's nearest lip of soil along the cellar's top, dark (out of the
// lanterns' light), its roots hanging a little way down in front (short: they end well over any head, on the floor or
// the root shelves), sliding past a touch faster than the cellar as you walk; dust turning slowly in the lantern light.
// (The spring over whoever wades in it is the shared water's front, render/water.js.)
const pmod = (a, b) => ((a % b) + b) % b;
const NEAR = 1.3;
export function drawCloverFront(ctx, map, cam, width, height, time) {
  if (!isClover(map)) return;
  use(map);
  const C = L.CELLAR;
  if (!C) return;
  const sy = (y) => y - cam.y;
  const top = C.top;
  if (sy(top) > height + 40 || sy(C.floor) < -40) return;
  // dust in the lantern light (in the cellar's own space, slowly turning)
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const lt of L.LANTERNS ?? []) {
    if (!vis(cam, width, lt.x - 90, lt.x + 90)) continue;
    for (let k = 0; k < 5; k++) {
      const h = pmod(Math.sin(lt.x * 0.37 + k * 12.9) * 43758.5453, 1);
      const a = time * (0.12 + h * 0.08) + k * 1.3;
      const x = lt.x + Math.cos(a) * (26 + h * 44);
      const y = lt.y + 34 + Math.sin(a * 1.3 + h * 5) * (20 + h * 26);
      const tw = 0.5 + 0.5 * Math.sin(time * (1.2 + h) + k * 2);
      ctx.fillStyle = rgba('#ffe8b8', 0.35 + 0.35 * tw);
      ctx.beginPath();
      ctx.arc(x, y, 0.9 + h * 0.7, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  // the near lip of earth and its roots (sliding at NEAR across; standing at the cellar's own height)
  const nx = cam.x * NEAR;
  const x0 = -20;
  const x1 = width + 20;
  const lipY = (u) => sy(top) - 4 + Math.sin(u * 0.019) * 5 + Math.sin(u * 0.047 + 2) * 2.5;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, sy(top) - 60);
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, lipY(x + nx));
  ctx.lineTo(x1, sy(top) - 60);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, sy(top) - 60, 0, sy(top) + 6);
  g.addColorStop(0, rgba(CELLAR_WALL[4], 0));
  g.addColorStop(0.55, rgba(CELLAR_WALL[4], 0.85));
  g.addColorStop(1, rgba(CELLAR_WALL[3], 0.95));
  ctx.fillStyle = g;
  ctx.fill();
  // its soft lower edge, in its own darker colour
  ctx.strokeStyle = rgba(mixHex(CELLAR_WALL[4], '#1e1418', 0.4), 0.7);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, lipY(x + nx));
  ctx.stroke();
  // the roots: each a soft tapering curl ending in a fat round tip (never a point), a rootlet off the longer ones, a
  // drop of water glinting on a few
  const SP = 64;
  for (let i = Math.floor((nx + x0) / SP); i * SP < nx + x1; i++) {
    const h = pmod(Math.sin(i * 33.7) * 43758.5453, 1);
    if (h < 0.4) continue;
    const h2 = pmod(h * 6.11 + 0.19, 1);
    const x = i * SP + h2 * SP * 0.8 - nx;
    const y = lipY(x + nx) - 2;
    const len = 9 + h * 20;
    const bend = (h2 - 0.5) * 12 + Math.sin(time * (0.4 + h * 0.3) + h2 * 6) * 1.2;
    const w = 4 + h2 * 2;
    const tip = 2.2 + h2 * 0.8;
    const ex = x + bend;
    const ey = y + len;
    ctx.fillStyle = mixHex(CELLAR_WALL[3], BARK[3], 0.35);
    ctx.strokeStyle = rgba(CELLAR_WALL[4], 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w * 0.7, y + len * 0.45, ex - tip * 1.2 - bend * 0.2, ey - len * 0.35, ex - tip, ey);
    ctx.arc(ex, ey, tip, Math.PI, 0, true);
    ctx.bezierCurveTo(ex + tip * 1.2 - bend * 0.2, ey - len * 0.35, x + w * 0.7, y + len * 0.45, x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (len > 20) {
      const rx = x + bend * 0.35;
      const ry = y + len * 0.42;
      const dir = h2 > 0.5 ? 1 : -1;
      ctx.strokeStyle = mixHex(CELLAR_WALL[3], BARK[3], 0.35);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + dir * 6, ry + 1, rx + dir * 7, ry + 7);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
    if (h > 0.85) {
      const u = pmod(time * 0.25 + h2 * 3, 1);
      ctx.fillStyle = rgba('#cfeeff', 0.75 * Math.sin(u * Math.PI));
      ctx.beginPath();
      ctx.ellipse(ex, ey + tip + 1.6 + u * 1.5, 1.3, 1.8, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
export { L as CLOVER_LAYOUT };
