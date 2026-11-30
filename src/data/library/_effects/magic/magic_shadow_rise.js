// Shadow rise: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_rise, seed 109) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_shadow_rise',
  name: 'Shadow rise',
  dur: 1.04,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'shadow',
  loop: false,
  tags: ['magic', 'shadow', 'rise'],
  family: 'magic_rise',
  seed: 109,
  opts: { element: 'shadow' },
  layers: [
    { id: 'l1', name: 'Base glow', kind: 'halo', t0: 0, t1: 1.04, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: '#a68ae0', core: '#f0e6ff', add: true },
    { id: 'l2', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.89, y: 0, r0: -90, s0: 10, s1: 74.43, a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l3', name: 'Spiral', kind: 'orbit', t0: 0.05, t1: 0.94, y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: 'wisp', colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0, t1: 0.62, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#a68ae0', core: '#f0e6ff' },
    { id: 'l5', name: 'Wisps', kind: 'emit', t0: 0.05, t1: 1.04, y: -2, w: 26, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: 'wisp', core: '#f0e6ff', seed: 35, ease: 'linear', n: 5, s0: 4.6, s1: 3.4, rise: 26, sway: 3, colors: ['#a68ae0', '#c8a8ff'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0, t1: 1.04, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: 'wisp', colors: ['#a68ae0', '#c8a8ff'], core: '#f0e6ff', alt: '#8fa0f0', seed: 36 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.16, t1: 1.04, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: '#c8a8ff', core: '#f0e6ff', seed: 95 },
  ],
};
