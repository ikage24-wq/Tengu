// Fire ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 81) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_fire_ring',
  name: 'Fire ring',
  dur: 0.91,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'fire',
  loop: false,
  tags: ['magic', 'fire', 'ring'],
  family: 'magic_ring',
  seed: 81,
  opts: { element: 'fire' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#ff9e6b', core: '#fff2c4', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.84, y: 0, squash: 0.32, s0: 6, s1: 26.94, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'star', n: 12, slots: 4, shape: 'flame', color: '#ff9e6b', core: '#fff2c4', alt: '#ff8fa0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.64, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#ff9e6b', core: '#fff2c4' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.16, t1: 0.78, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#ffd36b', core: '#fff2c4' },
    { id: 'l5', name: 'Flames', kind: 'emit', t0: 0.05, t1: 0.91, y: -2, w: 54, h: 8, a0: 1, a1: 1, cycles: 2, once: true, stop: 0.5, shape: 'flame', core: '#fff2c4', seed: 1, ease: 'linear', n: 6, s0: 4.4, s1: 2.2, rise: 20, sway: 2, fin: 0.1, fout: 0.5, tilt: 8, colors: ['#ff9e6b', '#ff8fa0', '#ffd36b'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.91, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'flame', colors: ['#ff9e6b', '#ffd36b'], core: '#fff2c4', alt: '#ff8fa0', seed: 97 },
  ],
};
