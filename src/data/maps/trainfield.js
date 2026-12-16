// The Practice Field (redesigned and repainted 2026-12-16, docs/remakes/practice-field.md; painted:
// render/practicefield/, `painted: 'practicefield'`). What happened here: Kuro hung the dojo's honey jar high in the great
// blossom tree, where the Honeypaws can't reach it, and the cubs have been using everything else in the dojo to get at it.
// West to east: the bamboo gate from the beach; Kuro's raked yard (the gate, the target nobody has hit, the crash mat, the
// dummy); the blossom tree on its rise, hung with a swing, two boughs up to Kuro's roost and one more to the top, the
// cubs' tower under the jar; the cubs' golden meadow, their den in a hollow log; the next honey jar,
// delivered from Sunny Dock, which the cubs found first; the bamboo gate to Sunny Dock.
// Two ways up the tree: the boughs, or the rope; one quick way down, Kuro's line back to the yard.
export default {
  id: 'trainfield', name: 'Practice Field', theme: 'meadow', town: 'sprout',
  width: 2560, height: 900, groundY: 800,
  underfoot: { floor: [[300, 840, 'sand'], 'grass'], bough: 'wood', roost: 'wood', top: 'wood', den: 'wood' },
  look: { painted: 'practicefield', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, light: 'morning', plant: true, sky: ['#a8dcf0', '#d8f2ec', '#fff8dc'], far: '#b8dcd4', mid: '#a8d8a0', midTrim: '#7cc488', material: 'meadow' },
  // one long gentle rise where the tree stands: run over it, never jumped
  terrain: [[0, 800], [850, 800], [900, 791], [960, 775], [1000, 770], [1196, 770], [1232, 776], [1290, 795], [1318, 800], [2560, 800]],
  platforms: [
    { x: 880, y: 690, w: 170, bare: true, art: 'bough' },
    { x: 1080, y: 612, w: 150, bare: true, art: 'bough' },
    { x: 900, y: 530, w: 230, bare: true, art: 'roost' },
    { x: 1110, y: 448, w: 130, bare: true, art: 'top' },
    { x: 1700, y: 728, w: 164, bare: true, art: 'den' },
  ],
  ropes: [{ x: 1150, top: 612, bottom: 770 }],
  // Kuro's line: from the roost down to the crash mat in the yard (Up at its post)
  ziplines: [{ x1: 920, y1: 484, x2: 566, y2: 754, hang: 46 }],
  // What stands on the field (render/practicefield/layout.js reads it), each a thing the studio's Layout tool picks.
  scenery: [
    { kind: 'dojogate', x: 350 },
    { kind: 'target', x: 462 },
    { kind: 'mat', x: 596 },
    { kind: 'dummy', x: 786 },
    { kind: 'tree', x: 1060 },
    { kind: 'swing', x: 1272 },
    { kind: 'tower', x: 1352 },
    { kind: 'crate', x: 2274 },
  ],
  portals: [
    { id: 'west', x: 60, y: 800, to: 'dawnbeach', toPortal: 'east', label: 'Dawnlight Beach', way: true, signed: true, labelAt: 128, wipe: ['#ffe0b8', '#bff0ee'], art: { kind: 'bamboo', light: '#ffe8c0' } },
    { id: 'east', x: 2496, y: 800, to: 'dock', toPortal: 'west', label: 'Sunny Dock', way: true, signed: true, labelAt: 128, wipe: ['#bfe8ff', '#fff2d0'], art: { kind: 'bamboo', light: '#c8f0ff' } },
  ],
  npcs: [{ id: 'kuro', x: 690 }],
  deco: [],
  // Night light: the dojo gate's lanterns, the roost's, the honey jar, the den's door.
  lamps: [{ x: 350, y: 738, c: '#ffb070' }, { x: 1078, y: 502, c: '#ffd890' }, { x: 1352, y: 646, c: '#ffc850' }, { x: 1782, y: 770, c: '#ffc050' }],
  // The cubs keep to their own side, from the tower to the crate: Kuro's yard and both gates stay calm.
  perSpawn: 1,
  spawns: [1610, 1700, 1790, 1880, 1970, 2055].map((x) => ({ mob: 'puffle', x, y: 800, x1: 1300, x2: 2350 })),
};
