// Moonleaf Grove (remade from scratch 2026-12-06, docs/remakes/moonleaf-grove.md, the player's pick "A, Mind the
// Candles"): painted (render/moonleafgrove/, `painted: 'moonleafgrove'`), 4000 wide. The mages' town in a moonlit wood,
// grown round one enormous Moon Tree. Years ago Nim's floating candles got loose and nobody could catch them, so now
// they are the town's street lights: they drift where they like and crowd under the tree's crown. West to east:
// Lantern Lane on the woods road (the CANDLE CROSSING sign, Yuzu's house, the stove, Nim's Spells with her candle net
// and her lost-and-found board, chanterelles at the root's foot); up the west root into the tree's lap, the Moon Tree
// Plaza (Posy's board, the moon dial, the tree, the craft bench), homes out on its boughs and its crown a lookout; down
// the east root to the Rune Garden (the Mage Tower, Celeste's house, the rune ring, the capsule machine, the Starchime
// Tower whose top deck is the Observatory road), out through the root gate to the Twilight Ruins.
export default {
  // (Its plaza's centrepiece is the moon dial, a rune stone under a floating moon crystal.)
  id: 'grove', plaza: 1780, fountain: false, name: 'Moonleaf Grove', theme: 'grove', isTown: true, town: 'grove', job: 'mage', world: { x: 290, y: 122 },
  // The town stove (data/cooking.js), the craft bench (data/crafting.js) under the Moon Tree, the capsule machine in the
  // Rune Garden.
  stove: 720,
  bench: 2340,
  gacha: 3520,
  width: 4000, height: 1000, groundY: 960,
  // (what's underfoot (audio/listen.js groundOf): the grove is grass; the tree's boughs and crown, the balcony and the deck are wood)
  underfoot: { bough: 'wood', crown: 'wood', balcony: 'wood', deck: 'wood' },
  look: { painted: 'moonleafgrove', floor: 'painted', ropes: 'painted', homesSigned: true, props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, faceAt: 0.32, sky: ['#5a4aa8', '#8a7ad0', '#d8ccf4'], far: '#6a62b0', mid: '#8a80c8', midTrim: '#c9b8ff', material: 'moonpath', propKeep: 0.8 },
  // Lantern Lane, up the west root into the Moon Tree's lap (the plaza), down the east root to the Rune Garden.
  terrain: [[0, 960], [1300, 960], [1420, 860], [2580, 860], [2700, 960], [4000, 960]],
  // Every ledge painted as what it is (by `art`): the Moon Tree's two boughs (a home on each) and its crown (the
  // lookout); the Starchime Tower's balcony and its top deck (the Observatory road).
  platforms: [
    { x: 1460, y: 600, w: 476, bare: true, art: 'bough' },
    { x: 2064, y: 630, w: 476, bare: true, art: 'bough' },
    { x: 1860, y: 360, w: 280, bare: true, art: 'crown' },
    { x: 3590, y: 720, w: 220, bare: true, art: 'balcony' },
    { x: 3600, y: 460, w: 200, bare: true, art: 'deck' },
  ],
  // The ropes hanging off the boughs and up to the crown, and the tower's ladders, each from a floor to a floor.
  ropes: [
    { x: 1500, top: 600, bottom: 860 },
    { x: 2500, top: 630, bottom: 860 },
    { x: 1870, top: 360, bottom: 600 },
    { x: 3610, top: 720, bottom: 960, ladder: true },
    { x: 3790, top: 460, bottom: 720, ladder: true },
  ],
  // The town's painted scenery (render/moonleafgrove/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'crossing', x: 230 },
    { kind: 'yuzu', x: 440 },
    { kind: 'nimshop', x: 920 },
    { kind: 'lostfound', x: 1150 },
    { kind: 'board', x: 1620 },
    { kind: 'moondial', x: 1780 },
    { kind: 'moontree', x: 2000 },
    { kind: 'treehome', x: 1680, y: 600 },
    { kind: 'caphome', x: 2320, y: 630 },
    { kind: 'magetower', x: 2860 },
    { kind: 'celeste', x: 3230 },
    { kind: 'starchime', x: 3700 },
  ],
  portals: [
    { id: 'start', x: 1720, y: 860, hidden: true },
    { id: 'west', x: 60, y: 960, to: 'woods', toPortal: 'east', label: 'Mossy Woods', way: true, signed: true, wipe: ['#8ac8a0', '#e0f4e8'], art: { kind: 'woodsroad' } },
    { id: 'east', x: 3940, y: 960, to: 'ruins', toPortal: 'west', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6ab0', '#d8d0f0'], art: { kind: 'rootgate' } },
    // (The road on to the stars: under the crystal crown on the Starchime Tower's top deck, the way up to the
    // Observatory Steps, so the canyon, the crag and the ridge come round to the Grove.)
    { id: 'observatory', x: 3700, y: 460, to: 'observatory_steps', toPortal: 'grove', label: 'Observatory Steps', way: true, signed: true, wipe: ['#3a3a8a', '#d8e4ff'], art: { kind: 'stararch' } },
  ],
  // (Fawnelle's place is under the Moon Tree's lanterns, just past its trunk; by day she stands behind the trunk
  // instead: world/fawnelle.js.)
  npcs: [{ id: 'nim', x: 1040 }, { id: 'fawnelle', x: 2120 }, { id: 'posy', x: 1690 }, { id: 'elowen', x: 2990 }],
  // Its districts, left to right, each named as you walk in (the town rules).
  zonesBy: 'x',
  zones: [
    { name: 'Lantern Lane', from: 0, color: '#bfe6ff' },
    { name: 'Moon Tree Plaza', from: 1360, color: '#c9a6ff' },
    { name: 'Rune Garden', from: 2640, color: '#9fe0b0' },
  ],
  // Night light only where something gives it: the Moon Tree's lanterns, the moon dial's crystal, Nim's window, the
  // Mage Tower's rune window, the Starchime Tower's crown crystal, the root gate's glowcaps. (The loose candles light
  // themselves: render/moonleafgrove/.)
  lamps: [
    { x: 893, y: 912, art: 'window' },
    { x: 1780, y: 764, c: '#cfeaff', art: 'crystal', fire: true },
    { x: 1890, y: 720, c: '#ffe0a0', art: 'treelantern' }, { x: 2110, y: 740, c: '#ffe0a0', art: 'treelantern' },
    { x: 2860, y: 835, c: '#bfe6ff', art: 'window' },
    { x: 3700, y: 360, c: '#bfe6ff', art: 'crystal', fire: true },
    { x: 3940, y: 860, c: '#c8a8ff', art: 'glowcap', fire: true },
  ],
  deco: [],
  cottages: [],
  townPieces: [],
  spawns: [],
};
