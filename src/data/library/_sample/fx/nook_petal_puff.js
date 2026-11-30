// Petal puff: a _sample effect (Tengu Studio's Library tool's sample theme, docs/library.md): a soft pink pop of
// petals and sparkles, for picking something up in the garden.
export default {
  id: 'nook_petal_puff',
  name: 'Petal puff',
  theme: '_sample',
  tags: ['petals', 'pickup', 'garden', 'soft'],
  cat: 'pickup',
  element: 'nature',
  size: 'hit',
  dur: 0.72,
  layers: [
    { id: 'l1', name: 'Soft glow', kind: 'glow', t0: 0, t1: 0.3, y: -16, s0: 4, s1: 22, a0: 1, a1: 0, color: '#ffc2d2', core: '#fff6f8', add: true },
    { id: 'l2', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.44, y: -16, s0: 4, s1: 28, a0: 0.9, a1: 0, thick: 5, color: '#f497b0', core: '#fff6f8' },
    { id: 'l3', name: 'Petals', kind: 'petals', t0: 0.03, t1: 0.72, y: -16, n: 7, s0: 4.4, s1: 3.8, a0: 1, a1: 0.85, spread0: 2, spread1: 30, rise: 6, fall: 22, sway: 6, spin: 1.6, seed: 12, color: '#f497b0', core: '#ffe2ea' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.08, t1: 0.68, y: -18, n: 5, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 26, rise: 10, seed: 31, color: '#fff2c0', core: '#ffffff' },
  ],
};
