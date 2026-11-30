// Fireflies: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// fireflies, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_fireflies',
  name: 'Fireflies',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'nature', 'fireflies', 'night'],
  family: 'fireflies',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Fireflies', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 520, h: 260, n: 8, s0: 1.8, s1: 1.8, cycles: 0, xcycles: 0, wander: 22, wanderK: 1, pair: 9, pairK: 2, twinkle: 0.85, twK: 2, shape: 'firefly', color: '#e8ff9a', core: '#fffff0', seed: 97, add: true },
    { id: 'l2', name: 'Far fireflies', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.6, a1: 0.6, y: -30, w: 600, h: 200, n: 5, s0: 1.5, s1: 1.5, cycles: 0, xcycles: 0, wander: 14, wanderK: 1, pair: 7, pairK: 1, twinkle: 0.85, twK: 3, shape: 'firefly', color: '#d8f0a8', core: '#fffff0', seed: 40, add: true },
  ],
};
