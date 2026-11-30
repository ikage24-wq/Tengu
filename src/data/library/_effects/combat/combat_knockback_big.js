// Knockback puffs (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// knockback, seed 8) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_knockback_big',
  name: 'Knockback puffs (big)',
  dur: 1.02,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'knockback', 'big'],
  family: 'knockback',
  seed: 8,
  opts: { size: 'big' },
  layers: [
    { id: 'l1', name: 'Puffs', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 1.02, x: -4, y: -6, n: 6, s0: 5.44, s1: 8.64, cone: 50, aim: 195, spread0: 3, spread1: 38.4, rise: 5, seed: 83 },
    { id: 'l2', name: 'Ground puffs', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.1, t1: 1.02, x: -2, y: -2, n: 5, s0: 4.48, s1: 7.04, cone: 40, aim: 180, spread0: 2, spread1: 28.8, rise: 3, seed: 69 },
    { id: 'l3', name: 'Lines', kind: 'thrust', t0: 0, t1: 0.66, x: 0, y: -18, r0: 180, s0: 35.2, s1: 38.4, a0: 0.75, a1: 0.75, fadeOut: 0.3, n: 3, gap: 7, thick: 2, sweep: 1.6, len: 0.7, color: '#f0ece6', core: '#ffffff', seed: 18, ease: 'out' },
    { id: 'l4', name: 'Skid ring', kind: 'ring', t0: 0, t1: 0.61, x: -4, y: 0, squash: 0.28, s0: 3, s1: 28.8, a0: 0.8, a1: 0, thick: 4.16, color: '#e0d0bc', core: '#ffffff' },
    { id: 'l5', name: 'Star', kind: 'star', t0: 0, t1: 0.31, x: 8, y: -22, n: 6, s0: 4, s1: 18, a0: 1, a1: 0, color: '#fff2c0', core: '#ffffff' },
  ],
};
