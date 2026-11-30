// Heavy snow: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// snow, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_snow_heavy',
  name: 'Heavy snow',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'weather', 'snow', 'heavy'],
  family: 'snow',
  seed: 33,
  opts: { style: 'heavy' },
  layers: [
    { id: 'l1', name: 'Far snow', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 0.8, a1: 0.8, w: 700, h: 420, n: 30, s0: 2.8, s1: 2.8, cycles: 1, xcycles: 0, sway: 10, swayK: 2, shape: 'flake', color: '#f4f8ff', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Snow', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 32, s0: 4.2, s1: 4.2, cycles: 2, xcycles: 0, sway: 16, swayK: 2, spin: 1, shape: 'flake', color: '#e4eeff', core: '#ffffff', seed: 40 },
    { id: 'l3', name: 'Near snow', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 12, s0: 5, s1: 5, cycles: 3, xcycles: 1, sway: 20, swayK: 3, spin: 1, shape: 'flake', color: '#e8f0ff', core: '#ffffff', seed: 38 },
  ],
};
