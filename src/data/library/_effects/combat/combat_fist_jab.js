// Fist jab: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_fist, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_fist_jab',
  name: 'Fist jab',
  dur: 0.35,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'fist', 'jab'],
  family: 'weapon_fist',
  seed: 11,
  opts: { style: 'jab' },
  layers: [
    { id: 'l1', name: 'Lines', kind: 'thrust', t0: 0, t1: 0.21, x: 0, y: -22, s0: 17.6, s1: 19.2, a0: 0.85, a1: 0.85, fadeOut: 0.3, n: 3, gap: 6, thick: 2, sweep: 1.6, len: 0.7, color: '#ffe08a', core: '#ffffff', seed: 6, ease: 'out' },
    { id: 'l2', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.02, t1: 0.26, x: 18, y: -22, s0: 3, s1: 8, color: '#ffb898', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.24, x: 18, y: -22, s0: 3, s1: 14.4, a0: 0.9, a1: 0, thick: 2.8, color: '#ffe08a', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.35, x: 18, y: -22, n: 3, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 14.4, color: '#ffe08a', core: '#ffffff', seed: 89 },
  ],
};
