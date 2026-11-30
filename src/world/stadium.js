// The Mochi Race Stadium and its courses (docs/design/mochi.md step 5; the race: world/mochi-race.js).
// The stadium is through the gate on the Mochi Market's terrace (world/market.js): a sunny plaza, the race board (Up:
// ui/mochi-race.js) standing on its own by the gate, the stands, and the arch out to the courses. Each stage is its
// own course map, run left to right from its start arch to its finish arch along its legs (see
// `course` below), with the crowd's stands just past the line, where you watch from.
//
// Pieces (render/race.js): mr_stands (the stands, the crowd of Mochi bobbing and waving), mr_board
// (the race board), mr_arch (a start or finish arch, a chequered line under the finish), mr_marker
// (a little pennant post marking a quarter of the way), mr_wall (a climbing crag with coloured holds),
// mr_launch (a little wooden kicker at a glide's edge), mr_clouds (the cloud fluff). The courses
// borrow the Garden's blossom trees, lanterns, reeds, lily pads and rock faces (render/garden.js).

import { MAPS } from '../data/maps.js';

const FLOOR = 420;

function stadiumMap() {
  const width = 960;
  return {
    id: 'mochi_stadium', name: 'Mochi Race Stadium', theme: 'town', isTown: true, private: true, mochiRace: true, town: 'sprout',
    width, height: 520, groundY: FLOOR,
    look: { sky: ['#cfe6ff', '#e8f3ff', '#fff8f0'], far: '#d4ecc8', mid: '#e2f2d4', midTrim: '#bfe0ac', skyline: 'course:stadium', groundArt: 'stadium', painted: null, edges: 'flowers', islands: 'planks', material: 'meadow', propKeep: 1, portal: 'mochi' },
    cottages: [],
    terrain: [[0, FLOOR], [width, FLOOR]],
    platforms: [],
    ropes: [],
    water: [],
    nodes: [],
    zonesBy: 'x',
    zones: [{ name: 'Mochi Race Stadium', from: 0, color: '#ff9ec0' }],
    townPieces: [
      ['mg_lantern', 130, 1], ['mr_flag', 172, 0], ['mr_board', 220], ['mr_flag', 278, 1], ['mr_stands', 300, { w: 380 }],
      ['mr_podium', 736], ['mr_arch', 830, { kind: 'gate' }], ['mg_lantern', 920, 4],
    ],
    // Up at the board: the race board (ui/mochi-race.js).
    raceBoard: 220,
    portals: [
      { id: 'gate', x: 60, y: FLOOR, to: 'mochi_market', toPortal: 'stadium', label: 'Mochi Market' },
      { id: 'start', x: 150, y: FLOOR, hidden: true },
      { id: 'board', x: 220, y: FLOOR, hidden: true },
    ],
    lamps: [{ x: 130, y: FLOOR - 44, c: '#ffd6a0' }, { x: 900, y: FLOOR - 44, c: '#ffd6a0' }],
    npcs: [],
    spawns: [],
    deco: [],
  };
}

