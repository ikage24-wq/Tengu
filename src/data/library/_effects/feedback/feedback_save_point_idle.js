// Save point: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// save_point, seed 30) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_save_point_idle',
  name: 'Save point',
  dur: 2.4,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  loop: true,
  tags: ['feedback', 'save', 'idle'],
  family: 'save_point',
  seed: 30,
  opts: { style: 'idle' },
  layers: [
    { id: 'l1', name: 'Circle', kind: 'rune', t0: 0, t1: 2.4, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.3, s0: 22, s1: 22, steps: 1, steps2: -1, figure: 'flower', n: 12, slots: 6, shape: 'twinkle', color: '#a8e0ff', core: '#ffffff' },
    { id: 'l2', name: 'Floor glow', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.7, a1: 0.7, y: 0, squash: 0.3, s0: 28, s1: 28, pulse: 0.06, cycles: 2, color: '#a8e0ff', core: '#ffffff', add: true },
    { id: 'l3', name: 'Crystal', kind: 'glyph', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -30, s0: 7, s1: 7, shape: 'crystal', bob: 2.5, bobK: 1, wobble: 4, wobK: 2, color: '#a8e0ff', core: '#ffffff' },
    { id: 'l4', name: 'Crystal glow', kind: 'halo', t0: 0, t1: 2.4, ease: 'linear', a0: 0.6, a1: 0.6, y: -30, squash: 1.2, s0: 14, s1: 14, pulse: 0.1, cycles: 2, color: '#a8e0ff', core: '#ffffff', add: true },
    { id: 'l5', name: 'Rising', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -2, n: 6, w: 34, h: 6, s0: 2.6, s1: 1.8, rise: 40, sway: 3, cycles: 2, shape: 'sparkle', color: '#e0f4ff', core: '#ffffff', seed: 54 },
  ],
};
