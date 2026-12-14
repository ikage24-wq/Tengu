import { SPOT } from '../gathering.js';

// Twilight Ruins (remade from scratch 2026-12-06, docs/remakes/twilight-ruins.md, the player's pick "A, Nobody Told
// Them"): painted (render/twilightruins/, `painted: 'twilightruins'`), 3400 wide. The old Moon Guard's fortress round
// the Moon Temple. The war ended twenty years ago and nobody told the Pangolin Sentries, so the ruin is still held with
// total seriousness (the surrender letter never came: it is stuck in a Gargoyle Kids' nest on the temple's gutter, the
// mailbag had a shiny buckle). You come in from Moonleaf Grove through the gatehouse at the top west (Brann's nine
// tally marks by its gate, the HALT! sign); the rampart steps down east past the watchtower (the bugler's lookout, a
// teacup on its parapet) to the sandbagged guard post; down in the courtyard the old Moon Temple, a fallen lintel
// wedged across its columns, the ridge walk on its roof the Temple Roof (where the Caped Candle stands), the
// Acolytes' wisp-light rising from their great censer up through it; the east wall and the last tower, the Fox Shrine
// Path off its top; under it all the crypt, the pangolins' barracks (DAYS WITHOUT INCIDENT: 7,300), out east to the
// Tanuki Tea Terraces.
export default {
  id: 'ruins', name: 'Twilight Ruins', theme: 'ruins', town: 'grove', world: { x: 322, y: 90 }, perSpawn: 3,
  width: 3400, height: 1280, groundY: 1240,
  look: { painted: 'twilightruins', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, light: 'dusk', sky: ['#5e4e9e', '#a888cc', '#f2c6d6'], far: '#9a88c8', mid: '#7a6aa8', midTrim: '#9a8ac0', material: 'crypt', propKeep: 0.8 },
  zones: [
    { name: 'Sunken Crypt', from: Infinity, color: '#5d5285' },
    { name: 'Temple Courtyard', from: 1000, color: '#4f95e0' },
    { name: 'The Ramparts', from: 560, color: '#c84f8a' },
  ],
  // (the crypt floor runs the whole way under it all; the walls, the temple and the towers stand on it, their tops
  // the ledges)
  terrain: [[0, 1240], [3400, 1240]],
  // Every ledge painted as what it is (by `art`): the gatehouse's wall walk, the rampart, the watchtower's lookout,
  // the guard post, the courtyard over the crypt, the fallen lintel across the temple's columns, the ridge walk on the
  // temple's roof (the Temple Roof), the east wall, the last tower.
  platforms: [
    { x: 0, y: 300, w: 660, bare: true, art: 'gatehouse', noSpawn: true },
    { x: 640, y: 440, w: 560, bare: true, art: 'rampart', mobs: ['boneknight'] },
    { x: 1040, y: 250, w: 150, bare: true, art: 'watchtower', noSpawn: true },
    { x: 1160, y: 600, w: 190, bare: true, art: 'post', noSpawn: true },
    { x: 1290, y: 900, w: 1220, bare: true, art: 'yard', mobs: ['wisp', 'wisp', 'gloombat'] },
    { x: 1510, y: 690, w: 680, bare: true, art: 'lintel' },
    { x: 1720, y: 380, w: 260, bare: true, art: 'ridge', mobs: ['gloombat'] },
    { x: 2490, y: 700, w: 420, bare: true, art: 'eastwall', mobs: ['gloombat', 'boneknight'] },
    { x: 2890, y: 420, w: 510, bare: true, art: 'tower', mobs: ['gloombat'] },
  ],
  // The sentries' ladders up the walls, and ropes in the temple and down holes in the courtyard into the crypt, each
  // from a floor to a floor.
  ropes: [
    { x: 650, top: 300, bottom: 440, ladder: true },
    { x: 1060, top: 250, bottom: 440, ladder: true },
    { x: 1194, top: 440, bottom: 600, ladder: true },
    { x: 1336, top: 600, bottom: 900, ladder: true },
    { x: 1420, top: 900, bottom: 1240 },
    { x: 1530, top: 690, bottom: 900 },
    { x: 2170, top: 690, bottom: 900 },
    { x: 2380, top: 900, bottom: 1240 },
    { x: 2500, top: 700, bottom: 900, ladder: true },
    { x: 2900, top: 420, bottom: 700, ladder: true },
  ],
  // The Acolytes' wisp-light, rising from their great censer up through the temple to its ridge walk (Up to ride it).
  updrafts: [{ x: 1850, w: 50, top: 330, bottom: 900, kind: 'wisplight' }],
  // The ruins' painted scenery (render/twilightruins/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'halt', x: 330, y: 300 },
    { kind: 'bugler', x: 1110, y: 250 },
    { kind: 'sandbags', x: 1265, y: 600 },
    { kind: 'cape', x: 1770, y: 380 },
    { kind: 'bunk', x: 470 }, { kind: 'bunk', x: 760 },
    { kind: 'board', x: 1040 },
    { kind: 'mailbox', x: 2760 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), the old ruins' per screen kept on
  // the wider map: Moon Moth Bellringers in the crypt and ringing along the ramparts (the pangolins' bugler on his tower), Gargoyle Kids on the walls and the
  // temple's roof, Ruin Acolytes round their temple and down in the crypt.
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
  // Its gathering spots, each on its painted place (render/twilightruins/layout.js sourcesOf): temple mint in a crack of
  // the gatehouse's wall walk and in the temple's garden bed, a young tree rooted in the rampart, an ore seam in the barracks wall
  // and a gem seam in the east crypt, the old banners' fibre on the east wall, moon lilies on the fallen lintel at night.
  nodes: [
    { ...SPOT.herb(2, 'temple_mint'), x: 520, y: 300 }, { ...SPOT.herb(2, 'temple_mint'), x: 2440, y: 900 },
    { ...SPOT.wood(2), x: 860, y: 440 }, { ...SPOT.ore(2), x: 600, y: 1240 }, { ...SPOT.ore(2, { gem: 0.14 }), x: 2960, y: 1240 },
    { ...SPOT.fiber(2), x: 2700, y: 700 }, { ...SPOT.night(2), x: 2060, y: 690 },
  ],
  portals: [
    { id: 'west', x: 110, y: 300, to: 'grove', toPortal: 'east', label: 'Moonleaf Grove', way: true, signed: true, wipe: ['#4a5a9a', '#dce4ff'], art: { kind: 'gate', light: '#ffd8a0' } },
    { id: 'shrine', x: 3320, y: 420, to: 'shrine', toPortal: 'west', label: 'Fox Shrine Path', way: true, signed: true, wipe: ['#e8786a', '#ffe8dc'], art: { kind: 'torii', light: '#ffb894' } },
    { id: 'east', x: 3320, y: 1240, to: 'tea', toPortal: 'west', label: 'Tanuki Tea Terraces', way: true, signed: true, wipe: ['#8ac08a', '#f0f8e0'], art: { kind: 'tunnel', light: '#ffe2a8' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the gate's torch, the watchtower's lantern, the great censer, the
  // barracks' lamp, the east wall's lantern, the shrine way's paper lantern.
  lamps: [
    { x: 202, y: 192, c: '#ffd8a0', art: 'torch' }, { x: 1170, y: 199, c: '#ffe2a8', art: 'lantern' }, { x: 1850, y: 850, c: '#ffe6b0', art: 'censer' },
    { x: 900, y: 1130, c: '#ffd6a0', art: 'barracks' }, { x: 2610, y: 649, c: '#ffd6a8', art: 'lantern' }, { x: 3378, y: 336, c: '#ffb894', art: 'shrine' },
  ],
  spirit: { x: 2660, y: 480 },
  habitats: { boneknight: { naps: true, home: { x: 760, y: 1240 } }, wisp: { play: true }, gloombat: { play: true, naps: true } },
};
