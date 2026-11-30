// Weaken, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_weaken_on',
  name: 'Weaken, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'weaken', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'weaken', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#c8b4e4', core: '#c8b4e4' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#c8b4e4', core: '#fbf6ff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'sword', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#c8b4e4', core: '#fbf6ff', alt: '#d8c8e8', turn: 1, r0: 0, r1: -40 },
    { id: 'l4', name: 'Sinking', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'down', color: '#c8b4e4', core: '#fbf6ff', seed: 8, y: -16, n: 4, w: 28, h: 24, s0: 3.4, s1: 3, rise: -18, colors: ['#c8b4e4', '#e0c8f0'] },
    { id: 'l5', name: 'Puff', kind: 'icons', shape: 'cloud', color: '#e6dcf0', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.09, t1: 0.9, y: -22, n: 3, s0: 3, s1: 4.4, spread0: 4, spread1: 14, rise: -6, seed: 26 },
  ],
};
