// Nature burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 67) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_burst_hit',
  name: 'Nature burst (hit)',
  dur: 0.61,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'nature',
  size: 'hit',
  loop: false,
  tags: ['magic', 'nature', 'burst'],
  family: 'magic_burst',
  seed: 67,
  opts: { element: 'nature', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.21, y: -22, s0: 4.16, s1: 22.9, a0: 0.85, a1: 0, color: '#9edc84', core: '#9edc84' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.17, y: -22, n: 6, s0: 4.16, s1: 16.66, a0: 1, a1: 0, r1: 18, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l3', name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.34, x: 0, y: -22, n: 5, s0: 5.21, s1: 20.82, a0: 1, a1: 0, open: 0.7, r1: 40, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l4', name: 'Leaves', kind: 'icons', t0: 0.03, t1: 0.61, x: 0, y: -22, n: 6, s0: 3.75, s1: 3.33, spread0: 3, spread1: 27.07, fall: 16.66, sway: 4, spin: 0.6, shape: ['leaf', 'petal', 'leaf', 'flower'], colors: ['#9edc84', '#f6a8c0', '#9edc84', '#fff2b8'], core: '#f4ffe8', alt: '#ffe48a', seed: 15 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.38, y: -22, s0: 4.16, s1: 31.23, a0: 1, a1: 0, thick: 6.77, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.61, y: -22, n: 6, s0: 3.75, s1: 2.91, a0: 1, a1: 0.6, spread0: 3, spread1: 31.23, rise: 6.25, fall: 31.23, shape: ['leaf', 'petal', 'flower'], colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 92, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.61, y: -22, n: 5, s0: 3.12, s1: 1.87, a0: 1, a1: 0.3, spread0: 4, spread1: 27.07, rise: 6, color: '#f6a8c0', core: '#f4ffe8', seed: 86 },
  ],
};
