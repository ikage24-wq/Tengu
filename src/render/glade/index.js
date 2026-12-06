// Whispering Glade (remade from scratch 2026-12-06 from the player's pick "B, The Poetry Stage", studio/concept/
// whispering-glade-concepts.png, docs/remakes/whispering-glade.md; data/maps.js glade, `painted: 'glade'`).
// Sylvana's sad poetry readings happen here: the glade is an open-air theatre. You come in from Mossy Woods through a
// willow arch on the back row; the flower-step seats go down east (flower chairs on every row, boxes of tissues); the
// dress circle hangs over them on its posts; the box office in the stalls is SOLD OUT (of tissues); the orchestra pit is
// flooded with tears (a music stand sunk in it, sheets of music floating); the root stage under the great drooping stage
// tree, its leaf curtains hung from a catwalk, the backstage door to Sylvana's Bower in the tree's roots (thorned shut
// until the story opens it), the fog machine puffing; the royal box up in the crown with the fairies' hoard; the
// billboard on the lawn: tonight, Ode to a Damp Leaf (part 47). After Chapter 3 the glade sings: the leaves green, the
// flowers lift, the billboard reads A Happy Song (finally).
//   drawGladeBack    the far view (back.js; scenery.js)
//   drawGladeGround  behind the walkers (scenery.js BEHIND_GROUND; the floor is `painted`)
//   drawGladeStreet  (town.js drawStreet, every frame) notes where you and the monsters are, and the story's state
//   drawGladeLife    behind the walkers, over the ground (scenery.js drawCritters): lights, fog, fluttering, sunbeams
//   drawGladeFront   in front of everyone (scenery.js drawSceneFront): the crown's front strands
// Everything still is painted once (bossart/kit.js pieces); only light, water and the moving parts are drawn each frame.
// Every position is read from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, rgba, drawPiece, drawPieceRows } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { layoutOf, POST_IN, BOARD_LEGS } from './layout.js';
import { MOSS, LEAF, LEAF_SING, earthPiece, flowerChairPiece, pitPiece, sheetPiece, stagePiece, trunkPiece, crownPiece, strandPiece, railPiece, curtainPiece, boxPiece, chimePiece, balconyPiece, balconyPostPiece, boxOfficePiece, soldPiece, tissuePiece, billboardPiece, bulbsOf, tissuesPiece, flowersPiece, footlightPiece, lanternPiece, cordPiece, ladderPiece, fogPiece, archPiece, archOpening, woodsPeekPiece, backstagePiece, placePiece } from './pieces.js';
import { drawGladeBack as drawFarBack } from './back.js';

let L = null;
let LKEY = null;
let STRETCHES = [];
let CHAIRS = [];
let TUFTS = [];
let STRANDS = [];
let SHEETS = [];
const isGlade = (map) => map?.look?.painted === 'glade';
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
// Planted (the player, 2026-12-06: "stuff just seems placed there ... with its down outline looks out of place"): a
// prop standing on a floor is cut at the floor line (`cut`, local; PLANT below its foot), its body running on below it,
// so no bottom outline ever shows: it stands in the grass, never on it like a cut-out.
const plant = (ctx, pc, x, y, r = 0, cut = PLANT) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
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
// whether (x, y) is on the turf (a seat row's moss, the stalls, the lawn) rather than a floor of wood or velvet
const onTurf = (x, y) => [...L.SEATS, ...L.STALLS, ...L.LAWN].some(([a, b, fy]) => x >= a && x <= b && Math.abs(fy - y) <= 2);
// the ground line (the map's terrain) under x (on a wall: its top)
function groundAt(x) {
  const t = L.TERRAIN;
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][0] === t[i][0] ? Math.min(t[i - 1][1], t[i][1]) : t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0] || 1);
  return t[t.length - 1][1];
}
const MAPH = (map) => (map.height ?? L.GY + 40) + 160;
// the crown's half width and how far its fingers hang (from the tree's own top)
const CROWN_W = 300;
const CROWN_HANG = 170;
// how far above the trunk's top the crown is centred
const CROWN_LIFT = 90;
// the gap the leaf curtains leave open round the backstage door (each side of the tree)
const CURTAIN_GAP = 80;
// the catwalk's posts stand this far in from its ends (pieces.js railPiece)
const POST_MID = 6;
// a planted prop shows this far below its floor line (the floor's own lip)
const PLANT = 1;
// the spotlight is clamped this far in from the royal box's west end (clear of its cord) and this far under its floor
const SPOT_IN = 72;
const SPOT_DOWN = 22;
const sings = (map) => Boolean(map.glSing);

