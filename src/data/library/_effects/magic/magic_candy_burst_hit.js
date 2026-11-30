// Candy burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 71) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_candy_burst_hit',
  name: 'Candy burst (hit)',
  dur: 0.63,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'candy',
  size: 'hit',
  loop: false,
  tags: ['magic', 'candy', 'burst'],
  family: 'magic_burst',
  seed: 71,
  opts: { element: 'candy', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.22, y: -22, s0: 4.13, s1: 22.71, a0: 0.85, a1: 0, color: '#ffa8d0', core: '#ffa8d0' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 4.13, s1: 16.51, a0: 1, a1: 0, r1: 18, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l3', name: 'Sweets', kind: 'icons', t0: 0, t1: 0.63, x: 0, y: -22, n: 6, s0: 4.13, s1: 3.51, cone: 160, aim: -90, spread0: 3, spread1: 24.77, rise: 14.45, fall: 37.15, spin: 1, shape: ['candy', 'heart', 'candy', 'star'], colors: ['#ffa8d0', '#ffe08a', '#a8e8f0', '#ffe08a'], core: '#fff4fa', alt: '#a8e8f0', seed: 32 },
    { id: 'l4', name: 'Confetti', kind: 'icons', t0: 0.03, t1: 0.63, x: 0, y: -22, n: 5, s0: 2.48, s1: 2.27, spread0: 4, spread1: 26.83, fall: 26.83, sway: 4, flip: 3, shape: 'confetti', colors: ['#a8e8f0', '#ffe08a', '#ffa8d0'], core: '#fff4fa', seed: 3 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.39, y: -22, s0: 4.13, s1: 30.96, a0: 1, a1: 0, thick: 6.71, color: '#ffa8d0', core: '#fff4fa' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.63, y: -22, n: 6, s0: 3.72, s1: 2.89, a0: 1, a1: 0.6, spread0: 3, spread1: 30.96, rise: 18.58, fall: 35.09, shape: ['candy', 'heart'], colors: ['#ffa8d0', '#a8e8f0'], core: '#fff4fa', alt: '#ffe08a', seed: 82, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.63, y: -22, n: 5, s0: 3.1, s1: 1.86, a0: 1, a1: 0.3, spread0: 4, spread1: 26.83, rise: 6, color: '#a8e8f0', core: '#fff4fa', seed: 3 },
  ],
};
