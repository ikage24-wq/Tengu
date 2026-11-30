// Hammer trail: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_trail, seed 3) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hammer_trail',
  name: 'Hammer trail',
  dur: 0.55,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  loop: false,
  tags: ['combat', 'hammer', 'trail'],
  family: 'weapon_trail',
  seed: 3,
  opts: { weapon: 'hammer' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'slash', x: 6, y: -20, squash: 1, from: -134, to: 82, sweep: 1.45, ease: 'out', color: '#ffd66b', core: '#ffffff', s0: 25, s1: 25, a0: 0.38, a1: 0.38, fadeOut: 0.4, thick: 16, len: 0.95, soft: 0, t0: 0, t1: 0.55 },
    { id: 'l2', name: 'Edge', kind: 'slash', x: 6, y: -20, squash: 1, from: -134, to: 82, sweep: 1.45, ease: 'out', color: '#d4c4ff', core: '#ffffff', s0: 30.12, s1: 30.12, a0: 1, a1: 1, fadeOut: 0.35, thick: 4.4, len: 0.9, n: 2, gap: 8.8, soft: 0.12, t0: 0, t1: 0.55 },
    { id: 'l3', name: 'Glitter', kind: 'sparkles', t0: 0.17, t1: 0.55, x: 9.48, y: 4.76, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 3, color: '#ffd66b', core: '#ffffff', seed: 19 },
  ],
};
