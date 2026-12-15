import { lay } from '../climb.js';
import { lurkAt, LANTERN, HEAP } from './kit.js';

// The Root Gate (rebuilt 2026-11-29 for the Hollow's remake, from the player's OK'd concept:
// render/rootgate/): the last climb before his heart, a tall cavern woven of his roots and lit amber
// by the sap below, four levels by height: the Sap Pools (when she breathes in her sleep the sap rises
// over the floor; sap lily pads float above it), the Root Stair, the Lantern Roots and the Gate Ledge,
// where the great heartwood door into his heart stands (sap lily pads bob on the sap below: render/rootgate/), his sentence carved round it with its last
// word still to come. The task: the three acorn keys, each the ball of a moss-stone guardian (the
// Bramble Bears); beat one and its ball cracks open on its key; walk over it and it flies to its
// keyhole in the door. A spore lift rises up the right side.
export default {
  id: 'hollow5', name: 'The Root Gate', theme: 'hollow', town: 'crag', dungeon: 'hollow',
  ...lay({
    width: 1600, ground: 1040, by: 'y',
    ledges: [
      { x: 560, y: 380, w: 480, noRope: true, style: 'rgShelf' },
      { x: 120, y: 560, w: 420, noRope: true, style: 'rgShelf' }, { x: 1060, y: 560, w: 480, noRope: true, style: 'rgShelf' },
      { x: 420, y: 740, w: 340, noRope: true, style: 'rgShelf' }, { x: 900, y: 700, w: 300, noRope: true, style: 'rgShelf' },
      { x: 80, y: 820, w: 280, noRope: true, style: 'rgShelf' }, { x: 1240, y: 820, w: 300, noRope: true, style: 'rgShelf' },
    ],
    ropes: [
      { x: 600, top: 380, bottom: 740 }, { x: 960, top: 380, bottom: 700 },
      { x: 480, top: 560, bottom: 740 }, { x: 1140, top: 560, bottom: 700 },
      { x: 200, top: 560, bottom: 820 }, { x: 1400, top: 560, bottom: 820 },
      { x: 300, top: 820, bottom: 1040 }, { x: 1300, top: 820, bottom: 1040 }, { x: 700, top: 740, bottom: 1040 },
    ],
    zones: [
      { name: 'The Sap Pools', color: '#ffc870', mobs: [] },
      { name: 'The Root Stair', color: '#e8c08a', from: 900, mobs: [] },
      { name: 'The Lantern Roots', color: '#ffd98a', from: 640, mobs: [] },
      { name: 'The Gate Ledge', color: '#9fd88a', from: 460, mobs: [] },
    ],
  }),
  height: 1080,
  look: { sky: ['#2a1e2a', '#4a2e22', '#8a5226'], far: '#4a2e22', mid: '#6a4428', midTrim: '#ffc870', painted: 'rootgate', floor: 'painted', islands: 'rgShelf', ropes: 'root', ceiling: null, props: [], clouds: false, critters: ['firefly'], light: 'rootgate', drift: false },
  task: { kind: 'keys', label: 'Find the acorn keys', count: 3 },
  flood: { every: 24, warn: 3, last: 7, damage: 40, name: 'She breathes in... the sap rises!' },
  updrafts: [{ x: 1500, w: 60, top: 560, bottom: 1040, kind: 'spores' }],
  portals: [
    { id: 'west', x: 40, y: 1040, to: 'hollow4', toPortal: 'east' },
    // (the heartwood door itself: render/rootgate/ draws it, shut and open)
    { id: 'east', x: 800, y: 380, to: 'hollow6', toPortal: 'west', sealed: true, bare: true, door: true, labelAt: 210 },
  ],
  objects: [],
  npcs: [],
  // (Mother Alder's minions since 2026-12-01: Lucette the lullaby firefly, and since 2026-12-15 the
  // Magpie Keykeeper, the mob `cobnut`, who wears the keys on a ribbon: each drops one, three for the gate)
  // (each disguised too: a magpie in its heap of acorns and treasure, its tail sticking out; Lucette as one of the room's
  // lantern pods, her glowing feelers peeking out; render/hollowlurk.js)
  spawns: [
    ...lurkAt('a', 1000, 1040, LANTERN, HEAP, LANTERN),
    ...lurkAt('b', 1050, 700, LANTERN, LANTERN),
    ...lurkAt('c', 330, 560, HEAP, LANTERN, LANTERN),
    ...lurkAt('d', 1300, 560, LANTERN, HEAP, LANTERN),
  ].map((sp) => (sp.mob === 'cobnut' ? { ...sp, key: true } : sp)),
};
