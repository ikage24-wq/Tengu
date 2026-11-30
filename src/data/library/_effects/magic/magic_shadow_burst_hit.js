// Shadow burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 69) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_burst_hit',
  name: 'Shadow burst (hit)',
  dur: 0.6,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'shadow',
  size: 'hit',
  loop: false,
  tags: ['magic', 'shadow', 'burst'],
  family: 'magic_burst',
  seed: 69,
  opts: { element: 'shadow', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.21, y: -22, s0: 3.82, s1: 21.02, a0: 0.85, a1: 0, color: '#a68ae0', core: '#a68ae0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.17, y: -22, n: 6, s0: 3.82, s1: 15.29, a0: 1, a1: 0, r1: 18, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Swirl', kind: 'swirl', t0: 0, t1: 0.48, x: 0, y: -22, n: 2, s0: 4.78, s1: 19.11, a0: 0.9, a1: 0, turns: 1.1, thick: 4.3, spin: -0.8, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l4', name: 'Moon', kind: 'glyph', t0: 0.03, t1: 0.42, x: 0, y: -22, s0: 1.91, s1: 8.6, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', color: '#c8a8ff', core: '#f0e6ff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.37, y: -22, s0: 3.82, s1: 28.66, a0: 1, a1: 0, thick: 6.21, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.6, y: -22, n: 6, s0: 3.44, s1: 2.68, a0: 1, a1: 0.6, spread0: 3, spread1: 28.66, rise: 15.29, shape: ['wisp', 'moon'], colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 91, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.6, y: -22, n: 5, s0: 2.87, s1: 1.72, a0: 1, a1: 0.3, spread0: 4, spread1: 24.84, rise: 6, color: '#c8a8ff', core: '#f0e6ff', seed: 73 },
  ],
};
