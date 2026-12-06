// World maps. Coordinates are in world pixels; y grows downward.
//
//   groundY    top of the floor that runs the full width
//   platforms  one-way ledges {x, y, w}; y is the top surface. A jump reaches about 100px.
//   ropes      climbable {x, top, bottom}; taller ledges always have one
//   portals    {id, x, y, to, toPortal}; press Up to use. `hidden` portals are spawn points only.
//   npcs       {id, x}; they stand on the ground
//   spawns     {mob, x, y}; y is the surface the monster patrols (flyers hover above it)
//   town       the town you respawn in after dying here
//   world      where the map sits on the world map (in its 400x240 frame)
//   job        towns that are a job's home, where its instructor lives
//   plaza      in towns, where the fountain stands

import { SWEETHEARTS } from './sweethearts.js';
import { climb, lay, settleSpots, clearArrivals } from './climb.js';
// (layouts edited in Tengu Studio, laid over the maps last: data/layouts/)
import { LAYOUTS } from './layouts/index.js';
import { STUDIO_MAPS } from './studio/maps.js';
import { MOBS } from './mobs.js';
import { SPOTS } from './fishing.js';
import { SPOT, NODES } from './gathering.js';

// An underground zone's look (a cellar, root tunnels, a crypt): earth or stone all round instead
// of sky, lit by its own glow: no sun, moon, stars, clouds or rainbow, no butterflies, birds or
// bunnies (fireflies and spores instead), no weather and no light rays from above.
const underground = (look) => ({ skyline: 'roots', shrooms: ['#7fe6d6', '#ffb0d0', '#ffd68a'], painted: null, face: null, stars: false, shooting: false, rainbow: 0, critters: ['firefly'], drift: 'spore', light: 'cave', underground: true, ...look });

