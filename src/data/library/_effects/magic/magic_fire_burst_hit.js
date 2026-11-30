// Fire burst (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_burst, seed 61) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_burst_hit',
  name: 'Fire burst (hit)',
  dur: 0.6,
  theme: 'shared',
  group: 'magic',
  cat: 'impact',
  element: 'fire',
  size: 'hit',
  loop: false,
  tags: ['magic', 'fire', 'burst'],
  family: 'magic_burst',
  seed: 61,
  opts: { element: 'fire', size: 'hit' },
  layers: [
    { id: 'l1', name: 'Core', kind: 'glow', t0: 0, t1: 0.21, y: -22, s0: 4.01, s1: 22.08, a0: 0.85, a1: 0, color: '#ff9e6b', core: '#ff9e6b' },
    { id: 'l2', name: 'Pop', kind: 'star', t0: 0, t1: 0.17, y: -22, n: 6, s0: 4.01, s1: 16.06, a0: 1, a1: 0, r1: 18, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l3', name: 'Flare', kind: 'star', t0: 0, t1: 0.19, x: 0, y: -22, n: 8, s0: 6.02, s1: 26.09, a0: 1, a1: 0, r1: 20, color: '#ffd36b', core: '#fff2c4' },
    { id: 'l4', name: 'Flames', kind: 'icons', t0: 0.02, t1: 0.6, x: 0, y: -22, n: 5, s0: 4.01, s1: 3.01, spread0: 4, spread1: 22.08, rise: 18.06, shape: 'flame', colors: ['#ff9e6b', '#ff8fa0'], core: '#fff2c4', seed: 90, stagger: 0.2, tilt: 10 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.37, y: -22, s0: 4.01, s1: 30.11, a0: 1, a1: 0, thick: 6.52, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l6', name: 'Bits', kind: 'icons', t0: 0.03, t1: 0.6, y: -22, n: 6, s0: 3.61, s1: 2.81, a0: 1, a1: 0.6, spread0: 3, spread1: 30.11, rise: 16.06, shape: ['flame', 'ember'], colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 20, spin: 0.6 },
    { id: 'l7', name: 'Sparkles', kind: 'sparkles', t0: 0.06, t1: 0.6, y: -22, n: 5, s0: 3.01, s1: 1.81, a0: 1, a1: 0.3, spread0: 4, spread1: 26.09, rise: 6, color: '#ffd36b', core: '#fff2c4', seed: 92 },
  ],
};
