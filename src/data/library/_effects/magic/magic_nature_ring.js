// Nature ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 87) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_ring',
  name: 'Nature ring',
  dur: 0.92,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'nature',
  loop: false,
  tags: ['magic', 'nature', 'ring'],
  family: 'magic_ring',
  seed: 87,
  opts: { element: 'nature' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#9edc84', core: '#f4ffe8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.85, y: 0, squash: 0.32, s0: 6, s1: 26.87, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'leaf', color: '#9edc84', core: '#f4ffe8', alt: '#ffe48a' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.79, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l5', name: 'Petals', kind: 'emit', t0: 0.05, t1: 0.92, y: -2, w: 54, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: 'petal', core: '#f4ffe8', seed: 39, ease: 'linear', n: 6, s0: 3.6, s1: 3, rise: 22, fall: 18, sway: 6, colors: ['#f6a8c0', '#ffe4ec', '#9edc84'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.92, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'petal', colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 60 },
  ],
};
