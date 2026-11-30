// Hit, pop (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_pop_big',
  name: 'Hit, pop (big)',
  dur: 0.89,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'hit', 'pop', 'big'],
  family: 'hit',
  seed: 7,
  opts: { size: 'big', style: 'pop' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.16, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' },
    { id: 'l2', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.67, y: -22, s0: 4.92, s1: 19.7, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l3', name: 'Puffs', kind: 'puffs', t0: 0.04, t1: 0.89, y: -22, n: 8, s0: 6.57, s1: 9.85, a0: 0.9, a1: 0, spread0: 3, spread1: 29.54, rise: 4, color: '#fff4f8', core: '#f0c8d8', seed: 96 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.55, y: -22, s0: 4.92, s1: 36.11, a0: 0.9, a1: 0, thick: 6.57, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.89, y: -22, n: 6, s0: 4.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 32.83, color: '#ffe9a8', core: '#ffffff', seed: 58 },
    { id: 'l6', name: 'Second ring', kind: 'ring', t0: 0.13, t1: 0.76, y: -22, s0: 6.57, s1: 52.52, a0: 0.7, a1: 0, thick: 4.92, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l7', name: 'Shards', kind: 'shards', t0: 0, t1: 0.45, y: -22, n: 9, s0: 9.85, s1: 42.68, a0: 1, a1: 0, thick: 4.92, color: '#ffe9a8', seed: 74 },
  ],
};
