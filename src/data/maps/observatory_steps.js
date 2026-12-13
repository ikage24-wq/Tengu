import { G, STAR_OUT } from './kit.js';

// The Observatory Steps: the top of Moonlit Ridge, where a tower that only appears on clear nights
// stands against the stars. Professor Lumen has the key. (Its makeover 2026-11-20,
// render/gateart.js: the Great Telescope on its carved pedestal, its deck to stand on and its tube
// sweeping the sky; a brass orrery turning; the professor's stargazing tent and crate desk.)
export default {
  id: 'observatory_steps', name: 'Observatory Steps', theme: 'observatory', town: 'crag', world: { x: 232, y: 92 }, music: 'observatory',
  // (A little wider since 2026-11-21: its far end is the way down to Moonleaf Grove.)
  width: 1360, height: 420, groundY: G,
  look: { sky: ['#0e1440', '#2a2a7a', '#6a5ab0'], far: '#1e2a5a', mid: '#2e3a72', midTrim: '#fff3a6', ...STAR_OUT, painted: 'stargate', islands: 'starbalcony', props: [], ledgeProp: null },
  // The telescope's deck (drawn with it).
  platforms: [{ x: 346, y: G - 80, w: 148, bare: true }],
  ropes: [],
  deco: [['signpost', 160], ['greatscope', 420, 0], ['orrery', 640, 0], ['startent', 820, 0], ['stararch', 1070]],
  lamps: [{ x: 420, y: 350 }, { x: 640, y: 290 }, { x: 800, y: 350 }],
  portals: [
    { id: 'start', x: 640, y: G, hidden: true },
    { id: 'west', x: 50, y: G, to: 'ridge', toPortal: 'observatory' },
    { id: 'door', x: 1070, y: G, to: 'observatory1', toPortal: 'start', label: 'Star Observatory', dungeon: 'observatory' },
    { id: 'grove', x: 1310, y: G, to: 'grove', toPortal: 'observatory', label: 'Moonleaf Grove' },
  ],
  npcs: [{ id: 'lumen', x: 860 }],
  spawns: [],
};
