// A few coins: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// coins, seed 19) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_coins_few',
  name: 'A few coins',
  dur: 0.93,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: false,
  tags: ['feedback', 'pickup', 'coins', 'few'],
  family: 'coins',
  seed: 19,
  opts: { style: 'few' },
  layers: [
    { id: 'l1', name: 'Coins', kind: 'icons', t0: 0, t1: 0.93, y: -10, n: 5, s0: 4, s1: 4, a0: 1, a1: 0.9, cone: 80, aim: -90, spread0: 3, spread1: 16, rise: 40, fall: 52, flip: 3, stagger: 0.25, shape: 'coin', color: '#ffd66b', core: '#fffbe8', seed: 42 },
    { id: 'l2', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.09, t1: 0.93, y: -24, n: 4, s0: 2.8, s1: 1.6, spread0: 4, spread1: 18, rise: 10, seed: 8 },
  ],
};
