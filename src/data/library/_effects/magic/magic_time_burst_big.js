// Time burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 74) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_burst_big',
  name: 'Time burst (big)',
  dur: 1.06,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'time',
  size: 'big',
  loop: false,
  tags: ['magic', 'time', 'burst'],
  family: 'magic_burst',
  seed: 74,
  opts: { element: 'time', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.37, y: -22, s0: 6.78, s1: 37.26, a0: 0.85, a1: 0, color: '#f0d090', core: '#f0d090' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.3, y: -22, n: 6, s0: 6.78, s1: 27.1, a0: 1, a1: 0, r1: 18, color: '#f0d090', core: '#fffbe8' },
    { id: 'l3', name: 'Clockwork', kind: 'rune', t0: 0, t1: 0.9, x: 0, y: -22, s0: 8.47, s1: 33.88, a0: 0.9, a1: 0.9, fadeOut: 0.4, spin: 0.25, spin2: 0.25, figure: 'square', n: 12, color: '#f0d090', core: '#fffbe8' },
    { id: 'l4', name: 'Clock', kind: 'glyph', t0: 0.04, t1: 0.74, x: 0, y: -22, s0: 3.39, s1: 13.55, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'clock', turn: 2, color: '#f0d090', core: '#fffbe8' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.66, y: -22, s0: 6.78, s1: 50.82, a0: 1, a1: 0, thick: 11.01, color: '#f0d090', core: '#fffbe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.06, y: -22, n: 9, s0: 6.1, s1: 4.74, a0: 1, a1: 0.6, spread0: 3, spread1: 50.82, shape: ['clock', 'sparkle'], colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 46, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.06, y: -22, n: 8, s0: 5.08, s1: 3.05, a0: 1, a1: 0.3, spread0: 4, spread1: 44.04, rise: 6, color: '#a8d8e8', core: '#fffbe8', seed: 59 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.21, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.9, y: -22, s0: 10.16, s1: 64.37, a0: 0.7, a1: 0, thick: 6.78, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.66, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'hourglass', color: '#f0d090', core: '#fffbe8', alt: '#e8c0a0', turn: 1 },
  ],
};
