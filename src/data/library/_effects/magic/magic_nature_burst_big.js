// Nature burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 67) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_burst_big',
  name: 'Nature burst (big)',
  dur: 1,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'nature',
  size: 'big',
  loop: false,
  tags: ['magic', 'nature', 'burst'],
  family: 'magic_burst',
  seed: 67,
  opts: { element: 'nature', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.35, y: -22, s0: 6.66, s1: 36.64, a0: 0.85, a1: 0, color: '#9edc84', core: '#9edc84' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.28, y: -22, n: 6, s0: 6.66, s1: 26.65, a0: 1, a1: 0, r1: 18, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l3', name: 'Bloom', kind: 'bloom', t0: 0, t1: 0.55, x: 0, y: -22, n: 5, s0: 8.33, s1: 33.31, a0: 1, a1: 0, open: 0.7, r1: 40, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l4', name: 'Leaves', kind: 'icons', t0: 0.05, t1: 1, x: 0, y: -22, n: 9, s0: 6, s1: 5.33, spread0: 3, spread1: 43.31, fall: 26.65, sway: 4, spin: 0.6, shape: ['leaf', 'petal', 'leaf', 'flower'], colors: ['#9edc84', '#f6a8c0', '#9edc84', '#fff2b8'], core: '#f4ffe8', alt: '#ffe48a', seed: 15 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.62, y: -22, s0: 6.66, s1: 49.97, a0: 1, a1: 0, thick: 10.83, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1, y: -22, n: 9, s0: 6, s1: 4.66, a0: 1, a1: 0.6, spread0: 3, spread1: 49.97, rise: 9.99, fall: 49.97, shape: ['leaf', 'petal', 'flower'], colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 92, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1, y: -22, n: 8, s0: 5, s1: 3, a0: 1, a1: 0.3, spread0: 4, spread1: 43.31, rise: 6, color: '#f6a8c0', core: '#f4ffe8', seed: 86 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#f4ffe8' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.85, y: -22, s0: 9.99, s1: 63.29, a0: 0.7, a1: 0, thick: 6.66, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.62, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'leaf', color: '#9edc84', core: '#f4ffe8', alt: '#ffe48a', turn: 1 },
  ],
};
