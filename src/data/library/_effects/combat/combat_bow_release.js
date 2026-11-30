// Bow release: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_bow, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_bow_release',
  name: 'Bow release',
  dur: 0.68,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  size: 'hit',
  loop: false,
  tags: ['combat', 'bow', 'release'],
  family: 'weapon_bow',
  seed: 11,
  opts: { style: 'release' },
  layers: [
    { id: 'l1', name: 'Twang', kind: 'ring', t0: 0, t1: 0.2, x: 4, y: -22, s0: 2, s1: 9, a0: 0.9, a1: 0, thick: 2, squash: 1.8, color: '#ffcc60', core: '#ffffff' },
    { id: 'l2', name: 'Glints', kind: 'trail', t0: 0, t1: 0.68, x: 8, y: -22, dx: 170, go: 0.7, ease: 'linear', n: 5, life: 0.3, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: '#ffcc60', core: '#ffffff', seed: 6 },
    { id: 'l3', name: 'Arrow', kind: 'comet', t0: 0, t1: 0.68, x: 8, y: -22, dx: 170, go: 0.7, ease: 'linear', s0: 2.4, s1: 2.4, a0: 1, a1: 1, fadeOut: 0.12, len: 22, glow: 1.1, shape: 'arrow', head: 2.6, color: '#fff8e0', core: '#ffffff', tint: '#c8d8f0', alt: '#e8c8a0' },
    { id: 'l4', name: 'Hit spark', kind: 'star', t0: 0.46, t1: 0.66, x: 178, y: -22, n: 4, s0: 3, s1: 10, a0: 1, a1: 0, color: '#ffcc60', core: '#ffffff' },
  ],
};
