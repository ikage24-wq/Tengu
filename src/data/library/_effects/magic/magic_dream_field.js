// Dream field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 133) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_field',
  name: 'Dream field',
  dur: 2.6,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'dream',
  loop: true,
  tags: ['magic', 'dream', 'field'],
  family: 'magic_field',
  seed: 133,
  opts: { element: 'dream' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.6, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.6, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'flower', n: 12, slots: 6, shape: 'moon', color: '#e0b8ff', core: '#fff8ff', alt: '#ffc8e0' },
    { id: 'l3', name: 'Bubbles', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', y: -2, w: 66, h: 8, a0: 1, a1: 1, cycles: 2, shape: 'bubble', core: '#fff8ff', seed: 23, n: 6, s0: 2.4, s1: 3.6, rise: 26, sway: 3, fout: 0.25, colors: ['#e0b8ff', '#b8d8ff'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'bubble', colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 1 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#b8d8ff', core: '#fff8ff', seed: 16 },
  ],
};
