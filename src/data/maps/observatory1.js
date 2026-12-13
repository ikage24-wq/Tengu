import { lay } from '../climb.js';
import { STAR_OUT, packAt } from './kit.js';

// The Starlit Stair: up the tower's outside, a zig-zag of landings under the open sky. Meteor
// showers fall on the landings now and then; three star lamps to light on the way.
export default {
  id: 'observatory1', name: 'The Starlit Stair', theme: 'observatory', town: 'crag', dungeon: 'observatory',
  ...lay({
    width: 1500, ground: 1100, by: 'y',
    ledges: [
      { x: 700, y: 980, w: 700 }, { x: 80, y: 860, w: 700 }, { x: 760, y: 740, w: 660 }, { x: 100, y: 620, w: 660 },
      { x: 740, y: 500, w: 680 }, { x: 80, y: 380, w: 700, thick: 44 }, { x: 1300, y: 300, w: 110 },
    ],
    zones: [
      { name: 'The Tower Foot', color: '#c9b6ff', mobs: [] },
      { name: 'The Winding Stair', color: '#9fd8ff', from: 900, mobs: [] },
      { name: 'The Star Landing', color: '#fff3a6', from: 560, mobs: [] },
    ],
  }),
  look: { sky: ['#0e1440', '#2a2a7a', '#6a5ab0'], far: '#1e2a5a', mid: '#2e3a72', midTrim: '#fff3a6', ...STAR_OUT, painted: 'starstair', islands: 'starbalcony', props: [], ledgeProp: null },
  task: { kind: 'light', object: 'starlamp1', label: 'Light the star lamps' },
  meteors: { every: 10, damage: 170 },
  portals: [
    { id: 'out', x: 50, y: 1100, to: 'observatory_steps', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 110, y: 1100, hidden: true },
    { id: 'east', x: 140, y: 380, to: 'observatory2', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'starlamp1', x: 1200, y: 980 }, { kind: 'starlamp1', x: 300, y: 620 }, { kind: 'starlamp1', x: 1300, y: 500 }],
  npcs: [],
  spawns: [
    ...packAt('a', 700, 1100, 'cometcourier', 'starcarto', 'cometcourier'),
    ...packAt('b', 500, 860, 'starcarto', 'geminighosts'),
    ...packAt('c', 1050, 740, 'cometcourier', 'geminighosts', 'starcarto'),
    ...packAt('d', 500, 620, 'geminighosts', 'cometcourier'),
    ...packAt('e', 1000, 500, 'starcarto', 'cometcourier', 'geminighosts'),
  ],
};
