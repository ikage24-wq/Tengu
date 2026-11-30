// Nature shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 47) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_shot',
  name: 'Nature shot',
  dur: 0.66,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'nature',
  loop: false,
  tags: ['magic', 'nature', 'projectile'],
  family: 'magic_projectile',
  seed: 47,
  opts: { element: 'nature' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.15, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.66, x: 12, y: -24, dx: 141, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, fall: 14, shape: ['leaf', 'petal', 'flower'], colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 33, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.66, x: 12, y: -24, dx: 141, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#f6a8c0', core: '#f4ffe8', seed: 69 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.66, x: 12, y: -24, dx: 141, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 24, shape: 'flower', head: 1.15, spin: 1.5, color: '#9edc84', core: '#f4ffe8', alt: '#ffe48a' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.54, t1: 0.66, x: 153, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#9edc84', core: '#f4ffe8', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.54, t1: 0.66, x: 153, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#f6a8c0', core: '#f4ffe8', seed: 35 },
  ],
};
