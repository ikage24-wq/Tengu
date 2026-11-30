// The cozy village's generators (docs/library.md): warm windows, flower boxes. Its palette (made the Colours
// tool's way from its key colours: peach tile roofs, mint shutters and doors, cream plaster, and the woods,
// stones, greens and blooms that go with them), its prop families (the towns kit with the village's colours and
// styles: thatched, tiled, stone, gable-front and tall cottages, the well and the square's fountain, lamp posts,
// benches, fences and gates, signs, planters, barrels, a bicycle, gnomes...), the saved picks (family, seed,
// seasons, tags, night), its backgrounds and its effects. Every family drafts from a seed (the same seed, the same
// piece; never Math.random).
import { paletteOf } from './kit.js';
import { cottage } from './kithome.js';
import { well, fountain, pump, lampPost, bench, fence, gate, hangingSign, signpost, postBox, noticeBoard } from './kitstreet.js';
import { planter, hangingBasket, barrels, crates, cart, wheelbarrow, bicycle, gnome, woodpile, birdbath, topiary, streetTree, phoneBox, weathervane, churns, stoop, hedge } from './kitgarden.js';
import { townSkies, TOWN_SKY, townLights, houseRow, streetBits, buntingFrame, streetFrame, hills, clouds, meadowBand, frame, bgSet } from './kitbg.js';
import { fx, loopDrift, glow, ring, sparkles, field, icons, glyph, halo, ripples, smoke } from './kitfx.js';

export const THEME = 'village';
export const PALETTE = paletteOf('village', {
  roof: '#f2a86a',
  mint: '#8ad0a8',
  plaster: [36, 0.4, 0.66],
  wood: [30, 0.5, 0.56],
  beam: [16, 0.36, 0.42],
  stone: [36, 0.1, 0.56],
  slate: [214, 0.24, 0.56],
  thatch: [40, 0.75, 0.55],
  brick: [356, 0.48, 0.6],
  leaf: [128, 0.38, 0.5],
  bloom: [334, 0.7, 0.68],
  sun: [50, 0.95, 0.6],
  autumn: [22, 0.8, 0.56],
  snow: [220, 0.25, 0.66],
  shade: [252, 0.24, 0.4],
});
export const PAL = {
  wall: 'village_plaster', roof: 'village_roof', thatch: 'village_thatch', slate: 'village_slate', trim: 'cream',
  shutter: 'village_mint', door: 'village_mint', beam: 'village_beam', stone: 'village_stone', brick: 'village_brick',
  glass: 'sky', curtain: 'rose', leaf: 'village_leaf', ever: 'village_leaf', hedge: 'village_leaf', bloom: 'village_bloom',
  bloom2: 'village_sun', box: 'village_wood', wood: 'village_wood', bark: 'village_beam', metal: 'iron', brass: 'brass',
  pot: 'peach', pot2: 'sky', autumn: 'village_autumn', autumn2: 'village_sun', snow: 'village_snow', berry: 'coral',
  pumpkin: 'village_autumn', step: 'village_stone', paint: 'village_mint', picket: 'cream', water: 'sky', rope: 'sand',
  fruit: 'coral', fruit2: 'village_sun', veg: 'village_leaf', hay: 'village_thatch', can: 'village_mint',
  logEnd: 'oak', post: 'coral', mailbox: 'village_mint', flag: 'village_sun', phone: 'village_mint', bike: 'sky',
  saddle: 'village_beam', bread: 'oak', gnomeCoat: 'sky', gnomeHat: 'coral', skin: 'peach', boot: 'village_beam',
  churn: 'slate', iconA: 'village_sun', iconB: 'cream', signBoard: 'village_wood', signPaint: 'cream',
  cartWood: 'village_mint', cartTrim: 'village_sun', barrow: 'village_mint', tyre: 'iron', blossom: 'village_bloom',
  lavender: 'lavender', cork: 'sand', ribbon: 'coral', vane: 'iron', crate: 'village_wood', barrel: 'village_wood',
};
const P = PAL;
// A family: its draft(seed, params, opts) draws the item; opts { season } or { time: 'night' } for its variants.
const fam = (id, name, cat, make, { seasons = [], night = false } = {}) => ({
  id, name, cat, kind: 'prop', seasons, night,
  draft: (seed, params, opts = {}) => ({ ...make(seed, { season: opts.season ?? 'all', night: opts.time === 'night' || !!opts.night }), family: id, seed }),
});
const AW = ['autumn', 'winter'];
const W = ['winter'];
const SAW = ['spring', 'autumn', 'winter'];

