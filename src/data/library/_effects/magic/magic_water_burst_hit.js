// Water burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 63) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_water_burst_hit',
  name: 'Water burst (hit)',
  dur: 0.66,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'water',
  size: 'hit',
  loop: false,
  tags: ['magic', 'water', 'burst'],
  family: 'magic_burst',
  seed: 63,
  opts: { element: 'water', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 3.94, s1: 21.65, a0: 0.85, a1: 0, color: '#7fc0f0', core: '#7fc0f0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 3.94, s1: 15.75, a0: 1, a1: 0, r1: 18, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l3', name: 'Splash', kind: 'icons', t0: 0, t1: 0.66, x: 0, y: -22, n: 8, s0: 3.54, s1: 2.95, cone: 150, aim: -90, spread0: 3, spread1: 25.59, rise: 9.84, fall: 39.36, aimed: -90, shape: 'drop', colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', seed: 8, stagger: 0.12 },
    { id: 'l4', name: 'Bubbles', kind: 'bubbles', t0: 0.03, t1: 0.66, x: 0, y: -22, n: 5, s0: 2.56, s1: 3.54, a0: 1, a1: 0.7, spread0: 2, spread1: 15.75, rise: 21.65, sway: 3, color: '#7fc0f0', core: '#ffffff', seed: 14 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.41, y: -22, s0: 3.94, s1: 29.52, a0: 1, a1: 0, thick: 6.4, color: '#7fc0f0', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.66, y: -22, n: 6, s0: 3.54, s1: 2.76, a0: 1, a1: 0.6, spread0: 3, spread1: 29.52, rise: 17.71, fall: 33.46, shape: ['drop', 'bubble'], colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', alt: '#8ee0e0', seed: 72, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.66, y: -22, n: 5, s0: 2.95, s1: 1.77, a0: 1, a1: 0.3, spread0: 4, spread1: 25.59, rise: 6, color: '#b8e6ff', core: '#ffffff', seed: 47 },
  ],
};
