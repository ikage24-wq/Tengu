// Block, perfect: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// block, seed 4) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_block_perfect',
  name: 'Block, perfect',
  dur: 0.87,
  theme: 'shared',
  group: 'combat',
  cat: 'shield',
  size: 'big',
  loop: false,
  tags: ['combat', 'block', 'perfect'],
  family: 'block',
  seed: 4,
  opts: { style: 'perfect' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.14, s0: 1, s1: 1, a0: 0.1, a1: 0, color: '#fffbe8' },
    { id: 'l2', name: 'Bubble', kind: 'dome', t0: 0, t1: 0.52, x: 12, y: -22, s0: 13, s1: 18, a0: 0.85, a1: 0, squash: 1.1, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l3', name: 'Shield', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'shield', t0: 0, t1: 0.7, x: 12, y: -22, s0: 2, s1: 13, color: '#ffd66b', core: '#fffbe8', alt: '#ffb8d0' },
    { id: 'l4', name: 'Tink', kind: 'star', t0: 0.03, t1: 0.35, x: 18, y: -28, n: 4, s0: 2, s1: 10, a0: 1, a1: 0, color: '#fff2c0', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.48, x: 12, y: -22, s0: 4, s1: 30, a0: 0.95, a1: 0, thick: 5, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l6', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.7, x: 12, y: -22, s0: 4, s1: 40, a0: 0.7, a1: 0, thick: 4, color: '#ffb8d0', core: '#fffbe8' },
    { id: 'l7', name: 'Star', kind: 'star', t0: 0, t1: 0.3, x: 12, y: -22, n: 8, s0: 6, s1: 26, a0: 1, a1: 0, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l8', name: 'Word', kind: 'text', t0: 0.07, t1: 0.87, x: 12, y: -48, dy: -8, s0: 6, s1: 10, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'Perfect!', wave: 2, waveK: 2, color: '#ffc04a', core: '#fffbe8' },
    { id: 'l9', name: 'Ring', kind: 'ring', t0: 0.05, t1: 0.57, x: 12, y: -22, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3.5, color: '#a8c8f8', core: '#ffffff' },
    { id: 'l10', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.87, x: 12, y: -22, n: 8, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 30, rise: 4, color: '#fff2c0', core: '#ffffff', seed: 95 },
  ],
};
