// Candy field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 131) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_field',
  name: 'Candy field',
  dur: 2.4,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'candy',
  loop: true,
  tags: ['magic', 'candy', 'field'],
  family: 'magic_field',
  seed: 131,
  opts: { element: 'candy' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.4, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'flower', n: 12, slots: 6, shape: 'candy', color: '#ffa8d0', core: '#fff4fa', alt: '#ffe08a' },
    { id: 'l3', name: 'Hearts', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', y: -2, w: 66, h: 8, a0: 1, a1: 1, cycles: 2, shape: 'heart', core: '#fff4fa', seed: 42, n: 5, s0: 2.4, s1: 3.4, rise: 26, sway: 4, colors: ['#ffa8d0', '#ffe08a'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'heart', colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 24 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#a8e8f0', core: '#fff4fa', seed: 15 },
  ],
};
