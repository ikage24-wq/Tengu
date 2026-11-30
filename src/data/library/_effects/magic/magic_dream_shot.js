// Dream shot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_projectile, seed 53) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_shot',
  name: 'Dream shot',
  dur: 0.72,
  theme: 'shared',
  group: 'magic',
  cat: 'projectile',
  element: 'dream',
  loop: false,
  tags: ['magic', 'dream', 'projectile'],
  family: 'magic_projectile',
  seed: 53,
  opts: { element: 'dream' },
  layers: [
    { id: 'l1', name: 'Launch', kind: 'star', t0: 0, t1: 0.16, x: 12, y: -24, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: '#b8d8ff', core: '#fff8ff' },
    { id: 'l2', name: 'Trail', kind: 'trail', t0: 0, t1: 0.72, x: 12, y: -24, dx: 154, lob: 0, go: 0.84, ease: 'linear', n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, rise: 8, shape: ['bubble', 'moon', 'star'], colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 17, spin: 0.5 },
    { id: 'l3', name: 'Glints', kind: 'trail', t0: 0, t1: 0.72, x: 12, y: -24, dx: 154, lob: 0, go: 0.84, ease: 'linear', n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: '#b8d8ff', core: '#fff8ff', seed: 48 },
    { id: 'l4', name: 'Shot', kind: 'comet', t0: 0, t1: 0.72, x: 12, y: -24, dx: 154, lob: 0, go: 0.84, ease: 'linear', s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: 30, shape: 'moon', head: 1.15, spin: 0.6, color: '#e0b8ff', core: '#fff8ff', alt: '#ffc8e0' },
    { id: 'l5', name: 'Arrival', kind: 'glow', t0: 0.59, t1: 0.72, x: 166, y: -24, s0: 4, s1: 15, a0: 0.9, a1: 0, color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l6', name: 'Arrival sparkles', kind: 'sparkles', t0: 0.59, t1: 0.72, x: 166, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#b8d8ff', core: '#fff8ff', seed: 27 },
  ],
};
