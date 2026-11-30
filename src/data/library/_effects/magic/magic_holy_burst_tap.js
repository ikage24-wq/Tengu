// Holy burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 68) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_holy_burst_tap',
  name: 'Holy burst (tap)',
  dur: 0.41,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'holy',
  size: 'tap',
  loop: false,
  tags: ['magic', 'holy', 'burst'],
  family: 'magic_burst',
  seed: 68,
  opts: { element: 'holy', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.14, y: -22, s0: 2.41, s1: 13.27, a0: 0.85, a1: 0, color: '#ffe08a', core: '#ffe08a' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.11, y: -22, n: 6, s0: 2.41, s1: 9.65, a0: 1, a1: 0, r1: 18, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l3', name: 'Cross glint', kind: 'glyph', t0: 0, t1: 0.23, x: 0, y: -22, s0: 2.41, s1: 9.05, a0: 1, a1: 0, shape: 'twinkle', r1: 45, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l4', name: 'Light star', kind: 'star', t0: 0, t1: 0.12, x: 0, y: -22, n: 8, s0: 3.62, s1: 14.48, a0: 0.9, a1: 0, color: '#fff2c0', core: '#fffbe8' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.25, y: -22, s0: 2.41, s1: 18.1, a0: 1, a1: 0, thick: 3.92, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.41, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 18.1, rise: 9.65, shape: ['twinkle', 'sparkle'], colors: ['#ffe08a', '#fff2c0'], core: '#fffbe8', alt: '#ffd0e0', seed: 88, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.41, y: -22, n: 3, s0: 2, s1: 1.09, a0: 1, a1: 0.3, spread0: 4, spread1: 15.68, rise: 6, color: '#fff2c0', core: '#fffbe8', seed: 5 },
  ],
};
