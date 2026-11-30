// Power up: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// buff, seed 16) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_power_loop',
  name: 'Power up',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'buff',
  loop: true,
  tags: ['status', 'buff', 'power', 'loop'],
  family: 'buff',
  seed: 16,
  opts: { kind: 'power', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Arrows', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'up', color: '#ff9e8a', core: '#fff4e8', seed: 60, y: -10, n: 4, w: 30, h: 24, s0: 3.2, s1: 3.8, rise: 28, colors: ['#ff9e8a', '#ffd36b'] },
    { id: 'l2', name: 'Glow', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.6, a1: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.1, cycles: 2, color: '#ff9e8a', core: '#fff4e8' },
  ],
};
