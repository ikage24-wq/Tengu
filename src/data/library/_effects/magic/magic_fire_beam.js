// Fire beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 161) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_beam',
  name: 'Fire beam',
  dur: 1.03,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'fire',
  loop: false,
  tags: ['magic', 'fire', 'beam'],
  family: 'magic_beam',
  seed: 161,
  opts: { element: 'fire' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.23, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#ff9e6b', core: '#fff2c4', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.21, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#ffd36b', core: '#fff2c4', seed: 94 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.16, t1: 1.03, x: 10, y: -24, r0: 0, s0: 8, s1: 178, a0: 1, a1: 1, thick: 6.04, wave: 0.14, speed: 5, pulse: 8, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l4', name: 'Muzzle', kind: 'halo', t0: 0.16, t1: 1.03, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#ff9e6b', core: '#fff2c4', add: true },
    { id: 'l5', name: 'Recoil ring', kind: 'ring', t0: 0.16, t1: 0.52, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#ffd36b', core: '#fff2c4' },
    { id: 'l6', name: 'Along', kind: 'trail', t0: 0.16, t1: 1.03, x: 10, y: -24, dx: 178, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, rise: 8, shape: ['flame', 'ember'], colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 76, spin: 0.5 },
    { id: 'l7', name: 'Tip', kind: 'glow', t0: 0.16, t1: 1.03, x: 18, y: -24, dx: 170, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#ff9e6b', core: '#fff2c4', add: true },
    { id: 'l8', name: 'Tip sparkles', kind: 'sparkles', t0: 0.31, t1: 1.03, x: 18, y: -24, dx: 170, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#ffd36b', core: '#fff2c4', seed: 98 },
  ],
};
