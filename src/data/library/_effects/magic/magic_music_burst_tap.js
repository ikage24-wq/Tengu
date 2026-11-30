// Music burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 72) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_burst_tap',
  name: 'Music burst (tap)',
  dur: 0.45,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'music',
  size: 'tap',
  loop: false,
  tags: ['magic', 'music', 'burst'],
  family: 'magic_burst',
  seed: 72,
  opts: { element: 'music', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.16, y: -22, s0: 2.48, s1: 13.63, a0: 0.85, a1: 0, color: '#c0a8ff', core: '#c0a8ff' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.13, y: -22, n: 6, s0: 2.48, s1: 9.91, a0: 1, a1: 0, r1: 18, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l3', name: 'Notes', kind: 'icons', t0: 0, t1: 0.45, x: 0, y: -22, n: 4, s0: 2.48, s1: 2.23, spread0: 4, spread1: 16.1, rise: 7.43, sway: 4, tilt: 18, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8', '#a8e0ff'], core: '#ffffff', seed: 15 },
    { id: 'l4', name: 'Sound ring', kind: 'ring', t0: 0.05, t1: 0.34, x: 0, y: -22, s0: 3.72, s1: 16.1, a0: 0.7, a1: 0, thick: 1.86, color: '#ffb8d8', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.28, y: -22, s0: 2.48, s1: 18.58, a0: 1, a1: 0, thick: 4.03, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.45, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 18.58, rise: 9.91, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 6, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.05, t1: 0.45, y: -22, n: 3, s0: 2, s1: 1.11, a0: 1, a1: 0.3, spread0: 4, spread1: 16.1, rise: 6, color: '#ffb8d8', core: '#ffffff', seed: 73 },
  ],
};
