import { G, FAIR_IN } from './kit.js';

// The Big Top: a round ring of sawdust under the tent, two trapezes overhead, a balcony each side.
export default {
  id: 'carnival4', name: 'The Big Top', theme: 'carnival', town: 'grove', dungeon: 'carnival',
  width: 1500, height: 420, groundY: G,
  platforms: [{ x: 80, y: 300, w: 200 }, { x: 1220, y: 300, w: 200 }, { x: 680, y: 220, w: 140 }],
  ropes: [{ x: 750, top: 220, bottom: G }],
  look: { sky: ['#4a1e3a', '#8a2a4a', '#e05a6a'], far: '#5a2440', mid: '#8a3450', midTrim: '#ffd36b', ...FAIR_IN },
  trapezes: [450, 1050],
  portals: [
    { id: 'west', x: 40, y: G, to: 'carnival3', toPortal: 'east' },
    { id: 'east', x: 1460, y: G, to: 'carnival5', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'leonie', x: 760, y: G }],
};
