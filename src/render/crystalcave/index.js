// The Crystal Cave (remade from scratch 2026-12-07 from the player's pick "A", Lights, Please;
// docs/remakes/crystal-cave.md; data/maps.js cave, `painted: 'crystalcave'`). A tall crystal cavern. Prismaris is
// scared of the dark, so he catches the one sunbeam that falls through the crack in its roof with a great prism and
// bounces it all the way down to his door with three giant mirrors; the floors follow it, and the clear crystal
// bridges are the only floors it passes through.
//   drawCaveBack    the far view (back.js; scenery.js)
//   drawCaveGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the sky in the crack, the
//                   walls, the roof, the ledges, the bridges, the floor and the lake's basin, the ladders, the mirrors,
//                   the prism, the signs, the loungers, the clusters, the jetty, the doors
//   drawCaveStreet  (town.js drawStreet, every frame): where you and the monsters are, and the story's state
//   drawCaveLife    over it (scenery.js drawCritters, still behind the walkers): the daylight, the beam and its
//                   sparkles, the draught, drips, the clusters' glow, glints on the lake, the doors' life
//   drawCaveFront   in front of the walkers (scenery.js drawSceneFront): the lake's water round whoever is in it
// Everything still is painted once (bossart/kit.js pieces); only the light and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, rgba, mixHex, drawPiece, drawPieceRows, piece, poly, lin } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { driftOffset } from '../../world/physics.js';
import { gameHour } from '../../world/daytime.js';
import { layoutOf, floorsOf, floorBelow, groundY, ledgeDeep, LEDGE, BRIDGE, MIRROR, PRISM, SLOT } from './layout.js';
import {
  roofPiece, wallPiece, TILE, ledgePiece, bridgePiece, columnPiece, groundPiece, lakePiece, prismPiece, mirrorStandPiece,
  mirrorGlassPiece, signPiece, loungersPiece, ladderPiece, clusterPiece, jettyPiece, floePiece, roadDoorPiece,
  springsDoorPiece, crackDoorPiece, oldThronePiece, darkThronePiece, DOOR_HOOK, crackOf, prismArm, roofAt, stalactitesOf,
  ledgeStalsOf, ledgeVeinOf, groundShardsOf, ROCK, CRYS, AMETH, SUN, LAKE, GOLD, STRIP, STRIP_FROM,
} from './pieces.js';
import { drawCaveFar, airGlow } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let ENDS = [];
let CAPS = [];
let DRIPS = [];
let MOTES = [];
let DUST = [];
let GLITTER = [];
let GLINTS = [];
let LAKEGLINTS = [];
let ARM = null;
let RIMS = null;
let SHAFTS = [];
let FLAKES = [];
let SPOTS = [];
let GEMS = [];
let CAUSTICS = [];
let LAKECLIP = null;
let VIEWH = 720;
const isCave = (map) => map?.look?.painted === 'crystalcave';
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, pc, x, y, r = 0) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  both(ctx, pc);
  ctx.restore();
};
// Planted: a prop standing on a floor is cut at the floor line (`cut`, local), its body running on below it, so no
// bottom outline ever shows (the player, 2026-12-06).
const plant = (ctx, pc, x, y, r = 0, cut = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  drawPieceRows(ctx, pc, 'line', 0, -1e5, cut);
  drawPieceRows(ctx, pc, 'fill', 0, -1e5, cut);
  ctx.restore();
};
const vis = (cam, width, x0, x1) => x1 - cam.x > -80 && x0 - cam.x < width + 80;
const visY = (cam, y0, y1) => y1 - cam.y > -80 && y0 - cam.y < VIEWH + 80;
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// A mote of light: a soft round glow with a pale heart, no hard edge anywhere (never a speck of dust). Each colour's
// mote is painted once, big, and drawn from that every frame (no gradients made per mote per frame).
const MOTE_ART = new Map();
function moteArt(c) {
  let cv = MOTE_ART.get(c);
  if (cv) return cv;
  const R = 24;
  cv = document.createElement('canvas');
  cv.width = cv.height = R * 2;
  const g = cv.getContext('2d');
  glow(g, R, R, R, c, 0.5);
  glow(g, R, R, (R * 1.3) / 3, '#ffffff', 0.85);
  MOTE_ART.set(c, cv);
  return cv;
}
function mote(ctx, x, y, s, c, a) {
  if (a <= 0.01) return;
  if (typeof document === 'undefined') {
    glow(ctx, x, y, s * 3, c, 0.5 * a);
    glow(ctx, x, y, s * 1.3, '#ffffff', 0.85 * a);
    return;
  }
  const r = s * 3;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * a;
  ctx.drawImage(moteArt(c), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}
function twinkle(ctx, x, y, r, a, c = '#fffef4') {
  if (a <= 0.01 || r <= 0.2) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.fill();
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
const nightOf = (map) => Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const SEG = STRIP;
// how strong the sunbeam is now: full by day, a pale moonbeam at night, out in Chapter 10
const beamOf = (map) => (map.spDark ? 0 : 1 - nightOf(map) * 0.6);
const beamCol = (map) => mixHex(SUN[1], '#d8e4ff', nightOf(map));

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += SEG) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + SEG)]);
  // each bridge's ends: into a ledge at its own height, under a higher ledge's tip, or free (held up by a column)
  ENDS = L.BRIDGES.map((b) => {
    const endOf = (x, side) => {
      const flush = L.LEDGES.find((f) => f.y === b.y && Math.abs((side < 0 ? f.x1 : f.x0) - x) <= 2);
      if (flush) return { kind: 'ledge' };
      const over = L.LEDGES.find((f) => f.y < b.y && f.y > b.y - 160 && Math.abs((side < 0 ? f.x1 : f.x0) - x) <= 40);
      if (over) {
        // (the ledge end it grows into drops its own hanging crystals there: never two crystals meeting tip to tip)
        over.held = side < 0 ? 'e' : 'w';
        return { kind: 'under', up: Math.max(20, b.y - (over.y + LEDGE.tip)) };
      }
      const cx = x - side * 16;
      return { kind: 'free', cx, foot: floorBelow(L, cx, b.y + BRIDGE.deep + 2) };
    };
    const w = endOf(b.x0, -1);
    const e = endOf(b.x1, 1);
    return { b, w, e, segs: segsOf(b.x1 - b.x0) };
  });
  const nodes = map.nodes ?? [];
  const r = rng(91);
  // little glowcaps along the floors, in twos and threes (they bob when someone passes)
  CAPS = [];
  const busy = (x, y) => L.DOORS.some((d) => Math.abs(d.y - y) < 4 && Math.abs(d.x - x) < 70)
    || L.LADDERS.some(([lx, t, b]) => (b === y || t === y) && Math.abs(lx - x) < 20)
    || nodes.some((n) => Math.abs(n.y - y) < 4 && Math.abs(n.x - x) < 40)
    || L.MIRRORS.some((m) => Math.abs(m.y - y) < 4 && Math.abs(m.x - x) < 54)
    || L.SIGNS.some((s) => Math.abs(s.y - y) < 4 && Math.abs(s.x - x) < 36)
    || L.CLUSTERS.some((c) => Math.abs(c.foot - y) < 4 && Math.abs(c.x - x) < 26)
    || (L.LOUNGERS && Math.abs(L.LOUNGERS.y - y) < 4 && Math.abs(L.LOUNGERS.x - x) < 90)
    || (L.DRAUGHT && Math.abs(L.DRAUGHT.x - x) < 40 && (Math.abs(L.DRAUGHT.bottom - y) < 4 || Math.abs(floorBelow(L, L.DRAUGHT.x, L.DRAUGHT.top) - y) < 4));
  const rocky = [...L.LEDGES.map((f) => [f.x0, f.x1, f.y]), ...floorsOf(L).filter(([, , y]) => y === L.GY)];
  for (const [a, b, y] of rocky) for (let x = a + 30 + r() * 60; x < Math.min(b, L.WIDTH) - 24; x += 120 + r() * 150) if (!busy(x, y)) {
    const n = 2 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) CAPS.push({ x: x + k * (5 + r() * 3), y, h: 4 + r() * 4 - k, tone: r() < 0.6 ? 'cyan' : 'pink', ph: r() * TAU });
  }
  // drips off the roof's stalactites and the ledges' (each on its own beat), falling to the floor under it
  DRIPS = [];
  const dq = rng(23);
  for (const s of stalactitesOf(L)) {
    const tip = roofAt(L, s.x) + s.l;
    DRIPS.push({ x: s.x, y: tip, to: floorBelow(L, s.x, tip + 4), per: 3 + dq() * 4, off: dq() * 9 });
  }
  for (const f of L.LEDGES) for (const s of ledgeStalsOf(f)) {
    const x = f.x0 + s.x;
    const tip = f.y + ledgeDeep(f, x) + s.l - 2;
    DRIPS.push({ x, y: tip, to: floorBelow(L, x, tip + 4), per: 3.5 + dq() * 4, off: dq() * 9 });
  }
  // motes drifting slowly in the beam, each along its segment
  MOTES = [];
  const mq = rng(37);
  if (L.BEAM) L.BEAM.segs.forEach((s, i) => {
    const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    for (let k = 0; k < len / 50; k++) MOTES.push({ i, u: mq(), sp: 0.006 + mq() * 0.01, off: (mq() - 0.5) * 16, ph: mq() * TAU, s: 0.9 + mq() * 1.1 });
  });
  // the prism's bracket; up through the crack, the Sky Garden's far hills and the crack's sunlit far lip (moss
  // cushions and little flowers along its top); the daylight's shafts slanting in under it
  ARM = prismArm(L);
  RIMS = null;
  SHAFTS = [];
  if (L.CRACK) {
    const C = L.CRACK;
    const hills = [];
    const lip = [];
    for (let x = C.x0 - 20; x <= C.x1 + 20; x += 8) {
      hills.push([x, L.ROOF - 84 + 10 * Math.sin(x * 0.011 + 2) + 4 * Math.sin(x * 0.041)]);
      lip.push([x, L.ROOF - 44 + 9 * Math.sin(x * 0.019 + 0.6) + 5 * Math.sin(x * 0.053 + 1.1)]);
    }
    const tq = rng(83);
    const tufts = [];
    for (let x = C.x0 + 10 + tq() * 20; x < C.x1 - 10; x += 16 + tq() * 22) {
      const y = L.ROOF - 44 + 9 * Math.sin(x * 0.019 + 0.6) + 5 * Math.sin(x * 0.053 + 1.1);
      tufts.push({ x, y: y + 1.5, rx: 6 + tq() * 6, ry: 3.4 + tq() * 2.4, flower: tq() < 0.3 ? (tq() < 0.5 ? '#ffb8d8' : '#fff0a8') : null });
    }
    RIMS = { hills, lip, tufts };
    const sq = rng(89);
    // (four, with dark air between them: light reads as shafts only where there's shade beside it)
    for (let k = 0; k < 4; k++) SHAFTS.push({
      x: Math.round(C.x0 + 110 + (k * (C.x1 - C.x0 - 200)) / 3 + (sq() - 0.5) * 36),
      w: Math.round(18 + sq() * 24),
      ph: sq() * TAU,
      sp: 0.3 + sq() * 0.3,
    });
  }
  // crystal flakes riding the cave's breath up toward the crack (few, spread out: never a swarm), turning as they rise
  FLAKES = [];
  const fq = rng(97);
  // (some near, some further off: smaller, dimmer, slower)
  const nFlakes = Math.round(((L.WIDTH * (L.GY - L.ROOF)) / (640 * 360)) * 32);
  for (let i = 0; i < nFlakes; i++) {
    const far = fq() < 0.4 ? 0.6 : 1;
    FLAKES.push({ x: fq() * L.WIDTH, off: fq() * 4000, sp: (7 + fq() * 6) * far, sw: (8 + fq() * 14) * far, ph: fq() * TAU, spin: 1 + fq() * 1.4, s: (2.6 + fq() * 1.4) * far, a: far < 1 ? 0.6 : 0.9, c: fq() < 0.55 ? CRYS : AMETH });
  }
  // the beam's crystal throwing little rainbow spots onto the rock faces round the cave: on the ledges' faces, the
  // floor's face, the roof's underside; each fades in, drifts a little and fades out on its own beat
  SPOTS = [];
  const pq = rng(101);
  const spot = (x, y) => SPOTS.push({ x, y, per: 3.5 + pq() * 3, off: pq() * 10, r: 2.6 + pq() * 2, dx: (pq() - 0.5) * 26, dy: (pq() - 0.5) * 8 });
  for (const f of L.LEDGES) for (let x = f.x0 + 40 + pq() * 50; x < f.x1 - 40; x += 70 + pq() * 45) {
    const d = ledgeDeep(f, x);
    // (a deep face gets two, one high and one low)
    if (d > 110) {
      for (let j = 0; j < 2; j++) spot(x + j * 26, f.y + 16 + (j * (d - 30)) / 2 + pq() * ((d - 30) / 2 - 12));
    } else if (d > 44) spot(x, f.y + 16 + pq() * (d - 36));
  }
  for (let x = 40 + pq() * 60; x < L.WIDTH - 40; x += 80 + pq() * 60) {
    if (!(L.LAKE && x > L.LAKE.x0 - 20 && x < L.LAKE.x1 + 20)) spot(x, groundY(L, x) + 20 + pq() * 46);
    if (!(L.CRACK && x > L.CRACK.x0 - 30 && x < L.CRACK.x1 + 30)) spot(x + 50, roofAt(L, x + 50) - 16 - pq() * 60);
  }
  // (more on the roof's underside, between the first ones: the roof is the big plain face up top)
  const roofq = rng(113);
  for (let x = 90 + roofq() * 60; x < L.WIDTH - 40; x += 90 + roofq() * 60) {
    if (!(L.CRACK && x > L.CRACK.x0 - 30 && x < L.CRACK.x1 + 30)) spot(x, roofAt(L, x) - 20 - roofq() * 46);
  }
  // (and a lower row on the floor's deep face, between the first row's)
  const faceq = rng(109);
  for (let x = 80 + faceq() * 60; x < L.WIDTH - 40; x += 90 + faceq() * 60) {
    if (L.LAKE && x > L.LAKE.x0 - 20 && x < L.LAKE.x1 + 20) continue;
    const y = groundY(L, x) + 78 + faceq() * 34;
    if (y < MAPH(map) - 8) spot(x, y);
  }
  // the beam's light rippling in the lake: short wavering lines of light under its surface, drifting
  CAUSTICS = [];
  LAKECLIP = null;
  const cq = rng(107);
  if (L.LAKE) for (let x = L.LAKE.x0 + 24 + cq() * 20; x < L.LAKE.x1 - 24; x += 26 + cq() * 22) {
    const deep = groundY(L, x) - L.LAKE.y;
    if (deep < 18) continue;
    CAUSTICS.push({ x, y: L.LAKE.y + 7 + cq() * (deep - 14), len: 9 + cq() * 10, ph: cq() * TAU, sp: 0.8 + cq() * 0.8 });
  }
  // the gems in the ledges' crystal seams, each glinting on its own slow beat
  GEMS = [];
  const eq = rng(103);
  for (const f of L.LEDGES) ledgeVeinOf(f).forEach(([x, y], i) => {
    if (i % 2 === 0) GEMS.push({ x: f.x0 + x, y: f.y + y, per: 1.8 + eq() * 1.4, off: eq() * 5, c: f.y % 3 ? CRYS[1] : AMETH[1] });
  });
  // and the crystals bedded in the floor's face (a glint near each one's tip)
  for (const [x0, x1] of STRETCHES) for (const c of groundShardsOf(L, x0, x1, MAPH(map))) {
    GEMS.push({ x: c.x + Math.sin(c.lean) * c.h * 0.6, y: c.y - c.h * 0.6, per: 1.8 + eq() * 1.4, off: eq() * 5, c: c.C[1] });
  }
  // dust in the daylight under the crack
  DUST = [];
  const uq = rng(43);
  if (L.CRACK) for (let k = 0; k < 24; k++) DUST.push({ u: uq(), v: uq(), sp: 0.01 + uq() * 0.02, ph: uq() * TAU, s: 0.8 + uq() });
  // crystal dust riding the draught up
  GLITTER = [];
  const gq = rng(53);
  if (L.DRAUGHT) for (let k = 0; k < 18; k++) GLITTER.push({ u: gq(), dx: (gq() - 0.5) * L.DRAUGHT.w, sp: 0.05 + gq() * 0.05, ph: gq() * TAU, c: gq() < 0.5 ? CRYS[2] : AMETH[1], s: 1 + gq() * 1.2 });
  // glints along the crystal bridges' tops and on the clusters
  GLINTS = [];
  const lq = rng(61);
  for (const b of L.BRIDGES) for (let x = b.x0 + 20 + lq() * 40; x < b.x1 - 10; x += 60 + lq() * 70) GLINTS.push({ x, y: b.y + 4 + lq() * 12, per: 2.6 + lq() * 2.4, off: lq() * 7, s: 2 + lq() * 1.6 });
  for (const c of L.CLUSTERS) for (let k = 0; k < 2; k++) GLINTS.push({ x: c.x - 10 + lq() * 20, y: c.foot - 18 - lq() * 22, per: 2.8 + lq() * 2, off: lq() * 7, s: 2 + lq() * 1.4 });
  // where the beam's light falls on the lake: sun glints dancing on the water under it
  LAKEGLINTS = [];
  const kq = rng(71);
  if (L.LAKE && L.BEAM) for (const s of L.BEAM.segs) {
    const x0 = Math.max(L.LAKE.x0 + 10, Math.min(s.a[0], s.b[0]));
    const x1 = Math.min(L.LAKE.x1 - 10, Math.max(s.a[0], s.b[0]));
    for (let x = x0; x < x1; x += 22 + kq() * 26) LAKEGLINTS.push({ x, per: 1.6 + kq() * 1.6, off: kq() * 5, s: 2 + kq() * 1.6 });
  }
}
// a long floor's pieces: [a, b] stretches (local) at most SEG long
function segsOf(len) {
  const out = [];
  for (let a = STRIP_FROM; a < len - STRIP_FROM; a += SEG) out.push([a, Math.min(len - STRIP_FROM, a + SEG)]);
  return out;
}

