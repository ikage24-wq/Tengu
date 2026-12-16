import { SPOT } from '../gathering.js';

// Starfall Heights (remade from scratch 2026-12-16; docs/remakes/starfall-heights.md): the moon's in for repairs, and every
// old one they ever used is still hanging in the rack. Painted (render/starfall/, `painted: 'starfall'`), zones by height.
// The real moon (the player's pick, 2026-12-11: in for repairs, its phases painted on by hand) is held in a great brass
// globe stand over a field of moondust, half of it wet dark paint. You run round it on the stand's own ring, where Twinkle
// stands in its open hatch as the temporary bulb, and over the top of it on the stand's arc. West of it is the rack: last
// month's moons hung up on chains, halves and crescents and fat ones, and you climb them. East of it the falling stars are
// sorted, in cabinets and drawers, with a net out for the ones that miss.
// Under it, the pedal that turns it (TURNS MOON). Hop up on it and it throws you up to the ring, and the whole moon rolls
// round through every phase: at full the night lights up from end to end, till it rolls back to where it was stuck.
// From the top deck you can step off and fall the whole height of the map into the net.
// Doors: Sky Garden (the floor's west end), Cloudcatch Pier (its east), the Moon Terrace (the top deck, barred till its
// quest).
const ledge = (art, x0, x1, y, o = {}) => ({ x: x0, y, w: x1 - x0, bare: true, art, noRope: true, ...o });
// the old moons: a half is flat side up; a boat is a crescent on its back, its flat middle `dip` px under its tips; a dome
// is a fat one, its flat top `rise` px over its ends; a sliver is a step
const half = (x0, x1, y, o) => ledge('half', x0, x1, y, o);
const sliver = (x0, x1, y) => ledge('sliver', x0, x1, y, { noSpawn: true });
const bent = (art, x0, x1, y, by, run) => {
  const ease = (u) => Math.round(by * u * u * (3 - 2 * u));
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push([x0 + (run * i) / 6, y + ease(i / 6)]);
  for (let i = 6; i >= 0; i--) pts.push([x1 - (run * i) / 6, y + ease(i / 6)]);
  return [ledge(art, x0, x1, Math.min(y, y + by), { pts }), { x: x0 + run, y: y + by, w: x1 - x0 - 2 * run, bare: true, art: 'bed', walk: false }];
};
const boat = (x0, x1, y, dip = 24, run = 72) => bent('boat', x0, x1, y, dip, run);
const dome = (x0, x1, y, rise = 26, run = 78) => bent('dome', x0, x1, y, -rise, run);
const shelf = (x0, x1, y, o) => ledge('shelf', x0, x1, y, o);
const drawer = (x0, x1, y) => ledge('drawer', x0, x1, y, { noSpawn: true });

