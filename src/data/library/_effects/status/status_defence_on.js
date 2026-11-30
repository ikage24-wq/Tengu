// Defence up, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// buff, seed 16) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_defence_on',
  name: 'Defence up, put on',
  dur: 0.89,
  theme: 'shared',
  group: 'status',
  cat: 'buff',
  loop: false,
  tags: ['status', 'buff', 'defence', 'on'],
  family: 'buff',
  seed: 16,
  opts: { kind: 'defence', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#a8c8f8', core: '#a8c8f8' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.53, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#a8c8f8', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'shield', t0: 0.04, t1: 0.89, y: -46, dy: -6, s0: 2, s1: 8, color: '#a8c8f8', core: '#ffffff', alt: '#ffd0e0', turn: 1 },
    { id: 'l4', name: 'Arrows', kind: 'emit', t0: 0.07, t1: 0.89, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'up', color: '#a8c8f8', core: '#ffffff', seed: 60, y: -10, n: 3, w: 28, h: 24, s0: 2.4, s1: 3, rise: 26, colors: ['#a8c8f8', '#ffe9a8'] },
    { id: 'l5', name: 'Bubble', kind: 'dome', t0: 0.04, t1: 0.89, y: -20, s0: 14, s1: 22, a0: 0.7, a1: 0, squash: 1.15, ease: 'pop', color: '#a8c8f8', core: '#ffffff' },
  ],
};
