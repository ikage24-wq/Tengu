import { lay } from '../climb.js';
import { FAIR_IN } from './kit.js';

// The Toy Workshop: the factory floor where the toys are made, conveyor belts on every floor.
// Madame Marionette waits among the half-built puppets.
export default {
  id: 'carnival5', name: 'The Toy Workshop', theme: 'carnival', town: 'grove', dungeon: 'carnival',
  ...lay({
    width: 1500, ground: 700, by: 'y',
    ledges: [{ x: 80, y: 600, w: 300 }, { x: 1120, y: 600, w: 300 }, { x: 520, y: 560, w: 460 }, { x: 680, y: 470, w: 140 }],
    zones: [{ name: 'The Workshop Floor', color: '#ffd36b', mobs: [] }, { name: 'The Gantries', color: '#c9a6ff', from: 620, mobs: [] }],
  }),
  look: { sky: ['#2a1e3a', '#4a3456', '#8a6a7a'], far: '#3a2a46', mid: '#5a4060', midTrim: '#ffd36b', ...FAIR_IN, skyline: 'workshop' },
  conveyors: [{ x1: 60, x2: 1440, y: 700, dir: 1 }, { x1: 520, x2: 980, y: 560, dir: -1 }],
  portals: [
    { id: 'west', x: 40, y: 700, to: 'carnival4', toPortal: 'east' },
    { id: 'east', x: 1460, y: 700, to: 'carnival6', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'marionetta', x: 760, y: 700 }],
};
