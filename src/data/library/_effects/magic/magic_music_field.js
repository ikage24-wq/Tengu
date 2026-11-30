// Music field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 132) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_field',
  name: 'Music field',
  dur: 2.6,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'music',
  loop: true,
  tags: ['magic', 'music', 'field'],
  family: 'magic_field',
  seed: 132,
  opts: { element: 'music' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.6, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#c0a8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.6, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'flower', n: 12, slots: 6, shape: 'notes', color: '#c0a8ff', core: '#ffffff', alt: '#a8e0ff' },
    { id: 'l3', name: 'Notes', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', y: -2, w: 66, h: 8, a0: 1, a1: 1, cycles: 2, shape: ['note', 'notes'], core: '#ffffff', seed: 87, n: 5, s0: 3.2, s1: 3.6, rise: 26, sway: 6, tilt: 20, colors: ['#c0a8ff', '#ffb8d8', '#a8e0ff'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'note', colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 4 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#ffb8d8', core: '#ffffff', seed: 38 },
  ],
};
