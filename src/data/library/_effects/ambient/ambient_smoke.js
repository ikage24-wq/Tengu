// Smoke: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// smoke, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_smoke',
  name: 'Smoke',
  dur: 3,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'fire', 'smoke'],
  family: 'smoke',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Smoke', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, n: 6, w: 16, h: 4, s0: 8, s1: 24, rise: 90, drift: 18, sway: 8, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', colors: ['#cfc6dc', '#dad2e6'], core: '#f2eef8', seed: 97 },
    { id: 'l2', name: 'Wisps', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -30, n: 3, w: 18, h: 10, s0: 5, s1: 12, rise: 70, drift: 26, sway: 10, cycles: 3, fin: 0.25, fout: 0.6, shape: 'mist', color: '#dcd4e8', core: '#f6f2fa', seed: 40 },
  ],
};
