import { SPOT } from '../gathering.js';

// Clover Hills (remade from scratch 2026-12-16, docs/remakes/clover-hills.md). The barn was stuffed so full of hay that it
// burst, and went on bursting: the hill it stands on is all hay that came out of it. The wind stopped, so the windmill is
// tied down and the washing dries on its sails, and a water wheel does its work, hauling a hay trolley across the valley.
// Under the field, the sprouts you step over turn out to be the tops of enormous vegetables hanging in the Root Cellar.
// West to east: two sheaves leaning together (Petal Meadow), the scarecrow in stolen left socks, the clover knoll, the
// washing line; the hay hill with the barn on top; the pond with its giant carp, the wheel; the windmill on its knoll; the
// hay cart stood on end (Pastel Harbor). Painted by render/cloverhills/, which reads every position from here.
export default {
  id: 'meadow2', name: 'Clover Hills', theme: 'meadow', town: 'harbor', world: { x: 162, y: 196 },
  width: 3100, height: 1348, groundY: 1330,
  underfoot: { floor: [[2236, 2494, 'wood'], 'grass'], carrot: 'wood', loft: 'wood', crates: 'wood', trolley: 'wood', stage: 'wood', sail: 'wood', basket: 'wood', jetty: 'wood' },
  perSpawn: 2,
  look: { painted: 'cloverhills', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, settle: false, noAmbient: true, rainbow: 0, rabbits: 0, bees: 0, critters: [], clouds: false, noFace: true, sky: ['#2f9ee6', '#8fd4f4', '#f4f3d0'], far: '#b8e2a8', mid: '#a8d880', midTrim: '#7fc86e', light: 'harvest', propKeep: 0.8 },
  zones: [
    { name: 'Root Cellar', from: Infinity, color: '#b06a3c' },
    { name: 'Farm Fields', from: 1050, color: '#4f9a3a' },
    { name: 'Hayloft Ridge', from: 850, color: '#d89a28' },
  ],
  // The field, with the cellar dug into it: its walls are real earth, its roof the field itself.
  terrain: [[0, 1000], [170, 1000], [290, 940], [470, 940], [590, 1000], [840, 1000], [840, 1330], [2160, 1330], [2160, 1000], [2520, 1000], [2620, 940], [2800, 940], [2900, 1000], [3100, 1000]],
  // The pond lies under its plank bridge (the bridge is the ground there): cut open, so you see who lives in it.
  water: [{ x1: 2236, x2: 2494, y: 1014, kind: 'pond', lilies: false, reeds: false }],
  platforms: [
    // the field over the cellar: nobody drops through it, the two hatches are the ways down
    { x: 840, y: 1000, w: 1319, solid: true, bare: true, art: 'roof' },
    // the hay hill, shelf over shelf to the barn's yard on top
    { x: 1040, y: 918, w: 360, bare: true, art: 'hay' }, { x: 1340, y: 836, w: 490, bare: true, art: 'hay' }, { x: 1080, y: 754, w: 340, bare: true, art: 'hay' },
    { x: 1360, y: 672, w: 430, bare: true, art: 'hay' }, { x: 1150, y: 590, w: 570, bare: true, art: 'hay' },
    { x: 1390, y: 450, w: 100, bare: true, art: 'loft' },
    // the trolley the water wheel hauls along its cable, from the hill to the mill and back
    { x: 1850, y: 754, w: 110, drift: { dx: 590, period: 16 }, bare: true, art: 'trolley', noSpawn: true },
    // the windmill: its stage, the two level sails, the basket pegged to the top one
    { x: 2600, y: 860, w: 200, bare: true, art: 'stage', noSpawn: true }, { x: 2555, y: 700, w: 290, bare: true, art: 'sail' }, { x: 2640, y: 556, w: 120, bare: true, art: 'basket', noSpawn: true },
    // the cellar: harvest crates, and the carrot that grew sideways
    { x: 960, y: 1248, w: 240, bare: true, art: 'crates' }, { x: 1230, y: 1164, w: 360, bare: true, art: 'carrot' }, { x: 1620, y: 1248, w: 240, bare: true, art: 'crates' },
    // three boards at the bridge's edge to fish from
    { x: 2388, y: 990, w: 92, style: 'planks', walkOn: true, bare: true, art: 'jetty', noSpawn: true },
  ],
  scenery: [
    { kind: 'barn', x: 1475, foot: 590, w: 250 },
    { kind: 'mill', x: 2700, foot: 940, hub: 700 },
    { kind: 'wheel', x: 2300, y: 944, r: 50 },
    { kind: 'scarecrow', x: 158 },
    { kind: 'washing', x: 650, to: 800 },
    { kind: 'skeps', x: 1140, foot: 754 },
    { kind: 'logs', x: 2958 },
    { kind: 'spring', x: 2556, h: 106 },
    { kind: 'boots', x: 1236, y: 876 }, { kind: 'oldwheel', x: 1580, y: 790, r: 30 }, { kind: 'fork', x: 1076, foot: 918 },
    { kind: 'berries', x: 330 },
    // the crops in their rows, seen from above and from under: `r` how big the root really is
    ...[[994, 'turnip', 46], [1072, 'carrot', 30], [1146, 'beet', 40], [1290, 'onion', 24], [1372, 'radish', 20], [1452, 'onion', 22], [1530, 'radish', 22], [1652, 'beet', 48], [1752, 'carrot', 34], [1822, 'turnip', 40], [1954, 'daikon', 50], [2032, 'carrot', 25]].map(([x, veg, r]) => ({ kind: 'crop', x, veg, r })),
    { kind: 'prop', x: 1216 }, { kind: 'prop', x: 1604 }, { kind: 'niche', x: 1342 }, { kind: 'niche', x: 1540 },
    { kind: 'socks', x: 1270, foot: 1330 },
  ],
  // Old MacGoblin kicks the barn doors open and stomps out into his yard.
  nest: { mob: 'macgoblin', x: 1440, y: 590, kills: 150, name: 'The big barn', wake: "WHO'S TROMPING ON MY CLOVER?! Everyone to the barn!", stirs: ['Heavy hooves clop back and forth in the big barn... someone is pacing.', 'A loud SNORT shakes the barn doors! Someone big is VERY grumpy.'] },
  habitats: { sproutling: { naps: true, home: { x: 1420, y: 1330 } }, brownie: { home: { x: 1740, y: 1330 } }, strawhog: { naps: true }, pumpgob: { naps: true, home: { x: 720, y: 1000 } }, lambkin: { play: true, naps: true }, harvmouse: { play: true } },
  spirit: { x: 2700, y: 500 },
  lamps: [...[[392, 878], [2196, 938], [2914, 938]].map(([x, y]) => ({ x, y, art: 'post' })), ...[932, 1214, 1606, 1880].map((x) => ({ x, y: 1112, art: 'lantern' })), { x: 1440, y: 440 }],
  // A bale at the hill's foot throws you up toward its second shelf.
  springs: [{ x: 1908, y: 1000, up: 214, kind: 'painted', art: 'bale' }],
  // The rope from the barn's yard down over the washing to the clover knoll: ride it on a clothes peg.
  ziplines: [{ x1: 1172, y1: 544, x2: 440, y2: 894, hang: 46 }],
  ropes: [
    { x: 905, top: 1000, bottom: 1330, ladder: true }, { x: 2100, top: 1000, bottom: 1330, ladder: true },
    { x: 1478, top: 450, bottom: 590, ladder: true }, { x: 2640, top: 700, bottom: 860, ladder: true }, { x: 2700, top: 556, bottom: 700, ladder: true },
  ],
  portals: [
    { id: 'west', x: 44, y: 1000, to: 'meadow1', toPortal: 'east', labelAt: 62, way: true, signed: true, wipe: ['#ffd0e0', '#fff8e8'], art: { kind: 'sheaves', light: '#ffd4b8' } },
    { id: 'east', x: 3050, y: 1000, to: 'harbor', toPortal: 'west', labelAt: 62, way: true, signed: true, wipe: ['#9fd8ff', '#fff1df'], art: { kind: 'cart', light: '#bfe8ff' } },
  ],
  npcs: [],
  deco: [],
  // Its monsters spawn by the field rule (data/climb.js lay()), from its own floors and zones.
  spawnRule: {
    monsters: 26,
    quiet: [[2350, 1000, 200], [1172, 590, 60], [440, 940, 60]],
    zones: [
      { name: 'Root Cellar', mobs: ['sproutling', 'brownie'] },
      { name: 'Farm Fields', from: 1050, mobs: ['strawhog', 'pumpgob'] },
      { name: 'Hayloft Ridge', from: 850, mobs: ['lambkin', 'harvmouse'] },
    ],
  },
  spawns: [],
  nodes: [
    { ...SPOT.ore(1), x: 1440, y: 1330 }, { ...SPOT.ore(1), x: 2040, y: 1330 },
    { ...SPOT.fruit(1, 'wild_strawberry'), x: 330, y: 940 }, { ...SPOT.herb(1, 'clover'), x: 614, y: 1000 },
    { ...SPOT.honey(1), x: 1140, y: 754 }, { ...SPOT.night(1), x: 1740, y: 672 },
    { ...SPOT.wood(1), x: 2958, y: 1000 }, { ...SPOT.fiber(1), x: 2778, y: 940 },
  ],
};
