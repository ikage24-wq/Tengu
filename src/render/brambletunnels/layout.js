// Where everything in the Bramble Tunnels stands (Rootwood Hollow's third room, data/maps/hollow3.js; repainted
// 2026-12-15, the player: "heavily polish it ... needs to feel alive and lively fitting the dungeon it self"). One list,
// read by the art (index.js) and by tests/hollow-rooms.test.js. Every thing says how it lives (`life`).
export const ID = 'hollow3';
export const GROUND = 1080;
export const SIZE = { w: 1800, h: 1120 };

// The earth is cut through like a cake: the burrows are one hollow, and the soil under each floor stands in front of
// it. The underside of each, by level (0 the roof over it all, 1..3 the soil under each floor):
const BASE = [46, 374, 638, 896];
export const ceilY = (l, x) => BASE[l] + 8 * Math.sin(x / 97 + l * 2.1) + 4 * Math.sin(x / 41 + l * 3);
// the soil under the floors [x0, x1, floor, level]; the spores' chimneys go up between them
export const SOIL = [[-60, 800, 300, 1], [940, 1860, 300, 1], [-60, 816, 560, 2], [904, 1338, 560, 2], [1422, 1860, 560, 2], [-60, 816, 820, 3], [904, 1338, 820, 3], [1422, 1860, 820, 3]];

