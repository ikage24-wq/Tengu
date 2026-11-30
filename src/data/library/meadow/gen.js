// The meadow's generators (docs/library.md): sunny, open, breezy. Its palette (made the Colours tool's way from
// its key colours: grass green, buttercup yellow, sky blue, and the greens, woods, flowers and seasons that go
// with them), its prop families (the pack's kit with the meadow's colours and styles: round oaks, apple trees,
// birches, poplars, a lone pine, flowering bushes, wildflowers and grasses, stones, logs, picket and rail fences,
// a well, a hay cart, haystacks, a scarecrow...), the saved picks (family, seed, seasons), its backgrounds and its
// effects. Every family drafts from a seed (the same seed, the same piece; never Math.random).
import { paletteOf, tree, pine, bush, flowers, grass, rock, log, mushrooms, lilies, reeds } from './kit.js';
import { fence, gate, sign, bench, bridge, lamp, crookLantern, birdhouse, picnic, swing, well, cart, barrel, crate, statue, arch, haystack, scarecrow, skep, pinwheel, planter } from './kitmade.js';
import { hills, mountains, treeline, grove, meadowBand, clouds, frame, skies, bgSet, glowPoints } from './kitbg.js';
import { fx, drift, loopDrift, glow, ring, bloomL, star, sparkles, puffs } from './kitfx.js';

export const THEME = 'meadow';
export const PALETTE = paletteOf('meadow', {
  grass: '#9fd36a',
  sun: '#f7e27a',
  sky: '#8fc8f0',
  leaf: [104, 0.42, 0.47],
  fresh: [76, 0.7, 0.5],
  deep: [138, 0.42, 0.4],
  pink: [342, 0.72, 0.72],
  poppy: [358, 0.72, 0.58],
  wood: [27, 0.42, 0.5],
  stone: [38, 0.13, 0.62],
  hay: [42, 0.5, 0.62],
  autumn: [22, 0.84, 0.56],
  gold: [44, 0.86, 0.54],
  roof: [196, 0.32, 0.54],
  snow: [222, 0.26, 0.66],
  shade: [186, 0.38, 0.42],
});
// The ramps each part of a piece is painted in.
export const PAL = {
  leaf: 'meadow_leaf', fresh: 'meadow_fresh', deep: 'meadow_deep', grass: 'meadow_grass', pine: 'meadow_deep',
  autumn: 'meadow_autumn', autumn2: 'meadow_gold', wood: 'meadow_wood', cut: 'oak', stone: 'meadow_stone', moss: 'meadow_fresh',
  bloom: 'meadow_pink', bloom2: 'meadow_sun', fruit: 'meadow_poppy', fruit2: 'meadow_gold', berry: 'meadow_poppy',
  snow: 'meadow_snow', hay: 'meadow_hay', dry: 'meadow_hay', roof: 'meadow_roof', cloth: 'meadow_poppy', cloth2: 'cream',
  cloth3: 'meadow_sky', water: 'meadow_sky', paint: 'cream', metal: 'iron', glass: 'butter', cap: 'meadow_poppy', stem: 'cream',
  birch: 'cream', mark: 'meadow_stone', centre: 'meadow_sun', disc: 'meadow_wood', poppyMid: 'plum', puff: 'cream',
  lily: 'meadow_leaf', reed: 'meadow_grass', cattail: 'meadow_wood', rope: 'meadow_hay', sack: 'paper', pot: 'peach',
  holly: 'meadow_deep', frost: 'sage',
};
const P = PAL;
const fam = (id, name, cat, draft) => ({ id, name, cat, draft });

