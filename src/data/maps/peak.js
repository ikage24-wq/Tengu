import { SPOT } from '../gathering.js';

// Frozen Peak (remade from scratch 2026-12-16; docs/remakes/frozen-peak.md): painted (render/frozenpeak/, `painted:
// 'frozenpeak'`), tall, zones by height. The Yuki-onna never wanted their summer holiday to end, so they stopped it: the
// whole mountain is clear ice with one summer's day held in it, climbed from its morning to its night. At the foot the
// sea, its great wave stopped mid-break (you walk through its barrel and up its foam); in the middle Lady Fubuki's shut
// summer room, the only place the day still runs; over its sunroof the long evening, a campfire, a hammock, the sunset
// kept in a slab; on top the fireworks, stopped mid-bang, over the pool that holds the Tail Star. The snowfolk they built
// for company are stopped mid-holiday too. Whatever you stand by thaws a little and carries on; jump on the sunroof's
// hatch and the warm air throws you two floors up and the whole day runs on for twenty seconds. A washing line of stiff
// towels is the quick way down. West: Serpent Springs; off the summit, a cloud step up to the Sky Garden.

// The sea stopped mid-swell, out past the great wave: a low swell every 280 px, 12 high.
const SWELL = [0, 3, 9, 12, 12, 9, 3];
const swell = (x0, n) => Array.from({ length: n * 7 + 1 }, (_, i) => [x0 + i * 40, 2000 - SWELL[i % 7]]);

