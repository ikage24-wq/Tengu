// Sunny Dock (redesigned and repainted 2026-12-16, docs/remakes/sunny-dock.md; painted: render/sunnydock/,
// `painted: 'sunnydock'`): the goodbye. What happened here: the wind stopped weeks ago, so the sailors stuck in the bay
// moved in. Their boats are a floating village now, washing on the rigging and tomatoes up the shrouds, and Kuro has
// planted pinwheels all along the quay to catch the first breeze. Only the paddle ferry, which needs none, goes anywhere.
// West to east: the gate from the Practice Field on its green bank; the pier out over clear water; the board of
// sailings (LATER, LATER, LATER, NOW); the washing boat and the garden boat, a bridge of planks between their masts;
// Kuro among the pinwheels; the lighthouse, which you can climb; the ferry at the end of the dock.
// Two ways up the masts (over the washing boat's cabin, or the garden boat's net) and up the lighthouse (its steps, or
// the rope); one quick way down, the line of signal flags from its gallery to the ferry.
export default {
  id: 'dock', name: 'Sunny Dock', theme: 'harbor', town: 'sprout', amb: 'dock',
  width: 2480, height: 944, groundY: 800,
  underfoot: { floor: [[0, 290, 'grass'], 'wood'], cabin: 'wood', spar: 'wood', nest: 'wood', bridge: 'wood', step: 'wood', gallery: 'stone' },
  look: { painted: 'sunnydock', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, light: 'noon', plant: true, sky: ['#6cc4f4', '#c4ecf4', '#fff4d4'], far: '#b8e0e0', mid: '#a8dccc', midTrim: '#7cc4b4', material: 'dockwood' },
  // the bank, and an easy slope down on to the pier
  terrain: [[0, 776], [168, 776], [196, 780], [244, 796], [272, 800], [2480, 800]],
  platforms: [
    // the washing boat: its cabin's roof, the platform round its mast, its crow's nest
    { x: 800, y: 720, w: 96, bare: true, art: 'cabin' },
    { x: 694, y: 640, w: 104, bare: true, art: 'spar' },
    { x: 706, y: 560, w: 76, bare: true, art: 'nest' },
    // the bridge of planks, hung with washing, over to the garden boat's nest
    { x: 782, y: 560, w: 236, bare: true, art: 'bridge' },
    { x: 1018, y: 560, w: 96, bare: true, art: 'nest' },
    // the lighthouse: three steps round it, and its gallery
    { x: 1580, y: 718, w: 84, bare: true, art: 'step' },
    { x: 1696, y: 638, w: 84, bare: true, art: 'step' },
    { x: 1580, y: 558, w: 84, bare: true, art: 'step' },
    { x: 1616, y: 478, w: 128, bare: true, art: 'gallery' },
  ],
  ropes: [
    { x: 1098, top: 560, bottom: 800, ladder: true },
    { x: 1764, top: 638, bottom: 800 },
  ],
  // the signal flags: hold on at the gallery's rail, and they run you down to the ferry
  ziplines: [{ x1: 1732, y1: 432, x2: 2066, y2: 754, hang: 46 }],
  scenery: [
    { kind: 'board', x: 430 },
    { kind: 'washboat', x: 780 },
    { kind: 'garden', x: 1096 },
    { kind: 'pinwheels', x: 1390 },
    { kind: 'lighthouse', x: 1680 },
    { kind: 'luggage', x: 1930 },
    { kind: 'ferry', x: 2270 },
  ],
  portals: [
    { id: 'west', x: 60, y: 776, to: 'trainfield', toPortal: 'east', label: 'Practice Field', way: true, signed: true, labelAt: 118, wipe: ['#e8fff2', '#ffd0e0'], art: { kind: 'oars', light: '#e0ffd0' } },
    // (One way, as meant: the tutorial island is left once and for all.)
    { id: 'boat', x: 2136, y: 800, to: 'sprout', toPortal: 'start', label: 'Boat to Sprout Village', oneWay: true, way: true, labelAt: 154, wipe: ['#fff2d0', '#bfe8ff'], art: { kind: 'gangway', light: '#fff0c0' } },
  ],
  npcs: [{ id: 'kuro', x: 1390 }],
  deco: [],
  // Night light: the quay's lanterns, the two boats' windows, the lighthouse's lamp, the ferry's.
  lamps: [{ x: 430, y: 776, c: '#ffe08c' }, { x: 560, y: 742, c: '#ffd890' }, { x: 852, y: 748, c: '#ffc878' }, { x: 1250, y: 742, c: '#ffd890' }, { x: 1680, y: 440, c: '#fff0a8' }, { x: 1864, y: 742, c: '#ffd890' }, { x: 2136, y: 738, c: '#ffd890' }, { x: 2350, y: 738, c: '#ffd080' }],
  spawns: [],
};