export const FAMILIES = [
  fam('oak', 'Round oak', 'trees', (s, o = {}) => tree(s, { shape: 'round', pal: P, name: 'Round oak', ...o })),
  fam('apple', 'Apple tree', 'trees', (s, o = {}) => tree(s, { shape: 'apple', pal: P, name: 'Apple tree', ...o })),
  fam('birch', 'Birch', 'trees', (s, o = {}) => tree(s, { shape: 'birch', pal: { ...P, autumn: 'meadow_gold', autumn2: 'meadow_gold' }, name: 'Birch', ...o })),
  fam('poplar', 'Poplar', 'trees', (s, o = {}) => tree(s, { shape: 'tall', pal: { ...P, autumn: 'meadow_gold', autumn2: 'meadow_autumn' }, name: 'Poplar', h: 108, ...o })),
  fam('pine', 'Lone pine', 'trees', (s, o = {}) => pine(s, { pal: P, name: 'Lone pine', ...o })),
  fam('bush', 'Flowering bush', 'bushes', (s, o = {}) => bush(s, { pal: P, kind: 'flowering', name: 'Flowering bush', ...o })),
  fam('berrybush', 'Berry bush', 'bushes', (s, o = {}) => bush(s, { pal: P, kind: 'berry', name: 'Berry bush', ...o })),
  fam('daisies', 'Daisies', 'flowers', (s, o = {}) => flowers(s, { kind: 'daisy', pal: P, petal: 'cream', name: 'Daisies', ...o })),
  fam('poppies', 'Poppies', 'flowers', (s, o = {}) => flowers(s, { kind: 'poppy', pal: P, petal: 'meadow_poppy', name: 'Poppies', ...o })),
  fam('tulips', 'Tulips', 'flowers', (s, o = {}) => flowers(s, { kind: 'tulip', pal: P, petal: 'meadow_pink', name: 'Tulips', ...o })),
  fam('bluebells', 'Bluebells', 'flowers', (s, o = {}) => flowers(s, { kind: 'bell', pal: P, petal: 'meadow_sky', name: 'Bluebells', ...o })),
  fam('sunflowers', 'Sunflowers', 'flowers', (s, o = {}) => flowers(s, { kind: 'sun', pal: P, petal: 'meadow_sun', name: 'Sunflowers', ...o })),
  fam('lavender', 'Lavender', 'flowers', (s, o = {}) => flowers(s, { kind: 'spike', pal: P, petal: 'lavender', name: 'Lavender', ...o })),
  fam('dandelions', 'Dandelion clocks', 'flowers', (s, o = {}) => flowers(s, { kind: 'puff', pal: P, name: 'Dandelion clocks', ...o })),
  fam('buttercups', 'Buttercups', 'flowers', (s, o = {}) => flowers(s, { kind: 'star', pal: P, petal: 'meadow_sun', name: 'Buttercups', n: 4, ...o })),
  fam('cosmos', 'Cosmos', 'flowers', (s, o = {}) => flowers(s, { kind: 'cosmos', pal: P, petal: 'meadow_pink', name: 'Cosmos', ...o })),
  fam('grass', 'Tall grass', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'seeds', name: 'Tall grass', ...o })),
  fam('grassflowers', 'Grass with flowers', 'grasses', (s, o = {}) => grass(s, { pal: P, extra: 'flowers', name: 'Grass with flowers', ...o })),
  fam('boulder', 'Boulder', 'rocks', (s, o = {}) => rock(s, { kind: 'boulder', pal: P, name: 'Mossy boulder', ...o })),
  fam('rockpile', 'Rock pile', 'rocks', (s, o = {}) => rock(s, { kind: 'pile', pal: P, name: 'Rock pile', ...o })),
  fam('stepping', 'Stepping stones', 'rocks', (s, o = {}) => rock(s, { kind: 'stepping', pal: P, name: 'Stepping stones', w: 50, ...o })),
  fam('log', 'Fallen log', 'logs', (s, o = {}) => log(s, { kind: 'log', pal: P, name: 'Fallen log', ...o })),
  fam('stump', 'Stump', 'logs', (s, o = {}) => log(s, { kind: 'stump', pal: P, name: 'Tree stump', ...o })),
  fam('mushrooms', 'Field mushrooms', 'mushrooms', (s, o = {}) => mushrooms(s, { pal: { ...P, cap: 'meadow_poppy' }, name: 'Field mushrooms', h: 20, ...o })),
  fam('lilies', 'Lily pads', 'water plants', (s, o = {}) => lilies(s, { pal: { ...P, bloom: 'meadow_pink' }, name: 'Lily pads', ...o })),
  fam('cattails', 'Cattails', 'water plants', (s, o = {}) => reeds(s, { pal: P, name: 'Cattails', ...o })),
  fam('picket', 'Picket fence', 'fences', (s, o = {}) => fence(s, { pal: P, style: 'picket', vine: true, name: 'Picket fence', ...o })),
  fam('railfence', 'Rail fence', 'fences', (s, o = {}) => fence(s, { pal: P, style: 'rail', name: 'Split-rail fence', ...o })),
  fam('gate', 'Garden gate', 'gates', (s, o = {}) => gate(s, { pal: P, name: 'Garden gate', arch: true, ...o })),
  fam('signpost', 'Signpost', 'signs', (s, o = {}) => sign(s, { pal: P, style: 'arrows', name: 'Signpost', ...o })),
  fam('noticeboard', 'Notice board', 'signs', (s, o = {}) => sign(s, { pal: P, style: 'board', name: 'Notice board', ...o })),
  fam('bench', 'Garden bench', 'benches', (s, o = {}) => bench(s, { pal: { ...P, paint: 'meadow_wood' }, style: 'wood', name: 'Garden bench', ...o })),
  fam('logbench', 'Log bench', 'benches', (s, o = {}) => bench(s, { pal: P, style: 'log', name: 'Log bench', ...o })),
  fam('bridge', 'Footbridge', 'bridges', (s, o = {}) => bridge(s, { pal: { ...P, paint: 'meadow_wood' }, name: 'Footbridge', ...o })),
  fam('lamp', 'Lamp post', 'lamps', (s, o = {}) => lamp(s, { pal: P, style: 'iron', name: 'Lamp post', ...o })),
  fam('crook', 'Crook lantern', 'lamps', (s, o = {}) => crookLantern(s, { pal: { ...P, paper: 'meadow_sun' }, name: 'Crook lantern', ...o })),
  fam('birdhouse', 'Birdhouse', 'birdhouses', (s, o = {}) => birdhouse(s, { pal: { ...P, paint: 'meadow_sky' }, name: 'Birdhouse', ...o })),
  fam('picnic', 'Picnic', 'picnic', (s, o = {}) => picnic(s, { pal: P, name: 'Picnic', ...o })),
  fam('swing', 'Swing', 'swings', (s, o = {}) => swing(s, { pal: { ...P, paint: 'meadow_wood', seat: 'meadow_sky' }, name: 'Swing', ...o })),
  fam('well', 'Wishing well', 'wells', (s, o = {}) => well(s, { pal: P, name: 'Wishing well', ...o })),
  fam('haycart', 'Hay cart', 'carts', (s, o = {}) => cart(s, { pal: P, load: 'hay', name: 'Hay cart', ...o })),
  fam('flowercart', 'Flower cart', 'carts', (s, o = {}) => cart(s, { pal: { ...P, paint: 'meadow_sky' }, load: 'flowers', name: 'Flower cart', ...o })),
  fam('barrel', 'Barrel', 'barrels', (s, o = {}) => barrel(s, { pal: P, name: 'Barrel', ...o })),
  fam('rainbarrel', 'Rain barrel', 'barrels', (s, o = {}) => barrel(s, { pal: P, style: 'rain', name: 'Rain barrel', ...o })),
  fam('applecrate', 'Apple crate', 'crates', (s, o = {}) => crate(s, { pal: P, load: 'fruit', name: 'Apple crate', ...o })),
  fam('bunny', 'Stone bunny', 'statues', (s, o = {}) => statue(s, { pal: P, animal: 'bunny', name: 'Stone bunny', ...o })),
  fam('arch', 'Flower arch', 'arches', (s, o = {}) => arch(s, { pal: P, name: 'Flower arch', ...o })),
  fam('haystack', 'Haystack', 'meadow', (s, o = {}) => haystack(s, { pal: P, name: 'Haystack', ...o })),
  fam('scarecrow', 'Scarecrow', 'meadow', (s, o = {}) => scarecrow(s, { pal: { ...P, cloth: 'meadow_sky', cloth2: 'meadow_poppy' }, name: 'Scarecrow', ...o })),
  fam('skep', 'Straw beehive', 'meadow', (s, o = {}) => skep(s, { pal: P, name: 'Straw beehive', ...o })),
  fam('pinwheel', 'Pinwheel', 'meadow', (s, o = {}) => pinwheel(s, { pal: { ...P, cloth: 'meadow_poppy', cloth2: 'meadow_sun', cloth3: 'meadow_sky' }, name: 'Pinwheel', ...o })),
  fam('planter', 'Flower planter', 'meadow', (s, o = {}) => planter(s, { pal: { ...P, paint: 'meadow_sky' }, name: 'Flower planter', ...o })),
];

