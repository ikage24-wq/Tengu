// Thrown knife hit: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_knife_hit',
  name: 'Thrown knife hit',
  dur: 0.47,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  loop: false,
  tags: ['combat', 'projectile', 'knife', 'hit'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'knife', phase: 'hit' },
  layers: [
    { id: 'l1', name: 'Spark', kind: 'star', t0: 0, t1: 0.16, y: -22, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, r1: 45, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l2', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.24, y: -22, n: 6, s0: 8, s1: 4, a0: 1, a1: 0, spread0: 3, spread1: 18, thick: 1.8, color: '#e8f0ff', core: '#ffffff', seed: 73 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.47, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: '#ffb8d0', core: '#ffffff', seed: 88 },
  ],
};
