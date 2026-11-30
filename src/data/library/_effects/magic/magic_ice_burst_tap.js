// Ice burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 62) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_ice_burst_tap',
  name: 'Ice burst (tap)',
  dur: 0.45,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'ice',
  size: 'tap',
  loop: false,
  tags: ['magic', 'ice', 'burst'],
  family: 'magic_burst',
  seed: 62,
  opts: { element: 'ice', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.16, y: -22, s0: 2.37, s1: 13.04, a0: 0.85, a1: 0, color: '#9fdcf5', core: '#9fdcf5' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.13, y: -22, n: 6, s0: 2.37, s1: 9.48, a0: 1, a1: 0, r1: 18, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l3', name: 'Shards', kind: 'shards', t0: 0, t1: 0.25, x: 0, y: -22, n: 9, s0: 3.56, s1: 17.78, a0: 1, a1: 0, thick: 2.37, color: '#d4f2ff', seed: 86 },
    { id: 'l4', name: 'Crystals', kind: 'icons', t0: 0.01, t1: 0.41, x: 0, y: -22, n: 4, s0: 2.49, s1: 2.02, spread0: 3, spread1: 14.22, aimed: 90, shape: 'crystal', colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', seed: 68, stagger: 0.1 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 2.37, s1: 17.78, a0: 1, a1: 0, thick: 3.85, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.45, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.78, rise: 3.56, fall: 17.78, shape: ['crystal', 'flake'], colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', alt: '#b8c8ff', seed: 86, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.45, y: -22, n: 3, s0: 2, s1: 1.07, a0: 1, a1: 0.3, spread0: 4, spread1: 15.41, rise: 6, color: '#d4f2ff', core: '#ffffff', seed: 34 },
  ],
};
