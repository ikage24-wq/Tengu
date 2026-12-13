import { G, SUGAR_IN } from './kit.js';

// The Caramel Forge: a forge hall over cooling caramel, the anvil in the middle, bellows at the
// back. Toffee is hammering.
export default {
  id: 'volcano4', name: 'The Caramel Forge', theme: 'candy', town: 'grove', dungeon: 'volcano',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 180, y: 300, w: 200 }, { x: 1220, y: 300, w: 200 }, { x: 720, y: 220, w: 160, style: 'hangdeck' }],
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { sky: ['#4a1a1a', '#8a3a2a', '#e08a4a'], far: '#5a2420', mid: '#7a3a2a', midTrim: '#ffd36b', ...SUGAR_IN, skyline: 'forge', painted: 'caramelforge', material: 'toffeeflag' },
  portals: [
    { id: 'west', x: 40, y: G, to: 'volcano3', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'volcano5', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'toffee', x: 800, y: G }],
};
