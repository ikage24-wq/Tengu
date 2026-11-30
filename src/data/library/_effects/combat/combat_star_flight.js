// Throwing star flight: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_star_flight',
  name: 'Throwing star flight',
  dur: 0.64,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  loop: false,
  tags: ['combat', 'projectile', 'star', 'flight'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'star', phase: 'flight' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.13, x: 10, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffc8e0', core: '#ffffff' },
    { id: 'l2', name: 'Glints', kind: 'trail', t0: 0, t1: 0.64, x: 10, y: -22, dx: 168, lob: 0, go: 0.85, ease: 'linear', n: 6, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: '#ffc8e0', core: '#ffffff', seed: 88 },
    { id: 'l3', name: 'Shot', kind: 'comet', t0: 0, t1: 0.64, x: 10, y: -22, dx: 168, lob: 0, go: 0.85, ease: 'linear', s0: 3.4, s1: 3.4, a0: 1, a1: 1, fadeOut: 0.12, len: 18, glow: 1.4, shape: 'star', head: 1.3, spin: 2.5, color: '#ffe9a8', core: '#ffffff', tint: '#ffd66b' },
  ],
};
