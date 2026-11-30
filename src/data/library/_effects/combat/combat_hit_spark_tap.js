// Hit, spark (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_spark_tap',
  name: 'Hit, spark (tap)',
  dur: 0.36,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'tap',
  loop: false,
  tags: ['combat', 'hit', 'spark', 'tap'],
  family: 'hit',
  seed: 7,
  opts: { size: 'tap', style: 'spark' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.11, y: -22, s0: 2.54, s1: 11.45, a0: 0.9, a1: 0, color: '#ffe6a0', core: '#ffffff', add: true },
    { id: 'l2', name: 'Flash star', kind: 'star', t0: 0, t1: 0.15, y: -22, n: 4, s0: 3.18, s1: 16.54, a0: 1, a1: 0, r1: 20, color: '#ffe6a0', core: '#ffffff' },
    { id: 'l3', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.2, y: -22, n: 4, s0: 7, s1: 5, a0: 1, a1: 0, spread0: 4, spread1: 16.54, thick: 2.15, color: '#ffc0dc', core: '#ffffff', seed: 96 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.01, t1: 0.22, y: -22, s0: 1.91, s1: 13.99, a0: 0.9, a1: 0, thick: 2.54, color: '#ffc0dc', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.36, y: -22, n: 2, s0: 2, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 12.72, color: '#ffc0dc', core: '#ffffff', seed: 58 },
  ],
};
