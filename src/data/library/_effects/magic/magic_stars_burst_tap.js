// Stars burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 70) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_burst_tap',
  name: 'Stars burst (tap)',
  dur: 0.42,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'stars',
  size: 'tap',
  loop: false,
  tags: ['magic', 'stars', 'burst'],
  family: 'magic_burst',
  seed: 70,
  opts: { element: 'stars', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.15, y: -22, s0: 2.34, s1: 12.86, a0: 0.85, a1: 0, color: '#b8b8f4', core: '#b8b8f4' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.12, y: -22, n: 6, s0: 2.34, s1: 9.35, a0: 1, a1: 0, r1: 18, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l3', name: 'Star burst', kind: 'icons', t0: 0, t1: 0.42, x: 0, y: -22, n: 4, s0: 2.34, s1: 1.75, spread0: 3, spread1: 16.37, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e8', '#b8b8f4'], core: '#ffffff', seed: 43, stagger: 0.12 },
    { id: 'l4', name: 'Shine', kind: 'star', t0: 0, t1: 0.13, x: 0, y: -22, n: 5, s0: 3.51, s1: 12.86, a0: 1, a1: 0, r1: 30, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.26, y: -22, s0: 2.34, s1: 17.54, a0: 1, a1: 0, thick: 3.8, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.42, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 17.54, shape: ['star', 'twinkle'], colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 21, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.42, y: -22, n: 3, s0: 2, s1: 1.05, a0: 1, a1: 0.3, spread0: 4, spread1: 15.2, rise: 6, color: '#ffe9a8', core: '#ffffff', seed: 83 },
  ],
};
