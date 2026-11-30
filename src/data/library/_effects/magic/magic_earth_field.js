// Earth field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 125) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_earth_field',
  name: 'Earth field',
  dur: 2.4,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'earth',
  loop: true,
  tags: ['magic', 'earth', 'field'],
  family: 'magic_field',
  seed: 125,
  opts: { element: 'earth' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#d8b088', core: '#fff0d8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.4, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'hex', n: 12, slots: 6, shape: 'rock', color: '#d8b088', core: '#fff0d8', alt: '#e8c8a0' },
    { id: 'l3', name: 'Spikes', kind: 'spikes', t0: 0, t1: 2.4, ease: 'linear', a0: 0.85, a1: 0.85, s0: 9, s1: 9, y: 0, n: 7, w: 30, color: '#e8cca4', core: '#fff0d8' },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'rock', colors: ['#d8b088', '#b8d88a'], core: '#fff0d8', alt: '#e8c8a0', seed: 92 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#b8d88a', core: '#fff0d8', seed: 81 },
  ],
};
