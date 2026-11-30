// Wind cast: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_cast, seed 24) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_wind_cast',
  name: 'Wind cast',
  dur: 0.94,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'wind',
  loop: false,
  tags: ['magic', 'wind', 'cast'],
  family: 'magic_cast',
  seed: 24,
  opts: { element: 'wind' },
  layers: [
    { id: 'l1', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.58, x: 11, y: -24, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: 27.62, spread1: 2, glide: 'in', stagger: 0.4, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#dcfff0'], core: '#ffffff', alt: '#c8f0ff', seed: 37, spin: 0.4 },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.06, t1: 0.85, x: 11, y: -24, s0: 3, s1: 13.44, a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'tri', n: 10, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l3', name: 'Heart', kind: 'halo', t0: 0.09, t1: 0.77, x: 11, y: -24, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: '#a8ecd2', core: '#ffffff', add: true },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.11, t1: 0.71, x: 11, y: -24, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: 'swirl', color: '#a8ecd2', core: '#ffffff', alt: '#c8f0ff' },
    { id: 'l5', name: 'Release', kind: 'star', t0: 0.66, t1: 0.94, x: 11, y: -24, n: 6, s0: 4, s1: 20, a0: 1, a1: 0, r1: 23, color: '#dcfff0', core: '#ffffff' },
    { id: 'l6', name: 'Release ring', kind: 'ring', t0: 0.68, t1: 0.94, x: 11, y: -24, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.66, t1: 0.94, x: 11, y: -24, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: '#dcfff0', core: '#ffffff', seed: 81 },
  ],
};
