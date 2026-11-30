// Hit, pop (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_pop_tap',
  name: 'Hit, pop (tap)',
  dur: 0.36,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'tap',
  loop: false,
  tags: ['combat', 'hit', 'pop', 'tap'],
  family: 'hit',
  seed: 7,
  opts: { size: 'tap', style: 'pop' },
  layers: [
    { id: 'l1', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.27, y: -22, s0: 1.91, s1: 7.63, color: '#ffb8d0', core: '#ffffff' },
    { id: 'l2', name: 'Puffs', kind: 'puffs', t0: 0.02, t1: 0.36, y: -22, n: 3, s0: 2.54, s1: 3.82, a0: 0.9, a1: 0, spread0: 3, spread1: 11.45, rise: 4, color: '#fff4f8', core: '#f0c8d8', seed: 96 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.01, t1: 0.22, y: -22, s0: 1.91, s1: 13.99, a0: 0.9, a1: 0, thick: 2.54, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.36, y: -22, n: 2, s0: 2, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 12.72, color: '#ffe9a8', core: '#ffffff', seed: 58 },
  ],
};
