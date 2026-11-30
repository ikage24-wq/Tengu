// Metal burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 75) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_metal_burst_hit',
  name: 'Metal burst (hit)',
  dur: 0.63,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'metal',
  size: 'hit',
  loop: false,
  tags: ['magic', 'metal', 'burst'],
  family: 'magic_burst',
  seed: 75,
  opts: { element: 'metal', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.22, y: -22, s0: 4.14, s1: 22.79, a0: 0.85, a1: 0, color: '#c8d0e0', core: '#c8d0e0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 4.14, s1: 16.58, a0: 1, a1: 0, r1: 18, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l3', name: 'Cogs', kind: 'icons', t0: 0, t1: 0.63, x: 0, y: -22, n: 5, s0: 4.35, s1: 3.73, spread0: 3, spread1: 24.87, fall: 22.79, spin: 1.2, shape: 'gear', colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', seed: 77 },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.32, x: 0, y: -22, n: 7, s0: 10.36, s1: 5.18, a0: 1, a1: 0, spread0: 4, spread1: 29.01, thick: 2.07, color: '#f0d890', core: '#ffffff', seed: 41 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.39, y: -22, s0: 4.14, s1: 31.08, a0: 1, a1: 0, thick: 6.73, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.63, y: -22, n: 6, s0: 3.73, s1: 2.9, a0: 1, a1: 0.6, spread0: 3, spread1: 31.08, rise: 6.22, fall: 31.08, shape: ['gear', 'sparkle'], colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', alt: '#b8c8d8', seed: 6, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.63, y: -22, n: 5, s0: 3.11, s1: 1.86, a0: 1, a1: 0.3, spread0: 4, spread1: 26.94, rise: 6, color: '#f0d890', core: '#ffffff', seed: 64 },
  ],
};
