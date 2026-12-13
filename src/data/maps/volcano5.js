import { G, SUGAR } from './kit.js';

// The Gingerbread Ramparts: a long gingerbread wall-walk between candy towers, the volcano's cone
// rising behind. Gretel holds the wall.
export default {
  id: 'volcano5', name: 'The Gingerbread Ramparts', theme: 'candy', town: 'grove', dungeon: 'volcano',
  width: 2000, height: 420, groundY: G,
  platforms: [{ x: 160, y: 300, w: 160 }, { x: 900, y: 300, w: 200 }, { x: 1680, y: 300, w: 160 }, { x: 950, y: 220, w: 100 }],
  ropes: [{ x: 1000, top: 220, bottom: G }],
  look: { sky: ['#ff8a6a', '#ffb88a', '#ffe8c0'], far: '#c86a5a', mid: '#e08a6a', midTrim: '#ffffff', ...SUGAR, skyline: 'ramparts', material: 'gingerbread', painted: 'gingerwall', islands: 'turret', props: [], ledgeProp: null },
  portals: [
    { id: 'west', x: 40, y: G, to: 'volcano4', toPortal: 'east' },
    { id: 'east', x: 1960, y: G, to: 'volcano6', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'gretel', x: 1000, y: G }],
};
