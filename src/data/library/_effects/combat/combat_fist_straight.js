// Fist straight: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_fist, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_fist_straight',
  name: 'Fist straight',
  dur: 0.45,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'fist', 'straight'],
  family: 'weapon_fist',
  seed: 12,
  opts: { style: 'straight' },
  layers: [
    { id: 'l1', name: 'Lines', kind: 'thrust', t0: 0, t1: 0.27, x: 0, y: -22, s0: 24.2, s1: 26.4, a0: 0.85, a1: 0.85, fadeOut: 0.3, n: 3, gap: 6, thick: 2, sweep: 1.6, len: 0.7, color: '#ffe08a', core: '#ffffff', seed: 86, ease: 'out' },
    { id: 'l2', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.03, t1: 0.34, x: 18, y: -22, s0: 3, s1: 11, color: '#ffb898', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.32, x: 18, y: -22, s0: 3, s1: 19.8, a0: 0.9, a1: 0, thick: 3.85, color: '#ffe08a', core: '#ffffff' },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0.04, t1: 0.27, x: 18, y: -22, n: 6, s0: 8.8, s1: 4, a0: 1, a1: 0, spread0: 4, spread1: 22, thick: 2, color: '#ffe08a', core: '#ffffff', seed: 87 },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.45, x: 18, y: -22, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 19.8, color: '#ffe08a', core: '#ffffff', seed: 24 },
  ],
};
