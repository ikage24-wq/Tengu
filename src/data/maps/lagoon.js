// Lantern Lagoon (remade from scratch 2026-12-16, docs/remakes/lantern-lagoon.md). The wind stopped, the sea went as still as glass,
// and the fish swam off to the deep. An empty lagoon was more than anybody here could stand, so the lantern makers built
// the fish back: bamboo and paper, big as houses, with a light inside. People live in them. And the water's so still that
// there are two of everything (render/lanternlagoon/mirror.js).
//   West to east: the jetty where the Sea Biscuit ties up and the cove with its great shells (stand on the clam: it throws
//   you onto the conch), Mister Brine's tackle shop in a paper anglerfish, the moon bridge (its reflection finishes the
//   circle), the Unfinished Whale, Nori's pufferfish that swells up till the derby starts, Twin Noodles under an octopus
//   with a job for every arm, the aquarium in its nautilus, and up the rock, past a little light for every boat that ever
//   came home, the lighthouse.
//   The high road: conch, net loft, the angler's back, a ride on the paper ray over the moon bridge, along the whale's bare
//   ribs, a bounce off the puffer, the octopus, the hammock, the nautilus, up with the jellyfish, and over the long bridge of
//   lamps to the lighthouse's balcony.
export default {
  id: 'lagoon', plaza: 1580, fountain: false, name: 'Lantern Lagoon', theme: 'harbor', isTown: true, town: 'lagoon', music: 'lagoon',
  stove: 2450,
  gacha: 3658,
  width: 4100, height: 1010, groundY: 840,
  underfoot: { floor: [[0, 250, 'wood'], [250, 760, 'sand'], [760, 2720, 'wood'], [4030, 4100, 'wood'], 'stone'], conch: 'stone', netloft: 'wood', angler: 'cloud', ray: 'cloud', whale: 'cloud', rib: 'wood', fluke: 'cloud', puffer: 'cloud', tray: 'wood', octopus: 'cloud', hammock: 'cloud', nautilus: 'cloud', jelly: 'wood', lampline: 'wood', balcony: 'stone', gallery: 'stone' },
  look: { painted: 'lanternlagoon', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, settle: false, noAmbient: true, rainbow: 0, critters: [], clouds: false, noFace: true, homesSigned: true, sky: ['#8fc8d8', '#f4c8d0', '#ffe8d0'], far: '#b8b8dc', mid: '#e8b8c8', midTrim: '#c890b0', light: 'morning', propKeep: 1 },
  // the jetty, the cove with its tide pool, the boardwalk, the moon bridge, the boardwalk again, up the rock and down to the
  // deep water (`water`: the height of the still lagoon, everywhere)
  terrain: [[0, 840], [250, 840], [320, 846], [386, 846], [400, 858], [524, 858], [538, 843], [606, 843], [760, 840], [1230, 840], [1250, 830], [1270, 821], [1290, 813], [1310, 806], [1330, 800], [1350, 797], [1370, 796], [1390, 797], [1410, 800], [1430, 806], [1450, 813], [1470, 821], [1490, 830], [1510, 840], [2720, 840], [2870, 762], [2950, 762], [3126, 660], [3730, 660], [3948, 780], [4100, 780]],
  still: 870,
  walkSpan: [120, 2680],
  cottages: [],
  platforms: [
    // the conch's lip and its crown; the loft where the nets dry; the angler's back
    { x: 646, y: 764, w: 62, bare: true, art: 'conch' }, { x: 684, y: 690, w: 60, bare: true, art: 'conch' },
    { x: 778, y: 726, w: 104, bare: true, art: 'netloft' },
    { x: 926, y: 690, w: 118, bare: true, art: 'angler' },
    // the paper ray on its line, over the moon bridge and back
    { x: 1070, y: 692, w: 80, bare: true, art: 'ray', drift: { dx: 458, period: 15 }, noSpawn: true },
    // the Unfinished Whale: its head, five bare ribs, its tail
    { x: 1642, y: 680, w: 124, bare: true, art: 'whale' },
    { x: 1790, y: 682, w: 34, bare: true, art: 'rib' }, { x: 1846, y: 688, w: 34, bare: true, art: 'rib' }, { x: 1900, y: 699, w: 34, bare: true, art: 'rib' }, { x: 1952, y: 715, w: 32, bare: true, art: 'rib' }, { x: 2002, y: 734, w: 30, bare: true, art: 'rib' },
    { x: 2042, y: 716, w: 60, bare: true, art: 'fluke' },
    // Nori's puffer, the octopus's tray and its crown, the hammock, the nautilus
    { x: 2130, y: 720, w: 56, bare: true, art: 'puffer', noSpawn: true },
    { x: 2214, y: 732, w: 46, bare: true, art: 'tray' }, { x: 2264, y: 690, w: 110, bare: true, art: 'octopus' },
    { x: 2394, y: 722, w: 82, bare: true, art: 'hammock', noSpawn: true },
    { x: 2512, y: 700, w: 90, bare: true, art: 'nautilus' },
    // the jellyfish, up and down; the long bridge of lamps; the lighthouse's balcony and its gallery
    { x: 2636, y: 552, w: 72, bare: true, art: 'jelly', lift: { dy: 270, period: 14, down: true }, noSpawn: true },
    { x: 2738, y: 552, w: 524, pts: [[2738, 552], [2800, 560], [2868, 566], [2934, 569], [2999, 570], [3064, 569], [3130, 566], [3198, 560], [3262, 552]], bare: true, art: 'lampline', noSpawn: true },
    { x: 3262, y: 552, w: 176, bare: true, art: 'balcony' }, { x: 3288, y: 456, w: 124, bare: true, art: 'gallery' },
  ],
  ropes: [
    { x: 798, top: 726, bottom: 840, ladder: true }, { x: 1750, top: 680, bottom: 840, ladder: true },
    { x: 3286, top: 552, bottom: 660, ladder: true }, { x: 3398, top: 456, bottom: 552, ladder: true },
  ],
  springs: [
    { x: 572, y: 843, w: 44, sag: 2, up: 190, kind: 'painted', art: 'clam' },
    { x: 2158, y: 720, w: 54, sag: 5, up: 180, kind: 'painted', art: 'puffer' },
    { x: 2435, y: 722, w: 80, sag: 7, up: 172, kind: 'painted', art: 'hammock' },
  ],
  // The town's painted scenery (render/lanternlagoon/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    // what the way is made of, where it isn't boards: sand, red lacquer, rock
    { kind: 'beach', x0: 250, x1: 760 }, { kind: 'moonbridge', x0: 1230, x1: 1510 }, { kind: 'rock', x0: 2720, x1: 4030 },
    { kind: 'steamer', x: 96 },
    { kind: 'palm', x: 340 },
    { kind: 'pool', x: 462 },
    { kind: 'conch', x: 690 },
    { kind: 'angler', x: 996 },
    { kind: 'raypost', x: 1060 }, { kind: 'raypost', x: 1634 },
    { kind: 'carps', x: 1548 },
    { kind: 'whale', x: 1846 },
    { kind: 'puffer', x: 2158 },
    { kind: 'workbench', x: 1920 },
    { kind: 'octopus', x: 2320 },
    { kind: 'nautilus', x: 2556 },
    { kind: 'poems', x: 3208 },
    { kind: 'lighthouse', x: 3350 },
    { kind: 'larkhouse', x: 3516 },
  ],
  // Paper lanterns on bamboo along the boardwalk and up the rock.
  lamps: [[232, 840], [1206, 840], [2882, 762], [3142, 660], [3968, 780]].map(([x, y]) => ({ x, y: y - 62, c: '#ffc070', art: 'lantern' })),
  portals: [
    { id: 'start', x: 1580, y: 840, hidden: true },
    // Where the Sea Biscuit puts you ashore; Captain Bobbin sails you back (a sea road for the guide: world/routes.js).
    { id: 'pier', x: 178, y: 840, hidden: true, to: 'harbor', toPortal: 'ferry', ferry: true },
  ],
  npcs: [{ id: 'bobbin', x: 140 }, { id: 'brine', x: 994 }, { id: 'nori', x: 2064 }, { id: 'coral', x: 2296 }, { id: 'kelp', x: 3424 }],
  zonesBy: 'x',
  zones: [
    { name: 'Shell Cove', from: 0, color: '#ffc8a0' },
    { name: "Angler's Row", from: 766, color: '#4fa8b8' },
    { name: 'Lantern Square', from: 1370, color: '#f0b040' },
    { name: 'Noodle Deck', from: 2200, color: '#f07860' },
    { name: 'Lighthouse Point', from: 2730, color: '#8f8fe0' },
  ],
  deco: [],
  spawns: [],
};
