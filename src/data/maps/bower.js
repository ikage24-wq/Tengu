import { arena } from './kit.js';

// Sylvana's bower: white flowers and green light under one enormous tree.
export default arena('bower', "Sylvana's Bower", 'forest', 'harbor', { x: 294, y: 168 },
  { sky: ['#7fd6b8', '#c8f0d8', '#fff6e0'], far: '#7fc99e', mid: '#5fb88a', light: 'morning', edges: 'flowers', props: ['flower', 'tulip', 'flower', 'chime'], drift: 'leaf', rainbow: 0 },
  [['bigtree', 700, 0], ['giantflower', 240, 1], ['giantflower', 1160, 2]], ['glade', 'bower']);
