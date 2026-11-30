// Staff trail: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_trail, seed 3) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_staff_trail',
  name: 'Staff trail',
  dur: 0.55,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  loop: false,
  tags: ['combat', 'staff', 'trail'],
  family: 'weapon_trail',
  seed: 3,
  opts: { weapon: 'staff' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'slash', x: 6, y: -20, squash: 1, from: -90, to: 450, sweep: 1.3, ease: 'out', color: '#ffe08a', core: '#ffffff', s0: 18, s1: 18, a0: 0.38, a1: 0.38, fadeOut: 0.4, thick: 10, len: 0.55, soft: 0, t0: 0, t1: 0.55 },
    { id: 'l2', name: 'Edge', kind: 'slash', x: 6, y: -20, squash: 1, from: -90, to: 450, sweep: 1.3, ease: 'out', color: '#a4e6c8', core: '#ffffff', s0: 21.2, s1: 21.2, a0: 1, a1: 1, fadeOut: 0.35, thick: 2.8, len: 0.5, n: 2, gap: 5.5, soft: 0.12, t0: 0, t1: 0.55 },
    { id: 'l3', name: 'Glitter', kind: 'sparkles', t0: 0.17, t1: 0.55, x: 6, y: -2, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 3, color: '#ffe08a', core: '#ffffff', seed: 19 },
  ],
};
