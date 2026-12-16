import { SPOT } from '../gathering.js';

// Fox Shrine Path (remade from scratch 2026-12-16, docs/remakes/fox-shrine-path.md): nine gates, nine flames. A foxfire
// lives in every red gate on the hill; walk under one and its flame comes along, and stands behind you like a tail. Bring
// all nine to the shrine nobody visits, and for a little while it's festival night again. To the foxes, leaves ARE money
// (the player's pick, 2026-12-07): the Great Maple is their bank, and every gate was paid for out of somebody's purse.
// Painted (render/ninegates/, `painted: 'ninegates'`), like an old scroll: gold cloud bands, red gates, brushed ink. West to
// east: the hill's foot and gate ONE; the bank (gate TWO, the exchange, the Great Maple with gates THREE and FOUR up in it,
// a tenth gate that is nobody's); the cedar gully and gate FIVE in its stream; the great gate, SIX; the stair through SEVEN;
// the old stone one, EIGHT; and NINE, before the forgotten shrine (its doorway the way into Tamamo's Sanctum), with the
// road down to the Clockwork Carnival past it. The high road goes over the tops of them all.
export default {
  id: 'shrine', name: 'Fox Shrine Path', theme: 'shrine', town: 'grove', world: { x: 378, y: 86 }, perSpawn: 3,
  width: 4480, height: 1520, groundY: 1420,
  look: { painted: 'ninegates', floor: 'painted', ropes: 'painted', props: [], edges: null, clouds: false, drift: false, settle: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'scroll', sky: ['#7fb0ac', '#f2dfb4', '#f4b98c'], far: '#8fb0a4', mid: '#4f7a74', midTrim: '#a8c49c', material: 'petal', propKeep: 0.8 },
  zones: [
    { name: 'The Hill Foot', from: Infinity, color: '#c8503a' },
    { name: 'The Bank', from: 1300, color: '#c88a34' },
    { name: 'Hokora Heights', from: 1000, color: '#3f7c80' },
  ],
  // what's underfoot (audio/listen.js groundOf)
  underfoot: { gatetop: 'wood', booth: 'wood', pad: 'grass', cedar: 'wood', straw: 'grass', lantern: 'wood', leaf: 'grass', eaves: 'stone' },
  // The foot; up to the bank; down into the cedar gully; up past the great gate, and up two flights more to the shrine.
  terrain: [[0, 1420], [640, 1420], [920, 1250], [1780, 1250], [1980, 1370], [2520, 1370], [2715, 1250], [3000, 1250], [3210, 1125], [3400, 1125], [3620, 995], [4480, 995]],
  platforms: [
    // over gate ONE, a leaf across to gate TWO, the exchange's roof
    { x: 315, y: 1230, w: 230, bare: true, art: 'gatetop', noSpawn: true },
    { x: 575, y: 1160, w: 90, bare: true, art: 'leaf', noSpawn: true, drift: { dx: 195, period: 11 } },
    { x: 900, y: 1090, w: 200, bare: true, art: 'gatetop' },
    { x: 1115, y: 1104, w: 170, bare: true, art: 'booth', noSpawn: true },
    // the Great Maple's leaves, clipped into clouds, and its crown
    { x: 1295, y: 1030, w: 170, bare: true, art: 'pad' }, { x: 1500, y: 950, w: 200, bare: true, art: 'pad' }, { x: 1270, y: 870, w: 190, bare: true, art: 'pad' },
    { x: 1330, y: 790, w: 310, bare: true, art: 'pad', crown: true },
    // across the gully: a leaf, the tops of the two cedars and the lantern hung between them, the great gate's rope
    { x: 1675, y: 795, w: 110, bare: true, art: 'leaf', noSpawn: true, drift: { dx: 210, period: 12 } },
    { x: 2035, y: 800, w: 160, bare: true, art: 'cedar' }, { x: 2230, y: 812, w: 75, bare: true, art: 'lantern', noSpawn: true }, { x: 2340, y: 826, w: 230, bare: true, art: 'cedar' },
    { x: 2570, y: 850, w: 130, bare: true, art: 'straw', noSpawn: true },
    { x: 2175, y: 1170, w: 220, bare: true, art: 'gatetop' },
    { x: 2700, y: 850, w: 320, bare: true, art: 'gatetop' },
    // and on over the tops: a leaf, gate EIGHT, a leaf, gate NINE, the shrine's own roof
    { x: 3062, y: 860, w: 90, bare: true, art: 'leaf', noSpawn: true },
    { x: 3195, y: 876, w: 220, bare: true, art: 'gatetop' },
    { x: 3450, y: 880, w: 90, bare: true, art: 'leaf', noSpawn: true, drift: { dx: 75, period: 8 } },
    { x: 3645, y: 865, w: 220, bare: true, art: 'gatetop' },
    { x: 3905, y: 825, w: 290, bare: true, art: 'eaves' },
  ],
  // Shrine bell ropes, each with its bell.
  ropes: [
    { x: 331, top: 1230, bottom: 1420 }, { x: 962, top: 1090, bottom: 1250 },
    { x: 1316, top: 1030, bottom: 1250 }, { x: 1440, top: 870, bottom: 1030 }, { x: 1606, top: 790, bottom: 950 },
    { x: 2330, top: 1170, bottom: 1370 }, { x: 2366, top: 826, bottom: 1170 },
    { x: 2806, top: 850, bottom: 1250 }, { x: 3346, top: 876, bottom: 1125 }, { x: 3656, top: 865, bottom: 995 },
  ],
  // The foxes' own way up, out of the gully to the tops of the cedars (Up to ride it).
  updrafts: [{ x: 2015, w: 44, top: 740, bottom: 1370, kind: 'foxfire' }],
  // The hill's painted scenery (render/ninegates/), each a thing the studio's Layout tool picks and drags. (The shrine
  // stands round its doorway, the `sanctum` door in data/maps.js.)
  scenery: [
    { kind: 'board', x: 250 }, { kind: 'gate', n: 1, x: 430 }, { kind: 'arrow', x: 592 },
    { kind: 'gate', n: 2, x: 1000 }, { kind: 'exchange', x: 1200 }, { kind: 'maple', x: 1480 },
    { kind: 'gate', n: 3, x: 1566, y: 950 }, { kind: 'gate', n: 4, x: 1470, y: 790 }, { kind: 'rack', x: 1620 }, { kind: 'ten', x: 1720 },
    { kind: 'cedar', x: 2120, k: 0 }, { kind: 'cedar', x: 2460, k: 1 }, { kind: 'gate', n: 5, x: 2285 },
    { kind: 'gate', n: 6, x: 2860 }, { kind: 'gate', n: 7, x: 3105 }, { kind: 'gate', n: 8, x: 3305 }, { kind: 'gate', n: 9, x: 3755 },
    { kind: 'fox', x: 3900, k: 0 }, { kind: 'fox', x: 4200, k: 1 }, { kind: 'cups', x: 4120, y: 825 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Nekomata at the hill's foot and in the
  // gully, with the Kitsune Miko round their bank, Kitsune Miko on the heights; none standing in the foxfire (`quiet`).
  spawnRule: {
    monsters: 24,
    ground: 9,
    quiet: [[2015, 1370, 60], [2015, 800, 60]],
    zones: [
      { name: 'The Hill Foot', mobs: ['nekomata'] },
      { name: 'The Bank', from: 1300, mobs: ['nekomata', 'kitsunemiko'] },
      { name: 'Hokora Heights', from: 1000, mobs: ['kitsunemiko', 'kitsunemiko', 'nekomata'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each where its kind belongs (layout.js sourcesOf).
  nodes: [
    { ...SPOT.fruit(3, 'cherry'), x: 2070, y: 1370 }, { ...SPOT.fruit(3, 'cherry'), x: 2548, y: 826 },
    { ...SPOT.ore(3), x: 2930, y: 1250 }, { ...SPOT.night(3), x: 2164, y: 800 },
    { ...SPOT.wood(3), x: 1372, y: 1250 }, { ...SPOT.fruit(3, 'shrine_plum'), x: 4280, y: 995 },
  ],
  portals: [
    { id: 'west', x: 100, y: 1420, to: 'ruins', toPortal: 'shrine', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6aa8', '#e8dcff'], art: { kind: 'screen', peek: 'ruins' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the exchange's lamp, the lantern between the cedars, the two by the shrine.
  lamps: [
    { x: 1272, y: 1160, c: '#ffd08a', art: 'booth' }, { x: 2267, y: 870, c: '#ffb070', art: 'great' },
    { x: 3962, y: 920, c: '#ffd8a0', art: 'shrine' }, { x: 4138, y: 920, c: '#ffd8a0', art: 'shrine' },
  ],
  spirit: { x: 2640, y: 780 },
  habitats: { nekomata: { naps: true, play: true, home: { x: 300, y: 1420 } }, kitsunemiko: { naps: true, home: { x: 4000, y: 995 } } },
};
