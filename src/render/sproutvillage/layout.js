// Where everything in painted Sprout Village stands, and how much room each takes (data only, no drawing: the art in
// render/sproutvillage/ and the studio's overlap check, tools/studio/core/crowding.js, both read it).
// The player, 2026-12-02 (the stove pressed into the fountain, Posy's head over her board's sign, Malvina in her own
// doorway with pots under her feet): "have an overlap check so it never happens again".
//   x0, x1        a thing's width, from its place (keep with the piece's drawing in buildings.js)
//   foot          the part of it standing on the ground, when less than its width (a sign reaching out overhead)
//   signs, doors  rectangles [x0, y0, x1, y1] from its place and the ground: no one may stand over them
//   props         small things on the ground (pots, crates, a bench): no one may stand on them
// Keep with data/maps.js sprout (its people, doors, stove, bench, gacha and lamps).
export const PLACES = {
  palace: 120, arch: 380, kiosk: 620, road: 900, farm: 1180, bakery: 1505, gacha: 2060, lulu: 2256, pip: 2380,
  mill: 2810, stove: 2990, fountain: 3120, board: 3254, shed: 3420, malvina: 3610, market: 3780, lodge: 3990,
  tower: 4220, rack: 4300, hay: 4670, east: 4840,
};
export const LAMPS = [1014, 1940, 2702, 3331, 4390];
export const TARGETS = [4430, 4510, 4590];
export const CUSHIONS = [[662, 0], [1214, 1], [1545, 2], [2290, 3], [2348, 0], [2772, 1], [4030, 3]];
// The blossom trees stand behind everything, each in a gap of its own: a crown may stand over the people walking
// past, never over a building, a sign or a door (2026-12-02, the player: "trees are blocking stuffs").
// [x, scale, seed]; a crown reaches TREE_REACH * scale either side.
export const TREES = [[733, 0.6, 3], [1356, 0.6, 5], [1780, 1, 7], [4121, 0.45, 11], [4744, 0.4, 13]];
export const TREE_REACH = 100;

