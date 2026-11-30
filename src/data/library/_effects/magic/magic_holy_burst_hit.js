// Holy burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 68) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_holy_burst_hit',
  name: 'Holy burst (hit)',
  dur: 0.61,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'holy',
  size: 'hit',
  loop: false,
  tags: ['magic', 'holy', 'burst'],
  family: 'magic_burst',
  seed: 68,
  opts: { element: 'holy', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.21, y: -22, s0: 3.89, s1: 21.4, a0: 0.85, a1: 0, color: '#ffe08a', core: '#ffe08a' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.17, y: -22, n: 6, s0: 3.89, s1: 15.57, a0: 1, a1: 0, r1: 18, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l3', name: 'Cross glint', kind: 'glyph', t0: 0, t1: 0.34, x: 0, y: -22, s0: 3.89, s1: 14.59, a0: 1, a1: 0, shape: 'twinkle', r1: 45, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l4', name: 'Light star', kind: 'star', t0: 0, t1: 0.18, x: 0, y: -22, n: 8, s0: 5.84, s1: 23.35, a0: 0.9, a1: 0, color: '#fff2c0', core: '#fffbe8' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.38, y: -22, s0: 3.89, s1: 29.19, a0: 1, a1: 0, thick: 6.32, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.61, y: -22, n: 6, s0: 3.5, s1: 2.72, a0: 1, a1: 0.6, spread0: 3, spread1: 29.19, rise: 15.57, shape: ['twinkle', 'sparkle'], colors: ['#ffe08a', '#fff2c0'], core: '#fffbe8', alt: '#ffd0e0', seed: 88, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.61, y: -22, n: 5, s0: 2.92, s1: 1.75, a0: 1, a1: 0.3, spread0: 4, spread1: 25.3, rise: 6, color: '#fff2c0', core: '#fffbe8', seed: 5 },
  ],
};
