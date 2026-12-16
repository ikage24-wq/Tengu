import { SPOT } from '../gathering.js';

// Tanuki Tea Terraces (remade from scratch 2026-12-16, docs/remakes/tanuki-tea-terraces.md): painted (render/onepot/,
// `painted: 'onepot'`). One tea set the size of a mountain, with the sky painted on the inside of a cup. The Grand Kettle's
// teapot sleeps on the top under a knitted cosy, and dribbles; his tea falls the height of the hill into one big glass at
// the bottom, with a slice of lemon on it that goes up and down with the tea. Two hills stand either side: the west one has
// the bubble tea, the kettles, the topiary, the flower tea that a lemon turns pink, and the pickers' strike; the east one
// has the great matcha bowl, the pots that bloom, the drying trays, the tower of cups, the three-minute glass, and the
// teapot. Master Sencha's forty-seven steps go up both of them (he can't count). Off the plank at the top you can jump
// into the glass, and three clay tea pets give you marks for it.
const step = (n, x, w, y) => ({ x, y, w, bare: true, art: 'step', n, noSpawn: true });
export default {
  id: 'tea', name: 'Tanuki Tea Terraces', theme: 'tea', town: 'grove', world: { x: 330, y: 120 }, perSpawn: 3,
  width: 3300, height: 1800, groundY: 1700,
  // (what's underfoot, audio/listen.js groundOf)
  underfoot: { floor: 'stone', step: 'stone', terrace: 'grass', board: 'wood', cube: 'stone', garnish: 'stone', lemon: 'grass', cup: 'crystal', summit: 'stone', spoon: 'stone' },
  look: { painted: 'onepot', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'porcelain', sky: ['#a8cdd4', '#d6e8e2', '#f6f6ea'], far: '#b4cfdc', mid: '#9cc4a8', midTrim: '#6aa870', material: 'meadow', propKeep: 0.8 },
  // (listed bottom first, each from its height up)
  zones: [
    { name: 'Mist Hollow', from: Infinity, color: '#7cc0c0' },
    { name: 'Kettle Steps', from: 1480, color: '#d8a050' },
    { name: 'Upper Rows', from: 1000, color: '#7cb86a' },
    { name: 'Teapot Top', from: 620, color: '#e0604a' },
  ],
  // The hollow's floor: a knoll under the west hill, the long level where the Grand Kettle comes down to fight, and a pool
  // of spilt tea, gone cold, to fish in at the east end.
  terrain: [[0, 1700], [600, 1700], [860, 1590], [1240, 1590], [1430, 1700], [2990, 1700], [3020, 1734], [3230, 1734], [3260, 1700], [3300, 1700]],
  water: [{ x1: 2996, x2: 3254, y: 1708, kind: 'iced', noWade: true }],
  // Every ledge by its `art`; a terrace by what's growing, brewing or going on on it (`tea`). Sencha's steps are numbered.
  platforms: [
    // the west hill
    { x: 330, y: 1430, w: 486, bare: true, art: 'terrace', tea: 'boba' },
    { x: 896, y: 1320, w: 604, bare: true, art: 'terrace', tea: 'kettles' },
    { x: 380, y: 1150, w: 440, bare: true, art: 'terrace', tea: 'topiary' },
    { x: 906, y: 980, w: 454, bare: true, art: 'terrace', tea: 'flower' },
    { x: 430, y: 860, w: 430, bare: true, art: 'terrace', tea: 'strike' },
    { x: 130, y: 700, w: 200, bare: true, art: 'terrace', tea: 'two', noSpawn: true },
    step(3, 884, 64, 1537), step(4, 826, 54, 1484), step(7, 830, 54, 1375), step(8, 884, 60, 1264), step(9, 828, 54, 1207),
    step(11, 762, 54, 1094), step(13, 832, 56, 1037), step(14, 872, 58, 920), step(48, 372, 52, 806), step(49, 346, 50, 752),
    // between them: the big glass (its lemon, what's stuck on its rim), and the cup that goes across
    { x: 1504, y: 1312, w: 56, bare: true, art: 'garnish', k: 'lime', noSpawn: true },
    { x: 1584, y: 1320, w: 120, bare: true, art: 'lemon', lift: { dy: 320, period: 15 }, noSpawn: true },
    { x: 1792, y: 1312, w: 84, bare: true, art: 'garnish', k: 'biscuit', noSpawn: true },
    { x: 1376, y: 980, w: 110, bare: true, art: 'cup', drift: { dx: 398, period: 14 }, noSpawn: true },
    // the east hill
    { x: 1990, y: 1636, w: 60, bare: true, art: 'cube', n: 1, noSpawn: true },
    { x: 2066, y: 1576, w: 314, bare: true, art: 'cube' },
    step(5, 2420, 70, 1503),
    // (a teaspoon, laid out over the cold tea to fish off)
    { x: 2976, y: 1684, w: 150, bare: true, art: 'spoon', walkOn: true, noSpawn: true },
    { x: 2520, y: 1430, w: 540, bare: true, art: 'terrace', tea: 'matcha' },
    step(15, 2536, 60, 1383), step(16, 2460, 60, 1336),
    { x: 1890, y: 1290, w: 554, bare: true, art: 'terrace', tea: 'bloom' },
    step(20, 2390, 52, 1236), step(21, 2470, 66, 1183),
    { x: 2556, y: 1130, w: 604, bare: true, art: 'terrace', tea: 'trays' },
    step(22, 2560, 52, 1080), step(30, 2470, 66, 1030),
    { x: 1890, y: 980, w: 550, bare: true, art: 'terrace', tea: 'tower' },
    step(31, 2390, 52, 930), step(32, 2470, 66, 880),
    { x: 2556, y: 830, w: 744, bare: true, art: 'terrace', tea: 'rows' },
    step(40, 2560, 50, 776), step(41, 2488, 52, 722),
    { x: 2560, y: 670, w: 430, bare: true, art: 'terrace', tea: 'timer' },
    step(46, 2472, 66, 616),
    { x: 1890, y: 560, w: 550, bare: true, art: 'summit' },
    { x: 1796, y: 560, w: 94, bare: true, art: 'board', noSpawn: true },
  ],
  // Quick ways up and down: the strings of some very big tea bags.
  ropes: [
    { x: 780, top: 1430, bottom: 1624 }, { x: 560, top: 1150, bottom: 1430 }, { x: 1200, top: 980, bottom: 1320 }, { x: 520, top: 860, bottom: 1150 },
    { x: 2960, top: 1430, bottom: 1700 }, { x: 1930, top: 1290, bottom: 1700 }, { x: 2860, top: 1130, bottom: 1430 }, { x: 2180, top: 980, bottom: 1290 },
    { x: 2960, top: 830, bottom: 1130 }, { x: 2330, top: 560, bottom: 980 },
  ],
  // The biggest pearl in the bubble tea throws you up to the topiary.
  springs: [{ x: 640, y: 1430, up: 340, kind: 'pearl' }],
  // The big kettle's steam (Up to ride it), from the kettles to the flower tea.
  updrafts: [{ x: 1050, w: 54, top: 930, bottom: 1320, kind: 'steam' }],
  // What stands on the floors (render/onepot/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'stall', x: 250 }, { kind: 'list', x: 520 }, { kind: 'tins', x: 1000 }, { kind: 'glass', x: 1696 }, { kind: 'pets', x: 1488 },
    { kind: 'kettle', x: 960, y: 1320, k: 0 }, { kind: 'kettle', x: 1050, y: 1320, k: 1 }, { kind: 'kettle', x: 1140, y: 1320, k: 2 }, { kind: 'kettle', x: 1290, y: 1320, k: 3 }, { kind: 'kettle', x: 1390, y: 1320, k: 4 },
    { kind: 'topiary', x: 450, y: 1150, k: 0 }, { kind: 'topiary', x: 640, y: 1150, k: 1 },
    { kind: 'lemontree', x: 1110, y: 980 }, { kind: 'banner', x: 660, y: 860 }, { kind: 'camp', x: 800, y: 860 }, { kind: 'table', x: 225, y: 700 },
    { kind: 'bowl', x: 2720, y: 1430 }, { kind: 'steamer', x: 3012, y: 1430 }, { kind: 'dunker', x: 3278 }, { kind: 'bloom', x: 2040, y: 1290, k: 0 }, { kind: 'bloom', x: 2248, y: 1290, k: 1 }, { kind: 'bloom', x: 2352, y: 1290, k: 2 },
    { kind: 'trays', x: 2730, y: 1130 }, { kind: 'tipper', x: 3010, y: 1130 }, { kind: 'tower', x: 2070, y: 980 },
    { kind: 'timer', x: 2780, y: 670 }, { kind: 'pot', x: 2090, y: 560 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Iced-Tea Merkids and the goats in the
  // hollow, Whisk Spiders round the kettles and the matcha, goats in the rows; none standing in the steam (`quiet`).
  spawnRule: {
    monsters: 20,
    ground: 6,
    quiet: [[1050, 1320, 60], [1050, 980, 60], [640, 1430, 50], [1488, 1700, 90], [400, 1700, 130]],
    zones: [
      { name: 'Mist Hollow', mobs: ['lantertanuki', 'lantertanuki', 'tanukipicker'] },
      { name: 'Kettle Steps', from: 1480, mobs: ['kettletanuki', 'kettletanuki', 'lantertanuki'] },
      { name: 'Upper Rows', from: 1000, mobs: ['tanukipicker', 'tanukipicker', 'kettletanuki'] },
      { name: 'Teapot Top', from: 620, mobs: ['tanukipicker'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each where its kind belongs (layout.js sourcesOf).
  nodes: [
    { ...SPOT.fruit(3, 'cherry'), x: 470, y: 860 }, { ...SPOT.fiber(3), x: 740, y: 1150 }, { ...SPOT.fiber(3), x: 2620, y: 1130 },
    { ...SPOT.wood(3), x: 3090, y: 1130 }, { ...SPOT.wood(3), x: 1150, y: 1590 }, { ...SPOT.herb(3, 'steam_ginger'), x: 2700, y: 830 },
    { ...SPOT.fruit(3, 'shrine_plum'), x: 2270, y: 560 }, { ...SPOT.ore(3), x: 2840, y: 1700 },
    { ...SPOT.herb(3, 'duskcap', { night: true }), x: 2640, y: 1700 }, { ...SPOT.night(3), x: 3060, y: 830 },
  ],
  portals: [
    { id: 'west', x: 70, y: 1700, to: 'ruins', toPortal: 'east', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6aa8', '#e8dcff'], art: { kind: 'tile', peek: 'ruins' } },
    { id: 'east', x: 3200, y: 830, to: 'cave', toPortal: 'west', label: 'Crystal Cave', way: true, signed: true, wipe: ['#3e3268', '#c8b8ff'], art: { kind: 'tile', peek: 'cave' } },
  ],
  // Master Sencha keeps his iced-tea stall at the bottom, where you arrive from the Ruins.
  npcs: [{ id: 'sencha', x: 400 }],
  deco: [],
  // Night light only where something gives it.
  lamps: [
    { x: 308, y: 1610, c: '#ffe2a8', art: 'stall' }, { x: 1050, y: 1300, c: '#ff9c58', art: 'fire' }, { x: 1290, y: 1300, c: '#ff9c58', art: 'fire' },
    { x: 800, y: 846, c: '#ffb066', art: 'camp' }, { x: 2056, y: 500, c: '#ffd890', art: 'pot' }, { x: 1696, y: 1600, c: '#ffcf7a', art: 'glass' },
    { x: 3200, y: 780, c: '#9fe8ff', art: 'cave' },
  ],
  spirit: { x: 2200, y: 1520 },
  habitats: { tanukipicker: { naps: true, play: true }, kettletanuki: { naps: true, home: { x: 2900, y: 1430 } }, lantertanuki: { play: true, home: { x: 2600, y: 1700 } } },
  // The area boss (world/nest.js): after enough hunting he comes down from his pot on the summit to the bottom of the hill
  // (his fight's floor mechanics need the long level; the sugar cubes are its ledge).
  nest: { mob: 'grandkettle', x: 2360, y: 1700, kills: 150, name: 'The bottom of the hill', wake: "WHO is rattling MY kettles?! Stay right there, I'm coming DOWN!", stirs: ['Steam is puffing out of the teapot up on the summit...', "The teapot's lid is rattling! Someone very old and very round is getting ready to come down."] },
};
