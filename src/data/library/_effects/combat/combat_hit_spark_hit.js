// Hit, spark (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_spark_hit',
  name: 'Hit, spark (hit)',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'hit', 'spark', 'hit'],
  family: 'hit',
  seed: 7,
  opts: { size: 'hit', style: 'spark' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.16, y: -22, s0: 4.1, s1: 18.47, a0: 0.9, a1: 0, color: '#ffe6a0', core: '#ffffff', add: true },
    { id: 'l2', name: 'Flash star', kind: 'star', t0: 0, t1: 0.23, y: -22, n: 6, s0: 5.13, s1: 26.67, a0: 1, a1: 0, r1: 20, color: '#ffe6a0', core: '#ffffff' },
    { id: 'l3', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.3, y: -22, n: 7, s0: 11.28, s1: 5, a0: 1, a1: 0, spread0: 4, spread1: 26.67, thick: 2.73, color: '#ffc0dc', core: '#ffffff', seed: 96 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.33, y: -22, s0: 3.08, s1: 22.57, a0: 0.9, a1: 0, thick: 4.1, color: '#ffc0dc', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.54, y: -22, n: 4, s0: 2.87, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 20.52, color: '#ffc0dc', core: '#ffffff', seed: 58 },
  ],
};
