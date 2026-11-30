// Holy burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 68) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_holy_burst_big',
  name: 'Holy burst (big)',
  dur: 1.01,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'holy',
  size: 'big',
  loop: false,
  tags: ['magic', 'holy', 'burst'],
  family: 'magic_burst',
  seed: 68,
  opts: { element: 'holy', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.35, y: -22, s0: 6.23, s1: 34.25, a0: 0.85, a1: 0, color: '#ffe08a', core: '#ffe08a' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.28, y: -22, n: 6, s0: 6.23, s1: 24.91, a0: 1, a1: 0, r1: 18, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l3', name: 'Cross glint', kind: 'glyph', t0: 0, t1: 0.56, x: 0, y: -22, s0: 6.23, s1: 23.35, a0: 1, a1: 0, shape: 'twinkle', r1: 45, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l4', name: 'Light star', kind: 'star', t0: 0, t1: 0.3, x: 0, y: -22, n: 8, s0: 9.34, s1: 37.36, a0: 0.9, a1: 0, color: '#fff2c0', core: '#fffbe8' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.63, y: -22, s0: 6.23, s1: 46.7, a0: 1, a1: 0, thick: 10.12, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.01, y: -22, n: 9, s0: 5.6, s1: 4.36, a0: 1, a1: 0.6, spread0: 3, spread1: 46.7, rise: 24.91, shape: ['twinkle', 'sparkle'], colors: ['#ffe08a', '#fff2c0'], core: '#fffbe8', alt: '#ffd0e0', seed: 88, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1.01, y: -22, n: 8, s0: 4.67, s1: 2.8, a0: 1, a1: 0.3, spread0: 4, spread1: 40.47, rise: 6, color: '#fff2c0', core: '#fffbe8', seed: 5 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.86, y: -22, s0: 9.34, s1: 59.15, a0: 0.7, a1: 0, thick: 6.23, color: '#fff2c0', core: '#fffbe8' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.63, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'sun', color: '#ffe08a', core: '#fffbe8', alt: '#ffd0e0', turn: 1 },
  ],
};
