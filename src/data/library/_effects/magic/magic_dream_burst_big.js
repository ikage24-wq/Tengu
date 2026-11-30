// Dream burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 73) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_burst_big',
  name: 'Dream burst (big)',
  dur: 1.06,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'dream',
  size: 'big',
  loop: false,
  tags: ['magic', 'dream', 'burst'],
  family: 'magic_burst',
  seed: 73,
  opts: { element: 'dream', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.37, y: -22, s0: 6.06, s1: 33.31, a0: 0.85, a1: 0, color: '#e0b8ff', core: '#e0b8ff' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.3, y: -22, n: 6, s0: 6.06, s1: 24.22, a0: 1, a1: 0, r1: 18, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0, t1: 1.06, x: 0, y: -22, n: 9, s0: 5.15, s1: 6.36, spread0: 3, spread1: 36.34, rise: 24.22, sway: 4, shape: 'bubble', colors: ['#e0b8ff', '#b8d8ff', '#ffc8e0'], core: '#fff8ff', seed: 52 },
    { id: 'l4', name: 'Moon', kind: 'glyph', t0: 0, t1: 0.8, x: 0, y: -22, s0: 4.54, s1: 15.14, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', r0: -20, r1: 10, color: '#fff2c0', core: '#fff8ff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.66, y: -22, s0: 6.06, s1: 45.42, a0: 1, a1: 0, thick: 9.84, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.06, y: -22, n: 9, s0: 5.45, s1: 4.24, a0: 1, a1: 0.6, spread0: 3, spread1: 45.42, rise: 24.22, shape: ['bubble', 'moon', 'star'], colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 80, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.06, y: -22, n: 8, s0: 4.54, s1: 2.73, a0: 1, a1: 0.3, spread0: 4, spread1: 39.36, rise: 6, color: '#b8d8ff', core: '#fff8ff', seed: 29 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.21, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fff8ff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.9, y: -22, s0: 9.08, s1: 57.53, a0: 0.7, a1: 0, thick: 6.06, color: '#b8d8ff', core: '#fff8ff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.66, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'moon', color: '#e0b8ff', core: '#fff8ff', alt: '#ffc8e0', turn: 1 },
  ],
};
