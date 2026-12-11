// Petal Meadow (remade from scratch 2026-12-02 from the player's pick "B, the Giant Flower",
// studio/concept/petal-meadow-draft-B.png, docs/remakes/petal-meadow.md; data/maps.js meadow1, `painted: 'petalmeadow'`).
// The world's joke here: the wind stopped, so nothing in the meadow drifts. The giant flower in the middle drooped
// asleep with nothing to sway it awake, and the villagers have propped it up with a stake, string and a plaster; its
// leaves are the ledges you climb and the Puffbees' hive hangs under its big east leaf. A cherry on each side carries
// boughs to climb; the east one's trunk carries a lookout up out of its crown, where the wind-chime gate to Windy
// Canyon hangs silent. Petals lie in drifts where they fell, the dandelion clocks stay full, the clouds sit still.
// When the wind comes back (the story's end) the head lifts and wakes, the chimes ring and the petals fly.
//   drawPetalBack     the far view (scenery.js): lilac and green hills, Sprout's still windmill far off to the west,
//                      the canyon's cliffs to the east
//   drawPetalGround   behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`): the cherries, the flower,
//                      the hive, the gates and their peeks, the lamps, the vines and ladders, the ground, the pond
//   drawPetalStreet   (town.js drawStreet, every frame) notes where you are and whether the wind is back
//   drawPetalLife      over it all (scenery.js drawCritters): the doors waking, lamplight, the hive's glow, motes
// Everything still is painted once (bossart/kit.js pieces); only light, water and the moving parts are drawn each frame.
import { TAU, lerp, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece, drawPiece } from '../bossart/kit.js';
import { OUT, PETAL, WOOD, GRASS, SOIL, rng, rect, flower } from '../sproutvillage/ground.js';
import { blossomCrownPiece } from '../sproutvillage/buildings.js';
import { layoutOf, BACK } from './layout.js';

// Where everything stands, read from the map (layout.js layoutOf: its scenery, platforms, ropes, lamps, doors and
// spots, as edited in the studio), refreshed whenever that data changes (use, at the top of each drawing pass).
let GY = 640;
let WIDTH = 2600;
let POND, PLACES, STEM, stemAt, stemX, HEAD, LEAVES, TREES, BOUGHS, LOOKOUT, VINES, LADDERS, LAMPS, HIVE, DOORS, FLOOR_BITS, CROWNS, BOULDERS, FALLEN;
let STRETCHES = [];
let FLOWERS = [];
let BLADES = [];
let CATTAILS = [];
let FLECKS = [];
let stemPts = [];
let LKEY = null;
// a short key of a set of numbers, so a piece painted from them is painted again when they change
const sig = (v) => {
  const t = JSON.stringify(v);
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
function use(map) {
  const L = layoutOf(map);
  if (L.key === LKEY) return;
  LKEY = L.key;
  ({ GY, WIDTH, POND, PLACES, STEM, stemAt, stemX, HEAD, LEAVES, TREES, BOUGHS, LOOKOUT, VINES, LADDERS, LAMPS, HIVE, DOORS, FLOOR_BITS, CROWNS, BOULDERS, FALLEN } = L);
  // the ground in stretches of about 650 (no piece grows huge), cut round the pond
  STRETCHES = [];
  const cuts = POND ? [[-10, POND.lip0 + 2], [POND.lip1 - 2, WIDTH + 10]] : [[-10, WIDTH + 10]];
  for (const [a, b] of cuts) for (let x = a; x < b; x += 650) STRETCHES.push([x, Math.min(b, x + 650)]);
  FLOWERS = makeFlowers();
  BLADES = makeBlades();
  // flecks of mica in the soil bank, twinkling (the bank is never quite still)
  FLECKS = [];
  {
    const r = rng(616);
    for (let x = 8; x < WIDTH; x += 11 + r() * 16) if (!(POND && x > POND.lip0 && x < POND.lip1)) FLECKS.push({ x, y: GY + 22 + r() * 56, ph: r() * 7 });
  }
  CATTAILS = POND ? [[POND.x1 + 6, 46], [POND.x1 + 14, 38], [POND.x2 - 10, 42], [POND.x2 - 2, 34]] : [];
  stemPts = STEM ? Array.from({ length: 25 }, (_, i) => stemAt(i / 24)) : [];
}
const isMeadow = (map) => map?.look?.painted === 'petalmeadow';

// (the meadow's ink: a soft warm plum, thin, so small things never read as black-outlined; the standard since
// 2026-12-02, the player: "too much black outlines and blops, looks low quality")
const INK = '#8a6a74';
const BARK = ['#ecd0c0', '#c9a090', '#a87a6c', '#86585a', '#5e3e48'];
const LEAF = ['#effcdf', '#c4eca4', '#98d888', '#6cbc72', '#4a9058'];
const STEMC = ['#d8f4c0', '#a6dc8c', '#7cc278', '#58a262', '#3e7a4e'];
const GOLD = ['#fff6c8', '#ffe27a', '#f6c44a', '#d89a2e', '#a8701e'];
const WARM = '#ffd99a';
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
const groundY = (x) => (!POND || x < POND.lip0 || x > POND.lip1 ? GY : x < POND.x1 || x > POND.x2 ? GY - 8 : POND.bed);

// ---------- small shared bits ----------
// A full dandelion clock on its stem: it can't blow away, there's no wind.
function clock(P, x, y, s = 1) {
  P.stroke(cr([[x, y], [x + 1 * s, y - 12 * s], [x + 2 * s, y - 24 * s]], false, 4), STEMC[3], 1.4 * s);
  P.add(ell(x + 2 * s, y - 29 * s, 7 * s, 7 * s), rad(x, y - 31 * s, 8 * s, [[0, '#ffffff'], [1, '#ece6f2']]), true, { lw: 0.8, lc: '#b8a8c8' });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    P.stroke([[x + 2 * s, y - 29 * s], [x + 2 * s + Math.cos(a) * 7.5 * s, y - 29 * s + Math.sin(a) * 7.5 * s]], 'rgba(200,190,215,0.6)', 0.5);
  }
}
function tulip(P, x, y, c, s = 1) {
  P.stroke(cr([[x, y], [x - 1 * s, y - 9 * s], [x, y - 17 * s]], false, 4), STEMC[3], 1.6 * s);
  P.add(ell(x - 4 * s, y - 6 * s, 4.4 * s, 1.8 * s, -0.6), LEAF[2], true, { lw: 0.7, lc: LEAF[4] });
  const cup = poly(cr([[x - 5 * s, y - 16 * s], [x - 5.5 * s, y - 24 * s], [x - 2 * s, y - 21 * s], [x, y - 26 * s], [x + 2 * s, y - 21 * s], [x + 5.5 * s, y - 24 * s], [x + 5 * s, y - 16 * s], [x, y - 13 * s]], true, 3));
  P.add(cup, lin(x - 5 * s, 0, x + 5 * s, 0, [[0, mixHex(c, '#ffffff', 0.45)], [0.5, c], [1, mixHex(c, OUT, 0.2)]]), true, { lw: 0.8, lc: mixHex(c, OUT, 0.5) });
}
function daisy(P, x, y, s = 1) {
  P.stroke([[x, y], [x, y - 11 * s]], STEMC[3], 1.2 * s);
  flower(P, x, y - 12 * s, 2.4 * s, '#ffffff');
  P.detail(ell(x, y - 12 * s, 1.6 * s, 1.6 * s), GOLD[2]);
}
// A soft scalloped mass (crowns, the hedge, bushes).
function scallop(cx, cy, rx, ry, n, seed, depth = 0.08) {
  const r = rng(seed);
  const ph = r() * TAU;
  const pts = [];
  for (let i = 0; i < n * 3; i++) {
    const a = (i / (n * 3)) * TAU;
    const bump = 1 + depth * (0.5 + 0.5 * Math.cos(a * n + ph)) - depth * 0.5;
    pts.push([cx + Math.cos(a) * rx * bump, cy + Math.sin(a) * ry * bump]);
  }
  return poly(cr(pts, true, 3));
}

