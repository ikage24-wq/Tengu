// Fog wisps: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// fog, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_fog',
  name: 'Fog wisps',
  dur: 6,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'fog'],
  family: 'fog',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Low fog', kind: 'wisps', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, y: 120, n: 7, w: 760, h: 90, s0: 42, s1: 42, stretch: 3, xcycles: 1, color: '#e2e6f2', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'High wisps', kind: 'wisps', t0: 0, t1: 6, ease: 'linear', a0: 0.5, a1: 0.5, y: -40, n: 5, w: 760, h: 160, s0: 30, s1: 30, stretch: 3.4, xcycles: 1, color: '#e8ecf6', core: '#ffffff', seed: 40 },
  ],
};
