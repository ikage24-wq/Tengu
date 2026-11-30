// Charmed, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_charmed_on',
  name: 'Charmed, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'charmed', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'charmed', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#ffa8c8', core: '#ffa8c8' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#ffa8c8', core: '#fff4f8' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'heart', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#ffa8c8', core: '#fff4f8', alt: '#ffd0e4', turn: 1 },
    { id: 'l4', name: 'Hearts', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'heart', color: '#ffa8c8', core: '#fff4f8', seed: 8, y: -26, n: 4, w: 22, h: 14, s0: 3.2, s1: 4.4, rise: 26, sway: 4, colors: ['#ffa8c8', '#ffd0e4', '#ff9ec0'] },
    { id: 'l5', name: 'Burst', kind: 'icons', t0: 0, t1: 0.9, y: -24, n: 6, s0: 3.4, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 22, rise: 8, shape: 'heart', colors: ['#ffa8c8', '#ffd0e4', '#ff9ec0'], core: '#fff4f8', seed: 26 },
  ],
};