// ---------- the ground ----------
// The meadow floor in stretches: the soil bank, a scalloped grass lip, the field flowers (full dandelion clocks, tulips,
// daisies) standing on it, and the floor's own marks lying flat (layout.js FLOOR_BITS).
function groundPiece(x0, x1) {
  return piece(`pm:ground:${x0}:${x1}:${GY}:${sig(FLOOR_BITS.filter(([bx]) => bx > x0 && bx < x1))}`, [x0 - 6, GY - 34, x1 + 6, 806], (P) => {
    const r = rng(x0 + 77);
    // (a few px past each end, so neighbouring stretches overlap and no seam shows between them)
    const land = poly([[x0 - 5, GY], [x1 + 5, GY], [x1 + 5, 806], [x0 - 5, 806]]);
    P.add(land, lin(0, GY, 0, 720, [[0, SOIL[0]], [0.3, SOIL[1]], [1, SOIL[3]]]), false);
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let x = x0 - 40; x <= x1 + 40; x += 40) pts.push([x, GY + 24 + i * 16 + Math.sin(x / 70 + i * 2) * 3]);
      P.band(land, pts, 2.6, rgba(SOIL[0], 0.35));
    }
    for (let i = 0; i < (x1 - x0) / 160; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = GY + 26 + r() * 46;
      P.detail(ell(x, y, 2.8, 1.8, r() - 0.5), rgba(SOIL[3], 0.35));
      P.detail(ell(x - 0.6, y - 0.7, 1.2, 0.5), rgba('#ffffff', 0.35));
    }
    // the grass lip along the top, scalloped, with its shade on the soil below
    const lip = [];
    for (let x = x0 - 4; x <= x1 + 4; x += 7) lip.push([x, GY - 3 - (Math.sin(x * 0.31) > 0.4 ? 2 : 0)]);
    for (let x = x1 + 4; x >= x0 - 4; x -= 9) lip.push([x, GY + 7 + Math.abs(Math.sin(x * 0.17)) * 5]);
    const g = poly(cr(lip, true, 2));
    P.add(g, lin(0, GY - 5, 0, GY + 12, [[0, GRASS[1]], [0.5, GRASS[2]], [1, GRASS[3]]]), true, { lw: 1.1, lc: GRASS[3] });
    P.band(land, [[x0 - 6, GY + 13], [x1 + 6, GY + 13]], 4, rgba(SOIL[3], 0.25));
    // the floor's own marks, flat on the grass
    for (const [bx, kind] of FLOOR_BITS) {
      if (bx < x0 + 20 || bx > x1 - 20) continue;
      if (kind === 'drift') for (let i = 0; i < 14; i++) P.detail(ell(bx - 22 + r() * 44, GY + 1 + r() * 4, 4.6, 1.9, (r() - 0.5) * 0.8), [PETAL[1], PETAL[2], PETAL[0]][i % 3], { stroke: rgba(PETAL[4], 0.4), slw: 0.5 });
      if (kind === 'clover') for (let i = 0; i < 7; i++) {
        const cx = bx - 18 + r() * 36;
        for (let k = 0; k < 3; k++) P.detail(ell(cx + Math.cos(k * 2.1) * 2.2, GY + 1 + Math.sin(k * 2.1) * 1, 2.2, 1.4), GRASS[2 + (k % 2)]);
      }
      if (kind === 'stone') {
        P.detail(ell(bx, GY + 2, 14, 4), lin(0, GY - 2, 0, GY + 6, [[0, '#f4eef8'], [1, '#c8b8d6']]));
        P.detail(ell(bx - 4, GY + 0.5, 5, 1.2), 'rgba(255,255,255,0.7)');
      }
      if (kind === 'path') P.detail(ell(bx, GY + 3, 70, 3.4), rgba('#f6e2c4', 0.85));
    }
  }, { out: INK, lw: 1.4 });
}
// The field flowers (drawn live, drawFlowers): where each stands, its kind and size, fixed once.
const TULIPS = ['#ff9ec0', '#ffb3a0', '#c9a6ff', '#ffe36b', '#ff8fb0'];
function makeFlowers() {
  const r = rng(4242);
  const out = [];
  for (let x0 = 30; x0 < WIDTH - 30; x0 += 70 + r() * 90) {
    // (a cluster of 2-4 of one kind mostly, a different one now and then)
    const n = 2 + Math.floor(r() * 3);
    const k0 = r();
    const tulip = Math.floor(r() * TULIPS.length);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (9 + r() * 5);
      if (POND && x > POND.lip0 - 4 && x < POND.lip1 + 4) continue;
      if (DOORS.some((d) => d.y === GY && Math.abs(d.x - x) < 52)) continue;
      const k = r() < 0.8 ? k0 : r();
      const s = 0.8 + r() * 0.4;
      if (k < 0.3) out.push({ x, kind: 'clock', s });
      else if (k < 0.7) out.push({ x, kind: `tulip${tulip}`, s });
      else out.push({ x, kind: 'daisy', s });
    }
  }
  return out;
}
// one painted flower of each kind, round its foot (0, 0)
function flowerPiece(kind) {
  return piece(`pm:flower:${kind}`, [-14, -42, 14, 3], (P) => {
    if (kind === 'clock') clock(P, 0, 0, 1);
    else if (kind === 'daisy') daisy(P, 0, 0, 1);
    else tulip(P, 0, 0, TULIPS[+kind.slice(5)], 1);
  }, { out: INK, lw: 1.1 });
}
// How far each flower leans right now: a slow breathing sway of its own, and pushed aside by whoever is walking
// through it (you, the monsters), springing back after; a dandelion clock's seeds lift as it's brushed and settle back.
function drawFlowers(ctx, map, cam, width, time) {
  const st = (map.pmBend ??= new Map());
  const bodies = [map.pmYou, ...(map.pmMobs ?? [])].filter((b) => b && Math.abs(b.y - GY) < 6);
  for (const f of FLOWERS) {
    if (!vis(cam, width, f.x - 20, f.x + 20)) continue;
    let push = 0;
    for (const b of bodies) {
      const d = f.x - b.x;
      if (Math.abs(d) < 18) push += Math.sign(d || 1) * (1 - Math.abs(d) / 18);
    }
    const prev = st.get(f.x) ?? { a: 0, v: 0 };
    const want = push * 0.7;
    prev.v += ((want - prev.a) * 60 - prev.v * 7) * (1 / 60);
    prev.a += prev.v * (1 / 60);
    st.set(f.x, prev);
    const sway = Math.sin(time * 1.1 + f.x * 0.37) * 0.05 + Math.sin(time * 0.43 + f.x) * 0.03;
    ctx.save();
    ctx.translate(f.x, GY + 1);
    ctx.rotate(sway + prev.a);
    ctx.scale(f.s, f.s);
    both(ctx, flowerPiece(f.kind));
    if (f.kind === 'clock' && Math.abs(prev.a) > 0.08) {
      // brushed: a few seeds lift off the clock and drift back down onto it (no wind takes them)
      for (let k = 0; k < 3; k++) {
        const u = Math.min(1, Math.abs(prev.a) * 3);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(2 + Math.cos(k * 2.1) * 8 * u, -30 - 6 * u - k * 2, 1.1, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
// The grass blades along the meadow's edge: each sways on its own slow beat and parts round whoever walks through.
function makeBlades() {
  const r = rng(808);
  const out = [];
  for (let x = 4; x < WIDTH - 4; x += 5 + r() * 5) if (!(POND && x > POND.lip0 && x < POND.lip1)) out.push([x, 6 + r() * 6, r() < 0.5 ? GRASS[3] : GRASS[2]]);
  return out;
}
function drawBlades(ctx, map, cam, width, time) {
  const bodies = [map.pmYou, ...(map.pmMobs ?? [])].filter((b) => b && Math.abs(b.y - GY) < 6);
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.3;
  for (const [x, h, c] of BLADES) {
    if (!vis(cam, width, x - 4, x + 4)) continue;
    let lean = Math.sin(time * 1.3 + x * 0.21) * 1.6 + Math.sin(time * 0.5 + x) * 0.8;
    for (const b of bodies) {
      const d = x - b.x;
      if (Math.abs(d) < 14) lean += Math.sign(d || 1) * (14 - Math.abs(d)) * 0.4;
    }
    ctx.strokeStyle = c;
    ctx.beginPath();
    ctx.moveTo(x, GY);
    ctx.quadraticCurveTo(x + lean * 0.3, GY - h * 0.6, x + lean, GY - h);
    ctx.stroke();
  }
}
// Pollen hanging in the still air over the fields: little gold motes bobbing in place (nothing carries them off).
function drawPollen(ctx, cam, width, time, night) {
  if (night > 0.7) return;
  for (let i = 0; i < 110; i++) {
    const x = (i * 23.7) % WIDTH;
    if (!vis(cam, width, x - 6, x + 6)) continue;
    const y = GY - 24 - ((i * 53) % 170) + Math.sin(time * 0.9 + i) * 5;
    const a = (0.35 + 0.35 * Math.sin(time * 1.7 + i * 2.3)) * (1 - night);
    ctx.fillStyle = `rgba(255,236,150,${a})`;
    ctx.beginPath();
    ctx.arc(x + Math.sin(time * 0.6 + i * 1.3) * 4, y, 1.5, 0, TAU);
    ctx.fill();
  }
}
// Petals letting go of the cherries now and then and falling straight down, turning as they go (no wind to carry
// them), settling into the drifts below.
function drawPetalFall(ctx, cam, width, time) {
  TREES.forEach(([tx, s], i) => {
    for (let k = 0; k < 9; k++) {
      const period = 5 + ((k * 1.7 + i) % 3);
      const u = ((time + k * 1.37 + i * 2.1) % period) / period;
      const x = tx + (((k * 97 + i * 31) % 200) - 100) * s * 0.9 + Math.sin(u * 10 + k) * 6;
      const y0 = CROWNS[tx].foot - 40;
      const y = y0 + u * (GY - y0);
      if (!vis(cam, width, x - 6, x + 6)) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 1.6 + k);
      ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(time * 2 + k)));
      ctx.fillStyle = k % 2 ? PETAL[1] : PETAL[2];
      ctx.strokeStyle = rgba(PETAL[4], 0.5);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.6, 2, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });
}
// Rings spreading on the still pond now and then (something under the lily pads), and dew glinting in the grass.
// Cattails at the pond's ends, swaying slowly on their own (drawn live, round their foot).
function cattailPiece(h) {
  return piece(`pm:cattail:${h}`, [-10, -h - 8, 8, 2], (P) => {
    P.stroke(cr([[0, 0], [1, -h * 0.5], [2, -h]], false, 4), STEMC[3], 1.6);
    P.add(ell(2, -h + 5, 2.6, 7), lin(0, -h, 0, -h + 12, [[0, '#a8744a'], [1, '#7a5236']]), true, { lw: 0.8 });
    P.add(ell(-3, -h * 0.45, 6, 1.6, -0.9), LEAF[2], true, { lw: 0.7, lc: LEAF[4] });
  }, { out: INK, lw: 1 });
}
function drawCattails(ctx, time) {
  CATTAILS.forEach(([x, h], i) => at(ctx, cattailPiece(h), x, GY - 6, Math.sin(time * 0.9 + i * 1.7) * 0.05));
}
function drawPondRings(ctx, time) {
  for (let k = 0; k < 3; k++) {
    const period = 3.4 + k;
    const u = ((time + k * 1.3) % period) / period;
    if (u > 0.7) continue;
    const v = u / 0.7;
    const x = POND.x1 + 34 + ((k * 53) % (POND.x2 - POND.x1 - 60));
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - v)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, POND.water + 3, 3 + v * 16, 1 + v * 3.5, 0, 0, TAU);
    ctx.stroke();
  }
}
function drawDew(ctx, cam, width, time, night) {
  if (night > 0.6) return;
  for (let i = 0; i < 70; i++) {
    const x = (i * 163.7) % WIDTH;
    if (!vis(cam, width, x - 4, x + 4) || (POND && x > POND.lip0 && x < POND.lip1)) continue;
    const u = ((time * 0.5 + i * 0.37) % 2.6) / 0.5;
    if (u > 1) continue;
    const a = Math.sin(u * Math.PI) * (1 - night);
    const y = GY - 2 - (i % 5);
    ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`;
    ctx.beginPath();
    for (let j = 0; j < 8; j++) {
      const an = (j / 8) * TAU;
      const rr = j % 2 ? 0.7 : 2.6 * a;
      ctx[j ? 'lineTo' : 'moveTo'](x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    ctx.fill();
  }
}

// The pond's bed and its stone lips, the cattails and the jetty (the water itself is drawn live).
function pondPiece() {
  return piece(`pm:pond:${sig(POND)}`, [POND.lip0 - 8, GY - 70, POND.lip1 + 8, 806], (P) => {
    const { lip0, x1, x2, lip1, bed } = POND;
    const land = poly([[lip0, GY], [lip0, GY - 8], [x1, GY - 8], [x1 + 18, bed], [x2 - 18, bed], [x2, GY - 8], [lip1, GY - 8], [lip1, GY], [lip1, 806], [lip0, 806]]);
    // the same earth as the meadow either side (its strata running on through), so the pond is sunk into the field
    P.add(land, lin(0, GY, 0, 720, [[0, SOIL[0]], [0.3, SOIL[1]], [1, SOIL[3]]]), false);
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let x = lip0; x <= lip1; x += 40) pts.push([x, GY + 24 + i * 16 + Math.sin(x / 70 + i * 2) * 3]);
      P.band(land, pts, 2.6, rgba(SOIL[0], 0.35));
    }
    P.detail(poly(cr([[x1, GY - 8], [x1 + 18, bed], [x2 - 18, bed], [x2, GY - 8]], false, 4).concat([[x2, GY - 8]])), lin(0, GY, 0, bed, [[0, '#c9a77e'], [1, '#a8845e']]));
    // the stone lips: big soft stones, moss on top
    for (const [a, b] of [[lip0, x1], [x2, lip1]]) {
      for (let x = a + 6; x < b; x += 13) P.add(ell(x, GY - 6, 8, 6), lin(0, GY - 12, 0, GY, [[0, '#f4eef8'], [1, '#c4b0d2']]), true, { lw: 1.2, lc: '#9c86b0' });
      // the meadow's grass lip running on over the stones, the same scallops as the field's
      const lip = [];
      for (let x = a - 4; x <= b + 4; x += 7) lip.push([x, GY - 11 - (Math.sin(x * 0.31) > 0.4 ? 2 : 0)]);
      for (let x = b + 4; x >= a - 4; x -= 9) lip.push([x, GY - 3 + Math.abs(Math.sin(x * 0.17)) * 3]);
      P.add(poly(cr(lip, true, 2)), lin(0, GY - 13, 0, GY, [[0, GRASS[1]], [0.5, GRASS[2]], [1, GRASS[3]]]), true, { lw: 1.4, lc: GRASS[4] });
    }
    // the jetty: planks out over the water on two posts
    const [j0, j1] = POND.jetty ?? [POND.x1, POND.x1];
    for (const px of [j0 + 6, j1 - 6]) P.add(rect(px - 3, GY - 8, 6, 34), lin(px - 3, 0, px + 3, 0, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1.2 });
    for (let x = j0; x < j1; x += 12) P.add(rect(x, GY - 10, 11.4, 6), lin(0, GY - 10, 0, GY - 4, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
  }, { out: INK, lw: 1.4 });
}

// ---------- the cherries ----------
// A cherry: the trunk (roots flaring into the meadow) with limbs reaching out to its boughs; each bough a thick branch
// whose top is the ledge, a few blossom tufts along it. The crown (Sprout's blossom crown, bigger) sits behind.
function cherryPiece(tx) {
  const boughs = BOUGHS.filter(([a, b]) => Math.abs((a + b) / 2 - tx) < 300);
  const east = tx === PLACES.eastTree;
  return piece(`pm:cherry:${tx}:${sig([boughs, east && LOOKOUT, GY])}`, [tx - 300, (east ? LOOKOUT[2] - 80 : Math.min(GY - 340, ...boughs.map((b) => b[2] - 60))) - 10, tx + 300, GY + 8], (P) => {
    const r = rng(tx);
    P.detail(ell(tx, GY + 1, 56, 5), rgba('#7a5a6a', 0.2));
    // (the trunk ends where its limbs split for the boughs, inside the crown; the east one goes on up to the lookout)
    const top = east ? LOOKOUT[2] + 4 : boughs.length ? Math.min(...boughs.map((b) => b[2])) + 4 : GY - 220;
    const trunk = poly(cr([[tx - 40, GY + 2], [tx - 20, GY - 10], [tx - 16, GY - 80], [tx - 14, GY - 170], [tx - 12, top + 40], [tx - 9, top], [tx + 9, top], [tx + 12, top + 40], [tx + 14, GY - 170], [tx + 17, GY - 80], [tx + 22, GY - 10], [tx + 42, GY + 2]], true, 5));
    P.add(trunk, lin(tx - 22, 0, tx + 22, 0, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
    P.band(trunk, [[tx - 12, GY - 6], [tx - 11, 520], [tx - 9, top + 20]], 3, rgba(BARK[0], 0.7));
    for (const dx of [-3, 5]) P.stroke(cr([[tx + dx, GY - 10], [tx + dx + 1, 520], [tx + dx, 440]], false, 4), rgba(BARK[4], 0.3), 1.1, { clip: trunk });
    P.add(ell(tx + 4, 540, 3, 4), BARK[3], true, { lw: 1 });
    // the limbs out to each bough, and the boughs
    for (const [b0, b1, by] of boughs) {
      const far = Math.abs(b0 - tx) > Math.abs(b1 - tx) ? b0 : b1;
      const s = Math.sign(far - tx);
      const near = s < 0 ? b1 : b0;
      const limb = cr([[tx, by + 40], [lerp(tx, near, 0.6), by + 22], [near, by + 8]], false, 4);
      P.add(poly(ribbon(limb, (u) => 11 - u * 4, {})), lin(0, by, 0, by + 40, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.6 });
      // the bough: its top is the ledge, flat and walkable, tapering to a twiggy tip
      // (its far end a rounded twiggy nose, 8 thick: it tapered to a thin point, poking into the next tree's trunk)
      const nose = (x, sd) => [[x + sd * 8, by + 0.5], [x + sd * 11, by + 4], [x + sd * 7, by + 8.5]];
      const bough = poly([[b0, by], [b1, by], ...(s > 0 ? cr(nose(b1, 1), false, 3) : []), [b1, by + 9], ...cr([[b1, by + 9], [lerp(b0, b1, 0.5), by + 14], [b0, by + 10]], false, 6), ...(s < 0 ? cr(nose(b0, -1).reverse(), false, 3) : [])]);
      P.add(bough, lin(0, by, 0, by + 14, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[3]]]), true, { lw: 1.8 });
      P.band(bough, [[b0, by + 2], [b1, by + 2]], 2, rgba(BARK[0], 0.8));
      // moss along its top and blossom tufts on it
      for (let x = b0 + 4; x < b1; x += 9) P.detail(ell(x, by + 0.5, 6, 2.4), GRASS[(x / 9) % 2 ? 2 : 1]);
      for (let i = 0; i < 4; i++) {
        const x = lerp(b0 + 16, b1 - 16, (i + r() * 0.5) / 4);
        for (let k = 0; k < 3; k++) P.add(ell(x + k * 5 - 5, by - 3 - (k % 2) * 2, 4.6, 3.6), [PETAL[1], PETAL[2], PETAL[1]][k], true, { lw: 0.9, lc: PETAL[4] });
      }
      // a twig curling off its tip
      const tip = s > 0 ? b1 + 12 : b0 - 12;
      P.stroke(cr([[tip, by + 4], [tip + s * 10, by - 6], [tip + s * 14, by - 14]], false, 4), BARK[3], 2);
      P.add(ell(tip + s * 15, by - 16, 4, 3), PETAL[2], true, { lw: 0.8, lc: PETAL[4] });
    }
    if (east) {
      // the lookout: a little plank deck the trunk carries in the open sky, a rail at each end
      const [l0, l1, ly] = LOOKOUT;
      P.add(poly(cr([[l0 + 24, ly + 10], [l0 + 28, ly + 17], [tx - 8, ly + 24], [tx + 8, ly + 24], [l1 - 28, ly + 17], [l1 - 24, ly + 10]], true, 4)), BARK[2], true, { lw: 1.4 }); // (round-ended, never a sliver)
      for (let x = l0; x < l1; x += 13) P.add(rect(x, ly, 12.4, 7), lin(0, ly, 0, ly + 7, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1 });
      P.add(rect(l0, ly + 7, l1 - l0, 4), WOOD[3], true, { lw: 1.2 });
      for (const px of [l0 + 4, l1 - 4]) {
        P.add(rect(px - 2.5, ly - 26, 5, 26), lin(px - 2.5, 0, px + 2.5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
        P.add(ell(px, ly - 27, 4, 3), WOOD[1], true, { lw: 1 });
      }
      P.stroke([[l0 + 4, ly - 18], [l0 + 30, ly - 16]], WOOD[3], 2.4);
      P.stroke([[l1 - 4, ly - 18], [l1 - 30, ly - 16]], WOOD[3], 2.4);
      for (let x = l0 + 8; x < l1; x += 22) P.add(ell(x, ly - 1, 5, 2), GRASS[2], true, { lw: 0.8, lc: GRASS[4] });
    }
    // a few fallen petals round its foot
    for (let i = 0; i < 14; i++) P.detail(ell(tx + (r() - 0.5) * 140, GY + 1 + r() * 3, 2.6, 1.3, r()), i % 3 ? PETAL[1] : PETAL[2]);
  }, { out: INK, lw: 1.4 });
}

// A young cherry holding up a bough of its own: a slim trunk from the floor under it, splitting into the bough.
function youngCherryPiece(b, floor) {
  const [x0, x1, by] = b;
  const cx = Math.round((x0 + x1) / 2);
  return piece(`pm:young:${x0}:${x1}:${by}:${floor}`, [x0 - 20, by - 30, x1 + 20, floor + 8], (P) => {
    P.detail(ell(cx, floor + 1, 30, 4), rgba('#7a5a6a', 0.18));
    const trunk = poly(cr([[cx - 18, floor + 2], [cx - 9, floor - 8], [cx - 7, by + 30], [cx - 6, by + 10], [cx + 6, by + 10], [cx + 7, by + 30], [cx + 9, floor - 8], [cx + 20, floor + 2]], true, 4));
    P.add(trunk, lin(cx - 10, 0, cx + 10, 0, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[3]]]), true, { lw: 1.8 });
    P.band(trunk, [[cx - 5, floor - 6], [cx - 4, by + 14]], 2.4, rgba(BARK[0], 0.7));
    const bough = poly(cr([[x0 - 8, by + 2], [x0, by], [x1, by], [x1 + 8, by + 2], [x1, by + 9], [cx, by + 14], [x0, by + 9]], true, 4));
    P.add(bough, lin(0, by, 0, by + 14, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[3]]]), true, { lw: 1.7 });
    P.band(bough, [[x0, by + 2], [x1, by + 2]], 2, rgba(BARK[0], 0.8));
    for (let x = x0 + 4; x < x1; x += 9) P.detail(ell(x, by + 0.5, 6, 2.4), GRASS[(x / 9) % 2 ? 2 : 1]);
    for (const fx of [x0 + 14, cx + 10, x1 - 14]) for (let k = 0; k < 3; k++) P.add(ell(fx + k * 5 - 5, by - 3 - (k % 2) * 2, 4.4, 3.4), [PETAL[1], PETAL[2], PETAL[1]][k], true, { lw: 0.9, lc: PETAL[4] });
  }, { out: INK, lw: 1.4 });
}
// the floor under a point: the highest ledge below it, or the ground
function floorUnder(map, x, y) {
  let best = groundY(x);
  for (const p of map.platforms ?? []) if (p.y > y + 4 && x >= p.x && x <= p.x + p.w && p.y < best) best = p.y;
  return best;
}

// ---------- the giant flower ----------
function stemPiece() {
  const xs = STEM.map(([x]) => x);
  return piece(`pm:stem:${sig(STEM)}`, [Math.min(...xs) - 80, STEM[3][1] - 20, Math.max(...xs) + 40, GY + 8], (P) => {
    const body = poly(ribbon(stemPts, (u) => 15 - u * 6, {}));
    P.add(body, lin(1270, 0, 1330, 0, [[0, STEMC[1]], [0.45, STEMC[2]], [1, STEMC[3]]]), true, { lw: 2.2 });
    P.band(body, stemPts.map(([x, y]) => [x - 6, y]), 2.4, rgba(STEMC[0], 0.8));
    for (let i = 2; i < 23; i += 3) {
      const [x, y] = stemPts[i];
      P.stroke([[x + 4, y], [x + 7, y - 3]], rgba(STEMC[4], 0.4), 0.9);
    }
    // its foot: a few round root leaves flat on the meadow
    for (const s of [-1, 1]) P.add(ell(STEM[0][0] + s * 22, GY - 2, 22, 6, s * 0.12), lin(0, GY - 8, 0, GY + 4, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lw: 1.4, lc: LEAF[4] });
    // the plaster on the stem, where it bent
    const [px, py] = stemAt(0.34);
    P.add(poly(cr([[px - 17, py - 7], [px + 17, py - 9], [px + 18, py + 7], [px - 16, py + 9]], true, 3)), lin(0, py - 8, 0, py + 8, [[0, '#ffeedc'], [1, '#f2d2b6']]), true, { lw: 1.4 });
    P.add(rect(px - 6, py - 5, 12, 10), '#f8dcc4', true, { lw: 0.8, lc: '#d8b090' });
    for (const dx of [-12, -9, 9, 12]) P.detail(ell(px + dx, py, 0.7, 0.7), '#d8b090');
  }, { out: INK, lw: 1.6 });
}
// A leaf, the ledge: [x0, x1, y] its flat top; it grows from the stem on its near side, its tip curling up past the end.
function leafPiece([x0, x1, y]) {
  return piece(`pm:leaf:${x0}:${x1}:${y}:${sig(STEM)}`, [x0 - 30, y - 24, x1 + 30, y + 34], (P) => {
    const base = stemX(y);
    const west = x1 < base;
    const tipX = west ? x0 - 18 : x1 + 18;
    const nearX = west ? Math.min(x1 + 8, base) : Math.max(x0 - 8, base);
    const pts = west
      ? [[nearX, y + 6], [x1, y], [lerp(x0, x1, 0.5), y - 1], [x0, y + 1], [tipX, y - 10], [x0 - 6, y + 10], [lerp(x0, x1, 0.4), y + 24], [x1 - 20, y + 18]]
      : [[nearX, y + 6], [x0, y], [lerp(x0, x1, 0.5), y - 1], [x1, y + 1], [tipX, y - 10], [x1 + 6, y + 10], [lerp(x0, x1, 0.6), y + 24], [x0 + 20, y + 18]];
    const leaf = poly(cr(pts, true, 5));
    P.add(leaf, lin(0, y - 4, 0, y + 24, [[0, LEAF[1]], [0.4, LEAF[2]], [1, LEAF[3]]]), true, { lw: 2 });
    // the midrib and the veins, the light on its upper face
    const rib = west ? [[nearX, y + 6], [lerp(x0, x1, 0.5), y + 8], [x0, y + 6], [tipX + 4, y - 6]] : [[nearX, y + 6], [lerp(x0, x1, 0.5), y + 8], [x1, y + 6], [tipX - 4, y - 6]];
    P.stroke(cr(rib, false, 4), rgba(LEAF[4], 0.55), 1.6, { clip: leaf });
    for (let k = 1; k < 7; k++) {
      const vx = lerp(x0, x1, k / 7);
      P.stroke([[vx, y + 7], [vx + (west ? -14 : 14), y + 1]], rgba(LEAF[4], 0.3), 1, { clip: leaf });
      P.stroke([[vx, y + 8], [vx + (west ? -12 : 12), y + 18]], rgba(LEAF[4], 0.25), 1, { clip: leaf });
    }
    P.band(leaf, [[x0 + 6, y + 1.5], [x1 - 6, y + 1.5]], 2.2, rgba(LEAF[0], 0.85));
  }, { out: INK, lw: 1.6 });
}
// The stake beside it: a long garden cane, string tied round it and the stem at three heights.
function stakePiece() {
  const sx = PLACES.stake;
  const st = PLACES.stakeTop;
  return piece(`pm:stake:${sx}:${st}:${sig(STEM)}`, [sx - 12, st - 8, Math.max(sx, ...STEM.map(([x]) => x)) + 20, GY + 6], (P) => {
    P.add(poly(cr([[sx - 5, GY + 2], [sx - 4, st + 8], [sx, st], [sx + 4, st + 8], [sx + 5, GY + 2]], true, 3)), lin(sx - 5, 0, sx + 5, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    for (let y = st + 42; y < GY; y += 70) P.stroke([[sx - 5, y], [sx + 5, y + 1]], WOOD[3], 1.2);
    for (const y of [st + 82, st + 202, st + 302].filter((yy) => yy < GY - 20)) {
      const x = stemX(y) - 12;
      P.stroke(cr([[sx, y - 2], [lerp(sx, x, 0.5), y + 4], [x, y]], false, 4), '#fbf3e0', 2.2);
      P.stroke(cr([[sx, y - 2], [lerp(sx, x, 0.5), y + 4], [x, y]], false, 4), 'rgba(200,170,130,0.5)', 0.6);
      for (const kx of [sx, x]) P.add(ell(kx, y, 3.2, 2.4), '#fbf3e0', true, { lw: 0.8 });
      P.stroke([[sx + 1, y + 1], [sx - 2, y + 9]], '#fbf3e0', 1.4);
    }
  }, { out: INK, lw: 1.3 });
}
// The head, painted round its middle (0, 0): fourteen big petals round a sunny middle with its sleeping face.
function headPiece(awake) {
  return piece(`pm:head:${awake ? 1 : 0}`, [-190, -130, 190, 130], (P) => {
    const n = 14;
    for (const ring of [0, 1]) {
      for (let i = 0; i < n; i++) {
        const a = ((i + ring * 0.5) / n) * TAU;
        const d = ring ? 92 : 112;
        const pr = ring ? 58 : 72;
        const cx = Math.cos(a) * d;
        const cy = Math.sin(a) * d * 0.56;
        const pet = ell(cx, cy, pr, pr * 0.44, a);
        const col = ring ? PETAL[1] : i % 2 ? PETAL[2] : mixHex(PETAL[2], PETAL[3], 0.3);
        P.add(pet, rad(cx - Math.cos(a) * pr * 0.6, cy - Math.sin(a) * pr * 0.3, pr * 1.2, [[0, mixHex(col, '#ffffff', 0.4)], [0.6, col], [1, mixHex(col, PETAL[4], 0.35)]]), true, { lw: 1.6, lc: PETAL[4] });
        P.stroke([[cx - Math.cos(a) * pr * 0.6, cy - Math.sin(a) * pr * 0.26], [cx + Math.cos(a) * pr * 0.5, cy + Math.sin(a) * pr * 0.22]], rgba(PETAL[4], 0.3), 1, { clip: pet });
      }
    }
    const mid = ell(0, 0, 80, 50);
    P.add(mid, rad(-20, -16, 96, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[3]]]), true, { lw: 2.2, lc: GOLD[4] });
    const r = rng(9);
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * 0.86;
      const x = Math.cos(a) * 80 * d;
      const y = Math.sin(a) * 50 * d;
      if (Math.abs(x) < 46 && y > -18 && y < 26) continue;
      P.detail(ell(x, y, 3, 2.6), rgba(GOLD[4], 0.45), { clip: mid });
    }
    // the face, in the middle: asleep (closed curves, a little round mouth), or awake (round eyes, a smile)
    if (awake) {
      for (const s of [-1, 1]) {
        P.add(ell(s * 22, -4, 6, 8), OUT, false);
        P.detail(ell(s * 22 - 2, -7, 2, 2.4), '#ffffff');
      }
      P.stroke(cr([[-10, 14], [0, 20], [10, 14]], false, 4), OUT, 2.4);
    } else {
      for (const s of [-1, 1]) P.stroke(cr([[s * 30, -4], [s * 22, 2], [s * 14, -4]], false, 4), OUT, 2.6);
      P.add(ell(0, 16, 5, 4), '#e07a6a', true, { lw: 1.4 });
    }
    for (const s of [-1, 1]) P.detail(ell(s * 36, 12, 9, 5), rgba('#ff8aa0', 0.45));
  }, { out: INK, lw: 1.6 });
}
// The hive hanging under the big east leaf on a twist of stalk.
function hivePiece() {
  const { x, top, bottom } = HIVE;
  return piece(`pm:hive:${x}:${top}:${bottom}`, [x - 40, top - 6, x + 40, bottom + 8], (P) => {
    P.stroke(cr([[x, top], [x + 3, top + 6], [x - 2, top + 12]], false, 3), STEMC[3], 3);
    const rows = 5;
    for (let i = 0; i < rows; i++) {
      const y = top + 14 + i * ((bottom - top - 18) / rows);
      const w = 18 + Math.sin(((i + 0.7) / rows) * Math.PI) * 14;
      P.add(ell(x, y + 6, w, 9), lin(0, y - 3, 0, y + 15, [[0, GOLD[1]], [0.55, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1.6, lc: GOLD[4] });
      P.detail(ell(x - w * 0.4, y + 2, w * 0.35, 2), rgba(GOLD[0], 0.8));
    }
    P.add(ell(x, bottom - 22, 7, 6), '#6a3a2a', true, { lw: 1.2 });
    P.detail(ell(x + 9, bottom - 8, 4, 5), rgba(GOLD[2], 0.85));
  }, { out: INK, lw: 1.4 });
}

// ---------- gates, lamps, climbs, the bush ----------
function gatePiece(d) {
  return piece(`pm:gate:${d.kind}`, [-70, -150, 70, 8], (P) => {
    if (d.kind === 'stile') {
      // the meadow side of the way back to Sprout: a little lych gate, twig posts, a thatched hood, a signpost
      for (const s of [-1, 1]) P.add(poly(cr([[s * 30 - 5, 2], [s * 29 - 4, -76], [s * 29 + 4, -76], [s * 30 + 5, 2]], true, 3)), lin(s * 30 - 5, 0, s * 30 + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
      P.add(poly(cr([[-46, -72], [0, -104], [46, -72], [36, -66], [0, -92], [-36, -66]], true, 3)), lin(0, -104, 0, -66, [[0, '#f6dc9c'], [1, '#d8b06a']]), true, { lw: 1.8 });
      for (let k = -4; k <= 4; k++) P.stroke([[k * 9, -96 + Math.abs(k) * 3], [k * 10, -72 + Math.abs(k) * 1]], 'rgba(168,120,60,0.4)', 0.9);
      P.stroke([[-29, -60], [29, -60]], WOOD[3], 3);
      for (const s of [-1, 1]) {
        P.add(ell(s * 30, -34, 5, 4), PETAL[2], true, { lw: 0.8, lc: PETAL[4] });
        P.add(ell(s * 30 + s * 4, -46, 4, 3), '#ffe36b', true, { lw: 0.8 });
      }
      // the signpost: an arrow back to the village
      P.add(rect(58, -62, 4, 64), WOOD[2], true, { lw: 1.2 });
      P.add(poly([[68, -58], [44, -58], [38, -51], [44, -44], [68, -44]]), lin(0, -58, 0, -44, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lw: 1.2 });
    } else if (d.kind === 'hedge') {
      // the hedge arch to Clover Hills: a thick clipped hedge bowed over the way, white clover flowers in it
      const outer = poly(cr([[-46, 2], [-46, -70], [-30, -102], [0, -112], [30, -102], [46, -70], [46, 2], [26, 2], [26, -60], [14, -80], [0, -84], [-14, -80], [-26, -60], [-26, 2]], true, 4));
      P.add(outer, lin(-46, -110, 46, 0, [[0, GRASS[1]], [0.5, GRASS[2]], [1, GRASS[3]]]), true, { lw: 2 });
      const r = rng(41);
      for (let i = 0; i < 40; i++) {
        const a = Math.PI + (r() * Math.PI);
        const rr = 28 + r() * 18;
        const x = Math.cos(a) * rr * 1.05;
        const y = -60 + Math.sin(a) * rr * 1.1;
        P.detail(scallop(x, y, 7, 6, 5, i), rgba(i % 2 ? GRASS[1] : GRASS[3], 0.7), { clip: outer });
      }
      for (let i = 0; i < 14; i++) {
        const a = Math.PI + (i / 13) * Math.PI;
        flower(P, Math.cos(a) * 37, -64 + Math.sin(a) * 40, 2.2, '#ffffff');
      }
    } else {
      // the wind-chime gate on the lookout: two lilac posts, a crossbar, five chimes hanging still
      // (square-footed: rounded all round, a post this slim came to a point and stuck into the deck like a spike)
      for (const s of [-1, 1]) P.add(poly([[s * 24 - 4, 2], ...cr([[s * 24 - 4, -60], [s * 24 - 4, -70], [s * 24 + 4, -70], [s * 24 + 4, -60]], false, 2), [s * 24 + 4, 2]]), lin(s * 24 - 4, 0, s * 24 + 4, 0, [[0, '#e6dcf6'], [1, '#a890c8']]), true, { lw: 1.6 });
      P.add(poly(cr([[-34, -70], [34, -70], [30, -78], [0, -82], [-30, -78]], true, 3)), lin(0, -82, 0, -70, [[0, '#d8c8f0'], [1, '#9a80c0']]), true, { lw: 1.6 });
      P.add(poly([[-12, -96], [12, -96], [16, -84], [-16, -84]]), lin(0, -96, 0, -84, [[0, '#fff6dc'], [1, '#f2dca0']]), true, { lw: 1.2 });
    }
  }, { out: INK, lw: 1.4 });
}
const CHIMES = [-16, -8, 0, 8, 16];
function lampPiece() {
  return piece('pm:lamp', [-14, -84, 14, 6], (P) => {
    P.stroke(cr([[0, 2], [1, -30], [0, -62]], false, 4), STEMC[3], 3);
    for (const s of [-1, 1]) P.add(ell(s * 6, -16, 7, 2.6, s * -0.5), LEAF[2], true, { lw: 0.9, lc: LEAF[4] });
    P.add(poly(cr([[-9, -60], [-10, -76], [-4, -72], [0, -80], [4, -72], [10, -76], [9, -60], [0, -56]], true, 3)), lin(-9, 0, 9, 0, [[0, '#fff8e0'], [0.6, '#ffe6a0'], [1, '#f6c470']]), true, { lw: 1.4 });
  }, { out: INK, lw: 1.3 });
}
function vinePiece([x, top, bottom]) {
  return piece(`pm:vine:${x}:${top}`, [x - 14, top - 4, x + 14, bottom + 4], (P) => {
    const pts = [];
    for (let y = top; y <= bottom; y += 10) pts.push([x + Math.sin(y * 0.09) * 2.4, y]);
    P.stroke(cr(pts, false, 3), STEMC[3], 3.2);
    P.stroke(cr(pts.map(([px, py]) => [px - 1, py]), false, 3), STEMC[1], 1.2);
    for (let y = top + 8; y < bottom - 4; y += 15) {
      const s = (y / 15) % 2 ? 1 : -1;
      P.add(ell(x + s * 6, y, 5.4, 2.6, s * 0.5), lin(0, y - 3, 0, y + 3, [[0, LEAF[1]], [1, LEAF[3]]]), true, { lw: 0.8, lc: LEAF[4] });
    }
    for (let y = top + 30; y < bottom; y += 60) flower(P, x + 3, y, 1.8, PETAL[2]);
  }, { out: INK, lw: 1.1 });
}
function ladderPiece([x, top, bottom]) {
  return piece(`pm:ladder:${x}:${top}`, [x - 14, top - 6, x + 14, bottom + 4], (P) => {
    for (const s of [-1, 1]) P.add(poly(cr([[x + s * 8 - 2, bottom + 2], [x + s * 7 - 2, top - 4], [x + s * 7 + 2, top - 4], [x + s * 8 + 2, bottom + 2]], true, 2)), lin(x - 10, 0, x + 10, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    for (let y = top + 8; y < bottom; y += 13) {
      P.add(rect(x - 9, y - 1.6, 18, 3.4), WOOD[1], true, { lw: 1 });
      for (const s of [-1, 1]) P.stroke([[x + s * 7.5 - 2, y - 2], [x + s * 7.5 + 2, y + 2]], '#e8d8b0', 1.2);
    }
  }, { out: INK, lw: 1.1 });
}
// The old mossy boulders by the gate (where the ore is dug) and a bough fallen from the west cherry (where wood is
// gathered): the gathering spots' own places (layout.js SOURCES).
function bouldersPiece() {
  return piece('pm:boulders', [-34, -34, 34, 4], (P) => {
    for (const [x, y, rx, ry, c] of [[-14, -10, 16, 12, '#d6cce2'], [12, -8, 14, 10, '#cfc4dc'], [0, -22, 12, 10, '#e2dcec']]) {
      const b = ell(x, y, rx, ry);
      P.add(b, lin(0, y - ry, 0, y + ry, [[0, mixHex(c, '#ffffff', 0.4)], [1, mixHex(c, '#8a78a0', 0.3)]]), true, { lw: 1.4 });
      P.detail(ell(x - rx * 0.3, y - ry * 0.4, rx * 0.4, ry * 0.2), rgba('#ffffff', 0.6), { clip: b });
      P.detail(ell(x + rx * 0.1, y - ry * 0.85, rx * 0.7, ry * 0.3), rgba(GRASS[2], 0.9), { clip: b });
    }
  }, { out: INK, lw: 1.1 });
}
function fallenBoughPiece() {
  return piece('pm:fallen', [-40, -18, 40, 4], (P) => {
    const b = poly(cr([[-36, 0], [-30, -8], [0, -10], [30, -6], [36, -1], [30, 2], [0, 1], [-30, 2]], true, 4));
    P.add(b, lin(0, -10, 0, 2, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.4 });
    P.add(ell(-36, -4, 3, 4), BARK[0], true, { lw: 1 });
    P.stroke(cr([[10, -8], [16, -16], [22, -18]], false, 3), BARK[3], 2);
    for (const [x, y] of [[-20, -11], [-6, -12], [8, -10], [22, -19], [28, -8]]) P.add(ell(x, y, 3.6, 2.8), PETAL[2], true, { lw: 0.8, lc: PETAL[4] });
  }, { out: INK, lw: 1.1 });
}
function bushPiece() {
  return piece('pm:bush', [-34, -46, 34, 4], (P) => {
    const masses = [[-14, -16, 18, 15], [14, -17, 18, 15], [0, -30, 18, 15]];
    for (const [cx, cy, rx, ry] of masses) P.add(scallop(cx, cy, rx, ry, 6, cx + 50), lin(0, cy - ry, 0, cy + ry, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1.6, lc: GRASS[4] });
    for (const [x, y] of [[-16, -22], [8, -34], [18, -16], [-4, -12]]) flower(P, x, y, 2.2, PETAL[2]);
  }, { out: INK, lw: 1.3 });
}

// ---------- the peeks through the doorways ----------
const sky = (P, c0, c1, c2) => P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, c0], [0.6, c1], [1, c2]]));
const hill = (P, y, amp, c0, c1, ph = 0) => {
  const pts = [[-90, 2]];
  for (let x = -90; x <= 90; x += 10) pts.push([x, y + Math.sin(x * 0.04 + ph) * amp]);
  pts.push([90, 2]);
  P.detail(poly(pts), lin(0, y - amp, 0, 0, [[0, c0], [1, c1]]));
};
const PEEKS = {
  // Sprout Village: its rooftops, the still windmill, the lane running back between them.
  sprout: (P) => {
    sky(P, '#bfe0ff', '#ffe2ef', '#fff1df');
    hill(P, -40, 4, '#cfe8c4', '#b8dcb0', 1);
    P.detail(rect(-4, -84, 14, 44), '#fff4ea');
    P.detail(poly([[-6, -84], [3, -96], [12, -84]]), '#ff9ec0');
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + 0.3;
      P.detail(poly([[3, -88], [3 + Math.cos(a) * 26, -88 + Math.sin(a) * 26], [3 + Math.cos(a + 0.25) * 26, -88 + Math.sin(a + 0.25) * 26]]), '#fbe8d2');
    }
    for (const [x, c] of [[-40, '#9fb8ff'], [-22, '#ffb38a'], [30, '#b9a7ff']]) {
      P.detail(rect(x - 9, -52, 18, 14), '#fff4ea');
      P.detail(poly([[x - 11, -52], [x, -62], [x + 11, -52]]), c);
    }
    P.detail(poly(cr([[-16, 2], [-6, -30], [6, -30], [16, 2]], true, 3)), lin(0, -30, 0, 0, [[0, '#f6dcc0'], [1, '#e8c4a0']]));
  },
  // Clover Hills: a bright noon sky, rolling green hills, a red barn, clover in the grass.
  clover: (P) => {
    sky(P, '#5ec8ff', '#aee8ff', '#e8fff2');
    hill(P, -56, 6, '#9fdf9f', '#7fcf80', 1.2);
    P.detail(rect(8, -78, 30, 24), '#e05a4a');
    P.detail(poly([[4, -78], [23, -94], [42, -78]]), '#a83a3a');
    P.detail(rect(19, -68, 8, 14), '#fff4ea');
    hill(P, -30, 5, '#7fcf80', '#5eb46a', 0.4);
    for (let i = 0; i < 16; i++) P.detail(ell(-80 + ((i * 41) % 160), -6 - ((i * 13) % 26), 1.6, 1.4), '#ffffff');
  },
  // Windy Canyon: warm orange cliffs, a pale sky, a path winding up between them.
  canyon: (P) => {
    sky(P, '#ffa37e', '#ffd0a4', '#ffecd2');
    P.detail(poly([[-90, 2], [-90, -110], [-60, -120], [-30, -80], [-20, 2]]), lin(-90, 0, -20, 0, [[0, '#e8a080'], [1, '#c87a5e']]));
    P.detail(poly([[90, 2], [90, -130], [50, -112], [30, -70], [20, 2]]), lin(20, 0, 90, 0, [[0, '#d88a6a'], [1, '#e8a888']]));
    hill(P, -30, 4, '#f0c4a0', '#e0a882', 2);
    P.detail(poly(cr([[-12, 2], [-4, -40], [4, -40], [12, 2]], true, 3)), '#f6dcc0');
  },
};
function peekPiece(kind) {
  return piece(`pm:peek:${kind}`, [-90, -160, 90, 4], (P) => PEEKS[kind](P), { out: OUT, lw: 0 });
}
const openingPath = (d) => {
  const [x0, y0, x1] = d.open;
  const p = new Path2D();
  p.moveTo(d.x + x0, d.y);
  p.lineTo(d.x + x0, d.y + y0 + (d.arch ?? 0));
  if (d.arch) p.quadraticCurveTo(d.x + (x0 + x1) / 2, d.y + y0 - d.arch, d.x + x1, d.y + y0 + d.arch);
  else p.lineTo(d.x + x1, d.y + y0);
  p.lineTo(d.x + x1, d.y);
  p.closePath();
  return p;
};
// How near you are to each doorway (0 far .. 1 at it), eased: the gates wake slowly and doze again.
function nearness(map, cam, width, time) {
  const st = (map.pmDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.pmYou ?? { x: cam.x + width / 2, y: GY };
  for (const d of DOORS) {
    const want = Math.abs(you.x - d.x) < 110 && Math.abs(you.y - d.y) < 90 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}

// ---------- The far view ----------
// (Redone 2026-12-02, the player: "background looks so plain and bad, with no life". Before: a flat sky, two plain
// hill bands, one windmill. Now four painted layers at their own depths, each with something living in it, the
// no-wind joke carried into the distance: smoke rising straight up, a balloon that can only go up.)
//   far      lilac mountains, the Queen's palace on a western peak, Windy Canyon's orange cliffs to the east
//   fields   rolling hills sewn into patchwork flower fields, hedgerows, Sprout's roofs and still windmill to the
//            west, Clover Hills' red barn to the east; chimney smoke rising straight up; a balloon rising
//   groves   nearer green hills, blossom groves, a winding stream glinting, a little stone bridge
//   meadow   just behind the field: tall wildflowers and soft bushes, swaying (drawn live)
// Each layer's `f` is how much it moves with you (0 still, 1 with the field). layout.js BACK keeps the list for the
// checks (tests/alive.test.js: a far view has depth and life).
const LAYERS = { far: 0.05, fields: 0.12, groves: 0.22, meadow: 0.4 };
const spanOf = (f) => Math.ceil(WIDTH * f + 1100);
const mtnY = (x) => 430 - Math.max(0, Math.sin(x * 0.011 + 1)) * 46 - Math.max(0, Math.sin(x * 0.023 + 2)) * 24 + Math.sin(x * 0.05) * 3;
const fieldY = (x) => 520 + Math.sin(x * 0.006 + 0.4) * 16 + Math.sin(x * 0.017) * 6;
const groveY = (x) => 566 + Math.sin(x * 0.008 + 2) * 14 + Math.sin(x * 0.021) * 5;
const BOTTOM = 760;
const hillPath = (fn, x0, x1, step = 8) => {
  const pts = [[x0, BOTTOM]];
  for (let x = x0; x <= x1; x += step) pts.push([x, fn(x)]);
  pts.push([x1, BOTTOM]);
  return poly(pts);
};
const FIELD_VILLAGE = 150;
const FIELD_BARN = spanOf(LAYERS.fields) - 260;
// The far view's own settings, from the map (`farView`, tuned in the studio's Far view card): which neighbouring places
// show, the mountains' tint, how pink the groves are, the balloon and the stream. Today's look is the default.
export const FAR_DEFAULTS = { mountains: '#d4c2ee', palace: true, cliffs: true, village: true, barn: true, balloon: true, stream: true, pink: 0.65, band: true };
let FAR = FAR_DEFAULTS;
function farPiece() {
  const span = spanOf(LAYERS.far);
  const F = FAR;
  return piece(`pm:back:far:${sig([F.mountains, F.palace, F.cliffs])}`, [0, 300, span, BOTTOM], (P) => {
    const land = hillPath(mtnY, 0, span, 6);
    P.detail(land, lin(0, 370, 0, 520, [[0, mixHex(F.mountains, '#ffffff', 0.3)], [0.5, F.mountains], [1, mixHex(F.mountains, '#ffe0ec', 0.4)]]));
    // snow on the peaks, a soft light down their western faces
    // snow on the high peaks: a soft white over the land above the snow line, fading down
    P.detail(rect(0, 300, span, 110), lin(0, 372, 0, 404, [[0, rgba('#ffffff', 0.9)], [1, rgba('#ffffff', 0)]]), { clip: land });
    P.band(land, Array.from({ length: Math.ceil(span / 20) }, (_, i) => [i * 20, mtnY(i * 20) + 14]), 6, rgba('#ffffff', 0.18));
    // the Queen's palace on a western peak: pink domes, white walls
    const px = 150;
    if (F.palace) {
    const py = mtnY(px) + 6;
    P.detail(rect(px - 22, py - 16, 44, 16), '#fbf2fa');
    for (const [dx, r, h] of [[-16, 5, 26], [16, 5, 26], [0, 8, 36]]) {
      P.detail(rect(px + dx - r * 0.7, py - h + 4, r * 1.4, h - 4), '#fbf2fa');
      P.detail(ell(px + dx, py - h + 4, r, r * 1.1), '#ffb8d4');
    }
    }
    // Windy Canyon's warm cliffs to the east
    const cx = span - 300;
    if (F.cliffs) P.detail(poly(cr([[cx - 120, 470], [cx - 96, 400], [cx - 60, 384], [cx - 30, 410], [cx + 10, 362], [cx + 60, 372], [cx + 100, 404], [cx + 130, 470]], true, 4)), lin(0, 360, 0, 470, [[0, '#f2c4b0'], [1, '#e8b4a8']]));
    if (F.cliffs) for (const dx of [-80, -20, 40, 90]) P.stroke([[cx + dx, 400], [cx + dx + 4, 460]], rgba('#c88a7a', 0.35), 1.4);
    // haze at their feet
    P.detail(rect(0, 440, span, 80), lin(0, 440, 0, 520, [[0, rgba('#fff0f6', 0)], [1, rgba('#fff0f6', 0.85)]]));
  }, { out: OUT, lw: 0 });
}
function fieldsPiece() {
  const span = spanOf(LAYERS.fields);
  const F = FAR;
  return piece(`pm:back:fields:${sig([F.village, F.barn])}`, [0, 420, span, BOTTOM], (P) => {
    const r = rng(77);
    const land = hillPath(fieldY, 0, span);
    P.detail(land, lin(0, 500, 0, 600, [[0, '#e4f2cc'], [1, '#cfe6bc']]));
    // the patchwork: rows of flowers sewn across the hills in soft bands, hedgerows between the patches
    const ROWS = ['#ffd0e2', '#fff0b0', '#e6d6fa', '#ffd8c4', '#d8f0c8'];
    for (let x0 = 0; x0 < span; x0 += 150 + r() * 80) {
      const w = 120 + r() * 70;
      for (let k = 0; k < 4; k++) {
        const pts = [];
        for (let x = x0; x <= x0 + w; x += 10) pts.push([x, fieldY(x) + 8 + k * 9]);
        P.band(land, pts, 4.2, rgba(ROWS[(Math.floor(x0 / 150) + k) % ROWS.length], 0.9));
      }
      const hedge = [];
      for (let y = 0; y < 50; y += 6) hedge.push([x0 + w + 6 + Math.sin(y) * 1.5, fieldY(x0 + w + 6) + 4 + y]);
      for (const [hx, hy] of hedge) P.detail(ell(hx, hy, 4, 3.2), rgba('#9ccc8a', 0.9), { clip: land });
    }
    // a path winding over the hills
    const path = [];
    for (let x = 0; x <= span; x += 12) path.push([x, fieldY(x) + 30 + Math.sin(x * 0.01) * 10]);
    P.band(land, path, 3, rgba('#f6e6cc', 0.9));
    // Sprout's roofs to the west and its windmill, standing still
    const vx = FIELD_VILLAGE;
    if (F.village) for (const [dx, c] of [[-60, '#9fb8ff'], [-34, '#ffb38a'], [-8, '#ff9ec0'], [26, '#b9a7ff'], [52, '#ffd38a']]) {
      const gy = fieldY(vx + dx) + 2;
      P.detail(rect(vx + dx - 9, gy - 13, 18, 13), '#fff6ee');
      P.detail(poly([[vx + dx - 11, gy - 13], [vx + dx, gy - 22], [vx + dx + 11, gy - 13]]), c);
      P.detail(rect(vx + dx - 2, gy - 9, 4, 4), '#ffe6a6');
    }
    const wx = vx + 80;
    const wy = fieldY(wx);
    if (F.village) P.detail(poly([[wx - 6, wy + 2], [wx - 4, wy - 34], [wx + 4, wy - 34], [wx + 6, wy + 2]]), '#fff6ee');
    if (F.village) P.detail(poly([[wx - 7, wy - 34], [wx, wy - 42], [wx + 7, wy - 34]]), '#ff9ec0');
    if (F.village) for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + 0.3;
      P.stroke([[wx, wy - 36], [wx + Math.cos(a) * 20, wy - 36 + Math.sin(a) * 20]], '#f2e2ea', 2.4);
    }
    // Clover Hills' red barn to the east, a silo beside it
    const bx = FIELD_BARN;
    const by = fieldY(bx) + 2;
    if (F.barn) {
    P.detail(rect(bx - 16, by - 18, 32, 18), '#e07a6a');
    P.detail(poly([[bx - 19, by - 18], [bx, by - 30], [bx + 19, by - 18]]), '#b85a5a');
    P.detail(rect(bx - 4, by - 10, 8, 10), '#fff4ea');
    P.detail(rect(bx + 22, by - 28, 10, 28), '#f2ece6');
    P.detail(ell(bx + 27, by - 28, 5, 3), '#c8c0d0');
    }
    // little blossom puffs dotted over the fields
    for (let i = 0; i < span / 60; i++) {
      const x = r() * span;
      const y = fieldY(x) + 2;
      P.detail(rect(x - 0.8, y - 7, 1.6, 7), '#c9a090');
      P.detail(ell(x, y - 9, 5, 4.2), r() < 0.6 ? '#ffd6e6' : '#cfeec4');
    }
  }, { out: OUT, lw: 0 });
}
const STREAM = (span) => Array.from({ length: Math.ceil(span / 14) + 1 }, (_, i) => [i * 14, groveY(i * 14) + 22 + Math.sin(i * 0.31) * 6]);
function grovesPiece() {
  const span = spanOf(LAYERS.groves);
  const F = FAR;
  return piece(`pm:back:groves:${sig([F.stream, F.pink])}`, [0, 470, span, BOTTOM], (P) => {
    const r = rng(91);
    const land = hillPath(groveY, 0, span);
    P.detail(land, lin(0, 550, 0, 640, [[0, '#d2efc4'], [1, '#bfe4b0']]));
    // the stream winding along the hills' foot, a little stone bridge over it
    if (F.stream) {
      P.band(land, STREAM(span), 5, rgba('#bfe8f2', 0.95));
      P.band(land, STREAM(span).map(([x, y]) => [x, y - 1.6]), 1.2, rgba('#ffffff', 0.7));
      const bx = Math.round(span * 0.55 / 14) * 14;
      const [, sy] = STREAM(span)[bx / 14];
      P.detail(poly(cr([[bx - 18, sy + 4], [bx - 12, sy - 6], [bx + 12, sy - 6], [bx + 18, sy + 4]], true, 3)), '#ece4f2');
      P.detail(ell(bx, sy + 3, 7, 4), '#a8dcea');
    }
    // blossom groves: scalloped crowns on short trunks, in clumps of two and three
    for (let x = 40; x < span; x += 140 + r() * 120) {
      const n = 2 + Math.floor(r() * 2);
      for (let k = 0; k < n; k++) {
        const tx = x + k * 26 + r() * 8;
        const ty = groveY(tx) + 4;
        const pink = r() < F.pink;
        P.detail(rect(tx - 1.6, ty - 16, 3.2, 16), '#c49a8a');
        P.detail(scallop(tx, ty - 24, 14, 11, 6, Math.round(tx)), pink ? '#ffcfe0' : '#c4e8b8');
        P.detail(scallop(tx - 3, ty - 27, 8, 6, 5, Math.round(tx) + 3), pink ? '#ffe4ee' : '#dcf4d0');
      }
    }
  }, { out: OUT, lw: 0 });
}
// the meadow band right behind the field: tall wildflowers and soft bushes, painted live so they sway
const MEADOW_BAND = (() => {
  const r = rng(515);
  const out = [];
  const span = spanOf(LAYERS.meadow);
  for (let x = 0; x < span; x += 9 + r() * 14) out.push({ x, h: 22 + r() * 34, c: ['#ffc6dc', '#fff0a8', '#e2d2fa', '#ffffff', '#ffd2c0'][Math.floor(r() * 5)], bush: r() < 0.12 });
  return out;
})();
function drawMeadowBand(ctx, ox, dy, width, time, wind) {
  const base = 618 + dy;
  for (const it of MEADOW_BAND) {
    const x = it.x + ox;
    if (x < -30 || x > width + 30) continue;
    if (it.bush) {
      ctx.fillStyle = 'rgba(176,222,168,0.9)';
      for (const [bx, by, br] of [[-10, -8, 11], [8, -9, 12], [0, -16, 11]]) {
        ctx.beginPath();
        ctx.arc(x + bx, base + by + Math.sin(time * 0.8 + it.x) * 0.6, br, 0, TAU);
        ctx.fill();
      }
      continue;
    }
    const lean = Math.sin(time * 0.9 + it.x * 0.13) * 2.2 + (wind ? Math.sin(time * 2.4 + it.x) * 5 : 0);
    ctx.strokeStyle = 'rgba(140,196,140,0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + lean * 0.4, base - it.h * 0.5, x + lean, base - it.h);
    ctx.stroke();
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.arc(x + lean, base - it.h, 3.2, 0, TAU);
    ctx.fill();
  }
  // the band's soft foot, melting into the field's grass
  const g = ctx.createLinearGradient(0, base - 30, 0, base + 30);
  g.addColorStop(0, 'rgba(200,236,190,0)');
  g.addColorStop(1, 'rgba(200,236,190,0.95)');
  ctx.fillStyle = g;
  ctx.fillRect(0, base - 30, width, 60 + 400);
}
export function drawPetalBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isMeadow(map)) return;
  use(map);
  FAR = { ...FAR_DEFAULTS, ...(map.farView ?? {}) };
  const night = map.night ?? 0;
  const wind = Boolean(map.pmWind);
  const camBottom = Math.max(0, map.height - height);
  const dyOf = (f) => -camBottom - (cam.y - camBottom) * f;
  // soft sun rays turning slowly across the sky (by day)
  if (night < 0.6) {
    ctx.save();
    ctx.globalAlpha = 0.07 * (1 - night);
    ctx.translate(width * 0.82, -30);
    ctx.rotate(time * 0.02);
    ctx.fillStyle = '#fff6d8';
    for (let k = 0; k < 9; k++) {
      ctx.rotate(TAU / 9);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-30, 520);
      ctx.lineTo(30, 520);
      ctx.fill();
    }
    ctx.restore();
  }
  const layer = (f, pc) => {
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f * 0.6));
    both(ctx, pc);
    ctx.restore();
  };
  layer(LAYERS.far, farPiece());
  layer(LAYERS.fields, fieldsPiece());
  // the fields' life: chimney smoke rising straight up from Sprout's roofs (no wind to bend it), lit windows at
  // dusk, a balloon that can only go up, twinkles over the flower rows
  {
    const ox = -cam.x * LAYERS.fields;
    const dy = dyOf(LAYERS.fields * 0.6);
    for (const [k, dx] of (FAR.village ? [-60, -8, 52] : []).entries()) {
      const cx = FIELD_VILLAGE + dx + ox;
      if (cx < -20 || cx > width + 20) continue;
      const cy = fieldY(FIELD_VILLAGE + dx) + dy - 20;
      for (let j = 0; j < 4; j++) {
        const u = ((time * 0.18 + j / 4 + k * 0.13) % 1);
        ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - u)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(u * 4 + k) * 1.5, cy - u * 46, 2 + u * 4, 0, TAU);
        ctx.fill();
      }
      if (night > 0.05) glow(ctx, cx, cy + 13, 8, '#ffe6a6', 0.6 * night);
    }
    const bu = (time % 46) / 46;
    const bx = spanOf(LAYERS.fields) * 0.42 + ox;
    if (FAR.balloon && bx > -30 && bx < width + 30) {
      const by = fieldY(spanOf(LAYERS.fields) * 0.42) + dy - 20 - bu * 240;
      ctx.save();
      ctx.globalAlpha = bu > 0.85 ? (1 - bu) / 0.15 : Math.min(1, bu * 8);
      for (let s = 0; s < 4; s++) {
        ctx.fillStyle = s % 2 ? '#ffffff' : '#ff9ec0';
        ctx.beginPath();
        ctx.ellipse(bx - 6 + s * 4, by, 2.6, 9, 0, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(120,90,110,0.7)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 7);
      ctx.lineTo(bx - 3, by + 14);
      ctx.moveTo(bx + 6, by + 7);
      ctx.lineTo(bx + 3, by + 14);
      ctx.stroke();
      ctx.fillStyle = '#c49a6b';
      ctx.fillRect(bx - 3.5, by + 13, 7, 4);
      ctx.restore();
    }
    for (let i = 0; i < 22; i++) {
      const lx = (i * 97.3) % spanOf(LAYERS.fields);
      const sx = lx + ox;
      if (sx < 0 || sx > width) continue;
      const u = ((time * 0.6 + i * 0.41) % 2.2) / 0.4;
      if (u > 1) continue;
      ctx.fillStyle = `rgba(255,255,255,${0.8 * Math.sin(u * Math.PI)})`;
      ctx.beginPath();
      ctx.arc(sx, fieldY(lx) + dy + 10 + (i % 4) * 9, 1.4, 0, TAU);
      ctx.fill();
    }
  }
  layer(LAYERS.groves, grovesPiece());
  // the stream's glints running along it; fireflies' lights in the groves at night
  {
    const ox = -cam.x * LAYERS.groves;
    const dy = dyOf(LAYERS.groves * 0.6);
    const pts = STREAM(spanOf(LAYERS.groves));
    for (let i = 0; i < (FAR.stream ? 16 : 0); i++) {
      const u = ((time * 0.05 + i / 16) % 1);
      const fi = u * (pts.length - 1);
      const [px, py] = pts[Math.floor(fi)];
      const sx = px + ox;
      if (sx < 0 || sx > width) continue;
      ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * Math.sin(time * 3 + i)})`;
      ctx.fillRect(sx, py + dy - 1, 5, 1.2);
    }
    if (night > 0.1) for (let i = 0; i < 18; i++) {
      const lx = (i * 131.7) % spanOf(LAYERS.groves);
      const sx = lx + ox + Math.sin(time * 0.7 + i) * 8;
      if (sx < 0 || sx > width) continue;
      glow(ctx, sx, groveY(lx) + dy - 20 + Math.sin(time + i * 2) * 6, 5, '#fff6a0', night * (0.4 + 0.4 * Math.sin(time * 2.3 + i)));
    }
  }
  if (FAR.band) drawMeadowBand(ctx, -cam.x * LAYERS.meadow, dyOf(LAYERS.meadow * 0.6), width, time, wind);
}

