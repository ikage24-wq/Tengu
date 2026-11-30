// Slow, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_slow_on',
  name: 'Slow, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'slow', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'slow', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#b8c4e0', core: '#b8c4e0' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#b8c4e0', core: '#f8faff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'hourglass', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#b8c4e0', core: '#f8faff', alt: '#f0d090', turn: 0 },
    { id: 'l4', name: 'Sinking', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'down', color: '#b8c4e0', core: '#f8faff', seed: 8, y: -18, n: 3, w: 26, h: 20, s0: 3.4, s1: 3, rise: -16, colors: ['#b8c4e0', '#d8c8ff'] },
    { id: 'l5', name: 'Slow ring', kind: 'ring', t0: 0.09, t1: 0.9, y: -20, s0: 30, s1: 8, a0: 0, a1: 0.8, fadeOut: 0.25, thick: 3, ease: 'smooth', color: '#b8c4e0', core: '#f8faff' },
  ],
};
