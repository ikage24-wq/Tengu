// Parked (2026-12-13): the duel is paused by the player; kept in place (tests and other tools load some of these), to pick up when duel work starts again.
// The duel's white room (tools/zz-duel.html MAPS.zz_duel) for tools run in node: without it a duel
// on 'zz_duel' fell back to another map, a long one with ledges, and its numbers were off (found
// 2026-12-04: the advantage table's strange strings). Import it before making a duel.
import { MAPS } from '../src/data/maps.js';

MAPS.zz_duel ??= {
  id: 'zz_duel', name: 'Duel Arena', theme: 'woods', town: 'clover',
  width: 960, height: 420, groundY: 360,
  terrain: [[0, 360], [960, 360]],
  platforms: [], ropes: [], water: [],
  look: { blank: true, floor: 'plain', props: [], edges: null, drift: false, rainbow: 0, critters: [], sky: ['#ffffff', '#fafafc', '#f2f2f6'], far: '#f4f4f8', mid: '#ececf2', midTrim: '#dcdce6', clouds: false, light: 'noon', propKeep: 0 },
  portals: [{ id: 'west', x: -400, y: 360, to: 'woods', toPortal: 'west' }],
  objects: [], npcs: [], deco: [], scenery: [], lamps: [], finds: [], nodes: [], springs: [],
  spawns: [],
};
export const ARENA = 'zz_duel';
