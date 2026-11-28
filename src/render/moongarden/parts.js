// The Moonlit Garden's pieces (2026-11-28, the manor's rework; render/moongarden/index.js places them),
// painted once each with the bosses' fine painting kit in world units. The garden's own look, not the
// hill's: old blue-grey stone softened with moss for the terrace walls, deep clipped hedges with
// topiaries (a heart, a teacup, stacked balls, a spiral, a little crown), clumps of glowing moonflowers,
// rose arbours, the fountains' basins with the lion-less mask spouts on the wall above them, the garden
// lanterns, the bandstand whose instruments play by themselves, and the manor's front close above.
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, star4 } from '../bossart/kit.js';
import { blocks, ivy, ivyMass, leaf, rose, climbingRose, urn, newel, heart, IVY, ROSE, GOLD } from '../manorgate/ground.js';

export const OUT = '#33405a';
// weathered garden stone, cooler than the hill's
export const GSTONE = { hi: '#dce8e2', lt: '#a8bcbc', base: '#8a9ea8', sh: '#6c8098', deep: '#4c5e80', mortar: '#b8c8c8', dark: '#36446a' };
const TOP = { hi: '#f2f4fa', lt: '#d8deec', base: '#b8c2da', sh: '#96a2c2' };
const HEDGE = ['#7ab89a', '#4e8e76', '#356e5e', '#24524a', '#183c38'];
const MOON = ['#ffffff', '#f2f0ff', '#dcd8f6', '#b4aee0'];
const IRON = ['#7a86a8', '#525e82', '#3a4462', '#283048'];
const WATER = ['#e6f2ff', '#b4d2f6', '#7ea2e0', '#5674bc', '#3a4e90'];
export const BOTTOM = 1134;

function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---------- A terrace wall: under a tier's floor, from its top down to the tier below ----------
// Mossy blue-grey blocks, a lit coping you stand on, a pier with an urn at each end, ivy spilling over,
// moss in the joints toward the foot; over a fountain, a stone mask (a smiling sun-face of the garden,
// eyes shut) with a spout in its mouth, where the water comes down once the lantern is lit.
export function wallPiece(key, x0, x1, top, bot, masks, seed) {
  return piece(key, [x0 - 26, top - 70, x1 + 26, bot + 4], (P) => {
    const face = rect(x0, top, x1 - x0, bot - top);
    blocks(P, face, x0, x1, top + 12, bot, seed, { ch: 22, bw: 50, pal: GSTONE });
    P.add(face, 'rgba(0,0,0,0)', true, { lw: 2 });
    P.detail(face, lin(0, top, 0, bot, [[0, 'rgba(20,30,60,0.1)'], [1, 'rgba(20,30,60,0.45)']]));
    // moss creeping up from the foot
    const r = rng(seed);
    for (let x = x0 + 10; x < x1; x += 24 + r() * 20) P.detail(ell(x, bot - 6 - r() * 10, 16 + r() * 14, 7 + r() * 5), rgba(HEDGE[2], 0.45), { clip: face, blur: 2 });
    // the coping
    const cope = poly(cr([[x0 - 6, top - 1], [x1 + 6, top - 1], [x1 + 8, top + 6], [x1 + 5, top + 12], [x0 - 5, top + 12], [x0 - 8, top + 6]], true, 2));
    P.add(cope, lin(0, top - 1, 0, top + 12, [[0, TOP.hi], [0.45, TOP.lt], [1, TOP.sh]]), true, { lw: 1.8 });
    for (let x = x0 + 30; x < x1; x += 60) P.stroke([[x, top + 1], [x, top + 11]], rgba(TOP.sh, 0.6), 1);
    P.detail(rect(x0 - 4, top + 12, x1 - x0 + 8, 5), rgba(GSTONE.deep, 0.4));
    // the masks over the fountains
    for (const mx of masks) mask(P, mx, top + 38, face);
    // ivy over the coping in a few places, roses here and there (never over a mask)
    const clear = (x) => !masks.some((m) => Math.abs(m - x) < 70);
    let k = 0;
    for (let x = x0 + 80; x < x1 - 60; x += 150 + r() * 70) {
      if (!clear(x)) continue;
      if (k++ % 2) trellis(P, x, top + 22, bot, seed + x, face);
      else ivyMass(P, x - 28, x + 26, top + 12, seed + x, { clip: face, trails: 2, len: (bot - top) * 0.5 });
    }
    // moss along the top under the coping
    for (let x = x0 + 6; x < x1; x += 30 + r() * 30) P.detail(ell(x, top + 16, 14 + r() * 10, 4), rgba(HEDGE[1], 0.5), { clip: face, blur: 1.5 });
    // piers at the ends, each with an urn of roses
    for (const px of [x0, x1]) {
      const pier = rect(px - 14, top - 8, 28, bot - top + 8);
      P.add(pier, lin(px - 14, 0, px + 14, 0, [[0, GSTONE.lt], [0.5, GSTONE.base], [1, GSTONE.sh]]), true, { lw: 1.8 });
      for (let y = top + 20; y < bot; y += 26) P.stroke([[px - 13, y], [px + 13, y]], rgba(GSTONE.deep, 0.5), 1);
      P.add(rect(px - 18, top - 16, 36, 9), lin(0, top - 16, 0, top - 7, [[0, TOP.hi], [1, TOP.base]]), true, { lw: 1.6 });
      urn(P, px, top - 16);
    }
  }, { out: OUT, lw: 2 });
}
// A white lattice trellis panel on the wall, climbing roses woven up it.
function trellis(P, x, top, bot, seed, clip) {
  const w = 54;
  const y0 = top + 6;
  const y1 = bot - 4;
  const panel = rect(x - w / 2, y0, w, y1 - y0);
  P.detail(panel, rgba(GSTONE.deep, 0.35), { clip });
  for (let k = -6; k <= 6; k++) {
    const dx = k * 12;
    P.stroke([[x - w / 2 + dx, y0], [x - w / 2 + dx + (y1 - y0) * 0.6, y1]], TOP.lt, 2, { clip: [clip, panel] });
    P.stroke([[x + w / 2 - dx, y0], [x + w / 2 - dx - (y1 - y0) * 0.6, y1]], TOP.lt, 2, { clip: [clip, panel] });
  }
  for (const px of [x - w / 2, x + w / 2]) P.add(rect(px - 2.5, y0 - 4, 5, y1 - y0 + 4), lin(px - 2.5, 0, px + 2.5, 0, [[0, TOP.hi], [1, TOP.sh]]), true, { lw: 1.2 });
  P.add(rect(x - w / 2 - 4, y0 - 6, w + 8, 5), TOP.lt, true, { lw: 1.2 });
  climbingRose(P, x, y0 + 4, y1, seed, clip);
}
// The fountain's mask: a round smiling sun-face with closed eyes and rays like petals, the spout a
// little shell in its mouth; moss on its chin from the water.
function mask(P, x, y, clip) {
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    const p = ell(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 7, 4.4, a);
    P.add(p, lin(0, y - 26, 0, y + 26, [[0, TOP.hi], [1, GSTONE.sh]]), true, { lw: 1.2 });
  }
  const f = ell(x, y, 17, 17);
  P.add(f, rad(x - 5, y - 6, 22, [[0, TOP.hi], [0.6, TOP.lt], [1, GSTONE.base]]), true, { lw: 1.6 });
  for (const s of [-1, 1]) P.stroke(cr([[x + s * 9, y - 3], [x + s * 6, y - 1], [x + s * 3, y - 3]], false, 3), rgba(GSTONE.deep, 0.9), 1.4);
  P.detail(ell(x - 9, y + 3, 3, 1.8), rgba('#e8b0c0', 0.6));
  P.detail(ell(x + 9, y + 3, 3, 1.8), rgba('#e8b0c0', 0.6));
  const mouth = ell(x, y + 8, 5, 4);
  P.add(mouth, GSTONE.deep, true, { lw: 1 });
  P.add(poly(cr([[x - 4, y + 9], [x, y + 6], [x + 4, y + 9], [x, y + 13]], true, 2)), TOP.lt, true, { lw: 0.9 });
  P.detail(rect(x - 6, y + 14, 12, 40), lin(0, y + 14, 0, y + 54, [[0, rgba(HEDGE[1], 0.55)], [1, rgba(HEDGE[1], 0)]]), { clip, blur: 1.5 });
}

