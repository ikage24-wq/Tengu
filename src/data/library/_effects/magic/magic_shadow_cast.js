// Shadow cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 29) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_cast',
  name: 'Shadow cast',
  dur: 0.82,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'shadow',
  loop: false,
  tags: ['magic', 'shadow', 'cast'],
  family: 'magic_cast',
  seed: 29,
  opts: { element: 'shadow' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.51, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 25.87, spread1: 2, glide: 'in', stagger: 0.4, shape: ['wisp', 'moon'], colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 37, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.05, t1: 0.74, x: 11, y: -24, s0: 3, s1: 12.61, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'star', n: 10, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.08, t1: 0.67, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#a68ae0', core: '#f0e6ff', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.1, t1: 0.62, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'moon', color: '#a68ae0', core: '#f0e6ff', alt: '#8fa0f0' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.57, t1: 0.82, x: 11, y: -24, n: 6, s0: 4, s1: 20, a0: 1, a1: 0, r1: 33, color: '#c8a8ff', core: '#f0e6ff' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.59, t1: 0.82, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.57, t1: 0.82, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#c8a8ff', core: '#f0e6ff', seed: 40 },
  ],
};
