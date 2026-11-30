// Shadow burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 69) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_burst_big',
  name: 'Shadow burst (big)',
  dur: 0.98,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'shadow',
  size: 'big',
  loop: false,
  tags: ['magic', 'shadow', 'burst'],
  family: 'magic_burst',
  seed: 69,
  opts: { element: 'shadow', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.34, y: -22, s0: 6.11, s1: 33.63, a0: 0.85, a1: 0, color: '#a68ae0', core: '#a68ae0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.27, y: -22, n: 6, s0: 6.11, s1: 24.46, a0: 1, a1: 0, r1: 18, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.78, x: 0, y: -22, n: 2, s0: 7.64, s1: 30.57, a0: 0.9, a1: 0, turns: 1.1, thick: 6.88, spin: -0.8, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l4', name: 'Moon', kind: 'glyph', t0: 0.05, t1: 0.69, x: 0, y: -22, s0: 3.06, s1: 13.76, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', color: '#c8a8ff', core: '#f0e6ff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.61, y: -22, s0: 6.11, s1: 45.86, a0: 1, a1: 0, thick: 9.94, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 0.98, y: -22, n: 9, s0: 5.5, s1: 4.28, a0: 1, a1: 0.6, spread0: 3, spread1: 45.86, rise: 24.46, shape: ['wisp', 'moon'], colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 91, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.98, y: -22, n: 8, s0: 4.59, s1: 2.75, a0: 1, a1: 0.3, spread0: 4, spread1: 39.74, rise: 6, color: '#c8a8ff', core: '#f0e6ff', seed: 73 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#f0e6ff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.83, y: -22, s0: 9.17, s1: 58.09, a0: 0.7, a1: 0, thick: 6.11, color: '#c8a8ff', core: '#f0e6ff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.61, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'moon', color: '#a68ae0', core: '#f0e6ff', alt: '#8fa0f0', turn: 1 },
  ],
};
