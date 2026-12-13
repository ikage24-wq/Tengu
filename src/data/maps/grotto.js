import { arena } from './kit.js';

// Lilith's grotto behind the waterfall: a night garden of warm roses.
export default arena('grotto', 'Rose Grotto', 'springs', 'grove', { x: 244, y: 30 },
  { sky: ['#3a2450', '#7a3f74', '#d87aa0'], far: '#5a3a6a', mid: '#7a4a7e', midTrim: '#a86a9a', stars: true, face: 'moon', light: 'dusk', drift: 'petal', props: ['flower', 'tulip', 'reed', 'flower'] },
  [['hotspring', 700], ['giantflower', 260, 0], ['giantflower', 1140, 0]], ['springs', 'grotto']);
