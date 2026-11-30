// Dream burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 73) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_burst_tap',
  name: 'Dream burst (tap)',
  dur: 0.44,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'dream',
  size: 'tap',
  loop: false,
  tags: ['magic', 'dream', 'burst'],
  family: 'magic_burst',
  seed: 73,
  opts: { element: 'dream', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.15, y: -22, s0: 2.35, s1: 12.91, a0: 0.85, a1: 0, color: '#e0b8ff', core: '#e0b8ff' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.12, y: -22, n: 6, s0: 2.35, s1: 9.39, a0: 1, a1: 0, r1: 18, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0, t1: 0.44, x: 0, y: -22, n: 4, s0: 1.99, s1: 2.46, spread0: 3, spread1: 14.08, rise: 9.39, sway: 4, shape: 'bubble', colors: ['#e0b8ff', '#b8d8ff', '#ffc8e0'], core: '#fff8ff', seed: 52 },
    { id: 'l4', name: 'Moon', kind: 'glyph', t0: 0, t1: 0.33, x: 0, y: -22, s0: 1.76, s1: 5.87, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', r0: -20, r1: 10, color: '#fff2c0', core: '#fff8ff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.27, y: -22, s0: 2.35, s1: 17.6, a0: 1, a1: 0, thick: 3.81, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.44, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.6, rise: 9.39, shape: ['bubble', 'moon', 'star'], colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 80, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.44, y: -22, n: 3, s0: 2, s1: 1.06, a0: 1, a1: 0.3, spread0: 4, spread1: 15.25, rise: 6, color: '#b8d8ff', core: '#fff8ff', seed: 29 },
  ],
};
