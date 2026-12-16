// Moonleaf Grove (remade from scratch 2026-12-16, docs/remakes/moonleaf-grove.md): painted (render/loosespell/, `painted:
// 'loosespell'`). The mages' town, where no spell ever quite switches off. Somebody's homework lifted a house and it's still
// up there; the brooms run a bus line; the library's books fly home to their shelf by themselves; Nim's candles got loose
// years ago and are the street lights now. The Moon Tree over the plaza has leaves that are silver on one side and dark on
// the other, and all day long they turn over, a few at a time: new moon, half moon, full moon.
//   The street: the woods road's terrace (how many spells are running), down to Lantern Lane (the library tree, Yuzu's, the
//   stove, Nim's), the Moon Tree Plaza, up to the Rune Garden (the Mage Tower, the ring, Celeste's, the Starchime).
//   The high road: up the flying books, the house that never came down, the broom line, the Moon Tree's boughs (and up onto
//   the moon), Elowen's tea set, the brim of her tower's hat, Celeste's dreams, the Starchime to the Observatory road.
const book = (x, y, w = 72) => ({ x, y, w, bare: true, art: 'book' });
const saucer = (x, y, w = 86) => ({ x, y, w, bare: true, art: 'saucer' });
const dream = (x, y, w = 90) => ({ x, y, w, bare: true, art: 'dream' });
export default {
  id: 'grove', plaza: 1840, fountain: false, name: 'Moonleaf Grove', theme: 'grove', isTown: true, town: 'grove', job: 'mage', world: { x: 290, y: 122 },
  stove: 1050,
  bench: 2220,
  gacha: 3484,
  width: 4000, height: 1040, groundY: 960,
  // (what's underfoot (audio/listen.js groundOf): moss and flagstones; books, boughs, boards and brooms are wood)
  underfoot: { book: 'wood', shelf: 'wood', porch: 'wood', broom: 'wood', bough: 'wood', perch: 'wood', crest: 'wood', saucer: 'stone', brim: 'cloud', dream: 'cloud', chime: 'wood' },
  look: { painted: 'loosespell', floor: 'painted', ropes: 'painted', homesSigned: true, props: [], edges: null, drift: false, settle: false, clouds: false, noFace: true, rainbow: 0, critters: [], noAmbient: true, light: 'moonrise', faceAt: 0.32, sky: ['#a3aae8', '#cfe6f2', '#f2f7e2'], far: '#c2d6f0', mid: '#b9c2ee', midTrim: '#8f99d2', material: 'moonpath', propKeep: 0.8 },
  terrain: [[0, 860], [400, 860], [560, 960], [2520, 960], [2680, 860], [4000, 860]],
  platforms: [
    // the library's books, on their way home to the shelf
    book(330, 786), book(440, 712),
    { x: 552, y: 640, w: 220, bare: true, art: 'shelf' },
    book(812, 620),
    // the house that went up and never came down
    { x: 924, y: 600, w: 300, bare: true, art: 'porch' },
    // the broom line: the house to the Moon Tree, and back
    { x: 1264, y: 600, w: 110, bare: true, art: 'broom', noSpawn: true, drift: { dx: 310, period: 13 } },
    // the Moon Tree: a bough either side, two perches in among its leaves, and up out of the top, the crest
    { x: 1724, y: 590, w: 224, bare: true, art: 'bough' },
    { x: 2052, y: 590, w: 224, bare: true, art: 'bough' },
    { x: 1846, y: 510, w: 96, bare: true, art: 'perch' },
    { x: 2058, y: 510, w: 96, bare: true, art: 'perch' },
    { x: 1916, y: 430, w: 168, bare: true, art: 'perch' },
    { x: 1920, y: 196, w: 160, bare: true, art: 'crest' },
    // Elowen's tea set, still out
    saucer(2316, 610), saucer(2442, 640), saucer(2568, 620),
    // the brim of the Mage Tower's hat
    { x: 2694, y: 600, w: 252, bare: true, art: 'brim' },
    // what Celeste is dreaming
    dream(2986, 620), dream(3116, 650), dream(3246, 620),
    // the Starchime's landings, and its top: the road to the Observatory
    { x: 3376, y: 560, w: 136, bare: true, art: 'chime' },
    { x: 3552, y: 480, w: 136, bare: true, art: 'chime' },
    { x: 3462, y: 400, w: 196, bare: true, art: 'chime' },
  ],
  ropes: [
    { x: 956, top: 600, bottom: 960, ladder: true },
    { x: 1762, top: 590, bottom: 960 },
    { x: 2000, top: 196, bottom: 430 },
    { x: 3416, top: 560, bottom: 860 },
  ],
  // a cushion with a lifting spell still in it, under the tea set
  springs: [{ kind: 'painted', x: 2359, y: 960, w: 46, sag: 9, up: 372, art: 'cushion' }],
  // Each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'count', x: 232 },
    { kind: 'library', x: 660 },
    { kind: 'yuzu', x: 830 },
    { kind: 'uphouse', x: 1076, y: 600 },
    { kind: 'stop', x: 1186, y: 600 },
    { kind: 'nimshop', x: 1310 },
    { kind: 'board', x: 1630 },
    { kind: 'moondial', x: 1840 },
    { kind: 'moontree', x: 2000 },
    { kind: 'magetower', x: 2820 },
    { kind: 'garden', x: 3150 },
    { kind: 'celeste', x: 3260 },
    { kind: 'starchime', x: 3560 },
    { kind: 'rack', x: 3750 },
  ],
  portals: [
    { id: 'start', x: 1710, y: 960, hidden: true },
    { id: 'west', x: 76, y: 860, to: 'woods', toPortal: 'east', label: 'Mossy Woods', way: true, signed: true, wipe: ['#a3aae8', '#e8f8ee'], art: { kind: 'twotrees' } },
    { id: 'east', x: 3924, y: 860, to: 'ruins', toPortal: 'west', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#b4a0e0', '#f4e4f4'], art: { kind: 'twotrees' } },
    // (the road on to the stars, off the Starchime's top)
    { id: 'observatory', x: 3560, y: 400, to: 'observatory_steps', toPortal: 'grove', label: 'Observatory Steps', way: true, signed: true, wipe: ['#1c2560', '#fff0b0'], art: { kind: 'starring' } },
  ],
  // (Fawnelle's place is just past the Moon Tree's trunk; by day she stands behind it: world/fawnelle.js.)
  npcs: [{ id: 'nim', x: 1424 }, { id: 'fawnelle', x: 2120 }, { id: 'posy', x: 1576 }, { id: 'elowen', x: 2926 }],
  zonesBy: 'x',
  zones: [
    { name: 'Lantern Lane', from: 0, color: '#bfe0ff' },
    { name: 'Moon Tree Plaza', from: 1530, color: '#d8e8ff' },
    { name: 'Rune Garden', from: 2600, color: '#a8f0dc' },
  ],
  // Night light only where something gives it. (The loose candles light themselves: render/loosespell/.)
  lamps: [
    { x: 830, y: 902, c: '#ffb878', art: 'window' },
    { x: 1076, y: 556, c: '#ffd890', art: 'window' },
    { x: 1310, y: 896, c: '#ffd890', art: 'window' },
    { x: 1840, y: 900, c: '#cfe4ff', art: 'dial', fire: true },
    { x: 2000, y: 380, c: '#dceaff', art: 'moon', fire: true },
    { x: 2820, y: 750, c: '#ffd890', art: 'window' },
    { x: 3260, y: 806, c: '#c8c0ff', art: 'window' },
    { x: 3560, y: 350, c: '#fff0b0', art: 'starring', fire: true },
  ],
  deco: [],
  cottages: [],
  townPieces: [],
  spawns: [],
};
