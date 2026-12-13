import { G, MANOR_OUT } from './kit.js';

// The Moonlit Rooftop: the slate roof under a moon far too big, chimneys to stand on, a
// weathervane at the top. Lady Marigold is waiting, and at a little tea table by the far chimney
// her one guest, Elder Sakura, who got lost in her ballroom on festival night (render/manor.js).
export default {
  id: 'manor6', name: 'The Moonlit Rooftop', theme: 'manor', town: 'harbor', dungeon: 'manor', ownLight: true,
  width: 1600, height: 420, groundY: G,
  platforms: [
    { x: 230, y: 296, w: 74 }, { x: 560, y: 300, w: 74 }, { x: 966, y: 300, w: 74 }, { x: 1296, y: 296, w: 74 },
    { x: 760, y: 220, w: 80 },
  ],
  // The weathervane's pole, up to the little platform at its foot (the room's secret).
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { painted: 'manorroof', sky: ['#1a1e4e', '#3a3a86', '#a890d8'], far: '#2e2e66', mid: '#4a4a86', midTrim: '#ffd36b', ...MANOR_OUT, material: 'slate', face: null, bigMoon: true,
    // On the roof (remade 2026-11-18): every ledge is the cap of a brick chimney standing up out of
    // the slates (the tall one carries the weathervane); behind, the manor's other roofs under the
    // big moon and the party's sky lanterns rising; cats up here instead of the hall's candles.
    islands: 'chimney', clouds: false, props: ['cat', 'lantern'], ledgeProp: null },
  portals: [
    { id: 'west', x: 40, y: G, to: 'manor5', toPortal: 'east' },
    { id: 'out', x: 1560, y: G, to: 'manor_gate', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  teaParty: { x: 1420 },
  spawns: [{ mob: 'marigold', x: 800, y: G }],
};
