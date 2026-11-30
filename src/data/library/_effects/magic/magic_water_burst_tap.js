// Water burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 63) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_water_burst_tap',
  name: 'Water burst (tap)',
  dur: 0.45,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'water',
  size: 'tap',
  loop: false,
  tags: ['magic', 'water', 'burst'],
  family: 'magic_burst',
  seed: 63,
  opts: { element: 'water', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.16, y: -22, s0: 2.44, s1: 13.42, a0: 0.85, a1: 0, color: '#7fc0f0', core: '#7fc0f0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.13, y: -22, n: 6, s0: 2.44, s1: 9.76, a0: 1, a1: 0, r1: 18, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l3', name: 'Splash', kind: 'icons', t0: 0, t1: 0.45, x: 0, y: -22, n: 5, s0: 2.2, s1: 1.83, cone: 150, aim: -90, spread0: 3, spread1: 15.86, rise: 6.1, fall: 24.41, aimed: -90, shape: 'drop', colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', seed: 8, stagger: 0.12 },
    { id: 'l4', name: 'Bubbles', kind: 'bubbles', t0: 0.02, t1: 0.45, x: 0, y: -22, n: 3, s0: 1.59, s1: 2.2, a0: 1, a1: 0.7, spread0: 2, spread1: 9.76, rise: 13.42, sway: 3, color: '#7fc0f0', core: '#ffffff', seed: 14 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 2.44, s1: 18.3, a0: 1, a1: 0, thick: 3.97, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.45, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 18.3, rise: 10.98, fall: 20.75, shape: ['drop', 'bubble'], colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', alt: '#8ee0e0', seed: 72, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.45, y: -22, n: 3, s0: 2, s1: 1.1, a0: 1, a1: 0.3, spread0: 4, spread1: 15.86, rise: 6, color: '#b8e6ff', core: '#ffffff', seed: 47 },
  ],
};
