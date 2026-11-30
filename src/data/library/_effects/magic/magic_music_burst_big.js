// Music burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 72) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_burst_big',
  name: 'Music burst (big)',
  dur: 1.1,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'music',
  size: 'big',
  loop: false,
  tags: ['magic', 'music', 'burst'],
  family: 'magic_burst',
  seed: 72,
  opts: { element: 'music', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.39, y: -22, s0: 6.39, s1: 35.16, a0: 0.85, a1: 0, color: '#c0a8ff', core: '#c0a8ff' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.31, y: -22, n: 6, s0: 6.39, s1: 25.57, a0: 1, a1: 0, r1: 18, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l3', name: 'Notes', kind: 'icons', t0: 0, t1: 1.1, x: 0, y: -22, n: 9, s0: 6.39, s1: 5.75, spread0: 4, spread1: 41.56, rise: 19.18, sway: 4, tilt: 18, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8', '#a8e0ff'], core: '#ffffff', seed: 15 },
    { id: 'l4', name: 'Sound ring', kind: 'ring', t0: 0.13, t1: 0.83, x: 0, y: -22, s0: 9.59, s1: 41.56, a0: 0.7, a1: 0, thick: 4.8, color: '#ffb8d8', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.68, y: -22, s0: 6.39, s1: 47.95, a0: 1, a1: 0, thick: 10.39, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.06, t1: 1.1, y: -22, n: 9, s0: 5.75, s1: 4.48, a0: 1, a1: 0.6, spread0: 3, spread1: 47.95, rise: 25.57, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 6, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.11, t1: 1.1, y: -22, n: 8, s0: 4.8, s1: 2.88, a0: 1, a1: 0.3, spread0: 4, spread1: 41.56, rise: 6, color: '#ffb8d8', core: '#ffffff', seed: 73 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.22, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.94, y: -22, s0: 9.59, s1: 60.74, a0: 0.7, a1: 0, thick: 6.39, color: '#ffb8d8', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.68, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'notes', color: '#c0a8ff', core: '#ffffff', alt: '#a8e0ff', turn: 1 },
  ],
};
