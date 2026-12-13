import { lay } from '../climb.js';
import { MANOR_IN, lurkAt, CUP, DUST } from './kit.js';

// The Library (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): four floors of
// shelves to the ceiling round a tall hall, rolling ladders on brass rails between them, a great round
// window at the top. The Reading Room (a fireplace, armchairs, green reading lamps, the globe), the
// Stacks, the Map Room's long walk across the hall, the Rare Books under the window. Three lost books
// flap about the shelves, each its own colour and sign: catch one as it settles and it follows you;
// carry it to its own glowing gap on a shelf (`gap`) and shelve it. Page storms blow across a floor
// from a window banging open: a book you carry is blown out of your hands unless you brace (hold
// Down). (world/manor.js; render/library/)
export default {
  id: 'manor4', name: 'The Library', theme: 'manor', town: 'harbor', dungeon: 'manor',
  ...lay({
    width: 1500, ground: 1100, by: 'y',
    ledges: [
      { x: 60, y: 920, w: 560, noRope: true, style: 'lbWalk' }, { x: 880, y: 920, w: 560, noRope: true, style: 'lbWalk' },
      { x: 200, y: 740, w: 1100, noRope: true, style: 'lbWalk' },
      { x: 60, y: 560, w: 580, noRope: true, style: 'lbWalk' }, { x: 860, y: 560, w: 580, noRope: true, style: 'lbWalk' },
    ],
    ropes: [
      { x: 560, top: 920, bottom: 1100, ladder: true }, { x: 300, top: 740, bottom: 920, ladder: true }, { x: 940, top: 740, bottom: 920, ladder: true },
      { x: 250, top: 560, bottom: 740, ladder: true }, { x: 1250, top: 560, bottom: 740, ladder: true },
    ],
    zones: [
      { name: 'The Reading Room', color: '#ffd88a', mobs: [] },
      { name: 'The Stacks', color: '#c9a6ff', from: 930, mobs: [] },
      { name: 'The Map Room', color: '#9ad8a0', from: 750, mobs: [] },
      { name: 'The Rare Books', color: '#8fd8e8', from: 570, mobs: [] },
    ],
  }),
  height: 1140,
  look: { sky: ['#1e140e', '#3a2618', '#4a3020'], far: '#3a2618', mid: '#4a3020', midTrim: '#ffd36b', ...MANOR_IN, painted: 'library', floor: 'painted', ropes: 'library', ceiling: null, skyline: 'library', clouds: false, props: [], light: 'library' },
  task: { kind: 'light', object: 'book', label: 'Shelve the lost books' },
  storms: true,
  portals: [
    { id: 'west', x: 40, y: 1100, to: 'manor3', toPortal: 'east' },
    { id: 'east', x: 1400, y: 560, to: 'manor5', toPortal: 'west', sealed: true },
  ],
  // (`sign`: which book it is, 0 the rose, 1 the moon, 2 the star; `gap`: where on the shelves it goes)
  objects: [
    { kind: 'book', sign: 0, x: 380, y: 920, dx: 60, period: 7, gap: [1180, 560] },
    { kind: 'book', sign: 1, x: 1080, y: 740, dx: 70, period: 8, gap: [180, 920] },
    { kind: 'book', sign: 2, x: 1000, y: 1100, dx: 60, period: 6.5, gap: [440, 740] },
  ],
  npcs: [],
  spawns: [
    // (2026-11-29: hermits in teacups by the fire and in the Map Room, maids in the dust on the
    // shelves; a pack a floor, clear of the books' gaps)
    ...lurkAt('a', 700, 1100, CUP, DUST, CUP),
    ...lurkAt('b', 1160, 920, DUST, CUP, DUST),
    ...lurkAt('c', 760, 740, CUP, DUST, CUP),
    ...lurkAt('d', 380, 560, DUST, CUP, DUST),
  ],
};
