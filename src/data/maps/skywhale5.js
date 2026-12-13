import { G, WHALE } from './kit.js';

// The Barnacle Fortress: walls of shell and coral grown over the whale's back.
export default {
  id: 'skywhale5', name: 'The Barnacle Fortress', theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
  width: 1800, height: 420, groundY: G,
  platforms: [{ x: 160, y: 300, w: 180 }, { x: 800, y: 300, w: 200 }, { x: 1460, y: 300, w: 180 }, { x: 850, y: 220, w: 100 }],
  ropes: [{ x: 900, top: 220, bottom: G }, { x: 250, top: 300, bottom: G }, { x: 1550, top: 300, bottom: G }],
  look: { sky: ['#3a6ab0', '#7aa8e0', '#d8f0f0'], far: '#5a80b8', mid: '#7aa0c8', midTrim: '#ffd8e2', ...WHALE, skyline: 'fortress' },
  portals: [
    { id: 'west', x: 40, y: G, to: 'skywhale4', toPortal: 'east' },
    { id: 'east', x: 1760, y: G, to: 'skywhale6', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'matriarch', x: 900, y: G }],
};
