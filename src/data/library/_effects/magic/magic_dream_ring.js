// Dream ring: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_ring, seed 93) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_ring',
  name: 'Dream ring',
  dur: 0.94,
  theme: 'shared',
  group: 'magic',
  cat: 'magic',
  element: 'dream',
  loop: false,
  tags: ['magic', 'dream', 'ring'],
  family: 'magic_ring',
  seed: 93,
  opts: { element: 'dream' },
  layers: [
    { id: 'l1', name: 'Floor glow', kind: 'halo', t0: 0, t1: 0.66, y: 0, squash: 0.32, s0: 10, s1: 36, a0: 0.75, a1: 0, color: '#e0b8ff', core: '#fff8ff', add: true },
    { id: 'l2', name: 'Circle', kind: 'rune', t0: 0.02, t1: 0.86, y: 0, squash: 0.32, s0: 6, s1: 26.4, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'moon', color: '#e0b8ff', core: '#fff8ff', alt: '#ffc8e0' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0, t1: 0.66, y: 0, squash: 0.32, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.17, t1: 0.81, y: 0, squash: 0.32, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: '#b8d8ff', core: '#fff8ff' },
    { id: 'l5', name: 'Bubbles', kind: 'emit', t0: 0.05, t1: 0.94, y: -2, w: 54, h: 8, a0: 1, a1: 1, cycles: 1, once: true, stop: 0.5, shape: 'bubble', core: '#fff8ff', seed: 52, ease: 'linear', n: 6, s0: 2.4, s1: 3.6, rise: 26, sway: 3, fout: 0.25, colors: ['#e0b8ff', '#b8d8ff'] },
    { id: 'l6', name: 'Rising', kind: 'icons', t0: 0.09, t1: 0.94, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: 0.32, rise: 26, stagger: 0.4, shape: 'bubble', colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 86 },
  ],
};