// ---------- Behind the walkers ----------
export function drawPetalGround(ctx, map, cam, width, time) {
  if (!isMeadow(map)) return;
  use(map);
  const wind = Boolean(map.pmWind);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the cherries: the crown behind (breathing a little), the trunk and boughs in front of it
  TREES.forEach(([tx], i) => {
    if (!vis(cam, width, tx - 300, tx + 300)) return;
    const C = CROWNS[tx];
    const u = time * 0.5 + i * 1.9;
    ctx.save();
    ctx.translate(tx, C.foot);
    const sway = wind ? 0.03 * Math.sin(time * 1.6 + i) : 0;
    ctx.transform(1 + 0.01 * Math.sin(u), 0, 0.012 * Math.sin(u * 0.7 + 1) + sway, 1 + 0.012 * Math.sin(u + 0.6), 0, 0);
    both(ctx, blossomCrownPiece(`pm${tx}`, C.s, C.seed));
    ctx.restore();
    both(ctx, cherryPiece(tx));
  });
  // a bough with no big cherry near it grows from a young cherry of its own: a slim trunk down to the floor under it
  // and a small crown (so a ledge drafted in the studio never floats or reads as a plain shelf)
  for (const b of BOUGHS) {
    if (TREES.some(([tx]) => Math.min(Math.abs(tx - b[0]), Math.abs(tx - b[1])) < 70 || (tx > b[0] && tx < b[1]))) continue;
    const cx = Math.round((b[0] + b[1]) / 2);
    if (!vis(cam, width, b[0] - 60, b[1] + 60)) continue;
    const floor = floorUnder(map, cx, b[2]);
    const sd = (cx * 7) % 89;
    ctx.save();
    ctx.translate(cx, b[2] + 6);
    const u = time * 0.5 + cx * 0.01;
    ctx.transform(1 + 0.012 * Math.sin(u), 0, 0.012 * Math.sin(u * 0.7), 1 + 0.012 * Math.sin(u + 0.6), 0, 0);
    both(ctx, blossomCrownPiece(`pmy${cx}`, Math.min(0.75, (b[1] - b[0]) / 320), sd + 1));
    ctx.restore();
    both(ctx, youngCherryPiece(b, floor));
  }
  // the doorways: the views first, the gates frame them
  for (const d of DOORS) {
    if (!vis(cam, width, d.x - 90, d.x + 90)) continue;
    const shift = Math.max(-14, Math.min(14, (d.x - (cam.x + width / 2)) * 0.05));
    ctx.save();
    ctx.clip(openingPath(d));
    ctx.translate(d.x + shift, d.y);
    both(ctx, peekPiece(d.peek));
    ctx.restore();
    if (d.kind === 'hedge') {
      // (the hedge breathes, a slow soft swell, like the plants it's made of)
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(1 + 0.012 * Math.sin(time * 0.9), 1 + 0.016 * Math.sin(time * 0.9 + 0.5));
      both(ctx, gatePiece(d));
      ctx.restore();
    } else at(ctx, gatePiece(d), d.x, d.y);
    if (d.kind === 'chimes') drawChimes(ctx, d, time, wind, map);
  }
  // the giant flower: the stake, the stem, its leaves, the head asleep (breathing, nodding against the stake)
  // (it reaches as far as its leaves do)
  const reach = [STEM?.[0]?.[0] ?? 0, ...LEAVES.flat().filter((_, i) => i % 3 !== 2)];
  if (STEM && vis(cam, width, Math.min(...reach) - 60, Math.max(...reach, HEAD?.x ?? 0) + 200)) {
    if (PLACES.stake != null) {
      // (the stake gives a hair with each nod of the head it holds up)
      ctx.save();
      ctx.translate(PLACES.stake, GY);
      ctx.rotate((map.pmHead?.nodNow ?? 0) * 0.15);
      ctx.translate(-PLACES.stake, -GY);
      both(ctx, stakePiece());
      ctx.restore();
    }
    both(ctx, stemPiece());
    for (const L of LEAVES) drawLeaf(ctx, map, L, time);
    if (HEAD) drawHead(ctx, time, wind, map);
  }
  if (HIVE && vis(cam, width, HIVE.x - 60, HIVE.x + 60)) both(ctx, hivePiece());
  // the lamps, the bush, the climbs
  for (const [i, x] of LAMPS.entries()) if (vis(cam, width, x - 20, x + 20)) at(ctx, lampPiece(), x, groundY(x), Math.sin(time * 0.8 + i * 2) * 0.03);
  if (PLACES.bush != null && vis(cam, width, PLACES.bush - 40, PLACES.bush + 40)) drawBush(ctx, map, time);
  // each wood spot's fallen cherry bough (drawn where the spot is: move the spot, its place comes along). (An ore spot
  // is its own painted mining rock, render/orespot.js: no second rock under it.)
  for (const fx of FALLEN) if (vis(cam, width, fx - 40, fx + 40)) {
    at(ctx, fallenBoughPiece(), fx, GY + 1);
    // now and then one of its last petals lets go and tumbles into the grass
    const u = ((time + fx * 0.01) % 5.5) / 1.2;
    if (u < 1) {
      ctx.save();
      ctx.translate(fx + 22 + u * 6, GY - 18 + u * 18);
      ctx.rotate(u * 5);
      ctx.fillStyle = PETAL[2];
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.4, 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  for (const v of VINES) if (vis(cam, width, v[0] - 20, v[0] + 20)) drawVine(ctx, v, time, wind, map);
  for (const l of LADDERS) if (vis(cam, width, l[0] - 20, l[0] + 20)) both(ctx, ladderPiece(l));
  // the ground and the pond
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, groundPiece(x0, x1));
  if (POND && vis(cam, width, POND.lip0, POND.lip1)) {
    drawWater(ctx, time);
    drawPondRings(ctx, time);
    both(ctx, pondPiece());
    drawCattails(ctx, time);
  }
  drawBlades(ctx, map, cam, width, time);
  drawFlowers(ctx, map, cam, width, time);
  for (const f of FLECKS) {
    if (!vis(cam, width, f.x - 4, f.x + 4)) continue;
    const u = ((time * 0.45 + f.ph) % 2.2) / 0.6;
    if (u > 1) continue;
    const a = Math.sin(u * Math.PI);
    ctx.fillStyle = `rgba(255,250,235,${0.9 * a})`;
    ctx.fillRect(f.x - 0.6, f.y - 2.4 * a, 1.2, 4.8 * a);
    ctx.fillRect(f.x - 2.4 * a, f.y - 0.6, 4.8 * a, 1.2);
  }
  ctx.restore();
}
// A vine hangs from its top with a slow small sway of its own, swinging more while someone climbs it (and, with the
// wind back, on every breath of it).
function drawVine(ctx, v, time, wind, map) {
  const you = map.pmYou;
  const climbing = you && you.rope && Math.abs(you.x - v[0]) < 12 && you.y > v[1] - 4 && you.y < v[2] + 4;
  const st = (map.pmVines ??= new Map());
  const k = st.get(v[0]) ?? 0;
  const want = climbing ? 1 : 0;
  const kk = k + (want - k) * 0.05;
  st.set(v[0], kk);
  const sway = 0.006 * Math.sin(time * 0.9 + v[0]) + kk * 0.03 * Math.sin(time * 3.2) + (wind ? 0.02 * Math.sin(time * 1.8 + v[0]) : 0);
  ctx.save();
  ctx.translate(v[0], v[1]);
  ctx.transform(1, 0, sway, 1, 0, 0);
  ctx.translate(-v[0], -v[1]);
  both(ctx, vinePiece(v));
  ctx.restore();
}
// A leaf dips a little under whoever stands on it and wobbles back up as they step off (and breathes a touch, like
// the plant it's on).
function drawLeaf(ctx, map, L, time) {
  const [x0, x1, y] = L;
  const st = (map.pmLeaves ??= new Map());
  const key = `${x0}:${y}`;
  const on = [map.pmYou, ...(map.pmMobs ?? [])].filter((b) => b && Math.abs(b.y - y) < 3 && b.x > x0 - 10 && b.x < x1 + 10);
  const load = on.reduce((n, b) => n + (b === map.pmYou ? 1 : 0.5), 0);
  const prev = st.get(key) ?? { d: 0, v: 0 };
  prev.v += ((Math.min(1.6, load) * 2.4 - prev.d) * 70 - prev.v * 6) / 60;
  prev.d += prev.v / 60;
  st.set(key, prev);
  const base = stemX(y);
  ctx.save();
  ctx.translate(base, y);
  // the far end dips most: a turn about where it grows from the stem
  const far = (x1 < base ? x0 : x1) - base;
  ctx.rotate((prev.d / Math.abs(far)) * Math.sign(far) + Math.sin(time * 0.7 + x0) * 0.004);
  ctx.translate(-base, -y);
  both(ctx, leafPiece(L));
  ctx.restore();
}
// The bush rustles as someone passes it; the lamps' tulip buds open at dusk and close by day.
function drawBush(ctx, map, time) {
  const you = map.pmYou;
  const near = you && Math.abs(you.x - PLACES.bush) < 30 && Math.abs(you.y - GY) < 6;
  const st = (map.pmBush ??= { k: 0 });
  st.k += ((near ? 1 : 0) - st.k) * 0.08;
  const r = Math.sin(time * 14) * 0.03 * st.k + Math.sin(time * 0.8) * 0.006;
  ctx.save();
  ctx.translate(PLACES.bush, GY);
  ctx.transform(1, 0, r, 1, 0, 0);
  both(ctx, bushPiece());
  ctx.restore();
}
// The head: asleep, it breathes slowly and every so often nods down against the stake and settles; with the wind back
// it lifts, wakes and sways.
function drawHead(ctx, time, wind, map) {
  const st = (map.pmHead ??= { lift: 0, t: time, sneeze: -99, peek: 0 });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  st.lift += ((wind ? 1 : 0) - st.lift) * (1 - Math.exp(-dt * 0.8));
  const nodU = (time % 7.5) / 7.5;
  // a bee buzzing by its face tickles it: it sneezes (a jolt up, petals shaken loose)
  const face = [HEAD.x - 10, HEAD.y + 10];
  if (time - st.sneeze > 6 && (map.pmMobs ?? []).some((m) => m.fly && Math.hypot(m.x - face[0], m.fy - face[1]) < 70)) st.sneeze = time;
  const sn = time - st.sneeze;
  const sneeze = sn < 0.9 ? (sn < 0.35 ? -0.06 * (sn / 0.35) : -0.06 + 0.14 * Math.sin(((sn - 0.35) / 0.55) * Math.PI)) : 0;
  const nod = (nodU > 0.82 ? Math.sin(((nodU - 0.82) / 0.18) * Math.PI) * 0.05 : 0) + sneeze;
  st.nodNow = nod;
  // you near it (up on the high leaves, or right under it): it peeks at you with one eye
  const you = map.pmYou;
  const near = you && Math.abs(you.x - HEAD.x) < 220 && you.y < 420 ? 1 : 0;
  st.peek += (near - st.peek) * 0.04;
  map.pmHeadState = { peek: st.peek, sneeze: sn < 0.9 ? sn : null, yawn: (time % 23) / 23 > 0.9 ? Math.sin((((time % 23) / 23 - 0.9) / 0.1) * Math.PI) : 0 };
  const breath = Math.sin(time * 0.9) * 0.018;
  const tilt = lerp(HEAD.tilt + nod + breath, 0.12 + Math.sin(time * 1.4) * 0.05, ease(st.lift));
  const [tx, ty] = STEM[3];
  ctx.save();
  // the head pivots where the stem ends
  ctx.translate(tx, ty);
  ctx.rotate(tilt - HEAD.tilt);
  ctx.translate(HEAD.x - tx, HEAD.y - ty);
  ctx.rotate(HEAD.tilt);
  const s = 0.74 * (1 + Math.sin(time * 0.9) * 0.008);
  ctx.scale(s, s);
  both(ctx, headPiece(st.lift > 0.5));
  if (st.lift <= 0.5) drawFaceLife(ctx, map.pmHeadState, time);
  ctx.restore();
  // its snores: soft Zs rising from it while it sleeps
  if (st.lift < 0.5) {
    for (let k = 0; k < 3; k++) {
      const u = ((time * 0.3 + k / 3) % 1);
      const zx = HEAD.x + 60 + u * 40 + Math.sin(u * 6 + k) * 6;
      const zy = HEAD.y - 50 - u * 70;
      ctx.save();
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85;
      ctx.font = `italic 700 ${11 + u * 8}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillStyle = PETAL[3];
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.strokeText('z', zx, zy);
      ctx.fillText('z', zx, zy);
      ctx.restore();
    }
  }
  // petals shaken loose by a sneeze, falling straight down
  const since = time - st.sneeze;
  if (since < 2.4) for (let k = 0; k < 6; k++) {
    const u = since / 2.4;
    ctx.save();
    ctx.translate(HEAD.x - 80 + k * 30 + Math.sin(since * 3 + k) * 8, HEAD.y + 40 + u * u * 380);
    ctx.rotate(since * 3 + k);
    ctx.globalAlpha = 1 - u * 0.6;
    ctx.fillStyle = k % 2 ? PETAL[2] : PETAL[1];
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}
// On the sleeping face (in the head's own space, its middle at 0, 0): one eye peeking open at you, a yawn opening
// its little mouth wide, a sneeze screwing its face up.
function drawFaceLife(ctx, f, time) {
  if (!f) return;
  if (f.sneeze != null && f.sneeze < 0.35) {
    // screwed up, about to sneeze: a pink flush
    ctx.fillStyle = 'rgba(255,120,150,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 50, 22, 0, 0, TAU);
    ctx.fill();
  }
  if (f.peek > 0.05) {
    // the right eye: the closed curve lifts into a round eye looking at you (grows from a flat line, never a fade)
    const open = Math.min(1, f.peek * 1.3) * ((time % 3.1) < 0.12 ? 0.1 : 1);
    ctx.fillStyle = GOLD[1];
    ctx.beginPath();
    ctx.ellipse(22, -1, 11, 8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(22, -2, 5, Math.max(0.8, 7 * open), 0, 0, TAU);
    ctx.fill();
    if (open > 0.6) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(20, -5, 1.6, 0, TAU);
      ctx.fill();
    }
  }
  if (f.yawn > 0.02) {
    ctx.fillStyle = '#c85a6a';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 18, 6 + f.yawn * 6, 4 + f.yawn * 10, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}
// The chimes: five little tubes hanging silent; they glint as you come; with the wind back they swing and ring.
function drawChimes(ctx, d, time, wind, map) {
  const k = ease(map.pmDoors?.k?.[d.id] ?? 0);
  for (const [i, cx] of CHIMES.entries()) {
    const x = d.x + cx;
    const y0 = d.y - 84;
    const len = 16 + (i % 2) * 6;
    const a = wind ? Math.sin(time * 3 + i * 1.3) * 0.35 : 0;
    ctx.save();
    ctx.translate(x, y0);
    ctx.rotate(a);
    ctx.strokeStyle = 'rgba(120,90,140,0.8)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 8);
    ctx.stroke();
    const g = ctx.createLinearGradient(-2.5, 0, 2.5, 0);
    g.addColorStop(0, '#fff8d8');
    g.addColorStop(1, '#d8b060');
    ctx.fillStyle = g;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-2.5, 8, 5, len, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (k > 0.2 && Math.sin(time * 2 + i * 1.7) > 0.92) glow(ctx, x, y0 + 12, 8, '#fff6c0', 0.6 * k);
  }
}
function drawWater(ctx, time) {
  const { x1, x2, water, bed } = POND;
  const g = ctx.createLinearGradient(0, water, 0, bed);
  g.addColorStop(0, '#a6e6ee');
  g.addColorStop(1, '#5fb8d0');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x1 + 2, water);
  ctx.lineTo(x2 - 2, water);
  ctx.lineTo(x2 - 18, bed - 2);
  ctx.lineTo(x1 + 18, bed - 2);
  ctx.closePath();
  ctx.fill();
  // still water: slow glints, lily pads resting (a tiny bob), a pink bloom on one
  for (let i = 0; i < 6; i++) {
    const x = x1 + 16 + i * 24 + Math.sin(time * 0.4 + i) * 3;
    ctx.fillStyle = `rgba(255,255,255,${0.45 + 0.3 * Math.sin(time * 1.1 + i * 2)})`;
    ctx.fillRect(x, water + 5 + (i % 3) * 4, 10, 1.4);
  }
  for (const [i, px] of [x1 + 60, x1 + 104, x2 - 34].entries()) {
    const py = water + 0.6 + Math.sin(time * 0.8 + i * 2) * 0.5;
    ctx.fillStyle = GRASS[2];
    ctx.strokeStyle = GRASS[4];
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 3.2, 0, 0.3, TAU - 0.1);
    ctx.lineTo(px, py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (i === 1) {
      ctx.fillStyle = PETAL[2];
      ctx.beginPath();
      ctx.arc(px - 2, py - 3, 3, 0, TAU);
      ctx.fill();
    }
  }
}

// ---------- every frame, in the street pass: where you are, whether the wind is back ----------
export function drawPetalStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isMeadow(map)) return false;
  use(map);
  map.pmWind = Boolean(hero.wind);
  map.pmYou = hero.x != null ? { x: hero.x, y: hero.y ?? GY, rope: Boolean(hero.rope) } : null;
  map.pmMobs = (hero.mobs ?? []).filter((m) => m.hp > 0).map((m) => ({ x: m.x, y: m.def?.fly ? -999 : m.y, fly: m.def?.fly, fy: m.y }));
  return false;
}

// ---------- over it all ----------
export function drawPetalLife(ctx, map, cam, width, height, time) {
  if (!isMeadow(map)) return;
  use(map);
  const night = map.night ?? 0;
  const wind = Boolean(map.pmWind);
  const near = nearness(map, cam, width, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawPetalFall(ctx, cam, width, time);
  drawDew(ctx, cam, width, time, night);
  drawPollen(ctx, cam, width, time, night);
  // the doorways' light spilling out, brighter as you come
  for (const d of DOORS) {
    if (!vis(cam, width, d.x - 80, d.x + 80)) continue;
    const k = ease(near[d.id] ?? 0);
    const breath = 0.85 + 0.15 * Math.sin(time * 1.4 + d.x * 0.01);
    glow(ctx, d.x, d.y - 8, 42, d.light, (0.06 + 0.14 * k) * breath);
    ctx.fillStyle = rgba(d.light, (0.12 + 0.18 * k) * breath);
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 3, (d.open[2] - d.open[0]) * 0.6, 4, 0, 0, TAU);
    ctx.fill();
    // the hedge's clover flowers turn to face you; the stile's little lantern brightens
    if (d.kind === 'stile') glow(ctx, d.x, d.y - 64, 16 + 8 * k, '#ffe6a0', 0.2 + 0.4 * k);
    if (d.kind === 'hedge' && k > 0.05) for (let i = 0; i < 6; i++) glow(ctx, d.x + Math.cos(Math.PI + (i / 5) * Math.PI) * 37, d.y - 64 + Math.sin(Math.PI + (i / 5) * Math.PI) * 40, 6, '#ffffff', 0.5 * k);
  }
  // the hive's warm glow and a slow drip of honey from its foot
  if (HIVE && vis(cam, width, HIVE.x - 60, HIVE.x + 60)) {
    glow(ctx, HIVE.x, (HIVE.top + HIVE.bottom) / 2, 60, '#ffd970', 0.18 + 0.06 * Math.sin(time * 2));
    const u = (time % 5) / 5;
    const dy = u < 0.6 ? u * 8 : 4.8 + (u - 0.6) * 260;
    if (HIVE.bottom + dy < GY - 2) {
      ctx.fillStyle = GOLD[2];
      ctx.beginPath();
      ctx.ellipse(HIVE.x + 9, HIVE.bottom + dy, 2, 2.8, 0, 0, TAU);
      ctx.fill();
    }
    // pollen motes hanging in the still air round the hive (they bob in place: nothing carries them)
    for (let i = 0; i < 8; i++) {
      const mx = HIVE.x - 60 + i * 17;
      const my = HIVE.top + 20 + ((i * 23) % 60) + Math.sin(time * 1.3 + i) * 3;
      ctx.fillStyle = `rgba(255,240,160,${0.5 + 0.3 * Math.sin(time * 2 + i)})`;
      ctx.beginPath();
      ctx.arc(wind ? mx + ((time * 30 + i * 40) % 160) - 40 : mx, my, 1.6, 0, TAU);
      ctx.fill();
    }
  }
  // lamplight at dusk
  if (night > 0.02) {
    LAMPS.forEach((x, i) => {
      if (!vis(cam, width, x - 60, x + 60)) return;
      const b = (0.9 + 0.1 * Math.sin(time * 1.7 + i)) * night;
      glow(ctx, x, groundY(x) - 68, 50, WARM, 0.3 * b);
      glow(ctx, x, groundY(x) - 68, 12, '#fff6dc', 0.7 * b);
    });
  }
  ctx.restore();
  // with the wind back, the petals finally fly
  if (wind) {
    for (let k = 0; k < 8; k++) {
      const u = (time * (0.05 + k * 0.006) + k * 0.17) % 1;
      const sx = width * (1.1 - u * 1.3);
      const sy = height * (0.1 + 0.1 * k) + Math.sin(time * 1.1 + k) * 16 + u * 40;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(time * 0.8 + k);
      ctx.fillStyle = k % 2 ? PETAL[1] : PETAL[2];
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 2.2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}
// ---------- in front of everyone ----------
// Near the view a few big dandelion seeds and pollen motes hanging in the still air (the pond over whoever wades in it
// is the shared water's front, render/water.js), bobbing where they are because no wind carries them (on screen, sliding past a little faster than the
// meadow). When the wind comes back they stream away east with the petals.
const pmod = (a, b) => ((a % b) + b) % b;
export function drawPetalFront(ctx, map, cam, width, height, time) {
  if (!isMeadow(map)) return;
  use(map);
  const night = map.night ?? 0;
  const wind = Boolean(map.pmWind);
  // the near seeds and motes
  const SP = 170;
  const nx = cam.x * 1.45;
  const ny = cam.y * 1.45;
  const dim = 1 - 0.55 * night;
  for (let i = Math.floor((nx - 60) / SP); i * SP < nx + width + 60; i++) {
    const h = pmod(Math.sin(i * 57.31) * 43758.5453, 1);
    const h2 = pmod(h * 8.17 + 0.33, 1);
    const drift = wind ? pmod(time * (60 + h * 40), width + 200) : 0;
    const x = pmod(i * SP + h * SP * 0.8 - nx + drift + 100, width + 200) - 100 + Math.sin(time * (0.5 + h * 0.4) + h2 * 7) * 4;
    const y = pmod(h2 * 1e3 - ny, height + 80) - 40 + Math.sin(time * (0.7 + h * 0.5) + h * 9) * 6;
    if (h > 0.62) {
      // a dandelion seed: a soft round tuft on a short stalk, a little seed under it
      const r = 6.5 + h2 * 3.5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * (0.6 + h * 0.3) + h2 * 5) * 0.25);
      ctx.globalAlpha = 0.62 * dim;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let k = 0; k < 9; k++) {
        const t = -Math.PI * 0.95 + (k / 8) * Math.PI * 0.9;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r * 0.9);
      }
      ctx.moveTo(0, 0);
      ctx.lineTo(0, r * 0.9);
      ctx.stroke();
      ctx.fillStyle = '#c8a878';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.95, 0.9, 1.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba('#ffffff', 0.4);
      ctx.beginPath();
      ctx.arc(0, -r * 0.35, r * 0.75, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      // a pollen mote, glinting now and then
      const tw = 0.5 + 0.5 * Math.sin(time * (1.1 + h) + h2 * 20);
      glow(ctx, x, y, 7 + h2 * 4, GOLD[1], (0.18 + 0.12 * tw) * dim);
      ctx.fillStyle = rgba(GOLD[0], (0.55 + 0.3 * tw) * dim);
      ctx.beginPath();
      ctx.arc(x, y, 1.6 + h2, 0, TAU);
      ctx.fill();
    }
  }
}

export { PLACES };
