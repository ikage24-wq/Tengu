import { lay } from '../climb.js';
import { FAIR_IN, packAt } from './kit.js';

// The Funhouse: a tall maze of crooked floors and springboards. Bounce up from floor to floor and
// pop the five prize balloons; the way out is at the top.
export default {
  id: 'carnival2', name: 'The Funhouse', theme: 'carnival', town: 'grove', dungeon: 'carnival',
  ...lay({
    width: 1300, ground: 1000, by: 'y',
    ledges: [
      { x: 80, y: 840, w: 500 }, { x: 760, y: 840, w: 460 }, { x: 300, y: 680, w: 700 },
      { x: 60, y: 520, w: 420 }, { x: 820, y: 520, w: 420 }, { x: 360, y: 360, w: 860 }, { x: 60, y: 260, w: 110 },
    ],
    zones: [
      { name: 'The Crooked Hall', color: '#ff9ab8', mobs: [] },
      { name: 'The Mirror Floors', color: '#c9a6ff', from: 760, mobs: [] },
      { name: 'The Top Floor', color: '#ffd36b', from: 440, mobs: [] },
    ],
  }),
  look: { sky: ['#3a1e5a', '#7a3a8a', '#e07ab0'], far: '#5a2a6a', mid: '#8a4a8a', midTrim: '#7fd8ff', ...FAIR_IN, skyline: 'funhouse' },
  task: { kind: 'light', object: 'prize', label: 'Pop the prize balloons' },
  springs: [{ x: 640, y: 1000, up: 170, kind: 'spring' }, { x: 380, y: 840, up: 170, kind: 'spring' }, { x: 900, y: 680, up: 170, kind: 'spring' }, { x: 300, y: 520, up: 170, kind: 'spring' }, { x: 110, y: 520, up: 270, kind: 'spring' }],
  portals: [
    { id: 'west', x: 40, y: 1000, to: 'carnival1', toPortal: 'east' },
    { id: 'east', x: 1180, y: 360, to: 'carnival3', toPortal: 'west', sealed: true },
  ],
  objects: [
    { kind: 'prize', x: 1100, y: 1000 }, { kind: 'prize', x: 200, y: 840 }, { kind: 'prize', x: 700, y: 680 },
    { kind: 'prize', x: 1100, y: 520 }, { kind: 'prize', x: 600, y: 360 },
  ],
  npcs: [],
  spawns: [
    ...packAt('a', 860, 1000, 'jackbox', 'marionette'),
    ...packAt('b', 960, 840, 'marionette', 'balloonseller', 'jackbox'),
    ...packAt('c', 450, 680, 'jackbox', 'marionette'),
    ...packAt('d', 960, 520, 'balloonseller', 'jackbox', 'marionette'),
    ...packAt('e', 900, 360, 'marionette', 'jackbox'),
  ],
};
