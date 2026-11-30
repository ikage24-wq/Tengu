// Shadow field: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_field, seed 129) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_field',
  name: 'Shadow field',
  dur: 2.4,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'shadow',
  loop: true,
  tags: ['magic', 'shadow', 'field'],
  family: 'magic_field',
  seed: 129,
  opts: { element: 'shadow' },
  layers: [
    { id: 'l1', name: 'Area', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.28, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: '#a68ae0', core: '#f0e6ff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 2.4, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.28, s0: 38, s1: 38, steps: 1, steps2: 1, figure: 'star', n: 12, slots: 6, shape: 'moon', color: '#a68ae0', core: '#f0e6ff', alt: '#8fa0f0' },
    { id: 'l3', name: 'Wisps', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', y: -2, w: 66, h: 8, a0: 1, a1: 1, cycles: 2, shape: 'wisp', core: '#f0e6ff', seed: 64, n: 5, s0: 4.6, s1: 3.4, rise: 26, sway: 3, colors: ['#a68ae0', '#c8a8ff'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: 'wisp', colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 63 },
    { id: 'l5', name: 'Sparkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: '#c8a8ff', core: '#f0e6ff', seed: 2 },
  ],
};
