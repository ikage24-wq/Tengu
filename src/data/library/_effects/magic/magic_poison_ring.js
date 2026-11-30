// Poison ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 96) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_poison_ring',
  name: 'Poison ring',
  dur: 0.98,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'poison',
  loop: false,
  tags: ['magic', 'poison', 'ring'],
  family: 'magic_ring',
  seed: 96,
  opts: { element: 'poison' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.69, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#b6a0e8', core: '#f6fff0', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.9, y: 0, squash: 0.32, s0: 6, s1: 26.71, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'drop', color: '#b6a0e8', core: '#f6fff0', alt: '#d0f0a0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.69, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.18, t1: 0.84, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#a8e8b0', core: '#f6fff0' },
    { id: 'l5', name: 'Bubbles', kind: 'emit', t0: 0.05, t1: 0.98, y: -2, w: 54, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: 'bubble', core: '#f6fff0', seed: 45, ease: 'linear', n: 6, s0: 2.4, s1: 3.6, rise: 26, sway: 3, fout: 0.25, colors: ['#b6a0e8', '#a8e8b0'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.1, t1: 0.98, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'bubble', colors: ['#b6a0e8', '#a8e8b0'], core: '#f6fff0', alt: '#d0f0a0', seed: 89 },
  ],
};
