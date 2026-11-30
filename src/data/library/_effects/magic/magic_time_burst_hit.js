// Time burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 74) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_burst_hit',
  name: 'Time burst (hit)',
  dur: 0.65,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'time',
  size: 'hit',
  loop: false,
  tags: ['magic', 'time', 'burst'],
  family: 'magic_burst',
  seed: 74,
  opts: { element: 'time', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 4.23, s1: 23.29, a0: 0.85, a1: 0, color: '#f0d090', core: '#f0d090' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 4.23, s1: 16.94, a0: 1, a1: 0, r1: 18, color: '#f0d090', core: '#fffbe8' },
    { id: 'l3', name: 'Clockwork', kind: 'rune', t0: 0, t1: 0.55, x: 0, y: -22, s0: 5.29, s1: 21.17, a0: 0.9, a1: 0.9, fadeOut: 0.4, spin: 0.25, spin2: 0.25, figure: 'square', n: 12, color: '#f0d090', core: '#fffbe8' },
    { id: 'l4', name: 'Clock', kind: 'glyph', t0: 0.03, t1: 0.45, x: 0, y: -22, s0: 2.12, s1: 8.47, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'clock', turn: 2, color: '#f0d090', core: '#fffbe8' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.4, y: -22, s0: 4.23, s1: 31.76, a0: 1, a1: 0, thick: 6.88, color: '#f0d090', core: '#fffbe8' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.65, y: -22, n: 6, s0: 3.81, s1: 2.96, a0: 1, a1: 0.6, spread0: 3, spread1: 31.76, shape: ['clock', 'sparkle'], colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 46, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.65, y: -22, n: 5, s0: 3.18, s1: 1.91, a0: 1, a1: 0.3, spread0: 4, spread1: 27.53, rise: 6, color: '#a8d8e8', core: '#fffbe8', seed: 59 },
  ],
};
