// Mini city's generators (docs/library.md, pack 12 City life): a model-railway town, everything tiny. Its palette
// (made the Colours tool's way from its key colours: flock green, the board's cream, model blue, and the toy roofs,
// walls, pines, ballast and paint), its prop families (model trees, tiny houses, a chapel, a station, track
// pieces, a steam engine and its carriages, signals, a tunnel, bridges, a windmill, a mirror pond, little models of
// the city's lamp posts, benches, cars and buses on flock bases; and the giant hobby things: a paint pot, a glue
// tube, the controller, a pencil pot, the kit's box), the saved picks, its backgrounds and its effects. Every family
// drafts from a seed (never Math.random).
import { paletteOf, family } from '../downtown/kit.js';
import { streetLamp, cityBench, hydrant, postBox, fountain, bollards, planter } from '../downtown/kitstreet.js';
import { car, cityBus } from '../downtown/kitcars.js';
import { phoneBooth } from '../downtown/kitshops.js';
import { clouds, skies, bgSet } from '../downtown/kitbg.js';
import { fx, emit, drift, glyph, icons, sparkles, ring, halo, puffs, twinkleLayers, shoutLayers, steamLayers } from '../downtown/kitfx.js';
import { onBase, modelTree, modelHouse, modelChurch, modelStation, trackPiece, modelEngine, modelCarriage, signalPost, modelTunnel, modelBridge, modelWindmill, modelPond, paintPot, glueTube, controller, pencilPot, kitBox } from './kit.js';
import { backscene, modelHills, tinyTown, trackBed, tableEdge } from './kitbg.js';

