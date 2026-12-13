import { G, STAGE } from './kit.js';

// The Final Curtain: Her Flat (Chapter 9, the Queen's dream). Two in the morning, rain on the
// window, Mr. Prickles on the sill, the calendar with Monday circled; her bookshelf, wardrobe,
// fridge and loft bed to climb, a shelf on the wall.
export default {
  id: 'theatre6', name: 'The Final Curtain: Her Flat', theme: 'theatre', town: 'grove', dungeon: 'theatre',
  width: 1800, height: 420, groundY: G,
  platforms: [
    { x: 160, y: 300, w: 160, style: 'bookshelf' }, { x: 560, y: 300, w: 140, style: 'wardrobe' }, { x: 1100, y: 300, w: 140, style: 'fridge' }, { x: 1480, y: 300, w: 160, style: 'loftbed' },
    { x: 840, y: 220, w: 120, style: 'wallshelf' },
  ],
  ropes: [{ x: 900, top: 220, bottom: G }],
  look: { sky: ['#140e2a', '#2a1a4a', '#5a2a5a'], far: '#1e1434', mid: '#3a1e44', midTrim: '#ffd36b', ...STAGE, skyline: 'greatstage', painted: 'dreamflat', material: 'parquet', clouds: false, props: [], ledgeProp: null, edges: null },
  portals: [
    { id: 'west', x: 40, y: G, to: 'theatre5', toPortal: 'east' },
    { id: 'out', x: 1760, y: G, to: 'theatre_row', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'monday', x: 1000, y: G }],
};
