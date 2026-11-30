// Time rise: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_rise, seed 114) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_rise',
  name: 'Time rise',
  dur: 1.15,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'time',
  loop: false,
  tags: ['magic', 'time', 'rise'],
  family: 'magic_rise',
  seed: 114,
  opts: { element: 'time' },
  layers: [
    { id: 'l1', name: 'Base glow', kind: 'halo', t0: 0, t1: 1.15, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: '#f0d090', core: '#fffbe8', add: true },
    { id: 'l2', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.99, y: 0, r0: -90, s0: 10, s1: 77.93, a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: '#f0d090', core: '#fffbe8' },
    { id: 'l3', name: 'Spiral', kind: 'orbit', t0: 0.06, t1: 1.03, y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: 'sparkle', colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0, t1: 0.69, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#f0d090', core: '#fffbe8' },
    { id: 'l5', name: 'Clockwork', kind: 'rune', t0: 0.06, t1: 1.15, y: 0, squash: 0.3, s0: 22, s1: 22, a0: 0.8, a1: 0, spin: -0.25, spin2: 0.25, figure: 'square', n: 12, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0, t1: 1.15, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: 'sparkle', colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 20 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.17, t1: 1.15, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: '#a8d8e8', core: '#fffbe8', seed: 55 },
  ],
};
