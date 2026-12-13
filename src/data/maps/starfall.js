import { SPOT } from '../gathering.js';

// Starfall Heights (remade from scratch 2026-12-11 from the player's pick "C", The Moon, In for Repairs:
// render/starfall/, `painted: 'starfall'`): tall, zones by height. The real moon is in for repairs, up on two red
// jacks in a workshop under the night sky, the scaffold's decks all round it and two boards across its face. Its
// phases are painted on by hand: half of it wet dark paint, a dashed wet-paint phase line, a Bell-Cap Monk up the
// painter's ladder with a brush, the pots FULL, HALF, CRESCENT and NEW on the floor, a puddle of moon paint the
// Stormsong Frogs sit in. Twinkle stands in as the bulb in the open hatch on its front (TEMPORARY BULB); Airbloom Lambs
// polish the bright side from a cleaner's cradle. You come in from the Sky Garden at the west foot and climb the
// scaffold round the moon to stand on its crown, where the dream net's hook and the star lantern are and the Sky Whale
// swims over low; the Moon Terrace's door is on the loading deck high in the east, Cloudcatch Pier's at the east foot.
export default {
  id: 'starfall', name: 'Starfall Heights', theme: 'sky', music: 'starfall', town: 'grove', world: { x: 390, y: 34 }, perSpawn: 3,
  width: 3200, height: 2100, groundY: 2000,
  // (what's underfoot, by ledge (audio/listen.js groundOf): the scaffold's decks and boards are wood, the moon's crown
  // is moon rock; the workshop's floor is cloud)
  underfoot: { deck: 'wood', board: 'wood', crown: 'stone' },
  // (the cloud floor, flat wall to wall but for the shallow basin by the pier's gangway, where the pool of night
  // sky is: you step down into it to fish, and no monster walks there)
  // (its sides are little stairs of 6 px steps, the most a walker steps up: you walk in and out, monsters keep to
  // the floor they're on)
  terrain: [[0, 2000], [2860, 2000], [2860, 2006], [2868, 2006], [2868, 2012], [2876, 2012], [2876, 2018], [3024, 2018], [3024, 2012], [3032, 2012], [3032, 2006], [3040, 2006], [3040, 2000], [3200, 2000]],
  look: { painted: 'starfall', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, light: 'starfall', sky: ['#2a2660', '#5a4c9e', '#a890d8'], far: '#5a4f9e', mid: '#6a5fa8', midTrim: '#8a7cc8', propKeep: 0.8 },
  // (listed bottom first, each from its height up; the sky deepens toward the crown)
  zones: [
    { name: 'The Workshop Floor', from: Infinity, color: '#c8b8ff' },
    { name: 'The Scaffold', from: 1800, color: '#e8c088' },
    { name: "The Moon's Face", from: 1320, color: '#fff2c0' },
    { name: 'The Crown', from: 800, color: '#9a8ad8', look: { sky: ['#1e1a50', '#463c8a', '#8e78c8'] } },
  ],
  // The scaffold's decks round the moon, west and east, each on its posts; the two boards across the moon's face (the
  // lower one at the hatch's sill); the moon's flattened crown; the loading deck high in the east.
  platforms: [
    { x: 360, y: 1730, w: 680, bare: true, art: 'deck' }, { x: 2160, y: 1730, w: 680, bare: true, art: 'deck' },
    { x: 700, y: 1460, w: 520, bare: true, art: 'deck' }, { x: 1980, y: 1460, w: 520, bare: true, art: 'deck' },
    { x: 700, y: 1190, w: 1800, bare: true, art: 'board' },
    { x: 620, y: 920, w: 360, bare: true, art: 'deck' }, { x: 2220, y: 920, w: 360, bare: true, art: 'deck' },
    { x: 640, y: 650, w: 2060, bare: true, art: 'board' },
    { x: 1463, y: 392, w: 274, bare: true, art: 'crown', noSpawn: true },
    { x: 2600, y: 360, w: 540, bare: true, art: 'deck', noSpawn: true },
  ],
  // The scaffold ladders, deck to deck up both sides, the boards' ends on them; one up the moon's face to its crown, one
  // to the loading deck; and the painter's ladder up the dark side (the monk on it, render/starfall/residents.js).
  ropes: [
    { x: 400, top: 1730, bottom: 2000, ladder: true }, { x: 2800, top: 1730, bottom: 2000, ladder: true },
    { x: 1010, top: 1460, bottom: 1730, ladder: true }, { x: 2190, top: 1460, bottom: 1730, ladder: true },
    { x: 730, top: 1190, bottom: 1460, ladder: true }, { x: 2470, top: 1190, bottom: 1460, ladder: true },
    { x: 950, top: 920, bottom: 1190, ladder: true }, { x: 2250, top: 920, bottom: 1190, ladder: true },
    { x: 660, top: 650, bottom: 920, ladder: true }, { x: 2550, top: 650, bottom: 920, ladder: true },
    { x: 1478, top: 392, bottom: 650, ladder: true }, { x: 2620, top: 360, bottom: 650, ladder: true },
    { x: 2060, top: 650, bottom: 1190, ladder: true, painter: true },
  ],
  // The painted scenery (render/starfall/), each a thing the studio's Layout tool picks and drags: the moon (its middle
  // and radius; `paint`: how much of it is painted dark), its jacks, the hatch on its front, what stands on the floor,
  // the crown's hook and lantern, the lambs' cradle (riding between `top` and `bottom`) and the Sky Whale's way over.
  scenery: [
    { kind: 'moon', x: 1600, y: 976, r: 600, paint: 0.5 },
    { kind: 'jack', x: 1320 },
    { kind: 'jack', x: 1880 },
    { kind: 'hatch', x: 1600 },
    { kind: 'pots', x: 640 },
    { kind: 'puddle', x: 1600 },
    { kind: 'board', x: 2460 },
    { kind: 'timber', x: 2620 },
    { kind: 'hook', x: 1550, y: 392 },
    { kind: 'lantern', x: 1700, y: 392 },
    { kind: 'cradle', x: 1240, top: 760, bottom: 1080 },
    { kind: 'whale', y: 150 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()): Airbloom Lambs, Stormsong Frogs and
  // Windsock Albatrosses on the workshop floor, lambs, Sky Seahorses and albatrosses up the scaffold, Bell-Cap Monks,
  // seahorses and frogs on the moon's face, monks and Comet Goldfish up by the crown. None on the crown or the loading
  // deck, nor by the hatch, where Twinkle is.
  spawnRule: {
    monsters: 28,
    ground: 9,
    quiet: [[1600, 1190, 130]],
    zones: [
      { name: 'The Workshop Floor', mobs: ['shepherdess', 'harpist', 'windbird'] },
      { name: 'The Scaffold', from: 1800, mobs: ['shepherdess', 'kiterider', 'windbird'] },
      { name: "The Moon's Face", from: 1320, mobs: ['monk', 'kiterider', 'harpist'] },
      { name: 'The Crown', from: 800, mobs: ['starspirit', 'monk'] },
    ],
  },
  spawns: [],
  // Its gathering spots (render/starfall/layout.js sourcesOf): cloud cotton by the garden stair, star anise where the
  // phase paint spilled, moon rock knocked off under the moon (a glowing chip out at night), wood by the timber.
  nodes: [
    { ...SPOT.fiber(4), x: 240, y: 2000 }, { ...SPOT.herb(4, 'star_anise'), x: 900, y: 2000 },
    { ...SPOT.ore(4), x: 1130, y: 2000 }, { ...SPOT.ore(4, { gem: 0.3, night: true }), x: 2080, y: 2000 },
    { ...SPOT.wood(4), x: 2740, y: 2000 },
  ],
  portals: [
    { id: 'west', x: 60, y: 2000, to: 'sky', toPortal: 'starfall', label: 'Sky Garden', way: true, signed: true, wipe: ['#c8b8ff', '#fff4e0'], art: { kind: 'garden', light: '#fff0d0' } },
    { id: 'whale', x: 3140, y: 2000, to: 'cloudcatch_pier', toPortal: 'west', label: 'Cloudcatch Pier', way: true, signed: true, wipe: ['#9ad0f0', '#fff6e0'], art: { kind: 'pier', light: '#ffe8b0' } },
    { id: 'terrace', x: 2760, y: 360, to: 'terrace', toPortal: 'west', label: 'Moon Terrace', way: true, signed: true, wipe: ['#3a3184', '#f4eeff'], art: { kind: 'terrace', light: '#f0ecff' } },
  ],
  // Twinkle stands in the moon's hatch, as its bulb (`y`: on the board at its sill).
  npcs: [{ id: 'twinkle', x: 1600, y: 1190 }],
  // The work lamps strung under the decks and boards.
  lamps: [
    { x: 560, y: 1756, c: '#ffe8b0', art: 'bulb' }, { x: 2640, y: 1756, c: '#ffe8b0', art: 'bulb' },
    { x: 860, y: 1486, c: '#ffe8b0', art: 'bulb' }, { x: 2340, y: 1486, c: '#ffe8b0', art: 'bulb' },
    { x: 860, y: 1216, c: '#ffe8b0', art: 'bulb' }, { x: 2340, y: 1216, c: '#ffe8b0', art: 'bulb' },
    { x: 800, y: 946, c: '#ffe8b0', art: 'bulb' }, { x: 2400, y: 946, c: '#ffe8b0', art: 'bulb' },
    { x: 820, y: 676, c: '#ffe8b0', art: 'bulb' }, { x: 2380, y: 676, c: '#ffe8b0', art: 'bulb' },
    { x: 2880, y: 386, c: '#ffe8b0', art: 'bulb' },
    // (and Twinkle herself, the temporary bulb, lighting the hatch at night: her glow is render/starfall's)
    { x: 1600, y: 1130, c: '#fff0c0', art: 'hatch' },
  ],
  spirit: { x: 1600, y: 800 },
  // The lambs and the monks keep watch round the moon: the lambs by its bright side, the monks on its face; the frogs
  // sit in the moon-paint puddle.
  habitats: { windbird: { play: true }, kiterider: { play: true }, starspirit: {}, shepherdess: { home: { x: 1100, y: 1460 } }, monk: { home: { x: 1820, y: 1190 } }, harpist: { home: { x: 1600, y: 2000 } } },
  // Its flyers keep over the floors they live on (world/mobs.js).
  flyersStay: true,
};
