// Thunder shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 46) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_thunder_shot',
  name: 'Thunder shot',
  dur: 0.63,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'thunder',
  loop: false,
  tags: ['magic', 'thunder', 'projectile'],
  family: 'magic_projectile',
  seed: 46,
  opts: { element: 'thunder' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.14, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.63, x: 12, y: -24, dx: 164, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, shape: ['zap', 'sparkle'], colors: ['#ffe066', '#c9b2ff'], core: '#ffffff', alt: '#fff3a8', seed: 63, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.63, x: 12, y: -24, dx: 164, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#c9b2ff', core: '#ffffff', seed: 84 },
    { id: 'l4', name: 'Crackle', kind: 'bolt', t0: 0, t1: 0.53, x: 12, y: -24, dx: 164, ease: 'linear', n: 3, s0: 8, s1: 9, a0: 0.9, a1: 0.9, thick: 1.4, segs: 3, fork: 0, flick: 8, color: '#ffe066', core: '#ffffff', seed: 19 },
    { id: 'l5', name: 'Shot', kind: 'comet', t0: 0, t1: 0.63, x: 12, y: -24, dx: 164, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 32, shape: 'orb', head: 1.15, upright: true, color: '#ffe066', core: '#ffffff', alt: '#fff3a8' },
    { id: 'l6', name: 'Arrival', kind: 'glow', t0: 0.52, t1: 0.63, x: 176, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#ffe066', core: '#ffffff', add: true },
    { id: 'l7', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.52, t1: 0.63, x: 176, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#c9b2ff', core: '#ffffff', seed: 53 },
  ],
};