export const THEME = 'mini_city';
export const PALETTE = paletteOf('mini', {
  flock: '#a8d870',
  board: '#f0e0c0',
  blue: '#5a8ad8',
  roof: [8, 0.62, 0.56],
  yellow: [46, 0.82, 0.62],
  teal: [176, 0.46, 0.46],
  pine: [148, 0.42, 0.36],
  wood: [30, 0.48, 0.52],
  ballast: [18, 0.18, 0.44],
  stone: [214, 0.08, 0.62],
  autumn: [26, 0.86, 0.56],
  blossom: [338, 0.6, 0.76],
  controller: [232, 0.26, 0.42],
  wall: { pale: '#f6ecd8' },
  snow: { pale: '#eef2fa' },
});
// Which ramp each part of a piece is painted in.
export const PAL = {
  flock: 'mini_flock', flock2: 'mini_pine', base: 'mini_flock', leaf: 'mini_flock', leaf2: 'mini_pine', pine: 'mini_pine', fresh: 'mini_flock',
  autumn: 'mini_autumn', autumn2: 'mini_yellow', bloom: 'mini_blossom', bloom2: 'mini_yellow', snow: 'mini_snow',
  wall: 'mini_wall', roof: 'mini_roof', blue: 'mini_blue', door: 'mini_teal', trim: 'cream', glass: 'sky', water: 'sky',
  wood: 'mini_wood', ballast: 'mini_ballast', stone: 'mini_stone', rock: 'mini_stone', brick: 'mini_roof', engine: 'mini_blue', coach: 'mini_yellow',
  metal: 'iron', steel: 'slate', chrome: 'slate', iron: 'iron', paint: 'mini_roof', paint2: 'mini_yellow', paint3: 'mini_blue', go: 'mini_flock',
  controller: 'mini_controller', cloth: 'mini_roof', cloth2: 'cream', sign: 'mini_teal', letter: 'cream', snowcap: 'mini_snow', pot: 'peach',
  housing: 'mini_controller', stop: 'mini_roof', wait: 'mini_yellow', seat: 'mini_roof', taxi: 'mini_yellow', board: 'mini_controller',
};
const P = PAL;
const W4 = ['spring', 'summer', 'autumn', 'winter'];
// A city thing as a little model on a flock base.
const model = (draw, k) => (s, q, o, pal) => onBase(draw(s, q, o, pal), k, pal, o.season, s);
// [id, name, category, drawer, its settings, { seasons, night, tags }]
const DEFS = [
  ['tree_lollipop', 'Sponge lollipop tree', 'Model trees', modelTree, { kind: ['lollipop'], h: [28, 40] }, { seasons: W4, tags: ['tree'] }],
  ['tree_cone', 'Model fir tree', 'Model trees', modelTree, { kind: ['cone'], h: [30, 42] }, { seasons: ['winter'], tags: ['tree', 'evergreen'] }],
  ['tree_poplar', 'Model poplar', 'Model trees', modelTree, { kind: ['poplar'], h: [36, 46] }, { seasons: ['autumn', 'winter'], tags: ['tree'] }],
  ['bush', 'Model bush', 'Model trees', modelTree, { kind: ['bush'], h: [20, 28] }, { seasons: W4, tags: ['bush'] }],
  ['cottage', 'Model cottage', 'Model houses', modelHouse, { kind: ['cottage'], wall: ['wall', 'paint2', 'blue'], roof: ['roof', 'pine', 'controller'], door: ['door', 'roof'] }, { seasons: ['winter'], night: true, tags: ['house'] }],
  ['townhouse', 'Model townhouse', 'Model houses', modelHouse, { kind: ['townhouse'], wall: ['paint2', 'wall', 'door'], roof: ['controller', 'roof'], door: ['roof', 'blue'] }, { seasons: ['winter'], night: true, tags: ['house'] }],
  ['model_shop', 'Model corner shop', 'Model houses', modelHouse, { kind: ['shop'], wall: ['wall', 'paint2'], roof: ['roof', 'controller'], cloth: ['blue', 'roof'] }, { seasons: ['winter'], night: true, tags: ['shop'] }],
  ['barn', 'Model barn', 'Model houses', modelHouse, { kind: ['barn'], wall: ['roof', 'wood'], roof: ['controller', 'pine'] }, { seasons: ['winter'], night: true, tags: ['farm'] }],
  ['chapel', 'Model chapel', 'Model houses', modelChurch, { wall: ['wall', 'stone'], roof: ['controller', 'roof'] }, { seasons: ['winter'], night: true, tags: ['landmark'] }],
  ['station', 'Model station', 'Model railway', modelStation, { paint: ['roof', 'door', 'blue'], word: ['MINI', 'TINY', 'WEE'] }, { seasons: ['winter'], night: true, tags: ['station', 'train'] }],
  ['track', 'Model track', 'Model railway', trackPiece, { kind: ['straight'], w: [60, 90] }, { seasons: ['winter'], tags: ['track'] }],
  ['buffer', 'Buffer stop', 'Model railway', trackPiece, { kind: ['buffer'], w: [50, 64] }, { seasons: ['winter'], night: true, tags: ['track'] }],
  ['crossing', 'Level crossing', 'Model railway', trackPiece, { kind: ['crossing'], w: [56, 70] }, { seasons: ['winter'], night: true, tags: ['track', 'road'] }],
  ['points', 'Points and lever', 'Model railway', trackPiece, { kind: ['points'], w: [56, 70] }, { seasons: ['winter'], tags: ['track'] }],
  ['engine', 'Little steam engine', 'Model railway', modelEngine, { paint: ['engine', 'pine', 'roof'], number: ['7', '3', '12'] }, { seasons: ['winter'], night: true, tags: ['train'] }],
  ['coach', 'Little carriage', 'Model railway', modelCarriage, { kind: ['coach'], paint: ['coach', 'roof', 'door'] }, { seasons: ['winter'], night: true, tags: ['train'] }],
  ['wagon', 'Little wagon', 'Model railway', modelCarriage, { kind: ['wagon', 'tank'], paint: ['wood', 'roof', 'blue'] }, { seasons: ['winter'], tags: ['train', 'cargo'] }],
  ['signal', 'Semaphore signal', 'Model railway', signalPost, {}, { seasons: ['winter'], night: true, tags: ['signal'] }],
  ['tunnel', 'Model tunnel', 'Model railway', modelTunnel, {}, { seasons: ['autumn', 'winter'], tags: ['tunnel'] }],
  ['bridge', 'Model bridge', 'Model railway', modelBridge, { kind: ['trestle', 'viaduct'] }, { seasons: ['winter'], tags: ['bridge'] }],
  ['windmill', 'Model windmill', 'Model houses', modelWindmill, {}, { seasons: ['winter'], tags: ['windmill'] }],
  ['pond', 'Mirror pond', 'Model parks', modelPond, {}, { seasons: ['winter'], tags: ['pond'] }],
  ['model_lamp', 'Model lamp post', 'Little models', model(streetLamp, 0.42), { style: ['crook', 'globe', 'double'], h: [74, 86] }, { seasons: ['winter'], night: true, tags: ['light'] }],
  ['model_bench', 'Model bench', 'Little models', model(cityBench, 0.5), { style: ['slats'], w: [44, 52] }, { seasons: ['winter'], tags: ['sit'] }],
  ['model_car', 'Model car', 'Little models', model(car, 0.46), { style: ['bubble', 'hatch', 'mini'], paint: ['paint', 'paint3', 'paint2'], load: ['none', 'luggage'] }, { seasons: ['winter'], tags: ['car'] }],
  ['model_bus', 'Model bus', 'Little models', model(cityBus, 0.34), { paint: ['paint2'], paint2: ['paint'], ad: ['cup', 'heart'], word: ['WEE', 'HI'], route: ['1', '2'] }, { seasons: ['winter'], tags: ['bus'] }],
  ['model_postbox', 'Model post box', 'Little models', model(postBox, 0.55), { style: ['pillar'], mark: ['heart'] }, { seasons: ['winter'], tags: ['letters'] }],
  ['model_hydrant', 'Model hydrant', 'Little models', model(hydrant, 0.7), { paint: ['paint'], cap: ['paint2'] }, { seasons: ['winter'], tags: ['water'] }],
  ['model_fountain', 'Model fountain', 'Little models', model(fountain, 0.5), { w: [26, 30] }, { seasons: ['winter'], tags: ['water'] }],
  ['model_booth', 'Model phone box', 'Little models', model(phoneBooth, 0.5), { paint: ['paint'] }, { seasons: ['winter'], night: true, tags: ['call'] }],
  ['model_bollards', 'Model fence posts', 'Little models', model(bollards, 0.6), { n: [3, 4], paint: ['paint3', 'metal'] }, { seasons: ['winter'], tags: ['fence'] }],
  ['model_planter', 'Model flower tub', 'Little models', model(planter, 0.55), { style: ['round'], plant: ['ball', 'cone'], pot: ['stone'] }, { seasons: W4, tags: ['plants'] }],
  ['paint_pot', 'Giant paint pot', 'Hobby things', paintPot, { paint: ['roof', 'blue', 'paint2', 'pine'], word: ['RED', 'BLUE', 'SUN', 'MOSS'] }, { tags: ['giant', 'paint'] }],
  ['glue', 'Giant glue tube', 'Hobby things', glueTube, { paint: ['blue', 'roof', 'door'] }, { tags: ['giant', 'glue'] }],
  ['controller', 'Train controller', 'Hobby things', controller, { paint: ['controller', 'roof'] }, { night: true, tags: ['giant', 'train'] }],
  ['pencil_pot', 'Giant pencil pot', 'Hobby things', pencilPot, { paint: ['blue', 'door', 'roof'] }, { tags: ['giant'] }],
  ['kit_box', 'Model kit box', 'Hobby things', kitBox, {}, { tags: ['giant', 'box'] }],
];
export const FAMILIES = DEFS.map(([id, name, cat, draw, spec, o]) => family(THEME, id, name, cat, (s, q, opts) => draw(s, { name, ...q }, opts, P), { spec, ...o }));

