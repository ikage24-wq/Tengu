// The fairy glade's generators (docs/library.md): sparkling, tiny, dewy. Its palette (the Colours tool's way from its
// key colours: mint, petal pink, a warm glow, and its leaf greens, dew blue, lilac, peach, warm woods, warm stone,
// gold), its prop families (the pack's kit at fairy scale, and its own: big dewdrops on leaves, bellflower lamps,
// crystal flowers, moonflowers, a petal boat, a twig bridge, a leaf hammock, a tulip cottage, a fairy tea party on a
// toadstool, a flower-stem swing, a twig of lanterns), the saved picks (night looks for everything that glows), its
// backgrounds (a dewy glade, a moonlit hollow, giant-flower hills) and its effects (sparkles, dew glints, petals,
// pixie dust). Sparkles, never specks. Seeded, never Math.random.
import { paletteOf, start, finish, seeded, tree, bush, flowers, grass, rock, mushrooms, lilies, fern, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, rosette, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { lamp, statue } from '../meadow/kitmade.js';
import { hills, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles, bloomL } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'fairy_glade';
export const PALETTE = paletteOf('fairy', {
  mint: '#c8f0d8',
  pink: '#f6c8f0',
  glow: [48, 0.66, 0.56],
  leaf: [136, 0.42, 0.48],
  dew: [200, 0.62, 0.66],
  lilac: [268, 0.52, 0.66],
  peach: [22, 0.8, 0.68],
  wood: [26, 0.36, 0.5],
  stone: [60, 0.1, 0.58],
  gold: [36, 0.86, 0.5],
  snow: [226, 0.24, 0.68],
  shade: [256, 0.3, 0.44],
});
export const PAL = {
  leaf: 'fairy_leaf', fresh: 'fairy_mint', deep: 'fairy_leaf', grass: 'fairy_mint', pine: 'fairy_leaf', fern: 'fairy_mint', fern2: 'fairy_leaf',
  autumn: 'fairy_peach', autumn2: 'fairy_gold', wood: 'fairy_wood', cut: 'oak', stone: 'fairy_stone', moss: 'fairy_mint',
  bloom: 'fairy_pink', bloom2: 'fairy_lilac', bloomLight: 'cream', fruit: 'fairy_peach', berry: 'fairy_pink', snow: 'fairy_snow', hay: 'fairy_glow',
  dry: 'fairy_glow', roof: 'fairy_pink', cloth: 'fairy_lilac', cloth2: 'cream', water: 'fairy_dew', paint: 'fairy_wood', metal: 'brass', glass: 'fairy_glow',
  cap: 'fairy_pink', glowCap: 'fairy_lilac', stem: 'cream', centre: 'fairy_glow', lily: 'fairy_leaf', reed: 'fairy_mint', rope: 'fairy_glow', holly: 'fairy_leaf',
  frost: 'sage', twig: 'fairy_wood', tassel: 'fairy_pink', paper: 'fairy_pink', crystal: 'fairy_dew', puff: 'cream',
};
const P = PAL;
const GLOW = '#fff0c0';
const PINKGLOW = '#ffd0f0';

// A soft four-point sparkle shape (sparkles, never specks), drawn into a piece.
function sparkle(add, x, y, s, ramp = 'cream', tone = 0.1) {
  const t = s * 0.28;
  add({ name: 'Sparkle', type: 'path', soft: false, pts: [[x, y - s], [x + t, y - t], [x + s, y], [x + t, y + t], [x, y + s], [x - t, y + t], [x - s, y], [x - t, y - t]], ramp, tone, shade: 0, flat: true, outline: false });
}
const halo = (add, x, y, rad, c, night) => {
  if (!night) return;
  add({ name: 'Halo', type: 'ellipse', e: { cx: x, cy: y, rx: rad, ry: rad }, color: c, flat: true, alpha: 0.24, blur: 3.5, outline: false });
};

// ---------- the fairy glade's own families ----------
// A big leaf holding two dewdrops (round, glossy, a light inside), curling at its tip.
function dewLeaf(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Dewdrop leaf', { cat: 'Plants', main: pal.leaf, accent: pal.water });
  add({ name: 'Stem', type: 'path', pts: ribbonOf(spine(0, 0, 14, -80, -10, 4), 2.6, 1.8), ramp: pal.leaf, tone: 1.2, shade: 0.5, rim: 0.4 });
  const L = 34;
  const lf = add({ name: 'Big leaf', type: 'path', pts: leafPts(2, -14, L, 11, -18, 1), sharp: [0, 4], ramp: season === 'autumn' ? pal.autumn : pal.leaf, tone: 0.8, shade: 0.6, rim: 0.55, gloss: 0.35, cast: 0.3 });
  add({ name: 'Midrib', type: 'line', pts: [[2, -14], [18, -20], [33, -25]], ramp: pal.leaf, tone: 2.2, w: 1, clip: lf.id });
  for (const [x, y] of [[10, -14], [24, -22]]) add({ name: 'Side vein', type: 'line', pts: [[x, y - 1], [x + 4, y + 4]], ramp: pal.leaf, tone: 2.2, w: 0.7, clip: lf.id });
  if (season === 'winter') {
    snowOn(add, r, [[2, -15], [16, -22], [32, -27]], { th: 2.4, ramp: pal.snow, drips: 1 });
    for (const [x, len] of [[12, 3.4], [22, 2.6]]) add({ name: 'Icicle', type: 'path', pts: [[x - 0.9, -17 - (x - 12) * 0.6], [x, -17 - (x - 12) * 0.6 + len], [x + 0.9, -17 - (x - 12) * 0.6]], sharp: [1], ramp: pal.snow, tone: 0.3, shade: 0.4, rim: 0.5, gloss: 0.6 });
    snowMound(add, r, 0, 20, pal.snow, 2);
  } else {
    for (const [x, y, rad] of [[14, -22, 4.6], [26, -26.6, 3.2]]) {
      const d = add({ name: 'Dewdrop', type: 'ellipse', e: { cx: x, cy: y, rx: rad, ry: rad * 0.92 }, ramp: pal.water, tone: 0.3, shade: 0.35, rim: 0.6, gloss: 0.9, alpha: 0.9, cast: 0.35 });
      add({ name: 'Light in the drop', type: 'ellipse', e: { cx: x + rad * 0.25, cy: y + rad * 0.3, rx: rad * 0.45, ry: rad * 0.3 }, color: '#ffffff', flat: true, alpha: 0.6, outline: false, blur: 0.4, clip: d.id });
    }
    sparkle(add, 18, -32, 2.6);
  }
  footTuft(add, r, 0, 12, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: 22, a: 0.22 };
  return finish(data, { season, moves: { kind: 'bend', amp: 3, stiff: 0.6 }, tags: ['dew', 'sparkle'] });
}
// Bellflower lamps: tall arching stems hung with big glowing bells, a sparkle at each; brighter at night.
function bellLamps(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Bellflower lamps', { cat: 'Lamps', main: pal.leaf, accent: pal.bloom2 });
  for (let k = 0; k < 4; k++) leaf(add, (k - 1.5) * 3, 0, r.range(9, 11), 3.4, -90 + (k - 1.5) * 32, pal.leaf, { tone: 0.8 + (k % 2) * 0.2, rib: false });
  const bells = [];
  for (const [k, [a, L]] of [[-120, 34], [-70, 40]].entries()) {
    const sp = spine(0, 0, L, -90, a < -90 ? -60 : 60, 6);
    add({ name: 'Arching stem', type: 'path', pts: ribbonOf(sp, 2.2, 1.2), ramp: pal.leaf, tone: 1.1, shade: 0.5, rim: 0.4 });
    const [x, y] = sp[6];
    const w = 5;
    const bell = add({ name: 'Glowing bell', type: 'path', pts: [[x, y], [x - w, y + w * 0.7], [x - w * 1.15, y + w * 1.9], [x - w * 0.6, y + w * 2.3], [x, y + w * 2.1], [x + w * 0.6, y + w * 2.3], [x + w * 1.15, y + w * 1.9], [x + w, y + w * 0.7]], sharp: [3, 5], ramp: k ? pal.bloom2 : pal.bloom, tone: night ? 0.05 : 0.45, shade: night ? 0.2 : 0.5, rim: 0.5, gloss: 0.5, cast: 0.3 });
    add({ name: 'Bell light', type: 'ellipse', e: { cx: x, cy: y + w * 1.5, rx: w * 0.6, ry: w * 0.6 }, color: '#fffaf0', flat: true, alpha: night ? 0.9 : 0.5, blur: 0.8, outline: false, clip: bell.id });
    bells.push([x, y + w * 1.5]);
    sparkle(add, x + 6, y - 2, 2.2);
    halo(add, x, y + w * 1.5, 11, PINKGLOW, night);
  }
  if (season === 'winter') snowMound(add, r, 0, 20, pal.snow, 2.2);
  data.contact = { w: 22, a: 0.22 };
  data.glow = bells.map(([x, y]) => ({ x: round(x), y: round(y), r: night ? 70 : 34, c: PINKGLOW, k: night ? 0.44 : 0.18, flicker: 0.05 }));
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'glow', at: bells[0].map(round), amount: 0.12 } });
}
// Crystal flowers: flowers whose petals are clear crystal, catching the light (glowing softly at night).
function crystalFlowers(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Crystal flowers', { cat: 'Flowers', main: pal.leaf, accent: pal.crystal });
  for (let k = 0; k < 4; k++) leaf(add, (k - 1.5) * 2.4, 0, r.range(8, 10), 3, -90 + (k - 1.5) * 30, pal.leaf, { tone: 0.8 + (k % 2) * 0.2, rib: false });
  for (const [x, h] of [[-6, 18], [5, 24]]) {
    add({ name: 'Stem', type: 'line', pts: [[x * 0.3, 0], [x * 0.7, -h * 0.5], [x, -h]], ramp: pal.leaf, tone: 2, w: 1.3 });
    const ros = rosette(x, -h, 6, 1.8, 6, -90, 0.9, 0.5);
    const c = add({ name: 'Crystal petals', type: 'path', pts: ros.pts, soft: false, ramp: pal.crystal, tone: night ? 0.05 : 0.35, shade: 0.4, rim: 0.6, gloss: 0.8, alpha: 0.92, cast: 0.3 });
    add({ name: 'Facet light', type: 'path', pts: [[x - 4, -h - 2], [x, -h - 5], [x + 1, -h - 1]], soft: false, ramp: pal.crystal, tone: 0, shade: 0, alpha: 0.6, outline: false, clip: c.id });
    add({ name: 'Heart', type: 'ellipse', e: { cx: x, cy: -h, rx: 1.6, ry: 1.5 }, ramp: pal.centre, tone: 0.4, gloss: 0.6, shade: 0.3 });
    halo(add, x, -h, 10, '#d8f4ff', night);
  }
  sparkle(add, 12, -28, 2.4);
  if (season === 'winter') snowMound(add, r, 0, 22, pal.snow, 2);
  data.contact = { w: 22, a: 0.22 };
  data.glow = [{ x: 0, y: -21, r: night ? 64 : 30, c: '#d8f4ff', k: night ? 0.4 : 0.14, flicker: 0.04 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'glow', at: [0, -21], amount: 0.15, pulse: 2.8 } });
}
// Moonflowers: wide white trumpets on a twining vine, open and glowing at night, closed buds by day.
function moonflowers(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Moonflowers', { cat: 'Flowers', main: pal.leaf, accent: 'cream' });
  add({ name: 'Twining vine', type: 'line', pts: [[-6, 0], [-2, -8], [-7, -16], [-1, -24], [-5, -32]], ramp: pal.leaf, tone: 2, w: 1.4 });
  for (const [x, y, a] of [[-4, -8, -20], [-6, -18, -160], [-2, -26, -30]]) leaf(add, x, y, 7.6, 4.2, a, pal.leaf, { tone: 0.85, curl: 0.5 });
  for (const [x, y] of [[4, -14], [-10, -30]]) {
    if (night) {
      const ros = rosette(x, y, 7, 2.4, 5, -90, 0.95, 1);
      add({ name: 'Moonflower', type: 'path', pts: ros.pts, sharp: ros.sharp, ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.6, gloss: 0.3, cast: 0.3 });
      add({ name: 'Star heart', type: 'path', pts: rosette(x, y, 3, 1, 5, -90, 0.95, 0.4).pts, ramp: pal.glow, tone: 0.2, shade: 0.2, outline: false });
      halo(add, x, y, 12, '#f4f8ff', night);
    } else add({ name: 'Closed bud', type: 'path', pts: [[x - 2.4, y + 3], [x - 2, y - 2], [x, y - 6], [x + 2, y - 2], [x + 2.4, y + 3]], sharp: [2], ramp: 'cream', tone: 0.5, shade: 0.5, rim: 0.45, texture: 'folds', seed: sd(r), cast: 0.3 });
  }
  if (season === 'winter') snowMound(add, r, -4, 20, pal.snow, 2);
  else footTuft(add, r, -5, 10, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: 20, a: 0.22 };
  if (night) data.glow = [{ x: 0, y: -22, r: 60, c: '#f4f8ff', k: 0.36, flicker: 0.03 }];
  return finish(data, { season, time: night ? 'night' : undefined, tags: ['night bloom'] });
}
// A petal boat on a puddle: a curled petal with a leaf sail on a twig mast, a ripple ring.
function petalBoat(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Petal boat', { cat: 'Boats', main: pal.bloom, accent: pal.leaf });
  data.rests = 'water';
  add({ name: 'Puddle', type: 'path', pts: lumpPts(r, 0, 0.6, 26, 4, 0.06, 18), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 0.8, shade: 0.35, rim: 0.45, gloss: 0.5 });
  add({ name: 'Ripple', type: 'line', pts: loop(0, 0.8, 18, 2.6, 18, 0.05, 0.45), ramp: pal.water, tone: 0.2, w: 0.7 });
  add({ name: 'Petal hull', type: 'path', pts: [[-12, -5], [-9, 0], [9, 0], [13, -6], [8, -3.6], [-7, -3.6]], sharp: [0, 3], ramp: pal.bloom, tone: 0.5, shade: 0.55, rim: 0.55, gloss: 0.35, cast: 0.3 });
  add({ name: 'Petal vein', type: 'line', pts: [[-8, -2], [0, -1.4], [8, -2.2]], ramp: pal.bloom, tone: 1.6, w: 0.6 });
  add({ name: 'Twig mast', type: 'line', pts: [[0, -3], [0.6, -20]], ramp: pal.wood, tone: 1.2, w: 1.2 });
  add({ name: 'Leaf sail', type: 'path', pts: leafPts(0.6, -19, 13, 4.6, 75, 0.6), sharp: [0, 4], ramp: pal.leaf, tone: 0.8, shade: 0.5, rim: 0.5, cast: 0.35 });
  add({ name: 'Pennant', type: 'path', pts: [[0.6, -20], [5, -21.4], [0.6, -22.6]], ramp: pal.bloom2, tone: 0.6, shade: 0.4, rim: 0.4 });
  sparkle(add, 14, -12, 2.2);
  for (const [x, w] of [[-20, 4], [18, 3.2]]) add({ name: 'Floating petal', type: 'path', pts: leafPts(x, 1.2, w, w * 0.4, x < 0 ? 10 : 170, 0.3).map(([px, py]) => [px, 1.2 + (py - 1.2) * 0.5]), sharp: [0, 4], ramp: x < 0 ? pal.bloom2 : pal.bloom, tone: 0.5, shade: 0.3, rim: 0.4 });
  add({ name: 'Lily pad', type: 'path', pts: oval(-14, 2, 4.6, 1.4, 12), ramp: pal.lily, tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.3 });
  data.contact = { w: 40, a: 0.08 };
  return finish(data, { season, moves: { kind: 'bob', amp: 0.8, period: 3 }, tags: ['boat', 'tiny'] });
}
// A twig bridge: an arch of bent twigs tied with grass, its deck of little sticks, over a trickle.
function twigBridge(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Twig bridge', { cat: 'Bridges', main: pal.wood, accent: pal.rope });
  add({ name: 'Trickle', type: 'path', pts: lumpPts(r, 0, 0.6, 22, 2.6, 0.06, 16), ramp: season === 'winter' ? pal.snow : pal.water, tone: 0.8, shade: 0.35, rim: 0.45, gloss: 0.5 });
  const arc = (k, y0, rise) => Array.from({ length: k + 1 }, (_, i) => [lerp(-26, 26, i / k), y0 - rise * sin(PI * (i / k))]);
  add({ name: 'Arch twig', type: 'path', pts: ribbonOf(arc(10, 0, 12), 3.4, 3.4), ramp: pal.wood, tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r) });
  const deck = arc(10, -3, 12);
  for (let k = 1; k < 10; k++) {
    const [x, y] = deck[k];
    add({ name: 'Stick', type: 'path', pts: rrect(x - 2.4, y - 2.4, x + 2.4, y + 0.6, 0.8), soft: false, ramp: pal.wood, tone: 0.8 + (k % 2) * 0.2, shade: 0.45, rim: 0.45, cast: 0.3 });
  }
  add({ name: 'Grass rail', type: 'line', pts: arc(10, -13, 12), ramp: pal.leaf, tone: 1.4, w: 1.2 });
  for (const x of [-24, 24]) add({ name: 'Rail post', type: 'line', pts: [[x, -3], [x, -13]], ramp: pal.wood, tone: 1.2, w: 1.4 });
  if (season === 'winter') snowOn(add, r, arc(8, -5.4, 12).slice(1, 8), { th: 2, ramp: pal.snow, drips: 1 });
  else bloom(add, r, -24, -15, 2.4, 'wild', pal.bloom, { tone: 0.5, plain: true });
  data.contact = { w: 56, a: 0.12 };
  return finish(data, { season, tags: ['walk on', 'tiny'] });
}
// A leaf hammock slung between two flower stems, a dewdrop pillow in it.
function leafHammock(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Leaf hammock', { cat: 'Furniture', main: pal.leaf, accent: pal.bloom });
  for (const x of [-22, 22]) {
    add({ name: 'Flower stem', type: 'path', pts: ribbonOf(spine(x, 0, 36, -90, x < 0 ? -6 : 6, 4), 2.4, 1.8), ramp: pal.leaf, tone: 1.1, shade: 0.5, rim: 0.4 });
    bloom(add, r, x + (x < 0 ? -1 : 1), -37, 5, 'cosmos', x < 0 ? pal.bloom : pal.bloom2, { tone: 0.5, centre: pal.centre });
  }
  add({ name: 'Grass strings', type: 'line', pts: [[-21, -30], [-14, -22], [14, -22], [21, -30]], ramp: pal.leaf, tone: 1.6, w: 0.9 });
  const lf = add({ name: 'Leaf hammock', type: 'path', pts: [[-16, -23], [-8, -15], [8, -15], [16, -23], [8, -19], [-8, -19]], sharp: [0, 3], ramp: season === 'autumn' ? pal.autumn : pal.leaf, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.35 });
  add({ name: 'Midrib', type: 'line', pts: [[-15, -22], [0, -16.4], [15, -22]], ramp: pal.leaf, tone: 2.2, w: 0.8, clip: lf.id });
  add({ name: 'Petal pillow', type: 'path', pts: lumpPts(r, -7, -20, 4, 2, 0.05, 10), ramp: pal.bloom, tone: 0.4, shade: 0.4, rim: 0.4, cast: 0.3 });
  sparkle(add, 2, -30, 2.2);
  if (season === 'winter') snowOn(add, r, [[-16, -23.6], [0, -16.4], [16, -23.6]], { th: 1.6, ramp: pal.snow, drips: 0 });
  footTuft(add, r, -22, 9, 6, pal.grass, { tone: 0.75 });
  footTuft(add, r, 22, 9, 6, pal.grass, { tone: 0.8 });
  data.contact = { w: 52, a: 0.14 };
  return finish(data, { season, moves: { kind: 'pendulum', pivot: [0, -28], len: 8, period: 2.2, sit: true }, tags: ['rest', 'tiny'] });
}
// A tulip cottage: a giant tulip on a thick stem with a round door, a little window lit at night, a leaf awning.
function tulipCottage(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Tulip cottage', { cat: 'Houses', main: pal.bloom, accent: pal.leaf });
  add({ name: 'Thick stem', type: 'path', pts: rrect(-5, -22, 5, 0, 2), soft: false, ramp: pal.leaf, tone: 1.1, shade: 0.55, rim: 0.45 });
  for (const a of [-150, -30]) leaf(add, 0, -2, 18, 6, a, pal.leaf, { tone: 0.85, curl: a < -90 ? -0.6 : 0.6 });
  const w = 20;
  const hh = 34;
  const y = -20;
  const cup = add({ name: 'Tulip house', type: 'path', pts: [[0, y + 2], [-w, y - 6], [-w * 0.95, y - hh * 0.75], [-w * 0.45, y - hh * 0.5], [0, y - hh], [w * 0.45, y - hh * 0.5], [w * 0.95, y - hh * 0.75], [w, y - 6]], sharp: [2, 4, 6], ramp: pal.bloom, tone: 0.7, shade: 0.6, rim: 0.55, gloss: 0.3, cast: 0.35 });
  add({ name: 'Front petal', type: 'path', pts: [[-w * 0.5, y], [-w * 0.55, y - hh * 0.45], [0, y - hh], [w * 0.55, y - hh * 0.45], [w * 0.5, y]], sharp: [2], ramp: pal.bloom, tone: 0.45, shade: 0.4, rim: 0.4, outline: false, clip: cup.id, cast: 0.3 });
  const door = add({ name: 'Round door', type: 'path', pts: [[0, y - 2], [-4.4, y - 2], [-4.4, y - 9], [-3, y - 12.4], [0, y - 13.4]], mirror: true, sharp: [1], ramp: pal.wood, tone: 0.9, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r), clip: cup.id, cast: 0.3 });
  void door;
  add({ name: 'Knob', type: 'ellipse', e: { cx: 2.6, cy: y - 7, rx: 0.8, ry: 0.8 }, ramp: 'brass', tone: 0.6, gloss: 0.7, shade: 0.3 });
  const win = add({ name: 'Round window', type: 'ellipse', e: { cx: 0, cy: y - 20, rx: 3.4, ry: 3.4 }, ramp: pal.glass, tone: night ? 0 : 0.6, shade: night ? 0.15 : 0.35, rim: 0.4, gloss: 0.5, clip: cup.id });
  add({ name: 'Window cross', type: 'line', pts: [[-3.4, y - 20], [3.4, y - 20]], ramp: pal.wood, tone: 1.4, w: 0.7, clip: win.id });
  add({ name: 'Leaf awning', type: 'path', pts: leafPts(-7, y - 14, 14, 3.4, 0, -0.6), sharp: [0, 4], ramp: pal.leaf, tone: 0.75, shade: 0.45, rim: 0.45, cast: 0.4 });
  add({ name: 'Doorstep', type: 'path', pts: lumpPts(r, 0, 1, 8, 1.8, 0.06, 10), ramp: pal.stone, tone: 0.8, shade: 0.45, rim: 0.45, texture: 'speckle', seed: sd(r) });
  if (night) add({ name: 'Window light', type: 'ellipse', e: { cx: 0, cy: y - 20, rx: 2.6, ry: 2.6 }, color: '#fff4d8', flat: true, alpha: 0.9, blur: 0.8, outline: false, clip: win.id });
  halo(add, 0, y - 20, 12, GLOW, night);
  if (season === 'winter') {
    snowOn(add, r, [[-w * 0.95, y - hh * 0.78], [-w * 0.45, y - hh * 0.54], [0, y - hh - 0.6], [w * 0.45, y - hh * 0.54], [w * 0.95, y - hh * 0.78]], { th: 2.6, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, 40, pal.snow, 2.4);
  } else sparkle(add, 16, -46, 2.4);
  if (night) data.glow = [{ x: 0, y: round(y - 20), r: 64, c: GLOW, k: 0.42, flicker: 0.08 }];
  data.contact = { w: 36, a: 0.28 };
  return finish(data, { season, time: night ? 'night' : undefined, tags: ['house', 'door', 'tiny'] });
}
// A fairy tea party: a toadstool table, acorn-cap cups, a thimble-sized teapot, a berry on a petal plate, two
// pebble seats.
function teaParty(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Fairy tea party', { cat: 'Picnic things', main: pal.cap, accent: pal.wood });
  for (const x of [-20, 20]) add({ name: 'Pebble seat', type: 'path', pts: lumpPts(r, x, -2.6, 6, 3, 0.06, 12, 0.4), ramp: pal.stone, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.2, texture: 'speckle', seed: sd(r) });
  add({ name: 'Toadstool stem', type: 'path', pts: [[-4, 0], [-3, -9], [3, -9], [4, 0]], ramp: pal.stem, tone: 0.5, shade: 0.5, rim: 0.4 });
  const top = add({ name: 'Toadstool table', type: 'path', pts: [[-15, -8], [-13, -13], [0, -15.6], [13, -13], [15, -8], [0, -7]], sharp: [0, 4], ramp: pal.cap, tone: 0.8, shade: 0.6, rim: 0.55, gloss: 0.35, cast: 0.4 });
  for (const [x, y, k] of [[-7, -12.4, 1], [6, -12, 0.8]]) add({ name: 'Cap patch', type: 'path', pts: lumpPts(r, x, y, 2.4 * k, 1.2 * k, 0.24, 9), ramp: 'cream', tone: 0.15, shade: 0.2, outline: false, clip: top.id, alpha: 0.95 });
  for (const x of [-8, 7]) {
    add({ name: 'Acorn cup', type: 'path', pts: [[x - 2.6, -15], [x - 2.2, -17.6], [x + 2.2, -17.6], [x + 2.6, -15]], sharp: [0, 1, 2, 3], ramp: pal.wood, tone: 0.9, shade: 0.45, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.3 });
  }
  add({ name: 'Thimble teapot', type: 'path', pts: lumpPts(r, 0, -18.4, 3.4, 2.8, 0.03, 12), ramp: pal.pot ?? 'fairy_dew', tone: 0.5, shade: 0.5, rim: 0.45, gloss: 0.5, cast: 0.35 });
  add({ name: 'Spout', type: 'line', pts: [[3, -18.6], [5.6, -20.4]], ramp: pal.pot ?? 'fairy_dew', tone: 0.8, w: 1.2 });
  add({ name: 'Petal plate', type: 'path', pts: leafPts(9, -15.6, 6, 2, -10, 0.2).map(([x, y2]) => [x, -15.6 + (y2 + 15.6) * 0.5]), sharp: [0, 4], ramp: pal.bloom2, tone: 0.5, shade: 0.3, rim: 0.4 });
  add({ name: 'Berry', type: 'ellipse', e: { cx: 11, cy: -17.4, rx: 1.8, ry: 1.7 }, ramp: pal.berry, tone: 0.7, shade: 0.4, gloss: 0.7, cast: 0.3 });
  sparkle(add, -14, -24, 2.2);
  if (season === 'winter') snowOn(add, r, [[-15, -8.4], [0, -16.2], [15, -8.4]], { th: 1.8, ramp: pal.snow, drips: 1 });
  data.contact = { w: 50, a: 0.18 };
  return finish(data, { season, tags: ['tea', 'tiny', 'gathering'] });
}
// A flower-stem swing: a tall arching flower, a petal seat swinging from it on two grass strings.
function stemSwing(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Flower swing', { cat: 'Swings', main: pal.leaf, accent: pal.bloom });
  const sp = spine(-14, 0, 60, -90, 70, 8);
  add({ name: 'Arching stem', type: 'path', pts: ribbonOf(sp, 3.4, 2), ramp: pal.leaf, tone: 1.05, shade: 0.55, rim: 0.45 });
  for (const j of [2, 4]) leaf(add, sp[j][0], sp[j][1], 10, 3.6, j === 2 ? -160 : -20, pal.leaf, { tone: 0.85, curl: 0.5 });
  const [tx, ty] = sp[8];
  bloom(add, r, tx + 2, ty + 3, 6, 'cosmos', pal.bloom, { tone: 0.5, centre: pal.centre, sq: 0.7, rot: 20 });
  const hang = sp[6];
  for (const dx of [-3, 3]) add({ name: 'Grass string', type: 'line', pts: [[hang[0] + dx, hang[1]], [hang[0] + dx * 1.4, -12]], ramp: pal.leaf, tone: 1.6, w: 0.9 });
  add({ name: 'Petal seat', type: 'path', pts: [[hang[0] - 7, -12], [hang[0], -9.4], [hang[0] + 7, -12], [hang[0], -13.4]], ramp: pal.bloom2, tone: 0.5, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.35 });
  sparkle(add, hang[0] + 10, -24, 2.2);
  if (season === 'winter') snowMound(add, r, -14, 18, pal.snow, 2);
  else footTuft(add, r, -14, 10, 6, pal.grass, { tone: 0.75 });
  data.contact = { w: 30, a: 0.16 };
  return finish(data, { season, moves: { kind: 'pendulum', pivot: hang.map(round), len: round(hang[1] + 12) * -1, period: 1.8, sit: true }, tags: ['play', 'tiny'] });
}
// A twig of lanterns: a bent twig on a post, little round lanterns hanging along it (lit at night, they swing).
function twigLanterns(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Twig of lanterns', { cat: 'Lamps', main: pal.wood, accent: pal.paper });
  const stalk = spine(-22, 0, 46, -90, 40, 6);
  add({ name: 'Flower stalk', type: 'path', pts: ribbonOf(stalk, 3.4, 2.6), ramp: pal.leaf, tone: 1.05, shade: 0.5, rim: 0.45 });
  const tw = spine(stalk[6][0], stalk[6][1], 46, -14, 60, 6);
  add({ name: 'Arching stem', type: 'path', pts: ribbonOf(tw, 2.6, 1.4), ramp: pal.leaf, tone: 0.95, shade: 0.45, rim: 0.45 });
  for (const [p, a] of [[stalk[2], -160], [stalk[4], -20], [tw[2], -60]]) leaf(add, p[0], p[1], 8, 3, a, pal.leaf, { tone: 0.8, rib: false, cast: 0.25 });
  bloom(add, r, stalk[6][0] - 1, stalk[6][1] - 2, 4, 'cosmos', pal.bloom, { tone: 0.5, centre: pal.centre });
  const lights = [];
  for (const [k, j] of [2, 4, 6].entries()) {
    const [x, y] = tw[j];
    add({ name: 'String', type: 'line', pts: [[x, y], [x, y + 5]], ramp: pal.rope, tone: 1.6, w: 0.7 });
    const c = k % 2 ? pal.paper2 ?? pal.bloom2 : pal.paper;
    const ln = add({ name: 'Round lantern', type: 'ellipse', e: { cx: x, cy: y + 9, rx: 4.2, ry: 4.4 }, ramp: c, tone: night ? 0.05 : 0.5, shade: night ? 0.25 : 0.5, rim: 0.5, gloss: 0.3, texture: 'stripes', seed: sd(r) });
    if (night) add({ name: 'Inner glow', type: 'ellipse', e: { cx: x - 0.3, cy: y + 9, rx: 2.6, ry: 2.6 }, color: '#fff6e8', flat: true, alpha: 0.85, blur: 1, outline: false, clip: ln.id });
    halo(add, x, y + 9, 9, PINKGLOW, night);
    lights.push([round(x), round(y + 9)]);
  }
  if (season === 'winter') snowOn(add, r, tw.slice(0, 6).map(([x, y]) => [x, y - 1.2]), { th: 1.8, ramp: pal.snow, drips: 1 });
  else footTuft(add, r, -22, 10, 7, pal.grass, { tone: 0.75 });
  data.contact = { w: 12, a: 0.22 };
  data.glow = lights.map(([x, y]) => ({ x, y, r: night ? 56 : 28, c: PINKGLOW, k: night ? 0.4 : 0.14, flicker: 0.1 }));
  return finish(data, { season, time: night ? 'night' : undefined, moves: { kind: 'pendulum', pivot: lights[1], len: 9, period: 1.3 } });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('pasteltree', 'Pastel blossom tree', 'trees', (s, o = {}) => tree(s, { shape: 'blossom', pal: { ...P, leaf: 'fairy_mint', bloom: 'fairy_pink', bloom2: 'fairy_lilac', bloomLight: 'cream', autumn: 'fairy_peach', autumn2: 'fairy_gold' }, name: 'Pastel blossom tree', h: 86, ...o })),
  fam('lilactree', 'Lilac-leaf tree', 'trees', (s, o = {}) => tree(s, { shape: 'round', pal: { ...P, leaf: 'fairy_lilac', fresh: 'fairy_pink', deep: 'fairy_lilac', autumn: 'fairy_gold', autumn2: 'fairy_peach', bloom: 'cream' }, name: 'Lilac-leaf tree', h: 84, ...o })),
  fam('sparklebush', 'Sparkle bush', 'bushes', (s, o = {}) => bush(s, { pal: { ...P, leaf: 'fairy_leaf', fresh: 'fairy_mint', bloom: 'fairy_pink' }, kind: 'flowering', name: 'Sparkle bush', ...o })),
  fam('dewleaf', 'Dewdrop leaf', 'plants', (s, o = {}) => dewLeaf(s, { pal: P, name: 'Dewdrop leaf', ...o })),
  fam('fern', 'Mint fern', 'ferns', (s, o = {}) => fern(s, { pal: P, name: 'Mint fern', ...o })),
  fam('bells', 'Bellflower lamps', 'lamps', (s, o = {}) => bellLamps(s, { pal: P, name: 'Bellflower lamps', ...o })),
  fam('crystal', 'Crystal flowers', 'flowers', (s, o = {}) => crystalFlowers(s, { pal: P, name: 'Crystal flowers', ...o })),
  fam('moonflowers', 'Moonflowers', 'flowers', (s, o = {}) => moonflowers(s, { pal: P, name: 'Moonflowers', ...o })),
  fam('dandelions', 'Dandelion clocks', 'flowers', (s, o = {}) => flowers(s, { kind: 'puff', pal: P, name: 'Dandelion clocks', ...o })),
  fam('daisies', 'Pink daisies', 'flowers', (s, o = {}) => flowers(s, { kind: 'daisy', pal: P, petal: 'fairy_pink', name: 'Pink daisies', ...o })),
  fam('stars', 'Star flowers', 'flowers', (s, o = {}) => flowers(s, { kind: 'star', pal: P, petal: 'fairy_dew', name: 'Star flowers', n: 4, ...o })),
  fam('clover', 'Clover grass', 'grasses', (s, o = {}) => grass(s, { pal: { ...P, grass: 'fairy_mint', bloom: 'cream' }, extra: 'flowers', name: 'Clover grass', ...o })),
  fam('pinkcaps', 'Pink caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, glowColour: PINKGLOW }, glow: true, name: 'Pink glow caps', ...o })),
  fam('crystalrock', 'Crystal stone', 'crystals', (s, o = {}) => lamp(s, { pal: { ...P, crystal: 'fairy_lilac' }, style: 'crystal', name: 'Crystal stone', light: '#e8d8ff', ...o })),
  fam('stepping', 'Pebble path', 'rocks', (s, o = {}) => rock(s, { kind: 'stepping', pal: { ...P, bloom: 'fairy_pink' }, name: 'Pebble path', w: 46, ...o })),
  fam('lilies', 'Lily puddle', 'water plants', (s, o = {}) => lilies(s, { pal: { ...P, bloom: 'fairy_pink', lily: 'fairy_leaf' }, name: 'Lily puddle', ...o })),
  fam('petalboat', 'Petal boat', 'boats', (s, o = {}) => petalBoat(s, { pal: P, name: 'Petal boat', ...o })),
  fam('twigbridge', 'Twig bridge', 'bridges', (s, o = {}) => twigBridge(s, { pal: P, name: 'Twig bridge', ...o })),
  fam('hammock', 'Leaf hammock', 'furniture', (s, o = {}) => leafHammock(s, { pal: P, name: 'Leaf hammock', ...o })),
  fam('cottage', 'Tulip cottage', 'houses', (s, o = {}) => tulipCottage(s, { pal: P, name: 'Tulip cottage', ...o })),
  fam('teaparty', 'Fairy tea party', 'picnic things', (s, o = {}) => teaParty(s, { pal: { ...P, pot: 'fairy_dew' }, name: 'Fairy tea party', ...o })),
  fam('swing', 'Flower swing', 'swings', (s, o = {}) => stemSwing(s, { pal: P, name: 'Flower swing', ...o })),
  fam('lanterns', 'Twig of lanterns', 'lamps', (s, o = {}) => twigLanterns(s, { pal: { ...P, paper: 'fairy_pink', paper2: 'fairy_glow' }, name: 'Twig of lanterns', ...o })),
  fam('bunny', 'Moss bunny', 'statues', (s, o = {}) => statue(s, { pal: { ...P, bloom: 'fairy_pink' }, animal: 'bunny', name: 'Mossy stone bunny', ...o })),
];

export const SAVED = [
  ['pasteltree', 2, ['all', 'spring', 'autumn', 'winter'], ['blossom']],
  ['lilactree', 3, ['all', 'spring', 'autumn', 'winter'], ['whimsy']],
  ['sparklebush', 1, ['all', 'spring', 'autumn', 'winter'], ['sparkle']],
  ['dewleaf', 1, ['all', 'autumn', 'winter'], ['dew']],
  ['dewleaf', 4, ['all'], ['dew']],
  ['fern', 2, ['all', 'spring', 'winter'], ['bend']],
  ['bells', 1, ['all', 'winter'], ['light'], true],
  ['crystal', 2, ['all', 'winter'], ['magic'], true],
  ['moonflowers', 1, ['all'], ['night bloom'], true],
  ['dandelions', 3, ['all'], ['wish', 'blow']],
  ['daisies', 1, ['all'], ['wildflower']],
  ['stars', 2, ['all'], ['wildflower']],
  ['clover', 1, ['all', 'autumn', 'winter'], ['luck']],
  ['pinkcaps', 2, ['all'], ['glow'], true],
  ['crystalrock', 1, ['all', 'winter'], ['magic'], true],
  ['stepping', 1, ['all', 'winter'], ['path']],
  ['lilies', 2, ['all', 'winter'], ['pond']],
  ['petalboat', 1, ['all', 'winter'], ['tiny']],
  ['twigbridge', 1, ['all', 'winter'], ['tiny']],
  ['hammock', 1, ['all', 'autumn', 'winter'], ['rest']],
  ['cottage', 1, ['all', 'winter'], ['home'], true],
  ['teaparty', 1, ['all', 'winter'], ['tea']],
  ['swing', 1, ['all', 'winter'], ['play']],
  ['lanterns', 1, ['all', 'winter'], ['light'], true],
  ['bunny', 2, ['all', 'winter'], ['garden']],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#a8a0dc', '#f4c0e0', '#fff0d8'],
  day: ['#9cd4f4', '#d0ecf8', '#fff8f0'],
  golden: ['#a4b8e8', '#f8d0c0', '#fff0c8'],
  dusk: ['#7a5ab0', '#e090c8', '#ffd0b8'],
  night: ['#262256', '#40408a', '#8070b8'],
}, { stars: 70 });
const LIGHTS = {
  dawn: { tint: '#d8c0e8', a: 0.2, glow: '#ffd8e8', ga: 0.24 },
  day: { tint: '#f8fff8', a: 0.04, glow: '#fff8e8', ga: 0.1 },
  golden: { tint: '#f8d8b8', a: 0.16, glow: '#ffe0c0', ga: 0.26 },
  dusk: { tint: '#a888d0', a: 0.36, glow: '#ffb0d8', ga: 0.22 },
  night: { tint: '#5050a0', a: 0.55, glow: '#c8b8ff', ga: 0.12 },
};
const SEASONS = {
  spring: { swap: { fairy_leaf: 'fairy_mint' } },
  autumn: { swap: { fairy_leaf: 'fairy_peach', fairy_mint: 'fairy_gold', fairy_lilac: 'fairy_peach' } },
  winter: { swap: { fairy_leaf: 'fairy_snow', fairy_mint: 'fairy_snow', fairy_pink: 'fairy_snow', fairy_lilac: 'fairy_snow' } },
};
const W = 640;
// (giant flowers on tall stems, a layer's own: the glade seen at fairy size)
function giantFlowers(seed, { w = 640, n = 5, h = 120, ramps, stem = 'fairy_leaf', tone = 0.9, alpha }) {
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
    const H = h * r.range(0.7, 1.15);
    for (const x of [x0, ...(x0 - 40 < 0 ? [x0 + w] : []), ...(x0 + 40 > w ? [x0 - w] : [])]) {
      const sp = spine(x, 6, H, -90, r.range(-14, 14), 6);
      add({ name: 'Giant stem', type: 'path', pts: ribbonOf(sp, 5, 3.4), ramp: stem, tone: tone + 0.3, shade: 0.45, rim: 0.35, alpha });
      add({ name: 'Giant leaf', type: 'path', pts: leafPts(sp[2][0], sp[2][1], H * 0.28, H * 0.08, r() < 0.5 ? -30 : -150, 0.6), sharp: [0, 4], ramp: stem, tone: tone + 0.1, shade: 0.4, rim: 0.4, alpha });
      const [tx, ty] = sp[6];
      const ros = rosette(tx, ty, H * 0.2, H * 0.06, r.pick([5, 6, 8]), r.range(0, 60), 0.7, 0.8);
      add({ name: 'Giant flower', type: 'path', pts: ros.pts, sharp: ros.sharp, ramp: r.pick(ramps), tone, shade: 0.45, rim: 0.5, gloss: 0.15, alpha });
      add({ name: 'Flower heart', type: 'ellipse', e: { cx: tx, cy: ty, rx: H * 0.05, ry: H * 0.035 }, ramp: 'fairy_glow', tone: 0.4, shade: 0.3, rim: 0.3, alpha });
    }
  }
  return shapes;
}
export const BACKGROUNDS = [
  () => bgSet({
    id: 'dewy_glade', name: 'Dewy glade', theme: THEME, tags: ['glade', 'giant flowers', 'sparkle'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'far_trees', depth: 0.2, scroll: 0.25, y: 250, w: W, haze: 0.42, shapes: grove(281, { w: W, n: 8, h: 70, ramp: 'fairy_mint', ramp2: 'fairy_pink', trunkRamp: 'fairy_wood', groundRamp: 'fairy_mint', tone: 0.9, kind: 'blossom', ground: 8 }) },
      { id: 'far_flowers', depth: 0.4, scroll: 0.42, y: 290, w: W, haze: 0.18, shapes: giantFlowers(282, { w: W, n: 7, h: 90, ramps: ['fairy_pink', 'fairy_lilac', 'fairy_glow'], tone: 0.8 }) },
      { id: 'near_flowers', depth: 0.68, scroll: 0.68, y: 336, w: W, haze: 0.03, shapes: giantFlowers(283, { w: W, n: 3, h: 150, ramps: ['fairy_pink', 'fairy_lilac', 'fairy_peach'], tone: 0.7 }) },
      { id: 'clover', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(284, { w: W, h: 22, ramp: 'fairy_mint', tone: 1.1, flowers: 22, flowerRamps: ['fairy_pink', 'fairy_lilac', 'cream', 'fairy_glow'] }) },
    ],
    fog: [{ between: ['far_trees', 'far_flowers'], y: 262, h: 26, colour: '#fff4fc', alpha: 0.4 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.3, y: 360, w: W, shapes: frame(285, { w: W, ramp: 'fairy_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(286, { w: W, n: 18, y0: 220, y1: 340, c: '#fff0f8', r: 9 }),
  }),
  () => bgSet({
    id: 'moonlit_hollow', name: 'Moonlit hollow', theme: THEME, tags: ['hollow', 'moon', 'glow'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 190, w: W, haze: 0.15, shapes: clouds(291, { w: W, n: 3, y: -110, alpha: 0.75 }) },
      { id: 'far_hills', depth: 0.24, scroll: 0.3, y: 260, w: W, haze: 0.36, shapes: hills(292, { w: W, base: 30, amp: 18, ramp: 'fairy_lilac', tone: 1.3, K: 3, trees: 10, treeRamp: 'fairy_pink', treeTone: 1 }) },
      { id: 'mid_glade', depth: 0.5, scroll: 0.5, y: 300, w: W, haze: 0.12, shapes: grove(293, { w: W, n: 4, h: 80, ramp: 'fairy_mint', ramp2: 'fairy_lilac', trunkRamp: 'fairy_wood', groundRamp: 'fairy_mint', tone: 0.95, kind: 'blossom', ground: 10 }) },
      { id: 'near_flowers', depth: 0.7, scroll: 0.7, y: 340, w: W, haze: 0.03, shapes: giantFlowers(297, { w: W, n: 4, h: 110, ramps: ['fairy_lilac', 'fairy_dew', 'fairy_pink'], tone: 0.7 }) },
      { id: 'clover', depth: 0.88, scroll: 0.88, y: 360, w: W, haze: 0, shapes: meadowBand(294, { w: W, h: 24, ramp: 'fairy_mint', tone: 1.1, flowers: 20, flowerRamps: ['fairy_dew', 'fairy_lilac', 'cream'] }) },
    ],
    fog: [{ between: ['far_hills', 'mid_glade'], y: 268, h: 18, colour: '#f8f0ff', alpha: 0.22 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(295, { w: W, ramp: 'fairy_shade', kind: 'grass', hang: false }) }],
    glows: glowPoints(296, { w: W, n: 20, y0: 220, y1: 340, c: '#f0e0ff', r: 10 }),
  }),
  () => bgSet({
    id: 'flower_giants', name: 'Giant-flower hills', theme: THEME, tags: ['hills', 'giant flowers', 'open'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.08, shapes: clouds(301, { w: W, n: 4, y: -120 }) },
      { id: 'far_hills', depth: 0.25, scroll: 0.3, y: 262, w: W, haze: 0.3, shapes: hills(302, { w: W, base: 26, amp: 16, ramp: 'fairy_mint', tone: 1.3, K: 3, trees: 8, treeRamp: 'fairy_lilac', treeTone: 0.9, patches: ['fairy_pink', 'fairy_glow'] }) },
      { id: 'flowers', depth: 0.55, scroll: 0.55, y: 320, w: W, haze: 0.08, shapes: giantFlowers(303, { w: W, n: 5, h: 120, ramps: ['fairy_pink', 'fairy_glow', 'fairy_lilac', 'fairy_dew'], tone: 0.75 }) },
      { id: 'clover', depth: 0.88, scroll: 0.88, y: 360, w: W, haze: 0, shapes: meadowBand(304, { w: W, h: 22, ramp: 'fairy_mint', tone: 1.1, flowers: 24, flowerRamps: ['fairy_pink', 'fairy_glow', 'cream'] }) },
    ],
    fog: [{ between: ['far_hills', 'flowers'], y: 272, h: 22, colour: '#fff8fc', alpha: 0.32 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.25, y: 360, w: W, shapes: frame(305, { w: W, ramp: 'fairy_shade', kind: 'leaves', hang: false }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('fairy_sparkle_air', 'Sparkling air', { ...T, dur: 5, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['sparkle', 'magic'], layers: [
    ...loopDrift('sparkles', { name: 'Sparkles', color: '#fff0f8', core: '#ffffff', n: 5, s: 6.4, spread: 90, rise: 14, dur: 5, y: -40, seed: 3, a0: 1, a1: 0.4 }),
    ...loopDrift('motes', { name: 'Soft lights', color: '#f8d8f0', core: '#ffffff', n: 4, s: 8, spread: 90, rise: 18, sway: 8, swayHz: 0.4, dur: 5, y: -30, seed: 5, a0: 0.85, a1: 0.5 }),
  ] }),
  fx('fairy_dew_glints', 'Dew glints', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'water', size: 'big', tags: ['dew', 'morning'], layers: [
    ...loopDrift('sparkles', { name: 'Glints', color: '#d8f0ff', core: '#ffffff', n: 4, s: 6, spread: 100, rise: 2, dur: 4, y: -6, seed: 7, squash: 0.3, a0: 1, a1: 0.3 }),
  ] }),
  fx('fairy_petal_flurry', 'Petal flurry', { ...T, dur: 5, loop: true, cat: 'weather', element: 'nature', size: 'big', tags: ['petals'], layers: [
    ...loopDrift('petals', { name: 'Pink petals', color: '#f6c8f0', core: '#fff4fc', n: 7, s: 5.6, spread: 130, fall: 50, sway: 18, swayHz: 0.6, dur: 5, y: -100, seed: 9, spin: 1.8 }),
    ...loopDrift('petals', { name: 'Mint petals', color: '#c8f0d8', core: '#f4fff8', n: 4, s: 5, spread: 120, fall: 44, sway: 14, swayHz: 0.7, dur: 5, y: -96, seed: 11, spin: 2 }),
  ] }),
  fx('fairy_pixie_dust', 'Pixie dust trail', { ...T, dur: 1.2, cat: 'magic', element: 'stars', size: 'hit', tags: ['magic', 'trail'], layers: [
    glow({ name: 'Glow', t0: 0, t1: 0.6, y: -20, s0: 6, s1: 20, a0: 0.9, a1: 0, color: '#ffd8f4', core: '#ffffff' }),
    drift('sparkles', { name: 'Dust', color: '#fff0c0', core: '#ffffff', n: 12, s: 3, spread: 30, fall: 24, sway: 6, dur: 1.2, y: -20, seed: 21, stagger: 0.4, a0: 1, a1: 0.2 }),
    star({ t0: 0, t1: 0.3, y: -20, n: 4, s0: 4, s1: 16, a0: 1, a1: 0, color: '#ffe8f8', r0: 0, r1: 45 }),
  ] }),
  fx('fairy_wish', 'Wish granted', { ...T, dur: 1.5, cat: 'buff', element: 'stars', size: 'big', tags: ['buff', 'wish'], layers: [
    glow({ name: 'Column', t0: 0, t1: 1.3, y: -26, squash: 2.4, s0: 8, s1: 14, a0: 0.5, a1: 0, color: '#f8d8ff', core: '#ffffff' }),
    ring({ t0: 0, t1: 0.9, y: 0, squash: 0.35, s0: 6, s1: 36, a0: 0.9, a1: 0, thick: 5, color: '#f6c8f0', core: '#ffffff' }),
    drift('sparkles', { name: 'Rising sparkles', color: '#fff0f8', core: '#ffffff', n: 12, s: 3.6, spread: 22, rise: 56, sway: 4, dur: 1.5, y: -4, seed: 31, stagger: 0.35, a0: 1, a1: 0.3 }),
    bloomL({ t0: 0.2, t1: 0.9, y: -30, n: 5, s0: 4, s1: 18, a0: 1, a1: 0, open: 0.6, color: '#fff0c0', r0: 0, r1: 70 }),
  ] }),
  fx('fairy_dew_pickup', 'Dewdrop find', { ...T, dur: 0.9, cat: 'pickup', element: 'water', size: 'tap', tags: ['gather', 'dew'], layers: [
    glow({ name: 'Dew glow', t0: 0, t1: 0.5, y: -10, s0: 5, s1: 18, a0: 0.9, a1: 0, color: '#c8ecff', core: '#ffffff' }),
    star({ t0: 0.02, t1: 0.3, y: -12, n: 4, s0: 4, s1: 15, a0: 1, a1: 0, color: '#e8f8ff', r0: 0, r1: 30 }),
    sparkles({ t0: 0.08, t1: 0.9, y: -12, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 20, rise: 16, color: '#d8f0ff', core: '#ffffff', seed: 41 }),
  ] }),
];
