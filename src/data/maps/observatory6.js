import { G, STAR_OUT } from './kit.js';

// The Telescope Crown: the open dome at the top of the tower, the great telescope pointing straight
// up at stars that don't move. Astraea waits beneath it.
export default {
  id: 'observatory6', name: 'The Telescope Crown', theme: 'observatory', town: 'crag', dungeon: 'observatory',
  width: 1700, height: 420, groundY: G,
  platforms: [{ x: 240, y: 300, w: 90 }, { x: 560, y: 300, w: 90 }, { x: 1050, y: 300, w: 90 }, { x: 1370, y: 300, w: 90 }, { x: 800, y: 220, w: 100 }],
  // The telescope's ladder, up to its eyepiece (the room's secret).
  ropes: [{ x: 850, top: 220, bottom: G }],
  look: { sky: ['#06082a', '#1a1a5a', '#4a3a90'], far: '#121a4a', mid: '#1e2a66', midTrim: '#fff3a6', ...STAR_OUT, material: 'starstone', painted: 'starcrown', islands: 'gantry', props: [], ledgeProp: null, clouds: false },
  portals: [
    { id: 'west', x: 40, y: G, to: 'observatory5', toPortal: 'east' },
    { id: 'out', x: 1660, y: G, to: 'observatory_steps', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'astraea', x: 850, y: G }],
};
