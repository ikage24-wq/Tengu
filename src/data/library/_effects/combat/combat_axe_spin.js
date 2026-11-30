// Axe spin: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_axe, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_axe_spin',
  name: 'Axe spin',
  dur: 0.67,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'axe', 'spin'],
  family: 'weapon_axe',
  seed: 13,
  opts: { style: 'spin' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.67, x: 6, y: -14, s0: 26.34, s1: 27.92, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.32, from: -180, to: 190, n: 2, thick: 10.15, gap: 6.5, sweep: 1.5, len: 0.82, soft: 0.31, r0: 0, r1: 0, color: '#ffcf9c', core: '#fffbf0', ease: 'out' },
    { id: 'l2', name: 'Dust ring', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.1, t1: 0.67, y: -2, n: 6, s0: 3, s1: 4.6, squash: 0.3, spread0: 10, spread1: 30, rise: 4, seed: 59 },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.2, t1: 0.67, y: -14, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 18, spread1: 32, squash: 0.35, color: '#ffb070', core: '#fffbf0', seed: 86 },
  ],
};