export default {
  id: 'starfall', name: 'Starfall Heights', theme: 'sky', music: 'starfall', town: 'grove', world: { x: 390, y: 34 }, perSpawn: 3,
  width: 3000, height: 2060, groundY: 1960,
  // (what's underfoot, by ledge (audio/listen.js groundOf): moondust on the floor, moon rock on the old moons and the rim of
  // the stand's arc, wood on the sorting office's shelves and the decks)
  underfoot: { floor: 'sand', half: 'stone', boat: 'stone', dome: 'stone', sliver: 'stone', ring: 'wood', arc: 'stone', shelf: 'wood', drawer: 'wood', cabinet: 'wood', pedal: 'wood', deck: 'wood', board: 'wood', cradle: 'wood', net: 'wood' },
  look: { painted: 'starfall', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, light: 'starfall', sky: ['#2b2c6b', '#5b4f9c', '#e2a7b4'], far: '#6a62ac', mid: '#8a80c4', midTrim: '#a89cd8', grass: '#d8d2f0', grassHi: '#f4efff', dirt: '#a79cd0', dirtHi: '#c0b6e2', dirtDark: '#8378b4', trunk: '#8a6a7c', rope: '#e0b070' },
  // (listed bottom first, each from its height up; the sky deepens toward the crown)
  zones: [
    { name: 'The Landing Field', from: Infinity, color: '#c8b8ff' },
    { name: 'The Old Moons', from: 1900, color: '#f2dca0' },
    { name: "The Moon's Face", from: 1110, color: '#fff2c0' },
    { name: 'The Crown', from: 620, color: '#9a8ad8', look: { sky: ['#1f1f55', '#463f8c', '#b98cc0'] } },
  ],
  // The moondust: the crater Twinkle left in the west, a low drift under the moon's east side, and in the quiet east the
  // dust parts on a pool of night sky to fish.
  terrain: [[0, 1960], [250, 1960], [272, 1958], [293, 1954], [314, 1950], [336, 1948], [340, 1948], [356, 1951], [372, 1957], [388, 1966], [404, 1975], [420, 1981], [436, 1984], [556, 1984], [572, 1981], [588, 1975], [604, 1966], [620, 1957], [636, 1951], [652, 1948], [656, 1948], [678, 1950], [699, 1954], [720, 1958], [742, 1960], [1810, 1960], [1832, 1958], [1854, 1953], [1876, 1947], [1898, 1942], [1920, 1940], [2000, 1940], [2020, 1942], [2040, 1947], [2060, 1953], [2080, 1958], [2100, 1960], [2510, 1960], [2517, 1964], [2524, 1973], [2532, 1985], [2539, 1994], [2546, 1998], [2664, 1998], [2671, 1994], [2678, 1985], [2686, 1973], [2693, 1964], [2700, 1960], [3000, 1960]],
  water: [{ x1: 2510, x2: 2700, y: 1976, kind: 'cloud', noWade: true, painted: true }],
  platforms: [
    // the rack of old moons, up the west side of the moon
    half(640, 930, 1878), ...boat(300, 604, 1800), sliver(170, 262, 1742), ...dome(296, 700, 1672, 32),
    sliver(738, 826, 1592), sliver(864, 952, 1520), half(400, 828, 1440), sliver(288, 364, 1366), half(60, 252, 1290),
    ...boat(290, 602, 1214), sliver(638, 716, 1138),
    // the stand's ring, round the moon's middle: the west end to the east end of it
    ledge('ring', 752, 2248, 1060),
    // on up past its west side
    sliver(638, 716, 980), half(300, 602, 902), sliver(186, 264, 826), ...dome(300, 640, 754, 30), sliver(676, 758, 676),
    ...boat(794, 1012, 598, 20, 60), sliver(1050, 1136, 540),
    // and the arc over its top, the crown of the map
    ledge('arc', 1175, 1825, 390, { noSpawn: true, pts: [[1175, 486], [1210, 464], [1250, 443], [1295, 424], [1340, 409], [1390, 397], [1430, 390], [1570, 390], [1610, 397], [1660, 409], [1705, 424], [1750, 443], [1790, 464], [1825, 486]] }),
    // the sorting office, up the east side: a cabinet on the dust, shelves and pulled-out drawers
    ledge('cabinet', 2128, 2398, 1878), shelf(2436, 2700, 1798), drawer(2328, 2402, 1718), shelf(1990, 2292, 1638), drawer(2328, 2408, 1556),
    shelf(2446, 2700, 1476), drawer(2326, 2408, 1396), shelf(2040, 2290, 1316), drawer(2326, 2404, 1236), shelf(2442, 2700, 1156), drawer(2288, 2404, 1104),
    drawer(2286, 2368, 980), shelf(2406, 2690, 902), drawer(2726, 2806, 822), shelf(2406, 2690, 742), drawer(2296, 2370, 664), shelf(1998, 2290, 584), drawer(1866, 1960, 530),
    drawer(2298, 2378, 506), drawer(2416, 2494, 426), ledge('deck', 2532, 2850, 346, { noSpawn: true }),
    // the net out for the stars that miss, at the bottom of the long drop off the deck's end
    ledge('net', 2738, 2988, 1716, { noSpawn: true }),
    // the board out over the pool of night sky
    ledge('board', 2624, 2700, 1960, { walkOn: true, noSpawn: true }),
    // the pedal's tread, a hop up off the dust (so walking by never sets it off)
    ledge('pedal', 1220, 1280, 1930, { noSpawn: true }),
    // the painter's cradle, up and down the moon's wet side from the ring to the arc
    ledge('cradle', 1690, 1800, 1030, { noSpawn: true, lift: { dy: -528, period: 18 } }),
  ],
  // The climbs: the chains the old moons hang by.
  ropes: [
    { x: 560, top: 1440, bottom: 1640, art: 'chain' }, { x: 470, top: 902, bottom: 1238, art: 'chain' },
  ],
  // The pedal that turns the moon (render/starfall/turn.js), up onto the ring; and the net.
  springs: [
    { x: 1250, y: 1930, up: 955, w: 60, kind: 'painted', art: 'pedal' },
    { x: 2863, y: 1716, up: 296, w: 228, sag: 8, kind: 'painted', art: 'net' },
  ],
  // The painted scenery (render/starfall/), each a thing the studio's Layout tool picks and drags. The moon: its middle and
  // how big it is.
  scenery: [
    { kind: 'moon', x: 1500, y: 990, r: 560 },
    { kind: 'foot', x: 1500 },
    { kind: 'hatch', x: 1500, y: 1060 },
    { kind: 'painter', x: 1612, y: 830 },
    { kind: 'polish', x: 1200, y: 790 },
    { kind: 'dent', x: 496, y: 1984 },
    { kind: 'buckets', x: 2012, y: 1060 },
    { kind: 'puddle', x: 1700, y: 1960 },
    { kind: 'tickets', x: 1020, y: 1060 },
    { kind: 'desk', x: 2150, y: 1638 },
    { kind: 'jars', x: 2560, y: 1156 },
    { kind: 'scope', x: 2600, y: 742 },
    { kind: 'hook', x: 1470, y: 390 },
    { kind: 'lantern', x: 1545, y: 390 },
    { kind: 'sign', say: 'repairs', x: 976, y: 1960 },
    { kind: 'sign', say: 'pedal', x: 1342, y: 1960 },
    { kind: 'sign', say: 'landing', x: 222, y: 1960 },
    { kind: 'sign', say: 'half', x: 500, y: 1440 },
    { kind: 'sign', say: 'drop', x: 2800, y: 346 },
    { kind: 'whale', y: 232 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Airbloom Lambs, Stormsong Frogs and
  // Moon-Paint Ducks on the moondust; lambs, Sky Seahorses and ducks over the old moons and the shelves; Bell-Cap Monks,
  // seahorses and frogs at the moon's face; Comet Goldfish and monks by the crown. None on the arc, the deck, the steps or
  // by the hatch, where Twinkle is.
  spawnRule: {
    monsters: 28,
    ground: 6,
    quiet: [[1500, 1060, 130], [1250, 1960, 120], [60, 1960, 160], [2940, 1960, 240], [496, 1984, 60]],
    zones: [
      { name: 'The Landing Field', mobs: ['shepherdess', 'harpist', 'windbird'] },
      { name: 'The Old Moons', from: 1900, mobs: ['shepherdess', 'kiterider', 'windbird'] },
      { name: "The Moon's Face", from: 1110, mobs: ['monk', 'kiterider', 'harpist'] },
      { name: 'The Crown', from: 620, mobs: ['starspirit', 'monk'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/starfall/layout.js sourcesOf): cotton and wood out on the moondust, moon rock off the old
  // moons (a glowing chip out at night), star anise among the jars.
  nodes: [
    { ...SPOT.fiber(4), x: 1080, y: 1960 }, { ...SPOT.wood(4), x: 1792, y: 1960 },
    { ...SPOT.ore(4), x: 760, y: 1440 }, { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 360, y: 902 },
    { ...SPOT.herb(4, 'star_anise'), x: 2490, y: 1476 },
  ],
  portals: [
    { id: 'west', x: 60, y: 1960, to: 'sky', toPortal: 'starfall', label: 'Sky Garden', way: true, signed: true, wipe: ['#c8b8ff', '#fff4e0'], art: { kind: 'garden', light: '#fff0d0' } },
    { id: 'whale', x: 2940, y: 1960, to: 'cloudcatch_pier', toPortal: 'west', label: 'Cloudcatch Pier', way: true, signed: true, wipe: ['#9ad0f0', '#fff6e0'], art: { kind: 'pier', light: '#ffe8b0' } },
    { id: 'terrace', x: 2680, y: 346, to: 'terrace', toPortal: 'west', label: 'Moon Terrace', way: true, signed: true, wipe: ['#3a3184', '#f4eeff'], art: { kind: 'terrace', light: '#f0ecff' } },
  ],
  // Twinkle stands in the moon's hatch, as its bulb (`y`: on the ring at its sill).
  npcs: [{ id: 'twinkle', x: 1500, y: 1060 }],
  // The lamps: the hatch (Twinkle herself), the work lamps hung off the ring, the shelves' little ones, the doors'.
  lamps: [
    { x: 1500, y: 1000, c: '#fff0c0', art: 'hatch' },
    { x: 900, y: 1092, c: '#ffe0a0', art: 'work' }, { x: 2110, y: 1092, c: '#ffe0a0', art: 'work' },
    { x: 2230, y: 1590, c: '#ffd98e', art: 'lamp' }, { x: 2640, y: 1428, c: '#ffd98e', art: 'lamp' }, { x: 2120, y: 1268, c: '#ffd98e', art: 'lamp' },
    { x: 2470, y: 854, c: '#ffd98e', art: 'lamp' }, { x: 2060, y: 536, c: '#ffd98e', art: 'lamp' },
    { x: 1545, y: 340, c: '#ffe6a0', art: 'lantern' }, { x: 2940, y: 1880, c: '#ffe8b0', art: 'pier' },
  ],
  spirit: { x: 1500, y: 760 },
  // The lambs and the monks keep watch round the moon: the lambs on the old moons, the monks at its face; the frogs sit by
  // the spilt moon paint.
  habitats: { windbird: { play: true }, kiterider: { play: true }, starspirit: {}, shepherdess: { home: { x: 640, y: 1440 } }, monk: { home: { x: 1880, y: 1060 } }, harpist: { home: { x: 1700, y: 1960 } } },
  // Its flyers keep over the floors they live on (world/mobs.js).
  flyersStay: true,
};
