export default {
  id: 'coinbridge', plaza: 2450, fountain: false, name: 'Coinbridge', theme: 'harbor', isTown: true, town: 'coinbridge', world: { x: 40, y: 194 }, amb: 'port',
  stove: 2860,
  bench: 2950,
  width: 3960, height: 1200, groundY: 1120,
  // (No props scattered on its streets: every lamp and crate stands where it would, by hand.)
  look: { sky: ['#ffcfa0', '#ffe4c4', '#fff6e8'], far: '#f0c8a8', mid: '#f8dcc0', midTrim: '#e8b898', islands: 'planks', material: 'quay', propKeep: 1 },
  // The docks, the grand stairs, the market, the stairs, the terraces, the stairs, the heights;
  // the two canals sunk into the street.
  // (The street runs level over the canals, on their bridges: everyone crosses there, no one
  // wades. The water shows below the deck: render/coinbridge.js.)
  // The capsule machine stands at the Night Market on the docks, by the Masked Moth.
  gacha: 424,
  terrain: [[0, 1120], [820, 1120], [1210, 860], [2050, 860], [2440, 600], [3100, 600], [3490, 340], [3960, 340]],
  walkSpan: [1250, 2040],
  cottages: [],
  townPieces: [
    // The docks: the gate, crates waiting on the quay, the crane at the canal's edge with its load
    // swinging out over the water, a gondola moored under the bridge.
    ['cb_gate', 170], ['cb_crates', 300, 1], ['cb_lamp', 360], ['cb_crane', 508], ['cb_canal', 580, { w: 118, depth: 30 }], ['cb_bridge', 580, { w: 140 }], ['cb_gondola', 580, { w: 118, dir: -1, lanterns: true }], ['cb_crates', 720, 2], ['cb_lamp', 790],
    // The Night Market, out after dusk where the cargo stood by day: two traders' stalls, lanterns
    // strung across the quay, fireflies (render/coinbridge.js; the Masked Moth, world/nightmarket.js).
    ['cb_nightstall', 300, 1], ['cb_nightstall', 722, 2], ['cb_lanterns', 232, { to: 356, h: 64 }], ['cb_lanterns', 654, { to: 786, h: 64 }], ['cb_fireflies', 60, { w: 740 }],
    // The market: a lamp between the Auction House and the canal, and one past the stalls.
    ['cb_palazzo', 1262, 3], ['cb_auction', 1472], ['cb_lamp', 1633], ['cb_canal', 1710, { w: 118, depth: 30 }], ['cb_bridge', 1710, { w: 140 }], ['cb_gondola', 1710, { w: 118 }], ['cb_lamp', 2030],
    ['cb_stall', 1830, 1], ['cb_stall', 1900, 2], ['cb_stall', 1970, 'yours'],
    // The terrace: a lamp between the inn and the stove, lighting the way to the bench.
    ['cb_palazzo', 2494, 5], ['cb_inn', 2662], ['cb_lamp', 2800], ['cb_palazzo', 3040, 8],
    // The heights: a lamp where the stair comes up, the guild, the office beside it, the tower.
    ['cb_lamp', 3506], ['cb_guild', 3650], ['cb_office', 3840], ['cb_tower', 3926],
    // The grand stairs between the terraces.
    ['cb_stairs', 820, { to: 1210 }], ['cb_stairs', 2050, { to: 2440 }], ['cb_stairs', 3100, { to: 3490 }],
    // Each terrace's retaining wall.
    ['cb_wall', 1210, { w: 436 }], ['cb_wall', 1638, { w: 144, drop: 78 }], ['cb_wall', 1774, { w: 276 }], ['cb_wall', 2440, { w: 660 }], ['cb_wall', 3490, { w: 470 }],
  ],
  platforms: [],
  ropes: [],
  portals: [
    { id: 'start', x: 240, y: 1120, hidden: true },
    // The road back up to Sprout Village.
    { id: 'west', x: 40, y: 1120, to: 'sprout', toPortal: 'coin', label: 'Sprout Village' },
    { id: 'inn', x: 2662, y: 600, to: 'coin_inn', toPortal: 'door', label: 'The Gilded Kettle', door: true },
  ],
  npcs: [{ id: 'moth', x: 486 }, { id: 'ledger', x: 1552 }, { id: 'halvard', x: 3570 }, { id: 'penny', x: 3808 }],
  zonesBy: 'x',
  zones: [
    { name: 'Canal Docks', from: 0, color: '#5fc4c4' },
    { name: 'Market Canals', from: 1100, color: '#e0a040', look: { sky: ['#ffc8a0', '#ffe0c0', '#fff4e6'] } },
    { name: 'Lantern Terraces', from: 2300, color: '#ff8fb0', look: { sky: ['#ffb8b0', '#ffd8c8', '#fff0e6'] } },
    { name: 'Guild Heights', from: 3350, color: '#8fa8ff', look: { sky: ['#b8c8ff', '#d8e0ff', '#f4f4ff'] } },
  ],
  // The night lights sit on the lanterns: the street lamps, the gate's, the bridges'.
  lamps: [{ x: 120, y: 1072 }, { x: 220, y: 1072 }, { x: 360, y: 1074 }, { x: 515, y: 1087 }, { x: 645, y: 1087 }, { x: 790, y: 1074 }, { x: 1633, y: 814 }, { x: 1645, y: 827 }, { x: 1775, y: 827 }, { x: 2030, y: 814 }, { x: 2662, y: 540, c: '#ffc870' }, { x: 2800, y: 554 }, { x: 3506, y: 294 }],
  deco: [],
  spawns: [],
};
