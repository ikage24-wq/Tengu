// Item picked up: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// item, seed 20) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_item_pickup',
  name: 'Item picked up',
  dur: 0.82,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: false,
  tags: ['feedback', 'pickup', 'item', 'pickup'],
  family: 'item',
  seed: 20,
  opts: { style: 'pickup' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.49, y: -30, s0: 4, s1: 18, a0: 0.8, a1: 0, color: '#fff2c0', core: '#ffffff', add: true },
    { id: 'l2', name: 'Bag', kind: 'glyph', t0: 0, t1: 0.82, y: -30, dy: -10, s0: 2, s1: 7, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', shape: 'bag', color: '#e8c8a0', core: '#fff6e8', alt: '#ff9eb8' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.49, y: -30, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.08, t1: 0.82, y: -30, n: 6, s0: 2.8, s1: 1.6, spread0: 4, spread1: 18, rise: 6, seed: 68 },
  ],
};
