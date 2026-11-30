// Throwing star hit: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_star_hit',
  name: 'Throwing star hit',
  dur: 0.47,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  loop: false,
  tags: ['combat', 'projectile', 'star', 'hit'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'star', phase: 'hit' },
  layers: [
    { id: 'l1', name: 'Star burst', kind: 'icons', t0: 0, t1: 0.47, y: -22, n: 5, s0: 3, s1: 2.6, a0: 1, a1: 0.5, spread0: 3, spread1: 22, spin: 1.5, shape: 'star', colors: ['#ffe9a8', '#ffc8e0'], core: '#ffffff', seed: 73 },
    { id: 'l2', name: 'Shine', kind: 'star', t0: 0, t1: 0.14, y: -22, n: 5, s0: 3, s1: 13, a0: 1, a1: 0, color: '#ffd66b', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: '#ffc8e0', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.47, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: '#ffc8e0', core: '#ffffff', seed: 88 },
  ],
};
