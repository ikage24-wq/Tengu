// Candy burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 71) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_burst_tap',
  name: 'Candy burst (tap)',
  dur: 0.43,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'candy',
  size: 'tap',
  loop: false,
  tags: ['magic', 'candy', 'burst'],
  family: 'magic_burst',
  seed: 71,
  opts: { element: 'candy', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.15, y: -22, s0: 2.56, s1: 14.08, a0: 0.85, a1: 0, color: '#ffa8d0', core: '#ffa8d0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.12, y: -22, n: 6, s0: 2.56, s1: 10.24, a0: 1, a1: 0, r1: 18, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l3', name: 'Sweets', kind: 'icons', t0: 0, t1: 0.43, x: 0, y: -22, n: 4, s0: 2.56, s1: 2.18, cone: 160, aim: -90, spread0: 3, spread1: 15.36, rise: 8.96, fall: 23.04, spin: 1, shape: ['candy', 'heart', 'candy', 'star'], colors: ['#ffa8d0', '#ffe08a', '#a8e8f0', '#ffe08a'], core: '#fff4fa', alt: '#a8e8f0', seed: 32 },
    { id: 'l4', name: 'Confetti', kind: 'icons', t0: 0.02, t1: 0.43, x: 0, y: -22, n: 3, s0: 1.54, s1: 1.41, spread0: 4, spread1: 16.64, fall: 16.64, sway: 4, flip: 3, shape: 'confetti', colors: ['#a8e8f0', '#ffe08a', '#ffa8d0'], core: '#fff4fa', seed: 3 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.27, y: -22, s0: 2.56, s1: 19.2, a0: 1, a1: 0, thick: 4.16, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.43, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 19.2, rise: 11.52, fall: 21.76, shape: ['candy', 'heart'], colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 82, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.43, y: -22, n: 3, s0: 2, s1: 1.15, a0: 1, a1: 0.3, spread0: 4, spread1: 16.64, rise: 6, color: '#a8e8f0', core: '#fff4fa', seed: 3 },
  ],
};
