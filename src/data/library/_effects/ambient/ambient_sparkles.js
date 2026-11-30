// Sparkles in the air: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// sparkles, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_sparkles',
  name: 'Sparkles in the air',
  dur: 3,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'light', 'sparkles'],
  family: 'sparkles',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Sparkles', kind: 'drift', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, w: 420, h: 260, n: 14, s0: 5.4, s1: 5.4, cycles: 0, xcycles: 0, wander: 6, twinkle: 1, twK: 2, shape: 'sparkle', colors: ['#fff2c0', '#ffc8e6', '#c2e4fa'], core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Glints', kind: 'drift', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, w: 420, h: 260, n: 5, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 3, shape: 'twinkle', color: '#fff2c0', core: '#ffffff', seed: 40 },
  ],
};
