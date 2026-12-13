import { G, WHALE, packAt } from './kit.js';

// The Spine Market: tents and stalls along the whale's spine, blowholes in the street, gusts.
export default {
  id: 'skywhale2', name: 'The Spine Market', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
  width: 2600, height: 420, groundY: G,
  platforms: [
    { x: 200, y: 300, w: 280 }, { x: 760, y: 300, w: 220 }, { x: 1240, y: 300, w: 240 }, { x: 1760, y: 300, w: 220 }, { x: 2200, y: 300, w: 260 },
    { x: 1300, y: 210, w: 120 },
  ],
  ropes: [{ x: 340, top: 300, bottom: G }, { x: 1360, top: 210, bottom: G }, { x: 2330, top: 300, bottom: G }],
  look: { sky: ['#4a8ad8', '#8ac8ff', '#ffe8d0'], far: '#7aa8e0', mid: '#a8ccf0', midTrim: '#ffd36b', ...WHALE, skyline: 'market' },
  gusts: { every: 11, dur: 3, push: 70 },
  geysers: [{ x: 700, w: 54, every: 6, up: 170 }, { x: 1700, w: 54, every: 7, up: 170 }],
  portals: [
    { id: 'west', x: 40, y: G, to: 'skywhale1', toPortal: 'east' },
    { id: 'east', x: 2560, y: G, to: 'skywhale3', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [
    ...packAt('a', 400, G, 'gunner', 'monk'),
    ...packAt('b', 340, 300, 'harpist', 'kiterider'),
    ...packAt('c', 1000, G, 'monk', 'harpist', 'gunner'),
    ...packAt('d', 1360, 300, 'kiterider', 'monk'),
    ...packAt('e', 2000, G, 'harpist', 'gunner', 'monk'),
    ...packAt('f', 2330, 300, 'monk', 'harpist'),
  ],
};
