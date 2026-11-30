// Shadow beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 169) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_beam',
  name: 'Shadow beam',
  dur: 1.05,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'shadow',
  loop: false,
  tags: ['magic', 'shadow', 'beam'],
  family: 'magic_beam',
  seed: 169,
  opts: { element: 'shadow' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.23, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#a68ae0', core: '#f0e6ff', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.21, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#c8a8ff', core: '#f0e6ff', seed: 89 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.17, t1: 1.05, x: 10, y: -24, r0: 0, s0: 8, s1: 171, a0: 1, a1: 1, thick: 7.38, wave: 0.14, speed: 5, pulse: 8, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l4', name: 'Muzzle', kind: 'halo', t0: 0.17, t1: 1.05, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#a68ae0', core: '#f0e6ff', add: true },
    { id: 'l5', name: 'Recoil ring', kind: 'ring', t0: 0.17, t1: 0.53, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#c8a8ff', core: '#f0e6ff' },
    { id: 'l6', name: 'Along', kind: 'trail', t0: 0.17, t1: 1.05, x: 10, y: -24, dx: 171, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, rise: 8, shape: ['wisp', 'moon'], colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 87, spin: 0.5 },
    { id: 'l7', name: 'Tip', kind: 'glow', t0: 0.17, t1: 1.05, x: 18, y: -24, dx: 163, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#a68ae0', core: '#f0e6ff', add: true },
    { id: 'l8', name: 'Tip sparkles', kind: 'sparkles', t0: 0.32, t1: 1.05, x: 18, y: -24, dx: 163, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#c8a8ff', core: '#f0e6ff', seed: 69 },
  ],
};
