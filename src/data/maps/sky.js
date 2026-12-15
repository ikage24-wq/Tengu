import { SPOT } from '../gathering.js';

// Sky Garden (remade from scratch 2026-12-11 from the player's pick "C", Bottle Garden; docs/remakes/sky-garden.md):
// painted (render/bottlegarden/, `painted: 'bottlegarden'`), tall, zones by height. The whole garden grows inside one
// giant glass bottle lying on its side in the clouds, label and all ("SKY GARDEN keep UPRIGHT"). Its cork is half
// out and cocked up in the neck; the cork's string hangs down to the cloud floor and is the climb: up the string, in
// under the cork through the neck, down the soil bank into the garden: soil, a round hill with round trees, a pond,
// moss ledges, its own little rain cloud raining on it, and a note on the bank: WATER ME - the garden. The Snowpuff
// Hares live in there. The Glass Snails polish the top of the glass, wide as a beach; the skyward wind beside the bottle's
// base lifts you up to them. A cloud caught on the bottle's shoulder carries the beach on over the neck, cloud steps
// lead up to the Starlit Terrace cloud with Rowan's watch box, and the Comet Goldfish swim up there. On the cloud
// floor: the way to the Crystal Cave (west), Theatre Row's stage door, the fishing gap in the east cloud, and the cloud
// step to Frozen Peak; the way on to Starfall Heights is at the top right.
export default {
  id: 'sky', name: 'Sky Garden', theme: 'sky', town: 'grove', world: { x: 348, y: 36 }, perSpawn: 3,
  width: 2900, height: 1680, groundY: 1580,
  // (what's underfoot, by ledge (audio/listen.js groundOf): the garden's soil, moss and bank are earth, the bottle's
  // top is its glass (but where the cloud lies on it), the dock is wood; the cloud floor, steps and terrace are cloud)
  underfoot: { soil: 'grass', moss: 'grass', bank: 'grass', top: 'crystal', dock: 'wood' },
  look: { painted: 'bottlegarden', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, sky: ['#8fc8ff', '#c8e4ff', '#f4fbff'], far: '#c4ddf4', mid: '#d8e8fa', midTrim: '#a8c4e4', propKeep: 0.8 },
  // (listed bottom first, each from its height up; the sky deepens toward the terrace)
  zones: [
    { name: 'Cloud Meadows', from: Infinity, color: '#ff9ec7' },
    { name: 'Windsock Roost', from: 700, color: '#4f95e0', look: { sky: ['#86c0fa', '#c0e0ff', '#f4f8ff'] } },
    { name: 'Starlit Terrace', from: 450, color: '#e0b84a', look: { sky: ['#6a6ad0', '#a8a0e8', '#fff0d8'], stars: true } },
  ],
  // The cloud floor; in the quiet east corner the cloud parts on the open sky below: the gap to fish.
  // (its east end the cloud step up to Frozen Peak's door)
  terrain: [[0, 1580], [2480, 1580], [2508, 1618], [2620, 1618], [2648, 1580], [2700, 1580], [2700, 1530], [2900, 1530]],
  water: [{ x1: 2480, x2: 2648, y: 1596, kind: 'cloud', noWade: true, painted: true }],
  // The floors: the top of the bottle's glass, its east end the cloud caught on the bottle's shoulder (`cloud`: that
  // stretch; `solid`: no dropping through the glass); inside the bottle, the soil floor (`pond`: the pond's stretch),
  // the round hill's top, the two moss ledges, the soil bank heaped against the shoulder that runs on out through the
  // neck as its glass floor to the lip (`neck`: where the neck starts; `solid`); the cloud steps up to the terrace (the
  // second one drifts); the Starlit Terrace; the little dock over the fishing gap.
  platforms: [
    { x: 376, y: 575, w: 1954, bare: true, art: 'top', cloud: [1700, 2330], solid: true },
    // (the soil you walk on follows its round hill, up and over it (`pts`, the painted soil's own line: its test checks
    // they agree); solid, so nothing drops through it and out of the bottle's glass floor)
    { x: 392, y: 1160, w: 1168, bare: true, art: 'soil', pond: [900, 1150], solid: true, pts: [[392, 1139], [400, 1127], [410, 1112], [420, 1098.5], [430, 1088.7], [440, 1085], [690, 1085], [700, 1088.7], [710, 1098.5], [720, 1112], [730, 1127], [740, 1141.5], [750, 1153], [764, 1160], [1560, 1160]] },
    // (the hill's top: where the painter draws it, not a ledge of its own, since the soil above already runs over it)
    { x: 440, y: 1085, w: 250, bare: true, art: 'hill', walk: false },
    { x: 600, y: 1005, w: 300, bare: true, art: 'moss' },
    { x: 1260, y: 945, w: 360, bare: true, art: 'moss' },
    { x: 1560, y: 1023, w: 640, bare: true, art: 'bank', neck: 1934, solid: true },
    { x: 2240, y: 495, w: 130, bare: true, art: 'step' },
    { x: 2400, y: 415, w: 110, bare: true, art: 'step', noSpawn: true, drift: { dx: 150, period: 10 } },
    { x: 1640, y: 335, w: 1080, bare: true, art: 'terrace' },
    { x: 2576, y: 1580, w: 72, bare: true, art: 'dock', walkOn: true, noSpawn: true },
  ],
  // The glass: nothing walks, falls or dashes through the bottle's base (from the hill's top down) nor the soil bank's
  // face (world/physics.js keepOut, world/nav.js); in and out only through the neck.
  walls: [{ x: 388, top: 590, bottom: 1240 }, { x: 1560, top: 1023, bottom: 1240 }],
  // The climbs: the cork's string from the cloud floor up to the neck's lip; vines down off the high moss ledge and
  // down the soil bank's face.
  ropes: [
    { x: 2210, top: 1023, bottom: 1580, string: true },
    { x: 1280, top: 945, bottom: 1160, vine: true },
    { x: 1550, top: 1023, bottom: 1160, vine: true },
  ],
  // The skyward wind beside the bottle's base, up to the beach on top of the glass (Up to ride it).
  updrafts: [{ x: 340, w: 50, top: 555, bottom: 1580, kind: 'skyward' }, { x: 2280, w: 50, top: 480, bottom: 1580, kind: 'skyward' }],
  // The painted scenery (render/bottlegarden/), each a thing the studio's Layout tool picks and drags: the bottle (its
  // base x0, where its shoulder starts, its mouth x1; its top and bottom; its neck's top and bottom) and its cork; its
  // label; the round trees; the rain cloud (drifting `dx` either way of x); the note; the windsock; Rowan's watch box;
  // the signs.
  scenery: [
    { kind: 'bottle', x0: 380, body: 1700, x1: 2200, top: 575, bottom: 1235, neck: [775, 1035] },
    { kind: 'cork', x: 2200, out: 118 },
    { kind: 'label', x: 2040 },
    { kind: 'tree', x: 600, y: 1085, big: true },
    { kind: 'tree', x: 1400, y: 1160 },
    { kind: 'tree', x: 1780, y: 1023 },
    { kind: 'raincloud', x: 1000, y: 800, dx: 180 },
    { kind: 'note', x: 1700, y: 1023 },
    { kind: 'windsock', x: 2080, y: 575 },
    { kind: 'watchbox', x: 1720, y: 335 },
    { kind: 'sign', say: 'string', x: 2162 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): the Marimos on the cloud floor and
  // all through the garden in the bottle (home: the pond), the Glass Snails polishing the glass and the first cloud
  // step, the Comet Goldfish up on the Starlit Terrace. (The Marimo and the Glass Snail, the bottle's own folk, took
  // the Snowpuff Hare's and the Windsock Albatross's places 2026-12-12; the albatross is gone from the game since
  // 2026-12-15. In Rowan's story the Moon-Paint Ducks of Starfall nest on the Roost's ledges, away from the wet paint.)
  spawnRule: {
    monsters: 24,
    ground: 5,
    quiet: [[1025, 1160, 140], [2210, 1580, 90], [2160, 1023, 130], [340, 1580, 70], [2280, 1580, 60], [1550, 1160, 40], [1280, 1160, 40], [1660, 1023, 60], [2800, 1530, 200]],
    zones: [
      { name: 'Cloud Meadows', mobs: ['marimo'] },
      { name: 'Windsock Roost', from: 700, mobs: ['glasssnail'] },
      { name: 'Starlit Terrace', from: 450, mobs: ['starspirit'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/bottlegarden/layout.js sourcesOf): cloudberries under the round trees, wood at the
  // tree on the soil floor, cloud cotton on the cloud floor, star anise and a night starbloom up on the terrace.
  nodes: [
    { ...SPOT.fruit(4, 'cloudberry'), x: 480, y: 1085 }, { ...SPOT.fruit(4, 'cloudberry'), x: 1880, y: 1023 }, { ...SPOT.wood(4), x: 1470, y: 1160 },
    { ...SPOT.fiber(4), x: 1500, y: 1580 }, { ...SPOT.herb(4, 'star_anise'), x: 2060, y: 335 }, { ...SPOT.night(4), x: 2360, y: 335 },
  ],
  portals: [
    { id: 'west', x: 60, y: 1580, to: 'cave', toPortal: 'east', label: 'Crystal Cave', way: true, signed: true, wipe: ['#8a7ad0', '#fff0dc'], art: { kind: 'cave', light: '#e8dcff' } },
    { id: 'theatre', x: 2420, y: 1580, to: 'theatre_row', toPortal: 'west', label: 'Theatre Row', way: true, signed: true, wipe: ['#c84a6a', '#ffe8a0'], art: { kind: 'theatre', light: '#ffe8a0' } },
    { id: 'peak', x: 2810, y: 1530, to: 'peak', toPortal: 'east', label: 'Frozen Peak', way: true, signed: true, wipe: ['#bfe6ff', '#ffffff'], art: { kind: 'peak', light: '#f4fbff' } },
    { id: 'starfall', x: 2640, y: 335, to: 'starfall', toPortal: 'west', label: 'Starfall Heights', way: true, signed: true, wipe: ['#4a3f8c', '#fff0d8'], art: { kind: 'starfall', light: '#fff0d8' } },
  ],
  npcs: [],
  // The lamps: a lantern on the windsock's pole, the watch box's lamp, the stage door's bulbs, the cave mouth's glow,
  // and a firefly jar hung in the big round tree.
  lamps: [
    { x: 2080, y: 520, c: '#fff0c8', art: 'pole' }, { x: 1720, y: 262, c: '#fff0c8', art: 'box' },
    { x: 2420, y: 1470, c: '#ffe8a0', art: 'bulbs' }, { x: 60, y: 1520, c: '#e8dcff', art: 'cave' },
    { x: 556, y: 980, c: '#e8ffb0', art: 'jar' },
  ],
  spirit: { x: 1100, y: 1060 },
  habitats: { marimo: { play: true, home: { x: 1025, y: 1160 } }, glasssnail: {}, starspirit: { naps: true } },
};
