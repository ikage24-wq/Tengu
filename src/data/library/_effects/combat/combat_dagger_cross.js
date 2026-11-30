// Dagger cross: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_dagger, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_dagger_cross',
  name: 'Dagger cross',
  dur: 0.45,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'dagger', 'cross'],
  family: 'weapon_dagger',
  seed: 12,
  opts: { style: 'cross' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.32, x: 6, y: -20, s0: 17, s1: 18.02, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -58, to: 58, n: 1, thick: 6.38, gap: 5.15, sweep: 1.9, len: 0.72, soft: 0.28, r0: 32, r1: 32, color: '#ffbede', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Second cut', kind: 'slash', t0: 0.1, t1: 0.45, x: 6, y: -20, s0: 17, s1: 18.02, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -58, to: 58, n: 1, thick: 6.38, gap: 5.15, sweep: 1.9, len: 0.72, soft: 0.28, r0: -32, r1: -32, color: '#ffbede', core: '#ffffff', ease: 'out' },
    { id: 'l3', name: 'Glint', kind: 'star', t0: 0.16, t1: 0.36, x: 21.28, y: -12.55, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#ffa0c8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.14, t1: 0.45, x: 21.28, y: -12.55, n: 3, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#ffa0c8', core: '#ffffff', seed: 86 },
    { id: 'l5', name: 'Cross glint', kind: 'star', t0: 0.14, t1: 0.34, x: 22, y: -20, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, r1: 45, color: '#ffa0c8', core: '#ffffff' },
  ],
};
