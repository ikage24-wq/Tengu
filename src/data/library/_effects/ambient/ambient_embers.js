// Embers: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// embers, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_embers',
  name: 'Embers',
  dur: 3,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'fire', 'embers', 'night'],
  family: 'embers',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Embers', kind: 'drift', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 14, s0: 2.2, s1: 2.2, cycles: -2, xcycles: 0, sway: 12, swayK: 2, twinkle: 0.5, twK: 3, shape: 'ember', colors: ['#ffb070', '#ffd66b', '#ff9a8a'], core: '#fff4c8', seed: 97, add: true },
    { id: 'l2', name: 'Near embers', kind: 'drift', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 5, s0: 3.2, s1: 3.2, cycles: -3, xcycles: 0, sway: 16, swayK: 2, twinkle: 0.5, twK: 4, shape: 'ember', colors: ['#ffc080', '#ffd66b'], core: '#fff4c8', seed: 40, add: true },
  ],
};
