// Axe cleave: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_axe, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_axe_cleave',
  name: 'Axe cleave',
  dur: 0.53,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'axe', 'cleave'],
  family: 'weapon_axe',
  seed: 12,
  opts: { style: 'cleave' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.53, x: 6, y: -20, s0: 31.31, s1: 33.19, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.62, from: -72, to: 72, n: 2, thick: 13.05, gap: 7.8, sweep: 1.9, len: 0.72, soft: 0.31, r0: 0, r1: 0, color: '#ffcf9c', core: '#fffbf0', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.1, t1: 0.3, x: 15.67, y: -1.54, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#ffb070', core: '#fffbf0' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', t0: 0.08, t1: 0.42, x: 15.67, y: -1.54, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: '#ffb070', core: '#fffbf0', seed: 87 },
    { id: 'l4', name: 'Shards', kind: 'shards', t0: 0.12, t1: 0.42, x: 15.67, y: -1.54, n: 8, s0: 4, s1: 20, a0: 1, a1: 0, thick: 3, color: '#ffb070', seed: 24 },
  ],
};
