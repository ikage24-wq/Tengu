// Ember Crag (remade from scratch 2026-12-06, docs/remakes/ember-crag.md, the player's pick "A, The Sword in the
// Crag", the sword a display only): painted (render/embercrag/, `painted: 'embercrag'`), 4700 wide. The warriors'
// town of warm adobe on its crag, round one landmark: a giant sword standing in a rock knuckle behind the plaza's
// hearth, its crossguard the town's lookout. The Great Forge's giant bellows hang slack (no wind), so its fire burns
// low until the finale. West to east: the canyon road; the Training Yard (dummies, the weapon rack, the Warrior Hall,
// whose flat roof is up a ladder, Rowan's house); the Arena Plateau a step up (the sparring arena, the emberhearth
// under the sword in its rock, Posy's board, a home); Forge Row (the stove, Tora's Forge, the craft bench, the capsule
// machine, the Great Forge with its roof terrace and chimney lookout, a home), out to the Moonlit Ridge road.
export default {
  // (Its plaza's centrepiece is the emberhearth, a great fire-bowl, not a fountain.)
  id: 'crag', plaza: 2290, fountain: false, name: 'Ember Crag', theme: 'crag', isTown: true, town: 'crag', job: 'warrior', world: { x: 196, y: 50 },
  // The town stove (data/cooking.js), the craft bench (data/crafting.js) by Tora's Forge, the capsule machine.
  stove: 3100,
  bench: 3530,
  gacha: 3620,
  width: 4700, height: 980, groundY: 940,
  // (what's underfoot (audio/listen.js groundOf): the street is sand; the Hall's roof, the sword's rock and guard, the forge's terrace and chimney are stone)
  underfoot: { ledge: 'stone', roof: 'stone', rock: 'stone', guard: 'stone', terrace: 'stone', chimney: 'stone' },
  look: { painted: 'embercrag', floor: 'painted', ropes: 'painted', homesSigned: true, props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, light: 'canyon', faceAt: 0.32, sky: ['#ffb894', '#ffd6b8', '#fff0e2'], far: '#f0c0ae', mid: '#e8a890', midTrim: '#c97c54', material: 'canyon', propKeep: 0.8 },
  // The street, and the Arena Plateau a step up on its stone (render/embercrag/ paints the step's face).
  terrain: [[0, 940], [1330, 940], [1390, 892], [2960, 892], [3020, 940], [4700, 940]],
  // Every ledge painted as what it is (by `art`): the Warrior Hall's flat roof, the sword's rock and its crossguard
  // (the lookout), the Great Forge's roof terrace and its chimney top.
  platforms: [
    { x: 650, y: 700, w: 334, bare: true, art: 'roof' },
    { x: 2130, y: 662, w: 320, bare: true, art: 'rock' },
    { x: 2160, y: 342, w: 260, bare: true, art: 'guard' },
    { x: 3750, y: 610, w: 330, bare: true, art: 'terrace' },
    { x: 4050, y: 380, w: 80, bare: true, art: 'chimney' },
  ],
  // The ladders (and the rope ladder hanging off the crossguard), each from a floor to a floor.
  ropes: [
    { x: 660, top: 700, bottom: 940, ladder: true },
    { x: 2150, top: 662, bottom: 892, ladder: true },
    { x: 2200, top: 342, bottom: 662, ladder: true },
    { x: 3760, top: 610, bottom: 940, ladder: true },
    { x: 4064, top: 380, bottom: 610, ladder: true },
  ],
  // The town's painted scenery (render/embercrag/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'dummy', x: 330 }, { kind: 'dummy', x: 420 }, { kind: 'rack', x: 530 },
    { kind: 'hall', x: 834 },
    { kind: 'rowan', x: 1200 },
    { kind: 'arena', x: 1700 },
    { kind: 'sword', x: 2290 },
    { kind: 'hearth', x: 2290 },
    { kind: 'board', x: 2640 },
    { kind: 'house', x: 2840, c: 'rose' },
    { kind: 'tora', x: 3270 },
    { kind: 'forge', x: 3990 },
    { kind: 'house', x: 4440, c: 'sand' },
  ],
  portals: [
    { id: 'start', x: 2040, y: 892, hidden: true },
    { id: 'south', x: 60, y: 940, to: 'canyon', toPortal: 'north', way: true, signed: true, wipe: ['#ffd6b0', '#fff0e2'], art: { kind: 'canyonroad', light: '#ffe0b0' } },
    { id: 'ridge', x: 4640, y: 940, to: 'ridge', toPortal: 'west', label: 'Moonlit Ridge', way: true, signed: true, wipe: ['#8a8ad8', '#e0d8ff'], art: { kind: 'ridgeroad', light: '#d8d0ff' } },
  ],
  npcs: [{ id: 'brann', x: 1000 }, { id: 'posy', x: 2580 }, { id: 'tora', x: 3360 }],
  // Its districts, left to right, each named as you walk in (the town rules).
  zonesBy: 'x',
  zones: [
    { name: 'Training Yard', from: 0, color: '#c97a3a' },
    { name: 'Arena Plateau', from: 1360, color: '#d0504a' },
    { name: 'Forge Row', from: 2990, color: '#e0703a' },
  ],
  // Night light only where something gives it: the Hall's lantern, the arena's braziers, the hearth, Tora's forge,
  // the Great Forge's mouth and its chimney top.
  lamps: [
    { x: 914, y: 852, art: 'lantern' }, { x: 1420, y: 812, art: 'brazier' }, { x: 1980, y: 812, art: 'brazier' }, { x: 2290, y: 830, c: '#ffb070', art: 'hearth', fire: true },
    { x: 3390, y: 850, c: '#ffb070', art: 'lantern' }, { x: 3990, y: 890, c: '#ffb070', art: 'forge', fire: true },
  ],
  // (nobody idles in the Great Forge's fire mouth: an adventurer's steady spot there moves to its edge)
  standClear: [[3896, 4084]],
  deco: [],
  cottages: [],
  townPieces: [],
  spawns: [],
};
