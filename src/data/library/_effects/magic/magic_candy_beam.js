// Candy beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 171) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_beam',
  name: 'Candy beam',
  dur: 1.07,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'candy',
  loop: false,
  tags: ['magic', 'candy', 'beam'],
  family: 'magic_beam',
  seed: 171,
  opts: { element: 'candy' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.24, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.21, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#a8e8f0', core: '#fff4fa', seed: 99 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.17, t1: 1.07, x: 10, y: -24, r0: 0, s0: 8, s1: 161, a0: 1, a1: 1, thick: 6.42, wave: 0.14, speed: 5, pulse: 8, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l4', name: 'Muzzle', kind: 'halo', t0: 0.17, t1: 1.07, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l5', name: 'Recoil ring', kind: 'ring', t0: 0.17, t1: 0.54, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#a8e8f0', core: '#fff4fa' },
    { id: 'l6', name: 'Along', kind: 'trail', t0: 0.17, t1: 1.07, x: 10, y: -24, dx: 161, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, fall: 10, shape: ['candy', 'heart'], colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 61, spin: 0.5 },
    { id: 'l7', name: 'Tip', kind: 'glow', t0: 0.17, t1: 1.07, x: 18, y: -24, dx: 153, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#ffa8d0', core: '#fff4fa', add: true },
    { id: 'l8', name: 'Tip sparkles', kind: 'sparkles', t0: 0.32, t1: 1.07, x: 18, y: -24, dx: 153, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#a8e8f0', core: '#fff4fa', seed: 83 },
  ],
};
