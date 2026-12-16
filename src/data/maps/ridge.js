import { SPOT } from '../gathering.js';

// Moonlit Ridge (remade from scratch 2026-12-16, docs/remakes/moonlit-ridge.md): painted (render/moonlitridge/, `painted:
// 'moonlitridge'`). "The Wolves' Night Market", the player's pick, laid out as "The Long Street": a star fell on Howling
// Rock and it's still warm, so the pack made it their campfire, hung their stew over it, and a market grew up round it.
// One lane of stalls winds back and forth up the rock. You run it: each terrace ends in a stair that brings you out on the
// next one, so you only ever turn round. The short way is the big stew pot at the bottom: jump on its lid and the steam
// throws you four terraces up, and the dinner bell runs up the street lamp by lamp. A rope bridge goes out to the one tent
// that wants nothing to do with it. The stew is delivered down a line from the fifth terrace to the meadow, and so are you.
// Once the star has gone home (Lumen's "Send It Home") a plain wood fire burns in its ring, and the stew stays.
// A ledge that runs up and down along a line, and (for the checks and the gathering spots, which read level ledges) each of
// its level stretches, never walked on their own (`walk: false`).
const run = (art, pts, o = {}) => [
  { x: pts[0][0], y: Math.min(...pts.map((q) => q[1])), w: pts.at(-1)[0] - pts[0][0], bare: true, art, pts, noRope: true, ...o },
  ...pts.slice(1).flatMap(([x, y], i) => (y === pts[i][1] ? [{ x: pts[i][0], y, w: x - pts[i][0], bare: true, art: 'level', walk: false, noSpawn: true }] : [])),
];
export default {
  id: 'ridge', name: 'Moonlit Ridge', theme: 'ridge', town: 'crag', world: { x: 246, y: 104 }, perSpawn: 3,
  width: 3400, height: 1400, groundY: 1300,
  // (what's underfoot, audio/listen.js groundOf: a frosty meadow, a street of worn stone, planks on the bridge)
  underfoot: { floor: 'grass', street: 'stone', top: 'stone', crag: 'stone', bridge: 'wood', lid: 'wood' },
  look: { painted: 'moonlitridge', light: 'nightmarket', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, faceAt: 0.32, sky: ['#141f4e', '#2f438a', '#a884b4'], far: '#4a5a9e', mid: '#39498c', midTrim: '#7d8ac4', material: 'grove', propKeep: 0.8 },
  zones: [
    { name: 'Moonlit Meadow', from: Infinity, color: '#6a8ad0' },
    { name: 'Wolf Den', from: 1250, color: '#e08a60' },
    { name: 'Howling Rock', from: 740, color: '#e8c070' },
  ],
  terrain: [[0, 1300], [3400, 1300]],
  platforms: [
    // The Long Street, bottom to top: every terrace carries its own stair to the next which ends two pixels
    // above it: level with it, your last step would miss the floor and fall through, and companions could not tell the two apart.
    ...run('street', [[480, 1300], [750, 1140], [2150, 1140], [2420, 978]]),
    ...run('street', [[980, 828], [1240, 980], [2860, 980]]),
    ...run('street', [[840, 830], [1720, 830], [1970, 678]]),
    ...run('street', [[1330, 538], [1570, 680], [2560, 680]]),
    ...run('street', [[1080, 540], [1690, 540], [1980, 368]]),
    { x: 1420, y: 370, w: 780, bare: true, art: 'top', noRope: true },
    // the rope bridge, and the tent on its own rock
    { x: 2560, y: 648, w: 370, bare: true, art: 'bridge', noRope: true, noSpawn: true, pts: [[2560, 680], [2620, 692], [2680, 699], [2740, 700], [2800, 693], [2860, 677], [2930, 648]] },
    { x: 2930, y: 648, w: 300, bare: true, art: 'crag', noRope: true, noSpawn: true },
    // the stew pot's lid
    { x: 2450, y: 1226, w: 80, bare: true, art: 'lid', noSpawn: true },
  ],
  ropes: [],
  springs: [{ x: 2490, y: 1226, up: 640, w: 64, kind: 'painted', art: 'lid' }],
  // The line the stew goes down: Up at its post on the fifth terrace, and you go with it.
  ziplines: [{ x1: 1110, y1: 488, x2: 262, y2: 1248, hang: 52, art: 'stewline' }],
  // What stands on the street (render/moonlitridge/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'arch', say: 'NIGHT MARKET', x: 400 },
    { kind: 'stall', sells: 'lanterns', hue: 'coral', x: 900, y: 1140, w: 112 },
    { kind: 'stall', sells: 'buns', hue: 'teal', top: 'peak', x: 1180, y: 1140, w: 108 },
    { kind: 'stall', sells: 'stew', hue: 'gold', top: 'patch', x: 1560, y: 1140, w: 120 },
    { kind: 'tent', hue: 'plum', x: 1870, y: 1140 },
    { kind: 'stall', sells: 'blankets', hue: 'plum', x: 1500, y: 980, w: 120 },
    { kind: 'stall', sells: 'bows', hue: 'teal', x: 1960, y: 980, w: 108 },
    { kind: 'tent', hue: 'coral', x: 1740, y: 980 },
    { kind: 'stall', sells: 'buns', hue: 'coral', top: 'peak', x: 2660, y: 980, w: 108 },
    { kind: 'stall', sells: 'charms', hue: 'gold', top: 'patch', x: 1260, y: 830, w: 108 },
    { kind: 'stall', sells: 'lanterns', hue: 'teal', top: 'peak', x: 1560, y: 830, w: 112 },
    { kind: 'stall', sells: 'stew', hue: 'coral', x: 1780, y: 680, w: 118 },
    { kind: 'stall', sells: 'blankets', hue: 'gold', top: 'peak', x: 2230, y: 680, w: 118 },
    { kind: 'tent', hue: 'teal', x: 2440, y: 680 },
    { kind: 'tent', hue: 'gold', x: 1480, y: 540 },
    { kind: 'stewpost', say: 'FAST FOOD', x: 1136, y: 540 },
    { kind: 'star', x: 1800, y: 370 },
    { kind: 'sign', say: 'NO TOASTING|ON THE STAR', home: 'STAR GONE|STEW STAYS', x: 2070, y: 370 },
    { kind: 'rug', x: 1560, y: 370, w: 130 },
    { kind: 'sulk', say: 'SULKING', x: 3044, y: 648 },
    { kind: 'den', x: 2490 },
    { kind: 'crumbs', say: 'STAR CRUMBS', x: 1640 },
    { kind: 'sign', say: 'DO NOT|LIFT THE LID', x: 2300 },
    { kind: 'string', x: 760, x2: 1300, y: 1140 }, { kind: 'string', x: 1420, x2: 2010, y: 1140 },
    { kind: 'string', x: 1360, x2: 2090, y: 980 }, { kind: 'string', x: 2520, x2: 2840, y: 980 },
    { kind: 'string', x: 1130, x2: 1690, y: 830 },
    { kind: 'string', x: 2070, x2: 2540, y: 680 },
    { kind: 'pine', x: 188, s: 1.2 }, { kind: 'pine', x: 1040, s: 1 }, { kind: 'pine', x: 3040, s: 1.4 }, { kind: 'pine', x: 3186, y: 648, s: 0.8 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): the pack on its street, the Comet Foals
  // in the meadow and up by the star they came off.
  spawnRule: {
    monsters: 24,
    ground: 6,
    quiet: [[1800, 370, 60], [2490, 1300, 90], [1110, 540, 90], [400, 1300, 90]],
    zones: [
      { name: 'Moonlit Meadow', mobs: ['lupina', 'meteorgolem'] },
      { name: 'Wolf Den', from: 1250, mobs: ['lupina', 'lupina', 'meteorgolem'] },
      { name: 'Howling Rock', from: 740, mobs: ['meteorgolem', 'lupina'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each where its kind belongs (layout.js sourcesOf).
  nodes: [
    { ...SPOT.wood(3), x: 300, y: 1300 }, { ...SPOT.herb(3, 'moon_thyme'), x: 860, y: 1300 }, { ...SPOT.night(3), x: 1330, y: 1300 },
    { ...SPOT.ore(3), x: 1960, y: 1300 }, { ...SPOT.ore(3, { gem: 0.16 }), x: 2470, y: 980 }, { ...SPOT.herb(3, 'moon_thyme'), x: 1040, y: 830 },
  ],
  portals: [
    { id: 'west', x: 66, y: 1300, to: 'crag', toPortal: 'ridge', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'road', light: '#ffc89a' } },
    { id: 'observatory', x: 3320, y: 1300, to: 'observatory_steps', toPortal: 'west', label: 'Star Observatory', way: true, signed: true, wipe: ['#8a8ad8', '#e0d8ff'], art: { kind: 'steps', light: '#ffe8a8' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it (the stalls and lanterns light themselves: layout.js lightsOf).
  lamps: [{ x: 1800, y: 330, c: '#ffd890', art: 'star' }],
  spirit: { x: 2300, y: 600 },
  habitats: { lupina: { play: true, home: { x: 1740, y: 980 } } },
};
