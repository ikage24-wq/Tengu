// Sprout Village (laid out afresh 2026-12-16, docs/remakes/sprout-village.md; painted: render/sproutvillage/,
// `painted: 'sprout'`): the village on the hill you saw over the water from Sunny Dock. What happened here: the wind
// stopped on festival night, so the great windmill at the top can't turn, and everybody takes turns heaving it round by
// hand on one long rope. Everything in the village is hitched to that rope: on every heave the whole hill moves a notch.
// West to east, up the hill and down the other side: the harbour foot (the palace gate, the welcome arch, Mira); the
// Coinbridge road; the farmhouse; Poppy's bakery; the blossom landing; Market Lane (the capsule machine, Lulu, Pip);
// the mill stream under its bridge; Windmill Square at the top (the mill, the stove, the fountain, Posy, the workshop,
// Malvina); the Mochi Market gate, Kestrel's lodge and the range; the meadow gate.
// Two ways: the lane, and over the roofs (the mill's flour line runs down from its balcony to the bakery's flour deck,
// then planks over to the farmhouse's hen porch and down into the straw).
export default {
  id: 'sprout', plaza: 3100, fountain: 3120, name: 'Sprout Village', theme: 'town', isTown: true, town: 'sprout', job: 'archer', world: { x: 66, y: 182 }, amb: 'village',
  // The town stove (data/cooking.js), the craft bench (data/crafting.js) in its workshop, and the capsule machine
  // (data/outfits-gacha.js), all round the square.
  stove: 2990,
  bench: 3420,
  workshed: true,
  gacha: 2060,
  width: 4900, height: 1010, groundY: 880,
  // (what's underfoot (audio/listen.js groundOf): the lane is stone; the decks, the planks and the bridge are wood)
  underfoot: { ledge: 'wood', roof: 'wood' },
  look: { painted: 'sprout', floor: 'painted', ropes: 'painted', props: [], edges: null, islands: 'planks', propKeep: 0.86, drift: false, rainbow: 0, critters: ['bird'], noFace: true, clouds: false, light: 'morning', sky: ['#4aa4ec', '#a4dcf4', '#ffe8cc'] },
  // One floor the whole way, climbing in shelves with easy ramps between them (no steeper than 0.5), a house to a shelf;
  // the mill stream sunk under its bridge; down again to the meadows.
  terrain: [
    [0, 880], [690, 880], [712, 874], [784, 845], [806, 840], [975, 840], [995, 835], [1040, 815], [1060, 810], [1312, 810],
    [1332, 805], [1394, 777], [1414, 772], [1690, 772], [1706, 768], [1748, 746], [1764, 740], [1860, 740], [1880, 734], [1964, 690],
    [1984, 682], [2480, 682], [2488, 691], [2500, 699], [2517, 706], [2542, 710], [2580, 712], [2618, 710], [2643, 706], [2660, 699], [2672, 691], [2680, 682], [2710, 682], [2720, 677], [2743, 662.5], [2752, 658], [3650, 658],
    [3664, 663], [3704, 678], [3718, 682], [4124, 682], [4138, 686], [4162, 700], [4176, 704], [4642, 704], [4664, 711], [4762, 751],
    [4786, 758], [4900, 758],
  ],
  water: [{ x1: 2480, x2: 2680, y: 692, kind: 'pond' }],
  cottages: [],
  townPieces: [],
  platforms: [
    // The windmill's balcony, up the ladder on its west side.
    { x: 2750, y: 510, w: 120, bare: true, art: 'balcony' },
    // The watchtower's deck.
    { x: 4178, y: 544, w: 84, bare: true, art: 'tower' },
    // The footbridge over the stream.
    { x: 2472, y: 682, w: 216, style: 'planks', walkOn: true, bare: true },
    // Over the roofs: the bakery's flour deck, the planks, the hen porch on the farmhouse's ridge.
    { x: 1436, y: 606, w: 180, bare: true, art: 'roof' },
    { x: 1222, y: 606, w: 214, bare: true, art: 'roof' },
    { x: 1130, y: 606, w: 92, bare: true, art: 'roof' },
  ],
  ropes: [
    { x: 2758, top: 510, bottom: 658, ladder: true },
    { x: 4194, top: 544, bottom: 704, ladder: true },
    // the baker's hoist, up the side of the bakery to its flour deck
    { x: 1606, top: 606, bottom: 772 },
  ],
  // the flour line: the one rope, down from the mill's balcony to the bakery; the sacks ride it, and so can you
  ziplines: [{ x1: 2792, y1: 464, x2: 1580, y2: 560, hang: 46 }],
  portals: [
    { id: 'start', x: 230, y: 880, hidden: true },
    // (No road west: the old mine road to the Crystal Cave was closed 2026-11-10, a Lv 27-35 cave
    // one step from the first town. The cave is reached the long way, past Twilight Ruins.)
    { id: 'east', x: 4840, y: 758, to: 'meadow1', toPortal: 'west', labelAt: 172, way: true, signed: true, wipe: ['#ffc6dd', '#fff6e6'] },
  ],
  npcs: [{ id: 'mira', x: 620 }, { id: 'lulu', x: 2256 }, { id: 'pip', x: 2380 }, { id: 'posy', x: 3260 }, { id: 'clover', x: 4110 }, { id: 'kestrel', x: 3860 }, { id: 'malvina', x: 3560 }],
  // Its districts, left to right, each named as you walk in.
  zonesBy: 'x',
  zones: [
    { name: 'Gate Lane', from: 0, color: '#7fc89a' },
    { name: 'Market Lane', from: 1950, color: '#e0a040' },
    { name: 'Millrace Bridge', from: 2460, color: '#4fb0d8' },
    { name: 'Windmill Square', from: 2700, color: '#ff7fb6' },
    { name: "Archers' Range", from: 3700, color: '#4f9e55' },
  ],
  // Lamps that glow at night (world/daytime.js): the welcome arch's two, then the street's.
  lamps: [{ x: 314, y: 752 }, { x: 446, y: 752 }, { x: 824, y: 767 }, { x: 1678, y: 699 }, { x: 2004, y: 611 }, { x: 2700, y: 609 }, { x: 3331, y: 587 }, { x: 4390, y: 633 },
    // (and down in the cellars, where somebody's always left one burning: `always`, whatever the lamplighter's up to)
    { x: 528, y: 956, always: true }, { x: 1256, y: 864, always: true }, { x: 1523, y: 824, always: true }, { x: 2060, y: 752, c: '#a4fff0', always: true }, { x: 2858, y: 712, always: true }, { x: 3583, y: 742, c: '#b4ff8c', always: true }],
  // (The empty Mochi cushions on the doorsteps, the watchtower and the range are painted with the village.)
  deco: [],
  spawns: [],
};
