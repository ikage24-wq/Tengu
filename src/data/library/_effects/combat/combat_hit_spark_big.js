// Hit, spark (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_spark_big',
  name: 'Hit, spark (big)',
  dur: 0.89,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'hit', 'spark', 'big'],
  family: 'hit',
  seed: 7,
  opts: { size: 'big', style: 'spark' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.16, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' },
    { id: 'l2', name: 'Core', kind: 'glow', t0: 0, t1: 0.27, y: -22, s0: 6.57, s1: 29.54, a0: 0.9, a1: 0, color: '#ffe6a0', core: '#ffffff', add: true },
    { id: 'l3', name: 'Flash star', kind: 'star', t0: 0, t1: 0.37, y: -22, n: 8, s0: 8.21, s1: 42.68, a0: 1, a1: 0, r1: 20, color: '#ffe6a0', core: '#ffffff' },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0, t1: 0.49, y: -22, n: 11, s0: 18.06, s1: 5, a0: 1, a1: 0, spread0: 4, spread1: 42.68, thick: 3.46, color: '#ffc0dc', core: '#ffffff', seed: 96 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.55, y: -22, s0: 4.92, s1: 36.11, a0: 0.9, a1: 0, thick: 6.57, color: '#ffc0dc', core: '#ffffff' },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.89, y: -22, n: 6, s0: 4.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 32.83, color: '#ffc0dc', core: '#ffffff', seed: 58 },
    { id: 'l7', name: 'Second ring', kind: 'ring', t0: 0.13, t1: 0.76, y: -22, s0: 6.57, s1: 52.52, a0: 0.7, a1: 0, thick: 4.92, color: '#ffe6a0', core: '#ffffff' },
    { id: 'l8', name: 'Shards', kind: 'shards', t0: 0, t1: 0.45, y: -22, n: 9, s0: 9.85, s1: 42.68, a0: 1, a1: 0, thick: 4.92, color: '#ffc0dc', seed: 74 },
  ],
};
