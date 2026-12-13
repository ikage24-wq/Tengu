import { G, STAR_IN, packAt } from './kit.js';

// The Constellation Hall: a wide hall, five star lamps set in the pattern of a constellation (on
// the floor and on two balconies). Using one flips it and the lamps joined to it: light all five.
export default {
  id: 'observatory2', name: 'The Constellation Hall', theme: 'observatory', town: 'crag', dungeon: 'observatory',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 480, y: 300, w: 160 }, { x: 960, y: 300, w: 160 }, { x: 740, y: 220, w: 120 }],
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { sky: ['#14183e', '#2a2a66', '#5a4a96'], far: '#1e2050', mid: '#2e3070', midTrim: '#fff3a6', ...STAR_IN },
  task: { kind: 'light', object: 'starlamp', label: 'Light all five star lamps' },
  constellation: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]],
  portals: [
    { id: 'west', x: 40, y: G, to: 'observatory1', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'observatory3', toPortal: 'west', sealed: true },
  ],
  objects: [
    { kind: 'starlamp', x: 300, y: G }, { kind: 'starlamp', x: 560, y: 300 }, { kind: 'starlamp', x: 800, y: G },
    { kind: 'starlamp', x: 1040, y: 300 }, { kind: 'starlamp', x: 1300, y: G },
  ],
  npcs: [],
  spawns: [...packAt('a', 560, G, 'nebulawitch', 'mothlibrarian'), ...packAt('b', 1060, G, 'mothlibrarian', 'nebulawitch', 'meteorgolem')],
};
