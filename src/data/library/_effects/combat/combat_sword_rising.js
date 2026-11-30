// Sword rising: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_sword, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_sword_rising',
  name: 'Sword rising',
  dur: 0.48,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'sword', 'rising'],
  family: 'weapon_sword',
  seed: 13,
  opts: { style: 'rising' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.48, x: 6, y: -20, s0: 22.57, s1: 23.93, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.9, from: 82, to: -96, n: 2, thick: 10.15, gap: 6.5, sweep: 1.9, len: 0.72, soft: 0.28, r0: 0, r1: 0, color: '#c8d6ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.09, t1: 0.29, x: 3.64, y: -40.21, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#d8c0ff', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.41, x: 3.64, y: -40.21, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#d8c0ff', core: '#ffffff', seed: 59 },
    { id: 'l4', name: 'Lift', kind: 'sparkles', t0: 0.05, t1: 0.48, x: 18, y: -26, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 18, color: '#d8c0ff', core: '#ffffff', seed: 86 },
  ],
};
