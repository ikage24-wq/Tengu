// Saved: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// save_point, seed 30) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_save_point_activate',
  name: 'Saved',
  dur: 1.28,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  loop: false,
  tags: ['feedback', 'save', 'activate'],
  family: 'save_point',
  seed: 30,
  opts: { style: 'activate' },
  layers: [
    { id: 'l1', name: 'Ring', kind: 'ring', t0: 0, t1: 0.7, y: -30, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#a8e0ff', core: '#ffffff' },
    { id: 'l2', name: 'Star', kind: 'star', t0: 0, t1: 0.45, y: -30, n: 8, s0: 4, s1: 22, a0: 1, a1: 0, color: '#e0f4ff', core: '#ffffff' },
    { id: 'l3', name: 'Crystal', kind: 'glyph', t0: 0, t1: 1.28, y: -30, s0: 9, s1: 7, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', shape: 'crystal', color: '#a8e0ff', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#e0f4ff', core: '#ffffff', t0: 0.06, t1: 1.28, y: -30, n: 9, s0: 2.8, s1: 1.6, spread0: 6, spread1: 30, rise: 6, seed: 19 },
    { id: 'l5', name: 'Word', kind: 'text', t0: 0.19, t1: 1.28, y: -54, dy: -5, s0: 5, s1: 8, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'Saved', wave: 1.5, waveK: 2, color: '#7cc0ec', core: '#ffffff' },
  ],
};
