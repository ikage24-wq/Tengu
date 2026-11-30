// Music shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 52) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_shot',
  name: 'Music shot',
  dur: 0.65,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'music',
  loop: false,
  tags: ['magic', 'music', 'projectile'],
  family: 'magic_projectile',
  seed: 52,
  opts: { element: 'music' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.14, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#ffb8d8', core: '#ffffff' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.65, x: 12, y: -24, dx: 150, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, rise: 8, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 44, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.65, x: 12, y: -24, dx: 150, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#ffb8d8', core: '#ffffff', seed: 78 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.65, x: 12, y: -24, dx: 150, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 25, shape: 'note', head: 1.15, upright: true, color: '#c0a8ff', core: '#ffffff', alt: '#a8e0ff' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.53, t1: 0.65, x: 162, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#c0a8ff', core: '#ffffff', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.53, t1: 0.65, x: 162, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#ffb8d8', core: '#ffffff', seed: 5 },
  ],
};
