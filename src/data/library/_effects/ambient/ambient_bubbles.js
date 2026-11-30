// Bubbles: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// bubbles, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_bubbles',
  name: 'Bubbles',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'water', 'bubbles'],
  family: 'bubbles',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Bubbles', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 16, s0: 5.6, s1: 5.6, cycles: -2, xcycles: 0, sway: 10, swayK: 2, shape: 'bubble', colors: ['#8ec8f4', '#b8a4ec', '#8edcc8'], core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Far bubbles', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.7, a1: 0.7, w: 700, h: 420, n: 9, s0: 3.4, s1: 3.4, cycles: -1, xcycles: 0, sway: 8, swayK: 1, shape: 'bubble', colors: ['#a8d8f8', '#c8b8f0'], core: '#ffffff', seed: 40 },
  ],
};
