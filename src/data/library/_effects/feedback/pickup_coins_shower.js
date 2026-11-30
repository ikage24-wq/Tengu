// A shower of coins: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// coins, seed 19) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_coins_shower',
  name: 'A shower of coins',
  dur: 1.29,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: false,
  tags: ['feedback', 'pickup', 'coins', 'shower'],
  family: 'coins',
  seed: 19,
  opts: { style: 'shower' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.65, y: -16, s0: 6, s1: 30, a0: 0.7, a1: 0, color: '#ffd66b', core: '#fffbe8', add: true },
    { id: 'l2', name: 'Coins', kind: 'icons', t0: 0, t1: 1.29, y: -10, n: 12, s0: 4, s1: 4, a0: 1, a1: 0.9, cone: 120, aim: -90, spread0: 3, spread1: 26, rise: 52, fall: 64, flip: 3, stagger: 0.4, shape: 'coin', color: '#ffd66b', core: '#fffbe8', seed: 42 },
    { id: 'l3', name: 'More coins', kind: 'icons', t0: 0.19, t1: 1.29, y: -10, n: 7, s0: 3.4, s1: 3.4, a0: 1, a1: 0.9, cone: 150, aim: -90, spread0: 3, spread1: 34, rise: 40, fall: 60, flip: 2, stagger: 0.4, shape: 'coin', color: '#ffd66b', core: '#fffbe8', seed: 8 },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.13, t1: 1.29, y: -24, n: 8, s0: 2.8, s1: 1.6, spread0: 4, spread1: 30, rise: 10, seed: 36 },
  ],
};
