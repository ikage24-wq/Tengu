import { SPOT } from '../gathering.js';

// Clover Hills (remade from scratch 2026-12-02, docs/remakes/clover-hills.md, the player's pick "A, Barn Hill"):
// painted like Petal Meadow (render/cloverhills/, `painted: 'cloverhills'`), 2600 wide. The farm that overslept:
// the rooster slept in on the weathervane, so the whole farm naps at noon. West to east on the Farm Fields: the farm
// gate from Petal Meadow, the dozing scarecrow, the strawberry patch, the pen with a sleeping cow and the hens asleep
// in a heap; the first trapdoor down; the hill climbing in three terraces to the big red barn (Old MacGoblin's) with
// its hayloft door and the rooster on the vane; the beehives and a moonbell on the hill; the second trapdoor, the old
// oak and its woodpile, the haystack and its flax, the signpost arch to the harbour. Under it all, the Root Cellar:
// lanterns on chains, root shelves, the rock in its wall, the spring at its west end. Zones by height.
export default {
  id: 'meadow2', name: 'Clover Hills', theme: 'meadow', town: 'harbor', world: { x: 162, y: 196 },
  width: 2600, height: 1076, groundY: 1000,
  // (what's underfoot (audio/listen.js groundOf): fields, terraces and the cellar's earth shelves are grass, the barn loft wood, the well's lip stone)
  underfoot: { loft: 'wood' },
  perSpawn: 2,
  look: { painted: 'cloverhills', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, rabbits: 0, bees: 0, sky: ['#7fd0ff', '#bfeaff', '#f2fff0'], far: '#b8e2a8', mid: '#a8d880', midTrim: '#7fc86e', light: 'noon', propKeep: 0.8 },
  zones: [
    { name: 'Root Cellar', from: Infinity, color: '#8a6a52' },
    { name: 'Farm Fields', from: 780, color: '#5fae5f' },
    { name: 'Hayloft Ridge', from: 560, color: '#4f95e0' },
  ],
  // The cellar's spring, sunk into its floor against the west wall behind a stone lip.
  terrain: [[0, 1036], [160, 1036], [196, 992], [230, 992], [230, 1000], [2600, 1000]],
  water: [{ x1: 0, x2: 196, y: 1010, kind: 'spring', open: [0] }],
  // Every ledge is painted as what it is (`bare`, its look by `art`, render/cloverhills/layout.js): the Farm Fields
  // (the ground of the farm, with two trapdoor holes down into the cellar), the hill's three terraces, the barn's
  // hayloft door, the cellar's root shelves, the stone lip of the spring. Move one in the studio and its painting
  // moves with it.
  platforms: [
    { x: 0, y: 700, w: 560, bare: true, art: 'field' }, { x: 640, y: 700, w: 1320, bare: true, art: 'field' }, { x: 2040, y: 700, w: 560, bare: true, art: 'field' },
    { x: 760, y: 620, w: 1080, bare: true, art: 'terrace' }, { x: 900, y: 540, w: 800, bare: true, art: 'terrace' }, { x: 1040, y: 460, w: 520, bare: true, art: 'terrace' },
    { x: 1250, y: 312, w: 100, bare: true, art: 'loft' },
    { x: 300, y: 920, w: 260, bare: true, art: 'shelf' }, { x: 1100, y: 920, w: 280, bare: true, art: 'shelf' }, { x: 2120, y: 920, w: 260, bare: true, art: 'shelf' },
    { x: 104, y: 992, w: 92, style: 'stone', walkOn: true, bare: true, art: 'lip' },
  ],
  // The farm's painted scenery (render/cloverhills/), each a thing the studio's Layout tool picks and drags: the
  // barn (where it stands, `foot`), the sleeping animals (live puppets, render/farmrigs.js), the scarecrow, the
  // fences, the haystack, the beehives, the old oak, the cellar (its span and ceiling), the floor's own marks.
  scenery: [
    { kind: 'cellar', x0: -40, x1: 2640, top: 790 },
    { kind: 'barn', x: 1300, foot: 460, w: 230 },
    { kind: 'scarecrow', x: 150 },
    { kind: 'fence', x: 300, to: 540 },
    { kind: 'cow', x: 360, face: 1 },
    { kind: 'hens', x: 490 },
    { kind: 'beehives', x: 1200, foot: 540 },
    { kind: 'oak', x: 2140, foot: 700, s: 1, seed: 5 },
    { kind: 'haystack', x: 2420 },
    { kind: 'fence', x: 2300, to: 2500 },
    ...[[90, 'path'], [230, 'clover'], [700, 'stone'], [1980, 'path'], [2280, 'clover'], [2520, 'path']].map(([x, kind]) => ({ kind, x })),
    ...[[420, 'stone'], [900, 'puddle'], [1600, 'stone'], [2380, 'puddle']].map(([x, kind]) => ({ kind, x, foot: 1000 })),
  ],
  // Old MacGoblin kicks the barn doors open and stomps out onto the hilltop.
  nest: { mob: 'macgoblin', x: 1300, y: 460, kills: 150, name: 'The big barn', wake: "WHO'S TROMPING ON MY CLOVER?! Everyone to the barn!", stirs: ['Heavy hooves clop back and forth in the big barn... someone is pacing.', 'A loud SNORT shakes the barn doors! Someone big is VERY grumpy.'] },
  habitats: { sproutling: { naps: true, home: { x: 1250, y: 1000 } }, brownie: { home: { x: 1750, y: 1000 } }, strawhog: { naps: true }, pumpgob: { naps: true, home: { x: 1300, y: 620 } }, lambkin: { play: true, naps: true }, harvmouse: { play: true } },
  spirit: { x: 1300, y: 300 },
  // A farm lamp on the field east of the hill; lanterns hung on chains along the cellar's ceiling.
  lamps: [{ x: 1930, y: 640, art: 'post' }, ...[420, 980, 1620, 2240].map((x) => ({ x, y: 830, art: 'lantern' }))],
  // A hay bale on the field at the hill's foot, bouncing you up onto the terraces.
  springs: [{ x: 690, y: 700, up: 170, kind: 'hay' }],
  // The trapdoor ladders down into the Root Cellar (each hangs from the trapdoor's frame at a field's edge, so you
  // climb on and off it from that field: every field has its own way down; the east trapdoor is a double hatch, a
  // ladder from the hill's field and one from the harbour's), and the ladder leaning on the barn's front up to its hayloft door.
  ropes: [{ x: 552, top: 700, bottom: 1000, ladder: true }, { x: 1952, top: 700, bottom: 1000, ladder: true }, { x: 2048, top: 700, bottom: 1000, ladder: true }, { x: 1338, top: 312, bottom: 460, ladder: true }],
  portals: [
    { id: 'west', x: 40, y: 700, to: 'meadow1', toPortal: 'east', way: true, signed: true, wipe: ['#ffd0e0', '#fff8e8'], art: { kind: 'farmgate', open: [-24, -70, 24], peek: 'meadow', light: '#ffe0b0' } },
    { id: 'east', x: 2560, y: 700, to: 'harbor', toPortal: 'west', way: true, signed: true, wipe: ['#9fd8ff', '#fff1df'], art: { kind: 'signarch', open: [-26, -76, 26], arch: 20, peek: 'harbor', light: '#cfeaff' } },
  ],
  npcs: [],
  deco: [],
  // Its monsters spawn by the field rule (data/climb.js lay(), like every field map: every floor you can fight on
  // gets one first, the rest go where the floor is emptiest, all clear of ropes, doors, spots and the spring), from
  // its own floors and zones, so a floor moved in the studio brings its monsters along (worked out below, after the
  // maps are made). 26 points: the old map's monsters per screen, kept on the wider map (one gives way to a door).
  spawnRule: {
    monsters: 26,
    zones: [
      { name: 'Root Cellar', mobs: ['sproutling', 'brownie'] },
      { name: 'Farm Fields', from: 780, mobs: ['strawhog', 'pumpgob'] },
      { name: 'Hayloft Ridge', from: 560, mobs: ['lambkin', 'harvmouse'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each on its painted place (layout.js sourcesOf): the rock in the cellar wall, the
  // strawberry patch, the clover on the low terrace, the beehives and the moonbell up the hill, the woodpile under
  // the oak, the flax by the haystack.
  nodes: [
    { ...SPOT.ore(1), x: 640, y: 1000 }, { ...SPOT.ore(1), x: 1250, y: 1000 },
    { ...SPOT.fruit(1, 'wild_strawberry'), x: 250, y: 700 }, { ...SPOT.herb(1, 'clover'), x: 1300, y: 620 },
    { ...SPOT.honey(1), x: 1200, y: 540 }, { ...SPOT.night(1), x: 1460, y: 540 },
    { ...SPOT.wood(1), x: 2100, y: 700 }, { ...SPOT.fiber(1), x: 2340, y: 700 },
  ],
};
