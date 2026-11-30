// Candy shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 51) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_shot',
  name: 'Candy shot',
  dur: 0.64,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'candy',
  loop: false,
  tags: ['magic', 'candy', 'projectile'],
  family: 'magic_projectile',
  seed: 51,
  opts: { element: 'candy' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.14, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#a8e8f0', core: '#fff4fa' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.64, x: 12, y: -24, dx: 164, lob: 18, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, fall: 10, shape: ['candy', 'heart'], colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 48, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.64, x: 12, y: -24, dx: 164, lob: 18, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#a8e8f0', core: '#fff4fa', seed: 13 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.64, x: 12, y: -24, dx: 164, lob: 18, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 31, shape: 'candy', head: 1.15, spin: 2, color: '#ffa8d0', core: '#fff4fa', alt: '#ffe08a' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.52, t1: 0.64, x: 176, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.52, t1: 0.64, x: 176, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#a8e8f0', core: '#fff4fa', seed: 94 },
  ],
};
