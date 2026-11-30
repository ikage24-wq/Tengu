// Weaken: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_weaken_loop',
  name: 'Weaken',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'weaken', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'weaken', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Sinking', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'down', color: '#c8b4e4', core: '#fbf6ff', seed: 8, y: -16, n: 4, w: 28, h: 24, s0: 3.4, s1: 3, rise: -18, colors: ['#c8b4e4', '#e0c8f0'] },
    { id: 'l2', name: 'Haze', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.6, a1: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.06, cycles: 2, color: '#c8b4e4', core: '#fbf6ff' },
  ],
};
