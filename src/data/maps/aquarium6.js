import { G, SEA_LOOK } from './kit.js';

// The Throne of Tides: the great throne room on the sea floor, two sea-glass pillars to stand on,
// the coral throne at the back. Queen Coralie holds court on it, among her tanks. (Remade 2026-11-18: the ledges are
// display tanks on stands, the walls lined with tanks, and behind the throne the biggest tank of
// all.)
export default {
  id: 'aquarium6', name: 'The Throne of Tides', theme: 'aquarium', town: 'harbor', dungeon: 'aquarium',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 300, y: 300, w: 90 }, { x: 1210, y: 300, w: 90 }, { x: 560, y: 300, w: 90 }, { x: 950, y: 300, w: 90 }, { x: 760, y: 220, w: 80 }],
  // The throne's banner rope, up to a ledge over the throne (the room's secret).
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { painted: 'aquahall', hall: 'throne', sky: ['#0e2a4e', '#1e4a7a', '#5a9ad0'], far: '#183a66', mid: '#2a5a8a', midTrim: '#ff9ab8', ...SEA_LOOK },
  portals: [
    { id: 'west', x: 40, y: G, to: 'aquarium5', toPortal: 'east' },
    { id: 'out', x: 1560, y: G, to: 'tidepool_pier', toPortal: 'start', label: 'Exit', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'coralie', x: 800, y: G }],
};
