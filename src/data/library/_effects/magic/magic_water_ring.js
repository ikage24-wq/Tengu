// Water ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 83) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_water_ring',
  name: 'Water ring',
  dur: 0.93,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'water',
  loop: false,
  tags: ['magic', 'water', 'ring'],
  family: 'magic_ring',
  seed: 83,
  opts: { element: 'water' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.65, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#7fc0f0', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.86, y: 0, squash: 0.32, s0: 6, s1: 28.12, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'drop', color: '#7fc0f0', core: '#ffffff', alt: '#8ee0e0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.65, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.8, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#b8e6ff', core: '#ffffff' },
    { id: 'l5', name: 'Ripples', kind: 'ripples', t0: 0.05, t1: 0.93, y: 0, n: 3, s0: 18, s1: 18, a0: 0.9, a1: 0.9, w: 60, squash: 0.3, thick: 1.8, stagger: 0.25, color: '#7fc0f0', core: '#ffffff', seed: 74 },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.93, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'bubble', colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', alt: '#8ee0e0', seed: 76 },
  ],
};
