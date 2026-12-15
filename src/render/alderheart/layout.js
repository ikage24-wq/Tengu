// The Heart of the Hollow (render/alderheart/): where everything stands, and how each thing lives.
export const ID = 'hollow6';
export const G = 380; // the floor
export const SIZE = { w: 1500, h: 420 };
export const ME = 860; // where Mother Alder sleeps, standing

// the years of the tree, ring on ring round her, and the hole a branch left over her head
export const HEART = { x: ME, y: 300, life: 'the rings of the tree, and the sap going along the roots to her like a slow pulse' };
export const KNOT = { x: ME, y: 128, r: 34, life: 'the night through it: stars, the moon, a cloud now and then; a dormouse sits on its lip looking out' };

// the ways in and out
export const WEST = { x: 62, y: G, hw: 34, h: 98, life: "the Root Gate's sap light beyond it, running down" };
export const EAST = { x: 1438, y: G, hw: 34, h: 98, life: 'two great leaves folded shut across it, breathing; once she sleeps they curl back from the night outside' };

// the great roots that close over the room, out of the floor at each wall and away up through the roof
export const ROOTS = [
  [[-34, 430], [-20, 300], [14, 176], [92, 84], [250, 26], [450, 4], [640, -34], [770, -120]],
  [[1534, 430], [1520, 300], [1486, 176], [1410, 86], [1272, 28], [1110, 4], [980, -34], [880, -120]],
];

// her cradle of woven roots
export const BOWER = { x: ME, y: G, hw: 112, h: 190, life: 'a little mobile turns over her head: a moon, a star, a leaf, an acorn' };
// the first verse of her lullaby, cut along the rings on either side of her; each line fills with light once it's been
// sung back to her (world/alder.js: four note stones), all of them once she sleeps
// [words, radius, the angle of its middle (degrees, 270 straight up), size]
export const VERSE = [
  ['HUSH NOW LITTLE ONES', 188, 209, 8],
  ['THE OLD TREE HUMS FOR YOU', 166, 214, 7],
  ['YOU SANG TO ME SO SOFTLY', 188, 331, 8],
  ['AND SO I FELL ASLEEP', 166, 326, 7],
];

// her little ones' seats (data/maps/hollow6.js alSeats), cut with the number she counts each one by (data/scenes.js)
export const MARKS = { 600: 'I', 480: 'II', 1120: 'III', 1240: 'IIII' };

// the festival lanterns, two strings of them: [from, to, sag, where each hangs]
export const STRINGS = [
  { a: [88, 88], b: [608, 108], sag: 16, xs: [122, 194, 266, 338, 402, 488, 578], life: 'they sway; each one lit again for a line of her song' },
  { a: [1112, 108], b: [1420, 92], sag: 10, xs: [1144, 1207, 1271, 1334, 1392], life: 'the same' },
];
// (lit again in this order: the two nearest her first, then out along each string, one side then the other)
export const LIGHT_ORDER = [6, 7, 5, 8, 4, 9, 3, 10, 2, 11, 1, 0];

// their beds in the wall, every one empty, and what was left behind in it: [x, the foot of it, what]
export const BEDS = [
  [72, 216, 'acorn'], [160, 198, 'mouse'], [248, 212, 'scarf'], [204, 288, 'top'], [284, 282, 'boat'],
  [1336, 206, 'drum'], [1404, 198, 'light'], [1350, 274, 'bear'],
];
export const BEDLIFE = 'a toy that stirs as you pass: a top spins, a drum is tapped, a night-light burns';

// the dormice who stayed
export const LAMPER = { x: 533, life: 'sits on the string with a taper, keeping the last lanterns lit; cheers when one lights again' };
export const GAZER = { x: 846, y: 160, life: 'sits on the lip of the knothole, tail hanging down, looking at the moon' };

// what they left about the floor: how tall each was (a letter for a name, its notch that high), their slippers in a row
export const HEIGHTS = { x: 152, y: 374, marks: [['M', 18], ['T', 31], ['B', 43], ['P', 58]], life: 'four names, four notches; the light of the lanterns finds them' };
export const SLIPS = { y: G, xs: [192, 219, 246, 273], life: 'still warm, by the look of them: they shuffle a step as you pass' };
export const CAPS = { y: G, xs: [306, 1197], life: "honey light in them, up and down with the tree's slow pulse" };
// a hopping game cut in the floor: one, two, three, and home
export const HOPS = { y: G + 14, at: [[332, 0, 'I'], [360, 0, 'II'], [388, 0, 'III'], [418, 0, '']], life: 'each ring fills with light as you step on it, and lets it go slowly' };

export const RUG = { x: ME, w: 400 };
