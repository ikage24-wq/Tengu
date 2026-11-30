// Thunder burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 66) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_thunder_burst_hit',
  name: 'Thunder burst (hit)',
  dur: 0.67,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'thunder',
  size: 'hit',
  loop: false,
  tags: ['magic', 'thunder', 'burst'],
  family: 'magic_burst',
  seed: 66,
  opts: { element: 'thunder', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 3.77, s1: 20.76, a0: 0.85, a1: 0, color: '#ffe066', core: '#ffe066' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.19, y: -22, n: 6, s0: 3.77, s1: 15.1, a0: 1, a1: 0, r1: 18, color: '#ffe066', core: '#ffffff' },
    { id: 'l3', name: 'Bolts', kind: 'bolt', t0: 0, t1: 0.37, x: 0, y: -22, n: 4, s0: 7.55, s1: 24.53, a0: 1, a1: 0, thick: 2.14, segs: 4, fork: 0, flick: 4, r0: 1, color: '#ffe066', core: '#ffffff', seed: 86 },
    { id: 'l4', name: 'Flash star', kind: 'star', t0: 0, t1: 0.17, x: 0, y: -22, n: 4, s0: 5.66, s1: 20.76, a0: 1, a1: 0, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.42, y: -22, s0: 3.77, s1: 28.31, a0: 1, a1: 0, thick: 6.13, color: '#ffe066', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.67, y: -22, n: 6, s0: 3.4, s1: 2.64, a0: 1, a1: 0.6, spread0: 3, spread1: 28.31, shape: ['zap', 'sparkle'], colors: ['#ffe066', '#c9b2ff'], core: '#ffffff', alt: '#fff3a8', seed: 3, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.67, y: -22, n: 5, s0: 2.83, s1: 1.7, a0: 1, a1: 0.3, spread0: 4, spread1: 24.53, rise: 6, color: '#c9b2ff', core: '#ffffff', seed: 44 },
  ],
};
