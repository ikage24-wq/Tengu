import { G, SUGAR_IN, packAt } from './kit.js';

// The Licorice Mine: tunnels under the valley, licorice beams overhead, and a long pit of hot
// caramel in the middle of the floor. Minecarts ride the rails across it; ledges run above.
export default {
  id: 'volcano2', name: 'The Licorice Mine', theme: 'candy', town: 'grove', dungeon: 'volcano',
  width: 2600, height: 420, groundY: G,
  platforms: [
    { x: 140, y: 300, w: 300 }, { x: 820, y: 300, w: 100, style: 'minecart', drift: { dx: 420, period: 7 } }, { x: 1440, y: 300, w: 100, style: 'minecart', drift: { dx: 420, period: 8 } },
    { x: 2100, y: 300, w: 360 }, { x: 1250, y: 220, w: 140 },
  ],
  ropes: [{ x: 1320, top: 220, bottom: G }],
  look: { sky: ['#3a1e2a', '#5a2e3e', '#8a4a5a'], far: '#3e2230', mid: '#5a3240', midTrim: '#ff7aa8', ...SUGAR_IN, painted: 'licoricemine', material: 'chocrock' },
  hotFloor: [[700, 1950]],
  portals: [
    { id: 'west', x: 40, y: G, to: 'volcano1', toPortal: 'east' },
    { id: 'east', x: 2560, y: G, to: 'volcano3', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [
    ...packAt('a', 360, G, 'chocoknight', 'jellyninja', 'chocoknight'),
    ...packAt('b', 300, 300, 'jellyninja', 'peppermint'),
    ...packAt('c', 2250, 300, 'peppermint', 'jellyninja'),
    ...packAt('d', 2250, G, 'chocoknight', 'peppermint', 'jellyninja'),
  ],
};
