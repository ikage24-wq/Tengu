// Thunder ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 86) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_thunder_ring',
  name: 'Thunder ring',
  dur: 0.96,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'thunder',
  loop: false,
  tags: ['magic', 'thunder', 'ring'],
  family: 'magic_ring',
  seed: 86,
  opts: { element: 'thunder' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.67, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#ffe066', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.88, y: 0, squash: 0.32, s0: 6, s1: 26.77, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'star', n: 12, slots: 4, shape: 'zap', color: '#ffe066', core: '#ffffff', alt: '#fff3a8' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.67, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#ffe066', core: '#ffffff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.83, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l5', name: 'Sparks', kind: 'bolt', t0: 0.05, t1: 0.96, y: -2, n: 3, s0: 12, s1: 22, a0: 0.9, a1: 0, thick: 1.8, segs: 4, fork: 0, flick: 4, cone: 60, r0: -90, color: '#ffe066', core: '#ffffff', seed: 69 },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.1, t1: 0.96, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'zap', colors: ['#ffe066', '#c9b2ff'], core: '#ffffff', alt: '#fff3a8', seed: 65 },
  ],
};
