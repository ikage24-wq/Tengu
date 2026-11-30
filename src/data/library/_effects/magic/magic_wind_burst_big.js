// Wind burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 64) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_wind_burst_big',
  name: 'Wind burst (big)',
  dur: 0.98,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'wind',
  size: 'big',
  loop: false,
  tags: ['magic', 'wind', 'burst'],
  family: 'magic_burst',
  seed: 64,
  opts: { element: 'wind', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.34, y: -22, s0: 6.1, s1: 33.54, a0: 0.85, a1: 0, color: '#a8ecd2', core: '#a8ecd2' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.27, y: -22, n: 6, s0: 6.1, s1: 24.39, a0: 1, a1: 0, r1: 18, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l3', name: 'Whirl', kind: 'swirl', t0: 0, t1: 0.83, x: 0, y: -22, n: 3, s0: 9.15, s1: 33.54, a0: 0.95, a1: 0, turns: 0.8, thick: 6.1, spin: 0.9, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l4', name: 'Leaves', kind: 'icons', t0: 0.05, t1: 0.98, x: 0, y: -22, n: 8, s0: 5.79, s1: 5.18, spread0: 4, spread1: 45.74, sway: 6, spin: 1.2, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#c8e8a8'], core: '#ffffff', seed: 78 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.61, y: -22, s0: 6.1, s1: 45.74, a0: 1, a1: 0, thick: 9.91, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 0.98, y: -22, n: 9, s0: 5.49, s1: 4.27, a0: 1, a1: 0.6, spread0: 3, spread1: 45.74, sway: 5, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#dcfff0'], core: '#ffffff', alt: '#c8f0ff', seed: 94, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.98, y: -22, n: 8, s0: 4.57, s1: 2.74, a0: 1, a1: 0.3, spread0: 4, spread1: 39.64, rise: 6, color: '#dcfff0', core: '#ffffff', seed: 21 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.83, y: -22, s0: 9.15, s1: 57.94, a0: 0.7, a1: 0, thick: 6.1, color: '#dcfff0', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.61, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'swirl', color: '#a8ecd2', core: '#ffffff', alt: '#c8f0ff', turn: 1 },
  ],
};