function use(map) {
  const lay = layoutOf(map);
  if (lay.key === LKEY) return;
  LKEY = lay.key;
  L = lay;
  STRETCHES = [];
  for (let x = -10; x < L.WIDTH + 10; x += 600) STRETCHES.push([x, Math.min(L.WIDTH + 10, x + 600)]);
  const r = rng(61);
  // the flower chairs along each seat row: where the auto lock left them (layout.js), clear of the doors, the spots,
  // the tissues, the lantern, the climbs and the dress circle's posts
  CHAIRS = L.CHAIRS;
  // grass tufts along the stalls and the lawn: they part for whoever passes
  TUFTS = [];
  for (const [a, b, y] of [...L.STALLS, ...L.LAWN]) for (let x = a + 8; x < b - 8; x += 20 + r() * 24) {
    if (L.DOORS.some((d) => d.y === y && Math.abs(d.x - x) < 30)) continue;
    TUFTS.push({ x, y, h: 8 + r() * 8, f: r() < 0.25 ? (r() < 0.5 ? '#ffffff' : '#d8e4ff') : null });
  }
  // and grass tucked round the foot of everything planted in it (in front: its cut foot sits in the grass)
  const foot = (x, half, y = groundAt(x)) => {
    for (const s of [-1, 1]) TUFTS.push({ x: x + s * (half - 1 - r() * 3), y, h: 6 + r() * 5, f: null });
    if (half > 24) for (let k = -half + 14; k < half - 10; k += 16 + r() * 10) TUFTS.push({ x: x + k, y, h: 5 + r() * 4, f: null });
  };
  if (L.BOXOFFICE) foot(L.BOXOFFICE.x, 38);
  if (L.BILLBOARD) for (const dx of [-BOARD_LEGS, BOARD_LEGS]) foot(L.BILLBOARD.x + dx, 9, L.GY);
  for (const [x] of L.LADDERS) foot(x, 11);
  for (const l of L.LANTERNS) foot(l.x - 20, 6);
  if (L.BALCONY) for (const x of [L.BALCONY[0] + POST_IN, L.BALCONY[1] - POST_IN]) foot(x, 10);
  for (const x of L.TISSUES) foot(x, 13);
  for (const [x, y] of L.BERRIES) if (onTurf(x, y)) foot(x, 26, y);
  // the crown's hanging strands (decoration; the climbs are the map's ropes), clear of the cords
  STRANDS = [];
  if (L.TREE) for (let x = L.TREE.x - CROWN_W + 20; x < L.TREE.x + CROWN_W - 20; x += 26 + r() * 20) {
    if (L.CORDS.some(([cx]) => Math.abs(cx - x) < 16)) continue;
    const u = Math.abs(x - L.TREE.x) / CROWN_W;
    STRANDS.push({ x, y: L.TREE.top - CROWN_LIFT + CROWN_HANG * (0.5 + 0.4 * u), len: 40 + r() * 70, ph: r() * TAU, seed: Math.round(x), front: r() < 0.35 && Math.abs(x - L.TREE.x) > 90 });
  }
  // sheets of music floating on the pit
  SHEETS = L.PIT ? [0.3, 0.5, 0.78].map((u, i) => ({ x: lerp(L.PIT.x1, L.PIT.x2, u), ph: i * 2.1 })) : [];
}

