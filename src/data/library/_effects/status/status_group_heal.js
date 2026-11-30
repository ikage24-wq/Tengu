// Group heal: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// group_heal, seed 14) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_group_heal',
  name: 'Group heal',
  dur: 1.29,
  theme: 'shared',
  group: 'status',
  cat: 'heal',
  size: 'big',
  loop: false,
  tags: ['status', 'heal', 'group'],
  family: 'group_heal',
  seed: 14,
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 1.29, y: 0, squash: 0.3, s0: 20, s1: 70, a0: 0.6, a1: 0, color: '#9ee8b0', core: '#f4fff4', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 1.29, y: 0, squash: 0.3, s0: 12, s1: 52, a0: 0.85, a1: 0.85, fadeOut: 0.3, ease: 'pop', spin: 0.15, spin2: 0.1, figure: 'flower', n: 16, slots: 6, shape: 'plus', colors: ['#9ee8b0', '#ffc0d8'], color: '#9ee8b0', core: '#f4fff4' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.9, y: 0, squash: 0.3, s0: 10, s1: 76, a0: 0.9, a1: 0, thick: 6, color: '#9ee8b0', core: '#f4fff4' },
    { id: 'l4', name: 'Pluses', kind: 'icons', t0: 0.13, t1: 1.29, y: -4, n: 12, s0: 3.4, s1: 2.8, a0: 1, a1: 0.4, spread0: 20, spread1: 64, squash: 0.3, rise: 40, sway: 3, stagger: 0.5, shape: 'plus', colors: ['#9ee8b0', '#ffc0d8'], core: '#f4fff4', seed: 16 },
    { id: 'l5', name: 'Petals', kind: 'petals', t0: 0.26, t1: 1.29, y: -60, n: 9, s0: 3.2, s1: 2.8, a0: 1, a1: 0.8, spread0: 10, spread1: 60, rise: 0, fall: 40, sway: 6, spin: 1.5, color: '#ffc8d8', core: '#ffeef4', seed: 13 },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', t0: 0.19, t1: 1.29, y: -20, n: 9, s0: 3, s1: 1.6, a0: 1, a1: 0.2, spread0: 20, spread1: 60, squash: 0.5, rise: 26, color: '#fff2c0', core: '#ffffff', seed: 84 },
  ],
};
