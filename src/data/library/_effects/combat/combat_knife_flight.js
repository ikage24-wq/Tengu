// Thrown knife flight: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_knife_flight',
  name: 'Thrown knife flight',
  dur: 0.64,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  loop: false,
  tags: ['combat', 'projectile', 'knife', 'flight'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'knife', phase: 'flight' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.13, x: 10, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l2', name: 'Glints', kind: 'trail', t0: 0, t1: 0.64, x: 10, y: -22, dx: 168, lob: 0, go: 0.85, ease: 'linear', n: 6, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: '#ffb8d0', core: '#ffffff', seed: 88 },
    { id: 'l3', name: 'Shot', kind: 'comet', t0: 0, t1: 0.64, x: 10, y: -22, dx: 168, lob: 0, go: 0.85, ease: 'linear', s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeOut: 0.12, len: 16, glow: 1.4, shape: 'blade', head: 2.2, spin: 3, color: '#f0f4ff', core: '#ffffff', tint: '#dce6f8', alt: '#ffb8d0' },
  ],
};
