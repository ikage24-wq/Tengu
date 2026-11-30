// Stardust: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// stardust, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_stardust',
  name: 'Stardust',
  dur: 6,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'sky', 'stardust', 'night'],
  family: 'stardust',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Stardust', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 24, s0: 3.2, s1: 3.2, cycles: 1, xcycles: -1, sway: 6, swayK: 1, twinkle: 0.7, twK: 3, shape: ['twinkle', 'sparkle', 'star'], colors: ['#fff2c0', '#e0d8ff', '#ffd8f0'], core: '#ffffff', seed: 97, add: true },
    { id: 'l2', name: 'Bright glints', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 600, h: 320, n: 4, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 2, shape: 'twinkle', color: '#fff8e0', core: '#ffffff', seed: 40, add: true },
  ],
};
