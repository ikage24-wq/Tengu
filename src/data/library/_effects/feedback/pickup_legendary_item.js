// Legendary item: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// rare_item, seed 21) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_legendary_item',
  name: 'Legendary item',
  dur: 1.61,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  size: 'big',
  loop: false,
  tags: ['feedback', 'pickup', 'rare', 'legendary'],
  family: 'rare_item',
  seed: 21,
  opts: { style: 'legendary' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.19, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' },
    { id: 'l2', name: 'Sunburst', kind: 'star', t0: 0, t1: 1.61, y: -32, n: 12, s0: 10, s1: 40, a0: 0.55, a1: 0, r0: 0, r1: 60, ease: 'smooth', color: '#fff2c0', core: '#ffffff' },
    { id: 'l3', name: 'Glow', kind: 'halo', t0: 0, t1: 1.61, y: -32, s0: 10, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#ffb8e0', core: '#ffffff', add: true },
    { id: 'l4', name: 'Gem', kind: 'glyph', t0: 0, t1: 1.61, y: -32, s0: 2, s1: 10, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'gem', bob: 1.5, bobK: 2, color: '#ffb8e0', core: '#ffffff' },
    { id: 'l5', name: 'Glints', kind: 'orbit', t0: 0.16, t1: 1.61, y: -32, n: 4, s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, spread1: 20, squash: 0.4, spin: 1, ease: 'linear', shape: 'twinkle', color: '#fff2c0', core: '#ffffff' },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.13, t1: 1.61, y: -32, n: 10, s0: 3, s1: 1.6, spread0: 6, spread1: 34, rise: 8, seed: 27 },
    { id: 'l7', name: 'Circle', kind: 'rune', t0: 0.08, t1: 1.61, y: -32, s0: 6, s1: 30, a0: 0.75, a1: 0.75, fadeOut: 0.3, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'star', n: 16, slots: 6, shape: 'twinkle', color: '#ffe08a', core: '#fffbe8' },
    { id: 'l8', name: 'Ring', kind: 'ring', t0: 0.08, t1: 0.97, y: -32, s0: 6, s1: 44, a0: 0.9, a1: 0, thick: 5, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l9', name: 'Confetti', kind: 'icons', shape: 'confetti', colors: ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff', '#b8ecb0'], core: '#ffffff', a0: 1, a1: 0.7, flip: 3, sway: 4, t0: 0.16, t1: 1.61, y: -32, n: 10, s0: 2.6, s1: 2.4, spread0: 6, spread1: 44, fall: 36, seed: 66 },
  ],
};
