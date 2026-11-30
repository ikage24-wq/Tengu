// Fist uppercut: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_fist, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_fist_uppercut',
  name: 'Fist uppercut',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'fist', 'uppercut'],
  family: 'weapon_fist',
  seed: 13,
  opts: { style: 'uppercut' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.54, x: 8, y: -20, s0: 16.93, s1: 17.95, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.7, from: 100, to: -95, n: 1, thick: 8.7, gap: 7.02, sweep: 2.2, len: 0.72, soft: 0.28, r0: 0, r1: 0, color: '#ffb898', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.08, t1: 0.42, x: 12, y: -40, s0: 3, s1: 11, color: '#ffb898', core: '#ffffff' },
    { id: 'l3', name: 'Star', kind: 'star', t0: 0.1, t1: 0.34, x: 12, y: -40, n: 6, s0: 3, s1: 16, a0: 1, a1: 0, color: '#ffe08a', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.54, x: 12, y: -40, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, rise: 10, color: '#ffe08a', core: '#ffffff', seed: 59 },
  ],
};
