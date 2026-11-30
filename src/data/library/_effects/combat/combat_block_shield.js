// Block, shield: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// block, seed 4) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_block_shield',
  name: 'Block, shield',
  dur: 0.56,
  theme: 'shared',
  group: 'combat',
  cat: 'shield',
  size: 'hit',
  loop: false,
  tags: ['combat', 'block', 'shield'],
  family: 'block',
  seed: 4,
  opts: { style: 'shield' },
  layers: [
    { id: 'l1', name: 'Bubble', kind: 'dome', t0: 0, t1: 0.34, x: 12, y: -22, s0: 13, s1: 18, a0: 0.85, a1: 0, squash: 1.1, color: '#a8c8f8', core: '#ffffff' },
    { id: 'l2', name: 'Shield', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'shield', t0: 0, t1: 0.45, x: 12, y: -22, s0: 2, s1: 10, color: '#a8c8f8', core: '#ffffff', alt: '#ffd0e0' },
    { id: 'l3', name: 'Tink', kind: 'star', t0: 0.02, t1: 0.22, x: 18, y: -28, n: 4, s0: 2, s1: 10, a0: 1, a1: 0, color: '#fff2c0', core: '#ffffff' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.37, x: 12, y: -22, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3.5, color: '#a8c8f8', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.56, x: 12, y: -22, n: 4, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: 4, color: '#a8c8f8', core: '#ffffff', seed: 95 },
  ],
};
