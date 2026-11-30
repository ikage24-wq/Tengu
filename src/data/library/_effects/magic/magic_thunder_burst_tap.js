// Thunder burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 66) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_thunder_burst_tap',
  name: 'Thunder burst (tap)',
  dur: 0.45,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'thunder',
  size: 'tap',
  loop: false,
  tags: ['magic', 'thunder', 'burst'],
  family: 'magic_burst',
  seed: 66,
  opts: { element: 'thunder', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.16, y: -22, s0: 2.34, s1: 12.87, a0: 0.85, a1: 0, color: '#ffe066', core: '#ffe066' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.13, y: -22, n: 6, s0: 2.34, s1: 9.36, a0: 1, a1: 0, r1: 18, color: '#ffe066', core: '#ffffff' },
    { id: 'l3', name: 'Bolts', kind: 'bolt', t0: 0, t1: 0.25, x: 0, y: -22, n: 4, s0: 4.68, s1: 15.21, a0: 1, a1: 0, thick: 1.68, segs: 4, fork: 0, flick: 4, r0: 1, color: '#ffe066', core: '#ffffff', seed: 86 },
    { id: 'l4', name: 'Flash star', kind: 'star', t0: 0, t1: 0.11, x: 0, y: -22, n: 4, s0: 3.51, s1: 12.87, a0: 1, a1: 0, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 2.34, s1: 17.55, a0: 1, a1: 0, thick: 3.8, color: '#ffe066', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.45, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.55, shape: ['zap', 'sparkle'], colors: ['#ffe066', '#c9b2ff'], core: '#ffffff', alt: '#fff3a8', seed: 3, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.45, y: -22, n: 3, s0: 2, s1: 1.05, a0: 1, a1: 0.3, spread0: 4, spread1: 15.21, rise: 6, color: '#c9b2ff', core: '#ffffff', seed: 44 },
  ],
};
