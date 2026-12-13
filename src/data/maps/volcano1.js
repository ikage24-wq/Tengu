import { lay } from '../climb.js';
import { SUGAR, packAt } from './kit.js';

// The Gumdrop Valley: down from the ridge into a valley of gumdrop hills and up the far side.
// Sticky taffy pools in the low ground; three sugar crystals to gather.
export default {
  id: 'volcano1', name: 'The Gumdrop Valley', theme: 'candy', town: 'grove', dungeon: 'volcano',
  ...lay({
    width: 2600, ground: 680,
    terrain: [[0, 520], [400, 520], [400, 600], [680, 600], [680, 680], [1900, 680], [1900, 600], [2200, 600], [2200, 520], [2600, 520]],
    ledges: [{ x: 900, y: 620, w: 260 }, { x: 1420, y: 620, w: 260 }, { x: 1150, y: 540, w: 300 }, { x: 1240, y: 430, w: 120 }],
    zones: [
      { name: 'The Gumdrop Hills', color: '#ff9ab8', mobs: [] },
      { name: 'The Taffy Hollow', color: '#ffd36b', from: 680, mobs: [] },
      { name: 'The Far Slope', color: '#9ae66a', from: 1900, mobs: [] },
    ],
  }),
  look: { sky: ['#ff9ab8', '#ffc8a0', '#fff0c8'], far: '#e08aa8', mid: '#f0a8c0', midTrim: '#ffd36b', ...SUGAR, painted: 'gumdropvale', islands: 'wafer', material: 'cocoacake', props: [], ledgeProp: null },
  deco: [['lollipop', 250], ['gumdrop', 720], ['gumdrop', 1870], ['lollipop', 2300], ['gumdrop', 2420]],
  task: { kind: 'light', object: 'crystal', label: 'Gather the sugar crystals' },
  sticky: [{ x1: 760, x2: 1060, y: 680 }, { x1: 1500, x2: 1840, y: 680 }],
  portals: [
    { id: 'out', x: 50, y: 520, to: 'sugar_trail', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 110, y: 520, hidden: true },
    { id: 'east', x: 2550, y: 520, to: 'volcano2', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'crystal', x: 560, y: 600 }, { kind: 'crystal', x: 1300, y: 540 }, { kind: 'crystal', x: 2050, y: 600 }],
  npcs: [],
  spawns: [
    ...packAt('a', 300, 520, 'gummybear', 'cottoncandy'),
    ...packAt('b', 900, 680, 'gummybear', 'lollipopwitch', 'gummybear'),
    ...packAt('c', 1300, 680, 'cottoncandy', 'lollipopwitch', 'gummybear'),
    ...packAt('d', 1680, 680, 'lollipopwitch', 'gummybear', 'cottoncandy'),
    ...packAt('e', 2350, 520, 'gummybear', 'lollipopwitch'),
  ],
};
