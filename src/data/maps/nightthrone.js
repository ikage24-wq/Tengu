import { arena } from './kit.js';

// Prismaris's dark throne (Chapter 10's trial, 2026-11-19): his throne room with every light drunk
// but the glowing alarm clock he hugs; Elder Shiratama sits by the throne with a candle
// (render/trial.js). Through its own door beside the Crystal Throne's.
export default arena('nightthrone', 'The Dark Throne', 'cave', 'grove', { x: 366, y: 190 },
  { sky: ['#0a0820', '#1a1440', '#2f2766'], far: '#241e58', mid: '#2f2870', material: 'throne', ceiling: true, light: 'throne', islands: 'stone', skyline: 'columns', props: [] },
  [['throne', 700], ['crystalspire', 320, 1], ['crystalspire', 1080, 0]], ['cave', 'nightthrone']);
