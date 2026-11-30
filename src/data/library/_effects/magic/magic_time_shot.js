// Time shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 54) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_shot',
  name: 'Time shot',
  dur: 0.63,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'time',
  loop: false,
  tags: ['magic', 'time', 'projectile'],
  family: 'magic_projectile',
  seed: 54,
  opts: { element: 'time' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.14, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.63, x: 12, y: -24, dx: 156, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, shape: ['clock', 'sparkle'], colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 52, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.63, x: 12, y: -24, dx: 156, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#a8d8e8', core: '#fffbe8', seed: 65 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.63, x: 12, y: -24, dx: 156, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 26, shape: 'clock', head: 1.15, spin: 0.5, color: '#f0d090', core: '#fffbe8', alt: '#e8c0a0' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.52, t1: 0.63, x: 168, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#f0d090', core: '#fffbe8', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.52, t1: 0.63, x: 168, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#a8d8e8', core: '#fffbe8', seed: 22 },
  ],
};
