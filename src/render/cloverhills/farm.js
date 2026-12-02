// Clover Hills' farm pieces (render/cloverhills/index.js places them where layout.js says): the big red barn, the
// scarecrow, the fences, the haystack, the beehives, the old oak, each gathering spot's own place, the trapdoors and
// their ladders, the farm lamp and the cellar lanterns, the two gates and the views through them. Each is painted once
// (bossart/kit.js pieces) round its own foot (0, 0) unless it says otherwise; index.js moves the living bits.
import { TAU, lerp, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { OUT, WOOD, GRASS, SOIL, STONE, PETAL, rng, rect, flower } from '../sproutvillage/ground.js';
import { RED, THATCH, CREAM, SKY, PINK } from '../sproutvillage/buildings.js';
import { letterSign, lettersReady } from '../lettering.js';

export const LEAF = ['#effcdf', '#c4eca4', '#98d888', '#6cbc72', '#4a9058'];
export const BARK = ['#ecd4bc', '#c9a487', '#a8806a', '#86604f', '#5e4038'];
export const HAY = ['#fff4c0', '#f8dc80', '#e8be58', '#c8963c', '#966a2a'];
// (the farm's ink: a soft warm plum, lighter than the towns' OUT, so the many small farm things never read as
// black-outlined; 2026-12-02, the player: "too much black outlines and blops")
const INK = '#8a6a74';
const IRON = ['#e8e4f0', '#b8b0c8', '#8a80a0', '#625878', '#403a52'];
const BLUE = ['#eef4ff', '#c6d8ff', '#98b4f4', '#6a8adc', '#4a62b0'];

// ---------- the big barn ----------
// Round its foot's middle; `w` its width. The rooster's weathervane stands on the ridge (index.js draws the rooster,
// a live puppet, on the vane's arrow at barnVane()). Its doors are a piece of their own (they rattle when MacGoblin
// stirs); the loft door above stands open on its hay, the loft landing (the map's `loft` platform) under it.
export const barnTall = (w) => w * 0.62;
export const barnVane = (w) => [0, -barnTall(w) - w * 0.42 - 44];
export function barnPiece(w, loft) {
  const H = barnTall(w);
  const R = w * 0.42;
  return piece(`ch:barn:${w}:${loft ? loft.join(',') : ''}`, [-w / 2 - 30, -H - R - 60, w / 2 + 30, 8], (P) => {
    P.detail(ell(0, 2, w * 0.62, 6), rgba('#5a4050', 0.2));
    // the walls: red boards, a white trim, the lit left
    const wall = rect(-w / 2, -H, w, H);
    P.add(wall, lin(-w / 2, 0, w / 2, 0, [[0, RED[2]], [0.55, RED[3]], [1, mixHex(RED[3], RED[4], 0.5)]]), true, { lw: 2.2 });
    for (let x = -w / 2 + 14; x < w / 2; x += 14) P.stroke([[x, -H + 4], [x, -2]], rgba(RED[4], 0.35), 1.2, { clip: wall });
    P.band(wall, [[-w / 2 + 3, -H], [-w / 2 + 3, 0]], 5, rgba(RED[1], 0.6));
    // the roof: a gambrel, deep red shingles, white bargeboards
    const roof = poly([[-w / 2 - 16, -H + 6], [-w / 2 + 8, -H - R * 0.62], [0, -H - R], [w / 2 - 8, -H - R * 0.62], [w / 2 + 16, -H + 6]]);
    P.add(roof, lin(0, -H - R, 0, -H, [[0, RED[3]], [1, RED[4]]]), true, { lw: 2.2 });
    for (let k = 1; k < 6; k++) {
      const y = -H - R + (R * k) / 6;
      P.stroke([[-w / 2 - 16 + (k / 6) * 0, y], [w / 2 + 16, y]], rgba(RED[4], 0.5), 1.1, { clip: roof });
    }
    P.stroke([[-w / 2 - 14, -H + 4], [-w / 2 + 8, -H - R * 0.62], [0, -H - R], [w / 2 - 8, -H - R * 0.62], [w / 2 + 14, -H + 4]], CREAM.hi, 4);
    // the trim: white corner boards and a band along the eaves
    for (const x of [-w / 2 + 3, w / 2 - 3]) P.add(rect(x - 3, -H, 6, H), CREAM.base, true, { lw: 1 });
    P.add(rect(-w / 2, -H - 2, w, 6), CREAM.base, true, { lw: 1 });
    // the loft door, open on its hay, a beam and pulley over it
    const ld = { x: -w * 0.13, y: -H - R * 0.55, w: w * 0.26, h: R * 0.5 };
    P.add(rect(ld.x - 4, ld.y - 4, ld.w + 8, ld.h + 4), CREAM.base, true, { lw: 1.4 });
    P.add(rect(ld.x, ld.y, ld.w, ld.h), lin(0, ld.y, 0, ld.y + ld.h, [[0, '#5a3a3a'], [1, '#7a4a44']]), true, { lw: 1 });
    const r = rng(w);
    for (let i = 0; i < 16; i++) P.detail(ell(ld.x + 4 + r() * (ld.w - 8), ld.y + ld.h - 4 - r() * ld.h * 0.6, 5, 3, r() - 0.5), HAY[1 + (i % 3)]);
    for (let i = 0; i < 8; i++) P.stroke([[ld.x + 4 + r() * (ld.w - 8), ld.y + ld.h - 2], [ld.x + 2 + r() * (ld.w - 4), ld.y + ld.h * 0.4]], HAY[3], 0.8);
    // the open loft shutter swung back against the wall
    P.add(poly([[ld.x + ld.w + 4, ld.y], [ld.x + ld.w + 4 + ld.w * 0.45, ld.y + 4], [ld.x + ld.w + 4 + ld.w * 0.45, ld.y + ld.h + 2], [ld.x + ld.w + 4, ld.y + ld.h]]), RED[2], true, { lw: 1.2 });
    P.stroke([[ld.x + ld.w + 6, ld.y + 2], [ld.x + ld.w + 2 + ld.w * 0.45, ld.y + ld.h]], CREAM.base, 2.4);
    P.add(rect(-6, ld.y - 18, 12, 14), WOOD[3], true, { lw: 1.2 });
    P.add(rect(-3, ld.y - 30, 6, 14), WOOD[2], true, { lw: 1 });
    // the loft landing: a plank ledge on two brackets under the loft door (the map's `loft` platform, local x)
    if (loft) {
      const [l0, l1, ly] = loft;
      P.add(rect(l0, ly, l1 - l0, 7), lin(0, ly, 0, ly + 7, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
      for (let x = l0 + 12; x < l1; x += 12) P.stroke([[x, ly + 1], [x, ly + 6]], rgba(WOOD[4], 0.4), 0.9);
      for (const x of [l0 + 10, l1 - 10]) P.add(poly([[x - 3, ly + 7], [x + 3, ly + 7], [x + 3, ly + 24], [x - 3, ly + 10]]), WOOD[3], true, { lw: 1.1 });
      for (let x = l0 + 6; x < l1 - 4; x += 9) P.detail(ell(x, ly - 1, 5, 2.2, 0.3), HAY[2]);
    }
    // the big doors' frame (the doors are their own piece), the hay spilled at its foot
    P.add(rect(-w * 0.3 - 6, -H * 0.66 - 6, w * 0.6 + 12, H * 0.66 + 6), CREAM.base, true, { lw: 1.6 });
    for (let i = 0; i < 22; i++) P.detail(ell((r() - 0.5) * w * 0.8, -1 - r() * 2, 5, 2, r() - 0.5), HAY[1 + (i % 3)]);
    // a little round window either side, lit warm inside
    for (const x of [-w * 0.4, w * 0.4]) {
      P.add(ell(x, -H * 0.62, 9, 9), CREAM.base, true, { lw: 1.4 });
      P.add(ell(x, -H * 0.62, 6.4, 6.4), rad(x - 2, -H * 0.62 - 2, 8, [[0, '#fff4d0'], [1, '#f0c070']]), true, { lw: 0.9 });
      P.stroke([[x - 6, -H * 0.62], [x + 6, -H * 0.62]], CREAM.base, 1.4);
      P.stroke([[x, -H * 0.62 - 6], [x, -H * 0.62 + 6]], CREAM.base, 1.4);
    }
    // the weathervane on the ridge: a post, the compass arms, the arrow the rooster sleeps on
    const [, vy] = barnVane(w);
    P.add(rect(-2.2, vy + 4, 4.4, -H - R - vy - 2), IRON[3], true, { lw: 1 });
    P.stroke([[-14, vy + 24], [14, vy + 24]], IRON[3], 2);
    P.stroke([[0, vy + 14], [0, vy + 34]], IRON[3], 2);
    for (const [x, y, t] of [[-20, vy + 27, 'W'], [20, vy + 27, 'E']]) P.add(ell(x, y - 3, 3.2, 3.2), IRON[2], true, { lw: 0.8 });
    P.add(poly([[-26, vy + 6], [20, vy + 6], [20, vy + 2], [30, vy + 7], [20, vy + 12], [20, vy + 8], [-26, vy + 8], [-32, vy + 3], [-28, vy + 7], [-32, vy + 11]]), IRON[2], true, { lw: 1 });
  }, { out: INK, lw: 1.6 });
}
export function barnDoorsPiece(w) {
  const H = barnTall(w);
  const dw = w * 0.3;
  const dh = H * 0.66;
  return piece(`ch:barndoors:${w}:${lettersReady() ? 'f' : 'n'}`, [-dw - 4, -dh - 4, dw + 4, 2], (P) => {
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -dw : 0;
      const door = rect(x0, -dh, dw, dh);
      P.add(door, lin(x0, 0, x0 + dw, 0, [[0, RED[2]], [1, RED[3]]]), true, { lw: 1.6 });
      for (let x = x0 + 9; x < x0 + dw; x += 9) P.stroke([[x, -dh + 2], [x, -2]], rgba(RED[4], 0.3), 1, { clip: door });
      // the white X brace and frame of a barn door
      P.add(rect(x0 + 2, -dh + 2, dw - 4, dh - 4), 'rgba(0,0,0,0)', true, { lw: 3.4, lc: CREAM.base });
      P.stroke([[x0 + 4, -dh + 4], [x0 + dw - 4, -4]], CREAM.base, 3.4);
      P.stroke([[x0 + dw - 4, -dh + 4], [x0 + 4, -4]], CREAM.base, 3.4);
    }
    // the bar across them, and a sign MacGoblin hung there himself
    P.add(rect(-dw * 0.7, -dh * 0.5 - 3, dw * 1.4, 6), WOOD[3], true, { lw: 1.2 });
    letterSign(P, 0, -dh - 14, 'KEEP OUT', 'warn', 62);
  }, { out: INK, lw: 1.4 });
}

// ---------- the scarecrow: its post and body, its head (index.js nods it) ----------
export function scarecrowPiece() {
  return piece('ch:scarecrow', [-48, -128, 48, 6], (P) => {
    P.detail(ell(0, 1, 22, 3.4), rgba('#5a4050', 0.18));
    P.add(rect(-3, -112, 6, 112), lin(-3, 0, 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    P.add(rect(-40, -86, 80, 6), lin(0, -86, 0, -80, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    // a patched blue shirt on the cross, straw poking out of the cuffs and hem
    const shirt = poly(cr([[-34, -86], [-12, -92], [12, -92], [34, -86], [34, -74], [16, -76], [18, -44], [-18, -44], [-16, -76], [-34, -74]], true, 3));
    P.add(shirt, lin(-30, 0, 30, 0, [[0, BLUE[1]], [0.5, BLUE[2]], [1, BLUE[3]]]), true, { lw: 1.6 });
    P.add(rect(-10, -66, 10, 9), PINK[2], true, { lw: 1 });
    for (const [x, y] of [[-7, -64], [-3, -60]]) P.stroke([[x, y], [x + 3, y + 1]], PINK[4], 0.8);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P.stroke([[s * 34, -84 + i * 3], [s * (40 + i * 2), -82 + i * 4]], HAY[2], 1.2);
    for (let i = 0; i < 7; i++) P.stroke([[-14 + i * 4.6, -45], [-15 + i * 4.8, -36 + (i % 2) * 3]], HAY[2], 1.2);
    // a rope belt and a crow-less shoulder (the crows all sleep in too)
    P.stroke([[-17, -54], [17, -54]], HAY[3], 2);
  }, { out: INK, lw: 1.4 });
}
// Round the neck (0, 0): the sack head with stitched eyes shut, a little smile, the straw hat.
export function scarecrowHeadPiece() {
  return piece('ch:scarecrowhead', [-30, -48, 30, 6], (P) => {
    P.add(ell(0, -16, 15, 15), lin(-12, -30, 12, 0, [[0, '#fbecc8'], [1, '#e8cc98']]), true, { lw: 1.6 });
    P.detail(ell(5, -10, 10, 8), rgba('#c8a070', 0.25));
    // asleep: two stitched curves for eyes, a stitched smile, rosy patches
    for (const x of [-6, 6]) P.stroke(cr([[x - 3.6, -18], [x, -16], [x + 3.6, -18]], false, 3), '#6a4a3a', 1.2);
    P.stroke(cr([[-5, -9], [0, -6.6], [5, -9]], false, 3), '#6a4a3a', 1.1);
    for (const x of [-9, 9]) P.detail(ell(x, -12, 3, 1.8), rgba(PINK[2], 0.7));
    // the straw hat, a little crooked
    P.add(ell(0, -28, 24, 5, -0.12), lin(0, -34, 0, -22, [[0, HAY[1]], [1, HAY[3]]]), true, { lw: 1.4 });
    P.add(poly(cr([[-12, -29], [-10, -42], [0, -46], [10, -42], [12, -31]], true, 3)), lin(0, -46, 0, -28, [[0, HAY[0]], [1, HAY[2]]]), true, { lw: 1.4 });
    P.stroke([[-11, -32], [11, -34]], RED[3], 2.4);
    for (let i = 0; i < 6; i++) P.stroke([[-12 + i * 5, 0], [-13 + i * 5.4, 5]], HAY[2], 1.1);
  }, { out: INK, lw: 1.4 });
}

// ---------- fences, the haystack, the beehives ----------
export function fencePiece(x0, x1) {
  const len = x1 - x0;
  return piece(`ch:fence:${len}`, [-4, -40, len + 4, 4], (P) => {
    for (const y of [-29, -14]) P.add(rect(0, y, len, 5), lin(0, y, 0, y + 5, [[0, CREAM.hi], [1, CREAM.sh]]), true, { lw: 1.2 });
    for (let x = 0; x <= len; x += 38) P.add(poly([[x - 4, 0], [x - 4, -32], [x, -37], [x + 4, -32], [x + 4, 0]]), lin(x - 4, 0, x + 4, 0, [[0, CREAM.hi], [1, CREAM.sh]]), true, { lw: 1.2 });
    const r = rng(len);
    for (let x = 6; x < len; x += 13 + r() * 10) P.add(ell(x, -2, 6, 3.4), GRASS[(x | 0) % 2 ? 2 : 1], true, { lw: 0.8, lc: GRASS[4] });
  }, { out: INK, lw: 1.3 });
}
export function haystackPiece() {
  return piece('ch:haystack', [-48, -78, 52, 6], (P) => {
    P.detail(ell(0, 1, 42, 4), rgba('#5a4050', 0.18));
    const stack = poly(cr([[-42, 0], [-40, -30], [-26, -58], [0, -70], [26, -58], [40, -30], [42, 0]], true, 4));
    P.add(stack, lin(-30, -70, 30, 0, [[0, HAY[0]], [0.4, HAY[1]], [1, HAY[3]]]), true, { lw: 1.8 });
    const r = rng(41);
    for (let i = 0; i < 40; i++) {
      const x = (r() - 0.5) * 70;
      const y = -6 - r() * 56;
      P.stroke([[x, y], [x + (r() - 0.5) * 6, y + 8 + r() * 6]], rgba(HAY[r() < 0.5 ? 3 : 4], 0.6), 1, { clip: stack });
    }
    P.band(stack, cr([[-30, -40], [-10, -62], [10, -64]], false, 4), 8, rgba('#ffffff', 0.35));
    // the pitchfork stuck in it, leaning
    P.stroke([[24, -40], [50, -86]], WOOD[3], 3);
    for (const d of [-4, 0, 4]) P.stroke([[24 + d * 0.5, -40 + d * 0.9], [16 + d, -26 + d * 0.4]], IRON[2], 1.4);
  }, { out: INK, lw: 1.4 });
}
export function beehivesPiece() {
  return piece('ch:beehives', [-50, -62, 50, 6], (P) => {
    P.detail(ell(0, 1, 44, 3.4), rgba('#5a4050', 0.18));
    P.add(rect(-42, -14, 84, 6), WOOD[2], true, { lw: 1.2 });
    for (const x of [-36, 36]) P.add(rect(x - 3, -10, 6, 10), WOOD[3], true, { lw: 1 });
    // two straw skeps on the bench, their coils, a little doorway each
    for (const [x, s] of [[-20, 1], [20, 0.9]]) {
      const skep = poly(cr([[x - 18 * s, -14], [x - 18 * s, -30 * s - 14], [x - 8 * s, -44 * s - 14], [x + 8 * s, -44 * s - 14], [x + 18 * s, -30 * s - 14], [x + 18 * s, -14]], true, 4));
      P.add(skep, lin(x - 16, 0, x + 16, 0, [[0, HAY[1]], [0.5, HAY[2]], [1, HAY[3]]]), true, { lw: 1.5 });
      for (let k = 1; k < 6; k++) P.stroke([[x - 20 * s, -14 - k * 8 * s], [x + 20 * s, -14 - k * 8 * s]], rgba(HAY[4], 0.5), 1.4, { clip: skep });
      P.add(ell(x, -19, 4.6 * s, 3.4 * s), '#6a4a2a', true, { lw: 0.8 });
    }
    // a honey jar left on the bench
    P.add(poly(cr([[30, -14], [29, -24], [38, -24], [37, -14]], true, 3)), lin(30, 0, 38, 0, [[0, '#ffe8a0'], [1, '#f0b040']]), true, { lw: 1 });
    P.add(rect(29, -27, 9, 3), PINK[2], true, { lw: 0.8 });
  }, { out: INK, lw: 1.4 });
}

// ---------- the old oak: its trunk (the crown is a piece of its own; index.js lets it breathe) ----------
export function oakTrunkPiece(s, crownAt) {
  return piece(`ch:oak:${s}:${crownAt}`, [-70 * s, -crownAt - 30, 70 * s, 8], (P) => {
    P.detail(ell(0, 2, 60 * s, 5), rgba('#5a4050', 0.2));
    const trunk = poly(cr([[-36 * s, 2], [-18 * s, -10], [-15 * s, -crownAt * 0.5], [-26 * s, -crownAt + 6], [-14 * s, -crownAt - 10], [-2 * s, -crownAt + 10], [6 * s, -crownAt - 14], [24 * s, -crownAt + 2], [14 * s, -crownAt * 0.5], [18 * s, -10], [38 * s, 2]], true, 5));
    P.add(trunk, lin(-20 * s, 0, 20 * s, 0, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
    P.band(trunk, cr([[-12 * s, -4], [-11 * s, -crownAt * 0.5], [-16 * s, -crownAt + 10]], false, 4), 3, rgba(BARK[0], 0.7));
    for (const dx of [-4, 5]) P.stroke(cr([[dx * s, -8], [(dx + 1) * s, -crownAt * 0.45], [dx * s, -crownAt * 0.8]], false, 4), rgba(BARK[4], 0.3), 1.1, { clip: trunk });
    // a knothole with a little sleeping dormouse-sized dark inside, a swing rope's old knot
    P.add(ell(4 * s, -crownAt * 0.42, 5 * s, 7 * s), '#5a3a34', true, { lw: 1.2 });
    P.detail(ell(3 * s, -crownAt * 0.42 - 2, 2.4 * s, 3 * s), rgba('#ffffff', 0.12));
    for (const dx of [-30, 30]) P.add(ell(dx * s, 0, 10 * s, 4), GRASS[2], true, { lw: 0.9, lc: GRASS[4] });
  }, { out: INK, lw: 1.4 });
}

// ---------- each gathering spot's own place ----------
// Ore: a rock bulging from the cellar's wall at the floor, with a glint of copper.
export function rockPiece() {
  return piece('ch:rock', [-40, -50, 40, 4], (P) => {
    const rock = poly(cr([[-36, 2], [-34, -20], [-20, -42], [4, -46], [26, -34], [36, -10], [34, 2]], true, 4));
    P.add(rock, lin(-30, -46, 30, 0, [[0, STONE.lt], [0.5, STONE.base], [1, STONE.deep]]), true, { lw: 1.8 });
    P.band(rock, cr([[-24, -30], [-6, -42], [14, -40]], false, 4), 6, rgba('#ffffff', 0.4));
    for (const [x, y] of [[-12, -18], [10, -26], [4, -10]]) {
      P.add(poly([[x - 4, y], [x, y - 5], [x + 5, y - 1], [x + 1, y + 4]]), lin(x - 4, y - 5, x + 5, y + 4, [[0, '#ffd8a8'], [1, '#d88a4a']]), true, { lw: 0.8 });
    }
    P.stroke(cr([[-20, -6], [-8, -14], [2, -4]], false, 3), rgba(STONE.deep, 0.6), 1);
  }, { out: INK, lw: 1.3 });
}
// Fruit: the strawberry patch, leaves and red berries on the field.
export function berriesPiece() {
  return piece('ch:berries', [-32, -18, 32, 4], (P) => {
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const x = -26 + i * 6.4;
      P.add(ell(x, -5 - (i % 2) * 3, 6, 4, r() - 0.5), GRASS[i % 2 ? 2 : 3], true, { lw: 0.8, lc: GRASS[4] });
    }
    for (const [x, y] of [[-18, -3], [-6, -6], [8, -3], [19, -5]]) {
      P.add(poly(cr([[x - 3.2, y - 2], [x + 3.2, y - 2], [x, y + 4]], true, 3)), lin(x, y - 2, x, y + 4, [[0, '#ff7a8a'], [1, '#d83a50']]), true, { lw: 0.8 });
      P.detail(ell(x, y - 2.6, 2.6, 1.2), GRASS[2]);
      P.detail(ell(x - 1, y, 0.5, 0.5), '#fff2a0');
    }
  }, { out: OUT, lw: 1.2 });
}
// Herbs: a clover patch (with one four-leaf clover, for luck).
export function cloverPatchPiece() {
  return piece('ch:cloverpatch', [-30, -18, 30, 4], (P) => {
    for (let i = 0; i < 8; i++) {
      const x = -22 + i * 6.4;
      const y = -4 - (i % 3) * 3;
      P.stroke([[x, 0], [x, y]], GRASS[3], 1);
      for (let k = 0; k < (i === 4 ? 4 : 3); k++) {
        const a = -Math.PI / 2 + (k - (i === 4 ? 1.5 : 1)) * 1.3;
        P.add(ell(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.6, 2.2, a), i === 4 ? '#5fd06a' : GRASS[2], true, { lw: 0.7, lc: GRASS[4] });
      }
    }
    for (const x of [-12, 10]) flower(P, x, -12, 2.4, '#ffffff');
  }, { out: OUT, lw: 1.2 });
}
// The night herb: a moonbell, a pale bell on a bent stem (index.js lights it at night).
export function moonbellPiece() {
  return piece('ch:moonbell', [-18, -34, 18, 4], (P) => {
    P.stroke(cr([[0, 0], [-2, -14], [4, -26], [10, -24]], false, 4), GRASS[3], 1.6);
    for (const [x, y] of [[-6, -8], [6, -12]]) P.add(ell(x, y, 5, 2, 0.5), GRASS[2], true, { lw: 0.8, lc: GRASS[4] });
    P.add(poly(cr([[6, -24], [7, -16], [10, -14], [14, -16], [14, -22], [10, -25]], true, 3)), lin(6, -24, 14, -14, [[0, '#f4f0ff'], [1, '#c8c0f0']]), true, { lw: 1 });
  }, { out: OUT, lw: 1.2 });
}
// Fibre: a flax patch, slim stems with little blue flowers.
export function flaxPiece() {
  return piece('ch:flax', [-26, -40, 26, 4], (P) => {
    const r = rng(19);
    for (let i = 0; i < 11; i++) {
      const x = -20 + i * 4 + r() * 2;
      const h = 22 + r() * 14;
      P.stroke(cr([[x, 0], [x + 1, -h * 0.5], [x + (r() - 0.5) * 4, -h]], false, 3), GRASS[3], 1);
      if (i % 2 === 0) flower(P, x + (r() - 0.5) * 4, -h - 1, 2.2, BLUE[2]);
    }
  }, { out: OUT, lw: 1 });
}
// Wood: the woodpile, split logs stacked under the oak, an axe in the chopping block.
export function woodpilePiece() {
  return piece('ch:woodpile', [-38, -40, 40, 4], (P) => {
    P.detail(ell(0, 1, 34, 3), rgba('#5a4050', 0.18));
    for (const [row, n] of [[0, 4], [1, 3], [2, 2]]) for (let i = 0; i < n; i++) {
      const x = -24 + i * 13 + row * 6.5;
      const y = -6 - row * 11;
      P.add(ell(x, y, 6.4, 5.8), lin(x - 6, y, x + 6, y, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
      P.add(ell(x, y, 4, 3.6), '#f4dcb4', true, { lw: 0.6, lc: WOOD[3] });
      P.stroke(cr([[x - 2, y], [x, y - 1.4], [x + 2, y]], false, 3), rgba(WOOD[3], 0.6), 0.6);
    }
    P.add(rect(22, -14, 16, 14), lin(22, 0, 38, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    P.add(ell(30, -14, 8, 2.4), '#f4dcb4', true, { lw: 0.8, lc: WOOD[3] });
    P.stroke([[30, -15], [40, -34]], WOOD[3], 2.2);
    P.add(poly([[26, -16], [33, -20], [34, -14]]), IRON[1], true, { lw: 0.8 });
  }, { out: INK, lw: 1.3 });
}

// ---------- climbing down: the trapdoor (round the hole's west edge) and its ladder ----------
export function trapdoorPiece(w) {
  return piece(`ch:trap:${w}`, [-38, -48, w + 26, 18], (P) => {
    // the frame round the hole, and the open lid standing up against its post
    P.add(rect(-20, -2, 22, 12), WOOD[3], true, { lw: 1.2 });
    P.stroke([[-18, 4], [0, 4]], rgba(WOOD[4], 0.4), 1);
    P.add(rect(w - 2, -2, 10, 12), WOOD[3], true, { lw: 1.2 });
    const lid = poly([[-18, -2], [-32, -44], [-24, -46], [-10, -4]]);
    P.add(lid, lin(-20, 0, 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    P.stroke([[-20, -10], [-27, -34]], rgba(WOOD[4], 0.4), 1);
    P.add(ell(-26, -30, 2.4, 2.4), IRON[2], true, { lw: 0.8 });
    P.stroke([[-14, -4], [-24, -40]], IRON[3], 0.8);
  }, { out: INK, lw: 1.3 });
}
export function ladderPiece(top, bottom) {
  const h = bottom - top;
  return piece(`ch:ladder:${h}`, [-14, -4, 14, h + 4], (P) => {
    for (const x of [-9, 9]) P.add(rect(x - 2.4, -2, 4.8, h + 2), lin(x - 2, 0, x + 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    for (let y = 14; y < h; y += 20) P.add(rect(-9, y - 2, 18, 4), WOOD[2], true, { lw: 1 });
  }, { out: INK, lw: 1.2 });
}

// ---------- light ----------
export function lampPostPiece() {
  return piece('ch:lamppost', [-14, -86, 22, 4], (P) => {
    P.add(rect(-3, -76, 6, 76), lin(-3, 0, 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.3 });
    P.add(rect(-3, -78, 18, 4), WOOD[3], true, { lw: 1 });
    P.add(poly(cr([[-6, 0], [-8, -6], [8, -6], [6, 0]], true, 3)), WOOD[2], true, { lw: 1 });
  }, { out: INK, lw: 1.3 });
}
// A lantern round its hook (0, 0): hung from the farm post or from the cellar ceiling's chain.
export function lanternPiece() {
  return piece('ch:lantern', [-9, -2, 9, 26], (P) => {
    P.add(poly([[-5, 4], [5, 4], [3, 0], [-3, 0]]), IRON[3], true, { lw: 0.9 });
    P.add(rect(-6, 4, 12, 16), rad(0, 12, 10, [[0, '#fff6d0'], [1, '#ffc860']]), true, { lw: 1.1 });
    for (const x of [-6, 6]) P.stroke([[x, 4], [x, 20]], IRON[3], 1.4);
    P.add(rect(-7, 20, 14, 3.4), IRON[3], true, { lw: 0.9 });
    P.stroke([[0, 0], [0, -2]], IRON[3], 1.2);
  }, { out: OUT, lw: 1.3 });
}

// ---------- the gates, and the views through them ----------
// The farm gate (to Petal Meadow): two posts, a crossbar with a hay-bale arch, a five-bar gate swung half open (index.js
// swings it as you come), a lantern on a hook.
export function gatePiece(d) {
  return piece(`ch:gate:${d.kind}:${lettersReady() ? 'f' : 'n'}`, [-60, -120, 60, 6], (P) => {
    if (d.kind === 'farmgate') {
      for (const x of [-30, 30]) P.add(rect(x - 5, -86, 10, 86), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(poly(cr([[-40, -78], [-30, -98], [0, -108], [30, -98], [40, -78], [30, -84], [0, -94], [-30, -84]], true, 4)), lin(0, -108, 0, -78, [[0, HAY[1]], [1, HAY[3]]]), true, { lw: 1.6 });
      for (let i = 0; i < 9; i++) P.stroke([[-30 + i * 7.6, -96 + Math.abs(i - 4) * 2], [-28 + i * 7.4, -86 + Math.abs(i - 4) * 1.4]], HAY[4], 0.8);
      for (const [x, c] of [[-18, PETAL[2]], [0, '#ffffff'], [18, '#fff2a0']]) flower(P, x, -100, 3.4, c);
      P.add(rect(28, -80, 14, 3), IRON[3], true, { lw: 0.8 });
    } else {
      // the signpost arch (to the harbour): two posts, a rope of bunting, a gull weathervane, the sign
      for (const x of [-32, 32]) P.add(rect(x - 5, -96, 10, 96), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(poly(cr([[-42, -92], [0, -116], [42, -92], [42, -86], [0, -108], [-42, -86]], true, 4)), lin(0, -116, 0, -86, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
      letterSign(P, 0, -82, 'Harbour →', 'road', 70);
      P.add(rect(-1.4, -132, 2.8, 18), IRON[3], true, { lw: 0.8 });
    }
  }, { out: INK, lw: 1.4 });
}
// The five-bar gate's swinging half (round its hinge, the west post).
export function gateLeafPiece() {
  return piece('ch:gateleaf', [-2, -56, 58, 4], (P) => {
    for (const y of [-50, -38, -26, -14]) P.add(rect(0, y, 54, 4), lin(0, y, 0, y + 4, [[0, CREAM.hi], [1, CREAM.sh]]), true, { lw: 1 });
    for (const x of [2, 52]) P.add(rect(x - 2.4, -52, 4.8, 42), CREAM.base, true, { lw: 1 });
    P.stroke([[4, -12], [50, -50]], CREAM.sh, 3.4);
  }, { out: INK, lw: 1.2 });
}
// The view through each doorway, round the doorway's foot (0, 0).
export const PEEKS = {
  meadow: (P) => {
    P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, '#ffd0e0'], [0.6, '#ffe9d8'], [1, '#fff8e8']]));
    P.detail(poly([[-90, -30], ...Array.from({ length: 19 }, (_, i) => [-90 + i * 10, -34 + Math.sin(i * 0.7) * 5]), [90, 2], [-90, 2]]), '#cdebc4');
    // Petal Meadow's giant flower nodding asleep in the distance, blossom crowns
    P.stroke(cr([[10, -30], [6, -60], [18, -84]], false, 4), '#7cc278', 3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      P.detail(ell(22 + Math.cos(a) * 9, -90 + Math.sin(a) * 7, 8, 5, a), PETAL[2]);
    }
    P.detail(ell(22, -90, 5, 5), '#ffe27a');
    for (const x of [-56, -30]) P.detail(ell(x, -40, 16, 11), PETAL[1]);
  },
  harbor: (P) => {
    P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, '#bfe4ff'], [0.6, '#e2f4ff'], [1, '#fff1df']]));
    P.detail(rect(-90, -36, 180, 38), lin(0, -36, 0, 0, [[0, '#7cc8e8'], [1, '#4ea6c8']]));
    for (let i = 0; i < 6; i++) P.stroke([[-80 + i * 30, -24 + (i % 2) * 6], [-68 + i * 30, -24 + (i % 2) * 6]], 'rgba(255,255,255,0.7)', 1.2);
    // the lighthouse on its rock, a sail
    P.detail(poly([[-40, -36], [-26, -46], [-10, -36]]), STONE.base);
    P.detail(rect(-31, -96, 10, 52), '#fff6ee');
    for (let k = 0; k < 3; k++) P.detail(rect(-31, -88 + k * 16, 10, 5), RED[2]);
    P.detail(rect(-33, -104, 14, 8), '#ffd86a');
    P.detail(poly([[30, -40], [30, -76], [52, -42]]), '#ffffff');
    P.detail(poly([[22, -38], [56, -38], [50, -32], [26, -32]]), WOOD[2]);
  },
};
export function peekPiece(kind) {
  return piece(`ch:peek:${kind}`, [-90, -160, 90, 4], (P) => PEEKS[kind](P), { out: OUT, lw: 0 });
}
export const openingPath = (d) => {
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
export { ribbon, lerp, rad, THATCH };
