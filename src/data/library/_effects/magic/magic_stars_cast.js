// Stars cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 30) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_cast',
  name: 'Stars cast',
  dur: 0.89,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'stars',
  loop: false,
  tags: ['magic', 'stars', 'cast'],
  family: 'magic_cast',
  seed: 30,
  opts: { element: 'stars' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.55, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 25.1, spread1: 2, glide: 'in', stagger: 0.4, shape: ['star', 'twinkle'], colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 5, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.05, t1: 0.8, x: 11, y: -24, s0: 3, s1: 12.75, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'star', n: 10, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.09, t1: 0.73, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#b8b8f4', core: '#ffffff', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.11, t1: 0.68, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'star', color: '#b8b8f4', core: '#ffffff', alt: '#ffc8e8' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.62, t1: 0.89, x: 11, y: -24, n: 4, s0: 4, s1: 20, a0: 1, a1: 0, r1: 26, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.64, t1: 0.89, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.62, t1: 0.89, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#ffe9a8', core: '#ffffff', seed: 67 },
  ],
};
