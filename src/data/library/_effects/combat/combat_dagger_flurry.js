// Dagger flurry: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_dagger, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_dagger_flurry',
  name: 'Dagger flurry',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'dagger', 'flurry'],
  family: 'weapon_dagger',
  seed: 13,
  opts: { style: 'flurry' },
  layers: [
    { id: 'l1', name: 'Cut 1', kind: 'slash', t0: 0, t1: 0.26, x: 6, y: -20, s0: 14, s1: 14.84, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -55, to: 52, n: 1, thick: 5.8, gap: 4.68, sweep: 2.3, len: 0.72, soft: 0.28, r0: -25, r1: -25, color: '#ffbede', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Cut 2', kind: 'slash', t0: 0.11, t1: 0.37, x: 8, y: -20, s0: 15, s1: 15.9, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -55, to: 52, n: 1, thick: 5.8, gap: 4.68, sweep: 2.3, len: 0.72, soft: 0.28, r0: 30, r1: 30, color: '#ffbede', core: '#ffffff', ease: 'out' },
    { id: 'l3', name: 'Cut 3', kind: 'slash', t0: 0.22, t1: 0.48, x: 10, y: -20, s0: 16, s1: 16.96, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -55, to: 52, n: 1, thick: 5.8, gap: 4.68, sweep: 2.3, len: 0.72, soft: 0.28, r0: 2, r1: 2, color: '#ffbede', core: '#ffffff', ease: 'out' },
    { id: 'l4', name: 'Glint', kind: 'star', t0: 0.25, t1: 0.45, x: 19.4, y: -7.06, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#ffa0c8', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.23, t1: 0.54, x: 19.4, y: -7.06, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#ffa0c8', core: '#ffffff', seed: 1 },
  ],
};
