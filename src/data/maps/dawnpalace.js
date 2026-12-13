import { arena } from './kit.js';

// The Palace at Dawn (Chapter 10's finale, 2026-11-19): the lawn before the Mochi palace on its hill,
// the sun coming up behind it (render/dawnpalace.js), where the Queen's alarm clock rings itself
// giant. Up the path past the palace door in Sprout Village.
export default arena('dawnpalace', 'The Palace at Dawn', 'meadow', 'sprout', { x: 60, y: 176 },
  { sky: ['#9a8ad8', '#ffb0c8', '#ffe0a8'], painted: 'dawnpalace', light: 'morning', edges: 'flowers', props: ['flower', 'tulip', 'flower'], clouds: false, rainbow: 0 },
  [['sakura', 220, 0], ['sakura', 1180, 1]], ['sprout', 'dawnpalace']);
