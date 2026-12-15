import { lay } from '../climb.js';
import { lurkAt, BUSH, POD } from './kit.js';

// Bramble Tunnels (rebuilt 2026-11-29 for the Hollow's remake, from the player's OK'd concept:
// render/brambletunnels/, repainted 2026-12-15): down under the oldest tree's roots, four levels by height: the Root
// Floor (the way in, and the Sprouts' stump house, a window lit for each Sprout home), the Mole
// Burrows (three moles at home), the Bramble Tangle (soft bramble, berries and blossom) and the
// Spore Pools at the bottom, whose rising spores lift you back up; the way out down there. Yomogi's
// trail of mugwort leaves leads all the way down. The task: free the four Sprouts his sleep-tossing
// caught in bramble cocoons (each cheers the group on for the rest of the run, as ever).
export default {
  id: 'hollow3', name: 'Bramble Tunnels', theme: 'hollow', town: 'crag', dungeon: 'hollow',
  ...lay({
    width: 1800, ground: 1080, by: 'y',
    // (wall to wall: nothing hangs in the air)
    ledges: [
      { x: 0, y: 300, w: 800, noRope: true, style: 'btRoot' }, { x: 940, y: 300, w: 860, noRope: true, style: 'btRoot' },
      { x: 0, y: 560, w: 1800, noRope: true, style: 'btEarth' },
      { x: 0, y: 820, w: 1800, noRope: true, style: 'btRoot' },
    ],
    ropes: [
      { x: 760, top: 300, bottom: 560 }, { x: 1176, top: 300, bottom: 560 },
      { x: 140, top: 560, bottom: 820 }, { x: 1000, top: 560, bottom: 820 }, { x: 1300, top: 560, bottom: 820 },
      { x: 600, top: 820, bottom: 1080 }, { x: 1640, top: 820, bottom: 1080 },
    ],
    zones: [
      { name: 'The Spore Pools', color: '#9ff0e0', mobs: [] },
      { name: 'The Bramble Tangle', color: '#ffb8d0', from: 960, mobs: [] },
      { name: 'The Mole Burrows', color: '#e8c08a', from: 700, mobs: [] },
      { name: 'The Root Floor', color: '#9fd88a', from: 440, mobs: [] },
    ],
  }),
  height: 1120,
  look: { sky: ['#5a3a28', '#4a2e22', '#3a2430'], far: '#4a2e22', mid: '#4a3434', midTrim: '#6ab85a', painted: 'brambletunnels', floor: 'painted', islands: 'btRoot', ropes: 'btRoot', ceiling: null, props: [], clouds: false, critters: [], light: 'brambletunnels', drift: false },
  task: { kind: 'free', label: 'Free the trapped Sprouts' },
  rootfall: true,
  // the spore pools: press Up in their rising spores and float back up to the burrows
  updrafts: [{ x: 860, w: 70, top: 560, bottom: 1080, kind: 'spores' }, { x: 1380, w: 64, top: 560, bottom: 1080, kind: 'spores' }],
  portals: [
    { id: 'west', x: 60, y: 300, to: 'hollow2', toPortal: 'east', way: true, labelAt: 146 },
    { id: 'east', x: 1740, y: 1080, to: 'hollow4', toPortal: 'west', sealed: true, way: true, bare: true, labelAt: 140 },
  ],
  // (the Sprouts in their bramble cocoons: render/brambletunnels/ draws the cages here as those)
  // (the first stands clear of the knotted roots at x 1000 and 1176, so Up always means the Sprout)
  objects: [{ kind: 'cage', x: 1062, y: 560 }, { kind: 'cage', x: 420, y: 820 }, { kind: 'cage', x: 1500, y: 820 }, { kind: 'cage', x: 400, y: 1080 }],
  npcs: [],
  // (Warden Nightquill's minions since 2026-12-01, one pack a floor, each disguised: a Pruning Crab in a blackberry
  // bush, its hat for the biggest berry, a Dreamcatcher Spider asleep
  // on its thread under a root, one more dreamcatcher; render/hollowlurk.js)
  spawns: [
    ...lurkAt('a', 450, 300, BUSH, POD, BUSH),
    ...lurkAt('b', 1455, 560, POD, BUSH, POD),
    ...lurkAt('c', 938, 820, BUSH, POD),
    ...lurkAt('d', 1180, 1080, BUSH, POD, BUSH),
  ],
};
