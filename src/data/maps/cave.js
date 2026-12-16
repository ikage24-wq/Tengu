import { SPOT } from '../gathering.js';

// Crystal Cave (remade from scratch 2026-12-16, docs/remakes/crystal-cave.md): painted (render/sunpipes/, `painted:
// 'sunpipes'`). Prismaris is scared of the dark, so he has had the sun plumbed in. Daylight falls through the crack in the
// roof into a brass funnel, an organ of crystal splits it into colours, and it runs through glass pipes like water to every
// lamp in the cave; what's left over goes in the tank, in jars, in the bath. There's a plug on a chain with DO NOT PULL on
// it, and it's the quickest way up. Climb it and all the light runs out: and the cave, in the dark, is the prettiest it
// ever is. Then the sun comes back down the pipes, lamp by lamp.
//   bottom  the turtles' old lake, lit from below; his two doors; the lamps he has borrowed
//   middle  his bed, the bottling works, the plug, the tank; Serpent Springs' warm tunnel in the east wall
//   top     the Skylight Ledge: the funnel, the bath of sunshine, the Sky Garden up through the crack
// In Chapter 10 he has drunk the lot and the pipes are empty; after it he has a star of his own.
const shelf = (on, x, x1, y, more = {}) => ({ x, y, w: x1 - x, bare: true, art: 'shelf', on, ...more });
const pipe = (c, x, x1, y) => ({ x, y, w: x1 - x, bare: true, art: 'pipe', c });
const slab = (x, w, y, more = {}) => ({ x, y, w, bare: true, art: 'slab', noSpawn: true, ...more });
const run = (c, ...pts) => ({ kind: 'run', c, pts });
const beam = (w, c, ...pts) => ({ kind: 'beam', w, c, pts });
export default {
  id: 'cave', name: 'Crystal Cave', theme: 'cave', town: 'grove', world: { x: 336, y: 148 }, perSpawn: 3,
  width: 3200, height: 1800, groundY: 1700,
  underfoot: { shelf: 'crystal', pipe: 'crystal', slab: 'crystal', chandelier: 'crystal', dock: 'crystal' },
  look: { painted: 'sunpipes', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, ceiling: true, clouds: false, light: 'sunpipes', sky: ['#1c4a63', '#24566c', '#2d6474'], far: '#2d6474', mid: '#1f4a60', midTrim: '#3c7a88', propKeep: 0.8 },
  // (listed bottom first, each from its height up)
  zones: [
    { name: 'Turtle Lake', from: Infinity, color: '#5cd4f0' },
    { name: 'The Light Works', from: 1500, color: '#ffc94a' },
    { name: 'Skylight Ledge', from: 460, color: '#fff0b0' },
  ],
  terrain: [[0, 1640], [300, 1640], [400, 1700], [900, 1700], [930, 1750], [1606, 1750], [1636, 1700], [2620, 1700], [2740, 1630], [3200, 1630]],
  water: [{ x1: 904, x2: 1632, y: 1710, kind: 'sunlake', noWade: true }],
  platforms: [
    // the top
    shelf('bats', 0, 644, 380), pipe('gold', 680, 1264, 360), shelf('sun', 1300, 1940, 344), shelf('bath', 1976, 2700, 330), shelf('jars', 2740, 3200, 344),
    // the upper works
    shelf('candles', 0, 560, 700), pipe('rose', 596, 1144, 712), shelf('organ', 1180, 1800, 700), shelf('ball', 2100, 2580, 780), shelf('shadow', 2616, 2920, 830),
    // the middle
    shelf('entry', 0, 620, 1060), pipe('mint', 654, 1090, 1070), shelf('tank', 1124, 1900, 1080), shelf('springs', 2590, 3200, 1180),
    // the lower works
    shelf('bed', 0, 560, 1400), slab(594, 72, 1440), shelf('works', 700, 1160, 1480), shelf('plug', 1200, 1820, 1400), slab(1856, 70, 1350), shelf('lights', 1960, 2460, 1300), slab(2492, 64, 1240), shelf('street', 2760, 3200, 1420),
    // the crystal you fish off, and the chandelier, which goes up and down
    { x: 886, y: 1684, w: 112, bare: true, art: 'dock', walkOn: true, noSpawn: true },
    { x: 1936, y: 766, w: 130, bare: true, art: 'chandelier', noSpawn: true, lift: { dy: 314, period: 12, down: true } },
  ],
  // ladders of crystal rungs, and three chains with a plug on them (`plug`: which)
  ropes: [
    { x: 120, top: 380, bottom: 700, ladder: true }, { x: 520, top: 700, bottom: 1060, ladder: true }, { x: 330, top: 1060, bottom: 1400, ladder: true }, { x: 480, top: 1400, bottom: 1700, ladder: true },
    { x: 1400, top: 344, bottom: 700, ladder: true }, { x: 1240, top: 700, bottom: 1080, ladder: true }, { x: 1740, top: 1400, bottom: 1700, ladder: true },
    { x: 2650, top: 830, bottom: 1180, ladder: true }, { x: 2300, top: 1300, bottom: 1700, ladder: true }, { x: 2820, top: 1180, bottom: 1420, ladder: true }, { x: 3130, top: 1420, bottom: 1630, ladder: true },
    { x: 1560, top: 1080, bottom: 1400, plug: 1 }, { x: 2160, top: 330, bottom: 780, plug: 2 }, { x: 1040, top: 1070, bottom: 1480, plug: 3 },
  ],
  // Tora's draught: warm air off the springs' tunnel, up the east wall and out of the crack (Up to ride it)
  updrafts: [{ x: 3020, w: 50, top: 304, bottom: 1180, kind: 'draught' }],
  scenery: [
    { kind: 'crack', x: 2010, w: 600 },
    { kind: 'bats', x: 300, y: 380 },
    { kind: 'funnel', x: 1800, y: 344 }, { kind: 'tub', x: 2440, y: 330 }, { kind: 'lounger', x: 2610, y: 330 },
    { kind: 'sky', say: 'DAWN', x: 2812, y: 344 }, { kind: 'sky', say: 'NOON', x: 2920, y: 344 }, { kind: 'sky', say: 'DUSK', x: 3126, y: 344 },
    { kind: 'candles', x: 280, y: 700 }, { kind: 'organ', x: 1560, y: 700 }, { kind: 'ball', x: 2350, y: 780 }, { kind: 'shadow', x: 2790, y: 830 },
    { kind: 'board', say: 'LIGHTS STAY ON', x: 200, y: 1060 }, { kind: 'bucket', x: 590, y: 1060 },
    { kind: 'tank', x: 1560, y: 1080 }, { kind: 'gauge', x: 1800, y: 1080 },
    { kind: 'bed', x: 150, y: 1400 }, { kind: 'works', x: 852, y: 1480 }, { kind: 'board', say: 'DO NOT PULL', x: 1440, y: 1400 }, { kind: 'cabinet', x: 2110, y: 1300 }, { kind: 'street', x: 2990, y: 1420 },
    { kind: 'sunflowers', x: 170 }, { kind: 'empties', x: 640 }, { kind: 'fountain', x: 1270, y: 1712 }, { kind: 'ours', x: 1870 }, { kind: 'borrowed', x: 2930 },
    // the pipes, each in its own colour, from where the light's let in to where it's let out
    run('gold', [1800, 360], [1800, 500], [1610, 500], [1610, 560]),
    run('gold', [1850, 360], [1850, 440], [2872, 440], [2872, 784]),
    run('rose', [1480, 640], [1120, 640], [1120, 900], [420, 900], [420, 1200], [62, 1200], [62, 1240]),
    run('mint', [1500, 730], [1500, 850], [1350, 850], [1350, 1220], [852, 1220], [852, 1362]),
    run('aqua', [1620, 730], [1620, 800], [1760, 800], [1760, 1270], [1270, 1270], [1270, 1712]),
    run('violet', [1664, 640], [1880, 640], [1880, 930], [2110, 930], [2110, 1180]),
    run('violet', [2110, 930], [2680, 930], [2680, 1330], [2990, 1330]),
    run('white', [1840, 1100], [1840, 1540], [2120, 1540]),
    // the great crystals everything in the middle of the cave is built on
    beam(64, 'ice', [430, 1760], [1290, 600]), beam(52, 'rose', [900, 1790], [1330, 1290]), beam(70, 'ice', [1480, 1790], [1180, 980]),
    beam(58, 'mint', [940, 1800], [600, 1330]), beam(76, 'ice', [2330, 1770], [1700, 590]), beam(50, 'aqua', [1960, 1770], [2420, 1180]), beam(60, 'ice', [1470, 1790], [2210, 660]),
    beam(66, 'ice', [3230, 1500], [2460, 640]), beam(48, 'rose', [2560, 1760], [2010, 1220]), beam(54, 'ice', [3230, 900], [2600, 210]), beam(56, 'ice', [1480, 60], [1010, 800]), beam(46, 'violet', [1720, 60], [1960, 560]),
  ],
  // Prism Scorpions up in the sun and down through the works, Nightlight Octopuses round their lake
  spawnRule: {
    monsters: 25,
    ground: 5,
    quiet: [[3020, 1180, 60], [3020, 344, 60], [2240, 330, 90]],
    zones: [
      { name: 'Turtle Lake', mobs: ['rockgolem', 'rockgolem', 'crystalslime'] },
      { name: 'The Light Works', from: 1500, mobs: ['crystalslime', 'rockgolem'] },
      { name: 'Skylight Ledge', from: 460, mobs: ['crystalslime'] },
    ],
  },
  spawns: [],
  nodes: [
    { ...SPOT.ore(3), x: 440, y: 700 }, { ...SPOT.ore(3, { gem: 0.18 }), x: 2570, y: 1700 }, { ...SPOT.ore(3), x: 2900, y: 1180 },
    { ...SPOT.herb(3, 'crystal_truffle'), x: 420, y: 1400 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 2400, y: 1300 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 1340, y: 1080 },
    { ...SPOT.herb(3, 'duskcap', { night: true }), x: 760, y: 1700 },
  ],
  portals: [
    { id: 'west', x: 60, y: 1060, to: 'tea', toPortal: 'east', label: 'Tanuki Tea Terraces', way: true, signed: true, wipe: ['#94c8a0', '#fff2cc'], art: { kind: 'geode', peek: 'tea' } },
    { id: 'east', x: 2240, y: 330, to: 'sky', toPortal: 'west', label: 'Sky Garden', way: true, signed: true, wipe: ['#8fc8ff', '#fff6ee'], art: { kind: 'geode', peek: 'sky' } },
    { id: 'boss', x: 2440, y: 1700, to: 'bossroom', toPortal: 'west', label: 'Crystal Throne', way: true, signed: true, labelAt: 85, wipe: ['#3a2f7a', '#c9b6ff'], art: { kind: 'oldthrone' } },
  ],
  npcs: [],
  deco: [],
  // every lamp the pipes feed: `c` its colour, hung from (or standing on) what's there
  lamps: [
    { x: 260, y: 960, c: '#ff86a4' }, { x: 720, y: 960, c: '#ff86a4' }, { x: 1000, y: 596, c: '#ff86a4' },
    { x: 1160, y: 1280, c: '#6ee0a0' }, { x: 1304, y: 940, c: '#6ee0a0' }, { x: 1664, y: 1336, c: '#5cd4f0' }, { x: 1340, y: 1560, c: '#5cd4f0' }, { x: 1722, y: 950, c: '#5cd4f0' },
    { x: 2400, y: 990, c: '#b08cf8' }, { x: 2730, y: 1040, c: '#b08cf8' }, { x: 2990, y: 1340, c: '#ffe89a', art: 'street' },
    { x: 2300, y: 500, c: '#ffc94a' }, { x: 2560, y: 500, c: '#ffc94a' }, { x: 1710, y: 560, c: '#ffc94a' }, { x: 1980, y: 1600, c: '#fff4cc' }, { x: 2226, y: 1600, c: '#fff4cc', art: 'post' },
  ],
  spirit: { x: 1600, y: 620 },
  habitats: { crystalslime: { naps: true, home: { x: 2440, y: 330 } }, rockgolem: { naps: true, home: { x: 1870, y: 1700 } } },
};
