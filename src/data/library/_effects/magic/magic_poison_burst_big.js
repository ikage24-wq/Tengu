// Poison burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 76) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_poison_burst_big',
  name: 'Poison burst (big)',
  dur: 1.08,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'poison',
  size: 'big',
  loop: false,
  tags: ['magic', 'poison', 'burst'],
  family: 'magic_burst',
  seed: 76,
  opts: { element: 'poison', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.38, y: -22, s0: 6.11, s1: 33.62, a0: 0.85, a1: 0, color: '#b6a0e8', core: '#b6a0e8' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.3, y: -22, n: 6, s0: 6.11, s1: 24.45, a0: 1, a1: 0, r1: 18, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0, t1: 1.08, x: 0, y: -22, n: 9, s0: 4.89, s1: 6.11, spread0: 3, spread1: 33.62, rise: 27.51, sway: 3, shape: 'bubble', colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', seed: 72 },
    { id: 'l4', name: 'Drops', kind: 'icons', t0: 0.04, t1: 1.08, x: 0, y: -22, n: 8, s0: 4.89, s1: 4.28, cone: 150, aim: -90, spread0: 3, spread1: 33.62, rise: 12.23, fall: 51.96, aimed: -90, shape: 'drop', colors: ['#a8e8b0', '#b6a0e8'], core: '#f6fff0', seed: 20 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.67, y: -22, s0: 6.11, s1: 45.85, a0: 1, a1: 0, thick: 9.93, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.08, y: -22, n: 9, s0: 5.5, s1: 4.28, a0: 1, a1: 0.6, spread0: 3, spread1: 45.85, rise: 24.45, shape: ['bubble', 'drop'], colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', alt: '#d0f0a0', seed: 30, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.08, y: -22, n: 8, s0: 4.58, s1: 2.75, a0: 1, a1: 0.3, spread0: 4, spread1: 39.74, rise: 6, color: '#a8e8b0', core: '#f6fff0', seed: 99 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.22, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#f6fff0' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.92, y: -22, s0: 9.17, s1: 58.07, a0: 0.7, a1: 0, thick: 6.11, color: '#a8e8b0', core: '#f6fff0' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.67, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'drop', color: '#b6a0e8', core: '#f6fff0', alt: '#d0f0a0', turn: 1 },
  ],
};
