// Music burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 72) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_burst_hit',
  name: 'Music burst (hit)',
  dur: 0.67,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'music',
  size: 'hit',
  loop: false,
  tags: ['magic', 'music', 'burst'],
  family: 'magic_burst',
  seed: 72,
  opts: { element: 'music', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.23, y: -22, s0: 4, s1: 21.98, a0: 0.85, a1: 0, color: '#c0a8ff', core: '#c0a8ff' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.19, y: -22, n: 6, s0: 4, s1: 15.98, a0: 1, a1: 0, r1: 18, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l3', name: 'Notes', kind: 'icons', t0: 0, t1: 0.67, x: 0, y: -22, n: 6, s0: 4, s1: 3.6, spread0: 4, spread1: 25.97, rise: 11.99, sway: 4, tilt: 18, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8', '#a8e0ff'], core: '#ffffff', seed: 15 },
    { id: 'l4', name: 'Sound ring', kind: 'ring', t0: 0.08, t1: 0.5, x: 0, y: -22, s0: 5.99, s1: 25.97, a0: 0.7, a1: 0, thick: 3, color: '#ffb8d8', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.42, y: -22, s0: 4, s1: 29.97, a0: 1, a1: 0, thick: 6.49, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.67, y: -22, n: 6, s0: 3.6, s1: 2.8, a0: 1, a1: 0.6, spread0: 3, spread1: 29.97, rise: 15.98, shape: ['note', 'notes'], colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 6, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.67, y: -22, n: 5, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 25.97, rise: 6, color: '#ffb8d8', core: '#ffffff', seed: 73 },
  ],
};
