// Ice shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 42) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_ice_shot',
  name: 'Ice shot',
  dur: 0.71,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'ice',
  loop: false,
  tags: ['magic', 'ice', 'projectile'],
  family: 'magic_projectile',
  seed: 42,
  opts: { element: 'ice' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.16, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#d4f2ff', core: '#ffffff' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.71, x: 12, y: -24, dx: 157, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, fall: 14, shape: ['crystal', 'flake'], colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', alt: '#b8c8ff', seed: 79, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.71, x: 12, y: -24, dx: 157, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#d4f2ff', core: '#ffffff', seed: 86 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.71, x: 12, y: -24, dx: 157, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 24, shape: 'crystal', head: 1.15, aimed: 90, color: '#9fdcf5', core: '#ffffff', alt: '#b8c8ff' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.58, t1: 0.71, x: 169, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#9fdcf5', core: '#ffffff', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.58, t1: 0.71, x: 169, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#d4f2ff', core: '#ffffff', seed: 2 },
  ],
};
