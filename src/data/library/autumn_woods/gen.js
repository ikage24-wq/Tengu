// The autumn woods' generators (docs/library.md): golden, crisp, leaf fall. Its palette (the Colours tool's way from
// its key colours: ember orange, gold, chestnut brown, and its crimsons, olive grasses, summer greens, pines, cool
// stones, plum berries, water blue), its prop families (the pack's kit in autumn colours: here the all-year look IS
// autumn, with green spring and summer looks and a bare winter one; and its own: leaf piles to jump in, pinecones,
// a pumpkin patch, round hay bales, a stacked woodpile, a campfire, a rake and an apple basket), the saved picks,
// its backgrounds (golden wood, maple hills, an orchard lane) and its effects (falling leaves, a leaf whirl, embers).
// Seeded, never Math.random.
import { paletteOf, start, finish, seeded, tree, pine, bush, flowers, grass, rock, log, mushrooms, fern, bloom, leaf, rrect, ribbonOf, spine, lumpPts, unionPts, leafPts, oval, loop, snowOn, snowMound, footTuft, litter, hollySprig, lerp, DEG } from '../meadow/kit.js';
import { fence, gate, sign, bench, bridge, lamp, crookLantern, cart, barrel, crate, scarecrow, birdhouse } from '../meadow/kitmade.js';
import { hills, mountains, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from '../meadow/kitbg.js';
import { fx, drift, loopDrift, glow, ring, star, sparkles } from '../meadow/kitfx.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const sd = (r) => r.int(1, 99);
export const THEME = 'autumn_woods';
export const PALETTE = paletteOf('autumn', {
  ember: '#e07048',
  gold: '#ffcf6a',
  brown: '#8a6040',
  crimson: [352, 0.6, 0.5],
  olive: [66, 0.42, 0.52],
  green: [112, 0.38, 0.46],
  pine: [160, 0.34, 0.38],
  stone: [36, 0.1, 0.58],
  plum: [300, 0.3, 0.52],
  water: [200, 0.5, 0.58],
  snow: [230, 0.22, 0.66],
  shade: [250, 0.3, 0.44],
});
export const PAL = {
  leaf: 'autumn_green', fresh: 'autumn_olive', deep: 'autumn_green', grass: 'autumn_olive', pine: 'autumn_pine', fern: 'autumn_ember', fern2: 'autumn_gold',
  autumn: 'autumn_ember', autumn2: 'autumn_gold', wood: 'autumn_brown', cut: 'oak', stone: 'autumn_stone', moss: 'autumn_olive',
  bloom: 'autumn_plum', bloom2: 'autumn_gold', fruit: 'autumn_crimson', fruit2: 'autumn_gold', berry: 'autumn_crimson', snow: 'autumn_snow', hay: 'autumn_gold',
  dry: 'autumn_gold', roof: 'autumn_crimson', cloth: 'autumn_ember', cloth2: 'cream', water: 'autumn_water', paint: 'autumn_brown', metal: 'iron', glass: 'butter',
  cap: 'autumn_brown', stem: 'cream', centre: 'autumn_gold', disc: 'autumn_brown', lily: 'autumn_gold', reed: 'autumn_olive', cattail: 'autumn_brown',
  rope: 'autumn_gold', holly: 'autumn_pine', frost: 'sage', twig: 'autumn_brown', tassel: 'autumn_crimson', paper: 'autumn_ember', sack: 'paper', pot: 'peach',
};
const P = PAL;
const WARM = '#ffc078';
const FIRE = '#ffb060';

// The woods' trees are autumn all year (their all-year look), green in spring and summer, bare in winter.
const asAutumn = (draw) => (seed, o = {}) => {
  const season = o.season ?? 'all';
  const d = draw(seed, { ...o, season: season === 'all' ? 'autumn' : season });
  d.season = season;
  return d;
};

// ---------- the autumn woods' own families ----------
// A pile of fallen leaves to jump in: a round heap of leaves in three colours, loose leaves round it, a stick.
function leafPile(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Leaf pile', { cat: 'Ground', main: pal.autumn, accent: pal.autumn2 });
  if (season === 'winter') {
    add({ name: 'Snowy heap', type: 'path', pts: unionPts([{ x: -10, y: -3, r: 8 }, { x: 3, y: -6, r: 11 }, { x: 15, y: -2, r: 6 }], 36, 0.4), ramp: pal.snow, tone: 0.2, shade: 0.45, rim: 0.6, cast: 0.3 });
    for (const [x, c] of [[-14, pal.autumn], [8, pal.fruit], [19, pal.autumn2]]) add({ name: 'Leaf peeking out', type: 'path', pts: leafPts(x, -2, 5.6, 2, -20, 0.4), sharp: [0, 4], ramp: c, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.25 });
    hollySprig(add, r, -18, -1, { leaf: pal.holly, berry: pal.berry });
    snowMound(add, r, 2, 52, pal.snow, 1.6);
    data.contact = { w: 44, a: 0.2 };
    return finish(data, { season, tags: ['jump'] });
  }
  const leafR = season === 'summer' || season === 'spring' ? [pal.leaf, pal.fresh, pal.autumn2] : [pal.autumn, pal.autumn2, pal.fruit];
  add({ name: 'Heap', type: 'path', pts: unionPts([{ x: -10, y: -3, r: 8 }, { x: 3, y: -6, r: 11 }, { x: 15, y: -2, r: 6 }], 36, 0.4), ramp: leafR[0], tone: 1.1, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd(r) });
  for (let k = 0; k < 9; k++) {
    const x = r.range(-14, 16);
    const y = -2 - r.range(2, 12) * (1 - abs(x - 2) / 20);
    add({ name: 'Leaf', type: 'path', pts: leafPts(x, y, r.range(5.5, 7), r.range(2.2, 2.8), r.range(0, 360), r.range(-0.6, 0.6)), sharp: [0, 4], ramp: leafR[k % 3], tone: r.range(0.55, 0.95), shade: 0.45, rim: 0.45, cast: 0.3 });
  }
  add({ name: 'Stick', type: 'path', pts: ribbonOf(spine(-4, -14, 14, -30, 10, 3), 1.6, 1), ramp: pal.wood, tone: 1, shade: 0.4, rim: 0.4, cast: 0.3 });
  for (let k = 0; k < 4; k++) add({ name: 'Loose leaf', type: 'path', pts: leafPts(r.range(-26, 26), r.range(-1, 0.4), 5.4, 2, r.pick([0, 180]) + r.range(-30, 30), 0.4).map(([x, y]) => [x, y * 0.5]), sharp: [0, 4], ramp: leafR[k % 3], tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.25 });
  data.contact = { w: 48, a: 0.2 };
  return finish(data, { season, moves: { kind: 'breakable', pieces: 10, sound: 'leaves', note: 'jump in: leaves fly up' }, tags: ['jump', 'play'] });
}
// Pinecones and acorns on the ground: three big scaled cones and two acorns with caps, a twig of needles.
function pinecones(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Pinecones and acorns', { cat: 'Ground', main: pal.wood, accent: pal.autumn2 });
  add({ name: 'Needle twig', type: 'path', pts: ribbonOf(spine(-20, -1, 22, -8, 6, 4), 1.4, 0.8), ramp: pal.wood, tone: 1.1, shade: 0.4, rim: 0.3 });
  for (let k = 0; k < 4; k++) add({ name: 'Needles', type: 'path', pts: leafPts(-16 + k * 5, -2, 6, 0.9, -60 - k * 10, 0), sharp: [0, 4], ramp: pal.pine, tone: 1, shade: 0.4, rim: 0.3 });
  for (const [x, w, h, a] of [[-6, 6, 10, -12], [5, 7, 11.4, 8], [14, 5, 8.6, 20]]) {
    const pts = lumpPts(r, x, -h / 2, w / 2, h / 2, 0.04, 14, 0).map(([px, py]) => [x + (px - x) * cos(a * DEG) - (py + h / 2) * sin(a * DEG), -h / 2 + (px - x) * sin(a * DEG) + (py + h / 2) * cos(a * DEG)]);
    add({ name: 'Pinecone', type: 'path', pts, ramp: pal.wood, tone: 0.9, shade: 0.6, rim: 0.5, texture: 'scales', seed: sd(r), cast: 0.4 });
  }
  for (const x of [-15, 22]) {
    add({ name: 'Acorn', type: 'ellipse', e: { cx: x, cy: -3, rx: 2.8, ry: 3.2 }, ramp: pal.autumn2, tone: 0.9, shade: 0.55, rim: 0.4, gloss: 0.5, cast: 0.35 });
    add({ name: 'Acorn cap', type: 'path', pts: [[x - 3.2, -4.4], [x - 2.4, -6.8], [x, -7.4], [x + 2.4, -6.8], [x + 3.2, -4.4]], ramp: pal.wood, tone: 1.1, shade: 0.5, rim: 0.4, texture: 'scales', seed: sd(r), cast: 0.3 });
  }
  if (season === 'winter') snowMound(add, r, 0, 54, pal.snow, 1.8);
  data.contact = { w: 50, a: 0.18 };
  return finish(data, { season, tags: ['gather'] });
}
// A pumpkin patch: three round ribbed pumpkins of different sizes, their curly vines and big leaves.
function pumpkinPatch(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Pumpkin patch', { cat: 'Farm things', main: pal.pumpkin ?? pal.autumn, accent: pal.leaf });
  add({ name: 'Vine', type: 'line', pts: [[-30, -2], [-18, -4], [-6, -1], [8, -4], [24, -2], [32, -5]], ramp: pal.leaf, tone: 1.8, w: 1.4 });
  for (const [x, a] of [[-24, -140], [12, -40], [28, -100]]) leaf(add, x, -3, r.range(9, 11), 5, a, pal.leaf, { tone: 0.9, curl: 0.5 });
  for (const [x, w, h, c] of [[-14, 18, 13, pal.pumpkin ?? pal.autumn], [5, 24, 17, pal.pumpkin ?? pal.autumn], [22, 13, 10, pal.autumn2]]) {
    const pk = add({ name: 'Pumpkin', type: 'path', pts: lumpPts(r, x, -h / 2, w / 2, h / 2, 0.03, 18, 0), ramp: c, tone: 0.8, shade: 0.65, rim: 0.45, gloss: 0.3, cast: 0.4 });
    for (const f of [-0.45, -0.15, 0.15, 0.45]) add({ name: 'Rib', type: 'line', pts: [[x + f * w * 0.95, -1], [x + f * w * 1.1, -h * 0.5], [x + f * w * 0.95, -h + 1]], ramp: c, tone: 2.3, w: 0.8, clip: pk.id });
    add({ name: 'Stalk', type: 'path', pts: ribbonOf(spine(x, -h + 1, 4, -80, 30, 3), 2.2, 1.4), ramp: pal.wood, tone: 1, shade: 0.4, rim: 0.4 });
  }
  add({ name: 'Curl', type: 'line', pts: loop(30, -9, 2.4, 2.4, 10, 0, 0.85), ramp: pal.leaf, tone: 1.6, w: 0.9 });
  if (season === 'winter') snowOn(add, r, [[-7, -12], [5, -17.6], [17, -12]], { th: 2.6, ramp: pal.snow, drips: 1 });
  data.contact = { w: 64, a: 0.24 };
  return finish(data, { season, tags: ['harvest', 'gather'] });
}
// A round hay bale: a rolled cylinder of hay, its spiral face, a band of twine.
function hayBale(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Round hay bale', { cat: 'Farm things', main: pal.hay, accent: pal.rope });
  const W = 40;
  const H = 30;
  const body = add({ name: 'Bale', type: 'path', pts: [[-W / 2 + 6, 0], [-W / 2 + 4, -H / 2], [-W / 2 + 6, -H], [W / 2 - 8, -H], [W / 2 - 8, 0]], sharp: [3, 4], ramp: pal.hay, tone: 0.85, shade: 0.6, rim: 0.5, texture: 'folds', seed: sd(r) });
  add({ name: 'Twine', type: 'path', pts: rrect(-6, -H, -3, 0, 0.5), soft: false, ramp: pal.rope, tone: 1.6, shade: 0.3, outline: false, clip: body.id });
  const face = add({ name: 'Spiral face', type: 'ellipse', e: { cx: W / 2 - 8, cy: -H / 2, rx: 7.6, ry: H / 2 }, ramp: pal.hay, tone: 0.6, shade: 0.5, rim: 0.45, cast: 0.3 });
  add({ name: 'Spiral', type: 'line', pts: Array.from({ length: 30 }, (_, i) => { const t = (i / 29) * PI * 5; const rr = (i / 29); return [W / 2 - 8 + cos(t) * 6.4 * rr, -H / 2 + sin(t) * 13 * rr]; }), ramp: pal.hay, tone: 2, w: 0.9, clip: face.id });
  for (let k = 0; k < 3; k++) add({ name: 'Loose straw', type: 'line', pts: [[-W / 2 + 8 + k * 9, -H - 0.5], [-W / 2 + 10 + k * 9 + r.range(-2, 2), -H - 3.6]], ramp: pal.hay, tone: 1.4, w: 0.9 });
  if (season === 'winter') {
    snowOn(add, r, [[-W / 2 + 6, -H], [0, -H - 0.6], [W / 2 - 8, -H]], { th: 3.6, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, W + 6, pal.snow, 2.2);
    hollySprig(add, r, W / 2 - 2, -2, { leaf: pal.holly, berry: pal.berry });
  } else {
    footTuft(add, r, -W / 2 + 4, 10, 7, pal.grass, { tone: 0.75 });
    footTuft(add, r, W / 2 - 4, 8, 6, pal.grass, { tone: 0.85 });
    if (season === 'all' || season === 'autumn') litter(add, r, 0, W, [pal.autumn, pal.autumn2], 3);
    else for (const x of [-W / 2 - 4, W / 2 + 2]) bloom(add, r, x, -4, 2.6, 'daisy', 'cream', { tone: 0.4, centre: pal.autumn2 });
  }
  data.contact = { w: W + 4, a: 0.3 };
  return finish(data, { season, tags: ['farm', 'sit'] });
}
// A stacked woodpile: split logs piled between two posts, their cut ends showing rings, a small roof of boards.
function woodpile(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Woodpile', { cat: 'Logs', main: pal.wood, accent: pal.cut });
  const W = 44;
  for (const x of [-W / 2, W / 2]) add({ name: 'Post', type: 'path', pts: rrect(x - 2, -34, x + 2, 0, 0.8), soft: false, ramp: pal.wood, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Back of the pile', type: 'path', pts: rrect(-W / 2 + 2, -28, W / 2 - 2, 0, 1), soft: false, ramp: pal.wood, tone: 2, shade: 0.4, outline: false });
  const rows = 3;
  for (let row = 0; row < rows; row++) {
    const n = 5 - (row === 2 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 6 + k * 8.2 + (row % 2 ? 4 : 0);
      const y = -4.6 - row * 8.4;
      add({ name: 'Log end', type: 'path', pts: lumpPts(r, x, y, 4.2, 4, 0.05, 12), ramp: pal.cut, tone: 0.6 + r.range(0, 0.3), shade: 0.5, rim: 0.4, cast: 0.3 });
    }
  }
  add({ name: 'Rings', type: 'line', pts: loop(-W / 2 + 10, -4.6, 2, 1.9, 12), ramp: pal.cut, tone: 2.2, w: 0.6 });
  add({ name: 'Rings', type: 'line', pts: loop(-W / 2 + 18.6, -13, 2, 1.9, 12), ramp: pal.cut, tone: 2.2, w: 0.6 });
  add({ name: 'Roof', type: 'path', pts: [[-W / 2 - 4, -33], [0, -38], [W / 2 + 4, -33], [W / 2 + 4, -30.6], [-W / 2 - 4, -30.6]], sharp: [0, 2, 3, 4], ramp: pal.wood, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'grain', seed: sd(r), cast: 0.45 });
  if (season === 'winter') {
    snowOn(add, r, [[-W / 2 - 4, -33.4], [0, -38.6], [W / 2 + 4, -33.4]], { th: 3, ramp: pal.snow, drips: 2 });
    snowMound(add, r, 0, W + 8, pal.snow, 2.2);
  } else {
    add({ name: 'Axe in a block', type: 'path', pts: rrect(W / 2 + 4, -7, W / 2 + 13, 0, 1.4), soft: false, ramp: pal.cut, tone: 0.7, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
    add({ name: 'Axe handle', type: 'path', pts: ribbonOf([[W / 2 + 8, -7], [W / 2 + 11, -16]], 1.6, 1.4), ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4 });
    add({ name: 'Axe head', type: 'path', pts: [[W / 2 + 6, -7.4], [W / 2 + 6.4, -10.6], [W / 2 + 10, -9.4], [W / 2 + 9.6, -6.4]], ramp: 'iron', tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
    litter(add, r, 0, W, [pal.autumn, pal.autumn2], 3);
  }
  data.contact = { w: W + 10, a: 0.3 };
  return finish(data, { season, tags: ['wood', 'gather'] });
}
// A campfire in a ring of stones: crossed logs, soft flames, a pot on a tripod; brighter with its glow at night.
function campfire(seed, { pal, night = false, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Campfire', { cat: 'Campfires', main: pal.stone, accent: pal.autumn });
  for (const [x, ang] of [[-14, -30], [14, -150]]) add({ name: 'Tripod leg', type: 'path', pts: ribbonOf(spine(x, 0, 32, ang, 0, 2), 1.8, 1.4), ramp: pal.wood, tone: 1.1, shade: 0.4, rim: 0.4 });
  add({ name: 'Pot chain', type: 'line', pts: [[0, -27], [0, -20]], ramp: 'iron', tone: 1.6, w: 0.8 });
  add({ name: 'Pot', type: 'path', pts: [[0, -12], [-6, -12], [-6.6, -16.4], [-5.4, -20.4], [0, -21]], mirror: true, sharp: [1], ramp: 'iron', tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.35 });
  for (const [x, w] of [[-12, 7], [-4, 7.6], [5, 7.4], [13, 6.6]]) add({ name: 'Ring stone', type: 'path', pts: lumpPts(r, x, -2.4, w / 2, 2.8, 0.06, 12, 0.4), ramp: pal.stone, tone: 0.9, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd(r) });
  add({ name: 'Log', type: 'path', pts: rrect(-11, -7, 9, -3.6, 1.6), soft: false, ramp: pal.wood, tone: 1, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r) });
  add({ name: 'Log', type: 'path', pts: [[-7, -2.4], [9, -9.6], [10.6, -7], [-5.4, 0.2]], soft: false, ramp: pal.wood, tone: 0.85, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.35 });
  const lit = season !== 'winter' || night;
  if (lit) {
    add({ name: 'Flame', type: 'path', pts: [[0, -6], [-5.4, -8], [-4.6, -13], [-1.6, -11.6], [0, -18.6], [1.8, -12], [4.4, -14], [5.4, -8]], sharp: [2, 4, 6], ramp: pal.flame ?? pal.autumn, tone: night ? 0.3 : 0.6, shade: 0.4, rim: 0.4, outline: false });
    add({ name: 'Flame heart', type: 'path', pts: [[0, -6.4], [-2.6, -8], [0, -13.6], [2.6, -8]], sharp: [2], color: '#fff2c0', flat: true, outline: false, blur: 0.4 });
  } else {
    add({ name: 'Ashes', type: 'ellipse', e: { cx: 0, cy: -4, rx: 8, ry: 1.6 }, ramp: pal.stone, tone: 1.6, shade: 0.3, outline: false });
    snowOn(add, r, [[-14, -4.4], [-4, -5.4], [5, -5.4], [15, -4.4]], { th: 1.6, ramp: pal.snow, drips: 0 });
  }
  if (night) add({ name: 'Halo', type: 'ellipse', e: { cx: 0, cy: -10, rx: 22, ry: 18 }, color: FIRE, flat: true, alpha: 0.22, blur: 4, outline: false });
  data.contact = { w: 36, a: 0.26 };
  if (lit) data.glow = [{ x: 0, y: -10, r: night ? 96 : 50, c: FIRE, k: night ? 0.55 : 0.26, flicker: 0.3 }];
  return finish(data, { season, time: night ? 'night' : undefined, moves: lit ? { kind: 'flicker', at: [0, -10], amount: 0.3, embers: true } : undefined, tags: ['warm', 'cook', 'gathering'] });
}
// A rake leaning on an apple basket, apples in the basket and one rolled away.
function rakeAndBasket(seed, { pal, season = 'all', name } = {}) {
  const { data, add, r } = start(seed, name ?? 'Rake and apple basket', { cat: 'Garden things', main: pal.wood, accent: pal.fruit });
  add({ name: 'Rake handle', type: 'path', pts: ribbonOf([[-16, 0], [10, -46]], 1.8, 1.6), ramp: pal.wood, tone: 0.9, shade: 0.4, rim: 0.45 });
  add({ name: 'Rake head', type: 'path', pts: rrect(-24, -4, -8, -1.6, 0.8), soft: false, ramp: pal.wood, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  for (let k = 0; k < 5; k++) add({ name: 'Tine', type: 'line', pts: [[-22.6 + k * 3.4, -1.6], [-23 + k * 3.4, 1.4]], ramp: pal.wood, tone: 1.4, w: 0.9 });
  for (const [x, y, c] of [[-1, -15, pal.fruit], [5.6, -16.4, pal.fruit2], [12, -15.2, pal.fruit], [3, -19.4, pal.fruit]]) add({ name: 'Apple', type: 'ellipse', e: { cx: x, cy: y, rx: 3.4, ry: 3.2 }, ramp: c, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.65, cast: 0.35 });
  add({ name: 'Basket', type: 'path', pts: [[-5, -14], [-3.6, -1.4], [-2, 0], [16, 0], [17.6, -1.4], [19, -14]], sharp: [0, 5], ramp: pal.basket ?? 'oak', tone: 0.9, shade: 0.6, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.4 });
  add({ name: 'Rim', type: 'path', pts: rrect(-5.6, -15.4, 19.6, -13, 1), soft: false, ramp: pal.basket ?? 'oak', tone: 0.6, shade: 0.4, rim: 0.45, cast: 0.3 });
  add({ name: 'Rolled apple', type: 'ellipse', e: { cx: 26, cy: -3, rx: 3.2, ry: 3 }, ramp: pal.fruit, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.65, cast: 0.35 });
  if (season === 'winter') snowMound(add, r, 6, 50, pal.snow, 2);
  else litter(add, r, 0, 50, [pal.autumn, pal.autumn2], 4);
  data.contact = { w: 50, a: 0.26 };
  return finish(data, { season, tags: ['gather', 'tool'] });
}

const fam = (id, name, cat, draft) => ({ id, name, cat, draft });
export const FAMILIES = [
  fam('maple', 'Maple', 'trees', asAutumn((s, o) => tree(s, { shape: 'round', pal: { ...P, autumn: 'autumn_ember', autumn2: 'autumn_crimson', bloom: 'autumn_plum' }, name: 'Maple', ...o }))),
  fam('oak', 'Golden oak', 'trees', asAutumn((s, o) => tree(s, { shape: 'wide', pal: { ...P, autumn: 'autumn_gold', autumn2: 'autumn_ember' }, name: 'Golden oak', h: 90, ...o }))),
  fam('birch', 'Gold birch', 'trees', asAutumn((s, o) => tree(s, { shape: 'birch', pal: { ...P, autumn: 'autumn_gold', autumn2: 'autumn_gold', birch: 'cream', mark: 'autumn_brown' }, name: 'Gold birch', ...o }))),
  fam('apple', 'Apple tree', 'trees', asAutumn((s, o) => tree(s, { shape: 'apple', pal: { ...P, autumn: 'autumn_olive', autumn2: 'autumn_gold', fruit: 'autumn_crimson' }, name: 'Apple tree', ...o }))),
  fam('pine', 'Dark pine', 'trees', (s, o = {}) => pine(s, { pal: P, name: 'Dark pine', ...o })),
  fam('berrybush', 'Red-berry bush', 'bushes', asAutumn((s, o) => bush(s, { pal: { ...P, autumn: 'autumn_crimson' }, kind: 'berry', name: 'Red-berry bush', ...o }))),
  fam('heather', 'Heather bush', 'bushes', asAutumn((s, o) => bush(s, { pal: { ...P, autumn: 'autumn_plum', bloom: 'autumn_plum' }, kind: 'flowering', name: 'Heather bush', ...o }))),
  fam('fern', 'Bronze fern', 'ferns', asAutumn((s, o) => fern(s, { pal: { ...P, autumn: 'autumn_ember', autumn2: 'autumn_gold', fern: 'autumn_green', fern2: 'autumn_olive' }, name: 'Bronze fern', ...o }))),
  fam('grass', 'Golden grass', 'grasses', asAutumn((s, o) => grass(s, { pal: { ...P, dry: 'autumn_gold' }, extra: 'seeds', name: 'Golden grass', ...o }))),
  fam('asters', 'Asters', 'flowers', (s, o = {}) => flowers(s, { kind: 'daisy', pal: { ...P, leaf: 'autumn_olive' }, petal: 'autumn_plum', name: 'Asters', ...o })),
  fam('sunflowers', 'Late sunflowers', 'flowers', (s, o = {}) => flowers(s, { kind: 'sun', pal: { ...P, leaf: 'autumn_olive' }, petal: 'autumn_gold', name: 'Late sunflowers', ...o })),
  fam('mushrooms', 'Brown caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, cap: 'autumn_brown', patch: false }, name: 'Brown caps', ...o })),
  fam('redcaps', 'Red caps', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, cap: 'autumn_crimson' }, name: 'Red caps', ...o })),
  fam('leafpile', 'Leaf pile', 'ground', (s, o = {}) => leafPile(s, { pal: { ...P, fruit: 'autumn_crimson' }, name: 'Leaf pile', ...o })),
  fam('cones', 'Pinecones and acorns', 'ground', (s, o = {}) => pinecones(s, { pal: P, name: 'Pinecones and acorns', ...o })),
  fam('boulder', 'Mossy boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: { ...P, moss: 'autumn_olive' }, name: 'Leafy boulder', ...o })),
  fam('log', 'Fallen log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: { ...P, cap: 'autumn_crimson' }, name: 'Fallen log', ...o })),
  fam('stump', 'Stump', 'logs', (s, o = {}) => log(s, { kind: 'stump', pal: { ...P, cap: 'autumn_brown' }, name: 'Stump', ...o })),
  fam('woodpile', 'Woodpile', 'logs', (s, o = {}) => woodpile(s, { pal: P, name: 'Woodpile', ...o })),
  fam('pumpkins', 'Pumpkin patch', 'farm things', (s, o = {}) => pumpkinPatch(s, { pal: { ...P, pumpkin: 'autumn_ember', leaf: 'autumn_olive' }, name: 'Pumpkin patch', ...o })),
  fam('hay', 'Round hay bale', 'farm things', (s, o = {}) => hayBale(s, { pal: P, name: 'Round hay bale', ...o })),
  fam('campfire', 'Campfire', 'campfires', (s, o = {}) => campfire(s, { pal: { ...P, flame: 'autumn_gold' }, name: 'Campfire', ...o })),
  fam('rake', 'Rake and apples', 'garden things', (s, o = {}) => rakeAndBasket(s, { pal: P, name: 'Rake and apple basket', ...o })),
  fam('fence', 'Rail fence', 'fences', (s, o = {}) => fence(s, { pal: P, style: 'rail', name: 'Split-rail fence', ...o })),
  fam('gate', 'Farm gate', 'gates', (s, o = {}) => gate(s, { pal: { ...P, paint: 'autumn_brown' }, name: 'Farm gate', ...o })),
  fam('signpost', 'Signpost', 'signs', (s, o = {}) => sign(s, { pal: { ...P, bloom: 'autumn_ember' }, style: 'arrows', name: 'Woods signpost', ...o })),
  fam('bench', 'Bench', 'benches', (s, o = {}) => bench(s, { pal: { ...P, paint: 'autumn_brown' }, style: 'wood', name: 'Park bench', ...o })),
  fam('bridge', 'Footbridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'autumn_brown' }, name: 'Footbridge', ...o })),
  fam('lamp', 'Lamp post', 'lamps', (s, o = {}) => lamp(s, { pal: { ...P, bloom: 'autumn_ember', bloom2: 'autumn_gold' }, style: 'iron', name: 'Lamp post', light: WARM, ...o })),
  fam('lantern', 'Pumpkin-orange lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: P, name: 'Orange paper lantern', light: WARM, ...o })),
  fam('cart', 'Apple cart', 'carts', (s, o = {}) => cart(s, { pal: { ...P, fruit: 'autumn_crimson' }, load: 'fruit', name: 'Apple cart', ...o })),
  fam('barrel', 'Cider barrel', 'barrels', (s, o = {}) => barrel(s, { pal: P, name: 'Cider barrel', ...o })),
  fam('crate', 'Apple crate', 'crates', (s, o = {}) => crate(s, { pal: { ...P, fruit: 'autumn_crimson', fruit2: 'autumn_gold' }, load: 'fruit', name: 'Apple crate', ...o })),
  fam('scarecrow', 'Scarecrow', 'farm things', (s, o = {}) => scarecrow(s, { pal: { ...P, cloth: 'autumn_ember', cloth2: 'autumn_plum', bloom: 'autumn_gold' }, name: 'Scarecrow', ...o })),
  fam('birdhouse', 'Birdhouse', 'birdhouses', (s, o = {}) => birdhouse(s, { pal: { ...P, paint: 'autumn_gold', roof: 'autumn_crimson' }, name: 'Birdhouse', ...o })),
];

export const SAVED = [
  ['maple', 3, ['all', 'spring', 'summer', 'winter'], ['shade', 'leaf fall']],
  ['oak', 2, ['all', 'spring', 'summer', 'winter'], ['shade', 'acorns']],
  ['birch', 4, ['all', 'summer', 'winter'], ['slender']],
  ['apple', 1, ['all', 'spring', 'winter'], ['fruit', 'gather']],
  ['pine', 3, ['all', 'winter'], ['evergreen']],
  ['berrybush', 2, ['all', 'summer', 'winter'], ['berries']],
  ['heather', 1, ['all', 'summer', 'winter'], []],
  ['fern', 2, ['all', 'summer', 'winter'], ['bend']],
  ['grass', 4, ['all', 'summer', 'winter'], ['bend']],
  ['asters', 1, ['all'], ['wildflower']],
  ['sunflowers', 2, ['all'], ['tall']],
  ['mushrooms', 3, ['all'], ['gather']],
  ['redcaps', 1, ['all'], ['gather']],
  ['leafpile', 1, ['all', 'summer', 'winter'], ['jump', 'play']],
  ['leafpile', 5, ['all'], ['jump', 'play']],
  ['cones', 1, ['all', 'winter'], ['gather']],
  ['boulder', 4, ['all', 'winter'], ['sit']],
  ['log', 2, ['all', 'winter'], ['sit']],
  ['stump', 3, ['all', 'winter'], ['sit']],
  ['woodpile', 1, ['all', 'winter'], ['wood']],
  ['pumpkins', 1, ['all', 'winter'], ['harvest']],
  ['hay', 1, ['all', 'summer', 'winter'], ['farm']],
  ['campfire', 1, ['all', 'winter'], ['warm', 'gathering'], true],
  ['rake', 1, ['all', 'winter'], ['tool']],
  ['fence', 3, ['all', 'winter'], ['fence']],
  ['gate', 2, ['all', 'winter'], ['door']],
  ['signpost', 3, ['all', 'winter'], ['read']],
  ['bench', 3, ['all', 'winter'], ['sit']],
  ['bridge', 2, ['all', 'winter'], ['stream']],
  ['lamp', 2, ['all', 'winter'], ['light'], true],
  ['lantern', 2, ['all'], ['light'], true],
  ['cart', 2, ['all', 'winter'], ['harvest']],
  ['barrel', 2, ['all'], ['break']],
  ['crate', 2, ['all'], ['break']],
  ['scarecrow', 2, ['all', 'winter'], ['farm']],
  ['birdhouse', 2, ['all', 'winter'], ['garden']],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#8a86c0', '#f0b0a8', '#ffdcb0'],
  day: ['#88bce8', '#c8e0f0', '#fff2d8'],
  golden: ['#8aa0d0', '#f8b880', '#ffe0a0'],
  dusk: ['#5a4888', '#c87890', '#ffb078'],
  night: ['#1e1c44', '#383270', '#6a5494'],
});
const LIGHTS = {
  dawn: { tint: '#d0b0c8', a: 0.22, glow: '#ffc8a0', ga: 0.24 },
  day: { tint: '#fff0d8', a: 0.08, glow: '#fff0c8', ga: 0.12 },
  golden: { tint: '#f0b880', a: 0.24, glow: '#ffc870', ga: 0.32 },
  dusk: { tint: '#a078b0', a: 0.4, glow: '#ff9a80', ga: 0.22 },
  night: { tint: '#4a4a8a', a: 0.6, glow: '#8a9ae0', ga: 0.08 },
};
const SEASONS = {
  spring: { swap: { autumn_ember: 'autumn_green', autumn_gold: 'autumn_olive', autumn_crimson: 'autumn_green' } },
  summer: { swap: { autumn_ember: 'autumn_green', autumn_gold: 'autumn_green', autumn_crimson: 'autumn_pine' } },
  winter: { swap: { autumn_ember: 'autumn_snow', autumn_gold: 'autumn_snow', autumn_crimson: 'autumn_snow', autumn_olive: 'autumn_snow' } },
};
const W = 640;
export const BACKGROUNDS = [
  () => bgSet({
    id: 'golden_wood', name: 'Golden wood', theme: THEME, tags: ['wood', 'golden', 'leaf fall'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'far_wood', depth: 0.2, scroll: 0.25, y: 252, w: W, haze: 0.42, shapes: treeline(191, { w: W, base: 20, h: 54, ramp: 'autumn_gold', tone: 1.5, pines: 0.25 }) },
      { id: 'mid_wood', depth: 0.45, scroll: 0.45, y: 290, w: W, haze: 0.1, shapes: treeline(192, { w: W, base: 18, h: 70, ramp: 'autumn_ember', tone: 1.55, trunkRamp: 'autumn_brown', detail: 7, pines: 0.15, texture: 'leaves' }) },
      { id: 'near_trees', depth: 0.7, scroll: 0.7, y: 326, w: W, haze: 0.04, shapes: grove(193, { w: W, n: 3, h: 112, ramp: 'autumn_gold', ramp2: 'autumn_crimson', trunkRamp: 'autumn_brown', groundRamp: 'autumn_olive', tone: 1.05, ground: 14 }) },
      { id: 'floor', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(194, { w: W, h: 22, ramp: 'autumn_ember', tone: 1.1, flowers: 24, flowerRamps: ['autumn_gold', 'autumn_crimson', 'autumn_brown'] }) },
    ],
    fog: [{ between: ['far_wood', 'mid_wood'], y: 262, h: 28, colour: '#fff0dc', alpha: 0.36 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.3, y: 360, w: W, shapes: frame(195, { w: W, ramp: 'autumn_shade', kind: 'leaves', hang: true }) }],
  }),
  () => bgSet({
    id: 'maple_hills', name: 'Maple hills', theme: THEME, tags: ['hills', 'maples', 'open'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.08, shapes: clouds(201, { w: W, n: 4, y: -120 }) },
      { id: 'mountains', depth: 0.15, scroll: 0.2, y: 236, w: W, haze: 0.55, shapes: mountains(202, { w: W, base: 18, amp: 50, ramp: 'autumn_plum', tone: 1.2, snowRamp: 'cream' }) },
      { id: 'far_hills', depth: 0.3, scroll: 0.35, y: 264, w: W, haze: 0.3, shapes: hills(203, { w: W, base: 26, amp: 16, ramp: 'autumn_olive', tone: 1.6, K: 3, trees: 12, treeRamp: 'autumn_ember', treeTone: 1, fields: 2, hedgeRamp: 'autumn_crimson' }) },
      { id: 'mid_hills', depth: 0.5, scroll: 0.5, y: 298, w: W, haze: 0.12, shapes: hills(204, { w: W, base: 22, amp: 16, ramp: 'autumn_gold', tone: 1.75, K: 2, trees: 6, treeRamp: 'autumn_crimson', treeTone: 0.9, patches: ['autumn_ember', 'autumn_crimson'] }) },
      { id: 'meadow', depth: 0.88, scroll: 0.88, y: 360, w: W, haze: 0, shapes: meadowBand(205, { w: W, h: 24, ramp: 'autumn_olive', tone: 1.1, flowers: 20, flowerRamps: ['autumn_ember', 'autumn_gold', 'autumn_plum'] }) },
    ],
    fog: [{ between: ['mountains', 'far_hills'], y: 242, h: 26, colour: '#fff0e0', alpha: 0.4 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(206, { w: W, ramp: 'autumn_shade', kind: 'grass', hang: false }) }],
  }),
  () => bgSet({
    id: 'orchard_lane', name: 'Orchard lane', theme: THEME, tags: ['orchard', 'farm', 'lane'], w: W, sky: SKY, lights: LIGHTS, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 196, w: W, haze: 0.1, shapes: clouds(211, { w: W, n: 3, y: -110, size: 1.2 }) },
      { id: 'far_hills', depth: 0.26, scroll: 0.3, y: 258, w: W, haze: 0.32, shapes: hills(212, { w: W, base: 30, amp: 18, ramp: 'autumn_gold', tone: 1.7, K: 3, trees: 9, treeRamp: 'autumn_pine', treeTone: 1.3, look: 'pine', fields: 3, hedgeRamp: 'autumn_ember' }) },
      { id: 'orchard', depth: 0.52, scroll: 0.52, y: 302, w: W, haze: 0.1, shapes: grove(213, { w: W, n: 6, h: 64, ramp: 'autumn_olive', ramp2: 'autumn_ember', trunkRamp: 'autumn_brown', groundRamp: 'autumn_olive', tone: 1.15, ground: 10 }) },
      { id: 'near_trees', depth: 0.74, scroll: 0.74, y: 334, w: W, haze: 0.02, shapes: grove(214, { w: W, n: 2, h: 120, ramp: 'autumn_ember', ramp2: 'autumn_gold', trunkRamp: 'autumn_brown', groundRamp: 'autumn_gold', tone: 1, ground: 12 }) },
      { id: 'lane', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(215, { w: W, h: 18, ramp: 'autumn_gold', tone: 1.1, flowers: 22, flowerRamps: ['autumn_ember', 'autumn_crimson', 'autumn_brown'] }) },
    ],
    fog: [{ between: ['far_hills', 'orchard'], y: 272, h: 24, colour: '#fff2e0', alpha: 0.32 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.25, y: 360, w: W, shapes: frame(216, { w: W, ramp: 'autumn_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(217, { w: W, n: 8, y0: 260, y1: 330, c: '#ffd08a', r: 9 }),
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('autumn_leaf_fall', 'Falling leaves', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'wind', size: 'big', tags: ['leaves', 'wind'], layers: [
    ...loopDrift('petals', { name: 'Orange leaves', color: '#e07048', core: '#ffd8b0', n: 10, s: 5, spread: 130, fall: 70, sway: 22, swayHz: 0.45, dur: 6, y: -100, seed: 3, spin: 1.3 }),
    ...loopDrift('petals', { name: 'Gold leaves', color: '#ffcf6a', core: '#fff4d0', n: 8, s: 4.4, spread: 120, fall: 60, sway: 18, swayHz: 0.55, dur: 6, y: -96, seed: 9, spin: 1.6 }),
    ...loopDrift('petals', { name: 'Red leaves', color: '#c8404a', core: '#ffd0c8', n: 4, s: 4.6, spread: 110, fall: 64, sway: 20, swayHz: 0.5, dur: 6, y: -104, seed: 15, spin: 1.4 }),
  ] }),
  fx('autumn_leaf_whirl', 'Leaf whirl', { ...T, dur: 1.4, cat: 'magic', element: 'wind', size: 'hit', tags: ['wind', 'whirl'], layers: [
    ring({ t0: 0, t1: 0.8, y: -18, squash: 0.45, s0: 6, s1: 30, a0: 0.7, a1: 0, thick: 4, color: '#ffd8a0', core: '#ffffff' }),
    drift('petals', { name: 'Whirling leaves', color: '#e07048', core: '#ffd8b0', n: 10, s: 4.4, spread: 30, rise: 40, sway: 14, swayHz: 1.4, dur: 1.4, y: -6, seed: 21, stagger: 0.3, a0: 1, a1: 0.6, spin: 3 }),
    drift('petals', { name: 'Gold leaves', color: '#ffcf6a', core: '#fff4d0', n: 6, s: 4, spread: 26, rise: 36, sway: 12, swayHz: 1.6, dur: 1.4, y: -8, seed: 23, stagger: 0.35, a0: 1, a1: 0.6, spin: 3 }),
  ] }),
  fx('autumn_campfire_embers', 'Campfire embers', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'fire', size: 'hit', tags: ['fire', 'warm'], layers: [
    glow({ name: 'Fire glow', y: -12, s0: 22, s1: 26, a0: 0.4, a1: 0.32, color: '#ffb060', core: '#fff2c0', t1: 3 }),
    ...loopDrift('embers', { name: 'Embers', color: '#ffb070', core: '#fff4c8', n: 9, s: 2.4, spread: 14, rise: 50, sway: 5, swayHz: 1.2, dur: 3, y: -14, seed: 5, a0: 1, a1: 0.7 }),
  ] }),
  fx('autumn_crisp_air', 'Crisp golden air', { ...T, dur: 6, loop: true, cat: 'ambient', element: 'holy', size: 'big', tags: ['sun', 'motes'], layers: [
    ...loopDrift('motes', { name: 'Golden motes', color: '#ffd890', core: '#fffbe8', n: 10, s: 4, spread: 100, rise: 14, sway: 6, swayHz: 0.4, dur: 6, y: -40, seed: 7, a0: 0.8, a1: 0.5 }),
  ] }),
  fx('autumn_leaf_jump', 'Leaf-pile jump', { ...T, dur: 1, cat: 'feedback', element: 'nature', size: 'hit', tags: ['jump', 'play'], layers: [
    drift('petals', { name: 'Leaves flying up', color: '#e07048', core: '#ffd8b0', n: 12, s: 4.6, spread: 34, rise: 30, fall: 30, sway: 8, dur: 1, y: -6, seed: 31, stagger: 0.12, a0: 1, a1: 0.8, spin: 2.4 }),
    drift('petals', { name: 'Gold leaves', color: '#ffcf6a', core: '#fff4d0', n: 8, s: 4, spread: 30, rise: 26, fall: 26, sway: 8, dur: 1, y: -8, seed: 33, stagger: 0.15, a0: 1, a1: 0.8, spin: 2.4 }),
    ring({ t0: 0, t1: 0.4, y: 0, squash: 0.3, s0: 6, s1: 26, a0: 0.6, a1: 0, thick: 4, color: '#ffd8a0', core: '#ffffff' }),
  ] }),
  fx('autumn_harvest_pickup', 'Harvest find', { ...T, dur: 0.9, cat: 'pickup', element: 'nature', size: 'tap', tags: ['gather', 'harvest'], layers: [
    glow({ name: 'Warm glow', t0: 0, t1: 0.5, y: -10, s0: 5, s1: 18, a0: 0.9, a1: 0, color: '#ffc070', core: '#fffbe8' }),
    star({ t0: 0.02, t1: 0.3, y: -12, n: 4, s0: 4, s1: 14, a0: 1, a1: 0, color: '#fff2c0', r0: 0, r1: 30 }),
    sparkles({ t0: 0.08, t1: 0.9, y: -12, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 20, rise: 16, color: '#ffd890', core: '#ffffff', seed: 41 }),
  ] }),
];
