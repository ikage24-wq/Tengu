// Shield, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// shield, seed 15) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_shield_on',
  name: 'Shield, put on',
  dur: 0.84,
  theme: 'shared',
  group: 'status',
  cat: 'shield',
  loop: false,
  tags: ['status', 'shield', 'on'],
  family: 'shield',
  seed: 15,
  opts: { mode: 'on' },
  layers: [
    { id: 'l1', name: 'Bubble', kind: 'dome', t0: 0, t1: 0.84, y: -20, s0: 4, s1: 24, a0: 0.95, a1: 0.95, fadeOut: 0.3, squash: 1.15, ease: 'pop', color: '#9fd0f5', core: '#ffffff' },
    { id: 'l2', name: 'Ring', kind: 'ring', t0: 0.08, t1: 0.5, y: -20, s0: 10, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#9fd0f5', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'shield', t0: 0.04, t1: 0.84, y: -48, s0: 2, s1: 7, color: '#9fd0f5', core: '#ffffff', alt: '#ffd0e0' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.13, t1: 0.84, y: -20, n: 7, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 18, spread1: 30, color: '#ffe9a8', core: '#ffffff', seed: 53 },
  ],
};
