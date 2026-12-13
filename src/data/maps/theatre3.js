import { G, STAGE, packAt } from './kit.js';

// Act II: The Office (Chapter 9, the Queen's dream). Nine in the morning, rows of desks, the city
// through the windows; filing cabinets and a tower of copy-paper boxes to climb. Four desk phones
// ring in a sequence: answer them in the same order.
export default {
  id: 'theatre3', name: 'Act II: The Office', theme: 'theatre', town: 'grove', dungeon: 'theatre',
  width: 1600, height: 420, groundY: G,
  platforms: [{ x: 200, y: 300, w: 280, style: 'cabinets' }, { x: 1120, y: 300, w: 280, style: 'cabinets' }, { x: 720, y: 220, w: 160, style: 'boxstack' }],
  ropes: [{ x: 800, top: 220, bottom: G }],
  look: { sky: ['#1e2a4a', '#2a4a5a', '#4a7a6a'], far: '#22384a', mid: '#2e4a50', midTrim: '#8ff0c8', ...STAGE, skyline: 'fairy', painted: 'dreamoffice', clouds: false, props: [], ledgeProp: null, edges: null },
  task: { kind: 'light', object: 'cue', label: 'Answer the phones in order' },
  portals: [
    { id: 'west', x: 40, y: G, to: 'theatre2', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'theatre4', toPortal: 'west', sealed: true },
  ],
  objects: [
    { kind: 'cue', colour: 'rose', x: 340, y: 300, phone: true }, { kind: 'cue', colour: 'gold', x: 620, y: G, phone: true },
    { kind: 'cue', colour: 'mint', x: 980, y: G, phone: true }, { kind: 'cue', colour: 'violet', x: 1260, y: 300, phone: true },
  ],
  npcs: [],
  spawns: [...packAt('a', 300, G, 'prompter', 'primadonna', 'prompter'), ...packAt('b', 1300, G, 'primadonna', 'prompter', 'primadonna')],
};
