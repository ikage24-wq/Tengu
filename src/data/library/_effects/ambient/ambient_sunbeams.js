// Dust motes in sunbeams: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// sunbeams, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_sunbeams',
  name: 'Dust motes in sunbeams',
  dur: 6,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'light', 'sunbeams', 'dust'],
  family: 'sunbeams',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Sunbeams', kind: 'rays', t0: 0, t1: 6, ease: 'linear', a0: 0.8, a1: 0.8, n: 4, w: 420, h: 380, s0: 46, s1: 46, angle: 72, cycles: 1, color: '#fff2c0', core: '#fffbe8', seed: 97 },
    { id: 'l2', name: 'Dust motes', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 380, h: 300, n: 12, s0: 2.6, s1: 2.6, cycles: -1, xcycles: 0, wander: 10, wanderK: 1, twinkle: 0.5, twK: 2, shape: 'mote', color: '#fff2c0', core: '#fffbe8', seed: 40 },
  ],
};
