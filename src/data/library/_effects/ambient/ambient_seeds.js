// Dandelion seeds: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// seeds, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_seeds',
  name: 'Dandelion seeds',
  dur: 6,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'nature', 'seeds'],
  family: 'seeds',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Seeds', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 14, s0: 7, s1: 7, cycles: -1, xcycles: 1, sway: 18, swayK: 2, shape: 'fluff', color: '#d4c6ae', core: '#fffaf0', seed: 97 },
    { id: 'l2', name: 'Far seeds', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 0.7, a1: 0.7, w: 700, h: 420, n: 10, s0: 5, s1: 5, cycles: -1, xcycles: 1, sway: 12, swayK: 1, shape: 'fluff', color: '#d4c6ae', core: '#fffaf0', seed: 40 },
  ],
};
