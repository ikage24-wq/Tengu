// Heal (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// heal, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_heal_hit',
  name: 'Heal (hit)',
  dur: 1.16,
  theme: 'shared',
  group: 'status',
  cat: 'heal',
  size: 'hit',
  loop: false,
  tags: ['status', 'heal', 'hit'],
  family: 'heal',
  seed: 12,
  opts: { size: 'hit' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.16, y: -20, squash: 1.2, s0: 10, s1: 22, a0: 0.5, a1: 0, color: '#9ee8b0', core: '#9ee8b0' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.7, y: 0, squash: 0.3, s0: 6, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#9ee8b0', core: '#f4fff4' },
    { id: 'l3', name: 'Bloom', kind: 'bloom', t0: 0.06, t1: 0.7, y: -22, n: 5, s0: 4, s1: 15, a0: 1, a1: 0, open: 0.6, r1: 30, color: '#ffc0d8', core: '#f4fff4' },
    { id: 'l4', name: 'Pluses', kind: 'icons', t0: 0.06, t1: 1.16, y: -18, n: 5, s0: 3.2, s1: 2.8, a0: 1, a1: 0.4, cone: 110, aim: -90, spread0: 4, spread1: 14, rise: 30, sway: 3, stagger: 0.4, shape: 'plus', colors: ['#9ee8b0', '#ffc0d8'], core: '#f4fff4', seed: 86 },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.12, t1: 1.16, y: -20, n: 5, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: 22, color: '#fff2c0', core: '#ffffff', seed: 87 },
  ],
};
