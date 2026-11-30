// A coin: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// coins, seed 19) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_coins_single',
  name: 'A coin',
  dur: 0.77,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: false,
  tags: ['feedback', 'pickup', 'coins', 'single'],
  family: 'coins',
  seed: 19,
  opts: { style: 'single' },
  layers: [
    { id: 'l1', name: 'Coin', kind: 'glyph', t0: 0, t1: 0.77, y: -12, lob: 26, tease: 'linear', s0: 4.6, s1: 4.6, a0: 1, a1: 1, fadeOut: 0.2, shape: 'coin', flip: 3, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l2', name: 'Sparkle', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.27, t1: 0.62, y: -38, n: 3, s0: 2.6, s1: 1.6, spread0: 2, spread1: 10 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.65, t1: 0.77, y: -10, s0: 2, s1: 10, a0: 0.8, a1: 0, thick: 2, squash: 0.5, color: '#ffd66b', core: '#fffbe8' },
  ],
};
