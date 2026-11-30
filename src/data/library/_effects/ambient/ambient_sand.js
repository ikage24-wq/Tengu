// Sand drift: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// sand, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_sand',
  name: 'Sand drift',
  dur: 2,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'sand', 'desert'],
  family: 'sand',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Sand', kind: 'streaks', t0: 0, t1: 2, ease: 'linear', a0: 0.9, a1: 0.9, y: 80, n: 22, w: 240, h: 820, len: 28, thick: 2, angle: 4, cycles: 3, color: '#e8c890', core: '#fff6e0', seed: 97 },
    { id: 'l2', name: 'Dust clouds', kind: 'wisps', t0: 0, t1: 2, ease: 'linear', a0: 0.8, a1: 0.8, y: 130, n: 6, w: 760, h: 60, s0: 30, s1: 30, stretch: 3, xcycles: 2, color: '#efdab0', core: '#fffaf0', seed: 40 },
  ],
};
