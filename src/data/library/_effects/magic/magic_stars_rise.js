// Stars rise: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_rise, seed 110) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_stars_rise',
  name: 'Stars rise',
  dur: 1.05,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'stars',
  loop: false,
  tags: ['magic', 'stars', 'rise'],
  family: 'magic_rise',
  seed: 110,
  opts: { element: 'stars' },
  layers: [
    { id: 'l1', name: 'Base glow', kind: 'halo', t0: 0, t1: 1.05, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: '#b8b8f4', core: '#ffffff', add: true },
    { id: 'l2', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.9, y: 0, r0: -90, s0: 10, s1: 80.32, a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l3', name: 'Spiral', kind: 'orbit', t0: 0.05, t1: 0.95, y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: 'star', colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0, t1: 0.63, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#b8b8f4', core: '#ffffff' },
    { id: 'l5', name: 'Twinkles', kind: 'drift', t0: 0.05, t1: 1.05, y: -8, n: 5, s0: 2.6, s1: 2.6, a0: 1, a1: 0, w: 70, h: 22, cycles: 0, twinkle: 1, twK: 3, shape: 'twinkle', colors: ['#ffe9a8', '#b8b8f4'], core: '#ffffff', seed: 82 },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0, t1: 1.05, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: 'star', colors: ['#b8b8f4', '#ffe9a8'], core: '#ffffff', alt: '#ffc8e8', seed: 19 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.16, t1: 1.05, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: '#ffe9a8', core: '#ffffff', seed: 24 },
  ],
};
