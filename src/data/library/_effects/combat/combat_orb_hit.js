// Magic orb hit: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_orb_hit',
  name: 'Magic orb hit',
  dur: 0.47,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  loop: false,
  tags: ['combat', 'projectile', 'orb', 'hit'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'orb', phase: 'hit' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.21, y: -22, s0: 4, s1: 18, a0: 1, a1: 0, color: '#d8c8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Twinkles', kind: 'icons', t0: 0, t1: 0.47, y: -22, n: 4, s0: 3, s1: 2.6, a0: 1, a1: 0.5, spread0: 3, spread1: 20, spin: 1, shape: 'twinkle', colors: ['#c8b0ff', '#ffc8e8'], core: '#ffffff', seed: 73 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: '#ffc8e8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.47, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: '#ffc8e8', core: '#ffffff', seed: 88 },
  ],
};