export const FAMILIES = [
  fam('thatch_cottage', 'Thatched cottage', 'houses', (s, o) => cottage(s, { pal: P, style: 'thatch', name: 'Thatched cottage', ...o }), { seasons: AW, night: true }),
  fam('tile_cottage', 'Tiled cottage', 'houses', (s, o) => cottage(s, { pal: P, style: 'tile', name: 'Tiled cottage', ...o }), { seasons: AW, night: true }),
  fam('stone_cottage', 'Stone cottage', 'houses', (s, o) => cottage(s, { pal: P, style: 'stone', name: 'Stone cottage', ...o }), { seasons: AW, night: true }),
  fam('gable_cottage', 'Gable cottage', 'houses', (s, o) => cottage(s, { pal: P, style: 'gable', name: 'Gable cottage', ...o }), { seasons: AW, night: true }),
  fam('townhouse', 'Townhouse', 'houses', (s, o) => cottage(s, { pal: { ...P, wall: 'village_brick' }, style: 'townhouse', name: 'Townhouse', ...o }), { seasons: AW, night: true }),
  fam('well', 'Wishing well', 'wells', (s, o) => well(s, { pal: P, ...o }), { seasons: AW }),
  fam('fountain', 'Square fountain', 'fountains', (s, o) => fountain(s, { pal: P, name: 'Square fountain', ...o }), { seasons: W }),
  fam('pump', 'Water pump', 'wells', (s, o) => pump(s, { pal: { ...P, pump: 'village_mint' }, ...o }), { seasons: W }),
  fam('lamp', 'Lamp post', 'lamps', (s, o) => lampPost(s, { pal: P, style: 'classic', ...o }), { seasons: W, night: true }),
  fam('crook_lamp', 'Crook lamp', 'lamps', (s, o) => lampPost(s, { pal: P, style: 'crook', name: 'Crook lamp', ...o }), { seasons: W, night: true }),
  fam('twin_lamp', 'Twin lamp with flowers', 'lamps', (s, o) => lampPost(s, { pal: P, style: 'twin', name: 'Twin lamp with flowers', ...o }), { seasons: AW, night: true }),
  fam('iron_bench', 'Iron bench', 'benches', (s, o) => bench(s, { pal: P, style: 'iron', name: 'Iron bench', ...o }), { seasons: AW }),
  fam('painted_bench', 'Painted bench', 'benches', (s, o) => bench(s, { pal: P, style: 'painted', name: 'Painted bench', ...o }), { seasons: W }),
  fam('stone_bench', 'Stone bench', 'benches', (s, o) => bench(s, { pal: P, style: 'stone', name: 'Stone bench', ...o }), { seasons: W }),
  fam('picket', 'Picket fence', 'fences', (s, o) => fence(s, { pal: P, style: 'picket', name: 'Picket fence with roses', ...o }), { seasons: AW }),
  fam('stone_wall', 'Stone wall', 'fences', (s, o) => fence(s, { pal: P, style: 'stone', name: 'Low stone wall', ...o }), { seasons: AW }),
  fam('railings', 'Railings', 'fences', (s, o) => fence(s, { pal: P, style: 'iron', name: 'Railings', ...o }), { seasons: W }),
  fam('gate', 'Garden gate', 'gates', (s, o) => gate(s, { pal: P, name: 'Gate under a rose arch', ...o }), { seasons: AW }),
  fam('inn_sign', 'Inn sign', 'signs', (s, o) => hangingSign(s, { pal: P, icon: 'mug', shape: 'board', name: 'Inn sign', ...o }), { seasons: W }),
  fam('bakery_sign', 'Bakery sign', 'signs', (s, o) => hangingSign(s, { pal: { ...P, iconA: 'oak' }, icon: 'bread', shape: 'scallop', name: 'Bakery sign', ...o }), { seasons: W }),
  fam('florist_sign', 'Florist sign', 'signs', (s, o) => hangingSign(s, { pal: { ...P, signBoard: 'village_mint', iconA: 'village_bloom' }, icon: 'flower', shape: 'oval', name: 'Florist sign', ...o }), { seasons: W }),
  fam('signpost', 'Signpost', 'signs', (s, o) => signpost(s, { pal: P, ...o }), { seasons: AW }),
  fam('pillar_box', 'Pillar box', 'post', (s, o) => postBox(s, { pal: P, style: 'pillar', ...o }), { seasons: W }),
  fam('mailbox', 'Mailbox', 'post', (s, o) => postBox(s, { pal: P, style: 'mailbox', ...o }), { seasons: AW }),
  fam('notice_board', 'Notice board', 'signs', (s, o) => noticeBoard(s, { pal: P, ...o }), { seasons: W }),
  fam('barrel_planter', 'Half-barrel planter', 'planters', (s, o) => planter(s, { pal: P, style: 'barrel', name: 'Half-barrel planter', ...o }), { seasons: SAW }),
  fam('trough', 'Stone trough', 'planters', (s, o) => planter(s, { pal: P, style: 'trough', name: 'Stone trough of lavender', ...o }), { seasons: AW }),
  fam('urn', 'Stone urn', 'planters', (s, o) => planter(s, { pal: P, style: 'urn', name: 'Stone urn', ...o }), { seasons: AW }),
  fam('hanging_basket', 'Hanging basket', 'planters', (s, o) => hangingBasket(s, { pal: P, ...o }), { seasons: AW }),
  fam('barrels', 'Barrels', 'barrels', (s, o) => barrels(s, { pal: P, style: 'pair', name: 'Stacked barrels', ...o })),
  fam('rain_barrel', 'Rain barrel', 'barrels', (s, o) => barrels(s, { pal: P, style: 'rain', name: 'Rain barrel and can', ...o }), { seasons: W }),
  fam('apple_crates', 'Apple crates', 'crates', (s, o) => crates(s, { pal: P, load: 'apples', stack: true, name: 'Crates of apples', ...o })),
  fam('veg_crate', 'Vegetable crate', 'crates', (s, o) => crates(s, { pal: P, load: 'cabbages', name: 'Crate of cabbages', ...o })),
  fam('flower_cart', 'Flower cart', 'carts', (s, o) => cart(s, { pal: P, load: 'flowers', name: 'Flower cart', ...o }), { seasons: AW }),
  fam('wheelbarrow', 'Wheelbarrow', 'garden', (s, o) => wheelbarrow(s, { pal: P, load: 'flowers', name: 'Wheelbarrow of flowers', ...o }), { seasons: W }),
  fam('bicycle', 'Bicycle', 'street', (s, o) => bicycle(s, { pal: P, ...o }), { seasons: AW }),
  fam('gnome_lantern', 'Gnome with a lantern', 'statues', (s, o) => gnome(s, { pal: P, holds: 'lantern', name: 'Gnome with a lantern', ...o }), { seasons: W, night: true }),
  fam('gnome_spade', 'Gnome with a spade', 'statues', (s, o) => gnome(s, { pal: { ...P, gnomeCoat: 'village_mint', gnomeHat: 'village_bloom' }, holds: 'spade', name: 'Gnome with a spade', ...o }), { seasons: W }),
  fam('woodpile', 'Wood pile', 'yard', (s, o) => woodpile(s, { pal: P, ...o }), { seasons: W }),
  fam('birdbath', 'Bird bath', 'garden', (s, o) => birdbath(s, { pal: P, ...o }), { seasons: AW }),
  fam('topiary_ball', 'Topiary balls', 'planters', (s, o) => topiary(s, { pal: P, style: 'ball', name: 'Topiary balls', ...o }), { seasons: AW }),
  fam('topiary_spiral', 'Topiary spiral', 'planters', (s, o) => topiary(s, { pal: P, style: 'spiral', name: 'Topiary spiral', ...o }), { seasons: W }),
  fam('topiary_tiers', 'Topiary tiers', 'planters', (s, o) => topiary(s, { pal: { ...P, box: 'village_mint' }, style: 'tiers', name: 'Topiary tiers', ...o }), { seasons: W }),
  fam('street_tree', 'Street tree', 'trees', (s, o) => streetTree(s, { pal: P, ...o }), { seasons: SAW }),
  fam('phone_box', 'Telephone box', 'street', (s, o) => phoneBox(s, { pal: P, ...o }), { seasons: W, night: true }),
  fam('weathervane', 'Weather vane', 'street', (s, o) => weathervane(s, { pal: P, ...o }), { seasons: W }),
  fam('churns', 'Milk churns', 'yard', (s, o) => churns(s, { pal: P, ...o }), { seasons: W }),
  fam('stoop', 'Front steps', 'street', (s, o) => stoop(s, { pal: P, ...o }), { seasons: W }),
  fam('hedge', 'Hedge', 'garden', (s, o) => hedge(s, { pal: P, ...o }), { seasons: AW }),
];

