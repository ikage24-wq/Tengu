// Fire field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 121) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_field',
  name: 'Fire field',
  dur: 2.6,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'fire',
  loop: true,
  tags: ['magic', 'fire', 'field'],
  family: 'magic_field',
  seed: 121,
  opts: { element: 'fire' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.6, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#ff9e6b', core: '#fff2c4', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.6, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'star', n: 12, slots: 6, shape: 'flame', color: '#ff9e6b', core: '#fff2c4', alt: '#ff8fa0' },
    { id: 'l3', name: 'Flames', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', y: -2, w: 66, h: 8, a0: 1, a1: 1, cycles: 3, shape: 'flame', core: '#fff2c4', seed: 29, n: 6, s0: 4.4, s1: 2.2, rise: 20, sway: 2, fin: 0.1, fout: 0.5, tilt: 8, colors: ['#ff9e6b', '#ff8fa0', '#ffd36b'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'flame', colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 38 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.6, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#ffd36b', core: '#fff2c4', seed: 19 },
  ],
};
