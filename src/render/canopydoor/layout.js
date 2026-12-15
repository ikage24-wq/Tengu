// Where everything in the Canopy Door stands (Rootwood Hollow's first room, data/maps/hollow1.js; repainted 2026-12-15,
// the player: "heavily polish it ... needs to feel alive and lively fitting the dungeon it self"). One list, read by
// the art (index.js) and by tests/hollow-rooms.test.js, which holds it to the room's floors, ropes and trumpets.
// Every thing says how it lives (`life`).
export const ID = 'hollow1';
export const GROUND = 1040;
export const SIZE = { w: 1600, h: 1080 };

// the knothole door, the way in and out: its middle, and its opening's half size (its sill is the top limb, y 300)
export const DOOR = { x: 170, y: 198, rx: 78, ry: 100, life: 'clouds cross the moon, stars twinkle, one falls now and then, treetops sway, ivy stirs' };
// the root door out, shut by a weave of roots with a sap bead for each trumpet heard
export const OUT = { x: 1500, y: GROUND, hw: 31, h: 92, life: 'a bead lights in its weave for each word heard; the roots draw aside when all three are' };

// gaps in the trunk's wall, with the deep of the tree behind them
export const HOLES = [
  { id: 'deep', x: 842, y: 146, rx: 116, ry: 84, life: 'dream bubbles and lights drift far down the trunk; an owl glides by' },
  { id: 'spring', x: 214, y: 430, rx: 88, ry: 54, life: 'a trickle of water falls into a moss garden of glowcaps' },
  { id: 'owls', x: 1216, y: 664, rx: 138, ry: 74, life: 'an owl family asleep on its perch: breathing, waking one by one as you pass, heads turning after you' },
];
// cut branches in the wall, each with the one word the tree said that day ("the rain was nice today")
export const RINGS = [
  { x: 600, y: 130, r: 46, word: '…the', life: 'a snail goes slowly round its rim' },
  { x: 1180, y: 160, r: 40, word: '…rain', life: 'drops fall into a leaf cup, which tips when it is full' },
  { x: 430, y: 424, r: 43, word: '…was', life: 'a moth rests on it, opening and closing its wings, and flutters off as you pass' },
  { x: 1296, y: 402, r: 48, word: '…nice', life: 'buds round its rim open as you come near' },
  { x: 884, y: 652, r: 42, word: '…today', life: 'a little light circles it' },
];
// closed knots the grain flows round
export const KNOTS = [[706, 440, 17, 34], [1500, 440, 9, 15], [72, 650, 10, 20], [676, 676, 12, 19], [268, 908, 18, 36], [1070, 900, 10, 18], [388, 84, 9, 17], [1336, 76, 15, 30], [888, 456, 8, 13]];
// where the sap comes out of the wall, over the well
export const SPOUT = { x: 820, y: 850 };
export const WELL = { x: 820, y: GROUND, rx: 168, life: 'sap falls slowly into it, bubbles swell and float up, rings spread from your feet' };
// the sap's veins up the wall, from the well: each to a trumpet (its x), then on to the rings above
export const VEINS = [
  { to: 420, pts: [[690, 1030], [612, 946], [512, 886], [500, 764], [464, 662]], on: [[464, 662], [482, 580], [446, 476], [452, 372], [528, 292], [590, 182]] },
  { to: 980, pts: [[900, 1028], [936, 940], [908, 830], [888, 700], [900, 604], [968, 556], [1046, 476], [1022, 406]], on: [[1022, 406], [1052, 330], [1128, 252], [1172, 204]] },
  { to: 1420, pts: [[960, 1028], [1130, 966], [1342, 900], [1396, 770], [1424, 640], [1352, 470], [1344, 356], [1436, 268], [1462, 166]], on: [[1462, 166], [1478, 104], [1450, 40], [1456, -20]] },
];
// glowcaps, curled ferns, sleepbells and the nest: [x, floor y, size]
export const CAPS = [[348, 300, 1], [1512, 300, 0], [664 - 60, 540, 1], [1498, 540, 0], [56, 790, 0], [1286, 790, 1], [1524, 790, 0], [92, 1040, 1], [520, 1040, 0], [1330, 1040, 1]];
export const FERNS = [[58, 300, 1], [1010, 300, 0], [1290, 300, 1], [134, 540, 0], [776, 540, 1], [1110, 540, 0], [668, 790, 1], [940, 790, 0], [232, 1040, 0], [416, 1040, 1], [1188, 1040, 0]];
export const BELLS = [[268, 300, 0], [548, 300, 1], [1120, 300, 1], [232, 540, 0], [880, 540, 1], [1400, 540, 0], [500, 790, 1], [1432, 790, 1], [150, 1040, 1], [636, 1040, 0]];
export const NEST = { x: 150, y: 790, life: 'an owlet in a nightcap snores in it, and peeks at you' };
export const LIFE = {
  caps: 'brighten and shed sparks as you pass', ferns: 'curl up asleep, unroll as you pass', bells: 'nod, and drop a little light as you brush by',
  limb: 'hanging moss sways', fungus: 'puffs spores as you walk on it', leaf: 'rocks on the air, its dewdrop rolling, a ladybird asleep on it', vine: 'sways, its leaves shaking as you climb',
};
