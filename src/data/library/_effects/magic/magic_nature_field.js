// Nature field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 127) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_nature_field',
  name: 'Nature field',
  dur: 2.4,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'nature',
  loop: true,
  tags: ['magic', 'nature', 'field'],
  family: 'magic_field',
  seed: 127,
  opts: { element: 'nature' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#9edc84', core: '#f4ffe8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.4, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'flower', n: 12, slots: 6, shape: 'leaf', color: '#9edc84', core: '#f4ffe8', alt: '#ffe48a' },
    { id: 'l3', name: 'Petals', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', y: -2, w: 66, h: 8, a0: 1, a1: 1, cycles: 2, shape: 'petal', core: '#f4ffe8', seed: 19, n: 6, s0: 3.6, s1: 3, rise: 22, fall: 18, sway: 6, colors: ['#f6a8c0', '#ffe4ec', '#9edc84'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'petal', colors: ['#9edc84', '#f6a8c0'], core: '#f4ffe8', alt: '#ffe48a', seed: 29 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#f6a8c0', core: '#f4ffe8', seed: 66 },
  ],
};
