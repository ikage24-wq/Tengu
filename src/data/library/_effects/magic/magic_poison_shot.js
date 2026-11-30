// Poison shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 56) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_poison_shot',
  name: 'Poison shot',
  dur: 0.66,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'poison',
  loop: false,
  tags: ['magic', 'poison', 'projectile'],
  family: 'magic_projectile',
  seed: 56,
  opts: { element: 'poison' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.15, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#a8e8b0', core: '#f6fff0' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.66, x: 12, y: -24, dx: 163, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, rise: 8, shape: ['bubble', 'drop'], colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', alt: '#d0f0a0', seed: 71, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.66, x: 12, y: -24, dx: 163, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#a8e8b0', core: '#f6fff0', seed: 70 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.66, x: 12, y: -24, dx: 163, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 31, shape: 'drop', head: 1.15, aimed: -90, color: '#b6a0e8', core: '#f6fff0', alt: '#d0f0a0' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.54, t1: 0.66, x: 175, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#b6a0e8', core: '#f6fff0', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.54, t1: 0.66, x: 175, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#a8e8b0', core: '#f6fff0', seed: 75 },
  ],
};
