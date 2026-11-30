// Wind rise: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_rise, seed 104) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_wind_rise',
  name: 'Wind rise',
  dur: 1.06,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'wind',
  loop: false,
  tags: ['magic', 'wind', 'rise'],
  family: 'magic_rise',
  seed: 104,
  opts: { element: 'wind' },
  layers: [
    { id: 'l1', name: 'Base glow', kind: 'halo', t0: 0, t1: 1.06, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: '#a8ecd2', core: '#ffffff', add: true },
    { id: 'l2', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.91, y: 0, r0: -90, s0: 10, s1: 81.65, a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l3', name: 'Spiral', kind: 'orbit', t0: 0.05, t1: 0.95, y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: 'leaf', colors: ['#a8ecd2', '#dcfff0'], core: '#ffffff', alt: '#c8f0ff' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0, t1: 0.64, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l5', name: 'Whirl', kind: 'swirl', t0: 0.05, t1: 1.06, y: -2, n: 3, s0: 24, s1: 30, a0: 0.55, a1: 0, squash: 0.3, turns: 0.7, thick: 3.4, spin: 0.8, color: '#a8ecd2', core: '#ffffff' },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0, t1: 1.06, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: 'leaf', colors: ['#a8ecd2', '#dcfff0'], core: '#ffffff', alt: '#c8f0ff', seed: 17 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.16, t1: 1.06, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: '#dcfff0', core: '#ffffff', seed: 85 },
  ],
};
