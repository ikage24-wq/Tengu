import { G, WHALE } from './kit.js';

// The Whale's Brow: the top of its head, open to the wind above the clouds.
export default {
  id: 'skywhale6', name: "The Whale's Brow", theme: 'skywhale', town: 'grove', dungeon: 'skywhale',
  width: 1800, height: 420, groundY: G,
  platforms: [
    { x: 160, y: 300, w: 160 }, { x: 560, y: 300, w: 140 }, { x: 1100, y: 300, w: 140 }, { x: 1480, y: 300, w: 160 },
    { x: 840, y: 220, w: 120 },
  ],
  ropes: [{ x: 900, top: 220, bottom: G }],
  look: { sky: ['#2a3a7a', '#7a6ac8', '#ffc8a0'], far: '#4a5aa0', mid: '#6a7ac0', midTrim: '#fff3a6', ...WHALE, skyline: 'brow', stars: true },
  gusts: { every: 13, dur: 2.5, push: 60 },
  portals: [
    { id: 'west', x: 40, y: G, to: 'skywhale5', toPortal: 'east' },
    { id: 'out', x: 1760, y: G, to: 'cloudcatch_pier', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'whalestorm', x: 900, y: G }],
};
