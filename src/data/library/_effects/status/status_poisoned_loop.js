// Poisoned: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_poisoned_loop',
  name: 'Poisoned',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'poisoned', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'poisoned', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Bubbles', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 3, shape: 'bubble', color: '#b6a0e8', core: '#f6fff0', seed: 8, y: -16, n: 5, w: 26, h: 26, s0: 3, s1: 4.6, rise: 24, sway: 3, fout: 0.2, colors: ['#b6a0e8', '#a8e8b0'] },
    { id: 'l2', name: 'Drips', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'drop', color: '#b6a0e8', core: '#f6fff0', seed: 26, y: -24, n: 3, w: 22, h: 10, s0: 3.2, s1: 2.8, rise: 0, fall: 26, colors: ['#a8e8b0', '#b6a0e8'] },
  ],
};
