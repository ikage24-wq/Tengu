import { SPOT } from '../gathering.js';

// The Whispering Glade (remade from scratch 2026-12-06, docs/remakes/whispering-glade.md, the player's pick "B, The
// Poetry Stage"): painted (render/glade/, `painted: 'glade'`), 3200 wide. Sylvana's sad poetry readings happen here:
// the glade is an open-air theatre. You come in from Mossy Woods at the back row, high in the west, and the
// flower-step seats go down east to the stalls; the box office (SOLD OUT, of tissues); the orchestra pit, flooded
// with tears (the fishing pool); the root stage under the great drooping stage tree, its leaf curtains hung from a
// catwalk, the way to Sylvana's Bower backstage in the tree's roots (thorned shut until the story opens it); the
// royal box up in the crown, where the fairies keep their hoard; the billboard east (tonight: Ode to a Damp Leaf,
// part 47); the lawn past it. The dress circle, a balcony on posts, hangs over the seats. After Chapter 3 the glade
// sings: the billboard changes, flowers lift their heads.
export default {
  id: 'glade', name: 'Whispering Glade', theme: 'forest', town: 'harbor', world: { x: 278, y: 160 }, perSpawn: 3,
  width: 3200, height: 1040, groundY: 1000,
  // (what's underfoot (audio/listen.js groundOf): the glade is grass; the theatre's balcony, rail, box and billboard are wood)
  underfoot: { balcony: 'wood', rail: 'wood', box: 'wood', billboard: 'wood' },
  look: { painted: 'glade', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, sky: ['#c8d8f0', '#dceaf2', '#eef4ee'], far: '#c0d6e2', mid: '#aecbd8', midTrim: '#8ab4c4', light: 'morning', propKeep: 0.8 },
  zones: [
    { name: 'The Stalls', from: Infinity, color: '#e889b4' },
    { name: 'The Seats', from: 960, color: '#b48ad8' },
    { name: 'The Gallery', from: 700, color: '#6fae5f' },
  ],
  // The seats: the back row (where you come in) and four flower-step rows going down east, each a jump up from the
  // next; the stalls' floor; the orchestra pit sunk in it, flooded (you wade); the root stage, a jump up.
  terrain: [
    [0, 640], [480, 640], [480, 720], [720, 720], [720, 800], [960, 800], [960, 880], [1200, 880], [1200, 940], [1400, 940], [1400, 1000],
    [1620, 1000], [1656, 1036], [1864, 1036], [1900, 1000], [1940, 1000], [1940, 920], [2620, 920], [2620, 1000], [3200, 1000],
  ],
  water: [{ x1: 1630, x2: 1890, y: 1012, kind: 'pond' }],
  // The dress circle (a balcony on posts over the seats, a hop up from the back row), the catwalk the leaf curtains
  // hang from (on its two posts), and the royal box up in the stage tree's crown (the fairies' hoard).
  platforms: [
    { x: 440, y: 560, w: 560, bare: true, art: 'balcony' },
    { x: 2000, y: 740, w: 560, bare: true, art: 'rail' },
    { x: 2150, y: 480, w: 280, bare: true, art: 'box' },
    // the billboard's top, where the fairies sit and heckle (a ladder up its leg)
    { x: 2800, y: 780, w: 280, bare: true, art: 'billboard' },
  ],
  // The bell-pull from the front rows up to the dress circle, the curtain cords from the stage up to the catwalk, and
  // the sandbag rope from the catwalk up to the box. (The curtain cords hang down the middle of the catwalk's posts, so no
  // sliver of curtain shows between a cord and its post.)
  ropes: [{ x: 980, top: 560, bottom: 880 }, { x: 2006, top: 740, bottom: 920 }, { x: 2554, top: 740, bottom: 920 }, { x: 2184, top: 480, bottom: 740 }, { x: 2824, top: 780, bottom: 1000, ladder: true }],
  // The stage's fog machine (east of the tree's roots): its mist lifts you (Up to ride it) from the stage to the box.
  updrafts: [{ x: 2408, w: 36, top: 440, bottom: 920, kind: 'fog' }],
  // The glade's painted scenery (render/glade/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'stagetree', x: 2280, top: 600 },
    { kind: 'boxoffice', x: 1496 },
    { kind: 'billboard', x: 2940 },
    ...[[340, 'tissues'], [600, 'tissues'], [860, 'tissues'], [1100, 'tissues'], [1300, 'tissues'], [2730, 'flowers'], [2966, 'flowers']].map(([x, kind]) => ({ kind, x })),
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay(), worked out below with the other
  // maps), today's per screen kept on the wider map.
  spawnRule: {
    monsters: 20,
    zones: [
      { name: 'The Stalls', mobs: ['puddlekid', 'blossomfairy'] },
      { name: 'The Seats', from: 960, mobs: ['blossomfairy', 'puddlekid'] },
      { name: 'The Gallery', from: 700, mobs: ['blossomfairy'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each on its painted place (render/glade/layout.js sourcesOf).
  nodes: [
    { ...SPOT.fruit(2, 'whisperberry'), x: 240, y: 640 }, { ...SPOT.fiber(2), x: 500, y: 560 }, { ...SPOT.fruit(2, 'whisperberry'), x: 940, y: 560 },
    { ...SPOT.ore(2), x: 3140, y: 1000 }, { ...SPOT.honey(2), x: 2440, y: 740 }, { ...SPOT.night(2), x: 2340, y: 480 },
  ],
  portals: [
    { id: 'west', x: 60, y: 640, to: 'woods', toPortal: 'glade', way: true, signed: true, wipe: ['#bfe0ff', '#eef8ff'], art: { kind: 'arch', light: '#d8ecc8', peek: 'woods' } },
  ],
  npcs: [],
  deco: [],
  // The footlights along the stage's front (clear of the backstage door, the tree's roots and the fog machine), and a
  // lantern on the back row.
  lamps: [{ x: 1972, y: 914, art: 'footlight' }, { x: 2160, y: 914, art: 'footlight' }, { x: 2470, y: 914, art: 'footlight' }, { x: 2590, y: 914, art: 'footlight' }, { x: 400, y: 600, art: 'lantern' }],
  spirit: { x: 2280, y: 420 },
  // (The fairies nap but don't play: playing pulls them off their own floors.)
  habitats: { blossomfairy: { naps: true }, puddlekid: { naps: true, home: { x: 3020, y: 1000 } } },
};
