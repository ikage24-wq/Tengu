import { lay } from '../climb.js';
import { lurkAt, TRUG, SHROOMS } from './kit.js';

// The Canopy Door (remade 2026-11-18 for Chapter 3; art in render/hollowrooms.js): inside the great
// tree's hollow trunk. The group climbs in by the opening far above, where the moonlight pours
// down, onto a branch grown out of the trunk's west wall by a giant owl's nest, crosses on a
// drifting leaf (or climbs down the hanging vines), drops onto the branches below and reaches the
// trunk floor, where an old stump stands and the way on is. Every ledge is a branch grown out of
// one of the trunk's walls. One glowcap waits on each level; vines join every level so nobody is
// ever stuck.
export default {
  // The Canopy Door (rebuilt 2026-11-29 for the Hollow's remake, from the player's OK'd concept:
  // render/canopydoor/): in through the knothole door high in the oldest tree and down its hollow
  // trunk, four tiers by height: the Knothole Landing (moonlight pouring in), the Ring Gallery (the
  // cut-branch rings in the wall, each with the one word he said that day), the Owls' Loft (old nests,
  // shelf fungus) and the Sap Well among his roots, the root door out. The task, the Listening
  // Trumpets: bark ear-trumpets in the wall; stand by one and wait, and his word comes out of it a
  // letter at a time ("you... came... back..."); the root door opens on the sentence.
  id: 'hollow1', name: 'The Canopy Door', theme: 'hollow', town: 'crag', dungeon: 'hollow',
  ...lay({
    width: 1600, ground: 1040, by: 'y',
    ledges: [
      { x: 40, y: 300, w: 620, noRope: true, style: 'cdLimb' }, { x: 700, y: 250, w: 170, noRope: true, style: 'cdLeaf', drift: { dx: 110, period: 8 } }, { x: 960, y: 300, w: 600, noRope: true, style: 'cdFungus' },
      { x: 80, y: 540, w: 560, noRope: true, style: 'cdFungus' }, { x: 720, y: 540, w: 820, noRope: true, style: 'cdLimb' },
      { x: 40, y: 790, w: 700, noRope: true, style: 'cdLimb' }, { x: 900, y: 790, w: 420, noRope: true, style: 'cdFungus' }, { x: 1380, y: 790, w: 180, noRope: true, style: 'cdFungus' },
    ],
    ropes: [
      { x: 600, top: 300, bottom: 540 }, { x: 1200, top: 300, bottom: 540 },
      { x: 300, top: 540, bottom: 790 }, { x: 1000, top: 540, bottom: 790 },
      { x: 560, top: 790, bottom: 1040 }, { x: 1250, top: 790, bottom: 1040 }, { x: 1402, top: 790, bottom: 1040 },
    ],
    zones: [
      { name: 'The Sap Well', color: '#ffc870', mobs: [] },
      { name: "The Owls' Loft", color: '#c8a070', from: 920, mobs: [] },
      { name: 'The Ring Gallery', color: '#e8c08a', from: 680, mobs: [] },
      { name: 'The Knothole Landing', color: '#a8c8ff', from: 430, mobs: [] },
    ],
  }),
  height: 1080,
  look: { sky: ['#2a2038', '#4a3226', '#6a4228'], far: '#4a3226', mid: '#5a3a26', midTrim: '#8ad46a', painted: 'canopydoor', floor: 'painted', islands: 'cdLimb', ropes: 'cdVine', ceiling: null, clouds: false, props: [], light: 'canopydoor', drift: false, critters: ['firefly'] },
  task: { kind: 'light', object: 'trumpet', label: 'Listen at the bark trumpets' },
  portals: [
    // (the knothole itself is the way out, and the root arch the way on, drawn with the room: render/canopydoor/)
    { id: 'out', x: 170, y: 300, to: 'hollow_gate', toPortal: 'door', label: 'Leave', way: true, labelAt: 84 },
    { id: 'start', x: 236, y: 300, hidden: true },
    { id: 'east', x: 1500, y: 1040, to: 'hollow2', toPortal: 'west', sealed: true, way: true, bare: true, labelAt: 158 },
  ],
  // (`word`: what comes out of it, a letter at a time; together top to bottom, his sentence)
  objects: [
    { kind: 'trumpet', word: 'you...', x: 1420, y: 300 },
    { kind: 'trumpet', word: 'came...', x: 980, y: 540 },
    // (x 320 → 420, 2026-12-11: the vine up at x 300 ran right through its mouth, and Up by it grabbed the vine)
    { kind: 'trumpet', word: 'back...', x: 420, y: 790 },
  ],
  npcs: [],
  // (Lady Chanterelle's minions since 2026-12-01, one pack a floor, each waiting disguised as part of the room:
  // a Truffle Pup in a trug of glowcaps, a Mushroom Jelly being a mushroom among the little ones; render/hollowlurk.js)
  spawns: [
    ...lurkAt('a', 470, 300, TRUG, SHROOMS),
    ...lurkAt('b', 400, 540, TRUG, SHROOMS, TRUG),
    ...lurkAt('c', 1110, 790, SHROOMS, TRUG, SHROOMS),
    ...lurkAt('d', 1080, 1040, TRUG, SHROOMS, TRUG),
  ],
};
