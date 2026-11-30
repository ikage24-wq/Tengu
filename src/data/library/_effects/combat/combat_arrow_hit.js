// Arrow hit: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_arrow_hit',
  name: 'Arrow hit',
  dur: 0.47,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  loop: false,
  tags: ['combat', 'projectile', 'arrow', 'hit'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'arrow', phase: 'hit' },
  layers: [
    { id: 'l1', name: 'Spark', kind: 'star', t0: 0, t1: 0.19, y: -22, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, color: '#ffd66b', core: '#ffffff' },
    { id: 'l2', name: 'Feathers', kind: 'icons', t0: 0, t1: 0.47, y: -22, n: 3, s0: 3, s1: 3, a0: 1, a1: 0.6, spread0: 2, spread1: 14, fall: 16, sway: 5, shape: 'feather', colors: ['#fffaf2', '#ffe4ec'], core: '#d8cfe6', seed: 73 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: '#ffd66b', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.47, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: '#ffd66b', core: '#ffffff', seed: 88 },
  ],
};
