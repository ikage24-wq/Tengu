// Steam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// steam, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_steam',
  name: 'Steam',
  dur: 3,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'water', 'steam'],
  family: 'steam',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Steam', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, n: 6, w: 26, h: 4, s0: 9, s1: 24, rise: 80, drift: 6, sway: 6, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', color: '#f4f4fa', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Wisps', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -10, n: 4, w: 20, h: 6, s0: 6, s1: 15, rise: 56, drift: -6, sway: 4, cycles: 3, fin: 0.2, fout: 0.6, shape: 'mist', color: '#eef2f8', core: '#ffffff', seed: 40 },
  ],
};
