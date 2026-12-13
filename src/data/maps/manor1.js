import { lay } from '../climb.js';
import { MANOR_OUT, lurkAt, HEDGE, LAMP } from './kit.js';

// The Moonlit Garden (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): a tall
// garden in four tiers by height, climbed in a switchback. Each tier's fountain sleeps until its
// lantern is lit; then water pours down the wall into its basin and it keeps the waltz, three lilies
// on its rim opening one to a beat, and on three it jets up and carries whoever stands in the basin up
// to the next terrace (world/manor.js; the bots ride it too, world/nav.js). The Lantern Walk under
// rose arbours, the Rose Terrace of moonflowers and clipped topiaries, the Cascade with its bandstand
// where the instruments play themselves, the Front Steps under the manor's lit front, its door into the
// Portrait Gallery. (render/moongarden/)
export default {
  id: 'manor1', name: 'The Moonlit Garden', theme: 'manor', town: 'harbor', dungeon: 'manor', ownLight: true,
  ...lay({
    width: 1600, ground: 1000, by: 'y',
    ledges: [
      { x: 200, y: 830, w: 1320, noRope: true, style: 'mgTier' },
      { x: 120, y: 660, w: 1300, noRope: true, style: 'mgTier' },
      { x: 400, y: 490, w: 980, noRope: true, style: 'mgTier' },
    ],
    zones: [
      { name: 'The Lantern Walk', color: '#ffd88a', mobs: [] },
      { name: 'The Rose Terrace', color: '#ffb3cf', from: 840, mobs: [] },
      { name: 'The Cascade', color: '#8fd8e8', from: 670, mobs: [] },
      { name: 'The Front Steps', color: '#c9a6ff', from: 500, mobs: [] },
    ],
  }),
  height: 1080,
  look: {
    painted: 'moongarden', floor: 'painted', sky: ['#1a1640', '#3a3274', '#7a5aa0'], far: '#3a3070', mid: '#2e4a52', midTrim: '#9ad8a0', ...MANOR_OUT,
    material: 'manorhill', ropes: 'vine', clouds: false, stars: true, face: null, critters: [], props: [], light: 'manorhill',
  },
  deco: [],
  task: { kind: 'light', object: 'lantern', label: 'Light the garden lanterns' },
  // (`lantern`: which of the room's lanterns wakes it)
  fountains: [{ x: 1390, y: 1000, lantern: 0 }, { x: 290, y: 830, lantern: 1 }, { x: 1310, y: 660, lantern: 2 }],
  portals: [
    { id: 'out', x: 50, y: 1000, to: 'manor_gate', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 110, y: 1000, hidden: true },
    { id: 'east', x: 890, y: 490, to: 'manor2', toPortal: 'west', sealed: true, mouth: 29, labelAt: 120 },
  ],
  objects: [{ kind: 'lantern', x: 560, y: 1000 }, { kind: 'lantern', x: 1240, y: 830 }, { kind: 'lantern', x: 1170, y: 660 }],
  npcs: [],
  spawns: [
    // (2026-11-29: the garden's own residents, a pack a terrace, waiting as hedge balls and lamps)
    ...lurkAt('a', 900, 1000, HEDGE, LAMP, HEDGE),
    ...lurkAt('b', 760, 830, HEDGE, HEDGE, HEDGE),
    ...lurkAt('c', 640, 660, LAMP, HEDGE, LAMP),
    ...lurkAt('d', 640, 490, LAMP, HEDGE, LAMP),
  ],
};
