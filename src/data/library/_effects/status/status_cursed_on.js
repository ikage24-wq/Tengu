// Cursed, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_cursed_on',
  name: 'Cursed, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'cursed', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'cursed', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#a68ae0', core: '#a68ae0' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'wisp', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#a68ae0', core: '#f0e6ff', alt: '#c8a8ff', turn: 1 },
    { id: 'l4', name: 'Wisps', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'wisp', color: '#a68ae0', core: '#f0e6ff', seed: 8, y: -14, n: 4, w: 26, h: 24, s0: 4.4, s1: 3.4, rise: 26, sway: 3, colors: ['#a68ae0', '#c8a8ff'] },
    { id: 'l5', name: 'Circle', kind: 'rune', t0: 0.07, t1: 0.9, a0: 0.8, a1: 0.8, fadeOut: 0.35, y: 0, squash: 0.3, s0: 18, s1: 18, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'star', n: 12, color: '#a68ae0', core: '#f0e6ff' },
  ],
};
