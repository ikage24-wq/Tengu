import { G, WHALE, packAt } from './kit.js';

// The Tail Docks: long docks built along the whale's tail, crates and moorings. The tail flips.
export default {
  id: 'skywhale1', name: 'The Tail Docks', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
  width: 2400, height: 420, groundY: G,
  platforms: [
    { x: 240, y: 300, w: 300 }, { x: 900, y: 300, w: 320 }, { x: 1600, y: 300, w: 300 },
    { x: 1180, y: 220, w: 140 }, { x: 2040, y: 300, w: 240 },
  ],
  ropes: [{ x: 390, top: 300, bottom: G }, { x: 1250, top: 220, bottom: G }, { x: 1750, top: 300, bottom: G }, { x: 2160, top: 300, bottom: G }],
  look: { sky: ['#5a9ae0', '#9fd0ff', '#fff0d8'], far: '#8ab8e8', mid: '#b8d8f6', midTrim: '#ffffff', ...WHALE, skyline: 'tail', material: 'dockwood' },
  task: { kind: 'light', object: 'mooring', label: 'Tie down the moorings' },
  tailflip: { every: 13, push: 150 },
  portals: [
    { id: 'out', x: 50, y: G, to: 'cloudcatch_pier', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 110, y: G, hidden: true },
    { id: 'east', x: 2360, y: G, to: 'skywhale2', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'mooring', x: 600, y: G }, { kind: 'mooring', x: 1060, y: 300 }, { kind: 'mooring', x: 2000, y: G }],
  npcs: [],
  spawns: [
    ...packAt('a', 420, G, 'kiterider', 'shepherdess'),
    ...packAt('b', 390, 300, 'gunner', 'kiterider'),
    ...packAt('c', 1060, 300, 'shepherdess', 'gunner'),
    ...packAt('d', 1300, G, 'kiterider', 'shepherdess', 'gunner'),
    ...packAt('e', 1750, 300, 'gunner', 'kiterider'),
    ...packAt('f', 1900, G, 'shepherdess', 'kiterider', 'gunner'),
  ],
};
