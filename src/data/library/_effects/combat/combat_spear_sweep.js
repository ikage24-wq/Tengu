// Spear sweep: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_spear, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_spear_sweep',
  name: 'Spear sweep',
  dur: 0.51,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'spear', 'sweep'],
  family: 'weapon_spear',
  seed: 12,
  opts: { style: 'sweep' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.51, x: 4, y: -16, s0: 35.48, s1: 37.61, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.42, from: -60, to: 80, n: 1, thick: 7.25, gap: 5.85, sweep: 1.7, len: 0.8, soft: 0.26, r0: 0, r1: 0, color: '#b4dcff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.11, t1: 0.31, x: 10.16, y: -1.32, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#88c4f4', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.09, t1: 0.43, x: 10.16, y: -1.32, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#88c4f4', core: '#ffffff', seed: 87 },
    { id: 'l4', name: 'Echo', kind: 'slash', t0: 0.04, t1: 0.51, x: 4, y: -16, s0: 40, s1: 41, a0: 0.45, a1: 0.45, fadeOut: 0.35, squash: 0.42, from: -50, to: 70, thick: 2, sweep: 1.7, len: 0.6, color: '#88c4f4', core: '#ffffff', ease: 'out' },
  ],
};