// ---------- The tiers' back rows: clipped hedges, topiaries, moonflowers, arbours ----------
// A clipped hedge from x0 to x1 standing on y, h tall: a soft box with a rounded top, leaf texture lit
// from the moon up left, a dark foot.
export function hedge(P, x0, x1, y, h, seed) {
  const r = rng(seed);
  const pts = [[x0, y], [x0 - 2, y - h * 0.6], [x0 + 4, y - h], [x0 + 14, y - h - 3]];
  for (let x = x0 + 30; x < x1 - 20; x += 22) pts.push([x, y - h - 3 + Math.sin(x * 0.07 + seed) * 1.6]);
  pts.push([x1 - 14, y - h - 3], [x1 - 4, y - h], [x1 + 2, y - h * 0.6], [x1, y]);
  const p = poly(cr(pts, true, 3));
  P.add(p, lin(0, y - h, 0, y, [[0, HEDGE[1]], [0.25, HEDGE[2]], [0.8, HEDGE[3]], [1, HEDGE[4]]]), true, { lw: 1.8, lc: '#1a3432' });
  // the lit top and little leaf scallops
  P.band(p, pts.slice(3, -3).map(([x, yy]) => [x, yy + 3]), 5, rgba(HEDGE[0], 0.6));
  for (let x = x0 + 8; x < x1 - 6; x += 7 + r() * 5) {
    const yy = y - h * (0.15 + r() * 0.75);
    P.detail(ell(x, yy, 4 + r() * 2, 2.6, r() - 0.5), rgba(r() < 0.5 ? HEDGE[0] : HEDGE[4], 0.32), { clip: p });
  }
}
// Topiaries on a short trunk in a stone pot: 'heart', 'cup' (a teacup with a saucer), 'balls'
// (three stacked), 'spiral', 'crown'.
export function topiary(P, x, y, kind) {
  const pot = poly(cr([[x - 13, y - 22], [x + 13, y - 22], [x + 10, y], [x - 10, y]], true, 2));
  P.add(pot, lin(x - 13, 0, x + 13, 0, [[0, TOP.lt], [0.6, GSTONE.base], [1, GSTONE.sh]]), true, { lw: 1.6 });
  P.add(rect(x - 15, y - 26, 30, 5), TOP.lt, true, { lw: 1.4 });
  P.add(rect(x - 2.5, y - 48, 5, 24), '#6a5466', true, { lw: 1.2 });
  const green = (path, cx, cy, rr) => {
    P.add(path, rad(cx - rr * 0.35, cy - rr * 0.45, rr * 1.6, [[0, HEDGE[0]], [0.4, HEDGE[1]], [0.85, HEDGE[2]], [1, HEDGE[3]]]), true, { lw: 1.8, lc: '#1a3432' });
    const r = rng(Math.round(cx * 7 + cy));
    for (let k = 0; k < 9; k++) P.detail(ell(cx + (r() - 0.5) * rr * 1.4, cy + (r() - 0.5) * rr * 1.2, 3.6, 2.2, r()), rgba(HEDGE[0], 0.4), { clip: path });
  };
  if (kind === 'heart') {
    const c = y - 74;
    const p = poly(cr([[x, c + 26], [x - 26, c + 2], [x - 26, c - 14], [x - 14, c - 24], [x, c - 14], [x + 14, c - 24], [x + 26, c - 14], [x + 26, c + 2]], true, 4));
    green(p, x, c, 26);
    rose(P, x - 10, c - 10, 3.6, 1);
    rose(P, x + 8, c + 4, 3.2, 0);
  } else if (kind === 'cup') {
    const c = y - 70;
    green(poly(cr([[x - 30, c + 16], [x + 30, c + 16], [x + 26, c + 22], [x - 26, c + 22]], true, 2)), x, c + 19, 26);
    green(poly(cr([[x - 24, c - 14], [x + 24, c - 14], [x + 20, c + 8], [x + 8, c + 16], [x - 8, c + 16], [x - 20, c + 8]], true, 3)), x, c, 24);
    const handle = poly(ribbon(cr([[x + 22, c - 8], [x + 34, c - 6], [x + 34, c + 4], [x + 20, c + 6]], false, 4), () => 6, {}));
    green(handle, x + 30, c, 8);
    P.add(ell(x, c - 14, 24, 4), HEDGE[3], true, { lw: 1.2, lc: '#1a3432' });
  } else if (kind === 'balls') {
    for (const [dy, rr] of [[-62, 18], [-92, 13], [-114, 9]]) green(ell(x, y + dy, rr, rr * 0.95), x, y + dy, rr);
  } else if (kind === 'spiral') {
    for (let k = 0; k < 5; k++) {
      const yy = y - 56 - k * 16;
      const rr = 22 - k * 4;
      green(ell(x + (k % 2 ? 3 : -3), yy, rr, 9), x, yy, rr);
    }
    P.add(ell(x, y - 140, 4, 4), GOLD[1], true, { lw: 1 });
  } else {
    const c = y - 70;
    green(poly(cr([[x - 22, c + 18], [x + 22, c + 18], [x + 26, c - 14], [x + 13, c - 2], [x, c - 22], [x - 13, c - 2], [x - 26, c - 14]], true, 2)), x, c, 24);
    for (const dx of [-26, 0, 26]) P.add(ell(x + dx, c - (dx ? 16 : 24), 3.2, 3.2), GOLD[1], true, { lw: 1, lc: GOLD[4] });
  }
}
// Moonflowers: a low mound of leaves with big white trumpet blooms open to the moon, faces gold.
export function moonflowers(P, x, y, seed) {
  const r = rng(seed);
  const mound = poly(cr([[x - 30, y], [x - 28, y - 12], [x - 14, y - 22], [x, y - 25], [x + 14, y - 22], [x + 28, y - 12], [x + 30, y]], true, 4));
  P.add(mound, lin(0, y - 25, 0, y, [[0, HEDGE[1]], [1, HEDGE[3]]]), true, { lw: 1.6, lc: '#1a3432' });
  for (let k = 0; k < 7; k++) leaf(P, x - 24 + k * 8, y - 14 - (k % 2) * 6, 5.4, (k - 3) * 0.3, k % 2 ? IVY[2] : IVY[3]);
  for (const [dx, dy, s] of [[-14, -22, 8], [6, -28, 9.5], [20, -18, 7.5], [-2, -14, 6.5]]) {
    const bx = x + dx;
    const by = y + dy;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      const rr = k % 2 ? s * 0.78 : s;
      pts.push([bx + Math.cos(a) * rr, by + Math.sin(a) * rr * 0.9]);
    }
    const b = poly(cr(pts, true, 3));
    P.add(b, rad(bx - s * 0.3, by - s * 0.3, s * 1.3, [[0, MOON[0]], [0.6, MOON[1]], [1, MOON[2]]]), true, { lw: 1.2, lc: '#5a5890' });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + r();
      P.stroke([[bx, by], [bx + Math.cos(a) * s * 0.85, by + Math.sin(a) * s * 0.8]], rgba(MOON[3], 0.6), 0.8);
    }
    P.add(ell(bx, by, s * 0.24, s * 0.24), rad(bx, by, s * 0.3, [[0, '#fff6c8'], [1, '#e8c060']]), true, { lw: 0.8, lc: '#a07a30' });
  }
}
// A rose arbour over the walk: two slim white posts and an arch of trellis, roses climbing up both
// sides and over the top.
export function arbour(P, x, y, seed) {
  const h = 96;
  const r0 = 34;
  const r = rng(seed);
  for (const s of [-1, 1]) {
    const px = x + s * r0;
    P.add(rect(px - 3.5, y - h, 7, h), lin(px - 3.5, 0, px + 3.5, 0, [[0, TOP.hi], [1, TOP.sh]]), true, { lw: 1.6 });
    for (let yy = y - h + 10; yy < y - 4; yy += 14) P.stroke([[px - 3, yy], [px + 3, yy + 6]], rgba(TOP.sh, 0.7), 1);
  }
  const archPts = [];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (i / 16) * Math.PI;
    archPts.push([x + Math.cos(a) * r0, y - h + Math.sin(a) * r0]);
  }
  const arc = poly(ribbon(archPts, () => 7, { caps: true }));
  P.add(arc, TOP.lt, true, { lw: 1.6 });
  P.band(arc, archPts.map(([ax, ay]) => [ax, ay - 2]), 2, rgba(TOP.hi, 0.9));
  // the climbing roses: leaves and blooms along both posts and the arch
  const along = [...Array.from({ length: 7 }, (_, k) => [x - r0, y - 10 - k * 13]), ...archPts.filter((_, i) => i % 2 === 0), ...Array.from({ length: 7 }, (_, k) => [x + r0, y - h + k * 13])];
  along.forEach(([ax, ay], i) => {
    leaf(P, ax + (i % 2 ? 5 : -5), ay, 5, (i % 2 ? 1 : -1) * 0.8, i % 3 ? IVY[2] : IVY[1]);
    if (r() < 0.45) rose(P, ax + (r() - 0.5) * 8, ay + (r() - 0.5) * 6, 3.6 + r() * 1.4, Math.floor(r() * 3));
  });
}

