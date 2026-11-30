// Slow: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_slow_loop',
  name: 'Slow',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'slow', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'slow', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Sinking', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'down', color: '#b8c4e0', core: '#f8faff', seed: 8, y: -18, n: 3, w: 26, h: 20, s0: 3.4, s1: 3, rise: -16, colors: ['#b8c4e0', '#d8c8ff'] },
    { id: 'l2', name: 'Hourglass', kind: 'glyph', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -44, s0: 6, s1: 6, shape: 'hourglass', bob: 1.5, bobK: 2, wobble: 10, wobK: 1, color: '#b8c4e0', core: '#f8faff', alt: '#f0d090' },
    { id: 'l3', name: 'Haze', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.6, a1: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.05, cycles: 1, color: '#b8c4e0', core: '#f8faff' },
  ],
};
