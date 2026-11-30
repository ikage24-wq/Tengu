// Candy burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 71) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_burst_big',
  name: 'Candy burst (big)',
  dur: 1.04,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'candy',
  size: 'big',
  loop: false,
  tags: ['magic', 'candy', 'burst'],
  family: 'magic_burst',
  seed: 71,
  opts: { element: 'candy', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.36, y: -22, s0: 6.61, s1: 36.33, a0: 0.85, a1: 0, color: '#ffa8d0', core: '#ffa8d0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.29, y: -22, n: 6, s0: 6.61, s1: 26.42, a0: 1, a1: 0, r1: 18, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l3', name: 'Sweets', kind: 'icons', t0: 0, t1: 1.04, x: 0, y: -22, n: 9, s0: 6.61, s1: 5.61, cone: 160, aim: -90, spread0: 3, spread1: 39.63, rise: 23.12, fall: 59.45, spin: 1, shape: ['candy', 'heart', 'candy', 'star'], colors: ['#ffa8d0', '#ffe08a', '#a8e8f0', '#ffe08a'], core: '#fff4fa', alt: '#a8e8f0', seed: 32 },
    { id: 'l4', name: 'Confetti', kind: 'icons', t0: 0.05, t1: 1.04, x: 0, y: -22, n: 8, s0: 3.96, s1: 3.63, spread0: 4, spread1: 42.93, fall: 42.93, sway: 4, flip: 3, shape: 'confetti', colors: ['#a8e8f0', '#ffe08a', '#ffa8d0'], core: '#fff4fa', seed: 3 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.64, y: -22, s0: 6.61, s1: 49.54, a0: 1, a1: 0, thick: 10.73, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.04, y: -22, n: 9, s0: 5.94, s1: 4.62, a0: 1, a1: 0.6, spread0: 3, spread1: 49.54, rise: 29.72, fall: 56.14, shape: ['candy', 'heart'], colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 82, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1.04, y: -22, n: 8, s0: 4.95, s1: 2.97, a0: 1, a1: 0.3, spread0: 4, spread1: 42.93, rise: 6, color: '#a8e8f0', core: '#fff4fa', seed: 3 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.21, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fff4fa' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.88, y: -22, s0: 9.91, s1: 62.75, a0: 0.7, a1: 0, thick: 6.61, color: '#a8e8f0', core: '#fff4fa' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.64, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'candy', color: '#ffa8d0', core: '#fff4fa', alt: '#ffe08a', turn: 1 },
  ],
};
