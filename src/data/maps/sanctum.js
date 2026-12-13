import { arena } from './kit.js';

// Tamamo's sanctum: foxfire lanterns round a great gate, at dusk.
export default arena('sanctum', "Tamamo's Sanctum", 'shrine', 'grove', { x: 388, y: 100 },
  { sky: ['#6a4a9a', '#e88ab0', '#ffd0a8'], light: 'dusk' },
  [['torii', 700], ['foxstatue', 560, 0], ['foxstatue', 840, 1], ['sakura', 200, 0], ['sakura', 1200, 1]], ['shrine', 'sanctum']);