// The saved picks: [family, seed, settings]. Each becomes a saved prop with its family's season and night looks.
export const SAVED = [
  ['tree_lollipop', 1, { h: 34 }],
  ['tree_lollipop', 4, { h: 28 }],
  ['tree_cone', 1, { h: 38 }],
  ['tree_poplar', 1, { h: 42 }],
  ['bush', 1, { h: 24 }],
  ['cottage', 1, { wall: 'wall', roof: 'roof', door: 'door' }],
  ['cottage', 3, { wall: 'paint2', roof: 'pine', door: 'roof' }],
  ['townhouse', 1, { wall: 'paint2', roof: 'controller', door: 'roof' }],
  ['model_shop', 1, { wall: 'wall', roof: 'roof', cloth: 'blue' }],
  ['barn', 1, { wall: 'roof', roof: 'controller' }],
  ['chapel', 1, { wall: 'wall', roof: 'controller' }],
  ['station', 1, { paint: 'roof', word: 'MINI' }],
  ['track', 1, { w: 72 }],
  ['buffer', 1, { w: 56 }],
  ['crossing', 1, { w: 64 }],
  ['points', 1, { w: 64 }],
  ['engine', 1, { paint: 'engine', number: '7' }],
  ['engine', 2, { paint: 'pine', number: '3' }],
  ['coach', 1, { paint: 'coach' }],
  ['wagon', 1, { kind: 'wagon', paint: 'wood' }],
  ['wagon', 2, { kind: 'tank', paint: 'blue' }],
  ['signal', 1, {}],
  ['tunnel', 1, {}],
  ['bridge', 1, { kind: 'trestle' }],
  ['bridge', 2, { kind: 'viaduct' }],
  ['windmill', 1, {}],
  ['pond', 1, {}],
  ['model_lamp', 1, { style: 'crook', h: 80 }],
  ['model_bench', 1, { w: 48 }],
  ['model_car', 1, { style: 'bubble', paint: 'paint', load: 'none' }],
  ['model_car', 2, { style: 'mini', paint: 'paint3', load: 'luggage' }],
  ['model_bus', 1, {}],
  ['model_postbox', 1, {}],
  ['model_hydrant', 1, {}],
  ['model_fountain', 1, { w: 28 }],
  ['model_booth', 1, {}],
  ['model_bollards', 1, { n: 4, paint: 'paint3' }],
  ['model_planter', 1, { plant: 'ball' }],
  ['paint_pot', 1, { paint: 'roof', word: 'RED' }],
  ['paint_pot', 2, { paint: 'blue', word: 'BLUE' }],
  ['glue', 1, { paint: 'blue' }],
  ['controller', 1, { paint: 'controller' }],
  ['pencil_pot', 1, { paint: 'door' }],
  ['kit_box', 1, {}],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#a8b0e0', '#f8c8c8', '#fff0d0'],
  day: ['#8ac4ec', '#c4e4f6', '#f6faf0'],
  golden: ['#94a8dc', '#f6cc98', '#fff0b8'],
  dusk: ['#5a4c98', '#d08aa8', '#ffc098'],
  night: ['#18204e', '#2c3470', '#4c4a84'],
});
const LEAF = { autumn: { mini_flock: 'mini_autumn' }, spring: { mini_flock: 'mini_blossom' }, winter: { mini_flock: 'mini_snow' } };
const W = 640;
const common = { theme: THEME, w: W, sky: SKY, snowRamp: 'mini_snow', leafSwap: LEAF };
export const BACKGROUNDS = [
  () => bgSet({
    ...common, id: 'mini_city_table_town', name: 'Model town on the table', tags: ['model', 'town', 'train'],
    layers: [
      { id: 'backscene', name: 'Painted backscene', depth: 0.06, scroll: 0.12, y: 230, w: W, haze: 0.35, ink: 0, L: backscene(71, { w: W, ramp: 'sky', ramp2: 'mini_flock', base: 26, amp: 24, clouds: 3 }) },
      { id: 'hills', name: 'Flock hills', depth: 0.3, scroll: 0.3, y: 272, w: W, haze: 0.16, L: modelHills(72, { w: W, base: 14, amp: 26, ramp: 'mini_flock', tree: 'mini_flock', pine: 'mini_pine', wood: 'mini_wood', trees: 11, fields: ['mini_yellow', 'mini_flock'] }) },
      { id: 'town', name: 'Tiny town', depth: 0.55, scroll: 0.55, y: 306, w: W, haze: 0.05, L: tinyTown(73, { w: W, n: 10, walls: ['mini_wall', 'mini_yellow', 'mini_blue', 'mini_teal'], roofs: ['mini_roof', 'mini_controller', 'mini_pine'], winRamp: 'sky', tree: 'mini_flock', wood: 'mini_wood', ground: 'mini_flock' }) },
      { id: 'track', name: 'Track and train', depth: 0.8, scroll: 0.8, y: 336, w: W, haze: 0, L: trackBed(74, { w: W, ballast: 'mini_ballast', wood: 'mini_wood', engine: 'mini_blue', coach: 'mini_yellow', winRamp: 'sky', ground: 'mini_flock' }) },
    ],
    fog: [{ between: ['backscene', 'hills'], y: 250, h: 30, colour: '#f6f8fa', alpha: 0.3 }],
    foreground: [{ id: 'table_edge', name: 'Table edge', scroll: 1.3, y: 360, w: W, L: tableEdge(75, { w: W, ramp: 'mini_controller', things: ['pot', 'brush'] }) }],
  }),
  () => bgSet({
    ...common, id: 'mini_city_mountain_line', name: 'Model mountain line', tags: ['model', 'mountains', 'train'],
    layers: [
      { id: 'backscene', name: 'Painted mountains', depth: 0.06, scroll: 0.12, y: 220, w: W, haze: 0.35, ink: 0, L: backscene(81, { w: W, ramp: 'mini_stone', ramp2: 'sky', base: 40, amp: 60, clouds: 2 }) },
      { id: 'hills', name: 'Flock mountains', depth: 0.32, scroll: 0.32, y: 284, w: W, haze: 0.14, L: modelHills(82, { w: W, base: 26, amp: 52, ramp: 'mini_pine', tree: 'mini_flock', pine: 'mini_pine', wood: 'mini_wood', trees: 14, fields: ['mini_flock'] }) },
      { id: 'village', name: 'Hill village', depth: 0.56, scroll: 0.56, y: 312, w: W, haze: 0.05, L: tinyTown(83, { w: W, n: 8, walls: ['mini_wall', 'mini_stone'], roofs: ['mini_controller', 'mini_roof'], winRamp: 'sky', tree: 'mini_pine', wood: 'mini_wood', chapel: true, mill: false, ground: 'mini_flock' }) },
      { id: 'track', name: 'Track and train', depth: 0.82, scroll: 0.82, y: 338, w: W, haze: 0, L: trackBed(84, { w: W, ballast: 'mini_ballast', wood: 'mini_wood', engine: 'mini_pine', coach: 'mini_roof', winRamp: 'sky', ground: 'mini_flock' }) },
    ],
    fog: [{ between: ['backscene', 'hills'], y: 256, h: 36, colour: '#f2f6fa', alpha: 0.34 }],
    foreground: [{ id: 'table_edge', name: 'Table edge', scroll: 1.3, y: 360, w: W, L: tableEdge(85, { w: W, ramp: 'mini_controller', things: ['glue', 'pencils'] }) }],
  }),
  () => bgSet({
    ...common, id: 'mini_city_village_green', name: 'Model village green', tags: ['model', 'village', 'park'],
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.04, scroll: 0.1, y: 190, w: W, haze: 0.08, L: clouds(91, { w: W, n: 3, y: -100, size: 1.1 }) },
      { id: 'backscene', name: 'Painted hills', depth: 0.1, scroll: 0.14, y: 250, w: W, haze: 0.3, ink: 0, L: backscene(92, { w: W, ramp: 'sky', ramp2: 'mini_flock', base: 16, amp: 18, clouds: 0 }) },
      { id: 'hills', name: 'Flock fields', depth: 0.36, scroll: 0.36, y: 290, w: W, haze: 0.12, L: modelHills(93, { w: W, base: 10, amp: 16, ramp: 'mini_flock', tree: 'mini_flock', pine: 'mini_pine', wood: 'mini_wood', trees: 9, fields: ['mini_yellow', 'mini_autumn'] }) },
      { id: 'village', name: 'Village', depth: 0.64, scroll: 0.64, y: 330, w: W, haze: 0.03, L: tinyTown(94, { w: W, n: 9, walls: ['mini_wall', 'mini_yellow', 'mini_teal'], roofs: ['mini_roof', 'mini_controller'], winRamp: 'sky', tree: 'mini_flock', wood: 'mini_wood', chapel: true, mill: true, ground: 'mini_flock' }) },
    ],
    fog: [{ between: ['backscene', 'hills'], y: 262, h: 26, colour: '#f6f8f2', alpha: 0.28 }],
    foreground: [{ id: 'table_edge', name: 'Table edge', scroll: 1.28, y: 360, w: W, L: tableEdge(95, { w: W, ramp: 'mini_controller', things: ['pot', 'pencils'] }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('mini_city_puffs', 'Little steam puffs', { ...T, dur: 2.4, loop: true, cat: 'ambient', element: 'wind', size: 'tap', tags: ['train', 'steam'], layers: [
    emit({ name: 'Puffs', dur: 2.4, n: 5, w: 4, h: 2, s0: 2.4, s1: 7, rise: 34, drift: -14, sway: 2, cycles: 3, fout: 0.55, shape: 'cloud', color: '#f6f6fa', core: '#ffffff', seed: 91 }),
  ] }),
  fx('mini_city_window_lights', 'Little windows twinkling', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['night', 'lights'], layers: twinkleLayers({ dur: 4, w: 560, h: 120, n: 14, colors: ['#ffe6a0', '#fff0c8', '#ffd8a8'], seed: 92 }) }),
  fx('mini_city_toot', 'Toot toot!', { ...T, dur: 1.1, cat: 'feedback', element: 'music', size: 'hit', tags: ['train', 'whistle'], layers: shoutLayers({ word: 'TOOT!', color: '#ffe066', extra: '#a8d870', s: 9, seed: 93, shape: 'note' }) }),
  fx('mini_city_glitter', 'Flock dust', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'nature', size: 'big', tags: ['model', 'sparkle'], layers: [
    drift({ name: 'Flock fluff', dur: 4, y: -40, w: 520, h: 200, n: 8, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 0, sway: 8, swayK: 2, shape: 'fluff', colors: ['#c8f0a0', '#e8f8d0'], core: '#ffffff', seed: 94 }),
    drift({ name: 'Glints', dur: 4, y: -60, w: 520, h: 200, n: 5, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 0, twinkle: 0.9, twK: 2, shape: 'sparkle', color: '#fff6d8', core: '#ffffff', seed: 95 }),
  ] }),
  fx('mini_city_glue_drop', 'Glue blob', { ...T, dur: 0.9, cat: 'impact', element: 'water', size: 'tap', tags: ['glue', 'silly'], layers: [
    glyph({ t0: 0, t1: 0.5, y: -6, s0: 2, s1: 8, shape: 'drop', color: '#f6f2ea', core: '#ffffff', fadeOut: 0.4 }),
    ring({ t0: 0.1, t1: 0.7, y: -1, squash: 0.3, s0: 4, s1: 16, a0: 0.8, a1: 0, thick: 2.4, color: '#f0ece2', core: '#ffffff' }),
    icons({ t0: 0.1, t1: 0.8, y: -4, n: 5, s0: 1.8, s1: 1.4, cone: 140, aim: -90, spread0: 2, spread1: 12, rise: 6, fall: 14, shape: 'drop', color: '#f6f2ea', core: '#ffffff', seed: 96 }),
  ] }),
  fx('mini_city_paint_splat', 'Paint splat', { ...T, dur: 0.9, cat: 'impact', element: 'water', size: 'hit', tags: ['paint', 'silly'], layers: [
    glyph({ t0: 0, t1: 0.4, y: -10, s0: 3, s1: 12, shape: 'splash', color: '#e8604a', core: '#ffd0c0', fadeOut: 0.5 }),
    icons({ t0: 0, t1: 0.8, y: -10, n: 8, s0: 2.6, s1: 2, spread0: 4, spread1: 24, rise: 8, fall: 24, shape: 'drop', colors: ['#e8604a', '#5a8ad8', '#ffd84a'], core: '#ffffff', seed: 97 }),
  ] }),
  fx('mini_city_crossing_bell', 'Crossing bell', { ...T, dur: 1.2, loop: true, cat: 'ambient', element: 'music', size: 'hit', tags: ['crossing', 'sound'], layers: [
    halo({ name: 'Red light', dur: 1.2, y: -30, s0: 6, s1: 6, pulse: 0.7, cycles: 2, color: '#ff8a7a', core: '#fff0e8' }),
    emit({ name: 'Ding notes', dur: 1.2, y: -34, n: 3, w: 6, h: 4, s0: 2.6, s1: 3.2, rise: 16, drift: 6, cycles: 2, fout: 0.5, shape: 'note', color: '#ffe066', core: '#ffffff', seed: 98 }),
  ] }),
  fx('mini_city_build', 'Snap together', { ...T, dur: 0.8, cat: 'feedback', element: 'metal', size: 'hit', tags: ['build', 'model'], layers: [
    ring({ t0: 0, t1: 0.5, y: -16, s0: 4, s1: 22, a0: 0.9, a1: 0, thick: 3, color: '#a8d870', core: '#ffffff' }),
    sparkles({ t0: 0.05, t1: 0.8, y: -16, n: 6, s0: 2.8, s1: 2, a0: 1, a1: 0.3, spread0: 4, spread1: 20, rise: 6, color: '#f0ffd8', core: '#ffffff', seed: 99 }),
    glyph({ t0: 0, t1: 0.6, y: -18, s0: 2, s1: 7, shape: 'check', color: '#a8d870', core: '#ffffff', fadeOut: 0.4 }),
  ] }),
  fx('mini_city_steam_engine', 'Engine chuffing', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'wind', size: 'hit', tags: ['train', 'steam'], layers: steamLayers({ dur: 3, w: 6, rise: 50, seed: 100, drift: -18 }) }),
];
