// Time ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 94) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_ring',
  name: 'Time ring',
  dur: 0.92,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'time',
  loop: false,
  tags: ['magic', 'time', 'ring'],
  family: 'magic_ring',
  seed: 94,
  opts: { element: 'time' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#f0d090', core: '#fffbe8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.85, y: 0, squash: 0.32, s0: 6, s1: 26.37, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'square', n: 12, slots: 4, shape: 'hourglass', color: '#f0d090', core: '#fffbe8', alt: '#e8c0a0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#f0d090', core: '#fffbe8' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.79, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l5', name: 'Clockwork', kind: 'rune', t0: 0.05, t1: 0.92, y: 0, squash: 0.3, s0: 22, s1: 22, a0: 0.8, a1: 0, spin: -0.25, spin2: 0.25, figure: 'square', n: 12, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.92, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'sparkle', colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 7 },
  ],
};
