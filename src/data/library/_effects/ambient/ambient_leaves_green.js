// Green leaves: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// leaves, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_leaves_green',
  name: 'Green leaves',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'nature', 'leaves', 'green'],
  family: 'leaves',
  seed: 33,
  opts: { style: 'green' },
  layers: [
    { id: 'l1', name: 'Far leaves', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, w: 700, h: 420, n: 14, s0: 4.6, s1: 4.6, cycles: 1, xcycles: 1, sway: 18, swayK: 2, spin: 1, flip: 1, shape: 'leaf', colors: ['#9edc84', '#b8ec9c', '#7ccc78', '#c8e89a'], core: '#fff8e8', seed: 97 },
    { id: 'l2', name: 'Leaves', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 16, s0: 6.4, s1: 6.4, cycles: 2, xcycles: 1, sway: 24, swayK: 2, spin: 1, flip: 2, shape: 'leaf', colors: ['#9edc84', '#b8ec9c', '#7ccc78', '#c8e89a'], core: '#fff8e8', seed: 40 },
  ],
};
