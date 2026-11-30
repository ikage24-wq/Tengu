// Music rise: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_rise, seed 112) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_music_rise',
  name: 'Music rise',
  dur: 1.05,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'music',
  loop: false,
  tags: ['magic', 'music', 'rise'],
  family: 'magic_rise',
  seed: 112,
  opts: { element: 'music' },
  layers: [
    { id: 'l1', name: 'Base glow', kind: 'halo', t0: 0, t1: 1.05, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: '#c0a8ff', core: '#ffffff', add: true },
    { id: 'l2', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.9, y: 0, r0: -90, s0: 10, s1: 81.94, a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l3', name: 'Spiral', kind: 'orbit', t0: 0.05, t1: 0.95, y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: 'note', colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0, t1: 0.63, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#c0a8ff', core: '#ffffff' },
    { id: 'l5', name: 'Notes', kind: 'emit', t0: 0.05, t1: 1.05, y: -2, w: 26, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: ['note', 'notes'], core: '#ffffff', seed: 15, ease: 'linear', n: 5, s0: 3.2, s1: 3.6, rise: 26, sway: 6, tilt: 20, colors: ['#c0a8ff', '#ffb8d8', '#a8e0ff'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0, t1: 1.05, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: 'note', colors: ['#c0a8ff', '#ffb8d8'], core: '#ffffff', alt: '#a8e0ff', seed: 53 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.16, t1: 1.05, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: '#ffb8d8', core: '#ffffff', seed: 56 },
  ],
};
