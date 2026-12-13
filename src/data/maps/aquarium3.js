import { lay } from '../climb.js';
import { SEA_LOOK, packAt } from './kit.js';

// The Pearl Vault: three floors of giant clams. The tide bell rings an order as you come in (a
// new one each run); open the four clams in it. A wrong one snaps them all shut. (Remade
// 2026-11-18: the galleries are Queen Coralie's display tanks on sea-glass stands; the walls are
// shelves of little tanks and pearls between arched windows on the deep.)
export default {
  id: 'aquarium3', name: 'The Pearl Vault', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
  ...lay({
    width: 1300, ground: 860, by: 'y',
    ledges: [{ x: 420, y: 700, w: 460 }, { x: 100, y: 540, w: 400 }, { x: 800, y: 540, w: 400 }, { x: 580, y: 420, w: 140 }],
    zones: [
      { name: 'The Vault Floor', color: '#ffe6f2', mobs: [] },
      { name: 'The Pearl Galleries', color: '#bfeeff', from: 620, mobs: [] },
    ],
  }),
  look: { painted: 'aquahall', hall: 'vault', sky: ['#1a2a5a', '#2a4a7a', '#6a8ac0'], far: '#22346a', mid: '#3a5a8a', midTrim: '#ffe6f2', ...SEA_LOOK },
  task: { kind: 'light', object: 'clam', label: 'Open the clams in the bell\'s order' },
  bell: { x: 650, y: 420 },
  portals: [
    { id: 'west', x: 40, y: 860, to: 'aquarium2', toPortal: 'east' },
    { id: 'east', x: 1160, y: 540, to: 'aquarium4', toPortal: 'west', sealed: true },
  ],
  objects: [
    { kind: 'clam', mark: 'Conch', x: 300, y: 860 }, { kind: 'clam', mark: 'Star', x: 1000, y: 860 },
    { kind: 'clam', mark: 'Pearl', x: 650, y: 700 }, { kind: 'clam', mark: 'Wave', x: 300, y: 540 },
  ],
  npcs: [],
  spawns: [
    ...packAt('a', 650, 860, 'octoscholar', 'pearldiver', 'seahorseknight'),
    ...packAt('b', 760, 700, 'pearldiver', 'octoscholar'),
    ...packAt('c', 1000, 540, 'seahorseknight', 'pearldiver', 'octoscholar'),
  ],
};
