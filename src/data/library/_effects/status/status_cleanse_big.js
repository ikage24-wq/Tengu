// Cleanse (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// cleanse, seed 18) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_cleanse_big',
  name: 'Cleanse (big)',
  dur: 1.19,
  theme: 'shared',
  group: 'status',
  cat: 'heal',
  size: 'big',
  loop: false,
  tags: ['status', 'cleanse', 'big'],
  family: 'cleanse',
  seed: 18,
  opts: { size: 'big' },
  layers: [
    { id: 'l1', name: 'Wash', kind: 'glow', t0: 0, t1: 0.6, y: -20, s0: 8, s1: 34, a0: 0.6, a1: 0, color: '#a8eef0', core: '#a8eef0' },
    { id: 'l2', name: 'Ring', kind: 'ring', t0: 0, t1: 0.71, y: -20, s0: 6, s1: 40, a0: 0.9, a1: 0, thick: 4, color: '#a8eef0', core: '#ffffff' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0.06, t1: 1.19, y: -20, n: 8, s0: 2.6, s1: 3.6, a0: 1, a1: 0.5, spread0: 6, spread1: 28, rise: 22, sway: 3, shape: 'bubble', colors: ['#a8eef0', '#d8f4ff'], core: '#ffffff', seed: 17 },
    { id: 'l4', name: 'Glint', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'twinkle', t0: 0.06, t1: 0.83, y: -24, s0: 3, s1: 12, r1: 45, color: '#fff2c0', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.12, t1: 1.19, y: -20, n: 9, s0: 3, s1: 1.6, a0: 1, a1: 0.2, spread0: 6, spread1: 30, rise: 16, color: '#fff2c0', core: '#ffffff', seed: 96 },
    { id: 'l6', name: 'Light', kind: 'beam', t0: 0, t1: 0.95, y: 0, r0: -90, s0: 10, s1: 70, a0: 0.75, a1: 0.75, thick: 7, color: '#a8eef0', core: '#ffffff' },
    { id: 'l7', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.83, y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#a8eef0', core: '#ffffff' },
    { id: 'l8', name: 'Petals', kind: 'petals', t0: 0.18, t1: 1.19, y: -48, n: 7, s0: 3, s1: 2.6, a0: 1, a1: 0.8, spread0: 4, spread1: 26, fall: 34, sway: 6, spin: 1.5, color: '#fff6f8', core: '#ffe4ec', seed: 91 },
  ],
};
