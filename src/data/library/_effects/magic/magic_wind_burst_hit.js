// Wind burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 64) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_wind_burst_hit',
  name: 'Wind burst (hit)',
  dur: 0.6,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'wind',
  size: 'hit',
  loop: false,
  tags: ['magic', 'wind', 'burst'],
  family: 'magic_burst',
  seed: 64,
  opts: { element: 'wind', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.21, y: -22, s0: 3.81, s1: 20.96, a0: 0.85, a1: 0, color: '#a8ecd2', core: '#a8ecd2' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.17, y: -22, n: 6, s0: 3.81, s1: 15.25, a0: 1, a1: 0, r1: 18, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l3', name: 'Whirl', kind: 'swirl', t0: 0, t1: 0.51, x: 0, y: -22, n: 3, s0: 5.72, s1: 20.96, a0: 0.95, a1: 0, turns: 0.8, thick: 3.81, spin: 0.9, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l4', name: 'Leaves', kind: 'icons', t0: 0.03, t1: 0.6, x: 0, y: -22, n: 5, s0: 3.62, s1: 3.24, spread0: 4, spread1: 28.59, sway: 6, spin: 1.2, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#c8e8a8'], core: '#ffffff', seed: 78 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.37, y: -22, s0: 3.81, s1: 28.59, a0: 1, a1: 0, thick: 6.19, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.6, y: -22, n: 6, s0: 3.43, s1: 2.67, a0: 1, a1: 0.6, spread0: 3, spread1: 28.59, sway: 5, shape: ['leaf', 'feather'], colors: ['#a8ecd2', '#dcfff0'], core: '#ffffff', alt: '#c8f0ff', seed: 94, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.6, y: -22, n: 5, s0: 2.86, s1: 1.72, a0: 1, a1: 0.3, spread0: 4, spread1: 24.78, rise: 6, color: '#dcfff0', core: '#ffffff', seed: 21 },
  ],
};
