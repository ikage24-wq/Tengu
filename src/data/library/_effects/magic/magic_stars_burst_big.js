// Stars burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 70) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_burst_big',
  name: 'Stars burst (big)',
  dur: 1.03,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'stars',
  size: 'big',
  loop: false,
  tags: ['magic', 'stars', 'burst'],
  family: 'magic_burst',
  seed: 70,
  opts: { element: 'stars', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.36, y: -22, s0: 6.03, s1: 33.19, a0: 0.85, a1: 0, color: '#b8b8f4', core: '#b8b8f4' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.29, y: -22, n: 6, s0: 6.03, s1: 24.14, a0: 1, a1: 0, r1: 18, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l3', name: 'Star burst', kind: 'icons', t0: 0, t1: 1.03, x: 0, y: -22, n: 9, s0: 6.03, s1: 4.53, spread0: 3, spread1: 42.24, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e8', '#b8b8f4'], core: '#ffffff', seed: 43, stagger: 0.12 },
    { id: 'l4', name: 'Shine', kind: 'star', t0: 0, t1: 0.31, x: 0, y: -22, n: 5, s0: 9.05, s1: 33.19, a0: 1, a1: 0, r1: 30, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.64, y: -22, s0: 6.03, s1: 45.26, a0: 1, a1: 0, thick: 9.81, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 1.03, y: -22, n: 9, s0: 5.43, s1: 4.22, a0: 1, a1: 0.6, spread0: 3, spread1: 45.26, shape: ['star', 'twinkle'], colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 21, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 1.03, y: -22, n: 8, s0: 4.53, s1: 2.72, a0: 1, a1: 0.3, spread0: 4, spread1: 39.22, rise: 6, color: '#ffe9a8', core: '#ffffff', seed: 83 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.21, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#ffffff' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.88, y: -22, s0: 9.05, s1: 57.33, a0: 0.7, a1: 0, thick: 6.03, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.64, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'star', color: '#b8b8f4', core: '#ffffff', alt: '#ffc8e8', turn: 1 },
  ],
};
