// Waterfall spray: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// spray, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_spray',
  name: 'Waterfall spray',
  dur: 3,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'water', 'waterfall', 'spray'],
  family: 'spray',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Mist', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, n: 6, w: 80, h: 6, s0: 14, s1: 28, rise: 44, sway: 8, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', color: '#f0f8ff', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Drops', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -4, n: 8, w: 70, h: 4, s0: 2.6, s1: 2.2, rise: 30, fall: 40, jit: 40, cycles: 3, fout: 0.3, shape: 'drop', colors: ['#a8d8f8', '#d8f0ff'], core: '#ffffff', seed: 40 },
    { id: 'l3', name: 'Foam rings', kind: 'ripples', t0: 0, t1: 3, ease: 'linear', a0: 0.85, a1: 0.85, y: 6, n: 5, s0: 20, s1: 20, w: 70, squash: 0.28, thick: 1.6, cycles: 2, color: '#c8e8ff', core: '#ffffff', seed: 38 },
    { id: 'l4', name: 'Glints', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 1, a1: 1, y: -10, n: 4, w: 70, h: 20, s0: 2.6, s1: 1.6, rise: 20, cycles: 2, shape: 'sparkle', color: '#fff8e0', core: '#ffffff', seed: 85 },
  ],
};
