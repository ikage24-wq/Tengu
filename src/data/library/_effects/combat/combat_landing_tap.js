// Landing dust (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// landing, seed 9) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_landing_tap',
  name: 'Landing dust (tap)',
  dur: 0.55,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'tap',
  loop: false,
  tags: ['combat', 'landing', 'tap'],
  family: 'landing',
  seed: 9,
  opts: { size: 'tap' },
  layers: [
    { id: 'l1', name: 'Dust left', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.55, y: -2, n: 2, s0: 1.86, s1: 2.98, cone: 26, aim: 180, spread0: 3, spread1: 11.16, rise: 3, seed: 55 },
    { id: 'l2', name: 'Dust right', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.55, y: -2, n: 2, s0: 1.86, s1: 2.98, cone: 26, aim: 0, spread0: 3, spread1: 11.16, rise: 3, seed: 10 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.36, y: 0, squash: 0.24, s0: 3, s1: 13.64, a0: 0.85, a1: 0, thick: 1.55, color: '#e0d0bc', core: '#ffffff' },
  ],
};
