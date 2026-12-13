// Sprout Village (rebuilt 2026-11-03): a countryside farm village round a great windmill whose
// sails have all but stopped (the wind has gone quiet: the story's first clue). Clean and
// spacious, one landmark per district, nothing important up a ladder. Left to right: Gate Lane,
// under the flowering gate arch, where Mira welcomes you, past two thatched cottages; Market
// Lane (Lulu's salon, Pip's goods, the craft workshop); Windmill Square, a gentle step up, the
// capsule machine, the windmill (its balcony up a ladder is a lookout), the stove and the
// fountain; Pond Garden, with the Party Board by the duck pond; and the Archers' Range, Kestrel,
// the watchtower and the targets, out to the meadow road.
export default {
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
};
