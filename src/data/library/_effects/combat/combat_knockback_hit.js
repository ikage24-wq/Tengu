// Knockback puffs (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// knockback, seed 8) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_knockback_hit',
  name: 'Knockback puffs (hit)',
  dur: 0.83,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'knockback', 'hit'],
  family: 'knockback',
  seed: 8,
  opts: { size: 'hit' },
  layers: [
    { id: 'l1', name: 'Puffs', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.83, x: -4, y: -6, n: 4, s0: 3.4, s1: 5.4, cone: 50, aim: 195, spread0: 3, spread1: 24, rise: 5, seed: 83 },
    { id: 'l2', name: 'Ground puffs', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.08, t1: 0.83, x: -2, y: -2, n: 3, s0: 2.8, s1: 4.4, cone: 40, aim: 180, spread0: 2, spread1: 18, rise: 3, seed: 69 },
    { id: 'l3', name: 'Lines', kind: 'thrust', t0: 0, t1: 0.54, x: 0, y: -18, r0: 180, s0: 22, s1: 24, a0: 0.75, a1: 0.75, fadeOut: 0.3, n: 3, gap: 7, thick: 2, sweep: 1.6, len: 0.7, color: '#f0ece6', core: '#ffffff', seed: 18, ease: 'out' },
    { id: 'l4', name: 'Skid ring', kind: 'ring', t0: 0, t1: 0.5, x: -4, y: 0, squash: 0.28, s0: 3, s1: 18, a0: 0.8, a1: 0, thick: 2.6, color: '#e0d0bc', core: '#ffffff' },
  ],
};
