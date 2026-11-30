// Fire burst (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 61) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_burst_tap',
  name: 'Fire burst (tap)',
  dur: 0.4,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'fire',
  size: 'tap',
  loop: false,
  tags: ['magic', 'fire', 'burst'],
  family: 'magic_burst',
  seed: 61,
  opts: { element: 'fire', size: 'tap' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.14, y: -22, s0: 2.49, s1: 13.69, a0: 0.85, a1: 0, color: '#ff9e6b', core: '#ff9e6b' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.11, y: -22, n: 6, s0: 2.49, s1: 9.96, a0: 1, a1: 0, r1: 18, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l3', name: 'Flare', kind: 'star', t0: 0, t1: 0.13, x: 0, y: -22, n: 8, s0: 3.73, s1: 16.18, a0: 1, a1: 0, r1: 20, color: '#ffd36b', core: '#fff2c4' },
    { id: 'l4', name: 'Flames', kind: 'icons', t0: 0.02, t1: 0.4, x: 0, y: -22, n: 3, s0: 2.49, s1: 1.87, spread0: 4, spread1: 13.69, rise: 11.2, shape: 'flame', colors: ['#ff9e6b', '#ff8fa0'], core: '#fff2c4', seed: 90, stagger: 0.2, tilt: 10 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.25, y: -22, s0: 2.49, s1: 18.67, a0: 1, a1: 0, thick: 4.04, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.02, t1: 0.4, y: -22, n: 4, s0: 2.3, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 18.67, rise: 9.96, shape: ['flame', 'ember'], colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 20, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.4, y: -22, n: 3, s0: 2, s1: 1.12, a0: 1, a1: 0.3, spread0: 4, spread1: 16.18, rise: 6, color: '#ffd36b', core: '#fff2c4', seed: 92 },
  ],
};
