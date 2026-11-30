// Regen: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// regen, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_regen',
  name: 'Regen',
  dur: 2.2,
  theme: 'shared',
  group: 'status',
  cat: 'heal',
  loop: true,
  tags: ['status', 'heal', 'regen', 'loop'],
  family: 'regen',
  seed: 13,
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 2.2, ease: 'linear', a0: 0.6, a1: 0.6, y: -20, squash: 1.3, s0: 20, s1: 20, rim: 'soft', pulse: 0.1, cycles: 2, color: '#a8ecc8', core: '#f6fff8' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 2.2, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.3, s0: 20, s1: 20, rim: true, pulse: 0.06, cycles: 2, color: '#a8ecc8', core: '#f6fff8' },
    { id: 'l3', name: 'Pluses', kind: 'emit', t0: 0, t1: 2.2, ease: 'linear', a0: 1, a1: 1, y: -12, n: 4, w: 28, h: 26, s0: 2.4, s1: 3, rise: 24, sway: 3, cycles: 2, shape: 'plus', colors: ['#a8ecc8', '#ffc0d8'], core: '#f6fff8', seed: 1 },
    { id: 'l4', name: 'Leaves', kind: 'emit', t0: 0, t1: 2.2, ease: 'linear', a0: 1, a1: 1, y: -10, n: 3, w: 30, h: 24, s0: 2.8, s1: 2.6, rise: 18, sway: 5, spin: 0.4, cycles: 2, shape: 'leaf', colors: ['#9edc84', '#b8ec9c'], core: '#f4ffe8', seed: 59 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.2, ease: 'linear', a0: 1, a1: 1, y: -14, n: 3, w: 30, h: 30, s0: 2.4, s1: 1.4, rise: 18, cycles: 2, shape: 'sparkle', color: '#ffe9a8', core: '#ffffff', seed: 86 },
  ],
};