export function drawCaveGround(ctx, map, cam, width, time) {
  if (!isCave(map)) return;
  use(map);
  const bottom = MAPH(map);
  const night = nightOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // ---- the sky in the crack, then the walls, the rope ladder up into the crack, the roof, the prism ----
  if (L.CRACK && visY(cam, -60, L.ROOF + 120) && vis(cam, width, L.CRACK.x0, L.CRACK.x1)) drawCrackSky(ctx, map, time, night);
  const ty0 = Math.max(0, Math.floor((cam.y - 40) / TILE));
  const ty1 = Math.floor((cam.y + VIEWH + 40) / TILE);
  for (let ty = ty0; ty <= ty1; ty++) {
    if (vis(cam, width, -90, 60)) both(ctx, wallPiece(L, -1, ty));
    if (vis(cam, width, L.WIDTH - 60, L.WIDTH + 90)) both(ctx, wallPiece(L, 1, ty));
  }
  // (the rope ladder runs on up off the top of the map: you climb out of sight into the Sky Garden)
  if (L.SKY && vis(cam, width, L.SKY.x - 30, L.SKY.x + 110) && visY(cam, -40, L.SKY.y + 10)) plant(ctx, crackDoorPiece(Math.round(L.SKY.y + 24)), L.SKY.x, L.SKY.y);
  if (visY(cam, -60, L.ROOF + 110)) for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, roofPiece(L, x0, x1));
  if (L.PRISM && vis(cam, width, L.PRISM.x - 120, L.PRISM.x + 70) && visY(cam, L.PRISM.y - 80, L.PRISM.y + 60)) at(ctx, prismPiece(ARM?.reach ?? 70, map.spDark), L.PRISM.x, L.PRISM.y);
  // ---- the bridges (and the columns holding up a free end), then the ledges over their ends ----
  for (const E of ENDS) {
    const { b } = E;
    for (const end of [E.w, E.e]) if (end.kind === 'free' && vis(cam, width, end.cx - 30, end.cx + 30) && visY(cam, b.y, end.foot + 10)) plant(ctx, columnPiece(Math.round(end.foot - b.y - BRIDGE.deep + 4)), end.cx, end.foot);
    if (!visY(cam, b.y - 90, b.y + 60)) continue;
    for (const [a, z] of E.segs) if (vis(cam, width, b.x0 + a, b.x0 + z)) at(ctx, bridgePiece(b, { w: E.w.kind, e: E.e.kind, up: E.w.up ?? E.e.up }, a, z), b.x0, b.y);
  }
  // (the tunnels cut into a wall under a ledge go behind the ledges: the ledge juts out over the tunnel's mouth, its
  // edge the one line between them, never the tunnel's hood drawn over the ledge's rock)
  for (const d of L.DOORS) {
    if ((d.kind !== 'road' && d.kind !== 'tunnel') || !vis(cam, width, d.x - 200, d.x + 200) || !visY(cam, d.y - 240, d.y + 14)) continue;
    if (d.kind === 'road') plant(ctx, roadDoorPiece(), d.x, d.y);
    else plant(ctx, springsDoorPiece(), d.x, d.y);
  }
  for (const f of L.LEDGES) {
    const len = f.x1 - f.x0;
    if (!visY(cam, f.y - 30, f.y + ledgeDeep(f, f.wall < 0 ? f.x0 : f.x1) + 70)) continue;
    for (const [a, z] of segsOf(len)) if (vis(cam, width, f.x0 + a, f.x0 + z)) at(ctx, ledgePiece(f, a, z), f.x0, f.y);
  }
  // ---- the cave's floor and the lake's basin ----
  if (visY(cam, L.GY - 40, bottom)) for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(L, x0, x1, bottom));
  // ---- the ladders, the clusters ----
  for (const [x, t, b] of L.LADDERS) if (vis(cam, width, x - 20, x + 20) && visY(cam, t - 20, b + 10)) plant(ctx, ladderPiece(b - t), x, t, 0, b - t + 1);
  L.CLUSTERS.forEach((c, i) => {
    if (vis(cam, width, c.x - 30, c.x + 30) && visY(cam, c.foot - 60, c.foot + 10)) plant(ctx, clusterPiece(i, c.c), c.x, c.foot);
  });
  // ---- the mirrors: their stands, their glass turned to bounce the beam on ----
  L.MIRRORS.forEach((m, i) => {
    if (!vis(cam, width, m.x - 60, m.x + 60) || !visY(cam, m.y - MIRROR.h - 70, m.y + 10)) return;
    plant(ctx, mirrorStandPiece(m.n ?? i + 1), m.x, m.y);
    at(ctx, mirrorGlassPiece(), m.x, m.y - MIRROR.h, tiltOf(i));
  });
  // ---- Prismaris's signs, the loungers ----
  for (const s of L.SIGNS) if (vis(cam, width, s.x - 40, s.x + 40) && visY(cam, s.y - 100, s.y + 10)) plant(ctx, signPiece(s.say), s.x, s.y);
  if (L.LOUNGERS && vis(cam, width, L.LOUNGERS.x - 90, L.LOUNGERS.x + 90) && visY(cam, L.LOUNGERS.y - 120, L.LOUNGERS.y + 10)) plant(ctx, loungersPiece(), L.LOUNGERS.x, L.LOUNGERS.y);
  // ---- the jetty and the floe ----
  if (L.JETTY && L.LAKE && vis(cam, width, L.JETTY.x0 - 20, L.JETTY.x1 + 20) && visY(cam, L.JETTY.y - 30, L.LAKE.bed + 10)) {
    const deep = Math.round(L.LAKE.bed - L.JETTY.y);
    const bank = Math.max(0, Math.round(L.TERRAIN.find(([x, y]) => y > L.GY && x > L.JETTY.x0)?.[0] - L.JETTY.x0 || 30));
    plant(ctx, jettyPiece(L.JETTY.x1 - L.JETTY.x0, deep, bank), L.JETTY.x0, L.JETTY.y, 0, deep);
  }
  for (const fl of L.FLOES) {
    const x = fl.x + (fl.drift ? driftOffset(fl, map.clock ?? time) : 0);
    if (vis(cam, width, x - 10, x + fl.w + 10) && visY(cam, fl.y - 10, fl.y + 20)) at(ctx, floePiece(fl.w), x, fl.y);
  }
  // ---- the doors ----
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 200, d.x + 200) || !visY(cam, d.y - 240, d.y + 14)) continue;
    if (d.kind === 'oldthrone') plant(ctx, oldThronePiece(), d.x, d.y);
    if (d.kind === 'darkthrone') plant(ctx, darkThronePiece(), d.x, d.y);
  }
  drawCaps(ctx, map, cam, width, time);
  ctx.restore();
}
// a mirror's glass's turn (off upright, the short way round)
function tiltOf(i) {
  const m = L.BEAM?.mirrors[i];
  if (!m) return 0;
  let a = m.a - Math.PI / 2;
  while (a > Math.PI / 2) a -= Math.PI;
  while (a < -Math.PI / 2) a += Math.PI;
  return a;
}

