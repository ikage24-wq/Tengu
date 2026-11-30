// Thunder burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 66) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_thunder_burst_big',
  name: 'Thunder burst (big)',
  dur: 1.1,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'thunder',
  size: 'big',
  loop: false,
  tags: ['magic', 'thunder', 'burst'],
  family: 'magic_burst',
  seed: 66,
  opts: { element: 'thunder', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.39, y: -22, s0: 6.04, s1: 33.21, a0: 0.85, a1: 0, color: '#ffe066', core: '#ffe066' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.31, y: -22, n: 6, s0: 6.04, s1: 24.15, a0: 1, a1: 0, r1: 18, color: '#ffe066', core: '#ffffff' },
    { id: 'l3', name: 'Bolts', kind: 'bolt', t0: 0, t1: 0.61, x: 0, y: -22, n: 4, s0: 12.08, s1: 39.25, a0: 1, a1: 0, thick: 2.7, segs: 4, fork: 0, flick: 4, r0: 1, color: '#ffe066', core: '#ffffff', seed: 86 },
    { id: 'l4', name: 'Flash star', kind: 'star', t0: 0, t1: 0.28, x: 0, y: -22, n: 4, s0: 9.06, s1: 33.21, a0: 1, a1: 0, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.68, y: -22, s0: 6.04, s1: 45.29, a0: 1, a1: 0, thick: 9.81, color: '#ffe066', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.06, t1: 1.1, y: -22, n: 9, s0: 5.43, s1: 4.23, a0: 1, a1: 0.6, spread0: 3, spread1: 45.29, shape: ['zap', 'sparkle'], colors: ['#ffe066', '#c9b2ff'], core: '#ffffff', alt: '#fff3a8', seed: 3, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.1, y: -22, n: 8, s0: 4.53, s1: 2.72, a0: 1, a1: 0.3, spread0: 4, spread1: 39.25, rise: 6, color: '#c9b2ff', core: '#ffffff', seed: 44 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.22, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.94, y: -22, s0: 9.06, s1: 57.37, a0: 0.7, a1: 0, thick: 6.04, color: '#c9b2ff', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.68, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'zap', color: '#ffe066', core: '#ffffff', alt: '#fff3a8', turn: 1 },
  ],
};
