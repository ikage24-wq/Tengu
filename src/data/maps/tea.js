import { SPOT } from '../gathering.js';

// Tanuki Tea Terraces (remade from scratch 2026-12-07, docs/remakes/tanuki-tea-terraces.md, the player's pick "B,
// Hot at the Top"): painted (render/teaterraces/, `painted: 'teaterraces'`), 2600 wide and tall, zones by height. A
// tea mountain: the Grand Kettle's teapot hut on the summit pours tea down a chain of pools, and it cools as it
// falls: HOT at the top, warm, cool, and ICED at the bottom, where Master Sencha sells it as "iced tea, ancient recipe
// (new)". Bottom to top: the Mist Hollow (the Ruins road in from the west, Sencha's stall, the iced pond sunk in the
// floor with ice cubes to hop on, a lemon slice drifting and a giant bendy straw, cold mist off it; the open east
// bank, where the Grand Kettle comes down to fight); the Kettle Steps (the cool and warm pools' terraces down the
// middle, the tea rows on the flanks, bamboo ladders between every tier, a kettle lid to bounce up a tier); the Upper
// Rows (the hot pool's terrace, steaming, the high rows, the cave road leaving east into the Crystal Cave's
// mountain); the Teapot Top (the hut, the hot pool's steam your lift up to it). The sky warms as you climb.
export default {
  id: 'tea', name: 'Tanuki Tea Terraces', theme: 'tea', town: 'grove', world: { x: 330, y: 120 }, perSpawn: 3,
  width: 2600, height: 2040, groundY: 2000,
  // (what's underfoot (audio/listen.js groundOf): the ground and tea rows are grass, the summit and the pools' rims stone, the ice cubes ice)
  underfoot: { summit: 'stone', pool: 'stone', ice: 'crystal' },
  look: { painted: 'teaterraces', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'morning', sky: ['#8ccfd8', '#cdeee4', '#f2fbf2'], far: '#a8d4c8', mid: '#94c8a0', midTrim: '#6aa870', material: 'meadow', propKeep: 0.8 },
  // (listed bottom first, each from its height up; the sky warms tier by tier: "hot at the top")
  zones: [
    { name: 'Mist Hollow', from: Infinity, color: '#7cc0c0' },
    { name: 'Kettle Steps', from: 1880, color: '#d8a050', look: { sky: ['#94c8f0', '#ffe4c8', '#fff6e8'] } },
    { name: 'Upper Rows', from: 920, color: '#7cb86a', look: { sky: ['#88c0f0', '#ffd89c', '#fff0cc'] } },
    { name: 'Teapot Top', from: 450, color: '#e0604a', look: { sky: ['#84b4ec', '#ffbc9c', '#ffe4c4'] } },
  ],
  // The floor, the iced pond's bed sunk in it. (`noWade`: the tanuki turn at its banks, so the pond is a quiet place
  // to fish off the ice cubes, `afloat` on it.)
  terrain: [[0, 2000], [900, 2000], [930, 2036], [1530, 2036], [1560, 2000], [2600, 2000]],
  water: [{ x1: 904, x2: 1556, y: 2008, kind: 'iced', noWade: true }],
  // The summit; the pool terraces down the middle (`basin`: the pool's stretch, the dry rims either side holding the
  // ladders; `spill`: where its tea pours over to the next one down), hottest at the top; the tea rows on the flanks,
  // every tier 240 apart; the ice cubes and the drifting lemon slice on the pond.
  platforms: [
    { x: 1000, y: 340, w: 600, bare: true, art: 'summit' },
    { x: 880, y: 560, w: 880, bare: true, art: 'pool', temp: 'hot', basin: [940, 1700], spill: 1300 },
    { x: 700, y: 1040, w: 1180, bare: true, art: 'pool', temp: 'warm', basin: [820, 1800], spill: 1560 },
    { x: 600, y: 1520, w: 1400, bare: true, art: 'pool', temp: 'cool', basin: [700, 1900], spill: 1240 },
    { x: 560, y: 800, w: 400, bare: true, art: 'rows' },
    { x: 1700, y: 800, w: 900, bare: true, art: 'rows' },
    { x: 180, y: 1280, w: 580, bare: true, art: 'rows' },
    { x: 1840, y: 1280, w: 580, bare: true, art: 'rows' },
    { x: 120, y: 1760, w: 640, bare: true, art: 'rows' },
    { x: 1840, y: 1760, w: 640, bare: true, art: 'rows' },
    { x: 978, y: 1994, w: 44, bare: true, art: 'ice', noSpawn: true, afloat: true },
    { x: 1298, y: 1994, w: 44, bare: true, art: 'ice', noSpawn: true, afloat: true },
    { x: 1398, y: 1994, w: 44, bare: true, art: 'ice', noSpawn: true, afloat: true },
    { x: 1060, y: 2004, w: 56, bare: true, art: 'lemon', afloat: true, drift: { dx: 100, period: 12 } },
  ],
  // The pickers' bamboo ladders, each from a floor to the next one down (at the pools' dry rims).
  ropes: [
    { x: 560, top: 1760, bottom: 2000, ladder: true }, { x: 620, top: 1520, bottom: 1760, ladder: true },
    { x: 680, top: 1280, bottom: 1520, ladder: true }, { x: 720, top: 1040, bottom: 1280, ladder: true },
    { x: 790, top: 800, bottom: 1040, ladder: true }, { x: 905, top: 560, bottom: 800, ladder: true },
    { x: 1735, top: 560, bottom: 800, ladder: true }, { x: 1825, top: 800, bottom: 1040, ladder: true },
    { x: 1860, top: 1040, bottom: 1280, ladder: true }, { x: 1925, top: 1280, bottom: 1520, ladder: true },
    { x: 1980, top: 1520, bottom: 1760, ladder: true }, { x: 2440, top: 1760, bottom: 2000, ladder: true },
  ],
  // A big kettle lid on the west middle rows: stepping on it throws you up onto the high rows.
  springs: [{ x: 600, y: 1280, up: 520, kind: 'lid' }],
  // The hot pool's steam: your lift up to the Teapot Top (Up to ride it).
  updrafts: [{ x: 1100, w: 50, top: 300, bottom: 560, kind: 'steam' }],
  // The mountain's painted scenery (render/teaterraces/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'hut', x: 1474 },
    { kind: 'stall', x: 286 },
    { kind: 'straw', x: 950 },
    { kind: 'sign', temp: 'hot', x: 1500, y: 560 },
    { kind: 'sign', temp: 'warm', x: 1080, y: 1040 },
    { kind: 'sign', temp: 'cool', x: 1420, y: 1520 },
    { kind: 'sign', temp: 'iced', x: 868 },
    { kind: 'toro', x: 742 },
    { kind: 'toro', x: 1640 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), about the old valley's per
  // screen: Lantern Tanuki in the mist at the bottom (and pickers), Kettle Tanuki in the pools and pickers on the
  // rows up the middle tiers, pickers and kettles up high, pickers on break by the hut; none in the steam (`quiet`).
  spawnRule: {
    monsters: 24,
    ground: 6,
    quiet: [[1100, 560, 60], [1100, 340, 60], [600, 1280, 40]],
    zones: [
      { name: 'Mist Hollow', mobs: ['lantertanuki', 'lantertanuki', 'tanukipicker'] },
      { name: 'Kettle Steps', from: 1880, mobs: ['kettletanuki', 'tanukipicker'] },
      { name: 'Upper Rows', from: 920, mobs: ['tanukipicker', 'kettletanuki'] },
      { name: 'Teapot Top', from: 450, mobs: ['tanukipicker'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/teaterraces/layout.js sourcesOf; each draws its own tree, hedge, sprout or rock):
  // a wild cherry and fiber on the low and middle rows, young bamboo on the rows, steam ginger on the high rows, the
  // old plum by the hut, duskcaps and night flowers in the mist by the pond, a mining rock at the cave mountain's foot.
  nodes: [
    { ...SPOT.fruit(3, 'cherry'), x: 260, y: 1760 }, { ...SPOT.fiber(3), x: 400, y: 1280 }, { ...SPOT.fiber(3), x: 2200, y: 1280 },
    { ...SPOT.wood(3), x: 2300, y: 1760 }, { ...SPOT.wood(3), x: 2260, y: 800 }, { ...SPOT.herb(3, 'steam_ginger'), x: 2000, y: 800 },
    { ...SPOT.fruit(3, 'shrine_plum'), x: 1200, y: 340 }, { ...SPOT.ore(3), x: 2300, y: 2000 },
    { ...SPOT.herb(3, 'duskcap', { night: true }), x: 700, y: 2000 }, { ...SPOT.night(3), x: 1780, y: 2000 },
  ],
  portals: [
    { id: 'west', x: 50, y: 2000, to: 'ruins', toPortal: 'east', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6aa8', '#e8dcff'], art: { kind: 'road', light: '#e8dcff' } },
    { id: 'east', x: 2515, y: 800, to: 'cave', toPortal: 'west', label: 'Crystal Cave', way: true, signed: true, wipe: ['#3e3268', '#c8b8ff'], art: { kind: 'cave', light: '#a8ecff' } },
  ],
  // Master Sencha keeps his iced-tea stall at the bottom, where you arrive from the Ruins.
  npcs: [{ id: 'sencha', x: 400 }],
  deco: [],
  // Night light only where something gives it: the stall's lantern, the stone lanterns by the pond, a paper lantern
  // on a post on three of the rows, the hut's round window, the cave's glow.
  lamps: [
    { x: 348, y: 1914, c: '#ffe2a8', art: 'stall' },
    { x: 742, y: 1968, c: '#ffd89a', art: 'toro' }, { x: 1640, y: 1968, c: '#ffd89a', art: 'toro' },
    { x: 200, y: 1716, c: '#ffd0a0', art: 'row' }, { x: 2360, y: 1236, c: '#ffd0a0', art: 'row' }, { x: 2130, y: 756, c: '#ffd0a0', art: 'row' },
    { x: 1434, y: 248, c: '#ffd890', art: 'hut' },
    { x: 2515, y: 760, c: '#9fe8ff', art: 'cave' },
  ],
  spirit: { x: 1300, y: 1880 },
  habitats: { tanukipicker: { naps: true, play: true }, kettletanuki: { naps: true, home: { x: 1320, y: 560 } }, lantertanuki: { play: true, home: { x: 1700, y: 2000 } } },
  // The area boss (world/nest.js): after enough hunting he comes down from his hut on the summit to the bottom of the
  // falls (his fight's floor mechanics need the ground floor, the ice cubes and the low rows its ledges).
  nest: { mob: 'grandkettle', x: 1980, y: 2000, kills: 150, name: 'The bottom of the falls', wake: "WHO is rattling MY kettles?! Stay right there, I'm coming DOWN!", stirs: ['Steam is puffing out of the teapot hut up on the summit...', "The teapot hut's lid is rattling! Someone very old and very round is getting ready to slide down the falls."] },
};
