// Fire rise: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_rise, seed 101) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_rise',
  name: 'Fire rise',
  dur: 1.04,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'fire',
  loop: false,
  tags: ['magic', 'fire', 'rise'],
  family: 'magic_rise',
  seed: 101,
  opts: { element: 'fire' },
  layers: [
    { id: 'l1', name: 'Base glow', kind: 'halo', t0: 0, t1: 1.04, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: '#ff9e6b', core: '#fff2c4', add: true },
    { id: 'l2', name: 'Pillar', kind: 'beam', t0: 0, t1: 0.89, y: 0, r0: -90, s0: 10, s1: 78.88, a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l3', name: 'Spiral', kind: 'orbit', t0: 0.05, t1: 0.94, y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: 'flame', colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0, t1: 0.62, y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l5', name: 'Flames', kind: 'emit', t0: 0.05, t1: 1.04, y: -2, w: 26, h: 8, a0: 1, a1: 1, cycles: 2, once: true, stop: 0.5, shape: 'flame', core: '#fff2c4', seed: 53, ease: 'linear', n: 6, s0: 4.4, s1: 2.2, rise: 20, sway: 2, fin: 0.1, fout: 0.5, tilt: 8, colors: ['#ff9e6b', '#ff8fa0', '#ffd36b'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0, t1: 1.04, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: 'flame', colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 96 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.16, t1: 1.04, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: '#ffd36b', core: '#fff2c4', seed: 96 },
  ],
};
