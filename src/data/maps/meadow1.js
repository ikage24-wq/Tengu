// Petal Meadow (remade from scratch 2026-12-16, docs/remakes/petal-meadow.md). The wind stopped, and with nothing to rock
// them the giant flowers fell asleep. You're as small as a bee in here: their stems are tree trunks, their cups and leaves
// the floors. In the middle sleeps the biggest of them, her heavy head propped on a forked twig; a bee hive hangs under her great
// leaf, and the warm air humming up out of it lifts you to the next.
// West to east: two bowing snowdrops (Sprout Village), the poppies, the Sleeper with the hive under its great leaf, the
// foxglove you climb bell by bell to the chimes (Windy Canyon), the dandelions that can't blow away, the lily pond, the
// clover arch (Clover Hills). Painted by render/petalmeadow/, which reads every position from here.
export default {
  id: 'meadow1', name: 'Petal Meadow', theme: 'meadow', town: 'sprout', world: { x: 118, y: 160 },
  width: 2800, height: 1030, groundY: 940,
  underfoot: { cup: 'grass', leaf: 'grass', bell: 'grass', lookout: 'wood', pad: 'grass' },
  // One monster a spot, not two (2026-11-10: the player found the meadow crowded).
  perSpawn: 1,
  look: { painted: 'petalmeadow', floor: 'painted', ropes: 'painted', props: [], edges: null, islands: 'planks', drift: false, rainbow: 0, rabbits: 0, bees: 0, critters: [], clouds: false, noFace: true, sky: ['#f6bda4', '#ffdcae', '#fff2cc'], far: '#ffd9a0', mid: '#f4b878', midTrim: '#e89a6c', light: 'morning', propKeep: 0.8 },
  zones: [
    { name: 'Petal Fields', from: Infinity, color: '#e889b4' },
    { name: 'Beehive Banks', from: 830, color: '#e0a040' },
    { name: 'Blossom Boughs', from: 700, color: '#e06fa6' },
  ],
  // Long soft drifts of fallen petals: nothing steeper than a run. Level where the poppies, the Sleeper (the Queen Bee's
  // floor) and the foxglove stand; the lily pond sunk at the east end.
  terrain: [[0, 940], [330, 940], [390, 932], [470, 906], [530, 896], [970, 896], [1030, 926], [1090, 944], [1240, 944], [1300, 960], [1780, 960], [1840, 950], [1920, 914], [1980, 902], [2300, 902], [2360, 912], [2430, 942], [2480, 950], [2530, 950], [2538, 960], [2550, 970], [2566, 978], [2586, 983], [2612, 985], [2638, 983], [2658, 978], [2674, 970], [2686, 960], [2694, 950], [2800, 950]],
  water: [{ x1: 2532, x2: 2692, y: 962, kind: 'pond' }],
  platforms: [
    // the poppies' cups: up one side, down the other
    { x: 530, y: 812, w: 150, bare: true, art: 'cup' }, { x: 696, y: 728, w: 170, bare: true, art: 'cup' }, { x: 880, y: 812, w: 140, bare: true, art: 'cup' },
    // the Sleeper's leaves: three to the west, two great ones to the east (the hive hangs under the lower)
    { x: 1090, y: 862, w: 240, bare: true, art: 'leaf' }, { x: 1024, y: 776, w: 286, bare: true, art: 'leaf' }, { x: 1070, y: 684, w: 260, bare: true, art: 'leaf' },
    { x: 1372, y: 800, w: 370, bare: true, art: 'leaf' }, { x: 1404, y: 560, w: 398, bare: true, art: 'leaf' },
    // the foxglove's bells, left and right, and the deck round its tip
    { x: 1878, y: 818, w: 134, bare: true, art: 'bell' }, { x: 2056, y: 734, w: 134, bare: true, art: 'bell' }, { x: 1878, y: 650, w: 134, bare: true, art: 'bell' },
    { x: 2056, y: 566, w: 134, bare: true, art: 'bell' }, { x: 1878, y: 482, w: 134, bare: true, art: 'bell' },
    { x: 1925, y: 398, w: 220, bare: true, art: 'lookout' },
    // the great lily pad you fish from
    { x: 2522, y: 950, w: 84, style: 'planks', walkOn: true, bare: true, art: 'pad' },
  ],
  // What else is painted, each where it says: the Sleeper (its stem's foot, where the stem ends, its sleeping head), its
  // stake, the hive, the bush the shy Mochi hides behind, the giant flowers standing about.
  scenery: [
    { kind: 'sleeper', x: 1350, top: [1446, 326], head: { x: 1512, y: 400, tilt: 0.16 } },
    { kind: 'stake', x: 1398, top: 336 },
    { kind: 'hive', x: 1560, top: 822, bottom: 898 },
    { kind: 'foxglove', x: 2035 },
    { kind: 'bush', x: 2250 },
    { kind: 'tulip', x: 196, h: 196, c: 0 }, { kind: 'bluebell', x: 304, h: 250 },
    { kind: 'clock', x: 2290, h: 196, r: 54 }, { kind: 'clock', x: 2500, h: 148, r: 42 },
  ],
  // The Queen Bee bursts out of the hive under the great east leaf, onto the field below.
  nest: { mob: 'queenbee', x: 1560, y: 960, kills: 150, name: 'The giant hive', wake: 'Her Majesty is NOT amused. Everyone under the giant flower!', stirs: ['The giant hive is buzzing...', 'The giant hive is shaking! Something big is waking up.'] },
  habitats: { snailbun: { naps: true, home: { x: 1180, y: 944 } }, bumble: { play: true }, puffle: { naps: true, play: true }, petalsprite: { naps: true } },
  spirit: { x: 1150, y: 600 },
  // (snowdrop lamps on the ground; the hive's own glow and the deck's light have no lamp drawn)
  lamps: [{ x: 150, y: 890, art: 'snowdrop' }, { x: 860, y: 846, art: 'snowdrop' }, { x: 1772, y: 910, art: 'snowdrop' }, { x: 2212, y: 852, art: 'snowdrop' }, { x: 1560, y: 860, c: '#ffd970' }, { x: 2035, y: 350 }],
  // Two fat double daisies, all petals and spring: one under the tall poppy, one on the Sleeper's low leaf that throws you up to its third.
  springs: [{ x: 780, y: 896, up: 180, kind: 'painted', art: 'puff' }, { x: 1136, y: 862, up: 190, kind: 'painted', art: 'puff' }],
  // The hive's warm breath: up through the hole the bees nibbled in the great leaf, to the high one.
  updrafts: [{ x: 1560, w: 54, top: 546, bottom: 800, kind: 'hivewarm' }],
  // And the way back: a thread the villagers strung from the foxglove to the tall poppy, right past the sleeping face.
  ziplines: [{ x1: 1956, y1: 352, x2: 790, y2: 682, hang: 46 }],
  ropes: [
    { x: 1712, top: 800, bottom: 960 }, { x: 1040, top: 776, bottom: 929 },
  ],
  portals: [
    { id: 'west', x: 40, y: 940, to: 'sprout', toPortal: 'east', labelAt: 62, way: true, signed: true, wipe: ['#bfe0ff', '#fff1df'], art: { kind: 'snowdrops', light: '#ffe0b0' } },
    { id: 'east', x: 2752, y: 950, to: 'meadow2', toPortal: 'west', labelAt: 62, way: true, signed: true, wipe: ['#5ec8ff', '#e8fff2'], art: { kind: 'clovers', light: '#d6f2c4' } },
    { id: 'north', x: 2098, y: 398, to: 'canyon', toPortal: 'south', labelAt: 62, way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'chimes', light: '#ffd4b0' } },
  ],
  npcs: [],
  deco: [],
  spawns: [
    // Petal Fields: Bud Snails grazing the petals.
    ...[[470, 906], [590, 896], [650, 896], [710, 896], [1370, 960], [1435, 960], [1756, 960], [2110, 902], [2180, 902]].map(([x, y]) => ({ mob: 'snailbun', x, y })),
    // Beehive Banks: Puffbees round the hive and over the low leaves.
    ...[1200, 1245, 1290].map((x) => ({ mob: 'bumble', x, y: 862 })),
    ...[1440, 1520, 1600].map((x) => ({ mob: 'bumble', x, y: 800 })),
    // Blossom Boughs: the Honeypaws tumbling in the poppies and on the Sleeper's leaves.
    ...[[580, 812], [630, 812], [750, 728], [810, 728], [930, 812], [1110, 776], [1220, 776]].map(([x, y]) => ({ mob: 'puffle', x, y })),
    // Dandelion Puffs hanging in the still air by the sleeping head and up the foxglove.
    ...[[1245, 684], [1300, 684], [1450, 560], [1540, 560], [1630, 560], [1740, 560]].map(([x, y]) => ({ mob: 'petalsprite', x, y })),
  ],
};
