// Cleanse: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// cleanse, seed 18) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_cleanse_hit',
  name: 'Cleanse',
  dur: 0.8,
  theme: 'shared',
  group: 'status',
  cat: 'heal',
  size: 'hit',
  loop: false,
  tags: ['status', 'cleanse', 'hit'],
  family: 'cleanse',
  seed: 18,
  opts: { size: 'hit' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'glow', t0: 0, t1: 0.4, y: -20, s0: 8, s1: 24, a0: 0.6, a1: 0, color: '#a8eef0', core: '#a8eef0' },
    { id: 'l2', name: 'Ring', kind: 'ring', t0: 0, t1: 0.48, y: -20, s0: 6, s1: 28, a0: 0.9, a1: 0, thick: 4, color: '#a8eef0', core: '#ffffff' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0.04, t1: 0.8, y: -20, n: 5, s0: 2.6, s1: 3.6, a0: 1, a1: 0.5, spread0: 6, spread1: 20, rise: 22, sway: 3, shape: 'bubble', colors: ['#a8eef0', '#d8f4ff'], core: '#ffffff', seed: 17 },
    { id: 'l4', name: 'Glint', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'twinkle', t0: 0.04, t1: 0.56, y: -24, s0: 3, s1: 9, r1: 45, color: '#fff2c0', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.08, t1: 0.8, y: -20, n: 6, s0: 3, s1: 1.6, a0: 1, a1: 0.2, spread0: 6, spread1: 22, rise: 16, color: '#fff2c0', core: '#ffffff', seed: 96 },
  ],
};
