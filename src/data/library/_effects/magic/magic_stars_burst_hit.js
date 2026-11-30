// Stars burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 70) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_burst_hit',
  name: 'Stars burst (hit)',
  dur: 0.63,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'stars',
  size: 'hit',
  loop: false,
  tags: ['magic', 'stars', 'burst'],
  family: 'magic_burst',
  seed: 70,
  opts: { element: 'stars', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.22, y: -22, s0: 3.77, s1: 20.74, a0: 0.85, a1: 0, color: '#b8b8f4', core: '#b8b8f4' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.18, y: -22, n: 6, s0: 3.77, s1: 15.09, a0: 1, a1: 0, r1: 18, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l3', name: 'Star burst', kind: 'icons', t0: 0, t1: 0.63, x: 0, y: -22, n: 6, s0: 3.77, s1: 2.83, spread0: 3, spread1: 26.4, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e8', '#b8b8f4'], core: '#ffffff', seed: 43, stagger: 0.12 },
    { id: 'l4', name: 'Shine', kind: 'star', t0: 0, t1: 0.19, x: 0, y: -22, n: 5, s0: 5.66, s1: 20.74, a0: 1, a1: 0, r1: 30, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.39, y: -22, s0: 3.77, s1: 28.29, a0: 1, a1: 0, thick: 6.13, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.63, y: -22, n: 6, s0: 3.39, s1: 2.64, a0: 1, a1: 0.6, spread0: 3, spread1: 28.29, shape: ['star', 'twinkle'], colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 21, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.63, y: -22, n: 5, s0: 2.83, s1: 1.7, a0: 1, a1: 0.3, spread0: 4, spread1: 24.51, rise: 6, color: '#ffe9a8', core: '#ffffff', seed: 83 },
  ],
};
