// Hit, pop (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_pop_hit',
  name: 'Hit, pop (hit)',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'hit', 'pop', 'hit'],
  family: 'hit',
  seed: 7,
  opts: { size: 'hit', style: 'pop' },
  layers: [
    { id: 'l1', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.41, y: -22, s0: 3.08, s1: 12.31, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l2', name: 'Puffs', kind: 'puffs', t0: 0.03, t1: 0.54, y: -22, n: 5, s0: 4.1, s1: 6.16, a0: 0.9, a1: 0, spread0: 3, spread1: 18.47, rise: 4, color: '#fff4f8', core: '#f0c8d8', seed: 96 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.33, y: -22, s0: 3.08, s1: 22.57, a0: 0.9, a1: 0, thick: 4.1, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.54, y: -22, n: 4, s0: 2.87, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 20.52, color: '#ffe9a8', core: '#ffffff', seed: 58 },
  ],
};
