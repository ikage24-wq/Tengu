// Lady Chanterelle's Kitchen Garden (render/kitchengarden/): where everything stands, and how each thing lives.
export const ID = 'hollow2';
export const G = 540; // the floor
export const SIZE = { w: 1400, h: 614 };

// the way in (her shed's round green door) and the way on (an arch of root)
export const WEST = { x: 100, y: G, hw: 40, h: 104, life: 'it swings open as you come up to it; sap-light and fireflies beyond' };
export const EAST = { x: 1330, y: G, hw: 34, h: 96, life: 'roots barred across it stir in their sleep; they draw back once she is beaten' };
export const SHED = { w: 290, life: 'the window lamp flickers, a kettle puffs behind the curtain, the flowers in the box nod' };
export const HOG = { x: 236, y: G, life: 'a hedgehog asleep in a tipped-over pot; it uncurls its nose when you come by' };
export const TEA = { x: 362, y: G, life: 'steam off her cup; a dormouse under the cloth puts its head out, and ducks' };
export const NICHE = { x: 392, y: 400, rx: 66, ry: 46, life: 'a candle burns among her preserves; bubbles go up in the jars' };
export const SIGN = { x: 470, y: G };
export const BARROW = { x: 1050, y: G, life: 'a mole in a straw hat pops up out of the earth in it and looks about; it ducks when you come near, and leaves its hat' };
export const SHELF = { x: 160, y: 462, w: 140, life: 'the can drips on a seedling, which sits up for it' };
export const RACK = { x: 1104, y: 462, w: 152, life: 'the caps laid out on it hop as you land' };
export const BEDS = {
  x0: 520, x1: 990,
  // each tier, the front one first: [how far in from each end, how high its soil, how many grow, words at its two ends, how many of them good]
  tiers: [[12, 32, 9, 'GOOD', 'BAD!', 5], [62, 70, 7, 'BETTER', 'WORSE', 4], [112, 108, 4, 'BEST', 'WORST', 2]],
  life: 'the good ones sway, and stand up straight as you pass; the bad ones pull a face and duck into the soil',
};
// the great roots: their lines, how thick at each end, how far back (0 nearest)
export const ROOTS = [
  { pts: [[1460, 150], [1300, 246], [1120, 284], [930, 262], [780, 190], [660, 90], [600, -30]], w: [50, 34], back: 1 },
  { pts: [[-60, 170], [130, 236], [330, 278], [540, 280], [720, 232], [880, 130], [960, -30]], w: [52, 34], back: 0 },
  { pts: [[250, 470], [400, 342], [620, 338], [840, 372], [1060, 366], [1250, 330], [1460, 350]], w: [20, 26], back: 2 },
];
// what hangs from the two great ones: [x, root, drop] (-1: the shed's eave)
export const LANTERNS = [[141, -1, 14], [596, 1, 40], [946, 0, 42], [1338, 0, 40]];
// [x, root, kind (0 lavender, 1 garlic, 2 onions, 3 sage), drop]
export const BUNCHES = [[544, 1, 3, 18], [652, 1, 2, 18], [878, 0, 0, 14], [1010, 0, 1, 18], [1060, 0, 3, 14]];
// a pole hung from the root over the rack, strings of things drying on it: [along it, how many, 0 caps / 1 apple rings / 2 peppers / 3 orange slices]
export const POLE = { x0: 1086, x1: 1274, y: 330, strings: [[16, 3, 0], [42, 4, 1], [68, 3, 0], [94, 4, 2], [120, 4, 0], [146, 3, 3], [171, 4, 0]], life: 'each string sways its own way' };
export const BUNTING = [284, 306, 506, 1, 26, 10]; // from the shed's corner to the root: [x0, y0, x1, root, sag, how many]
// the shaft of daylight, out of a crack in the roof down onto her beds
export const SHAFT = { x: 772, y: 120, w0: 34, w1: 190 };
export const DAISIES = [[422, 1], [514, 2], [1264, 2], [1102, 0]];
