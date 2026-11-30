// Axe trail: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_trail, seed 3) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_axe_trail',
  name: 'Axe trail',
  dur: 0.55,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  loop: false,
  tags: ['combat', 'axe', 'trail'],
  family: 'weapon_trail',
  seed: 3,
  opts: { weapon: 'axe' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'slash', x: 6, y: -20, squash: 1, from: -126, to: 80, sweep: 1.45, ease: 'out', color: '#ffb070', core: '#fffbf0', s0: 27, s1: 27, a0: 0.38, a1: 0.38, fadeOut: 0.4, thick: 15, len: 0.95, soft: 0, t0: 0, t1: 0.55 },
    { id: 'l2', name: 'Edge', kind: 'slash', x: 6, y: -20, squash: 1, from: -126, to: 80, sweep: 1.45, ease: 'out', color: '#ffcf9c', core: '#fffbf0', s0: 31.8, s1: 31.8, a0: 1, a1: 1, fadeOut: 0.35, thick: 4, len: 0.9, n: 2, gap: 8.25, soft: 0.12, t0: 0, t1: 0.55 },
    { id: 'l3', name: 'Glitter', kind: 'sparkles', t0: 0.17, t1: 0.55, x: 10.69, y: 6.59, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 3, color: '#ffb070', core: '#fffbf0', seed: 19 },
  ],
};
