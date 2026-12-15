import { lay } from '../climb.js';

// Lady Chanterelle's Kitchen Garden (rebuilt 2026-11-29 from the player's OK'd concept, in place of Capper's
// Garden; art in render/kitchengarden/): a root cellar under the oldest tree where the prim badger keeps
// her garden, tidy to a fault, for visitors who never come: her potting shed in the west root wall (the way
// in), her raised beds up the back wall (GOOD and BAD! stakes), tea laid for two (one cup never used), the
// drying rack and the root door east. Flat and open, laid like the boss test room she was tuned in
// (tools/boss-room.html): her whole fight is played on its floor, a low shelf at each end. The light of
// her day turns with her phases (map.kgDay, world/chanterelle.js).
export default {
  id: 'hollow2', name: "Chanterelle's Kitchen Garden", theme: 'hollow', town: 'crag', dungeon: 'hollow',
  ...lay({
    width: 1400, ground: 540,
    ledges: [
      // (78 up: in a jump's sure reach, 86)
      // (her potting shelf beside the door, under the window: never across the doorway)
      { x: 160, y: 462, w: 140, noRope: true, style: 'kgShelf' },
      // (clear of the root door)
      { x: 1104, y: 462, w: 152, noRope: true, style: 'kgRack' },
    ],
    zones: [{ name: "Chanterelle's Kitchen Garden", color: '#ffd270', mobs: [] }],
  }),
  look: { sky: ['#22141a', '#3e2620', '#6a4430'], far: '#3e2620', mid: '#5a3a28', midTrim: '#ffd270', painted: 'kitchengarden', floor: 'painted', islands: 'kgShelf', ropes: 'root', ceiling: null, clouds: false, props: [], critters: [], light: 'kitchengarden', drift: false },
  portals: [
    // (her shed's green door, and the root arch on, both drawn with the room: render/kitchengarden/)
    { id: 'west', x: 100, y: 540, to: 'hollow1', toPortal: 'east', way: true, labelAt: 134 },
    { id: 'east', x: 1330, y: 540, to: 'hollow3', toPortal: 'west', sealed: true, way: true, bare: true, labelAt: 148 },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'chanterelle', x: 900, y: 540 }],
};
