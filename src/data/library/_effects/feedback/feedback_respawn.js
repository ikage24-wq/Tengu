// Respawn: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// respawn, seed 29) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_respawn',
  name: 'Respawn',
  dur: 1.41,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'big',
  loop: false,
  tags: ['feedback', 'respawn'],
  family: 'respawn',
  seed: 29,
  layers: [
    { id: 'l1', name: 'Light', kind: 'beam', t0: 0, t1: 1.13, y: -100, r0: 90, s0: 20, s1: 100, a0: 0.85, a1: 0.85, thick: 10, wave: 0.1, color: '#fff2c0', core: '#ffffff' },
    { id: 'l2', name: 'Floor glow', kind: 'halo', t0: 0, t1: 1.41, y: 0, squash: 0.3, s0: 10, s1: 34, a0: 0.75, a1: 0, fadeIn: 0.1, color: '#fff2c0', core: '#ffffff', add: true },
    { id: 'l3', name: 'Feathers', kind: 'feathers', t0: 0.14, t1: 1.41, y: -60, n: 6, s0: 3.6, s1: 3.2, a0: 1, a1: 0.9, spread0: 4, spread1: 22, rise: 2, fall: 44, sway: 9, color: '#fffaf2', core: '#d8cfe6', seed: 31 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.71, t1: 1.41, y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#fff2c0', core: '#ffffff' },
    { id: 'l5', name: 'Glow', kind: 'halo', t0: 0.63, t1: 1.41, y: -22, squash: 1.3, s0: 10, s1: 24, a0: 0.7, a1: 0, color: '#fff2c0', core: '#ffffff', add: true },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.63, t1: 1.41, y: -22, n: 9, s0: 2.8, s1: 1.6, spread0: 6, spread1: 28, rise: 14, seed: 37 },
  ],
};
