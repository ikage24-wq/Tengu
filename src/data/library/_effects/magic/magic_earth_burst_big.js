// Earth burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 65) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_earth_burst_big',
  name: 'Earth burst (big)',
  dur: 1.04,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'earth',
  size: 'big',
  loop: false,
  tags: ['magic', 'earth', 'burst'],
  family: 'magic_burst',
  seed: 65,
  opts: { element: 'earth', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.36, y: -22, s0: 6.65, s1: 36.6, a0: 0.85, a1: 0, color: '#d8b088', core: '#d8b088' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.29, y: -22, n: 6, s0: 6.65, s1: 26.62, a0: 1, a1: 0, r1: 18, color: '#d8b088', core: '#fff0d8' },
    { id: 'l3', name: 'Rocks', kind: 'icons', t0: 0, t1: 1.04, x: 0, y: -22, n: 8, s0: 7.65, s1: 6.65, cone: 140, aim: -90, spread0: 3, spread1: 39.93, rise: 13.31, fall: 73.2, spin: 0.8, shape: 'rock', colors: ['#d8b088', '#e8c8a0'], core: '#fff0d8', seed: 70 },
    { id: 'l4', name: 'Dust', kind: 'puffs', t0: 0, t1: 0.83, x: 0, y: -15.35, n: 5, s0: 8.32, s1: 13.31, a0: 0.9, a1: 0, spread0: 3, spread1: 33.27, rise: 6, color: '#f6ecdc', core: '#e0c8a8', seed: 21 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.64, y: -22, s0: 6.65, s1: 49.91, a0: 1, a1: 0, thick: 10.81, color: '#d8b088', core: '#fff0d8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.04, y: -22, n: 9, s0: 5.99, s1: 4.66, a0: 1, a1: 0.6, spread0: 3, spread1: 49.91, rise: 9.98, fall: 49.91, shape: ['rock'], colors: ['#d8b088', '#b8d88a'], core: '#fff0d8', alt: '#e8c8a0', seed: 26, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1.04, y: -22, n: 8, s0: 4.99, s1: 2.99, a0: 1, a1: 0.3, spread0: 4, spread1: 43.25, rise: 6, color: '#b8d88a', core: '#fff0d8', seed: 57 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.21, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fff0d8' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.88, y: -22, s0: 9.98, s1: 63.22, a0: 0.7, a1: 0, thick: 6.65, color: '#b8d88a', core: '#fff0d8' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.64, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'rock', color: '#d8b088', core: '#fff0d8', alt: '#e8c8a0', turn: 1 },
  ],
};
