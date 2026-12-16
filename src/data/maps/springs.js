import { SPOT } from '../gathering.js';

// Serpent Springs (remade from scratch 2026-12-16, docs/remakes/serpent-springs.md): painted (render/serpentsprings/,
// `painted: 'serpentsprings'`). Grandma tiled the whole cliff in a glaze that only shows its colours when it's warm, and
// wrote the Lamias' bill on it. Lamias are cold-blooded: the tiles never warm for them, so in all these years nobody has
// read it. You are warm. Walk along a wall and the colours wake beside you; jump on a HOT tap and the hot water runs
// through every wall on the cliff at once, the serpent in the tiles wakes from his tail in the yard to his head over the
// Grand Bath, and the whole bill can be read: its last line is "total due: keep it warm", which they have been paying
// all along.
// The Hot Spring Pools on the ground (in from the Crystal Cave, the Rose Grotto behind the falls), the tiled terraces
// up the middle, each with its own bath or job, the Grand Bath with Grandma's bathhouse on it, and the snow the falls
// come from. West, hops over the towel poles to the milk stall and Grandma's own bath, a quiet place to fish; east, the
// bare cliff where she ran out of tiles, with the Candy Volcano road and Lilith's rose ledge.
export default {
  id: 'springs', name: 'Serpent Springs', theme: 'springs', town: 'grove', world: { x: 256, y: 40 }, perSpawn: 3,
  width: 2600, height: 2140, groundY: 2040,
  underfoot: { pole: 'wood', stool: 'wood', hut: 'wood', bridge: 'wood', pail: 'wood', tub: 'wood', sheet: 'cloud', snow: 'snow', bath: 'stone', rock: 'stone', roof: 'stone', soap: 'stone', tap: 'stone', floor: 'stone' },
  look: { painted: 'serpentsprings', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#86c9d2', '#cfe9e2', '#ffeeda'], far: '#9cc9c8', mid: '#b4dccf', midTrim: '#86bfb2', propKeep: 0.8, plant: true },
  zones: [
    { name: 'Hot Spring Pools', from: Infinity, color: '#e0705a' },
    { name: 'The Tiled Terraces', from: 1760, color: '#3fa58f' },
    { name: 'The Grand Bath', from: 800, color: '#4fb0d8', look: { sky: ['#8fcfe2', '#d6eef0', '#fff0e0'] } },
    { name: 'Snowmelt Top', from: 420, color: '#8a86b0', look: { sky: ['#a9c6e6', '#dde8f4', '#fff4ee'] } },
  ],
  terrain: [[0, 2040], [2600, 2040]],
  // `art` what a ledge is: a tiled `bath` terrace (`basin`: the stretch of it you wade in, `fill` what's in it), a
  // towel `pole`, a bar of `soap`, the sauna `hut`'s roof, the bathhouse's `roof`, a hung bath `sheet`, bare `rock`,
  // the `snow`, a `tap` (the painted handle you hop on). `wall`: the side it grows out of the cliff.
  platforms: [
    { x: 930, y: 1960, w: 100, bare: true, art: 'stool', noSpawn: true },
    { x: 330, y: 1880, w: 570, bare: true, art: 'bath', name: 'wash' },
    { x: 700, y: 1730, w: 800, bare: true, art: 'bath', name: 'rinse', basin: [900, 1380], fill: 'hot' },
    { x: 1540, y: 1744, w: 84, bare: true, art: 'pail', noSpawn: true, lift: { dy: 250, period: 12 } },
    { x: 556, y: 1660, w: 104, bare: true, art: 'pole', noSpawn: true },
    { x: 430, y: 1590, w: 90, bare: true, art: 'pole', noSpawn: true },
    { x: 0, y: 1520, w: 390, bare: true, art: 'bath', name: 'milk', wall: 'west' },
    { x: 434, y: 1516, w: 140, bare: true, art: 'pole', noSpawn: true },
    { x: 618, y: 1516, w: 98, bare: true, art: 'pole', noSpawn: true },
    { x: 760, y: 1524, w: 98, bare: true, art: 'pole', noSpawn: true },
    { x: 900, y: 1530, w: 880, bare: true, art: 'bath', name: 'long', basin: [1010, 1480], fill: 'hot' },
    { x: 1560, y: 1446, w: 170, bare: true, art: 'hut', noSpawn: true },
    { x: 640, y: 1362, w: 880, bare: true, art: 'bath', name: 'scrub' },
    { x: 380, y: 1278, w: 234, bare: true, art: 'bath', name: 'towels', noSpawn: true },
    { x: 0, y: 1204, w: 336, bare: true, art: 'bath', name: 'own', wall: 'west', basin: [150, 290], fill: 'deep', noSpawn: true },
    { x: 440, y: 1080, w: 740, bare: true, art: 'bath', name: 'bubble', basin: [620, 1020], fill: 'foam' },
    { x: 1222, y: 996, w: 100, bare: true, art: 'soap', noSpawn: true },
    { x: 1364, y: 912, w: 106, bare: true, art: 'soap', noSpawn: true },
    { x: 1500, y: 836, w: 100, bare: true, art: 'soap', noSpawn: true },
    { x: 400, y: 760, w: 1400, bare: true, art: 'bath', name: 'grand', basin: [880, 1640], fill: 'grand' },
    { x: 1800, y: 760, w: 220, bare: true, art: 'bridge', noSpawn: true },
    { x: 470, y: 590, w: 350, bare: true, art: 'roof', noSpawn: true },
    { x: 690, y: 372, w: 110, bare: true, art: 'tub', noSpawn: true },
    { x: 844, y: 384, w: 170, bare: true, art: 'sheet', noSpawn: true },
    { x: 1054, y: 394, w: 170, bare: true, art: 'sheet', noSpawn: true },
    { x: 1264, y: 382, w: 170, bare: true, art: 'sheet', noSpawn: true },
    { x: 1474, y: 368, w: 170, bare: true, art: 'sheet', noSpawn: true },
    { x: 1684, y: 354, w: 170, bare: true, art: 'sheet', noSpawn: true },
    { x: 2160, y: 1860, w: 440, bare: true, art: 'rock', wall: 'east' },
    { x: 2100, y: 1640, w: 500, bare: true, art: 'rock', wall: 'east' },
    { x: 2010, y: 1370, w: 590, bare: true, art: 'rock', wall: 'east' },
    { x: 2060, y: 1080, w: 540, bare: true, art: 'rock', wall: 'east', rose: true, noSpawn: true },
    { x: 2020, y: 760, w: 580, bare: true, art: 'rock', wall: 'east' },
    { x: 2120, y: 560, w: 480, bare: true, art: 'rock', wall: 'east' },
    { x: 1898, y: 340, w: 702, bare: true, art: 'snow', wall: 'east' },
    { x: 1082, y: 2010, w: 36, bare: true, art: 'tap', noSpawn: true },
    { x: 92, y: 1490, w: 36, bare: true, art: 'tap', noSpawn: true },
    { x: 722, y: 560, w: 36, bare: true, art: 'tap', noSpawn: true },
  ],
  ropes: [
    { x: 840, top: 1730, bottom: 1880, ladder: true },
    { x: 1440, top: 1530, bottom: 1730, ladder: true },
    { x: 556, top: 1080, bottom: 1278, ladder: true },
    { x: 488, top: 590, bottom: 760, ladder: true },
    { x: 2500, top: 1860, bottom: 2040, ladder: true },
    { x: 2200, top: 1640, bottom: 1860, ladder: true },
    { x: 2360, top: 1370, bottom: 1640, ladder: true },
    { x: 2150, top: 1080, bottom: 1370, ladder: true },
    { x: 2440, top: 760, bottom: 1080, ladder: true },
    { x: 2180, top: 560, bottom: 760, ladder: true },
    { x: 2370, top: 340, bottom: 560, ladder: true },
  ],
  // The HOT taps: hop on the handle, it turns under you, and the hot water throws you up and runs through every tile.
  springs: [
    { x: 1100, y: 2010, up: 318, kind: 'painted', art: 'tap', say: 'HOT' },
    { x: 110, y: 1490, up: 322, kind: 'painted', art: 'tap', say: 'HOTTER' },
    { x: 740, y: 560, up: 224, kind: 'painted', art: 'tap', say: 'TOO HOT' },
  ],
  // The soap bubbles rising off the leaky pipe by the falls: Up to ride them to the Candy Volcano road.
  updrafts: [{ x: 2050, w: 54, top: 1326, bottom: 2040, kind: 'boiler' }],
  scenery: [
    { kind: 'footbath', x0: 1180, x1: 1480, y: 2040 },
    { kind: 'falls', x: 1900, w: 100 },
    { kind: 'pier', x: 760, top: 1730, bottom: 2040 },
    { kind: 'pier', x: 1440, top: 1530, bottom: 1730 },
    { kind: 'pier', x: 950, top: 1362, bottom: 1530 },
    { kind: 'pier', x: 1130, top: 1080, bottom: 1362 },
    { kind: 'pier', x: 494, top: 760, bottom: 1080 },
    { kind: 'mural', x: 1260, y: 760, w: 420, h: 204 },
    // (the hot water spilling from each bath into the next)
    { kind: 'spill', x: 940, y0: 760, y1: 1080, w: 26 },
    { kind: 'spill', x: 1000, y0: 1080, y1: 1362, w: 18 },
    { kind: 'spill', x: 1180, y0: 1362, y1: 1530, w: 20 },
    { kind: 'spill', x: 1060, y0: 1530, y1: 1730, w: 26 },
    { kind: 'spill', x: 1300, y0: 1730, y1: 2040, w: 22 },
    // (the bill, a line to a wall)
    { kind: 'bill', x: 1218, y: 2040, say: 'DEAR LAMIAS,' },
    { kind: 'bill', x: 348, y: 1880, say: 'BATHS 9000' },
    { kind: 'bill', x: 24, y: 1520, say: 'MILK: 412' },
    { kind: 'bill', x: 1488, y: 1530, say: 'TOWELS.' },
    { kind: 'bill', x: 1236, y: 1362, say: 'SINGING' },
    { kind: 'bill', x: 396, y: 1278, say: '"LA"!' },
    { kind: 'bill', x: 1164, y: 760, say: 'TOTAL DUE:' },
    { kind: 'sign', say: 'WASH|FIRST', x: 284, y: 2040 },
    { kind: 'shoes', x: 500, y: 2040 },
    { kind: 'wash', x: 440, y: 1880 }, { kind: 'wash', x: 600, y: 1880 },
    { kind: 'kiosk', x: 250, y: 1520 },
    { kind: 'sauna', x: 1645, y: 1530 },
    { kind: 'roller', x: 800, y: 1362 }, { kind: 'roller', x: 900, y: 1362 },
    { kind: 'parasol', x: 90, y: 1204 },
    { kind: 'sign', say: 'BUBBLE|BATH', x: 1072, y: 1080 },
    { kind: 'bathhouse', x: 640, y: 760, w: 350, h: 170 },
    { kind: 'sign', say: 'GRAND|BATH', x: 1720, y: 760 },
    { kind: 'chimney', x: 640, y: 590 },
    { kind: 'sign', say: 'OUT OF|TILES', x: 2276, y: 560 },
    { kind: 'rosebush', x: 2300, y: 1080 },
  ],
  spawnRule: {
    monsters: 26,
    ground: 5,
    quiet: [[2050, 2040, 80], [2050, 1370, 80], [1900, 2040, 130], [1130, 2040, 60], [1582, 2040, 80], [460, 760, 80]],
    zones: [
      { name: 'Hot Spring Pools', mobs: ['lamiatrainee', 'lamia', 'shade'] },
      { name: 'The Tiled Terraces', from: 1760, mobs: ['lamia', 'shade', 'saunalamia'] },
      { name: 'The Grand Bath', from: 800, mobs: ['lamia', 'lamiamanager', 'shade'] },
      { name: 'Snowmelt Top', from: 420, mobs: ['shade'] },
    ],
  },
  spawns: [],
  nodes: [
    { ...SPOT.wood(3), x: 190, y: 2040 }, { ...SPOT.fiber(3), x: 2410, y: 1860 }, { ...SPOT.fiber(3), x: 2550, y: 1640 },
    { ...SPOT.herb(3, 'steam_ginger'), x: 2220, y: 2040 }, { ...SPOT.herb(3, 'steam_ginger'), x: 2240, y: 1370 }, { ...SPOT.ore(3), x: 2240, y: 340 },
  ],
  portals: [
    { id: 'west', x: 60, y: 2040, to: 'cave', toPortal: 'springs', label: 'Crystal Cave', way: true, signed: true, labelAt: 140, wipe: ['#3a2f7a', '#c9b6ff'], art: { kind: 'cave', say: 'CRYSTAL|CAVE' } },
    { id: 'east', x: 2530, y: 340, to: 'peak', toPortal: 'west', label: 'Frozen Peak', way: true, signed: true, labelAt: 140, wipe: ['#a6c6ff', '#ffffff'], art: { kind: 'peak', say: 'FROZEN|PEAK' } },
    // The way to the Clockwork Carnival's road and the Candy Volcano (the Sugar Trail).
    { id: 'volcano', x: 2530, y: 1370, to: 'sugar_trail', toPortal: 'west', label: 'Candy Volcano', way: true, signed: true, labelAt: 140, wipe: ['#ff9ec4', '#fff0c8'], art: { kind: 'candy', say: 'CANDY|VOLCANO' } },
    // The Rose Grotto is through the rose arch behind the waterfall.
    { id: 'grotto', x: 1900, y: 2040, to: 'grotto', toPortal: 'west', label: 'Rose Grotto', way: true, signed: true, labelAt: 140, wipe: ['#ff9cc0', '#fff0f4'], art: { kind: 'grotto', say: 'ROSE|GROTTO' } },
  ],
  npcs: [],
  lamps: [
    { x: 1700, y: 2004, c: '#ffe0a8', art: 'stone' }, { x: 2400, y: 2004, c: '#ffe0a8', art: 'stone' }, { x: 730, y: 1694, c: '#ffe0a8', art: 'stone' },
    { x: 680, y: 1326, c: '#ffe0a8', art: 'stone' }, { x: 1480, y: 1326, c: '#ffe0a8', art: 'stone' }, { x: 310, y: 1168, c: '#ffe0a8', art: 'stone' },
    { x: 2420, y: 1334, c: '#ffe0a8', art: 'stone' }, { x: 2080, y: 1044, c: '#ffc0d4', art: 'stone' }, { x: 2300, y: 724, c: '#ffe0a8', art: 'stone' },
    { x: 2010, y: 304, c: '#ffe0a8', art: 'stone' },
  ],
  spirit: { x: 1560, y: 660 },
  habitats: { lamia: { naps: true, home: { x: 1000, y: 760 } }, shade: { play: true } },
};
