// Gathered ore: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// gather, seed 31) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_gather_ore',
  name: 'Gathered ore',
  dur: 0.79,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: false,
  tags: ['feedback', 'gathering', 'ore'],
  family: 'gather',
  seed: 31,
  opts: { style: 'ore' },
  layers: [
    { id: 'l1', name: 'Glint', kind: 'star', t0: 0, t1: 0.28, y: -12, n: 4, s0: 3, s1: 14, a0: 1, a1: 0, r1: 45, color: '#fff2c0', core: '#ffffff' },
    { id: 'l2', name: 'Bits', kind: 'icons', t0: 0, t1: 0.79, y: -10, n: 5, s0: 3.2, s1: 2.8, a0: 1, a1: 0.5, cone: 130, aim: -90, spread0: 3, spread1: 16, rise: 16, fall: 22, spin: 0.8, shape: ['gem', 'twinkle', 'rock'], colors: ['#a8d8ff', '#fff2c0', '#c8c8d8'], core: '#ffffff', seed: 41 },
    { id: 'l3', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.4, y: -10, n: 5, s0: 7, s1: 3, a0: 1, a1: 0, spread0: 3, spread1: 16, thick: 1.6, color: '#ffe9a8', core: '#ffffff', seed: 1 },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.06, t1: 0.79, y: -12, n: 6, s0: 2.8, s1: 1.6, spread0: 4, spread1: 18, rise: 14, seed: 51 },
  ],
};