// ---------- A fountain's basin ----------
// A wide round basin on a moulded foot, scalloped rim, three lily pads round the rim (their flowers,
// which open on the beats, are drawn live), and the nozzle: a stone pineapple. The water is live.
export const BASIN = { w: 66, rim: 30 };
export function basinPiece(key, x, y) {
  return piece(key, [x - 80, y - 60, x + 80, y + 4], (P) => {
    const { w, rim } = BASIN;
    const bowl = poly(cr([[x - w, y - rim + 4], [x + w, y - rim + 4], [x + w - 4, y - 8], [x + w - 12, y], [x - w + 12, y], [x - w + 4, y - 8]], true, 3));
    P.add(bowl, lin(x - w, 0, x + w, 0, [[0, GSTONE.sh], [0.3, TOP.lt], [0.7, GSTONE.base], [1, GSTONE.deep]]), true, { lw: 2 });
    for (let i = 1; i < 9; i++) {
      const px = lerp(x - w + 8, x + w - 8, i / 9);
      P.stroke([[px, y - rim + 8], [px + (px - x) * 0.05, y - 4]], rgba(GSTONE.deep, 0.4), 1.2, { clip: bowl });
    }
    P.band(bowl, [[x - w + 6, y - 6], [x + w - 6, y - 6]], 5, rgba(HEDGE[2], 0.4));
    // the scalloped rim
    const sc = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      sc.push([lerp(x - w - 4, x + w + 4, u), y - rim - (i % 2 ? 3 : 0)]);
    }
    const rimP = poly(cr([...sc, [x + w + 4, y - rim + 6], [x - w - 4, y - rim + 6]], true, 3));
    P.add(rimP, lin(0, y - rim - 3, 0, y - rim + 6, [[0, TOP.hi], [1, TOP.lt]]), true, { lw: 1.6 });
    // the pineapple nozzle
    const nx = x;
    const ny = y - rim - 2;
    const pine = poly(cr([[nx - 7, ny], [nx - 8, ny - 10], [nx - 5, ny - 18], [nx, ny - 21], [nx + 5, ny - 18], [nx + 8, ny - 10], [nx + 7, ny]], true, 3));
    P.add(pine, lin(nx - 8, 0, nx + 8, 0, [[0, TOP.hi], [1, GSTONE.sh]]), true, { lw: 1.4 });
    for (let k = 0; k < 4; k++) P.stroke([[nx - 7, ny - 4 - k * 4], [nx + 7, ny - 7 - k * 4]], rgba(GSTONE.sh, 0.7), 0.9, { clip: pine });
    for (const s of [-1, 0, 1]) leaf(P, nx + s * 4, ny - 24, 4, s * 0.6, IVY[2]);
    // the lily pads where the beats bloom
    for (const dx of LILY) {
      const lx = x + dx;
      const ly = y - rim - 1;
      P.add(poly(cr([[lx, ly], [lx - 9, ly - 1], [lx - 8, ly - 4], [lx, ly - 5], [lx + 8, ly - 4], [lx + 9, ly - 1]], true, 3)), HEDGE[1], true, { lw: 1, lc: '#1a3432' });
    }
  }, { out: OUT, lw: 2 });
}
export const LILY = [-46, -20, 46];

