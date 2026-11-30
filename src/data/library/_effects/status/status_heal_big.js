// Heal (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// heal, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_heal_big',
  name: 'Heal (big)',
  dur: 1.44,
  theme: 'shared',
  group: 'status',
  cat: 'heal',
  size: 'big',
  loop: false,
  tags: ['status', 'heal', 'big'],
  family: 'heal',
  seed: 12,
  opts: { size: 'big' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.44, y: -20, squash: 1.2, s0: 16, s1: 35.2, a0: 0.5, a1: 0, color: '#9ee8b0', core: '#9ee8b0' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.86, y: 0, squash: 0.3, s0: 6, s1: 41.6, a0: 0.9, a1: 0, thick: 4, color: '#9ee8b0', core: '#f4fff4' },
    { id: 'l3', name: 'Bloom', kind: 'bloom', t0: 0.07, t1: 0.86, y: -22, n: 5, s0: 6.4, s1: 24, a0: 1, a1: 0, open: 0.6, r1: 30, color: '#ffc0d8', core: '#f4fff4' },
    { id: 'l4', name: 'Pluses', kind: 'icons', t0: 0.07, t1: 1.44, y: -18, n: 8, s0: 4.05, s1: 3.54, a0: 1, a1: 0.4, cone: 110, aim: -90, spread0: 4, spread1: 22.4, rise: 48, sway: 3, stagger: 0.4, shape: 'plus', colors: ['#9ee8b0', '#ffc0d8'], core: '#f4fff4', seed: 86 },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.14, t1: 1.44, y: -20, n: 8, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 28.8, rise: 35.2, color: '#fff2c0', core: '#ffffff', seed: 87 },
    { id: 'l6', name: 'Light', kind: 'beam', t0: 0, t1: 1.15, y: 0, r0: -90, s0: 10, s1: 66, a0: 0.75, a1: 0.75, thick: 7, wave: 0.12, color: '#9ee8b0', core: '#f4fff4' },
    { id: 'l7', name: 'Petals', kind: 'petals', t0: 0.14, t1: 1.44, y: -44, n: 7, s0: 3.2, s1: 2.8, a0: 1, a1: 0.8, spread0: 4, spread1: 24, rise: 4, fall: 34, sway: 6, spin: 1.5, color: '#ffc8d8', core: '#ffeef4', seed: 24 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.29, s0: 1, s1: 1, a0: 0.1, a1: 0, color: '#f4fff4' },
  ],
};
