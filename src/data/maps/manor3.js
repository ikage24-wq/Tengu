import { G, MANOR_IN } from './kit.js';

// The Mirrored Ballroom (2026-11-28, remade with the Mirror Twins: render/twins/room.js): Rondo's
// black-and-white marble floor below, Minuet's lilac marble floor overhead (she hangs from it), mirrors
// and moonlit windows down the back wall, the great ruby clock stopped at twelve; a gilt balcony each
// side reached by marble pedestals; the chandelier's crown is the little ledge up in the dome.
export default {
  id: 'manor3', name: 'The Ballroom', theme: 'manor', town: 'harbor', dungeon: 'manor',
  width: 1500, height: 420, groundY: G,
  platforms: [
    { x: 80, y: 260, w: 220, style: 'twBalcony', noProps: true }, { x: 1200, y: 260, w: 220, style: 'twBalcony', noProps: true },
    { x: 340, y: 310, w: 100, style: 'twPlinth', noProps: true }, { x: 1060, y: 310, w: 100, style: 'twPlinth', noProps: true },
    { x: 700, y: 170, w: 100, style: 'twCrown', noProps: true },
  ],
  // The chandelier's chain: climb it to the ledge in the dome (the room's secret).
  ropes: [{ x: 750, top: 170, bottom: G }],
  look: { sky: ['#2a1e4e', '#5a3a86', '#c48ad0'], far: '#40306a', mid: '#6a4a96', midTrim: '#ffd36b', ...MANOR_IN, skyline: 'mirrorball', ceiling: null },
  chandelier: { x: 750 },
  portals: [
    { id: 'west', x: 40, y: G, to: 'manor2', toPortal: 'east' },
    { id: 'east', x: 1460, y: G, to: 'manor4', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'waltzrondo', x: 690, y: G, pack: 'pair' }, { mob: 'waltzminuet', x: 810, y: G, pack: 'pair' }],
};
