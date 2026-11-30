// Firefly drift: a _sample effect (the Library tool's sample theme, docs/library.md): a few soft warm lights rising
// and fading over the garden at dusk, on a loop.
export default {
  id: 'nook_firefly_drift',
  name: 'Firefly drift',
  theme: '_sample',
  tags: ['fireflies', 'ambient', 'night', 'garden'],
  cat: 'ambient',
  element: 'nature',
  size: 'big',
  loop: true,
  dur: 2.4,
  layers: [
    { id: 'l1', name: 'Fireflies', kind: 'motes', t0: 0, t1: 2.4, y: -16, n: 4, s0: 5, s1: 4.4, a0: 1, a1: 0, ease: 'linear', spread0: 6, spread1: 26, rise: 20, sway: 6, seed: 5, color: '#ffe9a8', core: '#fffbe8' },
    { id: 'l2', name: 'Fireflies, later', kind: 'motes', t0: 0.8, t1: 2.4, y: -26, n: 3, s0: 4.4, s1: 3.8, a0: 0.95, a1: 0, ease: 'linear', spread0: 8, spread1: 24, rise: 16, sway: 5, seed: 17, color: '#fff2c0', core: '#ffffff' },
    { id: 'l3', name: 'A twinkle', kind: 'sparkles', t0: 0.4, t1: 1.6, y: -30, n: 3, s0: 2.6, s1: 1.4, a0: 1, a1: 0, spread0: 8, spread1: 30, rise: 8, seed: 9, color: '#fff2c0', core: '#ffffff' },
  ],
};
