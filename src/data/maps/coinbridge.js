// Coinbridge (remade from scratch 2026-12-16, docs/remakes/coinbridge.md). A town built along one enormous bridge that was
// never finished, because nobody could agree what the other half should cost. West to east: the bank and its wishing well,
// the Toll Gate (the toll has been argued down to nothing), the Auction House under its great gavel, Market Row's three
// leaning shops (stand on an awning: it throws you up to the roofs), Penny's Trade Hall (a till as big as a house: every
// shop's takings fly to it along wires in little brass cups), the Great Scales over the two middle arches, the Gilded Kettle
// (stand on its lid), the stove and the workshop, the Adventurers' Guild in what should have been the middle tower, and
// then the end, where the road just stops in the air.
//   The scales are the way up and down: a great gold coin rolls from end to end of their beam, so one pan sinks as the
// other rises. The west pan runs between the landing under the bridge and the street, the east pan between the street and
// the rooftops (`lift`, world/physics.js). The landing has the capsule machine, and after dark the Night Market.
// Painted by render/coinbridge/, which reads every position from here.
export default {
  id: 'coinbridge', plaza: 2230, fountain: false, name: 'Coinbridge', theme: 'harbor', isTown: true, town: 'coinbridge', world: { x: 40, y: 194 }, amb: 'port',
  stove: 2880,
  bench: 3010,
  workshed: true,
  // on the landing under the arches, by the Masked Moth
  gacha: 2345,
  width: 4100, height: 1290, groundY: 1040,
  underfoot: { floor: [[1900, 2560, 'wood'], [3860, 4100, 'grass'], 'stone'], gatetop: 'stone', awning: 'grass', shoproof: 'wood', tilltop: 'stone', gallery: 'wood', towertop: 'stone', pan: 'crystal', teasign: 'wood', kettlelid: 'crystal', bunshelf: 'wood', benchroof: 'wood', plankway: 'wood', guildtop: 'stone', scaffold: 'wood', deck: 'stone' },
  look: { painted: 'coinbridge', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, settle: false, noAmbient: true, rainbow: 0, critters: [], clouds: false, noFace: true, sky: ['#86b4ee', '#ffd8c8', '#ffe8b4'], far: '#b8b4e0', mid: '#e8c8c0', midTrim: '#c8946a', light: 'goldhour', propKeep: 1 },
  // the bank, the road up onto the bridge, the first arches, up onto the middle of its back; the landing under the two
  // great arches; down again; and off the end, the mattress barge moored underneath
  terrain: [[0, 1040], [420, 1040], [600, 960], [1180, 960], [1300, 900], [1900, 900], [1900, 1180], [2560, 1180], [2560, 900], [3070, 900], [3190, 960], [3860, 960], [3860, 1200], [4100, 1200]],
  walkSpan: [760, 1880],
  platforms: [
    // the street itself, over the two great arches
    { x: 1900, y: 900, w: 660, bare: true, art: 'deck', walkOn: true, noSpawn: true },
    // the Toll Gate's top
    { x: 622, y: 760, w: 148, bare: true, art: 'gatetop' },
    // Market Row: three awnings, three roofs
    { x: 1306, y: 826, w: 108, bare: true, art: 'awning', noSpawn: true }, { x: 1436, y: 826, w: 108, bare: true, art: 'awning', noSpawn: true }, { x: 1566, y: 826, w: 108, bare: true, art: 'awning', noSpawn: true },
    { x: 1304, y: 722, w: 112, bare: true, art: 'shoproof' }, { x: 1432, y: 688, w: 116, bare: true, art: 'shoproof' }, { x: 1566, y: 728, w: 108, bare: true, art: 'shoproof' },
    // the flat of the great till
    { x: 1716, y: 752, w: 144, bare: true, art: 'tilltop' },
    // the scales' long gallery, the floor under their beam
    { x: 1898, y: 690, w: 244, bare: true, art: 'gallery' }, { x: 2142, y: 620, w: 176, bare: true, art: 'towertop' },
    // the two pans
    { x: 1998, y: 886, w: 104, bare: true, art: 'pan', side: 'west', lift: { dy: 280, period: 15 }, noSpawn: true },
    { x: 2358, y: 606, w: 104, bare: true, art: 'pan', side: 'east', lift: { dy: 280, period: 15, down: true }, noSpawn: true },
    // the Gilded Kettle: its sign's beam, its lid
    { x: 2496, y: 650, w: 92, bare: true, art: 'teasign' }, { x: 2632, y: 730, w: 112, bare: true, art: 'kettlelid', noSpawn: true },
    // a shelf on the workshop's wall, over the stove's chimney: where the buns are kept warm
    { x: 2846, y: 748, w: 104, bare: true, art: 'bunshelf' },
    // the workshop's roof, the plank way across to the guild, its battlement
    { x: 2950, y: 674, w: 120, bare: true, art: 'benchroof' },
    { x: 3070, y: 674, w: 222, pts: [[3070, 674], [3106, 686], [3144, 693], [3181, 696], [3218, 697], [3256, 697], [3292, 694]], bare: true, art: 'plankway', noSpawn: true },
    { x: 3292, y: 694, w: 216, bare: true, art: 'guildtop' },
    // the scaffolding round the tower they never built
    { x: 3632, y: 876, w: 128, bare: true, art: 'scaffold' }, { x: 3656, y: 794, w: 104, bare: true, art: 'scaffold' }, { x: 3616, y: 712, w: 144, bare: true, art: 'scaffold' },
  ],
  ropes: [
    { x: 784, top: 760, bottom: 960, ladder: true },
    { x: 1930, top: 900, bottom: 1180, ladder: true, art: 'ladder:iron' }, { x: 2532, top: 900, bottom: 1180, ladder: true, art: 'ladder:iron' },
    { x: 2126, top: 620, bottom: 690, ladder: true },
    { x: 1868, top: 752, bottom: 900, ladder: true },
    // (up the guild's own corner: the roofs can be run from this end too)
    { x: 3280, top: 694, bottom: 960, ladder: true },
    { x: 3744, top: 712, bottom: 960, ladder: true },
  ],
  springs: [
    { x: 1360, y: 826, w: 108, sag: 4, up: 176, kind: 'painted', art: 'awning' }, { x: 1490, y: 826, w: 108, sag: 4, up: 190, kind: 'painted', art: 'awning' }, { x: 1620, y: 826, w: 108, sag: 4, up: 176, kind: 'painted', art: 'awning' },
    // the kettle's lid, when you stand on it
    { x: 2688, y: 730, w: 108, sag: 2, up: 240, kind: 'painted', art: 'kettlelid' },
    // off the end of the bridge: somebody moored a barge of mattresses there, after the third complaint
    { x: 3980, y: 1200, w: 236, sag: 6, up: 345, kind: 'painted', art: 'mattress' },
  ],
  // the long wire: hang on where the brass cups go, from the scales back to the gate
  ziplines: [{ x1: 2160, y1: 572, x2: 704, y2: 712, hang: 48 }],
  // The town's painted scenery (render/coinbridge/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'well', x: 316 },
    { kind: 'gate', x: 696 },
    { kind: 'auction', x: 966 },
    // Market Row: each with its own trade; the third can be yours (world/stall.js)
    { kind: 'shop', x: 1360, w: 112, trade: 'cheese', c: 'rose' },
    { kind: 'shop', x: 1490, w: 116, trade: 'hats', c: 'teal' },
    { kind: 'shop', x: 1620, w: 108, trade: 'yours', c: 'butter' },
    { kind: 'till', x: 1788 },
    { kind: 'scales', x: 2230 },
    // the Night Market, under the arches after dark; crates and sacks by day
    { kind: 'nightstall', x: 2166, trade: 'bottles' }, { kind: 'nightstall', x: 2446, trade: 'masks' },
    { kind: 'kettle', x: 2688 },
    { kind: 'guild', x: 3400 },
    { kind: 'unbuilt', x: 3696 },
    { kind: 'end', x: 3860 },
  ],
  // where the guild's people keep to (world/adventurers/bodies.js): [middle, width]
  guild: { kitchen: [3232, 60], hall: [3400, 180], yard: [3590, 110], terrace: [3200, 3800] },
  // Lamps on columns of old worn-out coins.
  lamps: [[196, 1040], [826, 960], [1128, 960], [2490, 900], [3540, 960]].map(([x, y]) => ({ x, y: y - 78, art: 'coinlamp' })),
  portals: [
    { id: 'start', x: 250, y: 1040, hidden: true },
    // The road back up to Sprout Village.
    { id: 'west', x: 80, y: 1040, to: 'sprout', toPortal: 'coin', label: 'Sprout Village', labelAt: 62, way: true, signed: true, wipe: ['#ffd9a8', '#fff6e4'], art: { kind: 'roadgate', words: ['SPROUT', 'VILLAGE'], light: '#e8f8b0' } },
    { id: 'inn', x: 2688, y: 900, to: 'coin_inn', toPortal: 'door', label: 'The Gilded Kettle', labelAt: 62, door: true, signed: true },
  ],
  npcs: [{ id: 'ledger', x: 1052 }, { id: 'penny', x: 1706 }, { id: 'moth', x: 2252 }, { id: 'halvard', x: 3312 }],
  zonesBy: 'x',
  zones: [
    { name: 'The Toll Gate', from: 0, color: '#5fae9c' },
    { name: 'Auction Arch', from: 800, color: '#c8506a' },
    { name: 'Market Row', from: 1240, color: '#e89a40' },
    { name: 'The Great Scales', from: 1900, color: '#d8a020' },
    { name: 'Kettle Corner', from: 2560, color: '#e0705a' },
    { name: "Guild's End", from: 3130, color: '#6a7cc8' },
  ],
  deco: [],
  spawns: [],
};
