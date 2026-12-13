import { SPOT } from '../gathering.js';

// Fox Shrine Path (remade from scratch 2026-12-07, docs/remakes/fox-shrine-path.md, the player's pick "A, Leaf
// Money"): painted (render/shrinepath/, `painted: 'shrinepath'`), 3400 wide. The sacred hill past the Ruins' red gate,
// at dusk in autumn. To the foxes, leaves ARE money (so your gold for their leaves is a fair trade: the purses full of
// leaves), and the Great Maple is their bank. West to east: the hill's foot and its great gate; a short rise onto the
// bank's plateau, where a Kitsune Miko runs the exchange booth (1 gold = 1 leaf, stamped), the Great Maple stands with
// a round vault door in its trunk (a crack open, leaves spilling out), and a Nekomata sleeps on the reserves; the
// tree's four boughs climbing it, vines between them, paper lanterns under them, the money forever falling off it
// (the island has no wind, so it just falls; Miko catch it); the foxes' foxfire rising beside the trunk onto the top
// bough (Up to ride it); east of the tree the one gate tunnel, up the steep stone stair to the summit, where the
// forgotten shrine stands (its doorway, sealed with a fox charm, the way into Tamamo's Sanctum) and the road leaves
// down the far side to the Clockwork Carnival. After the finale the wind is back and blows the money away east.
export default {
  id: 'shrine', name: 'Fox Shrine Path', theme: 'shrine', town: 'grove', world: { x: 378, y: 86 }, perSpawn: 3,
  width: 3400, height: 1280, groundY: 1240,
  // (what's underfoot (audio/listen.js groundOf): the path is stone, the Great Maple's boughs wood)
  underfoot: { bough: 'wood' },
  look: { painted: 'shrinepath', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'dusk', sky: ['#5c4a8e', '#c47a9a', '#ffd6a0'], far: '#b28ab6', mid: '#a07898', midTrim: '#c898a8', material: 'petal', propKeep: 0.8 },
  zones: [
    { name: 'The Hill Foot', from: Infinity, color: '#d8784a' },
    { name: 'The Bank', from: 1200, color: '#e0504a' },
    { name: 'Hokora Heights', from: 760, color: '#8f6cc4' },
  ],
  // The hill itself: its foot, a short rise onto the bank's plateau, the steep stone stair up its flank (under the
  // gate tunnel), the summit running on east to the Carnival road.
  terrain: [[0, 1240], [520, 1240], [760, 1160], [2140, 1160], [2600, 700], [3400, 700]],
  // The Great Maple's six boughs (`root`: the side that grows out of its trunk), climbing it west, east, west, east,
  // west, east, the top two up level with the crown's foot.
  platforms: [
    { x: 1140, y: 1040, w: 390, bare: true, art: 'bough', root: 'right' },
    { x: 1680, y: 920, w: 430, bare: true, art: 'bough', root: 'left' },
    { x: 1060, y: 800, w: 470, bare: true, art: 'bough', root: 'right' },
    { x: 1680, y: 680, w: 400, bare: true, art: 'bough', root: 'left' },
    { x: 1100, y: 560, w: 430, bare: true, art: 'bough', root: 'right' },
    { x: 1680, y: 440, w: 360, bare: true, art: 'bough', root: 'left' },
  ],
  // The vines hanging off the boughs, each from a bough down to the floor under it.
  ropes: [
    { x: 1170, top: 1040, bottom: 1160 },
    { x: 2080, top: 920, bottom: 1160 },
    { x: 1320, top: 800, bottom: 1040 },
    { x: 1850, top: 680, bottom: 920 },
    { x: 1460, top: 560, bottom: 800 },
    { x: 2010, top: 440, bottom: 680 },
  ],
  // The foxes' own way up: their foxfire rising beside the trunk from the plateau onto the fourth bough (Up to ride it).
  updrafts: [{ x: 1750, w: 50, top: 640, bottom: 1160, kind: 'foxfire' }],
  // The hill's painted scenery (render/shrinepath/), each a thing the studio's Layout tool picks and drags. (The Fox
  // Shrine, its guardians and lanterns stand round its doorway, the `sanctum` door at the bottom of this file; the
  // gate tunnel runs up the stair, the terrain's steep stretch.)
  scenery: [
    { kind: 'greatgate', x: 260 },
    { kind: 'exchange', x: 934, y: 1160 },
    { kind: 'greatmaple', x: 1605, y: 1160 },
    { kind: 'reserves', x: 1855, y: 1160 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), about the Twilight Ruins' per
  // screen: Nekomata (the bank's would-be robbers) at the hill's foot, Nekomata and Kitsune Miko (its staff) round
  // the bank and up the tree, Kitsune Miko on the heights; none standing in the foxfire (`quiet`).
  spawnRule: {
    monsters: 20,
    ground: 7,
    quiet: [[1750, 1160, 60], [1750, 920, 60], [1750, 680, 60]],
    zones: [
      { name: 'The Hill Foot', mobs: ['nekomata'] },
      { name: 'The Bank', from: 1200, mobs: ['nekomata', 'kitsunemiko'] },
      { name: 'Hokora Heights', from: 760, mobs: ['kitsunemiko'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/shrinepath/layout.js sourcesOf; each draws its own tree, flower or rock): a wild cherry
  // at the hill's foot and one at the plateau's west edge, a mining rock by the stair's foot, night flowers out on the
  // third bough, a young maple on the fourth, the shrine plum on the summit.
  nodes: [
    { ...SPOT.fruit(3, 'cherry'), x: 450, y: 1240 }, { ...SPOT.fruit(3, 'cherry'), x: 800, y: 1160 },
    { ...SPOT.ore(3), x: 2000, y: 1160 }, { ...SPOT.night(3), x: 1110, y: 800 },
    { ...SPOT.wood(3), x: 1950, y: 680 }, { ...SPOT.fruit(3, 'shrine_plum'), x: 2680, y: 700 },
  ],
  portals: [
    { id: 'west', x: 60, y: 1240, to: 'ruins', toPortal: 'shrine', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6aa8', '#e8dcff'], art: { kind: 'path', light: '#e0d4ff' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the great gate's lanterns, the exchange's lantern, the paper lanterns
  // under the boughs, and the shrine's own lanterns (once someone relights them).
  lamps: [
    { x: 202, y: 1148, c: '#ffc890', art: 'gate' }, { x: 318, y: 1148, c: '#ffc890', art: 'gate' },
    { x: 1026, y: 1052, c: '#ffd6a0', art: 'booth' },
    { x: 1260, y: 1086, c: '#ffc890', art: 'bough' }, { x: 1440, y: 1101, c: '#ffc890', art: 'bough' },
    { x: 1960, y: 969, c: '#ffc890', art: 'bough' }, { x: 1210, y: 848, c: '#ffc890', art: 'bough' },
    { x: 1430, y: 860, c: '#ffc890', art: 'bough' }, { x: 1780, y: 740, c: '#ffc890', art: 'bough' },
    { x: 1300, y: 613, c: '#ffc890', art: 'bough' }, { x: 1880, y: 492, c: '#ffc890', art: 'bough' },
    { x: 2878, y: 650, c: '#ffd8a0', art: 'shrine' }, { x: 3142, y: 650, c: '#ffd8a0', art: 'shrine' },
  ],
  spirit: { x: 2500, y: 600 },
  habitats: { nekomata: { naps: true, play: true, home: { x: 330, y: 1240 } }, kitsunemiko: { naps: true, home: { x: 2700, y: 700 } } },
};
