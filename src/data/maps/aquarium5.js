import { lay } from '../climb.js';
import { SEA_LOOK } from './kit.js';

// The Ink Abyss: a deep shaft of ledges, the tide surging up it now and then. Lady Abyssia waits
// at the bottom in her ink. (Remade 2026-11-18: basalt ledges on basalt columns, glowing with
// anemones; far back in the dark a great sleepy whale drifts by, and jellies rise glowing.)
export default {
  id: 'aquarium5', name: 'The Ink Abyss', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
  ...lay({
    width: 1400, ground: 900, by: 'y',
    ledges: [
      { x: 80, y: 820, w: 260 }, { x: 1060, y: 820, w: 260 }, { x: 420, y: 750, w: 200 }, { x: 780, y: 750, w: 200 },
      { x: 120, y: 680, w: 240 }, { x: 1040, y: 680, w: 240 }, { x: 560, y: 620, w: 280 },
    ],
    zones: [
      { name: 'The Ink Floor', color: '#8a6ad8', mobs: [] },
      { name: 'The Shaft', color: '#5ae0c8', from: 780, mobs: [] },
    ],
  }),
  look: { painted: 'aquaabyss', sky: ['#0a0e2a', '#14183e', '#2a2a5a'], far: '#121836', mid: '#1e244a', midTrim: '#5ae0c8', ...SEA_LOOK, material: 'abyssfloor', islands: 'abyss', props: [] },
  flood: { every: 24, warn: 3, last: 6, damage: 70, color: 'sea', name: 'The Tide Surges!' },
  portals: [
    { id: 'west', x: 40, y: 900, to: 'aquarium4', toPortal: 'east' },
    { id: 'east', x: 1360, y: 900, to: 'aquarium6', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'abyssia', x: 700, y: 900 }],
};