export default {
  id: 'peak', name: 'Frozen Peak', theme: 'snow', town: 'grove', world: { x: 312, y: 18 }, perSpawn: 3,
  width: 3000, height: 2100, groundY: 2000,
  // (what's underfoot, audio/listen.js groundOf: the sea's ice rings like crystal, sand at the beach, the wave's foam and
  // the ledges are snow, the summer room's floor is its grass, the hammock's cloth, the cloud step is cloud)
  underfoot: { floor: [[0, 440, 'sand'], 'crystal'], room: [[900, 2100, 'grass'], 'snow'], foam: 'snow', ledge: 'snow', block: 'crystal', cube: 'crystal', roof: 'crystal', spray: 'crystal', summit: 'snow', cloud: 'cloud', hammock: 'wood' },
  look: { painted: 'frozenpeak', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#8fd8e8', '#c6f0ea', '#fff6dc'], far: '#a8dce0', mid: '#bfe6e6', midTrim: '#8cc4d0', propKeep: 0.8 },
  // (listed bottom first, each from its height up: the day goes on as you climb)
  zones: [
    { name: 'The Morning Swim', from: Infinity, color: '#5cc0d0' },
    { name: 'Summer, Kept Inside', from: 1700, color: '#f2a85a', look: { sky: ['#7cc4ec', '#b4e4f2', '#fdeccb'] } },
    { name: 'The Long Evening', from: 1250, color: '#f08a78', look: { sky: ['#8a8fd8', '#e0a8cc', '#ffcba0'] } },
    { name: 'Fireworks Night', from: 680, color: '#8f8af0', look: { sky: ['#3c4496', '#6a68b8', '#b892cc'] } },
  ],
  // The frozen sea: a strip of beach in the west, the swell stopped out past the wave, and at the east end the hole the
  // snow women fish through, sunk a step (`painted`: the Peak paints its own ice).
  terrain: [[0, 2000], ...swell(1240, 4), [2716, 2000], [2716, 2024], [2884, 2024], [2884, 2000], [3000, 2000]],
  water: [{ x1: 2716, x2: 2884, y: 2024, kind: 'ice', painted: true }],
  platforms: [
    // the great wave: up its foam to its crest, and off it to the west door's ledge
    { x: 540, y: 1926, w: 150, bare: true, art: 'foam', noSpawn: true },
    { x: 650, y: 1852, w: 170, bare: true, art: 'foam', noSpawn: true },
    { x: 800, y: 1776, w: 300, bare: true, art: 'foam', crest: true },
    { x: 620, y: 1706, w: 140, bare: true, art: 'ledge', noSpawn: true },
    // the morning's two great blocks of ice (what's stopped in each: `holds`), and the cubes up to them
    { x: 1200, y: 1924, w: 90, bare: true, art: 'cube', holds: 'lolly', noSpawn: true },
    { x: 1300, y: 1846, w: 340, bare: true, art: 'block', holds: 'swan' },
    { x: 1650, y: 1924, w: 100, bare: true, art: 'cube', holds: 'ball', noSpawn: true },
    { x: 1760, y: 1846, w: 340, bare: true, art: 'block', holds: 'splash' },
    { x: 2130, y: 1924, w: 110, bare: true, art: 'cube', holds: 'flipflops', noSpawn: true },
    { x: 2120, y: 1772, w: 140, bare: true, art: 'ledge', noSpawn: true },
    { x: 2270, y: 1706, w: 130, bare: true, art: 'ledge', noSpawn: true },
    // the summer room's floor, one line with the door ledges either side of it (`basin`: the warm pond's stretch)
    { x: 560, y: 1640, w: 1840, bare: true, art: 'room', basin: [1270, 1530] },
    // up the poured lemonade, cube by cube; up the garden hose to its tap
    { x: 700, y: 1566, w: 130, bare: true, art: 'cube', holds: 'lemon', noSpawn: true },
    { x: 560, y: 1494, w: 130, bare: true, art: 'cube', holds: 'lemon', noSpawn: true },
    { x: 690, y: 1424, w: 140, bare: true, art: 'cube', holds: 'mint', noSpawn: true },
    { x: 2170, y: 1430, w: 160, bare: true, art: 'ledge', noSpawn: true },
    // the sunroof (`solid`: nobody drops through it into the shut room; the ways down are off its ends)
    { x: 860, y: 1360, w: 1280, bare: true, solid: true, art: 'roof' },
    { x: 740, y: 1288, w: 110, bare: true, art: 'ledge', noSpawn: true },
    { x: 600, y: 1204, w: 130, bare: true, art: 'ledge', noSpawn: true },
    // the afternoon: two lawns of ice, the sprinkler's arc stopped between them
    { x: 640, y: 1120, w: 600, bare: true, art: 'ledge' },
    { x: 1240, y: 1120, w: 260, bare: true, art: 'spray', noSpawn: true, pts: [[1240, 1120], [1253, 1119.2], [1266, 1116.8], [1279, 1113], [1292, 1108.3], [1305, 1103], [1318, 1097.7], [1331, 1093], [1344, 1089.2], [1357, 1086.8], [1370, 1086], [1383, 1086.8], [1396, 1089.2], [1409, 1093], [1422, 1097.7], [1435, 1103], [1448, 1108.3], [1461, 1113], [1474, 1116.8], [1487, 1119.2], [1500, 1120]] },
    { x: 1500, y: 1120, w: 640, bare: true, art: 'ledge' },
    { x: 1540, y: 1040, w: 130, bare: true, art: 'ledge', noSpawn: true },
    { x: 1490, y: 960, w: 120, bare: true, art: 'ledge', noSpawn: true },
    // the evening: the campfire, the hammock stopped mid-swing, the sunset
    { x: 860, y: 880, w: 470, bare: true, art: 'ledge' },
    { x: 1330, y: 880, w: 310, bare: true, art: 'hammock', noSpawn: true, pts: [[1330, 880], [1345.5, 884.8], [1361, 889], [1376.5, 892.8], [1392, 896], [1407.5, 898.8], [1423, 901], [1438.5, 902.8], [1454, 904], [1469.5, 904.8], [1485, 905], [1500.5, 904.8], [1516, 904], [1531.5, 902.8], [1547, 901], [1562.5, 898.8], [1578, 896], [1593.5, 892.8], [1609, 889], [1624.5, 884.8], [1640, 880]] },
    { x: 1640, y: 880, w: 490, bare: true, art: 'ledge' },
    { x: 1900, y: 806, w: 130, bare: true, art: 'ledge', noSpawn: true },
    { x: 1820, y: 724, w: 120, bare: true, art: 'ledge', noSpawn: true },
    // the night: where the rockets go up from, and the summit under them (`pool`: the mirror the Tail Star is in)
    { x: 1180, y: 640, w: 620, bare: true, art: 'ledge' },
    { x: 1200, y: 420, w: 560, bare: true, art: 'summit', pool: [1400, 1560] },
    { x: 1790, y: 340, w: 220, bare: true, art: 'cloud', noSpawn: true },
  ],
  // What you climb, each a thing of the day gone stiff: the garden hose, the kite's string, the evening's strings of
  // lights, and the trails two rockets left.
  ropes: [
    { x: 2230, top: 1430, bottom: 1640, art: 'hose' },
    { x: 2060, top: 1120, bottom: 1360, art: 'kite' },
    { x: 900, top: 880, bottom: 1120, art: 'lights' },
    { x: 1250, top: 640, bottom: 880, art: 'lights' },
    { x: 1330, top: 420, bottom: 640, art: 'trail' },
    { x: 1640, top: 420, bottom: 640, art: 'trail' },
  ],
  // The sunroof's hatch (render/frozenpeak/day.js): the summer room's warm air throws you up through the afternoon onto
  // the campfire's ledge, and the day runs on for a while.
  springs: [{ x: 1180, y: 1360, up: 506, w: 46, kind: 'painted', art: 'hatch' }],
  // The washing line, its towels frozen stiff, from the evening down to the sea.
  ziplines: [{ x1: 2105, y1: 833, x2: 2620, y2: 1953, hang: 47 }],
  // What else stands where (each a thing the studio's Layout tool picks and drags).
  scenery: [
    { kind: 'mountain', x0: 150, x1: 2700 },
    { kind: 'room', x0: 900, x1: 2100, top: 1400 },
    { kind: 'door', side: -1, x: 900 },
    { kind: 'door', side: 1, x: 2100 },
    { kind: 'chair', x: 1010, y: 1640 },
    { kind: 'parasol', x: 1590, y: 1640 },
    // (Lady Fubuki's own, long enough for her to lie out on: `queen`)
    { kind: 'chair', x: 1700, y: 1640, queen: true },
    { kind: 'flowers', x: 1816, y: 1640 },
    { kind: 'stall', x: 1960, y: 1640 },
    { kind: 'sun', x: 1400 },
    { kind: 'wave', x0: 470, x1: 1180 },
    { kind: 'castle', x: 340 },
    { kind: 'lifeguard', x: 2500 },
    { kind: 'glass', x: 622, y: 1640 },
    { kind: 'jug', x: 918, y: 1360 },
    { kind: 'cart', x: 1720, y: 1360 },
    { kind: 'kiteflyer', x: 1990, y: 1360 },
    { kind: 'badminton', x: 1073, y: 1120 },
    { kind: 'paddling', x: 1694, y: 1120 },
    { kind: 'campfire', x: 1080, y: 880 },
    { kind: 'sunset', x: 1730, y: 880 },
    { kind: 'rockets', x: 1490, y: 640 },
    // (the little fox with two tails, sat by her own star once `yuzu_loved` is done: index.js)
    { kind: 'fox', x: 1590, y: 420 },
    { kind: 'sign', say: 'summer', x: 196 },
    { kind: 'sign', say: 'swan', x: 1390, y: 1846 },
    { kind: 'sign', say: 'splash', x: 2030, y: 1846 },
    { kind: 'sign', say: 'hatch', x: 1098, y: 1360 },
    { kind: 'sign', say: 'match', x: 1199, y: 1120 },
    { kind: 'sign', say: 'fire', x: 1201, y: 880 },
    { kind: 'sign', say: 'sunset', x: 1850, y: 880 },
    { kind: 'sign', say: 'bang', x: 1402, y: 640 },
    { kind: 'sign', say: 'star', x: 1290, y: 420 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): the morning is the Yeti Cubs' and the
  // Snow Girls', the summer room's roof the snow women's and the girls', the evening the snow women's and the Ermines',
  // the night the snow women's. None in the summer room while it's shut (`shut` below): its residents are its own.
  spawnRule: {
    monsters: 26,
    ground: 9,
    quiet: [[900, 1640, 70], [2100, 1640, 70], [1500, 1640, 640], [1180, 1360, 90]],
    zones: [
      { name: 'The Morning Swim', mobs: ['yeticub', 'snowgirl'] },
      { name: 'Summer, Kept Inside', from: 1700, mobs: ['snowgirl', 'yukionna'] },
      { name: 'The Long Evening', from: 1250, mobs: ['yukionna', 'ermine'] },
      { name: 'Fireworks Night', from: 680, mobs: ['yukionna'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/frozenpeak/layout.js sourcesOf): rock the sea froze round at the foot, rock the ice lets
  // through on the afternoon's, the evening's and the night's ledges (a gem-bearing one out at night), and the hardy snow
  // peach in fruit by the summer room's east door, out of the shut room (the peach is in recipes).
  nodes: [
    { ...SPOT.ore(4), x: 2370, y: 2000 }, { ...SPOT.ore(4), x: 750, y: 1120 }, { ...SPOT.ore(4, { gem: 0.2 }), x: 1880, y: 1120 },
    { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 1975, y: 880 }, { ...SPOT.ore(4), x: 1740, y: 640 }, { ...SPOT.fruit(4, 'snow_peach'), x: 2325, y: 1640 },
  ],
  // The summer room, shut until the quest that lets you in (2026-12-11, the player: "the summer area is an exclusive
  // its closed for now, until i add a quest to enter it, should be few monsters inside and fubiki laying on a beach
  // chair with tinted glasses on"): nothing walks, dashes or blinks through its doors and no path goes in
  // (world/physics.js keepOut, world/nav.js); its doors are drawn shut. Its residents are the room's own life, seen
  // through its open front and never reached (render/frozenpeak/residents.js): a few snow women strolling between
  // x1 and x2 or idling, Lady Fubuki out on her lounger in her sunglasses (`lounge`: her hip's height over the floor).
  // Opening it later: drop this, put her field spawn back (git history) and the peach can go home.
  shut: [{
    x0: 900, x1: 2100, y: 1640, h: 240,
    residents: [
      { mob: 'snowgirl', x: 1000, x1: 960, x2: 1220 },
      { mob: 'yukionna', x: 1250 },
      { mob: 'fubuki', x: 1700, dir: -1, lounge: 22 },
      { mob: 'snowgirl', x: 1900, x1: 1800, x2: 2040 },
    ],
  }],
  portals: [
    { id: 'west', x: 60, y: 2000, to: 'springs', toPortal: 'east', label: 'Serpent Springs', way: true, signed: true, wipe: ['#7cc6d6', '#fff0e2'], art: { kind: 'springs', light: '#fff0e2' } },
    { id: 'east', x: 1900, y: 340, to: 'sky', toPortal: 'peak', label: 'Sky Garden', way: true, signed: true, wipe: ['#bfe6ff', '#ffffff'], art: { kind: 'sky', light: '#f4fbff' } },
  ],
  npcs: [],
  // The paper lanterns hung from the summer room's ceiling; outside, ice lollies stood in the snow with a light in them.
  lamps: [
    { x: 1040, y: 1440, c: '#ffd0a0', art: 'paper' }, { x: 1250, y: 1430, c: '#ffd0a0', art: 'paper' },
    { x: 1560, y: 1430, c: '#ffd0a0', art: 'paper' }, { x: 1800, y: 1440, c: '#ffd0a0', art: 'paper' },
    { x: 262, y: 1966, c: '#ffb4c4', art: 'lolly' }, { x: 1192, y: 1966, c: '#ffe08a', art: 'lolly' }, { x: 2430, y: 1966, c: '#a8f0d0', art: 'lolly' }, { x: 2950, y: 1966, c: '#ffb4c4', art: 'lolly' },
    { x: 850, y: 1606, c: '#ffe08a', art: 'lolly' }, { x: 2160, y: 1606, c: '#ffb4c4', art: 'lolly' },
    { x: 1330, y: 1326, c: '#a8f0d0', art: 'lolly' }, { x: 1560, y: 1326, c: '#ffb4c4', art: 'lolly' },
    { x: 830, y: 1086, c: '#ffe08a', art: 'lolly' }, { x: 1760, y: 1086, c: '#ffb4c4', art: 'lolly' },
    { x: 960, y: 846, c: '#ffb4c4', art: 'lolly' }, { x: 2050, y: 846, c: '#ffe08a', art: 'lolly' },
    { x: 1210, y: 606, c: '#a8f0d0', art: 'lolly' }, { x: 1240, y: 386, c: '#ffe08a', art: 'lolly' }, { x: 1720, y: 386, c: '#ffb4c4', art: 'lolly' },
  ],
  spirit: { x: 1500, y: 1000 },
  habitats: { yukionna: { play: true, naps: true, home: { x: 1400, y: 1640 } }, snowgirl: { play: true }, yeticub: { naps: true }, ermine: {} },
};
