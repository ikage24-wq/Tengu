// Where everything stands in the Root Gate (render/rootgate/; data/maps/hollow5.js has its floors, ropes, doors and
// monsters). `life`: how each thing lives; tests/hollow-rooms.test.js holds that every one does, and that all of it
// stands on a floor.
export const ID = 'hollow5';
export const GROUND = 1040;
export const SIZE = { w: 1600, h: 1080 };

// the heartwood door, on the gate ledge: everything in the room grows out from behind it
export const DOOR = { x: 800, y: 380, hw: 92, h: 150, life: 'the heart beats behind it; a word of its sentence fills with sap for each key; its bar slides back and its leaves swing in' };
// its three acorn locks, from its foot (world/dungeon.js sends each key's sparkle to the same spots)
export const LOCKS = [[-46, -33], [0, -33], [46, -33]];
export const WORDS = ['THANK', 'YOU', 'FOR', '...'];
export const WEST = { x: 60, y: GROUND, life: "night shines through it from Nightquill's loft; the feathers hung on it turn" };

// the great roots in front of the weave, every one from the door outward (`w`: how thick, there and at its far end)
export const ROOTS = [
  { pts: [[668, 316], [566, 346], [462, 380], [358, 393], [240, 386], [110, 358], [-60, 326]], w: [46, 32], life: 1 },
  { pts: [[932, 316], [1036, 346], [1140, 382], [1248, 396], [1362, 392], [1490, 360], [1660, 326]], w: [46, 32], life: 1 },
  { pts: [[676, 384], [664, 500], [652, 620], [646, 740], [634, 860], [606, 980], [588, 1070]], w: [50, 84], life: 1 },
  { pts: [[924, 384], [936, 500], [948, 620], [954, 740], [944, 860], [924, 980], [908, 1070]], w: [50, 80], life: 1 },
  { pts: [[640, 846], [564, 866], [480, 872], [400, 858], [330, 838]], w: [34, 22], branch: 2, life: 1 },
  { pts: [[944, 850], [1000, 868], [1060, 874], [1140, 868], [1210, 852], [1270, 834]], w: [34, 22], branch: 3, life: 1 },
  { pts: [[704, 236], [632, 160], [520, 96], [380, 52], [230, 14], [90, -60]], w: [42, 30], life: 1 },
  { pts: [[896, 236], [968, 160], [1080, 96], [1220, 52], [1370, 14], [1510, -60]], w: [42, 30], life: 1 },
];

// holes in the old wood, and who keeps house in them
export const NOOKS = [
  { id: 'nest', x: 102, y: 486, rx: 58, ry: 48, life: 'a magpie chick in a crown pops up out of its treasure; the treasure twinkles' },
  { id: 'books', x: 1492, y: 486, rx: 62, ry: 50, life: 'a little bookworm reads by candlelight, and turns the page' },
];
export const STALL = { x: 96, y: 820, life: 'a mouse flips pancakes for when she wakes; the pan steams; a small one hops for the next' };
export const TAP = { x: 626, y: 950, foot: GROUND, life: 'sap drips from the tap into a bucket; a mouse tastes it' };
export const SNAIL = { x: 1350, y: 820, life: 'a snail with a candle on its shell looks at you, and pulls in its eyes when you come close' };
export const BARRELS = { x: 1404, y: GROUND, life: 'a mouse asleep on the syrup barrels, its tail swinging' };
// pools of sap sunk in the floor: [x, width]; one has a boat in it, one the fall from under the door
export const POOLS = [
  { x: 434, w: 116, boat: true, life: 'a mouse in a walnut shell, rowing; it rides up when the sap rises' },
  { x: 800, w: 136, fall: true, life: 'sap falls into it from under the door, thick and slow' },
  { x: 1190, w: 108, life: 'bubbles swell in it and pop; its lily nods' },
];
export const VENT = { x: 1500, y: GROUND, life: 'she breathes out: winged seeds and fluff whirl up on it' };

// hanging pods of light: [x, what it hangs from (y), how far down]
export const PODS = [[500, 366, 44], [1100, 366, 44], [60, 580, 66], [400, 580, 46], [1206, 580, 48], [1574, 580, 60], [560, 764, 46], [880, 762, 44], [168, 844, 50], [1440, 844, 50], [520, 868, 42], [1150, 862, 44]];
// on the floors: [x, floor y, kind (0 honey mushrooms, 1 an oak seedling, 2 acorns, 3 lamp-bells)]
export const TUFTS = [
  [572, 380, 3], [636, 380, 0], [964, 380, 1], [1030, 380, 3],
  [30, 560, 0], [152, 560, 1], [236, 560, 3], [444, 560, 0], [536, 560, 1],
  [1060, 560, 1], [1180, 560, 3], [1222, 560, 0], [1444, 560, 2], [1574, 560, 3],
  [440, 740, 1], [540, 740, 3], [744, 740, 0], [858, 740, 1], [912, 740, 3],
  [244, 820, 0], [342, 820, 3], [1258, 820, 3], [1440, 820, 0], [1578, 820, 1],
  [134, 1040, 1], [206, 1040, 3], [256, 1040, 0], [540, 1040, 1], [1100, 1040, 3], [1270, 1040, 0], [1340, 1040, 1], [1566, 1040, 0],
];
// lamp-beetles carrying drops of sap up to the door: which root, how many, which way along its back they keep
export const BEETLES = [{ root: 0, n: 6 }, { root: 1, n: 6 }, { root: 2, n: 7 }, { root: 3, n: 7 }];
export const LIFE = {
  wall: 'the heart beats: light runs out from the door along every root',
  pods: 'they sway, and swell with each beat',
  beetles: 'lamp-beetles in a line, each with a drop of sap, all going up to the door',
  sap: 'it rises when she breathes in: bubbles first, then over the floor, the lilies and the boat riding on it',
};

// ---------- Her heartbeat ----------
// (seconds between beats; `beat` 0..1 at the door, `pulse(time, d)` the same beat when it has run `d` seconds out)
export const BEAT = 2.7;
const bump = (t, w) => (t <= 0 || t >= w ? 0 : Math.sin((t / w) * Math.PI) ** 2);
export const pulse = (time, d = 0) => {
  const t = (((time - d) % BEAT) + BEAT) % BEAT;
  return Math.min(1, bump(t, 0.55) + 0.65 * bump(t - 0.36, 0.6));
};