// ---------- A garden lantern (the room's task) ----------
// A tall slender iron post with a scrolled crook and a lantern hanging from it: unlit, dark glass with a
// cold blue wisp of a flame waiting; lit, warm. Origin on its foot.
export function lanternPiece(lit) {
  return piece(`mgd:lantern${lit ? 1 : 0}`, [-30, -150, 30, 2], (P) => {
    const base = poly(cr([[-12, 0], [-9, -8], [-4, -14], [4, -14], [9, -8], [12, 0]], true, 3));
    P.add(base, lin(-12, 0, 12, 0, [[0, IRON[1]], [1, IRON[3]]]));
    P.add(rect(-2.4, -128, 4.8, 116), lin(-2, 0, 2, 0, [[0, IRON[0]], [1, IRON[2]]]));
    // the crook
    P.stroke(cr([[0, -126], [6, -138], [18, -140], [24, -132], [22, -124]], false, 5), IRON[3], 4);
    P.stroke(cr([[0, -126], [6, -138], [18, -140], [24, -132]], false, 5), IRON[0], 1.4);
    for (const s of [-1, 1]) P.stroke(cr([[0, -92], [s * 9, -98], [s * 10, -106], [s * 5, -106]], false, 4), IRON[2], 1.8);
    // the lantern hanging from it
    const lx = 22;
    const ly = -110;
    P.stroke([[lx, -124], [lx, ly - 12]], IRON[2], 1.4);
    const glass = poly([[lx - 8, ly - 10], [lx + 8, ly - 10], [lx + 6, ly + 10], [lx - 6, ly + 10]]);
    P.add(glass, lit ? rad(lx, ly, 13, [[0, '#fffbe6'], [0.55, '#ffe0a0'], [1, '#ffb868']]) : lin(0, ly - 10, 0, ly + 10, [[0, '#4a5a86'], [1, '#2e3a62']]), true, { lw: 1.6, lc: IRON[3] });
    P.stroke([[lx, ly - 10], [lx, ly + 10]], IRON[2], 1);
    P.add(poly(cr([[lx - 11, ly - 9], [lx, ly - 18], [lx + 11, ly - 9]], true, 2)), IRON[2], true, { lw: 1.4, lc: IRON[3] });
    P.add(rect(lx - 7, ly + 9, 14, 3), IRON[2], true, { lw: 1 });
    P.add(ell(lx, ly + 15, 2, 2), IRON[1], true, { lw: 0.8 });
    if (!lit) P.add(poly(cr([[lx, ly + 6], [lx - 2.5, ly + 1], [lx, ly - 5], [lx + 2.5, ly + 1]], true, 3)), rgba('#a8d4ff', 0.75), false);
    // a ribbon bow and a little rose twined round the post
    P.add(poly(cr([[0, -64], [-7, -69], [-8, -61]], true, 2)), ROSE[2], true, { lw: 0.8 });
    P.add(poly(cr([[0, -64], [7, -69], [8, -61]], true, 2)), ROSE[2], true, { lw: 0.8 });
    for (let k = 0; k < 4; k++) leaf(P, (k % 2 ? 4 : -4), -40 - k * 8, 4, (k % 2 ? 1 : -1) * 0.8, IVY[2]);
    rose(P, 3, -30, 3.4, 1);
  }, { out: OUT, lw: 1.8 });
}

