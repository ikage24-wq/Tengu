// Earth shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 45) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_earth_shot',
  name: 'Earth shot',
  dur: 0.72,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'earth',
  loop: false,
  tags: ['magic', 'earth', 'projectile'],
  family: 'magic_projectile',
  seed: 45,
  opts: { element: 'earth' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.16, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#b8d88a', core: '#fff0d8' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.72, x: 12, y: -24, dx: 153, lob: 24, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, fall: 14, shape: ['rock'], colors: ['#d8b088', '#b8d88a'], core: '#fff0d8', alt: '#e8c8a0', seed: 64, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.72, x: 12, y: -24, dx: 153, lob: 24, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#b8d88a', core: '#fff0d8', seed: 6 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.72, x: 12, y: -24, dx: 153, lob: 24, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 30, shape: 'rock', head: 1.15, spin: 1, color: '#d8b088', core: '#fff0d8', alt: '#e8c8a0' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.59, t1: 0.72, x: 165, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#d8b088', core: '#fff0d8', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.59, t1: 0.72, x: 165, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#b8d88a', core: '#fff0d8', seed: 61 },
  ],
};
