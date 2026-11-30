// Water field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 123) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_water_field',
  name: 'Water field',
  dur: 2.6,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'water',
  loop: true,
  tags: ['magic', 'water', 'field'],
  family: 'magic_field',
  seed: 123,
  opts: { element: 'water' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.6, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#7fc0f0', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.6, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'flower', n: 12, slots: 6, shape: 'drop', color: '#7fc0f0', core: '#ffffff', alt: '#8ee0e0' },
    { id: 'l3', name: 'Ripples', kind: 'ripples', t0: 0, t1: 2.6, ease: 'linear', y: 0, n: 5, s0: 18, s1: 18, a0: 0.9, a1: 0.9, w: 60, squash: 0.3, thick: 1.8, cycles: 2, stagger: 0.25, color: '#7fc0f0', core: '#ffffff', seed: 70 },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'bubble', colors: ['#7fc0f0', '#b8e6ff'], core: '#ffffff', alt: '#8ee0e0', seed: 28 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#b8e6ff', core: '#ffffff', seed: 3 },
  ],
};