// How near you are to each doorway (0 far .. 1 at it), eased: the arch's bluebells and the backstage light brighten.
function nearness(map, cam, width, time) {
  const st = (map.glDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  const you = map.glYou ?? { x: cam.x + width / 2, y: L.GY };
  for (const d of L.DOORS) {
    const want = Math.abs(you.x - d.x) < 120 && Math.abs(you.y - d.y) < 90 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}
// The stage tree's sigh (a 12 s cycle): calm, then the whole crown droops a little and lifts again. 0 calm .. 1 drooped.
// (eased from the clock directly: a fixed speed, so nothing ever jumps)
function sighOf(time) {
  const u = (time % 12) / 12;
  return u < 0.7 ? 0 : Math.sin(((u - 0.7) / 0.3) * Math.PI) ** 2;
}
// The stage tree's fork under the royal box: [span, up, off] (pieces.js trunkPiece), its boughs ending under the box's
// bowed front (FORK_REACH of its half width out, from its middle).
const FORK_REACH = 0.72;
function forkOf(S) {
  if (!L.BOX || !L.TREE) return null;
  const [a, b, y] = L.BOX;
  return [Math.round(((b - a) / 2) * FORK_REACH), y - S[2], Math.round((a + b) / 2 - L.TREE.x)];
}
// A soft contact shadow on the floor under a prop, so nothing floats.
function shade(ctx, x, y, rx, a = 0.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(70,56,96,${a})`);
  g.addColorStop(0.55, `rgba(70,56,96,${a * 0.6})`);
  g.addColorStop(1, 'rgba(70,56,96,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// How far whoever passes pushes a plant on their floor aside (lean in radians, away from them).
function pushed(map, x, y, reach, most) {
  let p = 0;
  for (const m of [...(map.glYou ? [map.glYou] : []), ...(map.glMobs ?? [])]) {
    if (Math.abs(m.y - y) > 8) continue;
    const d = x - m.x;
    if (Math.abs(d) < reach) p += Math.sign(d || 1) * ease(1 - Math.abs(d) / reach) * most;
  }
  return Math.max(-most, Math.min(most, p));
}

// The stage tree's face, in the bark between the catwalk and the backstage door. While the glade weeps: eyes squeezed
// shut under worried brows, rosy cheeks, a wobbly frown that opens into a little "oh" with each sigh, and tears welling
// at the corners and rolling down the bark. After Chapter 3: happy ^ ^ eyes, a round singing mouth, notes floating up.
// (everything runs on the clock at fixed speeds)
const FACE_UP = 124;
const FACE_INK = '#5a4258';
const NOTE_COLS = ['#ff9ec0', '#ffd27a', '#8fd4ac', '#a8c4ff', '#d8a8f0'];
function tearAt(ctx, x, y, r, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = a;
  ctx.beginPath();
  ctx.moveTo(0, -r * 2);
  ctx.quadraticCurveTo(r, -r * 0.8, r, 0);
  ctx.arc(0, 0, r, 0, Math.PI);
  ctx.quadraticCurveTo(-r, -r * 0.8, 0, -r * 2);
  ctx.fillStyle = '#d8eeff';
  ctx.fill();
  ctx.strokeStyle = '#86aed8';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.25, r * 0.32, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function noteAt(ctx, x, y, s, rot, col, a, two) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.globalAlpha = a;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#7a5a78';
  ctx.fillStyle = col;
  const heads = two ? [[-5, 2], [5, 0]] : [[0, 0]];
  for (const [hx, hy] of heads) {
    ctx.beginPath();
    ctx.ellipse(hx, hy, 3.8, 2.8, -0.35, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx + 3.3, hy - 1);
    ctx.lineTo(hx + 3.3, hy - 14);
    ctx.stroke();
  }
  ctx.lineWidth = two ? 3 : 1.6;
  ctx.beginPath();
  if (two) {
    ctx.moveTo(-1.7, -12);
    ctx.lineTo(8.3, -14);
  } else {
    ctx.moveTo(3.3, -14);
    ctx.quadraticCurveTo(10, -11, 8, -5);
  }
  ctx.strokeStyle = col;
  ctx.stroke();
  ctx.restore();
}
function drawTreeFace(ctx, x, y, time, sing, sig) {
  ctx.save();
  ctx.translate(x, y + sig * 3);
  if (sing) ctx.rotate(Math.sin(time * 1.8) * 0.035);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // rosy cheeks
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 28, 10);
    ctx.scale(1, 0.6);
    glow(ctx, 0, 0, 12, '#ff94b0', sing ? 0.65 : 0.5);
    ctx.restore();
  }
  ctx.strokeStyle = FACE_INK;
  for (const s of [-1, 1]) {
    // the eyes: squeezed shut and drooping, or happy arches
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    if (sing) {
      ctx.moveTo(s * 9, 1);
      ctx.quadraticCurveTo(s * 17, -11, s * 25, 1);
    } else {
      ctx.moveTo(s * 9, -5);
      ctx.quadraticCurveTo(s * 17, 3, s * 25, -1);
    }
    ctx.stroke();
    // lashes at the outer corner
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (sing) {
      ctx.moveTo(s * 24, -2);
      ctx.lineTo(s * 28, -5);
    } else {
      ctx.moveTo(s * 24, -1);
      ctx.lineTo(s * 28, 1);
      ctx.moveTo(s * 22, 1);
      ctx.lineTo(s * 25, 4);
    }
    ctx.stroke();
    // the brows: worried (inner ends raised, more so as it sighs), or lifted and happy
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (sing) {
      ctx.moveTo(s * 10, -16);
      ctx.quadraticCurveTo(s * 17, -21, s * 24, -16);
    } else {
      const lift = sig * 2.5;
      ctx.moveTo(s * 8, -19 - lift);
      ctx.quadraticCurveTo(s * 15, -19 - lift, s * 23, -12);
    }
    ctx.stroke();
  }
  // the mouth: a closed path whose lower lip drops as it opens (shut, it's just the line)
  const open = sing ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(time * 3.4)) : sig;
  const top = sing ? 15 : 20;
  const mid = sing ? 17 : 15;
  const mouth = new Path2D();
  mouth.moveTo(-7, top);
  mouth.quadraticCurveTo(0, mid, 7, top);
  mouth.quadraticCurveTo(0, mid + (sing ? 4 : 0) + open * (sing ? 10 : 12), -7, top);
  ctx.fillStyle = '#7a3c5a';
  ctx.fill(mouth);
  if (open > 0.2) {
    ctx.save();
    ctx.clip(mouth);
    ctx.fillStyle = '#ff9ab4';
    ctx.beginPath();
    ctx.ellipse(0, mid + open * (sing ? 10 : 9), 4, 2.6, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.lineWidth = 2;
  ctx.stroke(mouth);
  if (!sing) {
    // tears welling at each outer corner, then rolling down the bark and fading
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const u = (time * 0.3 + (s > 0 ? 0.25 : 0) + k * 0.5) % 1;
      if (u < 0.25) {
        tearAt(ctx, s * 26, 2, 2.8 * ease(u / 0.25), 1);
        continue;
      }
      const v = (u - 0.25) / 0.75;
      const ty = 2 + (v * 0.35 + v * v * 0.65) * 32;
      const tx = s * (26 + v * 3);
      const a = 1 - Math.max(0, (v - 0.7) / 0.3);
      ctx.strokeStyle = `rgba(214,236,255,${0.45 * a})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(s * 26, 3);
      ctx.quadraticCurveTo(s * 27, (3 + ty) / 2, tx, ty - 4);
      ctx.stroke();
      tearAt(ctx, tx, ty, 2.8, a);
    }
  } else {
    // humming: notes floating up out of its mouth, swaying, popping in and fading out
    for (let k = 0; k < 5; k++) {
      const u = (time * 0.25 + k / 5) % 1;
      const side = k % 2 ? 1 : -1;
      const nx = side * (6 + u * 38) + Math.sin(u * 7 + k) * 6;
      const ny = 16 - u * 120;
      const pop = u < 0.12 ? 1 + 2.7 * (u / 0.12 - 1) ** 3 + 1.7 * (u / 0.12 - 1) ** 2 : 1;
      noteAt(ctx, nx, ny, Math.max(0.01, pop), Math.sin(u * 6 + k) * 0.25, NOTE_COLS[k], Math.min(1, (1 - u) * 4), k === 3);
    }
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawGladeGround(ctx, map, cam, width, time) {
  if (!isGlade(map)) return;
  use(map);
  const sing = sings(map);
  const near = nearness(map, cam, width, time);
  const bottom = MAPH(map);
  // (the flowers' sway carried as a phase: its speed changes with the glade's mood, and the clock times a changing
  // speed jumps them; the clock-speed rule)
  const fl = (map.glFlowers ??= { t: time, ph: 0 });
  fl.ph += Math.max(0, Math.min(0.1, time - fl.t)) * (sing ? 1.4 : 0.6);
  fl.t = time;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the earth: the seat rows' stone steps, the turf, the soil
  for (const [x0, x1] of STRETCHES) if (vis(cam, width, x0, x1)) both(ctx, earthPiece(x0, x1, bottom, L.TERRAIN, L.SEATS, L.STAGE, L.GY));
  if (L.PIT && vis(cam, width, L.PIT.x1 - 60, L.PIT.x2 + 60)) both(ctx, pitPiece(L.PIT.x1, L.PIT.x2, L.PIT.water, L.PIT.bed, L.GY));
  // the stage tree's crown (behind everything on the stage), breathing and sighing; then its trunk
  const T = L.TREE;
  const S = L.STAGE;
  const sig = sighOf(time);
  if (T && vis(cam, width, T.x - CROWN_W - 60, T.x + CROWN_W + 60)) {
    ctx.save();
    // (the crown sits up round the royal box: the box is nested in its leaves, the chimes hang from them)
    ctx.translate(T.x, T.top - CROWN_LIFT);
    const u = time * 0.4;
    ctx.transform(1 + 0.008 * Math.sin(u), 0, 0.01 * Math.sin(u * 0.7), 1 + 0.01 * Math.sin(u + 0.4) + sig * 0.03, 0, sig * 6);
    both(ctx, crownPiece(CROWN_W, CROWN_HANG, 5, sing));
    ctx.restore();
    if (S) at(ctx, trunkPiece(S[2] - T.top, sing, forkOf(S)), T.x, S[2]);
    if (S) drawTreeFace(ctx, T.x, S[2] - FACE_UP, time, sing, sig);
    for (const s of STRANDS) if (!s.front) at(ctx, strandPiece(Math.round(s.len / 10) * 10, s.seed, sing), s.x, s.y + sig * 6, Math.sin(time * 0.9 + s.ph) * 0.06);
  }
  // the royal box in the crown, the chimes over the hoard
  if (L.BOX && T && vis(cam, width, L.BOX[0] - 40, L.BOX[1] + 40)) {
    const [a, b, y] = L.BOX;
    // (each on a long thread from a bough in the crown)
    ctx.strokeStyle = 'rgba(138,126,152,0.7)';
    ctx.lineWidth = 0.8;
    for (const [i, u] of [0.5, 0.74, 0.92].entries()) {
      const cx = lerp(a, b, u);
      const cy = y - 92 + i * 8;
      const sw = Math.sin(time * 1.4 + i * 1.7) * 0.08;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 46);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      at(ctx, chimePiece(i), cx, cy, sw);
    }
    both(ctx, boxPiece(a, b, y, T.x));
  }
  // the stage
  if (S && vis(cam, width, S[0] - 80, S[1] + 80)) plant(ctx, stagePiece(S[0], S[1], S[2], L.GY, L.TOES), 0, 0, 0, L.GY + PLANT);
  // the catwalk and its leaf curtains (swaying a hair), the backstage door between them
  if (L.RAIL && S && vis(cam, width, L.RAIL[0] - 40, L.RAIL[1] + 40)) {
    const [a, b, y] = L.RAIL;
    const mid = T ? T.x : (a + b) / 2;
    const drop = S[2] - y - 10;
    for (const d of L.DOORS) if (d.kind === 'backstage') plant(ctx, backstagePiece(!map.glBowerOpen), d.x, d.y);
    // (each one's outer edge hangs behind its post's middle: no sliver of it peeking past the post)
    const tuck = POST_MID;
    for (const [s, x0, w] of [[-1, mid - CURTAIN_GAP, mid - CURTAIN_GAP - a - tuck], [1, mid + CURTAIN_GAP, b - mid - CURTAIN_GAP - tuck]]) {
      ctx.save();
      ctx.translate(x0, y + 10);
      ctx.transform(1, 0, 0.02 * Math.sin(time * 0.7 + s), 1, 0, 0);
      plant(ctx, curtainPiece(s, Math.round(w), Math.round(drop), sing), 0, 0, 0, Math.round(drop) + PLANT);
      ctx.restore();
    }
    plant(ctx, railPiece(a, b, y, S[2], T ? T.x : null), 0, 0, 0, S[2] + PLANT);
  }
  // the fog machine
  for (const f of L.FOG) if (vis(cam, width, f.x - 40, f.x + 40)) {
    shade(ctx, f.x, f.bottom, 28);
    plant(ctx, fogPiece(), f.x, f.bottom);
  }
  // the dress circle
  if (L.BALCONY && vis(cam, width, L.BALCONY[0] - 30, L.BALCONY[1] + 30)) {
    const [a, b, y] = L.BALCONY;
    for (const x of [a + POST_IN, b - POST_IN]) plant(ctx, balconyPostPiece(Math.round(groundAt(x) - y - 4)), x, groundAt(x) + 1);
    both(ctx, balconyPiece(a, b, y));
  }
  // the flower chairs on the rows (swaying on their stems, dancing once it sings, leaning aside for whoever passes),
  // the tissue boxes, the lawn's flowers; each with its shadow
  for (const c of CHAIRS) if (vis(cam, width, c.x - 30, c.x + 30)) {
    shade(ctx, c.x, c.y + 1, 16);
    const sway = sing ? Math.sin(time * 2.2 + c.x * 0.031) * 0.07 : Math.sin(time * 0.8 + c.x * 0.031) * 0.035;
    plant(ctx, flowerChairPiece(c.seed, sing), c.x, c.y + 1, sway + pushed(map, c.x, c.y, 34, 0.32));
  }
  for (const x of L.TISSUES) if (vis(cam, width, x - 20, x + 20)) {
    shade(ctx, x, groundAt(x) + 1, 15);
    plant(ctx, tissuesPiece(Math.round(x)), x, groundAt(x) + 1);
  }
  for (const [i, x] of L.FLOWERS.entries()) if (vis(cam, width, x - 40, x + 40)) {
    const gy = groundAt(x);
    shade(ctx, x + 2, gy + 1, 30, 0.14);
    plant(ctx, flowersPiece(Math.round(x), sing), x, gy + 1, Math.sin(fl.ph + i) * (sing ? 0.06 : 0.03) + pushed(map, x, gy, 44, 0.3));
  }
  // the box office, the billboard and its ladder
  if (L.BOXOFFICE && vis(cam, width, L.BOXOFFICE.x - 60, L.BOXOFFICE.x + 60)) {
    shade(ctx, L.BOXOFFICE.x, groundAt(L.BOXOFFICE.x) + 1, 52);
    plant(ctx, boxOfficePiece(), L.BOXOFFICE.x, groundAt(L.BOXOFFICE.x) + 1);
  }
  if (L.BILLBOARD && L.BOARDTOP && vis(cam, width, L.BILLBOARD.x - 170, L.BILLBOARD.x + 170)) {
    for (const dx of [-BOARD_LEGS, BOARD_LEGS]) shade(ctx, L.BILLBOARD.x + dx, L.GY + 1, 26);
    plant(ctx, billboardPiece(L.BOARDTOP[2] - L.GY, 0, sing), L.BILLBOARD.x, L.GY);
  }
  for (const [x, t, bt] of L.LADDERS) if (vis(cam, width, x - 20, x + 20)) plant(ctx, ladderPiece(bt - t), x, t, 0, bt - t + PLANT);
  // the climbing cords: the bell-pull to the dress circle, the curtain cords, the sandbag rope
  for (const [x, t, bt] of L.CORDS) {
    if (!vis(cam, width, x - 20, x + 20)) continue;
    const kind = L.BALCONY && t === L.BALCONY[2] ? 'velvet' : L.BOX && t === L.BOX[2] ? 'hemp' : 'gold';
    plant(ctx, cordPiece(bt - t, kind), x, t, Math.sin(time * 0.8 + x) * 0.006, bt - t + PLANT);
  }
  // the footlights and the lantern
  for (const f of L.FOOTLIGHTS) if (vis(cam, width, f.x - 20, f.x + 20)) {
    shade(ctx, f.x, groundAt(f.x) + 1, 12);
    plant(ctx, footlightPiece(), f.x, groundAt(f.x) + 1);
  }
  for (const l of L.LANTERNS) if (vis(cam, width, l.x - 30, l.x + 40)) {
    shade(ctx, l.x - 20, groundAt(l.x) + 1, 16);
    plant(ctx, lanternPiece(groundAt(l.x) - l.y + 12), l.x - 20, groundAt(l.x) + 1);
  }
  // the arch to the woods: the view through it first, then the arch
  for (const d of L.DOORS) {
    if (d.kind !== 'arch' || !vis(cam, width, d.x - 80, d.x + 80)) continue;
    const shift = Math.max(-10, Math.min(10, (d.x - (cam.x + width / 2)) * 0.04));
    ctx.save();
    ctx.clip(archOpening(d.x, d.y));
    ctx.translate(d.x + shift, d.y);
    both(ctx, woodsPeekPiece());
    ctx.restore();
    glow(ctx, d.x, d.y - 44, 54, d.light ?? '#ffffff', 0.15 + 0.25 * ease(near[d.id] ?? 0));
    // (planted: cut at the floor line, its feet and their moss go into the ground)
    plant(ctx, archPiece(), d.x, d.y);
  }
  // each gathering spot's place
  for (const [list, kind] of [[L.BERRIES, 'fruit'], [L.SILK, 'fiber'], [L.HIVES, 'honey'], [L.BELLS, 'bell']]) for (const [x, y] of list) if (vis(cam, width, x - 40, x + 40)) {
    if (kind !== 'honey') shade(ctx, x, y + 1, 32);
    if (kind === 'fruit' && onTurf(x, y)) plant(ctx, placePiece(kind, Math.round(x)), x, y + 1);
    else if (kind === 'honey') at(ctx, placePiece(kind, Math.round(x)), x, y + 1);
    else plant(ctx, placePiece(kind === 'fruit' ? 'fruitbowl' : kind, Math.round(x)), x, y + 1);
  }
  drawTufts(ctx, map, cam, width, time);
  ctx.restore();
}
// Grass tufts that part for whoever passes (you, or a monster on the same floor), and spring back.
function drawTufts(ctx, map, cam, width, time) {
  const movers = [...(map.glYou ? [map.glYou] : []), ...(map.glMobs ?? [])];
  ctx.lineCap = 'round';
  for (const t of TUFTS) {
    if (!vis(cam, width, t.x - 10, t.x + 10)) continue;
    let lean = Math.sin(time * 1.3 + t.x * 0.05) * 0.08;
    for (const m of movers) {
      if (Math.abs(m.y - t.y) > 6) continue;
      const d = t.x - m.x;
      if (Math.abs(d) < 26) lean += Math.sign(d || 1) * (1 - Math.abs(d) / 26) * 0.7;
    }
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
    ctx.strokeStyle = rgba(MOSS[4], 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = MOSS[3];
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

// ---------- every frame, in the street pass: where you and the monsters are, and the story's state ----------
export function drawGladeStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isGlade(map)) return false;
  use(map);
  map.glYou = hero.x != null ? { x: hero.x, y: hero.y ?? L.GY } : null;
  map.glMobs = (hero.mobs ?? []).filter((m) => m.hp > 0 && !m.def?.fly).map((m) => ({ x: m.x, y: m.y }));
  map.glSing = Boolean(hero.gladeSings);
  map.glBowerOpen = Boolean(hero.bowerOpen);
  return false;
}

// ---------- the far view ----------
export function drawGladeBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isGlade(map)) return;
  use(map);
  drawFarBack(ctx, cam, width, height, time, map, L, sings(map));
}

