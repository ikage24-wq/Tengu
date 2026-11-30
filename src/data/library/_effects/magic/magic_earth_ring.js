// Earth ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 85) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_earth_ring',
  name: 'Earth ring',
  dur: 0.92,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'earth',
  loop: false,
  tags: ['magic', 'earth', 'ring'],
  family: 'magic_ring',
  seed: 85,
  opts: { element: 'earth' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#d8b088', core: '#fff0d8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.85, y: 0, squash: 0.32, s0: 6, s1: 29.92, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'square', n: 12, slots: 4, shape: 'rock', color: '#d8b088', core: '#fff0d8', alt: '#e8c8a0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#d8b088', core: '#fff0d8' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.79, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#b8d88a', core: '#fff0d8' },
    { id: 'l5', name: 'Spikes', kind: 'spikes', t0: 0.05, t1: 0.64, a0: 1, a1: 0, s0: 2, s1: 12, ease: 'out', y: 0, n: 7, w: 30, color: '#e8cca4', core: '#fff0d8' },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.92, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'rock', colors: ['#d8b088', '#b8d88a'], core: '#fff0d8', alt: '#e8c8a0', seed: 98 },
  ],
};
