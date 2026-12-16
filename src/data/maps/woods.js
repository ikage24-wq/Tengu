import { SPOT } from '../gathering.js';

// Mossy Woods (remade from scratch 2026-12-16, docs/remakes/mossy-woods.md): nothing here is in a hurry. The weeping willow
// at the edge of the Whispering Glade has caught its sadness (the player's pick, "Sad Is Catching"), her tears water the
// moss, and moss grows over whatever stands still. Painted (render/slowmoss/, `painted: 'slowmoss'`). West to east: the
// gate from Pastel Harbor; a tree that's been falling for a hundred years, caught in its neighbour's arms (you run up it),
// the Golden Bun campers asleep under it; a cart left "for five minutes"; up in the neighbour's crown the gate to Manor
// Hill and the stop for the snail; the willow bent double over the pond she's cried, a bedsheet of a hanky in her hand
// (you cross her back, climb her hair); her spare hankies on the line (one throws you up); the stump where the sad poetry
// is read, nightly; the straight old tree with the gate to the Glade in its crown; the gate to Moonleaf Grove.
export default {
  id: 'woods', name: 'Mossy Woods', theme: 'forest', town: 'harbor', world: { x: 254, y: 166 }, perSpawn: 2,
  width: 3420, height: 1040, groundY: 1000,
  // (what's underfoot (audio/listen.js groundOf): moss on nearly everything; bare wood on the brackets, the twig and the jetty; cloth is soft as a cloud)
  underfoot: { bracket: 'wood', twig: 'wood', jetty: 'wood', sheet: 'cloud' },
  look: { painted: 'slowmoss', floor: 'painted', ropes: 'painted', props: [], edges: null, clouds: false, noFace: true, drift: false, settle: false, rainbow: 0, critters: [], noAmbient: true, sky: ['#fff8d2', '#cfe8d0', '#b4dccb'], far: '#cbe5cf', mid: '#98c0a6', midTrim: '#6f9f98', light: 'slowlight', propKeep: 0.8 },
  zones: [
    { name: 'Forest Floor', from: Infinity, color: '#4f8f3c' },
    { name: 'Branchways', from: 900, color: '#8a5e58' },
    { name: 'Canopy', from: 660, color: '#2f8f7a' },
  ],
  // The pond she's cried, shallow with soft banks; past her, a step up over the roots.
  terrain: [[0, 1000], [1580, 1000], [1650, 1028], [1930, 1028], [2000, 1000], [2236, 1000], [2328, 964], [3420, 964]],
  water: [{ x1: 1604, x2: 1976, y: 1010, kind: 'pond', noWade: true, painted: true }],
  platforms: [
    // the tree that's falling
    { x: 372, y: 622, w: 668, pts: [[372, 958], [1040, 622]], bare: true, art: 'leaner', noSpawn: true },
    // the one that caught it: bracket mushrooms up its trunk, a long bough, its crown
    { x: 1180, y: 922, w: 84, bare: true, art: 'bracket', noSpawn: true }, { x: 1092, y: 846, w: 80, bare: true, art: 'bracket', noSpawn: true },
    { x: 1150, y: 770, w: 370, bare: true, art: 'bough' },
    { x: 1092, y: 694, w: 80, bare: true, art: 'bracket', noSpawn: true }, { x: 1176, y: 618, w: 80, bare: true, art: 'bracket', noSpawn: true },
    { x: 980, y: 540, w: 460, bare: true, art: 'deck' },
    // the snail, there and back along its vine
    { x: 1462, y: 548, w: 70, bare: true, art: 'snail', noSpawn: true, drift: { dx: 226, period: 13 } },
    // the willow's bowed back, and the arm she's propped up on
    { x: 1772, y: 560, w: 368, pts: [[1772, 604], [1840, 574], [1925, 560], [2010, 574], [2085, 606], [2140, 640]], bare: true, art: 'back' },
    { x: 2120, y: 776, w: 274, bare: true, art: 'limb' },
    // a hanky hung out to dry, big as a sheet: it throws you
    { x: 2436, y: 716, w: 152, bare: true, art: 'sheet', noSpawn: true },
    // the poets' stump
    { x: 2400, y: 880, w: 350, bare: true, art: 'stump' },
    // the straight old tree, the same way up
    { x: 2950, y: 886, w: 80, bare: true, art: 'bracket', noSpawn: true }, { x: 2890, y: 808, w: 330, bare: true, art: 'bough' }, { x: 2650, y: 730, w: 315, bare: true, art: 'bough' },
    { x: 2946, y: 652, w: 80, bare: true, art: 'bracket', noSpawn: true }, { x: 2866, y: 574, w: 80, bare: true, art: 'bracket', noSpawn: true },
    { x: 2690, y: 494, w: 480, bare: true, art: 'deck' },
    // the gecko's twig, half hidden past the east crown (the map's secret: a mount, data/mounts.js)
    { x: 3196, y: 482, w: 56, bare: true, art: 'twig', noSpawn: true },
    // a root out over the pond (a quiet nook to fish from)
    { x: 1570, y: 1000, w: 92, bare: true, walkOn: true, art: 'jetty', noSpawn: true },
  ],
  // Beards of moss down from the crowns; the willow's hair.
  ropes: [
    { x: 1400, top: 540, bottom: 770 },
    { x: 2030, top: 583, bottom: 1000 }, { x: 2130, top: 634, bottom: 776 }, { x: 2176, top: 776, bottom: 1000 },
    { x: 2726, top: 494, bottom: 730 }, { x: 3130, top: 494, bottom: 808 },
  ],
  springs: [{ x: 2512, y: 716, w: 142, sag: 10, up: 284, kind: 'painted', art: 'sheet' }],
  // The woods' painted scenery (render/slowmoss/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'timber', x: 206 }, { kind: 'roots', x: 352 },
    { kind: 'tally', x: 604 }, { kind: 'tent', x: 700, k: 0 }, { kind: 'tent', x: 806, k: 1 }, { kind: 'pot', x: 884 }, { kind: 'trap', x: 962 },
    { kind: 'tree', x: 1170, top: 320 }, { kind: 'cart', x: 1424 }, { kind: 'stop', x: 1414, y: 540 },
    { kind: 'willow', x: 2156 }, { kind: 'tissues', x: 2358 },
    { kind: 'tree', x: 2940, top: 270 },
    ...[560, 3196].map((x) => ({ kind: 'cushion', x })),
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay(), worked out below with the other maps).
  spawnRule: {
    monsters: 25,
    zones: [
      { name: 'Forest Floor', mobs: ['mosstort', 'mossowlet'] },
      { name: 'Branchways', from: 900, mobs: ['mossowlet', 'mosstort'] },
      { name: 'Canopy', from: 660, mobs: ['redpanda', 'mossowlet'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each where its kind belongs (layout.js sourcesOf).
  nodes: [
    { ...SPOT.ore(2), x: 268, y: 1000 }, { ...SPOT.wood(2), x: 1390, y: 1000 }, { ...SPOT.herb(2, 'chanterelle'), x: 2790, y: 964 },
    { ...SPOT.fiber(2), x: 1470, y: 770 }, { ...SPOT.honey(2), x: 2300, y: 776 }, { ...SPOT.wood(2), x: 3180, y: 808 },
    { ...SPOT.night(2), x: 2800, y: 494 },
  ],
  // Each door two young trees grown together, their moss tied back like curtains (`art.peek`: what's through it).
  portals: [
    { id: 'west', x: 94, y: 1000, to: 'harbor', toPortal: 'east', way: true, signed: true, wipe: ['#ffe4c8', '#fff4ea'], art: { kind: 'mossgate', peek: 'harbor', light: '#ffe0c0' } },
    { id: 'east', x: 3324, y: 964, to: 'grove', toPortal: 'west', way: true, signed: true, wipe: ['#c8b8e8', '#f0e8ff'], art: { kind: 'mossgate', peek: 'grove', light: '#e0d0ff' } },
    { id: 'manor', x: 1292, y: 540, to: 'manor_gate', toPortal: 'south', label: 'Moonlit Manor', way: true, signed: true, wipe: ['#a898d8', '#e8e0f8'], art: { kind: 'mossgate', peek: 'manor', light: '#d8c8ff' } },
    { id: 'glade', x: 3074, y: 494, to: 'glade', toPortal: 'west', label: 'Whispering Glade', way: true, signed: true, wipe: ['#bfe0ff', '#eef8ff'], art: { kind: 'mossgate', peek: 'glade', light: '#cfe8ff' } },
  ],
  npcs: [],
  deco: [],
  // Firefly jars hung under the crowns and off her arm; the mushroom footlights of the stage.
  lamps: [{ x: 1050, y: 572, art: 'jar' }, { x: 2346, y: 806, art: 'jar' }, { x: 2850, y: 526, art: 'jar' }, { x: 2424, y: 872, c: '#ffe0a0', art: 'cap' }, { x: 2726, y: 872, c: '#ffe0a0', art: 'cap' }],
  spirit: { x: 1925, y: 470 },
  finds: [{ x: 3224, y: 482, mount: 'gecko', say: 'It scurried up your arm and settled on your shoulder.' }],
  habitats: { mossowlet: { naps: true }, mosstort: { play: true, naps: true, home: { x: 1330, y: 1000 } }, redpanda: { naps: true } },
};
