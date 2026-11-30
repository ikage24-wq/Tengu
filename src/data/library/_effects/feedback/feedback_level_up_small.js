// Level up (small): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// level_up, seed 22) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_level_up_small',
  name: 'Level up (small)',
  dur: 1.11,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'hit',
  loop: false,
  tags: ['feedback', 'level up', 'small'],
  family: 'level_up',
  seed: 22,
  opts: { style: 'small' },
  layers: [
    { id: 'l1', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.61, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.95, a1: 0, thick: 5, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l2', name: 'Arrows', kind: 'icons', t0: 0.06, t1: 1.11, y: -8, n: 4, s0: 3.4, s1: 3, a0: 1, a1: 0.4, cone: 90, aim: -90, spread0: 4, spread1: 18, rise: 36, stagger: 0.4, shape: 'up', colors: ['#ffd66b', '#ffb8d0', '#a8e8f0'], core: '#ffffff', seed: 16 },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.11, t1: 1.11, y: -20, n: 6, s0: 3, s1: 1.6, spread0: 6, spread1: 20, rise: 26, seed: 58 },
    { id: 'l4', name: 'Word', kind: 'text', t0: 0.13, t1: 1.11, y: -52, dy: -6, s0: 6, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'Level up', wave: 1.5, waveK: 2, color: '#ffc04a', core: '#fffbe8' },
  ],
};
