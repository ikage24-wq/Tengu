import { G, SUGAR_IN, packAt } from './kit.js';

// The Candy Kitchen: a great kitchen on two floors around a bubbling cauldron. Four dispensers of
// candy; add exactly what the recipe asks, and the oven door opens.
export default {
  id: 'volcano3', name: 'The Candy Kitchen', theme: 'candy', town: 'grove', dungeon: 'volcano',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 200, y: 300, w: 300 }, { x: 1100, y: 300, w: 300 }, { x: 720, y: 220, w: 160, style: 'potrack' }],
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { sky: ['#4a2a3a', '#7a4a5a', '#c88a8a'], far: '#5a3040', mid: '#7a4656', midTrim: '#ffd36b', ...SUGAR_IN, skyline: 'kitchen', painted: 'candykitchen' },
  task: { kind: 'light', object: 'dispenser', label: 'Cook the recipe' },
  cauldron: { x: 800 },
  portals: [
    { id: 'west', x: 40, y: G, to: 'volcano2', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'volcano4', toPortal: 'west', sealed: true },
  ],
  objects: [
    { kind: 'dispenser', colour: 'red', x: 300, y: 300 }, { kind: 'dispenser', colour: 'yellow', x: 520, y: G },
    { kind: 'dispenser', colour: 'green', x: 1080, y: G }, { kind: 'dispenser', colour: 'blue', x: 1300, y: 300 },
  ],
  npcs: [],
  spawns: [...packAt('a', 300, G, 'lollipopwitch', 'peppermint', 'cottoncandy'), ...packAt('b', 1300, G, 'cottoncandy', 'jellyninja', 'lollipopwitch')],
};
