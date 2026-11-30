// Ice burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 62) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_ice_burst_big',
  name: 'Ice burst (big)',
  dur: 1.09,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'ice',
  size: 'big',
  loop: false,
  tags: ['magic', 'ice', 'burst'],
  family: 'magic_burst',
  seed: 62,
  opts: { element: 'ice', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.38, y: -22, s0: 6.12, s1: 33.65, a0: 0.85, a1: 0, color: '#9fdcf5', core: '#9fdcf5' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.31, y: -22, n: 6, s0: 6.12, s1: 24.47, a0: 1, a1: 0, r1: 18, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l3', name: 'Shards', kind: 'shards', t0: 0, t1: 0.6, x: 0, y: -22, n: 9, s0: 9.18, s1: 45.88, a0: 1, a1: 0, thick: 6.12, color: '#d4f2ff', seed: 86 },
    { id: 'l4', name: 'Crystals', kind: 'icons', t0: 0.02, t1: 1, x: 0, y: -22, n: 9, s0: 6.42, s1: 5.2, spread0: 3, spread1: 36.71, aimed: 90, shape: 'crystal', colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', seed: 68, stagger: 0.1 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.68, y: -22, s0: 6.12, s1: 45.88, a0: 1, a1: 0, thick: 9.94, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.09, y: -22, n: 9, s0: 5.51, s1: 4.28, a0: 1, a1: 0.6, spread0: 3, spread1: 45.88, rise: 9.18, fall: 45.88, shape: ['crystal', 'flake'], colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', alt: '#b8c8ff', seed: 86, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.09, y: -22, n: 8, s0: 4.59, s1: 2.75, a0: 1, a1: 0.3, spread0: 4, spread1: 39.76, rise: 6, color: '#d4f2ff', core: '#ffffff', seed: 34 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.22, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.93, y: -22, s0: 9.18, s1: 58.12, a0: 0.7, a1: 0, thick: 6.12, color: '#d4f2ff', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.68, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'flake', color: '#9fdcf5', core: '#ffffff', alt: '#b8c8ff', turn: 1 },
  ],
};
