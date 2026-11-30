// Ice aura: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_aura, seed 142) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_ice_aura',
  name: 'Ice aura',
  dur: 1.6,
  theme: 'shared',
  group: 'magic',
  cat: 'buff',
  element: 'ice',
  loop: true,
  tags: ['magic', 'ice', 'aura'],
  family: 'magic_aura',
  seed: 142,
  opts: { element: 'ice' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.65, a1: 0.65, y: -20, squash: 1.3, s0: 22, s1: 22, rim: 'soft', pulse: 0.08, cycles: 2, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.8, a1: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l3', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', y: -10, n: 3, s0: 3, s1: 3, a0: 1, a1: 1, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: 'crystal', color: '#9fdcf5', core: '#ffffff' },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -8, n: 7, w: 30, h: 24, s0: 2.8, s1: 2, rise: 30, sway: 3, cycles: 2, shape: 'flake', colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', alt: '#b8c8ff', seed: 43 },
    { id: 'l5', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -14, n: 3, s0: 2.6, s1: 2.6, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: 'flake', color: '#9fdcf5', core: '#ffffff', alt: '#b8c8ff' },
    { id: 'l6', name: 'Sparkles', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -14, n: 4, w: 34, h: 30, s0: 2.4, s1: 1.4, rise: 16, cycles: 2, shape: 'sparkle', color: '#d4f2ff', core: '#ffffff', seed: 46 },
  ],
};
