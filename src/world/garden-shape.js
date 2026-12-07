// The Mochi Garden's shape: "Mind the Edge" (remade from scratch 2026-12-07, the player's pick from round three,
// expanded: "B is the most unique could expand on it", then "looks unique go ahead"; docs/remakes/mochi-garden.md).
// The garden floats. One list of where everything stands, read by the map (world/garden.js), the Mochi's lives
// (world/garden-life.js), the festivals and the weather, and the painting (render/skygarden/), so nothing drifts.
//
// West to east, at three heights:
//   the Cloud Lift    a cloud dock at the island's height, the lift down to the Mochi Market (the gate)
//   the rope bridge   over to the island; under it, the net (JUST IN CASE), a trampoline really: it bounces you back
//   the home island   the nursery and the egg nest, the chores, then a long open meadow for laps, then the playground
//                     at the beanstalk's foot, and the crater lake at the east end, spilling off the edge
//   the Lookout       a little island floating over the playground and the lake, up the beanstalk: kites, the
//                     telescope, the glide board off its west end, the rainbow slide off its east end into the lake
//   below the east    the falls into the rain-cloud pool, the spray's updraft back up, the cloud bank, and the cloud
//                     steps drifting up to the Perch
// The Mochi's own moves (run, fly, swim, power, stamina) each have their place: the meadow to run, the lake and the
// pool to swim, the updrafts and the glide board to fly, the beanstalk to climb, the net and the mushroom to bounce.

export const SKY = {
  W: 4700, H: 1560,
  TOP: 960, // the home island's grass
  LOOK: 500, // the Lookout's grass
  NET: 1132, // the net, at its ends (it sags in the middle)
  SAG: 26,
  RIM: 1152, // the rain-cloud pool's rim and the cloud bank
};
const { TOP, LOOK, NET, SAG, RIM } = SKY;

// The cloud dock and its lift (the gate), the rope bridge and the net under it.
export const DOCK = { x0: 0, x1: 340, gate: 130, start: 250 };
export const BRIDGE = { x0: 340, x1: 780 };
export const NETS = { x0: 340, x1: 780, bounce: 560, up: 236 };
// The home island, edge to edge; the lake in its east end; the rim the falls spill over.
export const ISLAND = { x0: 780, x1: 3700 };
export const LAKE = { x1: 3226, x2: 3640, water: TOP + 8, bed: TOP + 118 };
export const JETTY = { x: 3218, w: 92, y: TOP - 10 };
// (the lake spills east over the rim in a shallow channel and off the edge)
export const FALLS = { x: 3700, lip: TOP + 3 };
// The Lookout (a ledge of its own) and the beanstalk up to it; the glide board off its west end, the rainbow slide
// off its east end into the lake.
export const LOOKOUT = { x0: 2500, x1: 3200, y: LOOK };
export const STALK = { x: 2546, top: LOOK, bottom: TOP };
export const GLIDE = { x0: 2420, x1: 2500, y: LOOK };
export const RAINBOW = { x0: 3196, y0: LOOK, x1: 3520, y1: LAKE.water };
// A point along the rainbow slide (u 0 at the Lookout, 1 in the lake): steep off the top, flattening into the water.
export function rainbowAt(u) {
  const R = RAINBOW;
  const c = [R.x0 + 70, R.y1 - 36];
  const a = (1 - u) * (1 - u);
  const b = 2 * u * (1 - u);
  return [a * R.x0 + b * c[0] + u * u * R.x1, a * R.y0 + b * c[1] + u * u * R.y1];
}
// Below the east edge: the rain-cloud pool against the island's side, the spray's updraft, the cloud bank, the steps.
export const POOL = { x1: 3700, x2: 4120, water: RIM + 10, bed: RIM + 96 };
// (its air reaches right down to the pool's bed: you stand on the bed under the water and press Up to be carried out)
export const SPRAY = { x: 3762, w: 64, top: TOP - 64, bottom: RIM + 96 };
export const BANK = { x0: 4120, x1: SKY.W };
// (72 px apart: a jump rises 96, so each one is a fair hop with time to spare; every other one drifts in and out of
// line over the still one below it, so you time the hop, never a blind leap from one moving cloud to another)
export const STEPS = [
  { x: 4210, y: RIM - 72, w: 104 },
  { x: 4330, y: RIM - 144, w: 98, dx: -44, period: 8.6 },
  { x: 4230, y: RIM - 216, w: 100 },
  { x: 4300, y: RIM - 288, w: 96, dx: 40, period: 7.9 },
];
export const PERCH = { x0: 4420, x1: 4700, y: RIM - 360 };
export const NURSERY = 1010;
export const NEST = { x0: 1130, x1: 1240 };

