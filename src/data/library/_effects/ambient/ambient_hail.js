// Hail (cute): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hail, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_hail',
  name: 'Hail (cute)',
  dur: 2,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'hail'],
  family: 'hail',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Hail', kind: 'drift', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 26, s0: 3.4, s1: 3.4, cycles: 4, xcycles: 0, sway: 3, swayK: 2, shape: 'orb', color: '#e4f2ff', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Hops', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: 188, n: 6, w: 640, h: 4, s0: 2.8, s1: 2.6, rise: 18, fall: 22, cycles: 4, fin: 0.05, fout: 0.3, shape: 'orb', color: '#e4f2ff', core: '#ffffff', seed: 40 },
    { id: 'l3', name: 'Glints', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: 184, n: 4, w: 640, h: 6, s0: 2.4, s1: 1.4, rise: 6, cycles: 4, shape: 'sparkle', color: '#e0f0ff', core: '#ffffff', seed: 38 },
  ],
};
