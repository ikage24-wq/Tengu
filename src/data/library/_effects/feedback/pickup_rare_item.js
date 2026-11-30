// Rare item: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// rare_item, seed 21) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_rare_item',
  name: 'Rare item',
  dur: 1.11,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  size: 'hit',
  loop: false,
  tags: ['feedback', 'pickup', 'rare', 'rare'],
  family: 'rare_item',
  seed: 21,
  opts: { style: 'rare' },
  layers: [
    { id: 'l1', name: 'Sunburst', kind: 'star', t0: 0, t1: 1.11, y: -32, n: 8, s0: 10, s1: 28, a0: 0.55, a1: 0, r0: 0, r1: 40, ease: 'smooth', color: '#fff2c0', core: '#ffffff' },
    { id: 'l2', name: 'Glow', kind: 'halo', t0: 0, t1: 1.11, y: -32, s0: 10, s1: 18, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#a8d8ff', core: '#ffffff', add: true },
    { id: 'l3', name: 'Gem', kind: 'glyph', t0: 0, t1: 1.11, y: -32, s0: 2, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'gem', bob: 1.5, bobK: 2, color: '#a8d8ff', core: '#ffffff' },
    { id: 'l4', name: 'Glints', kind: 'orbit', t0: 0.11, t1: 1.11, y: -32, n: 3, s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, spread1: 15, squash: 0.4, spin: 1, ease: 'linear', shape: 'twinkle', color: '#fff2c0', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.09, t1: 1.11, y: -32, n: 6, s0: 3, s1: 1.6, spread0: 6, spread1: 24, rise: 8, seed: 27 },
  ],
};