const stallSign = (name) => [[-(name.length * 3 + 7), -136, name.length * 3 + 7, -123]];
export const THINGS = [
  { name: 'the Mochi gate to the palace', at: 'palace', x0: -64, x1: 64, life: "breathes like the sleeping Mochi it's made of; opens its eyes as you come" },
  { name: 'the welcome arch', at: 'arch', x0: -82, x1: 82, life: 'its lamps brighten as you come' },
  { name: "Mira's kiosk", at: 'kiosk', x0: -48, x1: 48, signs: [[-17, -124, 17, -111]] },
  { name: 'the Coinbridge road', at: 'road', x0: -102, x1: 60, signs: [[-102, -100, -22, -58]], life: 'the coin on its sign sways and spins as you come' },
  { name: 'the farmhouse', at: 'farm', x0: -112, x1: 112, doors: [[-14, -50, 14, 0]], props: [[20, -14, 50, 0], [-54, -14, -32, 0]], life: 'chimney smoke; lit windows at dusk' },
  { name: "Poppy's bakery", at: 'bakery', x0: -84, x1: 110, doors: [[-22, -50, 18, 0]], props: [[78, -30, 110, 0]], life: 'chimney smoke and bread steam from the door; lit windows at dusk' },
  { name: 'the capsule machine', at: 'gacha', x0: -30, x1: 30, life: 'its capsules tumble in the globe' },
  { name: "Lulu's salon", at: 'lulu', x0: -58, x1: 58, signs: stallSign("Lulu's Salon"), life: 'the hair dryer puffs; a glint runs over the mirror' },
  { name: "Pip's goods", at: 'pip', x0: -58, x1: 58, signs: stallSign("Pip's Goods"), life: 'glints on the bottles' },
  { name: 'the windmill', at: 'mill', x0: -60, x1: 60, doors: [[-15, -54, 15, 0]], life: "the sails jerk round with the heaving team's pulls (turn on their own once the wind is back)" },
  { name: 'the stove', at: 'stove', x0: -28, x1: 48, life: 'fire, the lid rattling, steam' },
  { name: 'the fountain', at: 'fountain', x0: -64, x1: 64, life: 'running water' },
  { name: "Posy's party board", at: 'board', x0: -44, x1: 60, signs: [[-26, -132, 26, -119]], life: 'its balloons bob' },
  { name: 'the workshop', at: 'shed', x0: -72, x1: 72, signs: [[-31, -118, 31, -105]], life: 'sparks off the anvil' },
  { name: "Malvina's tower", at: 'malvina', x0: -30, x1: 66, foot: [-30, 32], doors: [[-11, -44, 11, 0]], signs: [[14, -74, 66, -52]], props: [[14, -30, 26, 0]], life: 'a purple glow breathing in the window; the star on her hat twinkles' },
  { name: 'the Mochi Market gate', at: 'market', x0: -64, x1: 64, life: 'breathes; opens its eyes as you come' },
  { name: "Kestrel's lodge", at: 'lodge', x0: -82, x1: 82, doors: [[-13, -48, 13, 0]], signs: [[-40, -152, 40, -139]], props: [[20, -44, 30, -8]] },
  { name: 'the watchtower', at: 'tower', x0: -50, x1: 50 },
  { name: 'the bow rack', at: 'rack', x0: -24, x1: 24 },
  { name: 'the hay bale', at: 'hay', x0: -27, x1: 27 },
  { name: 'the meadow gate', at: 'east', x0: -50, x1: 50, life: 'roses open along the arch as you come' },
  ...TARGETS.map((x) => ({ name: 'a target', x, x0: -18, x1: 18 })),
  ...LAMPS.map((x) => ({ name: 'a street lamp', x, x0: -9, x1: 9, props: [[-6, -76, 6, 0]], life: 'glows at dusk' })),
  ...CUSHIONS.map(([x]) => ({ name: 'a Mochi cushion', x, x0: -14, x1: 14, low: true, props: [[-14, -9, 14, 0]], life: "still on purpose: the empty cushions are the story's quiet beat until each Mochi comes home" })),
];
// The doorways (render/sproutvillage/doors.js): each portal's opening [x0, y0, x1] from its place and the ground
// (`arch`: how far its top bows up), the place its peek shows, the light spilling out, the wipe's colours.
export const DOORS = [
  { id: 'palace', at: 'palace', kind: 'mochi', open: [-29, -80, 29], peek: 'palace', light: '#ffc0e0', wipe: ['#c8b8ff', '#f6c8e6'] },
  { id: 'dawnpalace', at: 'arch', kind: 'arch', open: [-53, -102, 53], peek: 'lawn', light: '#ffd890', wipe: ['#ffb0c8', '#ffe0a8'] },
  { id: 'coin', at: 'road', kind: 'road', open: [-22, -64, 22], peek: 'coin', light: '#ffe0a0', wipe: ['#ffd9a8', '#fff6e4'] },
  { id: 'garden', at: 'market', kind: 'mochi', open: [-29, -80, 29], peek: 'market', light: '#ffc8d8', wipe: ['#ffc8d8', '#fff4ec'] },
  { id: 'east', at: 'east', kind: 'trellis', open: [-39, -100, 39], arch: 26, peek: 'meadow', light: '#ffd0e2', wipe: ['#ffc6dd', '#fff6e6'] },
];
// The windmill team's beat (render/townlife.js heave), which the sails turn to: a pull, then a breath.
export const HEAVE = { period: 2.6, pull: 1 };
// The pulley on the windmill's side the team's rope runs over, and the peg it's tied off to when nobody's pulling.
export const PULLEY = { x: 2858, y: 404, peg: [2866, 456] };
// The lane's own marks (ground.js laneBitsPiece): all flat on the lane.
export const LANE_BITS = [
  { kind: 'mat', x: 1180 }, { kind: 'mat', x: 1503 }, { kind: 'mat', x: 2810 }, { kind: 'mat', x: 3610, dark: true, text: 'GO AWAY' }, { kind: 'mat', x: 3990 },
  { kind: 'ruts', x0: 960, x1: 1420 },
  { kind: 'puddle', x: 1690 }, { kind: 'puddle', x: 4480 },
  { kind: 'chalk', x: 470 },
  { kind: 'worn', x: 2060 }, { kind: 'worn', x: 2256 }, { kind: 'worn', x: 2380 }, { kind: 'worn', x: 3120 },
];
// A thing's world x.
export const xOf = (t) => t.x ?? PLACES[t.at];
