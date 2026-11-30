// Dream burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 73) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_burst_hit',
  name: 'Dream burst (hit)',
  dur: 0.65,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'dream',
  size: 'hit',
  loop: false,
  tags: ['magic', 'dream', 'burst'],
  family: 'magic_burst',
  seed: 73,
  opts: { element: 'dream', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 3.79, s1: 20.82, a0: 0.85, a1: 0, color: '#e0b8ff', core: '#e0b8ff' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 3.79, s1: 15.14, a0: 1, a1: 0, r1: 18, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l3', name: 'Bubbles', kind: 'icons', t0: 0, t1: 0.65, x: 0, y: -22, n: 6, s0: 3.22, s1: 3.97, spread0: 3, spread1: 22.71, rise: 15.14, sway: 4, shape: 'bubble', colors: ['#e0b8ff', '#b8d8ff', '#ffc8e0'], core: '#fff8ff', seed: 52 },
    { id: 'l4', name: 'Moon', kind: 'glyph', t0: 0, t1: 0.49, x: 0, y: -22, s0: 2.84, s1: 9.46, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', r0: -20, r1: 10, color: '#fff2c0', core: '#fff8ff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.4, y: -22, s0: 3.79, s1: 28.39, a0: 1, a1: 0, thick: 6.15, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.65, y: -22, n: 6, s0: 3.41, s1: 2.65, a0: 1, a1: 0.6, spread0: 3, spread1: 28.39, rise: 15.14, shape: ['bubble', 'moon', 'star'], colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 80, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.65, y: -22, n: 5, s0: 2.84, s1: 1.7, a0: 1, a1: 0.3, spread0: 4, spread1: 24.6, rise: 6, color: '#b8d8ff', core: '#fff8ff', seed: 29 },
  ],
};
