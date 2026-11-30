// Sleet: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// sleet, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_sleet',
  name: 'Sleet',
  dur: 2,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'sleet'],
  family: 'sleet',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Sleet', kind: 'streaks', t0: 0, t1: 2, ease: 'linear', a0: 0.8, a1: 0.8, n: 56, w: 700, h: 460, len: 10, thick: 1.5, angle: 106, cycles: 5, color: '#a4c2ea', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Ice bits', kind: 'drift', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 22, s0: 2.6, s1: 2.6, cycles: 4, xcycles: -1, sway: 4, swayK: 2, shape: 'orb', color: '#d8ecff', core: '#ffffff', seed: 40 },
  ],
};
