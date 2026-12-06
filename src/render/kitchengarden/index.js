// Lady Chanterelle's Kitchen Garden (Rootwood Hollow's second room, her boss room; rebuilt 2026-11-29 from the
// player's OK'd concept in place of Capper's Garden; data/maps.js hollow2, `painted: 'kitchengarden'`): a root
// cellar under the oldest tree where the prim badger keeps her garden, tidy to a fault, for visitors who never
// come. Flat and open, her whole fight played on its floor.
//   drawKitchenBack    the cellar itself (scenery.js, in place of a sky): the earthen walls knitted with his
//                      roots, the root ceiling, the crack of light high in the middle
//   drawKitchenGround  behind the walkers (BEHIND_GROUND; the floor is painted): her potting shed in the west
//                      root wall (round green door, lit window and window box, bark shingles, her tools hung
//                      up, bunting), her raised beds stepping up the back wall (GOOD and BAD! stakes), tea
//                      laid for two by the shed (one cup used, one never) and her sign, the barrow, the
//                      drying strings, the root door east, jam-jar lanterns of fireflies on the hanging
//                      roots, the shaft of light, the floor; and over it all, the light of her day: pale
//                      morning, warm afternoon, the low gold of harvest, turning as her fight's phases do
//                      (map.kgDay, 0..2, eased by world/chanterelle.js)
//   drawKitchenLedge   her potting shelf ('kgShelf') and drying rack ('kgRack') (terrain.js)
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, drawPiece } from '../bossart/kit.js';

const ID = 'hollow2';
const G = 540;
const OUT = '#3a2214';
const WOOD = ['#d8a46a', '#b07e4a', '#8a5a34', '#5e3a22', '#3a2214'];
const BARK = ['#a8744a', '#8a5a34', '#6a4226', '#4a2a16', '#2e1a0e'];
const MOSS = ['#c4e89a', '#8ac86a', '#5a9a48', '#36602e'];
const CAP = ['#fff2bc', '#ffd270', '#f4aa3e', '#c87a26', '#8a4e16'];
const TOAD = ['#ffc4b4', '#f46a56', '#d23e34', '#8e2228'];
const CREAM = ['#fffdf4', '#fff2d8', '#ead8b4', '#b89a72'];
const RUST = ['#f4a27a', '#d8683a', '#a8462a', '#6e2a1a'];
const TERRA = ['#f0a070', '#d07848', '#a85a34', '#6e3a20'];
// where things stand
const SHED = { x: 0, w: 290 };
const TEA = 360;
const SIGN = 452;
const BEDS = { x0: 500, x1: 1040 };
const BARROW = 1066;
const DOOR = 1352;
const STRINGS = [[1110, 300, 1340, 300], [1100, 338, 1350, 344]];
const LANTERNS = [[150, 292, 70], [470, 318, 96], [930, 306, 86], [1236, 262, 50]];
const HANG = [[60, 250, 0], [330, 300, 1], [610, 270, 2], [800, 330, 1], [1010, 280, 0], [1180, 230, 2], [1390, 260, 1]];

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, x, y, pc) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mixC = (a, b, k) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a);
  const [r2, g2, b2] = p(b);
  const f = (u, v) => Math.round(u + (v - u) * k);
  return `rgb(${f(r1, r2)},${f(g1, g2)},${f(b1, b2)})`;
};

// ---------- Little painters (in a piece's Painter) ----------
// a golden chanterelle standing on (x, y), s its cap's half width
function chantyP(P, x, y, s, tilt = 0) {
  const c = Math.cos(tilt);
  const sn = Math.sin(tilt);
  const T = (px, py) => [x + px * c - py * sn, y + px * sn + py * c];
  const top = -s * 1.2;
  const rim = top - s * 0.7;
  P.add(poly(cr([T(-s * 0.22, 0), T(-s * 0.3, top * 0.5), T(-s * 0.32, top), T(s * 0.32, top), T(s * 0.3, top * 0.5), T(s * 0.22, 0)], true, 3)), lin(x - s * 0.3, 0, x + s * 0.3, 0, [[0, CAP[1]], [1, CAP[3]]]), true, { lw: Math.max(0.6, s * 0.12), lc: CAP[4] });
  const cap = poly(cr([T(-s * 0.32, top), T(-s * 0.8, top - s * 0.3), T(-s * 1.1, rim), T(-s * 0.5, rim + s * 0.2), T(0, rim + s * 0.12), T(s * 0.5, rim + s * 0.2), T(s * 1.1, rim), T(s * 0.8, top - s * 0.3), T(s * 0.32, top)], true, 4));
  P.add(cap, lin(x - s, 0, x + s, 0, [[0, CAP[2]], [0.45, CAP[1]], [1, CAP[3]]]), true, { lw: Math.max(0.6, s * 0.12), lc: CAP[4] });
  for (const q of [-0.6, 0, 0.6]) P.stroke([T(q * s, rim + s * 0.15), T(q * s * 0.3, top)], rgba('#a05a18', 0.5), Math.max(0.4, s * 0.06), { clip: cap });
  P.add(ell(...T(0, rim), s * 1.08, s * 0.22, tilt), CAP[0], true, { lw: Math.max(0.5, s * 0.09), lc: CAP[3] });
}
// a red toadstool with cream spots standing on (x, y)
function toadP(P, x, y, s) {
  const top = y - s * 1.05;
  P.add(poly(cr([[x - s * 0.3, y], [x - s * 0.36, y - s * 0.4], [x - s * 0.26, top], [x + s * 0.26, top], [x + s * 0.36, y - s * 0.4], [x + s * 0.3, y]], true, 3)), lin(x - s * 0.3, 0, x + s * 0.3, 0, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: Math.max(0.6, s * 0.1), lc: CREAM[3] });
  const cap = poly(cr([[x - s, top + s * 0.05], [x - s * 0.9, top - s * 0.6], [x, top - s * 0.92], [x + s * 0.9, top - s * 0.6], [x + s, top + s * 0.05], [x, top + s * 0.22]], true, 5));
  P.add(cap, rad(x - s * 0.3, top - s * 0.5, s * 1.3, [[0, TOAD[1]], [0.6, TOAD[2]], [1, TOAD[3]]]), true, { lw: Math.max(0.6, s * 0.12), lc: TOAD[3] });
  for (const [dx, dy, r] of [[-0.5, -0.3, 0.16], [0.08, -0.6, 0.18], [0.55, -0.22, 0.13], [-0.1, -0.12, 0.1]]) P.detail(ell(x + dx * s, top + dy * s, r * s, r * s * 0.8), CREAM[0], { clip: cap });
  P.detail(ell(x - s * 0.4, top - s * 0.5, s * 0.26, s * 0.09, -0.5), rgba('#fff0e8', 0.55), { clip: cap });
}
// a terracotta pot with a sprig in it
function potP(P, x, y, s, plant) {
  P.add(poly([[x - s * 0.9, y - s * 1.6], [x + s * 0.9, y - s * 1.6], [x + s * 0.65, y], [x - s * 0.65, y]]), lin(x - s, 0, x + s, 0, [[0, TERRA[1]], [0.4, TERRA[0]], [1, TERRA[2]]]), true, { lw: 1, lc: TERRA[3] });
  P.add(poly([[x - s, y - s * 1.9], [x + s, y - s * 1.9], [x + s, y - s * 1.5], [x - s, y - s * 1.5]]), TERRA[1], true, { lw: 1, lc: TERRA[3] });
  if (plant === 'chanty') chantyP(P, x, y - s * 1.9, s * 0.6);
  else if (plant === 'toad') toadP(P, x, y - s * 1.9, s * 0.6);
  else for (const a of [-0.6, 0, 0.6]) P.add(ell(x + Math.sin(a) * s * 0.7, y - s * 2.4 - Math.cos(a) * s * 0.5, s * 0.34, s * 0.62, a), MOSS[1], true, { lw: 0.7, lc: MOSS[3] });
}

