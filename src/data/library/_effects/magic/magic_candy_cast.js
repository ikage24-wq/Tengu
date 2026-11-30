// Candy cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 31) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_cast',
  name: 'Candy cast',
  dur: 0.87,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'candy',
  loop: false,
  tags: ['magic', 'candy', 'cast'],
  family: 'magic_cast',
  seed: 31,
  opts: { element: 'candy' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.54, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 26.45, spread1: 2, glide: 'in', stagger: 0.4, shape: ['candy', 'heart'], colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 1, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.05, t1: 0.78, x: 11, y: -24, s0: 3, s1: 13.02, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'flower', n: 10, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.09, t1: 0.71, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.1, t1: 0.66, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'candy', color: '#ffa8d0', core: '#fff4fa', alt: '#ffe08a' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.61, t1: 0.87, x: 11, y: -24, n: 6, s0: 4, s1: 20, a0: 1, a1: 0, r1: 25, color: '#a8e8f0', core: '#fff4fa' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.63, t1: 0.87, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.61, t1: 0.87, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#a8e8f0', core: '#fff4fa', seed: 55 },
  ],
};
