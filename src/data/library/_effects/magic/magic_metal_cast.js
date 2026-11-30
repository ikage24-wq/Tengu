// Metal cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 35) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_metal_cast',
  name: 'Metal cast',
  dur: 0.95,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'metal',
  loop: false,
  tags: ['magic', 'metal', 'cast'],
  family: 'magic_cast',
  seed: 35,
  opts: { element: 'metal' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.59, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 27.91, spread1: 2, glide: 'in', stagger: 0.4, shape: ['gear', 'sparkle'], colors: ['#c8d0e0', '#f0d890'], core: '#ffffff', alt: '#b8c8d8', seed: 73, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.06, t1: 0.86, x: 11, y: -24, s0: 3, s1: 13.98, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'hex', n: 10, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.1, t1: 0.78, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#c8d0e0', core: '#ffffff', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.11, t1: 0.72, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'gear', color: '#c8d0e0', core: '#ffffff', alt: '#b8c8d8' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.66, t1: 0.95, x: 11, y: -24, n: 6, s0: 4, s1: 20, a0: 1, a1: 0, r1: 20, color: '#f0d890', core: '#ffffff' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.68, t1: 0.95, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#c8d0e0', core: '#ffffff' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.66, t1: 0.95, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#f0d890', core: '#ffffff', seed: 26 },
  ],
};