// ---------- The bandstand on the Cascade ----------
// A round white bandstand: a low stepped floor, slim columns, a scalloped canopy roof with a gold
// finial and bunting; on it a cello and a harp that play by themselves (their bow and strings move
// live) and a music stand.
export function bandstandPiece(x, y) {
  return piece('mgd:bandstand', [x - 120, y - 210, x + 120, y + 4], (P) => {
    // floor
    P.add(poly(cr([[x - 104, y], [x - 100, y - 10], [x + 100, y - 10], [x + 104, y]], true, 2)), lin(0, y - 10, 0, y, [[0, TOP.hi], [1, TOP.sh]]), true, { lw: 1.8 });
    P.add(poly(cr([[x - 94, y - 10], [x - 90, y - 18], [x + 90, y - 18], [x + 94, y - 10]], true, 2)), lin(0, y - 18, 0, y - 10, [[0, TOP.hi], [1, TOP.base]]), true, { lw: 1.6 });
    // the back rail
    for (let k = 0; k <= 16; k++) P.stroke([[x - 80 + k * 10, y - 18], [x - 80 + k * 10, y - 40]], TOP.lt, 2.4);
    P.add(rect(x - 82, y - 44, 164, 5), TOP.lt, true, { lw: 1.2 });
    // columns
    for (const dx of [-84, -30, 30, 84]) {
      const c = rect(x + dx - 4, y - 150, 8, 132);
      P.add(c, lin(x + dx - 4, 0, x + dx + 4, 0, [[0, TOP.hi], [1, TOP.sh]]), true, { lw: 1.6 });
      leaf(P, x + dx - 5, y - 60, 4.4, -0.8, IVY[2]);
      leaf(P, x + dx + 5, y - 74, 4.4, 0.8, IVY[1]);
    }
    // the canopy: a scalloped dome
    const roof = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      roof.push([x - 110 + u * 220, y - 150 - Math.sin(u * Math.PI) * 50]);
    }
    const dome = poly(cr([...roof, [x + 110, y - 146], [x - 110, y - 146]], true, 3));
    P.add(dome, lin(x - 110, 0, x + 110, 0, [[0, '#8a7ac0'], [0.5, '#b0a0e0'], [1, '#7a6ab0']]), true, { lw: 2 });
    for (let k = 1; k < 8; k++) {
      const bx = x - 110 + k * 27.5;
      P.stroke(cr([[x, y - 202], [lerp(x, bx, 0.6), y - 180], [bx, y - 150]], false, 4), rgba('#e8dcff', 0.5), 1.2, { clip: dome });
    }
    // the scalloped valance
    for (let k = 0; k < 11; k++) {
      const vx = x - 100 + k * 20;
      P.add(poly(cr([[vx - 10, y - 148], [vx + 10, y - 148], [vx + 6, y - 138], [vx, y - 135], [vx - 6, y - 138]], true, 3)), k % 2 ? '#f6eeff' : '#ffc4da', true, { lw: 1.2 });
    }
    P.add(ell(x, y - 206, 6, 6), rad(x - 2, y - 208, 7, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.2, lc: GOLD[4] });
    P.stroke([[x, y - 200], [x, y - 214]], GOLD[3], 2);
    // the cello (left), on its spike, a little tilted
    const cx = x - 40;
    const cy = y - 18;
    const body = poly(cr([[cx - 2, cy - 10], [cx - 14, cy - 18], [cx - 15, cy - 34], [cx - 9, cy - 42], [cx - 13, cy - 52], [cx - 9, cy - 64], [cx + 1, cy - 66], [cx + 9, cy - 62], [cx + 11, cy - 52], [cx + 7, cy - 42], [cx + 13, cy - 34], [cx + 12, cy - 18], [cx + 2, cy - 10]], true, 3));
    P.add(body, rad(cx - 4, cy - 46, 40, [[0, '#d88a5a'], [0.6, '#a8583a'], [1, '#6e3424']]), true, { lw: 1.6 });
    P.add(rect(cx - 1.5, cy - 104, 3, 40), '#3a2028', true, { lw: 1 });
    P.add(ell(cx, cy - 106, 3.4, 4), '#3a2028', true, { lw: 1 });
    for (const dx of [-3, -1, 1, 3]) P.stroke([[cx + dx * 0.6, cy - 100], [cx + dx, cy - 24]], rgba('#fff2d0', 0.7), 0.6);
    for (const s of [-1, 1]) P.stroke(cr([[cx + s * 5, cy - 46], [cx + s * 6, cy - 40], [cx + s * 5, cy - 34]], false, 3), '#3a2028', 1.2);
    P.add(rect(cx - 5, cy - 28, 10, 3), '#3a2028');
    P.stroke([[cx, cy - 10], [cx + 2, cy]], IRON[2], 1.4);
    // the harp (right)
    const hx = x + 34;
    const hy = y - 18;
    P.add(poly(ribbon(cr([[hx - 16, hy], [hx - 18, hy - 40], [hx - 14, hy - 80], [hx - 4, hy - 96]], false, 5), () => 6, {})), lin(0, hy - 96, 0, hy, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.4, lc: GOLD[4] });
    P.add(poly(ribbon(cr([[hx - 4, hy - 96], [hx + 10, hy - 90], [hx + 20, hy - 70], [hx + 22, hy - 50]], false, 5), () => 5, {})), lin(0, hy - 96, 0, hy - 50, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.4, lc: GOLD[4] });
    P.add(poly(ribbon([[hx - 16, hy], [hx + 22, hy - 50]], () => 5, {})), GOLD[2], true, { lw: 1.4, lc: GOLD[4] });
    P.add(poly(cr([[hx - 22, hy], [hx - 10, hy], [hx - 12, hy - 6], [hx - 20, hy - 6]], true, 2)), GOLD[3], true, { lw: 1.2 });
    // the music stand
    P.stroke([[x, y - 18], [x, y - 60]], IRON[2], 1.8);
    P.add(poly([[x - 12, y - 78], [x + 12, y - 78], [x + 10, y - 60], [x - 10, y - 60]]), '#fff8ee', true, { lw: 1.2 });
    for (let k = 0; k < 4; k++) P.stroke([[x - 8, y - 74 + k * 3.6], [x + 8, y - 74 + k * 3.6]], rgba('#6a5a90', 0.5), 0.6);
  }, { out: OUT, lw: 2 });
}
// The harp's strings (drawn live so they can shimmer): from its neck to its sounding board.
export function harpStrings(x, y) {
  const hx = x + 34;
  const hy = y - 18;
  const out = [];
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7;
    out.push([[lerp(hx - 14, hx + 18, u), lerp(hy - 6, hy - 46, u)], [lerp(hx - 12, hx + 20, u), lerp(hy - 84, hy - 58, u)]]);
  }
  return out;
}