// ---------- Pieces ----------
const TILE = { w: 350, h: 340 };
function wallPiece(v) {
  return piece(`kg:wall${v}`, [0, 0, TILE.w, TILE.h], (P) => {
    // strata, soft and warm; pebbles; fine root hairs
    for (let i = 0; i < 6; i++) {
      const y = 16 + i * 56 + hash(v * 9 + i) * 18;
      const pts = [];
      for (let x = -10; x <= TILE.w + 10; x += 25) pts.push([x, y + Math.sin(x / 80 + i * 1.3 + v) * 6]);
      P.stroke(cr(pts, false, 4), rgba(hash(v + i) < 0.5 ? '#2a160e' : '#c89466', 0.14), 2 + hash(i * 3 + v) * 3);
    }
    for (let i = 0; i < 18; i++) {
      const x = hash(v * 31 + i) * TILE.w;
      const y = hash(v * 17 + i * 7) * TILE.h;
      P.detail(ell(x, y, 2 + hash(i + v) * 4, 1.6 + hash(i * 5) * 2.6, hash(i) * 3), rgba(hash(i * 11) < 0.5 ? '#a8805e' : '#2a1610', 0.22));
    }
    for (let i = 0; i < 5; i++) {
      const x = hash(v * 53 + i) * TILE.w;
      const y = hash(v * 29 + i * 3) * TILE.h;
      P.stroke(cr([[x, y], [x + 10, y + 14], [x + 4, y + 30], [x + 16, y + 46]], false, 4), rgba('#2e1a0e', 0.25), 1.2);
    }
  }, { out: OUT, lw: 0 });
}
function rootStrandPiece(len, v) {
  return piece(`kg:strand${len}_${v}`, [-14, 0, 14, len + 10], (P) => {
    const pts = cr([[0, 0], [4 * (v - 1), len * 0.3], [-3, len * 0.62], [2, len]], false, 5);
    P.add(poly(ribbon(pts, (u) => 4.4 * (1 - u) + 1.2, { n: 18 })), lin(-5, 0, 5, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.2 });
    P.stroke(pts.slice(0, -2), rgba('#d8a46a', 0.3), 0.9);
    if (v !== 1) P.add(ell(3, len * 0.5, 5, 2.4, 0.5), MOSS[2], true, { lw: 0.6, lc: MOSS[3] });
    // a little hairy tip
    for (const a of [-0.5, 0, 0.5]) P.stroke([[2, len], [2 + Math.sin(a) * 6, len + 7]], rgba(BARK[3], 0.8), 0.7);
  }, { out: BARK[4], lw: 1.4 });
}
function shedPiece() {
  // her potting shed built into the west root wall; origin at the floor, x 0..290
  return piece('kg:shed', [-10, -320, 300, 4], (P) => {
    // the root wall it's built into, rounding over it
    const wall = poly(cr([[-10, 0], [-10, -320], [120, -318], [220, -296], [286, -250], [296, -180], [290, 0]], true, 5));
    P.add(wall, lin(0, -320, 0, 0, [[0, BARK[3]], [0.5, BARK[2]], [1, BARK[3]]]), true, { lw: 2.6 });
    for (let k = 0; k < 7; k++) P.stroke(cr([[-10, -300 + k * 40], [100, -296 + k * 36], [230, -260 + k * 30], [292, -200 + k * 30]], false, 5), rgba('#1e100a', 0.18), 3, { clip: wall });
    // the plank front
    const front = poly([[6, 0], [6, -210], [262, -210], [262, 0]]);
    P.add(front, lin(6, 0, 262, 0, [[0, WOOD[2]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2 });
    for (let x = 22; x < 262; x += 24) P.stroke([[x, -210], [x + 0.5, 0]], rgba(OUT, 0.35), 1.4, { clip: front });
    for (let i = 0; i < 16; i++) P.detail(ell(14 + hash(i * 3) * 240, -200 + hash(i * 7) * 190, 2, 1.2), rgba('#4a2a16', 0.45), { clip: front });
    // the bark shingle eave, in two rows
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 9; i++) {
        const x = -4 + i * 32 + r * 16;
        const y = -232 + r * 16;
        P.add(poly(cr([[x, y], [x + 34, y], [x + 32, y + 22], [x + 16, y + 26], [x + 2, y + 22]], true, 3)), lin(0, y, 0, y + 26, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.4 });
        P.stroke([[x + 8, y + 4], [x + 9, y + 18]], rgba('#d8a46a', 0.3), 1);
      }
    }
    P.add(poly(cr([[-6, -246], [140, -252], [276, -244], [276, -236], [140, -242], [-6, -236]], true, 3)), MOSS[2], true, { lw: 1, lc: MOSS[3] });
    // the round green door
    const door = poly(cr([[56, 0], [56, -74], [70, -100], [100, -110], [130, -100], [144, -74], [144, 0]], true, 5));
    P.add(poly(cr([[50, 0], [50, -76], [66, -106], [100, -118], [134, -106], [150, -76], [150, 0]], true, 5)), WOOD[3], true, { lw: 1.6 });
    P.add(door, lin(56, 0, 144, 0, [[0, '#4e7a3c'], [0.45, '#6a9a4e'], [1, '#3e6430']]), true, { lw: 1.6, lc: '#24401a' });
    for (const x of [78, 100, 122]) P.stroke([[x, -102], [x, 0]], rgba('#24401a', 0.4), 1.2, { clip: door });
    P.stroke(cr([[60, -40], [100, -44], [140, -40]], false, 4), rgba('#24401a', 0.5), 2, { clip: door });
    P.add(ell(130, -50, 4.4, 4.4), lin(126, -54, 134, -46, [[0, '#ffe08a'], [1, '#b8862a']]), true, { lw: 0.8, lc: '#6a4a1a' });
    P.add(ell(100, -84, 9, 9), rad(98, -86, 9, [[0, '#fff4c8'], [1, '#e8b860']]), true, { lw: 1.2, lc: '#24401a' });
    P.stroke([[91, -84], [109, -84]], '#24401a', 0.9);
    P.stroke([[100, -93], [100, -75]], '#24401a', 0.9);
    // the step
    P.add(poly(cr([[44, 0], [48, -8], [152, -8], [156, 0]], true, 2)), '#b8a48a', true, { lw: 1.2, lc: '#6a5a48' });
    // the lit window (its glow drawn over, live), shutters, a window box of flowers
    P.add(poly(cr([[176, -150], [176, -186], [204, -200], [232, -186], [232, -150]], true, 4)), '#ffe8a8', true, { lw: 2.4, lc: WOOD[4] });
    P.stroke([[204, -198], [204, -150]], WOOD[4], 2);
    P.stroke([[176, -170], [232, -170]], WOOD[4], 2);
    for (const sx of [160, 236]) {
      const sh = poly([[sx, -196], [sx + 14, -196], [sx + 14, -148], [sx, -148]]);
      P.add(sh, lin(sx, 0, sx + 14, 0, [[0, RUST[1]], [1, RUST[2]]]), true, { lw: 1.2 });
      for (let y = -188; y < -150; y += 8) P.stroke([[sx + 2, y], [sx + 12, y + 2]], rgba(RUST[3], 0.5), 0.9, { clip: sh });
    }
    P.add(poly([[168, -150], [240, -150], [236, -134], [172, -134]]), lin(0, -150, 0, -134, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    for (let i = 0; i < 7; i++) {
      const fx = 176 + i * 10;
      P.add(ell(fx, -154 - (i % 2) * 3, 4.4, 4), i % 3 === 0 ? '#ff9ec8' : i % 3 === 1 ? '#ffd66a' : '#fff4ec', true, { lw: 0.7, lc: '#8a4a5a' });
      P.detail(ell(fx, -154 - (i % 2) * 3, 1.4, 1.4), '#e88a3a');
    }
    for (let i = 0; i < 4; i++) P.add(ell(172 + i * 20, -146, 6, 2.4, 0.3), MOSS[2], true, { lw: 0.6, lc: MOSS[3] });
    // her tools hung on the wall by the door: two trowels and a hand fork
    for (const [tx, kind] of [[18, 0], [32, 1], [46, 0]]) {
      P.add(ell(tx, -150, 1.6, 1.6), '#c8c8d0', true, { lw: 0.6 });
      P.add(poly(cr([[tx - 2, -148], [tx + 2, -148], [tx + 2, -128], [tx - 2, -128]], true, 2)), WOOD[1], true, { lw: 0.8 });
      if (kind) for (const d of [-3, 0, 3]) P.stroke([[tx + d * 0.6, -128], [tx + d, -112]], '#a8b4c4', 1.6);
      else P.add(poly(cr([[tx, -104], [tx - 5, -116], [tx - 3, -128], [tx + 3, -128], [tx + 5, -116]], true, 4)), lin(tx - 5, 0, tx + 5, 0, [[0, '#a8b4c4'], [0.4, '#ffffff'], [1, '#a8b4c4']]), true, { lw: 0.9, lc: '#6a7486' });
    }
    // a sack of potting loam and a stack of pots by the door
    P.add(poly(cr([[162, 0], [158, -30], [170, -46], [196, -46], [206, -30], [204, 0]], true, 4)), lin(160, 0, 206, 0, [[0, '#e8d4a8'], [1, '#b89a6a']]), true, { lw: 1.4, lc: '#6a5a3a' });
    P.stroke(cr([[166, -42], [182, -38], [200, -42]], false, 3), '#8a6a3a', 1.6);
    P.add(ell(184, -24, 9, 6), rgba('#6a4a2a', 0.4), false);
    for (let i = 0; i < 3; i++) P.add(poly([[216 + i * 2, -i * 9], [244 - i * 2, -i * 9], [240 - i * 2, -9 - i * 9], [220 + i * 2, -9 - i * 9]]), TERRA[1 + (i % 2)], true, { lw: 1, lc: TERRA[3] });
    potP(P, 30, 0, 9, 'chanty');
  }, { out: OUT, lw: 2.2 });
}
function buntingPiece() {
  // a string of little rust and cream pennants from the eave to the first root
  return piece('kg:bunting', [0, -10, 230, 40], (P) => {
    const pts = cr([[0, 0], [115, 26], [230, 4]], false, 8);
    P.stroke(pts, '#8a6a4a', 1.2);
    for (let i = 1; i < 9; i++) {
      const k = i / 9;
      const x = k * 230;
      const y = (1 - (2 * k - 1) ** 2) * 22 + (1 - k) * 0 + k * 4;
      P.add(poly([[x - 7, y], [x + 7, y + 1], [x, y + 14]]), i % 2 ? RUST[1] : CREAM[1], true, { lw: 0.8, lc: i % 2 ? RUST[3] : CREAM[3] });
    }
  }, { out: OUT, lw: 1 });
}
function bedsPiece() {
  // her raised beds stepping up the back wall: three tiers, chanterelles and toadstools in tidy rows, stakes
  const w = BEDS.x1 - BEDS.x0;
  return piece('kg:beds', [-10, -150, w + 10, 4], (P) => {
    for (let t = 2; t >= 0; t--) {
      const y0 = -30 - t * 38;
      const a = 20 + t * 60;
      const b = w - 20 - t * 60;
      // the soil heaped in it
      // (its ends heaped up round, a soil-deep blunt end: closed round as one curve they came to thin points)
      P.add(poly([...cr([[a + 4, y0 + 1], [a + 7, y0 - 5], [a + 16, y0 - 8], [a + 40, y0 - 9.5], [(a + b) / 2, y0 - 11], [b - 40, y0 - 9.5], [b - 16, y0 - 8], [b - 7, y0 - 5], [b - 4, y0 + 1]], false, 4)]), lin(0, y0 - 11, 0, y0, [[0, '#6a4428'], [1, '#3e2614']]), true, { lw: 1.2 });
      // its mushrooms in a row, toadstools here and there, a sprig of green
      const n = 10 - t;
      for (let k = 0; k < n; k++) {
        const mx = a + 22 + (k * (b - a - 44)) / (n - 1);
        const s = 6.2 - t * 0.9 + hash(k + t * 13) * 1.2;
        if ((k + t) % 4 === 2) toadP(P, mx, y0 - 6, s * 0.9);
        else chantyP(P, mx, y0 - 6, s, (hash(k * 3 + t) - 0.5) * 0.25);
        if (k % 3 === 1) P.add(ell(mx + 10, y0 - 7, 4, 1.8, -0.4), MOSS[1], true, { lw: 0.5, lc: MOSS[3] });
      }
      // the bed's plank front
      const front = poly([[a, y0], [b, y0], [b, y0 + 22], [a, y0 + 22]]);
      P.add(front, lin(0, y0, 0, y0 + 22, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.8 });
      P.stroke([[a, y0 + 11], [b, y0 + 11]], rgba(OUT, 0.35), 1.2, { clip: front });
      for (let x = a + 40; x < b - 10; x += 70 + Math.round(hash(x) * 20)) P.detail(ell(x, y0 + 6, 2.4, 1.2), rgba('#3a2214', 0.6), { clip: front });
      P.detail(poly([[a, y0], [b, y0], [b, y0 + 3], [a, y0 + 3]]), rgba('#f0c890', 0.5), { clip: front });
      // corner posts
      for (const px of [a - 4, b - 4]) P.add(poly(cr([[px, y0 - 6], [px + 8, y0 - 6], [px + 8, y0 + 22], [px, y0 + 22]], true, 2)), lin(px, 0, px + 8, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
      // the stakes: GOOD at the left, BAD! at the right
      for (const [sx, good] of [[a + 10, true], [b - 30, false]]) {
        P.add(poly([[sx + 9, y0 - 2], [sx + 11, y0 - 2], [sx + 11, y0 - 26], [sx + 9, y0 - 26]]), WOOD[1], true, { lw: 0.8 });
        P.add(poly(cr([[sx - 2, y0 - 38], [sx + 22, y0 - 38], [sx + 22, y0 - 24], [sx - 2, y0 - 24]], true, 2)), CREAM[1], true, { lw: 1, lc: CREAM[3] });
        if (good) chantyP(P, sx + 5, y0 - 26, 3);
        else toadP(P, sx + 5, y0 - 26, 3.4);
        P.stroke(good ? [[sx + 12, y0 - 31], [sx + 15, y0 - 28], [sx + 20, y0 - 35]] : [[sx + 12, y0 - 35], [sx + 19, y0 - 27]], good ? MOSS[3] : TOAD[2], 1.6);
        if (!good) P.stroke([[sx + 19, y0 - 35], [sx + 12, y0 - 27]], TOAD[2], 1.6);
      }
    }
  }, { out: OUT, lw: 1.8 });
}
function teaPiece() {
  // tea laid for two: a little round table, two chairs, a rust teapot, two cups (one used, one never)
  return piece('kg:tea', [-70, -64, 70, 4], (P) => {
    for (const [cx, sd] of [[-42, -1], [42, 1]]) {
      P.add(poly([[cx - 10, -24], [cx + 10, -24], [cx + 10, -20], [cx - 10, -20]]), WOOD[1], true, { lw: 1 });
      P.add(poly([[cx - 9, -20], [cx - 6, -20], [cx - 7, 0], [cx - 9, 0]]), WOOD[2], true, { lw: 0.8 });
      P.add(poly([[cx + 6, -20], [cx + 9, -20], [cx + 9, 0], [cx + 7, 0]]), WOOD[2], true, { lw: 0.8 });
      const bx = cx + sd * 9;
      P.add(poly(cr([[bx - 2, -22], [bx - 2, -50], [bx, -56], [bx + 2, -50], [bx + 2, -22]], true, 3)), WOOD[2], true, { lw: 0.8 });
      P.add(ell(cx + sd * 6, -28, 9, 3), '#e8a0a0', true, { lw: 0.8, lc: '#8a4a4a' });
    }
    // the table, its cloth
    P.add(poly([[-3, -30], [3, -30], [5, 0], [-5, 0]]), WOOD[2], true, { lw: 1 });
    P.add(poly([[-14, 0], [14, 0], [10, -4], [-10, -4]]), WOOD[2], true, { lw: 0.8 });
    P.add(ell(0, -32, 30, 6), '#fff6ea', true, { lw: 1.2, lc: CREAM[3] });
    P.add(poly(cr([[-30, -32], [-28, -24], [-14, -22], [0, -24], [14, -22], [28, -24], [30, -32]], true, 4)), lin(0, -32, 0, -22, [[0, '#fff6ea'], [1, '#ead8c8']]), true, { lw: 1, lc: CREAM[3] });
    for (let x = -26; x < 28; x += 8) P.detail(ell(x, -26, 2, 1.4), rgba(RUST[1], 0.5));
    // the teapot
    P.add(ell(0, -42, 9, 8), rad(-3, -45, 10, [[0, RUST[0]], [1, RUST[2]]]), true, { lw: 1.1, lc: RUST[3] });
    P.stroke(cr([[8, -44], [14, -48], [16, -52]], false, 3), RUST[2], 2.2);
    P.stroke(cr([[-8, -46], [-13, -42], [-9, -36]], false, 3), RUST[2], 2);
    P.add(ell(0, -50, 4, 1.6), RUST[1], true, { lw: 0.8, lc: RUST[3] });
    P.add(ell(0, -52, 1.6, 1.6), CREAM[1], true, { lw: 0.6 });
    // the two cups: hers, used (tea in it), and the guest's, clean and full, never touched
    for (const [cx, used] of [[-19, true], [19, false]]) {
      P.add(ell(cx, -34, 6, 1.8), CREAM[0], true, { lw: 0.7, lc: CREAM[3] });
      P.add(poly(cr([[cx - 4, -36], [cx - 3.4, -42], [cx + 3.4, -42], [cx + 4, -36]], true, 2)), CREAM[0], true, { lw: 0.8, lc: CREAM[3] });
      P.add(ell(cx, -42, 3.4, 1), used ? '#a8622a' : '#c87a3a', true, { lw: 0.5, lc: CREAM[3] });
      P.stroke(cr([[cx + 3.6, -41], [cx + 6, -40], [cx + 3.8, -37]], false, 3), CREAM[3], 0.9);
    }
    // a plate of little mushroom biscuits, untouched too
    P.add(ell(6, -35, 6, 1.6), CREAM[1], true, { lw: 0.6, lc: CREAM[3] });
    for (const dx of [3, 7, 9]) P.add(ell(dx, -37, 1.8, 1.2), CAP[2], true, { lw: 0.4, lc: CAP[4] });
  }, { out: OUT, lw: 1.4 });
}
function signPiece() {
  // her sign: a painted board on two little posts, a rope-bound top, her neat lettering and a pawprint
  return piece('kg:sign', [-34, -66, 34, 2], (P) => {
    for (const px of [-22, 18]) P.add(poly([[px, 0], [px + 4, 0], [px + 4, -40], [px, -40]]), lin(px, 0, px + 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
    const board = poly(cr([[-30, -62], [30, -62], [30, -36], [-30, -36]], true, 2));
    P.add(board, lin(0, -62, 0, -36, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
    const face = poly(cr([[-26, -59], [26, -59], [26, -39], [-26, -39]], true, 2));
    P.add(face, lin(0, -59, 0, -39, [[0, CREAM[0]], [1, CREAM[2]]]), true, { lw: 0.8, lc: WOOD[3] });
    for (const x of [-26, 26]) P.add(ell(x, -61, 2.4, 2.4), '#c8a070', true, { lw: 0.6, lc: WOOD[4] });
    // a pawprint and two tidy lines of her round, prim lettering
    P.add(ell(-18, -46, 3.4, 2.8), RUST[2], false);
    for (const [dx, dy] of [[-22, -51], [-18.4, -53], [-14.6, -51]]) P.add(ell(dx, dy, 1.1, 1.2), RUST[2], false);
    for (const [y, w] of [[-53, 32], [-45, 26]]) {
      const pts = [];
      for (let k = 0; k <= 12; k++) pts.push([-9 + (w * k) / 12, y + Math.sin(k * 1.7) * 1.1 - (k % 4 === 0 ? 1.2 : 0)]);
      P.stroke(cr(pts, false, 3), RUST[3], 1.1, { clip: face });
    }
    P.add(ell(27, -36, 4, 2.4, 0.3), MOSS[2], true, { lw: 0.6, lc: MOSS[3] });
  }, { out: OUT, lw: 1.4 });
}
function barrowPiece() {
  return piece('kg:barrow', [-44, -46, 60, 4], (P) => {
    P.stroke([[-30, -20], [-42, -28]], WOOD[3], 3);
    P.stroke([[-30, -20], [-26, 0]], WOOD[3], 2.4);
    for (let k = 0; k < 6; k++) chantyP(P, -20 + k * 9, -28, 4.2, (k - 2.5) * 0.12);
    const tub = poly(cr([[-34, -30], [40, -30], [32, -10], [-24, -10]], true, 3));
    P.add(tub, lin(0, -30, 0, -10, [[0, '#9ab0a0'], [1, '#5a6e64']]), true, { lw: 1.6, lc: '#2e3a34' });
    P.stroke([[-30, -27], [38, -27]], rgba('#e0f0e8', 0.6), 1.2, { clip: tub });
    P.add(ell(38, -8, 9, 9), lin(30, -16, 46, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    P.add(ell(38, -8, 3, 3), WOOD[4], false);
  }, { out: OUT, lw: 1.6 });
}
function stringPiece(len, sag) {
  // a string of drying chanterelles, hung cap-down, slung between two roots
  return piece(`kg:string${len}_${sag}`, [-6, -6, len + 6, sag + 30], (P) => {
    const at = (k) => [k * len, Math.sin(k * Math.PI) * sag];
    const pts = [];
    for (let i = 0; i <= 20; i++) pts.push(at(i / 20));
    P.stroke(pts, '#c8a070', 1.4);
    const n = Math.round(len / 26);
    for (let i = 1; i < n; i++) {
      const [x, y] = at(i / n);
      P.stroke([[x, y], [x, y + 6]], '#c8a070', 0.9);
      // cap-down: a little funnel hung by its stem, drying paler
      const s = 4.4 + hash(i + len) * 1.4;
      P.add(poly(cr([[x - 1.4, y + 4], [x + 1.4, y + 4], [x + 1.8, y + 10], [x + s, y + 16], [x, y + 18], [x - s, y + 16], [x - 1.8, y + 10]], true, 3)), lin(x - s, 0, x + s, 0, [[0, '#e8b860'], [0.5, '#ffe0a0'], [1, '#c8903c']]), true, { lw: 0.9, lc: CAP[4] });
    }
  }, { out: OUT, lw: 1 });
}
function doorPiece() {
  // the root door east: an arch of his roots, sealed until she's beaten (the portal draws the seal)
  return piece('kg:door', [-60, -150, 60, 4], (P) => {
    P.add(poly(cr([[-46, 0], [-44, -80], [-26, -118], [0, -128], [26, -118], [44, -80], [46, 0]], true, 5)), lin(0, -128, 0, 0, [[0, '#1e1210'], [1, '#2e1c14']]), true, { lw: 2 });
    for (const sd of [-1, 1]) {
      const pts = cr([[sd * 54, 0], [sd * 52, -70], [sd * 36, -120], [sd * 6, -142], [-sd * 20, -136]], false, 6);
      P.add(poly(ribbon(pts, (u) => 12 - u * 6, { n: 20 })), lin(-50, 0, 50, 0, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
      P.stroke(pts.slice(2, -3), rgba('#d8a46a', 0.3), 1.4);
    }
    P.add(ell(-30, -60, 8, 3.4, 1.2), MOSS[2], true, { lw: 0.8, lc: MOSS[3] });
    P.add(ell(34, -96, 7, 3, -0.9), MOSS[2], true, { lw: 0.8, lc: MOSS[3] });
    toadP(P, 40, 0, 6);
    chantyP(P, -42, 0, 5, -0.2);
  }, { out: BARK[4], lw: 2.2 });
}
function lanternPiece() {
  // a jam jar of fireflies, a gingham cloth tied over its lid, hung on a twine loop
  return piece('kg:lantern', [-12, -22, 12, 14], (P) => {
    P.stroke(cr([[-6, -14], [0, -22], [6, -14]], false, 4), '#8a6a4a', 1.2);
    const jar = poly(cr([[-8, -10], [-9, 4], [-6, 12], [6, 12], [9, 4], [8, -10]], true, 3));
    P.add(jar, rad(-2, 0, 14, [[0, 'rgba(255,248,210,0.95)'], [0.7, 'rgba(255,226,150,0.85)'], [1, 'rgba(220,170,90,0.9)']]), true, { lw: 1.1, lc: '#8a6a3a' });
    P.detail(ell(-4, -2, 1.8, 6), rgba('#ffffff', 0.7), { clip: jar });
    P.add(poly(cr([[-10, -10], [10, -10], [12, -16], [0, -19], [-12, -16]], true, 3)), RUST[1], true, { lw: 0.9, lc: RUST[3] });
    for (const x of [-6, 0, 6]) P.detail(ell(x, -14, 1.6, 1.2), rgba(CREAM[0], 0.8));
  }, { out: '#5a3a1a', lw: 1 });
}
const FLOOR_W = 350;
function floorPiece(v) {
  return piece(`kg:floor${v}`, [0, -8, FLOOR_W, 44], (P) => {
    P.add(poly([[0, 0], [FLOOR_W, 0], [FLOOR_W, 44], [0, 44]]), lin(0, 0, 0, 44, [[0, '#9a6c44'], [0.35, '#7a5234'], [1, '#4a3020']]), false);
    // furrows in the loam
    for (let i = 0; i < 3; i++) {
      const y = 12 + i * 10;
      P.stroke(cr([[0, y], [FLOOR_W * 0.5, y + 1.6], [FLOOR_W, y]], false, 4), rgba('#3a2214', 0.25), 1.4);
    }
    // the flagstone path, a stone every pace, worn and lit on top
    for (let k = 0; k < 6; k++) {
      const x = 20 + k * 58 + (hash(v * 7 + k) - 0.5) * 10;
      const y = 10 + (k % 2) * 4;
      const st = poly(cr([[x - 18, y], [x - 12, y - 5], [x + 8, y - 6], [x + 18, y - 1], [x + 14, y + 6], [x - 10, y + 7]], true, 4));
      P.add(st, lin(0, y - 6, 0, y + 7, [[0, '#d8c8ae'], [0.5, '#b4a088'], [1, '#867460']]), true, { lw: 1.2, lc: '#5a4a3a' });
      P.detail(ell(x - 4, y - 3, 7, 1.4), rgba('#fff4e0', 0.45), { clip: st });
      if (hash(k + v * 3) > 0.5) P.add(ell(x + 16, y + 4, 4, 1.6), MOSS[1], true, { lw: 0.5, lc: MOSS[3] });
    }
    // a lip of moss and grass along its top edge
    const pts = [[0, 2]];
    for (let x = 0; x <= FLOOR_W; x += 5) pts.push([x, -1.5 - 3 * Math.abs(Math.sin((x / 13 + hash(v + Math.floor(x / 26)) * 0.7) * Math.PI))]);
    pts.push([FLOOR_W, 2], [FLOOR_W, 5], [0, 5]);
    P.add(poly(pts), lin(0, -5, 0, 5, [[0, MOSS[1]], [1, MOSS[3]]]), false);
    for (let i = 0; i < 10; i++) P.detail(ell(hash(v * 11 + i) * FLOOR_W, 22 + hash(i * 5 + v) * 18, 2 + hash(i) * 2, 1.4), rgba(hash(i * 9) < 0.5 ? '#c8a888' : '#5a3a24', 0.5));
  }, { out: OUT, lw: 0 });
}
function shelfPiece(w) {
  // her potting shelf on the shed wall: a thick plank on carved brackets, pots along it
  return piece(`kg:shelf${w}`, [-6, -30, w + 6, 44], (P) => {
    for (const bx of [w * 0.18, w * 0.82]) P.add(poly(cr([[bx - 6, 10], [bx + 6, 10], [bx + 5, 22], [bx - 2, 40], [bx - 6, 40]], true, 3)), lin(bx - 6, 0, bx + 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    const plank = poly(cr([[0, 0], [w, 0], [w, 12], [0, 12]], true, 2));
    P.add(plank, lin(0, 0, 0, 12, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.stroke([[4, 2], [w - 4, 2]], rgba('#ffe8c0', 0.6), 1, { clip: plank });
    for (let x = 30; x < w; x += 60) P.detail(ell(x, 7, 3, 1.4), rgba(OUT, 0.4), { clip: plank });
    // pots along its back edge, a watering can
    potP(P, 16, 0, 7, 'leaf');
    potP(P, w - 20, 0, 8, 'chanty');
    potP(P, w - 44, 0, 6, 'toad');
    P.add(poly(cr([[w * 0.42, 0], [w * 0.42, -14], [w * 0.52, -14], [w * 0.52, 0]], true, 2)), lin(0, -14, 0, 0, [[0, '#9ab0a0'], [1, '#5a6e64']]), true, { lw: 1, lc: '#2e3a34' });
    P.stroke([[w * 0.52, -10], [w * 0.6, -18]], '#7a8e84', 2);
    P.stroke(cr([[w * 0.43, -14], [w * 0.47, -22], [w * 0.51, -14]], false, 3), '#5a6e64', 1.4);
  }, { out: OUT, lw: 1.6 });
}
function rackPiece(w, legs) {
  // a slatted drying rack on two legs, finds laid out to dry on it
  return piece(`kg:rack${w}_${legs}`, [-6, -16, w + 6, legs + 4], (P) => {
    for (const [lx, sp] of [[12, -6], [w - 22, 6]]) {
      P.add(poly([[lx, 6], [lx + 10, 6], [lx + 11 + sp, legs], [lx - 1 + sp, legs]]), lin(lx, 0, lx + 10, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.6 });
      P.add(poly([[lx - 3 + sp, legs - 4], [lx + 13 + sp, legs - 4], [lx + 13 + sp, legs], [lx - 3 + sp, legs]]), WOOD[3], true, { lw: 1 });
    }
    P.add(poly([[16, legs * 0.55], [w - 16, legs * 0.55], [w - 16, legs * 0.55 + 6], [16, legs * 0.55 + 6]]), lin(0, legs * 0.55, 0, legs * 0.55 + 6, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    for (const [a, b] of [[[20, 10], [w * 0.5, legs * 0.55]], [[w - 20, 10], [w * 0.5, legs * 0.55]]]) P.stroke([a, b], WOOD[3], 3.4);
    const top = poly(cr([[-4, -3], [w + 4, -3], [w + 4, 10], [-4, 10]], true, 2));
    P.add(top, lin(0, -3, 0, 10, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.detail(poly([[-3, -3], [w + 3, -3], [w + 3, 0], [-3, 0]]), rgba('#ffe8c0', 0.5), { clip: top });
    for (let x = 10; x < w; x += 14) P.stroke([[x, 1], [x, 7]], rgba(OUT, 0.35), 1, { clip: top });
    for (let k = 0; k < Math.floor(w / 26); k++) chantyP(P, 14 + k * 26, 0, 3.6, (hash(k) - 0.5) * 0.5);
    // a basket under it
    P.add(poly(cr([[w * 0.3, legs], [w * 0.28, legs - 20], [w * 0.62, legs - 20], [w * 0.6, legs]], true, 3)), lin(0, legs - 20, 0, legs, [[0, '#dcb06a'], [1, '#9a6a34']]), true, { lw: 1.2 });
    for (let x = w * 0.32; x < w * 0.6; x += 6) P.stroke([[x, legs - 19], [x, legs - 1]], rgba('#734c22', 0.45), 0.8);
  }, { out: OUT, lw: 1.6 });
}

// ---------- The cellar itself ----------
export function drawKitchenBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const g = ctx.createLinearGradient(0, 0, 0, G);
  g.addColorStop(0, '#140a10');
  g.addColorStop(0.45, '#2a1814');
  g.addColorStop(1, '#46281c');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, width, height);
  const x0 = Math.floor(cam.x / TILE.w) * TILE.w;
  for (let y = 120; y < G; y += TILE.h) for (let x = x0; x < cam.x + width; x += TILE.w) at(ctx, x, y, wallPiece(((x / TILE.w) * 3 + (y / TILE.h)) % 4));
  // the root ceiling: his roots in great loops, the crack of daylight high in the middle
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const rx = -40 + (i / 17) * 1480;
    ctx.strokeStyle = i % 2 ? '#2e1a12' : '#40261a';
    ctx.lineWidth = 10 + hash(i) * 12;
    ctx.beginPath();
    ctx.moveTo(rx, 60);
    ctx.bezierCurveTo(rx + (hash(i * 3) - 0.5) * 140, 160, rx + (hash(i * 5) - 0.5) * 160, 210 + hash(i * 7) * 40, rx + (hash(i * 9) - 0.5) * 80, 160 + hash(i * 2) * 90);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,150,100,0.18)';
    ctx.lineWidth *= 0.25;
    ctx.stroke();
  }
  ctx.fillStyle = '#1a0e10';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(1420, 0);
  ctx.lineTo(1420, 150);
  for (let i = 28; i >= 0; i--) ctx.lineTo((i / 28) * 1440 - 20, 150 + Math.sin(i * 1.9) * 16 + Math.sin(i * 0.7) * 10);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 700, 150, 120, '#ffe8b0', 0.4);
  ctx.fillStyle = 'rgba(255,244,210,0.9)';
  ctx.beginPath();
  ctx.ellipse(700, 152, 40, 9, 0, 0, TAU);
  ctx.fill();
  // his great roots running across the back wall, behind her beds
  for (const [a, ay, b, by, w] of [[-20, 250, 520, 360, 26], [380, 230, 1060, 300, 20], [900, 380, 1420, 250, 28], [-20, 470, 300, 420, 18], [1120, 440, 1420, 470, 16]]) {
    ctx.beginPath();
    ctx.moveTo(a, ay);
    ctx.bezierCurveTo(a + (b - a) * 0.3, ay + 50, a + (b - a) * 0.7, by - 50, b, by);
    ctx.strokeStyle = '#2a1810';
    ctx.lineWidth = w + 5;
    ctx.stroke();
    ctx.strokeStyle = '#4e3020';
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,150,100,0.22)';
    ctx.lineWidth = w * 0.22;
    ctx.stroke();
  }
  // the side walls, earthen, rounding in
  for (const [x, sd] of [[0, 1], [1400, -1]]) {
    const wg = ctx.createLinearGradient(x, 0, x + sd * 90, 0);
    wg.addColorStop(0, 'rgba(26,14,12,0.9)');
    wg.addColorStop(1, 'rgba(26,14,12,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(Math.min(x, x + sd * 90), 0, 90, G);
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
// the light of her day: 0 morning, 1 afternoon, 2 harvest (map.kgDay, eased by her fight)
const DAY = [
  { shaft: '#fff4c8', shaftA: 0.12, tint: '#fff0c0', tintA: 0.04, lamp: 0.42, shade: 0.18 },
  { shaft: '#ffd890', shaftA: 0.11, tint: '#ffc870', tintA: 0.08, lamp: 0.55, shade: 0.26 },
  { shaft: '#ffa868', shaftA: 0.09, tint: '#ff9a5a', tintA: 0.13, lamp: 0.75, shade: 0.36 },
];
function dayAt(k) {
  const i = Math.min(1, Math.floor(k));
  const f = Math.max(0, Math.min(1, k - i));
  const a = DAY[i];
  const b = DAY[i + 1];
  const m = (u, v) => u + (v - u) * f;
  return { shaft: mixC(a.shaft, b.shaft, f), shaftA: m(a.shaftA, b.shaftA), tint: mixC(a.tint, b.tint, f), tintA: m(a.tintA, b.tintA), lamp: m(a.lamp, b.lamp), shade: m(a.shade, b.shade) };
}
export function drawKitchenGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  const D = dayAt(Math.max(0, Math.min(2, map.kgDay ?? 0)));
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const near = (x, r = 240) => x + r > cam.x && x - r < cam.x + width;
  // the shaft of light from the crack, its dust turning in it
  // (three soft wedges, narrower and brighter toward its heart, fading to nothing at the floor)
  for (const [k, f] of [[1, 0.45], [0.72, 0.7], [0.45, 1]]) {
    const sg = ctx.createLinearGradient(0, 150, 0, G);
    sg.addColorStop(0, D.shaft.replace('rgb', 'rgba').replace(')', `,${D.shaftA * f})`));
    sg.addColorStop(0.75, D.shaft.replace('rgb', 'rgba').replace(')', `,${D.shaftA * f * 0.35})`));
    sg.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(700 - 34 * k, 150);
    ctx.lineTo(700 + 34 * k, 150);
    ctx.lineTo(700 + 190 * k, G);
    ctx.lineTo(700 - 190 * k, G);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 14; i++) {
    const v = (time * 0.05 + hash(i * 3.1)) % 1;
    const y = 160 + v * (G - 170);
    const half = 36 + (y - 150) * 0.42;
    const x = 700 + (hash(i * 7.3) - 0.5) * half * 1.6 + Math.sin(time * 0.6 + i) * 6;
    ctx.fillStyle = `rgba(255,246,220,${0.5 * Math.sin(Math.PI * v)})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + hash(i) * 0.8, 0, TAU);
    ctx.fill();
  }
  // roots hanging from the ceiling into the room, stirring
  for (const [x, len, v] of HANG) {
    if (!near(x, 40)) continue;
    ctx.save();
    ctx.translate(x, 150);
    ctx.rotate(Math.sin(time * 0.5 + x * 0.01) * 0.02);
    both(ctx, rootStrandPiece(len - 150, v));
    ctx.restore();
  }
  // the drying strings
  for (const [a, ay, b, by] of STRINGS) if (near((a + b) / 2, 200)) at(ctx, a, Math.min(ay, by), stringPiece(b - a, 14));
  // her raised beds against the back wall
  if (near((BEDS.x0 + BEDS.x1) / 2, 320)) at(ctx, BEDS.x0, G, bedsPiece());
  // her potting shed, its window lit, bunting from its eave
  if (near(SHED.w / 2, 260)) {
    at(ctx, SHED.x, G, shedPiece());
    glow(ctx, 204, G - 172, 60, '#ffd890', 0.3 + D.lamp * 0.25 + 0.03 * Math.sin(time * 2.1));
    ctx.save();
    ctx.translate(282, G - 236);
    ctx.rotate(Math.sin(time * 0.8) * 0.01);
    both(ctx, buntingPiece());
    ctx.restore();
  }
  // tea for two, steam rising from her cup only; her sign
  if (near(TEA, 120)) {
    at(ctx, TEA, G, teaPiece());
    for (let i = 0; i < 3; i++) {
      const v = (time * 0.35 + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.45 * Math.sin(Math.PI * v)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      const sx = TEA - 19;
      const sy = G - 44 - v * 22;
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.sin(time * 2 + i) * 4, sy - 5, sx + Math.sin(time * 2 + i + 1) * 2, sy - 9);
      ctx.stroke();
    }
    at(ctx, SIGN, G, signPiece());
  }
  if (near(BARROW, 80)) at(ctx, BARROW, G, barrowPiece());
  if (near(DOOR, 100)) at(ctx, DOOR, G, doorPiece());
  // jam-jar lanterns on the hanging roots, swaying; their fireflies drifting about them
  LANTERNS.forEach(([x, y, len], i) => {
    if (!near(x, 90)) return;
    const sw = Math.sin(time * 0.9 + i * 1.7) * 0.05;
    const lx = x + Math.sin(sw) * len;
    const ly = y;
    glow(ctx, lx, ly, 70, '#ffd890', D.lamp * (0.85 + 0.15 * Math.sin(time * 2.3 + i)));
    ctx.save();
    ctx.strokeStyle = '#4a3020';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - len);
    ctx.lineTo(lx, ly - 18);
    ctx.stroke();
    ctx.translate(lx, ly);
    ctx.rotate(sw);
    both(ctx, lanternPiece());
    ctx.restore();
    for (let k = 0; k < 3; k++) {
      const an = time * (1.1 + k * 0.3) + i * 2 + k * 2.1;
      const fx = lx + Math.cos(an) * (16 + k * 6);
      const fy = ly + Math.sin(an * 1.3) * (10 + k * 4);
      glow(ctx, fx, fy, 6, '#fff6a8', 0.5 + 0.4 * Math.sin(time * 5 + k + i));
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.2, 0, TAU);
      ctx.fill();
    }
  });
  // the floor
  const fx = Math.max(0, Math.floor(cam.x / FLOOR_W) * FLOOR_W);
  for (let x = fx; x < Math.min(map.width, cam.x + width + 10); x += FLOOR_W) at(ctx, x, G, floorPiece((x / FLOOR_W) % 3));
  // the light of her day over the whole room: a warm wash from above, a soft shade gathering low
  const tg = ctx.createLinearGradient(0, 120, 0, G + 40);
  tg.addColorStop(0, D.tint.replace('rgb', 'rgba').replace(')', `,${D.tintA})`));
  tg.addColorStop(1, D.tint.replace('rgb', 'rgba').replace(')', `,${D.tintA * 0.4})`));
  ctx.fillStyle = tg;
  ctx.fillRect(cam.x, 0, width, G + 60);
  const vg = ctx.createLinearGradient(0, 160, 0, 360);
  vg.addColorStop(0, `rgba(40,16,24,${D.shade})`);
  vg.addColorStop(1, 'rgba(40,16,24,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(cam.x, 0, width, 360);
  ctx.restore();
}

// ---------- Her shelf and rack ----------
export function drawKitchenLedge(ctx, x, y, w, style) {
  ctx.save();
  ctx.translate(x, y);
  // (y here is on screen: the rack's legs are the shelf height, 78, down to the floor)
  both(ctx, style === 'kgRack' ? rackPiece(Math.round(w), 78) : shelfPiece(Math.round(w)));
  ctx.restore();
}
