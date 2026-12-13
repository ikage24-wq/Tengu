import { G, SEA_LOOK } from './kit.js';

// The Moray Grotto: a cave riddled with holes, a burrow in each wall. The sisters wait.
export default {
  id: 'aquarium4', name: 'The Moray Grotto', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
  width: 1500, height: 420, groundY: G,
  platforms: [{ x: 300, y: 300, w: 140 }, { x: 1060, y: 300, w: 140 }, { x: 650, y: 300, w: 200 }],
  ropes: [],
  // A sea cave under the palace, not one of its halls: dark sea rock all round, crystals and weed.
  look: { sky: ['#0a2232', '#163848', '#2a5a62'], far: '#14343e', mid: '#1e4650', midTrim: '#7fe6d6', ...SEA_LOOK, skyline: 'crystals', material: 'searock' },
  burrows: [120, 1380],
  portals: [
    { id: 'west', x: 40, y: G, to: 'aquarium3', toPortal: 'east' },
    { id: 'east', x: 1460, y: G, to: 'aquarium5', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'moraymurri', x: 120, y: G, pack: 'twins' }, { mob: 'morayena', x: 1380, y: G, pack: 'twins' }],
};
