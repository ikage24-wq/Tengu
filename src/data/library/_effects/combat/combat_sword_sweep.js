// Sword sweep: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_sword, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_sword_sweep',
  name: 'Sword sweep',
  dur: 0.45,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'sword', 'sweep'],
  family: 'weapon_sword',
  seed: 11,
  opts: { style: 'sweep' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.45, x: 6, y: -20, s0: 22.71, s1: 24.07, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.85, from: -78, to: 66, n: 2, thick: 10.15, gap: 6.5, sweep: 1.9, len: 0.72, soft: 0.28, r0: 0, r1: 0, color: '#c8d6ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.08, t1: 0.28, x: 15.24, y: -2.37, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#d8c0ff', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.4, x: 15.24, y: -2.37, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#d8c0ff', core: '#ffffff', seed: 89 },
    { id: 'l4', name: 'Swish', kind: 'slash', t0: 0.02, t1: 0.45, x: 6, y: -20, s0: 31, s1: 32, a0: 0.5, a1: 0.5, fadeOut: 0.35, squash: 0.85, from: -60, to: 56, thick: 2.4, sweep: 1.8, len: 0.6, color: '#d8c0ff', core: '#ffffff', ease: 'out' },
  ],
};
