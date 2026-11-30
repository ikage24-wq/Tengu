// Shadow burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 69) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_burst_tap',
  name: 'Shadow burst (tap)',
  dur: 0.41,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'shadow',
  size: 'tap',
  loop: false,
  tags: ['magic', 'shadow', 'burst'],
  family: 'magic_burst',
  seed: 69,
  opts: { element: 'shadow', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.14, y: -22, s0: 2.37, s1: 13.03, a0: 0.85, a1: 0, color: '#a68ae0', core: '#a68ae0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.11, y: -22, n: 6, s0: 2.37, s1: 9.48, a0: 1, a1: 0, r1: 18, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.33, x: 0, y: -22, n: 2, s0: 2.96, s1: 11.85, a0: 0.9, a1: 0, turns: 1.1, thick: 2.67, spin: -0.8, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l4', name: 'Moon', kind: 'glyph', t0: 0.02, t1: 0.29, x: 0, y: -22, s0: 1.18, s1: 5.33, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', color: '#c8a8ff', core: '#f0e6ff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.25, y: -22, s0: 2.37, s1: 17.77, a0: 1, a1: 0, thick: 3.85, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.41, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.77, rise: 9.48, shape: ['wisp', 'moon'], colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 91, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.41, y: -22, n: 3, s0: 2, s1: 1.07, a0: 1, a1: 0.3, spread0: 4, spread1: 15.4, rise: 6, color: '#c8a8ff', core: '#f0e6ff', seed: 73 },
  ],
};
