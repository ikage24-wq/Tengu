// Dagger flick: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_dagger, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_dagger_flick',
  name: 'Dagger flick',
  dur: 0.33,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'dagger', 'flick'],
  family: 'weapon_dagger',
  seed: 11,
  opts: { style: 'flick' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.33, x: 6, y: -20, s0: 15.14, s1: 16.05, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.9, from: -62, to: 54, n: 1, thick: 6.67, gap: 5.38, sweep: 2.2, len: 0.7, soft: 0.24, r0: 0, r1: 0, color: '#ffbede', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.04, t1: 0.24, x: 14.9, y: -8.98, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#ffa0c8', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.02, t1: 0.33, x: 14.9, y: -8.98, n: 3, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#ffa0c8', core: '#ffffff', seed: 89 },
  ],
};
