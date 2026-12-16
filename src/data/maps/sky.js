import { SPOT } from '../gathering.js';

// Sky Garden (remade from scratch 2026-12-16; docs/remakes/sky-garden.md): the garden broke out of its bottle, and it's
// hiding very badly all over the sky. Painted (render/bottlegarden/, `painted: 'bottlegarden'`), zones by height.
// The great glass bottle (the player's pick, 2026-12-11) lies tipped in the clouds, its neck uphill. Inside it's the scene
// of the escape: the pond the Marimos stayed in, tally marks scratched on the glass, a decoy bush made of a broom (STILL
// HERE), name stakes by empty holes, a spoon by the heap the garden climbed out on, and a rope of knotted leaves out of
// the neck. Outside, on islands of cloud with their turf still on, everybody's in disguise: a hedge with cloud pinned to
// it (JUST A CLOUD), trees in cloud wigs, sunflowers that look the other way, pots that tiptoe while nobody's near.
// In the west, a bean in a bed marked DO NOT WATER. Step on it and it's watered: it throws you up to the Roost, and the
// whole garden's cover is blown, every flower in the sky open at once behind you, till they've all hidden again.
// The Marimos live on the cloud floor and in the bottle, the Glass Snails polish its top and keep the Roost, the Comet
// Goldfish swim over the Starlit Terrace, where Rowan stands his watch. Nimbelle, the bottle's own rain cloud, sulks on the
// cloud floor under it (data/maps.js: 700..1900 of the floor is hers).
// Doors: Crystal Cave (the floor's west end), Theatre Row and Frozen Peak (its east), Starfall Heights (the terrace).
const isle = (x0, x1, y, o = {}) => ({ x: x0, y, w: x1 - x0, bare: true, art: 'isle', noRope: true, ...o });
const tuft = (x0, x1, y, o = {}) => ({ x: x0, y, w: x1 - x0, bare: true, art: 'tuft', noSpawn: true, ...o });
const bed = (x0, x1, y) => ({ x: x0, y, w: x1 - x0, bare: true, art: 'bed', walk: false });

