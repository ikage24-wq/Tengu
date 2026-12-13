import { G, STAGE } from './kit.js';

// The Convenience Store, 2 a.m. (Chapter 9, the Queen's dream). Fluorescent and humming, the
// fridges glowing along the back, rain on the street outside; shop shelving and drink crates.
export default {
  id: 'theatre5', name: 'The Convenience Store, 2 a.m.', theme: 'theatre', town: 'grove', dungeon: 'theatre',
  width: 1800, height: 420, groundY: G,
  platforms: [{ x: 160, y: 300, w: 180 }, { x: 800, y: 300, w: 200 }, { x: 1460, y: 300, w: 180 }, { x: 850, y: 220, w: 100, style: 'crates' }],
  ropes: [{ x: 900, top: 220, bottom: G }, { x: 250, top: 300, bottom: G }, { x: 1550, top: 300, bottom: G }],
  look: { sky: ['#1a1a24', '#2a2a3a', '#4a3a4a'], far: '#24202e', mid: '#3a3040', midTrim: '#ffd36b', ...STAGE, skyline: 'backstage', painted: 'dreamstore', islands: 'storeshelf', clouds: false, props: [], ledgeProp: null, edges: null },
  portals: [
    { id: 'west', x: 40, y: G, to: 'theatre4', toPortal: 'east' },
    { id: 'east', x: 1760, y: G, to: 'theatre6', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'noodledragon', x: 900, y: G }],
};
