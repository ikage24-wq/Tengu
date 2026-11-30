// Thunder beam: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_beam, seed 166) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_thunder_beam',
  name: 'Thunder beam',
  dur: 1.02,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'thunder',
  loop: false,
  tags: ['magic', 'thunder', 'beam'],
  family: 'magic_beam',
  seed: 166,
  opts: { element: 'thunder' },
  layers: [
    { id: 'l1', name: 'Gather', kind: 'halo', t0: 0, t1: 0.22, x: 10, y: -24, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: '#ffe066', core: '#ffffff', add: true },
    { id: 'l2', name: 'Gathering', kind: 'icons', t0: 0, t1: 0.2, x: 10, y: -24, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: '#c9b2ff', core: '#ffffff', seed: 64 },
    { id: 'l3', name: 'Beam', kind: 'beam', t0: 0.16, t1: 1.02, x: 10, y: -24, r0: 0, s0: 8, s1: 165, a0: 1, a1: 1, thick: 7.09, wave: 0.14, speed: 5, pulse: 8, color: '#ffe066', core: '#ffffff' },
    { id: 'l4', name: 'Zigzag', kind: 'bolt', t0: 0.16, t1: 0.87, x: 10, y: -24, r0: 0, s0: 8, s1: 165, a0: 1, a1: 1, fadeOut: 0.3, w: 6, segs: 9, fork: 1, thick: 1.6, flick: 8, color: '#c9b2ff', core: '#ffffff', seed: 78 },
    { id: 'l5', name: 'Muzzle', kind: 'halo', t0: 0.16, t1: 1.02, x: 10, y: -24, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: '#ffe066', core: '#ffffff', add: true },
    { id: 'l6', name: 'Recoil ring', kind: 'ring', t0: 0.16, t1: 0.51, x: 10, y: -24, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l7', name: 'Along', kind: 'trail', t0: 0.16, t1: 1.02, x: 10, y: -24, dx: 165, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, shape: ['zap', 'sparkle'], colors: ['#ffe066', '#c9b2ff'], core: '#ffffff', alt: '#fff3a8', seed: 39, spin: 0.5 },
    { id: 'l8', name: 'Tip', kind: 'glow', t0: 0.16, t1: 1.02, x: 18, y: -24, dx: 157, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: '#ffe066', core: '#ffffff', add: true },
    { id: 'l9', name: 'Tip sparkles', kind: 'sparkles', t0: 0.31, t1: 1.02, x: 18, y: -24, dx: 157, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: '#c9b2ff', core: '#ffffff', seed: 41 },
  ],
};
