// Stars ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 90) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_ring',
  name: 'Stars ring',
  dur: 0.9,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'stars',
  loop: false,
  tags: ['magic', 'stars', 'ring'],
  family: 'magic_ring',
  seed: 90,
  opts: { element: 'stars' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.63, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#b8b8f4', core: '#ffffff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.83, y: 0, squash: 0.32, s0: 6, s1: 26.94, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'star', n: 12, slots: 4, shape: 'star', color: '#b8b8f4', core: '#ffffff', alt: '#ffc8e8' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.63, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.77, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l5', name: 'Twinkles', kind: 'drift', t0: 0.05, t1: 0.9, y: -8, n: 5, s0: 2.6, s1: 2.6, a0: 1, a1: 0, w: 70, h: 22, cycles: 0, twinkle: 1, twK: 3, shape: 'twinkle', colors: ['#ffe9a8', '#b8b8f4'], core: '#ffffff', seed: 3 },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.9, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'star', colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 97 },
  ],
};
