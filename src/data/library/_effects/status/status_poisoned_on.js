// Poisoned, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_poisoned_on',
  name: 'Poisoned, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'poisoned', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'poisoned', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#b6a0e8', core: '#b6a0e8' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#b6a0e8', core: '#f6fff0' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'bubble', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#b6a0e8', core: '#f6fff0', alt: '#a8e8b0', turn: 1 },
    { id: 'l4', name: 'Bubbles', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 3, once: true, shape: 'bubble', color: '#b6a0e8', core: '#f6fff0', seed: 8, y: -16, n: 5, w: 26, h: 26, s0: 3, s1: 4.6, rise: 24, sway: 3, fout: 0.2, colors: ['#b6a0e8', '#a8e8b0'] },
    { id: 'l5', name: 'Drips', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'drop', color: '#b6a0e8', core: '#f6fff0', seed: 26, y: -24, n: 3, w: 22, h: 10, s0: 3.2, s1: 2.8, rise: 0, fall: 26, colors: ['#a8e8b0', '#b6a0e8'] },
    { id: 'l6', name: 'Puff', kind: 'icons', shape: 'cloud', color: '#e4dcf4', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0, t1: 0.9, y: -22, n: 4, s0: 3.4, s1: 5, spread0: 4, spread1: 18, rise: 6, seed: 66 },
  ],
};
