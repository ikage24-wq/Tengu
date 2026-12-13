import { lay } from '../climb.js';
import { FAIR_OUT, packAt } from './kit.js';

// The Midway: a long avenue of stalls with the carousel in the middle. Its horses ride back and
// forth at two heights, carrying you up to the high stalls; wind the three music boxes.
export default {
  id: 'carnival1', name: 'The Midway', theme: 'carnival', town: 'grove', dungeon: 'carnival',
  ...lay({
    width: 2600, ground: 600,
    ledges: [
      { x: 900, y: 520, w: 90, style: 'pony', drift: { dx: 150, period: 6 } }, { x: 1460, y: 520, w: 90, style: 'pony', drift: { dx: 220, period: 7 } },
      { x: 1150, y: 440, w: 300, style: 'carousel' }, { x: 300, y: 500, w: 360 }, { x: 1900, y: 500, w: 420 }, { x: 2420, y: 400, w: 110, style: 'trestle' },
    ],
    zones: [
      { name: 'The Ticket Stalls', color: '#ff9ab8', mobs: [] },
      { name: 'The Carousel', color: '#ffd36b', from: 850, mobs: [] },
      { name: 'The Prize Booths', color: '#7fd8ff', from: 1800, mobs: [] },
    ],
  }),
  look: { sky: ['#2a2a6a', '#7a4aa8', '#ff9ab8'], far: '#4a3a8a', mid: '#6a4aa8', midTrim: '#ffd36b', ...FAIR_OUT, skyline: 'midway', painted: 'midway', islands: 'booth', props: [], ledgeProp: null },
  deco: [['popcorncart', 760], ['balloonstand', 1850, 2]],
  task: { kind: 'light', object: 'windbox', label: 'Wind the music boxes' },
  portals: [
    { id: 'out', x: 50, y: 600, to: 'carnival_gate', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 110, y: 600, hidden: true },
    { id: 'east', x: 2560, y: 600, to: 'carnival2', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'windbox', x: 480, y: 500 }, { kind: 'windbox', x: 1300, y: 440 }, { kind: 'windbox', x: 2100, y: 600 }],
  npcs: [],
  spawns: [
    ...packAt('a', 650, 600, 'musicballerina', 'balloonseller', 'musicballerina'),
    ...packAt('b', 1250, 600, 'tindrummer', 'musicballerina', 'tindrummer'),
    ...packAt('c', 2050, 500, 'balloonseller', 'tindrummer'),
    ...packAt('d', 1750, 600, 'musicballerina', 'tindrummer', 'balloonseller'),
  ],
};
