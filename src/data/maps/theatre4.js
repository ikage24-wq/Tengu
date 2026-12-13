import { G, STAGE } from './kit.js';

// Act III: Overtime (Chapter 9, the Queen's dream). The same office at a quarter to midnight, the
// monitors glowing, one lamp still on, the paperwork piled to the ceiling.
export default {
  id: 'theatre4', name: 'Act III: Overtime', theme: 'theatre', town: 'grove', dungeon: 'theatre',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 180, y: 300, w: 200 }, { x: 1220, y: 300, w: 200 }, { x: 720, y: 220, w: 160 }],
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { sky: ['#2a1a4a', '#5a3a7a', '#a07ab0'], far: '#3a2450', mid: '#5a3a6a', midTrim: '#ffd36b', ...STAGE, skyline: 'ballroom', painted: 'dreamovertime', islands: 'paperstack', clouds: false, props: [], ledgeProp: null, edges: null },
  portals: [
    { id: 'west', x: 40, y: G, to: 'theatre3', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'theatre5', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'mugboss', x: 800, y: G }],
};
