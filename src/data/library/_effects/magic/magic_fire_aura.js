// Fire aura: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_aura, seed 141) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_aura',
  name: 'Fire aura',
  dur: 1.6,
  theme: 'shared',
  group: 'magic',
  cat: 'buff',
  element: 'fire',
  loop: true,
  tags: ['magic', 'fire', 'aura'],
  family: 'magic_aura',
  seed: 141,
  opts: { element: 'fire' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.65, a1: 0.65, y: -20, squash: 1.3, s0: 22, s1: 22, rim: 'soft', pulse: 0.08, cycles: 2, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.8, a1: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l3', name: 'Flames', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', y: -12, w: 26, h: 26, a0: 1, a1: 1, cycles: 3, shape: 'flame', core: '#fff2c4', seed: 9, n: 6, s0: 4.4, s1: 2.2, rise: 30, sway: 2, fin: 0.1, fout: 0.5, tilt: 8, colors: ['#ff9e6b', '#ff8fa0', '#ffd36b'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -8, n: 7, w: 30, h: 24, s0: 2.8, s1: 2, rise: 30, sway: 3, cycles: 2, shape: 'flame', colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 93 },
    { id: 'l5', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -14, n: 3, s0: 2.6, s1: 2.6, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: 'flame', color: '#ff9e6b', core: '#fff2c4', alt: '#ff8fa0' },
    { id: 'l6', name: 'Sparkles', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -14, n: 4, w: 34, h: 30, s0: 2.4, s1: 1.4, rise: 16, cycles: 2, shape: 'sparkle', color: '#ffd36b', core: '#fff2c4', seed: 96 },
  ],
};
