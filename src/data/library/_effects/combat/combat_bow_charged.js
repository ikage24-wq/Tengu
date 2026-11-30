// Bow charged: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_bow, seed 12) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_bow_charged',
  name: 'Bow charged',
  dur: 1.02,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  size: 'hit',
  loop: false,
  tags: ['combat', 'bow', 'charged'],
  family: 'weapon_bow',
  seed: 12,
  opts: { style: 'charged' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.46, x: 6, y: -22, n: 6, s0: 2.6, s1: 1.8, a0: 0.95, a1: 0.95, spread0: 24, spread1: 2, glide: 'in', stagger: 0.4, shape: 'sparkle', color: '#ffcc60', core: '#ffffff', seed: 86 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.04, t1: 0.56, x: 6, y: -22, s0: 3, s1: 11, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'star', n: 10, color: '#ffcc60', core: '#ffffff' },
    { id: 'l3', name: 'Charge glow', kind: 'halo', t0: 0.08, t1: 0.51, x: 6, y: -22, s0: 3, s1: 10, a0: 1, a1: 1, fadeOut: 0.3, pulse: 0.14, cycles: 3, color: '#ffcc60', core: '#ffffff', add: true },
    { id: 'l4', name: 'Twang', kind: 'ring', t0: 0.43, t1: 0.63, x: 4, y: -22, s0: 2, s1: 9, a0: 0.9, a1: 0, thick: 2, squash: 1.8, color: '#ffcc60', core: '#ffffff' },
    { id: 'l5', name: 'Glints', kind: 'trail', t0: 0.43, t1: 1.02, x: 8, y: -22, dx: 200, go: 0.7, ease: 'linear', n: 10, life: 0.3, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: '#ffcc60', core: '#ffffff', seed: 87 },
    { id: 'l6', name: 'Arrow', kind: 'comet', t0: 0.43, t1: 1.02, x: 8, y: -22, dx: 200, go: 0.7, ease: 'linear', s0: 2.8, s1: 2.8, a0: 1, a1: 1, fadeOut: 0.12, len: 32, glow: 1.6, shape: 'arrow', head: 2.6, color: '#ffcc60', core: '#ffffff', tint: '#c8d8f0', alt: '#e8c8a0' },
    { id: 'l7', name: 'Hit spark', kind: 'star', t0: 0.82, t1: 1.02, x: 208, y: -22, n: 4, s0: 3, s1: 14, a0: 1, a1: 0, color: '#ffcc60', core: '#ffffff' },
  ],
};
