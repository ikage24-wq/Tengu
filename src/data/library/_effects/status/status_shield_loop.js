// Shield: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// shield, seed 15) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_shield_loop',
  name: 'Shield',
  dur: 2,
  theme: 'shared',
  group: 'status',
  cat: 'shield',
  loop: true,
  tags: ['status', 'shield', 'loop'],
  family: 'shield',
  seed: 15,
  opts: { mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Bubble', kind: 'dome', t0: 0, t1: 2, ease: 'linear', a0: 0.9, a1: 0.9, y: -20, s0: 24, s1: 24, squash: 1.15, wobble: 0.03, wobK: 2, color: '#9fd0f5', core: '#ffffff' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 2, ease: 'linear', a0: 0.75, a1: 0.75, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.05, cycles: 2, color: '#9fd0f5', core: '#ffffff' },
    { id: 'l3', name: 'Glints', kind: 'orbit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -20, n: 3, s0: 2.4, s1: 2.4, spread1: 22, squash: 0.35, spin: 1, shape: 'twinkle', color: '#ffe9a8', core: '#ffffff' },
  ],
};
