// Poison burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 76) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_poison_burst_hit',
  name: 'Poison burst (hit)',
  dur: 0.66,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'poison',
  size: 'hit',
  loop: false,
  tags: ['magic', 'poison', 'burst'],
  family: 'magic_burst',
  seed: 76,
  opts: { element: 'poison', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 3.82, s1: 21.01, a0: 0.85, a1: 0, color: '#b6a0e8', core: '#b6a0e8' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 3.82, s1: 15.28, a0: 1, a1: 0, r1: 18, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0, t1: 0.66, x: 0, y: -22, n: 6, s0: 3.06, s1: 3.82, spread0: 3, spread1: 21.01, rise: 17.19, sway: 3, shape: 'bubble', colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', seed: 72 },
    { id: 'l4', name: 'Drops', kind: 'icons', t0: 0.03, t1: 0.66, x: 0, y: -22, n: 5, s0: 3.06, s1: 2.67, cone: 150, aim: -90, spread0: 3, spread1: 21.01, rise: 7.64, fall: 32.48, aimed: -90, shape: 'drop', colors: ['#a8e8b0', '#b6a0e8'], core: '#f6fff0', seed: 20 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.41, y: -22, s0: 3.82, s1: 28.66, a0: 1, a1: 0, thick: 6.21, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.66, y: -22, n: 6, s0: 3.44, s1: 2.67, a0: 1, a1: 0.6, spread0: 3, spread1: 28.66, rise: 15.28, shape: ['bubble', 'drop'], colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', alt: '#d0f0a0', seed: 30, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.66, y: -22, n: 5, s0: 2.87, s1: 1.72, a0: 1, a1: 0.3, spread0: 4, spread1: 24.83, rise: 6, color: '#a8e8b0', core: '#f6fff0', seed: 99 },
  ],
};
