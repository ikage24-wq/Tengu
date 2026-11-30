// Earth burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 65) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_earth_burst_tap',
  name: 'Earth burst (tap)',
  dur: 0.43,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'earth',
  size: 'tap',
  loop: false,
  tags: ['magic', 'earth', 'burst'],
  family: 'magic_burst',
  seed: 65,
  opts: { element: 'earth', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.15, y: -22, s0: 2.58, s1: 14.18, a0: 0.85, a1: 0, color: '#d8b088', core: '#d8b088' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.12, y: -22, n: 6, s0: 2.58, s1: 10.31, a0: 1, a1: 0, r1: 18, color: '#d8b088', core: '#fff0d8' },
    { id: 'l3', name: 'Rocks', kind: 'icons', t0: 0, t1: 0.43, x: 0, y: -22, n: 3, s0: 3, s1: 2.8, cone: 140, aim: -90, spread0: 3, spread1: 15.47, rise: 5.16, fall: 28.36, spin: 0.8, shape: 'rock', colors: ['#d8b088', '#e8c8a0'], core: '#fff0d8', seed: 70 },
    { id: 'l4', name: 'Dust', kind: 'puffs', t0: 0, t1: 0.34, x: 0, y: -19.42, n: 5, s0: 3.22, s1: 5.16, a0: 0.9, a1: 0, spread0: 3, spread1: 12.89, rise: 6, color: '#f6ecdc', core: '#e0c8a8', seed: 21 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.27, y: -22, s0: 2.58, s1: 19.34, a0: 1, a1: 0, thick: 4.19, color: '#d8b088', core: '#fff0d8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.43, y: -22, n: 4, s0: 2.32, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 19.34, rise: 3.87, fall: 19.34, shape: ['rock'], colors: ['#d8b088', '#b8d88a'], core: '#fff0d8', alt: '#e8c8a0', seed: 26, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.43, y: -22, n: 3, s0: 2, s1: 1.16, a0: 1, a1: 0.3, spread0: 4, spread1: 16.76, rise: 6, color: '#b8d88a', core: '#fff0d8', seed: 57 },
  ],
};
