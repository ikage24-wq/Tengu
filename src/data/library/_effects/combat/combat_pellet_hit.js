// Pellet hit: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// projectile, seed 5) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_pellet_hit',
  name: 'Pellet hit',
  dur: 0.47,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  loop: false,
  tags: ['combat', 'projectile', 'pellet', 'hit'],
  family: 'projectile',
  seed: 5,
  opts: { kind: 'pellet', phase: 'hit' },
  layers: [
    { id: 'l1', name: 'Pop', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0, t1: 0.28, y: -22, s0: 2, s1: 8, color: '#ffd66b', core: '#ffffff' },
    { id: 'l2', name: 'Puff', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.02, t1: 0.47, y: -22, n: 3, s0: 2.6, s1: 3.8, spread0: 3, spread1: 12, rise: 4, seed: 73 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: '#ffb8a0', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.47, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: '#ffb8a0', core: '#ffffff', seed: 88 },
  ],
};
