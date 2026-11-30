// Gathering spot: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// gather, seed 31) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_gather_spot',
  name: 'Gathering spot',
  dur: 2,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: true,
  tags: ['feedback', 'gathering', 'spot'],
  family: 'gather',
  seed: 31,
  opts: { style: 'spot' },
  layers: [
    { id: 'l1', name: 'Glints', kind: 'drift', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -12, n: 5, w: 34, h: 22, s0: 3, s1: 3, cycles: 0, twinkle: 1, twK: 2, shape: 'twinkle', colors: ['#fff2c0', '#ffffff'], core: '#ffffff', seed: 41 },
    { id: 'l2', name: 'Rising', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -4, n: 3, w: 26, h: 6, s0: 2.4, s1: 1.6, rise: 20, cycles: 2, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: 41 },
    { id: 'l3', name: 'Glow', kind: 'halo', t0: 0, t1: 2, ease: 'linear', a0: 0.35, a1: 0.35, y: -6, squash: 0.5, s0: 16, s1: 16, pulse: 0.1, cycles: 2, color: '#fff2c0', core: '#fff2c0' },
  ],
};
