// Landing dust (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// landing, seed 9) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_landing_hit',
  name: 'Landing dust (hit)',
  dur: 0.63,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'landing', 'hit'],
  family: 'landing',
  seed: 9,
  opts: { size: 'hit' },
  layers: [
    { id: 'l1', name: 'Dust left', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.63, y: -2, n: 3, s0: 3, s1: 4.8, cone: 26, aim: 180, spread0: 3, spread1: 18, rise: 3, seed: 55 },
    { id: 'l2', name: 'Dust right', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.63, y: -2, n: 3, s0: 3, s1: 4.8, cone: 26, aim: 0, spread0: 3, spread1: 18, rise: 3, seed: 10 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.41, y: 0, squash: 0.24, s0: 3, s1: 22, a0: 0.85, a1: 0, thick: 2.5, color: '#e0d0bc', core: '#ffffff' },
  ],
};
