// Holy ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 88) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_holy_ring',
  name: 'Holy ring',
  dur: 0.93,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'holy',
  loop: false,
  tags: ['magic', 'holy', 'ring'],
  family: 'magic_ring',
  seed: 88,
  opts: { element: 'holy' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.65, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#ffe08a', core: '#fffbe8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.86, y: 0, squash: 0.32, s0: 6, s1: 29.06, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'sun', color: '#ffe08a', core: '#fffbe8', alt: '#ffd0e0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.65, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#ffe08a', core: '#fffbe8' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.8, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#fff2c0', core: '#fffbe8' },
    { id: 'l5', name: 'Light', kind: 'rays', t0: 0.05, t1: 0.93, y: -40, n: 3, s0: 16, s1: 16, a0: 0.8, a1: 0, w: 60, h: 80, angle: 84, cycles: 1, color: '#ffe08a', core: '#fffbe8', add: true, seed: 33 },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.93, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'twinkle', colors: ['#ffe08a', '#fff2c0'], core: '#fffbe8', alt: '#ffd0e0', seed: 13 },
  ],
};
