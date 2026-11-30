// Poison burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 76) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_poison_burst_tap',
  name: 'Poison burst (tap)',
  dur: 0.45,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'poison',
  size: 'tap',
  loop: false,
  tags: ['magic', 'poison', 'burst'],
  family: 'magic_burst',
  seed: 76,
  opts: { element: 'poison', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.16, y: -22, s0: 2.37, s1: 13.03, a0: 0.85, a1: 0, color: '#b6a0e8', core: '#b6a0e8' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.13, y: -22, n: 6, s0: 2.37, s1: 9.48, a0: 1, a1: 0, r1: 18, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0, t1: 0.45, x: 0, y: -22, n: 4, s0: 1.9, s1: 2.37, spread0: 3, spread1: 13.03, rise: 10.66, sway: 3, shape: 'bubble', colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', seed: 72 },
    { id: 'l4', name: 'Drops', kind: 'icons', t0: 0.02, t1: 0.45, x: 0, y: -22, n: 3, s0: 1.9, s1: 1.66, cone: 150, aim: -90, spread0: 3, spread1: 13.03, rise: 4.74, fall: 20.14, aimed: -90, shape: 'drop', colors: ['#a8e8b0', '#b6a0e8'], core: '#f6fff0', seed: 20 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 2.37, s1: 17.77, a0: 1, a1: 0, thick: 3.85, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.45, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.77, rise: 9.48, shape: ['bubble', 'drop'], colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', alt: '#d0f0a0', seed: 30, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.45, y: -22, n: 3, s0: 2, s1: 1.07, a0: 1, a1: 0.3, spread0: 4, spread1: 15.4, rise: 6, color: '#a8e8b0', core: '#f6fff0', seed: 99 },
  ],
};
