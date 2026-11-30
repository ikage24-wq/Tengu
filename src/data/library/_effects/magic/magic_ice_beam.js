// Ice beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 162) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_ice_beam',
  name: 'Ice beam',
  dur: 1.05,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'ice',
  loop: false,
  tags: ['magic', 'ice', 'beam'],
  family: 'magic_beam',
  seed: 162,
  opts: { element: 'ice' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.23, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#9fdcf5', core: '#ffffff', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.21, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#d4f2ff', core: '#ffffff', seed: 31 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.17, t1: 1.05, x: 10, y: -24, r0: 0, s0: 8, s1: 166, a0: 1, a1: 1, thick: 6.04, wave: 0.14, speed: 5, pulse: 8, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l4', name: 'Muzzle', kind: 'halo', t0: 0.17, t1: 1.05, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#9fdcf5', core: '#ffffff', add: true },
    { id: 'l5', name: 'Recoil ring', kind: 'ring', t0: 0.17, t1: 0.53, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#d4f2ff', core: '#ffffff' },
    { id: 'l6', name: 'Along', kind: 'trail', t0: 0.17, t1: 1.05, x: 10, y: -24, dx: 166, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, fall: 14, shape: ['crystal', 'flake'], colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', alt: '#b8c8ff', seed: 98, spin: 0.5 },
    { id: 'l7', name: 'Tip', kind: 'glow', t0: 0.17, t1: 1.05, x: 18, y: -24, dx: 158, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#9fdcf5', core: '#ffffff', add: true },
    { id: 'l8', name: 'Tip sparkles', kind: 'sparkles', t0: 0.32, t1: 1.05, x: 18, y: -24, dx: 158, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#d4f2ff', core: '#ffffff', seed: 59 },
  ],
};
