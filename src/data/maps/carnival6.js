import { G, FAIR_OUT } from './kit.js';

// The Ferris Wheel: the plaza under the great wheel, its parked cars to stand on. Queen Gearheart
// turns slowly at its foot.
export default {
  id: 'carnival6', name: 'The Ferris Wheel', theme: 'carnival', town: 'grove', dungeon: 'carnival',
  width: 1700, height: 420, groundY: G,
  platforms: [{ x: 240, y: 300, w: 90 }, { x: 560, y: 300, w: 90 }, { x: 1050, y: 300, w: 90 }, { x: 1370, y: 300, w: 90 }, { x: 800, y: 220, w: 100 }],
  // The wheel's spoke ladder, up to a car at its hub (the room's secret).
  ropes: [{ x: 850, top: 220, bottom: G }],
  look: { sky: ['#1a1a4a', '#4a2a7a', '#c86aa8'], far: '#2e2a66', mid: '#4a3a86', midTrim: '#ffd36b', ...FAIR_OUT, skyline: 'ferris', painted: 'ferriswheel', islands: 'gondola', props: [], ledgeProp: null },
  deco: [['popcorncart', 180], ['fairbench', 1250], ['balloonstand', 1530, 3]],
  // (Queen Gearheart's whack-a-mole holes: world/carnival.js.)
  holes: [400, 490, 725, 975, 1170, 1330],
  portals: [
    { id: 'west', x: 40, y: G, to: 'carnival5', toPortal: 'east' },
    { id: 'out', x: 1660, y: G, to: 'carnival_gate', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'gearheart', x: 850, y: G }],
};
