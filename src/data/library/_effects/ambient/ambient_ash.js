// Ash: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// ash, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_ash',
  name: 'Ash',
  dur: 5,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'fire', 'ash'],
  family: 'ash',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Ash', kind: 'drift', t0: 0, t1: 5, ease: 'linear', a0: 0.95, a1: 0.95, w: 700, h: 420, n: 20, s0: 5.2, s1: 5.2, cycles: 1, xcycles: 0, sway: 14, swayK: 2, spin: 1, flip: 1, shape: 'ash', colors: ['#b8b0c8', '#c8c0d6', '#aea6c2'], core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Far ash', kind: 'drift', t0: 0, t1: 5, ease: 'linear', a0: 0.6, a1: 0.6, w: 700, h: 420, n: 10, s0: 2.8, s1: 2.8, cycles: 1, xcycles: 0, sway: 10, swayK: 1, spin: 1, flip: 1, shape: 'ash', colors: ['#d6cee2', '#e0d8ea'], core: '#ffffff', seed: 40 },
  ],
};
