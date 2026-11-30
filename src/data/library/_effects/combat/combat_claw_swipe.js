// Claws swipe: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_claw, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_claw_swipe',
  name: 'Claws swipe',
  dur: 0.43,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'claw', 'swipe'],
  family: 'weapon_claw',
  seed: 11,
  opts: { style: 'swipe' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.43, x: 6, y: -20, s0: 18.92, s1: 20.06, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -52, to: 58, n: 3, thick: 3.77, gap: 5.98, sweep: 2.1, len: 0.66, soft: 0, marks: true, r0: 18, r1: 18, color: '#ffa4ce', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.06, t1: 0.26, x: 10.58, y: -1.64, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#d4b4ff', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.38, x: 10.58, y: -1.64, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#d4b4ff', core: '#ffffff', seed: 89 },
  ],
};