export default {
  id: 'sky', name: 'Sky Garden', theme: 'sky', town: 'grove', world: { x: 348, y: 36 }, perSpawn: 3,
  width: 2900, height: 1680, groundY: 1580,
  // (what's underfoot, by ledge (audio/listen.js groundOf): the islands and the bottle's garden are turf, the bottle's top
  // is its glass, the dock and the crate of twigs are wood; the cloud floor and the small steps are cloud)
  underfoot: { isle: 'grass', garden: 'grass', leaf: 'grass', glass: 'crystal', dock: 'wood', twigs: 'wood', cork: 'wood' },
  look: { painted: 'bottlegarden', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#7fc0f4', '#bfe4fb', '#fdf3ea'], far: '#c4ddf4', mid: '#d8e8fa', midTrim: '#a8c4e4', propKeep: 0.8 },
  // (listed bottom first, each from its height up; the sky deepens toward the terrace)
  zones: [
    { name: 'Cloud Meadows', from: Infinity, color: '#ff9ec7' },
    { name: 'Windsock Roost', from: 700, color: '#4f95e0', look: { sky: ['#6fb2f0', '#b4dafa', '#fbf1ee'] } },
    { name: 'Starlit Terrace', from: 450, color: '#e0b84a', look: { sky: ['#6a74d4', '#a9a8ea', '#ffe9dc'], stars: true } },
  ],
  // The cloud floor; in the quiet east corner the cloud parts on the open sky below: the gap to fish.
  // (its east end the cloud step up to Frozen Peak's door)
  terrain: [[0, 1580], [2480, 1580], [2508, 1618], [2620, 1618], [2648, 1580], [2700, 1580], [2700, 1530], [2900, 1530]],
  water: [{ x1: 2480, x2: 2648, y: 1596, kind: 'cloud', noWade: true, painted: true }],
  platforms: [
    // the bottle's garden: one run from the pond in its lowest corner up out of the neck (`pond`: its stretch), and what
    // it tried first, over it: a bridge of plant stakes, its own biggest leaves
    { x: 596, y: 736, w: 1610, bare: true, art: 'garden', solid: true, noRope: true, pond: [620, 792], pts: [[596, 1240], [880, 1240], [1050, 1150], [1230, 1150], [1388, 1055], [1530, 1055], [1730, 935], [1770, 935], [1990, 800], [2206, 736]] },
    { x: 800, y: 1078, w: 240, bare: true, art: 'twigs', noRope: true },
    { x: 1076, y: 996, w: 210, bare: true, art: 'leaf', noRope: true },
    { x: 1322, y: 913, w: 180, bare: true, art: 'leaf', noRope: true },
    // (its flat beds, each named at its own height for what stands on them: not ledges of their own)
    bed(596, 880, 1240), bed(1050, 1230, 1150), bed(1388, 1530, 1055), bed(1730, 1770, 935),
    // the bottle's top, up the body, over the shoulder and along the neck
    { x: 512, y: 571, w: 1648, bare: true, art: 'glass', solid: true, pts: [[512, 924], [1590, 601], [1920, 643], [2160, 571]] },
    // the garden on the run, up the east side from the cloud floor to the neck
    tuft(1960, 2060, 1498), isle(1690, 1922, 1418), tuft(1962, 2092, 1366),
    isle(2130, 2560, 1366), tuft(2600, 2716, 1448),
    tuft(2594, 2686, 1282), isle(2300, 2758, 1198), isle(2076, 2262, 1116),
    tuft(2786, 2876, 1114), tuft(2640, 2750, 1032),
    isle(2340, 2620, 950), isle(2788, 2888, 950, { noSpawn: true, small: true }),
    tuft(2380, 2462, 868), { x: 2242, y: 790, w: 100, bare: true, art: 'cork', noSpawn: true }, tuft(2382, 2476, 706),
    // the Windsock Roost, either side of the bottle
    isle(2516, 2800, 622), tuft(2826, 2890, 540), tuft(2700, 2790, 462), tuft(2800, 2870, 398),
    isle(332, 480, 880, { noSpawn: true, small: true }),
    tuft(740, 832, 780), tuft(640, 712, 705), isle(150, 600, 640, { hole: 250 }), isle(640, 782, 562, { noSpawn: true, small: true }), isle(822, 1082, 482), tuft(1122, 1192, 408),
    tuft(1640, 1762, 530), tuft(1556, 1622, 458), { x: 1660, y: 396, w: 182, bare: true, art: 'hammock', noSpawn: true },
    // the Starlit Terrace: Rowan's watch in the west, the way on to Starfall Heights in the east
    isle(1230, 1620, 335, { star: true }), isle(1880, 2764, 335, { star: true }),
    { x: 2576, y: 1580, w: 72, bare: true, art: 'dock', walkOn: true, noSpawn: true },
  ],
  // The glass: nothing walks out through the bottle's leaning base (world/physics.js keepOut, world/nav.js).
  walls: [{ x: 594, top: 1172, bottom: 1372 }, { x: 576, top: 1070, bottom: 1172 }],
  // The climbs: the first root that got out, through a hole in the glass; the rope of knotted leaves out of the neck.
  ropes: [
    { x: 852, top: 1240, bottom: 1580, art: 'root' },
    { x: 2179, top: 744, bottom: 1116, art: 'knots' },
  ],
  // The bean nobody is to water (render/bottlegarden/index.js): up through the hole in its own island.
  springs: [{ x: 250, y: 1580, up: 1000, w: 44, kind: 'painted', art: 'bean' }],
  // The gust that fills the windsock, from the little island in the east up past the sock's (Up to ride it).
  updrafts: [{ x: 2846, w: 50, top: 604, bottom: 950, kind: 'skyward' }],
  // The painted scenery (render/bottlegarden/), each a thing the studio's Layout tool picks and drags. The bottle: its
  // base's middle, how far it leans (its rise to a px along), half as thick as `r` (its neck `nr`), and how long its body,
  // its shoulder and its neck are.
  scenery: [
    { kind: 'bottle', x: 560, y: 1150, lean: 0.3, r: 230, nr: 95, body: 1150, shoulder: 300, neck: 250 },
    { kind: 'label', at: 760 },
    { kind: 'tally', x: 690, y: 1130 },
    { kind: 'decoy', x: 1190, y: 1150 },
    { kind: 'holes', x: 1412, y: 1055 },
    { kind: 'spoon', x: 1750, y: 935 },
    { kind: 'hedge', x: 2268, y: 1366 },
    { kind: 'sunflowers', x: 2652, y: 1198 },
    { kind: 'wigs', x: 2420, y: 950 },
    { kind: 'sock', x: 2700, y: 622 },
    { kind: 'clocks', x: 2576, y: 622 },
    { kind: 'pots', x: 500, y: 1580, dx: 130 },
    { kind: 'nest', x: 712, y: 562 }, { kind: 'nest', x: 890, y: 482 }, { kind: 'nest', x: 1030, y: 482 },
    { kind: 'melon', x: 1750, y: 396 },
    { kind: 'watchbox', x: 1420, y: 335 },
    { kind: 'moonflowers', x: 2300, y: 335 },
    { kind: 'sign', say: 'bean', x: 338, y: 1580 },
    { kind: 'sign', say: 'lawn', x: 2180, y: 1580 },
    { kind: 'sign', say: 'cloud', x: 2392, y: 1366 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): the Marimos on the cloud floor and
  // all through the bottle (home: the pond), the Glass Snails up the Roost, the Comet Goldfish over the terrace. (In
  // Rowan's story the Moon-Paint Ducks of Starfall nest on the Roost's ledges, away from the wet paint: the nests.)
  spawnRule: {
    monsters: 23,
    ground: 4,
    quiet: [[706, 1240, 110], [852, 1580, 80], [852, 1240, 60], [250, 1580, 260], [1750, 935, 90], [2179, 1116, 60], [2800, 1530, 200], [250, 640, 90], [1420, 335, 70]],
    zones: [
      { name: 'Cloud Meadows', mobs: ['marimo'] },
      { name: 'Windsock Roost', from: 700, mobs: ['glasssnail'] },
      { name: 'Starlit Terrace', from: 450, mobs: ['starspirit'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/bottlegarden/layout.js sourcesOf): cloudberries on the beds and the row of runaways, wood
  // among the trees in wigs, cloud cotton on the cloud floor, star anise on the terrace, a night starbloom out west.
  nodes: [
    { ...SPOT.fruit(4, 'cloudberry'), x: 1490, y: 1055 }, { ...SPOT.fruit(4, 'cloudberry'), x: 2380, y: 1198 }, { ...SPOT.wood(4), x: 2560, y: 950 },
    { ...SPOT.fiber(4), x: 2290, y: 1580 }, { ...SPOT.herb(4, 'star_anise'), x: 2060, y: 335 }, { ...SPOT.night(4), x: 400, y: 880 },
  ],
  portals: [
    { id: 'west', x: 60, y: 1580, to: 'cave', toPortal: 'east', label: 'Crystal Cave', way: true, signed: true, labelAt: 144, wipe: ['#8a7ad0', '#fff0dc'], art: { kind: 'cave', light: '#e8dcff' } },
    { id: 'theatre', x: 2420, y: 1580, to: 'theatre_row', toPortal: 'west', label: 'Theatre Row', way: true, signed: true, labelAt: 144, wipe: ['#c84a6a', '#ffe8a0'], art: { kind: 'theatre', light: '#ffe8a0' } },
    { id: 'peak', x: 2810, y: 1530, to: 'peak', toPortal: 'east', label: 'Frozen Peak', way: true, signed: true, labelAt: 144, wipe: ['#bfe6ff', '#ffffff'], art: { kind: 'peak', light: '#f4fbff' } },
    { id: 'starfall', x: 2640, y: 335, to: 'starfall', toPortal: 'west', label: 'Starfall Heights', way: true, signed: true, labelAt: 144, wipe: ['#4a3f8c', '#fff0d8'], art: { kind: 'starfall', light: '#fff0d8' } },
  ],
  npcs: [],
  // The lamps: the stage door's bulbs, the cave mouth's glow, the windsock's lantern, the watch box's lamp, and jars of
  // fireflies left hanging about.
  lamps: [
    { x: 60, y: 1520, c: '#e8dcff', art: 'cave' }, { x: 2420, y: 1470, c: '#ffe8a0', art: 'bulbs' },
    { x: 2700, y: 566, c: '#fff0c8', art: 'pole' }, { x: 1420, y: 270, c: '#fff0c8', art: 'box' },
    { x: 920, y: 1100, c: '#f2ffb0', art: 'jar' }, { x: 1180, y: 1022, c: '#f2ffb0', art: 'jar' }, { x: 1412, y: 939, c: '#f2ffb0', art: 'jar' },
  ],
  spirit: { x: 1120, y: 1100 },
  habitats: { marimo: { play: true, home: { x: 706, y: 1240 } }, glasssnail: {}, starspirit: { naps: true } },
};
