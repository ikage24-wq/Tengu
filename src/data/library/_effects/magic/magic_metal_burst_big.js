// Metal burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 75) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_metal_burst_big',
  name: 'Metal burst (big)',
  dur: 1.04,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'metal',
  size: 'big',
  loop: false,
  tags: ['magic', 'metal', 'burst'],
  family: 'magic_burst',
  seed: 75,
  opts: { element: 'metal', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.36, y: -22, s0: 6.63, s1: 36.47, a0: 0.85, a1: 0, color: '#c8d0e0', core: '#c8d0e0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.29, y: -22, n: 6, s0: 6.63, s1: 26.52, a0: 1, a1: 0, r1: 18, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l3', name: 'Cogs', kind: 'icons', t0: 0, t1: 1.04, x: 0, y: -22, n: 8, s0: 6.96, s1: 5.97, spread0: 3, spread1: 39.78, fall: 36.47, spin: 1.2, shape: 'gear', colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', seed: 77 },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.52, x: 0, y: -22, n: 7, s0: 16.58, s1: 8.29, a0: 1, a1: 0, spread0: 4, spread1: 46.42, thick: 3.32, color: '#f0d890', core: '#ffffff', seed: 41 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.64, y: -22, s0: 6.63, s1: 49.73, a0: 1, a1: 0, thick: 10.77, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.04, y: -22, n: 9, s0: 5.97, s1: 4.64, a0: 1, a1: 0.6, spread0: 3, spread1: 49.73, rise: 9.95, fall: 49.73, shape: ['gear', 'sparkle'], colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', alt: '#b8c8d8', seed: 6, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1.04, y: -22, n: 8, s0: 4.97, s1: 2.98, a0: 1, a1: 0.3, spread0: 4, spread1: 43.1, rise: 6, color: '#f0d890', core: '#ffffff', seed: 64 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.21, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.88, y: -22, s0: 9.95, s1: 62.99, a0: 0.7, a1: 0, thick: 6.63, color: '#f0d890', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.64, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'gear', color: '#c8d0e0', core: '#ffffff', alt: '#b8c8d8', turn: 1 },
  ],
};
