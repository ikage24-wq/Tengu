import { G, WHALE, packAt } from './kit.js';

// The Lung Gardens: a greenhouse of glowing ribs inside the whale, which breathes. Three air-blooms
// open only on the breath out.
export default {
  id: 'skywhale3', name: 'The Lung Gardens', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 200, y: 300, w: 280 }, { x: 1120, y: 300, w: 280 }, { x: 720, y: 220, w: 160 }],
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { sky: ['#3a5a8a', '#6a9ac8', '#c8e8f6'], far: '#4a6a98', mid: '#6a8ab8', midTrim: '#9fe8ff', ...WHALE, skyline: 'lungs', face: null, light: 'cave', critters: [] },
  task: { kind: 'light', object: 'airbloom', label: 'Tend the air-blooms' },
  breath: { period: 10, pull: 45 },
  portals: [
    { id: 'west', x: 40, y: G, to: 'skywhale2', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'skywhale4', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'airbloom', x: 320, y: 300 }, { kind: 'airbloom', x: 800, y: G }, { kind: 'airbloom', x: 1260, y: 300 }],
  npcs: [],
  spawns: [...packAt('a', 340, G, 'shepherdess', 'monk', 'harpist'), ...packAt('b', 1260, G, 'harpist', 'shepherdess', 'monk')],
};
