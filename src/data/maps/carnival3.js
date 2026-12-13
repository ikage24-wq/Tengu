import { G, FAIR_OUT, packAt } from './kit.js';

// The Coaster Yard: a long yard under the tracks, raised walkways all along it. The coaster runs
// the ground track on a timer, one way then back: when the rail lights up, get off it.
export default {
  id: 'carnival3', name: 'The Coaster Yard', theme: 'carnival', town: 'grove', dungeon: 'carnival',
  width: 2600, height: 420, groundY: G,
  platforms: [
    { x: 160, y: 300, w: 180 }, { x: 560, y: 300, w: 220 }, { x: 1000, y: 300, w: 200 }, { x: 1420, y: 300, w: 220 },
    { x: 1860, y: 300, w: 200 }, { x: 2280, y: 300, w: 180 }, { x: 1214, y: 220, w: 110 },
  ],
  ropes: [{ x: 1268, top: 220, bottom: G }],
  look: { sky: ['#1e2a5a', '#5a3a8a', '#ff8a8a'], far: '#3a3070', mid: '#5a4a90', midTrim: '#ff7aa8', ...FAIR_OUT, skyline: 'coaster', painted: 'coasteryard', islands: 'trestle', props: [], ledgeProp: null },
  coaster: { every: 9, speed: 520, damage: 180 },
  portals: [
    { id: 'west', x: 40, y: G, to: 'carnival2', toPortal: 'east' },
    { id: 'east', x: 2560, y: G, to: 'carnival4', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [
    ...packAt('a', 660, G, 'teddystrong', 'tindrummer'),
    ...packAt('b', 1100, 300, 'jackbox', 'tindrummer'),
    ...packAt('c', 1500, G, 'teddystrong', 'jackbox', 'tindrummer'),
    ...packAt('d', 1960, 300, 'tindrummer', 'teddystrong'),
    ...packAt('e', 2200, G, 'jackbox', 'teddystrong', 'jackbox'),
  ],
};
