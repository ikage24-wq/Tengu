import { lay } from '../climb.js';

// Warden Nightquill's Watch Loft (built 2026-11-30 in place of Tuskar's Boar Den, from the player's OK'd concept;
// art in render/watchloft/): a watch post high inside the old tree's trunk where the owl warden keeps the
// night watch over his sleep. Flat and open, her whole fight on its floor; the great knothole above it lets
// her night in (moonlight, lights out, first light: map.nqNight, world/nightquill.js); Curfew sets its pools
// of light at the three lantern posts (nqPosts).
export default {
  id: 'hollow4', name: "Nightquill's Watch Loft", theme: 'hollow', town: 'crag', dungeon: 'hollow',
  ...lay({
    width: 1400, ground: 540,
    ledges: [
      // (78 up: in a jump's sure reach, 86)
      // (her tall watch desk beside the door, never across the doorway; the low branch under her roost)
      { x: 172, y: 462, w: 140, noRope: true, style: 'nqDesk' },
      { x: 1084, y: 462, w: 190, noRope: true, style: 'nqPerch' },
    ],
    zones: [{ name: "Nightquill's Watch Loft", color: '#b8b0f0', mobs: [] }],
  }),
  look: { sky: ['#120c1a', '#261a24', '#3a2826'], far: '#261a24', mid: '#3a2826', midTrim: '#b8b0f0', painted: 'watchloft', floor: 'painted', islands: 'nqDesk', ropes: 'root', ceiling: null, clouds: false, props: [], critters: [], light: 'watchloft', drift: false },
  nqPosts: [380, 700, 1020],
  portals: [
    // (both drawn by the room: her plank door, and the owl asleep across the way on: render/watchloft/)
    { id: 'west', x: 80, y: 540, to: 'hollow3', toPortal: 'east', way: true, labelAt: 146 },
    { id: 'east', x: 1332, y: 540, to: 'hollow5', toPortal: 'west', sealed: true, way: true, bare: true, labelAt: 142 },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'nightquill', x: 900, y: 540 }],
};
