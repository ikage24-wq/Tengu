import { SPOT } from '../gathering.js';

// Crystal Cave (remade from scratch 2026-12-07, docs/remakes/crystal-cave.md, the player's pick "A, Lights,
// Please"): painted (render/crystalcave/, `painted: 'crystalcave'`), 2600 wide and tall, zones by height. Prismaris
// is scared of the dark, so he catches the one sunbeam that falls through the crack in the cave's roof (a big prism
// wedged in it: DAYLIGHT: IN) and bounces it all the way down to his door with three giant crystal mirrors. The beam
// zigzags down the cavern and its floors follow it: the Skylight Ledge under the crack at the top (the Sky Garden up
// the rope ladder, Prism Scorpions sunbathing by their sun loungers in the daylight), Mirror One on the west wall, the Tea road coming
// in at the west mouth, a crystal bridge across to Mirror Two on the east wall (Serpent Springs' warm tunnel past it,
// the draught rising up the east wall to the crack: Up to ride it), the low walk across to Mirror Three, and at the
// bottom the turtles' lake, Prismaris's Dark Throne door where the beam ends, and right next to it his old Crystal
// Throne, shut, with a note pinned on it: MOVED ← P. The beam
// only passes through the clear crystal bridges, never the rock. In Chapter 10 it goes out (he has drunk every
// light); after it he has a nightlight of his own.
export default {
  id: 'cave', name: 'Crystal Cave', theme: 'cave', town: 'grove', world: { x: 336, y: 148 }, perSpawn: 3,
  width: 2600, height: 1980, groundY: 1900,
  // (what's underfoot (audio/listen.js groundOf): crystal rock, but the bridges and the jetty are wood)
  underfoot: { bridge: 'wood', jetty: 'wood' },
  look: { painted: 'crystalcave', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, ceiling: true, clouds: false, light: 'sunbeam', sky: ['#241e48', '#3a3068', '#54467e'], far: '#3e3268', mid: '#2e2650', midTrim: '#4a3e7a', propKeep: 0.8 },
  // (listed bottom first, each from its height up)
  zones: [
    { name: 'Turtle Lake', from: Infinity, color: '#5ab0c8' },
    { name: 'Mirror Galleries', from: 1460, color: '#a890e0' },
    { name: 'Skylight Ledge', from: 460, color: '#f0c060' },
  ],
  // The cave's floor, the turtles' lake sunk in it. (`noWade`: the turtles turn at its banks, so the jetty is a quiet
  // place to fish.)
  terrain: [[0, 1900], [740, 1900], [772, 1950], [1368, 1950], [1400, 1900], [2600, 1900]],
  water: [{ x1: 744, x2: 1396, y: 1910, kind: 'sunlake', noWade: true }],
  // The rock ledges growing out of the walls (`wall`: the side they grow from), the clear crystal bridges across the
  // middle (the only floors the beam may pass through), the fishing jetty, a crystal floe drifting on the lake.
  platforms: [
    { x: 0, y: 320, w: 640, bare: true, art: 'ledge', wall: 'west' },
    { x: 640, y: 320, w: 980, bare: true, art: 'bridge' },
    { x: 1620, y: 320, w: 980, bare: true, art: 'ledge', wall: 'east' },
    { x: 0, y: 580, w: 760, bare: true, art: 'ledge', wall: 'west' },
    { x: 0, y: 840, w: 660, bare: true, art: 'ledge', wall: 'west' },
    { x: 660, y: 920, w: 1060, bare: true, art: 'bridge' },
    { x: 1650, y: 1080, w: 950, bare: true, art: 'ledge', wall: 'east' },
    { x: 0, y: 1340, w: 560, bare: true, art: 'ledge', wall: 'west' },
    { x: 560, y: 1340, w: 1000, bare: true, art: 'bridge' },
    { x: 1560, y: 1340, w: 1040, bare: true, art: 'ledge', wall: 'east' },
    { x: 0, y: 1600, w: 680, bare: true, art: 'ledge', wall: 'west' },
    { x: 1760, y: 1620, w: 840, bare: true, art: 'ledge', wall: 'east' },
    { x: 744, y: 1900, w: 92, bare: true, art: 'jetty', walkOn: true, noSpawn: true },
    { x: 960, y: 1906, w: 66, bare: true, art: 'floe', afloat: true, noSpawn: true, drift: { dx: 280, period: 16 } },
  ],
  // The crystal ladders, each from a floor to the next one down.
  ropes: [
    { x: 520, top: 320, bottom: 580, ladder: true }, { x: 232, top: 580, bottom: 840, ladder: true },
    { x: 1676, top: 920, bottom: 1080, ladder: true }, { x: 2200, top: 1080, bottom: 1340, ladder: true },
    { x: 360, top: 1340, bottom: 1600, ladder: true }, { x: 100, top: 1600, bottom: 1900, ladder: true },
    { x: 1840, top: 1340, bottom: 1620, ladder: true }, { x: 2540, top: 1620, bottom: 1900, ladder: true },
  ],
  // The draught: the cave breathes in through its mouths and out through the crack, so the air rises up the east wall
  // from Mirror Two to the Skylight Ledge, glittering with crystal dust (Up to ride it). (Tora's lean.)
  updrafts: [{ x: 2400, w: 50, top: 280, bottom: 1080, kind: 'draught' }],
  // The cave's painted scenery (render/crystalcave/), each a thing the studio's Layout tool picks and drags: the prism
  // in the crack the beam starts at, the three mirrors in the order it reaches them, Prismaris's signs, the Prism Scorpions' sun loungers.
  scenery: [
    { kind: 'prism', x: 1880, y: 190 },
    { kind: 'mirror', n: 1, x: 690, y: 580 },
    { kind: 'mirror', n: 2, x: 1900, y: 1080 },
    { kind: 'mirror', n: 3, x: 600, y: 1600 },
    { kind: 'sign', say: 'please', x: 1210, y: 320 },
    { kind: 'sign', say: 'mind', x: 1790, y: 1080 },
    { kind: 'loungers', x: 2060, y: 320 },
  ],
  // Its monsters spawn by the field rule from its own floors: Prism Scorpions up in the sun, scorpions and turtles down the
  // galleries, Nightlight Octopuses round their lake; none in the draught (`quiet`).
  spawnRule: {
    monsters: 24,
    ground: 5,
    quiet: [[2400, 1080, 60], [2400, 320, 60]],
    zones: [
      { name: 'Turtle Lake', mobs: ['rockgolem', 'rockgolem', 'crystalslime'] },
      { name: 'Mirror Galleries', from: 1460, mobs: ['crystalslime', 'rockgolem'] },
      { name: 'Skylight Ledge', from: 460, mobs: ['crystalslime'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/crystalcave/layout.js sourcesOf): mining rocks on the rock ledges (a gem in the one
  // by the old throne), crystal truffles in the damp under the ledges' lips, duskcaps on the lake shore.
  nodes: [
    { ...SPOT.ore(3), x: 300, y: 1340 }, { ...SPOT.ore(3, { gem: 0.18 }), x: 2260, y: 1620 }, { ...SPOT.ore(3), x: 1720, y: 320 },
    { ...SPOT.herb(3, 'crystal_truffle'), x: 380, y: 580 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 2100, y: 1340 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 1980, y: 1900 },
    { ...SPOT.herb(3, 'duskcap', { night: true }), x: 520, y: 1900 },
  ],
  portals: [
    { id: 'west', x: 50, y: 840, to: 'tea', toPortal: 'east', label: 'Tanuki Tea Terraces', way: true, signed: true, wipe: ['#94c8a0', '#fff2cc'], art: { kind: 'road', light: '#fff0c0' } },
    { id: 'east', x: 2260, y: 320, to: 'sky', toPortal: 'west', label: 'Sky Garden', way: true, signed: true, wipe: ['#8fc8ff', '#fff6ee'], art: { kind: 'crack', light: '#fff6dc' } },
    { id: 'boss', x: 1700, y: 1900, to: 'bossroom', toPortal: 'west', label: 'Crystal Throne', way: true, signed: true, wipe: ['#3a2f7a', '#c9b6ff'], art: { kind: 'oldthrone', light: '#c9b6ff' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: crystal clusters glowing at the walls' foot and the ledges' tips.
  lamps: [
    { x: 40, y: 280, c: '#9fe8ff', art: 'cluster' }, { x: 2560, y: 280, c: '#ffe0a8', art: 'cluster' }, { x: 610, y: 800, c: '#9fe8ff', art: 'cluster' },
    { x: 2300, y: 1040, c: '#d8b8ff', art: 'cluster' }, { x: 40, y: 1560, c: '#b8f0ff', art: 'cluster' }, { x: 2400, y: 1580, c: '#d8b8ff', art: 'cluster' },
    { x: 40, y: 1860, c: '#9fe8ff', art: 'cluster' }, { x: 2160, y: 1860, c: '#d8b8ff', art: 'cluster' },
  ],
  spirit: { x: 1200, y: 860 },
  habitats: { crystalslime: { naps: true, home: { x: 2060, y: 320 } }, rockgolem: { naps: true, home: { x: 2040, y: 1900 } } },
};
