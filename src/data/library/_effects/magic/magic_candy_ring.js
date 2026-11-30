// Candy ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 91) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_ring',
  name: 'Candy ring',
  dur: 1,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'candy',
  loop: false,
  tags: ['magic', 'candy', 'ring'],
  family: 'magic_ring',
  seed: 91,
  opts: { element: 'candy' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.7, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.92, y: 0, squash: 0.32, s0: 6, s1: 29.79, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'candy', color: '#ffa8d0', core: '#fff4fa', alt: '#ffe08a' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.7, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.18, t1: 0.86, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#a8e8f0', core: '#fff4fa' },
    { id: 'l5', name: 'Hearts', kind: 'emit', t0: 0.05, t1: 1, y: -2, w: 54, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: 'heart', core: '#fff4fa', seed: 89, ease: 'linear', n: 5, s0: 2.4, s1: 3.4, rise: 26, sway: 4, colors: ['#ffa8d0', '#ffe08a'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.1, t1: 1, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'heart', colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 88 },
  ],
};
