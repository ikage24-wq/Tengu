// Sleep, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_sleep_on',
  name: 'Sleep, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'sleep', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'sleep', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#b8c0f8', core: '#b8c0f8' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#b8c0f8', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'zz', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#b8c0f8', core: '#ffffff', alt: '#e8d8ff', turn: 1 },
    { id: 'l4', name: 'Zs', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'zz', color: '#b8c0f8', core: '#ffffff', seed: 8, x: 6, y: -40, n: 3, w: 4, h: 2, s0: 2.4, s1: 4.2, rise: 22, drift: 10, sway: 3, fout: 0.35, colors: ['#b8c0f8', '#e8d8ff'] },
  ],
};
