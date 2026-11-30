// Fire burst (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 61) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_burst_big',
  name: 'Fire burst (big)',
  dur: 0.98,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'fire',
  size: 'big',
  loop: false,
  tags: ['magic', 'fire', 'burst'],
  family: 'magic_burst',
  seed: 61,
  opts: { element: 'fire', size: 'big' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.34, y: -22, s0: 6.42, s1: 35.32, a0: 0.85, a1: 0, color: '#ff9e6b', core: '#ff9e6b' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.27, y: -22, n: 6, s0: 6.42, s1: 25.69, a0: 1, a1: 0, r1: 18, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l3', name: 'Flare', kind: 'star', t0: 0, t1: 0.31, x: 0, y: -22, n: 8, s0: 9.63, s1: 41.75, a0: 1, a1: 0, r1: 20, color: '#ffd36b', core: '#fff2c4' },
    { id: 'l4', name: 'Flames', kind: 'icons', t0: 0.04, t1: 0.98, x: 0, y: -22, n: 8, s0: 6.42, s1: 4.82, spread0: 4, spread1: 35.32, rise: 28.9, shape: 'flame', colors: ['#ff9e6b', '#ff8fa0'], core: '#fff2c4', seed: 90, stagger: 0.2, tilt: 10 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.61, y: -22, s0: 6.42, s1: 48.17, a0: 1, a1: 0, thick: 10.44, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.05, t1: 0.98, y: -22, n: 9, s0: 5.78, s1: 4.5, a0: 1, a1: 0.6, spread0: 3, spread1: 48.17, rise: 25.69, shape: ['flame', 'ember'], colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 20, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.98, y: -22, n: 8, s0: 4.82, s1: 2.89, a0: 1, a1: 0.3, spread0: 4, spread1: 41.75, rise: 6, color: '#ffd36b', core: '#fff2c4', seed: 92 },
    { id: 'l8', name: 'Flash', kind: 'flash', t0: 0, t1: 0.2, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fff2c4' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.83, y: -22, s0: 9.63, s1: 61.02, a0: 0.7, a1: 0, thick: 6.42, color: '#ffd36b', core: '#fff2c4' },
    { id: 'l10', name: 'Mark', kind: 'glyph', t0: 0.02, t1: 0.61, y: -22, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: 'flame', color: '#ff9e6b', core: '#fff2c4', alt: '#ff8fa0', turn: 1 },
  ],
};
