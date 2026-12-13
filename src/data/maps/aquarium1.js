import { lay } from '../climb.js';
import { SEA_LOOK, packAt } from './kit.js';

// The Coral Gate: down the palace's outer wall, floor by floor, from the surface gate to the sea
// floor. Bubble lifts carry you back up; three lantern corals to light on the way down. (Remade
// 2026-11-18: every floor a coral shelf on coral trunks rooted below; the palace wall behind with
// its towers, shell domes and lit portholes, the light from the surface slanting down.)
export default {
  id: 'aquarium1', name: 'The Coral Gate', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
  ...lay({
    width: 1600, ground: 1100, by: 'y',
    ledges: [
      { x: 40, y: 300, w: 700 }, { x: 900, y: 420, w: 660 }, { x: 100, y: 560, w: 760 },
      { x: 960, y: 700, w: 600 }, { x: 60, y: 840, w: 820 }, { x: 980, y: 960, w: 580 },
      { x: 1440, y: 280, w: 110 },
    ],
    zones: [
      { name: 'The Sea Floor', color: '#5ac8c8', mobs: [], look: { sky: ['#0e2e4e', '#1a4a6e', '#2a6a8a'] } },
      { name: 'The Coral Wall', color: '#ff9ab8', from: 900, mobs: [], look: { sky: ['#1a4a6e', '#2a6a8a', '#4a9ab0'] } },
      { name: 'The Surface Gate', color: '#9fe8ff', from: 520, mobs: [], look: { sky: ['#3a8ab0', '#6ab8d0', '#bfe6f0'] } },
    ],
  }),
  look: { painted: 'aquagate', sky: ['#1a4a6e', '#2a6a8a', '#4a9ab0'], far: '#1e5a7a', mid: '#2a7a8a', midTrim: '#ff9ab8', ...SEA_LOOK, material: 'seasand', islands: 'coral', props: [] },
  deco: [
    ['kelpclump', 200, 0, 1100], ['coralclump', 380, 0, 1100], ['shellpile', 700, 0, 1100], ['coralclump', 820, 1, 1100], ['kelpclump', 1300, 2, 1100], ['coralclump', 1460, 2, 1100],
    ['coralclump', 640, 2, 840], ['shellpile', 1400, 0, 960], ['kelpclump', 1060, 1, 700], ['shellpile', 200, 0, 560], ['coralclump', 1300, 1, 420],
  ],
  task: { kind: 'light', object: 'coral', label: 'Light the lantern corals' },
  updrafts: [{ x: 1500, w: 56, top: 280, bottom: 420, kind: 'bubbles' }, { x: 920, w: 56, top: 560, bottom: 1100, kind: 'bubbles' }],
  portals: [
    { id: 'out', x: 50, y: 300, to: 'tidepool_pier', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 120, y: 300, hidden: true },
    { id: 'east', x: 1540, y: 1100, to: 'aquarium2', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'coral', x: 300, y: 560 }, { kind: 'coral', x: 1200, y: 700 }, { kind: 'coral', x: 500, y: 1100 }],
  npcs: [],
  spawns: [
    ...packAt('a', 1200, 420, 'jellymaid', 'stardancer'),
    ...packAt('b', 560, 560, 'pearldiver', 'jellymaid', 'stardancer'),
    ...packAt('c', 420, 840, 'jellymaid', 'pearldiver', 'stardancer'),
    ...packAt('d', 1280, 960, 'stardancer', 'jellymaid'),
    ...packAt('e', 1060, 1100, 'pearldiver', 'jellymaid', 'stardancer'),
  ],
};
