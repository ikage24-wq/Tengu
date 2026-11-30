// Thrown stone hit: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_rock_hit',
  name: 'Thrown stone hit',
  dur: 0.47,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  loop: false,
  tags: ['combat', 'projectile', 'rock', 'hit'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'rock', phase: 'hit' },
  layers: [
    { id: 'l1', name: 'Dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.47, y: -20, n: 4, s0: 3, s1: 4.6, spread0: 3, spread1: 16, rise: 5, seed: 73 },
    { id: 'l2', name: 'Chips', kind: 'icons', t0: 0, t1: 0.47, y: -22, n: 3, s0: 3.6, s1: 3.2, a0: 1, a1: 0.6, cone: 140, aim: -90, spread0: 2, spread1: 16, rise: 8, fall: 30, spin: 1, shape: 'rock', colors: ['#dcb890', '#e8cca4'], core: '#fff6e8', seed: 88 },
    { id: 'l3', name: 'Star', kind: 'star', t0: 0, t1: 0.14, y: -22, n: 4, s0: 2, s1: 10, a0: 1, a1: 0, color: '#fff2c0', core: '#fff6e8' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: '#e8cca4', core: '#fff6e8' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.47, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: '#e8cca4', core: '#fff6e8', seed: 9 },
  ],
};
