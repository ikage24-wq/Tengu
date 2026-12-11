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
    // (what's underfoot (audio/listen.js groundOf): the lane is stone, the windmill's balcony, the watchtower's deck and the footbridge wood)
    underfoot: { ledge: 'wood' },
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
    // (what's underfoot (audio/listen.js groundOf): the meadow and the Giant Flower's leaves are grass, its boughs, the lookout and the jetty wood)
    underfoot: { bough: 'wood', lookout: 'wood', jetty: 'wood' },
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
    // (what's underfoot (audio/listen.js groundOf): the forest floor and the willow's top are grass; branches, canopy decks, limbs, bridges, twig and dock wood)
    underfoot: { branch: 'wood', canopy: 'wood', limb: 'wood', bridge: 'wood', twig: 'wood', dock: 'wood' },
    look: { painted: 'woods', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], sky: ['#bfe8d0', '#e4f6dc', '#f4fbe8'], far: '#b4dcc0', mid: '#94cca4', midTrim: '#6cbc72', light: 'noon', propKeep: 0.8 },
    zones: [
      { name: 'Forest Floor', from: Infinity, color: '#4f9e55' },
      { name: 'Branchways', from: 900, color: '#8a6656' },
      { name: 'Canopy', from: 580, color: '#3f9a7a' },
    ],
    // The tear pond sunk into the floor east of the willow: shallow, its banks soft, you wade through it.
    terrain: [[0, 1000], [1660, 1000], [1712, 1026], [1888, 1026], [1940, 1000], [2800, 1000]],
    water: [{ x1: 1690, x2: 1910, y: 1010, kind: 'pond', noWade: true }],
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



  // Twilight Ruins (remade from scratch 2026-12-06, docs/remakes/twilight-ruins.md, the player's pick "A, Nobody Told
  // Them"): painted (render/twilightruins/, `painted: 'twilightruins'`), 3400 wide. The old Moon Guard's fortress round
  // the Moon Temple. The war ended twenty years ago and nobody told the Pangolin Sentries, so the ruin is still held with
  // total seriousness (the surrender letter never came: it is stuck in a Gargoyle Kids' nest on the temple's gutter, the
  // mailbag had a shiny buckle). You come in from Moonleaf Grove through the gatehouse at the top west (Brann's nine
  // tally marks by its gate, the HALT! sign); the rampart steps down east past the watchtower (the bugler's lookout, a
  // teacup on its parapet) to the sandbagged guard post; down in the courtyard the old Moon Temple, a fallen lintel
  // wedged across its columns, the ridge walk on its roof the Temple Roof (where the Caped Candle stands), the
  // Acolytes' wisp-light rising from their great censer up through it; the east wall and the last tower, the Fox Shrine
  // Path off its top; under it all the crypt, the pangolins' barracks (DAYS WITHOUT INCIDENT: 7,300), out east to the
  // Tanuki Tea Terraces.
  ruins: {
    id: 'ruins', name: 'Twilight Ruins', theme: 'ruins', town: 'grove', world: { x: 322, y: 90 }, perSpawn: 3,
    width: 3400, height: 1280, groundY: 1240,
    look: { painted: 'twilightruins', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'dusk', sky: ['#5e4e9e', '#a888cc', '#f2c6d6'], far: '#9a88c8', mid: '#7a6aa8', midTrim: '#9a8ac0', material: 'crypt', propKeep: 0.8 },
    zones: [
      { name: 'Sunken Crypt', from: Infinity, color: '#5d5285' },
      { name: 'Temple Courtyard', from: 1000, color: '#4f95e0' },
      { name: 'The Ramparts', from: 560, color: '#c84f8a' },
    ],
    // (the crypt floor runs the whole way under it all; the walls, the temple and the towers stand on it, their tops
    // the ledges)
    terrain: [[0, 1240], [3400, 1240]],
    // Every ledge painted as what it is (by `art`): the gatehouse's wall walk, the rampart, the watchtower's lookout,
    // the guard post, the courtyard over the crypt, the fallen lintel across the temple's columns, the ridge walk on the
    // temple's roof (the Temple Roof), the east wall, the last tower.
    platforms: [
      { x: 0, y: 300, w: 660, bare: true, art: 'gatehouse', noSpawn: true },
      { x: 640, y: 440, w: 560, bare: true, art: 'rampart', mobs: ['boneknight'] },
      { x: 1040, y: 250, w: 150, bare: true, art: 'watchtower', noSpawn: true },
      { x: 1160, y: 600, w: 190, bare: true, art: 'post', noSpawn: true },
      { x: 1290, y: 900, w: 1220, bare: true, art: 'yard', mobs: ['wisp', 'wisp', 'gloombat'] },
      { x: 1510, y: 690, w: 680, bare: true, art: 'lintel' },
      { x: 1720, y: 380, w: 260, bare: true, art: 'ridge', mobs: ['gloombat'] },
      { x: 2490, y: 700, w: 420, bare: true, art: 'eastwall', mobs: ['gloombat', 'boneknight'] },
      { x: 2890, y: 420, w: 510, bare: true, art: 'tower', mobs: ['gloombat'] },
    ],
    // The sentries' ladders up the walls, and ropes in the temple and down holes in the courtyard into the crypt, each
    // from a floor to a floor.
    ropes: [
      { x: 650, top: 300, bottom: 440, ladder: true },
      { x: 1060, top: 250, bottom: 440, ladder: true },
      { x: 1194, top: 440, bottom: 600, ladder: true },
      { x: 1336, top: 600, bottom: 900, ladder: true },
      { x: 1420, top: 900, bottom: 1240 },
      { x: 1530, top: 690, bottom: 900 },
      { x: 2170, top: 690, bottom: 900 },
      { x: 2380, top: 900, bottom: 1240 },
      { x: 2500, top: 700, bottom: 900, ladder: true },
      { x: 2900, top: 420, bottom: 700, ladder: true },
    ],
    // The Acolytes' wisp-light, rising from their great censer up through the temple to its ridge walk (Up to ride it).
    updrafts: [{ x: 1850, w: 50, top: 330, bottom: 900, kind: 'wisplight' }],
    // The ruins' painted scenery (render/twilightruins/), each a thing the studio's Layout tool picks and drags.
    scenery: [
      { kind: 'halt', x: 330, y: 300 },
      { kind: 'bugler', x: 1110, y: 250 },
      { kind: 'sandbags', x: 1265, y: 600 },
      { kind: 'cape', x: 1770, y: 380 },
      { kind: 'bunk', x: 470 }, { kind: 'bunk', x: 760 },
      { kind: 'board', x: 1040 },
      { kind: 'mailbox', x: 2760 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), the old ruins' per screen kept on
    // the wider map: Pangolin Sentries in their barracks and marching the ramparts, Gargoyle Kids on the walls and the
    // temple's roof, Ruin Acolytes round their temple and down in the crypt.
    spawnRule: {
      monsters: 24,
      ground: 7,
      zones: [
        { name: 'Sunken Crypt', mobs: ['boneknight', 'wisp', 'boneknight'] },
        { name: 'Temple Courtyard', from: 1000, mobs: ['wisp', 'gloombat'] },
        { name: 'The Ramparts', from: 560, mobs: ['gloombat', 'boneknight'] },
      ],
    },
    spawns: [],
    // Its gathering spots, each on its painted place (render/twilightruins/layout.js sourcesOf): temple mint in a crack of
    // the gatehouse's wall walk and in the temple's garden bed, a young tree rooted in the rampart, an ore seam in the barracks wall
    // and a gem seam in the east crypt, the old banners' fibre on the east wall, moon lilies on the fallen lintel at night.
    nodes: [
      { ...SPOT.herb(2, 'temple_mint'), x: 520, y: 300 }, { ...SPOT.herb(2, 'temple_mint'), x: 2440, y: 900 },
      { ...SPOT.wood(2), x: 860, y: 440 }, { ...SPOT.ore(2), x: 600, y: 1240 }, { ...SPOT.ore(2, { gem: 0.14 }), x: 2960, y: 1240 },
      { ...SPOT.fiber(2), x: 2700, y: 700 }, { ...SPOT.night(2), x: 2060, y: 690 },
    ],
    portals: [
      { id: 'west', x: 110, y: 300, to: 'grove', toPortal: 'east', label: 'Moonleaf Grove', way: true, signed: true, wipe: ['#4a5a9a', '#dce4ff'], art: { kind: 'gate', light: '#ffd8a0' } },
      { id: 'shrine', x: 3320, y: 420, to: 'shrine', toPortal: 'west', label: 'Fox Shrine Path', way: true, signed: true, wipe: ['#e8786a', '#ffe8dc'], art: { kind: 'torii', light: '#ffb894' } },
      { id: 'east', x: 3320, y: 1240, to: 'tea', toPortal: 'west', label: 'Tanuki Tea Terraces', way: true, signed: true, wipe: ['#8ac08a', '#f0f8e0'], art: { kind: 'tunnel', light: '#ffe2a8' } },
    ],
    npcs: [],
    deco: [],
    // Night light only where something gives it: the gate's torch, the watchtower's lantern, the great censer, the
    // barracks' lamp, the east wall's lantern, the shrine way's paper lantern.
    lamps: [
      { x: 202, y: 192, c: '#ffd8a0', art: 'torch' }, { x: 1170, y: 199, c: '#ffe2a8', art: 'lantern' }, { x: 1850, y: 850, c: '#ffe6b0', art: 'censer' },
      { x: 900, y: 1130, c: '#ffd6a0', art: 'barracks' }, { x: 2610, y: 649, c: '#ffd6a8', art: 'lantern' }, { x: 3378, y: 336, c: '#ffb894', art: 'shrine' },
    ],
    spirit: { x: 2660, y: 480 },
    habitats: { boneknight: { naps: true, home: { x: 760, y: 1240 } }, wisp: { play: true }, gloombat: { play: true, naps: true } },
  },



  // Crystal Cave (remade from scratch 2026-12-07, docs/remakes/crystal-cave.md, the player's pick "A, Lights,
  // Please"): painted (render/crystalcave/, `painted: 'crystalcave'`), 2600 wide and tall, zones by height. Prismaris
  // is scared of the dark, so he catches the one sunbeam that falls through the crack in the cave's roof (a big prism
  // wedged in it: DAYLIGHT: IN) and bounces it all the way down to his door with three giant crystal mirrors. The beam
  // zigzags down the cavern and its floors follow it: the Skylight Ledge under the crack at the top (the Sky Garden up
  // the rope ladder, Gem Mimics sunbathing by their sun loungers in the daylight), Mirror One on the west wall, the Tea road coming
  // in at the west mouth, a crystal bridge across to Mirror Two on the east wall (Serpent Springs' warm tunnel past it,
  // the draught rising up the east wall to the crack: Up to ride it), the low walk across to Mirror Three, and at the
  // bottom the turtles' lake, Prismaris's Dark Throne door where the beam ends, and right next to it his old Crystal
  // Throne, shut, with a note pinned on it: MOVED ← P. The beam
  // only passes through the clear crystal bridges, never the rock. In Chapter 10 it goes out (he has drunk every
  // light); after it he has a nightlight of his own.
  cave: {
    id: 'cave', name: 'Crystal Cave', theme: 'cave', town: 'grove', world: { x: 336, y: 148 }, perSpawn: 3,
    width: 2600, height: 1980, groundY: 1900,
    // (what's underfoot (audio/listen.js groundOf): crystal rock, but the bridges and the jetty are wood)
    underfoot: { bridge: 'wood', jetty: 'wood' },
    look: { painted: 'crystalcave', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, ceiling: true, clouds: false, light: 'sunbeam', sky: ['#241e48', '#3a3068', '#54467e'], far: '#3e3268', mid: '#2e2650', midTrim: '#4a3e7a', propKeep: 0.8 },
    // (listed bottom first, each from its height up)
    zones: [
      { name: 'Turtle Lake', from: Infinity, color: '#5ab0c8' },
      { name: 'Mirror Galleries', from: 1460, color: '#a890e0' },
      { name: 'Skylight Ledge', from: 460, color: '#f0c060' },
    ],
    // The cave's floor, the turtles' lake sunk in it. (`noWade`: the turtles turn at its banks, so the jetty is a quiet
    // place to fish.)
    terrain: [[0, 1900], [740, 1900], [772, 1950], [1368, 1950], [1400, 1900], [2600, 1900]],
    water: [{ x1: 744, x2: 1396, y: 1910, kind: 'sunlake', noWade: true }],
    // The rock ledges growing out of the walls (`wall`: the side they grow from), the clear crystal bridges across the
    // middle (the only floors the beam may pass through), the fishing jetty, a crystal floe drifting on the lake.
    platforms: [
      { x: 0, y: 320, w: 640, bare: true, art: 'ledge', wall: 'west' },
      { x: 640, y: 320, w: 980, bare: true, art: 'bridge' },
      { x: 1620, y: 320, w: 980, bare: true, art: 'ledge', wall: 'east' },
      { x: 0, y: 580, w: 760, bare: true, art: 'ledge', wall: 'west' },
      { x: 0, y: 840, w: 660, bare: true, art: 'ledge', wall: 'west' },
      { x: 660, y: 920, w: 1060, bare: true, art: 'bridge' },
      { x: 1650, y: 1080, w: 950, bare: true, art: 'ledge', wall: 'east' },
      { x: 0, y: 1340, w: 560, bare: true, art: 'ledge', wall: 'west' },
      { x: 560, y: 1340, w: 1000, bare: true, art: 'bridge' },
      { x: 1560, y: 1340, w: 1040, bare: true, art: 'ledge', wall: 'east' },
      { x: 0, y: 1600, w: 680, bare: true, art: 'ledge', wall: 'west' },
      { x: 1760, y: 1620, w: 840, bare: true, art: 'ledge', wall: 'east' },
      { x: 744, y: 1900, w: 92, bare: true, art: 'jetty', walkOn: true, noSpawn: true },
      { x: 960, y: 1906, w: 66, bare: true, art: 'floe', afloat: true, noSpawn: true, drift: { dx: 280, period: 16 } },
    ],
    // The crystal ladders, each from a floor to the next one down.
    ropes: [
      { x: 520, top: 320, bottom: 580, ladder: true }, { x: 232, top: 580, bottom: 840, ladder: true },
      { x: 1676, top: 920, bottom: 1080, ladder: true }, { x: 2200, top: 1080, bottom: 1340, ladder: true },
      { x: 360, top: 1340, bottom: 1600, ladder: true }, { x: 100, top: 1600, bottom: 1900, ladder: true },
      { x: 1840, top: 1340, bottom: 1620, ladder: true }, { x: 2540, top: 1620, bottom: 1900, ladder: true },
    ],
    // The draught: the cave breathes in through its mouths and out through the crack, so the air rises up the east wall
    // from Mirror Two to the Skylight Ledge, glittering with crystal dust (Up to ride it). (Tora's lean.)
    updrafts: [{ x: 2400, w: 50, top: 280, bottom: 1080, kind: 'draught' }],
    // The cave's painted scenery (render/crystalcave/), each a thing the studio's Layout tool picks and drags: the prism
    // in the crack the beam starts at, the three mirrors in the order it reaches them, Prismaris's signs, the Gem Mimics' sun loungers.
    scenery: [
      { kind: 'prism', x: 1880, y: 190 },
      { kind: 'mirror', n: 1, x: 690, y: 580 },
      { kind: 'mirror', n: 2, x: 1900, y: 1080 },
      { kind: 'mirror', n: 3, x: 600, y: 1600 },
      { kind: 'sign', say: 'please', x: 1210, y: 320 },
      { kind: 'sign', say: 'mind', x: 1790, y: 1080 },
      { kind: 'loungers', x: 2060, y: 320 },
    ],
    // Its monsters spawn by the field rule from its own floors: Gem Mimics up in the sun, mimics and turtles down the
    // galleries, Geode Turtles round their lake; none in the draught (`quiet`).
    spawnRule: {
      monsters: 24,
      ground: 5,
      quiet: [[2400, 1080, 60], [2400, 320, 60]],
      zones: [
        { name: 'Turtle Lake', mobs: ['rockgolem', 'rockgolem', 'crystalslime'] },
        { name: 'Mirror Galleries', from: 1460, mobs: ['crystalslime', 'rockgolem'] },
        { name: 'Skylight Ledge', from: 460, mobs: ['crystalslime'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/crystalcave/layout.js sourcesOf): mining rocks on the rock ledges (a gem in the one
    // by the old throne), crystal truffles in the damp under the ledges' lips, duskcaps on the lake shore.
    nodes: [
      { ...SPOT.ore(3), x: 300, y: 1340 }, { ...SPOT.ore(3, { gem: 0.18 }), x: 2260, y: 1620 }, { ...SPOT.ore(3), x: 1720, y: 320 },
      { ...SPOT.herb(3, 'crystal_truffle'), x: 380, y: 580 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 2100, y: 1340 }, { ...SPOT.herb(3, 'crystal_truffle'), x: 1980, y: 1900 },
      { ...SPOT.herb(3, 'duskcap', { night: true }), x: 520, y: 1900 },
    ],
    portals: [
      { id: 'west', x: 50, y: 840, to: 'tea', toPortal: 'east', label: 'Tanuki Tea Terraces', way: true, signed: true, wipe: ['#94c8a0', '#fff2cc'], art: { kind: 'road', light: '#fff0c0' } },
      { id: 'east', x: 2260, y: 320, to: 'sky', toPortal: 'west', label: 'Sky Garden', way: true, signed: true, wipe: ['#8fc8ff', '#fff6ee'], art: { kind: 'crack', light: '#fff6dc' } },
      { id: 'boss', x: 1700, y: 1900, to: 'bossroom', toPortal: 'west', label: 'Crystal Throne', way: true, signed: true, wipe: ['#3a2f7a', '#c9b6ff'], art: { kind: 'oldthrone', light: '#c9b6ff' } },
    ],
    npcs: [],
    deco: [],
    // Night light only where something gives it: crystal clusters glowing at the walls' foot and the ledges' tips.
    lamps: [
      { x: 40, y: 280, c: '#9fe8ff', art: 'cluster' }, { x: 2560, y: 280, c: '#ffe0a8', art: 'cluster' }, { x: 610, y: 800, c: '#9fe8ff', art: 'cluster' },
      { x: 2300, y: 1040, c: '#d8b8ff', art: 'cluster' }, { x: 40, y: 1560, c: '#b8f0ff', art: 'cluster' }, { x: 2400, y: 1580, c: '#d8b8ff', art: 'cluster' },
      { x: 40, y: 1860, c: '#9fe8ff', art: 'cluster' }, { x: 2160, y: 1860, c: '#d8b8ff', art: 'cluster' },
    ],
    spirit: { x: 1200, y: 860 },
    habitats: { crystalslime: { naps: true, home: { x: 2060, y: 320 } }, rockgolem: { naps: true, home: { x: 2040, y: 1900 } } },
  },



  // Sky Garden (remade from scratch 2026-12-11 from the player's pick "C", Bottle Garden; docs/remakes/sky-garden.md):
  // painted (render/bottlegarden/, `painted: 'bottlegarden'`), tall, zones by height. The whole garden grows inside one
  // giant glass bottle lying on its side in the clouds, label and all ("SKY GARDEN keep UPRIGHT"). Its cork is half
  // out and cocked up in the neck; the cork's string hangs down to the cloud floor and is the climb: up the string, in
  // under the cork through the neck, down the soil bank into the garden: soil, a round hill with round trees, a pond,
  // moss ledges, its own little rain cloud raining on it, and a note on the bank: WATER ME - the garden. The Snowpuff
  // Hares live in there. The albatrosses walk the top of the glass like a beach; the skyward wind beside the bottle's
  // base lifts you up to them. A cloud caught on the bottle's shoulder carries the beach on over the neck, cloud steps
  // lead up to the Starlit Terrace cloud with Rowan's watch box, and the Comet Goldfish swim up there. On the cloud
  // floor: the way to the Crystal Cave (west), Theatre Row's stage door, the fishing gap in the east cloud, and the cloud
  // step to Frozen Peak; the way on to Starfall Heights is at the top right.
  sky: {
    id: 'sky', name: 'Sky Garden', theme: 'sky', town: 'grove', world: { x: 348, y: 36 }, perSpawn: 3,
    width: 2900, height: 1680, groundY: 1580,
    // (what's underfoot, by ledge (audio/listen.js groundOf): the garden's soil, moss and bank are earth, the bottle's
    // top is its glass (but where the cloud lies on it), the dock is wood; the cloud floor, steps and terrace are cloud)
    underfoot: { soil: 'grass', moss: 'grass', bank: 'grass', top: 'crystal', dock: 'wood' },
    look: { painted: 'bottlegarden', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#8fc8ff', '#c8e4ff', '#f4fbff'], far: '#c4ddf4', mid: '#d8e8fa', midTrim: '#a8c4e4', propKeep: 0.8 },
    // (listed bottom first, each from its height up; the sky deepens toward the terrace)
    zones: [
      { name: 'Cloud Meadows', from: Infinity, color: '#ff9ec7' },
      { name: 'Windsock Roost', from: 700, color: '#4f95e0', look: { sky: ['#86c0fa', '#c0e0ff', '#f4f8ff'] } },
      { name: 'Starlit Terrace', from: 450, color: '#e0b84a', look: { sky: ['#6a6ad0', '#a8a0e8', '#fff0d8'], stars: true } },
    ],
    // The cloud floor; in the quiet east corner the cloud parts on the open sky below: the gap to fish.
    // (its east end the cloud step up to Frozen Peak's door)
    terrain: [[0, 1580], [2480, 1580], [2508, 1618], [2620, 1618], [2648, 1580], [2700, 1580], [2700, 1530], [2900, 1530]],
    water: [{ x1: 2480, x2: 2648, y: 1596, kind: 'cloud', noWade: true, painted: true }],
    // The floors: the top of the bottle's glass, its east end the cloud caught on the bottle's shoulder (`cloud`: that
    // stretch; `solid`: no dropping through the glass); inside the bottle, the soil floor (`pond`: the pond's stretch),
    // the round hill's top, the two moss ledges, the soil bank heaped against the shoulder that runs on out through the
    // neck as its glass floor to the lip (`neck`: where the neck starts; `solid`); the cloud steps up to the terrace (the
    // second one drifts); the Starlit Terrace; the little dock over the fishing gap.
    platforms: [
      { x: 376, y: 575, w: 1954, bare: true, art: 'top', cloud: [1700, 2330], solid: true },
      // (the soil you walk on follows its round hill, up and over it (`pts`, the painted soil's own line: its test checks
      // they agree); solid, so nothing drops through it and out of the bottle's glass floor)
      { x: 392, y: 1160, w: 1168, bare: true, art: 'soil', pond: [900, 1150], solid: true, pts: [[392, 1139], [400, 1127], [410, 1112], [420, 1098.5], [430, 1088.7], [440, 1085], [690, 1085], [700, 1088.7], [710, 1098.5], [720, 1112], [730, 1127], [740, 1141.5], [750, 1153], [764, 1160], [1560, 1160]] },
      // (the hill's top: where the painter draws it, not a ledge of its own, since the soil above already runs over it)
      { x: 440, y: 1085, w: 250, bare: true, art: 'hill', walk: false },
      { x: 600, y: 1005, w: 300, bare: true, art: 'moss' },
      { x: 1260, y: 945, w: 360, bare: true, art: 'moss' },
      { x: 1560, y: 1023, w: 640, bare: true, art: 'bank', neck: 1934, solid: true },
      { x: 2240, y: 495, w: 130, bare: true, art: 'step' },
      { x: 2400, y: 415, w: 110, bare: true, art: 'step', noSpawn: true, drift: { dx: 150, period: 10 } },
      { x: 1640, y: 335, w: 1080, bare: true, art: 'terrace' },
      { x: 2576, y: 1580, w: 72, bare: true, art: 'dock', walkOn: true, noSpawn: true },
    ],
    // The glass: nothing walks, falls or dashes through the bottle's base (from the hill's top down) nor the soil bank's
    // face (world/physics.js keepOut, world/nav.js); in and out only through the neck.
    walls: [{ x: 388, top: 590, bottom: 1240 }, { x: 1560, top: 1023, bottom: 1240 }],
    // The climbs: the cork's string from the cloud floor up to the neck's lip; vines down off the high moss ledge and
    // down the soil bank's face.
    ropes: [
      { x: 2210, top: 1023, bottom: 1580, string: true },
      { x: 1280, top: 945, bottom: 1160, vine: true },
      { x: 1550, top: 1023, bottom: 1160, vine: true },
    ],
    // The skyward wind beside the bottle's base, up to the albatrosses' beach on the glass (Up to ride it).
    updrafts: [{ x: 340, w: 50, top: 555, bottom: 1580, kind: 'skyward' }, { x: 2280, w: 50, top: 480, bottom: 1580, kind: 'skyward' }],
    // The painted scenery (render/bottlegarden/), each a thing the studio's Layout tool picks and drags: the bottle (its
    // base x0, where its shoulder starts, its mouth x1; its top and bottom; its neck's top and bottom) and its cork; its
    // label; the round trees; the rain cloud (drifting `dx` either way of x); the note; the windsock; Rowan's watch box;
    // the signs.
    scenery: [
      { kind: 'bottle', x0: 380, body: 1700, x1: 2200, top: 575, bottom: 1235, neck: [775, 1035] },
      { kind: 'cork', x: 2200, out: 118 },
      { kind: 'label', x: 2040 },
      { kind: 'tree', x: 600, y: 1085, big: true },
      { kind: 'tree', x: 1400, y: 1160 },
      { kind: 'tree', x: 1780, y: 1023 },
      { kind: 'raincloud', x: 1000, y: 800, dx: 180 },
      { kind: 'note', x: 1700, y: 1023 },
      { kind: 'windsock', x: 2080, y: 575 },
      { kind: 'watchbox', x: 1720, y: 335 },
      { kind: 'sign', say: 'string', x: 2162 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): the Marimos on the cloud floor and
    // all through the garden in the bottle (home: the pond), the Glass Snails polishing the glass and the first cloud
    // step, the Comet Goldfish up on the Starlit Terrace. (The Marimo and the Glass Snail, the bottle's own folk, took
    // the Snowpuff Hare's and the Windsock Albatross's places 2026-12-12; the albatross still lives on Starfall.)
    spawnRule: {
      monsters: 24,
      ground: 5,
      quiet: [[1025, 1160, 140], [2210, 1580, 90], [2160, 1023, 130], [340, 1580, 70], [2280, 1580, 60], [1550, 1160, 40], [1280, 1160, 40], [1660, 1023, 60], [2800, 1530, 200]],
      zones: [
        { name: 'Cloud Meadows', mobs: ['marimo'] },
        { name: 'Windsock Roost', from: 700, mobs: ['glasssnail'] },
        { name: 'Starlit Terrace', from: 450, mobs: ['starspirit'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/bottlegarden/layout.js sourcesOf): cloudberries under the round trees, wood at the
    // tree on the soil floor, cloud cotton on the cloud floor, star anise and a night starbloom up on the terrace.
    nodes: [
      { ...SPOT.fruit(4, 'cloudberry'), x: 480, y: 1085 }, { ...SPOT.fruit(4, 'cloudberry'), x: 1880, y: 1023 }, { ...SPOT.wood(4), x: 1470, y: 1160 },
      { ...SPOT.fiber(4), x: 1500, y: 1580 }, { ...SPOT.herb(4, 'star_anise'), x: 2060, y: 335 }, { ...SPOT.night(4), x: 2360, y: 335 },
    ],
    portals: [
      { id: 'west', x: 60, y: 1580, to: 'cave', toPortal: 'east', label: 'Crystal Cave', way: true, signed: true, wipe: ['#8a7ad0', '#fff0dc'], art: { kind: 'cave', light: '#e8dcff' } },
      { id: 'theatre', x: 2420, y: 1580, to: 'theatre_row', toPortal: 'west', label: 'Theatre Row', way: true, signed: true, wipe: ['#c84a6a', '#ffe8a0'], art: { kind: 'theatre', light: '#ffe8a0' } },
      { id: 'peak', x: 2810, y: 1530, to: 'peak', toPortal: 'east', label: 'Frozen Peak', way: true, signed: true, wipe: ['#bfe6ff', '#ffffff'], art: { kind: 'peak', light: '#f4fbff' } },
      { id: 'starfall', x: 2640, y: 335, to: 'starfall', toPortal: 'west', label: 'Starfall Heights', way: true, signed: true, wipe: ['#4a3f8c', '#fff0d8'], art: { kind: 'starfall', light: '#fff0d8' } },
    ],
    npcs: [],
    // The lamps: a lantern on the windsock's pole, the watch box's lamp, the stage door's bulbs, the cave mouth's glow,
    // and a firefly jar hung in the big round tree.
    lamps: [
      { x: 2080, y: 520, c: '#fff0c8', art: 'pole' }, { x: 1720, y: 262, c: '#fff0c8', art: 'box' },
      { x: 2420, y: 1470, c: '#ffe8a0', art: 'bulbs' }, { x: 60, y: 1520, c: '#e8dcff', art: 'cave' },
      { x: 556, y: 980, c: '#e8ffb0', art: 'jar' },
    ],
    spirit: { x: 1100, y: 1060 },
    habitats: { marimo: { play: true, home: { x: 1025, y: 1160 } }, glasssnail: {}, starspirit: { naps: true } },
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
  // Windy Canyon (remade from scratch 2026-12-06, docs/remakes/windy-canyon.md, the player's pick "A, The Windiest
  // Spot on the Island"): painted (render/windycanyon/, `painted: 'windycanyon'`), 3000 wide. Once the island's most
  // famous wind sight; since festival night there is no wind, and the Rockhound Kids keep the show going by hand. West
  // to east the climb rises: the Petal Meadow chimes on the riverbed floor; the west butte (a ladder up its face, a
  // shelf off its side) and the forecast board (WIND TODAY: NONE); the spire, its shelf and a rope bridge across; the
  // Great Arch, its banner hanging limp, the souvenir stall in its shade (genuine canyon wind, bottled before it
  // stopped); beside the arch the Kids' giant homemade bellows, headbutted in turns, whose puff is your lift up to the
  // long bridge; the east walls, the Rootwood Hollow cave in their foot, and on top the windmill (a Kid walks its wheel)
  // and the road to Ember Crag. After the finale the wind is back: banner, windsock and sails fly on their own.
  canyon: {
    id: 'canyon', name: 'Windy Canyon', theme: 'crag', town: 'crag', world: { x: 138, y: 104 }, perSpawn: 3,
    width: 3000, height: 1040, groundY: 1000,
    // (what's underfoot (audio/listen.js groundOf): the canyon floor is sand, the buttes, spire, arch and shelves rock, the bridges wood)
    underfoot: { butte: 'stone', spire: 'stone', arch: 'stone', shelf: 'stone', bridge: 'wood' },
    look: { painted: 'windycanyon', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, light: 'canyon', faceAt: 0.32, sky: ['#9cc8f4', '#ffd6b0', '#ffe8cc'], far: '#eab49c', mid: '#e29e84', midTrim: '#c97c54', material: 'canyon', propKeep: 0.8 },
    zones: [
      { name: 'Dry Riverbed', from: Infinity, color: '#c97a3a' },
      { name: 'Cliff Shelves', from: 900, color: '#b05a4a' },
      { name: 'Windy Top', from: 600, color: '#6a7ad0' },
    ],
    // (the riverbed floor runs the whole way; the rock stands behind it, its tops and shelves the ledges)
    terrain: [[0, 1000], [3000, 1000]],
    // The rock (each painted from its top down to the floor), its shelves, and the rope bridges between the tops.
    platforms: [
      { x: 270, y: 760, w: 340, bare: true, art: 'butte' },
      { x: 610, y: 760, w: 210, bare: true, art: 'bridge' },
      { x: 820, y: 760, w: 100, bare: true, art: 'shelf', root: 'right' },
      { x: 900, y: 540, w: 180, bare: true, art: 'spire' },
      { x: 1080, y: 540, w: 180, bare: true, art: 'bridge' },
      { x: 1260, y: 540, w: 700, bare: true, art: 'arch' },
      { x: 1960, y: 540, w: 410, bare: true, art: 'bridge' },
      { x: 2250, y: 780, w: 170, bare: true, art: 'shelf', root: 'right' },
      { x: 2370, y: 540, w: 230, bare: true, art: 'butte' },
      { x: 2560, y: 400, w: 440, bare: true, art: 'butte' },
    ],
    // Ladders lashed up the rock faces, each from a floor to a floor.
    ropes: [
      { x: 304, top: 760, bottom: 1000, ladder: true },
      { x: 912, top: 540, bottom: 760, ladder: true },
      { x: 2276, top: 780, bottom: 1000, ladder: true },
      { x: 2408, top: 540, bottom: 780, ladder: true },
      { x: 2582, top: 400, bottom: 540, ladder: true },
    ],
    // The Kids' bellows: its puff lifts you (Up to ride it) from the riverbed up to the long bridge.
    updrafts: [{ x: 2120, w: 44, top: 500, bottom: 1000, kind: 'bellows' }],
    // The canyon's painted scenery (render/windycanyon/), each a thing the studio's Layout tool picks and drags.
    scenery: [
      { kind: 'forecast', x: 730 },
      { kind: 'stall', x: 1660 },
      { kind: 'windsock', x: 1030, y: 540 },
      { kind: 'windmill', x: 2720, y: 400 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay(), worked out below with the other
    // maps), today's per screen kept on the wider map.
    // (the riverbed holds 7 points, about the old canyon's spacing on its floor: left to itself the rule would put 13 down
    // there, Rockhound Kids every 70 px)
    spawnRule: {
      monsters: 24,
      ground: 7,
      zones: [
        { name: 'Dry Riverbed', mobs: ['pebblet'] },
        { name: 'Cliff Shelves', from: 900, mobs: ['pebblet', 'scorpip'] },
        { name: 'Windy Top', from: 600, mobs: ['scorpip'] },
      ],
    },
    spawns: [],
    // Its gathering spots, each on its painted place (render/windycanyon/layout.js sourcesOf): copper on the riverbed
    // between the spire and the arch, the prickly pear before the west butte, a gem seam under the east walls, gems on
    // the spire's top, and at night a glittering seam on top of the arch.
    nodes: [
      { ...SPOT.ore(1), x: 1130, y: 1000 }, { ...SPOT.fruit(1, 'prickle_pear'), x: 470, y: 1000 }, { ...SPOT.ore(1, { gem: 0.12 }), x: 2470, y: 1000 },
      { ...SPOT.ore(1, { gem: 0.14 }), x: 976, y: 540 }, { ...SPOT.ore(1, { gem: 0.3, night: true }), x: 1500, y: 540 },
    ],
    portals: [
      { id: 'south', x: 70, y: 1000, to: 'meadow1', toPortal: 'north', way: true, signed: true, wipe: ['#bfe0ff', '#e8fff2'], art: { kind: 'chimes', light: '#d6f2c4' } },
      { id: 'north', x: 2955, y: 400, to: 'crag', toPortal: 'south', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'road', light: '#ffc89a' } },
    ],
    npcs: [],
    deco: [],
    // Night light only where something gives it: the souvenir stall's lantern, the Hollow's cave mouth.
    lamps: [{ x: 1760, y: 924, art: 'stall' }, { x: 2760, y: 950, c: '#9fe8d8', art: 'cave' }],
    spirit: { x: 1610, y: 440 },
    habitats: { pebblet: { naps: true, home: { x: 1460, y: 1000 } }, scorpip: { naps: true } },
  },



  // Ember Crag (remade from scratch 2026-12-06, docs/remakes/ember-crag.md, the player's pick "A, The Sword in the
  // Crag", the sword a display only): painted (render/embercrag/, `painted: 'embercrag'`), 4700 wide. The warriors'
  // town of warm adobe on its crag, round one landmark: a giant sword standing in a rock knuckle behind the plaza's
  // hearth, its crossguard the town's lookout. The Great Forge's giant bellows hang slack (no wind), so its fire burns
  // low until the finale. West to east: the canyon road; the Training Yard (dummies, the weapon rack, the Warrior Hall,
  // whose flat roof is up a ladder, Rowan's house); the Arena Plateau a step up (the sparring arena, the emberhearth
  // under the sword in its rock, Posy's board, a home); Forge Row (the stove, Tora's Forge, the craft bench, the capsule
  // machine, the Great Forge with its roof terrace and chimney lookout, a home), out to the Moonlit Ridge road.
  crag: {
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
  },


  // Moonleaf Grove (remade from scratch 2026-12-06, docs/remakes/moonleaf-grove.md, the player's pick "A, Mind the
  // Candles"): painted (render/moonleafgrove/, `painted: 'moonleafgrove'`), 4000 wide. The mages' town in a moonlit wood,
  // grown round one enormous Moon Tree. Years ago Nim's floating candles got loose and nobody could catch them, so now
  // they are the town's street lights: they drift where they like and crowd under the tree's crown. West to east:
  // Lantern Lane on the woods road (the CANDLE CROSSING sign, Yuzu's house, the stove, Nim's Spells with her candle net
  // and her lost-and-found board, chanterelles at the root's foot); up the west root into the tree's lap, the Moon Tree
  // Plaza (Posy's board, the moon dial, the tree, the craft bench), homes out on its boughs and its crown a lookout; down
  // the east root to the Rune Garden (the Mage Tower, Celeste's house, the rune ring, the capsule machine, the Starchime
  // Tower whose top deck is the Observatory road), out through the root gate to the Twilight Ruins.
  grove: {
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
    // (what's underfoot (audio/listen.js groundOf): sand on the beach, grass on the cliff top, rock on its ledges, wood on the jetty)
    underfoot: { floor: [[1120, 1500, 'grass'], 'sand'], ledge: 'stone' },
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

MAPS.canyon.portals.push({ id: 'hollow', x: 2760, y: 1000, to: 'hollow_gate', toPortal: 'south', label: 'Rootwood Hollow', way: true, signed: true, wipe: ['#9a6a9a', '#ffd0a4'], art: { kind: 'cave', light: '#9fe8d8' } });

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
      // (x 320 → 420, 2026-12-11: the vine up at x 300 ran right through its mouth, and Up by it grabbed the vine)
      { kind: 'trumpet', word: 'back...', x: 420, y: 790 },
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

// (the Sky Garden's own way to Theatre Row is in its entry since its remake, 2026-12-11)

// ---------- The far regions (levels 19-50) ----------
//
// Off the ring road: the Whispering Glade past Mossy Woods, the Fox Shrine Path past the Twilight
// Ruins, Moonlit Ridge above Ember Crag, and the climb from the Crystal Cave through Serpent
// Springs and Frozen Peak to the Sky Garden, with Starfall Heights over its top.

// `n` monsters evenly along a surface from x1 to x2 at height y, taking turns from `mobs`.
const along = (y, x1, x2, n, ...mobs) => Array.from({ length: n }, (_, i) => ({ mob: mobs[i % mobs.length], x: Math.round(x1 + ((i + 0.5) / n) * (x2 - x1)), y }));

// The tunnel to the springs leaves from Mirror Two's ledge, up the cave's east wall (its warm air the draught).
MAPS.cave.portals.push({ id: 'springs', x: 2540, y: 1080, to: 'springs', toPortal: 'west', label: 'Serpent Springs', way: true, signed: true, wipe: ['#3c6c78', '#fff2dc'], art: { kind: 'tunnel', light: '#ffe2c0' } });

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
  },



  // Tanuki Tea Terraces (remade from scratch 2026-12-07, docs/remakes/tanuki-tea-terraces.md, the player's pick "B,
  // Hot at the Top"): painted (render/teaterraces/, `painted: 'teaterraces'`), 2600 wide and tall, zones by height. A
  // tea mountain: the Grand Kettle's teapot hut on the summit pours tea down a chain of pools, and it cools as it
  // falls: HOT at the top, warm, cool, and ICED at the bottom, where Master Sencha sells it as "iced tea, ancient recipe
  // (new)". Bottom to top: the Mist Hollow (the Ruins road in from the west, Sencha's stall, the iced pond sunk in the
  // floor with ice cubes to hop on, a lemon slice drifting and a giant bendy straw, cold mist off it; the open east
  // bank, where the Grand Kettle comes down to fight); the Kettle Steps (the cool and warm pools' terraces down the
  // middle, the tea rows on the flanks, bamboo ladders between every tier, a kettle lid to bounce up a tier); the Upper
  // Rows (the hot pool's terrace, steaming, the high rows, the cave road leaving east into the Crystal Cave's
  // mountain); the Teapot Top (the hut, the hot pool's steam your lift up to it). The sky warms as you climb.
  tea: {
    id: 'tea', name: 'Tanuki Tea Terraces', theme: 'tea', town: 'grove', world: { x: 330, y: 120 }, perSpawn: 3,
    width: 2600, height: 2040, groundY: 2000,
    // (what's underfoot (audio/listen.js groundOf): the ground and tea rows are grass, the summit and the pools' rims stone, the ice cubes ice)
    underfoot: { summit: 'stone', pool: 'stone', ice: 'crystal' },
    look: { painted: 'teaterraces', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'morning', sky: ['#8ccfd8', '#cdeee4', '#f2fbf2'], far: '#a8d4c8', mid: '#94c8a0', midTrim: '#6aa870', material: 'meadow', propKeep: 0.8 },
    // (listed bottom first, each from its height up; the sky warms tier by tier: "hot at the top")
    zones: [
      { name: 'Mist Hollow', from: Infinity, color: '#7cc0c0' },
      { name: 'Kettle Steps', from: 1880, color: '#d8a050', look: { sky: ['#94c8f0', '#ffe4c8', '#fff6e8'] } },
      { name: 'Upper Rows', from: 920, color: '#7cb86a', look: { sky: ['#88c0f0', '#ffd89c', '#fff0cc'] } },
      { name: 'Teapot Top', from: 450, color: '#e0604a', look: { sky: ['#84b4ec', '#ffbc9c', '#ffe4c4'] } },
    ],
    // The floor, the iced pond's bed sunk in it. (`noWade`: the tanuki turn at its banks, so the pond is a quiet place
    // to fish off the ice cubes, `afloat` on it.)
    terrain: [[0, 2000], [900, 2000], [930, 2036], [1530, 2036], [1560, 2000], [2600, 2000]],
    water: [{ x1: 904, x2: 1556, y: 2008, kind: 'iced', noWade: true }],
    // The summit; the pool terraces down the middle (`basin`: the pool's stretch, the dry rims either side holding the
    // ladders; `spill`: where its tea pours over to the next one down), hottest at the top; the tea rows on the flanks,
    // every tier 240 apart; the ice cubes and the drifting lemon slice on the pond.
    platforms: [
      { x: 1000, y: 340, w: 600, bare: true, art: 'summit' },
      { x: 880, y: 560, w: 880, bare: true, art: 'pool', temp: 'hot', basin: [940, 1700], spill: 1300 },
      { x: 700, y: 1040, w: 1180, bare: true, art: 'pool', temp: 'warm', basin: [820, 1800], spill: 1560 },
      { x: 600, y: 1520, w: 1400, bare: true, art: 'pool', temp: 'cool', basin: [700, 1900], spill: 1240 },
      { x: 560, y: 800, w: 400, bare: true, art: 'rows' },
      { x: 1700, y: 800, w: 900, bare: true, art: 'rows' },
      { x: 180, y: 1280, w: 580, bare: true, art: 'rows' },
      { x: 1840, y: 1280, w: 580, bare: true, art: 'rows' },
      { x: 120, y: 1760, w: 640, bare: true, art: 'rows' },
      { x: 1840, y: 1760, w: 640, bare: true, art: 'rows' },
      { x: 978, y: 1994, w: 44, bare: true, art: 'ice', noSpawn: true, afloat: true },
      { x: 1298, y: 1994, w: 44, bare: true, art: 'ice', noSpawn: true, afloat: true },
      { x: 1398, y: 1994, w: 44, bare: true, art: 'ice', noSpawn: true, afloat: true },
      { x: 1060, y: 2004, w: 56, bare: true, art: 'lemon', afloat: true, drift: { dx: 100, period: 12 } },
    ],
    // The pickers' bamboo ladders, each from a floor to the next one down (at the pools' dry rims).
    ropes: [
      { x: 560, top: 1760, bottom: 2000, ladder: true }, { x: 620, top: 1520, bottom: 1760, ladder: true },
      { x: 680, top: 1280, bottom: 1520, ladder: true }, { x: 720, top: 1040, bottom: 1280, ladder: true },
      { x: 790, top: 800, bottom: 1040, ladder: true }, { x: 905, top: 560, bottom: 800, ladder: true },
      { x: 1735, top: 560, bottom: 800, ladder: true }, { x: 1825, top: 800, bottom: 1040, ladder: true },
      { x: 1860, top: 1040, bottom: 1280, ladder: true }, { x: 1925, top: 1280, bottom: 1520, ladder: true },
      { x: 1980, top: 1520, bottom: 1760, ladder: true }, { x: 2440, top: 1760, bottom: 2000, ladder: true },
    ],
    // A big kettle lid on the west middle rows: stepping on it throws you up onto the high rows.
    springs: [{ x: 600, y: 1280, up: 520, kind: 'lid' }],
    // The hot pool's steam: your lift up to the Teapot Top (Up to ride it).
    updrafts: [{ x: 1100, w: 50, top: 300, bottom: 560, kind: 'steam' }],
    // The mountain's painted scenery (render/teaterraces/), each a thing the studio's Layout tool picks and drags.
    scenery: [
      { kind: 'hut', x: 1474 },
      { kind: 'stall', x: 286 },
      { kind: 'straw', x: 950 },
      { kind: 'sign', temp: 'hot', x: 1500, y: 560 },
      { kind: 'sign', temp: 'warm', x: 1080, y: 1040 },
      { kind: 'sign', temp: 'cool', x: 1420, y: 1520 },
      { kind: 'sign', temp: 'iced', x: 868 },
      { kind: 'toro', x: 742 },
      { kind: 'toro', x: 1640 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), about the old valley's per
    // screen: Lantern Tanuki in the mist at the bottom (and pickers), Kettle Tanuki in the pools and pickers on the
    // rows up the middle tiers, pickers and kettles up high, pickers on break by the hut; none in the steam (`quiet`).
    spawnRule: {
      monsters: 24,
      ground: 6,
      quiet: [[1100, 560, 60], [1100, 340, 60], [600, 1280, 40]],
      zones: [
        { name: 'Mist Hollow', mobs: ['lantertanuki', 'lantertanuki', 'tanukipicker'] },
        { name: 'Kettle Steps', from: 1880, mobs: ['kettletanuki', 'tanukipicker'] },
        { name: 'Upper Rows', from: 920, mobs: ['tanukipicker', 'kettletanuki'] },
        { name: 'Teapot Top', from: 450, mobs: ['tanukipicker'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/teaterraces/layout.js sourcesOf; each draws its own tree, hedge, sprout or rock):
    // a wild cherry and fiber on the low and middle rows, young bamboo on the rows, steam ginger on the high rows, the
    // old plum by the hut, duskcaps and night flowers in the mist by the pond, a mining rock at the cave mountain's foot.
    nodes: [
      { ...SPOT.fruit(3, 'cherry'), x: 260, y: 1760 }, { ...SPOT.fiber(3), x: 400, y: 1280 }, { ...SPOT.fiber(3), x: 2200, y: 1280 },
      { ...SPOT.wood(3), x: 2300, y: 1760 }, { ...SPOT.wood(3), x: 2260, y: 800 }, { ...SPOT.herb(3, 'steam_ginger'), x: 2000, y: 800 },
      { ...SPOT.fruit(3, 'shrine_plum'), x: 1200, y: 340 }, { ...SPOT.ore(3), x: 2300, y: 2000 },
      { ...SPOT.herb(3, 'duskcap', { night: true }), x: 700, y: 2000 }, { ...SPOT.night(3), x: 1780, y: 2000 },
    ],
    portals: [
      { id: 'west', x: 50, y: 2000, to: 'ruins', toPortal: 'east', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6aa8', '#e8dcff'], art: { kind: 'road', light: '#e8dcff' } },
      { id: 'east', x: 2515, y: 800, to: 'cave', toPortal: 'west', label: 'Crystal Cave', way: true, signed: true, wipe: ['#3e3268', '#c8b8ff'], art: { kind: 'cave', light: '#a8ecff' } },
    ],
    // Master Sencha keeps his iced-tea stall at the bottom, where you arrive from the Ruins.
    npcs: [{ id: 'sencha', x: 400 }],
    deco: [],
    // Night light only where something gives it: the stall's lantern, the stone lanterns by the pond, a paper lantern
    // on a post on three of the rows, the hut's round window, the cave's glow.
    lamps: [
      { x: 348, y: 1914, c: '#ffe2a8', art: 'stall' },
      { x: 742, y: 1968, c: '#ffd89a', art: 'toro' }, { x: 1640, y: 1968, c: '#ffd89a', art: 'toro' },
      { x: 200, y: 1716, c: '#ffd0a0', art: 'row' }, { x: 2360, y: 1236, c: '#ffd0a0', art: 'row' }, { x: 2130, y: 756, c: '#ffd0a0', art: 'row' },
      { x: 1434, y: 248, c: '#ffd890', art: 'hut' },
      { x: 2515, y: 760, c: '#9fe8ff', art: 'cave' },
    ],
    spirit: { x: 1300, y: 1880 },
    habitats: { tanukipicker: { naps: true, play: true }, kettletanuki: { naps: true, home: { x: 1320, y: 560 } }, lantertanuki: { play: true, home: { x: 1700, y: 2000 } } },
    // The area boss (world/nest.js): after enough hunting he comes down from his hut on the summit to the bottom of the
    // falls (his fight's floor mechanics need the ground floor, the ice cubes and the low rows its ledges).
    nest: { mob: 'grandkettle', x: 1980, y: 2000, kills: 150, name: 'The bottom of the falls', wake: "WHO is rattling MY kettles?! Stay right there, I'm coming DOWN!", stirs: ['Steam is puffing out of the teapot hut up on the summit...', "The teapot hut's lid is rattling! Someone very old and very round is getting ready to slide down the falls."] },
  },

  // Fox Shrine Path (remade from scratch 2026-12-07, docs/remakes/fox-shrine-path.md, the player's pick "A, Leaf
  // Money"): painted (render/shrinepath/, `painted: 'shrinepath'`), 3400 wide. The sacred hill past the Ruins' red gate,
  // at dusk in autumn. To the foxes, leaves ARE money (so your gold for their leaves is a fair trade: the purses full of
  // leaves), and the Great Maple is their bank. West to east: the hill's foot and its great gate; a short rise onto the
  // bank's plateau, where a Kitsune Miko runs the exchange booth (1 gold = 1 leaf, stamped), the Great Maple stands with
  // a round vault door in its trunk (a crack open, leaves spilling out), and a Nekomata sleeps on the reserves; the
  // tree's four boughs climbing it, vines between them, paper lanterns under them, the money forever falling off it
  // (the island has no wind, so it just falls; Miko catch it); the foxes' foxfire rising beside the trunk onto the top
  // bough (Up to ride it); east of the tree the one gate tunnel, up the steep stone stair to the summit, where the
  // forgotten shrine stands (its doorway, sealed with a fox charm, the way into Tamamo's Sanctum) and the road leaves
  // down the far side to the Clockwork Carnival. After the finale the wind is back and blows the money away east.
  shrine: {
    id: 'shrine', name: 'Fox Shrine Path', theme: 'shrine', town: 'grove', world: { x: 378, y: 86 }, perSpawn: 3,
    width: 3400, height: 1280, groundY: 1240,
    // (what's underfoot (audio/listen.js groundOf): the path is stone, the Great Maple's boughs wood)
    underfoot: { bough: 'wood' },
    look: { painted: 'shrinepath', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'dusk', sky: ['#5c4a8e', '#c47a9a', '#ffd6a0'], far: '#b28ab6', mid: '#a07898', midTrim: '#c898a8', material: 'petal', propKeep: 0.8 },
    zones: [
      { name: 'The Hill Foot', from: Infinity, color: '#d8784a' },
      { name: 'The Bank', from: 1200, color: '#e0504a' },
      { name: 'Hokora Heights', from: 760, color: '#8f6cc4' },
    ],
    // The hill itself: its foot, a short rise onto the bank's plateau, the steep stone stair up its flank (under the
    // gate tunnel), the summit running on east to the Carnival road.
    terrain: [[0, 1240], [520, 1240], [760, 1160], [2140, 1160], [2600, 700], [3400, 700]],
    // The Great Maple's six boughs (`root`: the side that grows out of its trunk), climbing it west, east, west, east,
    // west, east, the top two up level with the crown's foot.
    platforms: [
      { x: 1140, y: 1040, w: 390, bare: true, art: 'bough', root: 'right' },
      { x: 1680, y: 920, w: 430, bare: true, art: 'bough', root: 'left' },
      { x: 1060, y: 800, w: 470, bare: true, art: 'bough', root: 'right' },
      { x: 1680, y: 680, w: 400, bare: true, art: 'bough', root: 'left' },
      { x: 1100, y: 560, w: 430, bare: true, art: 'bough', root: 'right' },
      { x: 1680, y: 440, w: 360, bare: true, art: 'bough', root: 'left' },
    ],
    // The vines hanging off the boughs, each from a bough down to the floor under it.
    ropes: [
      { x: 1170, top: 1040, bottom: 1160 },
      { x: 2080, top: 920, bottom: 1160 },
      { x: 1320, top: 800, bottom: 1040 },
      { x: 1850, top: 680, bottom: 920 },
      { x: 1460, top: 560, bottom: 800 },
      { x: 2010, top: 440, bottom: 680 },
    ],
    // The foxes' own way up: their foxfire rising beside the trunk from the plateau onto the fourth bough (Up to ride it).
    updrafts: [{ x: 1750, w: 50, top: 640, bottom: 1160, kind: 'foxfire' }],
    // The hill's painted scenery (render/shrinepath/), each a thing the studio's Layout tool picks and drags. (The Fox
    // Shrine, its guardians and lanterns stand round its doorway, the `sanctum` door at the bottom of this file; the
    // gate tunnel runs up the stair, the terrain's steep stretch.)
    scenery: [
      { kind: 'greatgate', x: 260 },
      { kind: 'exchange', x: 934, y: 1160 },
      { kind: 'greatmaple', x: 1605, y: 1160 },
      { kind: 'reserves', x: 1855, y: 1160 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), about the Twilight Ruins' per
    // screen: Nekomata (the bank's would-be robbers) at the hill's foot, Nekomata and Kitsune Miko (its staff) round
    // the bank and up the tree, Kitsune Miko on the heights; none standing in the foxfire (`quiet`).
    spawnRule: {
      monsters: 20,
      ground: 7,
      quiet: [[1750, 1160, 60], [1750, 920, 60], [1750, 680, 60]],
      zones: [
        { name: 'The Hill Foot', mobs: ['nekomata'] },
        { name: 'The Bank', from: 1200, mobs: ['nekomata', 'kitsunemiko'] },
        { name: 'Hokora Heights', from: 760, mobs: ['kitsunemiko'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/shrinepath/layout.js sourcesOf; each draws its own tree, flower or rock): a wild cherry
    // at the hill's foot and one at the plateau's west edge, a mining rock by the stair's foot, night flowers out on the
    // third bough, a young maple on the fourth, the shrine plum on the summit.
    nodes: [
      { ...SPOT.fruit(3, 'cherry'), x: 450, y: 1240 }, { ...SPOT.fruit(3, 'cherry'), x: 800, y: 1160 },
      { ...SPOT.ore(3), x: 2000, y: 1160 }, { ...SPOT.night(3), x: 1110, y: 800 },
      { ...SPOT.wood(3), x: 1950, y: 680 }, { ...SPOT.fruit(3, 'shrine_plum'), x: 2680, y: 700 },
    ],
    portals: [
      { id: 'west', x: 60, y: 1240, to: 'ruins', toPortal: 'shrine', label: 'Twilight Ruins', way: true, signed: true, wipe: ['#7a6aa8', '#e8dcff'], art: { kind: 'path', light: '#e0d4ff' } },
    ],
    npcs: [],
    deco: [],
    // Night light only where something gives it: the great gate's lanterns, the exchange's lantern, the paper lanterns
    // under the boughs, and the shrine's own lanterns (once someone relights them).
    lamps: [
      { x: 202, y: 1148, c: '#ffc890', art: 'gate' }, { x: 318, y: 1148, c: '#ffc890', art: 'gate' },
      { x: 1026, y: 1052, c: '#ffd6a0', art: 'booth' },
      { x: 1260, y: 1086, c: '#ffc890', art: 'bough' }, { x: 1440, y: 1101, c: '#ffc890', art: 'bough' },
      { x: 1960, y: 969, c: '#ffc890', art: 'bough' }, { x: 1210, y: 848, c: '#ffc890', art: 'bough' },
      { x: 1430, y: 860, c: '#ffc890', art: 'bough' }, { x: 1780, y: 740, c: '#ffc890', art: 'bough' },
      { x: 1300, y: 613, c: '#ffc890', art: 'bough' }, { x: 1880, y: 492, c: '#ffc890', art: 'bough' },
      { x: 2878, y: 650, c: '#ffd8a0', art: 'shrine' }, { x: 3142, y: 650, c: '#ffd8a0', art: 'shrine' },
    ],
    spirit: { x: 2500, y: 600 },
    habitats: { nekomata: { naps: true, play: true, home: { x: 330, y: 1240 } }, kitsunemiko: { naps: true, home: { x: 2700, y: 700 } } },
  },

  // Moonlit Ridge (remade from scratch 2026-12-06, docs/remakes/moonlit-ridge.md, the player's pick "B, Still Warm"):
  // painted (render/moonlitridge/, `painted: 'moonlitridge'`), 3600 wide, zones by height. A frosty blue night ridge,
  // rime on everything, except one ring on top: the fallen star's crater on Howling Rock still glows like an oven, and
  // the whole pack has moved out of the den to sleep curled round it, on green grass with flowers out of season. West to
  // east: the road up from Ember Crag; the Moonlit Meadow and the moon gate (Up to ride its moonbeam onto the lintel);
  // the den hill, the empty den in its foot (one sulky wolf with a hot-water bottle), a rope up its west shoulder to its
  // pine-grown top; the tor at Howling Rock's foot (a rope up it; the "don't toast marshmallows on the star" sign and a
  // bucket of toasting sticks on top), a rope from it up the rock to the crown and the crater; past the rock, the path
  // up to the Observatory. After the star goes home (Lumen's "Send It Home") the crater cools into a small star-shaped
  // pool holding the new star's reflection, and the pack goes back to the den.
  ridge: {
    id: 'ridge', name: 'Moonlit Ridge', theme: 'ridge', town: 'crag', world: { x: 246, y: 104 }, perSpawn: 3,
    width: 3600, height: 1140, groundY: 1100,
    // (what's underfoot (audio/listen.js groundOf): the frosty meadow and the hill are grass; the moon gate's lintel, the tor and the peak rock)
    underfoot: { floor: 'grass', hill: 'grass' },
    look: { painted: 'moonlitridge', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, faceAt: 0.32, sky: ['#1f2658', '#46509c', '#9a8ad6'], far: '#3c4688', mid: '#4f5aa2', midTrim: '#7a86d0', material: 'grove', propKeep: 0.8 },
    zones: [
      { name: 'Moonlit Meadow', from: Infinity, color: '#6a8ad0' },
      { name: 'Wolf Den', from: 900, color: '#8a7ab0' },
      { name: 'Howling Rock', from: 600, color: '#a8b8e0' },
    ],
    // (the meadow floor runs the whole way; the hill and the rock stand on it, their tops the ledges)
    terrain: [[0, 1100], [3600, 1100]],
    platforms: [
      { x: 640, y: 840, w: 240, bare: true, art: 'lintel', noSpawn: true },
      { x: 1300, y: 820, w: 950, bare: true, art: 'hill' },
      { x: 2340, y: 760, w: 280, bare: true, art: 'tor' },
      { x: 2600, y: 480, w: 640, bare: true, art: 'peak' },
    ],
    // Knotted ropes down the faces, each from a floor to a floor.
    ropes: [
      { x: 656, top: 840, bottom: 1100 }, { x: 1336, top: 820, bottom: 1100 },
      { x: 2362, top: 760, bottom: 1100 },
      { x: 2610, top: 480, bottom: 760 },
    ],
    // The moonbeam rising through the moon gate (Up to ride it onto the lintel).
    updrafts: [{ x: 760, w: 50, top: 790, bottom: 1100, kind: 'wisplight' }],
    // The ridge's painted scenery (render/moonlitridge/), each a thing the studio's Layout tool picks and drags.
    scenery: [
      { kind: 'den', x: 1790 },
      { kind: 'crater', x: 2830, y: 480 },
      { kind: 'sign', x: 2460, y: 760 },
      { kind: 'bucket', x: 2566, y: 760 },
      { kind: 'pine', x: 250, s: 1.05 }, { kind: 'pine', x: 1195, s: 1.2 },
      { kind: 'pine', x: 1480, y: 820, s: 0.9 }, { kind: 'pine', x: 2110, y: 820, s: 1.1 },
      { kind: 'pine', x: 3330, s: 1 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), at least the old ridge's per
    // screen on the wider map: Lupinas on the meadow and round the den hill, Meteor Maidens up on Howling Rock.
    spawnRule: {
      monsters: 34,
      ground: 9,
      zones: [
        { name: 'Moonlit Meadow', mobs: ['lupina'] },
        { name: 'Wolf Den', from: 900, mobs: ['lupina', 'meteorgolem'] },
        { name: 'Howling Rock', from: 600, mobs: ['meteorgolem'] },
      ],
    },
    spawns: [],
    // Its gathering spots, each on its painted place (render/moonlitridge/layout.js sourcesOf): moon thyme on the
    // meadow and on the hill, wood under the big meadow pine, silver on the hill's top, a gem seam on the crown, and
    // foxfire lilies on the tor that open at night.
    nodes: [
      { ...SPOT.herb(3, 'moon_thyme'), x: 470, y: 1100 }, { ...SPOT.wood(3), x: 1100, y: 1100 }, { ...SPOT.herb(3, 'moon_thyme'), x: 1640, y: 820 },
      { ...SPOT.ore(3), x: 1960, y: 820 }, { ...SPOT.night(3), x: 2050, y: 1100 }, { ...SPOT.ore(3, { gem: 0.16 }), x: 3150, y: 480 },
    ],
    portals: [
      { id: 'west', x: 60, y: 1100, to: 'crag', toPortal: 'ridge', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'road', light: '#ffc89a' } },
      { id: 'observatory', x: 3530, y: 1100, to: 'observatory_steps', toPortal: 'west', label: 'Star Observatory', way: true, signed: true, wipe: ['#8a8ad8', '#e0d8ff'], art: { kind: 'path', light: '#ffe8a8' } },
    ],
    npcs: [],
    deco: [],
    // Night light only where something gives it: the crater's warmth, the den's glow, the Observatory path's lantern.
    lamps: [{ x: 2830, y: 440, c: '#ffc888', art: 'crater' }, { x: 1790, y: 1060, c: '#ffd6a0', art: 'den' }, { x: 3470, y: 1000, c: '#ffe8a8', art: 'lantern' }],
    spirit: { x: 1760, y: 700 },
    habitats: { lupina: { play: true, home: { x: 1790, y: 1100 } }, meteorgolem: { naps: true } },
  },



  // Serpent Springs (remade from scratch 2026-12-07 from the player's pick "B", No Rent; docs/remakes/serpent-springs.md):
  // painted (render/serpentsprings/, `painted: 'serpentsprings'`), tall, zones by height. Grandma's bathhouse is the
  // whole map: a tower of bath floors beside the waterfall. The Lamias moved in years ago and do not pay rent (Marlo
  // has asked: his notices are piled at the front door, and their answer is written on one, "no ♥"). The Hot Spring
  // Pools on the ground: you come in from the Crystal Cave's tunnel, past the leaky valve of the serpent standpipe
  // (Grandma's plumbing; its steam lifts you to the roof, Up to ride it), into the front hall (the desk and its bell,
  // Grandma's prices, the gift shop), and east of the tower the quiet hot pool you fish in and the falls, with the rose
  // arch into Lilith's Rose Grotto behind them. The Bath Floors: the small baths (every tub OCCUPIED), the games room
  // (ping-pong, STAFF ONLY: "we are the staff now"), the sauna and the fruit milk. The Grand Bath on the roof, the
  // standpipe's serpent head for its tap; a plank bridge goes on behind the falls to the cliff, whose ledges carry the
  // Candy Volcano road and Lilith's rose ledge. The Snowmelt Top: the falls' brook and the road up to Frozen Peak.
  springs: {
    id: 'springs', name: 'Serpent Springs', theme: 'springs', town: 'grove', world: { x: 256, y: 40 }, perSpawn: 3,
    width: 2400, height: 2120, groundY: 2040,
    // (what's underfoot (audio/listen.js groundOf): stone, but the bathhouse's decks, the plank bridge and the jetty are wood and the top is snow)
    underfoot: { deck: 'wood', plank: 'wood', jetty: 'wood', top: 'snow' },
    look: { painted: 'serpentsprings', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#7cc6d6', '#c4e6e6', '#fff0e2'], far: '#8cbcc6', mid: '#a4d4cc', midTrim: '#7cbcb0', propKeep: 0.8 },
    // (listed bottom first, each from its height up; the sky pales toward the Peak's snow)
    zones: [
      { name: 'Hot Spring Pools', from: Infinity, color: '#e0705a' },
      { name: 'Bath Floors', from: 1880, color: '#d8a050' },
      { name: 'The Grand Bath', from: 920, color: '#4fb0d8', look: { sky: ['#9fd8e8', '#cfeef0', '#fff4ea'] } },
      { name: 'Snowmelt Top', from: 580, color: '#8a86b0', look: { sky: ['#c8c4e0', '#e4e0f0', '#fff4f0'] } },
    ],
    // The yard, the quiet hot pool's bed sunk in it. (`noWade`: the Lamias turn at its banks, so the jetty is a quiet
    // place to fish.)
    terrain: [[0, 2040], [1400, 2040], [1424, 2080], [1576, 2080], [1600, 2040], [2400, 2040]],
    water: [{ x1: 1404, x2: 1596, y: 2050, kind: 'onsen', noWade: true }],
    // The bathhouse's floors (`room`: what stands on each), its roof with the Grand Bath (`basin`: the bath's stretch,
    // the dry deck either side; its west end is the valve balcony the steam lift lands on); the plank bridge behind
    // the falls; the cliff's ledges growing out of the east wall (`rose`: Lilith's, no other monster on it); the snowy
    // top the falls pour off; the fishing jetty.
    platforms: [
      { x: 520, y: 1720, w: 800, bare: true, art: 'deck', room: 'tubs' },
      { x: 520, y: 1400, w: 800, bare: true, art: 'deck', room: 'games' },
      { x: 520, y: 1080, w: 800, bare: true, art: 'deck', room: 'sauna' },
      { x: 400, y: 760, w: 920, bare: true, art: 'roof', basin: [700, 1200] },
      { x: 1320, y: 760, w: 520, bare: true, art: 'plank' },
      { x: 1840, y: 760, w: 560, bare: true, art: 'ledge', wall: 'east' },
      { x: 1900, y: 1080, w: 500, bare: true, art: 'ledge', wall: 'east', rose: true, noSpawn: true },
      { x: 1980, y: 1400, w: 420, bare: true, art: 'ledge', wall: 'east' },
      { x: 1930, y: 1720, w: 470, bare: true, art: 'ledge', wall: 'east' },
      { x: 1820, y: 400, w: 580, bare: true, art: 'top', wall: 'east' },
      { x: 1400, y: 2040, w: 84, bare: true, art: 'jetty', walkOn: true, noSpawn: true },
    ],
    // The bamboo ladders: up the bathhouse floor by floor, end to end (so you walk every floor), and up the cliff.
    ropes: [
      { x: 1260, top: 1720, bottom: 2040, ladder: true }, { x: 620, top: 1400, bottom: 1720, ladder: true },
      { x: 1260, top: 1080, bottom: 1400, ladder: true }, { x: 620, top: 760, bottom: 1080, ladder: true },
      { x: 2200, top: 1720, bottom: 2040, ladder: true }, { x: 2010, top: 1400, bottom: 1720, ladder: true },
      { x: 2110, top: 1080, bottom: 1400, ladder: true }, { x: 1960, top: 760, bottom: 1080, ladder: true },
      { x: 2100, top: 400, bottom: 760, ladder: true },
    ],
    // The leaky valve at the standpipe's foot: its steam rises straight up the tower's west wall to the valve balcony
    // on the roof (Up to ride it).
    updrafts: [{ x: 440, w: 50, top: 720, bottom: 2040, kind: 'boiler' }],
    // The painted scenery (render/serpentsprings/), each a thing the studio's Layout tool picks and drags: the serpent
    // standpipe, the falls, and room by room what the Lamias live among.
    scenery: [
      { kind: 'pipe', x: 500 },
      { kind: 'falls', x: 1760, w: 120 },
      { kind: 'sign', say: 'valve', x: 376 },
      { kind: 'frontdoor', x: 586 },
      { kind: 'desk', x: 760 },
      { kind: 'prices', x: 900 },
      { kind: 'shop', x: 1080 },
      { kind: 'tub', n: 1, x: 800, y: 1720 },
      { kind: 'tub', n: 2, x: 1040, y: 1720 },
      { kind: 'basket', x: 920, y: 1720 },
      { kind: 'line', x: 920, y: 1720 },
      { kind: 'buckets', x: 1170, y: 1720 },
      { kind: 'cubbies', x: 760, y: 1400 },
      { kind: 'pingpong', x: 940, y: 1400 },
      { kind: 'staff', x: 1130, y: 1400 },
      { kind: 'scale', x: 740, y: 1080 },
      { kind: 'sauna', x: 900, y: 1080 },
      { kind: 'milk', x: 1090, y: 1080 },
      { kind: 'sign', say: 'grand', x: 552, y: 760 },
      { kind: 'tray', x: 950, y: 760 },
      { kind: 'chimney', x: 1262, y: 760 },
      { kind: 'trellis', x: 2310, y: 1080 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Lamias in the yard and on every
    // bath floor, Bath Hamsters scurrying among them, hamsters alone up on the snowy top; none in the steam lift or
    // at the rose arch (`quiet`), none on Lilith's ledge.
    spawnRule: {
      monsters: 22,
      ground: 5,
      quiet: [[440, 2040, 70], [440, 760, 70], [1760, 2040, 100]],
      zones: [
        { name: 'Hot Spring Pools', mobs: ['lamiatrainee', 'lamia', 'shade'] },
        { name: 'Bath Floors', from: 1880, mobs: ['lamia', 'shade', 'saunalamia'] },
        { name: 'The Grand Bath', from: 920, mobs: ['lamia', 'lamiamanager', 'shade'] },
        { name: 'Snowmelt Top', from: 580, mobs: ['shade'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/serpentsprings/layout.js sourcesOf): bamboo at the foot of the cave mountain's
    // bluff, lotus on the fishing pool's bank and in a seep on a cliff ledge, steam ginger in the warm mist by the
    // falls and on a ledge, a mining rock up on the snowy top.
    nodes: [
      { ...SPOT.wood(3), x: 250, y: 2040 }, { ...SPOT.fiber(3), x: 1650, y: 2040 }, { ...SPOT.fiber(3), x: 2330, y: 1720 },
      { ...SPOT.herb(3, 'steam_ginger'), x: 1930, y: 2040 }, { ...SPOT.herb(3, 'steam_ginger'), x: 2290, y: 760 }, { ...SPOT.ore(3), x: 1960, y: 400 },
    ],
    portals: [
      { id: 'west', x: 60, y: 2040, to: 'cave', toPortal: 'springs', label: 'Crystal Cave', way: true, signed: true, wipe: ['#3a2f7a', '#c9b6ff'], art: { kind: 'cave', light: '#d8c8ff' } },
      { id: 'east', x: 2340, y: 400, to: 'peak', toPortal: 'west', label: 'Frozen Peak', way: true, signed: true, wipe: ['#a6c6ff', '#ffffff'], art: { kind: 'peak', light: '#eef6ff' } },
      // The way to the Clockwork Carnival's road and the Candy Volcano (the Sugar Trail).
      { id: 'volcano', x: 2330, y: 1400, to: 'sugar_trail', toPortal: 'west', label: 'Candy Volcano', way: true, signed: true, wipe: ['#ff9ec4', '#fff0c8'], art: { kind: 'candy', light: '#ffd0e0' } },
      // The Rose Grotto is through the rose arch behind the waterfall.
      { id: 'grotto', x: 1760, y: 2040, to: 'grotto', toPortal: 'west', label: 'Rose Grotto', mouth: 29, labelAt: 140, art: { kind: 'grotto', light: '#ffb8d0' } },
    ],
    npcs: [],
    // Paper lanterns hung from the bath floors' ceilings, mineral-stone lanterns in the yard and on the cliff.
    lamps: [
      { x: 690, y: 1800, c: '#ffd8a0', art: 'paper' }, { x: 1190, y: 1800, c: '#ffd8a0', art: 'paper' },
      { x: 700, y: 1480, c: '#ffd8a0', art: 'paper' }, { x: 1160, y: 1480, c: '#ffd8a0', art: 'paper' },
      { x: 840, y: 1160, c: '#ffd8a0', art: 'paper' }, { x: 1200, y: 1160, c: '#ffd8a0', art: 'paper' },
      { x: 680, y: 840, c: '#ffd8a0', art: 'paper' }, { x: 1010, y: 840, c: '#ffd8a0', art: 'paper' },
      { x: 322, y: 2004, c: '#ffe6b8', art: 'stone' }, { x: 2330, y: 2004, c: '#ffe6b8', art: 'stone' },
      { x: 2062, y: 1364, c: '#ffe6b8', art: 'stone' }, { x: 2180, y: 724, c: '#ffe6b8', art: 'stone' },
      { x: 1968, y: 364, c: '#ffe6b8', art: 'stone' },
    ],
    spirit: { x: 1560, y: 620 },
    habitats: { lamia: { naps: true, home: { x: 950, y: 760 } }, shade: { play: true } },
  },


  // Frozen Peak (remade from scratch 2026-12-08 from the player's pick "B", Summer, Kept Inside;
  // docs/remakes/frozen-peak.md): painted (render/frozenpeak/, `painted: 'frozenpeak'`), tall, zones by height. Outside
  // it is a blizzard; inside, cut into the mountain's middle, is the Yuki-onna's summer holiday home, warmed by a cut of
  // the island's warmth they kept back from the Snow Gems they carry off (the rest still goes rose-pink to Lilith: the
  // story is unchanged). Grass, a warm pond, deck chairs, a parasol, a peach tree in fruit, a gem sun on the ceiling and
  // snow cones (warm). A door each side: SUMMER. KEEP DOOR SHUT. You come in from Serpent Springs at the snowy foot (the
  // ice-fishing pond at its east end), climb an ice ladder to the west door, walk through the summer and out of the east
  // door, then up the blizzard ledges of either face to the flat summit, where the Tail Star is only its reflection in a
  // frozen pool. A cloud step off the summit's east end is the way up to the Sky Garden.
  peak: {
    id: 'peak', name: 'Frozen Peak', theme: 'snow', town: 'grove', world: { x: 312, y: 18 }, perSpawn: 3,
    width: 3000, height: 2100, groundY: 2000,
    // (what's underfoot (audio/listen.js groundOf): snow, but the summer room's floor is its grass and the cloud step is cloud)
    underfoot: { room: [[900, 2100, 'grass'], 'snow'], cloud: 'cloud' },
    look: { painted: 'frozenpeak', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#8a9ad8', '#b8c4ec', '#e6ecfa'], far: '#aab8e0', mid: '#c4cdee', midTrim: '#98a6d4', propKeep: 0.8 },
    // (listed bottom first, each from its height up; the sky deepens toward the summit)
    zones: [
      { name: 'Snowdrift Foot', from: Infinity, color: '#7ab8e8' },
      { name: 'Summer, Kept Inside', from: 1700, color: '#f2a85a', look: { sky: ['#8c98d4', '#b6c0ea', '#e8ecfa'] } },
      { name: 'The Blizzard Faces', from: 1400, color: '#8f8ad0', look: { sky: ['#7a86c8', '#a6b2e4', '#dce4f8'] } },
      { name: 'The Summit', from: 500, color: '#e8f4ff', look: { sky: ['#5e6cb8', '#93a2dc', '#d4dcf6'] } },
    ],
    // The snowy foot, the ice-fishing pond sunk in it at the east end (frozen: you stand on it and fish through a hole;
    // `painted`: the Peak paints its own ice).
    terrain: [[0, 2000], [2716, 2000], [2716, 2024], [2884, 2024], [2884, 2000], [3000, 2000]],
    water: [{ x1: 2716, x2: 2884, y: 2024, kind: 'ice', painted: true }],
    // The summer room's floor, one walk from the west door ledge through the room to the east one (the room's own
    // stretch is its `room` scenery, the door ledges the rest; `basin`: the warm pond's stretch in it); the blizzard
    // ledges up both faces (`wall`: the side the mountain is on); the flat summit (`pool`: the frozen mirror pool's
    // stretch); the cloud step up to the Sky Garden.
    platforms: [
      { x: 340, y: 1640, w: 2320, bare: true, art: 'room', basin: [1270, 1530] },
      { x: 480, y: 1360, w: 380, bare: true, art: 'ledge', wall: 'east' },
      { x: 2140, y: 1360, w: 380, bare: true, art: 'ledge', wall: 'west' },
      { x: 700, y: 1080, w: 420, bare: true, art: 'ledge', wall: 'east' },
      { x: 1880, y: 1080, w: 420, bare: true, art: 'ledge', wall: 'west' },
      { x: 930, y: 800, w: 370, bare: true, art: 'ledge', wall: 'east' },
      { x: 1700, y: 800, w: 370, bare: true, art: 'ledge', wall: 'west' },
      { x: 1090, y: 600, w: 290, bare: true, art: 'ledge', wall: 'east' },
      { x: 1620, y: 600, w: 290, bare: true, art: 'ledge', wall: 'west' },
      { x: 1290, y: 400, w: 420, bare: true, art: 'summit', pool: [1420, 1580] },
      { x: 1660, y: 320, w: 220, bare: true, art: 'cloud', noSpawn: true },
    ],
    // The ice ladders cut into the faces: up to each door ledge from the foot, then ledge by ledge up both faces to the
    // summit, each from the far end of the last (so you walk every ledge).
    ropes: [
      { x: 380, top: 1640, bottom: 2000, ladder: true }, { x: 2620, top: 1640, bottom: 2000, ladder: true },
      { x: 540, top: 1360, bottom: 1640, ladder: true }, { x: 2460, top: 1360, bottom: 1640, ladder: true },
      { x: 820, top: 1080, bottom: 1360, ladder: true }, { x: 2180, top: 1080, bottom: 1360, ladder: true },
      { x: 960, top: 800, bottom: 1080, ladder: true }, { x: 2010, top: 800, bottom: 1080, ladder: true },
      { x: 1260, top: 600, bottom: 800, ladder: true }, { x: 1740, top: 600, bottom: 800, ladder: true },
      { x: 1320, top: 400, bottom: 600, ladder: true }, { x: 1660, top: 400, bottom: 600, ladder: true },
    ],
    // The painted scenery (render/frozenpeak/), each a thing the studio's Layout tool picks and drags: the mountain, the
    // summer room cut into it and its two doors, and what the snow women keep in there.
    scenery: [
      { kind: 'mountain', x0: 40, x1: 2960 },
      { kind: 'room', x0: 900, x1: 2100, top: 1400 },
      { kind: 'door', side: -1, x: 900 },
      { kind: 'door', side: 1, x: 2100 },
      { kind: 'sign', say: 'members', x: 270 },
      { kind: 'sign', say: 'summer', x: 760, y: 1640 },
      { kind: 'sign', say: 'winter', x: 2240, y: 1640 },
      { kind: 'sign', say: 'star', x: 1376, y: 400 },
      { kind: 'luggage', x: 640 },
      { kind: 'pine', x: 520 },
      { kind: 'pine', x: 1040 },
      { kind: 'pine', x: 2200 },
      { kind: 'chair', x: 1010, y: 1640 },
      { kind: 'parasol', x: 1590, y: 1640 },
      // (Lady Fubuki's own, long enough for her to lie out on: `queen`)
      { kind: 'chair', x: 1700, y: 1640, flip: true, queen: true },
      { kind: 'flowers', x: 1800, y: 1640 },
      { kind: 'stall', x: 1960, y: 1640 },
      { kind: 'sun', x: 1400 },
      { kind: 'ring', x: 1400 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Yeti Cubs and Snow Girls at the foot,
    // Snow Girls and snow women on the summer room's door ledges, Blizzard Ermines and snow women up the blizzard faces,
    // snow women on the summit. None in the summer room while it's shut (`shut` below): its few residents are its own.
    // (2026-12-11, the player: "fix the spawns": 79 monsters stood here, 34 of them shoulder to shoulder in the room)
    spawnRule: {
      monsters: 26,
      ground: 10,
      quiet: [[900, 1640, 70], [2100, 1640, 70], [1500, 1640, 640]],
      zones: [
        { name: 'Snowdrift Foot', mobs: ['yeticub', 'snowgirl'] },
        { name: 'Summer, Kept Inside', from: 1700, mobs: ['snowgirl', 'yukionna'] },
        { name: 'The Blizzard Faces', from: 1400, mobs: ['yukionna', 'ermine'] },
        { name: 'The Summit', from: 500, mobs: ['yukionna'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/frozenpeak/layout.js sourcesOf): mining rocks at the mountain's foot and on the
    // blizzard ledges (a gem-bearing one out at night), and the hardy snow peach tree in fruit on the east door ledge
    // (out of the summer room while it's shut: the peach is in recipes).
    nodes: [
      { ...SPOT.ore(4), x: 1500, y: 2000 }, { ...SPOT.ore(4), x: 1060, y: 1080 }, { ...SPOT.ore(4, { gem: 0.2 }), x: 1940, y: 1080 },
      { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 1110, y: 800 }, { ...SPOT.fruit(4, 'snow_peach'), x: 2340, y: 1640 },
    ],
    // The summer room, shut until the quest that lets you in (2026-12-11, the player: "the summer area is an exclusive
    // its closed for now, until i add a quest to enter it, should be few monsters inside and fubiki laying on a beach
    // chair with tinted glasses on"): nothing walks, dashes or blinks through its doors and no path goes in
    // (world/physics.js keepOut, world/nav.js); its doors are drawn shut. Its residents are the room's own life, seen
    // through its open front and never reached (render/frozenpeak/residents.js): a few snow women strolling between
    // x1 and x2 or idling, Lady Fubuki out on her lounger in her sunglasses (`lounge`: her hip's height over the floor).
    // Opening it later: drop this, put her field spawn back (git history) and the peach can go home.
    shut: [{
      x0: 900, x1: 2100, y: 1640, h: 240,
      residents: [
        { mob: 'snowgirl', x: 1000, x1: 960, x2: 1220 },
        { mob: 'yukionna', x: 1250 },
        { mob: 'fubuki', x: 1700, dir: -1, lounge: 22 },
        { mob: 'snowgirl', x: 1900, x1: 1800, x2: 2040 },
      ],
    }],
    portals: [
      { id: 'west', x: 60, y: 2000, to: 'springs', toPortal: 'east', label: 'Serpent Springs', way: true, signed: true, wipe: ['#7cc6d6', '#fff0e2'], art: { kind: 'springs', light: '#fff0e2' } },
      { id: 'east', x: 1800, y: 320, to: 'sky', toPortal: 'peak', label: 'Sky Garden', way: true, signed: true, wipe: ['#bfe6ff', '#ffffff'], art: { kind: 'sky', light: '#f4fbff' } },
    ],
    npcs: [],
    // The gem lamps hung from the summer room's ceiling; the ice lanterns standing on the ledges and at the foot.
    lamps: [
      { x: 1040, y: 1436, c: '#ffd0a0', art: 'gem' }, { x: 1270, y: 1428, c: '#ffd0a0', art: 'gem' },
      { x: 1560, y: 1428, c: '#ffd0a0', art: 'gem' }, { x: 1780, y: 1436, c: '#ffd0a0', art: 'gem' },
      { x: 860, y: 1964, c: '#d8eaff', art: 'ice' }, { x: 2400, y: 1964, c: '#d8eaff', art: 'ice' },
      { x: 700, y: 1324, c: '#d8eaff', art: 'ice' }, { x: 2300, y: 1324, c: '#d8eaff', art: 'ice' },
      { x: 1200, y: 764, c: '#d8eaff', art: 'ice' }, { x: 1800, y: 764, c: '#d8eaff', art: 'ice' },
      { x: 1600, y: 364, c: '#d8eaff', art: 'ice' },
    ],
    spirit: { x: 1500, y: 900 },
    habitats: { yukionna: { play: true, naps: true, home: { x: 1400, y: 1640 } }, snowgirl: { play: true }, yeticub: { naps: true }, ermine: {} },
  },



  // Starfall Heights (remade from scratch 2026-12-11 from the player's pick "C", The Moon, In for Repairs:
  // render/starfall/, `painted: 'starfall'`): tall, zones by height. The real moon is in for repairs, up on two red
  // jacks in a workshop under the night sky, the scaffold's decks all round it and two boards across its face. Its
  // phases are painted on by hand: half of it wet dark paint, a dashed wet-paint phase line, a Bell-Cap Monk up the
  // painter's ladder with a brush, the pots FULL, HALF, CRESCENT and NEW on the floor, a puddle of moon paint the
  // Stormsong Frogs sit in. Twinkle stands in as the bulb in the open hatch on its front (TEMPORARY BULB); Airbloom Lambs
  // polish the bright side from a cleaner's cradle. You come in from the Sky Garden at the west foot and climb the
  // scaffold round the moon to stand on its crown, where the dream net's hook and the star lantern are and the Sky Whale
  // swims over low; the Moon Terrace's door is on the loading deck high in the east, Cloudcatch Pier's at the east foot.
  starfall: {
    id: 'starfall', name: 'Starfall Heights', theme: 'sky', music: 'starfall', town: 'grove', world: { x: 390, y: 34 }, perSpawn: 3,
    width: 3200, height: 2100, groundY: 2000,
    // (what's underfoot, by ledge (audio/listen.js groundOf): the scaffold's decks and boards are wood, the moon's crown
    // is moon rock; the workshop's floor is cloud)
    underfoot: { deck: 'wood', board: 'wood', crown: 'stone' },
    // (the cloud floor, flat wall to wall but for the shallow basin by the pier's gangway, where the pool of night
    // sky is: you step down into it to fish, and no monster walks there)
    // (its sides are little stairs of 6 px steps, the most a walker steps up: you walk in and out, monsters keep to
    // the floor they're on)
    terrain: [[0, 2000], [2860, 2000], [2860, 2006], [2868, 2006], [2868, 2012], [2876, 2012], [2876, 2018], [3024, 2018], [3024, 2012], [3032, 2012], [3032, 2006], [3040, 2006], [3040, 2000], [3200, 2000]],
    look: { painted: 'starfall', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, light: 'starfall', sky: ['#2a2660', '#5a4c9e', '#a890d8'], far: '#5a4f9e', mid: '#6a5fa8', midTrim: '#8a7cc8', propKeep: 0.8 },
    // (listed bottom first, each from its height up; the sky deepens toward the crown)
    zones: [
      { name: 'The Workshop Floor', from: Infinity, color: '#c8b8ff' },
      { name: 'The Scaffold', from: 1800, color: '#e8c088' },
      { name: "The Moon's Face", from: 1320, color: '#fff2c0' },
      { name: 'The Crown', from: 800, color: '#9a8ad8', look: { sky: ['#1e1a50', '#463c8a', '#8e78c8'] } },
    ],
    // The scaffold's decks round the moon, west and east, each on its posts; the two boards across the moon's face (the
    // lower one at the hatch's sill); the moon's flattened crown; the loading deck high in the east.
    platforms: [
      { x: 360, y: 1730, w: 680, bare: true, art: 'deck' }, { x: 2160, y: 1730, w: 680, bare: true, art: 'deck' },
      { x: 700, y: 1460, w: 520, bare: true, art: 'deck' }, { x: 1980, y: 1460, w: 520, bare: true, art: 'deck' },
      { x: 700, y: 1190, w: 1800, bare: true, art: 'board' },
      { x: 620, y: 920, w: 360, bare: true, art: 'deck' }, { x: 2220, y: 920, w: 360, bare: true, art: 'deck' },
      { x: 640, y: 650, w: 2060, bare: true, art: 'board' },
      { x: 1463, y: 392, w: 274, bare: true, art: 'crown', noSpawn: true },
      { x: 2600, y: 360, w: 540, bare: true, art: 'deck', noSpawn: true },
    ],
    // The scaffold ladders, deck to deck up both sides, the boards' ends on them; one up the moon's face to its crown, one
    // to the loading deck; and the painter's ladder up the dark side (the monk on it, render/starfall/residents.js).
    ropes: [
      { x: 400, top: 1730, bottom: 2000, ladder: true }, { x: 2800, top: 1730, bottom: 2000, ladder: true },
      { x: 1010, top: 1460, bottom: 1730, ladder: true }, { x: 2190, top: 1460, bottom: 1730, ladder: true },
      { x: 730, top: 1190, bottom: 1460, ladder: true }, { x: 2470, top: 1190, bottom: 1460, ladder: true },
      { x: 950, top: 920, bottom: 1190, ladder: true }, { x: 2250, top: 920, bottom: 1190, ladder: true },
      { x: 660, top: 650, bottom: 920, ladder: true }, { x: 2550, top: 650, bottom: 920, ladder: true },
      { x: 1478, top: 392, bottom: 650, ladder: true }, { x: 2620, top: 360, bottom: 650, ladder: true },
      { x: 2060, top: 650, bottom: 1190, ladder: true, painter: true },
    ],
    // The painted scenery (render/starfall/), each a thing the studio's Layout tool picks and drags: the moon (its middle
    // and radius; `paint`: how much of it is painted dark), its jacks, the hatch on its front, what stands on the floor,
    // the crown's hook and lantern, the lambs' cradle (riding between `top` and `bottom`) and the Sky Whale's way over.
    scenery: [
      { kind: 'moon', x: 1600, y: 976, r: 600, paint: 0.5 },
      { kind: 'jack', x: 1320 },
      { kind: 'jack', x: 1880 },
      { kind: 'hatch', x: 1600 },
      { kind: 'pots', x: 640 },
      { kind: 'puddle', x: 1600 },
      { kind: 'board', x: 2460 },
      { kind: 'timber', x: 2620 },
      { kind: 'hook', x: 1550, y: 392 },
      { kind: 'lantern', x: 1700, y: 392 },
      { kind: 'cradle', x: 1240, top: 760, bottom: 1080 },
      { kind: 'whale', y: 150 },
    ],
    // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Airbloom Lambs, Stormsong Frogs and
    // Windsock Albatrosses on the workshop floor, lambs, Sky Seahorses and albatrosses up the scaffold, Bell-Cap Monks,
    // seahorses and frogs on the moon's face, monks and Comet Goldfish up by the crown. None on the crown or the loading
    // deck, nor by the hatch, where Twinkle is.
    spawnRule: {
      monsters: 28,
      ground: 9,
      quiet: [[1600, 1190, 130]],
      zones: [
        { name: 'The Workshop Floor', mobs: ['shepherdess', 'harpist', 'windbird'] },
        { name: 'The Scaffold', from: 1800, mobs: ['shepherdess', 'kiterider', 'windbird'] },
        { name: "The Moon's Face", from: 1320, mobs: ['monk', 'kiterider', 'harpist'] },
        { name: 'The Crown', from: 800, mobs: ['starspirit', 'monk'] },
      ],
    },
    spawns: [],
    // Its gathering spots (render/starfall/layout.js sourcesOf): cloud cotton by the garden stair, star anise where the
    // phase paint spilled, moon rock knocked off under the moon (a glowing chip out at night), wood by the timber.
    nodes: [
      { ...SPOT.fiber(4), x: 240, y: 2000 }, { ...SPOT.herb(4, 'star_anise'), x: 900, y: 2000 },
      { ...SPOT.ore(4), x: 1130, y: 2000 }, { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 2080, y: 2000 },
      { ...SPOT.wood(4), x: 2740, y: 2000 },
    ],
    portals: [
      { id: 'west', x: 60, y: 2000, to: 'sky', toPortal: 'starfall', label: 'Sky Garden', way: true, signed: true, wipe: ['#c8b8ff', '#fff4e0'], art: { kind: 'garden', light: '#fff0d0' } },
      { id: 'whale', x: 3140, y: 2000, to: 'cloudcatch_pier', toPortal: 'west', label: 'Cloudcatch Pier', way: true, signed: true, wipe: ['#9ad0f0', '#fff6e0'], art: { kind: 'pier', light: '#ffe8b0' } },
      { id: 'terrace', x: 2760, y: 360, to: 'terrace', toPortal: 'west', label: 'Moon Terrace', way: true, signed: true, wipe: ['#3a3184', '#f4eeff'], art: { kind: 'terrace', light: '#f0ecff' } },
    ],
    // Twinkle stands in the moon's hatch, as its bulb (`y`: on the board at its sill).
    npcs: [{ id: 'twinkle', x: 1600, y: 1190 }],
    // The work lamps strung under the decks and boards.
    lamps: [
      { x: 560, y: 1756, c: '#ffe8b0', art: 'bulb' }, { x: 2640, y: 1756, c: '#ffe8b0', art: 'bulb' },
      { x: 860, y: 1486, c: '#ffe8b0', art: 'bulb' }, { x: 2340, y: 1486, c: '#ffe8b0', art: 'bulb' },
      { x: 860, y: 1216, c: '#ffe8b0', art: 'bulb' }, { x: 2340, y: 1216, c: '#ffe8b0', art: 'bulb' },
      { x: 800, y: 946, c: '#ffe8b0', art: 'bulb' }, { x: 2400, y: 946, c: '#ffe8b0', art: 'bulb' },
      { x: 820, y: 676, c: '#ffe8b0', art: 'bulb' }, { x: 2380, y: 676, c: '#ffe8b0', art: 'bulb' },
      { x: 2880, y: 386, c: '#ffe8b0', art: 'bulb' },
      // (and Twinkle herself, the temporary bulb, lighting the hatch at night: her glow is render/starfall's)
      { x: 1600, y: 1130, c: '#fff0c0', art: 'hatch' },
    ],
    spirit: { x: 1600, y: 800 },
    // The lambs and the monks keep watch round the moon: the lambs by its bright side, the monks on its face; the frogs
    // sit in the moon-paint puddle.
    habitats: { windbird: { play: true }, kiterider: { play: true }, starspirit: {}, shepherdess: { home: { x: 1100, y: 1460 } }, monk: { home: { x: 1820, y: 1190 } }, harpist: { home: { x: 1600, y: 2000 } } },
    // Its flyers keep over the floors they live on (world/mobs.js).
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
// (In the Crystal Cave its door is where Prismaris's sunbeam ends: render/crystalcave/.)
MAPS.cave.portals.push({ id: 'nightthrone', x: 1540, y: 1900, to: 'nightthrone', toPortal: 'west', label: 'The Dark Throne', way: true, signed: true, wipe: ['#1a1440', '#fff0c0'], art: { kind: 'darkthrone', light: '#fff0c0' } });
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
// (Serpent Springs' own door to the Sugar Trail is with its map above.)
MAPS.shrine.portals.push({ id: 'carnival', x: 3350, y: 700, to: 'carnival_gate', toPortal: 'west', label: 'Clockwork Carnival', way: true, signed: true, wipe: ['#e8786a', '#ffe8c8'], art: { kind: 'road', light: '#ffd8a0' } });
// (the Fox Shrine's own doorway on the summit, sealed with a fox charm until the story gets there)
MAPS.shrine.portals.push({ id: 'sanctum', x: 3010, y: 700, to: 'sanctum', toPortal: 'west', label: "Tamamo's Sanctum", mouth: 29, labelAt: 150, art: { kind: 'shrine', light: '#b8d8ff' } });
// (Serpent Springs: the grotto is through the rose arch behind the waterfall, with its map above.)
// (Twinkle, the fallen star, stands in the moon's hatch on Starfall Heights, as its temporary bulb: with its map above.)

// The queens roam their regions as field bosses (from the start: the story is optional), back
// every ten minutes or so after they fall.
MAPS.glade.spawns.push({ mob: 'sylvana', x: 2100, y: 920, respawn: 600 });
MAPS.shrine.spawns.push({ mob: 'tamamo', x: 1500, y: 1160, respawn: 600 });
// (Lilith on her own rose ledge up the cliff, off the main ways through.)
MAPS.springs.spawns.push({ mob: 'lilith', x: 2250, y: 1080, respawn: 600 });
// (Madame Ophidia, the Lamia clan's head, holds the Grand Bath on the roof: her staff's field boss.)
MAPS.springs.spawns.push({ mob: 'ophidia', x: 950, y: 760, respawn: 600 });
// (Lady Fubuki owns the summer room on Frozen Peak, the field boss of the Peak: while the room is shut (`peak.shut`) she
// lounges in it, out of reach, and her field spawn waits for the quest that opens it: { mob: 'fubuki', x: 1660, y: 1640,
// respawn: 600, x1: 980, x2: 2020 }, never in the warm pond, 1270..1530)
// (Selene walks the workshop floor under the moon in for repairs, east of the jacks.)
MAPS.starfall.spawns.push({ mob: 'selene', x: 2300, y: 2000, respawn: 600 });
// (Nimbelle, the bottle's rain cloud, sulks on the Sky Garden's cloud floor under her umbrella, well clear of both doors:
// her fight wants a flat floor about 1100 px wide.)
MAPS.sky.spawns.push({ mob: 'nimbelle', x: 1200, y: 1580, respawn: 600, x1: 700, x2: 1900 });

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
    // (`quiet` of its own: places on the map no monster should stand, like the Fox Shrine Path's foxfire)
    ...(R.quiet ?? []),
  ];
  // (`noSpawn`: a ledge no monster belongs on, like the moon gate's lintel)
  // (a ledge only the painter uses, `walk: false`, holds nobody; one whose top follows a line, `pts`, lends its flat
  // stretches, so nobody starts inside the hill it runs over)
  const ledges = m.platforms
    .filter((p) => !p.drift && !p.thick && !p.noSpawn && p.art !== 'lip' && p.walk !== false)
    .flatMap((p) => (p.pts ? p.pts.slice(1).flatMap(([x, y], i) => (y === p.pts[i][1] && x > p.pts[i][0] ? [{ ...p, pts: undefined, x: p.pts[i][0], y, w: x - p.pts[i][0] }] : [])) : [p]));
  // (a field boss placed by hand, a queen's rematch, keeps its own spot)
  const bosses = (m.spawns ?? []).filter((s) => s.respawn);
  let laid = lay({ width: m.width, ground: m.groundY, by: 'y', terrain: m.terrain, ledges, zones: R.zones, quiet, ropes: m.ropes ?? [], monsters: R.monsters }).spawns;
  // (`ground`: at most this many points on the ground floor, kept evenly spread: lay() gives the longest floor the
  // most, so in a canyon whose riverbed is far longer than its ledges the monsters would herd along the bottom.)
  if (R.ground != null) {
    const low = laid.filter((s) => s.y === m.groundY).sort((a, b) => a.x - b.x);
    const keep = new Set(Array.from({ length: Math.min(R.ground, low.length) }, (_, i) => low[Math.round(((i + 0.5) * low.length) / Math.min(R.ground, low.length) - 0.5)]));
    laid = laid.filter((s) => s.y !== m.groundY || keep.has(s));
  }
  m.spawns = [...laid, ...bosses];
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
  // (a painted town whose homes carry their own painted name signs, look.homesSigned, shows the door's name tag only when
  // you stand at it, like its other signed doors)
  town.portals.push({ id: `swh_${h.id}`, x: h.house, y: Math.round(groundOf(town, h.house)), to: `swh_${h.id}`, toPortal: 'door', label: `${h.name}'s House`, door: true, ...(town.look?.homesSigned ? { signed: true } : {}) });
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
