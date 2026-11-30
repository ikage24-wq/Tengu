// Earth burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 65) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_earth_burst_hit',
  name: 'Earth burst (hit)',
  dur: 0.63,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'earth',
  size: 'hit',
  loop: false,
  tags: ['magic', 'earth', 'burst'],
  family: 'magic_burst',
  seed: 65,
  opts: { element: 'earth', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.22, y: -22, s0: 4.16, s1: 22.87, a0: 0.85, a1: 0, color: '#d8b088', core: '#d8b088' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 4.16, s1: 16.64, a0: 1, a1: 0, r1: 18, color: '#d8b088', core: '#fff0d8' },
    { id: 'l3', name: 'Rocks', kind: 'icons', t0: 0, t1: 0.63, x: 0, y: -22, n: 5, s0: 4.78, s1: 4.16, cone: 140, aim: -90, spread0: 3, spread1: 24.95, rise: 8.32, fall: 45.75, spin: 0.8, shape: 'rock', colors: ['#d8b088', '#e8c8a0'], core: '#fff0d8', seed: 70 },
    { id: 'l4', name: 'Dust', kind: 'puffs', t0: 0, t1: 0.5, x: 0, y: -17.84, n: 5, s0: 5.2, s1: 8.32, a0: 0.9, a1: 0, spread0: 3, spread1: 20.8, rise: 6, color: '#f6ecdc', core: '#e0c8a8', seed: 21 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.39, y: -22, s0: 4.16, s1: 31.19, a0: 1, a1: 0, thick: 6.76, color: '#d8b088', core: '#fff0d8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.63, y: -22, n: 6, s0: 3.74, s1: 2.91, a0: 1, a1: 0.6, spread0: 3, spread1: 31.19, rise: 6.24, fall: 31.19, shape: ['rock'], colors: ['#d8b088', '#b8d88a'], core: '#fff0d8', alt: '#e8c8a0', seed: 26, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.63, y: -22, n: 5, s0: 3.12, s1: 1.87, a0: 1, a1: 0.3, spread0: 4, spread1: 27.03, rise: 6, color: '#b8d88a', core: '#fff0d8', seed: 57 },
  ],
};
