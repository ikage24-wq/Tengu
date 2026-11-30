// Landing dust (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// landing, seed 9) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_landing_big',
  name: 'Landing dust (big)',
  dur: 0.76,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'landing', 'big'],
  family: 'landing',
  seed: 9,
  opts: { size: 'big' },
  layers: [
    { id: 'l1', name: 'Dust left', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.76, y: -2, n: 5, s0: 4.8, s1: 7.68, cone: 26, aim: 180, spread0: 3, spread1: 28.8, rise: 3, seed: 55 },
    { id: 'l2', name: 'Dust right', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.76, y: -2, n: 5, s0: 4.8, s1: 7.68, cone: 26, aim: 0, spread0: 3, spread1: 28.8, rise: 3, seed: 10 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.49, y: 0, squash: 0.24, s0: 3, s1: 35.2, a0: 0.85, a1: 0, thick: 4, color: '#e0d0bc', core: '#ffffff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.09, t1: 0.65, y: 0, squash: 0.24, s0: 4, s1: 34, a0: 0.6, a1: 0, thick: 3, color: '#e0d0bc', core: '#ffffff' },
    { id: 'l5', name: 'Pebbles', kind: 'icons', t0: 0, t1: 0.76, y: -3, n: 3, s0: 3.4, s1: 3, a0: 1, a1: 0.6, cone: 150, aim: -90, spread0: 3, spread1: 24, rise: 10, fall: 26, spin: 1, shape: 'rock', colors: ['#f2e2cc', '#ead6bc'], core: '#fff6e8', seed: 13 },
  ],
};
