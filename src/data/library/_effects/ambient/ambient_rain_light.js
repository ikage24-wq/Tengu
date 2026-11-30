// Light rain: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// rain, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_rain_light',
  name: 'Light rain',
  dur: 2,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'rain', 'light'],
  family: 'rain',
  seed: 33,
  opts: { style: 'light' },
  layers: [
    { id: 'l1', name: 'Far rain', kind: 'streaks', t0: 0, t1: 2, ease: 'linear', a0: 0.6, a1: 0.6, n: 34, w: 700, h: 460, len: 9, thick: 1.4, angle: 102, cycles: 4, color: '#8fb4e8', core: '#eaf4ff', seed: 97 },
    { id: 'l2', name: 'Rain', kind: 'streaks', t0: 0, t1: 2, ease: 'linear', a0: 0.9, a1: 0.9, n: 40, w: 700, h: 460, len: 13, thick: 1.8, angle: 102, cycles: 5, color: '#8fb4e8', core: '#eaf4ff', seed: 40 },
    { id: 'l3', name: 'Splashes', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: 190, n: 8, w: 660, h: 8, s0: 2.6, s1: 3.6, rise: 2, cycles: 4, fin: 0.1, fout: 0.6, shape: 'splash', color: '#8fb4e8', core: '#eaf4ff', seed: 38 },
    { id: 'l4', name: 'Puddle rings', kind: 'ripples', t0: 0, t1: 2, ease: 'linear', a0: 0.8, a1: 0.8, y: 194, n: 5, s0: 10, s1: 10, w: 640, squash: 0.25, thick: 1.4, cycles: 2, color: '#8fb4e8', core: '#eaf4ff', seed: 85 },
  ],
};
