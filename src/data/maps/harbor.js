import { SPOT } from '../gathering.js';

// Pastel Harbor (remade from scratch 2026-12-16, docs/remakes/pastel-harbor.md; "Thieves' Honest Harbour" is the player's
// own pick, 2026-12-02). Why is the harbour pastel? Because the town is a black pirate fleet that painted itself baby
// colours to look innocent. The wind stopped and nobody can sail, so the town lives on the moored ships: every district is
// a ship, the houses are boats stood on end, the Harbor Office is a galleon's stern, the warehouse a great hull turned
// over. The paint goes only as high as the ladder went, and the old names show through the new ones.
// West to east: the landing (Clover Hills); THE FAIR TRADE (the Fish Market); THE GOOD DEED, moored a little higher
// (Harbor Square); LIGHT FINGERS, the one ship that never would be painted (the Moth Hall, Dancers' Alley); the boardwalk
// before THE HONEST MAIDEN, the biggest, half painted (the Galleon Bay); THE CLEAN HANDS (Marlowe's, the warehouse); the
// stone docks (the nets, the Sea Biscuit, Tidepool Pier, the lighthouse, Mossy Woods).
// Over it all runs the thieves' high road: stall roof, balconies, the net of things nobody has stolen (it bounces), yards
// and masts, the crow's nest, and a rope down to the warehouse. Painted by render/harbor/, which reads it all from here.
export default {
  id: 'harbor', plaza: 1216, name: 'Pastel Harbor', theme: 'harbor', isTown: true, town: 'harbor', job: 'thief', world: { x: 222, y: 206 }, amb: 'harbortown',
  // The town stove (data/cooking.js), the craft bench (data/crafting.js) in its workshop, the capsule machine.
  stove: 1474,
  bench: 1590,
  workshed: true,
  gacha: 2036,
  width: 4066, height: 1060, groundY: 1000,
  underfoot: { floor: [[176, 3440, 'wood'], 'stone'], boatroof: 'wood', balcony: 'wood', lootnet: 'wood', yard: 'wood', nest: 'wood', poop: 'wood', flagbridge: 'wood', shedroof: 'wood', mothyard: 'wood', boom: 'wood', deck: 'wood', gallery: 'wood', keel: 'wood', lightgallery: 'stone' },
  look: { painted: 'harbor', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, settle: false, noAmbient: true, rainbow: 0, critters: [], clouds: false, noFace: true, sky: ['#7fa6ea', '#ffc9bd', '#ffe6bf'], far: '#c8b8e0', mid: '#e8c8d8', midTrim: '#c8a0b8', light: 'morning', propKeep: 1 },
  terrain: [[0, 1000], [800, 1000], [870, 970], [1690, 970], [1760, 1000], [4066, 1000]],
  platforms: [
    // the Fish Market's roofs: the stall's rowing boat, the two boat houses' balconies
    { x: 516, y: 922, w: 148, bare: true, art: 'boatroof' }, { x: 376, y: 846, w: 108, bare: true, art: 'balcony' }, { x: 246, y: 770, w: 108, bare: true, art: 'balcony' },
    // the loot net slung between the house and the clock mast, the mast's yard and its tub
    { x: 520, y: 846, w: 324, pts: [[520, 846], [574, 856], [628, 862], [682, 864], [736, 862], [790, 856], [844, 846]], bare: true, art: 'lootnet', noSpawn: true },
    { x: 872, y: 774, w: 120, bare: true, art: 'yard' }, { x: 900, y: 692, w: 64, bare: true, art: 'nest' },
    // the Harbor Office's poop deck, the rope bridge of signal flags, the workshop's roof
    { x: 1000, y: 826, w: 172, bare: true, art: 'poop' },
    { x: 1172, y: 826, w: 344, pts: [[1172, 826], [1230, 836], [1290, 843], [1344, 845], [1398, 843], [1458, 836], [1516, 826]], bare: true, art: 'flagbridge', noSpawn: true },
    { x: 1516, y: 826, w: 148, bare: true, art: 'shedroof' },
    // the black ship's one long yard, and the Honest Maiden's boom reaching back for it
    { x: 1700, y: 780, w: 324, bare: true, art: 'mothyard' }, { x: 2064, y: 806, w: 70, bare: true, art: 'boom' },
    // THE HONEST MAIDEN: poop, main and fore decks, her yards, the crow's nest
    { x: 2130, y: 856, w: 146, bare: true, art: 'deck' }, { x: 2276, y: 912, w: 254, bare: true, art: 'deck' }, { x: 2530, y: 876, w: 110, bare: true, art: 'deck' },
    { x: 2148, y: 776, w: 104, bare: true, art: 'yard' }, { x: 2336, y: 828, w: 150, bare: true, art: 'yard' }, { x: 2356, y: 748, w: 108, bare: true, art: 'yard' }, { x: 2532, y: 796, w: 100, bare: true, art: 'yard' },
    { x: 2376, y: 668, w: 84, bare: true, art: 'nest' },
    // the definitely empty warehouse: the gallery over its doors, the flat of its keel
    { x: 3120, y: 918, w: 220, bare: true, art: 'gallery' }, { x: 3146, y: 838, w: 168, bare: true, art: 'keel' },
    // round the lighthouse's lamp
    { x: 3832, y: 784, w: 96, bare: true, art: 'lightgallery' },
  ],
  // the gangway up to the main deck, the ratlines to the crow's nest, the workshop's ladder, the lighthouse's
  ropes: [{ x: 2300, top: 912, bottom: 1000, ladder: true }, { x: 2446, top: 668, bottom: 912, ladder: true, art: 'ratlines' }, { x: 1648, top: 826, bottom: 970, ladder: true }, { x: 3880, top: 784, bottom: 1000, ladder: true, art: 'ladder:sky' }],
  springs: [
    // the loot net throws you back up
    { x: 682, y: 846, w: 300, sag: 20, up: 118, kind: 'painted', art: 'lootnet' },
    // the pink flower pot on the Maiden's deck is not a cannon
    { x: 2506, y: 912, up: 325, kind: 'painted', art: 'cannon' },
  ],
  // from the crow's nest over the Clean Hands to the warehouse's roof
  ziplines: [{ x1: 2436, y1: 620, x2: 3164, y2: 790, hang: 48 }],
  // The town's painted scenery (render/harbor/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    // the moored ships the town stands on, what they're called now and what they were called
    { kind: 'ship', x0: 216, x1: 800, name: 'THE FAIR TRADE', was: 'THE FINGERSMITH', c: 'mint' },
    { kind: 'ship', x0: 870, x1: 1690, name: 'THE GOOD DEED', was: 'GRAND LARCENY', c: 'butter' },
    { kind: 'ship', x0: 1760, x1: 1964, name: 'LIGHT FINGERS', c: 'tar' },
    { kind: 'ship', x0: 2808, x1: 3400, name: 'THE CLEAN HANDS', was: 'STICKY FINGERS', c: 'sky' },
    { kind: 'boathouse', x: 300, w: 124, h: 282, c: 'lilac', side: 'keel' },
    { kind: 'boathouse', x: 430, w: 112, h: 204, c: 'pink', side: 'open' },
    { kind: 'fishstall', x: 590 },
    { kind: 'clock', x: 932 },
    { kind: 'office', x: 1086 },
    { kind: 'fountain', x: 1268 },
    { kind: 'board', x: 1372 },
    { kind: 'mothhall', x: 1862 },
    { kind: 'bay', x0: 1964, x1: 2764 },
    { kind: 'galleon', x0: 2112, x1: 2690, name: 'THE HONEST MAIDEN', was: 'THE SNEAKY EEL' },
    // Slick's night market on her main deck: it opens after dark
    { kind: 'nightmarket', x: 2386 },
    { kind: 'fishnook', x: 2714 },
    { kind: 'boathouse', x: 2868, w: 100, h: 190, c: 'mint', side: 'open' },
    { kind: 'marlowehouse', x: 3000 },
    { kind: 'warehouse', x: 3230 },
    { kind: 'netrack', x: 3504 },
    { kind: 'berth', x: 3642 },
    { kind: 'lighthouse', x: 3880 },
  ],
  // Harbour lamps with moth-glass panes along the street; the moths come out with them.
  lamps: [164, 880, 1192, 1954, 2270, 3090].map((x) => ({ x, y: x === 880 || x === 1192 ? 890 : 920, art: 'harbor' })),
  portals: [
    { id: 'start', x: 1216, y: 970, hidden: true },
    { id: 'west', x: 74, y: 1000, to: 'meadow2', toPortal: 'east', labelAt: 62, way: true, signed: true, wipe: ['#ffe4c8', '#fff4ea'], art: { kind: 'ribgate', word: 'CLOVER HILLS', c: 'coral', light: '#fff0b0' } },
    { id: 'east', x: 3988, y: 1000, to: 'woods', toPortal: 'west', labelAt: 62, way: true, signed: true, wipe: ['#c8e8c0', '#f2fff0'], art: { kind: 'ribgate', word: 'MOSSY WOODS', c: 'mint', light: '#d6f2c4' } },
    // the pier arch out to Tidepool Pier (the Aquarium's gate), and where the Sea Biscuit sails from (talk to Bobbin)
    { id: 'pier', x: 3784, y: 1000, to: 'tidepool_pier', toPortal: 'west', label: 'Tidepool Pier', labelAt: 62, way: true, signed: true, wipe: ['#5a8ad8', '#ffd8c0'], art: { kind: 'pierarch', word: 'TIDEPOOL PIER', c: 'sky', light: '#cfeaff' } },
    { id: 'ferry', x: 3642, y: 1000, hidden: true, to: 'lagoon', toPortal: 'pier', ferry: true },
  ],
  npcs: [{ id: 'marlo', x: 724 }, { id: 'rook', x: 1150 }, { id: 'posy', x: 1372 }, { id: 'vex', x: 1916 }, { id: 'bobbin', x: 3642 }],
  // Its districts, west to east, each named as you walk in (the town rules).
  zonesBy: 'x',
  zones: [
    { name: 'Fish Market', from: 0, color: '#4fb89a' },
    { name: 'Harbor Square', from: 835, color: '#f0a040' },
    { name: "Dancers' Alley", from: 1725, color: '#8f6cc4' },
    { name: 'The Galleon Bay', from: 1964, color: '#f0789a' },
    { name: 'The Docks', from: 2780, color: '#4f9ae0' },
  ],
  deco: [],
  spawns: [],
  // the sea kelp drying on the net rack on the docks
  nodes: [{ ...SPOT.herb(1, 'sea_kelp'), x: 3504, y: 1000 }],
};
