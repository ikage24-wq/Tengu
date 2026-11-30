// Nature burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 67) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_burst_tap',
  name: 'Nature burst (tap)',
  dur: 0.41,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'nature',
  size: 'tap',
  loop: false,
  tags: ['magic', 'nature', 'burst'],
  family: 'magic_burst',
  seed: 67,
  opts: { element: 'nature', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.14, y: -22, s0: 2.58, s1: 14.2, a0: 0.85, a1: 0, color: '#9edc84', core: '#9edc84' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.11, y: -22, n: 6, s0: 2.58, s1: 10.33, a0: 1, a1: 0, r1: 18, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l3', name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.23, x: 0, y: -22, n: 5, s0: 3.23, s1: 12.91, a0: 1, a1: 0, open: 0.7, r1: 40, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l4', name: 'Leaves', kind: 'icons', t0: 0.02, t1: 0.41, x: 0, y: -22, n: 4, s0: 2.32, s1: 2.07, spread0: 3, spread1: 16.78, fall: 10.33, sway: 4, spin: 0.6, shape: ['leaf', 'petal', 'leaf', 'flower'], colors: ['#9edc84', '#f6a8c0', '#9edc84', '#fff2b8'], core: '#f4ffe8', alt: '#ffe48a', seed: 15 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.25, y: -22, s0: 2.58, s1: 19.36, a0: 1, a1: 0, thick: 4.2, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.41, y: -22, n: 4, s0: 2.32, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 19.36, rise: 3.87, fall: 19.36, shape: ['leaf', 'petal', 'flower'], colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 92, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.41, y: -22, n: 3, s0: 2, s1: 1.16, a0: 1, a1: 0.3, spread0: 4, spread1: 16.78, rise: 6, color: '#f6a8c0', core: '#f4ffe8', seed: 86 },
  ],
};