// The saved picks: [family, seed, seasons (the first is the all-year piece; the rest its variants), extra tags,
// night variant?]. Each becomes a saved prop (and its variants).
const ALL4 = ['all', 'spring', 'summer', 'autumn', 'winter'];
export const SAVED = [
  ['oak', 3, ALL4, ['shade', 'climb']],
  ['apple', 5, ['all', 'spring', 'autumn', 'winter'], ['fruit', 'gather']],
  ['birch', 2, ['all', 'autumn', 'winter'], ['slender']],
  ['poplar', 4, ['all', 'autumn', 'winter'], ['tall']],
  ['pine', 1, ['all', 'winter'], ['evergreen']],
  ['bush', 2, ALL4, ['hide']],
  ['berrybush', 6, ['all', 'winter'], ['gather', 'berries']],
  ['daisies', 3, ['all'], ['wildflower']],
  ['poppies', 2, ['all', 'autumn'], ['wildflower']],
  ['tulips', 4, ['all'], ['garden']],
  ['bluebells', 1, ['all'], ['wildflower', 'shade']],
  ['sunflowers', 2, ['all', 'autumn'], ['tall', 'summer']],
  ['lavender', 3, ['all'], ['scented']],
  ['dandelions', 5, ['all'], ['blow', 'seeds']],
  ['buttercups', 6, ['all'], ['wildflower']],
  ['cosmos', 7, ['all'], ['wildflower']],
  ['grass', 1, ['all', 'spring', 'autumn', 'winter'], ['bend']],
  ['grassflowers', 2, ['all'], ['bend']],
  ['boulder', 2, ['all', 'winter'], ['sit']],
  ['rockpile', 3, ['all'], []],
  ['stepping', 1, ['all'], ['path']],
  ['log', 1, ['all', 'autumn', 'winter'], ['sit']],
  ['stump', 2, ['all', 'winter'], ['sit']],
  ['mushrooms', 4, ['all', 'autumn'], ['gather']],
  ['lilies', 1, ['all', 'autumn', 'winter'], ['pond']],
  ['cattails', 2, ['all', 'autumn'], ['pond', 'bend']],
  ['picket', 1, ['all', 'winter'], ['garden']],
  ['railfence', 2, ['all', 'autumn', 'winter'], ['field']],
  ['gate', 1, ['all', 'winter'], ['door', 'open']],
  ['signpost', 1, ['all', 'winter'], ['read', 'path']],
  ['noticeboard', 2, ['all'], ['read', 'quests']],
  ['bench', 1, ['all', 'autumn', 'winter'], ['sit', 'rest']],
  ['logbench', 2, ['all'], ['sit', 'rest']],
  ['bridge', 1, ['all', 'winter'], ['stream']],
  ['lamp', 1, ['all', 'winter'], ['light'], true],
  ['crook', 1, ['all'], ['light', 'path'], true],
  ['birdhouse', 1, ['all', 'winter'], ['garden']],
  ['picnic', 1, ['all'], ['eat', 'rest']],
  ['swing', 1, ['all', 'winter'], ['play', 'sit']],
  ['well', 1, ['all', 'winter'], ['water', 'wish']],
  ['haycart', 1, ['all', 'winter'], ['farm']],
  ['flowercart', 2, ['all'], ['shop', 'garden']],
  ['barrel', 1, ['all'], ['break']],
  ['rainbarrel', 2, ['all', 'winter'], ['water']],
  ['applecrate', 1, ['all'], ['break', 'fruit']],
  ['bunny', 1, ['all', 'winter'], ['garden']],
  ['arch', 1, ['all', 'autumn', 'winter'], ['garden', 'entrance']],
  ['haystack', 1, ['all', 'winter'], ['farm', 'hide']],
  ['scarecrow', 1, ['all', 'winter'], ['farm']],
  ['skep', 1, ['all'], ['farm', 'honey']],
  ['pinwheel', 1, ['all'], ['wind', 'toy']],
  ['planter', 1, ['all', 'autumn', 'winter'], ['garden']],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#8a90d0', '#f0b4c8', '#ffe0b8'],
  day: ['#78bcf0', '#b2defa', '#fff6dc'],
  golden: ['#86a8e0', '#f6c890', '#ffe6a8'],
  dusk: ['#5a4a9a', '#c87aa8', '#ffb88a'],
  night: ['#1e2052', '#38387a', '#6a5aa0'],
});
const SEASONS = {
  spring: { swap: { meadow_leaf: 'meadow_fresh', meadow_deep: 'meadow_leaf' } },
  autumn: { swap: { meadow_leaf: 'meadow_autumn', meadow_deep: 'meadow_gold', meadow_grass: 'meadow_hay', meadow_fresh: 'meadow_gold' } },
  winter: { swap: { meadow_leaf: 'meadow_snow', meadow_deep: 'meadow_snow', meadow_grass: 'meadow_snow', meadow_fresh: 'meadow_snow', meadow_hay: 'meadow_snow' } },
};
const W = 640;
export const BACKGROUNDS = [
  () => bgSet({
    id: 'rolling_meadow', name: 'Rolling meadow', theme: THEME, tags: ['open', 'hills', 'flowers'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 210, w: W, haze: 0.1, shapes: clouds(11, { w: W, n: 4, y: -120 }) },
      { id: 'mountains', depth: 0.15, scroll: 0.2, y: 235, w: W, haze: 0.55, shapes: mountains(12, { w: W, base: 20, amp: 46, ramp: 'meadow_sky', tone: 1.2, snowRamp: 'cream' }) },
      { id: 'far_hills', depth: 0.3, scroll: 0.35, y: 262, w: W, haze: 0.3, shapes: hills(13, { w: W, base: 26, amp: 14, ramp: 'meadow_grass', tone: 1.45, trees: 7, treeRamp: 'meadow_leaf', treeTone: 1.4, fields: 3, hedgeRamp: 'meadow_leaf' }) },
      { id: 'mid_hills', depth: 0.5, scroll: 0.5, y: 292, w: W, haze: 0.12, shapes: hills(14, { w: W, base: 22, amp: 16, ramp: 'meadow_grass', tone: 1.25, rim: 0.4, texture: 'leaves', K: 2, fields: 3, hedgeRamp: 'meadow_deep', patches: ['meadow_pink', 'meadow_sun', 'meadow_sun'] }) },
      { id: 'trees', depth: 0.7, scroll: 0.7, y: 318, w: W, haze: 0.05, shapes: grove(15, { w: W, n: 4, h: 92, ramp: 'meadow_leaf', ramp2: 'meadow_deep', trunkRamp: 'meadow_wood', groundRamp: 'meadow_grass', tone: 1.1, ground: 12 }) },
      { id: 'meadow', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(16, { w: W, h: 26, ramp: 'meadow_grass', tone: 1.05, flowers: 22, flowerRamps: ['meadow_pink', 'meadow_sun', 'cream', 'meadow_sky'] }) },
    ],
    fog: [{ between: ['mountains', 'far_hills'], y: 236, h: 30, colour: '#fff6e8', alpha: 0.35 }, { between: ['mid_hills', 'trees'], y: 300, h: 22, colour: '#fff6e8', alpha: 0.18 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(17, { w: W, ramp: 'meadow_shade', kind: 'grass', hang: false }) }],
  }),
  () => bgSet({
    id: 'meadow_by_the_wood', name: 'Meadow by the wood', theme: THEME, tags: ['wood edge', 'trees', 'shade'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 200, w: W, haze: 0.1, shapes: clouds(21, { w: W, n: 3, y: -110, size: 1.2 }) },
      { id: 'far_wood', depth: 0.2, scroll: 0.25, y: 250, w: W, haze: 0.5, shapes: treeline(22, { w: W, base: 18, h: 40, ramp: 'meadow_deep', tone: 1.1, pines: 0.2 }) },
      { id: 'mid_wood', depth: 0.45, scroll: 0.45, y: 286, w: W, haze: 0.14, shapes: treeline(23, { w: W, base: 20, h: 56, ramp: 'meadow_leaf', tone: 1.3, trunkRamp: 'meadow_wood', detail: 6, pines: 0.1, texture: 'leaves' }) },
      { id: 'near_trees', depth: 0.7, scroll: 0.7, y: 322, w: W, haze: 0.04, shapes: grove(24, { w: W, n: 3, h: 110, ramp: 'meadow_leaf', ramp2: 'meadow_deep', trunkRamp: 'meadow_wood', groundRamp: 'meadow_grass', tone: 1.1, kind: 'blossom', ground: 14 }) },
      { id: 'meadow', depth: 0.92, scroll: 0.92, y: 360, w: W, haze: 0, shapes: meadowBand(25, { w: W, h: 24, ramp: 'meadow_grass', tone: 1, flowers: 16, flowerRamps: ['cream', 'meadow_sun', 'meadow_pink'] }) },
    ],
    fog: [{ between: ['far_wood', 'mid_wood'], y: 262, h: 26, colour: '#f0f8e8', alpha: 0.32 }],
    foreground: [{ id: 'leaf_frame', scroll: 1.25, y: 360, w: W, shapes: frame(26, { w: W, ramp: 'meadow_shade', kind: 'leaves', hang: true }) }],
    glows: glowPoints(27, { w: W, n: 10, y0: 230, y1: 330, c: '#fff4a8', r: 9 }),
  }),
  () => bgSet({
    id: 'windy_hilltops', name: 'Windy hilltops', theme: THEME, tags: ['hills', 'farm', 'big sky'], w: W, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'high_clouds', depth: 0.03, scroll: 0.1, y: 160, w: W, haze: 0.15, shapes: clouds(31, { w: W, n: 3, y: -60, size: 0.7, alpha: 0.7 }) },
      { id: 'clouds', depth: 0.06, scroll: 0.15, y: 230, w: W, haze: 0.05, shapes: clouds(32, { w: W, n: 4, y: -120, size: 1.4 }) },
      { id: 'far_hills', depth: 0.25, scroll: 0.3, y: 255, w: W, haze: 0.32, shapes: hills(33, { w: W, base: 30, amp: 22, ramp: 'meadow_grass', tone: 1.5, K: 3, trees: 5, treeRamp: 'meadow_deep', treeTone: 1.4, look: 'pine', fields: 2, hedgeRamp: 'meadow_leaf' }) },
      { id: 'mid_hills', depth: 0.45, scroll: 0.45, y: 288, w: W, haze: 0.16, shapes: hills(34, { w: W, base: 28, amp: 20, ramp: 'meadow_fresh', tone: 1.35, K: 2, trees: 4, treeRamp: 'meadow_leaf', treeTone: 1.3, fields: 3, hedgeRamp: 'meadow_deep', patches: ['meadow_sun', 'meadow_pink'] }) },
      { id: 'near_hills', depth: 0.65, scroll: 0.65, y: 322, w: W, haze: 0.05, shapes: hills(35, { w: W, base: 18, amp: 14, ramp: 'meadow_grass', tone: 1.2, rim: 0.45, texture: 'leaves', K: 2, fields: 2, hedgeRamp: 'meadow_leaf', patches: ['meadow_sun', 'cream', 'meadow_pink'] }) },
      { id: 'meadow', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: meadowBand(36, { w: W, h: 20, ramp: 'meadow_grass', tone: 1, flowers: 26, flowerRamps: ['meadow_sun', 'meadow_sun', 'cream', 'meadow_pink'] }) },
    ],
    fog: [{ between: ['far_hills', 'mid_hills'], y: 262, h: 24, colour: '#fff8ec', alpha: 0.3 }, { between: ['mid_hills', 'near_hills'], y: 296, h: 20, colour: '#fff8ec', alpha: 0.2 }],
    foreground: [{ id: 'grass_frame', scroll: 1.35, y: 360, w: W, shapes: frame(37, { w: W, ramp: 'meadow_shade', kind: 'grass', hang: false }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('meadow_dandelion_drift', 'Dandelion seeds drifting', { ...T, dur: 6, loop: true, cat: 'ambient', size: 'big', tags: ['seeds', 'breeze'], layers: [
    ...loopDrift('feathers', { name: 'Seeds', color: '#fffaf0', core: '#d8d0c0', n: 9, s: 3.38, spread: 90, rise: 34, sway: 12, swayHz: 0.5, dur: 6, y: -20, seed: 3, a0: 0.95, a1: 0.7 }),
    ...loopDrift('feathers', { name: 'Seeds further back', color: '#fff6ea', core: '#d8d0c0', n: 6, s: 2.34, spread: 110, rise: 26, sway: 9, swayHz: 0.6, dur: 6, y: -40, seed: 7, a0: 0.6, a1: 0.4 }),
  ] }),
  fx('meadow_pollen', 'Pollen in the sunbeams', { ...T, dur: 5, loop: true, cat: 'ambient', size: 'big', tags: ['sun', 'motes'], layers: [
    ...loopDrift('motes', { name: 'Pollen', color: '#ffe9a8', core: '#fffbe8', n: 12, s: 4.42, spread: 80, rise: 12, sway: 6, swayHz: 0.4, dur: 5, y: -40, seed: 5, a0: 0.85, a1: 0.6 }),
    ...loopDrift('sparkles', { name: 'Glints', color: '#fff2c0', core: '#ffffff', n: 5, s: 2.86, spread: 70, rise: 8, dur: 5, y: -50, seed: 9, a0: 0.7, a1: 0.2 }),
  ] }),
  fx('meadow_breeze', 'Breeze through the flowers', { ...T, dur: 4.5, loop: true, cat: 'ambient', size: 'big', tags: ['wind', 'petals'], layers: [
    ...loopDrift('petals', { name: 'Petals', color: '#f4a8c4', core: '#ffe4ee', n: 8, s: 3.9, spread: 100, fall: 18, sway: 16, swayHz: 0.7, dur: 4.5, y: -50, seed: 4, spin: 1.4 }),
    ...loopDrift('petals', { name: 'Yellow petals', color: '#f7e27a', core: '#fffbe0', n: 5, s: 3.38, spread: 90, fall: 14, sway: 14, swayHz: 0.8, dur: 4.5, y: -46, seed: 8, spin: 1.8 }),
  ] }),
  fx('meadow_sunbeam', 'Sunbeam', { ...T, dur: 6, loop: true, cat: 'ambient', size: 'big', tags: ['light', 'sun'], layers: [
    glow({ name: 'Beam', y: -60, squash: 2.8, s0: 26, s1: 30, a0: 0.28, a1: 0.18, color: '#fff2b0', core: '#fffbe8', t1: 6 }),
    ...loopDrift('motes', { name: 'Motes in the beam', color: '#fff2c0', core: '#ffffff', n: 8, s: 3.12, spread: 18, rise: 30, sway: 4, swayHz: 0.3, dur: 6, y: -30, seed: 2, squash: 2.4, a0: 0.8, a1: 0.5 }),
  ] }),
  fx('meadow_petal_shower', 'Petal shower', { ...T, dur: 5, loop: true, cat: 'weather', size: 'big', tags: ['petals', 'spring'], layers: [
    ...loopDrift('petals', { name: 'Petals', color: '#f8b8cc', core: '#fff0f4', n: 14, s: 4.16, spread: 140, fall: 60, sway: 14, swayHz: 0.6, dur: 5, y: -120, seed: 12, spin: 1.6 }),
    ...loopDrift('petals', { name: 'White petals', color: '#fffaf2', core: '#ffe9f0', n: 8, s: 3.38, spread: 150, fall: 52, sway: 12, swayHz: 0.7, dur: 5, y: -130, seed: 14, spin: 2 }),
  ] }),
  fx('meadow_bloom_burst', 'Meadow bloom', { ...T, dur: 0.9, cat: 'magic', element: 'nature', size: 'hit', tags: ['flowers', 'burst'], layers: [
    glow({ name: 'Core', t0: 0, t1: 0.34, y: -24, s0: 6, s1: 28, a0: 1, a1: 0, color: '#bfe68a', core: '#f6ffe8' }),
    bloomL({ t0: 0, t1: 0.5, y: -24, n: 6, s0: 6, s1: 24, a0: 1, a1: 0, open: 0.6, color: '#f4a8c4', r0: 10, r1: 70 }),
    ring({ t0: 0.03, t1: 0.55, y: -24, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 5, color: '#bfe68a', core: '#ffffff' }),
    drift('petals', { name: 'Petals out', color: '#f4a8c4', core: '#ffe4ee', n: 8, s: 4, spread: 38, fall: 22, sway: 6, dur: 0.9, t0: 0.04, y: -24, seed: 21, stagger: 0.2, a0: 1, a1: 0.8 }),
    sparkles({ t0: 0.1, t1: 0.9, y: -24, n: 6, s0: 3, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 30, rise: 6, color: '#fff2c0', core: '#ffffff', seed: 23 }),
  ] }),
  fx('meadow_dandelion_puff', 'Dandelion puff', { ...T, dur: 1.2, cat: 'feedback', element: 'wind', size: 'tap', tags: ['seeds', 'blow'], layers: [
    glow({ name: 'Soft burst', t0: 0, t1: 0.45, y: -10, s0: 5, s1: 16, a0: 0.8, a1: 0, color: '#fffaf0', core: '#ffffff' }),
    drift('motes', { name: 'Fluff', color: '#fffaf0', core: '#ffffff', n: 6, s: 4, spread: 16, rise: 6, sway: 3, dur: 0.6, y: -10, seed: 5, stagger: 0.1, a0: 0.9, a1: 0 }),
    drift('feathers', { name: 'Seeds flung', color: '#fffaf0', core: '#d8d0c0', n: 8, s: 2.4, spread: 34, rise: 16, sway: 7, swayHz: 1, dur: 1.2, y: -12, seed: 31, stagger: 0.15, a0: 1, a1: 0.5 }),
  ] }),
  fx('meadow_clover_luck', 'Lucky clover', { ...T, dur: 1.1, cat: 'pickup', element: 'nature', size: 'hit', tags: ['luck', 'gather'], layers: [
    glow({ name: 'Green glow', t0: 0, t1: 0.6, y: -16, s0: 8, s1: 24, a0: 0.9, a1: 0, color: '#9ee08a', core: '#f4ffe8' }),
    star({ t0: 0.04, t1: 0.36, y: -18, n: 4, s0: 5, s1: 20, a0: 1, a1: 0, color: '#d8f8c0', r0: 0, r1: 30 }),
    ring({ t0: 0.08, t1: 0.7, y: -4, squash: 0.35, s0: 6, s1: 30, a0: 0.8, a1: 0, thick: 4, color: '#9ee08a', core: '#ffffff' }),
    sparkles({ t0: 0.1, t1: 1.1, y: -14, n: 7, s0: 3.2, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 22, rise: 26, color: '#c8f0b0', core: '#ffffff', seed: 41 }),
  ] }),
];