// The ground line, west to east (world/physics.js: two points at one x make a wall).
export function skyTerrain() {
  const net = [];
  for (let x = NETS.x0; x <= NETS.x1; x += 20) {
    const u = (x - NETS.x0) / (NETS.x1 - NETS.x0);
    net.push([x, Math.round(NET + SAG * Math.sin(Math.PI * u))]);
  }
  net[net.length - 1] = [NETS.x1, NET];
  const L = LAKE;
  const lake = [[L.x1, TOP], [L.x1 + 16, TOP + 22], [L.x1 + 42, TOP + 58], [L.x1 + 84, TOP + 94], [L.x1 + 140, L.bed], [L.x2 - 140, L.bed], [L.x2 - 84, TOP + 96], [L.x2 - 40, TOP + 60], [L.x2 - 14, TOP + 24], [L.x2, TOP]];
  const P = POOL;
  const pool = [[P.x1, RIM], [P.x1 + 22, RIM + 38], [P.x1 + 70, RIM + 78], [P.x1 + 140, P.bed], [P.x2 - 140, P.bed], [P.x2 - 70, RIM + 78], [P.x2 - 22, RIM + 38], [P.x2, RIM]];
  return [
    [0, TOP], [DOCK.x1, TOP], [DOCK.x1, NET], ...net.slice(1), [ISLAND.x0, TOP],
    ...lake, [ISLAND.x1, TOP], [ISLAND.x1, RIM], ...pool.slice(1), [SKY.W, RIM],
  ];
}

// Where the Mochi live: the island's grass (LAND), the lake (POND). Eggs wait in the nest by the nursery.
export const LAND = [ISLAND.x0 + 40, LAKE.x1 - 20];
export const POND = [LAKE.x1 + 30, LAKE.x2 - 30];
export const EGG_SLOTS = [1150, 1186, 1224, 1168, 1205];
// The garden's own pieces where they stand when the garden is new (world/garden-layout.js): the chores by the
// nursery, then the open meadow (nothing in it: for running), then the playground round the beanstalk's foot.
export const GARDEN_START = [
  ['garden_mailbox', 868], ['garden_fence', 1560], ['garden_lanternstring', 1300], ['garden_cropbed', 1320],
  ['garden_beanframe', 1412], ['garden_well', 1500], ['garden_flowerbed_pink', 1612], ['garden_fence_short', 2400],
  ['garden_lamp', 1690], ['garden_flowerbed_blue', 2440], ['garden_seesaw', 2640], ['garden_peachtree', 2720],
  ['garden_toybox', 2780], ['garden_bigtree', 2860], ['garden_slide', 3020], ['garden_mushroom', 3120],
  ['garden_plumtree', 3190],
];
// Where Decorate lets the garden's pieces stand (the island's grass, not the lake, the jetty or the edge), and the
// ground kept clear: the nursery's door, the egg nest, the beanstalk's foot.
export const DECOR_LAND = [ISLAND.x0 + 36, LAKE.x1 - 6];
export const DECOR_KEEP = [[NURSERY - 32, NURSERY + 32], [NEST.x0, NEST.x1], [STALK.x - 26, STALK.x + 26]];
// Puddles after rain ([x, r]), on open grass.
export const PUDDLES = [[900, 15], [1760, 16], [1980, 13], [2210, 17], [2370, 13], [3060, 14]];
// The meadow's middle, kept open: where a festival's big things go first (world/garden-festival.js).
export const MEADOW = [1720, 2380];

// A position in the old valley garden (before 2026-12-07) moved to the same place in the new one: bought pieces set
// out in the old garden go to the same share of the way along the island's grass.
const OLD = [210, 2100];
export const skyX = (x) => Math.round(DECOR_LAND[0] + 10 + ((Math.max(OLD[0], Math.min(OLD[1], x)) - OLD[0]) / (OLD[1] - OLD[0])) * (DECOR_LAND[1] - DECOR_LAND[0] - 20));
