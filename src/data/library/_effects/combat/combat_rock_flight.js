// Thrown stone flight: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_rock_flight',
  name: 'Thrown stone flight',
  dur: 0.64,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  loop: false,
  tags: ['combat', 'projectile', 'rock', 'flight'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'rock', phase: 'flight' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.13, x: 10, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: '#e8cca4', core: '#fff6e8' },
    { id: 'l2', name: 'Glints', kind: 'trail', t0: 0, t1: 0.64, x: 10, y: -22, dx: 168, lob: 30, go: 0.85, ease: 'linear', n: 6, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: '#e8cca4', core: '#fff6e8', seed: 88 },
    { id: 'l3', name: 'Shot', kind: 'comet', t0: 0, t1: 0.64, x: 10, y: -22, dx: 168, lob: 30, go: 0.85, ease: 'linear', s0: 3, s1: 3, a0: 1, a1: 1, fadeOut: 0.12, len: 10, glow: 1.4, shape: 'rock', head: 1.4, spin: 1.5, color: '#f2e4cc', core: '#fff6e8', tint: '#dcb890' },
  ],
};