export const MAPS = {
  // Sprout Village (rebuilt 2026-11-03): a countryside farm village round a great windmill whose
  // sails have all but stopped (the wind has gone quiet: the story's first clue). Clean and
  // spacious, one landmark per district, nothing important up a ladder. Left to right: Gate Lane,
  // under the flowering gate arch, where Mira welcomes you, past two thatched cottages; Market
  // Lane (Lulu's salon, Pip's goods, the craft workshop); Windmill Square, a gentle step up, the
  // capsule machine, the windmill (its balcony up a ladder is a lookout), the stove and the
  // fountain; Pond Garden, with the Party Board by the duck pond; and the Archers' Range, Kestrel,
  // the watchtower and the targets, out to the meadow road.
  sprout: {
    id: 'sprout', plaza: 3100, fountain: 3120, name: 'Sprout Village', theme: 'town', isTown: true, town: 'sprout', job: 'archer', world: { x: 66, y: 182 }, amb: 'village',
    // The town stove (data/cooking.js), the craft bench (data/crafting.js) in its workshop, and the
    // capsule machine (data/outfits-gacha.js), all round the square.
    stove: 2990,
    bench: 3420,
    workshed: true,
    gacha: 2060,
    // (remade 2026-12-02, docs/remakes/sprout-village.md: the river village. Gate Lane and Market Lane on the west
    // bank, a little river under a footbridge, then the mill and Windmill Square a step up on the east bank, its
    // water wheel turning in the river since the windmill can't, and the Archers' Range beyond.)
    // (made half again wider 2026-12-02, the player: "a lot of stuff are close to each other, u can make the map much
    // wider". The room went to Gate Lane and the range; shops, the board and Kestrel stay within 700 of the plaza.)
    width: 4900, height: 520, groundY: 480,
    // (Painted to the Manor's quality 2026-12-02, render/sprout/: every building, the lanes, the river and the square
    // drawn by the village itself, so it keeps no generic cottages, pieces or deco of its own.)
    look: { painted: 'sprout', floor: 'painted', props: [], edges: null, islands: 'planks', propKeep: 0.86 },
    // The river sunk between the banks under its footbridge; the square a gentle step up on the east bank.
    terrain: [[0, 480], [2480, 480], [2502, 508], [2658, 508], [2680, 480], [2710, 480], [2750, 456], [3650, 456], [3690, 480], [4900, 480]],
    water: [{ x1: 2480, x2: 2680, y: 490, kind: 'pond' }],
    // Thatched cottages and a farmhouse along Gate Lane (render/townhouses.js).
    cottages: [],
    townPieces: [],
    platforms: [
      // The windmill's balcony (drawn with the windmill), up the ladder on its west side.
      { x: 2750, y: 308, w: 120, bare: true },
      // The watchtower's deck.
      { x: 4178, y: 320, w: 84, bare: true },
      // The footbridge over the river.
      { x: 2472, y: 480, w: 216, style: 'planks', walkOn: true, bare: true },
    ],
    ropes: [
      { x: 2758, top: 308, bottom: 456, ladder: true },
      { x: 4194, top: 320, bottom: 480, ladder: true },
    ],
    portals: [
      { id: 'start', x: 230, y: 480, hidden: true },
      // (No road west: the old mine road to the Crystal Cave was closed 2026-11-10, a Lv 27-35 cave
      // one step from the first town. The cave is reached the long way, past Twilight Ruins.)
      { id: 'east', x: 4840, y: 480, to: 'meadow1', toPortal: 'west', labelAt: 146, way: true, signed: true, wipe: ['#ffc6dd', '#fff6e6'] },
    ],
    npcs: [{ id: 'mira', x: 620 }, { id: 'lulu', x: 2256 }, { id: 'pip', x: 2380 }, { id: 'posy', x: 3260 }, { id: 'clover', x: 4110 }, { id: 'kestrel', x: 3860 }, { id: 'malvina', x: 3560 }],
    // Its districts, left to right, each named as you walk in.
    zonesBy: 'x',
    zones: [
      { name: 'Gate Lane', from: 0, color: '#7fc89a' },
      { name: 'Market Lane', from: 1950, color: '#e0a040', look: { sky: ['#ffd9b0', '#ffecd0', '#fff8ea'] } },
      { name: 'Millrace Bridge', from: 2460, color: '#4fb0d8', look: { sky: ['#bfe8ff', '#e2f4ff', '#f8fff2'] } },
      { name: 'Windmill Square', from: 2700, color: '#ff7fb6' },
      { name: "Archers' Range", from: 3700, color: '#4f9e55' },
    ],
    // Street lamps that glow at night (world/daytime.js).
    lamps: [{ x: 314, y: 352 }, { x: 446, y: 352 }, { x: 1014, y: 409 }, { x: 1940, y: 409 }, { x: 2702, y: 409 }, { x: 3331, y: 385 }, { x: 4390, y: 409 }],
    // (The empty Mochi cushions on the doorsteps, the watchtower and the range are painted with the village.)
    deco: [],
    spawns: [],
  },


  // Petal Meadow (remade from scratch 2026-12-02, docs/remakes/petal-meadow.md, the player's pick "B, the Giant
  // Flower"): painted like Sprout Village (render/petalmeadow/, `painted: 'petalmeadow'`), 2600 wide. West to east:
  // the Sprout gate, the west cherry and its two boughs, the giant flower in the middle (it drooped asleep with no
  // wind to sway it, and the villagers propped it up with a stake, string and a plaster; its leaves are the ledges),
  // the hive hanging under its big east leaf (the Queen Bee's floor beneath), the east cherry with the lookout its
  // trunk carries up out of the crown (the wind-chime gate to Windy Canyon, in open sky), the lily pond and its
  // jetty, the Clover Hills hedge arch. Three zones by height, as before.
  meadow1: {
    id: 'meadow1', name: 'Petal Meadow', theme: 'meadow', town: 'sprout', world: { x: 118, y: 160 },
    width: 2600, height: 720, groundY: 640,
    // One monster a spot, not two (2026-11-10: the player found the meadow crowded).
    perSpawn: 1,
    look: { painted: 'petalmeadow', floor: 'painted', ropes: 'painted', props: [], edges: null, islands: 'planks', drift: false, rainbow: 0, rabbits: 2, rabbitsAt: [760, 1760], bees: 0, sky: ['#ffd0e0', '#ffe9d8', '#fff8e8'], far: '#f3d3e8', mid: '#cdebc4', midTrim: '#8fd39a', light: 'morning', propKeep: 0.8 },
    zones: [
      { name: 'Petal Fields', from: Infinity, color: '#e889b4' },
      { name: 'Beehive Banks', from: 520, color: '#e0a040', look: { sky: ['#ffd9a6', '#ffecc8', '#fff8e4'] } },
      { name: 'Blossom Boughs', from: 380, color: '#e06fa6', look: { sky: ['#ffb0d0', '#ffd2e6', '#fff0f6'] } },
    ],
    // The lily pond sunk into the meadow in the east corner between two low stone lips.
    terrain: [[0, 640], [2280, 640], [2280, 632], [2312, 632], [2340, 664], [2440, 664], [2468, 632], [2500, 632], [2500, 640], [2600, 640]],
    water: [{ x1: 2312, x2: 2468, y: 650, kind: 'pond' }],
    // Every ledge grows out of something, painted by the meadow from these (`bare`, its look by `art`): the cherries'
    // boughs, the giant flower's leaves (each grows from the flower's stem), the lookout on the east cherry's trunk, the
    // jetty. Move one in the studio and its painting moves with it (render/petalmeadow/layout.js reads them).
    platforms: [
      // the west cherry's boughs
      { x: 150, y: 400, w: 210, bare: true, art: 'bough' }, { x: 400, y: 360, w: 210, bare: true, art: 'bough' },
      // the giant flower's leaves: low west, big east (the hive hangs under it), high west, high east
      { x: 950, y: 560, w: 320, bare: true, art: 'leaf' }, { x: 1330, y: 480, w: 360, bare: true, art: 'leaf' },
      { x: 970, y: 400, w: 300, bare: true, art: 'leaf' }, { x: 1340, y: 350, w: 300, bare: true, art: 'leaf' },
      // the east cherry's boughs and its lookout
      { x: 1820, y: 400, w: 210, bare: true, art: 'bough' }, { x: 2070, y: 360, w: 210, bare: true, art: 'bough' },
      { x: 1950, y: 168, w: 190, bare: true, art: 'lookout' },
      // the jetty out over the lily pond (the snails never cross the pond's stone lips, so you fish in peace)
      { x: 2312, y: 632, w: 64, style: 'planks', walkOn: true, bare: true, art: 'jetty' },
    ],
    // The meadow's painted scenery (render/petalmeadow/), each a thing the studio's Layout tool picks, drags and tunes:
    // the cherries (their size `s`, where the crown sits `foot`), the giant flower (where its stem ends `top`, its
    // sleeping head), the stake propping it up, the hive under the big leaf, the bush the shy Mochi hides behind, and
    // the floor's own marks (petal drifts, clover patches, flat stones, the worn path).
    scenery: [
      { kind: 'cherry', x: 380, s: 2.2, foot: 410, seed: 21 },
      { kind: 'cherry', x: 2050, s: 2.1, foot: 378, seed: 33 },
      { kind: 'flower', x: 1300, top: [1408, 132], head: { x: 1452, y: 160, tilt: 0.62 } },
      { kind: 'stake', x: 1276, top: 218 },
      { kind: 'hive', x: 1560, top: 486, bottom: 566 },
      { kind: 'bush', x: 2250 },
      ...[[130, 'drift'], [480, 'clover'], [470, 'stone'], [620, 'drift'], [760, 'path'], [900, 'drift'], [1060, 'clover'], [1160, 'path'], [1390, 'drift'], [1500, 'stone'], [1620, 'drift'], [1840, 'clover'], [1960, 'drift'], [2110, 'stone'], [2210, 'drift'], [2540, 'clover']].map(([x, kind]) => ({ kind, x })),
    ],
    // The Queen Bee bursts out of the hive under the big east leaf, onto the field below.
    nest: { mob: 'queenbee', x: 1560, y: 640, kills: 150, name: 'The giant hive', wake: 'Her Majesty is NOT amused. Everyone under the giant flower!', stirs: ['The giant hive is buzzing...', 'The giant hive is shaking! Something big is waking up.'] },
    habitats: { snailbun: { naps: true, home: { x: 1180, y: 640 } }, bumble: { play: true }, puffle: { naps: true, play: true }, petalsprite: { naps: true } },
    spirit: { x: 1700, y: 240 },
    // (the three on the field are flower lamps, painted as tall tulips: `art`; the hive's glow and the lookout's light have none)
    lamps: [{ x: 124, y: 590, art: 'tulip' }, { x: 860, y: 590, art: 'tulip' }, { x: 1730, y: 590, art: 'tulip' }, { x: 1560, y: 540, c: '#ffd970' }, { x: 2045, y: 120 }],
    // Two bounce blossoms: one in the fields, one growing on the flower's low leaf that throws you up to the high one.
    springs: [{ x: 780, y: 640, up: 170, kind: 'blossom' }, { x: 1110, y: 560, up: 170, kind: 'blossom' }],
    ropes: [
      // vines down from the west cherry's boughs
      { x: 230, top: 400, bottom: 640 }, { x: 540, top: 360, bottom: 640 },
      // up the giant flower: a twig ladder to its low leaf, vines between the leaves
      { x: 1000, top: 560, bottom: 640, ladder: true }, { x: 1020, top: 400, bottom: 560 },
      { x: 1660, top: 480, bottom: 640 }, { x: 1600, top: 350, bottom: 480 },
      // the east cherry: vines from its boughs, the long ladder up through its crown to the lookout
      { x: 1900, top: 400, bottom: 640 }, { x: 2200, top: 360, bottom: 640 },
      { x: 1990, top: 168, bottom: 400, ladder: true },
    ],
    portals: [
      // (each painted by the meadow, `art`: its gate, the opening [x0, y0, x1] the view of where it leads shows through,
      // that view, the light spilling out)
      { id: 'west', x: 40, y: 640, to: 'sprout', toPortal: 'east', way: true, signed: true, wipe: ['#bfe0ff', '#fff1df'], art: { kind: 'stile', open: [-24, -70, 24], peek: 'sprout', light: '#ffe0b0' } },
      { id: 'east', x: 2560, y: 640, to: 'meadow2', toPortal: 'west', way: true, signed: true, wipe: ['#5ec8ff', '#e8fff2'], art: { kind: 'hedge', open: [-26, -76, 26], arch: 22, peek: 'clover', light: '#d6f2c4' } },
      { id: 'north', x: 2045, y: 168, to: 'canyon', toPortal: 'south', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'chimes', open: [-19, -66, 19], peek: 'canyon', light: '#ffd4b0' } },
    ],
    npcs: [],
    deco: [],
    spawns: [
      // Petal Fields: Bud Snails grazing the flowers.
      ...[620, 760, 880, 1180, 1300, 1440, 1720, 2160, 2440].map((x) => ({ mob: 'snailbun', x, y: 640 })),
      // Beehive Banks: Puffbees round the hive, on the flower's low leaves.
      ...[990, 1060, 1240].map((x) => ({ mob: 'bumble', x, y: 560 })),
      ...[1500, 1570, 1630].map((x) => ({ mob: 'bumble', x, y: 480 })),
      // Blossom Boughs: the Blossom Kits' playground in the cherries and up the flower.
      ...[300, 340].map((x) => ({ mob: 'puffle', x, y: 400 })),
      ...[560].map((x) => ({ mob: 'puffle', x, y: 360 })),
      ...[1860, 1900].map((x) => ({ mob: 'puffle', x, y: 400 })),
      ...[2090].map((x) => ({ mob: 'puffle', x, y: 360 })),
      ...[1090].map((x) => ({ mob: 'puffle', x, y: 400 })),
      // Dandelion Puffs drifting by the sleeping head (clear of the lookout's way out).
      ...[1420, 1500, 1580].map((x) => ({ mob: 'petalsprite', x, y: 350 })),
      ...[1120, 1220].map((x) => ({ mob: 'petalsprite', x, y: 400 })),
      ...[440].map((x) => ({ mob: 'petalsprite', x, y: 360 })),
      ...[2120].map((x) => ({ mob: 'petalsprite', x, y: 360 })),
    ],
  },


  // Clover Hills (remade from scratch 2026-12-02, docs/remakes/clover-hills.md, the player's pick "A, Barn Hill"):
  // painted like Petal Meadow (render/cloverhills/, `painted: 'cloverhills'`), 2600 wide. The farm that overslept:
  // the rooster slept in on the weathervane, so the whole farm naps at noon. West to east on the Farm Fields: the farm
  // gate from Petal Meadow, the dozing scarecrow, the strawberry patch, the pen with a sleeping cow and the hens asleep
  // in a heap; the first trapdoor down; the hill climbing in three terraces to the big red barn (Old MacGoblin's) with
  // its hayloft door and the rooster on the vane; the beehives and a moonbell on the hill; the second trapdoor, the old
  // oak and its woodpile, the haystack and its flax, the signpost arch to the harbour. Under it all, the Root Cellar:
  // lanterns on chains, root shelves, the rock in its wall, the spring at its west end. Zones by height.
  meadow2: {
    id: 'meadow2', name: 'Clover Hills', theme: 'meadow', town: 'harbor', world: { x: 162, y: 196 },
    width: 2600, height: 1076, groundY: 1000,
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
  },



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
  harbor: {
    id: 'harbor', plaza: 1200, name: 'Pastel Harbor', theme: 'harbor', isTown: true, town: 'harbor', job: 'thief', world: { x: 222, y: 206 }, amb: 'harbortown',
    // The town stove (data/cooking.js), the craft bench (data/crafting.js) in its workshop, the capsule machine.
    stove: 1430,
    bench: 1570,
    workshed: true,
    gacha: 1910,
    width: 3600, height: 560, groundY: 480,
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
  },


  // Mossy Woods (remade from scratch 2026-12-02, docs/remakes/mossy-woods.md, the player's pick "B, Sad Is Catching"):
  // painted (render/woods/, `painted: 'woods'`), 2800 wide. The woods nearest the Whispering Glade have caught its
  // sadness (Chapter 5: "sad is catching"). West to east on the forest floor: the root arch from Pastel Harbor; the
  // west mossy giant tree (its branches step up round the trunk, a ladder up it, the root arch to Manor Hill on its
  // canopy); the poetry sign ("SAD POETRY READINGS NIGHTLY"); the weeping willow in the middle, sobbing theatrically,
  // its hanging strands the climbs, its tears running into a pond (a quiet fishing bank); a line of hankies drying; the
  // east mossy giant tree (the root arch to the Glade on its canopy, the gecko's twig past it); the root arch to
  // Moonleaf Grove. Rope bridges join the three crowns. Zones by height.
  woods: {
    id: 'woods', name: 'Mossy Woods', theme: 'forest', town: 'harbor', world: { x: 254, y: 166 }, perSpawn: 2,
    width: 2800, height: 1040, groundY: 1000,
    look: { painted: 'woods', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], sky: ['#bfe8d0', '#e4f6dc', '#f4fbe8'], far: '#b4dcc0', mid: '#94cca4', midTrim: '#6cbc72', light: 'noon', propKeep: 0.8 },
    zones: [
      { name: 'Forest Floor', from: Infinity, color: '#4f9e55' },
      { name: 'Branchways', from: 900, color: '#8a6656' },
      { name: 'Canopy', from: 580, color: '#3f9a7a' },
    ],
    // The tear pond sunk into the floor east of the willow: shallow, its banks soft, you wade through it.
    terrain: [[0, 1000], [1660, 1000], [1712, 1026], [1888, 1026], [1940, 1000], [2800, 1000]],
    water: [{ x1: 1690, x2: 1910, y: 1010, kind: 'pond' }],
    // Every ledge painted as what it is (render/woods/layout.js): the giant trees' branches (each grows from its
    // trunk, crossing it so the trunk's ladder stops at every one) and canopy decks, the willow's top limb and side
    // limbs, the rope bridges joining the crowns, the gecko's twig.
    platforms: [
      { x: 540, y: 880, w: 280, bare: true, art: 'branch' }, { x: 300, y: 760, w: 280, bare: true, art: 'branch' }, { x: 540, y: 640, w: 280, bare: true, art: 'branch' },
      { x: 250, y: 520, w: 420, bare: true, art: 'canopy' },
      { x: 1180, y: 520, w: 440, bare: true, art: 'willowtop' },
      { x: 1130, y: 760, w: 220, bare: true, art: 'limb' }, { x: 1450, y: 760, w: 220, bare: true, art: 'limb' },
      { x: 670, y: 520, w: 510, bare: true, art: 'bridge' }, { x: 1620, y: 520, w: 510, bare: true, art: 'bridge' },
      { x: 1960, y: 880, w: 300, bare: true, art: 'branch' }, { x: 2220, y: 760, w: 280, bare: true, art: 'branch' }, { x: 1960, y: 640, w: 300, bare: true, art: 'branch' },
      { x: 2130, y: 520, w: 420, bare: true, art: 'canopy' },
      // the gecko's twig, half hidden past the east crown (the map's secret: a mount, data/mounts.js)
      { x: 2562, y: 508, w: 56, bare: true, art: 'twig' },
      // a little plank fishing dock off the tear pond's east bank (level with it; a quiet nook no monster walks)
      { x: 1830, y: 1000, w: 104, bare: true, walkOn: true, art: 'dock' },
    ],
    // The ladders up the giant trees' trunks (a stretch between each branch and the next), and the willow's hanging
    // strands (from its top limb to its side limbs, and from those to the floor).
    ropes: [
      ...[[880, 1000], [760, 880], [640, 760], [520, 640]].map(([top, bottom]) => ({ x: 560, top, bottom, ladder: true })),
      ...[[880, 1000], [760, 880], [640, 760], [520, 640]].map(([top, bottom]) => ({ x: 2240, top, bottom, ladder: true })),
      { x: 1240, top: 520, bottom: 760 }, { x: 1560, top: 520, bottom: 760 }, { x: 1160, top: 760, bottom: 1000 }, { x: 1640, top: 760, bottom: 1000 },
    ],
    // The woods' painted scenery (render/woods/), each a thing the studio's Layout tool picks and drags.
    scenery: [
      { kind: 'oak', x: 560, s: 1, seed: 3 },
      { kind: 'willow', x: 1400, top: 470 },
      { kind: 'oak', x: 2240, s: 1, seed: 8 },
      { kind: 'poetrysign', x: 960 },
      { kind: 'hankyline', x0: 1672, y0: 768, x1: 1960, y1: 888 },
      ...[[140, 'moss'], [420, 'leaves'], [700, 'toadstool'], [880, 'stones'], [1300, 'leaves'], [1560, 'puddle'], [2000, 'moss'], [2160, 'toadstool'], [2420, 'leaves'], [2640, 'stones']].map(([x, kind]) => ({ kind, x })),
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay(), worked out below with the other
    // maps): 22 points, today's monsters per screen kept on the wider map.
    spawnRule: {
      monsters: 22,
      zones: [
        { name: 'Forest Floor', mobs: ['mosstort', 'mossowlet'] },
        { name: 'Branchways', from: 900, mobs: ['mossowlet', 'mosstort'] },
        { name: 'Canopy', from: 580, mobs: ['redpanda', 'mossowlet'] },
      ],
    },
    spawns: [],
    // Its gathering spots, each on its painted place (layout.js sourcesOf).
    nodes: [
      { ...SPOT.ore(2), x: 260, y: 1000 }, { ...SPOT.wood(2), x: 1060, y: 1000 }, { ...SPOT.herb(2, 'chanterelle'), x: 2060, y: 1000 },
      { ...SPOT.fiber(2), x: 400, y: 760 }, { ...SPOT.honey(2), x: 1200, y: 760 }, { ...SPOT.wood(2), x: 2060, y: 880 },
      { ...SPOT.night(2), x: 2300, y: 520 },
    ],
    // A bouncy mushroom on the floor springs you up onto the west tree's first branch.
    springs: [{ x: 760, y: 1000, up: 170, kind: 'shroom' }],
    // Each door a root arch, painted by the woods (`art`: its opening, the view through it, its light). The canopy
    // doors stand on their canopy decks with room either side, clear of the trunks' ladders.
    portals: [
      { id: 'west', x: 40, y: 1000, to: 'harbor', toPortal: 'east', way: true, signed: true, wipe: ['#ffe4c8', '#fff4ea'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'harbor', light: '#ffe0c0' } },
      { id: 'east', x: 2760, y: 1000, to: 'grove', toPortal: 'west', way: true, signed: true, wipe: ['#c8b8e8', '#f0e8ff'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'grove', light: '#e0d0ff' } },
      { id: 'manor', x: 330, y: 520, to: 'manor_gate', toPortal: 'south', label: 'Moonlit Manor', way: true, signed: true, wipe: ['#a898d8', '#e8e0f8'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'manor', light: '#d8c8ff' } },
      { id: 'glade', x: 2470, y: 520, to: 'glade', toPortal: 'west', label: 'Whispering Glade', way: true, signed: true, wipe: ['#bfe0ff', '#eef8ff'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'glade', light: '#cfe8ff' } },
    ],
    npcs: [],
    deco: [],
    // Firefly jars hung under the canopy decks.
    lamps: [{ x: 420, y: 552, art: 'jar' }, { x: 1320, y: 552, art: 'jar' }, { x: 2380, y: 552, art: 'jar' }],
    spirit: { x: 1400, y: 430 },
    finds: [{ x: 2590, y: 508, mount: 'gecko', say: 'It scurried up your arm and settled on your shoulder.' }],
    habitats: { mossowlet: { naps: true }, mosstort: { play: true, naps: true, home: { x: 1060, y: 1000 } }, redpanda: { naps: true } },
  },



  // Twilight Ruins (its makeover, 2026-11-20): a smaller sunken temple at dusk, built round three
  // landmarks (render/ruinsart.js) the way Mossy Woods is built round its giant trees, zones by
  // height. In the west the bell tower: you arrive from Moonleaf Grove on its belfry floor, and its
  // balconies step down round it, a ladder up the inside. In the middle the Moon Maiden, a giant
  // statue asleep on her plinth in the crypt: her level forearm and her crescent crown are ledges,
  // a vine climbs her robe, and the column of wisp-light rises beside the lantern she holds up. In
  // the east the portico, its floors fallen in, the way to the Fox Shrine Path off its far pillar.
  // Broken roof spans join the three tops into the Temple Roof (a gust vent on the first); a slab
  // drifts across the Collapsed Halls; the Sunken Crypt's floor runs under it all, with tombs, to
  // the way on to the Tanuki Tea Terraces.
  ruins: {
    id: 'ruins', name: 'Twilight Ruins', theme: 'ruins', town: 'grove', world: { x: 322, y: 90 },
    look: { painted: 'ruins', noFace: true, light: 'dusk', sky: ['#5e4e9e', '#a888cc', '#f2c6d6'], far: '#9a88c8', mid: '#7a6aa8', midTrim: '#9a8ac0', islands: 'temple', material: 'crypt', ropes: 'vine', props: [], ledgeKeep: 1, critters: [], drift: 'sparkle' },
    ...lay({
      width: 1800, ground: 1040, by: 'y', quiet: [[40, 300, 160], [1750, 580, 150], [1760, 1040, 160]],
      zones: [
        // (The crypt is the open floor of the pit now: the dusk sky, only deeper.)
        { name: 'Sunken Crypt', color: '#5d5285', mobs: ['boneknight', 'wisp'],
          look: { sky: ['#3e3478', '#6e5ca6', '#b494cc'], far: '#7a6aac', mid: '#5e4e90' } },
        { name: 'Collapsed Halls', color: '#4f95e0', from: 860, mobs: ['wisp', 'gloombat'] },
        { name: 'Temple Roof', color: '#c84f8a', from: 460, mobs: ['gloombat'] },
      ],
      ledges: [
        // The bell tower (x 300): the belfry floor where you arrive, its balconies stepping down
        // round it, each growing out of the stone (`root`), the ladder up the inside.
        { x: 0, y: 300, w: 420, noRope: true },
        { x: 282, y: 440, w: 240, root: 'left', noRope: true }, { x: 78, y: 560, w: 240, root: 'right', noRope: true }, { x: 282, y: 680, w: 240, root: 'left', noRope: true },
        { x: 78, y: 800, w: 240, root: 'right', noRope: true }, { x: 282, y: 920, w: 240, root: 'left', noRope: true },
        // The Temple Roof: broken spans joining the belfry, the Maiden's crown and the portico.
        { x: 460, y: 330, w: 360, noRope: true }, { x: 984, y: 350, w: 256, noRope: true }, { x: 1650, y: 330, w: 150, root: 'left', noRope: true },
        // The Moon Maiden (x 900): her crown, her forearm, her plinth (drawn with her).
        { x: 856, y: 340, w: 88, bare: true, noProps: true, noRope: true }, { x: 798, y: 640, w: 156, bare: true, noProps: true, noRope: true }, { x: 768, y: 960, w: 264, bare: true, noProps: true, noRope: true },
        // A fallen pillar's stub beside her lantern-light, and the hall floor on to the portico.
        { x: 958, y: 668, w: 82, noRope: true }, { x: 1086, y: 712, w: 206, noRope: true },
        // The portico (x 1450): its entablature (drawn with it), its fallen floors, the top one running
        // on out past its far pillar to the way to the Fox Shrine Path.
        { x: 1262, y: 360, w: 376, bare: true, noProps: true, noRope: true },
        { x: 1300, y: 880, w: 190, root: 'left', noRope: true }, { x: 1420, y: 740, w: 180, root: 'right', noRope: true }, { x: 1300, y: 580, w: 500, root: 'left', noRope: true },
        // The slab of stone drifting across the halls, between the tower and the Maiden.
        { x: 500, y: 520, w: 110, drift: { dx: 140, period: 9 } },
      ],
      ropes: [
        // The ladder up inside the tower.
        ...[[920, 1040], [800, 920], [680, 800], [560, 680], [440, 560], [300, 440]].map(([top, bottom]) => ({ x: 300, top, bottom, ladder: true })),
        // A vine up the Maiden's robe to her forearm.
        { x: 814, top: 640, bottom: 960 },
        // Vines hanging inside the portico.
        { x: 1360, top: 880, bottom: 1040 }, { x: 1452, top: 740, bottom: 880 }, { x: 1470, top: 580, bottom: 740 }, { x: 1330, top: 360, bottom: 580 },
        // A vine down from the Fox Shrine ledge to the crypt floor.
        { x: 1700, top: 580, bottom: 1040 },
      ],
    }),
    // Its monsters, placed by hand, few and spread out, none near the ways in or out.
    spawns: [
      // The Temple Roof. (Two more Gargoyle Kids since the 2026-11-21 playthrough: three quests want 15 each.)
      { mob: 'gloombat', x: 660, y: 330 }, { mob: 'gloombat', x: 1100, y: 350 }, { mob: 'gloombat', x: 1580, y: 360 },
      { mob: 'gloombat', x: 880, y: 340 }, { mob: 'gloombat', x: 1340, y: 360 },
      // The Collapsed Halls.
      { mob: 'wisp', x: 420, y: 680 }, { mob: 'wisp', x: 1270, y: 712 }, { mob: 'gloombat', x: 1400, y: 580 }, { mob: 'wisp', x: 1520, y: 740 },
      // The Sunken Crypt.
      { mob: 'boneknight', x: 560, y: 1040 }, { mob: 'boneknight', x: 1180, y: 1040 }, { mob: 'boneknight', x: 1580, y: 1040 }, { mob: 'wisp', x: 400, y: 920 },
      { mob: 'boneknight', x: 160, y: 1040 }, { mob: 'boneknight', x: 900, y: 960 }, { mob: 'wisp', x: 200, y: 800 }, { mob: 'wisp', x: 880, y: 640 }, { mob: 'gloombat', x: 420, y: 440 },
    ],
    // Its gathering spots, placed by hand, clear of the ladders and the ways.
    nodes: [
      { ...SPOT.ore(2), x: 470, y: 1040 }, { ...SPOT.ore(2, { gem: 0.14 }), x: 1330, y: 1040 },
      { ...SPOT.herb(2, 'temple_mint'), x: 160, y: 560 }, { ...SPOT.herb(2, 'temple_mint'), x: 480, y: 330 },
      { ...SPOT.wood(2), x: 150, y: 800 }, { ...SPOT.fiber(2), x: 1132, y: 712 }, { ...SPOT.night(2), x: 1420, y: 360 },
    ],
    // A moving part per zone: the gust vent on the roof span and the bell swinging in the belfry,
    // the drifting slab in the halls, and the column of wisp-light rising from the crypt beside the
    // Maiden's lantern, all the way up to the roof (Up to ride it).
    updrafts: [{ x: 1074, w: 46, top: 330, bottom: 1040, kind: 'wisplight' }],
    springs: [{ x: 700, y: 330, up: 150, kind: 'gust' }],
    portals: [
      { id: 'west', x: 40, y: 300, to: 'grove', toPortal: 'east' },
      { id: 'east', x: 1760, y: 1040, to: 'tea', toPortal: 'west', label: 'Tanuki Tea Terraces' },
    ],
    npcs: [],
    // The three landmarks, standing on the crypt floor behind their ledges, and two tombs.
    deco: [['ruintower', 300, 0], ['moonmaiden', 900, 0], ['ruinportico', 1450, 0], ['ruintomb', 590], ['ruintomb', 1230, 1]],
    lamps: [{ x: 300, y: 500, c: '#ffe2a0' }, { x: 300, y: 740, c: '#ffe2a0' }, { x: 1024, y: 432, c: '#fff0c0' }, { x: 1450, y: 480, c: '#ffd6a8' }, { x: 590, y: 1020 }, { x: 1230, y: 1020 }],
    spirit: { x: 1100, y: 250 },
    habitats: { boneknight: { naps: true, home: { x: 1180, y: 1040 } }, wisp: { play: true }, gloombat: { play: true, naps: true } },
  },



  // Crystal Cave (its makeover, 2026-11-20): a smaller cavern built round its landmarks
  // (render/cavecrystal.js), zones side by side. The Glowcap Terraces in the west: giant glowing
  // mushrooms on the shelf where you come in from the Tea Terraces, their caps the high ledges (a
  // bouncy glowcap springs you up onto the first), a small one down on the shore by the door to the
  // Dark Throne. The Underground Lake in the middle, and sat in it a giant geode cracked open: its
  // rim, a crystal shelf inside it and its lower lip (where you fish) are ledges, stepping stones
  // lead out to it, and a crystal shard drifts between the small glowcap and its rim. The Shade
  // Spires in the east: two great crystal columns on the east shelf, shelves growing out of them,
  // crystal dust rising between (Up to ride it), the way up to the Sky Garden on the taller one's
  // top, the tunnel to Serpent Springs off its high shelf, and the Crystal Throne's door on the east shore.
  cave: {
    id: 'cave', name: 'Crystal Cave', theme: 'cave', town: 'grove', world: { x: 336, y: 148 },
    look: { ceiling: true, painted: 'crystalcave', islands: 'geode', sky: ['#1a1432', '#2a224c', '#40346c'], far: '#3e3268', mid: '#2e2650', props: [], ledgeKeep: 1, critters: [] },
    ...lay({
      width: 2000, ground: 960, by: 'x',
      terrain: [[0, 640], [470, 640], [470, 800], [780, 800], [780, 960], [1220, 960], [1220, 800], [1500, 800], [1500, 640], [2000, 640]],
      quiet: [[40, 640, 160], [560, 800, 140], [1380, 800, 140], [1960, 400, 120], [1860, 302, 120], [1640, 362, 100]],
      zones: [
        { name: 'Glowcap Terraces', color: '#4fb0d8', from: 0, mobs: ['crystalslime', 'rockgolem'] },
        { name: 'Underground Lake', color: '#8a7ab0', from: 760, mobs: ['rockgolem', 'crystalslime'] },
        // (2026-11-27: the Steam Capybara keeps to Serpent Springs, its own warm water; the spires, once named
        // for the Wraith it replaced, are the Amethyst Spires)
        { name: 'Amethyst Spires', color: '#5d5285', from: 1480, mobs: ['rockgolem', 'crystalslime'] },
      ],
      ledges: [
        // The glowcaps' caps (drawn with them): the big teal one, the tall pink one, the small one.
        { x: 70, y: 426, w: 168, bare: true, noProps: true, noRope: true }, { x: 272, y: 346, w: 136, bare: true, noProps: true, noRope: true },
        { x: 577, y: 666, w: 114, bare: true, noProps: true, noRope: true },
        // The geode (drawn with it): its rim, the crystal shelf inside, its lower lip.
        { x: 930, y: 640, w: 140, bare: true, noProps: true, noRope: true }, { x: 924, y: 800, w: 152, bare: true, noProps: true, noRope: true },
        { x: 900, y: 898, w: 200, bare: true, noProps: true, noRope: true },
        // Stepping stones out to it from either shore.
        { x: 818, y: 880, w: 72, noRope: true }, { x: 1110, y: 880, w: 72, noRope: true },
        // The crystal columns' sheared tops (drawn with them), and the shelves growing out of them.
        { x: 1600, y: 362, w: 80, bare: true, noProps: true, noRope: true }, { x: 1820, y: 302, w: 80, bare: true, noProps: true, noRope: true },
        { x: 1652, y: 560, w: 120, root: 'left', noRope: true }, { x: 1540, y: 480, w: 88, root: 'right', noRope: true },
        { x: 1772, y: 500, w: 78, root: 'right', noRope: true }, { x: 1872, y: 400, w: 118, root: 'left', noRope: true },
        // A long crystal walkway across the top of the cavern, from the tall pink glowcap to the first
        // crystal column, and crystal shelves across under it above the geode, stepping up off the
        // drifting shard.
        { x: 420, y: 420, w: 480, noRope: true }, { x: 1080, y: 420, w: 456, noRope: true },
        { x: 720, y: 570, w: 180, noRope: true }, { x: 900, y: 490, w: 180, noRope: true }, { x: 1080, y: 570, w: 220, noRope: true },
        // The crystal shard drifting from the small glowcap to the geode's rim.
        { x: 660, y: 650, w: 80, drift: { dx: 190, period: 10 } },
      ],
      ropes: [
        // Down each step of the cave floor, beside the drop.
        { x: 480, top: 640, bottom: 800 }, { x: 790, top: 800, bottom: 960 }, { x: 1210, top: 800, bottom: 960 }, { x: 1490, top: 640, bottom: 800 },
        // Down the big and the small glowcaps' stems; inside the geode.
        { x: 100, top: 426, bottom: 640 }, { x: 596, top: 666, bottom: 800 }, { x: 960, top: 800, bottom: 898 }, { x: 1040, top: 640, bottom: 800 },
        // Down the crystal columns.
        { x: 1612, top: 362, bottom: 480 }, { x: 1835, top: 302, bottom: 500 },
        // From the high shelf down to the geode's rim, and from the east shelf down to the east shore.
        { x: 1000, top: 490, bottom: 640 }, { x: 1270, top: 570, bottom: 800 },
      ],
    }),
    // Its monsters, placed by hand, few and spread out, well away from the five ways in (the
    // arrival rule): up on the glowcaps' caps, on the geode's rim, and up the crystal columns.
    spawns: [
      { mob: 'crystalslime', x: 150, y: 426 }, { mob: 'rockgolem', x: 340, y: 346 }, { mob: 'crystalslime', x: 634, y: 666 },
      { mob: 'rockgolem', x: 560, y: 420 }, { mob: 'crystalslime', x: 760, y: 420 }, { mob: 'rockgolem', x: 1200, y: 420 }, { mob: 'rockgolem', x: 1420, y: 420 },
      { mob: 'crystalslime', x: 1000, y: 640 }, { mob: 'rockgolem', x: 800, y: 570 }, { mob: 'crystalslime', x: 960, y: 490 }, { mob: 'rockgolem', x: 1170, y: 570 },
      { mob: 'rockgolem', x: 1585, y: 480 }, { mob: 'crystalslime', x: 1810, y: 500 }, { mob: 'rockgolem', x: 1600, y: 640 }, { mob: 'crystalslime', x: 1880, y: 640 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes and ways.
    nodes: [
      { ...SPOT.ore(3), x: 420, y: 640 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 260, y: 640 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 720, y: 800 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 1000, y: 800 },
      { ...SPOT.herb(3, 'duskcap', { night: true }), x: 915, y: 898 }, { ...SPOT.ore(3, { gem: 0.18 }), x: 1712, y: 560 }, { ...SPOT.ore(3), x: 1560, y: 480 },
    ],
    // A moving part per zone: the bouncy glowcap on the terraces, the drifting shard over the lake,
    // the crystal dust rising between the columns.
    springs: [{ x: 120, y: 640, up: 230, kind: 'shroom' }],
    updrafts: [{ x: 1760, w: 44, top: 300, bottom: 640, kind: 'wisplight' }],
    portals: [
      { id: 'west', x: 40, y: 640, to: 'tea', toPortal: 'east', label: 'Tanuki Tea Terraces' },
      { id: 'east', x: 1860, y: 302, to: 'sky', toPortal: 'west' },
      { id: 'boss', x: 1380, y: 800, to: 'bossroom', toPortal: 'west', label: 'Throne' },
    ],
    npcs: [],
    // The underground lake fills the cave's floor between the shores, lit from below (render/water.js).
    water: [{ x1: 780, x2: 1220, y: 924, kind: 'cave' }],
    // The landmarks, standing on the floors behind their ledges.
    deco: [['glowcap', 160, 0], ['glowcap', 330, 1], ['glowcap', 640, 2], ['geode', 1000, 0], ['crystalcolumn', 1640, 0], ['crystalcolumn', 1860, 1]],
    lamps: [{ x: 154, y: 440, c: '#9ff0ff' }, { x: 340, y: 360, c: '#ffd0e6' }, { x: 634, y: 680, c: '#9ff0ff' }, { x: 1000, y: 780, c: '#e8c8ff' }, { x: 1640, y: 500, c: '#9ff0ff' }, { x: 1860, y: 440, c: '#9ff0ff' }],
    spirit: { x: 1000, y: 560 },
    habitats: { crystalslime: { naps: true, home: { x: 1000, y: 800 } }, rockgolem: { naps: true }, shade: { play: true } },
  },



  // Sky Garden (its makeover, 2026-11-20): a smaller sky built round its landmarks
  // (render/skyart.js), zones side by side over the cloud sea. The Cloud Meadows in the west: a big
  // floating garden island pouring a waterfall into the clouds, a small one above it, a blossom on
  // the cloud sea bouncing you up, the Snowpuff Hares turning their ears into the wind. A rainbow arches from the meadows
  // over to the Windsock Roost, little clouds riding it for steps. The Windsock Roost in the middle: a round
  // birdhouse on a tall pillar of cloud, its perches stepping up round the pillar to the balcony,
  // the skyward wind rising beside it (Up to ride it). The Starlit Terrace in the east: floating
  // terrace islands stepping up to the gazebo and the way to Starfall Heights, a cloud drifting to
  // the top one; down on the cloud sea, a gap to fish and the ways to Theatre Row and Frozen Peak.
  sky: {
    id: 'sky', name: 'Sky Garden', theme: 'sky', town: 'grove', world: { x: 348, y: 36 }, perSpawn: 3,
    ...lay({
      width: 2200, ground: 1040, by: 'x', quiet: [[40, 1040, 160], [2040, 1040, 120], [2140, 1040, 120], [2080, 330, 160], [1800, 1040, 200]],
      // In the quiet east corner the cloud parts on the open sky below: a gap to fish.
      terrain: [[0, 1040], [1700, 1040], [1728, 1078], [1820, 1078], [1848, 1040], [2200, 1040]],
      zones: [
        { name: 'Cloud Meadows', color: '#ff9ec7', from: 0, mobs: ['cloudsheep'] },
        { name: 'Windsock Roost', color: '#4f95e0', from: 880, mobs: ['windbird'], look: { sky: ['#8fc8ff', '#c8e4ff', '#fff6ee'] } },
        { name: 'Starlit Terrace', color: '#e0b84a', from: 1560, mobs: ['starspirit'], look: { sky: ['#6a6ad0', '#a8a0e8', '#fff0d8'], stars: true } },
      ],
      ledges: [
        // The floating islands' tops (drawn with them): the big one, the small one above it.
        { x: 120, y: 860, w: 560, bare: true, noProps: true, noRope: true }, { x: 180, y: 700, w: 240, bare: true, noProps: true, noRope: true },
        // A long cloud bank over the meadows, off the rainbow's top.
        { x: 380, y: 570, w: 520, noRope: true },
        // Little clouds riding the rainbow, up over its top and down to the roost.
        { x: 660, y: 790, w: 70, noRope: true }, { x: 730, y: 715, w: 70, noRope: true }, { x: 830, y: 650, w: 70, noRope: true }, { x: 910, y: 630, w: 70, noRope: true },
        { x: 1010, y: 660, w: 70, noRope: true }, { x: 1110, y: 720, w: 70, noRope: true }, { x: 1200, y: 790, w: 70, noRope: true },
        // The roost's perches stepping up round its pillar, and its balcony (drawn with it).
        { x: 1400, y: 960, w: 160, style: 'planks', root: 'left', noRope: true }, { x: 1240, y: 880, w: 160, style: 'planks', root: 'right', noRope: true },
        { x: 1400, y: 800, w: 160, style: 'planks', root: 'left', noRope: true }, { x: 1240, y: 720, w: 160, style: 'planks', root: 'right', noRope: true },
        { x: 1400, y: 640, w: 160, style: 'planks', root: 'left', noRope: true },
        { x: 1328, y: 456, w: 144, bare: true, noProps: true, noRope: true },
        // The Starlit Terrace's islands (drawn with them), stepping up to the gazebo's.
        { x: 1600, y: 760, w: 320, bare: true, noProps: true, noRope: true }, { x: 1800, y: 600, w: 320, bare: true, noProps: true, noRope: true },
        { x: 1560, y: 440, w: 320, bare: true, noProps: true, noRope: true }, { x: 1870, y: 330, w: 240, bare: true, noProps: true, noRope: true },
        // The cloud drifting from the third terrace up to the gazebo's.
        { x: 1800, y: 390, w: 90, drift: { dx: 140, period: 9 } },
        // A little cloud dock out over the gap, for fishing: no monster drifts down to it.
        { x: 1772, y: 1040, w: 76, walkOn: true },
      ],
      ropes: [
        // Vines off the islands.
        { x: 140, top: 860, bottom: 1040 }, { x: 250, top: 700, bottom: 860 }, { x: 400, top: 570, bottom: 700 },
        // Up the roost's pillar from the top perch to the balcony.
        { x: 1430, top: 456, bottom: 640 },
        // Between the terraces, and down from the first to the cloud sea.
        { x: 1900, top: 760, bottom: 1040 }, { x: 1860, top: 600, bottom: 760 }, { x: 1840, top: 440, bottom: 600 },
      ],
    }),
    // Its monsters, placed by hand, well away from the ways in (the arrival rule), three a spot.
    spawns: [
      // The Cloud Meadows: on the islands and the cloud sea.
      { mob: 'cloudsheep', x: 220, y: 860 }, { mob: 'cloudsheep', x: 420, y: 860 }, { mob: 'cloudsheep', x: 620, y: 860 }, { mob: 'cloudsheep', x: 240, y: 700 },
      { mob: 'cloudsheep', x: 640, y: 1040 }, { mob: 'cloudsheep', x: 880, y: 1040 }, { mob: 'cloudsheep', x: 1120, y: 1040 }, { mob: 'cloudsheep', x: 1360, y: 1040 }, { mob: 'cloudsheep', x: 1580, y: 1040 },
      // The Windsock Roost (its albatrosses): on the cloud bank, round its perches and on its balcony.
      { mob: 'windbird', x: 560, y: 570 }, { mob: 'windbird', x: 780, y: 570 },
      { mob: 'windbird', x: 1480, y: 960 }, { mob: 'windbird', x: 1320, y: 880 }, { mob: 'windbird', x: 1480, y: 800 }, { mob: 'windbird', x: 1320, y: 720 }, { mob: 'windbird', x: 1480, y: 640 }, { mob: 'windbird', x: 1400, y: 456 },
      // The Starlit Terrace.
      { mob: 'starspirit', x: 1680, y: 760 }, { mob: 'starspirit', x: 1860, y: 760 }, { mob: 'starspirit', x: 1880, y: 600 }, { mob: 'starspirit', x: 2060, y: 600 }, { mob: 'starspirit', x: 1620, y: 440 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes and ways (several on the
    // rainbow's clouds).
    nodes: [
      { ...SPOT.fruit(4, 'cloudberry'), x: 380, y: 700 }, { ...SPOT.fiber(4), x: 765, y: 715 }, { ...SPOT.night(4), x: 945, y: 630 },
      { ...SPOT.fruit(4, 'cloudberry'), x: 1145, y: 720 }, { ...SPOT.wood(4), x: 760, y: 1040 }, { ...SPOT.herb(4, 'star_anise'), x: 1780, y: 440 },
    ],
    // A moving part per zone: the blossom bouncing you up onto the big island, the skyward wind by
    // the roost, the cloud drifting up to the gazebo.
    springs: [{ x: 560, y: 1040, up: 200, kind: 'blossom' }],
    updrafts: [{ x: 1610, w: 50, top: 440, bottom: 1040, kind: 'gust' }],
    water: [{ x1: 1700, x2: 1848, y: 1054, kind: 'cloud' }],
    portals: [
      { id: 'west', x: 40, y: 1040, to: 'cave', toPortal: 'east' },
      { id: 'peak', x: 2140, y: 1040, to: 'peak', toPortal: 'east', label: 'Frozen Peak' },
      { id: 'starfall', x: 2080, y: 330, to: 'starfall', toPortal: 'west', label: 'Starfall Heights' },
    ],
    npcs: [],
    // The landmarks: the islands, the rainbow, the roost, and the gazebo on the top terrace.
    deco: [['skyisland', 400, 0, 1030], ['skyisland', 300, 1, 810], ['rainbowarch', 940, 0, 940], ['roosttower', 1400, 0, 1040],
      ['skyisland', 1760, 2, 890], ['skyisland', 1960, 2, 730], ['skyisland', 1720, 2, 570], ['skyisland', 1990, 1, 440], ['skygazebo', 2010, 0, 330]],
    lamps: [{ x: 1400, y: 420 }, { x: 2010, y: 290 }, { x: 400, y: 840 }],
    spirit: { x: 1100, y: 560 },
    habitats: { cloudsheep: { naps: true, play: true }, windbird: { play: true }, starspirit: { naps: true } },
  },



  bossroom: {
    id: 'bossroom', name: 'Crystal Throne', theme: 'cave', town: 'grove', world: { x: 360, y: 186 },
    width: 1200, height: 420, groundY: 380,
    look: { sky: ['#1f1a4a', '#3a2f7a', '#5a47a6'], far: '#3f3480', mid: '#4f4296', material: 'throne', ceiling: true, light: 'throne', islands: 'stone', skyline: 'columns', aerial: 1.8 },
    platforms: [
      { x: 150, y: 290, w: 200 },
      { x: 850, y: 290, w: 200 },
    ],
    ropes: [{ x: 250, top: 290, bottom: 380, ladder: true }, { x: 950, top: 290, bottom: 380, ladder: true }],
    portals: [{ id: 'west', x: 60, y: 380, to: 'cave', toPortal: 'boss' }],
    npcs: [],
    deco: [['crystalspire', 420, 1], ['crystalspire', 760, 0], ['throne', 600]],
    spawns: [{ mob: 'crystalking', x: 560, y: 380, respawn: 300 }],
  },
};

// ---------- The warrior and mage homes, and the canyon road up to the warriors ----------

Object.assign(MAPS, {
  // Windy Canyon (remade 2026-11-18 for Chapter 3) is a tall canyon built out of its own rock
  // (data/climb.js lay(), zones by height; the art in render/canyon.js): a canyon wall at each end,
  // two rock spires and the Great Arch between them, and every ledge a sandstone shelf jutting out of
  // one of them, so nothing floats. At the bottom the Dry Riverbed, where the Rockhound Kids sun
  // themselves and the way into Rootwood Hollow opens at the east wall's foot; up the Cliff Shelves,
  // stepping round the spires (a ladder up each), where the Manticore Cubs start; and on the Windy
  // Top a walk across the whole canyon over the spires' caps, the arch and pennant-strung rope
  // bridges, to the windmill lookout and the road to Ember Crag. The wind howls up the canyon
  // beside the arch from the riverbed (Up to ride it) and a vent on the east spire's high shelf puffs
  // you up to its cap.
  canyon: {
    id: 'canyon', name: 'Windy Canyon', theme: 'crag', town: 'crag', world: { x: 138, y: 104 }, perSpawn: 3,
    look: { painted: 'canyon', light: 'canyon', faceAt: 0.32, sky: ['#ffa37e', '#ffd0a4', '#ffecd2'], far: '#e8b2a4', mid: '#dc946c', material: 'canyon', islands: 'shelf', drift: null, props: [], ledgeKeep: 1, critters: ['hawk'] },
    ...lay({
      width: 2200, ground: 1000, by: 'y',
      // (The riverbed sinks a little under the arch, where the water used to run.)
      terrain: [[0, 1000], [960, 1000], [990, 1012], [1210, 1012], [1240, 1000], [2200, 1000]],
      quiet: [[60, 1000, 160], [2100, 1000, 160], [2170, 520, 160]],
      zones: [
        { name: 'Dry Riverbed', color: '#c97a3a', mobs: ['pebblet'] },
        { name: 'Cliff Shelves', color: '#b05a4a', from: 900, mobs: ['pebblet', 'scorpip'], look: { sky: ['#ffc39a', '#ffe0b8', '#fff4e2'] } },
        { name: 'Windy Top', color: '#6a7ad0', from: 600, mobs: ['scorpip'], look: { sky: ['#8fc4ff', '#cfe6ff', '#fff2e0'] } },
      ],
      // (`root`: the end that grows out of the rock, tucked into it; 'cap' sits on top, free both ends.
      // Each spire's shelves cross its middle, so the ladder up it stops at every one.)
      ledges: [
        // The west wall's shelves and its top.
        { x: 150, y: 880, w: 290, root: 'left', noRope: true }, { x: 150, y: 680, w: 228, root: 'left', noRope: true }, { x: 0, y: 520, w: 262, root: 'left', noRope: true },
        // The west spire (x 600) and its cap.
        { x: 582, y: 880, w: 250, root: 'left', noRope: true }, { x: 368, y: 780, w: 250, root: 'right', noRope: true }, { x: 582, y: 660, w: 230, root: 'left', noRope: true },
        { x: 510, y: 520, w: 180, root: 'cap', noRope: true },
        // The Great Arch's top.
        { x: 876, y: 520, w: 448, root: 'cap', noRope: true },
        // The east spire (x 1650) and its cap.
        { x: 1418, y: 880, w: 250, root: 'right', noRope: true }, { x: 1632, y: 780, w: 250, root: 'left', noRope: true }, { x: 1438, y: 660, w: 230, root: 'right', noRope: true },
        { x: 1560, y: 520, w: 180, root: 'cap', noRope: true },
        // The east wall's shelves and its top, the windmill's lookout above.
        { x: 1760, y: 880, w: 290, root: 'right', noRope: true }, { x: 1822, y: 680, w: 228, root: 'right', noRope: true }, { x: 1938, y: 520, w: 262, root: 'right', noRope: true },
        { x: 1990, y: 400, w: 120, root: 'cap', thick: 44, noRope: true },
        // Rope bridges between them all along the windy top (nothing grows on the planks).
        { x: 262, y: 520, w: 248, style: 'bridge', noProps: true, noRope: true }, { x: 690, y: 520, w: 186, style: 'bridge', noProps: true, noRope: true },
        { x: 1324, y: 520, w: 236, style: 'bridge', noProps: true, noRope: true }, { x: 1740, y: 520, w: 198, style: 'bridge', noProps: true, noRope: true },
      ],
      // Ladders lashed up both walls' faces and up both spires, a stretch between each shelf and the next.
      ropes: [
        ...[[880, 1000], [680, 880], [520, 680]].map(([top, bottom]) => ({ x: 214, top, bottom, ladder: true })),
        ...[[880, 1000], [780, 880], [660, 780], [520, 660]].map(([top, bottom]) => ({ x: 600, top, bottom, ladder: true })),
        ...[[880, 1000], [780, 880], [660, 780], [520, 660]].map(([top, bottom]) => ({ x: 1650, top, bottom, ladder: true })),
        ...[[880, 1000], [680, 880], [520, 680]].map(([top, bottom]) => ({ x: 1986, top, bottom, ladder: true })),
        // (And up the rock the windmill stands on.)
        { x: 2016, top: 400, bottom: 520, ladder: true },
      ],
    }),
    // Its monsters, placed by hand (one each), spread out, none near the ways in or out.
    spawns: [
      // The Dry Riverbed.
      { mob: 'pebblet', x: 380, y: 1000 }, { mob: 'pebblet', x: 800, y: 1000 }, { mob: 'pebblet', x: 1300, y: 1000 }, { mob: 'pebblet', x: 1500, y: 1000 }, { mob: 'pebblet', x: 1800, y: 1000 },
      // The Cliff Shelves.
      { mob: 'pebblet', x: 350, y: 880 }, { mob: 'scorpip', x: 290, y: 680 }, { mob: 'scorpip', x: 730, y: 880 }, { mob: 'pebblet', x: 450, y: 780 }, { mob: 'scorpip', x: 720, y: 660 },
      { mob: 'pebblet', x: 1520, y: 880 }, { mob: 'scorpip', x: 1780, y: 780 }, { mob: 'pebblet', x: 1860, y: 880 }, { mob: 'scorpip', x: 1900, y: 680 },
      // The Windy Top.
      { mob: 'scorpip', x: 960, y: 520 }, { mob: 'scorpip', x: 1240, y: 520 }, { mob: 'scorpip', x: 1440, y: 520 }, { mob: 'scorpip', x: 390, y: 520 }, { mob: 'scorpip', x: 1810, y: 520 },
    ],
    // Its gathering spots, placed by hand on open, flat ground with room round them (clear of the
    // walls' and spires' feet, the ladders, the vent, the wind and the monsters, so nothing slides
    // them): copper on the open sand past the west wall, a gem seam in the dry riverbed under the
    // arch, the prickly pear before the east wall, gems on the east spire's high shelf, and at night
    // a glittering seam on top of the arch.
    nodes: [
      { ...SPOT.ore(1), x: 300, y: 1000 }, { ...SPOT.ore(1, { gem: 0.12 }), x: 1100, y: 1012 }, { ...SPOT.fruit(1, 'prickle_pear'), x: 1840, y: 1000 },
      { ...SPOT.ore(1, { gem: 0.14 }), x: 1500, y: 660 }, { ...SPOT.ore(1, { gem: 0.3, night: true }), x: 1100, y: 520 },
    ],
    springs: [{ x: 1600, y: 660, up: 175, kind: 'gust' }],
    updrafts: [{ x: 1372, w: 44, top: 490, bottom: 1000, kind: 'whirl' }],
    portals: [
      { id: 'south', x: 60, y: 1000, to: 'meadow1', toPortal: 'north' },
      { id: 'north', x: 2170, y: 520, to: 'crag', toPortal: 'south' },
    ],
    npcs: [],
    // The rock it's built from (render/canyon.js): the walls (seed 0 west, 1 east), the spires, the
    // arch, the Hollow's cave mouth in the east wall's foot, the dry riverbed's stones; the old bones
    // half buried in it; the windmill on its lookout and the signpost to Ember Crag.
    deco: [
      ['canyonwall', 82, 0], ['canyonspire', 600, 0], ['canyonarch', 1100, 0], ['canyonspire', 1650, 1], ['canyonwall', 2118, 1], ['canyonstub', 2050, 2, 520, { under: true }],
      ['canyoncave', 2100], ['riverbed', 1100, 2], ['bones', 760],
      ['windmillcrag', 2072, 0, 400], ['signpost', 2130, 0, 520],
    ],
    // Pennants strung along the rope bridges, a pair of wind chimes hung under the arch.
    pennants: [[262, 494, 510, 494, 0], [690, 494, 876, 494, 2], [1324, 494, 1560, 494, 4], [1740, 494, 1938, 494, 1]],
    chimes: [[1068, 591, 0], [1132, 591, 3]],
    // (Night light only where something gives it: the Hollow's cave mouth.)
    lamps: [{ x: 110, y: 500 }, { x: 2100, y: 968, c: '#9fe8d8' }],
    spirit: { x: 1100, y: 430 },
    habitats: { pebblet: { naps: true, home: { x: 1300, y: 1000 } }, scorpip: { naps: true } },
  },



  // Ember Crag (rebuilt 2026-11-03): the warriors' home under the mesas, round one landmark, the
  // Great Forge, whose giant bellows hang slack (no wind to work them) so its fire burns low. Left
  // to right: the Training Yard (dummies and a totem) by the canyon road, with a sandstone house;
  // the Arena Plateau, a step up, with the Warrior Hall, the Party Board and the sparring arena;
  // then Forge Row: Tora's Forge, the stove, the craft bench and the Great Forge, whose roof
  // terrace (up its ladder) and chimney lookout you can climb, out to the Moonlit Ridge road.
  crag: {
    // (Its plaza's centrepiece is the hearth, a great fire-bowl, not a fountain.)
    id: 'crag', plaza: 1300, fountain: false, name: 'Ember Crag', theme: 'crag', isTown: true, town: 'crag', job: 'warrior', world: { x: 196, y: 50 },
    // The town stove, for cooking (data/cooking.js).
    // The capsule machine stands on Forge Row, between the smithing bench and the great forge.
    gacha: 1972,
    stove: 1600,
    // The craft bench (data/crafting.js), on Forge Row, by Tora's forge.
    bench: 1858,
    width: 2600, height: 520, groundY: 480,
    look: { propKeep: 0.8 },
    terrain: [[0, 480], [620, 480], [660, 456], [1500, 456], [1540, 480], [2600, 480]],
    homeStyle: 'adobe',
    // Two sandstone houses (each flat roof a ledge up the ladder at its side), the sparring arena,
    // and the Great Forge (render/townhouses.js).
    cottages: [530, 1400],
    townPieces: [['arena', 1080], ['greatforge', 2150]],
    platforms: [
      // The houses' flat roofs (their own art: nothing drawn for them), up the ladders.
      { x: 482, y: 360, w: 96, bare: true }, { x: 1352, y: 336, w: 96, bare: true },
      // The Great Forge's roof terrace and its chimney lookout (drawn with the forge).
      { x: 2030, y: 362, w: 176, bare: true }, { x: 2200, y: 244, w: 58, bare: true },
    ],
    ropes: [
      { x: 490, top: 360, bottom: 480, ladder: true }, { x: 1360, top: 336, bottom: 456, ladder: true },
      { x: 2034, top: 362, bottom: 480, ladder: true }, { x: 2202, top: 244, bottom: 362, ladder: true },
    ],
    portals: [
      { id: 'start', x: 960, y: 456, hidden: true },
      { id: 'south', x: 60, y: 480, to: 'canyon', toPortal: 'north' },
      { id: 'ridge', x: 2540, y: 480, to: 'ridge', toPortal: 'west', label: 'Moonlit Ridge' },
    ],
    npcs: [{ id: 'brann', x: 780 }, { id: 'posy', x: 1215 }, { id: 'tora', x: 1720 }],
    // Its districts, left to right, each named as you walk in (the town rules).
    zonesBy: 'x',
    zones: [
      { name: 'Training Yard', from: 0, color: '#c97a3a' },
      { name: 'Arena Plateau', from: 640, color: '#d0504a', look: { sky: ['#ffc8a0', '#ffe0c4', '#fff2e2'] } },
      { name: 'Forge Row', from: 1520, color: '#e0703a', look: { sky: ['#ffb890', '#ffd8b8', '#fff0e0'] } },
    ],
    // Lamps that glow at night (world/daytime.js): the yard, the arena's braziers, the forge.
    lamps: [{ x: 300, y: 440 }, { x: 900, y: 420 }, { x: 1260, y: 420 }, { x: 1720, y: 440, c: '#ffb070' }, { x: 2340, y: 440 }, { x: 2229, y: 220, c: '#ffb070' }],
    deco: [['totem', 160], ['dummy', 300], ['dummy', 380], ['weaponrack', 450], ['brazier', 900], ['emberhearth', 1300]],
    spawns: [],
  },


  // Moonleaf Grove (rebuilt 2026-11-03): the mages' home in a starry night wood, round one
  // landmark, the Starchime Tower, whose crystal wind chimes hang silent (no wind to ring them).
  // Left to right: Lantern Lane by the woods road, with a tree home, Nim's spell shop and a
  // glowcap home; the raised Moon Tree Plaza under the great lantern tree (its bough a ledge, up its
  // rope); then the Rune Garden: the rune circle and its moonstones, and the Starchime Tower, whose
  // balcony and top deck (up the ladders at its side) you can climb, by the root gate to the ruins.
  grove: {
    // (Its plaza's centrepiece is the moon dial, a rune stone under a floating moon crystal.)
    id: 'grove', plaza: 1240, fountain: false, name: 'Moonleaf Grove', theme: 'grove', isTown: true, town: 'grove', job: 'mage', world: { x: 290, y: 122 },
    // The town stove, for cooking (data/cooking.js).
    // The capsule machine stands in the Rune Garden under the Starchime Tower, by the root gate.
    gacha: 2172,
    stove: 820,
    // The craft bench (data/crafting.js), on the plaza, under the moon tree's boughs.
    bench: 1000,
    width: 2400, height: 520, groundY: 480,
    // (Its makeover, 2026-11-21: moonstone flagstones, the painted moonlit wood behind - render/painted.js.)
    look: { islands: 'planks', edges: 'glowcaps', material: 'moonpath', painted: 'grovewood', propKeep: 0.8 },
    terrain: [[0, 480], [860, 480], [900, 456], [1340, 456], [1380, 480], [2400, 480]],
    homeStyle: 'treehome',
    // A tree home and a glowcap home on Lantern Lane, the moon tree, and the Starchime Tower
    // (render/townhouses.js).
    cottages: [180, [712, 'mushhome']],
    townPieces: [['moontree', 1110], ['starchime', 2020]],
    platforms: [
      // A bough of the moon tree.
      { x: 1006, y: 324, w: 92, bare: true },
      // The Starchime Tower's balcony and its top deck (drawn with the tower).
      { x: 1938, y: 350, w: 164, bare: true }, { x: 1960, y: 250, w: 120, bare: true },
    ],
    ropes: [
      { x: 1086, top: 324, bottom: 456 },
      { x: 1946, top: 350, bottom: 480, ladder: true }, { x: 2074, top: 250, bottom: 350, ladder: true },
    ],
    portals: [
      { id: 'start', x: 1240, y: 456, hidden: true },
      { id: 'west', x: 40, y: 480, to: 'woods', toPortal: 'east' },
      { id: 'east', x: 2340, y: 480, to: 'ruins', toPortal: 'west' },
      // (The road on to the stars, 2026-11-21: under the crystal crown on the Starchime Tower's top
      // deck, the way up to the Observatory Steps, so the canyon, the crag and the ridge come round
      // to the Grove instead of ending at the observatory.)
      { id: 'observatory', x: 2020, y: 250, to: 'observatory_steps', toPortal: 'grove', label: 'Observatory Steps' },
    ],
    // (Fawnelle's place is under the moon tree's lanterns, between its trunk and the moon dial; by day
    // she stands behind the trunk instead: world/fawnelle.js.)
    npcs: [{ id: 'nim', x: 600 }, { id: 'fawnelle', x: 1162 }, { id: 'posy', x: 1300 }, { id: 'elowen', x: 1500 }],
    // Its districts, left to right, each named as you walk in (the town rules).
    zonesBy: 'x',
    zones: [
      { name: 'Lantern Lane', from: 0, color: '#bfe6ff' },
      { name: 'Moon Tree Plaza', from: 880, color: '#c9a6ff', look: { sky: ['#8a7ad0', '#b8a8e8', '#e8e0ff'] } },
      { name: 'Rune Garden', from: 1380, color: '#9fe0b0', look: { sky: ['#7ac8b0', '#a8e0d0', '#e0f8ee'] } },
    ],
    // Lamps that glow at night (world/daytime.js): the lane, the moon tree, the rune circle, the
    // tower's windows and its moon crystal.
    lamps: [{ x: 300, y: 440 }, { x: 760, y: 440 }, { x: 1110, y: 400, c: '#e6dcff' }, { x: 1740, y: 440, c: '#bfe6ff' }, { x: 2020, y: 400 }, { x: 2020, y: 210, c: '#bfe6ff' }],
    deco: [['moondial', 1232], ['moonstone', 1620], ['runecircle', 1740], ['moonstone', 1860], ['rootgate', 2290]],
    spawns: [],
  },

});

// ---------- Lantern Lagoon: the fishing town you sail to from Pastel Harbor ----------
// Off the world map, across the sea: you get there on Captain Bobbin's little paddle steamer, the
// Sea Biscuit (world/voyage.js), which runs on steam, not wind, so it still sails. A cozy island
// village with no monsters at all, only fishing. Left to right and low to high: Shell Cove, a
// sandy beach where the steamer moors in the surf, with rock pools to fish; stairs up to the Stilt
// Village, a lantern-strung boardwalk over the turquoise lagoon (the water and the stilts show
// beneath its planks: render/lagoon.js), with Mister Brine's tackle shop, Lantern Square and
// Nori's derby board, a bridge and net lofts overhead, and the twins' noodle stall; then a ladder
// up the cliff to Lighthouse Point, where Granny Kelp keeps the light (its gallery you can climb)
// and the deep water off the point holds the biggest fish.
Object.assign(MAPS, {
  lagoon: {
    id: 'lagoon', plaza: 1200, fountain: false, name: 'Lantern Lagoon', theme: 'harbor', isTown: true, town: 'lagoon', music: 'lagoon',
    // The noodle stall's stove, for cooking your catch (data/cooking.js).
    // The capsule machine stands out on Lighthouse Point, at the cliff's end, looking out to sea.
    gacha: 2330,
    stove: 1580,
    width: 2400, height: 760, groundY: 620,
    look: { sky: ['#ffb8a8', '#ffd8c0', '#fff0e0'], far: '#8fd8e0', mid: '#bfe8d8', midTrim: '#8fd0c0', skyline: 'lagoon', islands: 'planks', material: 'beach', propKeep: 0.75 },
    // (The cove's sand runs down into the sea at the west end, and the tide pool is sunk in it.)
    terrain: [[0, 746], [90, 746], [172, 700], [345, 700], [357, 714], [458, 714], [470, 700], [500, 700], [620, 620], [1880, 620], [1880, 440], [2400, 440]],
    // The sea lapping up the cove's sand, where the Sea Biscuit rides, and the tide pool.
    water: [{ x1: 0, x2: 174, y: 708, kind: 'sea', sunk: false, open: [0, 174] }, { x1: 345, x2: 470, y: 704, kind: 'sea', sunk: false }],
    // The lagoon under the boardwalk and the sea at the foot of the point (render/lagoon.js draws
    // them, with the stilts, the stairs and the cliff).
    lagoon: { cove: [0, 640], deck: [620, 1880], cliff: [1880, 2400], sea: [2300, 2400], seaTop: 520 },
    // Where the other players stroll: the cove and the boardwalk (the point is up a cliff).
    walkSpan: [150, 1850],
    cottages: [],
    townPieces: [['palm', 170, 1], ['palm', 520, -1], ['beachspot', 316], ['sandcastle', 286], ['steamer', 70], ['rockpools', 420], ['lookout', 1970], ['stilthouse', 760], ['tackleshop', 880], ['stilthouse', 1040], ['lanternpole', 1200], ['derbyboard', 1260], ['stilthouse', 1360], ['noodlestall', 1530], ['stilthouse', 1720], ['lighthouse', 2080]],
    platforms: [
      // The Lantern Bridge between two stilt houses, a net loft, and a rooftop deck.
      { x: 975, y: 486, w: 130, bare: true }, { x: 1300, y: 500, w: 126, bare: true }, { x: 1650, y: 470, w: 140, bare: true },
      // The top of the cliff ladder, and the lighthouse's gallery.
      { x: 1844, y: 440, w: 34, bare: true }, { x: 2030, y: 262, w: 100, bare: true },
    ],
    ropes: [
      { x: 990, top: 486, bottom: 620 }, { x: 1412, top: 500, bottom: 620 }, { x: 1662, top: 470, bottom: 620 },
      { x: 1866, top: 440, bottom: 620, ladder: true }, { x: 2118, top: 262, bottom: 440, ladder: true },
    ],
    portals: [
      { id: 'start', x: 1200, y: 620, hidden: true },
      // Where the Sea Biscuit puts you ashore; Captain Bobbin sails you back (a sea road for the
      // guide: world/routes.js).
      { id: 'pier', x: 260, y: 700, hidden: true, to: 'harbor', toPortal: 'ferry', ferry: true },
    ],
    npcs: [{ id: 'bobbin', x: 220 }, { id: 'brine', x: 880 }, { id: 'nori', x: 1200 }, { id: 'coral', x: 1520 }, { id: 'kelp', x: 2255 }],
    zonesBy: 'x',
    zones: [
      { name: 'Shell Cove', from: 0, color: '#ffd6a0' },
      { name: 'Stilt Village', from: 580, color: '#5fd0c8', look: { sky: ['#ffb0b8', '#ffd0c8', '#fff0e6'] } },
      { name: 'Lighthouse Point', from: 1880, color: '#8fa8ff', look: { sky: ['#a8c0ff', '#d0dcff', '#f4f6ff'] } },
    ],
    // Lanterns that glow at night (world/daytime.js): the cove, the boardwalk's strings, the
    // square's pole, the stall, the lighthouse's lamp.
    lamps: [{ x: 300, y: 660 }, { x: 700, y: 580 }, { x: 1000, y: 470 }, { x: 1200, y: 540, c: '#ffd27a' }, { x: 1530, y: 560, c: '#ffb070' }, { x: 1760, y: 450 }, { x: 2080, y: 150, c: '#fff3a6' }],
    deco: [],
    spawns: [],
  },
  // The voyage there and back on the Sea Biscuit: the steamer's deck is the map, and the sea runs
  // past (render/lagoon.js). No monsters; fish off the stern while you sail. world/voyage.js
  // brings you in to port after `dur` seconds.
  ...Object.fromEntries([['voyage_out', 'lagoon', 'pier', 'To Lantern Lagoon'], ['voyage_home', 'harbor', 'ferry', 'To Pastel Harbor'], ['voyage_isle', 'home', 'dock', 'To Your Island']].map(([id, to, toPortal, name]) => [id, {
    id, name: `The Sea Biscuit: ${name}`, theme: 'harbor', town: to === 'home' ? 'harbor' : to, music: 'voyage',
    voyage: { to, toPortal, dur: id === 'voyage_isle' ? 30 : 55, ...(id === 'voyage_isle' ? { calls: 'isle' } : {}) },
    width: 760, height: 520, groundY: 420,
    look: { sky: ['#9fd8ff', '#cdeeff', '#f2fbff'], far: '#a8e0f0', mid: '#bfe8f6', midTrim: '#9fd8e8', skyline: 'opensea', islands: 'planks', material: 'parquet', propKeep: 1 },
    terrain: [[0, 420], [760, 420]],
    platforms: [{ x: 470, y: 330, w: 120, bare: true }],
    ropes: [{ x: 480, top: 330, bottom: 420, ladder: true }],
    portals: [{ id: 'deck', x: 380, y: 420, hidden: true }],
    npcs: [{ id: 'bobbin', x: 690 }],
    deco: [],
    spawns: [],
  }])),
});

// ---------- Coinbridge, the canal trading town (render/coinbridge.js) ----------
// Down the road from Sprout Village's Gate Lane, a merchant port climbing a hillside in four
// terraces joined by grand stairs, a canal with an arched bridge on the docks and the market.
// Bottom to top: the Canal Docks (the town gate, the crane, crates, a moored gondola), the Market
// Canals (the domed Auction House and Madame Ledger, the stalls where players set up shop), the
// Lantern Terraces (the Gilded Kettle inn, the stove and the bench), and Guild Heights (the
// Adventurers' Guild with Guildmaster Halvard, Penny's Trade Hall office, the bell tower). No
// monsters anywhere.
Object.assign(MAPS, {
  coinbridge: {
    id: 'coinbridge', plaza: 2450, fountain: false, name: 'Coinbridge', theme: 'harbor', isTown: true, town: 'coinbridge', world: { x: 40, y: 194 }, amb: 'port',
    stove: 2860,
    bench: 2950,
    width: 3960, height: 1200, groundY: 1120,
    // (No props scattered on its streets: every lamp and crate stands where it would, by hand.)
    look: { sky: ['#ffcfa0', '#ffe4c4', '#fff6e8'], far: '#f0c8a8', mid: '#f8dcc0', midTrim: '#e8b898', islands: 'planks', material: 'quay', propKeep: 1 },
    // The docks, the grand stairs, the market, the stairs, the terraces, the stairs, the heights;
    // the two canals sunk into the street.
    // (The street runs level over the canals, on their bridges: everyone crosses there, no one
    // wades. The water shows below the deck: render/coinbridge.js.)
    // The capsule machine stands at the Night Market on the docks, by the Masked Moth.
    gacha: 424,
    terrain: [[0, 1120], [820, 1120], [1210, 860], [2050, 860], [2440, 600], [3100, 600], [3490, 340], [3960, 340]],
    walkSpan: [1250, 2040],
    cottages: [],
    townPieces: [
      // The docks: the gate, crates waiting on the quay, the crane at the canal's edge with its load
      // swinging out over the water, a gondola moored under the bridge.
      ['cb_gate', 170], ['cb_crates', 300, 1], ['cb_lamp', 360], ['cb_crane', 508], ['cb_canal', 580, { w: 118, depth: 30 }], ['cb_bridge', 580, { w: 140 }], ['cb_gondola', 580, { w: 118, dir: -1, lanterns: true }], ['cb_crates', 720, 2], ['cb_lamp', 790],
      // The Night Market, out after dusk where the cargo stood by day: two traders' stalls, lanterns
      // strung across the quay, fireflies (render/coinbridge.js; the Masked Moth, world/nightmarket.js).
      ['cb_nightstall', 300, 1], ['cb_nightstall', 722, 2], ['cb_lanterns', 232, { to: 356, h: 64 }], ['cb_lanterns', 654, { to: 786, h: 64 }], ['cb_fireflies', 60, { w: 740 }],
      // The market: a lamp between the Auction House and the canal, and one past the stalls.
      ['cb_palazzo', 1262, 3], ['cb_auction', 1472], ['cb_lamp', 1633], ['cb_canal', 1710, { w: 118, depth: 30 }], ['cb_bridge', 1710, { w: 140 }], ['cb_gondola', 1710, { w: 118 }], ['cb_lamp', 2030],
      ['cb_stall', 1830, 1], ['cb_stall', 1900, 2], ['cb_stall', 1970, 'yours'],
      // The terrace: a lamp between the inn and the stove, lighting the way to the bench.
      ['cb_palazzo', 2494, 5], ['cb_inn', 2662], ['cb_lamp', 2800], ['cb_palazzo', 3040, 8],
      // The heights: a lamp where the stair comes up, the guild, the office beside it, the tower.
      ['cb_lamp', 3506], ['cb_guild', 3650], ['cb_office', 3840], ['cb_tower', 3926],
      // The grand stairs between the terraces.
      ['cb_stairs', 820, { to: 1210 }], ['cb_stairs', 2050, { to: 2440 }], ['cb_stairs', 3100, { to: 3490 }],
      // Each terrace's retaining wall.
      ['cb_wall', 1210, { w: 436 }], ['cb_wall', 1638, { w: 144, drop: 78 }], ['cb_wall', 1774, { w: 276 }], ['cb_wall', 2440, { w: 660 }], ['cb_wall', 3490, { w: 470 }],
    ],
    platforms: [],
    ropes: [],
    portals: [
      { id: 'start', x: 240, y: 1120, hidden: true },
      // The road back up to Sprout Village.
      { id: 'west', x: 40, y: 1120, to: 'sprout', toPortal: 'coin', label: 'Sprout Village' },
      { id: 'inn', x: 2662, y: 600, to: 'coin_inn', toPortal: 'door', label: 'The Gilded Kettle', door: true },
    ],
    npcs: [{ id: 'moth', x: 486 }, { id: 'ledger', x: 1552 }, { id: 'halvard', x: 3570 }, { id: 'penny', x: 3808 }],
    zonesBy: 'x',
    zones: [
      { name: 'Canal Docks', from: 0, color: '#5fc4c4' },
      { name: 'Market Canals', from: 1100, color: '#e0a040', look: { sky: ['#ffc8a0', '#ffe0c0', '#fff4e6'] } },
      { name: 'Lantern Terraces', from: 2300, color: '#ff8fb0', look: { sky: ['#ffb8b0', '#ffd8c8', '#fff0e6'] } },
      { name: 'Guild Heights', from: 3350, color: '#8fa8ff', look: { sky: ['#b8c8ff', '#d8e0ff', '#f4f4ff'] } },
    ],
    // The night lights sit on the lanterns: the street lamps, the gate's, the bridges'.
    lamps: [{ x: 120, y: 1072 }, { x: 220, y: 1072 }, { x: 360, y: 1074 }, { x: 515, y: 1087 }, { x: 645, y: 1087 }, { x: 790, y: 1074 }, { x: 1633, y: 814 }, { x: 1645, y: 827 }, { x: 1775, y: 827 }, { x: 2030, y: 814 }, { x: 2662, y: 540, c: '#ffc870' }, { x: 2800, y: 554 }, { x: 3506, y: 294 }],
    deco: [],
    spawns: [],
  },
  // Inside the Gilded Kettle: the bar, the fire and its kettle, the card table, the stair up to
  // the rooms (render/coinbridge.js). Juniper keeps it; Old Wendell has a stool; Tilly deals cards.
  coin_inn: {
    id: 'coin_inn', name: 'The Gilded Kettle', theme: 'harbor', isTown: true, indoor: true, town: 'coinbridge', amb: 'port',
    width: 640, height: 372, groundY: 344,
    look: { ceiling: true, floor: 'painted', sky: ['#ffe8cc', '#fff0dc', '#fff8f0'], material: 'parquet', propKeep: 1 },
    cottages: [],
    terrain: [[0, 344], [640, 344]],
    platforms: [], ropes: [],
    townPieces: [['cb_innroom', 320]],
    portals: [{ id: 'door', x: 60, y: 344, to: 'coinbridge', toPortal: 'inn', label: 'Outside', door: true }, { id: 'start', x: 60, y: 344, hidden: true }],
    npcs: [{ id: 'juniper', x: 492 }, { id: 'wendell', x: 412 }, { id: 'tilly', x: 200 }],
    spawns: [], deco: [], lamps: [{ x: 300, y: 210, c: '#ffd27a' }, { x: 500, y: 120, c: '#ffd27a' }],
  },
});
// The road down to Coinbridge leaves Sprout Village's Gate Lane, past the farmhouse.
MAPS.sprout.portals.push({ id: 'coin', x: 900, y: 480, to: 'coinbridge', toPortal: 'west', label: 'Coinbridge', labelAt: 104, way: true, signed: true, wipe: ['#ffd9a8', '#fff6e4'] });
// The path up the hill at the village's west end, to the Mochi palace and the Queen's Bedchamber.
MAPS.sprout.portals.push({ id: 'palace', x: 120, y: 480, to: 'royal_bed', toPortal: 'door', label: "Queen's Palace", style: 'mochi', labelAt: 140, way: true, signed: true, wipe: ['#c8b8ff', '#f6c8e6'] });
// The lane to the Mochi Market and your own Mochi Garden beyond it (world/market.js), at the east
// end of Windmill Square.
MAPS.sprout.portals.push({ id: 'garden', x: 3780, y: 480, to: 'mochi_market', toPortal: 'sprout', label: 'Mochi Market', style: 'mochi', labelAt: 140, way: true, signed: true, wipe: ['#ffc8d8', '#fff4ec'] });

// The prologue's two rooms (render/prologue.js), off every road: a story scene cuts to them
// (world/cast.js sets). Hayate's flat in the human world at 2 a.m., and the Queen's Bedchamber on
// the hill above Sprout Village, where she woke up a queen.
Object.assign(MAPS, {
  pr_flat: {
    id: 'pr_flat', name: 'Somewhere Far Away', theme: 'harbor', isTown: true, private: true, indoor: true, set: true, town: 'sprout', quiet: true, amb: 'flat',
    width: 640, height: 372, groundY: 344,
    look: { ceiling: true, floor: 'painted', sky: ['#1c2140', '#262b52', '#343a6a'], material: 'parquet', light: 'harbor', propKeep: 1 },
    cottages: [], terrain: [[0, 344], [640, 344]], platforms: [], ropes: [],
    townPieces: [['pr_flat', 320]],
    portals: [{ id: 'start', x: 320, y: 344, hidden: true }],
    npcs: [], spawns: [], deco: [], lamps: [],
  },
  pr_sea: {
    id: 'pr_sea', name: 'The Open Sea', theme: 'harbor', isTown: true, private: true, indoor: true, set: true, town: 'sprout', quiet: true, amb: 'nightsea',
    width: 640, height: 372, groundY: 344,
    look: { ceiling: false, floor: 'painted', sky: ['#141838', '#262a58', '#33306a'], material: 'planks', light: 'harbor', propKeep: 1 },
    cottages: [], terrain: [[0, 344], [640, 344]], platforms: [], ropes: [],
    townPieces: [['pr_sea', 320]],
    portals: [{ id: 'start', x: 320, y: 344, hidden: true }],
    npcs: [], spawns: [], deco: [], lamps: [],
  },
  royal_bed: {
    id: 'royal_bed', name: "The Queen's Bedchamber", theme: 'meadow', isTown: true, private: true, indoor: true, set: true, town: 'sprout', music: 'town', amb: 'palace',
    width: 640, height: 372, groundY: 344,
    look: { ceiling: true, floor: 'painted', sky: ['#ffe8f4', '#fff2f8', '#fff8fc'], material: 'parquet', light: 'throne', propKeep: 1 },
    cottages: [], terrain: [[0, 344], [640, 344]], platforms: [], ropes: [],
    townPieces: [['pr_bedchamber', 320]],
    portals: [{ id: 'door', x: 608, y: 344, to: 'sprout', toPortal: 'palace', label: 'Sprout Village', door: true }, { id: 'start', x: 320, y: 344, hidden: true }],
    npcs: [], spawns: [], deco: [], lamps: [{ x: 186, y: 180, c: '#ffd27a' }, { x: 466, y: 180, c: '#ffd27a' }],
  },
});

// Towns in world-map order, for fast travel.
export const TOWNS = ['sprout', 'harbor', 'crag', 'grove'];

// ---------- Dawnlight Isle: the tutorial island (world/tutorial.js walks you through it) ----------
// Three small maps, west to east: the beach you wake up on (ledges to jump to and a rope to
// climb), the practice field (a few harmless Blossom Kits), and the dock with the boat to Sprout
// Village. Kuro, a young tengu, waits on each to show you the next thing. None of it is on the
// world map: the island is off the coast.
Object.assign(MAPS, {
  // The cove you wake up in (remade 2026-12-01, docs/remakes/dawnlight-beach.md): a sandy cove with the sea at its
  // west end and a cliff on its east. Your boat lies where the tide left it; Kuro camps at the cliff's foot; a rope
  // and two rock shelves climb the cliff face to the lookout on top, where the way on to the Practice Field starts.
  // Each tutorial lesson meets you in its order, west to east: walk, hop onto the driftwood, climb the rope, talk.
  dawnbeach: {
    id: 'dawnbeach', name: 'Dawnlight Beach', theme: 'harbor', town: 'sprout', amb: 'beach',
    width: 1500, height: 760, groundY: 680,
    look: { sky: ['#ffc9a8', '#ffe6cc', '#fff6e6'], far: '#ffd9c2', mid: '#ffe8c4', midTrim: '#f2cfa0', light: 'morning', skyline: 'opensea', islands: 'shelf', material: 'sand',
      // A beach's own things on the sand (pebbles, rocks, dune grass), not the harbour's lamps and alley cats.
      props: ['pebble', 'rock', 'reed', 'pebble', 'rock'] },
    // The sand runs down into the sea at the west end, where the old jetty reaches out; the cliff rises at 1120.
    // (a low dune to hop onto for the jump lesson: part of the ground, not a ledge in the air)
    terrain: [[0, 756], [150, 756], [270, 680], [560, 680], [580, 640], [660, 640], [680, 680], [1120, 680], [1120, 380], [1500, 380]],
    water: [{ x1: 0, x2: 272, y: 692, kind: 'sea', sunk: false, open: [0, 272] }],
    // Soft sand on the beach, layered sandstone from the cliff on.
    grounds: [{ from: 0, material: 'sand' }, { from: 1120, material: 'canyon' }],
    platforms: [
      { x: 96, y: 674, w: 176, style: 'planks', walkOn: true },
      // Two rock shelves stepping up the cliff face, each a jump above the last, then the top.
      { x: 1000, y: 540, w: 116, root: 'right' },
      { x: 1040, y: 460, w: 76, root: 'right' },
    ],
    // The rope up the cliff's foot to the first shelf (the rope lesson, by Kuro's camp).
    ropes: [{ x: 1020, top: 540, bottom: 680 }],
    portals: [
      { id: 'start', x: 330, y: 680, hidden: true },
      { id: 'east', x: 1450, y: 380, to: 'trainfield', toPortal: 'west', label: 'Practice Field' },
    ],
    npcs: [{ id: 'kuro', x: 880 }],
    deco: [],
    spawns: [],
  },
  // The Practice Field (remade 2026-12-01, docs/remakes/practice-field.md): a rolling meadow round one huge blossom
  // tree with a rope swing. Kuro keeps his homemade dojo in its shade (a driftwood gate, a dummy with a pot for a
  // helmet, a target nobody has hit); the Blossom Kits play on the open meadow east of it, the floor clear to fight on.
  trainfield: {
    id: 'trainfield', name: 'Practice Field', theme: 'meadow', town: 'sprout',
    width: 1600, height: 560, groundY: 480,
    look: { sky: ['#ffc6dd', '#ffe3d8', '#fff6e6'], far: '#f3d3e8', mid: '#bfe8b8', midTrim: '#8fd39a', light: 'morning', edges: 'flowers', material: 'meadow', props: ['flower', 'tulip', 'tuft'] },
    // (a gentle rise where the tree stands, walked over, never jumped)
    terrain: [[0, 480], [300, 480], [420, 470], [520, 463], [640, 463], [740, 470], [860, 480], [1600, 480]],
    platforms: [],
    ropes: [],
    portals: [
      { id: 'west', x: 40, y: 480, to: 'dawnbeach', toPortal: 'east' },
      { id: 'east', x: 1550, y: 480, to: 'dock', toPortal: 'west', label: 'Sunny Dock' },
    ],
    npcs: [{ id: 'kuro', x: 545 }],
    deco: [],
    spawns: [{ mob: 'puffle', x: 990, y: 480 }, { mob: 'puffle', x: 1130, y: 480 }, { mob: 'puffle', x: 1270, y: 480 }, { mob: 'puffle', x: 1400, y: 480 }],
  },
  // Sunny Dock (remade 2026-12-01, docs/remakes/sunny-dock.md): the becalmed bay. A timber quay from the door on; little sailboats sit along it with their sails hanging slack (the wind hasn't blown in weeks), so the paddle
  // ferry, which needs none, is the only boat going anywhere. The lighthouse stands at the quay's end; Kuro sees you
  // off, and as you leave he feels the first breeze (isle_farewell).
  dock: {
    id: 'dock', name: 'Sunny Dock', theme: 'harbor', town: 'sprout', amb: 'dock',
    width: 1300, height: 560, groundY: 480,
    // (the open sea on the horizon all along, so the quay's water has sea behind the meadow to meet)
    look: { islands: 'planks', material: 'dockwood', skyline: 'opensea' },
    // (the quay all the way from the door: the meadow is left behind on the Practice Field)
    terrain: [[0, 480], [1300, 480]],
    platforms: [],
    ropes: [],
    portals: [
      { id: 'west', x: 40, y: 480, to: 'trainfield', toPortal: 'east' },
      // (One way, as meant: the tutorial island is left once and for all.)
      { id: 'boat', x: 1040, y: 480, to: 'sprout', toPortal: 'start', label: 'Boat to Sprout Village', oneWay: true },
    ],
    npcs: [{ id: 'kuro', x: 860 }],
    deco: [['lighthouse', 1268]],
    // The bay along the quay (render/quay.js): three becalmed sailboats, then the paddle ferry at its berth.
    quay: {
      x1: 0, x2: 1300, sea: 26, kerb: 'wood', piles: [300, 640, 960],
      boats: [
        { kind: 'piece', piece: 'sailboat_slack_1', x: 360, s: 1.5 },
        { kind: 'piece', piece: 'sailboat_slack_1', x: 530, s: 1.2, flip: true },
        { kind: 'piece', piece: 'sailboat_slack_1', x: 720, s: 1.35 },
        { kind: 'steamer', x: 1150 },
      ],
    },
    spawns: [],
  },
});

export function getMap(id) {
  return MAPS[id] ?? MAPS.sprout;
}

// ---------- Rootwood Hollow: the gate off Windy Canyon, and the dungeon's six rooms ----------
//
// Dungeon rooms (`dungeon` set) hold exactly the monsters listed (no copies, no respawns).
// Monsters sharing a `pack` fight together. A `sealed` portal opens once the room is cleared:
// every monster down and the room's `task` done. `objects` are things to use with Up:
// glowcaps to light, and cages to open.
//
// Each room has an idea of its own (world/dungeon.js runs them):
//   dark       the room is pitch black but for the group and the glowcaps they light
//   bouncers   giant bounce mushrooms that launch whoever steps on them up to the high ledges
//   rootfall   roots drop from the low ceiling during fights (step out of their shadows)
//   pillars    stone pillars a charging boss smashes into (and is dazed by)
//   flood      sap surges over the floor now and then: get up on a ledge

const G = 380; // every room's floor
const pack = (id, x, ...mobs) => mobs.map((mob, i) => ({ mob, x: x + (i - (mobs.length - 1) / 2) * 34, y: G, pack: id }));
const packAt = (id, x, y, ...mobs) => mobs.map((mob, i) => ({ mob, x: x + (i - (mobs.length - 1) / 2) * 34, y, pack: id }));
// A pack that waits disguised as part of its room and gives itself away as you come near (the Moonlit
// Manor's residents, 2026-11-29): each [mob, lurk], a little wider apart so their props stand clear
// (world/dungeon.js engage, render/manorlurk.js).
const lurkAt = (id, x, y, ...mobs) => mobs.map(([mob, lurk], i) => ({ mob, lurk, x: x + (i - (mobs.length - 1) / 2) * 50, y, pack: id }));
const HEDGE = ['topiarydryad', 'hedge'];
const LAMP = ['lanternghost', 'lamp'];
const FRAME = ['ghostmaid', 'frame'];
const ALCOVE = ['candlebride', 'alcove'];
const SEWING = ['porcelaindoll', 'sewing'];
const CUP = ['teahatter', 'cup'];
const DUST = ['ghostmaid', 'dust'];
// (Rootwood Hollow's minions in their disguises, render/hollowlurk.js)
const TRUG = ['tansy', 'basket'];
const SHROOMS = ['rufus', 'shrooms'];
const BUSH = ['dudley', 'bramble'];
const POD = ['wicket', 'pod'];
const HEAP = ['cobnut', 'acorns'];
const LANTERN = ['lucette', 'lantern'];

MAPS.canyon.portals.push({ id: 'hollow', x: 2100, y: 1000, to: 'hollow_gate', toPortal: 'south', label: 'Rootwood Hollow', mouth: 29, labelAt: 104 });

Object.assign(MAPS, {
  // The Hollow Gate (remade 2026-11-18 for Chapter 3; art in render/hollowgate.js): where Windy
  // Canyon ends at the foot of the oldest tree. You come in past the canyon's last sandstone wall; a
  // giant root of the tree arches out of the ground (its top is the ledge, drawn by the root); Bramble keeps his post by his mushroom house; and the great tree rises off the top of
  // the screen, its buttress roots framing the glowing doorway down into Rootwood Hollow. High on its
  // bark it sleeps; when the night rumbles come it scrunches its eyes, and they're loudest here.
  hollow_gate: {
    id: 'hollow_gate', name: 'Hollow Gate', theme: 'forest', town: 'crag', world: { x: 168, y: 132 },
    width: 1200, height: 420, groundY: G,
    look: { painted: 'hollowgate', sky: ['#ffae86', '#e294b4', '#7a5aa4'], far: '#9a6a9a', mid: '#7a5a8a', midTrim: '#9a7aa8', shrooms: ['#7fe6d6', '#ffb0d0', '#ffd68a'], material: 'hollow', light: 'dusk', drift: 'spore', critters: ['firefly'], face: null, edges: null, props: ['tuft'], propKeep: 0.86 },
    // (The mound's top runs flat right under both of the root arch's feet.)
    terrain: [[0, G], [244, G], [316, G - 40], [644, G - 40], [712, G], [1200, G]],
    platforms: [{ x: 400, y: G - 120, w: 160, bare: true }],
    ropes: [],
    deco: [['canyonwalllow', 40, 0], ['signpost', 120], ['rootarch', 480], ['giantshroom', 720, 2], ['greattree', 1080]],
    portals: [
      // (Where you come back out of the Hollow: on the step by its door.)
      { id: 'start', x: 990, y: G, hidden: true },
      { id: 'south', x: 60, y: G, to: 'canyon', toPortal: 'hollow' },
      { id: 'door', x: 1080, y: G, to: 'hollow1', toPortal: 'start', label: 'Rootwood Hollow', dungeon: 'hollow', mouth: 29, labelAt: 108 },
    ],
    npcs: [{ id: 'bramble', x: 900 }],
    // (Night light from Bramble's lantern on its peg and the glowing doorway.)
    lamps: [{ x: 1010, y: 292, c: '#ffd68a' }, { x: 1080, y: 336, c: '#9fe8d8' }],
    spawns: [],
  },

  // The Canopy Door (remade 2026-11-18 for Chapter 3; art in render/hollowrooms.js): inside the great
  // tree's hollow trunk. The group climbs in by the opening far above, where the moonlight pours
  // down, onto a branch grown out of the trunk's west wall by a giant owl's nest, crosses on a
  // drifting leaf (or climbs down the hanging vines), drops onto the branches below and reaches the
  // trunk floor, where an old stump stands and the way on is. Every ledge is a branch grown out of
  // one of the trunk's walls. One glowcap waits on each level; vines join every level so nobody is
  // ever stuck.
  hollow1: {
    // The Canopy Door (rebuilt 2026-11-29 for the Hollow's remake, from the player's OK'd concept:
    // render/canopydoor/): in through the knothole door high in the oldest tree and down its hollow
    // trunk, four tiers by height: the Knothole Landing (moonlight pouring in), the Ring Gallery (the
    // cut-branch rings in the wall, each with the one word he said that day), the Owls' Loft (old nests,
    // shelf fungus) and the Sap Well among his roots, the root door out. The task, the Listening
    // Trumpets: bark ear-trumpets in the wall; stand by one and wait, and his word comes out of it a
    // letter at a time ("you... came... back..."); the root door opens on the sentence.
    id: 'hollow1', name: 'The Canopy Door', theme: 'hollow', town: 'crag', dungeon: 'hollow',
    ...lay({
      width: 1600, ground: 1040, by: 'y',
      ledges: [
        { x: 40, y: 300, w: 620, noRope: true, style: 'cdLimb' }, { x: 700, y: 250, w: 170, noRope: true, style: 'leaf', drift: { dx: 110, period: 8 } }, { x: 960, y: 300, w: 600, noRope: true, style: 'cdFungus' },
        { x: 80, y: 540, w: 560, noRope: true, style: 'cdFungus' }, { x: 720, y: 540, w: 820, noRope: true, style: 'cdLimb' },
        { x: 40, y: 790, w: 700, noRope: true, style: 'cdLimb' }, { x: 900, y: 790, w: 420, noRope: true, style: 'cdFungus' }, { x: 1380, y: 790, w: 180, noRope: true, style: 'cdFungus' },
      ],
      ropes: [
        { x: 600, top: 300, bottom: 540 }, { x: 1200, top: 300, bottom: 540 },
        { x: 300, top: 540, bottom: 790 }, { x: 1000, top: 540, bottom: 790 },
        { x: 560, top: 790, bottom: 1040 }, { x: 1250, top: 790, bottom: 1040 }, { x: 1440, top: 790, bottom: 1040 },
      ],
      zones: [
        { name: 'The Sap Well', color: '#ffc870', mobs: [] },
        { name: "The Owls' Loft", color: '#c8a070', from: 920, mobs: [] },
        { name: 'The Ring Gallery', color: '#e8c08a', from: 680, mobs: [] },
        { name: 'The Knothole Landing', color: '#a8c8ff', from: 430, mobs: [] },
      ],
    }),
    height: 1080,
    look: { sky: ['#2a2038', '#4a3226', '#6a4228'], far: '#4a3226', mid: '#5a3a26', midTrim: '#8ad46a', painted: 'canopydoor', floor: 'painted', islands: 'cdLimb', ropes: 'vine', ceiling: null, clouds: false, props: [], light: 'canopydoor', drift: 'leaf', critters: ['firefly'] },
    task: { kind: 'light', object: 'trumpet', label: 'Listen at the bark trumpets' },
    portals: [
      { id: 'out', x: 60, y: 300, to: 'hollow_gate', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 170, y: 300, hidden: true },
      { id: 'east', x: 1500, y: 1040, to: 'hollow2', toPortal: 'west', sealed: true },
    ],
    // (`word`: what comes out of it, a letter at a time; together top to bottom, his sentence)
    objects: [
      { kind: 'trumpet', word: 'you...', x: 1420, y: 300 },
      { kind: 'trumpet', word: 'came...', x: 980, y: 540 },
      { kind: 'trumpet', word: 'back...', x: 320, y: 790 },
    ],
    npcs: [],
    // (Lady Chanterelle's minions since 2026-12-01, one pack a floor, each waiting disguised as part of the room:
    // Tansy in a trug of glowcaps, Rufus stock still among the little mushrooms; render/hollowlurk.js)
    spawns: [
      ...lurkAt('a', 470, 300, TRUG, SHROOMS),
      ...lurkAt('b', 400, 540, TRUG, SHROOMS, TRUG),
      ...lurkAt('c', 1110, 790, SHROOMS, TRUG, SHROOMS),
      ...lurkAt('d', 1080, 1040, TRUG, SHROOMS, TRUG),
    ],
  },

  // Lady Chanterelle's Kitchen Garden (rebuilt 2026-11-29 from the player's OK'd concept, in place of Capper's
  // Garden; art in render/kitchengarden/): a root cellar under the oldest tree where the prim badger keeps
  // her garden, tidy to a fault, for visitors who never come: her potting shed in the west root wall (the way
  // in), her raised beds up the back wall (GOOD and BAD! stakes), tea laid for two (one cup never used), the
  // drying rack and the root door east. Flat and open, laid like the boss test room she was tuned in
  // (tools/zz-bossroom.html): her whole fight is played on its floor, a low shelf at each end. The light of
  // her day turns with her phases (map.kgDay, world/chanterelle.js).
  hollow2: {
    id: 'hollow2', name: "Chanterelle's Kitchen Garden", theme: 'hollow', town: 'crag', dungeon: 'hollow',
    ...lay({
      width: 1400, ground: 540,
      ledges: [
        // (78 up: in a jump's sure reach, 86)
        // (her potting shelf beside the door, under the window: never across the doorway)
        { x: 160, y: 462, w: 140, noRope: true, style: 'kgShelf' },
        { x: 1120, y: 462, w: 220, noRope: true, style: 'kgRack' },
      ],
      zones: [{ name: "Chanterelle's Kitchen Garden", color: '#ffd270', mobs: [] }],
    }),
    look: { sky: ['#22141a', '#3e2620', '#6a4430'], far: '#3e2620', mid: '#5a3a28', midTrim: '#ffd270', painted: 'kitchengarden', floor: 'painted', islands: 'kgShelf', ropes: 'root', ceiling: null, clouds: false, props: [], critters: [], light: 'kitchengarden', drift: false },
    portals: [
      { id: 'west', x: 40, y: 540, to: 'hollow1', toPortal: 'east' },
      { id: 'east', x: 1360, y: 540, to: 'hollow3', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'chanterelle', x: 900, y: 540 }],
  },

  // Bramble Tunnels (rebuilt 2026-11-29 for the Hollow's remake, from the player's OK'd concept:
  // render/brambletunnels/): down under the oldest tree's roots, four levels by height: the Root
  // Floor (the way in, and the Sprouts' stump house, a window lit for each Sprout home), the Mole
  // Burrows (cosy, long-empty diggings), the Bramble Tangle (soft bramble, berries and blossom) and the
  // Spore Pools at the bottom, whose rising spores lift you back up; the way out down there. Yomogi's
  // trail of mugwort leaves leads all the way down. The task: free the four Sprouts his sleep-tossing
  // caught in bramble cocoons (each cheers the group on for the rest of the run, as ever).
  hollow3: {
    id: 'hollow3', name: 'Bramble Tunnels', theme: 'hollow', town: 'crag', dungeon: 'hollow',
    ...lay({
      width: 1800, ground: 1080, by: 'y',
      ledges: [
        { x: 40, y: 300, w: 760, noRope: true, style: 'btRoot' }, { x: 940, y: 300, w: 820, noRope: true, style: 'btRoot' },
        { x: 80, y: 560, w: 1640, noRope: true, style: 'btEarth' },
        { x: 40, y: 820, w: 1720, noRope: true, style: 'btRoot' },
      ],
      ropes: [
        { x: 760, top: 300, bottom: 560 }, { x: 1120, top: 300, bottom: 560 },
        { x: 140, top: 560, bottom: 820 }, { x: 1000, top: 560, bottom: 820 }, { x: 1300, top: 560, bottom: 820 },
        { x: 600, top: 820, bottom: 1080 }, { x: 1640, top: 820, bottom: 1080 },
      ],
      zones: [
        { name: 'The Spore Pools', color: '#9ff0e0', mobs: [] },
        { name: 'The Bramble Tangle', color: '#ffb8d0', from: 960, mobs: [] },
        { name: 'The Mole Burrows', color: '#e8c08a', from: 700, mobs: [] },
        { name: 'The Root Floor', color: '#9fd88a', from: 440, mobs: [] },
      ],
    }),
    height: 1120,
    look: { sky: ['#5a3a28', '#4a2e22', '#3a2430'], far: '#4a2e22', mid: '#4a3434', midTrim: '#6ab85a', painted: 'brambletunnels', floor: 'painted', islands: 'btRoot', ropes: 'root', ceiling: null, props: [], clouds: false, critters: ['firefly'], light: 'brambletunnels', drift: false },
    task: { kind: 'free', label: 'Free the trapped Sprouts' },
    rootfall: true,
    // the spore pools: press Up in their rising spores and float back up to the burrows
    updrafts: [{ x: 860, w: 70, top: 560, bottom: 1080, kind: 'spores' }, { x: 1380, w: 64, top: 560, bottom: 1080, kind: 'spores' }],
    portals: [
      { id: 'west', x: 60, y: 300, to: 'hollow2', toPortal: 'east' },
      { id: 'east', x: 1740, y: 1080, to: 'hollow4', toPortal: 'west', sealed: true },
    ],
    // (the Sprouts in their bramble cocoons: render/brambletunnels/ draws the cages here as those)
    objects: [{ kind: 'cage', x: 1000, y: 560 }, { kind: 'cage', x: 420, y: 820 }, { kind: 'cage', x: 1500, y: 820 }, { kind: 'cage', x: 400, y: 1080 }],
    npcs: [],
    // (Warden Nightquill's minions since 2026-12-01, one pack a floor, each disguised: Dudley curled up in a bramble
    // bush with only his belled tail out, Wicket hanging from a root wrapped in his wings; render/hollowlurk.js)
    spawns: [
      ...lurkAt('a', 450, 300, BUSH, POD, BUSH),
      ...lurkAt('b', 1460, 560, POD, BUSH, POD),
      ...lurkAt('c', 950, 820, BUSH, POD),
      ...lurkAt('d', 1180, 1080, BUSH, POD, BUSH),
    ],
  },

  // Warden Nightquill's Watch Loft (built 2026-11-30 in place of Tuskar's Boar Den, from the player's OK'd concept;
  // art in render/watchloft/): a watch post high inside the old tree's trunk where the owl warden keeps the
  // night watch over his sleep. Flat and open, her whole fight on its floor; the great knothole above it lets
  // her night in (moonlight, lights out, first light: map.nqNight, world/nightquill.js); Curfew sets its pools
  // of light at the three lantern posts (nqPosts).
  hollow4: {
    id: 'hollow4', name: "Nightquill's Watch Loft", theme: 'hollow', town: 'crag', dungeon: 'hollow',
    ...lay({
      width: 1400, ground: 540,
      ledges: [
        // (78 up: in a jump's sure reach, 86)
        // (her tall watch desk beside the door, never across the doorway; the low branch under her roost)
        { x: 172, y: 462, w: 140, noRope: true, style: 'nqDesk' },
        { x: 1084, y: 462, w: 190, noRope: true, style: 'nqPerch' },
      ],
      zones: [{ name: "Nightquill's Watch Loft", color: '#b8b0f0', mobs: [] }],
    }),
    look: { sky: ['#120c1a', '#261a24', '#3a2826'], far: '#261a24', mid: '#3a2826', midTrim: '#b8b0f0', painted: 'watchloft', floor: 'painted', islands: 'nqDesk', ropes: 'root', ceiling: null, clouds: false, props: [], critters: [], light: 'watchloft', drift: false },
    nqPosts: [380, 700, 1020],
    portals: [
      { id: 'west', x: 40, y: 540, to: 'hollow3', toPortal: 'east' },
      { id: 'east', x: 1360, y: 540, to: 'hollow5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'nightquill', x: 900, y: 540 }],
  },

  // The Root Gate (rebuilt 2026-11-29 for the Hollow's remake, from the player's OK'd concept:
  // render/rootgate/): the last climb before his heart, a tall cavern woven of his roots and lit amber
  // by the sap below, four levels by height: the Sap Pools (when she breathes in her sleep the sap rises
  // over the floor; sap lily pads float above it), the Root Stair, the Lantern Roots and the Gate Ledge,
  // where the great heartwood door into his heart stands (sap lily pads bob on the sap below: render/rootgate/), his sentence carved round it with its last
  // word still to come. The task: the three acorn keys, each the ball of a moss-stone guardian (the
  // Bramble Bears); beat one and its ball cracks open on its key; walk over it and it flies to its
  // keyhole in the door. A spore lift rises up the right side.
  hollow5: {
    id: 'hollow5', name: 'The Root Gate', theme: 'hollow', town: 'crag', dungeon: 'hollow',
    ...lay({
      width: 1600, ground: 1040, by: 'y',
      ledges: [
        { x: 560, y: 380, w: 480, noRope: true, style: 'rgShelf' },
        { x: 120, y: 560, w: 420, noRope: true, style: 'rgShelf' }, { x: 1060, y: 560, w: 480, noRope: true, style: 'rgShelf' },
        { x: 420, y: 740, w: 340, noRope: true, style: 'rgShelf' }, { x: 900, y: 700, w: 300, noRope: true, style: 'rgShelf' },
        { x: 80, y: 820, w: 280, noRope: true, style: 'rgShelf' }, { x: 1240, y: 820, w: 300, noRope: true, style: 'rgShelf' },
      ],
      ropes: [
        { x: 600, top: 380, bottom: 740 }, { x: 960, top: 380, bottom: 700 },
        { x: 480, top: 560, bottom: 740 }, { x: 1140, top: 560, bottom: 700 },
        { x: 200, top: 560, bottom: 820 }, { x: 1400, top: 560, bottom: 820 },
        { x: 300, top: 820, bottom: 1040 }, { x: 1300, top: 820, bottom: 1040 }, { x: 700, top: 740, bottom: 1040 },
      ],
      zones: [
        { name: 'The Sap Pools', color: '#ffc870', mobs: [] },
        { name: 'The Root Stair', color: '#e8c08a', from: 900, mobs: [] },
        { name: 'The Lantern Roots', color: '#ffd98a', from: 640, mobs: [] },
        { name: 'The Gate Ledge', color: '#9fd88a', from: 460, mobs: [] },
      ],
    }),
    height: 1080,
    look: { sky: ['#2a1e2a', '#4a2e22', '#8a5226'], far: '#4a2e22', mid: '#6a4428', midTrim: '#ffc870', painted: 'rootgate', floor: 'painted', islands: 'rgShelf', ropes: 'root', ceiling: null, props: [], clouds: false, critters: ['firefly'], light: 'rootgate', drift: false },
    task: { kind: 'keys', label: 'Find the acorn keys', count: 3 },
    flood: { every: 24, warn: 3, last: 7, damage: 40, name: 'She breathes in... the sap rises!' },
    updrafts: [{ x: 1500, w: 60, top: 560, bottom: 1040, kind: 'spores' }],
    portals: [
      { id: 'west', x: 40, y: 1040, to: 'hollow4', toPortal: 'east' },
      // (the heartwood door itself: render/rootgate/ draws it, shut and open)
      { id: 'east', x: 800, y: 380, to: 'hollow6', toPortal: 'west', sealed: true, bare: true, door: true, labelAt: 210 },
    ],
    objects: [],
    npcs: [],
    // (Mother Alder's minions since 2026-12-01: Lucette the lullaby firefly, and Cobnut the squirrel, who keeps
    // the acorn keys on his belt: each Cobnut drops one, three for the gate)
    // (each disguised too: Cobnut in a heap of acorns, his tail curling up behind it; Lucette as one of the room's
    // lantern pods, her glowing feelers peeking out; render/hollowlurk.js)
    spawns: [
      ...lurkAt('a', 1000, 1040, LANTERN, HEAP, LANTERN),
      ...lurkAt('b', 1050, 700, LANTERN, LANTERN),
      ...lurkAt('c', 330, 560, HEAP, LANTERN, LANTERN),
      ...lurkAt('d', 1300, 560, LANTERN, HEAP, LANTERN),
    ].map((sp) => (sp.mob === 'cobnut' ? { ...sp, key: true } : sp)),
  },

  // Heart of the Hollow (remade 2026-11-18): the round chamber under the great tree's glowing heart,
  // lit teal, ringed with two tiers of root shelves hung from the roots above: Mother Alder's (since
  // 2026-11-30, in place of Gnarlroot), the shelves the way up out of her Undergrowth.
  // The Heart of the Hollow (rebuilt 2026-11-30 for the Hollow's remake, from the player's OK'd concept:
  // render/alderheart/): Mother Alder's room, the hollow heart of the oldest tree on the island, where she sleeps
  // singing her lullaby a line a day. The little ones who sang her to sleep have gone (their beds in the wall
  // niches empty, the festival lanterns dark but two); their four singing seats are where her note stones light
  // (world/alder.js stoneSpots), and a lantern lights again for each line sung back to her (world/hollow.js).
  hollow6: {
    id: 'hollow6', name: 'Heart of the Hollow', theme: 'hollow', town: 'crag', dungeon: 'hollow',
    width: 1500, height: 420, groundY: G,
    // (her root balconies, every one a jump up from the last (80, in a jump's sure reach): the low ones up off the
    // floor (out of her brambles and Tuck In's quilt; the two in the middle carry singing seats), the middle ones
    // over them, the high ones flanking the knothole)
    platforms: [
      { x: 320, y: 300, w: 150, style: 'alBrace' }, { x: 520, y: 300, w: 160, style: 'alStem' },
      { x: 1040, y: 300, w: 160, style: 'alStem' }, { x: 1250, y: 300, w: 150, style: 'alBrace' },
      { x: 420, y: 220, w: 140, style: 'alHang' }, { x: 1160, y: 220, w: 140, style: 'alHang' },
      { x: 600, y: 140, w: 120, style: 'alHang' }, { x: 1000, y: 140, w: 120, style: 'alHang' },
    ],
    ropes: [],
    // (the little ones' singing seats: two on the floor, two on the low balconies in the middle)
    alSeats: [[480, G], [600, 300], [1120, 300], [1240, G]],
    // (the festival lanterns over the room: render/alderheart/, lit by world/hollow.js tickRoom)
    alLanterns: 12,
    look: { painted: 'alderheart', floor: 'painted', islands: 'alStem', ropes: 'root', ceiling: null, sky: ['#2a1810', '#58351e', '#b87a42'], far: '#58351e', mid: '#86532e', midTrim: '#f6cc88', props: [], clouds: false, critters: ['firefly'], light: 'alderheart', drift: false },
    deco: [],
    portals: [
      { id: 'west', x: 40, y: G, to: 'hollow5', toPortal: 'east', mouth: 29, labelAt: 118 },
      { id: 'out', x: 1450, y: G, to: 'hollow_gate', toPortal: 'start', label: 'Exit', sealed: true, mouth: 29, labelAt: 118 },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'alder', x: 860, y: G }],
  },
});


// ---------- Moonlit Manor (the levels 15-20 group dungeon, docs/design/moonlit-manor.md) ----------
//
// Each room has an idea of its own (world/manor.js runs them), and no two share a shape:
//   fountains   garden fountains spout on a beat and throw whoever stands in the basin up high
//   puzzle      the gallery's portraits turn; set all four to the family crest (`crest` shows it)
//   chandelier  the ballroom's middle, where its chandelier hangs (the Mirror Twins' fight mirrors across it)
//   storms      page storms blow through one floor of the library at a time
//   chase       the hallway's tea trolley rolls after the group; `doors` bar the way until their
//               levers are pulled

// What every manor room's look shares: moonlit violet, its own backdrop, the manor's own stone.
const MANOR_OUT = { skyline: 'manor', material: 'manorgarden', critters: ['firefly'], drift: 'mote', face: 'moon', light: 'dusk' };
const MANOR_IN = { skyline: 'manorhall', material: 'manor', critters: [], drift: 'mote', face: null, light: 'cave', ceiling: 'manor' };

Object.assign(MAPS, {
  // Manor Hill (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): the hill
  // the party climbs to Lady Marigold's manor, in three tiers by height. The Lane, out of Mossy Woods
  // along a moonlit stream and over the old humped stone bridge; a wide stone stair up to the Carriage
  // Court on its ivy-hung retaining wall (the round fountain with its little stone lady holding a
  // marigold, the pumpkin coach waiting a hundred years); a grand stair up to the Gate Terrace, where
  // the tall iron gates with the gold heart crest stand between lantern piers, Mr. Pumpkins keeps the
  // gate by his pumpkin-roofed lodge, and the manor looms behind against a huge moon. No monsters: the
  // group meets here before a run. The gates swing open as you come up to them. (render/manorgate/)
  manor_gate: {
    id: 'manor_gate', name: 'Manor Hill', theme: 'manor', town: 'harbor', world: { x: 262, y: 150 }, music: 'manor',
    ...lay({
      width: 1960, ground: 1000, by: 'x',
      // the lane (humped over the stream at the bridge), the first stair, the court, the grand stair, the terrace
      terrain: [[0, 1000], [240, 1000], [290, 994], [370, 990], [450, 994], [500, 1000], [620, 1000], [820, 830], [1220, 830], [1440, 640], [1960, 640]],
      ledges: [],
      zones: [
        { name: 'The Lane', color: '#c9a6ff', mobs: [] },
        { name: 'The Carriage Court', color: '#ffb36b', from: 820, mobs: [] },
        { name: 'The Gates', color: '#ffd88a', from: 1440, mobs: [] },
      ],
    }),
    height: 1090,
    look: {
      painted: 'manorgate', floor: 'painted', sky: ['#1e1846', '#4a3a88', '#b88cc4'], far: '#4a3a82', mid: '#5a4892', midTrim: '#c9a6ff', ...MANOR_OUT,
      material: 'manorhill', ropes: 'vine', clouds: false, stars: true, face: null, critters: [], props: [], light: 'manorhill',
    },
    deco: [],
    portals: [
      { id: 'start', x: 1600, y: 640, hidden: true },
      { id: 'south', x: 60, y: 1000, to: 'woods', toPortal: 'manor' },
      { id: 'door', x: 1680, y: 640, to: 'manor1', toPortal: 'start', label: 'Moonlit Manor', dungeon: 'manor', mouth: 29, labelAt: 196 },
    ],
    npcs: [{ id: 'pumpkins', x: 1545 }],
    spawns: [],
    nodes: [{ x: 560, y: 1000, kind: 'herb' }, { x: 870, y: 830, kind: 'night' }, { x: 1500, y: 640, kind: 'fiber' }],
  },

  // The Moonlit Garden (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): a tall
  // garden in four tiers by height, climbed in a switchback. Each tier's fountain sleeps until its
  // lantern is lit; then water pours down the wall into its basin and it keeps the waltz, three lilies
  // on its rim opening one to a beat, and on three it jets up and carries whoever stands in the basin up
  // to the next terrace (world/manor.js; the bots ride it too, world/nav.js). The Lantern Walk under
  // rose arbours, the Rose Terrace of moonflowers and clipped topiaries, the Cascade with its bandstand
  // where the instruments play themselves, the Front Steps under the manor's lit front, its door into the
  // Portrait Gallery. (render/moongarden/)
  manor1: {
    id: 'manor1', name: 'The Moonlit Garden', theme: 'manor', town: 'harbor', dungeon: 'manor', ownLight: true,
    ...lay({
      width: 1600, ground: 1000, by: 'y',
      ledges: [
        { x: 200, y: 830, w: 1320, noRope: true, style: 'mgTier' },
        { x: 120, y: 660, w: 1300, noRope: true, style: 'mgTier' },
        { x: 400, y: 490, w: 980, noRope: true, style: 'mgTier' },
      ],
      zones: [
        { name: 'The Lantern Walk', color: '#ffd88a', mobs: [] },
        { name: 'The Rose Terrace', color: '#ffb3cf', from: 840, mobs: [] },
        { name: 'The Cascade', color: '#8fd8e8', from: 670, mobs: [] },
        { name: 'The Front Steps', color: '#c9a6ff', from: 500, mobs: [] },
      ],
    }),
    height: 1080,
    look: {
      painted: 'moongarden', floor: 'painted', sky: ['#1a1640', '#3a3274', '#7a5aa0'], far: '#3a3070', mid: '#2e4a52', midTrim: '#9ad8a0', ...MANOR_OUT,
      material: 'manorhill', ropes: 'vine', clouds: false, stars: true, face: null, critters: [], props: [], light: 'manorhill',
    },
    deco: [],
    task: { kind: 'light', object: 'lantern', label: 'Light the garden lanterns' },
    // (`lantern`: which of the room's lanterns wakes it)
    fountains: [{ x: 1390, y: 1000, lantern: 0 }, { x: 290, y: 830, lantern: 1 }, { x: 1310, y: 660, lantern: 2 }],
    portals: [
      { id: 'out', x: 50, y: 1000, to: 'manor_gate', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 110, y: 1000, hidden: true },
      { id: 'east', x: 890, y: 490, to: 'manor2', toPortal: 'west', sealed: true, mouth: 29, labelAt: 120 },
    ],
    objects: [{ kind: 'lantern', x: 560, y: 1000 }, { kind: 'lantern', x: 1240, y: 830 }, { kind: 'lantern', x: 1170, y: 660 }],
    npcs: [],
    spawns: [
      // (2026-11-29: the garden's own residents, a pack a terrace, waiting as hedge balls and lamps)
      ...lurkAt('a', 900, 1000, HEDGE, LAMP, HEDGE),
      ...lurkAt('b', 760, 830, HEDGE, HEDGE, HEDGE),
      ...lurkAt('c', 640, 660, LAMP, HEDGE, LAMP),
      ...lurkAt('d', 640, 490, LAMP, HEDGE, LAMP),
    ],
  },


  // The Portrait Gallery (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): a
  // tall wine-red hall on four floors round an open atrium, where the great family portrait hangs: the
  // family of the house, each holding a keepsake (moon, rose, key, teacup; who holds which, new each
  // run). Each of them has a portrait of their own, one on each floor, that turns through the
  // keepsakes; set each to what they hold in the great portrait. A portrait checks itself a moment
  // after it's last turned: right, the sitter smiles and it locks; wrong, they pout, a ghost maid steps
  // out of the frame, and the picture jumbles (world/manor.js). Up the floors by red velvet bell-pull
  // cords; across the atrium on big paintings gliding along their picture rails. (render/gallery/)
  manor2: {
    id: 'manor2', name: 'The Portrait Gallery', theme: 'manor', town: 'harbor', dungeon: 'manor',
    ...lay({
      width: 1400, ground: 1120, by: 'y',
      ledges: [
        { x: 60, y: 940, w: 480, noRope: true, style: 'gbBalcony' }, { x: 860, y: 940, w: 480, noRope: true, style: 'gbBalcony' },
        { x: 60, y: 760, w: 480, noRope: true, style: 'gbBalcony' }, { x: 860, y: 760, w: 480, noRope: true, style: 'gbBalcony' },
        { x: 60, y: 580, w: 480, noRope: true, style: 'gbBalcony' }, { x: 860, y: 580, w: 480, noRope: true, style: 'gbBalcony' },
        // (the gliding paintings across the atrium, one on each floor)
        { x: 500, y: 940, w: 110, drift: { dx: 260, period: 9 }, style: 'gbGlider' },
        { x: 500, y: 760, w: 110, drift: { dx: 260, period: 10 }, style: 'gbGlider' },
        { x: 500, y: 580, w: 110, drift: { dx: 260, period: 9.5 }, style: 'gbGlider' },
      ],
      ropes: [{ x: 500, top: 940, bottom: 1120 }, { x: 900, top: 760, bottom: 940 }, { x: 110, top: 580, bottom: 760 }],
      zones: [
        { name: 'The Entrance Hall', color: '#c9a6ff', mobs: [] },
        { name: 'The Long Gallery', color: '#ffb3cf', from: 950, mobs: [] },
        { name: 'The Family Wing', color: '#ffd88a', from: 770, mobs: [] },
        { name: 'The Upper Landing', color: '#ffc8a0', from: 590, mobs: [] },
      ],
    }),
    height: 1160,
    look: { sky: ['#1e1426', '#3a1a30', '#5a2440'], far: '#3a1a30', mid: '#5a2440', midTrim: '#ffd36b', ...MANOR_IN, painted: 'gallery', floor: 'painted', ropes: 'velvet', ceiling: null, skyline: 'gallery', clouds: false, props: [] },
    task: { kind: 'light', object: 'portrait', label: 'Match the portraits to the family' },
    puzzle: true,
    portals: [
      { id: 'west', x: 50, y: 1120, to: 'manor1', toPortal: 'east' },
      { id: 'east', x: 1290, y: 580, to: 'manor3', toPortal: 'west', sealed: true },
    ],
    // (`slot`: which of the family it is, its place in the great portrait, left to right)
    objects: [
      { kind: 'portrait', slot: 0, x: 300, y: 1120 }, { kind: 'portrait', slot: 1, x: 1100, y: 940 },
      { kind: 'portrait', slot: 2, x: 300, y: 760 }, { kind: 'portrait', slot: 3, x: 1100, y: 580 },
    ],
    npcs: [],
    spawns: [
      // (2026-11-29: maids in picture frames, brides in candle alcoves, Pinsworth in his sewing box;
      // a pack a floor, swapping sides, clear of the portraits)
      ...lurkAt('a', 800, 1120, FRAME, ALCOVE, FRAME),
      ...lurkAt('b', 300, 940, SEWING, FRAME),
      ...lurkAt('c', 1100, 760, ALCOVE, SEWING),
      ...lurkAt('d', 330, 580, FRAME, SEWING, FRAME),
    ],
  },


  // The Mirrored Ballroom (2026-11-28, remade with the Mirror Twins: render/twins/room.js): Rondo's
  // black-and-white marble floor below, Minuet's lilac marble floor overhead (she hangs from it), mirrors
  // and moonlit windows down the back wall, the great ruby clock stopped at twelve; a gilt balcony each
  // side reached by marble pedestals; the chandelier's crown is the little ledge up in the dome.
  manor3: {
    id: 'manor3', name: 'The Ballroom', theme: 'manor', town: 'harbor', dungeon: 'manor',
    width: 1500, height: 420, groundY: G,
    platforms: [
      { x: 80, y: 260, w: 220, style: 'twBalcony', noProps: true }, { x: 1200, y: 260, w: 220, style: 'twBalcony', noProps: true },
      { x: 340, y: 310, w: 100, style: 'twPlinth', noProps: true }, { x: 1060, y: 310, w: 100, style: 'twPlinth', noProps: true },
      { x: 700, y: 170, w: 100, style: 'twCrown', noProps: true },
    ],
    // The chandelier's chain: climb it to the ledge in the dome (the room's secret).
    ropes: [{ x: 750, top: 170, bottom: G }],
    look: { sky: ['#2a1e4e', '#5a3a86', '#c48ad0'], far: '#40306a', mid: '#6a4a96', midTrim: '#ffd36b', ...MANOR_IN, skyline: 'mirrorball', ceiling: null },
    chandelier: { x: 750 },
    portals: [
      { id: 'west', x: 40, y: G, to: 'manor2', toPortal: 'east' },
      { id: 'east', x: 1460, y: G, to: 'manor4', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'waltzrondo', x: 690, y: G, pack: 'pair' }, { mob: 'waltzminuet', x: 810, y: G, pack: 'pair' }],
  },

  // The Library (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): four floors of
  // shelves to the ceiling round a tall hall, rolling ladders on brass rails between them, a great round
  // window at the top. The Reading Room (a fireplace, armchairs, green reading lamps, the globe), the
  // Stacks, the Map Room's long walk across the hall, the Rare Books under the window. Three lost books
  // flap about the shelves, each its own colour and sign: catch one as it settles and it follows you;
  // carry it to its own glowing gap on a shelf (`gap`) and shelve it. Page storms blow across a floor
  // from a window banging open: a book you carry is blown out of your hands unless you brace (hold
  // Down). (world/manor.js; render/library/)
  manor4: {
    id: 'manor4', name: 'The Library', theme: 'manor', town: 'harbor', dungeon: 'manor',
    ...lay({
      width: 1500, ground: 1100, by: 'y',
      ledges: [
        { x: 60, y: 920, w: 560, noRope: true, style: 'lbWalk' }, { x: 880, y: 920, w: 560, noRope: true, style: 'lbWalk' },
        { x: 200, y: 740, w: 1100, noRope: true, style: 'lbWalk' },
        { x: 60, y: 560, w: 580, noRope: true, style: 'lbWalk' }, { x: 860, y: 560, w: 580, noRope: true, style: 'lbWalk' },
      ],
      ropes: [
        { x: 560, top: 920, bottom: 1100, ladder: true }, { x: 300, top: 740, bottom: 920, ladder: true }, { x: 940, top: 740, bottom: 920, ladder: true },
        { x: 250, top: 560, bottom: 740, ladder: true }, { x: 1250, top: 560, bottom: 740, ladder: true },
      ],
      zones: [
        { name: 'The Reading Room', color: '#ffd88a', mobs: [] },
        { name: 'The Stacks', color: '#c9a6ff', from: 930, mobs: [] },
        { name: 'The Map Room', color: '#9ad8a0', from: 750, mobs: [] },
        { name: 'The Rare Books', color: '#8fd8e8', from: 570, mobs: [] },
      ],
    }),
    height: 1140,
    look: { sky: ['#1e140e', '#3a2618', '#4a3020'], far: '#3a2618', mid: '#4a3020', midTrim: '#ffd36b', ...MANOR_IN, painted: 'library', floor: 'painted', ropes: 'library', ceiling: null, skyline: 'library', clouds: false, props: [], light: 'library' },
    task: { kind: 'light', object: 'book', label: 'Shelve the lost books' },
    storms: true,
    portals: [
      { id: 'west', x: 40, y: 1100, to: 'manor3', toPortal: 'east' },
      { id: 'east', x: 1400, y: 560, to: 'manor5', toPortal: 'west', sealed: true },
    ],
    // (`sign`: which book it is, 0 the rose, 1 the moon, 2 the star; `gap`: where on the shelves it goes)
    objects: [
      { kind: 'book', sign: 0, x: 380, y: 920, dx: 60, period: 7, gap: [1180, 560] },
      { kind: 'book', sign: 1, x: 1080, y: 740, dx: 70, period: 8, gap: [180, 920] },
      { kind: 'book', sign: 2, x: 1000, y: 1100, dx: 60, period: 6.5, gap: [440, 740] },
    ],
    npcs: [],
    spawns: [
      // (2026-11-29: hermits in teacups by the fire and in the Map Room, maids in the dust on the
      // shelves; a pack a floor, clear of the books' gaps)
      ...lurkAt('a', 700, 1100, CUP, DUST, CUP),
      ...lurkAt('b', 1160, 920, DUST, CUP, DUST),
      ...lurkAt('c', 760, 740, CUP, DUST, CUP),
      ...lurkAt('d', 380, 560, DUST, CUP, DUST),
    ],
  },


  // The Endless Hallway (its corridor rebuilt 2026-11-28 for the manor's rework, from the player's OK'd
  // concept; Madame Velvet's own hall at the end, from x 2930, is hers and stays): three halls, each its
  // own look, the Portrait Corridor, the Clock Corridor, the Linen Corridor, run end to end with Madame
  // Velvet's tea trolley rolling after the group and plates flying. Low things to hop over on the way
  // (a footstool, a rolled rug, a fallen chair, a laundry basket, a toppled clock, a pile of linen: the
  // trolley rumbles over them); each hall's door shut until its lever is pulled, up a few steps on a
  // little landing; beside each door a tall mirror showing the hall again and again, endlessly.
  // (render/hallway/; the chase, world/manor.js)
  manor5: {
    id: 'manor5', name: 'The Endless Hallway', theme: 'manor', town: 'harbor', dungeon: 'manor',
    width: 3600, height: 420, groundY: G,
    // (the obstacles are steps in the floor you hop, the landings rise and fall in slopes: keep with
    // render/hallway/ HOPS and LANDINGS)
    terrain: [
      [0, G], [380, G], [380, G - 22], [406, G - 22], [406, G], [600, G], [600, G - 16], [680, G - 16], [680, G],
      [820, G], [820, G - 26], [866, G - 26], [866, G], [970, G], [1000, G - 40], [1110, G - 40], [1140, G],
      [1380, G], [1380, G - 24], [1430, G - 24], [1430, G], [1600, G], [1600, G - 22], [1626, G - 22], [1626, G],
      [1780, G], [1780, G - 20], [1852, G - 20], [1852, G], [1890, G], [1920, G - 40], [2030, G - 40], [2060, G],
      [2230, G], [2230, G - 24], [2280, G - 24], [2280, G], [2440, G], [2440, G - 22], [2500, G - 22], [2500, G],
      [2600, G], [2600, G - 16], [2670, G - 16], [2670, G], [2690, G], [2720, G - 40], [2790, G - 40], [2820, G], [3600, G],
    ],
    // (her end of the hall, render/velvet/room.js: the sideboard, the plate shelf over the clock, the
    // linen press, whose tops you stand on)
    platforms: [{ x: 3010, y: 318, w: 110, style: 'vvSideboard', noProps: true }, { x: 3146, y: 252, w: 104, style: 'vvShelf', noProps: true }, { x: 3450, y: 300, w: 90, style: 'vvPress', noProps: true }],
    ropes: [],
    look: { sky: ['#1e1838', '#3e2e60', '#7a5aa0'], far: '#36284e', mid: '#5a3e6a', midTrim: '#ffb3cf', ...MANOR_IN, skyline: 'hallway', painted: 'hallway', floor: 'painted', clouds: false, props: [] },
    task: { kind: 'light', object: 'lever', label: 'Pull the door levers' },
    // (her end of the hall is drawn as a set, render/velvet/room.js: its floor kept bare)
    propClear: [[0, 3620]],
    chase: { start: 300, from: -40, to: 3000, speed: 80, speedUp: 4, top: 128, damage: 120, plates: 3.6 },
    doors: [{ x: 1180, lever: 0 }, { x: 2100, lever: 1 }, { x: 2860, lever: 2 }],
    portals: [
      { id: 'west', x: 40, y: G, to: 'manor4', toPortal: 'east' },
      { id: 'east', x: 3560, y: G, to: 'manor6', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'lever', x: 1055, y: G - 40 }, { kind: 'lever', x: 1975, y: G - 40 }, { kind: 'lever', x: 2755, y: G - 40 }],
    npcs: [],
    spawns: [{ mob: 'velvet', x: 3330, y: G }],
  },


  // The Moonlit Rooftop: the slate roof under a moon far too big, chimneys to stand on, a
  // weathervane at the top. Lady Marigold is waiting, and at a little tea table by the far chimney
  // her one guest, Elder Sakura, who got lost in her ballroom on festival night (render/manor.js).
  manor6: {
    id: 'manor6', name: 'The Moonlit Rooftop', theme: 'manor', town: 'harbor', dungeon: 'manor', ownLight: true,
    width: 1600, height: 420, groundY: G,
    platforms: [
      { x: 230, y: 296, w: 74 }, { x: 560, y: 300, w: 74 }, { x: 966, y: 300, w: 74 }, { x: 1296, y: 296, w: 74 },
      { x: 760, y: 220, w: 80 },
    ],
    // The weathervane's pole, up to the little platform at its foot (the room's secret).
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { painted: 'manorroof', sky: ['#1a1e4e', '#3a3a86', '#a890d8'], far: '#2e2e66', mid: '#4a4a86', midTrim: '#ffd36b', ...MANOR_OUT, material: 'slate', face: null, bigMoon: true,
      // On the roof (remade 2026-11-18): every ledge is the cap of a brick chimney standing up out of
      // the slates (the tall one carries the weathervane); behind, the manor's other roofs under the
      // big moon and the party's sky lanterns rising; cats up here instead of the hall's candles.
      islands: 'chimney', clouds: false, props: ['cat', 'lantern'], ledgeProp: null },
    portals: [
      { id: 'west', x: 40, y: G, to: 'manor5', toPortal: 'east' },
      { id: 'out', x: 1560, y: G, to: 'manor_gate', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    teaParty: { x: 1420 },
    spawns: [{ mob: 'marigold', x: 800, y: G }],
  },
});

// ---------- Sunken Aquarium Palace (the levels 20-25 group dungeon, docs/design/aquarium-palace.md) ----------
//
// A dive: every room deeper and darker than the last. Each has an idea of its own (world/aquarium.js
// runs them):
//   updrafts (kind 'bubbles')  bubble lifts: press Up in one to rise
//   currents   [{ x1, x2, y, dir, every, last }]: a floor's water flows one way for `last` seconds
//              every `every` seconds, carrying whoever is on it
//   clams      objects of kind 'clam' with a `mark`: the bell rings an order; open them in it
//   burrows    [x, x]: the moray sisters' holes in the grotto walls
//   flood      (as in the Hollow) the tide surging up the abyss: `color: 'sea'` draws it as water

const SEA_LOOK = { skyline: 'reef', material: 'reef', critters: [], drift: 'bubble', face: null, light: 'cave', ceiling: false };


Object.assign(MAPS, {
  // Tidepool Pier: a little pier off the east end of Pastel Harbor, over water glowing from below,
  // where Marina the diver keeps her bubble charm and finds groups. (Remade 2026-11-18: the palace's
  // domes glow up through the sea behind: render/aquapalace.js. Its makeover 2026-11-20,
  // render/gateart.js: the boards of the pier underfoot, Marina's dive shop on the quay with a roof
  // deck to climb to by the crates, and at the pier's end a timber crane over a big brass diving bell
  // resting on the boards, its hatch open: the way down.)
  tidepool_pier: {
    id: 'tidepool_pier', name: 'Tidepool Pier', theme: 'harbor', town: 'harbor', world: { x: 236, y: 214 }, music: 'aquarium',
    width: 1200, height: 420, groundY: G,
    look: { painted: 'tidepier', sky: ['#5a8ad8', '#9ac8e8', '#ffd8c0'], far: '#6a9ad0', mid: '#ffffff', midTrim: '#8fd3ff', skyline: 'sea', light: 'dusk', critters: ['gull'], material: 'dockwood' },
    // The crates and the dive shop's roof deck (drawn with them).
    platforms: [{ x: 342, y: G - 56, w: 28, bare: true }, { x: 410, y: G - 120, w: 160, bare: true }],
    ropes: [],
    deco: [['signpost', 160], ['quaycrates', 370, 0], ['diveshop', 500, 0], ['shellpile', 700, 0], ['bellcrane', 1060, 0]],
    portals: [
      { id: 'start', x: 640, y: G, hidden: true },
      { id: 'west', x: 50, y: G, to: 'harbor', toPortal: 'pier' },
      { id: 'door', x: 1060, y: G, to: 'aquarium1', toPortal: 'start', label: 'Sunken Aquarium Palace', dungeon: 'aquarium', mouth: 29, labelAt: 160 },
    ],
    lamps: [{ x: 1060, y: 230 }, { x: 500, y: 300 }],
    npcs: [{ id: 'marina', x: 860 }],
    spawns: [],
  },

  // The Coral Gate: down the palace's outer wall, floor by floor, from the surface gate to the sea
  // floor. Bubble lifts carry you back up; three lantern corals to light on the way down. (Remade
  // 2026-11-18: every floor a coral shelf on coral trunks rooted below; the palace wall behind with
  // its towers, shell domes and lit portholes, the light from the surface slanting down.)
  aquarium1: {
    id: 'aquarium1', name: 'The Coral Gate', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
    ...lay({
      width: 1600, ground: 1100, by: 'y',
      ledges: [
        { x: 40, y: 300, w: 700 }, { x: 900, y: 420, w: 660 }, { x: 100, y: 560, w: 760 },
        { x: 960, y: 700, w: 600 }, { x: 60, y: 840, w: 820 }, { x: 980, y: 960, w: 580 },
        { x: 1440, y: 280, w: 110 },
      ],
      zones: [
        { name: 'The Sea Floor', color: '#5ac8c8', mobs: [], look: { sky: ['#0e2e4e', '#1a4a6e', '#2a6a8a'] } },
        { name: 'The Coral Wall', color: '#ff9ab8', from: 900, mobs: [], look: { sky: ['#1a4a6e', '#2a6a8a', '#4a9ab0'] } },
        { name: 'The Surface Gate', color: '#9fe8ff', from: 520, mobs: [], look: { sky: ['#3a8ab0', '#6ab8d0', '#bfe6f0'] } },
      ],
    }),
    look: { painted: 'aquagate', sky: ['#1a4a6e', '#2a6a8a', '#4a9ab0'], far: '#1e5a7a', mid: '#2a7a8a', midTrim: '#ff9ab8', ...SEA_LOOK, material: 'seasand', islands: 'coral', props: [] },
    deco: [
      ['kelpclump', 200, 0, 1100], ['coralclump', 380, 0, 1100], ['shellpile', 700, 0, 1100], ['coralclump', 820, 1, 1100], ['kelpclump', 1300, 2, 1100], ['coralclump', 1460, 2, 1100],
      ['coralclump', 640, 2, 840], ['shellpile', 1400, 0, 960], ['kelpclump', 1060, 1, 700], ['shellpile', 200, 0, 560], ['coralclump', 1300, 1, 420],
    ],
    task: { kind: 'light', object: 'coral', label: 'Light the lantern corals' },
    updrafts: [{ x: 1500, w: 56, top: 280, bottom: 420, kind: 'bubbles' }, { x: 920, w: 56, top: 560, bottom: 1100, kind: 'bubbles' }],
    portals: [
      { id: 'out', x: 50, y: 300, to: 'tidepool_pier', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 120, y: 300, hidden: true },
      { id: 'east', x: 1540, y: 1100, to: 'aquarium2', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'coral', x: 300, y: 560 }, { kind: 'coral', x: 1200, y: 700 }, { kind: 'coral', x: 500, y: 1100 }],
    npcs: [],
    spawns: [
      ...packAt('a', 1200, 420, 'jellymaid', 'stardancer'),
      ...packAt('b', 560, 560, 'pearldiver', 'jellymaid', 'stardancer'),
      ...packAt('c', 420, 840, 'jellymaid', 'pearldiver', 'stardancer'),
      ...packAt('d', 1280, 960, 'stardancer', 'jellymaid'),
      ...packAt('e', 1060, 1100, 'pearldiver', 'jellymaid', 'stardancer'),
    ],
  },

  // The Kelp Gardens: a long swim through the palace gardens, the sea floor below and a path along
  // the kelp tops above. Currents sweep a floor at a time; a bubble lift at the far end leads up to
  // a hidden grotto. (Remade 2026-11-18: the upper path is sea rocks crowned with kelp, standing on
  // boulder pillars; a kelp forest sways behind under the garden's glass dome.)
  aquarium2: {
    id: 'aquarium2', name: 'The Kelp Gardens', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
    ...lay({
      width: 2800, ground: 700,
      ledges: [{ x: 300, y: 560, w: 500 }, { x: 950, y: 560, w: 600 }, { x: 1700, y: 560, w: 700 }, { x: 2640, y: 420, w: 120 }],
      zones: [
        { name: 'The Kelp Shallows', color: '#7fd8a8', mobs: [] },
        { name: 'The Seagrass Meadow', color: '#9fe8d8', from: 1400, mobs: [] },
      ],
    }),
    look: { painted: 'aquakelp', sky: ['#0e3a4a', '#1a5a5a', '#3a8a7a'], far: '#1a4a4a', mid: '#2a6a5a', midTrim: '#7fd8a8', ...SEA_LOOK, material: 'seasand', islands: 'kelprock', props: [] },
    deco: [
      ['kelpclump', 150, 0, 700], ['coralclump', 440, 0, 700], ['shellpile', 700, 0, 700], ['kelpclump', 880, 1, 700], ['coralclump', 1300, 1, 700],
      ['kelpclump', 1620, 2, 700], ['shellpile', 1900, 0, 700], ['coralclump', 2120, 2, 700], ['kelpclump', 2460, 0, 700],
    ],
    currents: [{ x1: 120, x2: 1350, y: 700, dir: 1, every: 7, last: 4 }, { x1: 1500, x2: 2600, y: 560, dir: -1, every: 8, last: 4 }],
    updrafts: [{ x: 2700, w: 56, top: 420, bottom: 700, kind: 'bubbles' }],
    portals: [
      { id: 'west', x: 40, y: 700, to: 'aquarium1', toPortal: 'east' },
      { id: 'east', x: 2560, y: 700, to: 'aquarium3', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [
      ...packAt('a', 700, 700, 'seahorseknight', 'stardancer', 'jellymaid'),
      ...packAt('b', 560, 560, 'octoscholar', 'seahorseknight'),
      ...packAt('c', 1250, 560, 'jellymaid', 'stardancer', 'octoscholar'),
      ...packAt('d', 1700, 700, 'seahorseknight', 'octoscholar', 'seahorseknight'),
      ...packAt('e', 2050, 560, 'stardancer', 'jellymaid', 'seahorseknight'),
    ],
  },

  // The Pearl Vault: three floors of giant clams. The tide bell rings an order as you come in (a
  // new one each run); open the four clams in it. A wrong one snaps them all shut. (Remade
  // 2026-11-18: the galleries are Queen Coralie's display tanks on sea-glass stands; the walls are
  // shelves of little tanks and pearls between arched windows on the deep.)
  aquarium3: {
    id: 'aquarium3', name: 'The Pearl Vault', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
    ...lay({
      width: 1300, ground: 860, by: 'y',
      ledges: [{ x: 420, y: 700, w: 460 }, { x: 100, y: 540, w: 400 }, { x: 800, y: 540, w: 400 }, { x: 580, y: 420, w: 140 }],
      zones: [
        { name: 'The Vault Floor', color: '#ffe6f2', mobs: [] },
        { name: 'The Pearl Galleries', color: '#bfeeff', from: 620, mobs: [] },
      ],
    }),
    look: { painted: 'aquahall', hall: 'vault', sky: ['#1a2a5a', '#2a4a7a', '#6a8ac0'], far: '#22346a', mid: '#3a5a8a', midTrim: '#ffe6f2', ...SEA_LOOK },
    task: { kind: 'light', object: 'clam', label: 'Open the clams in the bell\'s order' },
    bell: { x: 650, y: 420 },
    portals: [
      { id: 'west', x: 40, y: 860, to: 'aquarium2', toPortal: 'east' },
      { id: 'east', x: 1160, y: 540, to: 'aquarium4', toPortal: 'west', sealed: true },
    ],
    objects: [
      { kind: 'clam', mark: 'Conch', x: 300, y: 860 }, { kind: 'clam', mark: 'Star', x: 1000, y: 860 },
      { kind: 'clam', mark: 'Pearl', x: 650, y: 700 }, { kind: 'clam', mark: 'Wave', x: 300, y: 540 },
    ],
    npcs: [],
    spawns: [
      ...packAt('a', 650, 860, 'octoscholar', 'pearldiver', 'seahorseknight'),
      ...packAt('b', 760, 700, 'pearldiver', 'octoscholar'),
      ...packAt('c', 1000, 540, 'seahorseknight', 'pearldiver', 'octoscholar'),
    ],
  },

  // The Moray Grotto: a cave riddled with holes, a burrow in each wall. The sisters wait.
  aquarium4: {
    id: 'aquarium4', name: 'The Moray Grotto', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
    width: 1500, height: 420, groundY: G,
    platforms: [{ x: 300, y: 300, w: 140 }, { x: 1060, y: 300, w: 140 }, { x: 650, y: 300, w: 200 }],
    ropes: [],
    // A sea cave under the palace, not one of its halls: dark sea rock all round, crystals and weed.
    look: { sky: ['#0a2232', '#163848', '#2a5a62'], far: '#14343e', mid: '#1e4650', midTrim: '#7fe6d6', ...SEA_LOOK, skyline: 'crystals', material: 'searock' },
    burrows: [120, 1380],
    portals: [
      { id: 'west', x: 40, y: G, to: 'aquarium3', toPortal: 'east' },
      { id: 'east', x: 1460, y: G, to: 'aquarium5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'moraymurri', x: 120, y: G, pack: 'twins' }, { mob: 'morayena', x: 1380, y: G, pack: 'twins' }],
  },

  // The Ink Abyss: a deep shaft of ledges, the tide surging up it now and then. Lady Abyssia waits
  // at the bottom in her ink. (Remade 2026-11-18: basalt ledges on basalt columns, glowing with
  // anemones; far back in the dark a great sleepy whale drifts by, and jellies rise glowing.)
  aquarium5: {
    id: 'aquarium5', name: 'The Ink Abyss', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
    ...lay({
      width: 1400, ground: 900, by: 'y',
      ledges: [
        { x: 80, y: 820, w: 260 }, { x: 1060, y: 820, w: 260 }, { x: 420, y: 750, w: 200 }, { x: 780, y: 750, w: 200 },
        { x: 120, y: 680, w: 240 }, { x: 1040, y: 680, w: 240 }, { x: 560, y: 620, w: 280 },
      ],
      zones: [
        { name: 'The Ink Floor', color: '#8a6ad8', mobs: [] },
        { name: 'The Shaft', color: '#5ae0c8', from: 780, mobs: [] },
      ],
    }),
    look: { painted: 'aquaabyss', sky: ['#0a0e2a', '#14183e', '#2a2a5a'], far: '#121836', mid: '#1e244a', midTrim: '#5ae0c8', ...SEA_LOOK, material: 'abyssfloor', islands: 'abyss', props: [] },
    flood: { every: 24, warn: 3, last: 6, damage: 70, color: 'sea', name: 'The Tide Surges!' },
    portals: [
      { id: 'west', x: 40, y: 900, to: 'aquarium4', toPortal: 'east' },
      { id: 'east', x: 1360, y: 900, to: 'aquarium6', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'abyssia', x: 700, y: 900 }],
  },

  // The Throne of Tides: the great throne room on the sea floor, two sea-glass pillars to stand on,
  // the coral throne at the back. Queen Coralie holds court on it, among her tanks. (Remade 2026-11-18: the ledges are
  // display tanks on stands, the walls lined with tanks, and behind the throne the biggest tank of
  // all.)
  aquarium6: {
    id: 'aquarium6', name: 'The Throne of Tides', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 300, y: 300, w: 90 }, { x: 1210, y: 300, w: 90 }, { x: 560, y: 300, w: 90 }, { x: 950, y: 300, w: 90 }, { x: 760, y: 220, w: 80 }],
    // The throne's banner rope, up to a ledge over the throne (the room's secret).
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { painted: 'aquahall', hall: 'throne', sky: ['#0e2a4e', '#1e4a7a', '#5a9ad0'], far: '#183a66', mid: '#2a5a8a', midTrim: '#ff9ab8', ...SEA_LOOK },
    portals: [
      { id: 'west', x: 40, y: G, to: 'aquarium5', toPortal: 'east' },
      { id: 'out', x: 1560, y: G, to: 'tidepool_pier', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'coralie', x: 800, y: G }],
  },
});

// ---------- Clockwork Carnival (the levels 25-30 group dungeon, docs/design/clockwork-carnival.md) ----------
//
// A loop round the rides. Each room has an idea of its own (world/carnival.js runs them):
//   drifting ledges  the carousel horses, riding back and forth
//   springs (kind 'spring')  the Funhouse's springboards
//   coaster    { every, speed, damage }: the coaster runs the ground track, one way then the other
//   conveyors  [{ x1, x2, y, dir }]: belts that carry whoever stands on them
//   trapezes   [x]: where Leonie swings above the ring (drawn)

const FAIR_OUT = { skyline: 'carnival', material: 'carnival', critters: ['firefly'], drift: 'confetti', face: 'moon', light: 'dusk', stars: true };
const FAIR_IN = { skyline: 'bigtop', material: 'carnival', critters: [], drift: 'confetti', face: null, light: 'cave' };


Object.assign(MAPS, {
  // The Carnival Gates: past the last torii of the Fox Shrine Path, a striped arch strung with
  // lights where Tock, a runaway tin soldier, finds groups. (Remade 2026-11-18, Chapter 6, like the
  // rooms inside: render/fairground.js. Its makeover 2026-11-20, render/gateart.js: a clockwork
  // ticket kiosk, its wind-up key turning, and a carousel of bobbing horses; the kiosk's roof is the
  // step up onto the carousel's canopy.)
  carnival_gate: {
    id: 'carnival_gate', name: 'Carnival Gates', theme: 'carnival', town: 'grove', world: { x: 400, y: 104 }, music: 'carnival',
    width: 1200, height: 420, groundY: G,
    look: { sky: ['#2a2a6a', '#7a4aa8', '#ff9ab8'], far: '#4a3a8a', mid: '#6a4aa8', midTrim: '#ffd36b', ...FAIR_OUT, painted: 'fairgate', islands: 'booth', props: [], ledgeProp: null },
    // The kiosk's roof and the carousel's canopy (drawn with them).
    platforms: [{ x: 426, y: G - 80, w: 88, bare: true }, { x: 530, y: G - 160, w: 220, bare: true }],
    ropes: [],
    deco: [['signpost', 160], ['popcorncart', 270], ['windkiosk', 470, 0], ['carousel', 640, 0], ['balloonstand', 800, 1], ['fairarch', 1060]],
    lamps: [{ x: 640, y: 250 }, { x: 470, y: 330 }],
    portals: [
      { id: 'start', x: 640, y: G, hidden: true },
      { id: 'west', x: 50, y: G, to: 'shrine', toPortal: 'carnival' },
      { id: 'door', x: 1060, y: G, to: 'carnival1', toPortal: 'start', label: 'Clockwork Carnival', dungeon: 'carnival' },
    ],
    npcs: [{ id: 'tock', x: 860 }],
    spawns: [],
  },

  // The Midway: a long avenue of stalls with the carousel in the middle. Its horses ride back and
  // forth at two heights, carrying you up to the high stalls; wind the three music boxes.
  carnival1: {
    id: 'carnival1', name: 'The Midway', theme: 'carnival', town: 'grove', dungeon: 'carnival',
    ...lay({
      width: 2600, ground: 600,
      ledges: [
        { x: 900, y: 520, w: 90, style: 'pony', drift: { dx: 150, period: 6 } }, { x: 1460, y: 520, w: 90, style: 'pony', drift: { dx: 220, period: 7 } },
        { x: 1150, y: 440, w: 300, style: 'carousel' }, { x: 300, y: 500, w: 360 }, { x: 1900, y: 500, w: 420 }, { x: 2420, y: 400, w: 110, style: 'trestle' },
      ],
      zones: [
        { name: 'The Ticket Stalls', color: '#ff9ab8', mobs: [] },
        { name: 'The Carousel', color: '#ffd36b', from: 850, mobs: [] },
        { name: 'The Prize Booths', color: '#7fd8ff', from: 1800, mobs: [] },
      ],
    }),
    look: { sky: ['#2a2a6a', '#7a4aa8', '#ff9ab8'], far: '#4a3a8a', mid: '#6a4aa8', midTrim: '#ffd36b', ...FAIR_OUT, skyline: 'midway', painted: 'midway', islands: 'booth', props: [], ledgeProp: null },
    deco: [['popcorncart', 760], ['balloonstand', 1850, 2]],
    task: { kind: 'light', object: 'windbox', label: 'Wind the music boxes' },
    portals: [
      { id: 'out', x: 50, y: 600, to: 'carnival_gate', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 110, y: 600, hidden: true },
      { id: 'east', x: 2560, y: 600, to: 'carnival2', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'windbox', x: 480, y: 500 }, { kind: 'windbox', x: 1300, y: 440 }, { kind: 'windbox', x: 2100, y: 600 }],
    npcs: [],
    spawns: [
      ...packAt('a', 650, 600, 'musicballerina', 'balloonseller', 'musicballerina'),
      ...packAt('b', 1250, 600, 'tindrummer', 'musicballerina', 'tindrummer'),
      ...packAt('c', 2050, 500, 'balloonseller', 'tindrummer'),
      ...packAt('d', 1750, 600, 'musicballerina', 'tindrummer', 'balloonseller'),
    ],
  },

  // The Funhouse: a tall maze of crooked floors and springboards. Bounce up from floor to floor and
  // pop the five prize balloons; the way out is at the top.
  carnival2: {
    id: 'carnival2', name: 'The Funhouse', theme: 'carnival', town: 'grove', dungeon: 'carnival',
    ...lay({
      width: 1300, ground: 1000, by: 'y',
      ledges: [
        { x: 80, y: 840, w: 500 }, { x: 760, y: 840, w: 460 }, { x: 300, y: 680, w: 700 },
        { x: 60, y: 520, w: 420 }, { x: 820, y: 520, w: 420 }, { x: 360, y: 360, w: 860 }, { x: 60, y: 260, w: 110 },
      ],
      zones: [
        { name: 'The Crooked Hall', color: '#ff9ab8', mobs: [] },
        { name: 'The Mirror Floors', color: '#c9a6ff', from: 760, mobs: [] },
        { name: 'The Top Floor', color: '#ffd36b', from: 440, mobs: [] },
      ],
    }),
    look: { sky: ['#3a1e5a', '#7a3a8a', '#e07ab0'], far: '#5a2a6a', mid: '#8a4a8a', midTrim: '#7fd8ff', ...FAIR_IN, skyline: 'funhouse' },
    task: { kind: 'light', object: 'prize', label: 'Pop the prize balloons' },
    springs: [{ x: 640, y: 1000, up: 170, kind: 'spring' }, { x: 380, y: 840, up: 170, kind: 'spring' }, { x: 900, y: 680, up: 170, kind: 'spring' }, { x: 300, y: 520, up: 170, kind: 'spring' }, { x: 110, y: 520, up: 270, kind: 'spring' }],
    portals: [
      { id: 'west', x: 40, y: 1000, to: 'carnival1', toPortal: 'east' },
      { id: 'east', x: 1180, y: 360, to: 'carnival3', toPortal: 'west', sealed: true },
    ],
    objects: [
      { kind: 'prize', x: 1100, y: 1000 }, { kind: 'prize', x: 200, y: 840 }, { kind: 'prize', x: 700, y: 680 },
      { kind: 'prize', x: 1100, y: 520 }, { kind: 'prize', x: 600, y: 360 },
    ],
    npcs: [],
    spawns: [
      ...packAt('a', 860, 1000, 'jackbox', 'marionette'),
      ...packAt('b', 960, 840, 'marionette', 'balloonseller', 'jackbox'),
      ...packAt('c', 450, 680, 'jackbox', 'marionette'),
      ...packAt('d', 960, 520, 'balloonseller', 'jackbox', 'marionette'),
      ...packAt('e', 900, 360, 'marionette', 'jackbox'),
    ],
  },

  // The Coaster Yard: a long yard under the tracks, raised walkways all along it. The coaster runs
  // the ground track on a timer, one way then back: when the rail lights up, get off it.
  carnival3: {
    id: 'carnival3', name: 'The Coaster Yard', theme: 'carnival', town: 'grove', dungeon: 'carnival',
    width: 2600, height: 420, groundY: G,
    platforms: [
      { x: 160, y: 300, w: 180 }, { x: 560, y: 300, w: 220 }, { x: 1000, y: 300, w: 200 }, { x: 1420, y: 300, w: 220 },
      { x: 1860, y: 300, w: 200 }, { x: 2280, y: 300, w: 180 }, { x: 1214, y: 220, w: 110 },
    ],
    ropes: [{ x: 1268, top: 220, bottom: G }],
    look: { sky: ['#1e2a5a', '#5a3a8a', '#ff8a8a'], far: '#3a3070', mid: '#5a4a90', midTrim: '#ff7aa8', ...FAIR_OUT, skyline: 'coaster', painted: 'coasteryard', islands: 'trestle', props: [], ledgeProp: null },
    coaster: { every: 9, speed: 520, damage: 180 },
    portals: [
      { id: 'west', x: 40, y: G, to: 'carnival2', toPortal: 'east' },
      { id: 'east', x: 2560, y: G, to: 'carnival4', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [
      ...packAt('a', 660, G, 'teddystrong', 'tindrummer'),
      ...packAt('b', 1100, 300, 'jackbox', 'tindrummer'),
      ...packAt('c', 1500, G, 'teddystrong', 'jackbox', 'tindrummer'),
      ...packAt('d', 1960, 300, 'tindrummer', 'teddystrong'),
      ...packAt('e', 2200, G, 'jackbox', 'teddystrong', 'jackbox'),
    ],
  },

  // The Big Top: a round ring of sawdust under the tent, two trapezes overhead, a balcony each side.
  carnival4: {
    id: 'carnival4', name: 'The Big Top', theme: 'carnival', town: 'grove', dungeon: 'carnival',
    width: 1500, height: 420, groundY: G,
    platforms: [{ x: 80, y: 300, w: 200 }, { x: 1220, y: 300, w: 200 }, { x: 680, y: 220, w: 140 }],
    ropes: [{ x: 750, top: 220, bottom: G }],
    look: { sky: ['#4a1e3a', '#8a2a4a', '#e05a6a'], far: '#5a2440', mid: '#8a3450', midTrim: '#ffd36b', ...FAIR_IN },
    trapezes: [450, 1050],
    portals: [
      { id: 'west', x: 40, y: G, to: 'carnival3', toPortal: 'east' },
      { id: 'east', x: 1460, y: G, to: 'carnival5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'leonie', x: 760, y: G }],
  },

  // The Toy Workshop: the factory floor where the toys are made, conveyor belts on every floor.
  // Madame Marionette waits among the half-built puppets.
  carnival5: {
    id: 'carnival5', name: 'The Toy Workshop', theme: 'carnival', town: 'grove', dungeon: 'carnival',
    ...lay({
      width: 1500, ground: 700, by: 'y',
      ledges: [{ x: 80, y: 600, w: 300 }, { x: 1120, y: 600, w: 300 }, { x: 520, y: 560, w: 460 }, { x: 680, y: 470, w: 140 }],
      zones: [{ name: 'The Workshop Floor', color: '#ffd36b', mobs: [] }, { name: 'The Gantries', color: '#c9a6ff', from: 620, mobs: [] }],
    }),
    look: { sky: ['#2a1e3a', '#4a3456', '#8a6a7a'], far: '#3a2a46', mid: '#5a4060', midTrim: '#ffd36b', ...FAIR_IN, skyline: 'workshop' },
    conveyors: [{ x1: 60, x2: 1440, y: 700, dir: 1 }, { x1: 520, x2: 980, y: 560, dir: -1 }],
    portals: [
      { id: 'west', x: 40, y: 700, to: 'carnival4', toPortal: 'east' },
      { id: 'east', x: 1460, y: 700, to: 'carnival6', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'marionetta', x: 760, y: 700 }],
  },

  // The Ferris Wheel: the plaza under the great wheel, its parked cars to stand on. Queen Gearheart
  // turns slowly at its foot.
  carnival6: {
    id: 'carnival6', name: 'The Ferris Wheel', theme: 'carnival', town: 'grove', dungeon: 'carnival',
    width: 1700, height: 420, groundY: G,
    platforms: [{ x: 240, y: 300, w: 90 }, { x: 560, y: 300, w: 90 }, { x: 1050, y: 300, w: 90 }, { x: 1370, y: 300, w: 90 }, { x: 800, y: 220, w: 100 }],
    // The wheel's spoke ladder, up to a car at its hub (the room's secret).
    ropes: [{ x: 850, top: 220, bottom: G }],
    look: { sky: ['#1a1a4a', '#4a2a7a', '#c86aa8'], far: '#2e2a66', mid: '#4a3a86', midTrim: '#ffd36b', ...FAIR_OUT, skyline: 'ferris', painted: 'ferriswheel', islands: 'gondola', props: [], ledgeProp: null },
    deco: [['popcorncart', 180], ['fairbench', 1250], ['balloonstand', 1530, 3]],
    // (Queen Gearheart's whack-a-mole holes: world/carnival.js.)
    holes: [400, 490, 725, 975, 1170, 1330],
    portals: [
      { id: 'west', x: 40, y: G, to: 'carnival5', toPortal: 'east' },
      { id: 'out', x: 1660, y: G, to: 'carnival_gate', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'gearheart', x: 850, y: G }],
  },
});

// ---------- Star Observatory (the levels 30-35 group dungeon, docs/design/star-observatory.md) ----------
//
// A climb up the tower, floor by floor. Each room has an idea of its own (world/observatory.js):
//   meteors        { every, damage }: meteor showers on whoever's floors
//   constellation  [[a, b], ...]: which star lamps are joined (using one flips it and its neighbours)
//   lowGravity     0..1: how much lighter everyone falls in the air
//   eclipse        the hall split into a sunlit and a shadowed half (the Eclipse Twins' fight)

const STAR_OUT = { skyline: 'stars', material: 'starstone', critters: ['firefly'], drift: 'sparkle', face: 'moon', light: 'ridge', stars: true };
const STAR_IN = { skyline: 'starhall', material: 'starstone', critters: [], drift: 'sparkle', face: null, light: 'cave', ceiling: 'manor' };

Object.assign(MAPS, {
  // The Observatory Steps: the top of Moonlit Ridge, where a tower that only appears on clear nights
  // stands against the stars. Professor Lumen has the key. (Its makeover 2026-11-20,
  // render/gateart.js: the Great Telescope on its carved pedestal, its deck to stand on and its tube
  // sweeping the sky; a brass orrery turning; the professor's stargazing tent and crate desk.)
  observatory_steps: {
    id: 'observatory_steps', name: 'Observatory Steps', theme: 'observatory', town: 'crag', world: { x: 232, y: 92 }, music: 'observatory',
    // (A little wider since 2026-11-21: its far end is the way down to Moonleaf Grove.)
    width: 1360, height: 420, groundY: G,
    look: { sky: ['#0e1440', '#2a2a7a', '#6a5ab0'], far: '#1e2a5a', mid: '#2e3a72', midTrim: '#fff3a6', ...STAR_OUT, painted: 'stargate', islands: 'starbalcony', props: [], ledgeProp: null },
    // The telescope's deck (drawn with it).
    platforms: [{ x: 346, y: G - 80, w: 148, bare: true }],
    ropes: [],
    deco: [['signpost', 160], ['greatscope', 420, 0], ['orrery', 640, 0], ['startent', 820, 0], ['stararch', 1070]],
    lamps: [{ x: 420, y: 350 }, { x: 640, y: 290 }, { x: 800, y: 350 }],
    portals: [
      { id: 'start', x: 640, y: G, hidden: true },
      { id: 'west', x: 50, y: G, to: 'ridge', toPortal: 'observatory' },
      { id: 'door', x: 1070, y: G, to: 'observatory1', toPortal: 'start', label: 'Star Observatory', dungeon: 'observatory' },
      { id: 'grove', x: 1310, y: G, to: 'grove', toPortal: 'observatory', label: 'Moonleaf Grove' },
    ],
    npcs: [{ id: 'lumen', x: 860 }],
    spawns: [],
  },

  // The Starlit Stair: up the tower's outside, a zig-zag of landings under the open sky. Meteor
  // showers fall on the landings now and then; three star lamps to light on the way.
  observatory1: {
    id: 'observatory1', name: 'The Starlit Stair', theme: 'observatory', town: 'crag', dungeon: 'observatory',
    ...lay({
      width: 1500, ground: 1100, by: 'y',
      ledges: [
        { x: 700, y: 980, w: 700 }, { x: 80, y: 860, w: 700 }, { x: 760, y: 740, w: 660 }, { x: 100, y: 620, w: 660 },
        { x: 740, y: 500, w: 680 }, { x: 80, y: 380, w: 700, thick: 44 }, { x: 1300, y: 300, w: 110 },
      ],
      zones: [
        { name: 'The Tower Foot', color: '#c9b6ff', mobs: [] },
        { name: 'The Winding Stair', color: '#9fd8ff', from: 900, mobs: [] },
        { name: 'The Star Landing', color: '#fff3a6', from: 560, mobs: [] },
      ],
    }),
    look: { sky: ['#0e1440', '#2a2a7a', '#6a5ab0'], far: '#1e2a5a', mid: '#2e3a72', midTrim: '#fff3a6', ...STAR_OUT, painted: 'starstair', islands: 'starbalcony', props: [], ledgeProp: null },
    task: { kind: 'light', object: 'starlamp1', label: 'Light the star lamps' },
    meteors: { every: 10, damage: 170 },
    portals: [
      { id: 'out', x: 50, y: 1100, to: 'observatory_steps', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 110, y: 1100, hidden: true },
      { id: 'east', x: 140, y: 380, to: 'observatory2', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'starlamp1', x: 1200, y: 980 }, { kind: 'starlamp1', x: 300, y: 620 }, { kind: 'starlamp1', x: 1300, y: 500 }],
    npcs: [],
    spawns: [
      ...packAt('a', 700, 1100, 'cometcourier', 'starcarto', 'cometcourier'),
      ...packAt('b', 500, 860, 'starcarto', 'geminighosts'),
      ...packAt('c', 1050, 740, 'cometcourier', 'geminighosts', 'starcarto'),
      ...packAt('d', 500, 620, 'geminighosts', 'cometcourier'),
      ...packAt('e', 1000, 500, 'starcarto', 'cometcourier', 'geminighosts'),
    ],
  },

  // The Constellation Hall: a wide hall, five star lamps set in the pattern of a constellation (on
  // the floor and on two balconies). Using one flips it and the lamps joined to it: light all five.
  observatory2: {
    id: 'observatory2', name: 'The Constellation Hall', theme: 'observatory', town: 'crag', dungeon: 'observatory',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 480, y: 300, w: 160 }, { x: 960, y: 300, w: 160 }, { x: 740, y: 220, w: 120 }],
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { sky: ['#14183e', '#2a2a66', '#5a4a96'], far: '#1e2050', mid: '#2e3070', midTrim: '#fff3a6', ...STAR_IN },
    task: { kind: 'light', object: 'starlamp', label: 'Light all five star lamps' },
    constellation: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]],
    portals: [
      { id: 'west', x: 40, y: G, to: 'observatory1', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'observatory3', toPortal: 'west', sealed: true },
    ],
    objects: [
      { kind: 'starlamp', x: 300, y: G }, { kind: 'starlamp', x: 560, y: 300 }, { kind: 'starlamp', x: 800, y: G },
      { kind: 'starlamp', x: 1040, y: 300 }, { kind: 'starlamp', x: 1300, y: G },
    ],
    npcs: [],
    spawns: [...packAt('a', 560, G, 'nebulawitch', 'mothlibrarian'), ...packAt('b', 1060, G, 'mothlibrarian', 'nebulawitch', 'meteorgolem')],
  },

  // The Weightless Reading Room: shelves floating far apart in a room with almost no weight to it.
  // Every jump is long and floaty.
  observatory3: {
    id: 'observatory3', name: 'The Weightless Reading Room', theme: 'observatory', town: 'crag', dungeon: 'observatory',
    ...lay({
      width: 2400, ground: 700,
      ledges: [
        { x: 300, y: 560, w: 260 }, { x: 720, y: 450, w: 240 }, { x: 1120, y: 560, w: 260 }, { x: 1520, y: 440, w: 260 },
        { x: 1940, y: 540, w: 260 }, { x: 1000, y: 330, w: 200 }, { x: 2250, y: 380, w: 110 },
      ],
      zones: [{ name: 'The Quiet Stacks', color: '#c9b6ff', mobs: [] }, { name: 'The Floating Shelves', color: '#9fd8ff', from: 1200, mobs: [] }],
    }),
    look: { sky: ['#1a1440', '#3a2a6a', '#7a5aa8'], far: '#22184a', mid: '#3a2a66', midTrim: '#fff3a6', ...STAR_IN },
    lowGravity: 0.55,
    portals: [
      { id: 'west', x: 40, y: 700, to: 'observatory2', toPortal: 'east' },
      { id: 'east', x: 2360, y: 700, to: 'observatory4', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [
      ...packAt('a', 650, 700, 'mothlibrarian', 'nebulawitch', 'mothlibrarian'),
      ...packAt('b', 840, 450, 'geminighosts', 'mothlibrarian'),
      ...packAt('c', 1350, 700, 'meteorgolem', 'nebulawitch', 'meteorgolem'),
      ...packAt('d', 1650, 440, 'nebulawitch', 'geminighosts'),
      ...packAt('e', 2000, 700, 'meteorgolem', 'mothlibrarian', 'nebulawitch'),
    ],
  },

  // The Archive: a long hall of bookcases to the ceiling. Folio keeps it, very quietly.
  observatory4: {
    id: 'observatory4', name: 'The Archive', theme: 'observatory', town: 'crag', dungeon: 'observatory',
    width: 1800, height: 420, groundY: G,
    platforms: [{ x: 200, y: 300, w: 180 }, { x: 1420, y: 300, w: 180 }, { x: 830, y: 220, w: 140 }],
    ropes: [{ x: 900, top: 220, bottom: G }],
    look: { sky: ['#1e1436', '#3a2850', '#7a5a7a'], far: '#2a1e3e', mid: '#4a3456', midTrim: '#ffd36b', ...STAR_IN, skyline: 'archive' },
    portals: [
      { id: 'west', x: 40, y: G, to: 'observatory3', toPortal: 'east' },
      { id: 'east', x: 1760, y: G, to: 'observatory5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'folio', x: 900, y: G }],
  },

  // The Orrery: brass planets orbiting a sun of glass, ridden like moving ledges. The Eclipse Twins
  // float at its heart; the hall is half in light and half in shadow.
  observatory5: {
    id: 'observatory5', name: 'The Orrery', theme: 'observatory', town: 'crag', dungeon: 'observatory',
    width: 1600, height: 420, groundY: G,
    platforms: [
      { x: 200, y: 300, w: 90, style: 'planet', drift: { dx: 260, period: 8 } }, { x: 1100, y: 300, w: 90, style: 'planet', drift: { dx: 260, period: 9 } },
      { x: 740, y: 230, w: 120 },
    ],
    ropes: [{ x: 800, top: 230, bottom: G }],
    look: { sky: ['#140e30', '#2e1e56', '#6a4a96'], far: '#1e1446', mid: '#2e2260', midTrim: '#ffd36b', ...STAR_IN, skyline: 'orrery' },
    eclipse: true,
    portals: [
      { id: 'west', x: 40, y: G, to: 'observatory4', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'observatory6', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'eclipsesol', x: 680, y: G, pack: 'twins' }, { mob: 'eclipseluna', x: 920, y: G, pack: 'twins' }],
  },

  // The Telescope Crown: the open dome at the top of the tower, the great telescope pointing straight
  // up at stars that don't move. Astraea waits beneath it.
  observatory6: {
    id: 'observatory6', name: 'The Telescope Crown', theme: 'observatory', town: 'crag', dungeon: 'observatory',
    width: 1700, height: 420, groundY: G,
    platforms: [{ x: 240, y: 300, w: 90 }, { x: 560, y: 300, w: 90 }, { x: 1050, y: 300, w: 90 }, { x: 1370, y: 300, w: 90 }, { x: 800, y: 220, w: 100 }],
    // The telescope's ladder, up to its eyepiece (the room's secret).
    ropes: [{ x: 850, top: 220, bottom: G }],
    look: { sky: ['#06082a', '#1a1a5a', '#4a3a90'], far: '#121a4a', mid: '#1e2a66', midTrim: '#fff3a6', ...STAR_OUT, material: 'starstone', painted: 'starcrown', islands: 'gantry', props: [], ledgeProp: null, clouds: false },
    portals: [
      { id: 'west', x: 40, y: G, to: 'observatory5', toPortal: 'east' },
      { id: 'out', x: 1660, y: G, to: 'observatory_steps', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'astraea', x: 850, y: G }],
  },
});

// ---------- Candy Volcano (the levels 35-40 group dungeon, docs/design/candy-volcano.md) ----------
//
// Down a candy valley and the mines beneath it, then up the cone. Each room has an idea of its own
// (world/volcano.js runs them):
//   sticky     [{ x1, x2, y }]: sticky taffy that halves your pace
//   hotFloor   [[x1, x2]]: hot caramel on the ground floor there that burns
//   dispensers objects of kind 'dispenser' with a `colour`: the kitchen's recipe puzzle
//   lateFlood  the crater's caramel (its `flood`) only rises once the queen calls it

const SUGAR = { skyline: 'candy', material: 'candy', critters: ['butterfly'], drift: 'sprinkle', face: 'sun', light: 'dusk' };
const SUGAR_IN = { skyline: 'candycave', material: 'candy', critters: [], drift: 'sprinkle', face: null, light: 'cave' };

Object.assign(MAPS, {
  // The Sugar Trail: past the steam of Serpent Springs, a path of candy stones up to the foot of a
  // mountain that smells of caramel. Chef Praline finds groups here. (Its makeover 2026-11-20,
  // render/gateart.js: Praline's gingerbread hut with a frosted roof to stand on, a giant cupcake to
  // climb it by, and the way in cut into a slab of layered cake dripping caramel.)
  sugar_trail: {
    id: 'sugar_trail', name: 'Sugar Trail', theme: 'candy', town: 'grove', world: { x: 270, y: 30 }, music: 'volcano',
    width: 1200, height: 420, groundY: G,
    look: { sky: ['#ff9ab8', '#ffc8a0', '#fff0c8'], far: '#e08aa8', mid: '#f0a8c0', midTrim: '#ffd36b', ...SUGAR, painted: 'gumdropvale', islands: 'wafer', material: 'cocoacake', props: [], ledgeProp: null },
    // The cupcake's frosting and the hut's roof ridge (drawn with them).
    platforms: [{ x: 434, y: G - 80, w: 92, bare: true }, { x: 300, y: G - 150, w: 120, bare: true }],
    ropes: [],
    deco: [['signpost', 160], ['gingerhut', 360, 0], ['giantcupcake', 480, 0], ['gumdrop', 620], ['lollipop', 700], ['gumdrop', 760], ['cakecave', 1080, 0]],
    portals: [
      { id: 'start', x: 640, y: G, hidden: true },
      { id: 'west', x: 50, y: G, to: 'springs', toPortal: 'volcano' },
      { id: 'door', x: 1080, y: G, to: 'volcano1', toPortal: 'start', label: 'Candy Volcano', dungeon: 'volcano', mouth: 29, labelAt: 120 },
    ],
    lamps: [{ x: 360, y: 340 }, { x: 1080, y: 330 }],
    npcs: [{ id: 'praline', x: 860 }],
    spawns: [],
  },

  // The Gumdrop Valley: down from the ridge into a valley of gumdrop hills and up the far side.
  // Sticky taffy pools in the low ground; three sugar crystals to gather.
  volcano1: {
    id: 'volcano1', name: 'The Gumdrop Valley', theme: 'candy', town: 'grove', dungeon: 'volcano',
    ...lay({
      width: 2600, ground: 680,
      terrain: [[0, 520], [400, 520], [400, 600], [680, 600], [680, 680], [1900, 680], [1900, 600], [2200, 600], [2200, 520], [2600, 520]],
      ledges: [{ x: 900, y: 620, w: 260 }, { x: 1420, y: 620, w: 260 }, { x: 1150, y: 540, w: 300 }, { x: 1240, y: 430, w: 120 }],
      zones: [
        { name: 'The Gumdrop Hills', color: '#ff9ab8', mobs: [] },
        { name: 'The Taffy Hollow', color: '#ffd36b', from: 680, mobs: [] },
        { name: 'The Far Slope', color: '#9ae66a', from: 1900, mobs: [] },
      ],
    }),
    look: { sky: ['#ff9ab8', '#ffc8a0', '#fff0c8'], far: '#e08aa8', mid: '#f0a8c0', midTrim: '#ffd36b', ...SUGAR, painted: 'gumdropvale', islands: 'wafer', material: 'cocoacake', props: [], ledgeProp: null },
    deco: [['lollipop', 250], ['gumdrop', 720], ['gumdrop', 1870], ['lollipop', 2300], ['gumdrop', 2420]],
    task: { kind: 'light', object: 'crystal', label: 'Gather the sugar crystals' },
    sticky: [{ x1: 760, x2: 1060, y: 680 }, { x1: 1500, x2: 1840, y: 680 }],
    portals: [
      { id: 'out', x: 50, y: 520, to: 'sugar_trail', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 110, y: 520, hidden: true },
      { id: 'east', x: 2550, y: 520, to: 'volcano2', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'crystal', x: 560, y: 600 }, { kind: 'crystal', x: 1300, y: 540 }, { kind: 'crystal', x: 2050, y: 600 }],
    npcs: [],
    spawns: [
      ...packAt('a', 300, 520, 'gummybear', 'cottoncandy'),
      ...packAt('b', 900, 680, 'gummybear', 'lollipopwitch', 'gummybear'),
      ...packAt('c', 1300, 680, 'cottoncandy', 'lollipopwitch', 'gummybear'),
      ...packAt('d', 1680, 680, 'lollipopwitch', 'gummybear', 'cottoncandy'),
      ...packAt('e', 2350, 520, 'gummybear', 'lollipopwitch'),
    ],
  },

  // The Licorice Mine: tunnels under the valley, licorice beams overhead, and a long pit of hot
  // caramel in the middle of the floor. Minecarts ride the rails across it; ledges run above.
  volcano2: {
    id: 'volcano2', name: 'The Licorice Mine', theme: 'candy', town: 'grove', dungeon: 'volcano',
    width: 2600, height: 420, groundY: G,
    platforms: [
      { x: 140, y: 300, w: 300 }, { x: 820, y: 300, w: 100, style: 'minecart', drift: { dx: 420, period: 7 } }, { x: 1440, y: 300, w: 100, style: 'minecart', drift: { dx: 420, period: 8 } },
      { x: 2100, y: 300, w: 360 }, { x: 1250, y: 220, w: 140 },
    ],
    ropes: [{ x: 1320, top: 220, bottom: G }],
    look: { sky: ['#3a1e2a', '#5a2e3e', '#8a4a5a'], far: '#3e2230', mid: '#5a3240', midTrim: '#ff7aa8', ...SUGAR_IN, painted: 'licoricemine', material: 'chocrock' },
    hotFloor: [[700, 1950]],
    portals: [
      { id: 'west', x: 40, y: G, to: 'volcano1', toPortal: 'east' },
      { id: 'east', x: 2560, y: G, to: 'volcano3', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [
      ...packAt('a', 360, G, 'chocoknight', 'jellyninja', 'chocoknight'),
      ...packAt('b', 300, 300, 'jellyninja', 'peppermint'),
      ...packAt('c', 2250, 300, 'peppermint', 'jellyninja'),
      ...packAt('d', 2250, G, 'chocoknight', 'peppermint', 'jellyninja'),
    ],
  },

  // The Candy Kitchen: a great kitchen on two floors around a bubbling cauldron. Four dispensers of
  // candy; add exactly what the recipe asks, and the oven door opens.
  volcano3: {
    id: 'volcano3', name: 'The Candy Kitchen', theme: 'candy', town: 'grove', dungeon: 'volcano',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 200, y: 300, w: 300 }, { x: 1100, y: 300, w: 300 }, { x: 720, y: 220, w: 160, style: 'potrack' }],
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { sky: ['#4a2a3a', '#7a4a5a', '#c88a8a'], far: '#5a3040', mid: '#7a4656', midTrim: '#ffd36b', ...SUGAR_IN, skyline: 'kitchen', painted: 'candykitchen' },
    task: { kind: 'light', object: 'dispenser', label: 'Cook the recipe' },
    cauldron: { x: 800 },
    portals: [
      { id: 'west', x: 40, y: G, to: 'volcano2', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'volcano4', toPortal: 'west', sealed: true },
    ],
    objects: [
      { kind: 'dispenser', colour: 'red', x: 300, y: 300 }, { kind: 'dispenser', colour: 'yellow', x: 520, y: G },
      { kind: 'dispenser', colour: 'green', x: 1080, y: G }, { kind: 'dispenser', colour: 'blue', x: 1300, y: 300 },
    ],
    npcs: [],
    spawns: [...packAt('a', 300, G, 'lollipopwitch', 'peppermint', 'cottoncandy'), ...packAt('b', 1300, G, 'cottoncandy', 'jellyninja', 'lollipopwitch')],
  },

  // The Caramel Forge: a forge hall over cooling caramel, the anvil in the middle, bellows at the
  // back. Toffee is hammering.
  volcano4: {
    id: 'volcano4', name: 'The Caramel Forge', theme: 'candy', town: 'grove', dungeon: 'volcano',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 180, y: 300, w: 200 }, { x: 1220, y: 300, w: 200 }, { x: 720, y: 220, w: 160, style: 'hangdeck' }],
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { sky: ['#4a1a1a', '#8a3a2a', '#e08a4a'], far: '#5a2420', mid: '#7a3a2a', midTrim: '#ffd36b', ...SUGAR_IN, skyline: 'forge', painted: 'caramelforge', material: 'toffeeflag' },
    portals: [
      { id: 'west', x: 40, y: G, to: 'volcano3', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'volcano5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'toffee', x: 800, y: G }],
  },

  // The Gingerbread Ramparts: a long gingerbread wall-walk between candy towers, the volcano's cone
  // rising behind. Gretel holds the wall.
  volcano5: {
    id: 'volcano5', name: 'The Gingerbread Ramparts', theme: 'candy', town: 'grove', dungeon: 'volcano',
    width: 2000, height: 420, groundY: G,
    platforms: [{ x: 160, y: 300, w: 160 }, { x: 900, y: 300, w: 200 }, { x: 1680, y: 300, w: 160 }, { x: 950, y: 220, w: 100 }],
    ropes: [{ x: 1000, top: 220, bottom: G }],
    look: { sky: ['#ff8a6a', '#ffb88a', '#ffe8c0'], far: '#c86a5a', mid: '#e08a6a', midTrim: '#ffffff', ...SUGAR, skyline: 'ramparts', material: 'gingerbread', painted: 'gingerwall', islands: 'turret', props: [], ledgeProp: null },
    portals: [
      { id: 'west', x: 40, y: G, to: 'volcano4', toPortal: 'east' },
      { id: 'east', x: 1960, y: G, to: 'volcano6', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'gretel', x: 1000, y: G }],
  },

  // The Crater: islands of rock candy in a lake of caramel, the sky glowing. Queen Bonbon stirs it.
  volcano6: {
    id: 'volcano6', name: 'The Crater', theme: 'candy', town: 'grove', dungeon: 'volcano',
    width: 1700, height: 420, groundY: G,
    platforms: [
      { x: 160, y: 300, w: 160 }, { x: 520, y: 300, w: 140 }, { x: 1040, y: 300, w: 140 }, { x: 1380, y: 300, w: 160 },
      { x: 790, y: 220, w: 120 },
    ],
    ropes: [{ x: 850, top: 220, bottom: G }],
    look: { sky: ['#5a1a2a', '#c84a4a', '#ffb06a'], far: '#7a2a2a', mid: '#a04040', midTrim: '#ffd36b', ...SUGAR, skyline: 'crater', material: 'rockcandy', critters: [], painted: 'crater', islands: 'rockpillar', props: [], ledgeProp: null },
    flood: { every: 18, warn: 3, last: 6, damage: 80, color: 'frosting', name: 'The frosting floods in!' },
    lateFlood: true,
    portals: [
      { id: 'west', x: 40, y: G, to: 'volcano5', toPortal: 'east' },
      { id: 'out', x: 1660, y: G, to: 'sugar_trail', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'bonbon', x: 850, y: G }],
  },
});

// ---------- The Dream Theatre (levels 40-45, docs/design/dream-theatre.md) ----------
//
// A theatre floating on a cloud off the Sky Garden: the lobby, then a stage whose set changes act by
// act, then backstage, then the final curtain. Each room has an idea of its own (world/theatre.js):
//   spotlights [{ x, span, period }]: beams sweeping the floor; a monster caught in one takes more
//   rocking    { period, push }: the ship's deck rolls, sliding everyone on the floor one way then back
//   cannons    { every, damage }: cannon fire on marked spots round the group
//   cue lamps  objects of kind 'cue' with a `colour`: the forest act's sequence puzzle
//   mast       on a ledge: a lantern hangs there and swings with the deck's roll

const STAGE = { material: 'stage', critters: [], drift: 'sparkle', face: null, light: 'cave' };

Object.assign(MAPS, {
  // Theatre Row: a street of lamp posts and poster pillars on the clouds, the playhouse floating
  // beyond. Madame Encore finds groups here. (Its makeover 2026-11-20, render/gateart.js: a stack of
  // stage trunks to climb onto a poster column, and the Dream Theatre's grand entrance, a gilded
  // arch with a marquee of bulbs, its velvet curtains drawn back on the way in.)
  theatre_row: {
    id: 'theatre_row', name: 'Theatre Row', theme: 'theatre', town: 'grove', world: { x: 362, y: 28 }, music: 'theatre',
    width: 1200, height: 420, groundY: G,
    look: { sky: ['#4a2a6a', '#a05a9a', '#ffb0a0'], far: '#6a3a7a', mid: '#8a4a7a', midTrim: '#ffd36b', skyline: 'theatre', material: 'stage', critters: [], drift: 'sparkle', face: 'moon', stars: true },
    // The trunks' top and the poster column's rim (drawn with them).
    platforms: [{ x: 294, y: G - 60, w: 72, bare: true }, { x: 394, y: G - 130, w: 72, bare: true }],
    ropes: [],
    deco: [['signpost', 160], ['stagetrunks', 330, 0], ['postercolumn', 430, 0], ['grandentrance', 1060, 0]],
    portals: [
      { id: 'start', x: 640, y: G, hidden: true },
      { id: 'west', x: 50, y: G, to: 'sky', toPortal: 'theatre' },
      { id: 'door', x: 1060, y: G, to: 'theatre1', toPortal: 'start', label: 'Dream Theatre', dungeon: 'theatre', mouth: 29, labelAt: 230 },
    ],
    lamps: [{ x: 1060, y: 150 }, { x: 1060, y: 300 }],
    npcs: [{ id: 'encore', x: 860 }],
    spawns: [],
  },

  // The Grand Lobby: a long lobby of carpeted floor, balconies above on gilt stairs, spotlights
  // sweeping from the chandeliers. Three lost tickets to find.
  theatre1: {
    id: 'theatre1', name: 'The Grand Lobby', theme: 'theatre', town: 'grove', dungeon: 'theatre',
    width: 2400, height: 420, groundY: G,
    platforms: [
      { x: 260, y: 300, w: 320 }, { x: 900, y: 300, w: 320 }, { x: 1540, y: 300, w: 320 },
      { x: 1080, y: 220, w: 140 }, { x: 2040, y: 300, w: 220 },
    ],
    ropes: [{ x: 1150, top: 220, bottom: G }, { x: 420, top: 300, bottom: G }, { x: 1700, top: 300, bottom: G }],
    look: { sky: ['#3a1a3a', '#6a2a4a', '#9a4a5a'], far: '#4a2038', mid: '#6a2a48', midTrim: '#ffd36b', ...STAGE, skyline: 'stagehall' },
    task: { kind: 'light', object: 'ticket', label: 'Find the lost tickets' },
    spotlights: [{ x: 600, span: 220, period: 7 }, { x: 1300, span: 260, period: 9 }, { x: 1950, span: 220, period: 8 }],
    portals: [
      { id: 'out', x: 50, y: G, to: 'theatre_row', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 110, y: G, hidden: true },
      { id: 'east', x: 2360, y: G, to: 'theatre2', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'ticket', x: 700, y: G }, { kind: 'ticket', x: 1700, y: 300 }, { kind: 'ticket', x: 2150, y: 300 }],
    npcs: [],
    spawns: [
      ...packAt('a', 520, G, 'understudy', 'chorusgirl'),
      ...packAt('b', 420, 300, 'stagehand', 'understudy'),
      ...packAt('c', 1060, 300, 'chorusgirl', 'stagehand'),
      ...packAt('d', 1300, G, 'understudy', 'chorusgirl', 'stagehand'),
      ...packAt('e', 1700, 300, 'stagehand', 'chorusgirl'),
      ...packAt('f', 2000, G, 'chorusgirl', 'understudy', 'stagehand'),
    ],
  },

  // Act I: The Morning Train (Chapter 9, the Queen's dream: render/dreamsets.js). A packed commuter
  // carriage, rocking on the rails, the town rushing past its windows; luggage racks along the walls,
  // and when it lurches, bags tumble off them onto marked spots.
  theatre2: {
    id: 'theatre2', name: 'Act I: The Morning Train', theme: 'theatre', town: 'grove', dungeon: 'theatre',
    width: 2200, height: 420, groundY: G,
    platforms: [
      { x: 200, y: 300, w: 260 }, { x: 760, y: 300, w: 240 }, { x: 1320, y: 300, w: 240 },
      { x: 820, y: 220, w: 120 }, { x: 1380, y: 220, w: 120 }, { x: 1820, y: 300, w: 240 },
    ],
    ropes: [{ x: 880, top: 220, bottom: G }, { x: 1440, top: 220, bottom: G }, { x: 330, top: 300, bottom: G }],
    look: { sky: ['#ff8a6a', '#ffb08a', '#ffe0a0'], far: '#5a3a5a', mid: '#7a4a5a', midTrim: '#ffd36b', ...STAGE, skyline: 'pirate', painted: 'dreamtrain', islands: 'luggagerack', clouds: false, props: [], ledgeProp: null, edges: null },
    train: true,
    rocking: { period: 7, push: 55 },
    cannons: { every: 9, damage: 190, look: 'bags', call: 'Bags off the racks!', tip: 'Step out from under them!' },
    portals: [
      { id: 'west', x: 40, y: G, to: 'theatre1', toPortal: 'east' },
      { id: 'east', x: 2160, y: G, to: 'theatre3', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [
      ...packAt('a', 420, G, 'sleepysheep', 'paperdragon'),
      ...packAt('b', 330, 300, 'paperdragon', 'sleepysheep'),
      ...packAt('c', 880, 300, 'sleepysheep', 'paperdragon'),
      ...packAt('d', 1100, G, 'paperdragon', 'sleepysheep', 'paperdragon'),
      ...packAt('e', 1440, 300, 'sleepysheep', 'paperdragon'),
      ...packAt('f', 1800, G, 'paperdragon', 'sleepysheep', 'sleepysheep'),
    ],
  },

  // Act II: The Office (Chapter 9, the Queen's dream). Nine in the morning, rows of desks, the city
  // through the windows; filing cabinets and a tower of copy-paper boxes to climb. Four desk phones
  // ring in a sequence: answer them in the same order.
  theatre3: {
    id: 'theatre3', name: 'Act II: The Office', theme: 'theatre', town: 'grove', dungeon: 'theatre',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 200, y: 300, w: 280, style: 'cabinets' }, { x: 1120, y: 300, w: 280, style: 'cabinets' }, { x: 720, y: 220, w: 160, style: 'boxstack' }],
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { sky: ['#1e2a4a', '#2a4a5a', '#4a7a6a'], far: '#22384a', mid: '#2e4a50', midTrim: '#8ff0c8', ...STAGE, skyline: 'fairy', painted: 'dreamoffice', clouds: false, props: [], ledgeProp: null, edges: null },
    task: { kind: 'light', object: 'cue', label: 'Answer the phones in order' },
    portals: [
      { id: 'west', x: 40, y: G, to: 'theatre2', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'theatre4', toPortal: 'west', sealed: true },
    ],
    objects: [
      { kind: 'cue', colour: 'rose', x: 340, y: 300, phone: true }, { kind: 'cue', colour: 'gold', x: 620, y: G, phone: true },
      { kind: 'cue', colour: 'mint', x: 980, y: G, phone: true }, { kind: 'cue', colour: 'violet', x: 1260, y: 300, phone: true },
    ],
    npcs: [],
    spawns: [...packAt('a', 300, G, 'prompter', 'primadonna', 'prompter'), ...packAt('b', 1300, G, 'primadonna', 'prompter', 'primadonna')],
  },

  // Act III: Overtime (Chapter 9, the Queen's dream). The same office at a quarter to midnight, the
  // monitors glowing, one lamp still on, the paperwork piled to the ceiling.
  theatre4: {
    id: 'theatre4', name: 'Act III: Overtime', theme: 'theatre', town: 'grove', dungeon: 'theatre',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 180, y: 300, w: 200 }, { x: 1220, y: 300, w: 200 }, { x: 720, y: 220, w: 160 }],
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { sky: ['#2a1a4a', '#5a3a7a', '#a07ab0'], far: '#3a2450', mid: '#5a3a6a', midTrim: '#ffd36b', ...STAGE, skyline: 'ballroom', painted: 'dreamovertime', islands: 'paperstack', clouds: false, props: [], ledgeProp: null, edges: null },
    portals: [
      { id: 'west', x: 40, y: G, to: 'theatre3', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'theatre5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'mugboss', x: 800, y: G }],
  },

  // The Convenience Store, 2 a.m. (Chapter 9, the Queen's dream). Fluorescent and humming, the
  // fridges glowing along the back, rain on the street outside; shop shelving and drink crates.
  theatre5: {
    id: 'theatre5', name: 'The Convenience Store, 2 a.m.', theme: 'theatre', town: 'grove', dungeon: 'theatre',
    width: 1800, height: 420, groundY: G,
    platforms: [{ x: 160, y: 300, w: 180 }, { x: 800, y: 300, w: 200 }, { x: 1460, y: 300, w: 180 }, { x: 850, y: 220, w: 100, style: 'crates' }],
    ropes: [{ x: 900, top: 220, bottom: G }, { x: 250, top: 300, bottom: G }, { x: 1550, top: 300, bottom: G }],
    look: { sky: ['#1a1a24', '#2a2a3a', '#4a3a4a'], far: '#24202e', mid: '#3a3040', midTrim: '#ffd36b', ...STAGE, skyline: 'backstage', painted: 'dreamstore', islands: 'storeshelf', clouds: false, props: [], ledgeProp: null, edges: null },
    portals: [
      { id: 'west', x: 40, y: G, to: 'theatre4', toPortal: 'east' },
      { id: 'east', x: 1760, y: G, to: 'theatre6', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'noodledragon', x: 900, y: G }],
  },

  // The Final Curtain: Her Flat (Chapter 9, the Queen's dream). Two in the morning, rain on the
  // window, Mr. Prickles on the sill, the calendar with Monday circled; her bookshelf, wardrobe,
  // fridge and loft bed to climb, a shelf on the wall.
  theatre6: {
    id: 'theatre6', name: 'The Final Curtain: Her Flat', theme: 'theatre', town: 'grove', dungeon: 'theatre',
    width: 1800, height: 420, groundY: G,
    platforms: [
      { x: 160, y: 300, w: 160, style: 'bookshelf' }, { x: 560, y: 300, w: 140, style: 'wardrobe' }, { x: 1100, y: 300, w: 140, style: 'fridge' }, { x: 1480, y: 300, w: 160, style: 'loftbed' },
      { x: 840, y: 220, w: 120, style: 'wallshelf' },
    ],
    ropes: [{ x: 900, top: 220, bottom: G }],
    look: { sky: ['#140e2a', '#2a1a4a', '#5a2a5a'], far: '#1e1434', mid: '#3a1e44', midTrim: '#ffd36b', ...STAGE, skyline: 'greatstage', painted: 'dreamflat', material: 'parquet', clouds: false, props: [], ledgeProp: null, edges: null },
    portals: [
      { id: 'west', x: 40, y: G, to: 'theatre5', toPortal: 'east' },
      { id: 'out', x: 1760, y: G, to: 'theatre_row', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'monday', x: 1000, y: G }],
  },
});
// ---------- The Sky Whale's Back (levels 45-50, docs/design/sky-whale.md) ----------
//
// A town on a giant whale swimming through the sky, crossed from tail to brow. Each room has an idea
// of its own (world/skywhale.js):
//   tailflip  { every, push }: the tail flips; after a warning everyone on the ground floor slides
//   gusts     { every, dur, push }: the wind shoves everyone one way for a few seconds
//   geysers   [{ x, w, every, up }]: blowholes erupting on a beat, throwing you `up` px high
//   breath    { period, pull }: the lungs breathe in (a pull to the middle) and out (a push outward)
//   moorings and air-blooms: objects of kind 'mooring' and 'airbloom' (blooms open on the breath out)

const WHALE = { skyline: 'whaleback', material: 'whaleskin', critters: ['gull'], drift: 'sparkle', face: 'sun' };

Object.assign(MAPS, {
  // Cloudcatch Pier: a wooden pier off the east rim of Starfall Heights, the whale swimming close
  // beyond the clouds. Skipper Nimbus finds groups here. (Its makeover 2026-11-20,
  // render/gateart.js: the cloud-fishing boards in the west kept open; a little sky schooner moored
  // alongside, its deck to hop onto and a rope ladder up its mast to the crow's nest; and the way up
  // to the whale: a striped hot-air balloon tethered at the pier's end, its basket's gate open.)
  cloudcatch_pier: {
    id: 'cloudcatch_pier', name: 'Cloudcatch Pier', theme: 'skywhale', town: 'grove', world: { x: 400, y: 30 }, music: 'skywhale',
    width: 1200, height: 420, groundY: G,
    look: { sky: ['#5a9ae0', '#9fd0ff', '#fff0d8'], far: '#8ab8e8', mid: '#b8d8f6', midTrim: '#ffffff', skyline: 'whale', material: 'dockwood', critters: ['gull'], drift: 'sparkle', face: 'sun' },
    // The schooner's deck and crow's nest (drawn with it), a rope ladder up its mast.
    platforms: [{ x: 604, y: G - 80, w: 192, bare: true }, { x: 676, y: G - 190, w: 48, bare: true }],
    ropes: [{ x: 700, top: G - 190, bottom: G - 80 }],
    deco: [['signpost', 160], ['skyboat', 700, 0], ['balloondock', 1060, 0]],
    portals: [
      { id: 'start', x: 640, y: G, hidden: true },
      { id: 'west', x: 50, y: G, to: 'starfall', toPortal: 'whale' },
      { id: 'door', x: 1060, y: G, to: 'skywhale1', toPortal: 'start', label: "Sky Whale's Back", dungeon: 'skywhale', mouth: 29, labelAt: 130 },
    ],
    lamps: [{ x: 1060, y: 270 }],
    npcs: [{ id: 'nimbus', x: 860 }],
    spawns: [],
  },

  // The Tail Docks: long docks built along the whale's tail, crates and moorings. The tail flips.
  skywhale1: {
    id: 'skywhale1', name: 'The Tail Docks', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
    width: 2400, height: 420, groundY: G,
    platforms: [
      { x: 240, y: 300, w: 300 }, { x: 900, y: 300, w: 320 }, { x: 1600, y: 300, w: 300 },
      { x: 1180, y: 220, w: 140 }, { x: 2040, y: 300, w: 240 },
    ],
    ropes: [{ x: 390, top: 300, bottom: G }, { x: 1250, top: 220, bottom: G }, { x: 1750, top: 300, bottom: G }, { x: 2160, top: 300, bottom: G }],
    look: { sky: ['#5a9ae0', '#9fd0ff', '#fff0d8'], far: '#8ab8e8', mid: '#b8d8f6', midTrim: '#ffffff', ...WHALE, skyline: 'tail', material: 'dockwood' },
    task: { kind: 'light', object: 'mooring', label: 'Tie down the moorings' },
    tailflip: { every: 13, push: 150 },
    portals: [
      { id: 'out', x: 50, y: G, to: 'cloudcatch_pier', toPortal: 'door', label: 'Leave' },
      { id: 'start', x: 110, y: G, hidden: true },
      { id: 'east', x: 2360, y: G, to: 'skywhale2', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'mooring', x: 600, y: G }, { kind: 'mooring', x: 1060, y: 300 }, { kind: 'mooring', x: 2000, y: G }],
    npcs: [],
    spawns: [
      ...packAt('a', 420, G, 'kiterider', 'shepherdess'),
      ...packAt('b', 390, 300, 'gunner', 'kiterider'),
      ...packAt('c', 1060, 300, 'shepherdess', 'gunner'),
      ...packAt('d', 1300, G, 'kiterider', 'shepherdess', 'gunner'),
      ...packAt('e', 1750, 300, 'gunner', 'kiterider'),
      ...packAt('f', 1900, G, 'shepherdess', 'kiterider', 'gunner'),
    ],
  },

  // The Spine Market: tents and stalls along the whale's spine, blowholes in the street, gusts.
  skywhale2: {
    id: 'skywhale2', name: 'The Spine Market', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
    width: 2600, height: 420, groundY: G,
    platforms: [
      { x: 200, y: 300, w: 280 }, { x: 760, y: 300, w: 220 }, { x: 1240, y: 300, w: 240 }, { x: 1760, y: 300, w: 220 }, { x: 2200, y: 300, w: 260 },
      { x: 1300, y: 210, w: 120 },
    ],
    ropes: [{ x: 340, top: 300, bottom: G }, { x: 1360, top: 210, bottom: G }, { x: 2330, top: 300, bottom: G }],
    look: { sky: ['#4a8ad8', '#8ac8ff', '#ffe8d0'], far: '#7aa8e0', mid: '#a8ccf0', midTrim: '#ffd36b', ...WHALE, skyline: 'market' },
    gusts: { every: 11, dur: 3, push: 70 },
    geysers: [{ x: 700, w: 54, every: 6, up: 170 }, { x: 1700, w: 54, every: 7, up: 170 }],
    portals: [
      { id: 'west', x: 40, y: G, to: 'skywhale1', toPortal: 'east' },
      { id: 'east', x: 2560, y: G, to: 'skywhale3', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [
      ...packAt('a', 400, G, 'gunner', 'monk'),
      ...packAt('b', 340, 300, 'harpist', 'kiterider'),
      ...packAt('c', 1000, G, 'monk', 'harpist', 'gunner'),
      ...packAt('d', 1360, 300, 'kiterider', 'monk'),
      ...packAt('e', 2000, G, 'harpist', 'gunner', 'monk'),
      ...packAt('f', 2330, 300, 'monk', 'harpist'),
    ],
  },

  // The Lung Gardens: a greenhouse of glowing ribs inside the whale, which breathes. Three air-blooms
  // open only on the breath out.
  skywhale3: {
    id: 'skywhale3', name: 'The Lung Gardens', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
    width: 1600, height: 420, groundY: G,
    platforms: [{ x: 200, y: 300, w: 280 }, { x: 1120, y: 300, w: 280 }, { x: 720, y: 220, w: 160 }],
    ropes: [{ x: 800, top: 220, bottom: G }],
    look: { sky: ['#3a5a8a', '#6a9ac8', '#c8e8f6'], far: '#4a6a98', mid: '#6a8ab8', midTrim: '#9fe8ff', ...WHALE, skyline: 'lungs', face: null, light: 'cave', critters: [] },
    task: { kind: 'light', object: 'airbloom', label: 'Tend the air-blooms' },
    breath: { period: 10, pull: 45 },
    portals: [
      { id: 'west', x: 40, y: G, to: 'skywhale2', toPortal: 'east' },
      { id: 'east', x: 1560, y: G, to: 'skywhale4', toPortal: 'west', sealed: true },
    ],
    objects: [{ kind: 'airbloom', x: 320, y: 300 }, { kind: 'airbloom', x: 800, y: G }, { kind: 'airbloom', x: 1260, y: 300 }],
    npcs: [],
    spawns: [...packAt('a', 340, G, 'shepherdess', 'monk', 'harpist'), ...packAt('b', 1260, G, 'harpist', 'shepherdess', 'monk')],
  },

  // The Blowhole Deck: a pirate airship moored over the great blowhole. Captain Gale's ship.
  skywhale4: {
    id: 'skywhale4', name: 'The Blowhole Deck', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
    width: 1700, height: 420, groundY: G,
    platforms: [{ x: 160, y: 300, w: 200 }, { x: 1340, y: 300, w: 200 }, { x: 620, y: 230, w: 120 }, { x: 960, y: 230, w: 120 }],
    ropes: [{ x: 260, top: 300, bottom: G }, { x: 1440, top: 300, bottom: G }, { x: 650, top: 230, bottom: G }, { x: 1050, top: 230, bottom: G }],
    look: { sky: ['#4a7ad0', '#8ab8f0', '#ffe0c0'], far: '#6a90d0', mid: '#98c0ec', midTrim: '#ffffff', ...WHALE, skyline: 'deck', material: 'dockwood' },
    geysers: [{ x: 850, w: 80, every: 9, up: 190 }],
    portals: [
      { id: 'west', x: 40, y: G, to: 'skywhale3', toPortal: 'east' },
      { id: 'east', x: 1660, y: G, to: 'skywhale5', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'gale', x: 850, y: G }],
  },

  // The Barnacle Fortress: walls of shell and coral grown over the whale's back.
  skywhale5: {
    id: 'skywhale5', name: 'The Barnacle Fortress', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
    width: 1800, height: 420, groundY: G,
    platforms: [{ x: 160, y: 300, w: 180 }, { x: 800, y: 300, w: 200 }, { x: 1460, y: 300, w: 180 }, { x: 850, y: 220, w: 100 }],
    ropes: [{ x: 900, top: 220, bottom: G }, { x: 250, top: 300, bottom: G }, { x: 1550, top: 300, bottom: G }],
    look: { sky: ['#3a6ab0', '#7aa8e0', '#d8f0f0'], far: '#5a80b8', mid: '#7aa0c8', midTrim: '#ffd8e2', ...WHALE, skyline: 'fortress' },
    portals: [
      { id: 'west', x: 40, y: G, to: 'skywhale4', toPortal: 'east' },
      { id: 'east', x: 1760, y: G, to: 'skywhale6', toPortal: 'west', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'matriarch', x: 900, y: G }],
  },

  // The Whale's Brow: the top of its head, open to the wind above the clouds.
  skywhale6: {
    id: 'skywhale6', name: "The Whale's Brow", theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
    width: 1800, height: 420, groundY: G,
    platforms: [
      { x: 160, y: 300, w: 160 }, { x: 560, y: 300, w: 140 }, { x: 1100, y: 300, w: 140 }, { x: 1480, y: 300, w: 160 },
      { x: 840, y: 220, w: 120 },
    ],
    ropes: [{ x: 900, top: 220, bottom: G }],
    look: { sky: ['#2a3a7a', '#7a6ac8', '#ffc8a0'], far: '#4a5aa0', mid: '#6a7ac0', midTrim: '#fff3a6', ...WHALE, skyline: 'brow', stars: true },
    gusts: { every: 13, dur: 2.5, push: 60 },
    portals: [
      { id: 'west', x: 40, y: G, to: 'skywhale5', toPortal: 'east' },
      { id: 'out', x: 1760, y: G, to: 'cloudcatch_pier', toPortal: 'start', label: 'Exit', sealed: true },
    ],
    objects: [],
    npcs: [],
    spawns: [{ mob: 'whalestorm', x: 900, y: G }],
  },
});

MAPS.sky.portals.push({ id: 'theatre', x: 2040, y: 1040, to: 'theatre_row', toPortal: 'west', label: 'Theatre Row' });

// ---------- The far regions (levels 19-50) ----------
//
// Off the ring road: the Whispering Glade past Mossy Woods, the Fox Shrine Path past the Twilight
// Ruins, Moonlit Ridge above Ember Crag, and the climb from the Crystal Cave through Serpent
// Springs and Frozen Peak to the Sky Garden, with Starfall Heights over its top.

// `n` monsters evenly along a surface from x1 to x2 at height y, taking turns from `mobs`.
const along = (y, x1, x2, n, ...mobs) => Array.from({ length: n }, (_, i) => ({ mob: mobs[i % mobs.length], x: Math.round(x1 + ((i + 0.5) / n) * (x2 - x1)), y }));

// The way to the shrine leads off the collapsed halls.
MAPS.ruins.portals.push({ id: 'shrine', x: 1750, y: 580, to: 'shrine', toPortal: 'west', label: 'Fox Shrine Path' });
// The tunnel to the springs leaves from the cave's east rim.
MAPS.cave.portals.push({ id: 'springs', x: 1960, y: 400, to: 'springs', toPortal: 'west', label: 'Serpent Springs' });

Object.assign(MAPS, {
  // The Whispering Glade (remade from scratch 2026-12-06, docs/remakes/whispering-glade.md, the player's pick "B, The
  // Poetry Stage"): painted (render/glade/, `painted: 'glade'`), 3200 wide. Sylvana's sad poetry readings happen here:
  // the glade is an open-air theatre. You come in from Mossy Woods at the back row, high in the west, and the
  // flower-step seats go down east to the stalls; the box office (SOLD OUT, of tissues); the orchestra pit, flooded
  // with tears (the fishing pool); the root stage under the great drooping stage tree, its leaf curtains hung from a
  // catwalk, the way to Sylvana's Bower backstage in the tree's roots (thorned shut until the story opens it); the
  // royal box up in the crown, where the fairies keep their hoard; the billboard east (tonight: Ode to a Damp Leaf,
  // part 47); the lawn past it. The dress circle, a balcony on posts, hangs over the seats. After Chapter 3 the glade
  // sings: the billboard changes, flowers lift their heads.
  glade: {
    id: 'glade', name: 'Whispering Glade', theme: 'forest', town: 'harbor', world: { x: 278, y: 160 }, perSpawn: 3,
    width: 3200, height: 1040, groundY: 1000,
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
  },



  // The Tanuki Tea Terraces (2026-11-10, the player's pick for levels 24-28) are a valley: you
  // arrive high on the west rim from the Twilight Ruins and come down the terraces into a misty
  // hollow, then climb out the east side to the Crystal Cave. The Upper Rows, the tea rows on the
  // west rim, where the Tanuki Pickers work and a kettle lid bounces you up; the Kettle Steps, the
  // terraced slope down, where the Kettle Tanuki sit steaming and vents puff you up the steps; the
  // Mist Hollow at the bottom, round the pond and the giant teapot hut, where the Lantern Tanuki
  // drift (and a tea tray floats over the pond); and the Sunrise Rows, the climb out of the east
  // side, pickers and kettles together, with the way on to the cave at the top.
  tea: {
    id: 'tea', name: 'Tanuki Tea Terraces', theme: 'tea', town: 'grove', world: { x: 330, y: 120 },
    ...lay({
      width: 3000, ground: 1040, by: 'x',
      // The valley: the west rim, three terraces down, the hollow (a pond sunk in it), three up.
      terrain: [[0, 560], [900, 560], [900, 680], [1100, 680], [1100, 800], [1300, 800], [1300, 920], [1500, 920], [1500, 1040],
        [1600, 1040], [1624, 1078], [1736, 1078], [1760, 1040], [2300, 1040], [2300, 900], [2500, 900], [2500, 760], [2700, 760], [2700, 620], [3000, 620]],
      // Ropes down each terrace face, on its low side.
      ropes: [{ x: 912, top: 560, bottom: 680 }, { x: 1112, top: 680, bottom: 800 }, { x: 1312, top: 800, bottom: 920 }, { x: 1512, top: 920, bottom: 1040 },
        { x: 2288, top: 900, bottom: 1040 }, { x: 2488, top: 760, bottom: 900 }, { x: 2688, top: 620, bottom: 760 }],
      quiet: [[40, 560, 340], [2960, 620, 200], [1650, 1000, 60]],
      zones: [
        { name: 'Upper Rows', color: '#7cb86a', from: 0, mobs: ['tanukipicker'], nodes: [SPOT.fruit(3, 'shrine_plum'), SPOT.fiber(3), SPOT.wood(3)] },
        { name: 'Kettle Steps', color: '#6a7486', from: 900, mobs: ['kettletanuki', 'tanukipicker'], nodes: [SPOT.ore(3), SPOT.herb(3, 'steam_ginger')],
          look: { sky: ['#cfe6c4', '#eef4d8', '#fff4e0'] } },
        { name: 'Mist Hollow', color: '#c8463c', from: 1500, mobs: ['lantertanuki', 'lantertanuki', 'kettletanuki'], nodes: [SPOT.herb(3, 'duskcap', { night: true }), SPOT.night(3), SPOT.fiber(3)],
          look: { sky: ['#b4c8c4', '#dce6dc', '#f4f2e6'] } },
        { name: 'Sunrise Rows', color: '#e0a040', from: 2300, mobs: ['tanukipicker', 'kettletanuki'], nodes: [SPOT.fruit(3, 'cherry'), SPOT.wood(3)],
          look: { sky: ['#ffd6a8', '#ffe8c8', '#fff6e8'] } },
      ],
      ledges: [
        // The Upper Rows: tea terraces stepping up above the rim.
        { x: 160, y: 480, w: 300 }, { x: 520, y: 480, w: 260 }, { x: 300, y: 400, w: 280 }, { x: 640, y: 400, w: 200 }, { x: 420, y: 320, w: 240 },
        // The Kettle Steps: a ledge over each terrace.
        { x: 940, y: 600, w: 140 }, { x: 1140, y: 720, w: 140 }, { x: 1340, y: 840, w: 140 },
        // The Mist Hollow: ledges round the teapot hut and a high perch above it (the secret).
        { x: 1790, y: 960, w: 180 }, { x: 1830, y: 880, w: 170 }, { x: 1870, y: 800, w: 150 }, { x: 1900, y: 720, w: 110 },
        // The Sunrise Rows.
        { x: 2340, y: 820, w: 140 }, { x: 2540, y: 680, w: 140 }, { x: 2760, y: 540, w: 180 },
        // The tea tray drifting over the pond and up toward the perch.
        { x: 1560, y: 960, w: 110, drift: { dx: 200, period: 10 } },
      ],
    }),
    // A moving part per zone: a big kettle lid that bounces you up the rows, steam vents up the
    // steps, the tea tray floating over the pond, and a vent on the sunrise climb.
    springs: [{ x: 780, y: 560, up: 170, kind: 'kettle' }, { x: 1200, y: 800, up: 170, kind: 'gust' }, { x: 2400, y: 900, up: 170, kind: 'gust' }],
    water: [{ x1: 1600, x2: 1760, y: 1046, kind: 'spring' }],
    portals: [
      { id: 'west', x: 40, y: 560, to: 'ruins', toPortal: 'east' },
      { id: 'east', x: 2960, y: 620, to: 'cave', toPortal: 'west' },
    ],
    // Master Sencha keeps his tea stall on the rim, where you arrive, clear of the rows.
    npcs: [{ id: 'sencha', x: 260 }],
    // A landmark per zone: the tea bush clipped into a sleeping tanuki on the rim, the tower of
    // kettles on the steps, the giant teapot hut in the hollow, a smaller clipped tanuki up the
    // sunrise rows.
    deco: [['teatopiary', 480, 0, 560], ['kettlestack', 1200, 0, 800], ['teapothut', 2130, 0, 1040], ['teatopiary', 2600, 1, 760], ['stonelamp', 1560, 0, 1040], ['stonelamp', 2262, 0, 1040]],
    lamps: [{ x: 1560, y: 1010 }, { x: 2262, y: 1010 }, { x: 2168, y: 970 }, { x: 600, y: 530 }],
    spirit: { x: 1700, y: 900 },
    habitats: { tanukipicker: { naps: true, play: true }, kettletanuki: { naps: true, home: { x: 1200, y: 800 } }, lantertanuki: { play: true, home: { x: 2130, y: 1040 } } },
    // The area boss (world/nest.js): after enough hunting, the Grand Kettle steps out of his hut.
    nest: { mob: 'grandkettle', x: 2130, y: 1040, kills: 150, name: 'The giant teapot hut', wake: 'WHO is rattling MY kettles?! Everyone to the teapot hut!', stirs: ['Steam is puffing out of the giant teapot hut...', "The teapot hut's lid is rattling! Someone very old and very round is waking up."] },
  },

  // The Fox Shrine Path (its makeover, 2026-11-20): a sacred hill built round its landmarks
  // (render/shrineart.js), zones by height. The Torii Steps on the ground: you come in by the
  // five-tier pagoda (its roofs are the steps up it, a jump apart) and walk under the giant sacred
  // cherry with the straw rope round its trunk, foxfire rising between them (Up to ride it to the
  // cherry's crown); a great gate opens the steep stone stair climbing the hill under a tunnel of
  // vermilion gates. The Lantern Terraces: the pagoda's middle roofs, a lantern bridge from its
  // fourth roof across to the cherry's boughs. The Hokora Heights: the pagoda's top roof, the
  // cherry's crown (by the foxfire) and the summit, where the Fox Shrine stands (its doorway is the way into
  // Tamamo's Sanctum) and the road to the Clockwork Carnival leaves.
  shrine: {
    id: 'shrine', name: 'Fox Shrine Path', theme: 'shrine', town: 'grove', world: { x: 378, y: 86 }, perSpawn: 2,
    // (The hill is soft earth under a grass cap, Petal Meadow's, not the old path's stone slabs.)
    look: { material: 'petal', props: [], ledgeKeep: 1 },
    ...lay({
      width: 2000, ground: 960, by: 'y',
      // The ground, the stair up the hill (render/shrineart.js TS_RUN x TS_RISE) and the summit.
      terrain: [[0, 960], [1000, 960], [1480, 520], [2000, 520]],
      // Up the cherry: from the ground to its low bough, on to its mid bough, on to its crown.
      ropes: [{ x: 610, top: 800, bottom: 960 }, { x: 880, top: 640, bottom: 800 }, { x: 700, top: 480, bottom: 640 }],
      quiet: [[40, 960, 200], [1965, 520, 120], [1720, 520, 90]],
      zones: [
        { name: 'Torii Steps', color: '#e0504a', mobs: ['nekomata'] },
        { name: 'Lantern Terraces', color: '#e0a040', from: 800, mobs: ['nekomata', 'kitsunemiko'], look: { sky: ['#ffb8a8', '#ffd8c8', '#fff0e4'] } },
        { name: 'Hokora Heights', color: '#8f6cc4', from: 560, mobs: ['kitsunemiko'], look: { sky: ['#c8a8e0', '#e8d0f0', '#fff0f4'] } },
      ],
      ledges: [
        // The pagoda's five roofs, a jump apart (drawn with it).
        { x: 220, y: 880, w: 280, bare: true, noProps: true, noRope: true }, { x: 235, y: 800, w: 250, bare: true, noProps: true, noRope: true },
        { x: 250, y: 720, w: 220, bare: true, noProps: true, noRope: true }, { x: 265, y: 640, w: 190, bare: true, noProps: true, noRope: true },
        { x: 280, y: 560, w: 160, bare: true, noProps: true, noRope: true },
        // The lantern bridge from the pagoda's fourth roof to the cherry's mid bough.
        { x: 452, y: 640, w: 131, style: 'bridge', noProps: true, noRope: true },
        // The cherry's low bough, mid bough and crown (drawn with it).
        { x: 580, y: 800, w: 400, bare: true, noProps: true, noRope: true }, { x: 580, y: 640, w: 320, bare: true, noProps: true, noRope: true },
        { x: 584, y: 480, w: 376, bare: true, noProps: true, noRope: true },
      ],
    }),
    // Its monsters, placed by hand, three a spot, well away from the way in (the arrival rule).
    spawns: [
      { mob: 'nekomata', x: 500, y: 960 }, { mob: 'nekomata', x: 820, y: 960 }, { mob: 'nekomata', x: 1240, y: 740 },
      { mob: 'nekomata', x: 440, y: 880 }, { mob: 'kitsunemiko', x: 340, y: 720 }, { mob: 'kitsunemiko', x: 330, y: 640 }, { mob: 'kitsunemiko', x: 360, y: 560 },
      { mob: 'nekomata', x: 760, y: 800 }, { mob: 'kitsunemiko', x: 760, y: 640 }, { mob: 'kitsunemiko', x: 800, y: 480 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes, foxfire and ways.
    nodes: [
      { ...SPOT.wood(3), x: 300, y: 960 }, { ...SPOT.fruit(3, 'shrine_plum'), x: 680, y: 960 }, { ...SPOT.night(3), x: 940, y: 800 },
      { ...SPOT.fruit(3, 'cherry'), x: 640, y: 640 }, { ...SPOT.fruit(3, 'cherry'), x: 920, y: 480 }, { ...SPOT.ore(3), x: 1530, y: 520 },
    ],
    // A moving part per zone: foxfire rising between the pagoda and the cherry (Up to ride it to the
    // cherry's crown), the petals drifting off the cherry, the paper lanterns on the bridge.
    updrafts: [{ x: 560, w: 44, top: 450, bottom: 960, kind: 'foxfire' }],
    portals: [{ id: 'west', x: 40, y: 960, to: 'ruins', toPortal: 'shrine' }],
    npcs: [],
    // The landmarks: the pagoda, the sacred cherry, the great gate and the torii stair, the Fox
    // Shrine with its fox guardians and a stone lantern.
    deco: [['pagoda', 360, 0], ['sacredtree', 780, 0], ['toriistair', 1000, 0, 960], ['torii', 950], ['foxshrine', 1720, 0, 520],
      ['foxstatue', 1610, 0, 520], ['foxstatue', 1830, 1, 520], ['stonelamp', 1506, 0, 520]],
    lamps: [{ x: 360, y: 930 }, { x: 604, y: 836 }, { x: 956, y: 836 }, { x: 1720, y: 470 }, { x: 1544, y: 390 }, { x: 1896, y: 390 }],
    spirit: { x: 1100, y: 300 },
    habitats: { nekomata: { naps: true, play: true, home: { x: 780, y: 960 } }, kitsunemiko: { naps: true } },
  },

  // Moonlit Ridge (its makeover, 2026-11-20): a walk up a ridgeline built round its landmarks
  // (render/ridgeart.js), zones side by side. The Moonlit Meadow where you come in: the moon gate,
  // two standing moonstones with a capstone across them, the moonbeam rising between them (Up to
  // ride it onto the capstone). The Wolf Den on the knoll: the Lupinas' den, a mound of mossy
  // boulders with a warm doorway, a lantern and a campfire (climb its side boulder to its roof), and
  // a cloud ferrying you over the dip beyond it. The Howling Rock on the summit: a great rock shaped
  // like a wolf howling at the moon (a gust at its foot bounces you onto its crown, the top of
  // Howling Rock for the quests), and the road to the
  // observatory at the summit's end.
  ridge: {
    id: 'ridge', name: 'Moonlit Ridge', theme: 'ridge', town: 'crag', world: { x: 246, y: 104 }, perSpawn: 3,
    // (The ridge is soft night earth under a grass lip, not the old heavy cobbles.)
    look: { material: 'grove', props: [], ledgeKeep: 1 },
    ...lay({
      width: 2000, ground: 900, by: 'x',
      // The meadow, the knoll, the dip, the summit.
      terrain: [[0, 900], [640, 900], [640, 780], [1000, 780], [1000, 880], [1320, 880], [1320, 640], [2000, 640]],
      // Down each rock face, beside it from the top.
      ropes: [{ x: 630, top: 780, bottom: 900 }, { x: 1010, top: 780, bottom: 880 }, { x: 1310, top: 640, bottom: 880 }],
      quiet: [[40, 900, 200], [1960, 640, 120]],
      zones: [
        { name: 'Moonlit Meadow', color: '#6a8ad0', from: 0, mobs: ['lupina'] },
        { name: 'Wolf Den', color: '#8a7ab0', from: 640, mobs: ['lupina', 'meteorgolem'], look: { sky: ['#2a2e6a', '#4a4e8a', '#8a8ac0'] } },
        { name: 'Howling Rock', color: '#a8b8e0', from: 1320, mobs: ['meteorgolem', 'lupina'], look: { sky: ['#1e2058', '#3a3c7a', '#6a6aa8'] } },
      ],
      ledges: [
        // The moon gate's capstone (drawn with it) and a rock shelf up to the knoll.
        { x: 270, y: 740, w: 220, bare: true, noProps: true, noRope: true },
        { x: 500, y: 820, w: 132, root: 'right', noProps: true, noRope: true },
        // The den's side boulder and its roof (drawn with it).
        { x: 670, y: 720, w: 76, bare: true, noProps: true, noRope: true }, { x: 730, y: 660, w: 220, bare: true, noProps: true, noRope: true },
        // The Howling Rock's crown and its chest (drawn with it).
        { x: 1620, y: 480, w: 100, bare: true, noProps: true, noRope: true }, { x: 1750, y: 560, w: 84, bare: true, noProps: true, noRope: true },
        // The cloud ferrying you over the dip, knoll to summit.
        { x: 1004, y: 720, w: 110, drift: { dx: 206, period: 9 }, style: 'earth', material: 'sky' },
      ],
    }),
    // Its monsters, placed by hand, three a spot, well away from the ways in (the arrival rule).
    spawns: [
      { mob: 'lupina', x: 520, y: 900 }, { mob: 'lupina', x: 380, y: 740 }, { mob: 'lupina', x: 560, y: 820 },
      { mob: 'lupina', x: 740, y: 780 }, { mob: 'meteorgolem', x: 980, y: 780 }, { mob: 'lupina', x: 880, y: 660 },
      { mob: 'meteorgolem', x: 1110, y: 880 }, { mob: 'meteorgolem', x: 1500, y: 640 }, { mob: 'meteorgolem', x: 1670, y: 480 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes, moonbeam and ways.
    nodes: [
      { ...SPOT.wood(3), x: 170, y: 900 }, { ...SPOT.herb(3, 'moon_thyme'), x: 260, y: 900 }, { ...SPOT.ore(3), x: 860, y: 780 },
      { ...SPOT.ore(3, { gem: 0.16 }), x: 760, y: 660 }, { ...SPOT.night(3), x: 1240, y: 880 }, { ...SPOT.herb(3, 'moon_thyme'), x: 1380, y: 640 },
    ],
    // A moving part per zone: the moonbeam rising through the moon gate, the cloud over the dip,
    // a gust at the Howling Rock's foot.
    updrafts: [{ x: 380, w: 50, top: 700, bottom: 900, kind: 'wisplight' }],
    springs: [{ x: 1598, y: 640, up: 180, kind: 'gust' }],
    portals: [{ id: 'west', x: 40, y: 900, to: 'crag', toPortal: 'ridge' }],
    npcs: [],
    // The landmarks: the moon gate, the den, the Howling Rock, and moonstones by the dip and the road.
    deco: [['moongate', 380, 0], ['wolfden', 840, 0, 780], ['wolfrock', 1650, 0, 640], ['moonstone', 1200, 0, 880], ['moonstone', 1880, 1, 640]],
    lamps: [{ x: 380, y: 860 }, { x: 840, y: 740 }, { x: 944, y: 760 }, { x: 1650, y: 600 }],
    spirit: { x: 1200, y: 600 },
    habitats: { lupina: { play: true, home: { x: 840, y: 780 } }, meteorgolem: { naps: true } },
  },



  // Serpent Springs (its makeover, 2026-11-20): an onsen hillside built round its landmarks
  // (render/springart.js), zones by height. The Hot Spring Pools on the ground: you come in by the
  // bathhouse (steam off its chimney lifts you onto its roof, Up to ride it), the quiet hot pool
  // beside it where you fish (the Lamias never come down into it), and the first of the white
  // mineral terraces. The Waterfall Steps: the terraces climbing the hill, a steaming pool on every
  // step, up to the top basin, where the falls pour off the summit in front of the rose-grown arch
  // into Lilith's Rose Grotto. The Steam Heights: the wooden aqueduct on stilts over the terraces
  // (a rope down from its west end, a hop up to it from the top basin), and the summit, where the
  // Serpent Stone coils and the roads to the Candy Volcano and
  // Frozen Peak leave.
  springs: {
    id: 'springs', name: 'Serpent Springs', theme: 'springs', town: 'grove', world: { x: 256, y: 40 }, perSpawn: 3,
    // (The hill is warm mineral earth under a white crust, no grass over the pools; mountains behind,
    // not the gorge's tall cliffs, which read as windows.)
    look: { material: 'onsen', skyline: 'peaks', props: [], ledgeKeep: 1 },
    ...lay({
      width: 2200, ground: 900, by: 'y',
      // The ground with the hot pool sunk in it, the terraces' steps (render/springart.js
      // TV_STEPS), the top basin under the falls, the cliff and the summit.
      terrain: [[0, 900], [440, 900], [456, 920], [624, 920], [644, 892], [664, 892], [664, 900], [860, 900], [860, 820], [1040, 820], [1040, 740], [1220, 740], [1220, 660], [1400, 660], [1400, 580], [1680, 580], [1680, 420], [2200, 420]],
      // Down from the bathhouse roof's corner; from the aqueduct's west end to the first terrace;
      // down the cliff beside the falls.
      ropes: [{ x: 356, top: 770, bottom: 900 }, { x: 920, top: 500, bottom: 820 }, { x: 1670, top: 420, bottom: 580 }],
      quiet: [[40, 900, 200], [432, 900, 80], [1610, 580, 90], [1760, 420, 90], [2160, 420, 120]],
      zones: [
        { name: 'Hot Spring Pools', color: '#e0705a', mobs: ['lamia'] },
        { name: 'Waterfall Steps', color: '#4fb0d8', from: 780, mobs: ['lamia', 'shade'], look: { sky: ['#9fd8e8', '#cfeef0', '#fff4ea'] } },
        { name: 'Steam Heights', color: '#8a86b0', from: 520, mobs: ['shade', 'lamia'], look: { sky: ['#c8c4e0', '#e4e0f0', '#fff4f0'] } },
      ],
      ledges: [
        // The bathhouse's roof walk, the aqueduct's deck, the Serpent Stone's coils (drawn with them).
        { x: 230, y: 770, w: 140, bare: true, noProps: true, noRope: true },
        { x: 900, y: 500, w: 620, bare: true, noProps: true, noRope: true },
        { x: 1880, y: 340, w: 220, bare: true, noProps: true, noRope: true }, { x: 1922, y: 260, w: 156, bare: true, noProps: true, noRope: true },
      ],
    }),
    // The hot pool beside the bathhouse, where you fish (a stone lip on its far bank the Lamias never cross).
    water: [{ x1: 450, x2: 630, y: 912, kind: 'hot' }],
    // Its monsters, placed by hand, three a spot, well away from the ways in and the fishing spot.
    spawns: [
      { mob: 'lamia', x: 300, y: 770 }, { mob: 'lamia', x: 800, y: 900 }, { mob: 'lamia', x: 1000, y: 820 }, { mob: 'lamia', x: 1150, y: 740 },
      { mob: 'shade', x: 1280, y: 660 }, { mob: 'shade', x: 1000, y: 500 }, { mob: 'lamia', x: 1240, y: 500 }, { mob: 'shade', x: 2000, y: 260 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes, steam and ways.
    nodes: [
      { ...SPOT.fiber(3), x: 170, y: 900 }, { ...SPOT.herb(3, 'steam_ginger'), x: 680, y: 900 }, { ...SPOT.wood(3), x: 870, y: 820 },
      { ...SPOT.herb(3, 'steam_ginger'), x: 1120, y: 500 }, { ...SPOT.fiber(3), x: 1460, y: 500 }, { ...SPOT.ore(3), x: 1880, y: 420 },
    ],
    // A moving part per zone: steam off the bathhouse chimney (Up to ride it onto the roof), the
    // falls, the steam rising off every pool and the aqueduct.
    updrafts: [{ x: 252, w: 56, top: 740, bottom: 900, kind: 'mist' }],
    portals: [
      { id: 'west', x: 40, y: 900, to: 'cave', toPortal: 'springs' },
      { id: 'east', x: 2160, y: 420, to: 'peak', toPortal: 'west' },
    ],
    npcs: [],
    // The landmarks: the bathhouse, the terraces, the rose arch and the falls in front of it, the
    // aqueduct over the terraces, the Serpent Stone.
    deco: [['bathhouse', 300, 0], ['terraces', 860, 0, 900], ['rosearch', 1610, 0, 580], ['waterfall', 1650, 160, 580], ['aqueduct', 1210, 0, 500], ['serpentstone', 1990, 0, 420]],
    lamps: [{ x: 300, y: 860 }, { x: 250, y: 830 }, { x: 1020, y: 530 }, { x: 1380, y: 530 }, { x: 1610, y: 540 }, { x: 1990, y: 220 }],
    spirit: { x: 1300, y: 300 },
    habitats: { lamia: { naps: true, home: { x: 800, y: 900 } }, shade: { play: true } },
  },


  // Frozen Peak (its makeover, 2026-11-20): a real mountain (render/peakart.js), zones by height.
  // You arrive on the windswept Summit by the Yuki-onna's little snow shrine; the mountain's snowy
  // mass runs down from it to a mid shelf and then the frozen lake. A rope bridge crosses from the
  // summit to the glacier lip of the Great Icefall, a giant frozen waterfall: the Icefall Crevasse
  // is its ice shelves stepping down either side of it, an ice ladder cut up its middle, a floe
  // drifting over from the mid shelf, and the howling wind beside it to ride back up. The Frozen
  // Lake at the bottom: igloos on the shore, the ice-fishing hole, a frost vent bouncing you onto
  // the first shelf, a high ledge, and the way out to the Sky Garden.
  peak: {
    id: 'peak', name: 'Frozen Peak', theme: 'snow', town: 'grove', world: { x: 312, y: 18 }, perSpawn: 3,
    // (The mountain's mass is packed snow, not the snowfield's slabs.)
    look: { material: 'snowpeak' },
    ...lay({
      width: 1800, ground: 1120, by: 'y', quiet: [[40, 280, 200], [1760, 1120, 160], [1550, 1120, 200]],
      // The mountain: the summit, a cliff down to the mid shelf, a cliff down to the lake's shore;
      // the frozen lake lies sunk in the shore behind snowy lips.
      terrain: [[0, 280], [460, 280], [460, 700], [760, 700], [760, 1120], [1420, 1120], [1420, 1112], [1450, 1112], [1450, 1136], [1650, 1136], [1650, 1120], [1800, 1120]],
      zones: [
        { name: 'Frozen Lake', color: '#7ab8e8', mobs: ['cloudsheep', 'yukionna'] },
        { name: 'Icefall Crevasse', color: '#8f8ad0', from: 820, mobs: ['yukionna', 'cloudsheep'], look: { sky: ['#9fb8e8', '#c8d8f4', '#eef4ff'] } },
        { name: 'Summit', color: '#e8f4ff', from: 460, mobs: ['yukionna'], look: { sky: ['#6a8ad0', '#a8c4f0', '#f0f6ff'] } },
      ],
      ledges: [
        // The rope bridge from the summit to the glacier lip (drawn with the icefall).
        { x: 460, y: 300, w: 530, style: 'bridge', noProps: true, noRope: true }, { x: 990, y: 246, w: 220, bare: true, noProps: true, noRope: true },
        // The ice shelves stepping down either side of the icefall, each growing out of the ice.
        { x: 820, y: 400, w: 290, root: 'right', noRope: true }, { x: 1090, y: 520, w: 210, root: 'left', noRope: true },
        { x: 820, y: 640, w: 290, root: 'right', noRope: true }, { x: 1090, y: 760, w: 290, root: 'left', noRope: true },
        { x: 820, y: 880, w: 290, root: 'right', noRope: true }, { x: 1090, y: 1000, w: 290, root: 'left', noRope: true },
        // Two long ice ridges and a high ledge jutting from the east cliff.
        { x: 1340, y: 420, w: 460, root: 'right', noRope: true }, { x: 1300, y: 640, w: 500, root: 'right', noRope: true },
        { x: 1560, y: 880, w: 240, root: 'right', noRope: true },
        // The ice floe drifting from the mid shelf over to the icefall.
        { x: 762, y: 680, w: 70, drift: { dx: 70, period: 6 } },
      ],
      ropes: [
        // Down the cliffs, beside them.
        { x: 470, top: 280, bottom: 700 }, { x: 770, top: 700, bottom: 1120 },
        // The ice ladder up the icefall's middle, a stretch between each shelf.
        ...[[1000, 1120], [880, 1000], [760, 880], [640, 760], [520, 640], [400, 520], [246, 400]].map(([top, bottom]) => ({ x: 1100, top, bottom, ladder: true })),
        // Down from the high ledge, and between the ridges and the ledge.
        { x: 1690, top: 880, bottom: 1120 }, { x: 1500, top: 420, bottom: 640 }, { x: 1640, top: 640, bottom: 880 },
      ],
    }),
    // Its monsters, placed by hand, three a spot, well away from the ways in (the arrival rule).
    spawns: [
      { mob: 'yukionna', x: 600, y: 300 }, { mob: 'yukionna', x: 840, y: 300 }, { mob: 'yukionna', x: 1160, y: 246 },
      { mob: 'yukionna', x: 940, y: 400 }, { mob: 'yukionna', x: 1240, y: 520 }, { mob: 'cloudsheep', x: 940, y: 640 },
      { mob: 'cloudsheep', x: 1260, y: 760 }, { mob: 'yukionna', x: 940, y: 880 }, { mob: 'cloudsheep', x: 1260, y: 1000 },
      { mob: 'cloudsheep', x: 600, y: 700 }, { mob: 'cloudsheep', x: 940, y: 1120 }, { mob: 'yukionna', x: 1200, y: 1120 },
      { mob: 'yukionna', x: 1440, y: 420 }, { mob: 'yukionna', x: 1680, y: 420 }, { mob: 'cloudsheep', x: 1400, y: 640 }, { mob: 'yukionna', x: 1720, y: 640 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes and ways.
    nodes: [
      { ...SPOT.ore(4), x: 160, y: 280 }, { ...SPOT.fruit(4, 'snow_peach'), x: 290, y: 280 }, { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 420, y: 280 },
      { ...SPOT.ore(4), x: 1340, y: 1120 }, { ...SPOT.ore(4, { gem: 0.2 }), x: 1600, y: 880 },
    ],
    // A moving part per zone: the drifting floe, the howling wind up beside the icefall (Up to ride
    // it), and a frost vent on the shore bouncing you onto the first shelf.
    springs: [{ x: 1250, y: 1120, up: 160, kind: 'gust' }],
    updrafts: [{ x: 792, w: 44, top: 250, bottom: 1120, kind: 'gust' }],
    // The lake's ice (drawn as a frozen sheet: you stand on it and fish through a hole).
    water: [{ x1: 1450, x2: 1650, y: 1136, kind: 'ice' }],
    portals: [
      { id: 'west', x: 40, y: 280, to: 'springs', toPortal: 'east' },
      { id: 'east', x: 1760, y: 1120, to: 'sky', toPortal: 'peak' },
    ],
    npcs: [],
    // The landmarks: the snow shrine and a great pine on the summit, the icefall, a snowman on the
    // mid shelf, igloos on the shore.
    deco: [['snowshrine', 250, 0, 280], ['snowpine', 440, 0, 280], ['icefall', 1100, 0], ['snowman', 690, 0, 700], ['igloo', 1360, 0], ['igloo', 1540, 1]],
    lamps: [{ x: 362, y: 250 }, { x: 1326, y: 1100 }, { x: 1506, y: 1100 }, { x: 1100, y: 1080 }],
    spirit: { x: 1400, y: 400 },
    habitats: { yukionna: { play: true, naps: true }, cloudsheep: { naps: true, home: { x: 940, y: 1120 } } },
  },



  // Starfall Heights (its makeover, 2026-11-20): a smaller valley round its landmarks
  // (render/starfallart.js), zones side by side. The West Rim where you arrive, a crescent moon
  // hung over it on golden chains like a hammock (its cradle is the top of the heights), a long
  // star-cloud bank and the steps down past the star pool. The Fallen Star Crater: the Fallen Star
  // itself resting on the crater floor, asleep, its upper arms ledges, vines down from
  // its arms, the starlight rising behind it (Up to ride it), Selene walking its floor and a
  // star-cloud ferry gliding over it rim to rim. The East Rim: a long star-cloud bank, the steps
  // up, little stars stepping up to the floating island with the gazebo, the way to the Moon
  // Terrace, and the way to Cloudcatch Pier at the rim's end.
  starfall: {
    id: 'starfall', name: 'Starfall Heights', theme: 'sky', music: 'starfall', town: 'grove', world: { x: 390, y: 34 }, perSpawn: 4,
    look: { sky: ['#1d1b48', '#4a3f8c', '#a68ad6'], sun: '#e6dcff', far: '#5a4f9e', mid: '#6a5fa8', midTrim: '#8a7cc8', face: 'moon', stars: true, shooting: true, rainbow: 0, light: 'starfall', material: 'starcloud', props: [], ledgeKeep: 1 },
    ...lay({
      width: 2200, ground: 1040, by: 'x',
      // The valley: the rims, a step down either side (the star pool sunk in the west one), the crater.
      terrain: [[0, 520], [440, 520], [440, 700], [530, 700], [544, 712], [636, 712], [650, 700], [720, 700], [720, 1040], [1480, 1040], [1480, 700], [1760, 700], [1760, 520], [2200, 520]],
      ropes: [
        // Down each cliff step, beside the wall.
        { x: 450, top: 520, bottom: 700 }, { x: 730, top: 700, bottom: 1040 }, { x: 1470, top: 700, bottom: 1040 }, { x: 1750, top: 520, bottom: 700 },
        // Down from the moon's cradle; vines down from the star's arms.
        { x: 230, top: 382, bottom: 520 }, { x: 900, top: 759, bottom: 1040 }, { x: 1300, top: 759, bottom: 1040 },
      ],
      quiet: [[40, 520, 200], [2160, 520, 160], [2140, 380, 140], [500, 700, 120]],
      zones: [
        { name: 'West Rim', color: '#8fa8f0', from: 0, mobs: ['windbird', 'shepherdess', 'kiterider'] },
        { name: 'Fallen Star Crater', color: '#e0b84a', from: 720, mobs: ['starspirit', 'monk', 'windbird'], look: { sky: ['#2a1e58', '#5a3f8c', '#c08ad6'] } },
        { name: 'East Rim', color: '#c8b8ff', from: 1480, mobs: ['starspirit', 'harpist', 'monk'], look: { sky: ['#141238', '#3a2f7c', '#8a7ad0'] } },
      ],
      ledges: [
        // The moon's cradle (drawn with it).
        { x: 220, y: 382, w: 120, bare: true, noProps: true, noRope: true },
        // The long star-cloud banks either side of the crater.
        { x: 446, y: 560, w: 374, noRope: true }, { x: 1380, y: 560, w: 374, noRope: true },
        // The Fallen Star's upper arms (drawn with it).
        { x: 885, y: 759, w: 153, bare: true, noProps: true, noRope: true }, { x: 1162, y: 759, w: 153, bare: true, noProps: true, noRope: true },
        // Little stars stepping up to the gazebo's island (drawn with it as an island).
        { x: 1800, y: 460, w: 80, noRope: true }, { x: 1880, y: 380, w: 320, bare: true, noProps: true, noRope: true },
        // The star-cloud ferry, gliding across the crater rim to rim.
        { x: 720, y: 700, w: 130, drift: { dx: 630, period: 16 } },
      ],
    }),
    // Its monsters, placed by hand, three a spot, well away from the ways in (the arrival rule).
    spawns: [
      { mob: 'windbird', x: 500, y: 560 }, { mob: 'kiterider', x: 740, y: 560 },
      { mob: 'shepherdess', x: 780, y: 1040 }, { mob: 'monk', x: 1000, y: 1040 }, { mob: 'starspirit', x: 1200, y: 1040 }, { mob: 'harpist', x: 1420, y: 1040 },
      { mob: 'monk', x: 958, y: 759 }, { mob: 'starspirit', x: 1242, y: 759 },
      { mob: 'harpist', x: 1440, y: 560 }, { mob: 'starspirit', x: 1700, y: 560 }, { mob: 'monk', x: 1680, y: 700 },
    ],
    // Its gathering spots, placed by hand, clear of the monsters, ropes and ways.
    nodes: [
      { ...SPOT.night(4), x: 280, y: 382 }, { ...SPOT.herb(4, 'star_anise'), x: 620, y: 560 }, { ...SPOT.ore(4), x: 690, y: 700 },
      { ...SPOT.ore(4, { gem: 0.2 }), x: 1530, y: 700 }, { ...SPOT.wood(4), x: 1570, y: 560 }, { ...SPOT.fiber(4), x: 1840, y: 460 },
    ],
    // A moving part per zone: the moon swaying on its chains, starlight rising behind the Fallen
    // Star up past its tip (Up to ride it, and catch the ferry going over), and the ferry itself.
    updrafts: [{ x: 1100, w: 56, top: 600, bottom: 1040, kind: 'wisplight' }],
    // The star pool sunk in the west step: night sky in the cloud.
    water: [{ x1: 544, x2: 636, y: 712, kind: 'star' }],
    portals: [{ id: 'west', x: 40, y: 520, to: 'sky', toPortal: 'starfall' }, { id: 'whale', x: 2160, y: 520, to: 'cloudcatch_pier', toPortal: 'west', label: 'Cloudcatch Pier' }],
    npcs: [],
    // The landmarks: the moon cradle, the Fallen Star, the gazebo's island and the gazebo.
    deco: [['mooncradle', 280, 0, 424], ['fallenstar', 1100, 0], ['skyisland', 2040, 2, 510], ['skygazebo', 2020, 0, 380]],
    lamps: [{ x: 1100, y: 840 }, { x: 2020, y: 340 }, { x: 280, y: 360 }],
    spirit: { x: 1100, y: 520 },
    habitats: { windbird: { play: true }, starspirit: { naps: true, home: { x: 1100, y: 1040 } }, shepherdess: { naps: true }, monk: { naps: true }, kiterider: { play: true } },
    // Its flyers keep over the floors they live on, not out over the open crater (world/mobs.js).
    flyersStay: true,
  },

});

// ---------- The queens' trial arenas ----------
//
// Each queen waits in her own arena at the end of her region (story chapters 3-6): one open floor
// with a ledge on each side to get up on when the floor itself is about to be hit. `trial` names
// the queen's trial (data/story.js); the arena is yours alone. After her trial she also comes back
// on her region's map now and then (the spawn `after` her trial quest).
const arena = (id, name, theme, town, world, look, deco, back) => ({
  id, name, theme, town, world, trial: id, look,
  width: 1400, height: 560, groundY: 480,
  terrain: [[0, 480], [1400, 480]],
  platforms: [{ x: 120, y: 400, w: 300 }, { x: 980, y: 400, w: 300 }, { x: 560, y: 330, w: 280, thick: 40 }],
  ropes: [{ x: 600, top: 330, bottom: 480, ladder: true }],
  portals: [{ id: 'west', x: 40, y: 480, to: back[0], toPortal: back[1] }],
  npcs: [],
  deco,
  spawns: [],
});

Object.assign(MAPS, {
  // Sylvana's bower: white flowers and green light under one enormous tree.
  bower: arena('bower', "Sylvana's Bower", 'forest', 'harbor', { x: 294, y: 168 },
    { sky: ['#7fd6b8', '#c8f0d8', '#fff6e0'], far: '#7fc99e', mid: '#5fb88a', light: 'morning', edges: 'flowers', props: ['flower', 'tulip', 'flower', 'chime'], drift: 'leaf', rainbow: 0 },
    [['bigtree', 700, 0], ['giantflower', 240, 1], ['giantflower', 1160, 2]], ['glade', 'bower']),
  // Tamamo's sanctum: foxfire lanterns round a great gate, at dusk.
  sanctum: arena('sanctum', "Tamamo's Sanctum", 'shrine', 'grove', { x: 388, y: 100 },
    { sky: ['#6a4a9a', '#e88ab0', '#ffd0a8'], light: 'dusk' },
    [['torii', 700], ['foxstatue', 560, 0], ['foxstatue', 840, 1], ['sakura', 200, 0], ['sakura', 1200, 1]], ['shrine', 'sanctum']),
  // Lilith's grotto behind the waterfall: a night garden of warm roses.
  grotto: arena('grotto', 'Rose Grotto', 'springs', 'grove', { x: 244, y: 30 },
    { sky: ['#3a2450', '#7a3f74', '#d87aa0'], far: '#5a3a6a', mid: '#7a4a7e', midTrim: '#a86a9a', stars: true, face: 'moon', light: 'dusk', drift: 'petal', props: ['flower', 'tulip', 'reed', 'flower'] },
    [['hotspring', 700], ['giantflower', 260, 0], ['giantflower', 1140, 0]], ['springs', 'grotto']),
  // Selene's moon terrace: the moon close overhead, stars falling slowly.
  terrace: arena('terrace', 'Moon Terrace', 'sky', 'grove', { x: 396, y: 22 },
    { sky: ['#14123a', '#3a3184', '#8a74c8'], sun: '#e6dcff', far: '#4a3f8e', mid: '#5a4f9e', midTrim: '#7a6cc0', face: 'moon', stars: true, shooting: true, rainbow: 0, light: 'starfall', material: 'starcloud', props: ['cloudpuff', 'star'], drift: 'sparkle' },
    [['moonstone', 700], ['cloudpillar', 260], ['cloudpillar', 1140]], ['starfall', 'terrace']),
});

// Prismaris's dark throne (Chapter 10's trial, 2026-11-19): his throne room with every light drunk
// but the glowing alarm clock he hugs; Elder Shiratama sits by the throne with a candle
// (render/trial.js). Through its own door beside the Crystal Throne's.
MAPS.nightthrone = arena('nightthrone', 'The Dark Throne', 'cave', 'grove', { x: 366, y: 190 },
  { sky: ['#0a0820', '#1a1440', '#2f2766'], far: '#241e58', mid: '#2f2870', material: 'throne', ceiling: true, light: 'throne', islands: 'stone', skyline: 'columns', props: [] },
  [['throne', 700], ['crystalspire', 320, 1], ['crystalspire', 1080, 0]], ['cave', 'nightthrone']);
MAPS.cave.portals.push({ id: 'nightthrone', x: 560, y: 800, to: 'nightthrone', toPortal: 'west', label: 'The Dark Throne' });
// (Who waits there, for a quest's "where to go": core/quests.js mobPlaces.)
MAPS.nightthrone.trialBoss = 'nightking';

// The Palace at Dawn (Chapter 10's finale, 2026-11-19): the lawn before the Mochi palace on its hill,
// the sun coming up behind it (render/dawnpalace.js), where the Queen's alarm clock rings itself
// giant. Up the path past the palace door in Sprout Village.
MAPS.dawnpalace = arena('dawnpalace', 'The Palace at Dawn', 'meadow', 'sprout', { x: 60, y: 176 },
  { sky: ['#9a8ad8', '#ffb0c8', '#ffe0a8'], painted: 'dawnpalace', light: 'morning', edges: 'flowers', props: ['flower', 'tulip', 'flower'], clouds: false, rainbow: 0 },
  [['sakura', 220, 0], ['sakura', 1180, 1]], ['sprout', 'dawnpalace']);
MAPS.dawnpalace.trialBoss = 'alarm';
// (Always dawn there, and never rain: its own light, whatever the clock.)
MAPS.dawnpalace.ownLight = true;
MAPS.sprout.portals.push({ id: 'dawnpalace', x: 380, y: 480, to: 'dawnpalace', toPortal: 'west', label: 'Palace Lawn', labelAt: 184, way: true, signed: true, wipe: ['#ffb0c8', '#ffe0a8'] });

// Lilith's grotto behind the waterfall keeps its own rose-lit dusk, day or night.
MAPS.grotto.ownLight = true;
// (backstage in the Glade: the door in the stage tree's roots, behind the leaf curtains)
MAPS.glade.portals.push({ id: 'bower', x: 2280, y: 920, to: 'bower', toPortal: 'west', label: "Sylvana's Bower", labelAt: 66, way: true, signed: true, wipe: ['#d8f0d8', '#fff8f0'], art: { kind: 'backstage', light: '#fff0d8' } });
// The way to the Clockwork Carnival (its rooms are with the dungeons above).
MAPS.springs.portals.push({ id: 'volcano', x: 1760, y: 420, to: 'sugar_trail', toPortal: 'west', label: 'Candy Volcano' });
MAPS.ridge.portals.push({ id: 'observatory', x: 1960, y: 640, to: 'observatory_steps', toPortal: 'west', label: 'Star Observatory' });
MAPS.shrine.portals.push({ id: 'carnival', x: 1965, y: 520, to: 'carnival_gate', toPortal: 'west', label: 'Clockwork Carnival' });
MAPS.shrine.portals.push({ id: 'sanctum', x: 1720, y: 520, to: 'sanctum', toPortal: 'west', label: "Tamamo's Sanctum", mouth: 29, labelAt: 150 });
// The Tea Terraces' fishing stone over the pond.
MAPS.tea.platforms.push({ x: 1620, y: 1000, w: 60, style: 'stone', walkOn: true });
// Serpent Springs: the grotto is through the rose arch behind the waterfall.
MAPS.springs.portals.push({ id: 'grotto', x: 1610, y: 580, to: 'grotto', toPortal: 'west', label: 'Rose Grotto', mouth: 29, labelAt: 140 });
// Cloud cotton on the high cloud by the Moon Terrace, a quiet spot above the busy east rim
// (placed by hand: the rim's own floors are full of monsters).
MAPS.starfall.portals.push({ id: 'terrace', x: 2140, y: 380, to: 'terrace', toPortal: 'west', label: 'Moon Terrace' });
// Twinkle, the fallen star, on the lip of the West Rim looking down into the crater she fell into
// (clear of the monsters, which keep to the crater and the ledges past x 500).
MAPS.starfall.npcs.push({ id: 'twinkle', x: 300 });

// The queens roam their regions as field bosses (from the start: the story is optional), back
// every ten minutes or so after they fall.
MAPS.glade.spawns.push({ mob: 'sylvana', x: 2100, y: 920, respawn: 600 });
MAPS.shrine.spawns.push({ mob: 'tamamo', x: 780, y: 960, respawn: 600 });
MAPS.springs.spawns.push({ mob: 'lilith', x: 1300, y: 500, respawn: 600 });
MAPS.starfall.spawns.push({ mob: 'selene', x: 1200, y: 1040, respawn: 600 });

// (No homestones: the shortcut-home stones at the big hunting maps' far ends were removed 2026-12-02, the player:
// "just remove this portal mechanic". tests/routes.test.js keeps them out.)

// Maps that spawn by the field rule from their own floors (`spawnRule`, data/climb.js lay()): their monsters are
// spread over whatever floors they have now, clear of every way in, gathering spot, fishing spot, bounce spring and
// the ground's low pools.
for (const m of Object.values(MAPS)) {
  const R = m.spawnRule;
  if (!R) continue;
  const quiet = [
    ...m.portals.filter((p) => !p.hidden).map((p) => [p.x, p.y ?? m.groundY, 160]),
    ...(m.nodes ?? []).map((n) => [n.x, n.y, 120]),
    ...(SPOTS[m.id] ?? []).flatMap((f) => [[f.x, f.y, 300], [f.x, m.groundY, 300]]),
    ...(m.springs ?? []).map((s) => [s.x, s.y, 60]),
    ...(m.terrain ?? []).filter(([, y]) => y > m.groundY).map(([x, y]) => [x, y, 400]),
  ];
  const ledges = m.platforms.filter((p) => !p.drift && !p.thick && p.art !== 'lip');
  // (a field boss placed by hand, a queen's rematch, keeps its own spot)
  const bosses = (m.spawns ?? []).filter((s) => s.respawn);
  m.spawns = [...lay({ width: m.width, ground: m.groundY, by: 'y', terrain: m.terrain, ledges, zones: R.zones, quiet, ropes: m.ropes ?? [], monsters: R.monsters }).spawns, ...bosses];
}

// Safe arrival (the map rules): no monster starts near a way in or where you appear.
for (const m of Object.values(MAPS)) if (!m.dungeon && m.spawns?.length) clearArrivals(m, MOBS, NODES[m.id]);

// Every map's gathering spots, settled clear of what was added after its layout (data/climb.js).
for (const m of Object.values(MAPS)) settleSpots(m, SPOTS[m.id]);

// ---------- Interiors (the interior rule, docs/art/art-bible.md) ----------
// Every room that is inside something is built like a room: a ceiling over it, a floor of its own
// material, ledges that belong to the building (galleries hung on chains in halls, iron or timber
// catwalks in workshops, forges, mines and backstage; the Hollow keeps its root ledges), and
// indoor things on its floor instead of grass and flowers. Rooms that are outdoors (the manor's
// garden and rooftop, the reef, the midway, the stage acts painted as outdoor sets) stay as they are.
const GALLERY_PROPS = { props: ['candle', 'books', 'column', 'candle', 'orb'], ledgeProp: 'candle' };
const SEA_HALL = { islands: 'gallery', material: 'marble', ceiling: 'manor', trim: '#bfeeff', ceilingTint: { band: '#2e5a86', trim: '#bfeeff', swag: '#4fb8c0', lamp: '#d8fbff' }, props: ['crystal', 'orb', 'crystal'], ledgeProp: 'crystal', edges: null, propKeep: 0.64 };
// (The manor's halls: candles, books and crystal balls, kept sparse; no empty stub pedestals.)
const MANOR_HALL_PROPS = { props: ['candle', 'books', 'orb', 'candle'], ledgeProp: 'candle', propKeep: 0.66 };
const THEATRE_HALL = { islands: 'gallery', material: 'parquet', ceiling: 'curtain', trim: '#ffd36b', props: ['column', 'lamp', 'poster', 'candle'], ledgeProp: 'candle', edges: null };
const INTERIORS = {
  // (Rootwood Hollow's rooms draw their own root ceiling as scenery, not the cave's stone one.)
  // The manor's halls: galleries on gilded chains.
  // (The gallery, ballroom and hallway's ledges are marble balconies on columns, 2026-11-18.)
  manor3: { islands: 'balcony', ...MANOR_HALL_PROPS },
  // The palace's inner halls in sea-glass marble, their ledges Queen Coralie's display tanks; the
  // grotto is a cave.
  aquarium3: { ...SEA_HALL, islands: 'tank', ledgeProp: null }, aquarium6: { ...SEA_HALL, islands: 'tank', ledgeProp: null }, aquarium4: { ceiling: true, props: ['rock', 'crystal', 'rock'], ledgeProp: 'crystal' },
  // The carnival's buildings: the funhouse, the big top's ring, the toy workshop.
  // (The Funhouse's floors are crooked candy slabs on striped stilts: render/fairground.js, 2026-11-18.)
  carnival2: { islands: 'funfloor', material: 'parquet', ceiling: 'beams', trim: '#ff9ab8', ceilingTint: { band: '#a0507a', lamp: '#ffe2a0' }, props: ['poster', 'lantern'], ledgeProp: null, edges: null, propKeep: 0.66 },
  carnival4: { islands: 'catwalk', material: 'sawdust', ceiling: 'tent', metal: '#c06a8a', props: ['barrel', 'poster', 'crate', 'lantern'], ledgeProp: null, edges: null },
  carnival5: { islands: 'catwalk', material: 'parquet', ceiling: 'beams', metal: '#8a7aa8', props: ['crate', 'barrel', 'books', 'lantern'], ledgeProp: null, edges: null },
  // The observatory's halls: galleries on brass chains.
  // (Their props sparse, and no empty stub pedestals among them: 2026-11-18.)
  observatory2: { islands: 'gallery', ...GALLERY_PROPS, props: ['candle', 'orb', 'books', 'candle'], propKeep: 0.66 }, observatory3: { islands: 'gallery', ...GALLERY_PROPS, props: ['books', 'orb', 'books', 'candle'], propKeep: 0.66 },
  observatory4: { islands: 'gallery', ...GALLERY_PROPS, props: ['books', 'books', 'candle'] }, observatory5: { islands: 'gallery', ...GALLERY_PROPS, props: ['orb', 'candle'], propKeep: 0.66 },
  // The volcano's insides (remade 2026-11-19, render/sugarworks.js): the mine's licorice trestles
  // under rock, the kitchen's tables under beams, the forge's iron grates on toffee-brick piers.
  volcano2: { islands: 'licorice', ceiling: true, props: [], ledgeProp: null, edges: null },
  volcano3: { islands: 'table', material: 'parquet', ceiling: 'beams', trim: '#ff9ab8', ceilingTint: { band: '#9a6048' }, props: [], ledgeProp: null, edges: null },
  volcano4: { islands: 'forgepier', ceiling: 'beams', ceilingTint: { band: '#6a3a3a', lamp: '#ffb070' }, props: [], ledgeProp: null, edges: null },
  // The theatre: its halls under the red valance; backstage under bare beams on catwalks; the
  // acts are painted sets, so only the valance changes over them.
  // (The acts of the Queen's dream are painted sets under the valance: render/dreamsets.js.)
  theatre1: THEATRE_HALL, theatre4: { ceiling: 'curtain' }, theatre6: { ceiling: 'curtain' },
  theatre2: { ceiling: 'curtain' }, theatre3: { ceiling: 'curtain' }, theatre5: { ceiling: 'curtain' },
};
for (const [id, look] of Object.entries(INTERIORS)) MAPS[id].look = { ...MAPS[id].look, ...look };

// The Sweethearts live in their towns (data/sweethearts.js), each by their own house
// (render/sweethouses.js), whose door leads into their room: a cosy inside like your hut's.
const groundOf = (map, x) => {
  const t = map.terrain;
  if (!t) return map.groundY;
  for (let i = 1; i < t.length; i++) {
    if (x <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * ((x - t[i - 1][0]) / (t[i][0] - t[i - 1][0] || 1));
  }
  return t[t.length - 1][1];
};
// Where each room's door stands (render/sweethouses.js draws it in the house's own style).
const ROOM_DOOR = { poppy: 608, lark: 450, rowan: 605, yuzu: 60, celeste: 420, marlowe: 605 };
for (const h of Object.values(SWEETHEARTS)) {
  if (h.special) continue;
  const town = MAPS[h.map];
  town.npcs.push({ id: h.id, x: h.x });
  (town.townPieces ??= []).push([`swhouse_${h.id}`, h.house]);
  town.portals.push({ id: `swh_${h.id}`, x: h.house, y: Math.round(groundOf(town, h.house)), to: `swh_${h.id}`, toPortal: 'door', label: `${h.name}'s House`, door: true });
  MAPS[`swh_${h.id}`] = {
    id: `swh_${h.id}`, name: `${h.name}'s House`, theme: town.theme, isTown: true, private: true, indoor: true, town: town.town, music: town.music,
    // (Just tall enough that the camera shows the whole wall up to the ceiling line, with you on
    // the floor above the status bar.)
    width: 640, height: 372, groundY: 344,
    // (Its floor is painted with the room, render/sweethouses.js: no ground strip of its own.)
    look: { ceiling: true, floor: 'painted', sky: ['#ffe8d8', '#fff2e6', '#fff8f0'], material: 'parquet', propKeep: 1 },
    cottages: [],
    terrain: [[0, 344], [640, 344]],
    platforms: [], ropes: [],
    townPieces: [[`swroom_${h.id}`, 320]],
    portals: [{ id: 'door', x: ROOM_DOOR[h.id], y: 344, to: h.map, toPortal: `swh_${h.id}`, label: 'Outside', door: true }, { id: 'start', x: ROOM_DOOR[h.id], y: 344, hidden: true }],
    npcs: [], spawns: [], deco: [], lamps: [{ x: 320, y: 120, c: '#ffd27a' }],
  };
}

// Maps made in Tengu Studio's New map wizard (data/studio/maps.js): added if no map of that id exists.
for (const [id, m] of Object.entries(STUDIO_MAPS)) if (!MAPS[id]) MAPS[id] = structuredClone(m);

// Layouts edited in Tengu Studio (docs/studio.md; data/layouts/<map>.js): a map's edited platforms, ropes,
// doors, spawns, spots, springs, lamps, ground line or size, laid over everything above, last, so what the
// studio shows is what the game plays.
// (Every map carries its own gathering spots, so the studio's Layout tool shows and moves them; an edited layout's
// spots are written back to data/gathering.js's table, which the game reads first. 2026-12-02: spots kept only in that
// table were invisible to the studio, and a moved one did nothing in the game.)
for (const [id, list] of Object.entries(NODES)) if (MAPS[id] && !MAPS[id].nodes) MAPS[id].nodes = list;
for (const [id, L] of Object.entries(LAYOUTS)) if (MAPS[id] && L?.set) Object.assign(MAPS[id], structuredClone(L.set));
for (const [id, m] of Object.entries(MAPS)) if (NODES[id] && m.nodes && m.nodes !== NODES[id]) NODES[id] = m.nodes;
