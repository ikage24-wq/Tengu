// Metal burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 75) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_metal_burst_tap',
  name: 'Metal burst (tap)',
  dur: 0.43,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'metal',
  size: 'tap',
  loop: false,
  tags: ['magic', 'metal', 'burst'],
  family: 'magic_burst',
  seed: 75,
  opts: { element: 'metal', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.15, y: -22, s0: 2.57, s1: 14.13, a0: 0.85, a1: 0, color: '#c8d0e0', core: '#c8d0e0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.12, y: -22, n: 6, s0: 2.57, s1: 10.28, a0: 1, a1: 0, r1: 18, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l3', name: 'Cogs', kind: 'icons', t0: 0, t1: 0.43, x: 0, y: -22, n: 3, s0: 2.7, s1: 2.31, spread0: 3, spread1: 15.42, fall: 14.13, spin: 1.2, shape: 'gear', colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', seed: 77 },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.22, x: 0, y: -22, n: 7, s0: 6.42, s1: 3.21, a0: 1, a1: 0, spread0: 4, spread1: 17.99, thick: 1.28, color: '#f0d890', core: '#ffffff', seed: 41 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.27, y: -22, s0: 2.57, s1: 19.27, a0: 1, a1: 0, thick: 4.18, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.43, y: -22, n: 4, s0: 2.31, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 19.27, rise: 3.85, fall: 19.27, shape: ['gear', 'sparkle'], colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', alt: '#b8c8d8', seed: 6, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.43, y: -22, n: 3, s0: 2, s1: 1.16, a0: 1, a1: 0.3, spread0: 4, spread1: 16.7, rise: 6, color: '#f0d890', core: '#ffffff', seed: 64 },
  ],
};
