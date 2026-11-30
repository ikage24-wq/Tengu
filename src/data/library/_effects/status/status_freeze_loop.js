// Freeze: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_freeze_loop',
  name: 'Freeze',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'freeze', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'freeze', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Frost', kind: 'spikes', t0: 0, t1: 1.6, ease: 'linear', a0: 0.9, a1: 0.9, y: 0, n: 7, s0: 9, s1: 9, w: 16, color: '#d4f2ff', core: '#ffffff' },
    { id: 'l2', name: 'Flakes', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'flake', color: '#9fdcf5', core: '#ffffff', seed: 8, y: -20, n: 4, w: 30, h: 34, s0: 3, s1: 2.6, rise: -10, sway: 3, spin: 0.3, colors: ['#9fdcf5', '#d4f2ff'] },
    { id: 'l3', name: 'Chill', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.6, a1: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.05, cycles: 1, color: '#9fdcf5', core: '#ffffff' },
  ],
};
