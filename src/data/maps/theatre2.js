import { G, STAGE, packAt } from './kit.js';

// Act I: The Morning Train (Chapter 9, the Queen's dream: render/dreamsets.js). A packed commuter
// carriage, rocking on the rails, the town rushing past its windows; luggage racks along the walls,
// and when it lurches, bags tumble off them onto marked spots.
export default {
  id: 'theatre2', name: 'Act I: The Morning Train', theme: 'theatre', town: 'grove', dungeon: 'theatre',
  width: 2200, height: 420, groundY: G,
  platforms: [
    { x: 200, y: 300, w: 260 }, { x: 760, y: 300, w: 240 }, { x: 1320, y: 300, w: 240 },
    { x: 820, y: 220, w: 120 }, { x: 1380, y: 220, w: 120 }, { x: 1820, y: 300, w: 240 },
  ],
  ropes: [{ x: 880, top: 220, bottom: G }, { x: 1440, top: 220, bottom: G }, { x: 330, top: 300, bottom: G }],
  look: { sky: ['#ff8a6a', '#ffb08a', '#ffe0a0'], far: '#5a3a5a', mid: '#7a4a5a', midTrim: '#ffd36b', ...STAGE, skyline: 'pirate', painted: 'dreamtrain', islands: 'luggagerack', clouds: false, props: [], ledgeProp: null, edges: null },
  train: true,
  rocking: { period: 7, push: 55 },
  cannons: { every: 9, damage: 190, look: 'bags', call: 'Bags off the racks!', tip: 'Step out from under them!' },
  portals: [
    { id: 'west', x: 40, y: G, to: 'theatre1', toPortal: 'east' },
    { id: 'east', x: 2160, y: G, to: 'theatre3', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [
    ...packAt('a', 420, G, 'sleepysheep', 'paperdragon'),
    ...packAt('b', 330, 300, 'paperdragon', 'sleepysheep'),
    ...packAt('c', 880, 300, 'sleepysheep', 'paperdragon'),
    ...packAt('d', 1100, G, 'paperdragon', 'sleepysheep', 'paperdragon'),
    ...packAt('e', 1440, 300, 'sleepysheep', 'paperdragon'),
    ...packAt('f', 1800, G, 'paperdragon', 'sleepysheep', 'sleepysheep'),
  ],
};
