import { SPOT } from '../gathering.js';

// Mossy Woods (remade from scratch 2026-12-02, docs/remakes/mossy-woods.md, the player's pick "B, Sad Is Catching"):
// painted (render/woods/, `painted: 'woods'`), 2800 wide. The woods nearest the Whispering Glade have caught its
// sadness (Chapter 5: "sad is catching"). West to east on the forest floor: the root arch from Pastel Harbor; the
// west mossy giant tree (its branches step up round the trunk, a ladder up it, the root arch to Manor Hill on its
// canopy); the poetry sign ("SAD POETRY READINGS NIGHTLY"); the weeping willow in the middle, sobbing theatrically,
// its hanging strands the climbs, its tears running into a pond (a quiet fishing bank); a line of hankies drying; the
// east mossy giant tree (the root arch to the Glade on its canopy, the gecko's twig past it); the root arch to
// Moonleaf Grove. Rope bridges join the three crowns. Zones by height.
export default {
  id: 'woods', name: 'Mossy Woods', theme: 'forest', town: 'harbor', world: { x: 254, y: 166 }, perSpawn: 2,
  width: 2800, height: 1040, groundY: 1000,
  // (what's underfoot (audio/listen.js groundOf): the forest floor and the willow's top are grass; branches, canopy decks, limbs, bridges, twig and dock wood)
  underfoot: { branch: 'wood', canopy: 'wood', limb: 'wood', bridge: 'wood', twig: 'wood', dock: 'wood' },
  look: { painted: 'woods', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], sky: ['#bfe8d0', '#e4f6dc', '#f4fbe8'], far: '#b4dcc0', mid: '#94cca4', midTrim: '#6cbc72', light: 'noon', propKeep: 0.8 },
  zones: [
    { name: 'Forest Floor', from: Infinity, color: '#4f9e55' },
    { name: 'Branchways', from: 900, color: '#8a6656' },
    { name: 'Canopy', from: 580, color: '#3f9a7a' },
  ],
  // The tear pond sunk into the floor east of the willow: shallow, its banks soft, you wade through it.
  terrain: [[0, 1000], [1660, 1000], [1712, 1026], [1888, 1026], [1940, 1000], [2800, 1000]],
  water: [{ x1: 1690, x2: 1910, y: 1010, kind: 'pond', noWade: true }],
  // Every ledge painted as what it is (render/woods/layout.js): the giant trees' branches (each grows from its
  // trunk, crossing it so the trunk's ladder stops at every one) and canopy decks, the willow's top limb and side
  // limbs, the rope bridges joining the crowns, the gecko's twig.
  platforms: [
    { x: 540, y: 880, w: 280, bare: true, art: 'branch' }, { x: 300, y: 760, w: 280, bare: true, art: 'branch' }, { x: 540, y: 640, w: 280, bare: true, art: 'branch' },
    { x: 250, y: 520, w: 420, bare: true, art: 'canopy' },
    { x: 1180, y: 520, w: 440, bare: true, art: 'willowtop' },
    { x: 1130, y: 760, w: 220, bare: true, art: 'limb' }, { x: 1450, y: 760, w: 220, bare: true, art: 'limb' },
    { x: 670, y: 520, w: 510, bare: true, art: 'bridge' }, { x: 1620, y: 520, w: 510, bare: true, art: 'bridge' },
    { x: 1960, y: 880, w: 300, bare: true, art: 'branch' }, { x: 2220, y: 760, w: 280, bare: true, art: 'branch' }, { x: 1960, y: 640, w: 300, bare: true, art: 'branch' },
    { x: 2130, y: 520, w: 420, bare: true, art: 'canopy' },
    // the gecko's twig, half hidden past the east crown (the map's secret: a mount, data/mounts.js)
    { x: 2562, y: 508, w: 56, bare: true, art: 'twig' },
    // a little plank fishing dock off the tear pond's east bank (level with it; a quiet nook no monster walks)
    { x: 1830, y: 1000, w: 104, bare: true, walkOn: true, art: 'dock' },
  ],
  // The ladders up the giant trees' trunks (a stretch between each branch and the next), and the willow's hanging
  // strands (from its top limb to its side limbs, and from those to the floor).
  ropes: [
    ...[[880, 1000], [760, 880], [640, 760], [520, 640]].map(([top, bottom]) => ({ x: 560, top, bottom, ladder: true })),
    ...[[880, 1000], [760, 880], [640, 760], [520, 640]].map(([top, bottom]) => ({ x: 2240, top, bottom, ladder: true })),
    { x: 1240, top: 520, bottom: 760 }, { x: 1560, top: 520, bottom: 760 }, { x: 1160, top: 760, bottom: 1000 }, { x: 1640, top: 760, bottom: 1000 },
  ],
  // The woods' painted scenery (render/woods/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'oak', x: 560, s: 1, seed: 3 },
    { kind: 'willow', x: 1400, top: 470 },
    { kind: 'oak', x: 2240, s: 1, seed: 8 },
    { kind: 'poetrysign', x: 960 },
    { kind: 'hankyline', x0: 1672, y0: 768, x1: 1960, y1: 888 },
    ...[[140, 'moss'], [420, 'leaves'], [700, 'toadstool'], [880, 'stones'], [1300, 'leaves'], [1560, 'puddle'], [2000, 'moss'], [2160, 'toadstool'], [2420, 'leaves'], [2640, 'stones']].map(([x, kind]) => ({ kind, x })),
  ],
  // Its monsters spawn by the field rule from its own floors (data/climb.js lay(), worked out below with the other
  // maps): 22 points, today's monsters per screen kept on the wider map.
  spawnRule: {
    monsters: 22,
    zones: [
      { name: 'Forest Floor', mobs: ['mosstort', 'mossowlet'] },
      { name: 'Branchways', from: 900, mobs: ['mossowlet', 'mosstort'] },
      { name: 'Canopy', from: 580, mobs: ['redpanda', 'mossowlet'] },
    ],
  },
  spawns: [],
  // Its gathering spots, each on its painted place (layout.js sourcesOf).
  nodes: [
    { ...SPOT.ore(2), x: 260, y: 1000 }, { ...SPOT.wood(2), x: 1060, y: 1000 }, { ...SPOT.herb(2, 'chanterelle'), x: 2060, y: 1000 },
    { ...SPOT.fiber(2), x: 400, y: 760 }, { ...SPOT.honey(2), x: 1200, y: 760 }, { ...SPOT.wood(2), x: 2060, y: 880 },
    { ...SPOT.night(2), x: 2300, y: 520 },
  ],
  // A bouncy mushroom on the floor springs you up onto the west tree's first branch.
  springs: [{ x: 760, y: 1000, up: 170, kind: 'shroom' }],
  // Each door a root arch, painted by the woods (`art`: its opening, the view through it, its light). The canopy
  // doors stand on their canopy decks with room either side, clear of the trunks' ladders.
  portals: [
    { id: 'west', x: 40, y: 1000, to: 'harbor', toPortal: 'east', way: true, signed: true, wipe: ['#ffe4c8', '#fff4ea'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'harbor', light: '#ffe0c0' } },
    { id: 'east', x: 2760, y: 1000, to: 'grove', toPortal: 'west', way: true, signed: true, wipe: ['#c8b8e8', '#f0e8ff'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'grove', light: '#e0d0ff' } },
    { id: 'manor', x: 330, y: 520, to: 'manor_gate', toPortal: 'south', label: 'Moonlit Manor', way: true, signed: true, wipe: ['#a898d8', '#e8e0f8'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'manor', light: '#d8c8ff' } },
    { id: 'glade', x: 2470, y: 520, to: 'glade', toPortal: 'west', label: 'Whispering Glade', way: true, signed: true, wipe: ['#bfe0ff', '#eef8ff'], art: { kind: 'rootarch', open: [-24, -74, 24], arch: 18, peek: 'glade', light: '#cfe8ff' } },
  ],
  npcs: [],
  deco: [],
  // Firefly jars hung under the canopy decks.
  lamps: [{ x: 420, y: 552, art: 'jar' }, { x: 1320, y: 552, art: 'jar' }, { x: 2380, y: 552, art: 'jar' }],
  spirit: { x: 1400, y: 430 },
  finds: [{ x: 2590, y: 508, mount: 'gecko', say: 'It scurried up your arm and settled on your shoulder.' }],
  habitats: { mossowlet: { naps: true }, mosstort: { play: true, naps: true, home: { x: 1060, y: 1000 } }, redpanda: { naps: true } },
};
