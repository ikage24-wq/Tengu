// Water burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 63) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_water_burst_big',
  name: 'Water burst (big)',
  dur: 1.08,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'water',
  size: 'big',
  loop: false,
  tags: ['magic', 'water', 'burst'],
  family: 'magic_burst',
  seed: 63,
  opts: { element: 'water', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.38, y: -22, s0: 6.3, s1: 34.64, a0: 0.85, a1: 0, color: '#7fc0f0', core: '#7fc0f0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.3, y: -22, n: 6, s0: 6.3, s1: 25.19, a0: 1, a1: 0, r1: 18, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l3', name: 'Splash', kind: 'icons', t0: 0, t1: 1.08, x: 0, y: -22, n: 12, s0: 5.67, s1: 4.72, cone: 150, aim: -90, spread0: 3, spread1: 40.94, rise: 15.75, fall: 62.98, aimed: -90, shape: 'drop', colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', seed: 8, stagger: 0.12 },
    { id: 'l4', name: 'Bubbles', kind: 'bubbles', t0: 0.05, t1: 1.08, x: 0, y: -22, n: 8, s0: 4.09, s1: 5.67, a0: 1, a1: 0.7, spread0: 2, spread1: 25.19, rise: 34.64, sway: 3, color: '#7fc0f0', core: '#ffffff', seed: 14 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.67, y: -22, s0: 6.3, s1: 47.24, a0: 1, a1: 0, thick: 10.23, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.08, y: -22, n: 9, s0: 5.67, s1: 4.41, a0: 1, a1: 0.6, spread0: 3, spread1: 47.24, rise: 28.34, fall: 53.54, shape: ['drop', 'bubble'], colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', alt: '#8ee0e0', seed: 72, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.08, y: -22, n: 8, s0: 4.72, s1: 2.83, a0: 1, a1: 0.3, spread0: 4, spread1: 40.94, rise: 6, color: '#b8e6ff', core: '#ffffff', seed: 47 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.22, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.92, y: -22, s0: 9.45, s1: 59.83, a0: 0.7, a1: 0, thick: 6.3, color: '#b8e6ff', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.67, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'drop', color: '#7fc0f0', core: '#ffffff', alt: '#8ee0e0', turn: 1 },
  ],
};