// The sky seen up through the crack: day blue warming to gold low down, the Sky Garden's clouds drifting over it; a
// night sky with stars; in Chapter 10 a dull grey (he has drunk the light out of it).
function drawCrackSky(ctx, map, time, night) {
  const crack = crackOf(L);
  if (!crack) return;
  const dark = map.spDark ? 1 : 0;
  ctx.save();
  ctx.clip(crack.shape);
  const g = ctx.createLinearGradient(0, -60, 0, L.ROOF);
  const top = mixHex(mixHex('#8ccaff', '#1e2456', night), '#3a3848', dark * 0.85);
  const low = mixHex(mixHex('#fff2d0', '#4a4a86', night), '#4a4858', dark * 0.85);
  g.addColorStop(0, top);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(L.CRACK.x0 - 10, -70, L.CRACK.x1 - L.CRACK.x0 + 20, L.ROOF + 80);
  if (night > 0.2) for (let k = 0; k < 14; k++) {
    const x = L.CRACK.x0 + ((k * 97) % (L.CRACK.x1 - L.CRACK.x0));
    const y = 10 + ((k * 53) % 120);
    twinkle(ctx, x, y, 1.6 + Math.sin(time * 1.3 + k) * 0.6, night * 0.8 * (1 - dark));
  }
  // the Sky Garden's clouds drifting over the crack
  for (let k = 0; k < 3; k++) {
    const span = L.CRACK.x1 - L.CRACK.x0 + 240;
    const x = L.CRACK.x0 - 120 + (((time * (6 + k * 3)) + k * 190) % span);
    const y = 18 + k * 34;
    ctx.fillStyle = rgba(mixHex('#ffffff', '#6a6a9a', night), 0.8 * (1 - dark * 0.6));
    ctx.beginPath();
    for (const [dx, dy, rr] of [[-22, 4, 14], [0, -4, 20], [24, 3, 15], [44, 6, 10]]) {
      ctx.moveTo(x + dx + rr, y + dy);
      ctx.arc(x + dx, y + dy, rr, 0, TAU);
    }
    ctx.fill();
  }
  // the Sky Garden's far green hills, hazy, the lowest cloud drifting behind them
  const tint = (c, n) => mixHex(mixHex(c, n, night), '#4a4858', dark * 0.85);
  const shape = (line) => {
    ctx.beginPath();
    ctx.moveTo(line[0][0], line[0][1]);
    for (let i = 1; i < line.length; i++) ctx.lineTo(line[i][0], line[i][1]);
    ctx.lineTo(line[line.length - 1][0], L.ROOF + 40);
    ctx.lineTo(line[0][0], L.ROOF + 40);
    ctx.closePath();
  };
  shape(RIMS.hills);
  ctx.fillStyle = tint(mixHex('#a8d4a0', low, 0.55), '#2e3a6a');
  ctx.fill();
  // the crack's far lip: sunlit rock, darkening down its throat into the roof's own shade (so where the opening meets
  // the cave there's no line: rock shade on both sides, the shafts of light pouring out of it), its top edge lit, moss
  // and flowers on it
  shape(RIMS.lip);
  const rg = ctx.createLinearGradient(0, L.ROOF - 60, 0, L.ROOF + 4);
  rg.addColorStop(0, tint('#b8a6d8', '#3c3670'));
  rg.addColorStop(0.35, tint('#7a68a8', '#2c2858'));
  rg.addColorStop(0.7, tint(ROCK[4], '#24224a'));
  rg.addColorStop(1, tint(THROAT, '#24224a'));
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.strokeStyle = rgba(tint(SUN[0], '#c8d4ff'), 0.85);
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  RIMS.lip.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 1) : ctx.moveTo(x, y + 1)));
  ctx.stroke();
  const moss = tint('#7cbc76', '#2e4a5a');
  const mossHi = tint('#b4e0a0', '#4a6a7a');
  for (const t of RIMS.tufts) {
    ctx.fillStyle = moss;
    ctx.beginPath();
    ctx.ellipse(t.x, t.y, t.rx, t.ry, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mossHi;
    ctx.beginPath();
    ctx.ellipse(t.x - t.rx * 0.2, t.y - t.ry * 0.55, t.rx * 0.5, t.ry * 0.32, 0, 0, TAU);
    ctx.fill();
    if (t.flower) {
      ctx.fillStyle = tint(t.flower, '#6a6aa0');
      ctx.beginPath();
      // (nodding in the air coming down the crack)
      ctx.arc(t.x + t.rx * 0.3 + Math.sin(time * 1.5 + t.x * 0.1) * 1.2, t.y - t.ry - 0.6 + Math.cos(time * 1.5 + t.x * 0.1) * 0.4, 1.8, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  // (the throat's shade feathering out into the cave's air under the opening: a soft band of it along the opening's
  // whole bottom edge, full at the edge itself and fading above and below, its ends rounded inside the opening, so
  // where the crack ends there's no line anywhere along it: not a fade that only matches in the middle)
  const [xa, ya] = crack.west[0];
  const [xb, yb] = crack.east[0];
  const R = 36;
  const u = R / (xb - xa);
  airGlow(ctx, xa + R, ya + (yb - ya) * u, xb - R, yb - (yb - ya) * u, R, tint(THROAT, '#24224a'), 1);
}
const THROAT = '#4a4170';

// The glowcaps along the floors: they bob and lean when someone passes, glow a little more at night.
function drawCaps(ctx, map, cam, width, time) {
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  const night = nightOf(map);
  for (const c of CAPS) {
    if (!vis(cam, width, c.x - 10, c.x + 10) || !visY(cam, c.y - 20, c.y + 4)) continue;
    let lean = Math.sin(time * 0.9 + c.ph) * 0.04;
    for (const m of movers) {
      if (Math.abs(m.y - c.y) > 6) continue;
      const d = c.x - m.x;
      if (Math.abs(d) < 24) lean += Math.sign(d || 1) * (1 - Math.abs(d) / 24) * 0.6;
    }
    const col = c.tone === 'cyan' ? ['#d8f8ff', '#7cd8f0', '#4a9ac8'] : ['#ffe2f0', '#f6a6cc', '#c0709a'];
    ctx.save();
    ctx.translate(c.x, c.y + 1);
    ctx.rotate(lean);
    ctx.strokeStyle = '#e8e2f6';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0.6, -c.h * 0.5, 0, -c.h);
    ctx.stroke();
    glow(ctx, 0, -c.h - 1, 6 + night * 3, col[1], 0.25 + night * 0.25);
    ctx.fillStyle = col[1];
    ctx.strokeStyle = col[2];
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.ellipse(0, -c.h - 0.6, 3.2, 2.2, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rgba(col[0], 0.9);
    ctx.beginPath();
    ctx.ellipse(-0.9, -c.h - 1.6, 1.1, 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

export function drawCaveStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isCave(map)) return false;
  use(map);
  caveState(map, hero);
  map.spMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  return false;
}
// The story's state in the cave: where you are; whether the beam is out (Chapter 10: Prismaris has drunk every light,
// from the moment Rook's news comes until his fight is won); whether he has his nightlight (after it); the game's hour
// (for his alarm clock's muffled "ding" on the hour while it's dark).
export function caveState(map, hero = {}) {
  map.spYou = hero.x != null ? { x: hero.x, y: hero.y ?? layoutOf(map).GY } : null;
  map.spDark = Boolean(hero.caveDark);
  map.spNight = Boolean(hero.nightLit);
  map.spHour = hero.hour ?? (typeof Date === 'function' ? gameHour(new Date()) : 12);
}

// ---------- the far view ----------
export function drawCaveBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isCave(map)) return;
  use(map);
  VIEWH = height;
  drawCaveFar(ctx, cam, width, height, time, map, L);
}

// ---------- over it all (behind the walkers) ----------
export function drawCaveLife(ctx, map, cam, width, height, time) {
  if (!isCave(map)) return;
  use(map);
  VIEWH = height;
  const night = nightOf(map);
  const k = beamOf(map);
  const col = beamCol(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the clusters' glow, breathing (stronger at night, faint in the dark chapter too: they're his last lights)
  L.CLUSTERS.forEach((c, i) => {
    if (!vis(cam, width, c.x - 80, c.x + 80) || !visY(cam, c.foot - 120, c.foot + 40)) return;
    const b = 0.5 + 0.5 * Math.sin(time * 0.8 + i * 1.7);
    glow(ctx, c.x, c.foot - 24, 60 + b * 10, c.c, (0.16 + night * 0.18) * (0.75 + 0.25 * b));
  });
  // the daylight falling through the crack onto the Skylight Ledge, dust drifting in it
  if (L.CRACK && k > 0.01 && visY(cam, L.ROOF - 20, L.TOP + 20)) drawDaylight(ctx, map, time, k);
  // the beam
  if (L.BEAM && k > 0.01) drawBeam(ctx, map, cam, width, time, k, col);
  else if (L.BEAM) drawDarkMirrors(ctx, cam, width);
  // the draught rising up the east wall
  if (L.DRAUGHT && vis(cam, width, L.DRAUGHT.x - 60, L.DRAUGHT.x + 60)) drawDraught(ctx, map, time);
  // glints along the bridges and on the clusters
  for (const g of GLINTS) {
    if (!vis(cam, width, g.x - 10, g.x + 10) || !visY(cam, g.y - 10, g.y + 10)) continue;
    const c = (time + g.off) % g.per;
    if (c < 0.6) twinkle(ctx, g.x, g.y, g.s * Math.sin((c / 0.6) * Math.PI), 0.9);
  }
  // the signs' crystal plaques glinting now and then
  L.SIGNS.forEach((s, i) => {
    if (!vis(cam, width, s.x - 40, s.x + 40) || !visY(cam, s.y - 110, s.y + 10)) return;
    const c = (time + i * 1.7) % 3.4;
    const top = s.y - (s.say === 'please' ? 86 : 50);
    if (c < 0.5) twinkle(ctx, s.x + (s.say === 'please' ? 22 : 16), top + 5, 3 * Math.sin((c / 0.5) * Math.PI), 0.9 * Math.max(0.3, k));
  });
  // drips off the stalactites
  for (const d of DRIPS) {
    if (!vis(cam, width, d.x - 20, d.x + 20) || !visY(cam, d.y - 10, d.to + 10)) continue;
    drawDrip(ctx, d, time);
  }
  if (k > 0.01) drawSpots(ctx, cam, width, time, k);
  for (const g of GEMS) {
    if (!vis(cam, width, g.x - 10, g.x + 10) || !visY(cam, g.y - 10, g.y + 10)) continue;
    const c = (time + g.off) % g.per;
    if (c < 0.9) twinkle(ctx, g.x - 1, g.y - 2, 4.2 * Math.sin((c / 0.9) * Math.PI), 0.95, mixHex('#ffffff', g.c, 0.3));
  }
  // the light running through the crystal bridges: soft sheens sliding along them, one after another
  if (k > 0.01) for (const b of L.BRIDGES) {
    if (!vis(cam, width, b.x0, b.x1) || !visY(cam, b.y - 10, b.y + BRIDGE.deep + 10)) continue;
    const len = b.x1 - b.x0;
    const y0 = b.y + 2;
    const y1 = b.y + BRIDGE.deep - 3;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x0 + 4, y0, len - 8, y1 - y0);
    ctx.clip();
    for (let i = 0; i < Math.ceil(len / 240); i++) {
      const x = b.x0 - 30 + ((time * 26 + i * 240 + b.x0 * 0.37) % (len + 60));
      const a = Math.min(1, (x - b.x0) / 60, (b.x1 - x) / 60) * 0.42 * k;
      if (a <= 0.02) continue;
      ctx.fillStyle = rgba('#ffffff', a);
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x + 7, y0);
      ctx.lineTo(x - 3, y1);
      ctx.lineTo(x - 10, y1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba('#ffffff', a * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + 11, y0);
      ctx.lineTo(x + 14, y0);
      ctx.lineTo(x + 4, y1);
      ctx.lineTo(x + 1, y1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  drawFlakes(ctx, map, cam, width, time, night);
  // the lake: glints where the beam's light falls on it, slow ripples
  if (L.LAKE && vis(cam, width, L.LAKE.x0, L.LAKE.x1) && visY(cam, L.LAKE.y - 20, L.LAKE.y + 20)) {
    for (const g of LAKEGLINTS) {
      const c = (time + g.off) % g.per;
      if (c < 0.5) twinkle(ctx, g.x + Math.sin(time * 0.7 + g.off) * 6, L.LAKE.y + 1.5, g.s * Math.sin((c / 0.5) * Math.PI) * k, 0.95, mixHex(SUN[0], '#e8f0ff', night));
    }
  }
  drawDoorLife(ctx, map, cam, width, time, night);
  ctx.restore();
}

// One shaft of daylight (its top in the crack's mouth at 0,0): slanting down to the west (the sun is in the east),
// widening as it falls, soft-edged, fading out before the floor. Painted once in the day's warm gold and once in the
// night's moon blue; drawn added onto what's under it.
const SLANT = 0.16;
function shaftPiece(w, len, tone) {
  const c = tone === 'night' ? '#c4d4ff' : '#ffd98a';
  const dx = -len * SLANT;
  return piece(`ccl:shaft:${w}:${len}:${tone}`, [Math.round(dx - w - 24), -24, Math.round(w * 0.7 + 24), len + 24], (P) => {
    P.detail(poly([[-w / 2, 0], [w / 2, 0], [dx + w * 0.65, len], [dx - w * 0.65, len]]), lin(0, 0, 0, len, [[0, rgba(c, 0.9)], [0.4, rgba(c, 0.5)], [1, rgba(c, 0)]]), { blur: 6 });
    P.detail(poly([[-w * 0.16, 0], [w * 0.16, 0], [dx * 0.7 + w * 0.18, len * 0.7], [dx * 0.7 - w * 0.18, len * 0.7]]), lin(0, 0, 0, len * 0.7, [[0, rgba('#fffef0', 0.7)], [1, rgba(c, 0)]]), { blur: 4 });
  }, { out: null, lw: 0 });
}
// The crystal flakes: each rises at its own pace, swaying, turning so it narrows and widens, flashing as it faces you;
// fading in above the floor and out under the roof.
function drawFlakes(ctx, map, cam, width, time, night) {
  const span = L.GY - L.ROOF;
  for (const f of FLAKES) {
    const v = (f.off + time * f.sp) % (span + 60);
    const y = L.GY + 30 - v;
    if (y < cam.y - 20 || y > cam.y + VIEWH + 20) continue;
    const x = f.x + Math.sin(time * 0.35 + f.ph) * f.sw + v * 0.1;
    if (x < cam.x - 20 || x > cam.x + width + 20) continue;
    const a = Math.min(1, (L.GY - y) / 90, (y - L.ROOF) / 90);
    if (a <= 0.02) continue;
    const turn = Math.cos(time * f.spin + f.ph);
    const w = f.s * (0.3 + 0.7 * Math.abs(turn));
    const h = f.s * 1.45;
    ctx.globalAlpha = a * f.a;
    ctx.fillStyle = mixHex(f.c[1], '#c8d0ff', night * 0.4);
    ctx.strokeStyle = f.c[3];
    ctx.lineWidth = 0.6;
    // (a soft diamond: its four corners rounded, so no end is a point)
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + w * 0.18, y - h * 0.18, x + w, y);
    ctx.quadraticCurveTo(x + w * 0.18, y + h * 0.18, x, y + h);
    ctx.quadraticCurveTo(x - w * 0.18, y + h * 0.18, x - w, y);
    ctx.quadraticCurveTo(x - w * 0.18, y - h * 0.18, x, y - h);
    ctx.fill();
    ctx.stroke();
    const flash = Math.pow(Math.abs(turn), 10);
    if (flash > 0.05) {
      ctx.fillStyle = rgba('#ffffff', flash);
      ctx.beginPath();
      ctx.arc(x - w * 0.2, y - h * 0.25, 1.1, 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
// The rainbow flecks on the rock: a little smear of prism light (pink to gold to mint to blue across it, a pale
// glow round it), fading in and out as it drifts.
const FLECK = ['#ffb4cc', '#ffe8a0', '#bdf0c0', '#a8dcff'];
function drawSpots(ctx, cam, width, time, k) {
  for (const p of SPOTS) {
    if (!vis(cam, width, p.x - 30, p.x + 30) || !visY(cam, p.y - 20, p.y + 20)) continue;
    const u = ((time + p.off) % p.per) / p.per;
    const a = Math.sin(u * Math.PI) * k;
    if (a < 0.03) continue;
    const x = p.x + p.dx * ease(u);
    const y = p.y + p.dy * ease(u);
    const rx = p.r * 2.4;
    const ry = p.r * 0.95;
    glow(ctx, x, y, rx * 1.6, '#fff4e0', 0.2 * a);
    const g = ctx.createLinearGradient(x - rx, 0, x + rx, 0);
    FLECK.forEach((c, i) => g.addColorStop(i / (FLECK.length - 1), rgba(c, 0.75 * a)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, -0.18, 0, TAU);
    ctx.fill();
  }
}
// The daylight through the crack: soft warm shafts slanting down onto the ledge, each breathing on its own beat, a
// glow spilling in under the opening, a pool on the floor, dust motes turning in it.
function drawDaylight(ctx, map, time, k) {
  const C = L.CRACK;
  const night = nightOf(map);
  const y0 = L.ROOF - 12;
  const y1 = L.TOP;
  const len = Math.round(y1 - y0 + 6);
  // (light adds to what's under it: warm, never a grey film over the dark)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const c = mixHex(SUN[1], '#cfdcff', night);
  for (const s of SHAFTS) {
    const a = (0.62 + 0.16 * Math.sin(time * s.sp + s.ph)) * k;
    ctx.save();
    ctx.translate(s.x, y0);
    for (const [tone, u] of [['day', 1 - night], ['night', night]]) {
      if (u < 0.02) continue;
      ctx.globalAlpha = a * u;
      drawPiece(ctx, shaftPiece(s.w, len, tone), 'fill');
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // the light spilling in under the opening, and its pool on the ledge
  ctx.save();
  ctx.translate((C.x0 + C.x1) / 2, y0 + 10);
  ctx.scale(1, 0.18);
  glow(ctx, 0, 0, (C.x1 - C.x0) * 0.46, c, 0.3 * k);
  ctx.restore();
  ctx.save();
  ctx.translate((C.x0 + C.x1) / 2 - len * SLANT * 0.8, y1);
  ctx.scale(1, 0.14);
  glow(ctx, 0, 0, (C.x1 - C.x0) * 0.62, c, 0.35 * k);
  ctx.restore();
  ctx.restore();
  for (const d of DUST) {
    const v = (d.v + time * d.sp) % 1;
    const y = y0 + v * (y1 - y0);
    const w0 = C.x0 + 30 + (C.x0 - 10 - (C.x0 + 30)) * v;
    const w1 = C.x1 - 20 + (C.x1 + 30 - (C.x1 - 20)) * v;
    if (v < 0.04) continue;
    const x = w0 + d.u * (w1 - w0) + Math.sin(time * 0.6 + d.ph) * 8 - v * len * SLANT;
    mote(ctx, x, y, d.s, '#ffe6b0', 0.7 * Math.sin(v * Math.PI) * k);
  }
}

// The sunbeam: each stretch a soft wide glow, a brighter body and a white-gold core, a sheen running down it now and
// then (a light delivery), motes turning in it; a burst of sparkle where it strikes each mirror, sparkles and a little
// rainbow where it passes through crystal, the prism lit, Prismaris's window glowing where it ends.
const PULSE = 7;
function drawBeam(ctx, map, cam, width, time, k, col) {
  const B = L.BEAM;
  const total = B.segs.reduce((s, q) => s + Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), 0);
  // (the sheen: where along the whole beam it is now)
  const sheen = ((time % PULSE) / PULSE) * (total + 400) - 200;
  let run = 0;
  ctx.lineCap = 'round';
  for (const [i, s] of B.segs.entries()) {
    const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    const x0 = Math.min(s.a[0], s.b[0]);
    const x1 = Math.max(s.a[0], s.b[0]);
    const ya = Math.min(s.a[1], s.b[1]);
    const yb = Math.max(s.a[1], s.b[1]);
    if (vis(cam, width, x0, x1) && visY(cam, ya, yb)) {
      const breathe = 0.92 + 0.08 * Math.sin(time * 1.1 + i);
      for (const [w, a, c] of [[34, 0.1, col], [16, 0.22, col], [7, 0.5, SUN[0]], [2.4, 0.9, '#ffffff']]) {
        ctx.strokeStyle = rgba(c, a * k * breathe);
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(s.a[0], s.a[1]);
        ctx.lineTo(s.b[0], s.b[1]);
        ctx.stroke();
      }
      // the sheen passing along it
      const u = (sheen - run) / len;
      if (u > -0.2 && u < 1.2) {
        const g = ctx.createLinearGradient(s.a[0], s.a[1], s.b[0], s.b[1]);
        const c0 = clamp01(u - 0.12);
        const c1 = clamp01(u);
        const c2 = clamp01(u + 0.12);
        g.addColorStop(0, rgba('#ffffff', 0));
        if (c0 > 0) g.addColorStop(c0, rgba('#ffffff', 0));
        g.addColorStop(c1, rgba('#ffffff', 0.55 * k));
        if (c2 < 1) g.addColorStop(c2, rgba('#ffffff', 0));
        g.addColorStop(1, rgba('#ffffff', 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(s.a[0], s.a[1]);
        ctx.lineTo(s.b[0], s.b[1]);
        ctx.stroke();
      }
    }
    run += len;
  }
  // motes in it
  const nx = (s) => {
    const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1;
    return [-(s.b[1] - s.a[1]) / l, (s.b[0] - s.a[0]) / l];
  };
  for (const m of MOTES) {
    const s = B.segs[m.i];
    const u = (m.u + time * m.sp) % 1;
    const [px, py] = nx(s);
    const off = m.off + Math.sin(time * 0.8 + m.ph) * 3;
    const x = s.a[0] + (s.b[0] - s.a[0]) * u + px * off;
    const y = s.a[1] + (s.b[1] - s.a[1]) * u + py * off;
    if (!vis(cam, width, x - 4, x + 4) || !visY(cam, y - 4, y + 4)) continue;
    mote(ctx, x, y, m.s, '#fff0c8', 0.8 * Math.sin(u * Math.PI) * k);
  }
  // the prism lit, a burst at each mirror, the window glowing
  const [px, py] = B.pts[0];
  if (vis(cam, width, px - 80, px + 80) && visY(cam, py - 80, py + 80)) {
    glow(ctx, L.PRISM.x, L.PRISM.y, PRISM.r * 1.8, col, 0.35 * k);
    glow(ctx, px, py, 22, '#ffffff', 0.7 * k);
  }
  B.mirrors.forEach((m, i) => {
    if (!vis(cam, width, m.x - 80, m.x + 80) || !visY(cam, m.y - 80, m.y + 80)) return;
    glow(ctx, m.x, m.y, 70, col, 0.28 * k);
    glow(ctx, m.x, m.y, 20, '#ffffff', 0.85 * k);
    for (let q = 0; q < 4; q++) {
      const c = ((time * 1.2 + q * 0.37 + i * 0.5) % 1.4) / 1.4;
      if (c > 0.6) continue;
      const a = q * 1.7 + i;
      const r = 10 + c * 26;
      twinkle(ctx, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.8, 3.4 * Math.sin((c / 0.6) * Math.PI), 0.95 * k);
    }
    // its pool of light on the floor round the stand
    const fm = L.MIRRORS[i];
    ctx.save();
    ctx.translate(fm.x, fm.y);
    ctx.scale(1, 0.16);
    glow(ctx, 0, 0, 90, col, 0.3 * k);
    ctx.restore();
  });
  // through the crystal: where it passes a bridge or a column, sparkle and a little spray of colour
  for (const s of B.segs) for (const p of throughOf(s)) {
    if (!vis(cam, width, p[0] - 40, p[0] + 40) || !visY(cam, p[1] - 40, p[1] + 40)) continue;
    glow(ctx, p[0], p[1], 34, '#ffffff', 0.35 * k);
    const spec = ['#ff9a9a', '#ffd080', '#fff0a0', '#a8f0a0', '#9ad8ff', '#c8a8ff'];
    const dx = s.b[0] - s.a[0];
    const dy = s.b[1] - s.a[1];
    const l = Math.hypot(dx, dy) || 1;
    spec.forEach((c, j) => {
      const a = Math.atan2(dy, dx) + (j - 2.5) * 0.06;
      ctx.strokeStyle = rgba(c, 0.3 * k * (0.8 + 0.2 * Math.sin(time * 2 + j)));
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(p[0] + Math.cos(a) * 46, p[1] + Math.sin(a) * 46);
      ctx.stroke();
    });
    const c = (time % 1.3) / 1.3;
    if (c < 0.5) twinkle(ctx, p[0] + dx / l * 6, p[1] + dy / l * 6, 4 * Math.sin((c / 0.5) * Math.PI), 0.95 * k);
  }
  // Prismaris's window, where it ends
  const [ex, ey] = B.pts[B.pts.length - 1];
  if (vis(cam, width, ex - 120, ex + 120) && visY(cam, ey - 120, ey + 120)) {
    glow(ctx, ex, ey, 60, col, 0.4 * k);
    ctx.fillStyle = rgba(mixHex(SUN[1], '#ffffff', 0.3), 0.92 * k);
    ctx.beginPath();
    ctx.arc(ex, ey, 11, 0, TAU);
    ctx.fill();
    glow(ctx, ex, ey, 14, '#ffffff', 0.8 * k);
    ctx.save();
    ctx.translate(L.DARK.x, L.DARK.y);
    ctx.scale(1, 0.18);
    glow(ctx, 0, 0, 100, col, 0.32 * k);
    ctx.restore();
  }
}
// where a beam stretch passes through the clear crystal: the bridges it crosses, and the columns under free ends
function throughOf(s) {
  const out = [];
  const cross = (x0, x1, top, deep) => {
    for (let x = Math.max(x0, Math.min(s.a[0], s.b[0])); x <= Math.min(x1, Math.max(s.a[0], s.b[0])); x += 2) {
      const y = s.a[1] + ((s.b[1] - s.a[1]) * (x - s.a[0])) / (s.b[0] - s.a[0] || 1);
      if (y > top && y < top + deep) return [x, y];
    }
    return null;
  };
  for (const E of ENDS) {
    const p = cross(E.b.x0, E.b.x1, E.b.y, BRIDGE.deep + 4);
    if (p) out.push(p);
    for (const end of [E.w, E.e]) if (end.kind === 'free') {
      const q = cross(end.cx - 13, end.cx + 13, E.b.y + BRIDGE.deep, end.foot - E.b.y - BRIDGE.deep);
      if (q) out.push(q);
    }
  }
  return out;
}
// In the dark chapter: the mirrors' glass dull, the prism dim, the window dark.
function drawDarkMirrors(ctx, cam, width) {
  L.MIRRORS.forEach((m, i) => {
    if (!vis(cam, width, m.x - 60, m.x + 60)) return;
    ctx.save();
    ctx.translate(m.x, m.y - MIRROR.h);
    ctx.rotate(tiltOf(i));
    ctx.fillStyle = 'rgba(40,34,72,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19.5, MIRROR.half - 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  });
  if (L.PRISM && vis(cam, width, L.PRISM.x - 60, L.PRISM.x + 60)) {
    ctx.fillStyle = 'rgba(40,34,72,0.4)';
    ctx.beginPath();
    ctx.moveTo(L.PRISM.x - PRISM.r, L.PRISM.y - PRISM.r * 0.55);
    ctx.lineTo(L.PRISM.x + PRISM.r, L.PRISM.y - PRISM.r * 0.55);
    ctx.lineTo(L.PRISM.x, L.PRISM.y + PRISM.r * 0.95);
    ctx.closePath();
    ctx.fill();
  }
}

// The draught: crystal dust rising up the east wall to the crack, faint streaks of moving air.
function drawDraught(ctx, map, time) {
  const D = L.DRAUGHT;
  const top = D.top;
  const bot = D.bottom;
  // (warm air: soft flowing ribbons, faint at the tail and brightest just behind the head, round at both ends)
  ctx.lineCap = 'round';
  for (let q = 0; q < 3; q++) {
    const u = ((time * 0.35 + q / 3) % 1);
    const y = bot - u * (bot - top);
    const x = D.x + Math.sin(time * 0.9 + q * 2) * D.w * 0.3;
    const a = Math.sin(u * Math.PI);
    for (const [lw, al] of [[6, 0.07], [1.8, 0.24]]) {
      const g = ctx.createLinearGradient(0, y + 46, 0, y);
      g.addColorStop(0, rgba('#ffe9c8', 0));
      g.addColorStop(0.7, rgba('#ffe9c8', al * a));
      g.addColorStop(1, rgba('#ffe9c8', al * 0.4 * a));
      ctx.strokeStyle = g;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 46);
      ctx.bezierCurveTo(x + 8, y + 32, x - 7, y + 14, x + 2, y);
      ctx.stroke();
    }
  }
  // the crystal dust riding it: soft motes in its own colours, now and then one catching the light
  for (const g of GLITTER) {
    const u = (g.u + time * g.sp) % 1;
    const y = bot - u * (bot - top);
    const x = D.x + g.dx + Math.sin(time * 1.4 + g.ph + u * 6) * 5;
    const a = Math.sin(u * Math.PI);
    if (((time * 3 + g.ph) % 2) < 0.25) twinkle(ctx, x, y, 2.6 * g.s, 0.9 * a);
    mote(ctx, x, y, g.s, g.c, 0.85 * a);
  }
}

// A drip: it swells at the stalactite's tip, lets go, falls, and rings out on the floor under it.
function drawDrip(ctx, d, time) {
  const c = (time + d.off) % d.per;
  const fall = Math.sqrt((2 * Math.max(1, d.to - d.y)) / 900);
  if (c < 0.8) {
    const s = 0.6 + (c / 0.8) * 1.2;
    ctx.fillStyle = rgba(CRYS[1], 0.85);
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + s, s, s * 1.3, 0, 0, TAU);
    ctx.fill();
  } else if (c < 0.8 + fall) {
    const t = c - 0.8;
    const y = d.y + 900 * t * t * 0.5;
    ctx.fillStyle = rgba(CRYS[1], 0.85);
    ctx.beginPath();
    ctx.ellipse(d.x, y, 1.4, 2.4, 0, 0, TAU);
    ctx.fill();
  } else if (c < 1.3 + fall) {
    const v = (c - 0.8 - fall) / 0.5;
    ctx.strokeStyle = rgba(CRYS[1], 0.6 * (1 - v));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(d.x, d.to - 0.5, 2 + v * 7, 0.8 + v * 1.2, 0, 0, TAU);
    ctx.stroke();
  }
}

// The doors' life: the Tea tunnel's warm daylight breathing and tea flowers drifting in, the springs' steam curling out,
// the old throne's crown glinting, the rope ladder's daylight; and Prismaris's door: in the dark chapter its window dark
// and a muffled "ding" from inside on the hour; after it, his little star nightlight hanging by it.
const DING = 0.025;
function drawDoorLife(ctx, map, cam, width, time, night) {
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 160, d.x + 160) || !visY(cam, d.y - 220, d.y + 20)) continue;
    if (d.kind === 'road') {
      glow(ctx, d.x - 14, d.y - 38, 46 + Math.sin(time * 0.6) * 4, '#fff0c0', 0.3 * (1 - night * 0.6));
      for (let q = 0; q < 3; q++) {
        const u = ((time * 0.12 + q / 3) % 1);
        const x = d.x - 30 + u * 160;
        const y = d.y - 30 - Math.sin(u * Math.PI) * 26 + Math.sin(time * 2 + q) * 3 + u * 26;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(time * 1.4 + q);
        ctx.fillStyle = rgba('#fffdf4', 0.9 * Math.sin(u * Math.PI));
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * TAU;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 1.4, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = rgba('#ffd860', Math.sin(u * Math.PI));
        ctx.beginPath();
        ctx.arc(0, 0, 0.9, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    if (d.kind === 'tunnel') {
      glow(ctx, d.x + 12, d.y - 38, 48 + Math.sin(time * 0.7) * 4, '#ffd8b8', 0.3);
      for (let q = 0; q < 4; q++) {
        const u = ((time * 0.18 + q / 4) % 1);
        glow(ctx, d.x - 20 - u * 40 + Math.sin(time + q) * 6, d.y - 60 - u * 120, 10 + u * 16, '#ffffff', 0.32 * Math.sin(u * Math.PI));
      }
    }
    if (d.kind === 'oldthrone') {
      // dust drifting slowly past its shut doors
      for (let p = 0; p < 5; p++) {
        const u = ((time * 0.05 + p / 5) % 1);
        const x = d.x - 60 + u * 120;
        const y = d.y - 30 - p * 16 + Math.sin(time * 0.7 + p * 2) * 6;
        ctx.fillStyle = rgba('#f4eeff', 0.55 * Math.sin(u * Math.PI));
        ctx.beginPath();
        ctx.arc(x, y, 1.1 + (p % 2) * 0.5, 0, TAU);
        ctx.fill();
      }
      const q = Math.floor(time / 1.1) % 3;
      const c = (time % 1.1) / 1.1;
      const pts = [[-26, -204], [0, -213], [26, -204]];
      if (c < 0.5) twinkle(ctx, d.x + pts[q][0], d.y + pts[q][1], 4 * Math.sin((c / 0.5) * Math.PI), 0.95);
    }
    if (d.kind === 'crack' && !map.spDark && L.CRACK) {
      // Sky Garden petals blowing off its edge up in the sky and drifting down through the crack, each fall somewhere
      // new across it
      const C = L.CRACK;
      for (let q = 0; q < 5; q++) {
        const run = time * 0.05 + q / 5;
        const u = run % 1;
        const at = ((Math.floor(run) * 0.618 + q * 0.29) % 1);
        const x = C.x0 + 70 + at * (C.x1 - C.x0 - 140) + Math.sin(time * 0.8 + q * 3) * 30;
        const y0 = roofAt(L, x) - 96;
        const y = y0 + u * (d.y - y0 + 6);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time * 1.6 + q) * 0.8);
        ctx.fillStyle = rgba('#ffb6d0', 0.9 * Math.sin(u * Math.PI));
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.4, 1.8, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    if (d.kind === 'darkthrone') {
      if (map.spDark) {
        // a faint cold glint in the dark window; on the hour, the alarm clock's muffled ding from inside
        glow(ctx, d.x, d.y - SLOT, 12, '#8a7ac8', 0.25);
        const h = (map.spHour ?? 0) % 1;
        if (h < DING) {
          const u = h / DING;
          const y = d.y - SLOT - 30 - u * 18;
          ctx.save();
          ctx.globalAlpha = Math.sin(Math.min(1, u * 1.2) * Math.PI);
          ctx.font = 'italic 700 8px "Cormorant Garamond", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#e8dcff';
          ctx.fillText('ding…', d.x + 14, y);
          ctx.restore();
        }
      }
      if (map.spNight) {
        // his nightlight: a little star lamp on its hook, swaying a little, glowing warm
        const [hx, hy] = DOOR_HOOK;
        const sw = Math.sin(time * 1.1) * 0.12;
        ctx.save();
        ctx.translate(d.x + hx, d.y + hy);
        ctx.rotate(sw);
        glow(ctx, 0, 16, 34 + Math.sin(time * 1.7) * 3, '#ffe8a0', 0.45);
        ctx.strokeStyle = GOLD[3];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 8);
        ctx.stroke();
        ctx.fillStyle = '#fff2b0';
        ctx.strokeStyle = '#d8a850';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let p = 0; p < 10; p++) {
          const a = -Math.PI / 2 + (p / 10) * TAU;
          const r = p % 2 ? 3.6 : 8;
          const x = Math.cos(a) * r;
          const y = 16 + Math.sin(a) * r;
          if (p) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.lineJoin = 'round';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

// ---------- in front of the walkers ----------
export function drawCaveFront(ctx, map, cam, width, height, time) {
  if (!isCave(map)) return;
  use(map);
  const K = L.LAKE;
  if (!K || !vis(cam, width, K.x0, K.x1) || !visY(cam, K.y - 20, K.bed + 10)) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.save();
  ctx.globalAlpha = 0.8;
  both(ctx, lakePiece(L));
  ctx.restore();
  // the beam's light rippling under the surface (clipped to the water)
  const k = beamOf(map);
  if (k > 0.01) {
    if (!LAKECLIP) {
      LAKECLIP = new Path2D();
      LAKECLIP.moveTo(K.x0, K.y + 2);
      LAKECLIP.lineTo(K.x1, K.y + 2);
      for (let x = K.x1; x >= K.x0; x -= 4) LAKECLIP.lineTo(x, Math.max(K.y + 2, groundY(L, x)));
      LAKECLIP.closePath();
    }
    ctx.save();
    ctx.clip(LAKECLIP);
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const c of CAUSTICS) {
      if (c.x < cam.x - 30 || c.x > cam.x + width + 30) continue;
      const x = c.x + Math.sin(time * 0.45 + c.ph) * 10;
      const a = (0.32 + 0.28 * Math.sin(time * c.sp + c.ph)) * k;
      ctx.strokeStyle = rgba(LAKE[0], a);
      // (a soft wave of light, curved all along: through the midpoints, never corners)
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        pts.push([x - c.len / 2 + u * c.len, c.y + Math.sin(u * TAU + time * 1.6 + c.ph) * 1.4]);
      }
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      ctx.lineTo(...pts[pts.length - 1]);
      ctx.stroke();
    }
    ctx.restore();
  }
  // its surface, rippling
  ctx.strokeStyle = rgba(LAKE[0], 0.7);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const xa = Math.max(K.x0 + 4, cam.x - 10);
  const xb = Math.min(K.x1 - 4, cam.x + width + 10);
  for (let x = xa; x <= xb; x += 6) {
    const yy = K.y + 0.8 + Math.sin(x * 0.06 - time * 1.4) * 0.7 + Math.sin(x * 0.021 + time * 0.9) * 0.5;
    if (x === xa) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();
  // rings round the floe, the jetty's posts and whoever is in the water
  for (const fl of L.FLOES) ring(ctx, fl.x + (fl.drift ? driftOffset(fl, map.clock ?? time) : 0) + fl.w / 2, K.y + 1, fl.w * 0.6, time, LAKE[0]);
  if (L.JETTY) ring(ctx, L.JETTY.x1 - 14, K.y + 1, 6, time + 0.6, LAKE[0]);
  const movers = [...(map.spYou ? [map.spYou] : []), ...(map.spMobs ?? [])];
  for (const m of movers) if (m.x > K.x0 && m.x < K.x1 && m.y > K.y + 6) ring(ctx, m.x, K.y + 1, 14, time + m.x * 0.03, LAKE[0]);
  ctx.restore();
}
function ring(ctx, x, y, r, t, c) {
  for (let k = 0; k < 2; k++) {
    const u = ((t / 1.8) + k / 2) % 1;
    ctx.strokeStyle = rgba(c, 0.55 * (1 - u));
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y, r + u * 16, 1.4 + u * 2.4, 0, 0, TAU);
    ctx.stroke();
  }
}
export { ease, groundY };
