// Dream cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_cast',
  name: 'Dream cast',
  dur: 0.95,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'dream',
  loop: false,
  tags: ['magic', 'dream', 'cast'],
  family: 'magic_cast',
  seed: 33,
  opts: { element: 'dream' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.59, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 26.41, spread1: 2, glide: 'in', stagger: 0.4, shape: ['bubble', 'moon', 'star'], colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 38, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.06, t1: 0.86, x: 11, y: -24, s0: 3, s1: 13.71, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'flower', n: 10, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.1, t1: 0.78, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.11, t1: 0.72, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'moon', color: '#e0b8ff', core: '#fff8ff', alt: '#ffc8e0' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.66, t1: 0.95, x: 11, y: -24, n: 4, s0: 4, s1: 20, a0: 1, a1: 0, r1: 18, color: '#b8d8ff', core: '#fff8ff' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.68, t1: 0.95, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.66, t1: 0.95, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#b8d8ff', core: '#fff8ff', seed: 93 },
  ],
};
