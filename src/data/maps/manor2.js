import { lay } from '../climb.js';
import { MANOR_IN, lurkAt, FRAME, ALCOVE, SEWING } from './kit.js';

// The Portrait Gallery (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): a
// tall wine-red hall on four floors round an open atrium, where the great family portrait hangs: the
// family of the house, each holding a keepsake (moon, rose, key, teacup; who holds which, new each
// run). Each of them has a portrait of their own, one on each floor, that turns through the
// keepsakes; set each to what they hold in the great portrait. A portrait checks itself a moment
// after it's last turned: right, the sitter smiles and it locks; wrong, they pout, a ghost maid steps
// out of the frame, and the picture jumbles (world/manor.js). Up the floors by red velvet bell-pull
// cords; across the atrium on big paintings gliding along their picture rails. (render/gallery/)
export default {
  id: 'manor2', name: 'The Portrait Gallery', theme: 'manor', town: 'harbor', dungeon: 'manor',
  ...lay({
    width: 1400, ground: 1120, by: 'y',
    ledges: [
      { x: 60, y: 940, w: 480, noRope: true, style: 'gbBalcony' }, { x: 860, y: 940, w: 480, noRope: true, style: 'gbBalcony' },
      { x: 60, y: 760, w: 480, noRope: true, style: 'gbBalcony' }, { x: 860, y: 760, w: 480, noRope: true, style: 'gbBalcony' },
      { x: 60, y: 580, w: 480, noRope: true, style: 'gbBalcony' }, { x: 860, y: 580, w: 480, noRope: true, style: 'gbBalcony' },
      // (the gliding paintings across the atrium, one on each floor)
      { x: 500, y: 940, w: 110, drift: { dx: 260, period: 9 }, style: 'gbGlider' },
      { x: 500, y: 760, w: 110, drift: { dx: 260, period: 10 }, style: 'gbGlider' },
      { x: 500, y: 580, w: 110, drift: { dx: 260, period: 9.5 }, style: 'gbGlider' },
    ],
    ropes: [{ x: 500, top: 940, bottom: 1120 }, { x: 900, top: 760, bottom: 940 }, { x: 110, top: 580, bottom: 760 }],
    zones: [
      { name: 'The Entrance Hall', color: '#c9a6ff', mobs: [] },
      { name: 'The Long Gallery', color: '#ffb3cf', from: 950, mobs: [] },
      { name: 'The Family Wing', color: '#ffd88a', from: 770, mobs: [] },
      { name: 'The Upper Landing', color: '#ffc8a0', from: 590, mobs: [] },
    ],
  }),
  height: 1160,
  look: { sky: ['#1e1426', '#3a1a30', '#5a2440'], far: '#3a1a30', mid: '#5a2440', midTrim: '#ffd36b', ...MANOR_IN, painted: 'gallery', floor: 'painted', ropes: 'velvet', ceiling: null, skyline: 'gallery', clouds: false, props: [] },
  task: { kind: 'light', object: 'portrait', label: 'Match the portraits to the family' },
  puzzle: true,
  portals: [
    { id: 'west', x: 50, y: 1120, to: 'manor1', toPortal: 'east' },
    { id: 'east', x: 1290, y: 580, to: 'manor3', toPortal: 'west', sealed: true },
  ],
  // (`slot`: which of the family it is, its place in the great portrait, left to right)
  objects: [
    { kind: 'portrait', slot: 0, x: 300, y: 1120 }, { kind: 'portrait', slot: 1, x: 1100, y: 940 },
    { kind: 'portrait', slot: 2, x: 300, y: 760 }, { kind: 'portrait', slot: 3, x: 1100, y: 580 },
  ],
  npcs: [],
  spawns: [
    // (2026-11-29: maids in picture frames, brides in candle alcoves, Pinsworth in his sewing box;
    // a pack a floor, swapping sides, clear of the portraits)
    ...lurkAt('a', 800, 1120, FRAME, ALCOVE, FRAME),
    ...lurkAt('b', 300, 940, SEWING, FRAME),
    ...lurkAt('c', 1100, 760, ALCOVE, SEWING),
    ...lurkAt('d', 330, 580, FRAME, SEWING, FRAME),
  ],
};
