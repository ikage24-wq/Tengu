import { G, SUGAR } from './kit.js';

// The Crater: islands of rock candy in a lake of caramel, the sky glowing. Queen Bonbon stirs it.
export default {
  id: 'volcano6', name: 'The Crater', theme: 'candy', town: 'grove', dungeon: 'volcano',
  width: 1700, height: 420, groundY: G,
  platforms: [
    { x: 160, y: 300, w: 160 }, { x: 520, y: 300, w: 140 }, { x: 1040, y: 300, w: 140 }, { x: 1380, y: 300, w: 160 },
    { x: 790, y: 220, w: 120 },
  ],
  ropes: [{ x: 850, top: 220, bottom: G }],
  look: { sky: ['#5a1a2a', '#c84a4a', '#ffb06a'], far: '#7a2a2a', mid: '#a04040', midTrim: '#ffd36b', ...SUGAR, skyline: 'crater', material: 'rockcandy', critters: [], painted: 'crater', islands: 'rockpillar', props: [], ledgeProp: null },
  flood: { every: 18, warn: 3, last: 6, damage: 80, color: 'frosting', name: 'The frosting floods in!' },
  lateFlood: true,
  portals: [
    { id: 'west', x: 40, y: G, to: 'volcano5', toPortal: 'east' },
    { id: 'out', x: 1660, y: G, to: 'sugar_trail', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'bonbon', x: 850, y: G }],
};
