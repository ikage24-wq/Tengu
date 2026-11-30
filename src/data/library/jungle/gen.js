// The jungle's generators (docs/library.md): lush, loud, steamy. Its palette (the Colours tool's way from its key
// colours: deep jungle green, sun yellow, parrot red, and its limes, teals, barks, warm woods, mossy stone, orange,
// pink, river water and purple), its prop families (the pack's kit in jungle colours, and its own: palms, banana
// plants, split-leaf plants, a buttress-root giant, hanging lianas, bromeliads, hibiscus and heliconia, a tree fern,
// pineapple plants, giant water lilies, a rope bridge, a hammock, bamboo torches, a supply crate stack), the saved
// picks, its backgrounds (canopy, river, steamy falls) and its effects (steam, drips, glints). The jungle is green
// all year: its seasons are a dry season (gold) and a wet season (deep and dripping). Seeded, never Math.random.
import { paletteOf, start, finish, seeded, crown, trunk, flowers, grass, rock, log, mushrooms, fern, bigLeaves, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, rosette, footTuft, litter, lerp, DEG } from '../meadow/kit.js';
import { sign, bench, barrel, crate } from '../meadow/kitmade.js';
import { hills, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'jungle';
export const PALETTE = paletteOf('jungle', {
  green: '#2f8a4a',
  yellow: '#ffcf3a',
  red: '#e8594a',
  lime: [86, 0.56, 0.5],
  teal: [166, 0.5, 0.4],
  bark: [26, 0.34, 0.42],
  wood: [38, 0.42, 0.56],
  stone: [70, 0.1, 0.56],
  orange: [30, 0.9, 0.56],
  pink: [328, 0.62, 0.66],
  water: [186, 0.56, 0.54],
  purple: [274, 0.42, 0.56],
  snow: [230, 0.22, 0.66],
  shade: [200, 0.4, 0.36],
});
// (the jungle's seasons are its dry season, saved as autumn, and its wet season, saved as summer)
export const SEASON_NAMES = { autumn: 'dry season', summer: 'wet season' };
export const PAL = {
  leaf: 'jungle_green', fresh: 'jungle_lime', deep: 'jungle_teal', grass: 'jungle_lime', fern: 'jungle_lime', fern2: 'jungle_green', bigLeaf: 'jungle_green', vein: 'jungle_lime',
  autumn: 'jungle_yellow', autumn2: 'jungle_orange', wood: 'jungle_bark', cut: 'oak', stone: 'jungle_stone', moss: 'jungle_lime',
  bloom: 'jungle_red', bloom2: 'jungle_pink', fruit: 'jungle_yellow', berry: 'jungle_red', snow: 'jungle_snow', hay: 'jungle_yellow', dry: 'jungle_yellow',
  roof: 'jungle_green', cloth: 'jungle_red', cloth2: 'jungle_yellow', water: 'jungle_water', paint: 'jungle_wood', metal: 'iron', glass: 'butter',
  cap: 'jungle_orange', stem: 'cream', centre: 'jungle_yellow', lily: 'jungle_green', reed: 'jungle_lime', rope: 'jungle_wood', holly: 'jungle_teal',
  frost: 'sage', twig: 'jungle_bark', tassel: 'jungle_red', paper: 'jungle_yellow',
};
const P = PAL;
const FIRE = '#ffb860';
// (the jungle's seasons: dry is golden, wet is deep and dripping; the all-year look is lush)
const leafOf = (pal, season) => (season === 'autumn' ? pal.autumn : season === 'summer' ? pal.deep : pal.leaf);

// ---------- the jungle's own families ----------
// A palm frond: a long arching spine with leaflets along it (as one notched leaf), drooping at its tip.
function frond(add, r, x, y, len, ang, droop, ramp, tone) {
  const sp = spine(x, y, len, ang, droop, 8);
  const L = [];
  const R = [];
  for (let i = 0; i < sp.length; i++) {
    const [px, py] = sp[i];
    const [ax, ay] = sp[max(0, i - 1)];
    const [bx, by] = sp[min(sp.length - 1, i + 1)];
    const dx = bx - ax;
    const dy = by - ay;
    const d = Math.hypot(dx, dy) || 1;
    const t = i / (sp.length - 1);
    const w = len * 0.2 * sin(PI * min(1, t * 1.15)) * (i % 2 ? 1 : 0.6);
    L.push([px - (dy / d) * w, py + (dx / d) * w + w * 0.3]);
    R.push([px + (dy / d) * w * 0.8, py - (dx / d) * w * 0.8 + w * 0.3]);
  }
  const f = add({ name: 'Frond', type: 'path', pts: [...L, ...R.reverse()], sharp: [0, sp.length - 1], ramp, tone, shade: 0.55, rim: 0.45, gloss: 0.12, cast: 0.35 });
  add({ name: 'Frond rib', type: 'line', pts: sp.slice(0, 8), ramp, tone: 2.4, w: 0.8, taper: true, clip: f.id });
  return f;
}
// A palm: a curving ringed trunk, a crown of arching fronds, coconuts under them.
function palm(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Palm', { cat: 'Trees', main: pal.leaf, accent: pal.wood });
  const H = r.range(88, 104);
  const bend = r.range(12, 22) * (r() < 0.5 ? -1 : 1);
  const sp = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    sp.push([bend * t * t, -H * 0.78 * t]);
  }
  const tk = add({ name: 'Trunk', type: 'path', pts: ribbonOf(sp, 9, 5.4), ramp: pal.wood, tone: 1, shade: 0.6, rim: 0.45, texture: 'scales', seed: sd(r) });
  for (let i = 1; i < 8; i++) add({ name: 'Ring', type: 'line', pts: [[sp[i][0] - 5, sp[i][1] + 1], [sp[i][0] + 5, sp[i][1] - 0.6]], ramp: pal.wood, tone: 2.6, w: 0.9, clip: tk.id });
  const [tx, ty] = sp[8];
  const ramp = leafOf(pal, season);
  const fronds = [[-170, -40], [-140, -30], [-110, -16], [-70, 16], [-40, 30], [-10, 40]];
  for (const [k, [a, d]] of fronds.entries()) if (k % 2) frond(add, r, tx, ty, r.range(30, 38), a, d, ramp, 1.25);
  if (season !== 'autumn') for (const [dx, dy] of [[-3, 3], [2.4, 4], [0, 1]]) add({ name: 'Coconut', type: 'ellipse', e: { cx: tx + dx, cy: ty + dy, rx: 3, ry: 2.8 }, ramp: pal.nut ?? pal.wood, tone: 0.9, shade: 0.55, rim: 0.35, gloss: 0.35, cast: 0.35 });
  for (const [k, [a, d]] of fronds.entries()) if (!(k % 2)) frond(add, r, tx, ty, r.range(32, 40), a, d, ramp, 0.85);
  add({ name: 'Crown heart', type: 'ellipse', e: { cx: tx, cy: ty - 1, rx: 4, ry: 3 }, ramp, tone: 0.9, shade: 0.4, rim: 0.4 });
  footTuft(add, r, 0, 16, 8, pal.grass, { tone: 0.75 });
  data.contact = { w: 28, a: 0.28 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, 0], amp: 2, period: 3.4 } });
}
// A banana plant: broad paddle leaves (each with its rib, a torn edge or two) on a soft stem, a hanging bunch.
function banana(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Banana plant', { cat: 'Plants', main: pal.leaf, accent: pal.fruit });
  const ramp = leafOf(pal, season);
  add({ name: 'Stem', type: 'path', pts: ribbonOf(spine(0, 0, 40, -90, r.range(-6, 6), 5), 8, 5.6), ramp: pal.fresh, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'stripes', seed: sd(r) });
  const top = [0, -40];
  const leaves = [[-165, 34], [-130, 30], [-50, 32], [-15, 36], [-95, 24]];
  for (const [k, [a, L]] of leaves.entries()) {
    const sp = spine(top[0], top[1], L, a, a < -100 ? -46 : a > -80 ? 46 : 0, 6);
    const pts = [...sp.map(([x, y], i) => { const t = i / 6; const w = 7 * sin(PI * min(1, t * 1.05)); const ang = Math.atan2(sp[min(6, i + 1)][1] - sp[max(0, i - 1)][1], sp[min(6, i + 1)][0] - sp[max(0, i - 1)][0]); return [x - sin(ang) * w, y + cos(ang) * w]; }), ...sp.slice().reverse().map(([x, y], j) => { const i = 6 - j; const t = i / 6; const w = 6 * sin(PI * min(1, t * 1.05)); const ang = Math.atan2(sp[min(6, i + 1)][1] - sp[max(0, i - 1)][1], sp[min(6, i + 1)][0] - sp[max(0, i - 1)][0]); return [x + sin(ang) * w, y - cos(ang) * w]; })];
    const lf = add({ name: 'Paddle leaf', type: 'path', pts, sharp: [0, 6, 7, 13], ramp, tone: 0.8 + (k % 2) * 0.3, shade: 0.55, rim: 0.5, gloss: 0.2, cast: 0.4 });
    add({ name: 'Leaf rib', type: 'line', pts: sp, ramp, tone: 0.3, w: 1, clip: lf.id });
  }
  if (season !== 'autumn') {
    add({ name: 'Bunch stalk', type: 'line', pts: [[2, -38], [8, -32], [9, -24]], ramp: pal.fresh, tone: 1.4, w: 1.6 });
    for (let k = 0; k < 4; k++) add({ name: 'Banana', type: 'path', pts: ribbonOf(spine(6 + (k % 2) * 4, -32 + k * 2.4, 8, k % 2 ? 30 : 150, k % 2 ? -50 : 50, 4), 2.6, 1.4), ramp: pal.fruit, tone: 0.75, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.35 });
    add({ name: 'Flower bud', type: 'path', pts: [[9, -24], [7, -20], [9, -15], [11, -20]], ramp: pal.purple ?? pal.bloom, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
  }
  footTuft(add, r, 0, 18, 8, pal.grass, { tone: 0.75 });
  data.contact = { w: 32, a: 0.28 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, -40], amp: 3, period: 2.8 } });
}
// A split-leaf plant: big round leaves notched from the edge in (never holes), on long stalks.
function splitLeaf(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Split-leaf plant', { cat: 'Plants', main: pal.leaf, accent: pal.deep });
  const ramp = leafOf(pal, season);
  const n = 4;
  for (let k = 0; k < n; k++) {
    const a = -90 + (k - 1.5) * 32 + r.range(-6, 6);
    const sp = spine(0, 0, r.range(20, 30), a, (a + 90) * 0.8, 5);
    add({ name: 'Stalk', type: 'path', pts: ribbonOf(sp, 2.2, 1.4), ramp, tone: 1.4, shade: 0.5, rim: 0.3 });
    const [cx, cy] = sp[5];
    const R0 = r.range(10, 13);
    const pts = [];
    const sharp = [];
    const cuts = [0.3, 0.55, 0.78];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const ang = (a < -90 ? 180 : 0) + (t - 0.5) * 300 + 90;
      let rad = R0 * (0.92 + 0.08 * sin(t * PI));
      if (cuts.some((c) => abs(t - c) < 0.02)) {
        rad *= 0.62;
        sharp.push(pts.length);
      }
      pts.push([cx + cos(ang * DEG) * rad, cy + sin(ang * DEG) * rad * 0.82]);
    }
    pts.push([cx, cy + 1]);
    const lf = add({ name: 'Split leaf', type: 'path', pts, sharp: [...sharp, pts.length - 1], ramp, tone: 0.8 + (k % 2) * 0.25, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Midrib', type: 'line', pts: [[cx, cy + 1], [cx + cos(a * DEG) * R0 * 0.8, cy + sin(a * DEG) * R0 * 0.7]], ramp, tone: 2.2, w: 0.9, clip: lf.id });
  }
  footTuft(add, r, 0, 16, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 40, a: 0.26 };
  return finish(data, { season, moves: { kind: 'bend', amp: 4, stiff: 0.6 } });
}
// A buttress giant: a huge trunk on fin-like roots, a liana hanging from its crown, a teal canopy.
function giantTree(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Buttress giant', { cat: 'Trees', main: pal.leaf, accent: pal.wood });
  const H = r.range(118, 128);
  const tw = 13;
  for (const [x0, ang, len] of [[-tw, 172, 26], [tw, 8, 26], [-tw * 0.4, 135, 16], [tw * 0.5, 50, 15]]) add({ name: 'Buttress root', type: 'path', pts: [[x0, -30], [x0 + cos(ang * DEG) * len, 0], [x0 + cos(ang * DEG) * len * 0.2, 0]], sharp: [1], ramp: pal.wood, tone: 1.05, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
  trunk(add, r, { x: 0, top: -H * 0.55, w: tw, ramp: pal.wood, forks: 2, roots: false });
  const ramp = leafOf(pal, season);
  crown(add, r, { cx: 0, cy: -H + 30, rx: 50, ry: 28, ramp, ramp2: season === 'autumn' ? pal.autumn2 : pal.leaf, tone: 1.05, tips: 3 });
  for (const [x, L] of [[-30, 46], [26, 38]]) {
    const sp = spine(x, -H + 46, L, 92, x < 0 ? 18 : -14, 7);
    add({ name: 'Liana', type: 'line', pts: sp, ramp: pal.fresh, tone: 1.8, w: 1.6 });
    for (const j of [2, 4, 6]) leaf(add, sp[j][0], sp[j][1], 5.6, 2.2, j % 4 ? 20 : 160, pal.fresh, { tone: 0.8, rib: false, cast: 0.25 });
  }
  bigLeavesAt(add, r, -22, pal);
  data.contact = { w: 70, a: 0.32 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, -H * 0.55], amp: 0.8, period: 4.6 } });
}
// (two big leaves at a foot)
function bigLeavesAt(add, r, x, pal) {
  for (const a of [-130, -70]) leaf(add, x, 0, 13, 5.4, a, pal.leaf, { tone: 0.9, curl: a < -90 ? -0.6 : 0.6 });
}
// A bromeliad: a rosette of stiff strap leaves, a bright red heart rising from it.
function bromeliad(seed, { pal, season = 'all', name, heart } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bromeliad', { cat: 'Plants', main: pal.leaf, accent: heart ?? pal.bloom });
  const n = 7;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => abs(b - 3) - abs(a - 3));
  for (const i of order) {
    const a = -90 + (i - 3) * 26;
    add({ name: 'Strap leaf', type: 'path', pts: ribbonOf(spine(0, 0, 16 - abs(i - 3) * 1.2, a, (a + 90) * 0.5, 4), 5, 0.6), sharp: [4], ramp: leafOf(pal, season), tone: 0.8 + abs(i - 3) * 0.12, shade: 0.55, rim: 0.5, gloss: 0.2, cast: 0.3 });
  }
  add({ name: 'Bright heart', type: 'path', pts: [[-3.4, -6], [-4.4, -12], [-2, -16], [0, -19], [2, -16], [4.4, -12], [3.4, -6]], sharp: [3], ramp: heart ?? pal.bloom, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.4, texture: 'scales', seed: sd(r), cast: 0.4 });
  for (const s of [-1, 1]) add({ name: 'Bract', type: 'path', pts: leafPts(0, -10, 8, 2.4, -90 + s * 40, s * 0.4), sharp: [0, 4], ramp: heart ?? pal.bloom, tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.3 });
  data.contact = { w: 28, a: 0.24 };
  return finish(data, { season });
}
// Hibiscus: broad five-petal flowers with a long stamen, glossy leaves.
function hibiscus(seed, { pal, season = 'all', name, petal } = {}) {
  const { data, add, r } = start(seed, name ?? 'Hibiscus', { cat: 'Flowers', main: pal.leaf, accent: petal ?? pal.bloom });
  for (let k = 0; k < 6; k++) leaf(add, r.range(-8, 8), -r.range(2, 14), r.range(9, 11), 4.4, -90 + (k - 2.5) * 34 + r.range(-8, 8), leafOf(pal, season), { tone: 0.8 + (k % 2) * 0.3, gloss: 0.3 });
  if (season !== 'autumn') {
    for (const [x, y] of [[-6, -16], [7, -20]]) {
      bloom(add, r, x, y, 7, 'wild', petal ?? pal.bloom, { tone: 0.65, sq: 0.85, centre: pal.centre });
      add({ name: 'Stamen', type: 'line', pts: [[x, y], [x + 3, y - 5], [x + 4.4, y - 7]], ramp: pal.centre, tone: 0.6, w: 1 });
      add({ name: 'Pollen tip', type: 'ellipse', e: { cx: x + 4.6, cy: y - 7.4, rx: 1.3, ry: 1.2 }, ramp: pal.centre, tone: 0.4, gloss: 0.4, shade: 0.3 });
    }
  }
  data.contact = { w: 28, a: 0.24 };
  return finish(data, { season });
}
// Heliconia: zigzag stacks of bright boat-shaped bracts on a stalk, banana-like leaves behind.
function heliconia(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Heliconia', { cat: 'Flowers', main: pal.leaf, accent: pal.bloom });
  for (const a of [-125, -60]) add({ name: 'Paddle leaf', type: 'path', pts: ribbonOf(spine(0, 0, 30, a, a < -90 ? -20 : 20, 5), 8, 1, 2), sharp: [5], ramp: leafOf(pal, season), tone: 1, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.3 });
  add({ name: 'Stalk', type: 'line', pts: [[0, 0], [1, -18], [2, -34]], ramp: pal.fresh, tone: 1.6, w: 1.6 });
  for (let k = 0; k < 4; k++) {
    const s = k % 2 ? 1 : -1;
    const y = -14 - k * 5.4;
    add({ name: 'Bract', type: 'path', pts: [[1.4, y], [1.4 + s * 9, y - 4.6], [1.4 + s * 3, y - 1]], sharp: [0, 1], ramp: k % 2 ? pal.bloom : pal.fruit, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.35 });
    add({ name: 'Bract tip', type: 'path', pts: [[1.4 + s * 6.6, y - 3.4], [1.4 + s * 9, y - 4.6], [1.4 + s * 7.6, y - 2.4]], ramp: pal.fruit, tone: 0.5, shade: 0.3, outline: false });
  }
  footTuft(add, r, 0, 14, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 26, a: 0.24 };
  return finish(data, { season, moves: { kind: 'bend', amp: 3, stiff: 0.6 } });
}
// A tree fern: a slim shaggy trunk with a crown of arching fronds.
function treeFern(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Tree fern', { cat: 'Trees', main: pal.fern ?? pal.leaf, accent: pal.wood });
  add({ name: 'Shaggy trunk', type: 'path', pts: ribbonOf(spine(0, 0, 52, -90, r.range(-8, 8), 5), 7.4, 6), ramp: pal.wood, tone: 1.1, shade: 0.55, rim: 0.4, texture: 'scales', seed: sd(r) });
  const tx = 0;
  const ty = -52;
  for (const [k, a] of [-165, -130, -95, -60, -20].entries()) frond(add, r, tx, ty, r.range(24, 30), a, a < -90 ? -40 : 40, leafOf({ ...pal, leaf: pal.fern ?? pal.leaf }, season), 0.8 + (k % 2) * 0.3);
  add({ name: 'Fiddlehead', type: 'line', pts: loop(tx + 1, ty - 6, 2.4, 2.4, 10, 0, 0.85).concat([[tx + 3.4, ty - 1]]), ramp: pal.fresh, tone: 1, w: 1.6 });
  footTuft(add, r, 0, 14, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 24, a: 0.26 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, 0], amp: 1.6, period: 3.2 } });
}
// A pineapple plant: spiky leaves round a golden fruit with its leafy crown.
function pineapple(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Pineapple plant', { cat: 'Plants', main: pal.deep, accent: pal.fruit });
  for (let k = 0; k < 7; k++) {
    const a = -90 + (k - 3) * 27;
    add({ name: 'Spiky leaf', type: 'path', pts: ribbonOf(spine(0, 0, 18 - abs(k - 3) * 1.4, a, (a + 90) * 0.6, 4), 3.6, 0.4), sharp: [4], ramp: pal.deep, tone: 0.9 + abs(k - 3) * 0.12, shade: 0.5, rim: 0.45, cast: 0.25 });
  }
  add({ name: 'Soil', type: 'path', pts: lumpPts(r, 0, -1, 16, 2.2, 0.1, 12, 0.6), ramp: pal.wood, tone: 1.4, shade: 0.4, rim: 0.3, texture: 'speckle', seed: sd(r) });
  for (const x of [-12, 12]) add({ name: 'Dry leaf', type: 'path', pts: leafPts(x, -0.6, 6, 2, x < 0 ? 175 : 5, 0.4).map(([px, py]) => [px, py * 0.5]), sharp: [0, 4], ramp: pal.dry, tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.25 });
  if (season !== 'autumn') {
    add({ name: 'Pineapple', type: 'path', pts: lumpPts(r, 0, -18, 5.4, 7.6, 0.03, 16), ramp: pal.fruit, tone: 0.8, shade: 0.6, rim: 0.45, gloss: 0.3, texture: 'scales', seed: sd(r), cast: 0.4 });
    for (const a of [-120, -90, -60]) add({ name: 'Fruit crown', type: 'path', pts: ribbonOf(spine(0, -25, 8, a, 0, 3), 2.4, 0.4), sharp: [3], ramp: pal.deep, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  }
  data.contact = { w: 30, a: 0.24 };
  return finish(data, { season, tags: ['gather', 'fruit'] });
}
// Giant water lilies: huge round pads with upturned rims afloat, a pink flower on one, a ripple.
function giantLilies(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Giant water lilies', { cat: 'Water plants', main: pal.lily ?? pal.leaf, accent: pal.bloom2 });
  data.rests = 'water';
  add({ name: 'Water', type: 'path', pts: oval(2, 1, 44, 7, 26), ramp: pal.water, tone: 1.2, shade: 0.35, rim: 0.4, gloss: 0.35, alpha: 0.9 });
  for (const [k, [x, y, w]] of [[-14, 0, 20], [16, 1.6, 15]].entries()) {
    const pad = add({ name: 'Giant pad', type: 'path', pts: oval(x, y, w, w * 0.26, 22), ramp: leafOf(pal, season), tone: 0.85 + k * 0.15, shade: 0.55, rim: 0.4, gloss: 0.2, texture: 'scales', seed: sd(r) });
    add({ name: 'Upturned rim', type: 'path', pts: [...oval(x, y - 1, w, w * 0.26, 22, PI).slice(0, 12), ...oval(x, y - 3.2, w + 0.6, w * 0.28, 22, PI).slice(0, 12).reverse()], ramp: pal.rim ?? pal.bloom, tone: 0.8, shade: 0.45, rim: 0.5, cast: 0.3 });
    void pad;
  }
  if (season !== 'autumn') {
    const ros = rosette(-12, -4, 7, 2.2, 8, -90, 0.55, 0.45);
    add({ name: 'Lily flower', type: 'path', pts: ros.pts, sharp: [...ros.sharp, ...ros.pts.map((_, i) => i).filter((i) => i % 4 === 2)], ramp: pal.bloom2, tone: 0.5, shade: 0.5, rim: 0.5, cast: 0.4 });
    add({ name: 'Lily heart', type: 'ellipse', e: { cx: -12, cy: -6.4, rx: 2, ry: 1.4 }, ramp: pal.centre, tone: 0.6, gloss: 0.4, shade: 0.3 });
  }
  add({ name: 'Small pad', type: 'path', pts: oval(34, 3, 7, 2, 16), ramp: leafOf(pal, season), tone: 1.1, shade: 0.5, rim: 0.4, gloss: 0.2 });
  add({ name: 'Bud', type: 'path', pts: [[30, 1], [28.4, -2.4], [30, -7.4], [31.6, -2.4]], sharp: [2], ramp: pal.bloom2, tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.35 });
  for (const x of [-42, -38]) add({ name: 'Reed', type: 'path', pts: ribbonOf(spine(x, 2, 22, -86 + (x + 40) * 4, 10, 4), 2.6, 0.4), sharp: [4], ramp: pal.reed ?? pal.leaf, tone: 1, shade: 0.5, rim: 0.4, cast: 0.25 });
  add({ name: 'Ripple', type: 'line', pts: loop(8, 2, 34, 5, 22, 0.05, 0.45), ramp: pal.water, tone: 0.2, w: 0.8 });
  return finish(data, { season, moves: { kind: 'bob', amp: 0.5, period: 3.8 }, tags: ['pond', 'stand on'] });
}
// A rope bridge: plank by plank on two sagging ropes, handropes above, posts at both ends (it sways and dips).
function ropeBridge(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Rope bridge', { cat: 'Bridges', main: pal.paint ?? pal.wood, accent: pal.rope });
  const W = 96;
  const sag = (x, d) => d * (1 - (x / (W / 2)) ** 2);
  for (const x of [-W / 2, W / 2]) add({ name: 'Post', type: 'path', pts: rrect(x - 2.4, -30, x + 2.4, 2, 1), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
  const hand = [];
  const deck = [];
  for (let k = 0; k <= 12; k++) {
    const x = -W / 2 + (k * W) / 12;
    hand.push([x, -28 + sag(x, 8)]);
    deck.push([x, -10 + sag(x, 12)]);
  }
  add({ name: 'Back handrope', type: 'line', pts: hand.map(([x, y]) => [x, y - 2]), ramp: pal.rope, tone: 1.8, w: 1.2 });
  add({ name: 'Deck rope', type: 'line', pts: deck, ramp: pal.rope, tone: 1.6, w: 1.3 });
  for (let k = 1; k < 12; k++) {
    const [x, y] = deck[k];
    add({ name: 'Plank', type: 'path', pts: rrect(x - 3.2, y - 1.4, x + 3.2, y + 1.6, 0.6), soft: false, ramp: pal.paint ?? pal.wood, tone: 0.8 + (k % 3) * 0.12, shade: 0.5, rim: 0.45, cast: 0.3 });
  }
  for (let k = 2; k < 12; k += 3) add({ name: 'Hanger', type: 'line', pts: [hand[k], deck[k]], ramp: pal.rope, tone: 1.6, w: 0.8 });
  add({ name: 'Handrope', type: 'line', pts: hand, ramp: pal.rope, tone: 1.2, w: 1.4 });
  for (const x of [-W / 2, W / 2]) footTuft(add, r, x, 12, 8, pal.grass, { tone: 0.75 });
  data.contact = { w: W, a: 0.12 };
  return finish(data, { season, moves: { kind: 'rope', pins: [[-W / 2, -10], [W / 2, -10]], sag: 12, planks: 11 }, tags: ['walk on', 'cross'] });
}
// A hammock slung between two posts: woven cloth sagging on its ropes, a cushion in it.
function hammock(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Hammock', { cat: 'Furniture', main: pal.cloth, accent: pal.wood });
  const W = 64;
  for (const x of [-W / 2, W / 2]) add({ name: 'Post', type: 'path', pts: rrect(x - 2.4, -40, x + 2.4, 0, 1), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (const s of [-1, 1]) add({ name: 'Rope', type: 'line', pts: [[s * W / 2, -34], [s * (W / 2 - 9), -24]], ramp: pal.rope, tone: 1.5, w: 1 });
  const bed = [];
  for (let k = 0; k <= 10; k++) {
    const x = -(W / 2 - 9) + (k * (W - 18)) / 10;
    bed.push([x, -24 + 8 * sin((k / 10) * PI)]);
  }
  const cloth = add({ name: 'Hammock', type: 'path', pts: [...bed.map(([x, y]) => [x, y - 2.4]), ...bed.slice().reverse().map(([x, y]) => [x, y + 3.6])], sharp: [0, 10, 11, 21], ramp: pal.cloth, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'stripes', seed: sd(r) });
  add({ name: 'Stripe', type: 'path', pts: [...bed.map(([x, y]) => [x, y - 0.4]), ...bed.slice().reverse().map(([x, y]) => [x, y + 1.2])], ramp: pal.cloth2, tone: 0.6, shade: 0.3, outline: false, clip: cloth.id });
  add({ name: 'Cushion', type: 'path', pts: lumpPts(r, -13, -21, 6, 3, 0.05, 12), ramp: pal.cloth2, tone: 0.6, shade: 0.5, rim: 0.45, texture: 'folds', seed: sd(r), cast: 0.35 });
  for (const s of [-1, 1]) add({ name: 'Knot', type: 'ellipse', e: { cx: s * (W / 2 - 1), cy: -34, rx: 2.4, ry: 2 }, ramp: pal.rope, tone: 0.8, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r) });
  bloom(add, r, 10, -20, 3.2, 'wild', pal.bloom, { tone: 0.5, centre: pal.centre });
  for (const x of [-W / 2, W / 2]) footTuft(add, r, x, 10, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: W + 4, a: 0.14 };
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [0, -34], len: 10, period: 2.6, sit: true }, tags: ['rest', 'sit'] });
}
// A bamboo torch: a flame in a woven cup on a tall pole, brighter at night.
function torch(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bamboo torch', { cat: 'Lamps', main: pal.wood, accent: pal.autumn });
  add({ name: 'Pole', type: 'path', pts: rrect(-1.8, -50, 1.8, 0, 1), soft: false, ramp: pal.pole ?? pal.wood, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3 });
  for (const y of [-14, -30]) add({ name: 'Node', type: 'line', pts: [[-1.8, y], [1.8, y - 0.4]], ramp: pal.pole ?? pal.wood, tone: 2.6, w: 1 });
  add({ name: 'Woven cup', type: 'path', pts: [[-4.4, -50], [-3, -56.6], [3, -56.6], [4.4, -50]].reverse(), sharp: [0, 3], ramp: pal.rope, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.3 });
  add({ name: 'Flame', type: 'path', pts: [[0, -56], [-3.4, -59], [-2.4, -63], [0, -68], [2.4, -63], [3.4, -59]], sharp: [3], ramp: pal.autumn, tone: night ? 0.3 : 0.6, shade: 0.4, outline: false });
  add({ name: 'Flame heart', type: 'path', pts: [[0, -56.6], [-1.6, -59], [0, -63], [1.6, -59]], sharp: [2], color: '#fff2c0', flat: true, outline: false, blur: 0.3 });
  add({ name: 'Leaf tie', type: 'path', pts: leafPts(1.8, -46, 7, 2.2, -20, 0.4), sharp: [0, 4], ramp: pal.leaf, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.25 });
  if (night) add({ name: 'Halo', type: 'ellipse', e: { cx: 0, cy: -61, rx: 14, ry: 14 }, color: FIRE, flat: true, alpha: 0.24, blur: 3.6, outline: false });
  for (const [x, w] of [[-4, 5], [4.4, 4.4]]) add({ name: 'Foot stone', type: 'path', pts: lumpPts(r, x, -1.6, w / 2, 1.8, 0.06, 10, 0.4), ramp: pal.stone, tone: 0.9, shade: 0.5, rim: 0.45, texture: 'speckle', seed: sd(r) });
  add({ name: 'Vine', type: 'line', pts: [[-1.8, -6], [1.8, -12], [-1.8, -18], [1.8, -24]], ramp: pal.leaf, tone: 1.6, w: 1 });
  footTuft(add, r, 0, 10, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 10, a: 0.24 };
  data.glow = [{ x: 0, y: -61, r: night ? 84 : 44, c: FIRE, k: night ? 0.52 : 0.24, flicker: 0.3 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'flicker', at: [0, -61], amount: 0.3 } });
}
// An expedition stack: two crates and a barrel roped together, a map roll and a canteen on top.
function supplies(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Supply stack', { cat: 'Barrels and crates', main: pal.wood, accent: pal.rope });
  const c1 = add({ name: 'Crate', type: 'path', pts: rrect(-24, -18, 0, 0, 1), soft: false, ramp: pal.wood, tone: 1, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
  add({ name: 'Batten', type: 'line', pts: [[-24, -18], [0, 0]], ramp: pal.wood, tone: 0.6, w: 2.4, clip: c1.id });
  const c2 = add({ name: 'Crate', type: 'path', pts: rrect(-20, -32, -3, -18, 1), soft: false, ramp: pal.wood, tone: 0.85, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
  add({ name: 'Stencil', type: 'path', pts: rrect(-15, -27, -8, -23, 0.6), soft: false, ramp: pal.bloom, tone: 1, shade: 0.2, outline: false, clip: c2.id });
  const b = add({ name: 'Barrel', type: 'path', pts: [[8, 0], [3, 0], [2, -4], [1.6, -11], [2.6, -18], [8, -19]], mirror: false, ramp: pal.wood, tone: 1.05, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd(r) });
  const barrelPts = [[3, 0], [1.6, -4], [1.4, -11], [2.6, -18], [14.6, -18], [15.8, -11], [15.4, -4], [14, 0]];
  b.pts = barrelPts;
  for (const y of [-4, -14]) add({ name: 'Hoop', type: 'path', pts: rrect(1, y - 1, 16, y + 1, 0.4), soft: false, ramp: 'iron', tone: 1.2, shade: 0.3, outline: false, clip: b.id });
  add({ name: 'Rope', type: 'line', pts: [[-24, -10], [-12, -8.6], [0, -10], [8, -9.4], [16, -10]], ramp: pal.rope, tone: 1.2, w: 1.4 });
  add({ name: 'Map roll', type: 'path', pts: rrect(-19, -36, -6, -32, 2), soft: false, ramp: 'paper', tone: 0.4, shade: 0.4, rim: 0.4, cast: 0.35 });
  add({ name: 'Map tie', type: 'line', pts: [[-12.4, -36], [-12.4, -32]], ramp: pal.bloom, tone: 0.8, w: 1.2 });
  add({ name: 'Canteen', type: 'ellipse', e: { cx: 8.6, cy: -22.4, rx: 4.4, ry: 4 }, ramp: pal.canteen ?? 'sage', tone: 0.9, shade: 0.5, rim: 0.45, gloss: 0.4, cast: 0.35 });
  add({ name: 'Canteen cap', type: 'path', pts: rrect(7.6, -28, 9.6, -25.8, 0.5), soft: false, ramp: 'iron', tone: 1, shade: 0.3, rim: 0.3 });
  footTuft(add, r, -26, 9, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: 46, a: 0.3 };
  return finish(data, { season, moves: { kind: 'breakable', pieces: 6, sound: 'wood' }, tags: ['explore', 'break'] });
}

// Hanging lianas (hung from a branch or a ledge): three vines of different lengths, leaves along them, a flower.
function hangingVines(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Hanging lianas', { cat: 'Plants', main: pal.leaf, accent: pal.bloom, rests: 'hang' });
  add({ name: 'Branch', type: 'path', pts: ribbonOf(spine(-30, 0, 62, 2, -4, 5), 5, 4), ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r) });
  for (const [k, [x, L]] of [[-18, 52], [2, 70], [20, 44]].entries()) {
    const sp = spine(x, 2, L, 90 + r.range(-4, 4), r.range(-14, 14), 8);
    add({ name: 'Liana', type: 'path', pts: ribbonOf(sp, 2.6, 1.6), ramp: pal.fresh, tone: 1.3, shade: 0.5, rim: 0.4 });
    for (const j of [2, 4, 6, 8]) if (j < sp.length) leaf(add, sp[j][0], sp[j][1], 8.5, 3.6, (j + k) % 4 ? 20 : 160, leafOf(pal, season), { tone: 0.75 + (j % 3) * 0.15, rib: false, cast: 0.25 });
  }
  bloom(add, r, 2, 56, 4, 'wild', pal.bloom, { tone: 0.55, centre: pal.centre });
  return finish(data, { season, moves: { kind: 'rope', pins: [[-18, 2], [2, 2], [20, 2]], free: true }, tags: ['climb', 'swing'] });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('palm', 'Jungle palm', 'trees', (s, o = {}) => palm(s, { pal: { ...P, nut: 'jungle_bark' }, name: 'Jungle palm', ...o })),
  fam('giant', 'Buttress giant', 'trees', (s, o = {}) => giantTree(s, { pal: P, name: 'Buttress giant', ...o })),
  fam('treefern', 'Tree fern', 'trees', (s, o = {}) => treeFern(s, { pal: { ...P, fern: 'jungle_lime' }, name: 'Tree fern', ...o })),
  fam('banana', 'Banana plant', 'plants', (s, o = {}) => banana(s, { pal: { ...P, purple: 'jungle_purple' }, name: 'Banana plant', ...o })),
  fam('splitleaf', 'Split-leaf plant', 'plants', (s, o = {}) => splitLeaf(s, { pal: P, name: 'Split-leaf plant', ...o })),
  fam('bigleaves', 'Elephant ears', 'plants', (s, o = {}) => bigLeaves(s, { pal: { ...P, bigLeaf: 'jungle_teal' }, name: 'Elephant ears', ...o })),
  fam('bromeliad', 'Bromeliad', 'plants', (s, o = {}) => bromeliad(s, { pal: P, name: 'Bromeliad', ...o })),
  fam('pinkbromeliad', 'Pink bromeliad', 'plants', (s, o = {}) => bromeliad(s, { pal: { ...P, leaf: 'jungle_teal' }, heart: 'jungle_pink', name: 'Pink bromeliad', ...o })),
  fam('pineapple', 'Pineapple plant', 'plants', (s, o = {}) => pineapple(s, { pal: P, name: 'Pineapple plant', ...o })),
  fam('fern', 'Jungle fern', 'ferns', (s, o = {}) => fern(s, { pal: P, name: 'Jungle fern', ...o })),
  fam('hibiscus', 'Hibiscus', 'flowers', (s, o = {}) => hibiscus(s, { pal: P, name: 'Hibiscus', ...o })),
  fam('yellowhibiscus', 'Yellow hibiscus', 'flowers', (s, o = {}) => hibiscus(s, { pal: { ...P, centre: 'jungle_red' }, petal: 'jungle_yellow', name: 'Yellow hibiscus', ...o })),
  fam('heliconia', 'Heliconia', 'flowers', (s, o = {}) => heliconia(s, { pal: P, name: 'Heliconia', ...o })),
  fam('orchids', 'Orchids', 'flowers', (s, o = {}) => flowers(s, { kind: 'cosmos', pal: { ...P, leaf: 'jungle_teal' }, petal: 'jungle_purple', name: 'Orchids', ...o })),
  fam('grass', 'Tall jungle grass', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'seeds', name: 'Tall jungle grass', h: 30, ...o })),
  fam('mushrooms', 'Orange caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, patch: false }, style: 'flat', name: 'Orange caps', ...o })),
  fam('boulder', 'Mossy boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: P, name: 'Mossy boulder', ...o })),
  fam('log', 'Mossy log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: P, name: 'Mossy log', ...o })),
  fam('lilies', 'Giant water lilies', 'water plants', (s, o = {}) => giantLilies(s, { pal: { ...P, rim: 'jungle_red' }, name: 'Giant water lilies', ...o })),
  fam('lianas', 'Hanging lianas', 'plants', (s, o = {}) => hangingVines(s, { pal: P, name: 'Hanging lianas', ...o })),
  fam('glowcaps', 'Glow caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, glowCap: 'jungle_lime', glowColour: '#c8ff9a' }, glow: true, style: 'cone', name: 'Jungle glow caps', ...o })),
  fam('ropebridge', 'Rope bridge', 'bridges', (s, o = {}) => ropeBridge(s, { pal: P, name: 'Rope bridge', ...o })),
  fam('hammock', 'Hammock', 'furniture', (s, o = {}) => hammock(s, { pal: P, name: 'Hammock', ...o })),
  fam('torch', 'Bamboo torch', 'lamps', (s, o = {}) => torch(s, { pal: { ...P, pole: 'jungle_lime' }, name: 'Bamboo torch', ...o })),
  fam('signpost', 'Trail sign', 'signs', (s, o = {}) => sign(s, { pal: { ...P, wood: 'jungle_wood' }, style: 'arrows', name: 'Trail sign', ...o })),
  fam('logbench', 'Log bench', 'benches', (s, o = {}) => bench(s, { pal: P, style: 'log', name: 'Log bench', ...o })),
  fam('supplies', 'Supply stack', 'barrels and crates', (s, o = {}) => supplies(s, { pal: { ...P, wood: 'jungle_wood', canteen: 'sage' }, name: 'Supply stack', ...o })),
  fam('crate', 'Fruit crate', 'barrels and crates', (s, o = {}) => crate(s, { pal: { ...P, wood: 'jungle_wood', fruit: 'jungle_yellow', fruit2: 'jungle_orange' }, load: 'fruit', name: 'Fruit crate', ...o })),
  fam('barrel', 'Water barrel', 'barrels and crates', (s, o = {}) => barrel(s, { pal: { ...P, wood: 'jungle_wood' }, style: 'rain', name: 'Water barrel', ...o })),
];

export const SAVED = [
  ['palm', 2, ['all', 'autumn', 'summer'], ['shade', 'climb']],
  ['palm', 5, ['all', 'summer'], ['shade']],
  ['giant', 1, ['all', 'autumn', 'summer'], ['shade', 'landmark']],
  ['treefern', 3, ['all', 'autumn', 'summer'], ['shade']],
  ['banana', 2, ['all', 'autumn', 'summer'], ['fruit', 'gather']],
  ['splitleaf', 1, ['all', 'autumn', 'summer'], ['hide']],
  ['bigleaves', 4, ['all', 'autumn'], ['hide']],
  ['bromeliad', 1, ['all', 'summer'], ['bright']],
  ['pinkbromeliad', 3, ['all'], ['bright']],
  ['pineapple', 2, ['all', 'autumn'], ['fruit', 'gather']],
  ['fern', 1, ['all', 'autumn'], ['bend']],
  ['hibiscus', 2, ['all', 'autumn', 'summer'], ['flower']],
  ['yellowhibiscus', 5, ['all'], ['flower']],
  ['heliconia', 1, ['all', 'summer'], ['flower']],
  ['orchids', 3, ['all'], ['flower']],
  ['grass', 2, ['all', 'autumn'], ['bend']],
  ['lianas', 1, ['all', 'autumn'], ['climb', 'hang']],
  ['mushrooms', 4, ['all'], ['gather']],
  ['glowcaps', 2, ['all'], ['glow'], true],
  ['boulder', 3, ['all'], ['sit']],
  ['log', 4, ['all'], ['sit']],
  ['lilies', 1, ['all', 'autumn'], ['pond', 'stand on']],
  ['ropebridge', 1, ['all'], ['cross']],
  ['hammock', 1, ['all'], ['rest']],
  ['torch', 1, ['all'], ['light'], true],
  ['torch', 4, ['all'], ['light'], true],
  ['signpost', 2, ['all'], ['read', 'path']],
  ['logbench', 3, ['all'], ['sit']],
  ['supplies', 1, ['all'], ['explore']],
  ['crate', 3, ['all'], ['break']],
  ['barrel', 3, ['all'], ['water']],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#7a8ec0', '#e8b0a8', '#ffe0b8'],
  day: ['#78c0e8', '#b8e4e8', '#f4fbe0'],
  golden: ['#80a8d8', '#f0c890', '#ffe8a8'],
  dusk: ['#4e4a8e', '#c8789a', '#ffb088'],
  night: ['#14204a', '#243872', '#4a5a9a'],
}, { stars: 40 });
const LIGHTS = {
  dawn: { tint: '#c0b8d0', a: 0.2, glow: '#ffd0a8', ga: 0.2 },
  day: { tint: '#e8f8e0', a: 0.1, glow: '#fff8d0', ga: 0.1 },
  golden: { tint: '#f0d090', a: 0.2, glow: '#ffd880', ga: 0.26 },
  dusk: { tint: '#8a78b8', a: 0.4, glow: '#ff9a90', ga: 0.18 },
  night: { tint: '#2a3a7a', a: 0.62, glow: '#7ad8c8', ga: 0.08 },
};
const SEASONS = {
  autumn: { swap: { jungle_green: 'jungle_yellow', jungle_teal: 'jungle_lime', jungle_lime: 'jungle_yellow' } },
  summer: { swap: { jungle_green: 'jungle_teal', jungle_lime: 'jungle_green' } },
};
const W = 640;
// (a row of palm silhouettes for a layer)
function palmRow(seed, { w = 640, n = 5, h = 90, ramp, trunk = 'jungle_bark', tone = 1.2, alpha }) {
  const r = seeded(seed);
  const shapes = [];
  const add = (s) => {
    const o = { id: `s${shapes.length + 1}`, ...s };
    if (o.pts) o.pts = o.pts.map(([x, y]) => [round(x * 10) / 10, round(y * 10) / 10]);
    shapes.push(o);
    return o;
  };
  for (let k = 0; k < n; k++) {
    const x0 = ((k + r.range(0.2, 0.8)) / n) * w;
    const H = h * r.range(0.75, 1.15);
    const bend = r.range(-24, 24);
    for (const x of [x0, ...(x0 - 50 < 0 ? [x0 + w] : []), ...(x0 + 50 > w ? [x0 - w] : [])]) {
      const sp = Array.from({ length: 7 }, (_, i) => [x + bend * (i / 6) ** 2, -H * (i / 6) + 4]);
      add({ name: 'Palm trunk', type: 'path', pts: ribbonOf(sp, 6, 3.6), ramp: trunk, tone: tone + 0.2, shade: 0.4, rim: 0.3, alpha });
      const [tx, ty] = sp[6];
      for (const a of [-160, -125, -90, -55, -20]) {
        const fs = spine(tx, ty, H * 0.36, a, a < -90 ? -40 : 40, 5);
        add({ name: 'Frond', type: 'path', pts: ribbonOf(fs, 6, 0.5, 2), sharp: [5], ramp, tone: tone + (a === -90 ? -0.2 : 0), shade: 0.4, rim: 0.35, alpha });
      }
    }
  }
  return shapes;
}
export const BACKGROUNDS = [
  () => bgSet({
    id: 'deep_canopy', name: 'Deep canopy', theme: THEME, tags: ['canopy', 'lush', 'steam'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'far_canopy', depth: 0.2, scroll: 0.25, y: 250, w: W, haze: 0.45, shapes: treeline(221, { w: W, base: 24, h: 70, ramp: 'jungle_teal', tone: 1.3, pines: 0 }) },
      { id: 'mid_canopy', depth: 0.42, scroll: 0.42, y: 290, w: W, haze: 0.2, shapes: treeline(222, { w: W, base: 18, h: 86, ramp: 'jungle_green', tone: 1.3, trunkRamp: 'jungle_bark', detail: 8, pines: 0, texture: 'leaves' }) },
      { id: 'palms', depth: 0.64, scroll: 0.64, y: 330, w: W, haze: 0.06, shapes: palmRow(223, { w: W, n: 4, h: 120, ramp: 'jungle_green', tone: 1.1 }) },
      { id: 'undergrowth', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(224, { w: W, h: 34, ramp: 'jungle_lime', tone: 1.1, flowers: 16, flowerRamps: ['jungle_red', 'jungle_yellow', 'jungle_pink'] }) },
    ],
    fog: [{ between: ['far_canopy', 'mid_canopy'], y: 262, h: 34, colour: '#eef8ee', alpha: 0.45 }, { between: ['mid_canopy', 'palms'], y: 306, h: 26, colour: '#eef8ee', alpha: 0.3 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.3, y: 360, w: W, shapes: frame(225, { w: W, ramp: 'jungle_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(226, { w: W, n: 12, y0: 250, y1: 340, c: '#c8ffd8', r: 9 }),
  }),
  () => bgSet({
    id: 'jungle_river', name: 'Jungle river', theme: THEME, tags: ['river', 'palms', 'open'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 196, w: W, haze: 0.1, shapes: clouds(231, { w: W, n: 4, y: -120, size: 1.2 }) },
      { id: 'far_hills', depth: 0.22, scroll: 0.28, y: 256, w: W, haze: 0.42, shapes: hills(232, { w: W, base: 40, amp: 30, ramp: 'jungle_teal', tone: 1.4, K: 3, trees: 16, treeRamp: 'jungle_green', treeTone: 1.5 }) },
      { id: 'far_palms', depth: 0.4, scroll: 0.4, y: 286, w: W, haze: 0.2, shapes: palmRow(233, { w: W, n: 8, h: 60, ramp: 'jungle_green', tone: 1.4 }) },
      { id: 'river', depth: 0.6, scroll: 0.6, y: 320, w: W, haze: 0.02, shapes: [
        { id: 's1', name: 'River', type: 'path', pts: [[0, 50], [0, -10], [200, -12], [420, -9], [640, -10], [640, 50]], soft: false, ramp: 'jungle_water', tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.4 },
        { id: 's2', name: 'Glint', type: 'line', pts: [[60, -4], [160, -5], [240, -4]], ramp: 'jungle_water', tone: 0.1, w: 1.4, clip: 's1' },
        { id: 's3', name: 'Glint', type: 'line', pts: [[360, 0], [460, -1], [560, 0]], ramp: 'jungle_water', tone: 0.1, w: 1.2, clip: 's1' },
      ] },
      { id: 'bank', depth: 0.86, scroll: 0.86, y: 360, w: W, haze: 0, shapes: meadowBand(234, { w: W, h: 26, ramp: 'jungle_green', tone: 1.15, flowers: 12, flowerRamps: ['jungle_red', 'jungle_yellow'] }) },
    ],
    fog: [{ between: ['far_hills', 'far_palms'], y: 264, h: 28, colour: '#f0faf0', alpha: 0.42 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.3, y: 360, w: W, shapes: frame(235, { w: W, ramp: 'jungle_shade', kind: 'leaves', hang: false }) }],
  }),
  () => bgSet({
    id: 'steamy_falls', name: 'Steamy falls', theme: THEME, tags: ['waterfall', 'cliffs', 'steam'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'cliffs', depth: 0.25, scroll: 0.3, y: 280, w: W, haze: 0.38, shapes: [
        ...hills(241, { w: W, base: 90, amp: 30, ramp: 'jungle_stone', tone: 1.3, K: 2, trees: 18, treeRamp: 'jungle_green', treeTone: 1.4 }),
      ] },
      { id: 'falls', depth: 0.36, scroll: 0.38, y: 290, w: W, haze: 0.12, shapes: [
        { id: 's1', name: 'Waterfall', type: 'path', pts: [[296, 0], [302, -118], [344, -120], [350, 0]], soft: false, ramp: 'jungle_water', tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.4 },
        { id: 's2', name: 'Fall streak', type: 'line', pts: [[310, -116], [311, -4]], ramp: 'jungle_water', tone: 0, w: 3 },
        { id: 's3', name: 'Fall streak', type: 'line', pts: [[324, -118], [325, -4]], ramp: 'jungle_water', tone: 0.1, w: 2.2, clip: 's1' },
        { id: 's4', name: 'Fall streak', type: 'line', pts: [[337, -118], [338, -4]], ramp: 'jungle_water', tone: 0.2, w: 2, clip: 's1' },
        { id: 's5', name: 'Spray', type: 'path', pts: [[280, 4], [290, -10], [310, -16], [336, -16], [358, -10], [368, 4]], ramp: 'cream', tone: 0.1, shade: 0.3, rim: 0.4, alpha: 0.85, outline: false },
        { id: 's6', name: 'Cliff edge', type: 'path', pts: [[284, -114], [300, -126], [346, -128], [362, -114], [346, -112], [300, -110]], ramp: 'jungle_stone', tone: 1, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 7 },
        { id: 's7', name: 'Moss on the edge', type: 'path', pts: [[288, -118], [304, -128], [340, -129], [356, -118], [340, -121], [304, -120]], ramp: 'jungle_lime', tone: 0.9, shade: 0.4, rim: 0.5, texture: 'leaves', seed: 9 },
      ] },
      { id: 'mid_jungle', depth: 0.48, scroll: 0.48, y: 304, w: W, haze: 0.16, shapes: treeline(242, { w: W, base: 14, h: 60, ramp: 'jungle_green', tone: 1.3, trunkRamp: 'jungle_bark', detail: 6, pines: 0, texture: 'leaves' }) },
      { id: 'palms', depth: 0.7, scroll: 0.7, y: 340, w: W, haze: 0.04, shapes: palmRow(243, { w: W, n: 3, h: 130, ramp: 'jungle_lime', tone: 1.1 }) },
      { id: 'undergrowth', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(244, { w: W, h: 28, ramp: 'jungle_green', tone: 1.1, flowers: 14, flowerRamps: ['jungle_pink', 'jungle_orange'] }) },
    ],
    fog: [{ between: ['falls', 'mid_jungle'], y: 286, h: 34, colour: '#f2fbf6', alpha: 0.5 }],
    foreground: [{ id: 'fern_frame', scroll: 1.3, y: 360, w: W, shapes: frame(245, { w: W, ramp: 'jungle_shade', kind: 'ferns', hang: true }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('jungle_steam', 'Jungle steam', { ...T, dur: 7, loop: true, cat: 'weather', element: 'water', size: 'big', tags: ['steam', 'humid'], layers: [
    glow({ name: 'Steam bank', y: -14, squash: 0.35, s0: 70, s1: 80, a0: 0.22, a1: 0.16, color: '#eef8f0', core: '#ffffff', t1: 7, add: false }),
    ...loopDrift('motes', { name: 'Steam wisps', color: '#f0faf4', core: '#ffffff', n: 6, s: 15, spread: 100, rise: 26, sway: 12, swayHz: 0.25, dur: 7, y: -10, seed: 3, squash: 0.5, a0: 0.42, a1: 0.25 }),
  ] }),
  fx('jungle_drips', 'Leaf drips', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'water', size: 'big', tags: ['rain', 'wet'], layers: [
    ...loopDrift('motes', { name: 'Drops', color: '#a8e0f0', core: '#ffffff', n: 10, s: 3.2, spread: 90, fall: 90, sway: 1, dur: 3, y: -100, seed: 5, a0: 1, a1: 0.7 }),
    ...loopDrift('sparkles', { name: 'Splash glints', color: '#d8f4ff', core: '#ffffff', n: 5, s: 2.4, spread: 80, rise: 2, dur: 3, y: -4, seed: 9, a0: 0.8, a1: 0.2 }),
  ] }),
  fx('jungle_sun_flecks', 'Sun flecks', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'holy', size: 'big', tags: ['light', 'canopy'], layers: [
    ...loopDrift('motes', { name: 'Flecks of sun', color: '#fff2b0', core: '#ffffff', n: 9, s: 5, spread: 100, rise: 8, sway: 4, swayHz: 0.3, dur: 6, y: -50, seed: 7, a0: 0.75, a1: 0.45 }),
  ] }),
  fx('jungle_leaf_slap', 'Big-leaf swat', { ...T, dur: 0.7, cat: 'impact', element: 'nature', size: 'hit', tags: ['attack', 'leaf'], layers: [
    { name: 'Slash', kind: 'smear', t0: 0, t1: 0.3, y: -22, s0: 22, s1: 28, a0: 1, a1: 0, from: -80, to: 60, thick: 9, color: '#8ad870', core: '#f4ffe8' },
    star({ t0: 0.08, t1: 0.32, x: 18, y: -26, n: 4, s0: 4, s1: 16, a0: 1, a1: 0, color: '#ffe080' }),
    drift('petals', { name: 'Torn leaf bits', color: '#4aa860', core: '#c8f0b8', n: 7, s: 4, spread: 30, fall: 20, sway: 6, dur: 0.7, t0: 0.05, y: -22, seed: 21, stagger: 0.15, a0: 1, a1: 0.7, spin: 2.4 }),
  ] }),
  fx('jungle_bloom_burst', 'Hibiscus burst', { ...T, dur: 0.9, cat: 'magic', element: 'nature', size: 'hit', tags: ['flowers', 'burst'], layers: [
    glow({ name: 'Core', t0: 0, t1: 0.34, y: -24, s0: 6, s1: 28, a0: 1, a1: 0, color: '#ff9a7a', core: '#fff4e8' }),
    { name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.5, y: -24, n: 5, s0: 6, s1: 26, a0: 1, a1: 0, open: 0.6, color: '#e8594a', r0: 10, r1: 70 },
    ring({ t0: 0.03, t1: 0.55, y: -24, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 5, color: '#ffcf3a', core: '#ffffff' }),
    drift('petals', { name: 'Petals out', color: '#e8594a', core: '#ffd8d0', n: 8, s: 4.4, spread: 38, fall: 20, sway: 6, dur: 0.9, t0: 0.04, y: -24, seed: 31, stagger: 0.2, a0: 1, a1: 0.8 }),
  ] }),
  fx('jungle_fruit_pickup', 'Fruit find', { ...T, dur: 0.9, cat: 'pickup', element: 'nature', size: 'tap', tags: ['gather', 'fruit'], layers: [
    glow({ name: 'Sunny glow', t0: 0, t1: 0.5, y: -10, s0: 5, s1: 18, a0: 0.9, a1: 0, color: '#ffcf3a', core: '#fffbe8' }),
    star({ t0: 0.02, t1: 0.3, y: -12, n: 6, s0: 4, s1: 15, a0: 1, a1: 0, color: '#fff2c0', r0: 0, r1: 25 }),
    sparkles({ t0: 0.08, t1: 0.9, y: -12, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 20, rise: 16, color: '#ffe080', core: '#ffffff', seed: 41 }),
  ] }),
];
