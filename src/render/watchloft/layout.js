// Warden Nightquill's Watch Loft (render/watchloft/): where everything stands, and how each thing lives.
export const ID = 'hollow4';
export const G = 540; // the floor
export const SIZE = { w: 1400, h: 614 };

// the way in (a heavy plank door in an arch of root) and the way on (two leaves carved as a sleeping owl)
export const WEST = { x: 80, y: G, hw: 38, h: 108, life: 'it swings open as you come up to it; glowcaps light the tunnel behind' };
export const EAST = { x: 1332, y: G, hw: 34, h: 100, life: 'a carved owl, asleep across both leaves, breathing; once she is beaten it opens its eyes and the leaves draw apart' };

// the great knothole, and the two limbs of the tree that grew round it
export const KNOT = { x: 700, y: 300, r: 92, life: 'the night goes by in it: stars, a moon, clouds, the forest breathing in its sleep, a star falling now and then' };
export const FRAME = [
  [[478, 650], [528, 540], [566, 440], [572, 310], [594, 214], [668, 110], [770, -40]],
  [[922, 650], [872, 540], [834, 440], [828, 310], [806, 214], [732, 110], [630, -40]],
];
// the timber that holds the loft up: its posts, the beam let into those two limbs, the wainscot's rail
export const POSTS = [428, 942];
export const BEAM = 279;
export const RAIL = 484;

// what the fight and her entrance scene use (world/nightquill.js, data/scenes.js): don't move these alone
export const LAMPS = [380, 700, 1020];
export const BELL = { x: 112, y: 318, rope: 152, life: 'a cadet asleep on the end of its rope; when it rings, up and down they go' };

export const DESK = { x: 172, y: 462, w: 140, life: "two mugs kept hot, hers and a visitor's; the log's page turns over by itself; sand runs through the hourglass, and it turns itself over too" };
export const PERCH = { x: 1084, y: 462, w: 190, life: 'steam off her late cup, a lantern burning' };
export const SHELF = { x: 166, y: 368, w: 160, life: 'a candle burns; a book slides out to look at you, and back' };
export const COUNT = { x: 372, y: 331, life: 'a board to count her visitors on: not one notch, until she is beaten and has to cut the first' };
export const CHART = { x: 490, y: 346, life: 'her own constellations light up one after another: an owl, a bell, a nightcap' };
export const SIGN = { x: 484, y: G, life: 'a cadet on guard on top, nodding off; they jump up and salute as you pass' };
export const SILL = { x: 700, y: 402, w: 286, life: 'a cadet with one eye to the spyglass; stars hop about in a jar' };
export const CLOCK = { x: 888, y: 350, life: 'an owl whose eyes go left and right with its pendulum; its belly shows the moon' };
// (tucked under the low branch, out of the way of her scene and her fight)
export const ROLLS = { x: 1235, y: G, life: 'her rolled charts lean over as you pass' };
export const LOGS = { x: 966, y: 342, w: 104, life: 'keys under it jingle as you pass' };
export const BAT = { x: 1112, y: BEAM + 7, life: 'a bat asleep in a sleep mask; they lift it to see who is there, and are not pleased' };
export const ROOST = { x: 1190, y: 388, life: 'her bed, a toy mouse tucked up in it, breathing; down drifts off it' };
export const CAP = { x: 1340, y: BEAM + 7, life: 'a cadet asleep in her other nightcap, hung up like a hammock' };
export const SLIPPERS = { x: 1176, y: G };
export const RUG = { x: 700, w: 300 };
// hung from the beam: [x, length, what: 0 moon, 1 star]
export const CHARMS = [[214, 10, 1], [268, 8, 0], [1290, 18, 1]];
export const LAVENDER = [[1146, 8], [1172, 17]];
export const NEST_SIGN = { x: 1230, y: 312 };
export const SCARF = { x: 34, y: BEAM + 10 };
