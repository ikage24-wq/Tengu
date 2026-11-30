// Spear trail: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_trail, seed 3) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_spear_trail',
  name: 'Spear trail',
  dur: 0.55,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  loop: false,
  tags: ['combat', 'spear', 'trail'],
  family: 'weapon_trail',
  seed: 3,
  opts: { weapon: 'spear' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'slash', x: 6, y: -20, squash: 0.42, from: -64, to: 84, sweep: 1.45, ease: 'out', color: '#88c4f4', core: '#ffffff', s0: 36, s1: 36, a0: 0.38, a1: 0.38, fadeOut: 0.4, thick: 9, len: 0.95, soft: 0, t0: 0, t1: 0.55 },
    { id: 'l2', name: 'Edge', kind: 'slash', x: 6, y: -20, squash: 0.42, from: -64, to: 84, sweep: 1.45, ease: 'out', color: '#b4dcff', core: '#ffffff', s0: 38.88, s1: 38.88, a0: 1, a1: 1, fadeOut: 0.35, thick: 2.6, len: 0.9, n: 2, gap: 4.95, soft: 0.12, t0: 0, t1: 0.55 },
    { id: 'l3', name: 'Glitter', kind: 'sparkles', t0: 0.17, t1: 0.55, x: 9.76, y: -4.96, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 3, color: '#88c4f4', core: '#ffffff', seed: 19 },
  ],
};
