import { SPOT } from '../gathering.js';

// Windy Canyon (remade from scratch 2026-12-16, docs/remakes/windy-canyon.md), painted (render/stonewind/, `painted:
// 'stonewind'`). The windiest spot on the island, closed for wind. It blew here so long that the rock turned into wind:
// waves of striped stone that curl at the top, dust devils, one whole tornado with everybody's furniture still in it.
// Since festival night there's none of the real thing, so the clouds have parked, the cacti keep the hats they caught, and
// the Rockhound Kids make wind by hand. West to east: the chime gate and the ticket booth; the hat cacti; the first wave,
// up whose back you run; the cloud park; two dust devils; the Tornado, climbed by boat, bath and bed; the Kids' seesaw and
// its horn; the kite a Kid keeps up by running; the Great Swirl, the Hollow's cave in its foot, the windmill and the road
// to Ember Crag on its back. After the finale the wind is back.
export default {
  id: 'canyon', name: 'Windy Canyon', theme: 'crag', town: 'crag', world: { x: 138, y: 104 }, perSpawn: 3,
  width: 3560, height: 1050, groundY: 1000,
  // (what's underfoot (audio/listen.js groundOf): sand on the floor, rock, and what the Tornado carried off)
  underfoot: { wave: 'stone', devil: 'stone', swirl: 'stone', band: 'stone', shelf: 'stone', cloud: 'cloud', boat: 'wood', bath: 'stone', bed: 'cloud', door: 'wood', kite: 'cloud' },
  look: { painted: 'stonewind', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, settle: false, clouds: false, noFace: true, rainbow: 0, critters: [], noAmbient: true, light: 'canyon', sky: ['#5fc4d6', '#b4e8dc', '#fff0cc'], far: '#c8b0dc', mid: '#f0b0a0', midTrim: '#d07a7c', material: 'canyon', propKeep: 0.8 },
  zones: [
    { name: 'Dry Riverbed', from: Infinity, color: '#c97a3a' },
    { name: 'Cloud Park', from: 880, color: '#6ab0c8' },
    { name: 'Windy Top', from: 470, color: '#6a7ad0' },
  ],
  // two long low swells in the riverbed
  terrain: [[0, 1000], [430, 1000], [560, 972], [760, 972], [880, 1000], [2112, 1000], [2262, 964], [2420, 964], [2560, 1000], [3560, 1000]],
  platforms: [
    // the first wave's back, up to its crest
    { x: 470, y: 770, w: 468, pts: [[470, 944], [560, 896], [660, 842], [760, 794], [830, 772], [900, 770], [938, 770]], bare: true, art: 'wave' },
    // the parked clouds, one by one up to the dust devils
    { x: 972, y: 916, w: 88, bare: true, art: 'cloud', noSpawn: true },
    { x: 970, y: 736, w: 86, bare: true, art: 'cloud', noSpawn: true }, { x: 1082, y: 690, w: 84, bare: true, art: 'cloud', noSpawn: true },
    { x: 1200, y: 636, w: 104, bare: true, art: 'devil' }, { x: 1346, y: 572, w: 96, bare: true, art: 'devil' },
    // the Tornado: somebody's door, the rowing boat, the bath, the bed, and three turns of the stone itself
    { x: 1484, y: 546, w: 78, bare: true, art: 'door', noSpawn: true },
    { x: 1580, y: 916, w: 88, bare: true, art: 'boat', noSpawn: true }, { x: 1648, y: 834, w: 144, bare: true, art: 'band' },
    { x: 1806, y: 758, w: 82, bare: true, art: 'bath', noSpawn: true }, { x: 1606, y: 682, w: 228, bare: true, art: 'band' },
    { x: 1850, y: 604, w: 92, bare: true, art: 'bed', noSpawn: true }, { x: 1562, y: 516, w: 322, bare: true, art: 'band' },
    { x: 1480, y: 386, w: 480, bare: true, art: 'band' },
    // the kite, kept up by a Kid who runs
    { x: 1998, y: 402, w: 92, bare: true, art: 'kite', drift: { dx: 516, period: 15 }, noSpawn: true },
    // the Great Swirl: its crown and its long back; two ledges up its face
    { x: 2640, y: 400, w: 920, pts: [[2640, 414], [2690, 402], [2760, 400], [3560, 400]], bare: true, art: 'swirl' },
    { x: 2912, y: 700, w: 250, bare: true, art: 'shelf' }, { x: 3196, y: 618, w: 250, bare: true, art: 'shelf' },
  ],
  // Ladders of knotted windsocks: up the first wave's lip, up the Great Swirl in two goes.
  ropes: [
    { x: 862, top: 771, bottom: 996, ladder: true },
    { x: 3010, top: 700, bottom: 1000, ladder: true },
    { x: 3396, top: 400, bottom: 618, ladder: true },
  ],
  // The lowest cloud and the bed are the bouncy ones.
  springs: [
    { x: 1016, y: 916, w: 84, sag: 8, up: 218, kind: 'painted', art: 'cloud' },
    { x: 1896, y: 604, w: 86, sag: 6, up: 250, kind: 'painted', art: 'bed' },
  ],
  // The Kids' wind machine: its horn's puff lifts you (Up to ride it) over the bed, nearly to the kite.
  updrafts: [{ x: 1990, w: 46, top: 480, bottom: 1000, kind: 'bellows' }],
  // The canyon's painted scenery (render/stonewind/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'booth', x: 206 },
    { kind: 'hatcactus', x: 284, k: 0 }, { kind: 'hatcactus', x: 416, k: 1 }, { kind: 'hatcactus', x: 1308, k: 2 }, { kind: 'hatcactus', x: 2704, k: 3 }, { kind: 'hatcactus', x: 2776, k: 4 },
    { kind: 'wave', x: 396, foot: 800, cx: 950 },
    { kind: 'banner', x0: 1004, x1: 1232, y: 802 },
    { kind: 'meter', x: 1164 },
    { kind: 'forecast', x: 640 },
    { kind: 'tornado', x: 1720, top: 386 },
    { kind: 'stall', x: 1494 },
    { kind: 'machine', x: 1990 },
    { kind: 'windsock', x: 1560, y: 386 },
    { kind: 'swirl', x: 2690, face: 2852, r: 118 },
    { kind: 'windmill', x: 3010, y: 400 },
    { kind: 'tumbleweed', x: 1890, y: 386, run: 250 },
    { kind: 'notice', x: 3130, y: 850 },
    { kind: 'eddy', x: 3480, y: 840, r: 30 }, { kind: 'eddy', x: 2976, y: 544, r: 30 }, { kind: 'eddy', x: 3100, y: 474, r: 20 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()); the riverbed holds 7 points, so they
  // don't herd along the bottom.
  spawnRule: {
    monsters: 24,
    ground: 7,
    zones: [
      { name: 'Dry Riverbed', mobs: ['pebblet'] },
      { name: 'Cloud Park', from: 900, mobs: ['pebblet', 'scorpip'] },
      { name: 'Windy Top', from: 600, mobs: ['scorpip'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each on its painted place (render/stonewind/layout.js sourcesOf).
  nodes: [
    { ...SPOT.fruit(1, 'prickle_pear'), x: 350, y: 1000 }, { ...SPOT.ore(1), x: 2330, y: 964 }, { ...SPOT.ore(1, { gem: 0.12 }), x: 3120, y: 1000 },
    { ...SPOT.ore(1, { gem: 0.14 }), x: 1800, y: 386 }, { ...SPOT.ore(1, { gem: 0.3, night: true }), x: 3240, y: 400 },
  ],
  portals: [
    { id: 'south', x: 70, y: 1000, to: 'meadow1', toPortal: 'north', way: true, signed: true, wipe: ['#bfe0ff', '#e8fff2'], art: { kind: 'chimes', light: '#d6f2c4' } },
    { id: 'north', x: 3510, y: 400, to: 'crag', toPortal: 'south', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'road', light: '#ffc89a' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the stall's lantern, the booth's bulb, the Hollow's cave mouth.
  lamps: [{ x: 1446, y: 926, art: 'stall' }, { x: 206, y: 918, art: 'booth' }, { x: 3290, y: 950, c: '#9fe8d8', art: 'cave' }],
  spirit: { x: 1720, y: 300 },
  habitats: { pebblet: { naps: true, home: { x: 1720, y: 1000 } }, scorpip: { naps: true } },
};
