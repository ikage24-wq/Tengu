// Bow volley: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_bow, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_bow_volley',
  name: 'Bow volley',
  dur: 0.96,
  theme: 'shared',
  group: 'combat',
  cat: 'projectile',
  size: 'big',
  loop: false,
  tags: ['combat', 'bow', 'volley'],
  family: 'weapon_bow',
  seed: 13,
  opts: { style: 'volley' },
  layers: [
    { id: 'l1', name: 'Arrow 1', kind: 'comet', t0: 0, t1: 0.62, x: 8, y: -24, dx: 120, dy: 24, lob: 30, go: 0.9, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.1, len: 16, glow: 1, shape: 'arrow', head: 2.8, color: '#fff8e0', core: '#ffffff', tint: '#c8d8f0', alt: '#e8c8a0' },
    { id: 'l2', name: 'Landing 1', kind: 'star', t0: 0.54, t1: 0.72, x: 128, y: 0, n: 4, s0: 2, s1: 8, a0: 1, a1: 0, color: '#ffcc60', core: '#ffffff' },
    { id: 'l3', name: 'Arrow 2', kind: 'comet', t0: 0.09, t1: 0.71, x: 8, y: -24, dx: 150, dy: 24, lob: 36, go: 0.9, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.1, len: 16, glow: 1, shape: 'arrow', head: 2.8, color: '#fff8e0', core: '#ffffff', tint: '#c8d8f0', alt: '#e8c8a0' },
    { id: 'l4', name: 'Landing 2', kind: 'star', t0: 0.63, t1: 0.81, x: 158, y: 0, n: 4, s0: 2, s1: 8, a0: 1, a1: 0, color: '#ffcc60', core: '#ffffff' },
    { id: 'l5', name: 'Arrow 3', kind: 'comet', t0: 0.18, t1: 0.8, x: 8, y: -24, dx: 180, dy: 24, lob: 40, go: 0.9, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.1, len: 16, glow: 1, shape: 'arrow', head: 2.8, color: '#fff8e0', core: '#ffffff', tint: '#c8d8f0', alt: '#e8c8a0' },
    { id: 'l6', name: 'Landing 3', kind: 'star', t0: 0.72, t1: 0.9, x: 188, y: 0, n: 4, s0: 2, s1: 8, a0: 1, a1: 0, color: '#ffcc60', core: '#ffffff' },
    { id: 'l7', name: 'Glints', kind: 'trail', t0: 0.09, t1: 0.71, x: 8, y: -24, dx: 150, dy: 24, lob: 36, go: 0.9, n: 6, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: '#ffcc60', core: '#ffffff', seed: 1 },
  ],
};
