// Dream aura: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_aura, seed 153) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_dream_aura',
  name: 'Dream aura',
  dur: 1.6,
  theme: 'shared',
  group: 'magic',
  cat: 'buff',
  element: 'dream',
  loop: true,
  tags: ['magic', 'dream', 'aura'],
  family: 'magic_aura',
  seed: 153,
  opts: { element: 'dream' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.65, a1: 0.65, y: -20, squash: 1.3, s0: 22, s1: 22, rim: 'soft', pulse: 0.08, cycles: 2, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 1.6, ease: 'linear', a0: 0.8, a1: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: '#e0b8ff', core: '#fff8ff' },
    { id: 'l3', name: 'Bubbles', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', y: -12, w: 26, h: 26, a0: 1, a1: 1, cycles: 2, shape: 'bubble', core: '#fff8ff', seed: 80, n: 6, s0: 2.4, s1: 3.6, rise: 26, sway: 3, fout: 0.25, colors: ['#e0b8ff', '#b8d8ff'] },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -8, n: 7, w: 30, h: 24, s0: 2.8, s1: 2, rise: 30, sway: 3, cycles: 2, shape: 'bubble', colors: ['#e0b8ff', '#b8d8ff'], core: '#fff8ff', alt: '#ffc8e0', seed: 33 },
    { id: 'l5', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -14, n: 3, s0: 2.6, s1: 2.6, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: 'moon', color: '#e0b8ff', core: '#fff8ff', alt: '#ffc8e0' },
    { id: 'l6', name: 'Sparkles', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -14, n: 4, w: 34, h: 30, s0: 2.4, s1: 1.4, rise: 16, cycles: 2, shape: 'sparkle', color: '#b8d8ff', core: '#fff8ff', seed: 27 },
  ],
};
