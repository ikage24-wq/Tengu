// Holy field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 128) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_holy_field',
  name: 'Holy field',
  dur: 2.6,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'holy',
  loop: true,
  tags: ['magic', 'holy', 'field'],
  family: 'magic_field',
  seed: 128,
  opts: { element: 'holy' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.6, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#ffe08a', core: '#fffbe8', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.6, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'flower', n: 12, slots: 6, shape: 'sun', color: '#ffe08a', core: '#fffbe8', alt: '#ffd0e0' },
    { id: 'l3', name: 'Light', kind: 'rays', t0: 0, t1: 2.6, ease: 'linear', y: -40, n: 3, s0: 16, s1: 16, a0: 0.8, a1: 0.8, w: 60, h: 80, angle: 84, cycles: 1, color: '#ffe08a', core: '#fffbe8', add: true, seed: 17 },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'twinkle', colors: ['#ffe08a', '#fff2c0'], core: '#fffbe8', alt: '#ffd0e0', seed: 7 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#fff2c0', core: '#fffbe8', seed: 70 },
  ],
};