// The spotlight: a little brass lamp clamped to the royal box's front, turning to follow its pool of light. It sweeps
// slowly across the stage; step onto the stage and it finds you and follows you (eased).
function drawSpot(ctx, map, time, night, sing) {
  const S = L.STAGE;
  const ox = L.BOX[0] + SPOT_IN;
  const oy = L.BOX[2] + SPOT_DOWN;
  const st = (map.glSpot ??= { t: time, x: (S[0] + S[1]) / 2, ph: 0 });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  st.ph += dt * (sing ? 0.45 : 0.2);
  const you = map.glYou;
  const onStage = you && Math.abs(you.y - S[2]) < 6 && you.x > S[0] && you.x < S[1];
  const want = onStage ? you.x : lerp(S[0] + 90, S[1] - 90, 0.5 + 0.5 * Math.sin(st.ph));
  st.x += (want - st.x) * (1 - Math.exp(-dt * (onStage ? 3 : 1.5)));
  const tx = st.x;
  const ty = S[2];
  const ang = Math.atan2(ty - oy, tx - ox);
  const col = sing ? '#ffd88a' : '#ffe2a8';
  const a = (sing ? 0.3 : 0.24) + 0.14 * night;
  // the beam: narrow at the lamp, wide at the floor, a soft wide haze round a brighter core
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  for (const [w0, w1, k] of [[8, 66, 0.5], [4, 40, 1]]) {
    const g = ctx.createLinearGradient(ox, oy, tx, ty);
    g.addColorStop(0, rgba(col, a * k * 1.3));
    g.addColorStop(1, rgba(col, a * k * 0.6));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ox + nx * w0, oy + ny * w0);
    ctx.lineTo(tx + nx * w1, ty + ny * w1 * 0.2);
    ctx.quadraticCurveTo(tx, ty + 8, tx - nx * w1, ty - ny * w1 * 0.2);
    ctx.lineTo(ox - nx * w0, oy - ny * w0);
    ctx.closePath();
    ctx.fill();
  }
  // its pool on the deck
  ctx.save();
  ctx.translate(tx, ty - 1);
  ctx.scale(1, 0.2);
  glow(ctx, 0, 0, 60, col, a * 2.2);
  ctx.restore();
  // the lamp: a bracket, then a round brass can turned to its beam, its lens lit
  ctx.save();
  ctx.translate(ox, oy);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7a5a48';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -SPOT_DOWN + 4);
  ctx.lineTo(0, -2);
  ctx.stroke();
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.quadraticCurveTo(-11, 0, -8, 6);
  ctx.lineTo(6, 7.5);
  ctx.quadraticCurveTo(9, 0, 6, -7.5);
  ctx.closePath();
  const b = ctx.createLinearGradient(0, -8, 0, 8);
  b.addColorStop(0, '#f4d898');
  b.addColorStop(1, '#c08a50');
  ctx.fillStyle = b;
  ctx.fill();
  ctx.strokeStyle = '#7a5a48';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = sing ? '#fff6dc' : '#f0f6ff';
  ctx.beginPath();
  ctx.ellipse(7, 0, 2.6, 7, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  glow(ctx, ox + Math.cos(ang) * 8, oy + Math.sin(ang) * 8, 16, col, 0.5 + 0.3 * night);
}

