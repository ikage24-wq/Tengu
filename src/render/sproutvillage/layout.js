// Where everything in painted Sprout Village stands, and how much room each takes (data only, no drawing: the art in
// render/sproutvillage/ and the studio's overlap check, tools/studio/core/crowding.js, both read it).
// The player, 2026-12-02 (the stove pressed into the fountain, Posy's head over her board's sign, Malvina in her own
// doorway with pots under her feet): "have an overlap check so it never happens again".
//   x0, x1        a thing's width, from its place (keep with the piece's drawing in buildings.js)
//   foot          the part of it standing on the ground, when less than its width (a sign reaching out overhead)
//   signs, doors  rectangles [x0, y0, x1, y1] from its place and the ground: no one may stand over them
//   props         small things on the ground (pots, crates, a bench): no one may stand on them
// The ground, the decks and the flour line are read from the map itself (data/maps/sprout.js), so the painting can't
// drift from what you walk on; its people, doors, stove, bench, gacha and lamps are held in step by
// tests/sproutvillage.test.js.
import SPROUT from '../../data/maps/sprout.js';

export const GROUND = SPROUT.terrain;
export const WIDTH = SPROUT.width;
export function groundY(x) {
  for (let i = 1; i < GROUND.length; i++) if (x <= GROUND[i][0]) {
    const [[a, b], [c, d]] = [GROUND[i - 1], GROUND[i]];
    return c === a ? d : b + ((d - b) * (x - a)) / (c - a);
  }
  return GROUND[GROUND.length - 1][1];
}
export const RIVER = [SPROUT.water[0].x1, SPROUT.water[0].x2];
export const WATER_Y = SPROUT.water[0].y;
const bridge = SPROUT.platforms.find((p) => p.walkOn);
export const BRIDGE = [bridge.x, bridge.x + bridge.w];
// Windmill Square, the top of the hill: where its flat begins and ends.
export const SQUARE = [2752, 3650];
// The way over the roofs: the bakery's flour deck, the planks, the farmhouse's hen porch; the baker's hoist; the line.
export const [DECK, PLANKS, PORCH] = SPROUT.platforms.filter((p) => p.art === 'roof');
export const HOIST = SPROUT.ropes[2];
export const LINE = SPROUT.ziplines[0];

export const PLACES = {
  palace: 120, arch: 380, kiosk: 620, road: 900, farm: 1180, bakery: 1505, gacha: 2060, lulu: 2256, pip: 2380,
  mill: 2810, stove: 2990, fountain: 3120, board: 3254, shed: 3420, malvina: 3610, market: 3780, lodge: 3990,
  tower: 4220, rack: 4300, hay: 4615, east: 4840,
};
export const LAMPS = [824, 1678, 2004, 2700, 3331, 4390];
export const TARGETS = [4424, 4494, 4564];
export const CUSHIONS = [[662, 0], [1214, 1], [1545, 2], [2290, 3], [2348, 0], [2772, 1], [4030, 3]];
// The blossom trees stand behind everything, each in a gap of its own: a crown may stand over the people walking
// past, never over a building, a sign or a door (2026-12-02, the player: "trees are blocking stuffs"), nor in the way
// of the flour line.
// [x, scale, seed]; a crown reaches TREE_REACH * scale either side.
export const TREES = [[733, 0.6, 3], [1356, 0.5, 5], [1782, 0.6, 7], [4121, 0.45, 11], [4744, 0.4, 13]];
export const TREE_REACH = 100;
// The posts that carry the one rope: [x, its height over the ground]. West of the mill the flour line runs over them
// (they reach up to it); east of it the rope runs on along the square.
export const LINE_POSTS = [1918, 2148, 2318];
// Kestrel has hitched the far end of it too: a loop over the range from the watchtower's leg to a post behind the hay,
// with little targets going round on it. [from, to, height over the ground]
export const RUN = [4264, 4634, 92];
export const EAST_POSTS = [[3047, 158], [3197, 160], [3330, 156]];