// ---------- The manor's front, close over the Front Steps ----------
// Built of repeated bays so it stays light: a bay of two tall arched windows (lit, curtains tied back)
// between pilasters, under a cornice and a mansard roof with a dormer; and the centre, the grand door
// up a few steps, columns, a balcony over it and a pediment with the heart.
const MW = ['#7a72b4', '#5e5698', '#46407a', '#332e60'];
const MR = ['#4e4a84', '#3a366a', '#2a2650'];
const LIT = ['#fff6d6', '#ffe0a0', '#ffc070', '#d88a50'];
export const BAY = 110;
export const FRONT = { base: 490, top: 214 };
function winArch(P, x, y, w, h) {
  const pts = [[x - w / 2, y + h / 2], [x - w / 2, y - h / 2 + w / 2]];
  for (let i = 1; i < 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    pts.push([x + Math.cos(a) * (w / 2), y - h / 2 + w / 2 + Math.sin(a) * (w / 2)]);
  }
  pts.push([x + w / 2, y - h / 2 + w / 2], [x + w / 2, y + h / 2]);
  const frame = poly(pts.map(([px, py]) => [x + (px - x) * 1.22, py - (py < y ? 3 : -2)]));
  P.add(frame, lin(0, y - h / 2, 0, y + h / 2, [[0, MW[0]], [1, MW[1]]]), true, { lw: 1.6 });
  const p = poly(pts);
  P.add(p, rad(x, y + h * 0.15, h * 0.8, [[0, LIT[0]], [0.5, LIT[1]], [1, LIT[3]]]), true, { lw: 1.4 });
  for (const s of [-1, 1]) P.detail(poly(cr([[x + s * w / 2, y - h / 2 + w * 0.35], [x + s * w * 0.18, y - h / 2 + w * 0.45], [x + s * w * 0.3, y + h * 0.12], [x + s * w / 2, y + h * 0.32]], true, 3)), rgba('#c8607a', 0.6), { clip: p });
  P.stroke([[x, y - h / 2 + 3], [x, y + h / 2]], rgba(MW[3], 0.8), 1.4, { clip: p });
  for (let k = 1; k < 4; k++) P.stroke([[x - w / 2, y - h / 2 + (h * k) / 4], [x + w / 2, y - h / 2 + (h * k) / 4]], rgba(MW[3], 0.6), 1, { clip: p });
  P.add(rect(x - w / 2 - 5, y + h / 2, w + 10, 4), MW[0], true, { lw: 1 });
  // a window box of roses
  P.add(rect(x - w / 2 - 2, y + h / 2 + 4, w + 4, 7), lin(0, y + h / 2 + 4, 0, y + h / 2 + 11, [[0, '#8a6a7a'], [1, '#5a4050']]), true, { lw: 1.2 });
  for (let k = 0; k < 4; k++) rose(P, x - w / 2 + 3 + k * (w / 3), y + h / 2 + 3 - (k % 2) * 2, 2.8, k % 3);
}
export function bayPiece() {
  const { base, top } = FRONT;
  return piece('mgd:bay', [-4, top - 80, BAY + 4, base + 2], (P) => {
    const wall = rect(0, top, BAY, base - top);
    P.add(wall, lin(0, top, 0, base, [[0, MW[1]], [1, MW[2]]]), true, { lw: 1.8 });
    for (let y = top + 18; y < base; y += 18) P.stroke([[0, y], [BAY, y]], rgba(MW[3], 0.35), 1, { clip: wall });
    for (const px of [0, BAY]) P.add(rect(px - 7, top, 14, base - top), lin(px - 7, 0, px + 7, 0, [[0, MW[0]], [1, MW[1]]]), true, { lw: 1.4 });
    winArch(P, BAY / 2, top + 76, 30, 74);
    winArch(P, BAY / 2, base - 70, 32, 80);
    P.add(rect(-6, top + 132, BAY + 12, 6), MW[0], true, { lw: 1.2 });
    // cornice, mansard, dormer
    P.add(rect(-6, top - 8, BAY + 12, 10), MW[0], true, { lw: 1.4 });
    const roof = poly([[-6, top - 8], [6, top - 64], [BAY - 6, top - 64], [BAY + 6, top - 8]]);
    P.add(roof, lin(0, top - 64, 0, top - 8, [[0, MR[0]], [1, MR[2]]]), true, { lw: 1.8 });
    for (let k = 1; k < 5; k++) P.stroke([[0, top - 8 - k * 11], [BAY, top - 8 - k * 11]], rgba(MR[0], 0.7), 1, { clip: roof });
    const dx = BAY / 2;
    const dorm = poly([[dx - 14, top - 10], [dx - 14, top - 38], [dx, top - 52], [dx + 14, top - 38], [dx + 14, top - 10]]);
    P.add(dorm, MW[1], true, { lw: 1.6 });
    P.add(poly([[dx - 18, top - 37], [dx, top - 56], [dx + 18, top - 37]]), MR[1], true, { lw: 1.4 });
    winArch(P, dx, top - 24, 14, 22);
    P.stroke([[6, top - 64], [BAY - 6, top - 64]], rgba('#e8e0ff', 0.6), 2);
  }, { out: OUT, lw: 2 });
}
export const DOOR_W = 260;
export function doorPiece() {
  const { base, top } = FRONT;
  const W = DOOR_W;
  const c = W / 2;
  return piece('mgd:door', [-10, top - 130, W + 10, base + 2], (P) => {
    const wall = rect(0, top - 20, W, base - top + 20);
    P.add(wall, lin(0, top, 0, base, [[0, MW[0]], [1, MW[1]]]), true, { lw: 1.8 });
    for (let y = top; y < base; y += 18) P.stroke([[0, y], [W, y]], rgba(MW[3], 0.3), 1, { clip: wall });
    // columns either side of the door
    for (const dx of [-62, -40, 40, 62]) {
      const x = c + dx;
      P.add(rect(x - 7, top + 120, 14, base - top - 124), lin(x - 7, 0, x + 7, 0, [[0, TOP.hi], [0.5, TOP.lt], [1, TOP.sh]]), true, { lw: 1.6 });
      P.add(rect(x - 10, top + 112, 20, 9), TOP.lt, true, { lw: 1.2 });
      P.add(rect(x - 10, base - 8, 20, 8), TOP.base, true, { lw: 1.2 });
    }
    // the doorway: an arched opening, its doors swung back (the swirl turns in it), a fanlight
    const dw = 34;
    const dTop = base - 116;
    const open = poly([[c - dw, base], [c - dw, dTop + dw], ...Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI + (i / 10) * Math.PI;
      return [c + Math.cos(a) * dw, dTop + dw + Math.sin(a) * dw];
    }), [c + dw, dTop + dw], [c + dw, base]]);
    P.add(open, rad(c, base - 40, 110, [[0, '#ffe8b8'], [0.5, '#e8b078'], [1, '#8a5a6a']]), true, { lw: 2 });
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + ((k + 0.5) / 9) * Math.PI;
      P.stroke([[c, dTop + dw], [c + Math.cos(a) * dw, dTop + dw + Math.sin(a) * dw]], rgba(GOLD[3], 0.7), 1.2, { clip: open });
    }
    for (const s of [-1, 1]) {
      const leafP = poly([[c + s * dw, base], [c + s * dw, dTop + dw], [c + s * (dw + 10), dTop + dw + 6], [c + s * (dw + 10), base - 4]]);
      P.add(leafP, lin(0, dTop, 0, base, [[0, '#8a5a8a'], [1, '#5a3a62']]), true, { lw: 1.4 });
    }
    // the balcony over it
    const by = top + 104;
    P.add(rect(c - 76, by, 152, 8), TOP.lt, true, { lw: 1.4 });
    for (let k = 0; k <= 18; k++) P.stroke([[c - 72 + k * 8, by], [c - 72 + k * 8, by - 18]], TOP.lt, 2.2);
    P.add(rect(c - 78, by - 22, 156, 5), TOP.lt, true, { lw: 1.2 });
    winArch(P, c - 40, top + 50, 30, 74);
    winArch(P, c + 40, top + 50, 30, 74);
    // the pediment with the heart
    const ped = poly([[-8, top - 18], [c, top - 112], [W + 8, top - 18]]);
    P.add(ped, lin(0, top - 112, 0, top - 18, [[0, TOP.lt], [1, TOP.sh]]), true, { lw: 2 });
    const inner = poly([[16, top - 26], [c, top - 98], [W - 16, top - 26]]);
    P.add(inner, lin(0, top - 98, 0, top - 26, [[0, MW[0]], [1, MW[1]]]), true, { lw: 1.4 });
    heart(P, c, top - 54, 16);
    for (const s of [-1, 1]) P.stroke(cr([[c + s * 18, top - 46], [c + s * 40, top - 40], [c + s * 46, top - 52], [c + s * 38, top - 56]], false, 4), GOLD[3], 2);
    // steps up to the door
    for (let k = 0; k < 3; k++) P.add(rect(c - 56 - k * 10, base - 6 - (2 - k) * 0, 112 + k * 20, 3), TOP.hi, false);
  }, { out: OUT, lw: 2 });
}
// The Lantern Walk's ground: a gravel walk with a lawn lip and soft earth under it.
export function walkPiece(x0, x1, y) {
  return piece('mgd:walk', [x0, y - 14, x1, BOTTOM + 6], (P) => {
    const land = rect(x0, y, x1 - x0, BOTTOM + 6 - y);
    P.add(land, lin(0, y, 0, BOTTOM, [[0, '#4a3e74'], [0.35, '#3a3062'], [1, '#221c44']]), false);
    const r = rng(77);
    for (let i = 0; i < 4; i++) P.band(land, [[x0, y + 24 + i * 20], [x1, y + 28 + i * 20]], 3, rgba('#6a5a98', 0.18));
    // the gravel walk's edge stones
    for (let x = x0; x < x1; x += 34) {
      const p = poly(cr([[x + 2, y + 2], [x + 32, y + 2], [x + 32, y + 12], [x + 2, y + 12]], true, 2));
      P.add(p, lin(0, y + 2, 0, y + 12, [[0, TOP.lt], [1, GSTONE.sh]]), true, { lw: 1.2 });
    }
    // the lawn lip with tufts and clover
    const lip = rect(x0, y - 3, x1 - x0, 6);
    P.add(lip, lin(0, y - 3, 0, y + 3, [[0, '#a6e2a6'], [1, '#539e74']]), true, { lw: 1.4, lc: '#2e5a4a' });
    for (let x = x0 + 4; x < x1; x += 9 + r() * 10) {
      const h = 4 + r() * 5;
      P.add(poly(cr([[x - 3, y], [x - 2, y - h * 0.6], [x, y - h], [x + 1.4, y - h * 0.4], [x + 3, y]], true, 3)), lin(0, y - h, 0, y, [[0, '#c4ecb4'], [1, '#62ac7c']]), true, { lw: 0.9, lc: '#2e5a4a' });
    }
  }, { out: OUT, lw: 1.6 });
}
export { newel, urn, star4, mixHex };
