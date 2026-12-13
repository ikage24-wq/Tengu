import { lay } from '../climb.js';
import { SEA_LOOK, packAt } from './kit.js';

// The Kelp Gardens: a long swim through the palace gardens, the sea floor below and a path along
// the kelp tops above. Currents sweep a floor at a time; a bubble lift at the far end leads up to
// a hidden grotto. (Remade 2026-11-18: the upper path is sea rocks crowned with kelp, standing on
// boulder pillars; a kelp forest sways behind under the garden's glass dome.)
export default {
  id: 'aquarium2', name: 'The Kelp Gardens', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
  ...lay({
    width: 2800, ground: 700,
    ledges: [{ x: 300, y: 560, w: 500 }, { x: 950, y: 560, w: 600 }, { x: 1700, y: 560, w: 700 }, { x: 2640, y: 420, w: 120 }],
    zones: [
      { name: 'The Kelp Shallows', color: '#7fd8a8', mobs: [] },
      { name: 'The Seagrass Meadow', color: '#9fe8d8', from: 1400, mobs: [] },
    ],
  }),
  look: { painted: 'aquakelp', sky: ['#0e3a4a', '#1a5a5a', '#3a8a7a'], far: '#1a4a4a', mid: '#2a6a5a', midTrim: '#7fd8a8', ...SEA_LOOK, material: 'seasand', islands: 'kelprock', props: [] },
  deco: [
    ['kelpclump', 150, 0, 700], ['coralclump', 440, 0, 700], ['shellpile', 700, 0, 700], ['kelpclump', 880, 1, 700], ['coralclump', 1300, 1, 700],
    ['kelpclump', 1620, 2, 700], ['shellpile', 1900, 0, 700], ['coralclump', 2120, 2, 700], ['kelpclump', 2460, 0, 700],
  ],
  currents: [{ x1: 120, x2: 1350, y: 700, dir: 1, every: 7, last: 4 }, { x1: 1500, x2: 2600, y: 560, dir: -1, every: 8, last: 4 }],
  updrafts: [{ x: 2700, w: 56, top: 420, bottom: 700, kind: 'bubbles' }],
  portals: [
    { id: 'west', x: 40, y: 700, to: 'aquarium1', toPortal: 'east' },
    { id: 'east', x: 2560, y: 700, to: 'aquarium3', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [
    ...packAt('a', 700, 700, 'seahorseknight', 'stardancer', 'jellymaid'),
    ...packAt('b', 560, 560, 'octoscholar', 'seahorseknight'),
    ...packAt('c', 1250, 560, 'jellymaid', 'stardancer', 'octoscholar'),
    ...packAt('d', 1700, 700, 'seahorseknight', 'octoscholar', 'seahorseknight'),
    ...packAt('e', 2050, 560, 'stardancer', 'jellymaid', 'seahorseknight'),
  ],
};
