// The swamp and bog's generators (docs/library.md): misty, mossy, frog song. Its palette (the Colours tool's way from
// its key colours: bog green, moss lime, dusky purple, and its murky water, mud, weathered wood, warm stone, reed
// gold, iris violet, marsh-marigold yellow, lotus pink), its prop families (the pack's kit in bog colours, and its
// own: swamp cypresses with their knees and soft hanging moss, a mangrove on arching roots, a boardwalk, a little
// dock, a moored rowboat, a duckweed patch, pitcher plants, a stump standing in water, rushes), the saved picks,
// its backgrounds (a misty bayou, a cypress bog, a lily marsh) and its effects (mist, bubbles, ripples, wisps).
// Seeded, never Math.random.
import { paletteOf, start, finish, seeded, crown, trunk, bareLimbs, weeping, flowers, grass, rock, log, mushrooms, lilies, reeds, fern, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, rosette, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { fence, sign, bench, bridge, crookLantern, statue } from '../meadow/kitmade.js';
import { hills, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const TAU = PI * 2;
const sd = (r) => r.int(1, 99);
export const THEME = 'swamp';
export const PALETTE = paletteOf('swamp', {
  moss: '#6a8a5a',
  lime: '#a8b870',
  dusk: '#7a6a9a',
  water: [178, 0.34, 0.44],
  mud: [22, 0.36, 0.38],
  wood: [18, 0.32, 0.54],
  stone: [150, 0.08, 0.56],
  reed: [46, 0.56, 0.6],
  iris: [252, 0.5, 0.6],
  yellow: [56, 0.7, 0.46],
  pink: [340, 0.5, 0.7],
  snow: [230, 0.22, 0.68],
  shade: [222, 0.26, 0.4],
});
export const PAL = {
  leaf: 'swamp_moss', fresh: 'swamp_lime', deep: 'swamp_moss', grass: 'swamp_lime', pine: 'swamp_moss', fern: 'swamp_lime', fern2: 'swamp_moss', willow: 'swamp_lime',
  autumn: 'swamp_reed', autumn2: 'swamp_mud', wood: 'swamp_mud', cut: 'swamp_wood', stone: 'swamp_stone', moss: 'swamp_lime',
  bloom: 'swamp_iris', bloom2: 'swamp_pink', fruit: 'swamp_yellow', berry: 'swamp_pink', snow: 'swamp_snow', hay: 'swamp_reed', dry: 'swamp_reed',
  roof: 'swamp_moss', cloth: 'swamp_dusk', cloth2: 'cream', water: 'swamp_water', paint: 'swamp_wood', metal: 'iron', glass: 'butter',
  cap: 'swamp_dusk', stem: 'cream', centre: 'swamp_yellow', lily: 'swamp_moss', reed: 'swamp_lime', cattail: 'swamp_mud', rope: 'swamp_reed', holly: 'swamp_moss',
  frost: 'sage', twig: 'swamp_mud', tassel: 'swamp_dusk', paper: 'swamp_yellow', hang: 'swamp_lime',
};
const P = PAL;
const WISP = '#c8f0d8';

// ---------- the swamp's own families ----------
// Soft hanging moss: a string of soft clumps hanging from a point (grey-green, swaying).
function mossDrape(add, r, x, y, L, ramp, tone = 1) {
  const sp = spine(x, y, L, 90 + r.range(-6, 6), r.range(-14, 14), 6);
  return add({ name: 'Hanging moss', type: 'path', pts: unionPts(sp.map(([px, py], i) => ({ x: px + (i % 2 ? 1.2 : -1.2), y: py, r: lerp(3.4, 1.4, i / 6) })), 34), ramp, tone, shade: 0.5, rim: 0.35, texture: 'leaves', seed: sd(r), cast: 0.3 });
}
// A swamp cypress standing in the water: a flared trunk, knobbly knees poking up round it, a flat-topped crown,
// soft moss hanging from its limbs; russet in autumn, bare and frosted in winter.
function cypress(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Swamp cypress', { cat: 'Trees', main: pal.leaf, accent: pal.wood });
  data.rests = 'water';
  add({ name: 'Water ring', type: 'path', pts: oval(0, 0.6, 30, 4, 22), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.2, shade: 0.35, rim: 0.4, gloss: 0.35, alpha: 0.9 });
  const H = r.range(96, 108);
  const tk = add({ name: 'Flared trunk', type: 'path', pts: [[-15, 0.4], [-8, -6], [-5, -22], [-4, -H * 0.62], [4, -H * 0.62], [5, -22], [8, -6], [16, 0.4]], sharp: [0, 7], ramp: pal.wood, tone: 1.05, shade: 0.65, rim: 0.45, texture: 'grain', seed: sd(r) });
  add({ name: 'Bark line', type: 'line', pts: [[-2, -8], [-1.6, -30], [-1, -H * 0.55]], ramp: pal.wood, tone: 2.9, w: 1, taper: true, clip: tk.id });
  for (const [x, h] of [[-22, 7], [19, 9], [26, 5]]) add({ name: 'Cypress knee', type: 'path', pts: [[x - 2.6, 0.6], [x - 1.6, -h * 0.7], [x, -h], [x + 1.6, -h * 0.7], [x + 2.6, 0.6]], ramp: pal.wood, tone: 0.9, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.3 });
  const cy = -H + 20;
  const winter = season === 'winter';
  if (winter) {
    bareLimbs(add, r, { x: 0, y: -H * 0.6, w: 8, span: 60, h: 40, ramp: pal.wood, snow: pal.snow, n: 3 });
    add({ name: 'Ice', type: 'path', pts: oval(0, 0.4, 26, 3.4, 20), ramp: pal.snow, tone: 0.2, shade: 0.3, rim: 0.6, gloss: 0.6, alpha: 0.7 });
    return finish(data, { season });
  }
  const leafR = season === 'autumn' ? pal.autumn : pal.leaf;
  for (const [ang, len] of [[-150, 22], [-30, 22]]) add({ name: 'Limb', type: 'path', pts: ribbonOf(spine(0, -H * 0.58, len, ang, ang < -90 ? 20 : -20, 4), 4, 1.6), ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4 });
  // (a flat, layered crown: wide and low)
  crown(add, r, { cx: 0, cy, rx: 34, ry: 17, ramp: leafR, ramp2: season === 'autumn' ? pal.autumn2 : pal.fresh, tone: 1.05, tips: 2 });
  for (const [x, L] of [[-26, 22], [-12, 16], [14, 20], [28, 14]]) mossDrape(add, r, x, cy + 12, L, pal.hang, season === 'autumn' ? 1.3 : 1.05);
  data.contact = { w: 40, a: 0.16 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, -H * 0.6], amp: 1, period: 4.2 } });
}
// A mangrove on its arching stilt roots, a round crown, a little water under it.
function mangrove(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Mangrove', { cat: 'Trees', main: pal.leaf, accent: pal.wood });
  data.rests = 'water';
  add({ name: 'Water ring', type: 'path', pts: oval(0, 0.6, 32, 4, 22), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.2, shade: 0.35, rim: 0.4, gloss: 0.35, alpha: 0.9 });
  const base = -22;
  for (const [x1, h] of [[-24, 10], [-14, 4], [12, 6], [24, 12], [2, 2]]) add({ name: 'Stilt root', type: 'path', pts: ribbonOf([[0, base], [x1 * 0.5, base + h * 0.2 - 8], [x1, 0.4]], 2.6, 2), ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  trunk(add, r, { x: 0, top: -64, w: 6, ramp: pal.wood, forks: 2, roots: false, bark: 1 });
  const winter = season === 'winter';
  if (winter) {
    bareLimbs(add, r, { x: 0, y: -62, w: 6, span: 50, h: 30, ramp: pal.wood, snow: pal.snow, n: 3 });
  } else {
    crown(add, r, { cx: 0, cy: -78, rx: 28, ry: 18, ramp: season === 'autumn' ? pal.autumn : pal.deep, ramp2: pal.fresh, tone: 1.05, tips: 2 });
    mossDrape(add, r, -18, -68, 14, pal.hang, 1.05);
  }
  data.contact = { w: 44, a: 0.16 };
  return finish(data, { season, moves: { kind: 'sway', pivot: [0, -40], amp: 0.8, period: 4 } });
}
// A boardwalk over the bog: planks on stilts dipping into the water, a rope rail on short posts, moss on the boards.
function boardwalk(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Boardwalk', { cat: 'Bridges', main: pal.cut, accent: pal.rope });
  const W = 80;
  add({ name: 'Water', type: 'path', pts: [[-W / 2 - 4, 2], [-W / 2 - 2, -2], [W / 2 + 2, -2], [W / 2 + 4, 2]], ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.2, shade: 0.3, rim: 0.4, gloss: 0.4, alpha: 0.85 });
  for (const x of [-W / 2 + 6, -W / 6, W / 6, W / 2 - 6]) add({ name: 'Stilt', type: 'path', pts: rrect(x - 2, -10, x + 2, 2, 0.8), soft: false, ramp: pal.wood, tone: 1.3, shade: 0.5, rim: 0.3, texture: 'grain', seed: sd(r) });
  const deck = add({ name: 'Deck', type: 'path', pts: rrect(-W / 2, -13, W / 2, -9, 1), soft: false, ramp: pal.cut, tone: 0.85, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.35 });
  for (let k = 1; k < 10; k++) add({ name: 'Plank gap', type: 'line', pts: [[-W / 2 + k * 8, -13], [-W / 2 + k * 8, -9]], ramp: pal.cut, tone: 2.8, w: 0.7, clip: deck.id });
  for (const x of [-W / 2 + 2, 0, W / 2 - 2]) add({ name: 'Rail post', type: 'path', pts: rrect(x - 1.4, -26, x + 1.4, -12, 0.6), soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4 });
  add({ name: 'Rope rail', type: 'line', pts: [[-W / 2 + 2, -24], [-W / 4, -21], [0, -24], [W / 4, -21], [W / 2 - 2, -24]], ramp: pal.rope, tone: 1.4, w: 1.1 });
  if (season === 'winter') snowOn(add, r, [[-W / 2, -13], [0, -13.6], [W / 2, -13]], { th: 2.4, ramp: pal.snow, drips: 3 });
  else {
    add({ name: 'Moss on the boards', type: 'path', pts: [[-W / 2 + 4, -12.8], [-W / 2 + 12, -14.6], [-W / 2 + 20, -13.4], [-W / 2 + 14, -11.6]], ramp: pal.moss, tone: 0.8, shade: 0.4, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    for (const x of [-W / 2 - 2, W / 2 + 2]) add({ name: 'Rushes', type: 'path', pts: ribbonOf(spine(x, 1, 16, -90 + (x < 0 ? -10 : 10), 0, 3), 2.4, 0.4), sharp: [3], ramp: pal.reed, tone: 1, shade: 0.5, rim: 0.4 });
  }
  data.contact = { w: W, a: 0.1 };
  return finish(data, { season, tags: ['walk on', 'path'] });
}
// A little dock: a short pier on posts, a mooring post with its rope coil, a lantern hook, a bucket.
function dock(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Little dock', { cat: 'Docks', main: pal.cut, accent: pal.rope });
  add({ name: 'Water', type: 'path', pts: oval(10, 1, 38, 3.6, 20), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.2, shade: 0.3, rim: 0.4, gloss: 0.4, alpha: 0.85 });
  for (const x of [-18, 2, 22]) add({ name: 'Post', type: 'path', pts: rrect(x - 2.4, -14, x + 2.4, 3, 1), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.35, texture: 'grain', seed: sd(r) });
  const deck = add({ name: 'Pier', type: 'path', pts: rrect(-24, -14, 30, -10, 1), soft: false, ramp: pal.cut, tone: 0.85, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.35 });
  for (let k = 1; k < 7; k++) add({ name: 'Plank gap', type: 'line', pts: [[-24 + k * 7.7, -14], [-24 + k * 7.7, -10]], ramp: pal.cut, tone: 2.8, w: 0.7, clip: deck.id });
  add({ name: 'Mooring post', type: 'path', pts: [[26, -14], [25.6, -24], [27, -26], [29, -24], [28.6, -14]], ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.45, texture: 'grain', seed: sd(r) });
  add({ name: 'Rope coil', type: 'path', pts: lumpPts(r, 27.4, -18, 3.6, 2, 0.05, 12), ramp: pal.rope, tone: 0.8, shade: 0.4, rim: 0.4, texture: 'weave', seed: sd(r), cast: 0.3 });
  add({ name: 'Bucket', type: 'path', pts: [[-16, -14], [-17, -20.4], [-9.6, -20.4], [-10.6, -14]], sharp: [0, 1, 2, 3], ramp: pal.wood, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.35 });
  add({ name: 'Bucket hoop', type: 'line', pts: [[-16.6, -17], [-10, -17]], ramp: 'iron', tone: 1.2, w: 1 });
  if (season === 'winter') snowOn(add, r, [[-24, -14], [3, -14.6], [30, -14]], { th: 2.4, ramp: pal.snow, drips: 2 });
  else add({ name: 'Lily pad', type: 'path', pts: oval(-30, 1, 5, 1.6, 12), ramp: pal.lily, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
  data.contact = { w: 60, a: 0.12 };
  return finish(data, { season, tags: ['water', 'fishing', 'walk on'] });
}
// A rowboat moored at rest: its hull and inner shade, two seats, an oar, a little lantern at its bow.
function rowboat(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Rowboat', { cat: 'Boats', main: pal.boat ?? pal.cut, accent: pal.wood });
  data.rests = 'water';
  add({ name: 'Water', type: 'path', pts: oval(0, 1, 34, 3.4, 20), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.2, shade: 0.3, rim: 0.4, gloss: 0.4, alpha: 0.85 });
  const hull = add({ name: 'Hull', type: 'path', pts: [[-28, -10], [-22, 0], [20, 0], [30, -11], [16, -9], [-14, -9]], sharp: [0, 3], ramp: pal.boat ?? pal.cut, tone: 0.85, shade: 0.6, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.3 });
  add({ name: 'Stripe', type: 'path', pts: [[-28, -9], [30, -10], [30, -7.6], [-28, -6.8]], ramp: pal.stripe ?? 'cream', tone: 0.5, shade: 0.3, outline: false, clip: hull.id });
  add({ name: 'Inside', type: 'path', pts: [[-24, -10], [-14, -12], [16, -12], [26, -11], [16, -9.4], [-14, -9.4]], ramp: pal.wood, tone: 2, shade: 0.3, outline: false });
  for (const x of [-8, 10]) add({ name: 'Seat', type: 'path', pts: rrect(x - 4, -13.6, x + 4, -11.4, 0.6), soft: false, ramp: pal.cut, tone: 0.7, shade: 0.4, rim: 0.45, cast: 0.3 });
  add({ name: 'Oar', type: 'path', pts: [[-2, -15], [24, -24], [25, -22.4], [-1, -13.6]], soft: false, ramp: pal.cut, tone: 0.6, shade: 0.4, rim: 0.45, cast: 0.35 });
  add({ name: 'Oar blade', type: 'path', pts: lumpPts(r, 26, -23.4, 3.6, 2, 0.05, 10), ramp: pal.cut, tone: 0.6, shade: 0.4, rim: 0.45 });
  add({ name: 'Bow lantern', type: 'path', pts: rrect(24.6, -18, 28.4, -13, 1), soft: false, ramp: pal.glass, tone: 0.4, shade: 0.4, rim: 0.4, gloss: 0.6, cast: 0.3 });
  add({ name: 'Mooring post', type: 'path', pts: rrect(-38, -16, -34.6, 2, 1), soft: false, ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Mooring rope', type: 'line', pts: [[-34.6, -12], [-31, -9], [-27, -10]], ramp: pal.rope, tone: 1.4, w: 1 });
  add({ name: 'Rowlock', type: 'path', pts: rrect(-1.4, -14.6, 1.4, -12.4, 0.5), soft: false, ramp: 'iron', tone: 1, shade: 0.3, rim: 0.3 });
  if (season === 'winter') snowOn(add, r, [[-26, -10.6], [0, -12.6], [28, -11.4]], { th: 2.2, ramp: pal.snow, drips: 1 });
  data.contact = { w: 60, a: 0.12 };
  return finish(data, { season, moves: { kind: 'bob', amp: 1, period: 3.6 }, tags: ['boat', 'ride'] });
}
// A patch of duckweed on still water, a lily pad or two, a ripple ring.
function duckweed(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Duckweed patch', { cat: 'Water plants', main: pal.fresh, accent: pal.water });
  data.rests = 'water';
  add({ name: 'Water', type: 'path', pts: lumpPts(r, 0, 0.6, 32, 5, 0.06, 20), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.1, shade: 0.35, rim: 0.4, gloss: 0.4 });
  add({ name: 'Duckweed', type: 'path', pts: lumpPts(r, -4, 0.4, 20, 3, 0.2, 18), ramp: season === 'autumn' ? pal.autumn : pal.fresh, tone: 0.9, shade: 0.4, rim: 0.4, texture: 'leaves', seed: sd(r), clip: 's1' });
  for (const [x, w] of [[14, 6], [-20, 4.6]]) add({ name: 'Lily pad', type: 'path', pts: oval(x, 0, w, w * 0.3, 14), ramp: pal.lily, tone: 0.85, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.25 });
  for (const [x, w] of [[4, 3.4], [24, 3]]) add({ name: 'Small pad', type: 'path', pts: oval(x, 1.6, w, w * 0.3, 12), ramp: pal.lily, tone: 1, shade: 0.45, rim: 0.4, gloss: 0.3 });
  for (const x of [-34, -30]) add({ name: 'Rush', type: 'path', pts: ribbonOf(spine(x, 1, 18, -86 + (x + 32) * 3, 8, 4), 2.4, 0.4), sharp: [4], ramp: season === 'winter' ? pal.dry : pal.reed, tone: 1, shade: 0.5, rim: 0.4 });
  add({ name: 'Ripple', type: 'line', pts: loop(16, 1.6, 10, 1.8, 16), ramp: pal.water, tone: 0.3, w: 0.7 });
  add({ name: 'Ripple', type: 'line', pts: loop(16, 1.6, 15, 2.6, 18, 0.05, 0.45), ramp: pal.water, tone: 0.5, w: 0.6 });
  if (season !== 'winter') bloom(add, r, 14, -1.6, 2.6, 'wild', pal.fruit, { tone: 0.5, sq: 0.6, centre: pal.centre });
  data.contact = { w: 60, a: 0.08 };
  return finish(data, { season, moves: { kind: 'water', ripple: true }, tags: ['pond'] });
}
// Pitcher plants: tall jug-shaped leaves with frilled lips and lids, striped, in a mossy clump.
function pitchers(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Pitcher plants', { cat: 'Plants', main: pal.pitcher ?? pal.fresh, accent: pal.bloom2 });
  add({ name: 'Moss mound', type: 'path', pts: lumpPts(r, 0, -2, 18, 3.6, 0.1, 14, 0.4), ramp: pal.moss, tone: 1, shade: 0.45, rim: 0.4, texture: 'leaves', seed: sd(r) });
  for (const [x, h, w] of [[-9, 20, 5], [1, 27, 6], [10, 17, 4.6]]) {
    const jug = add({ name: 'Pitcher', type: 'path', pts: [[x - w * 0.5, -2], [x - w * 0.62, -h * 0.4], [x - w * 0.45, -h * 0.85], [x - w * 0.55, -h], [x + w * 0.55, -h], [x + w * 0.45, -h * 0.85], [x + w * 0.62, -h * 0.4], [x + w * 0.5, -2]], sharp: [0, 7], ramp: pal.pitcher ?? pal.fresh, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.3, texture: 'stripes', seed: sd(r) });
    add({ name: 'Veins', type: 'line', pts: [[x - w * 0.2, -h * 0.9], [x - w * 0.24, -h * 0.5], [x - w * 0.2, -4]], ramp: pal.bloom2, tone: 1.2, w: 0.8, clip: jug.id });
    add({ name: 'Frilled lip', type: 'ellipse', e: { cx: x, cy: -h, rx: w * 0.62, ry: 1.4 }, ramp: pal.bloom2, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Lid', type: 'path', pts: [[x - w * 0.1, -h - 0.6], [x + w * 0.5, -h - 5], [x + w * 0.9, -h - 2.4]], ramp: pal.pitcher ?? pal.fresh, tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  }
  if (season === 'winter') snowMound(add, r, 0, 38, pal.snow, 2.2);
  data.contact = { w: 36, a: 0.22 };
  return finish(data, { season });
}
// A stump standing in the water, moss on its cut top, a little frog-friendly lily pad beside it.
function waterStump(seed, { pal, season = 'all', name } = {}) {
  const d = log(seed, { kind: 'stump', pal, season, name: name ?? 'Stump in the water', shrooms: season !== 'winter' });
  const { data, add, r } = start(seed + 300, d.name, { cat: 'Logs', main: pal.wood, accent: pal.moss });
  data.rests = 'water';
  add({ name: 'Water', type: 'path', pts: oval(0, 0.8, 30, 3.6, 20), ramp: season === 'winter' ? pal.snow : pal.water, tone: season === 'winter' ? 0.4 : 1.2, shade: 0.3, rim: 0.4, gloss: 0.4, alpha: 0.9 });
  for (const s of d.shapes) add({ ...s, id: undefined });
  data.shapes.forEach((s, i) => (s.id = `s${i + 1}`));
  for (const s of data.shapes) if (s.clip) s.clip = `s${Number(s.clip.slice(1)) + 1}`;
  add({ name: 'Ripple', type: 'line', pts: loop(0, 1.4, 26, 3, 20, 0.05, 0.45), ramp: pal.water, tone: 0.3, w: 0.7 });
  if (season !== 'winter') add({ name: 'Lily pad', type: 'path', pts: oval(22, 0.6, 5, 1.6, 12), ramp: pal.lily, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
  data.contact = { w: 40, a: 0.12 };
  return finish(data, { season, tags: ['sit', 'stand on'] });
}
// Rushes: tall slim blades (no heads) in a clump, a few bent over.
function rushes(seed, { pal, season = 'all', name } = {}) {
  return reeds(seed, { pal: { ...pal, reed: season === 'winter' ? pal.dry : pal.reed }, name: name ?? 'Rushes', season, heads: false });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('cypress', 'Swamp cypress', 'trees', (s, o = {}) => cypress(s, { pal: P, name: 'Swamp cypress', ...o })),
  fam('mangrove', 'Mangrove', 'trees', (s, o = {}) => mangrove(s, { pal: P, name: 'Mangrove', ...o })),
  fam('willow', 'Bog willow', 'trees', (s, o = {}) => weeping(s, { pal: { ...P, willow: 'swamp_lime', autumn: 'swamp_reed' }, name: 'Bog willow', ...o })),
  fam('cattails', 'Cattails', 'water plants', (s, o = {}) => reeds(s, { pal: P, name: 'Cattails', ...o })),
  fam('rushes', 'Rushes', 'water plants', (s, o = {}) => rushes(s, { pal: P, name: 'Rushes', ...o })),
  fam('lilies', 'Lotus and pads', 'water plants', (s, o = {}) => lilies(s, { pal: { ...P, bloom: 'swamp_pink' }, name: 'Lotus and pads', ...o })),
  fam('duckweed', 'Duckweed patch', 'water plants', (s, o = {}) => duckweed(s, { pal: P, name: 'Duckweed patch', ...o })),
  fam('pitchers', 'Pitcher plants', 'plants', (s, o = {}) => pitchers(s, { pal: { ...P, pitcher: 'swamp_lime' }, name: 'Pitcher plants', ...o })),
  fam('fern', 'Bog fern', 'ferns', (s, o = {}) => fern(s, { pal: P, name: 'Bog fern', ...o })),
  fam('irises', 'Swamp irises', 'flowers', (s, o = {}) => flowers(s, { kind: 'tulip', pal: P, petal: 'swamp_iris', name: 'Swamp irises', ...o })),
  fam('marigolds', 'Marsh marigolds', 'flowers', (s, o = {}) => flowers(s, { kind: 'cosmos', pal: P, petal: 'swamp_yellow', name: 'Marsh marigolds', n: 4, ...o })),
  fam('grass', 'Bog grass', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'seeds', name: 'Bog grass', ...o })),
  fam('bogcaps', 'Bog caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, glowCap: 'swamp_lime', glowColour: WISP }, glow: true, style: 'cone', name: 'Bog glow caps', ...o })),
  fam('stone', 'Mossy stone', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: P, name: 'Mossy stone', ...o })),
  fam('log', 'Sunken log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: P, name: 'Mossy log', ...o })),
  fam('waterstump', 'Stump in the water', 'logs', (s, o = {}) => waterStump(s, { pal: P, name: 'Stump in the water', ...o })),
  fam('boardwalk', 'Boardwalk', 'bridges', (s, o = {}) => boardwalk(s, { pal: P, name: 'Boardwalk', ...o })),
  fam('dock', 'Little dock', 'docks', (s, o = {}) => dock(s, { pal: P, name: 'Little dock', ...o })),
  fam('rowboat', 'Rowboat', 'boats', (s, o = {}) => rowboat(s, { pal: { ...P, boat: 'swamp_dusk', stripe: 'cream' }, name: 'Rowboat', ...o })),
  fam('wisp', 'Wisp lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: { ...P, paper: 'swamp_lime', tassel: 'swamp_dusk' }, name: 'Wisp lantern', light: WISP, ...o })),
  fam('fence', 'Crooked fence', 'fences', (s, o = {}) => fence(s, { pal: P, style: 'wattle', name: 'Crooked wattle fence', ...o })),
  fam('signpost', 'Bog signpost', 'signs', (s, o = {}) => sign(s, { pal: { ...P, wood: 'swamp_wood', bloom: 'swamp_iris' }, style: 'arrows', name: 'Bog signpost', ...o })),
  fam('bench', 'Log bench', 'benches', (s, o = {}) => bench(s, { pal: P, style: 'log', name: 'Mossy log bench', ...o })),
  fam('bridge', 'Plank bridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'swamp_wood', wood: 'swamp_mud' }, name: 'Mossy plank bridge', ...o })),
  fam('frog', 'Stone frog', 'statues', (s, o = {}) => statue(s, { pal: { ...P, bloom: 'swamp_yellow' }, animal: 'frog', name: 'Mossy stone frog', ...o })),
];

export const SAVED = [
  ['cypress', 2, ['all', 'autumn', 'winter'], ['shade', 'water', 'landmark']],
  ['cypress', 5, ['all', 'autumn'], ['shade', 'water']],
  ['mangrove', 1, ['all', 'autumn', 'winter'], ['water']],
  ['willow', 3, ['all', 'spring', 'autumn', 'winter'], ['shade']],
  ['cattails', 1, ['all', 'autumn', 'winter'], ['bend']],
  ['rushes', 2, ['all', 'winter'], ['bend']],
  ['lilies', 1, ['all', 'autumn', 'winter'], ['pond']],
  ['duckweed', 1, ['all', 'autumn', 'winter'], ['pond']],
  ['pitchers', 2, ['all', 'winter'], ['bog']],
  ['fern', 1, ['all', 'spring', 'autumn', 'winter'], ['bend']],
  ['irises', 2, ['all'], ['water edge']],
  ['marigolds', 3, ['all'], ['water edge']],
  ['grass', 2, ['all', 'autumn', 'winter'], ['bend']],
  ['bogcaps', 1, ['all'], ['glow'], true],
  ['stone', 2, ['all', 'winter'], ['sit']],
  ['log', 3, ['all', 'winter'], ['sit']],
  ['waterstump', 1, ['all', 'winter'], ['stand on']],
  ['boardwalk', 1, ['all', 'winter'], ['walk on']],
  ['dock', 1, ['all', 'winter'], ['fishing']],
  ['rowboat', 1, ['all', 'winter'], ['ride']],
  ['wisp', 1, ['all'], ['light'], true],
  ['fence', 2, ['all', 'winter'], ['fence']],
  ['signpost', 1, ['all'], ['read']],
  ['bench', 1, ['all'], ['sit']],
  ['bridge', 1, ['all', 'winter'], ['stream']],
  ['frog', 1, ['all', 'winter'], ['frog song']],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#7a7aa8', '#c8a8b8', '#ecd8c0'],
  day: ['#8ab0c0', '#bcd4cc', '#e8ecd8'],
  golden: ['#8a98b8', '#d8c0a0', '#f0e0b8'],
  dusk: ['#4e4a80', '#a07898', '#d8a890'],
  night: ['#161e3e', '#283460', '#4a5684'],
}, { stars: 40 });
const LIGHTS = {
  dawn: { tint: '#b8b0c8', a: 0.24, glow: '#f0d0c0', ga: 0.18 },
  day: { tint: '#e0ecdc', a: 0.14, glow: '#f4f4dc', ga: 0.08 },
  golden: { tint: '#e0c8a0', a: 0.22, glow: '#ffe0a8', ga: 0.22 },
  dusk: { tint: '#8a7ab0', a: 0.42, glow: '#e0a0a8', ga: 0.16 },
  night: { tint: '#2e3a74', a: 0.62, glow: '#90e0c8', ga: 0.1 },
};
const SEASONS = {
  spring: { swap: { swamp_moss: 'swamp_lime' } },
  autumn: { swap: { swamp_moss: 'swamp_reed', swamp_lime: 'swamp_reed' } },
  winter: { swap: { swamp_moss: 'swamp_snow', swamp_lime: 'swamp_snow', swamp_water: 'swamp_snow', swamp_reed: 'swamp_snow' } },
};
const W = 640;
// (a band of still water with soft light lines, for a layer)
const waterBand = (y0 = -8, glints = 3) => [
  { id: 'w1', name: 'Still water', type: 'path', pts: [[0, 60], [0, y0], [220, y0 - 2], [440, y0 + 1], [640, y0], [640, 60]], soft: false, ramp: 'swamp_water', tone: 1.1, shade: 0.4, rim: 0.45, gloss: 0.35 },
  ...Array.from({ length: glints }, (_, k) => ({ id: `w${k + 2}`, name: 'Glint', type: 'line', pts: [[40 + k * 210, y0 + 6], [110 + k * 210, y0 + 5], [170 + k * 210, y0 + 6]], ramp: 'swamp_water', tone: 0.2, w: 1.2, clip: 'w1' })),
];
// (cypress silhouettes standing in water, moss hanging)
function cypressRow(seed, { w = 640, n = 5, h = 110, ramp, trunk = 'swamp_mud', moss = 'swamp_lime', tone = 1.2, alpha }) {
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
    for (const x of [x0, ...(x0 - 50 < 0 ? [x0 + w] : []), ...(x0 + 50 > w ? [x0 - w] : [])]) {
      add({ name: 'Cypress trunk', type: 'path', pts: [[x - 12, 6], [x - 5, -8], [x - 3, -H * 0.7], [x + 3, -H * 0.7], [x + 5, -8], [x + 12, 6]], sharp: [0, 5], ramp: trunk, tone: tone + 0.2, shade: 0.45, rim: 0.3, alpha });
      const cs = Array.from({ length: 6 }, (_, i) => ({ x: x + (i - 2.5) * H * 0.1, y: -H * 0.82 + r.range(-4, 4), r: H * r.range(0.1, 0.14) }));
      add({ name: 'Flat crown', type: 'path', pts: unionPts(cs, 30), ramp, tone, shade: 0.45, rim: 0.3, texture: 'leaves', seed: r.int(1, 99), alpha });
      for (const dx of [-H * 0.2, H * 0.05, H * 0.22]) {
        const sp = spine(x + dx, -H * 0.76, H * r.range(0.16, 0.26), 90, r.range(-10, 10), 5);
        add({ name: 'Hanging moss', type: 'path', pts: unionPts(sp.map(([px, py], i) => ({ x: px, y: py, r: lerp(3, 1.2, i / 5) })), 26), ramp: moss, tone: tone + 0.1, shade: 0.4, rim: 0.3, alpha });
      }
    }
  }
  return shapes;
}
export const BACKGROUNDS = [
  () => bgSet({
    id: 'misty_bayou', name: 'Misty bayou', theme: THEME, tags: ['bayou', 'mist', 'cypress'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'far_cypress', depth: 0.22, scroll: 0.28, y: 270, w: W, haze: 0.5, shapes: cypressRow(251, { w: W, n: 7, h: 90, ramp: 'swamp_moss', tone: 1.4 }) },
      { id: 'water', depth: 0.38, scroll: 0.4, y: 280, w: W, haze: 0.14, shapes: waterBand(-10, 3) },
      { id: 'mid_cypress', depth: 0.6, scroll: 0.6, y: 312, w: W, haze: 0.08, shapes: cypressRow(252, { w: W, n: 3, h: 150, ramp: 'swamp_moss', tone: 1.15 }) },
      { id: 'bank', depth: 0.88, scroll: 0.88, y: 360, w: W, haze: 0, shapes: meadowBand(253, { w: W, h: 24, ramp: 'swamp_moss', tone: 1.1, flowers: 10, flowerRamps: ['swamp_yellow', 'swamp_iris'] }) },
    ],
    fog: [{ between: ['far_cypress', 'water'], y: 268, h: 34, colour: '#e8f0e8', alpha: 0.5 }, { between: ['water', 'mid_cypress'], y: 290, h: 24, colour: '#e8f0e8', alpha: 0.34 }],
    foreground: [{ id: 'reed_frame', scroll: 1.3, y: 360, w: W, shapes: frame(254, { w: W, ramp: 'swamp_shade', kind: 'reeds', hang: true }) }],
    glows: glowPoints(255, { w: W, n: 14, y0: 240, y1: 330, c: '#d8ffd0', r: 10 }),
  }),
  () => bgSet({
    id: 'cypress_bog', name: 'Cypress bog', theme: THEME, tags: ['bog', 'moss', 'still water'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 190, w: W, haze: 0.3, shapes: clouds(261, { w: W, n: 3, y: -100, alpha: 0.65 }) },
      { id: 'far_wood', depth: 0.22, scroll: 0.28, y: 262, w: W, haze: 0.45, shapes: treeline(262, { w: W, base: 16, h: 50, ramp: 'swamp_moss', tone: 1.4, pines: 0.1 }) },
      { id: 'bog_water', depth: 0.42, scroll: 0.42, y: 290, w: W, haze: 0.1, shapes: waterBand(-8, 3) },
      { id: 'mid_cypress', depth: 0.55, scroll: 0.55, y: 306, w: W, haze: 0.08, shapes: cypressRow(267, { w: W, n: 4, h: 120, ramp: 'swamp_moss', tone: 1.15 }) },
      { id: 'reeds', depth: 0.66, scroll: 0.66, y: 330, w: W, haze: 0.04, shapes: frame(263, { w: W, ramp: 'swamp_lime', tone: 1.1, kind: 'reeds', hang: false }) },
      { id: 'bank', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(264, { w: W, h: 18, ramp: 'swamp_moss', tone: 1.15, flowers: 8, flowerRamps: ['swamp_yellow', 'swamp_pink'] }) },
    ],
    fog: [{ between: ['far_wood', 'bog_water'], y: 270, h: 20, colour: '#eef4ec', alpha: 0.28 }],
    foreground: [{ id: 'moss_frame', scroll: 1.3, y: 360, w: W, shapes: frame(265, { w: W, ramp: 'swamp_shade', kind: 'grass', hang: true }) }],
    glows: glowPoints(266, { w: W, n: 12, y0: 250, y1: 335, c: '#c8f0d8', r: 10 }),
  }),
  () => bgSet({
    id: 'lily_marsh', name: 'Lily marsh', theme: THEME, tags: ['marsh', 'lilies', 'open'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.2, shapes: clouds(271, { w: W, n: 4, y: -110, alpha: 0.75 }) },
      { id: 'far_hills', depth: 0.24, scroll: 0.3, y: 262, w: W, haze: 0.42, shapes: hills(272, { w: W, base: 20, amp: 12, ramp: 'swamp_moss', tone: 1.5, K: 3, trees: 12, treeRamp: 'swamp_moss', treeTone: 1.6 }) },
      { id: 'marsh', depth: 0.45, scroll: 0.45, y: 300, w: W, haze: 0.1, shapes: [...waterBand(-14, 3), ...Array.from({ length: 9 }, (_, k) => ({ id: `p${k}`, name: 'Lily pad', type: 'path', pts: oval(30 + k * 70 + (k % 2) * 14, -6 + (k % 3) * 6, 10 + (k % 2) * 4, 3, 14).map(([x, y]) => [round(x * 10) / 10, round(y * 10) / 10]), ramp: 'swamp_moss', tone: 1, shade: 0.4, rim: 0.4, gloss: 0.3 })), ...Array.from({ length: 4 }, (_, k) => ({ id: `f${k}`, name: 'Lotus', type: 'ellipse', e: { cx: 60 + k * 150, cy: -9 + (k % 2) * 6, rx: 3.6, ry: 2.6 }, ramp: 'swamp_pink', tone: 0.5, shade: 0.4, rim: 0.4 }))] },
      { id: 'willows', depth: 0.58, scroll: 0.58, y: 312, w: W, haze: 0.06, shapes: cypressRow(277, { w: W, n: 3, h: 104, ramp: 'swamp_lime', moss: 'swamp_moss', tone: 1.05 }) },
      { id: 'reeds', depth: 0.7, scroll: 0.7, y: 340, w: W, haze: 0.02, shapes: frame(273, { w: W, ramp: 'swamp_lime', tone: 1, kind: 'reeds', hang: false }) },
      { id: 'bank', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(274, { w: W, h: 16, ramp: 'swamp_moss', tone: 1.15, flowers: 10, flowerRamps: ['swamp_iris', 'swamp_yellow'] }) },
    ],
    fog: [{ between: ['far_hills', 'marsh'], y: 266, h: 18, colour: '#f0f4ec', alpha: 0.24 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(275, { w: W, ramp: 'swamp_shade', kind: 'grass', hang: false }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('swamp_mist', 'Bog mist', { ...T, dur: 8, loop: true, cat: 'weather', element: 'water', size: 'big', tags: ['mist', 'hush'], layers: [
    glow({ name: 'Mist bank', y: -8, squash: 0.28, s0: 76, s1: 84, a0: 0.26, a1: 0.18, color: '#e6f0e6', core: '#ffffff', t1: 8, add: false }),
    ...loopDrift('motes', { name: 'Mist wisps', color: '#eaf2ea', core: '#ffffff', n: 7, s: 16, spread: 110, rise: 4, sway: 14, swayHz: 0.2, dur: 8, y: -10, seed: 3, squash: 0.4, a0: 0.45, a1: 0.3 }),
  ] }),
  fx('swamp_bubbles', 'Bog bubbles', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'water', size: 'hit', tags: ['bubbles', 'water'], layers: [
    ...loopDrift('bubbles', { name: 'Bubbles', color: '#b8e0c8', core: '#ffffff', n: 3, s: 4.6, s1: 5.6, spread: 16, rise: 30, sway: 3, swayHz: 0.8, dur: 4, y: -2, seed: 5, a0: 0.9, a1: 0.7 }),
  ] }),
  fx('swamp_ripples', 'Frog-song ripples', { ...T, dur: 2.4, loop: true, cat: 'ambient', element: 'water', size: 'hit', tags: ['water', 'frog song'], layers: [
    glow({ name: 'Water shine', t0: 0, t1: 1.2, y: 0, squash: 0.3, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#d8fff4', core: '#ffffff' }),
    ring({ t0: 0, t1: 1.6, y: 0, squash: 0.34, s0: 4, s1: 26, a0: 1, a1: 0, thick: 6, color: '#e0fff8', core: '#ffffff', ease: 'out' }),
    ring({ name: 'Second ring', t0: 0.6, t1: 2.2, y: 0, squash: 0.34, s0: 4, s1: 24, a0: 0.95, a1: 0, thick: 5, color: '#e0fff8', core: '#ffffff', ease: 'out' }),
    star({ t0: 0, t1: 0.3, y: -4, n: 4, s0: 2, s1: 8, a0: 0.8, a1: 0, color: '#e8fff4' }),
  ] }),
  fx('swamp_wisps', 'Will-o-wisps', { ...T, dur: 7, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['night', 'glow'], layers: [
    ...loopDrift('motes', { name: 'Wisps', color: '#c8f0d8', core: '#f4fff8', n: 3, s: 12, spread: 100, rise: 20, sway: 22, swayHz: 0.25, dur: 7, y: -40, seed: 7, a0: 0.95, a1: 0.7 }),
    glow({ name: 'Wisp light', y: -40, s0: 30, s1: 34, a0: 0.16, a1: 0.12, color: '#c8f0d8', core: '#f4fff8', t1: 7 }),
  ] }),
  fx('swamp_splash', 'Bog splash', { ...T, dur: 0.8, cat: 'impact', element: 'water', size: 'hit', tags: ['water', 'splash'], layers: [
    ring({ t0: 0, t1: 0.6, y: 0, squash: 0.3, s0: 6, s1: 32, a0: 0.9, a1: 0, thick: 4, color: '#a8d0c0', core: '#ffffff' }),
    sparkles({ t0: 0.02, t1: 0.8, y: -6, n: 7, s0: 3.6, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 28, rise: 10, color: '#c8ecf0', core: '#ffffff', seed: 21 }),
    glow({ name: 'Splash glow', t0: 0, t1: 0.3, y: -6, s0: 6, s1: 16, a0: 0.6, a1: 0, color: '#c8e8e0', core: '#ffffff' }),
  ] }),
  fx('swamp_lotus_heal', 'Lotus mend', { ...T, dur: 1.3, cat: 'heal', element: 'nature', size: 'hit', tags: ['heal', 'lotus'], layers: [
    glow({ name: 'Floor glow', t0: 0, t1: 1, y: 0, squash: 0.35, s0: 8, s1: 30, a0: 0.6, a1: 0, color: '#f0b8cc', core: '#fff4f8' }),
    { name: 'Bloom', kind: 'bloom', t0: 0.05, t1: 0.7, y: -16, n: 8, s0: 5, s1: 18, a0: 1, a1: 0, open: 0.5, color: '#f0b8cc', r0: 0, r1: 40 },
    drift('petals', { name: 'Rising petals', color: '#f0b8cc', core: '#fff4f8', n: 7, s: 3.6, spread: 18, rise: 40, sway: 5, dur: 1.3, y: -4, seed: 31, stagger: 0.3, a0: 1, a1: 0.6, spin: 1.2 }),
    sparkles({ t0: 0.2, t1: 1.3, y: -16, n: 5, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: 20, color: '#fff2f6', core: '#ffffff', seed: 33 }),
  ] }),
];
