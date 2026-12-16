import { SPOT } from '../gathering.js';

// Twilight Ruins (remade from scratch 2026-12-16, docs/remakes/twilight-ruins.md): the Moon Guard's castle. The war ended
// twenty years ago, nobody told the moon moths, and they still ring the dusk bell; and every time it rings, the castle
// remembers it was a castle: the fallen stones get up and go back where they were, the missing towers stand there in
// moonlight, the empty armour comes to attention. Then the note dies away, and it all sits down again. Painted
// (render/duskbell/, `painted: 'duskbell'`). West to east: the gate hill and its gatehouse (Brann's nine marks by the arch);
// the broken wall, and the one stone that can't find its place in it; the belfry; the moon temple, its dome in pieces on
// the ground, the Acolytes' wisp-light going up through the hole; the temple's own moon, lying in the crypt where it came
// down; the keep,
// its whole front fallen off, so you can see into every room; under it all the crypt, where the guard made up beds.
export default {
  id: 'ruins', name: 'Twilight Ruins', theme: 'ruins', town: 'grove', world: { x: 322, y: 90 }, perSpawn: 3,
  width: 3840, height: 1320, groundY: 1240,
  look: { painted: 'duskbell', floor: 'painted', ropes: 'painted', props: [], edges: null, clouds: false, drift: false, settle: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'lastlight', sky: ['#3c6288', '#d88c90', '#ffd08a'], far: '#b87a88', mid: '#7c5470', midTrim: '#e8a890', material: 'crypt', propKeep: 0.8 },
  zones: [
    { name: 'Sunken Crypt', from: Infinity, color: '#5d4a78' },
    { name: 'Temple Courtyard', from: 1000, color: '#c8744e' },
    { name: 'The Ramparts', from: 560, color: '#3c7c94' },
  ],
  // The gate hill, down to the outer yard, and down again under the courtyard into the crypt.
  terrain: [[0, 640], [640, 640], [1060, 900], [1400, 900], [1950, 1240], [3840, 1240]],
  platforms: [
    // along the top: the gatehouse's roof, what's left of the wall, the stone that's lost, the belfry
    { x: 90, y: 300, w: 430, bare: true, art: 'gatetop', noSpawn: true },
    { x: 560, y: 360, w: 340, bare: true, art: 'wall' }, { x: 940, y: 400, w: 260, bare: true, art: 'wall' },
    { x: 1240, y: 380, w: 86, bare: true, art: 'lost', noSpawn: true, drift: { dx: 194, period: 12 } },
    { x: 1560, y: 360, w: 240, bare: true, art: 'belfry', noSpawn: true },
    // over the dome
    { x: 1840, y: 410, w: 80, bare: true, art: 'hover', noSpawn: true },
    { x: 1950, y: 450, w: 100, bare: true, art: 'shoulder', noSpawn: true }, { x: 2090, y: 380, w: 220, bare: true, art: 'crown' }, { x: 2350, y: 450, w: 100, bare: true, art: 'shoulder', noSpawn: true },
    { x: 1910, y: 610, w: 580, bare: true, art: 'cornice' },
    // the buttress, two stones that stay up out of habit, the keep's three floors
    { x: 2490, y: 500, w: 200, bare: true, art: 'buttress' },
    { x: 2730, y: 490, w: 90, bare: true, art: 'hover', noSpawn: true }, { x: 2860, y: 475, w: 160, bare: true, art: 'buttress', noSpawn: true },
    { x: 3060, y: 460, w: 740, bare: true, art: 'keeptop' },
    { x: 3060, y: 680, w: 740, bare: true, art: 'keephall' },
    { x: 2960, y: 890, w: 640, bare: true, art: 'keeparms' },
    // the courtyard, and the stepping stones over the pit where its floor fell in
    { x: 1480, y: 870, w: 1080, bare: true, art: 'yard' },
    { x: 2600, y: 860, w: 100, bare: true, art: 'slab', noSpawn: true }, { x: 2740, y: 874, w: 100, bare: true, art: 'slab', noSpawn: true }, { x: 2874, y: 864, w: 70, bare: true, art: 'slab', noSpawn: true },
  ],
  // The guard's ladders; ivy; the bell's own rope.
  ropes: [
    { x: 470, top: 300, bottom: 640, ladder: true },
    { x: 1130, top: 400, bottom: 900 },
    { x: 1740, top: 360, bottom: 870 },
    { x: 1954, top: 610, bottom: 870 }, { x: 2012, top: 450, bottom: 610 }, { x: 2270, top: 380, bottom: 610 }, { x: 2446, top: 610, bottom: 870 },
    { x: 2070, top: 870, bottom: 1240 }, { x: 2520, top: 870, bottom: 1240 },
    { x: 3120, top: 460, bottom: 680, ladder: true }, { x: 3540, top: 680, bottom: 890, ladder: true }, { x: 3010, top: 890, bottom: 1240, ladder: true },
  ],
  // The Acolytes' wisp-light, up from their great censer through the hole in the dome (Up to ride it).
  updrafts: [{ x: 2190, w: 50, top: 340, bottom: 870, kind: 'wisplight' }],
  // The ruins' painted scenery (render/duskbell/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'orders', x: 316 }, { kind: 'armour', x: 424, k: 0 }, { kind: 'armour', x: 618, k: 1 },
    { kind: 'fountain', x: 1228 }, { kind: 'rota', x: 1352 },
    { kind: 'armour', x: 1532, y: 870, k: 2 }, { kind: 'censer', x: 2190, y: 870 }, { kind: 'cape', x: 2136, y: 380 }, { kind: 'nest', x: 2400, y: 450 },
    { kind: 'bed', x: 2160, k: 0 }, { kind: 'bed', x: 2300, k: 1 }, { kind: 'bed', x: 2440, k: 2 }, { kind: 'lightsout', x: 2610 },
    { kind: 'moonstone', x: 2780 }, { kind: 'letters', x: 3110 },
    { kind: 'armour', x: 3230, y: 890, k: 3 }, { kind: 'armour', x: 3310, y: 890, k: 4 }, { kind: 'rack', x: 3420, y: 890 },
    { kind: 'table', x: 3330, y: 680 }, { kind: 'chair', x: 3690, y: 680 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Moon Moth Bellringers in the crypt and
  // along the wall, Gargoyle Kids up on the roofs, Ruin Acolytes round their temple.
  spawnRule: {
    monsters: 24,
    ground: 7,
    zones: [
      { name: 'Sunken Crypt', mobs: ['boneknight', 'wisp', 'boneknight'] },
      { name: 'Temple Courtyard', from: 1000, mobs: ['wisp', 'gloombat'] },
      { name: 'The Ramparts', from: 560, mobs: ['gloombat', 'boneknight'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each where its kind belongs (layout.js sourcesOf).
  nodes: [
    { ...SPOT.herb(2, 'temple_mint'), x: 556, y: 640 }, { ...SPOT.herb(2, 'temple_mint'), x: 1870, y: 870 },
    { ...SPOT.wood(2), x: 1124, y: 900 }, { ...SPOT.ore(2), x: 2040, y: 1240 }, { ...SPOT.ore(2, { gem: 0.14 }), x: 3400, y: 1240 },
    { ...SPOT.fiber(2), x: 760, y: 360 }, { ...SPOT.night(2), x: 2340, y: 610 },
  ],
  portals: [
    { id: 'west', x: 130, y: 640, to: 'grove', toPortal: 'east', label: 'Moonleaf Grove', way: true, signed: true, wipe: ['#4a5a9a', '#dce4ff'], art: { kind: 'arch', peek: 'grove' } },
    { id: 'shrine', x: 3700, y: 460, to: 'shrine', toPortal: 'west', label: 'Fox Shrine Path', way: true, signed: true, wipe: ['#e8786a', '#ffe8dc'], art: { kind: 'arch', peek: 'shrine' } },
    { id: 'east', x: 3730, y: 1240, to: 'tea', toPortal: 'west', label: 'Tanuki Tea Terraces', way: true, signed: true, wipe: ['#8ac08a', '#f0f8e0'], art: { kind: 'arch', peek: 'tea' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the gate's torches, the great censer, the candles on the dinner table, the
  // lamps hung in the crypt.
  lamps: [
    { x: 64, y: 560, c: '#ffc878', art: 'torch' }, { x: 196, y: 560, c: '#ffc878', art: 'torch' }, { x: 2190, y: 838, c: '#ffe6b0', art: 'censer' },
    { x: 3330, y: 640, c: '#ffd890', art: 'table' }, { x: 2230, y: 1092, c: '#ffd090', art: 'lamp' }, { x: 2530, y: 1092, c: '#ffd090', art: 'lamp' }, { x: 3250, y: 1092, c: '#ffd090', art: 'lamp' },
  ],
  spirit: { x: 3180, y: 400 },
  habitats: { boneknight: { naps: true, home: { x: 2300, y: 1240 } }, wisp: { play: true }, gloombat: { play: true, naps: true } },
};
