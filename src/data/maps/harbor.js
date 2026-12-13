import { SPOT } from '../gathering.js';

// Pastel Harbor (remade from scratch 2026-12-02, docs/remakes/pastel-harbor.md, the player's pick "B, Thieves'
// Honest Harbour"): painted like Sprout Village (render/harbor/, `painted: 'harbor'`), 3600 wide, at dusk. A thieves'
// port trying very hard to look honest. West to east: the town gate from Clover Hills; the Fish Market (canal houses,
// the fish stall with "NOT STOLEN" tags, Marlo's cart); Harbor Square (the clock tower with a padlock on it, the
// Harbor Office, the fountain, a bench chained to the street, Posy's board, the stove, the workshop); the Galleon Bay
// in the middle of town, a boardwalk over the water with the great galleon moored behind it, freshly renamed "THE
// HONEST MAIDEN" (her decks and crow's nest to climb, the capsule machine, the fishing jetty); Dancers' Alley (the
// Moth Hall, Marlowe's house, the "definitely empty" warehouse with its gallery and roof); the Docks (the net rack with
// its sea kelp, Captain Bobbin's berth and the Sea Biscuit, the pier arch out to Tidepool Pier, the lighthouse); the
// town gate to Mossy Woods.
export default {
  id: 'harbor', plaza: 1200, name: 'Pastel Harbor', theme: 'harbor', isTown: true, town: 'harbor', job: 'thief', world: { x: 222, y: 206 }, amb: 'harbortown',
  // The town stove (data/cooking.js), the craft bench (data/crafting.js) in its workshop, the capsule machine.
  stove: 1430,
  bench: 1570,
  workshed: true,
  gacha: 1910,
  width: 3600, height: 560, groundY: 480,
  // (what's underfoot (audio/listen.js groundOf): the quay is stone but its pier over the bay, and the decks, nest and gallery are wood)
  underfoot: { floor: [[1820, 2500, 'wood'], 'stone'] },
  look: { painted: 'harbor', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, sky: ['#8a8ad8', '#f0b8d0', '#ffe4c8'], far: '#c8b8e0', mid: '#e8c8d8', midTrim: '#c8a0b8', light: 'dusk', propKeep: 0.8 },
  terrain: [[0, 480], [3600, 480]],
  // Every ledge is painted as what it is (`bare`, its look by `art`, render/harbor/layout.js): the galleon's stern
  // deck, main deck and crow's nest, the warehouse's gallery and roof, the fishing jetty out over the bay.
  platforms: [
    { x: 1980, y: 352, w: 110, bare: true, art: 'deck' }, { x: 2096, y: 392, w: 238, bare: true, art: 'deck' }, { x: 2180, y: 272, w: 40, bare: true, art: 'nest' },
    { x: 2850, y: 400, w: 220, bare: true, art: 'gallery' }, { x: 2870, y: 320, w: 180, bare: true, art: 'gallery' },
  ],
  // The gangway up to the galleon's stern deck, and the line up her mainmast to the crow's nest.
  ropes: [{ x: 1988, top: 352, bottom: 480, ladder: true }, { x: 2200, top: 272, bottom: 392 }],
  // The town's painted scenery (render/harbor/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'house', x: 175, w: 120, h: 196, c: 'pink', gable: 'step' },
    { kind: 'house', x: 305, w: 112, h: 224, c: 'lilac', gable: 'bell' },
    { kind: 'house', x: 430, w: 120, h: 186, c: 'butter', gable: 'neck' },
    { kind: 'fishstall', x: 680 },
    { kind: 'chainbench', x: 790 },
    { kind: 'clock', x: 900 },
    { kind: 'office', x: 1060 },
    { kind: 'fountain', x: 1200 },
    { kind: 'board', x: 1320 },
    // (Vex's Moth Hall on the square's east end, the corner of Dancers' Alley: a short walk from the plaza)
    { kind: 'mothhall', x: 1730 },
    { kind: 'bay', x0: 1820, x1: 2500 },
    { kind: 'galleon', x: 2170, name: 'THE HONEST MAIDEN', was: 'THE SNEAKY EEL' },
    // Slick's night market on her main deck: it opens after dark
    { kind: 'nightmarket', x: 2252 },
    // the fishing nook at the boardwalk's east end: a stool, a bait bucket, a rod rest
    { kind: 'fishnook', x: 2440 },
    { kind: 'house', x: 2590, w: 110, h: 206, c: 'mint', gable: 'bell' },
    { kind: 'marlowehouse', x: 2730 },
    { kind: 'warehouse', x: 2960 },
    // (the harbour's water behind the docks: the Sea Biscuit and the lighthouse's breakwater stand in it)
    { kind: 'backwater', x0: 3080, x1: 3600 },
    { kind: 'netrack', x: 3130 },
    { kind: 'berth', x: 3260 },
    { kind: 'lighthouse', x: 3470 },
  ],
  // Lamps that glow at night: harbour lamps with moth-glass panes along the street.
  lamps: [980, 2512, 3193, 3328].map((x) => ({ x, y: 400, art: 'harbor' })),
  portals: [
    { id: 'start', x: 1200, y: 480, hidden: true },
    { id: 'west', x: 40, y: 480, to: 'meadow2', toPortal: 'east', way: true, signed: true, wipe: ['#ffe4c8', '#fff4ea'], art: { kind: 'towngate', open: [-26, -76, 26], arch: 20, peek: 'clover', light: '#ffe0b0' } },
    { id: 'east', x: 3560, y: 480, to: 'woods', toPortal: 'west', way: true, signed: true, wipe: ['#c8e8c0', '#f2fff0'], art: { kind: 'towngate', open: [-26, -76, 26], arch: 20, peek: 'woods', light: '#d6f2c4' } },
    // the pier arch out to Tidepool Pier (the Aquarium's gate), and where the Sea Biscuit sails from (talk to Bobbin)
    { id: 'pier', x: 3390, y: 480, to: 'tidepool_pier', toPortal: 'west', label: 'Tidepool Pier', way: true, signed: true, wipe: ['#5a8ad8', '#ffd8c0'], art: { kind: 'pierarch', open: [-24, -72, 24], arch: 18, peek: 'tidepool', light: '#cfeaff' } },
    { id: 'ferry', x: 3260, y: 480, hidden: true, to: 'lagoon', toPortal: 'pier', ferry: true },
  ],
  npcs: [{ id: 'marlo', x: 560 }, { id: 'rook', x: 1100 }, { id: 'posy', x: 1320 }, { id: 'vex', x: 1770 }, { id: 'bobbin', x: 3260 }],
  // Its districts, west to east, each named as you walk in (the town rules).
  zonesBy: 'x',
  zones: [
    { name: 'Fish Market', from: 0, color: '#6aa8d8' },
    { name: 'Harbor Square', from: 760, color: '#ffb38a' },
    { name: "Dancers' Alley", from: 1650, color: '#8f6cc4' },
    { name: 'The Galleon Bay', from: 1820, color: '#4fb0d8' },
    { name: 'The Docks', from: 2520, color: '#4fb0d8' },
  ],
  deco: [],
  spawns: [],
  // the sea kelp drying on the net rack on the docks
  nodes: [{ ...SPOT.herb(1, 'sea_kelp'), x: 3130, y: 480 }],
};
