// Dew sparkle: a _sample effect (the Library tool's sample theme, docs/library.md): a little ring on the ground and
// sparkles rising, for a gathering spot or something found.
export default {
  id: 'nook_dew_sparkle',
  name: 'Dew sparkle',
  theme: '_sample',
  tags: ['sparkles', 'gathering', 'feedback', 'dew'],
  cat: 'feedback',
  element: 'water',
  size: 'tap',
  dur: 1.1,
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'glow', t0: 0, t1: 0.66, y: 0, squash: 0.35, s0: 6, s1: 26, a0: 0.55, a1: 0, color: '#8fd6a6', core: '#f0fff4', add: true },
    { id: 'l2', name: 'Ring', kind: 'ring', t0: 0, t1: 0.7, y: 0, squash: 0.35, s0: 5, s1: 30, a0: 0.9, a1: 0, thick: 4, color: '#bfeccb', core: '#ffffff' },
    { id: 'l3', name: 'Rising sparkles', kind: 'sparkles', t0: 0.1, t1: 1.1, y: -4, n: 6, s0: 3.2, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: 34, seed: 21, color: '#e6f8ea', core: '#ffffff' },
    { id: 'l4', name: 'Bubbles', kind: 'bubbles', t0: 0.2, t1: 1.05, y: -6, n: 4, s0: 2.2, s1: 3, a0: 0.9, a1: 0, spread0: 2, spread1: 14, rise: 26, sway: 4, seed: 7, color: '#bfeccb', core: '#ffffff' },
  ],
};
