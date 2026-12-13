import { SPOT } from '../gathering.js';

// Frozen Peak (remade from scratch 2026-12-08 from the player's pick "B", Summer, Kept Inside;
// docs/remakes/frozen-peak.md): painted (render/frozenpeak/, `painted: 'frozenpeak'`), tall, zones by height. Outside
// it is a blizzard; inside, cut into the mountain's middle, is the Yuki-onna's summer holiday home, warmed by a cut of
// the island's warmth they kept back from the Snow Gems they carry off (the rest still goes rose-pink to Lilith: the
// story is unchanged). Grass, a warm pond, deck chairs, a parasol, a peach tree in fruit, a gem sun on the ceiling and
// snow cones (warm). A door each side: SUMMER. KEEP DOOR SHUT. You come in from Serpent Springs at the snowy foot (the
// ice-fishing pond at its east end), climb an ice ladder to the west door, walk through the summer and out of the east
// door, then up the blizzard ledges of either face to the flat summit, where the Tail Star is only its reflection in a
// frozen pool. A cloud step off the summit's east end is the way up to the Sky Garden.
export default {
  id: 'peak', name: 'Frozen Peak', theme: 'snow', town: 'grove', world: { x: 312, y: 18 }, perSpawn: 3,
  width: 3000, height: 2100, groundY: 2000,
  // (what's underfoot (audio/listen.js groundOf): snow, but the summer room's floor is its grass and the cloud step is cloud)
  underfoot: { room: [[900, 2100, 'grass'], 'snow'], cloud: 'cloud' },
  look: { painted: 'frozenpeak', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#8a9ad8', '#b8c4ec', '#e6ecfa'], far: '#aab8e0', mid: '#c4cdee', midTrim: '#98a6d4', propKeep: 0.8 },
  // (listed bottom first, each from its height up; the sky deepens toward the summit)
  zones: [
    { name: 'Snowdrift Foot', from: Infinity, color: '#7ab8e8' },
    { name: 'Summer, Kept Inside', from: 1700, color: '#f2a85a', look: { sky: ['#8c98d4', '#b6c0ea', '#e8ecfa'] } },
    { name: 'The Blizzard Faces', from: 1400, color: '#8f8ad0', look: { sky: ['#7a86c8', '#a6b2e4', '#dce4f8'] } },
    { name: 'The Summit', from: 500, color: '#e8f4ff', look: { sky: ['#5e6cb8', '#93a2dc', '#d4dcf6'] } },
  ],
  // The snowy foot, the ice-fishing pond sunk in it at the east end (frozen: you stand on it and fish through a hole;
  // `painted`: the Peak paints its own ice).
  terrain: [[0, 2000], [2716, 2000], [2716, 2024], [2884, 2024], [2884, 2000], [3000, 2000]],
  water: [{ x1: 2716, x2: 2884, y: 2024, kind: 'ice', painted: true }],
  // The summer room's floor, one walk from the west door ledge through the room to the east one (the room's own
  // stretch is its `room` scenery, the door ledges the rest; `basin`: the warm pond's stretch in it); the blizzard
  // ledges up both faces (`wall`: the side the mountain is on); the flat summit (`pool`: the frozen mirror pool's
  // stretch); the cloud step up to the Sky Garden.
  platforms: [
    { x: 340, y: 1640, w: 2320, bare: true, art: 'room', basin: [1270, 1530] },
    { x: 480, y: 1360, w: 380, bare: true, art: 'ledge', wall: 'east' },
    { x: 2140, y: 1360, w: 380, bare: true, art: 'ledge', wall: 'west' },
    { x: 700, y: 1080, w: 420, bare: true, art: 'ledge', wall: 'east' },
    { x: 1880, y: 1080, w: 420, bare: true, art: 'ledge', wall: 'west' },
    { x: 930, y: 800, w: 370, bare: true, art: 'ledge', wall: 'east' },
    { x: 1700, y: 800, w: 370, bare: true, art: 'ledge', wall: 'west' },
    { x: 1090, y: 600, w: 290, bare: true, art: 'ledge', wall: 'east' },
    { x: 1620, y: 600, w: 290, bare: true, art: 'ledge', wall: 'west' },
    { x: 1290, y: 400, w: 420, bare: true, art: 'summit', pool: [1420, 1580] },
    { x: 1660, y: 320, w: 220, bare: true, art: 'cloud', noSpawn: true },
  ],
  // The ice ladders cut into the faces: up to each door ledge from the foot, then ledge by ledge up both faces to the
  // summit, each from the far end of the last (so you walk every ledge).
  ropes: [
    { x: 380, top: 1640, bottom: 2000, ladder: true }, { x: 2620, top: 1640, bottom: 2000, ladder: true },
    { x: 540, top: 1360, bottom: 1640, ladder: true }, { x: 2460, top: 1360, bottom: 1640, ladder: true },
    { x: 820, top: 1080, bottom: 1360, ladder: true }, { x: 2180, top: 1080, bottom: 1360, ladder: true },
    { x: 960, top: 800, bottom: 1080, ladder: true }, { x: 2010, top: 800, bottom: 1080, ladder: true },
    { x: 1260, top: 600, bottom: 800, ladder: true }, { x: 1740, top: 600, bottom: 800, ladder: true },
    { x: 1320, top: 400, bottom: 600, ladder: true }, { x: 1660, top: 400, bottom: 600, ladder: true },
  ],
  // The painted scenery (render/frozenpeak/), each a thing the studio's Layout tool picks and drags: the mountain, the
  // summer room cut into it and its two doors, and what the snow women keep in there.
  scenery: [
    { kind: 'mountain', x0: 40, x1: 2960 },
    { kind: 'room', x0: 900, x1: 2100, top: 1400 },
    { kind: 'door', side: -1, x: 900 },
    { kind: 'door', side: 1, x: 2100 },
    { kind: 'sign', say: 'members', x: 270 },
    { kind: 'sign', say: 'summer', x: 760, y: 1640 },
    { kind: 'sign', say: 'winter', x: 2240, y: 1640 },
    { kind: 'sign', say: 'star', x: 1376, y: 400 },
    { kind: 'luggage', x: 640 },
    { kind: 'pine', x: 520 },
    { kind: 'pine', x: 1040 },
    { kind: 'pine', x: 2200 },
    { kind: 'chair', x: 1010, y: 1640 },
    { kind: 'parasol', x: 1590, y: 1640 },
    // (Lady Fubuki's own, long enough for her to lie out on: `queen`)
    { kind: 'chair', x: 1700, y: 1640, flip: true, queen: true },
    { kind: 'flowers', x: 1800, y: 1640 },
    { kind: 'stall', x: 1960, y: 1640 },
    { kind: 'sun', x: 1400 },
    { kind: 'ring', x: 1400 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Yeti Cubs and Snow Girls at the foot,
  // Snow Girls and snow women on the summer room's door ledges, Blizzard Ermines and snow women up the blizzard faces,
  // snow women on the summit. None in the summer room while it's shut (`shut` below): its few residents are its own.
  // (2026-12-11, the player: "fix the spawns": 79 monsters stood here, 34 of them shoulder to shoulder in the room)
  spawnRule: {
    monsters: 26,
    ground: 10,
    quiet: [[900, 1640, 70], [2100, 1640, 70], [1500, 1640, 640]],
    zones: [
      { name: 'Snowdrift Foot', mobs: ['yeticub', 'snowgirl'] },
      { name: 'Summer, Kept Inside', from: 1700, mobs: ['snowgirl', 'yukionna'] },
      { name: 'The Blizzard Faces', from: 1400, mobs: ['yukionna', 'ermine'] },
      { name: 'The Summit', from: 500, mobs: ['yukionna'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/frozenpeak/layout.js sourcesOf): mining rocks at the mountain's foot and on the
  // blizzard ledges (a gem-bearing one out at night), and the hardy snow peach tree in fruit on the east door ledge
  // (out of the summer room while it's shut: the peach is in recipes).
  nodes: [
    { ...SPOT.ore(4), x: 1500, y: 2000 }, { ...SPOT.ore(4), x: 1060, y: 1080 }, { ...SPOT.ore(4, { gem: 0.2 }), x: 1940, y: 1080 },
    { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 1110, y: 800 }, { ...SPOT.fruit(4, 'snow_peach'), x: 2340, y: 1640 },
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
    { id: 'east', x: 1800, y: 320, to: 'sky', toPortal: 'peak', label: 'Sky Garden', way: true, signed: true, wipe: ['#bfe6ff', '#ffffff'], art: { kind: 'sky', light: '#f4fbff' } },
  ],
  npcs: [],
  // The gem lamps hung from the summer room's ceiling; the ice lanterns standing on the ledges and at the foot.
  lamps: [
    { x: 1040, y: 1436, c: '#ffd0a0', art: 'gem' }, { x: 1270, y: 1428, c: '#ffd0a0', art: 'gem' },
    { x: 1560, y: 1428, c: '#ffd0a0', art: 'gem' }, { x: 1780, y: 1436, c: '#ffd0a0', art: 'gem' },
    { x: 860, y: 1964, c: '#d8eaff', art: 'ice' }, { x: 2400, y: 1964, c: '#d8eaff', art: 'ice' },
    { x: 700, y: 1324, c: '#d8eaff', art: 'ice' }, { x: 2300, y: 1324, c: '#d8eaff', art: 'ice' },
    { x: 1200, y: 764, c: '#d8eaff', art: 'ice' }, { x: 1800, y: 764, c: '#d8eaff', art: 'ice' },
    { x: 1600, y: 364, c: '#d8eaff', art: 'ice' },
  ],
  spirit: { x: 1500, y: 900 },
  habitats: { yukionna: { play: true, naps: true, home: { x: 1400, y: 1640 } }, snowgirl: { play: true }, yeticub: { naps: true }, ermine: {} },
};
