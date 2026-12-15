import { G } from './kit.js';

// Heart of the Hollow (remade 2026-11-18): the round chamber under the great tree's glowing heart,
// lit teal, ringed with two tiers of root shelves hung from the roots above: Mother Alder's (since
// 2026-11-30, in place of Gnarlroot), the shelves the way up out of her Undergrowth.
// The Heart of the Hollow (rebuilt 2026-11-30 for the Hollow's remake, from the player's OK'd concept:
// render/alderheart/): Mother Alder's room, the hollow heart of the oldest tree on the island, where she sleeps
// singing her lullaby a line a day. The little ones who sang her to sleep have gone (their beds in the wall
// niches empty, the festival lanterns dark but two); their four singing seats are where her note stones light
// (world/alder.js stoneSpots), and a lantern lights again for each line sung back to her (world/hollow.js).
export default {
  id: 'hollow6', name: 'Heart of the Hollow', theme: 'hollow', town: 'crag', dungeon: 'hollow',
  width: 1500, height: 420, groundY: G,
  // (her root balconies, every one a jump up from the last (80, in a jump's sure reach): the low ones up off the
  // floor (out of her brambles and Tuck In's quilt; the two in the middle carry singing seats), the middle ones
  // over them, the high ones flanking the knothole)
  platforms: [
    { x: 320, y: 300, w: 150, style: 'alBrace' }, { x: 520, y: 300, w: 160, style: 'alStem' },
    { x: 1040, y: 300, w: 160, style: 'alStem' }, { x: 1238, y: 300, w: 134, style: 'alBrace' },
    { x: 420, y: 220, w: 140, style: 'alHang' }, { x: 1160, y: 220, w: 140, style: 'alHang' },
    { x: 600, y: 140, w: 120, style: 'alHang' }, { x: 1000, y: 140, w: 120, style: 'alHang' },
  ],
  ropes: [],
  // (the little ones' singing seats: two on the floor, two on the low balconies in the middle)
  alSeats: [[480, G], [600, 300], [1120, 300], [1240, G]],
  // (the festival lanterns over the room: render/alderheart/, lit by world/hollow.js tickRoom)
  alLanterns: 12,
  look: { painted: 'alderheart', floor: 'painted', islands: 'alStem', ropes: 'root', ceiling: null, sky: ['#2a1810', '#58351e', '#b87a42'], far: '#58351e', mid: '#86532e', midTrim: '#f6cc88', props: [], clouds: false, critters: [], light: 'alderheart', drift: false },
  deco: [],
  portals: [
    { id: 'west', x: 62, y: G, to: 'hollow5', toPortal: 'east', mouth: 29, way: true, labelAt: 144 },
    { id: 'out', x: 1438, y: G, to: 'hollow_gate', toPortal: 'start', label: 'Exit', sealed: true, mouth: 29, way: true, bare: true, labelAt: 144 },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'alder', x: 860, y: G }],
};
