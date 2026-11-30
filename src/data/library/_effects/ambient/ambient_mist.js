// Mist: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// mist, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_mist',
  name: 'Mist',
  dur: 5,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'mist'],
  family: 'mist',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Mist', kind: 'wisps', t0: 0, t1: 5, ease: 'linear', a0: 0.75, a1: 0.75, n: 9, w: 700, h: 300, s0: 52, s1: 52, stretch: 2.2, xcycles: 0, k: 1, bob: 6, color: '#eef2f8', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Motes', kind: 'drift', t0: 0, t1: 5, ease: 'linear', a0: 0.8, a1: 0.8, w: 700, h: 420, n: 9, s0: 3, s1: 3, cycles: -1, xcycles: 0, sway: 10, swayK: 1, twinkle: 0.4, twK: 2, shape: 'mote', color: '#f4f6ff', core: '#ffffff', seed: 40 },
  ],
};
