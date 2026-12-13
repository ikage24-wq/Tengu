import { G, WHALE } from './kit.js';

// The Blowhole Deck: a pirate airship moored over the great blowhole. Captain Gale's ship.
export default {
  id: 'skywhale4', name: 'The Blowhole Deck', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
  width: 1700, height: 420, groundY: G,
  platforms: [{ x: 160, y: 300, w: 200 }, { x: 1340, y: 300, w: 200 }, { x: 620, y: 230, w: 120 }, { x: 960, y: 230, w: 120 }],
  ropes: [{ x: 260, top: 300, bottom: G }, { x: 1440, top: 300, bottom: G }, { x: 650, top: 230, bottom: G }, { x: 1050, top: 230, bottom: G }],
  look: { sky: ['#4a7ad0', '#8ab8f0', '#ffe0c0'], far: '#6a90d0', mid: '#98c0ec', midTrim: '#ffffff', ...WHALE, skyline: 'deck', material: 'dockwood' },
  geysers: [{ x: 850, w: 80, every: 9, up: 190 }],
  portals: [
    { id: 'west', x: 40, y: G, to: 'skywhale3', toPortal: 'east' },
    { id: 'east', x: 1660, y: G, to: 'skywhale5', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'gale', x: 850, y: G }],
};
