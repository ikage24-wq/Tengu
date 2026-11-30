// Claws double: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_claw, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_claw_double',
  name: 'Claws double',
  dur: 0.59,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'claw', 'double'],
  family: 'weapon_claw',
  seed: 12,
  opts: { style: 'double' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.42, x: 6, y: -20, s0: 20, s1: 21.2, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -52, to: 58, n: 3, thick: 3.77, gap: 5.98, sweep: 2.1, len: 0.72, soft: 0, marks: true, r0: 30, r1: 30, color: '#ffa4ce', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Second swipe', kind: 'slash', t0: 0.15, t1: 0.59, x: 6, y: -20, s0: 20, s1: 21.2, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -52, to: 58, n: 3, thick: 3.77, gap: 5.98, sweep: 2.1, len: 0.72, soft: 0, marks: true, r0: -30, r1: -30, color: '#ffa4ce', core: '#ffffff', ease: 'out' },
    { id: 'l3', name: 'Glint', kind: 'star', t0: 0.22, t1: 0.42, x: 23.66, y: -10.61, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#d4b4ff', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.2, t1: 0.54, x: 23.66, y: -10.61, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#d4b4ff', core: '#ffffff', seed: 86 },
    { id: 'l5', name: 'Cross star', kind: 'star', t0: 0.18, t1: 0.44, x: 24, y: -20, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, r1: 45, color: '#d4b4ff', core: '#ffffff' },
  ],
};
