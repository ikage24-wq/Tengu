// Sword overhead: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_sword, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_sword_overhead',
  name: 'Sword overhead',
  dur: 0.51,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'sword', 'overhead'],
  family: 'weapon_sword',
  seed: 12,
  opts: { style: 'overhead' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.51, x: 6, y: -20, s0: 27.13, s1: 28.76, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -128, to: 72, n: 2, thick: 11.6, gap: 7.15, sweep: 1.9, len: 0.72, soft: 0.31, r0: 0, r1: 0, color: '#c8d6ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.09, t1: 0.29, x: 14.38, y: 5.81, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#d8c0ff', core: '#ffffff' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.41, x: 14.38, y: 5.81, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#d8c0ff', core: '#ffffff', seed: 87 },
    { id: 'l4', name: 'Dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.11, t1: 0.51, x: 30, y: -2, n: 3, s0: 3, s1: 4.4, cone: 120, aim: -90, spread0: 2, spread1: 12, rise: 4, seed: 24 },
  ],
};
