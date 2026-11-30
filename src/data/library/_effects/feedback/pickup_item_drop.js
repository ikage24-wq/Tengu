// Item dropped: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// item, seed 20) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'pickup_item_drop',
  name: 'Item dropped',
  dur: 0.82,
  theme: 'shared',
  group: 'feedback',
  cat: 'pickup',
  loop: false,
  tags: ['feedback', 'pickup', 'item', 'drop'],
  family: 'item',
  seed: 20,
  opts: { style: 'drop' },
  layers: [
    { id: 'l1', name: 'Glints', kind: 'trail', t0: 0, t1: 0.82, x: 0, y: -20, dx: 22, dy: 18, lob: 20, go: 0.7, n: 5, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 5, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: 68 },
    { id: 'l2', name: 'Bag', kind: 'glyph', t0: 0, t1: 0.82, x: 0, y: -20, dx: 22, dy: 18, lob: 20, go: 0.7, s0: 6, s1: 6, a0: 1, a1: 1, fadeOut: 0.15, wobble: 15, wobK: 2, ease: 'linear', shape: 'bag', color: '#e8c8a0', core: '#fff6e8', alt: '#ff9eb8' },
    { id: 'l3', name: 'Landing puff', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.56, t1: 0.82, x: 22, y: -1, n: 3, s0: 2.4, s1: 3.6, cone: 120, aim: -90, spread0: 2, spread1: 10, rise: 3, seed: 17 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.56, t1: 0.82, x: 22, y: 0, squash: 0.3, s0: 2, s1: 14, a0: 0.8, a1: 0, thick: 2.4, color: '#ffe9a8', core: '#ffffff' },
  ],
};
