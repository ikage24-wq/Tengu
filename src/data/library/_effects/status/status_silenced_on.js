// Silenced, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_silenced_on',
  name: 'Silenced, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'silenced', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'silenced', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#ff9aa8', core: '#ff9aa8' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#ff9aa8', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'mute', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#ff9aa8', core: '#ffffff', alt: '#d8d0e8', turn: 1 },
    { id: 'l4', name: 'Puff', kind: 'icons', shape: 'cloud', color: '#e8e2f2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.9, y: -40, n: 3, s0: 2.8, s1: 3.8, spread0: 3, spread1: 12, rise: 4, seed: 8 },
    { id: 'l5', name: 'Hush bits', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'cross', color: '#ff9aa8', core: '#ffffff', seed: 26, y: -36, n: 2, w: 20, h: 6, s0: 1.8, s1: 2.2, rise: 10, colors: ['#d8d0e8'] },
  ],
};