export const THINGS = [
  { name: 'the Mochi gate to the palace', at: 'palace', x0: -64, x1: 64, life: "breathes like the sleeping Mochi it's built to look like; its lanterns light as you come" },
  { name: 'the welcome arch', at: 'arch', x0: -82, x1: 82, life: 'its lamps brighten as you come; its name flowers' },
  { name: "Mira's kiosk", at: 'kiosk', x0: -48, x1: 48, signs: [[-24, -130, 24, -108]], life: 'its word flowers as you come' },
  { name: 'the Coinbridge road', at: 'road', x0: -60, x1: 60, signs: [[-46, -114, 46, -68]], life: 'the coin on its sign sways and spins as you come' },
  { name: 'the farmhouse', at: 'farm', x0: -112, x1: 112, doors: [[-14, -50, 14, 0]], props: [[20, -14, 50, 0], [-54, -14, -32, 0]], life: 'chimney smoke; lit windows at dusk; the giant turnip in the pit under it' },
  { name: "Poppy's bakery", at: 'bakery', x0: -84, x1: 84, doors: [[-22, -50, 18, 0]], life: 'smoke from its chimney; bread steam from the door; lit windows at dusk' },
  { name: 'the capsule machine', at: 'gacha', x0: -30, x1: 30, life: 'its capsules tumble in the globe, and climb their tube underground' },
  { name: "Lulu's salon", at: 'lulu', x0: -58, x1: 58, signs: [[-32, -152, 32, -120]], life: 'the hair dryer puffs on every heave; a glint runs over the mirror' },
  { name: "Pip's goods", at: 'pip', x0: -58, x1: 58, signs: [[-28, -152, 28, -120]], life: 'glints on the bottles; the compass spins with the rope' },
  { name: 'the windmill', at: 'mill', x0: -60, x1: 60, doors: [[-15, -54, 15, 0]], life: "the sails jerk round with the heaving team's pulls (turn on their own once the wind is back)" },
  { name: 'the stove', at: 'stove', x0: -28, x1: 48, life: 'fire, the lid rattling, steam' },
  { name: 'the fountain', at: 'fountain', x0: -64, x1: 64, life: 'its water leaps on every heave' },
  { name: "Posy's party board", at: 'board', x0: -44, x1: 60, signs: [[-30, -138, 30, -112]], life: 'its balloons bob' },
  { name: 'the workshop', at: 'shed', x0: -72, x1: 72, signs: [[-42, -138, 42, -106]], life: 'sparks off the anvil; the last wheel of the rope turns on its roof' },
  { name: "Malvina's tower", at: 'malvina', x0: -30, x1: 66, foot: [-30, 32], doors: [[-11, -44, 11, 0]], signs: [[14, -74, 66, -52]], props: [[14, -30, 26, 0]], life: 'a purple glow breathing in the window; the star on her hat twinkles; something bubbles under it' },
  { name: 'the Mochi Market gate', at: 'market', x0: -64, x1: 64, life: 'breathes; its lanterns light as you come' },
  { name: "Kestrel's lodge", at: 'lodge', x0: -82, x1: 82, doors: [[-13, -48, 13, 0]], signs: [[-40, -164, 40, -136]], props: [[20, -44, 30, -8]], life: 'its word flowers as you come; its windows are lit at dusk' },
  { name: 'the watchtower', at: 'tower', x0: -50, x1: 50, life: 'its pennant hangs, and flies once the wind is back' },
  { name: 'the bow rack', at: 'rack', x0: -24, x1: 24, life: 'still on purpose: the bows wait their turn' },
  { name: 'the hay bale', at: 'hay', x0: -27, x1: 27, life: 'still on purpose: it stops the arrows' },
  { name: 'the meadow gate', at: 'east', x0: -50, x1: 50, life: 'roses open along the arch as you come' },
  ...TARGETS.map((x) => ({ name: 'a target', x, x0: -18, x1: 18, life: 'turns a notch with every heave' })),
  ...LAMPS.map((x) => ({ name: 'a street lamp', x, x0: -9, x1: 9, props: [[-6, -76, 6, 0]], life: 'glows at dusk' })),
  ...CUSHIONS.map(([x]) => ({ name: 'a Mochi cushion', x, x0: -14, x1: 14, low: true, props: [[-14, -9, 14, 0]], life: "still on purpose: the empty cushions are the story's quiet beat until each Mochi comes home" })),
];
// The doorways (render/sproutvillage/doors.js): each portal's opening [x0, y0, x1] from its place and the ground
// (`arch`: how far its top bows up), the place its peek shows, the light spilling out, the wipe's colours.
export const DOORS = [
  { id: 'palace', at: 'palace', kind: 'mochi', open: [-36, -97, 36], peek: 'palace', light: '#ffc0e0', wipe: ['#c8b8ff', '#f6c8e6'] },
  { id: 'dawnpalace', at: 'arch', kind: 'arch', open: [-57, -126, 57], peek: 'lawn', light: '#ffd890', wipe: ['#ffb0c8', '#ffe0a8'] },
  { id: 'coin', at: 'road', kind: 'road', open: [-24, -67, 24], peek: 'coin', light: '#ffe0a0', wipe: ['#ffd9a8', '#fff6e4'] },
  { id: 'garden', at: 'market', kind: 'mochi', open: [-36, -97, 36], peek: 'market', light: '#ffc8d8', wipe: ['#ffc8d8', '#fff4ec'] },
  { id: 'east', at: 'east', kind: 'trellis', open: [-38, -100, 38], arch: 27, peek: 'meadow', light: '#ffd0e2', wipe: ['#ffc6dd', '#fff6e6'] },
];
// The windmill team's beat (render/townlife.js heave), which the whole village moves to: a pull, then a breath.
export const HEAVE = { period: 2.6, pull: 1 };
// The pulley on the windmill's side the team's rope runs over, and the peg it's tied off to when nobody's pulling.
export const PULLEY = { x: 2858, y: groundY(2858) - 52, peg: [2866, groundY(2866)] };
// The cellars under the lane, cut open (cellars.js): [middle, width, how deep their roof and floor lie under the lane].
export const CELLARS = [
  { id: 'lanterns', x: 470, w: 164, top: 30, deep: 112 },
  { id: 'turnip', x: 1180, w: 196, top: 30, deep: 116 },
  { id: 'flour', x: 1505, w: 176, top: 30, deep: 116 },
  { id: 'capsules', x: 2060, w: 150, top: 30, deep: 112 },
  { id: 'gears', x: 2810, w: 132, top: 30, deep: 116 },
  { id: 'cistern', x: 3120, w: 170, top: 30, deep: 112 },
  { id: 'lab', x: 3596, w: 148, top: 34, deep: 116 },
];
// The lane's own marks (hill.js): all flat on the lane.
export const LANE_BITS = [
  { kind: 'mat', x: 1180 }, { kind: 'mat', x: 1503 }, { kind: 'mat', x: 2810 }, { kind: 'mat', x: 3610, dark: true }, { kind: 'mat', x: 3990 },
  { kind: 'chalk', x: 470 },
];
// A thing's world x.
export const xOf = (t) => t.x ?? PLACES[t.at];
// The far view (back.js), farthest first: how fast each slides by (`f`), and what lives in it.
export const BACK = [
  { name: 'an early summer sky, the sun low over the meadows', f: 0.02, life: 'the sun breathes light; stars twinkle at night' },
  { name: 'long morning clouds, pink underneath, with nowhere to be', f: 0.04 },
  { name: 'the sea, with Sunny Dock and its lighthouse on the edge of it, sailboats stuck', f: 0.05, life: "the glitter runs; the lighthouse's lamp turns; the boats bob" },
  { name: 'mountains, and the meadows with their stripes of flowers', f: 0.1 },
  { name: "the Queen's hill and her pink palace", f: 0.15, life: 'the wind asleep in the great dome, petals drifting up on each breath out; its picture shivers in the water; lit windows at night' },
  { name: "the far side of the village's own hill, with the rest of its houses and gardens", f: 0.6, life: 'smoke goes straight up from the chimneys (and leans once the wind is back); lit windows at night' },
];
