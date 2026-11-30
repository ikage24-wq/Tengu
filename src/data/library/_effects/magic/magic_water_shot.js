// Water shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 43) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_water_shot',
  name: 'Water shot',
  dur: 0.65,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'water',
  loop: false,
  tags: ['magic', 'water', 'projectile'],
  family: 'magic_projectile',
  seed: 43,
  opts: { element: 'water' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.14, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#b8e6ff', core: '#ffffff' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.65, x: 12, y: -24, dx: 153, lob: 10, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, fall: 10, shape: ['drop', 'bubble'], colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', alt: '#8ee0e0', seed: 21, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.65, x: 12, y: -24, dx: 153, lob: 10, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#b8e6ff', core: '#ffffff', seed: 6 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.65, x: 12, y: -24, dx: 153, lob: 10, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 31, shape: 'drop', head: 1.15, aimed: -90, color: '#7fc0f0', core: '#ffffff', alt: '#8ee0e0' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.53, t1: 0.65, x: 165, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#7fc0f0', core: '#ffffff', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.53, t1: 0.65, x: 165, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#b8e6ff', core: '#ffffff', seed: 12 },
  ],
};