// ---------- over it all (behind the walkers) ----------
export function drawGladeLife(ctx, map, cam, width, height, time) {
  if (!isGlade(map)) return;
  use(map);
  const night = map.night ?? 0;
  const sing = sings(map);
  const near = nearness(map, cam, width, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // the footlights' glow, the lantern's bell, the backstage door's warm light breathing
  for (const [i, f] of L.FOOTLIGHTS.entries()) if (vis(cam, width, f.x - 40, f.x + 40)) {
    const gy = groundAt(f.x);
    glow(ctx, f.x, gy - 12, 22 + night * 16, '#fff2c8', 0.45 + 0.3 * night + 0.08 * Math.sin(time * 2 + i));
    glow(ctx, f.x, gy - 40, 60, '#fff6dc', 0.08 + 0.12 * night);
  }
  for (const l of L.LANTERNS) if (vis(cam, width, l.x - 40, l.x + 40)) glow(ctx, l.x, l.y, 18 + night * 14, '#d8e6ff', 0.35 + 0.45 * night + 0.1 * Math.sin(time * 1.6));
  for (const d of L.DOORS) {
    if (!vis(cam, width, d.x - 60, d.x + 60)) continue;
    const k = ease(near[d.id] ?? 0);
    if (d.kind === 'backstage') glow(ctx, d.x, d.y - 64, 18 + k * 8, '#fff0c8', (map.glBowerOpen ? 0.45 : 0.2) + 0.15 * Math.sin(time * 1.2) + 0.25 * k);
    if (d.kind === 'arch') for (const dx of [-34, 34]) glow(ctx, d.x + dx, d.y - 70, 10 + k * 8, '#d8e4ff', 0.25 + 0.4 * k + 0.2 * night);
  }
  // the spotlight from the royal box: sweeping the stage, or following you on it; warmer and livelier once it sings,
  // brighter at night
  if (L.BOX && L.STAGE && vis(cam, width, L.STAGE[0] - 80, L.STAGE[1] + 80)) drawSpot(ctx, map, time, night, sing);
  // the billboard's bulbs twinkling round its frame, a corner of its poster lifting in the breeze
  if (L.BILLBOARD && L.BOARDTOP && vis(cam, width, L.BILLBOARD.x - 170, L.BILLBOARD.x + 170)) {
    const top = L.BOARDTOP[2];
    for (const [i, [bx, by]] of bulbsOf(0).entries()) {
      const on = 0.5 + 0.5 * Math.sin(time * 3 - i * 0.6);
      ctx.fillStyle = `rgba(255,${226 + Math.round(on * 20)},${160 + Math.round(on * 60)},${0.5 + 0.5 * on})`;
      ctx.beginPath();
      ctx.arc(L.BILLBOARD.x + bx, top + by, 2.6, 0, TAU);
      ctx.fill();
      if (night > 0.1) glow(ctx, L.BILLBOARD.x + bx, top + by, 8, '#fff0c0', night * 0.5 * on);
    }
    const lift = Math.max(0, Math.sin(time * 0.9)) ** 3;
    const cx = L.BILLBOARD.x + 138;
    const cy = top + 138;
    ctx.fillStyle = sing ? '#fff2dc' : '#e2dcf0';
    ctx.strokeStyle = 'rgba(158,126,106,0.8)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 14, cy);
    ctx.quadraticCurveTo(cx - 8 - lift * 4, cy - 6 - lift * 8, cx, cy - 14 - lift * 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // the box office's SOLD OUT card swinging on its strings, a tissue waving out of the window
  if (L.BOXOFFICE && vis(cam, width, L.BOXOFFICE.x - 60, L.BOXOFFICE.x + 60)) {
    const x = L.BOXOFFICE.x;
    const y = groundAt(x);
    at(ctx, soldPiece(), x, y - 96, Math.sin(time * 1.2) * 0.07);
    at(ctx, tissuePiece(), x + 14, y - 40, -0.4 + Math.sin(time * 3.1) * 0.35);
  }
  // a tissue fluttering out of each box on the rows
  for (const [i, x] of L.TISSUES.entries()) if (vis(cam, width, x - 20, x + 20)) at(ctx, tissuePiece(), x, groundAt(x) - 11, Math.sin(time * 2.4 + i * 1.3) * 0.3, 0.9);
  // the fog machine's mist rising up the column (its light at night), puffing now and then
  for (const f of L.FOG) {
    if (!vis(cam, width, f.x - 60, f.x + 60)) continue;
    const puff = Math.max(0, Math.sin(time * 0.8)) ** 2;
    for (let i = 0; i < 10; i++) {
      const u = (time * 0.12 + i / 10) % 1;
      const y = lerp(f.bottom - 34, f.top, u);
      const x = f.x + Math.sin(u * 6 + i) * (6 + u * f.w * 0.5);
      const r = 12 + u * 26 + puff * 4;
      // (soft puffs, fading out to their edge: never flat discs)
      glow(ctx, x, y, r, '#f4f0fc', (0.5 + puff * 0.15) * Math.min(1, u * 6, (1 - u) * 3));
    }
  }
  // sheets of music bobbing on the pit
  if (L.PIT && vis(cam, width, L.PIT.x1, L.PIT.x2)) for (const s of SHEETS) at(ctx, sheetPiece(), s.x + Math.sin(time * 0.4 + s.ph) * 10, L.PIT.water - 1 + Math.sin(time * 1.3 + s.ph) * 1.2, Math.sin(time * 0.7 + s.ph) * 0.1);
  // ripples spreading on the pit where drips fall in
  if (L.PIT && vis(cam, width, L.PIT.x1, L.PIT.x2)) {
    const P = L.PIT;
    for (let k = 0; k < 4; k++) {
      const t = time * 0.3 + k / 4;
      const u = t % 1;
      const h = (Math.sin(Math.floor(t) * 12.9898 + k * 78.233) * 43758.5453) % 1;
      const x = lerp(P.x1 + 40, P.x2 - 40, Math.abs(h));
      // the drip falling in first, then the rings
      if (u < 0.12) {
        ctx.fillStyle = `rgba(222,240,255,${0.9 * (1 - u / 0.12) + 0.1})`;
        ctx.beginPath();
        ctx.ellipse(x, P.water - 26 + (u / 0.12) ** 2 * 30, 1.6, 2.4, 0, 0, TAU);
        ctx.fill();
        continue;
      }
      const v = (u - 0.12) / 0.88;
      ctx.lineWidth = 1.4;
      // (in the water's lit top band, just under the surface line)
      for (const [f, a] of [[1, 0.8], [0.55, 0.55]]) {
        const rx = (3 + ease(v) * 30) * f;
        ctx.strokeStyle = `rgba(255,255,255,${a * (1 - v)})`;
        ctx.beginPath();
        ctx.ellipse(x, P.water + 5, rx, rx * 0.2, 0, 0, TAU);
        ctx.stroke();
      }
    }
  }
  // sunbeams slanting down through the glade, shimmering, and the dappled light they lay on the floors (by day)
  if (night < 0.95) {
    const k = 1 - night;
    const b0 = Math.floor((cam.x - 200) / 260);
    for (let i = b0; i < b0 + width / 260 + 3; i++) {
      const bx = i * 260 + ((i * 97) % 90);
      const a = (0.09 + 0.07 * Math.sin(time * 0.9 + i * 1.9) + 0.04 * Math.sin(time * 2.3 + i)) * k;
      const top = L.GY - 560;
      const g = ctx.createLinearGradient(0, top, 0, L.GY);
      g.addColorStop(0, 'rgba(255,255,250,0)');
      g.addColorStop(0.3, `rgba(255,252,240,${a})`);
      g.addColorStop(1, `rgba(255,252,240,${a * 0.6})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, top);
      ctx.lineTo(bx + 50, top);
      ctx.lineTo(bx - 80, L.GY);
      ctx.lineTo(bx - 170, L.GY);
      ctx.closePath();
      ctx.fill();
      for (let j = 0; j < 5; j++) {
        const dx = bx - 140 + j * 18 + Math.sin(time * 0.8 + i + j) * 6;
        ctx.fillStyle = `rgba(255,252,236,${(0.18 + 0.16 * Math.sin(time * 1.6 + j * 2 + i)) * k})`;
        ctx.beginPath();
        ctx.ellipse(dx, groundAt(dx) + 3, 8 + (j % 2) * 4, 2.2, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  // petals and leaves drifting down (paler while it weeps, flowers once it sings), motes by day, fireflies at night
  const pal = sing ? LEAF_SING : LEAF;
  const r0 = Math.floor(cam.x / 120);
  for (let i = r0 - 1; i < r0 + width / 120 + 2; i++) {
    const h = ((i * 7919) % 97) / 97;
    const u = (time * (0.04 + h * 0.03) + h) % 1;
    const x = i * 120 + 30 + Math.sin(u * 9 + h * 6) * 26;
    const y = L.GY - 600 + u * 600;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(u * 7 + h) * 1.2);
    ctx.scale(1, Math.abs(Math.cos(u * 11 + h * 3)) * 0.7 + 0.3);
    ctx.globalAlpha = Math.min(1, (1 - u) * 6, u * 10);
    ctx.fillStyle = i % 3 === 0 ? (sing ? '#ffd8e8' : '#f4f0fc') : pal[2];
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 2.2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    const mx = i * 120 + 70 + Math.sin(time * 0.3 + i) * 30;
    const my = L.GY - 80 - h * 400 + Math.sin(time * 0.5 + i * 2) * 20;
    if (night < 0.5) {
      ctx.fillStyle = `rgba(255,255,240,${(0.35 + 0.3 * Math.sin(time + i)) * (1 - night)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.3, 0, TAU);
      ctx.fill();
    }
    if (night > 0.05) glow(ctx, mx, my + 60, 7, '#e8f0ff', night * (0.5 + 0.5 * Math.sin(time * 2.2 + i)));
  }
  ctx.restore();
}

// ---------- in front of everyone (scenery.js drawSceneFront) ----------
// A few of the stage tree's strands hang in front of whoever stands on the catwalk and the stage.
export function drawGladeFront(ctx, map, cam, width, height, time) {
  if (!isGlade(map)) return;
  use(map);
  const sing = sings(map);
  const sig = sighOf(time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const s of STRANDS) if (s.front && vis(cam, width, s.x - 10, s.x + 10)) at(ctx, strandPiece(Math.round(s.len / 10) * 10, s.seed, sing), s.x, s.y + sig * 6, Math.sin(time * 0.9 + s.ph) * 0.06);
  ctx.restore();
}
