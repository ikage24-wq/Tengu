import { G, STAGE, packAt } from './kit.js';

// The Grand Lobby: a long lobby of carpeted floor, balconies above on gilt stairs, spotlights
// sweeping from the chandeliers. Three lost tickets to find.
export default {
  id: 'theatre1', name: 'The Grand Lobby', theme: 'theatre', town: 'grove', dungeon: 'theatre',
  width: 2400, height: 420, groundY: G,
  platforms: [
    { x: 260, y: 300, w: 320 }, { x: 900, y: 300, w: 320 }, { x: 1540, y: 300, w: 320 },
    { x: 1080, y: 220, w: 140 }, { x: 2040, y: 300, w: 220 },
  ],
  ropes: [{ x: 1150, top: 220, bottom: G }, { x: 420, top: 300, bottom: G }, { x: 1700, top: 300, bottom: G }],
  look: { sky: ['#3a1a3a', '#6a2a4a', '#9a4a5a'], far: '#4a2038', mid: '#6a2a48', midTrim: '#ffd36b', ...STAGE, skyline: 'stagehall' },
  task: { kind: 'light', object: 'ticket', label: 'Find the lost tickets' },
  spotlights: [{ x: 600, span: 220, period: 7 }, { x: 1300, span: 260, period: 9 }, { x: 1950, span: 220, period: 8 }],
  portals: [
    { id: 'out', x: 50, y: G, to: 'theatre_row', toPortal: 'door', label: 'Leave' },
    { id: 'start', x: 110, y: G, hidden: true },
    { id: 'east', x: 2360, y: G, to: 'theatre2', toPortal: 'west', sealed: true },
  ],
  objects: [{ kind: 'ticket', x: 700, y: G }, { kind: 'ticket', x: 1700, y: 300 }, { kind: 'ticket', x: 2150, y: 300 }],
  npcs: [],
  spawns: [
    ...packAt('a', 520, G, 'understudy', 'chorusgirl'),
    ...packAt('b', 420, 300, 'stagehand', 'understudy'),
    ...packAt('c', 1060, 300, 'chorusgirl', 'stagehand'),
    ...packAt('d', 1300, G, 'understudy', 'chorusgirl', 'stagehand'),
    ...packAt('e', 1700, 300, 'stagehand', 'chorusgirl'),
    ...packAt('f', 2000, G, 'chorusgirl', 'understudy', 'stagehand'),
  ],
};
