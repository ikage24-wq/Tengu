// Shadow aura: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_aura, seed 149) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_aura',
  name: 'Shadow aura',
  dur: 1.8,
  theme: 'shared',
  group: 'magic',
  cat: 'buff',
  element: 'shadow',
  loop: true,
  tags: ['magic', 'shadow', 'aura'],
  family: 'magic_aura',
  seed: 149,
  opts: { element: 'shadow' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.8, ease: 'linear', a0: 0.65, a1: 0.65, y: -20, squash: 1.3, s0: 22, s1: 22, rim: 'soft', pulse: 0.08, cycles: 2, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 1.8, ease: 'linear', a0: 0.8, a1: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Wisps', kind: 'emit', t0: 0, t1: 1.8, ease: 'linear', y: -12, w: 26, h: 26, a0: 1, a1: 1, cycles: 2, shape: 'wisp', core: '#f0e6ff', seed: 95, n: 5, s0: 4.6, s1: 3.4, rise: 26, sway: 3, colors: ['#a68ae0', '#c8a8ff'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 1.8, ease: 'linear', a0: 1, a1: 1, y: -8, n: 7, w: 30, h: 24, s0: 2.8, s1: 2, rise: 30, sway: 3, cycles: 2, shape: 'wisp', colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 33 },
    { id: 'l5', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.8, ease: 'linear', a0: 1, a1: 1, y: -14, n: 3, s0: 2.6, s1: 2.6, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: 'moon', color: '#a68ae0', core: '#f0e6ff', alt: '#8fa0f0' },
    { id: 'l6', name: 'Sparkles', kind: 'emit', t0: 0, t1: 1.8, ease: 'linear', a0: 1, a1: 1, y: -14, n: 4, w: 34, h: 30, s0: 2.4, s1: 1.4, rise: 16, cycles: 2, shape: 'sparkle', color: '#c8a8ff', core: '#f0e6ff', seed: 94 },
  ],
};