// ---------- The courses ----------
// A course's race: from `start` to `finish`, along its `legs` (world/mochi-race.js): `{ kind: 'run',
// to }` along the ground; `{ kind: 'swim', to, y }` across the water at its surface; `{ kind:
// 'climb', x, from, to }` up the climbing wall at x, from its foot to its top, and over onto the
// ledge; `{ kind: 'glide' }` off the edge, down until it lands. `slow`: stretches of cloud fluff
// that everyone wades through at much the same slow pace ([from, to]). `total`: how far it is,
// along the ground and up the walls (for the race's progress bar). A hard course can tire them
// faster (`tire`) and slow the tired down more (`drag`); nobody stops.
const course = (start, finish, legs, slow = []) => ({ start, finish, legs, slow, total: finish - start + legs.reduce((sum, l) => sum + (l.kind === 'climb' ? l.from - l.to : 0), 0) });
// The skies: a blossom meadow, a lake, the cliffs, high among the clouds, the warm hills.
// (Calm: no petals drifting across the race and no butterflies over the runners, and since the
// course redraw (2026-11-13) no animals at all, not even fireflies at night, so the racers and
// their reactions read.)
const LOOK = { far: '#d4ecc8', mid: '#e2f2d4', midTrim: '#bfe0ac', skyline: 'mochigarden', edges: 'flowers', islands: 'planks', material: 'meadow', propKeep: 1, critters: [], drift: null, fireflies: false };
// Each course's own ground (render/terrain.js MATERIALS) and what grows along its top.
const GROUNDS = {
  sakura: { material: 'sakura', edges: 'petals' },
  lakeshore: { material: 'lakeshore', edges: 'shells' },
  cliffstone: { material: 'cliffstone', edges: 'clover' },
  maplecliff: { material: 'maplecliff', edges: 'clover' },
  snowpeak: { material: 'snowpeak', edges: 'clover' },
  sweetcake: { material: 'sweetcake', edges: 'clover' },
  kingroad: { material: 'kingroad', edges: 'clover' },
  kingstone: { material: 'kingstone', edges: 'clover' },
  kingdusk: { material: 'kingdusk', edges: 'clover' },
  cloudfloor: { material: 'cloudfloor', edges: null },
  harvest: { material: 'harvest', edges: 'flowers' },
  duskmeadow: { material: 'duskmeadow', edges: 'clover' },
  festground: { material: 'festground', edges: 'clover' },
};
const SKIES = {
  // (Sakura Sprint's, from its redraw: a fresh spring blue warming to blossom pink at the hills, so
  // the pink trees stand out against it.)
  sakura: ['#9fd2ff', '#d8eeff', '#ffe6ee'],
  // (Lily Lake's, from its redraw: a clear summer blue.)
  summer: ['#6cc4ff', '#bfe8ff', '#effaff'],
  // (Mortar Cliff's, from its redraw: a clear autumn blue, warm at the horizon.)
  autumn: ['#7cc0f2', '#fdf0dc', '#fff8ee'],
  // (Cloud Glide's, from its redraw: a cold clear blue going pink at the low winter sun.)
  winter: ['#8cc4f4', '#ffe4ee', '#fff4f8'],
  // (Long Hill Run's, from its redraw: a candy-floss sky, lavender going strawberry-milk pink to
  // cream at the horizon.)
  sweets: ['#c8b8ff', '#ffe0ea', '#fff4e8'],
  meadow: ['#ffd6e4', '#ffeadc', '#fff8f0'],
  lake: ['#cfe8ff', '#e6f4ff', '#f6fbff'],
  cliff: ['#d8d0ff', '#ebe6ff', '#f8f6ff'],
  clouds: ['#bcdcff', '#dcefff', '#f6fbff'],
  hills: ['#ffe2cc', '#fff0dc', '#fffaf0'],
  // (The Grand Mochi Course's, from its redraw: a summer dusk, violet above going rosy, then warm
  // peach at the horizon where the sun went down.)
  matsuri: ['#5a4aa0', '#f2b6b6', '#ffe0c4'],
  // (Tanabata Hurdles': a summer night, deep indigo above going violet, a last mauve glow at the
  // horizon under the Milky Way.)
  tanabata: ['#2a2f6e', '#5a4c9a', '#a888b8'],
};
// (The ground's height at x along a terrain line, for placing things before the map exists.)
function groundAtX(terrain, x) {
  for (let i = 1; i < terrain.length; i++) {
    const [x0, y0] = terrain[i - 1];
    const [x1, y1] = terrain[i];
    if (x <= x1 && x1 > x0) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return terrain[terrain.length - 1][1];
}
// The finish: its arch (pennants strung under it), the stands where you watch from just past it, a
// lantern.
const finishPieces = (x) => [['mr_arch', x, { kind: 'finish' }], ['mr_stands', x + 250, { w: 260 }]];
// (`groundY`: where the land's horizon sits, the backdrop's hills along it; the start's height unless
// most of the course is lower.)
// (`amb`: its own kind of place to hear, audio/ambience.js - the star night's crickets.)
function courseMap(id, name, { width, height = 640, terrain, water = [], sky, pieces, race, groundY = terrain[0][1], zones = null, ground = null, grounds = null, platforms = [], skyline = null, look = null, lamps = [], dusk = 0, amb = null }) {
  return {
    id, name, theme: 'town', isTown: true, private: true, mochiRace: true, town: 'sprout', ...(amb ? { amb } : {}),
    width, height, groundY,
    look: { ...LOOK, sky: SKIES[sky], ...(ground ? GROUNDS[ground] : {}), ...(skyline ? { skyline, painted: null } : {}), ...(look ?? {}) },
    grounds,
    cottages: [], terrain, platforms, ropes: [], water, nodes: [],
    zonesBy: 'x',
    zones: zones ?? [{ name, from: 0, color: '#ff9ec0' }],
    townPieces: [['mr_arch', race.start, { kind: 'start' }], ...pieces, ...finishPieces(race.finish)],
    race,
    portals: [{ id: 'start', x: race.start, y: groundAtX(terrain, race.start), hidden: true }],
    lamps,
    dusk,
    npcs: [], spawns: [], deco: [],
  };
}

// Sakura Sprint: a spring festival dash under the cherry blossoms, rolling over little hills. All
// about Run. (Its redraw, 2026-11-13: render/courseart.js 'course:sakura' behind, blossom trees, the
// festival fence with its bunting and the quarter signs with their balloons beside the track.)
function sprintMap() {
  const G = 460;
  const terrain = [[0, G], [380, G], [560, G - 16], [760, G - 6], [960, G - 26], [1180, G - 10], [1400, G - 30], [1620, G - 12], [1840, G - 24], [2060, G - 6], [2200, G], [2760, G]];
  // (The fence's paper lanterns, one on each tall pole (render/courseart.js fence): lamps, so they
  // light the night.)
  const lamps = [];
  for (let p = 300; p <= 2180; p += 46 * 4) lamps.push({ x: p + 4.5, y: groundAtX(terrain, p) - 31, c: '#ffd6a0' });
  return courseMap('mrace_sprint', 'Sakura Sprint', {
    lamps,
    width: 2760, height: 560, sky: 'sakura', ground: 'sakura', skyline: 'course:sakura', look: { aerial: 0.55, clouds: false, groundArt: 'sakura', edges: 'sakura', festival: true, petalRain: true, bar: 'branch' },
    terrain,
    pieces: [['mr_sakura', 120, 0], ['mr_sakura', 590, 1], ['mr_sakura', 1100, 2], ['mr_sakura', 1580, 3], ['mr_sakura', 2010, 4],
      ['mr_fence', 300, { to: 2180 }], ['mr_sign', 740, 1], ['mr_sign', 1240, 2], ['mr_sign', 1740, 3], ['mr_starter', 322], ['mr_squad', 2120]],
    race: course(240, 2240, [{ kind: 'run', to: 2240 }]),
  });
}

// Lily Lake Swim: a dash to the shore, then right across a lily lake to the far bank. All about Swim.
// (Its redraw, 2026-11-13: a summer swimming gala, render/courseart.js 'course:lake': the far shore's
// willows and rowboats behind, a pier to dive from, a lane rope and floating quarter buoys across
// the lake, lilies and lotus that drift aside, parasols on the beaches.)
function swimMap() {
  const G = 500;
  return courseMap('mrace_swim', 'Lily Lake Swim', {
    width: 2800, sky: 'summer', ground: 'lakeshore', skyline: 'course:lake',
    look: { aerial: 0.55, clouds: false, groundArt: 'lake', edges: 'lake', festival: true, waterArt: 'lake', bar: 'lily', kicks: ['#f6e2bc', '#fff4dc', '#e8d0a0'], petals: ['#ffffff', '#c8f2ff', '#ffd0e0'] },
    terrain: [[0, G], [440, G], [452, 522], [470, 546], [500, 570], [550, 585], [610, 590], [1870, 590], [1930, 585], [1980, 570], [2010, 546], [2028, 522], [2040, G], [2800, G]],
    water: [{ x1: 440, x2: 2040, y: G, kind: 'lotus' }],
    pieces: [['mr_parasol', 80, 0], ['mr_starter', 322, 0], ['mr_pier', 384, { to: 500 }], ['mr_buoy', 725, 1], ['mr_buoy', 1230, 2], ['mr_buoy', 1735, 3], ['mr_squad', 2150, 0], ['mr_parasol', 2420, 1]],
    race: course(220, 2240, [{ kind: 'run', to: 440 }, { kind: 'swim', to: 2040, y: G }, { kind: 'run', to: 2240 }]),
  });
}

// Mortar Cliff Climb: up three climbing walls, a short ledge run between each, and along the top
// to the finish. All about Power.
// (Its redraw, 2026-11-13: an autumn mochi-pounding festival up a maple mountain,
// render/courseart.js 'course:maple': maples dropping leaves, a hot spring at the cliff's foot,
// sandstone cliffs with mochi holds and a bell at each top, Mochi pounding mochi on each ledge, a
// giant kagami mochi by the finish.)
function climbMap() {
  return courseMap('mrace_climb', 'Mortar Cliff Climb', {
    width: 2100, height: 680, sky: 'autumn', ground: 'maplecliff', skyline: 'course:maple',
    look: { aerial: 0.55, clouds: false, groundArt: 'maple', edges: 'maple', festival: true, wallArt: 'maple', bar: 'maple', leaves: true, kicks: ['#f88a5c', '#f8b456', '#f8d074', '#e87a52'], petals: ['#f88a5c', '#f8b456', '#ec7062', '#f8d074'] },
    terrain: [[0, 600], [520, 600], [520, 450], [800, 450], [800, 290], [1080, 290], [1080, 130], [2100, 130]],
    pieces: [
      ['mr_maple', 110, 0], ['mr_starter', 322, 0], ['mr_onsen', 400, 0],
      ['mr_wall', 520, { top: 450, bottom: 600 }], ['mr_pound', 556, 0], ['mr_maple', 720, 1],
      ['mr_wall', 800, { top: 290, bottom: 450 }], ['mr_pound', 836, 0], ['mr_maple', 990, 2],
      ['mr_wall', 1080, { top: 130, bottom: 290 }], ['mr_pound', 1116, 0], ['mr_squad', 1225, 0], ['mr_kagami', 1410, 0], ['mr_maple', 1470, 3],
    ],
    race: course(200, 1300, [{ kind: 'run', to: 520 }, { kind: 'climb', x: 520, from: 600, to: 450 }, { kind: 'run', to: 800 }, { kind: 'climb', x: 800, from: 450, to: 290 }, { kind: 'run', to: 1080 }, { kind: 'climb', x: 1080, from: 290, to: 130 }, { kind: 'run', to: 1300 }]),
  });
}

// Cloud Glide: a run-up along a high cliff top, a launch off its edge, and a long glide down over the
// cloud fluff (slow going for anyone who comes down in it early). All about Fly.
// (Its redraw, 2026-11-13: a winter glide off a snowy peak over a sea of clouds,
// render/courseart.js 'course:snow': snowy pines, stone lanterns, a ramp with streamers, an icy
// cliff, snow-mochi snowmen, a cocoa stall and a giant snow mochi at the landing; light snowfall.)
function glideMap() {
  return courseMap('mrace_glide', 'Cloud Glide', {
    amb: 'snow',
    width: 2300, height: 680, sky: 'winter', groundY: 580, ground: 'snowpeak', skyline: 'course:snow',
    look: { aerial: 0.55, clouds: false, groundArt: 'snow', edges: 'snow', festival: true, launchArt: 'snow', bar: 'snow', flakes: true, calm: true, snowfall: true, kicks: ['#ffffff', '#eef4ff', '#dce8fb'], petals: ['#ffffff', '#eef4ff', '#dce8fb', '#ffe8f0'] },
    terrain: [[0, 140], [700, 140], [700, 580], [2300, 580]],
    pieces: [
      ['mr_pine', 96, 0], ['mr_toro', 180, 0], ['mr_starter', 362, 0], ['mr_toro', 430, 0], ['mr_marker', 480, 1], ['mr_pine', 590, 1],
      ['mr_snowcliff', 700, { top: 140, bottom: 580 }], ['mr_clouds', 700, { w: 800 }], ['mr_launch', 698],
      ['mr_pine', 1180, 2], ['mr_cocoa', 1540, 0], ['mr_squad', 1625, 0], ['mr_bigsnow', 1845, 0], ['mr_snowman', 1960, 1], ['mr_pine', 2060, 3], ['mr_snowman', 2150, 0],
    ],
    race: course(240, 1700, [{ kind: 'run', to: 698 }, { kind: 'glide' }, { kind: 'run', to: 1700 }], [[700, 1500]]),
  });
}

// Long Hill Run: a long way over big rolling hills; uphill slows it and tires it, downhill flies,
// and one worn out has to stop to get its breath back. All about Stamina.
// (Its redraw, 2026-11-13: hills of Japanese sweets, render/courseart.js 'course:sweets': sponge
// cake under frosting, dango trees, picnickers on each hilltop cheering yours over, a sweets market
// and a giant dango by the finish; candy sprinkles over the podium.)
function hillsMap() {
  const G = 520;
  return courseMap('mrace_hills', 'Long Hill Run', {
    width: 2200, sky: 'sweets', ground: 'sweetcake', skyline: 'course:sweets',
    look: { aerial: 0.55, clouds: false, groundArt: 'sweets', edges: 'sweets', festival: true, bar: 'dango', calm: true, sprinkles: true, kicks: ['#ff8fb0', '#8fd3ff', '#ffd75e', '#9fe0a0', '#ffffff'], petals: ['#ff8fb0', '#8fd3ff', '#ffd75e', '#9fe0a0', '#c8a8f0', '#ffffff'] },
    terrain: [[0, G], [340, G], [520, 458], [660, 450], [820, 514], [1000, 500], [1180, 436], [1320, 428], [1500, 512], [1640, G], [2200, G]],
    pieces: [
      ['mr_dango', 100, 0], ['mr_dango', 196, 2], ['mr_starter', 322, 0], ['mr_dango', 455, 1], ['mr_sign', 565, 1], ['mr_fans', 610, 0], ['mr_dango', 742, 2],
      ['mr_sign', 890, 2], ['mr_squad', 950, 0], ['mr_dango', 1080, 0], ['mr_sign', 1215, 3], ['mr_fans', 1270, 1], ['mr_dango', 1410, 1],
      ['mr_bigdango', 1690, 0],
    ],
    race: { ...course(240, 1540, [{ kind: 'run', to: 1540 }]), tire: 1.5, drag: 3.2 },
  });
}

// The Grand Mochi Course: the festival pond, the drum tower, a glide off its far side over the clouds, and home
// over a hill. Everything, each about as much as the next.
// (Its redraw, 2026-11-13: a summer festival at dusk, render/courseart.js 'course:matsuri':
// fireworks over a far town, lantern strings, lit stalls, floating lanterns on the pond, the yagura
// drum tower to climb with a drummer on top, a ramp off the far tower, a firework as yours takes
// off, a giant lantern at the finish, sparkler sparks over the podium.)
// (Laid out again 2026-11-30, the player's choice: it had been mostly running, so a Mochi that only ran beat
// one good at everything. The pond is wider now, the tower taller, the cloud field longer, the running
// shorter and tiring (Long Hill Run's tiring): Tengu Studio's race balance has every stat counting about the
// same here, and a Mochi good at everything beating every one-stat Mochi, the race as long as it was.)
// (A bank down into the water and one up out of it, `dir` 1 going in, -1 coming out, `bed` deep.)
const bankOf = (x, G, dir, bed = 80) => [[0, 0], [12, 20], [28, 42], [56, 62], [100, 76], [150, bed]].map(([dx, dy]) => [x + dir * dx, G + Math.min(dy, bed)]);
function grandMap() {
  const G = 520;
  const TOP = 280;
  const T = [[0, G], ...bankOf(540, G, 1), ...bankOf(1280, G, -1).reverse(), [1380, G], [1380, TOP], [1540, TOP], [1540, G], [2040, G], [2120, G - 30], [2200, G - 34], [2270, G - 8], [2300, G], [2920, G]];
  // (The lanterns' light at dusk, for the night's lamps: one in the middle of each lantern string's
  // span, the stalls', a couple on the pond, the tower's, the giant lantern's.)
  const lamps = [];
  for (const [from, to] of [[250, 520], [2040, 2300]]) {
    for (let a = from; a + 120 <= to; a += 120) lamps.push({ x: a + 60, y: (groundAtX(T, a) + groundAtX(T, a + 120)) / 2 - 64, c: '#ffc890' });
  }
  lamps.push({ x: 126, y: 478, c: '#ffd6a0' }, { x: 446, y: 478, c: '#ffd6a0' }, { x: 760, y: 510, c: '#ffd090' }, { x: 1060, y: 510, c: '#ffd090' }, { x: 1350, y: 400, c: '#ffc890' }, { x: 2470, y: 398, c: '#ffb090' });
  return courseMap('mrace_grand', 'Grand Mochi Course', {
    dusk: 0.35, lamps,
    width: 2920, sky: 'matsuri', ground: 'festground', skyline: 'course:matsuri',
    look: { aerial: 0.55, clouds: false, groundArt: 'matsuri', edges: 'matsuri', face: 'moon', festival: true, wallArt: 'matsuri', launchArt: 'matsuri', bar: 'lantern', calm: true, sparks: true, kicks: ['#ffd75e', '#ff8fb0', '#8fd3ff', '#c8e8b0'], petals: ['#ffd75e', '#fff4c0', '#ff9aa8', '#ffffff'] },
    terrain: T,
    water: [{ x1: 540, x2: 1280, y: G, kind: 'dusk', lilies: false, reeds: false }],
    pieces: [
      ['mr_yatai', 100, 1], ['mr_chochin', 250, { to: 520 }], ['mr_starter', 322, 0], ['mr_yatai', 420, 0],
      ['mr_fans', 1325, 0], ['mr_wall', 1380, { top: TOP, bottom: G }], ['mr_taiko', 1460, 0],
      ['mr_yaguraR', 1540, { top: TOP, bottom: G }], ['mr_clouds', 1540, { w: 480 }], ['mr_launch', 1538],
      ['mr_chochin', 2040, { to: 2300 }], ['mr_fans', 2110, 1], ['mr_squad', 2235, 0], ['mr_bigchochin', 2470, 0],
    ],
    race: {
      ...course(240, 2320, [{ kind: 'run', to: 540 }, { kind: 'swim', to: 1280, y: G }, { kind: 'run', to: 1380 }, { kind: 'climb', x: 1380, from: G, to: TOP }, { kind: 'run', to: 1538 }, { kind: 'glide' }, { kind: 'run', to: 2320 }], [[1540, 2020]]),
      tire: 1.3, drag: 3.2,
    },
  });
}

// The Mochi Grand Tour: the longest race of all, five parts in a day, each through its own arch
// with its name on a sign, under its own sky (the backdrop eases from one to the next): Castle
// Town in the pink of the morning, through its gate; The Moat, a long swim (or the boardwalk beside
// it); Castle Walls in the warm afternoon, up two high walls to the keep; Over the Keep, off its
// edge into the sunset, a long glide over the cloud; and The Royal Road at dusk, home under strings
// of lights to the finish. Everything, and Stamina most of all.
// (Laid out again 2026-11-30, the player's choice: it had been mostly running at an easy pace, so a sprinter
// won it, not the Mochi with the stamina for a whole day. Now the walls are higher and the keep's glide
// longer, the moat and the running shorter, and the running tiring (harder than Long Hill Run's): a tireless
// Mochi wins it, then one good at everything (Tengu Studio's race balance), the race as long as it was. The
// whole course sits lower in its map, so the keep stands where it did on the screen.)
const TOUR_PARTS = [
  { from: 0, name: 'Castle Town', icon: 'door', color: '#d8304a' },
  { from: 940, name: 'The Moat', icon: 'drop', color: '#3a9a8e' },
  { from: 2130, name: 'Castle Walls', icon: 'shield', color: '#9a90a8' },
  { from: 2530, name: 'Over the Keep', icon: 'feather', color: '#f07a6a' },
  { from: 3880, name: 'The Royal Road', icon: 'crown', color: '#e0b040' },
];
const TOUR_SKIES = [
  { sky: ['#ffd0e2', '#ffe6e0', '#fff8f0'], far: '#d4ecc8', mid: '#e2f2d4', midTrim: '#bfe0ac' },
  { sky: ['#bcdcff', '#dcefff', '#f4fbff'], far: '#c8e8d4', mid: '#daf2e0', midTrim: '#b4dcc0' },
  { sky: ['#ffd2b0', '#ffe4c8', '#fff4e4'], far: '#e4dcb8', mid: '#eee8cc', midTrim: '#d4c8a0' },
  { sky: ['#ff9a90', '#ffbca0', '#ffe2c4'], far: '#f0c4b4', mid: '#f6d6c4', midTrim: '#e4b4a0' },
  { sky: ['#3e3480', '#8a62b0', '#ffaea0'], far: '#8e7cbc', mid: '#a894c8', midTrim: '#8470b4', stars: true, face: 'moon', glow: 1 },
];
function tourMap() {
  const G = 1020;
  const TOP1 = 740;
  const TOP2 = 460;
  const V = 1020;
  const poles = [3970, 4200, 4430, 4660, 4890];
  return courseMap('mrace_tour', 'Mochi Grand Tour', {
    width: 5640, height: 1220, sky: 'meadow', ground: 'kingroad', skyline: 'course:kingdom',
    look: { aerial: 0.55, clouds: false, groundArt: 'kingdom', edges: 'kingdom', festival: true, wallArt: 'kingdom', launchArt: 'kingdom', bar: 'scroll', calm: true, confetti: true, kicks: ['#d8304a', '#ffd75e', '#ffffff', '#3a6ad8'], petals: ['#d8304a', '#ffd75e', '#ff8a9a', '#ffffff', '#ffe8a8'] },
    // (Its ground changes with it: the town's cobbled road, the moat's sandy bank and bed, the
    // castle's cut stone up top, the evening meadow home; each change hidden under water, at a wall
    // or at a cliff.)
    grounds: [{ from: 0, ...GROUNDS.kingroad }, { from: 1130, ...GROUNDS.lakeshore }, { from: 2240, ...GROUNDS.kingstone }, { from: 2680, ...GROUNDS.kingdusk }],
    zones: TOUR_PARTS.map((p, i) => ({ name: p.name, from: p.from, color: p.color, look: TOUR_SKIES[i] })),
    terrain: [
      // Castle Town: little rises, up to its gate and on to the moat.
      [0, G], [400, G], [560, G - 14], [740, G - 6], [880, G - 16], [980, G - 6], [1040, G],
      // The Moat: down the bank, its bed, up the far bank.
      ...bankOf(1040, G, 1).slice(1), ...bankOf(2040, G, -1).reverse(),
      // Castle Walls: a stretch of shore, two high walls up to the keep.
      [2240, G], [2240, TOP1], [2440, TOP1], [2440, TOP2], [2680, TOP2],
      // Over the Keep: off its edge, down to the meadow under the clouds.
      [2680, V], [3740, V],
      // The Royal Road: rolling home, level at the finish.
      [3940, V - 26], [4140, V - 20], [4340, V - 4], [4540, V - 14], [4720, V - 30], [4860, V - 22], [4960, V - 20], [5640, V - 20],
    ],
    water: [{ x1: 1040, x2: 2040, y: G, kind: 'moat', lilies: false, reeds: false }],
    // (The fork at The Moat: swim across, or take the boardwalk on its stilts beside it.)
    platforms: [{ x: 1040, y: G - 4, w: 1000, style: 'planks', dock: true, walkOn: true }],
    pieces: [
      ['mr_starter', 322, 0], ['mr_kbanner', 430, 0], ['mr_kgate', 580, 0], ['mr_kbanner', 740, 1], ['mr_ksubjects', 830, 0],
      ['mr_checkpoint', 950, { part: 2 }], ['mr_balloon', 1540, { y: G - 110, color: 1 }],
      ['mr_checkpoint', 2130, { part: 3 }], ['mr_wall', 2240, { top: TOP1, bottom: G }], ['mr_ksubjects', 2335, 2], ['mr_wall', 2440, { top: TOP2, bottom: TOP1 }],
      ['mr_checkpoint', 2545, { part: 4 }],
      ['mr_kcliff', 2680, { top: TOP2, bottom: V }], ['mr_clouds', 2680, { w: 1060 }], ['mr_launch', 2678], ['mr_balloon', 3300, { y: V - 110, color: 1 }],
      ['mr_checkpoint', 3880, { part: 5 }], ['mr_ksubjects', 4085, 3], ['mr_ksubjects', 4315, 7], ['mr_ksubjects', 4545, 4], ['mr_squad', 4775, 0],
      ['mr_hayate', 5190, 0],
      ...poles.map((x, i) => ['mr_kpole', x, i % 4]),
      ...poles.slice(0, -1).map((x, i) => ['mr_kstring', x, { to: poles[i + 1] }]),
    ],
    race: {
      ...course(240, 5040, [{ kind: 'run', to: 1040 }, { kind: 'swim', to: 2040, y: G, alt: { kind: 'run', to: 2040, y: G - 4, slow: 0.82, name: 'the boardwalk' }, name: 'the river' }, { kind: 'run', to: 2240 }, { kind: 'climb', x: 2240, from: G, to: TOP1 },
        { kind: 'run', to: 2440 }, { kind: 'climb', x: 2440, from: TOP1, to: TOP2 }, { kind: 'run', to: 2678 }, { kind: 'glide' }, { kind: 'run', to: 5040 }], [[2680, 3740]]),
      parts: TOUR_PARTS, tire: 1.4, drag: 3.4, maxTime: 420,
    },
  });
}

// Tanabata Hurdles (2026-11-15, the first look at a Hurdles course): the star festival on a summer
// night - the Milky Way overhead with the two lovers' stars either side of it, decorated bamboo
// hung with wishes along the track, lantern strings - and eight bamboo hurdles across a flat track,
// low ones first, the tallest last, a pair close together in the middle. All about Fly (how high it
// jumps) and Run (how fast it comes at them).
function hurdleMap() {
  const G = 520;
  const terrain = [[0, G], [2700, G]];
  // (Spaced so even the best jumper, the furthest through the air, gets a few strides between each:
  // a pair 60 apart had them landing straight into the next. Their heights climb through every Fly
  // range's jump (world/mochi-race.js JUMP_H, 12 to 34), so each rank meets bars that test it: a
  // hatchling's jump tops out by the third, a beginner's by the fourth or fifth, a challenger's by the
  // sixth, and only a master's clears the last; 2026-11-30, when every bar was 22 or under, Fly hardly
  // counted here - the race balance in Tengu Studio's Mochi lab measures it.)
  const bars = [[560, 11], [770, 13], [980, 16], [1190, 18], [1350, 21], [1560, 24], [1770, 27], [1980, 30]];
  const legs = [];
  for (const [x, h] of bars) legs.push({ kind: 'run', to: x }, { kind: 'hurdle', x, h });
  legs.push({ kind: 'run', to: 2200 });
  // (The lantern strings' light at night: one in the middle of each span.)
  const lamps = [];
  for (const [from, to] of [[620, 1100], [1400, 1880]]) {
    for (let a = from; a + 120 <= to; a += 120) lamps.push({ x: a + 60, y: G - 64, c: '#ffc890' });
  }
  return courseMap('mrace_hurdles', 'Tanabata Hurdles', {
    dusk: 0.45, lamps, amb: 'tanabata',
    width: 2700, sky: 'tanabata', ground: 'festground', skyline: 'course:tanabata',
    // (No sun or moon in it: a moonless night, the Milky Way at its brightest.)
    look: { aerial: 0.55, clouds: false, face: null, groundArt: 'tanabata', edges: 'tanabata', cast: 'leap', festival: true, bar: 'lantern', calm: true, kicks: ['#ffe680', '#c8d8ff', '#ff8fb0', '#9fe0a0'], petals: ['#ffe680', '#ffffff', '#c8d8ff', '#ffb8cc'] },
    terrain,
    pieces: [
      ['mr_sasa', 110, 0], ['mr_starter', 322, 0], ['mr_sasa', 470, 1], ['mr_chochin', 620, { to: 1100 }], ['mr_sasa', 1270, 2],
      ['mr_chochin', 1400, { to: 1880 }], ['mr_squad', 2070, 0], ['mr_sasa', 2250, 3],
    ],
    race: course(240, 2200, legs),
  });
}

// Mochitsuki Mountain (2026-11-15, the first look at a Power course): a snowy New Year mountain
// festival - pines and stone lanterns, kagami mochi set out, the cheering squad - with a huge
// boulder in each lane to smash right through, a long climb up the slope after it, and at the top
// the New Year's mochi pounding - a mortar of mochi in each lane to pound smooth with a big mallet
// before the dash to the line - with the great mortar beyond it. All about Power.
function powerMap() {
  const G = 560;
  const terrain = [[0, G], [900, G], [1020, G - 14], [1200, G - 44], [1380, G - 64], [1500, G - 72], [2720, G - 72]];
  return courseMap('mrace_power', 'Mochitsuki Mountain', {
    amb: 'mountain',
    width: 2720, height: 680, sky: 'winter', groundY: G, ground: 'snowpeak', skyline: 'course:snow',
    look: { aerial: 0.55, clouds: false, groundArt: 'snow', cast: 'pound', edges: 'snow', festival: true, bar: 'snow', flakes: true, calm: true, snowfall: true, kicks: ['#ffffff', '#eef4ff', '#dce8fb'], petals: ['#ffffff', '#eef4ff', '#dce8fb', '#ffe8f0'] },
    terrain,
    pieces: [
      // (The bell towers, each lane's own, are the race's: render/race.js.)
      ['mr_pine', 96, 0], ['mr_toro', 176, 0], ['mr_starter', 322, 0], ['mr_pine', 676, 1],
      // (The boulders themselves are drawn by the race, one in each lane: render/race.js.)
      ['mr_toro', 924, 0], ['mr_pine', 1010, 2], ['mr_kagami', 1170, 0], ['mr_squad', 1300, 0],
      // (The mortars for the pounding, one in each lane, are the race's own too: render/race.js.)
      // (The kagami-mochi stands and tubs, each lane's own, are the race's: render/race.js.)
      // (The rice carts too, each lane's own, waiting on the upper slope: render/race.js.)
      ['mr_snowman', 2180, 1], ['mr_kagami', 2325, 0], ['mg_moonmortar', 2415], ['mr_pine', 2595, 0],
    ],
    // (Up the slope between them, a snowball to roll, 2026-11-16: world/mochi-race.js 'roll'.)
    // (On the flat top, a kagami-mochi to stack before the pounding, 2026-11-16: 'stack'.)
    // (Before all of it, on the flat by the start, a temple bell to ring in the New Year: 'bell'.)
    // (And after the snowball, the rice for the mochi to haul up to the top in a cart: 'cart'.)
    race: course(240, 2245, [{ kind: 'run', to: 610 }, { kind: 'bell', x: 640, need: 4 }, { kind: 'run', to: 830 }, { kind: 'smash', x: 860, hp: 120 }, { kind: 'run', to: 1080 }, { kind: 'roll', x: 1080, to: 1320 }, { kind: 'run', to: 1420 }, { kind: 'cart', x: 1420, to: 1625 }, { kind: 'run', to: 1837 }, { kind: 'stack', x: 1855 }, { kind: 'run', to: 2105 }, { kind: 'pound', x: 2105, need: 6 }, { kind: 'run', to: 2245 }]),
  });
}

MAPS.mochi_stadium = stadiumMap();
for (const map of [sprintMap(), swimMap(), climbMap(), glideMap(), hillsMap(), powerMap(), hurdleMap(), grandMap(), tourMap()]) MAPS[map.id] = map;
