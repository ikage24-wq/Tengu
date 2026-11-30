// Music ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 92) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_ring',
  name: 'Music ring',
  dur: 1.01,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'music',
  loop: false,
  tags: ['magic', 'music', 'ring'],
  family: 'magic_ring',
  seed: 92,
  opts: { element: 'music' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.71, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#c0a8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.93, y: 0, squash: 0.32, s0: 6, s1: 29.26, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'notes', color: '#c0a8ff', core: '#ffffff', alt: '#a8e0ff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.71, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.18, t1: 0.87, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#ffb8d8', core: '#ffffff' },
    { id: 'l5', name: 'Notes', kind: 'emit', t0: 0.05, t1: 1.01, y: -2, w: 54, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: ['note', 'notes'], core: '#ffffff', seed: 60, ease: 'linear', n: 5, s0: 3.2, s1: 3.6, rise: 26, sway: 6, tilt: 20, colors: ['#c0a8ff', '#ffb8d8', '#a8e0ff'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.1, t1: 1.01, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'note', colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 51 },
  ],
};
