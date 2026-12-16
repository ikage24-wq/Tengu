import { SPOT } from '../gathering.js';

// The Whispering Glade (remade from scratch 2026-12-16, docs/remakes/whispering-glade.md): painted (render/hushbell/,
// `painted: 'hushbell'`). A glade that can't keep a secret. Sylvana has shut herself in a bud as big as a house, and
// whatever she sobs in there is whispered from flower to flower, all the way to the door, a little more wrong each time.
// Carpets of bluebells duck as you come and peep up once you've gone. Over it all, the fairies' tree full of stolen things.
// Low road: the rim, down the steps, the listening pool, under the tree, the bud, the puddle kids' puddles, the rim again.
// High road: the fern, three bells, the ear, over the pool on the Go-Between's head, the loot, the bud's folded petals, and
// down the puddle kids' parasols. After Chapter 3 the bud has opened, and the glade sings.
export default {
  id: 'glade', name: 'Whispering Glade', theme: 'forest', town: 'harbor', world: { x: 278, y: 160 }, perSpawn: 3,
  width: 3440, height: 1040, groundY: 1000,
  underfoot: { loot: 'wood', bough: 'wood' },
  look: { painted: 'hushbell', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, settle: false, clouds: false, noFace: true, rainbow: 0, critters: [], noAmbient: true, sky: ['#fbeee6', '#e8dff8', '#d6d4f8'], far: '#cdc8f6', mid: '#aeaaf0', midTrim: '#8488d0', light: 'earlylilac', propKeep: 0.8 },
  zones: [
    { name: 'The Bluebells', from: Infinity, color: '#7f7ae8' },
    { name: 'Within Earshot', from: 700, color: '#e88aa8' },
    { name: 'The Loot', from: 480, color: '#e0a848' },
  ],
  terrain: [
    [0, 720], [340, 720], [560, 800], [780, 800], [980, 880], [1300, 880], [1580, 1000], [1650, 1000],
    [1686, 1036], [1894, 1036], [1930, 1000], [2980, 1000], [3180, 920], [3440, 920],
  ],
  // the pool: every drop that falls in it is heard
  water: [{ x1: 1660, x2: 1920, y: 1012, kind: 'pond', noWade: true, colour: 'hush', lilies: false, reeds: false, painted: true }],
  platforms: [
    // the great fern, uncurling out from the rim
    { x: 372, y: 622, w: 428, pts: [[372, 690], [480, 642], [600, 622], [720, 638], [800, 676]], bare: true, art: 'fern' },
    // three bells on one stalk, each a step up
    { x: 844, y: 620, w: 86, bare: true, art: 'bell' },
    { x: 962, y: 556, w: 86, bare: true, art: 'bell' },
    { x: 1080, y: 494, w: 86, bare: true, art: 'bell' },
    // the ear: the widest leaf in the glade
    { x: 1206, y: 552, w: 264, bare: true, art: 'ear' },
    // the Go-Between: a tall flower that leans west to listen and east to tell, with you on its head
    { x: 1512, y: 552, w: 110, bare: true, art: 'gobetween', drift: { dx: 270, period: 13 }, noSpawn: true },
    // a broad leaf out over the pool (a quiet nook to fish from)
    { x: 1640, y: 1000, w: 84, bare: true, walkOn: true, art: 'hushleaf', noSpawn: true },
    // the fairies' tree: a bough either side, and all their loot on top
    { x: 1930, y: 516, w: 160, bare: true, art: 'bough' },
    { x: 2260, y: 516, w: 170, bare: true, art: 'bough' },
    { x: 2020, y: 436, w: 290, bare: true, art: 'loot' },
    // the bud: a petal's lip either side, and the fold at the top
    { x: 2462, y: 592, w: 88, bare: true, art: 'lip' },
    { x: 2562, y: 524, w: 100, bare: true, art: 'fold', noSpawn: true },
    { x: 2674, y: 592, w: 88, bare: true, art: 'lip' },
    // the puddle kids' parasols
    { x: 2804, y: 674, w: 130, bare: true, art: 'parasol' },
    { x: 2972, y: 756, w: 130, bare: true, art: 'parasol' },
    { x: 3140, y: 838, w: 130, bare: true, art: 'parasol' },
  ],
  // a runner off the ear; the fairies' loot rope (laces, ribbons, half a scarf); a loose thorn vine down the bud
  ropes: [{ x: 1260, top: 552, bottom: 880 }, { x: 2352, top: 516, bottom: 1000 }, { x: 2748, top: 592, bottom: 1000 }],
  // a tendril coiled like a spring, under the fern
  springs: [{ kind: 'painted', x: 716, y: 800, w: 44, sag: 8, up: 226, art: 'coil' }],
  // the flower that whispers straight up: step in, press Up
  updrafts: [{ x: 1990, w: 40, top: 470, bottom: 1000, kind: 'whisper' }],
  scenery: [
    // the whisperers, the way a whisper goes: from the bud to the door (each hears the one before)
    { kind: 'whisperer', x: 2444, art: 'tall' },
    { kind: 'whisperer', x: 2250, art: 'round' },
    { kind: 'whisperer', x: 1012, art: 'frill' },
    { kind: 'whisperer', x: 622, art: 'twins' },
    { kind: 'whisperer', x: 282, art: 'crier' },
    { kind: 'sign', x: 1144 },
    { kind: 'stalk', x: 1226 },
    { kind: 'upflower', x: 1990 },
    { kind: 'tree', x: 2130 },
    { kind: 'bud', x: 2612 },
    { kind: 'puddle', x: 2926 },
    { kind: 'keeper', x: 3388 },
  ],
  spawnRule: {
    monsters: 20,
    zones: [
      { name: 'The Bluebells', mobs: ['puddlekid', 'blossomfairy'] },
      { name: 'Within Earshot', from: 700, mobs: ['blossomfairy'] },
      { name: 'The Loot', from: 480, mobs: ['blossomfairy'] },
    ],
  },
  spawns: [],
  nodes: [
    { ...SPOT.fruit(2, 'whisperberry'), x: 196, y: 720 }, { ...SPOT.fiber(2), x: 1184, y: 880 }, { ...SPOT.fruit(2, 'whisperberry'), x: 2806, y: 1000 },
    { ...SPOT.ore(2), x: 3308, y: 920 }, { ...SPOT.honey(2), x: 1404, y: 552 }, { ...SPOT.night(2), x: 2276, y: 436 },
  ],
  portals: [
    { id: 'west', x: 92, y: 720, to: 'woods', toPortal: 'glade', label: 'Mossy Woods', way: true, signed: true, wipe: ['#d8d0ff', '#fff6e8'], art: { kind: 'stem', light: '#d8f0a8', peek: 'woods' } },
  ],
  npcs: [],
  deco: [],
  // the whisperers' throats glow after dark, and the loot's stolen lantern
  lamps: [{ x: 282, y: 640, art: 'throat' }, { x: 1012, y: 800, art: 'throat' }, { x: 1123, y: 548, art: 'bell' }, { x: 2060, y: 470, art: 'lantern' }, { x: 2250, y: 920, art: 'throat' }, { x: 2444, y: 910, art: 'throat' }],
  spirit: { x: 2612, y: 480 },
  habitats: { blossomfairy: { naps: true }, puddlekid: { naps: true, home: { x: 2900, y: 1000 } } },
};
