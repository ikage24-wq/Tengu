// Ice burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 62) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_ice_burst_hit',
  name: 'Ice burst (hit)',
  dur: 0.66,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'ice',
  size: 'hit',
  loop: false,
  tags: ['magic', 'ice', 'burst'],
  family: 'magic_burst',
  seed: 62,
  opts: { element: 'ice', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 3.82, s1: 21.03, a0: 0.85, a1: 0, color: '#9fdcf5', core: '#9fdcf5' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 3.82, s1: 15.29, a0: 1, a1: 0, r1: 18, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l3', name: 'Shards', kind: 'shards', t0: 0, t1: 0.36, x: 0, y: -22, n: 9, s0: 5.74, s1: 28.68, a0: 1, a1: 0, thick: 3.82, color: '#d4f2ff', seed: 86 },
    { id: 'l4', name: 'Crystals', kind: 'icons', t0: 0.01, t1: 0.61, x: 0, y: -22, n: 6, s0: 4.01, s1: 3.25, spread0: 3, spread1: 22.94, aimed: 90, shape: 'crystal', colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', seed: 68, stagger: 0.1 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.41, y: -22, s0: 3.82, s1: 28.68, a0: 1, a1: 0, thick: 6.21, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.66, y: -22, n: 6, s0: 3.44, s1: 2.68, a0: 1, a1: 0.6, spread0: 3, spread1: 28.68, rise: 5.74, fall: 28.68, shape: ['crystal', 'flake'], colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', alt: '#b8c8ff', seed: 86, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.66, y: -22, n: 5, s0: 2.87, s1: 1.72, a0: 1, a1: 0.3, spread0: 4, spread1: 24.85, rise: 6, color: '#d4f2ff', core: '#ffffff', seed: 34 },
  ],
};
