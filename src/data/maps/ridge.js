import { SPOT } from '../gathering.js';

// Moonlit Ridge (remade from scratch 2026-12-06, docs/remakes/moonlit-ridge.md, the player's pick "B, Still Warm"):
// painted (render/moonlitridge/, `painted: 'moonlitridge'`), 3600 wide, zones by height. A frosty blue night ridge,
// rime on everything, except one ring on top: the fallen star's crater on Howling Rock still glows like an oven, and
// the whole pack has moved out of the den to sleep curled round it, on green grass with flowers out of season. West to
// east: the road up from Ember Crag; the Moonlit Meadow and the moon gate (Up to ride its moonbeam onto the lintel);
// the den hill, the empty den in its foot (one sulky wolf with a hot-water bottle), a rope up its west shoulder to its
// pine-grown top; the tor at Howling Rock's foot (a rope up it; the "don't toast marshmallows on the star" sign and a
// bucket of toasting sticks on top), a rope from it up the rock to the crown and the crater; past the rock, the path
// up to the Observatory. After the star goes home (Lumen's "Send It Home") the crater cools into a small star-shaped
// pool holding the new star's reflection, and the pack goes back to the den.
export default {
  id: 'ridge', name: 'Moonlit Ridge', theme: 'ridge', town: 'crag', world: { x: 246, y: 104 }, perSpawn: 3,
  width: 3600, height: 1140, groundY: 1100,
  // (what's underfoot (audio/listen.js groundOf): the frosty meadow and the hill are grass; the moon gate's lintel, the tor and the peak rock)
  underfoot: { floor: 'grass', hill: 'grass' },
  look: { painted: 'moonlitridge', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, faceAt: 0.32, sky: ['#1f2658', '#46509c', '#9a8ad6'], far: '#3c4688', mid: '#4f5aa2', midTrim: '#7a86d0', material: 'grove', propKeep: 0.8 },
  zones: [
    { name: 'Moonlit Meadow', from: Infinity, color: '#6a8ad0' },
    { name: 'Wolf Den', from: 900, color: '#8a7ab0' },
    { name: 'Howling Rock', from: 600, color: '#a8b8e0' },
  ],
  // (the meadow floor runs the whole way; the hill and the rock stand on it, their tops the ledges)
  terrain: [[0, 1100], [3600, 1100]],
  platforms: [
    { x: 640, y: 840, w: 240, bare: true, art: 'lintel', noSpawn: true },
    { x: 1300, y: 820, w: 950, bare: true, art: 'hill' },
    { x: 2340, y: 760, w: 280, bare: true, art: 'tor' },
    { x: 2600, y: 480, w: 640, bare: true, art: 'peak' },
  ],
  // Knotted ropes down the faces, each from a floor to a floor.
  ropes: [
    { x: 656, top: 840, bottom: 1100 }, { x: 1336, top: 820, bottom: 1100 },
    { x: 2362, top: 760, bottom: 1100 },
    { x: 2610, top: 480, bottom: 760 },
  ],
  // The moonbeam rising through the moon gate (Up to ride it onto the lintel).
  updrafts: [{ x: 760, w: 50, top: 790, bottom: 1100, kind: 'wisplight' }],
  // The ridge's painted scenery (render/moonlitridge/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'den', x: 1790 },
    { kind: 'crater', x: 2830, y: 480 },
    { kind: 'sign', x: 2460, y: 760 },
    { kind: 'bucket', x: 2566, y: 760 },
    { kind: 'pine', x: 250, s: 1.05 }, { kind: 'pine', x: 1195, s: 1.2 },
    { kind: 'pine', x: 1480, y: 820, s: 0.9 }, { kind: 'pine', x: 2110, y: 820, s: 1.1 },
    { kind: 'pine', x: 3330, s: 1 },
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay()), at least the old ridge's per
  // screen on the wider map: Lupinas on the meadow and round the den hill, Meteor Maidens up on Howling Rock.
  spawnRule: {
    monsters: 34,
    ground: 9,
    zones: [
      { name: 'Moonlit Meadow', mobs: ['lupina'] },
      { name: 'Wolf Den', from: 900, mobs: ['lupina', 'meteorgolem'] },
      { name: 'Howling Rock', from: 600, mobs: ['meteorgolem'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each on its painted place (render/moonlitridge/layout.js sourcesOf): moon thyme on the
  // meadow and on the hill, wood under the big meadow pine, silver on the hill's top, a gem seam on the crown, and
  // foxfire lilies on the tor that open at night.
  nodes: [
    { ...SPOT.herb(3, 'moon_thyme'), x: 470, y: 1100 }, { ...SPOT.wood(3), x: 1100, y: 1100 }, { ...SPOT.herb(3, 'moon_thyme'), x: 1640, y: 820 },
    { ...SPOT.ore(3), x: 1960, y: 820 }, { ...SPOT.night(3), x: 2050, y: 1100 }, { ...SPOT.ore(3, { gem: 0.16 }), x: 3150, y: 480 },
  ],
  portals: [
    { id: 'west', x: 60, y: 1100, to: 'crag', toPortal: 'ridge', way: true, signed: true, wipe: ['#ffa37e', '#ffecd2'], art: { kind: 'road', light: '#ffc89a' } },
    { id: 'observatory', x: 3530, y: 1100, to: 'observatory_steps', toPortal: 'west', label: 'Star Observatory', way: true, signed: true, wipe: ['#8a8ad8', '#e0d8ff'], art: { kind: 'path', light: '#ffe8a8' } },
  ],
  npcs: [],
  deco: [],
  // Night light only where something gives it: the crater's warmth, the den's glow, the Observatory path's lantern.
  lamps: [{ x: 2830, y: 440, c: '#ffc888', art: 'crater' }, { x: 1790, y: 1060, c: '#ffd6a0', art: 'den' }, { x: 3470, y: 1000, c: '#ffe8a8', art: 'lantern' }],
  spirit: { x: 1760, y: 700 },
  habitats: { lupina: { play: true, home: { x: 1790, y: 1100 } }, meteorgolem: { naps: true } },
};
