// Petal Meadow (remade from scratch 2026-12-02, docs/remakes/petal-meadow.md, the player's pick "B, the Giant
// Flower"): painted like Sprout Village (render/petalmeadow/, `painted: 'petalmeadow'`), 2600 wide. West to east:
// the Sprout gate, the west cherry and its two boughs, the giant flower in the middle (it drooped asleep with no
// wind to sway it, and the villagers propped it up with a stake, string and a plaster; its leaves are the ledges),
// the hive hanging under its big east leaf (the Queen Bee's floor beneath), the east cherry with the lookout its
// trunk carries up out of the crown (the wind-chime gate to Windy Canyon, in open sky), the lily pond and its
// jetty, the Clover Hills hedge arch. Three zones by height, as before.
export default {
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
    // Blossom Boughs: the Honeypaws' playground in the cherries and up the flower.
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
};
