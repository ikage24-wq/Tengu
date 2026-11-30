// Hammer swing: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_hammer, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hammer_swing',
  name: 'Hammer swing',
  dur: 0.51,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'hammer', 'swing'],
  family: 'weapon_hammer',
  seed: 12,
  opts: { style: 'swing' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.51, x: 6, y: -20, s0: 27.13, s1: 28.76, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.9, from: -82, to: 62, n: 1, thick: 13.78, gap: 11.12, sweep: 1.9, len: 0.72, soft: 0.34, r0: 0, r1: 0, color: '#d4c4ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.09, t1: 0.41, x: 18.74, y: 1.56, s0: 3, s1: 11, color: '#ffd66b', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.11, t1: 0.41, x: 18.74, y: 1.56, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 4, color: '#d4c4ff', core: '#ffffff' },
  ],
};
