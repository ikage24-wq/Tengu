// Stars field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 130) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_field',
  name: 'Stars field',
  dur: 2.4,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'stars',
  loop: true,
  tags: ['magic', 'stars', 'field'],
  family: 'magic_field',
  seed: 130,
  opts: { element: 'stars' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#b8b8f4', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.4, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'star', n: 12, slots: 6, shape: 'star', color: '#b8b8f4', core: '#ffffff', alt: '#ffc8e8' },
    { id: 'l3', name: 'Twinkles', kind: 'drift', t0: 0, t1: 2.4, ease: 'linear', y: -8, n: 5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, w: 70, h: 22, cycles: 0, twinkle: 1, twK: 3, shape: 'twinkle', colors: ['#ffe9a8', '#b8b8f4'], core: '#ffffff', seed: 78 },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'star', colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 21 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#ffe9a8', core: '#ffffff', seed: 87 },
  ],
};
