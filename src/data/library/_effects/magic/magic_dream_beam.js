// Dream beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 173) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_beam',
  name: 'Dream beam',
  dur: 1.02,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'dream',
  loop: false,
  tags: ['magic', 'dream', 'beam'],
  family: 'magic_beam',
  seed: 173,
  opts: { element: 'dream' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.22, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.2, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#b8d8ff', core: '#fff8ff', seed: 60 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.16, t1: 1.02, x: 10, y: -24, r0: 0, s0: 8, s1: 174, a0: 1, a1: 1, thick: 7.34, wave: 0.14, speed: 5, pulse: 8, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l4', name: 'Muzzle', kind: 'halo', t0: 0.16, t1: 1.02, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l5', name: 'Recoil ring', kind: 'ring', t0: 0.16, t1: 0.51, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#b8d8ff', core: '#fff8ff' },
    { id: 'l6', name: 'Along', kind: 'trail', t0: 0.16, t1: 1.02, x: 10, y: -24, dx: 174, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, rise: 8, shape: ['bubble', 'moon', 'star'], colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 68, spin: 0.5 },
    { id: 'l7', name: 'Tip', kind: 'glow', t0: 0.16, t1: 1.02, x: 18, y: -24, dx: 166, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l8', name: 'Tip sparkles', kind: 'sparkles', t0: 0.31, t1: 1.02, x: 18, y: -24, dx: 166, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#b8d8ff', core: '#fff8ff', seed: 96 },
  ],
};
