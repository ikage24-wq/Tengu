// Ripples: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// ripples, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_ripples',
  name: 'Ripples',
  dur: 3,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'water', 'ripples'],
  family: 'ripples',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Ripples', kind: 'ripples', t0: 0, t1: 3, ease: 'linear', a0: 0.9, a1: 0.9, n: 6, s0: 24, s1: 24, w: 200, squash: 0.3, thick: 1.6, cycles: 2, color: '#a8d8f8', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Glints', kind: 'drift', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, w: 200, h: 40, n: 4, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 2, shape: 'sparkle', color: '#ffffff', core: '#ffffff', seed: 40 },
  ],
};
