import { G } from './kit.js';

// The Hollow Gate (remade 2026-11-18 for Chapter 3; art in render/hollowgate.js): where Windy
// Canyon ends at the foot of the oldest tree. You come in past the canyon's last sandstone wall; a
// giant root of the tree arches out of the ground (its top is the ledge, drawn by the root); Bramble keeps his post by his mushroom house; and the great tree rises off the top of
// the screen, its buttress roots framing the glowing doorway down into Rootwood Hollow. High on its
// bark it sleeps; when the night rumbles come it scrunches its eyes, and they're loudest here.
export default {
  id: 'hollow_gate', name: 'Hollow Gate', theme: 'forest', town: 'crag', world: { x: 168, y: 132 },
  width: 1200, height: 420, groundY: G,
  look: { painted: 'hollowgate', sky: ['#ffae86', '#e294b4', '#7a5aa4'], far: '#9a6a9a', mid: '#7a5a8a', midTrim: '#9a7aa8', shrooms: ['#7fe6d6', '#ffb0d0', '#ffd68a'], material: 'hollow', light: 'dusk', drift: 'spore', critters: ['firefly'], face: null, edges: null, props: ['tuft'], propKeep: 0.86 },
  // (The mound's top runs flat right under both of the root arch's feet.)
  terrain: [[0, G], [244, G], [316, G - 40], [644, G - 40], [712, G], [1200, G]],
  platforms: [{ x: 400, y: G - 120, w: 160, bare: true }],
  ropes: [],
  deco: [['canyonwalllow', 40, 0], ['signpost', 120], ['rootarch', 480], ['giantshroom', 720, 2], ['greattree', 1080]],
  portals: [
    // (Where you come back out of the Hollow: on the step by its door.)
    { id: 'start', x: 990, y: G, hidden: true },
    { id: 'south', x: 60, y: G, to: 'canyon', toPortal: 'hollow' },
    { id: 'door', x: 1080, y: G, to: 'hollow1', toPortal: 'start', label: 'Rootwood Hollow', dungeon: 'hollow', mouth: 29, labelAt: 108 },
  ],
  npcs: [{ id: 'bramble', x: 900 }],
  // (Night light from Bramble's lantern on its peg and the glowing doorway.)
  lamps: [{ x: 1010, y: 292, c: '#ffd68a' }, { x: 1080, y: 336, c: '#9fe8d8' }],
  spawns: [],
};