export const WEST = { x: 60, y: 300, life: 'lamplight flickers in the Kitchen Garden beyond it' };
export const EAST = { x: 1740, y: GROUND, life: 'a blossom opens in its bramble for each Sprout freed; it unwinds when all four are' };
export const HOUSE = { x: 1350, y: 300, life: 'smoke from its chimney, its washing swaying, a window lit and one of the family waving in it for each Sprout freed' };
export const GRANNY = { x: 1672, y: 300, life: 'rocking and knitting while she waits for the four; looks up as you pass, throws her arms up when all are free' };
export const WINDOWS = [[-45, -114], [45, -114], [-52, -60], [52, -60]];
export const BURROWS = [
  { x: 300, y: 560, id: 'bed', life: 'a mole asleep in bed: the quilt rises and falls, one eye opens as you pass' },
  { x: 880, y: 560, id: 'pantry', life: 'the kettle steams on its stove, the embers glow, jam shines in its jars' },
  { x: 1655, y: 560, id: 'shed', life: "the clock's pendulum swings, a little mole pops up out of its heap to look at you" },
];
export const LANTERNS = [[600, 0, 62], [1010, 0, 56], [1700, 0, 62], [450, 1, 62], [1124, 1, 60], [1340, 1, 56], [62, 2, 46], [1470, 2, 58], [300, 3, 60], [1066, 3, 46]];
// the great roots: each a line and its widths; the hanging spiders' threads start under these
export const ROOTS = [
  { pts: [[-40, 70], [150, 72], [320, 110], [450, 118], [580, 106], [740, 56], [880, -10], [980, -80]], w: [40, 24] },
  { pts: [[760, -80], [870, -6], [1010, 62], [1180, 76], [1380, 42], [1600, 60], [1840, 40]], w: [26, 40] },
  { pts: [[1240, 350], [1340, 376], [1450, 384], [1560, 376], [1690, 346]], w: [24, 20] },
  { pts: [[730, 612], [850, 636], [940, 643], [1060, 636], [1210, 608]], w: [20, 24] },
  { pts: [[990, 874], [1090, 897], [1180, 904], [1290, 896], [1450, 862]], w: [22, 18] },
  { pts: [[-40, 600], [100, 640], [260, 634], [440, 596]], w: [26, 14] },
  { pts: [[1470, 856], [1600, 898], [1720, 896], [1840, 856]], w: [16, 28] },
];
// the bramble, each stem from its root in the floor to where it goes into the roof or back down
export const STEMS = [
  [[178, 824], [186, 752], [224, 698], [290, 680], [344, 706], [374, 764], [364, 824]],
  [[276, 824], [250, 756], [286, 702], [366, 666], [430, 616]],
  [[556, 824], [572, 744], [640, 684], [720, 676], [778, 704], [802, 762], [792, 824]],
  [[700, 824], [724, 764], [702, 706], [648, 668], [610, 616]],
  [[1070, 824], [1080, 752], [1126, 700], [1196, 690], [1248, 724], [1268, 776], [1262, 824]],
  [[1172, 824], [1146, 764], [1160, 712], [1206, 672], [1242, 616]],
  [[1586, 824], [1602, 746], [1660, 694], [1726, 692], [1764, 738], [1758, 824]],
  [[1708, 824], [1688, 762], [1652, 706], [1668, 616]],
];
export const HAMMOCK = { x: 640, y: 694, w: 92, life: 'two dormice asleep in a leaf, rocking, one tail hanging over the side' };
export const POOLS = [{ x: 860, w: 124, life: 'spores rise out of it in a slow twist; drops ring it' }, { x: 1380, w: 104, life: 'spores rise out of it in a slow twist; drops ring it' }];
// the great glowcaps of the deep: [x, height, cap radius, look]
export const GIANTS = [[128, 126, 46, 0], [226, 74, 28, 1], [520, 58, 24, 1], [700, 112, 42, 1], [980, 80, 32, 0], [1290, 62, 24, 1], [1500, 128, 44, 0], [1572, 72, 27, 1]];
// Yomogi's trail of mugwort leaves, in the order it leads
export const LEAVES = [[200, 300], [620, 300], [700, 560], [1222, 560], [1690, 820], [1370, 820], [860, 820], [320, 1080], [640, 1080], [1536, 1080]];
// clover, little toadstools and curled rootlets: [x, floor y, kind]
export const TUFTS = [[160, 300, 1], [300, 300, 2], [556, 300, 3], [980, 300, 3], [1044, 300, 1], [1118, 300, 2], [1748, 300, 1], [64, 560, 2], [440, 560, 1], [560, 560, 3], [1264, 560, 3], [1344, 560, 0], [90, 820, 1], [520, 820, 2], [1030, 820, 3], [1440, 820, 0], [46, 1080, 2], [300, 1080, 1], [464, 1080, 0], [780, 1080, 3], [1070, 1080, 2], [1474, 1080, 1], [1610, 1080, 0]];
// openings into tunnels further in, and what's seen down them: [x, y, rx, ry, cool]
export const FAR = [[262, 204, 60, 46, 0], [868, 206, 66, 52, 0], [1130, 200, 50, 42, 0], [572, 474, 54, 42, 0], [1262, 478, 44, 38, 0], [494, 736, 42, 36, 1], [1540, 716, 44, 36, 1], [430, 980, 60, 46, 1], [1250, 968, 44, 38, 1]].map(([x, y, rx, ry, cool]) => ({ x, y, rx, ry, cool, life: 'a light burns at the far end; now and then a mole with a lantern goes by' }));
// what's been lost in the soil: [x, y, kind (0 a shell of stone, 1 a button, 2 a marble, 3 a teaspoon)]
export const LOST = [[120, 22, 2], [386, 30, 0], [1086, 26, 1], [1262, 18, 3], [300, 372, 1], [610, 362, 0], [320, 584, 0], [1120, 584, 3], [1580, 600, 1], [1690, 622, 0], [180, 884, 3], [520, 884, 1], [980, 856, 2], [240, 1106, 0], [1090, 1108, 1], [1560, 1106, 3]];
export const SIGN = { x: 690, y: 300 };
// small passages through the soil, and who goes along them: [x0, x1, y, who]
export const PASSAGES = [
  { x0: 24, x1: 776, y: 344, who: 'ants', life: 'ants carry crumbs, petals and a berry home along it' },
  { x0: 966, x1: 1776, y: 342, who: 'ants', life: 'ants carry crumbs, petals and a berry home along it' },
  { x0: 24, x1: 790, y: 604, who: 'worm', life: 'an earthworm in a nightcap slides to and fro' },
  { x0: 930, x1: 1314, y: 604, who: 'ants', life: 'ants carry crumbs, petals and a berry home along it' },
  { x0: 24, x1: 790, y: 862, who: 'glowworms', life: 'glow-worms walk in line, tails alight' },
  { x0: 1446, x1: 1776, y: 862, who: 'worm', life: 'an earthworm in a nightcap slides to and fro' },
];
export const passY = (p, x) => p.y + 5 * Math.sin(x / 58 + p.x0) + 2.4 * Math.sin(x / 23);
