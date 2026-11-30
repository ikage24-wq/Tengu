// Power up, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// buff, seed 16) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_power_on',
  name: 'Power up, put on',
  dur: 0.89,
  theme: 'shared',
  group: 'status',
  cat: 'buff',
  loop: false,
  tags: ['status', 'buff', 'power', 'on'],
  family: 'buff',
  seed: 16,
  opts: { kind: 'power', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#ff9e8a', core: '#ff9e8a' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.53, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#ff9e8a', core: '#fff4e8' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'sword', t0: 0.04, t1: 0.89, y: -46, dy: -6, s0: 2, s1: 8, color: '#ff9e8a', core: '#fff4e8', alt: '#ffd66b', turn: 1 },
    { id: 'l4', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.71, y: 0, r0: -90, s0: 10, s1: 60, a0: 0.8, a1: 0.8, thick: 6, color: '#ff9e8a', core: '#fff4e8' },
    { id: 'l5', name: 'Arrows', kind: 'emit', t0: 0.07, t1: 0.89, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'up', color: '#ff9e8a', core: '#fff4e8', seed: 60, y: -10, n: 4, w: 30, h: 24, s0: 3.2, s1: 3.8, rise: 28, colors: ['#ff9e8a', '#ffd36b'] },
  ],
};
