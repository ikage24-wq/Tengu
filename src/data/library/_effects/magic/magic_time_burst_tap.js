// Time burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 74) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_burst_tap',
  name: 'Time burst (tap)',
  dur: 0.44,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'time',
  size: 'tap',
  loop: false,
  tags: ['magic', 'time', 'burst'],
  family: 'magic_burst',
  seed: 74,
  opts: { element: 'time', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.15, y: -22, s0: 2.63, s1: 14.44, a0: 0.85, a1: 0, color: '#f0d090', core: '#f0d090' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.12, y: -22, n: 6, s0: 2.63, s1: 10.5, a0: 1, a1: 0, r1: 18, color: '#f0d090', core: '#fffbe8' },
    { id: 'l3', name: 'Clockwork', kind: 'rune', t0: 0, t1: 0.37, x: 0, y: -22, s0: 3.28, s1: 13.13, a0: 0.9, a1: 0.9, fadeOut: 0.4, spin: 0.25, spin2: 0.25, figure: 'square', n: 12, color: '#f0d090', core: '#fffbe8' },
    { id: 'l4', name: 'Clock', kind: 'glyph', t0: 0.02, t1: 0.31, x: 0, y: -22, s0: 1.31, s1: 5.25, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'clock', turn: 2, color: '#f0d090', core: '#fffbe8' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.27, y: -22, s0: 2.63, s1: 19.69, a0: 1, a1: 0, thick: 4.27, color: '#f0d090', core: '#fffbe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.44, y: -22, n: 4, s0: 2.36, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 19.69, shape: ['clock', 'sparkle'], colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 46, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.44, y: -22, n: 3, s0: 2, s1: 1.18, a0: 1, a1: 0.3, spread0: 4, spread1: 17.07, rise: 6, color: '#a8d8e8', core: '#fffbe8', seed: 59 },
  ],
};
