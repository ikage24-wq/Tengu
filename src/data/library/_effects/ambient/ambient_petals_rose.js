// Rose petals: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// petals, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_petals_rose',
  name: 'Rose petals',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'nature', 'petals', 'rose'],
  family: 'petals',
  seed: 33,
  opts: { style: 'rose' },
  layers: [
    { id: 'l1', name: 'Far petals', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.75, a1: 0.75, w: 700, h: 420, n: 22, s0: 4, s1: 4, cycles: 1, xcycles: 1, sway: 16, swayK: 2, shape: 'petal', colors: ['#fff6f8', '#ffc0d0', '#f08aa8', '#ffe0b8'], core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Petals', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 22, s0: 5.6, s1: 5.6, cycles: 2, xcycles: 1, sway: 22, swayK: 2, shape: 'petal', colors: ['#fff6f8', '#ffc0d0', '#f08aa8', '#ffe0b8'], core: '#ffffff', seed: 40 },
  ],
};
