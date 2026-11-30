// Defence up: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// buff, seed 16) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_defence_loop',
  name: 'Defence up',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'buff',
  loop: true,
  tags: ['status', 'buff', 'defence', 'loop'],
  family: 'buff',
  seed: 16,
  opts: { kind: 'defence', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Arrows', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, cycles: 2, shape: 'up', color: '#a8c8f8', core: '#ffffff', seed: 60, y: -10, n: 3, w: 28, h: 24, s0: 2.4, s1: 3, rise: 26, colors: ['#a8c8f8', '#ffe9a8'] },
    { id: 'l2', name: 'Shields', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -16, n: 3, s0: 3.4, s1: 3.4, spread1: 18, squash: 0.3, spin: 1, shape: 'shield', color: '#a8c8f8', core: '#ffffff', alt: '#ffd0e0' },
    { id: 'l3', name: 'Feet ring', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.8, a1: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: '#a8c8f8', core: '#ffffff' },
  ],
};
