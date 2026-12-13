import { G, STAR_IN } from './kit.js';

// The Archive: a long hall of bookcases to the ceiling. Folio keeps it, very quietly.
export default {
  id: 'observatory4', name: 'The Archive', theme: 'observatory', town: 'crag', dungeon: 'observatory',
  width: 1800, height: 420, groundY: G,
  platforms: [{ x: 200, y: 300, w: 180 }, { x: 1420, y: 300, w: 180 }, { x: 830, y: 220, w: 140 }],
  ropes: [{ x: 900, top: 220, bottom: G }],
  look: { sky: ['#1e1436', '#3a2850', '#7a5a7a'], far: '#2a1e3e', mid: '#4a3456', midTrim: '#ffd36b', ...STAR_IN, skyline: 'archive' },
  portals: [
    { id: 'west', x: 40, y: G, to: 'observatory3', toPortal: 'east' },
    { id: 'east', x: 1760, y: G, to: 'observatory5', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'folio', x: 900, y: G }],
};