// The saved picks: [family, seed, seasons (the first the all-year piece, the rest its variants), extra tags,
// night look?].
const A = (...s) => ['all', ...s];
export const SAVED = [
  ['thatch_cottage', 1, A('autumn', 'winter'), ['home'], true],
  ['thatch_cottage', 2, A('winter'), ['home'], true],
  ['tile_cottage', 2, A('autumn', 'winter'), ['home'], true],
  ['stone_cottage', 1, A('autumn', 'winter'), ['home'], true],
  ['gable_cottage', 1, A('autumn', 'winter'), ['home'], true],
  ['townhouse', 1, A('autumn', 'winter'), ['home'], true],
  ['well', 1, A('autumn', 'winter'), []],
  ['fountain', 1, A('winter'), []],
  ['pump', 1, A('winter'), []],
  ['lamp', 1, A('winter'), [], true],
  ['crook_lamp', 1, A('winter'), [], true],
  ['twin_lamp', 1, A('autumn', 'winter'), [], true],
  ['iron_bench', 1, A('autumn', 'winter'), []],
  ['painted_bench', 1, A('winter'), []],
  ['stone_bench', 1, A('winter'), []],
  ['picket', 1, A('autumn', 'winter'), []],
  ['stone_wall', 1, A('autumn', 'winter'), []],
  ['railings', 1, A('winter'), []],
  ['gate', 1, A('autumn', 'winter'), []],
  ['inn_sign', 1, A('winter'), ['inn']],
  ['bakery_sign', 1, A('winter'), ['bakery']],
  ['florist_sign', 1, A('winter'), ['florist']],
  ['signpost', 1, A('winter'), []],
  ['pillar_box', 1, A('winter'), []],
  ['mailbox', 1, A('autumn', 'winter'), []],
  ['notice_board', 1, A('winter'), []],
  ['barrel_planter', 1, A('spring', 'autumn', 'winter'), []],
  ['trough', 1, A('autumn', 'winter'), []],
  ['urn', 1, A('autumn', 'winter'), []],
  ['hanging_basket', 1, A('autumn', 'winter'), []],
  ['barrels', 1, A(), []],
  ['rain_barrel', 1, A('winter'), []],
  ['apple_crates', 1, A(), ['fruit']],
  ['veg_crate', 1, A(), ['vegetables']],
  ['flower_cart', 1, A('autumn', 'winter'), []],
  ['wheelbarrow', 1, A('winter'), []],
  ['bicycle', 1, A('autumn', 'winter'), []],
  ['gnome_lantern', 1, A('winter'), [], true],
  ['gnome_spade', 1, A('winter'), []],
  ['woodpile', 1, A('winter'), []],
  ['birdbath', 1, A('autumn', 'winter'), []],
  ['topiary_ball', 1, A('autumn', 'winter'), []],
  ['topiary_spiral', 1, A('winter'), []],
  ['topiary_tiers', 1, A('winter'), []],
  ['street_tree', 1, A('spring', 'autumn', 'winter'), []],
  ['phone_box', 1, A('winter'), [], true],
  ['weathervane', 1, A('winter'), []],
  ['churns', 1, A('winter'), []],
  ['stoop', 1, A('winter'), []],
  ['hedge', 1, A('autumn', 'winter'), []],
];
// ---------- backgrounds ----------
const SKY = townSkies(TOWN_SKY);
// (seasons: fresh green in spring, the trees gold and the grass dry in autumn, snow on every roof and lawn in
// winter; the grass is moss so it turns apart from the trees)
const SEASONS = {
  spring: { swap: { village_leaf: 'leaf' } },
  autumn: { swap: { village_leaf: 'village_autumn', moss: 'sand' } },
  winter: { swap: { village_leaf: 'village_snow', moss: 'village_snow', village_roof: 'village_snow', village_thatch: 'village_snow', village_slate: 'village_snow', village_bloom: 'village_snow', village_sun: 'village_snow' } },
};
const BW = 640;
const WALLS = ['village_plaster', 'cream', 'village_plaster', 'peach'];
const ROOFS = ['village_roof', 'village_slate', 'village_roof', 'village_brick'];
function lane() {
  const far = houseRow(41, { w: BW, n: 10, h: [22, 34], walls: WALLS, roofs: ROOFS, thatch: 'village_thatch', detail: 0, trees: 0.25, leaf: 'village_leaf', trunk: 'village_beam', ground: 'moss', groundTone: 1.3, tower: true, layer: 'far_town', brick: 'village_brick' });
  const mid = houseRow(42, { w: BW, n: 6, h: [40, 56], walls: WALLS, roofs: ROOFS, thatch: 'village_thatch', doors: ['village_mint', 'village_wood', 'village_bloom'], detail: 2, trees: 0.2, leaf: 'village_leaf', trunk: 'village_beam', ground: 'moss', groundTone: 1.1, layer: 'mid_town', bloom: 'village_bloom', brick: 'village_brick' });
  const near = streetBits(43, { w: BW, cobble: 'village_stone', wall: 'village_stone', leaf: 'village_leaf', bloom: 'village_bloom', bloom2: 'village_sun', wood: 'village_wood', lamps: 2, layer: 'lane' });
  return bgSet({
    id: 'village_lane', name: 'Village lane', theme: THEME, tags: ['street', 'houses', 'cobbles'], w: BW, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.1, y: 200, w: BW, haze: 0.1, shapes: clouds(44, { w: BW, n: 4, y: -110 }) },
      { id: 'far_hills', depth: 0.18, scroll: 0.2, y: 236, w: BW, haze: 0.5, shapes: hills(45, { w: BW, base: 22, amp: 16, ramp: 'moss', tone: 1.4, trees: 6, treeRamp: 'village_leaf', treeTone: 1.4, fields: 2, hedgeRamp: 'village_leaf' }) },
      { id: 'far_town', depth: 0.32, scroll: 0.32, y: 262, w: BW, haze: 0.3, shapes: far.shapes },
      { id: 'mid_town', depth: 0.6, scroll: 0.6, y: 316, w: BW, haze: 0.08, shapes: mid.shapes },
      { id: 'lane', depth: 0.88, scroll: 0.88, y: 352, w: BW, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far_hills', 'far_town'], y: 250, h: 26, colour: '#fff4e8', alpha: 0.3 }, { between: ['far_town', 'mid_town'], y: 284, h: 24, colour: '#fff4e8', alpha: 0.22 }],
    foreground: [{ id: 'bunting', scroll: 1.25, y: 360, w: BW, shapes: buntingFrame(46, { w: BW, y: -326, ramps: ['village_shade'] }) }],
    lights: townLights([...far.wins, ...mid.wins, ...near.wins], { seed: 47 }),
  });
}
function green() {
  const far = houseRow(51, { w: BW, n: 7, h: [22, 30], walls: WALLS, roofs: ['village_thatch', 'village_roof'], kinds: ['thatch', 'side'], thatch: 'village_thatch', detail: 0, trees: 0.45, leaf: 'village_leaf', trunk: 'village_beam', layer: 'cottages' });
  const mid = houseRow(52, { w: BW, n: 5, h: [34, 44], walls: WALLS, roofs: ['village_thatch', 'village_roof', 'village_slate'], kinds: ['thatch', 'gable', 'side'], thatch: 'village_thatch', doors: ['village_mint', 'village_wood'], detail: 1, trees: 0.4, leaf: 'village_leaf', trunk: 'village_beam', ground: 'moss', groundTone: 1.2, layer: 'green_houses', bloom: 'village_bloom' });
  return bgSet({
    id: 'village_green', name: 'Village green', theme: THEME, tags: ['green', 'cottages', 'countryside'], w: BW, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'clouds', depth: 0.05, scroll: 0.12, y: 210, w: BW, haze: 0.08, shapes: clouds(53, { w: BW, n: 5, y: -120, size: 1.1 }) },
      { id: 'far_hills', depth: 0.15, scroll: 0.18, y: 232, w: BW, haze: 0.55, shapes: hills(54, { w: BW, base: 30, amp: 22, ramp: 'moss', tone: 1.5, K: 3, trees: 5, treeRamp: 'village_leaf', treeTone: 1.5, fields: 3, hedgeRamp: 'village_leaf' }) },
      { id: 'mid_hills', depth: 0.3, scroll: 0.32, y: 262, w: BW, haze: 0.3, shapes: hills(55, { w: BW, base: 20, amp: 12, ramp: 'moss', tone: 1.3, K: 2, fields: 2, hedgeRamp: 'village_leaf', patches: ['village_sun', 'village_bloom'] }) },
      { id: 'cottages', depth: 0.42, scroll: 0.42, y: 268, w: BW, haze: 0.2, shapes: far.shapes },
      { id: 'green_houses', depth: 0.62, scroll: 0.62, y: 312, w: BW, haze: 0.06, shapes: mid.shapes },
      { id: 'green', depth: 0.9, scroll: 0.9, y: 360, w: BW, haze: 0, shapes: meadowBand(56, { w: BW, h: 24, ramp: 'moss', tone: 1.05, flowers: 20, flowerRamps: ['village_bloom', 'village_sun', 'cream'] }) },
    ],
    fog: [{ between: ['far_hills', 'mid_hills'], y: 244, h: 26, colour: '#fff6ea', alpha: 0.32 }, { between: ['cottages', 'green_houses'], y: 290, h: 22, colour: '#fff6ea', alpha: 0.18 }],
    foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: BW, shapes: frame(57, { w: BW, ramp: 'village_shade', kind: 'grass', hang: true }) }],
    lights: townLights([...far.wins, ...mid.wins], { seed: 58 }),
  });
}
function rooftops() {
  const far = houseRow(61, { w: BW, n: 12, h: [20, 30], walls: WALLS, roofs: ROOFS, thatch: 'village_thatch', detail: 0, trees: 0.15, leaf: 'village_leaf', trunk: 'village_beam', ground: 'village_slate', groundTone: 1.6, tower: true, layer: 'far_roofs', brick: 'village_brick' });
  const mid = houseRow(62, { w: BW, n: 10, h: [34, 48], walls: WALLS, roofs: ROOFS, thatch: 'village_thatch', detail: 1, trees: 0.1, leaf: 'village_leaf', trunk: 'village_beam', ground: 'village_slate', groundTone: 1.7, layer: 'mid_roofs', brick: 'village_brick' });
  const near = houseRow(63, { w: BW, n: 6, h: [56, 70], walls: WALLS, roofs: ['village_roof', 'village_slate', 'village_brick'], kinds: ['side', 'gable'], thatch: 'village_thatch', doors: ['village_mint', 'village_wood'], detail: 2, trees: 0, leaf: 'village_leaf', trunk: 'village_beam', ground: 'village_stone', groundTone: 1.2, layer: 'near_roofs', bloom: 'village_bloom', brick: 'village_brick' });
  return bgSet({
    id: 'village_rooftops', name: 'Over the rooftops', theme: THEME, tags: ['rooftops', 'chimneys', 'evening'], w: BW, sky: SKY, seasons: SEASONS,
    layers: [
      { id: 'high_clouds', depth: 0.03, scroll: 0.1, y: 150, w: BW, haze: 0.15, shapes: clouds(64, { w: BW, n: 3, y: -60, size: 0.7, alpha: 0.7 }) },
      { id: 'far_hills', depth: 0.12, scroll: 0.16, y: 214, w: BW, haze: 0.55, shapes: hills(65, { w: BW, base: 16, amp: 12, ramp: 'moss', tone: 1.5, trees: 4, treeRamp: 'village_leaf', treeTone: 1.5 }) },
      { id: 'far_roofs', depth: 0.28, scroll: 0.28, y: 240, w: BW, haze: 0.35, shapes: far.shapes },
      { id: 'mid_roofs', depth: 0.5, scroll: 0.5, y: 286, w: BW, haze: 0.14, shapes: mid.shapes },
      { id: 'near_roofs', depth: 0.8, scroll: 0.8, y: 360, w: BW, haze: 0, shapes: near.shapes },
    ],
    fog: [{ between: ['far_hills', 'far_roofs'], y: 226, h: 22, colour: '#f8eef6', alpha: 0.3 }, { between: ['far_roofs', 'mid_roofs'], y: 262, h: 26, colour: '#f8eef6', alpha: 0.26 }],
    foreground: [{ id: 'street_frame', scroll: 1.3, y: 360, w: BW, shapes: streetFrame(66, { w: BW, ramp: 'village_shade' }) }],
    lights: townLights([...far.wins, ...mid.wins, ...near.wins], { seed: 67 }),
  });
}
export const BACKGROUNDS = [lane, green, rooftops];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  smoke({ id: 'village_chimney_smoke', name: 'Chimney smoke', theme: THEME, tags: ['house', 'cosy'] }),
  fx('village_window_glow', 'Warm window glow', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'holy', size: 'hit', tags: ['night', 'window', 'cosy'], layers: [
    halo({ name: 'Glow', t1: 4, y: -22, s0: 30, s1: 30, a0: 0.8, a1: 0.8, pulse: 0.12, cycles: 2, color: '#ffd890', core: '#fff4d8', squash: 1.15 }),
    field({ name: 'Warm motes', t1: 4, y: -22, n: 7, w: 50, h: 50, cycles: -1, s0: 2.6, s1: 2.6, shape: 'mote', color: '#ffe2a0', core: '#ffffff', twinkle: 0.5, twK: 2, sway: 3, seed: 3 }),
  ] }),
  fx('village_box_petals', 'Petals off the flower boxes', { ...T, dur: 5, loop: true, cat: 'ambient', size: 'big', tags: ['petals', 'flowers', 'breeze'], layers: [
    ...loopDrift('petals', { name: 'Pink petals', color: '#f4a0c0', core: '#ffe4ee', n: 9, s: 4.8, spread: 110, fall: 40, sway: 14, swayHz: 0.6, dur: 5, y: -90, seed: 4, spin: 1.4 }),
    ...loopDrift('petals', { name: 'Yellow petals', color: '#f8dc60', core: '#fffbe0', n: 6, s: 4, spread: 100, fall: 34, sway: 12, swayHz: 0.7, dur: 5, y: -86, seed: 8, spin: 1.8 }),
  ] }),
  fx('village_lamp_glow', 'Lamp glow', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'holy', size: 'hit', tags: ['night', 'lamp', 'light'], layers: [
    halo({ name: 'Lamp halo', t1: 3, y: -30, s0: 34, s1: 34, a0: 0.85, a1: 0.85, pulse: 0.06, cycles: 3, color: '#ffd890', core: '#fff8e0' }),
    field({ name: 'Glints', t1: 3, y: -30, n: 5, w: 40, h: 40, cycles: -1, s0: 3.4, s1: 3.4, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', twinkle: 0.8, twK: 3, seed: 6 }),
  ] }),
  fx('village_wish', 'A wish in the well', { ...T, dur: 1.4, cat: 'feedback', element: 'water', size: 'hit', tags: ['well', 'coin', 'wish'], layers: [
    glyph({ name: 'Coin falls', t0: 0, t1: 0.55, y: -40, dy: 34, go: 1, tease: 'in', s0: 4.5, s1: 4.5, a0: 1, a1: 1, shape: 'coin', flip: 2, color: '#f8d060', core: '#fff6c8' }),
    ripples({ name: 'Ripples', t0: 0.5, t1: 1.3, y: -4, n: 3, s0: 4, s1: 22, a0: 0.9, a1: 0, squash: 0.3, stagger: 0.3, color: '#bfe4f8', core: '#ffffff' }),
    icons({ name: 'Wish sparkles', t0: 0.55, t1: 1.4, y: -8, n: 7, s0: 3, s1: 2.4, a0: 1, a1: 0.4, spread0: 2, spread1: 20, rise: 22, cone: 120, aim: -90, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: 9 }),
    glyph({ name: 'Heart', t0: 0.8, t1: 1.4, y: -30, s0: 2, s1: 5, a0: 1, a1: 0, bob: 2, shape: 'heart', color: '#f490b4', core: '#ffe4ee' }),
  ] }),
  fx('village_doorbell', 'Doorbell', { ...T, dur: 1.1, cat: 'feedback', element: 'holy', size: 'tap', tags: ['door', 'bell', 'visit'], layers: [
    ring({ t0: 0, t1: 0.5, y: -12, s0: 4, s1: 20, a0: 0.9, a1: 0, thick: 3.5, color: '#ffe08a', core: '#ffffff' }),
    icons({ name: 'Notes', t0: 0.02, t1: 1.1, y: -12, n: 4, s0: 5.2, s1: 4.4, a0: 1, a1: 0.3, spread0: 2, spread1: 14, rise: 18, cone: 90, aim: -90, sway: 3, shape: ['note', 'notes'], colors: ['#f490b4', '#8ad0a8'], core: '#ffffff', seed: 12 }),
  ] }),
  fx('village_letter', 'A letter for you', { ...T, dur: 1.2, cat: 'pickup', element: 'holy', size: 'hit', tags: ['post', 'letter', 'quest'], layers: [
    glow({ name: 'Soft burst', t0: 0, t1: 0.5, y: -16, s0: 4, s1: 20, a0: 0.8, a1: 0, color: '#fff2c0', core: '#ffffff' }),
    glyph({ name: 'Letter', t0: 0, t1: 1.2, y: -18, s0: 4, s1: 9, a0: 1, a1: 0, bob: 2, wobble: 6, shape: 'scroll', color: '#fbf3df', core: '#ffffff' }),
    sparkles({ t0: 0.1, t1: 1.1, y: -18, n: 6, s0: 3, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 22, rise: 10, color: '#fff2c0', core: '#ffffff', seed: 14 }),
  ] }),
  fx('village_hello', 'Friendly hello', { ...T, dur: 1.3, cat: 'feedback', element: 'holy', size: 'tap', tags: ['greet', 'hearts', 'friends'], layers: [
    icons({ name: 'Hearts', t0: 0, t1: 1.3, y: -20, n: 4, s0: 5, s1: 4.2, a0: 1, a1: 0.2, spread0: 2, spread1: 10, rise: 22, cone: 70, aim: -90, sway: 3, shape: 'heart', colors: ['#f490b4', '#f8b0c8'], core: '#ffe4ee', seed: 16 }),
    glow({ name: 'Warmth', t0: 0, t1: 0.7, y: -20, s0: 4, s1: 18, a0: 0.75, a1: 0, color: '#ffd8e4', core: '#ffffff' }),
  ] }),
];
