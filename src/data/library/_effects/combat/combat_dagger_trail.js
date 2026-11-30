// Dagger trail: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_trail, seed 3) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_dagger_trail',
  name: 'Dagger trail',
  dur: 0.55,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  loop: false,
  tags: ['combat', 'dagger', 'trail'],
  family: 'weapon_trail',
  seed: 3,
  opts: { weapon: 'dagger' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'slash', x: 6, y: -20, squash: 1, from: -64, to: 60, sweep: 1.45, ease: 'out', color: '#ffa0c8', core: '#ffffff', s0: 17, s1: 17, a0: 0.38, a1: 0.38, fadeOut: 0.4, thick: 8, len: 0.95, soft: 0, t0: 0, t1: 0.55 },
    { id: 'l2', name: 'Edge', kind: 'slash', x: 6, y: -20, squash: 1, from: -64, to: 60, sweep: 1.45, ease: 'out', color: '#ffbede', core: '#ffffff', s0: 19.56, s1: 19.56, a0: 1, a1: 1, fadeOut: 0.35, thick: 2.6, len: 0.9, n: 2, gap: 4.4, soft: 0.12, t0: 0, t1: 0.55 },
    { id: 'l3', name: 'Glitter', kind: 'sparkles', t0: 0.17, t1: 0.55, x: 14.5, y: -5.28, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 3, color: '#ffa0c8', core: '#ffffff', seed: 19 },
  ],
};
