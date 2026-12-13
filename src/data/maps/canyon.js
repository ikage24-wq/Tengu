import { SPOT } from '../gathering.js';

// Windy Canyon (remade from scratch 2026-12-06, docs/remakes/windy-canyon.md, the player's pick "A, The Windiest
// Spot on the Island"): painted (render/windycanyon/, `painted: 'windycanyon'`), 3000 wide. Once the island's most
// famous wind sight; since festival night there is no wind, and the Rockhound Kids keep the show going by hand. West
// to east the climb rises: the Petal Meadow chimes on the riverbed floor; the west butte (a ladder up its face, a
// shelf off its side) and the forecast board (WIND TODAY: NONE); the spire, its shelf and a rope bridge across; the
// Great Arch, its banner hanging limp, the souvenir stall in its shade (genuine canyon wind, bottled before it
// stopped); beside the arch the Kids' giant homemade bellows, headbutted in turns, whose puff is your lift up to the
// long bridge; the east walls, the Rootwood Hollow cave in their foot, and on top the windmill (a Kid walks its wheel)
// and the road to Ember Crag. After the finale the wind is back: banner, windsock and sails fly on their own.
export default {
  id: 'canyon', name: 'Windy Canyon', theme: 'crag', town: 'crag', world: { x: 138, y: 104 }, perSpawn: 3,
  width: 3000, height: 1040, groundY: 1000,
  // (what's underfoot (audio/listen.js groundOf): the canyon floor is sand, the buttes, spire, arch and shelves rock, the bridges wood)
  underfoot: { butte: 'stone', spire: 'stone', arch: 'stone', shelf: 'stone', bridge: 'wood' },
  look: { painted: 'windycanyon', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, light: 'canyon', faceAt: 0.32, sky: ['#9cc8f4', '#ffd6b0', '#ffe8cc'], far: '#eab49c', mid: '#e29e84', midTrim: '#c97c54', material: 'canyon', propKeep: 0.8 },
  zones: [
    { name: 'Dry Riverbed', from: Infinity, color: '#c97a3a' },
    { name: 'Cliff Shelves', from: 900, color: '#b05a4a' },
    { name: 'Windy Top', from: 600, color: '#6a7ad0' },
  ],
  // (the riverbed floor runs the whole way; the rock stands behind it, its tops and shelves the ledges)
  terrain: [[0, 1000], [3000, 1000]],
  // The rock (each painted from its top down to the floor), its shelves, and the rope bridges between the tops.
  platforms: [
    { x: 270, y: 760, w: 340, bare: true, art: 'butte' },
    { x: 610, y: 760, w: 210, bare: true, art: 'bridge' },
    { x: 820, y: 760, w: 100, bare: true, art: 'shelf', root: 'right' },
    { x: 900, y: 540, w: 180, bare: true, art: 'spire' },
    { x: 1080, y: 540, w: 180, bare: true, art: 'bridge' },
    { x: 1260, y: 540, w: 700, bare: true, art: 'arch' },
    { x: 1960, y: 540, w: 410, bare: true, art: 'bridge' },
    { x: 2250, y: 780, w: 170, bare: true, art: 'shelf', root: 'right' },
    { x: 2370, y: 540, w: 230, bare: true, art: 'butte' },
    { x: 2560, y: 400, w: 440, bare: true, art: 'butte' },
  ],
  // Ladders lashed up the rock faces, each from a floor to a floor.
  ropes: [
    { x: 304, top: 760, bottom: 1000, ladder: true },
    { x: 912, top: 540, bottom: 760, ladder: true },
    { x: 2276, top: 780, bottom: 1000, ladder: true },
    { x: 2408, top: 540, bottom: 780, ladder: true },
    { x: 2582, top: 400, bottom: 540, ladder: true },
  ],
  // The Kids' bellows: its puff lifts you (Up to ride it) from the riverbed up to the long bridge.
  updrafts: [{ x: 2120, w: 44, top: 500, bottom: 1000, kind: 'bellows' }],
  // The canyon's painted scenery (render/windycanyon/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'forecast', x: 730 },
    { kind: 'stall', x: 1660 },
    { kind: 'windsock', x: 1030, y: 540 },
    { kind: 'windmill', x: 2720, y: 400 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay(), worked out below with the other
  // maps), today's per screen kept on the wider map.
  // (the riverbed holds 7 points, about the old canyon's spacing on its floor: left to itself the rule would put 13 down
  // there, Rockhound Kids every 70 px)
  spawnRule: {
    monsters: 24,
    ground: 7,
    zones: [
      { name: 'Dry Riverbed', mobs: ['pebblet'] },
      { name: 'Cliff Shelves', from: 900, mobs: ['pebblet', 'scorpip'] },
      { name: 'Windy Top', from: 600, mobs: ['scorpip'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each on its painted place (render/windycanyon/layout.js sourcesOf): copper on the riverbed
  // between the spire and the arch, the prickly pear before the west butte, a gem seam under the east walls, gems on
  // the spire's top, and at night a glittering seam on top of the arch.
  nodes: [
    { ...SPOT.ore(1), x: 1130, y: 1000 }, { ...SPOT.fruit(1, 'prickle_pear'), x: 470, y: 1000 }, { ...SPOT.ore(1, { gem: 0.12 }), x: 2470, y: 1000 },
    { ...SPOT.ore(1, { gem: 0.14 }), x: 976, y: 540 }, { ...SPOT.ore(1, { gem: 0.3, night: true }), x: 1500, y: 540 },
  ],
  portals: [
    { id: 'south', x: 70, y: 1000, to: 'meadow1', toPortal: 'north', way: true, signed: true, wipe: ['#bfe0ff', '#e8fff2'], art: { kind: 'chimes', light: '#d6f2c4' } },
    { id: 'north', x: 2955, y: 400, to: 'crag', toPortal: 'south', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'road', light: '#ffc89a' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the souvenir stall's lantern, the Hollow's cave mouth.
  lamps: [{ x: 1760, y: 924, art: 'stall' }, { x: 2760, y: 950, c: '#9fe8d8', art: 'cave' }],
  spirit: { x: 1610, y: 440 },
  habitats: { pebblet: { naps: true, home: { x: 1460, y: 1000 } }, scorpip: { naps: true } },
};
