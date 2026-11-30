// Nature cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 27) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_cast',
  name: 'Nature cast',
  dur: 0.87,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'nature',
  loop: false,
  tags: ['magic', 'nature', 'cast'],
  family: 'magic_cast',
  seed: 27,
  opts: { element: 'nature' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.54, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 29.06, spread1: 2, glide: 'in', stagger: 0.4, shape: ['leaf', 'petal', 'flower'], colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 65, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.05, t1: 0.78, x: 11, y: -24, s0: 3, s1: 12.3, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'flower', n: 10, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.09, t1: 0.71, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#9edc84', core: '#f4ffe8', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.1, t1: 0.66, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'leaf', color: '#9edc84', core: '#f4ffe8', alt: '#ffe48a' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.61, t1: 0.87, x: 11, y: -24, n: 4, s0: 4, s1: 20, a0: 1, a1: 0, r1: 17, color: '#f6a8c0', core: '#f4ffe8' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.63, t1: 0.87, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#9edc84', core: '#f4ffe8' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.61, t1: 0.87, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#f6a8c0', core: '#f4ffe8', seed: 7 },
  ],
};
