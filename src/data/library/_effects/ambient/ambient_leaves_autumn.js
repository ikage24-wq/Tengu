// Autumn leaves: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// leaves, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_leaves_autumn',
  name: 'Autumn leaves',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'nature', 'leaves', 'autumn'],
  family: 'leaves',
  seed: 33,
  opts: { style: 'autumn' },
  layers: [
    { id: 'l1', name: 'Far leaves', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, w: 700, h: 420, n: 14, s0: 4.6, s1: 4.6, cycles: 1, xcycles: 1, sway: 18, swayK: 2, spin: 1, flip: 1, shape: 'leaf', colors: ['#f0a060', '#e87a5a', '#ffc860', '#d89a58'], core: '#fff8e8', seed: 97 },
    { id: 'l2', name: 'Leaves', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 16, s0: 6.4, s1: 6.4, cycles: 2, xcycles: 1, sway: 24, swayK: 2, spin: 1, flip: 2, shape: 'leaf', colors: ['#f0a060', '#e87a5a', '#ffc860', '#d89a58'], core: '#fff8e8', seed: 40 },
  ],
};
