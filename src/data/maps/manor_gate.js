import { lay } from '../climb.js';
import { MANOR_OUT } from './kit.js';

// Manor Hill (rebuilt 2026-11-28 for the manor's rework, from the player's OK'd concept): the hill
// the party climbs to Lady Marigold's manor, in three tiers by height. The Lane, out of Mossy Woods
// along a moonlit stream and over the old humped stone bridge; a wide stone stair up to the Carriage
// Court on its ivy-hung retaining wall (the round fountain with its little stone lady holding a
// marigold, the pumpkin coach waiting a hundred years); a grand stair up to the Gate Terrace, where
// the tall iron gates with the gold heart crest stand between lantern piers, Mr. Pumpkins keeps the
// gate by his pumpkin-roofed lodge, and the manor looms behind against a huge moon. No monsters: the
// group meets here before a run. The gates swing open as you come up to them. (render/manorgate/)
export default {
  id: 'manor_gate', name: 'Manor Hill', theme: 'manor', town: 'harbor', world: { x: 262, y: 150 }, music: 'manor',
  ...lay({
    width: 1960, ground: 1000, by: 'x',
    // the lane (humped over the stream at the bridge), the first stair, the court, the grand stair, the terrace
    terrain: [[0, 1000], [240, 1000], [290, 994], [370, 990], [450, 994], [500, 1000], [620, 1000], [820, 830], [1220, 830], [1440, 640], [1960, 640]],
    ledges: [],
    zones: [
      { name: 'The Lane', color: '#c9a6ff', mobs: [] },
      { name: 'The Carriage Court', color: '#ffb36b', from: 820, mobs: [] },
      { name: 'The Gates', color: '#ffd88a', from: 1440, mobs: [] },
    ],
  }),
  height: 1090,
  look: {
    painted: 'manorgate', floor: 'painted', sky: ['#1e1846', '#4a3a88', '#b88cc4'], far: '#4a3a82', mid: '#5a4892', midTrim: '#c9a6ff', ...MANOR_OUT,
    material: 'manorhill', ropes: 'vine', clouds: false, stars: true, face: null, critters: [], props: [], light: 'manorhill',
  },
  deco: [],
  portals: [
    { id: 'start', x: 1600, y: 640, hidden: true },
    { id: 'south', x: 60, y: 1000, to: 'woods', toPortal: 'manor' },
    { id: 'door', x: 1680, y: 640, to: 'manor1', toPortal: 'start', label: 'Moonlit Manor', dungeon: 'manor', mouth: 29, labelAt: 196 },
  ],
  npcs: [{ id: 'pumpkins', x: 1545 }],
  spawns: [],
  nodes: [{ x: 560, y: 1000, kind: 'herb' }, { x: 870, y: 830, kind: 'night' }, { x: 1500, y: 640, kind: 'fiber' }],
};
