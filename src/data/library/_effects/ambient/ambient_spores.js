// Glowing spores: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// spores, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_spores',
  name: 'Glowing spores',
  dur: 6,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'nature', 'spores', 'night'],
  family: 'spores',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Spores', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 700, h: 420, n: 10, s0: 3.6, s1: 3.6, cycles: -1, xcycles: 0, sway: 12, swayK: 1, twinkle: 0.4, twK: 2, shape: 'spore', colors: ['#d8c8ff', '#c8f0d8', '#ffd8f0'], core: '#ffffff', seed: 97, add: true },
    { id: 'l2', name: 'Near spores', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 0.8, a1: 0.8, w: 700, h: 420, n: 4, s0: 5.4, s1: 5.4, cycles: -1, xcycles: 0, sway: 18, swayK: 1, twinkle: 0.3, twK: 1, shape: 'spore', colors: ['#e0d4ff', '#d4f4e0'], core: '#ffffff', seed: 40, add: true },
  ],
};
