export default {
  id: 'lagoon', plaza: 1200, fountain: false, name: 'Lantern Lagoon', theme: 'harbor', isTown: true, town: 'lagoon', music: 'lagoon',
  // The noodle stall's stove, for cooking your catch (data/cooking.js).
  // The capsule machine stands out on Lighthouse Point, at the cliff's end, looking out to sea.
  gacha: 2330,
  stove: 1580,
  width: 2400, height: 760, groundY: 620,
  look: { sky: ['#ffb8a8', '#ffd8c0', '#fff0e0'], far: '#8fd8e0', mid: '#bfe8d8', midTrim: '#8fd0c0', skyline: 'lagoon', islands: 'planks', material: 'beach', propKeep: 0.75 },
  // (The cove's sand runs down into the sea at the west end, and the tide pool is sunk in it.)
  terrain: [[0, 746], [90, 746], [172, 700], [345, 700], [357, 714], [458, 714], [470, 700], [500, 700], [620, 620], [1880, 620], [1880, 440], [2400, 440]],
  // The sea lapping up the cove's sand, where the Sea Biscuit rides, and the tide pool.
  water: [{ x1: 0, x2: 174, y: 708, kind: 'sea', sunk: false, open: [0, 174] }, { x1: 345, x2: 470, y: 704, kind: 'sea', sunk: false }],
  // The lagoon under the boardwalk and the sea at the foot of the point (render/lagoon.js draws
  // them, with the stilts, the stairs and the cliff).
  lagoon: { cove: [0, 640], deck: [620, 1880], cliff: [1880, 2400], sea: [2300, 2400], seaTop: 520 },
  // Where the other players stroll: the cove and the boardwalk (the point is up a cliff).
  walkSpan: [150, 1850],
  cottages: [],
  townPieces: [['palm', 170, 1], ['palm', 520, -1], ['beachspot', 316], ['sandcastle', 286], ['steamer', 70], ['rockpools', 420], ['lookout', 1970], ['stilthouse', 760], ['tackleshop', 880], ['stilthouse', 1040], ['lanternpole', 1200], ['derbyboard', 1260], ['stilthouse', 1360], ['noodlestall', 1530], ['stilthouse', 1720], ['lighthouse', 2080]],
  platforms: [
    // The Lantern Bridge between two stilt houses, a net loft, and a rooftop deck.
    { x: 975, y: 486, w: 130, bare: true }, { x: 1300, y: 500, w: 126, bare: true }, { x: 1650, y: 470, w: 140, bare: true },
    // The top of the cliff ladder, and the lighthouse's gallery.
    { x: 1844, y: 440, w: 34, bare: true }, { x: 2030, y: 262, w: 100, bare: true },
  ],
  ropes: [
    { x: 990, top: 486, bottom: 620 }, { x: 1412, top: 500, bottom: 620 }, { x: 1662, top: 470, bottom: 620 },
    { x: 1866, top: 440, bottom: 620, ladder: true }, { x: 2118, top: 262, bottom: 440, ladder: true },
  ],
  portals: [
    { id: 'start', x: 1200, y: 620, hidden: true },
    // Where the Sea Biscuit puts you ashore; Captain Bobbin sails you back (a sea road for the
    // guide: world/routes.js).
    { id: 'pier', x: 260, y: 700, hidden: true, to: 'harbor', toPortal: 'ferry', ferry: true },
  ],
  npcs: [{ id: 'bobbin', x: 220 }, { id: 'brine', x: 880 }, { id: 'nori', x: 1200 }, { id: 'coral', x: 1520 }, { id: 'kelp', x: 2255 }],
  zonesBy: 'x',
  zones: [
    { name: 'Shell Cove', from: 0, color: '#ffd6a0' },
    { name: 'Stilt Village', from: 580, color: '#5fd0c8', look: { sky: ['#ffb0b8', '#ffd0c8', '#fff0e6'] } },
    { name: 'Lighthouse Point', from: 1880, color: '#8fa8ff', look: { sky: ['#a8c0ff', '#d0dcff', '#f4f6ff'] } },
  ],
  // Lanterns that glow at night (world/daytime.js): the cove, the boardwalk's strings, the
  // square's pole, the stall, the lighthouse's lamp.
  lamps: [{ x: 300, y: 660 }, { x: 700, y: 580 }, { x: 1000, y: 470 }, { x: 1200, y: 540, c: '#ffd27a' }, { x: 1530, y: 560, c: '#ffb070' }, { x: 1760, y: 450 }, { x: 2080, y: 150, c: '#fff3a6' }],
  deco: [],
  spawns: [],
};
