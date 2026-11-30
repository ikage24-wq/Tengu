// Cursed: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_cursed_loop',
  name: 'Cursed',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'cursed', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'cursed', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Wisps', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'wisp', color: '#a68ae0', core: '#f0e6ff', seed: 8, y: -14, n: 4, w: 26, h: 24, s0: 4.4, s1: 3.4, rise: 26, sway: 3, colors: ['#a68ae0', '#c8a8ff'] },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0, t1: 1.6, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.3, s0: 18, s1: 18, steps: 1, steps2: 1, figure: 'star', n: 12, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Gloom', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.6, a1: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.08, cycles: 2, color: '#a68ae0', core: '#f0e6ff' },
  ],
};
