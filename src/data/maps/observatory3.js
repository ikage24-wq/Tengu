import { lay } from '../climb.js';
import { STAR_IN, packAt } from './kit.js';

// The Weightless Reading Room: shelves floating far apart in a room with almost no weight to it.
// Every jump is long and floaty.
export default {
  id: 'observatory3', name: 'The Weightless Reading Room', theme: 'observatory', town: 'crag', dungeon: 'observatory',
  ...lay({
    width: 2400, ground: 700,
    ledges: [
      { x: 300, y: 560, w: 260 }, { x: 720, y: 450, w: 240 }, { x: 1120, y: 560, w: 260 }, { x: 1520, y: 440, w: 260 },
      { x: 1940, y: 540, w: 260 }, { x: 1000, y: 330, w: 200 }, { x: 2250, y: 380, w: 110 },
    ],
    zones: [{ name: 'The Quiet Stacks', color: '#c9b6ff', mobs: [] }, { name: 'The Floating Shelves', color: '#9fd8ff', from: 1200, mobs: [] }],
  }),
  look: { sky: ['#1a1440', '#3a2a6a', '#7a5aa8'], far: '#22184a', mid: '#3a2a66', midTrim: '#fff3a6', ...STAR_IN },
  lowGravity: 0.55,
  portals: [
    { id: 'west', x: 40, y: 700, to: 'observatory2', toPortal: 'east' },
    { id: 'east', x: 2360, y: 700, to: 'observatory4', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [
    ...packAt('a', 650, 700, 'mothlibrarian', 'nebulawitch', 'mothlibrarian'),
    ...packAt('b', 840, 450, 'geminighosts', 'mothlibrarian'),
    ...packAt('c', 1350, 700, 'meteorgolem', 'nebulawitch', 'meteorgolem'),
    ...packAt('d', 1650, 440, 'nebulawitch', 'geminighosts'),
    ...packAt('e', 2000, 700, 'meteorgolem', 'mothlibrarian', 'nebulawitch'),
  ],
};
