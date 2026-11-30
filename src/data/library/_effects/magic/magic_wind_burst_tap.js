// Wind burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 64) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_wind_burst_tap',
  name: 'Wind burst (tap)',
  dur: 0.4,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'wind',
  size: 'tap',
  loop: false,
  tags: ['magic', 'wind', 'burst'],
  family: 'magic_burst',
  seed: 64,
  opts: { element: 'wind', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.14, y: -22, s0: 2.36, s1: 13, a0: 0.85, a1: 0, color: '#a8ecd2', core: '#a8ecd2' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.11, y: -22, n: 6, s0: 2.36, s1: 9.45, a0: 1, a1: 0, r1: 18, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l3', name: 'Whirl', kind: 'swirl', t0: 0, t1: 0.34, x: 0, y: -22, n: 3, s0: 3.54, s1: 13, a0: 0.95, a1: 0, turns: 0.8, thick: 2.36, spin: 0.9, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l4', name: 'Leaves', kind: 'icons', t0: 0.02, t1: 0.4, x: 0, y: -22, n: 3, s0: 2.25, s1: 2.01, spread0: 4, spread1: 17.72, sway: 6, spin: 1.2, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#c8e8a8'], core: '#ffffff', seed: 78 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.25, y: -22, s0: 2.36, s1: 17.72, a0: 1, a1: 0, thick: 3.84, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.4, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.72, sway: 5, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#dcfff0'], core: '#ffffff', alt: '#c8f0ff', seed: 94, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.4, y: -22, n: 3, s0: 2, s1: 1.06, a0: 1, a1: 0.3, spread0: 4, spread1: 15.36, rise: 6, color: '#dcfff0', core: '#ffffff', seed: 21 },
  ],
};
