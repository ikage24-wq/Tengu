// Time beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 174) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_beam',
  name: 'Time beam',
  dur: 1.03,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'time',
  loop: false,
  tags: ['magic', 'time', 'beam'],
  family: 'magic_beam',
  seed: 174,
  opts: { element: 'time' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.23, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#f0d090', core: '#fffbe8', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.21, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#a8d8e8', core: '#fffbe8', seed: 2 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.16, t1: 1.03, x: 10, y: -24, r0: 0, s0: 8, s1: 167, a0: 1, a1: 1, thick: 7.21, wave: 0.14, speed: 5, pulse: 8, color: '#f0d090', core: '#fffbe8' },
    { id: 'l4', name: 'Muzzle', kind: 'halo', t0: 0.16, t1: 1.03, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#f0d090', core: '#fffbe8', add: true },
    { id: 'l5', name: 'Recoil ring', kind: 'ring', t0: 0.16, t1: 0.52, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l6', name: 'Along', kind: 'trail', t0: 0.16, t1: 1.03, x: 10, y: -24, dx: 167, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, shape: ['clock', 'sparkle'], colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 4, spin: 0.5 },
    { id: 'l7', name: 'Tip', kind: 'glow', t0: 0.16, t1: 1.03, x: 18, y: -24, dx: 159, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#f0d090', core: '#fffbe8', add: true },
    { id: 'l8', name: 'Tip sparkles', kind: 'sparkles', t0: 0.31, t1: 1.03, x: 18, y: -24, dx: 159, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#a8d8e8', core: '#fffbe8', seed: 80 },
  ],
};
