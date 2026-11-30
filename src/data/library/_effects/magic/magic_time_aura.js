// Time aura: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// magic_aura, seed 154) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'magic_time_aura',
  name: 'Time aura',
  dur: 1.8,
  theme: 'shared',
  group: 'magic',
  cat: 'buff',
  element: 'time',
  loop: true,
  tags: ['magic', 'time', 'aura'],
  family: 'magic_aura',
  seed: 154,
  opts: { element: 'time' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.8, ease: 'linear', a0: 0.65, a1: 0.65, y: -20, squash: 1.3, s0: 22, s1: 22, rim: 'soft', pulse: 0.08, cycles: 2, color: '#f0d090', core: '#fffbe8' },
    { id: 'l2', name: 'Feet ring', kind: 'halo', t0: 0, t1: 1.8, ease: 'linear', a0: 0.8, a1: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: '#f0d090', core: '#fffbe8' },
    { id: 'l3', name: 'Clockwork', kind: 'rune', t0: 0, t1: 1.8, ease: 'linear', y: 0, squash: 0.3, s0: 14, s1: 14, a0: 0.8, a1: 0.8, spin: -0.25, spin2: 0.25, figure: 'square', n: 12, color: '#a8d8e8', core: '#fffbe8' },
    { id: 'l4', name: 'Rising', kind: 'emit', t0: 0, t1: 1.8, ease: 'linear', a0: 1, a1: 1, y: -8, n: 7, w: 30, h: 24, s0: 2.8, s1: 2, rise: 30, sway: 3, cycles: 2, shape: 'sparkle', colors: ['#f0d090', '#a8d8e8'], core: '#fffbe8', alt: '#e8c0a0', seed: 68 },
    { id: 'l5', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.8, ease: 'linear', a0: 1, a1: 1, y: -14, n: 3, s0: 2.6, s1: 2.6, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: 'hourglass', color: '#f0d090', core: '#fffbe8', alt: '#e8c0a0' },
    { id: 'l6', name: 'Sparkles', kind: 'emit', t0: 0, t1: 1.8, ease: 'linear', a0: 1, a1: 1, y: -14, n: 4, w: 34, h: 30, s0: 2.4, s1: 1.4, rise: 16, cycles: 2, shape: 'sparkle', color: '#a8d8e8', core: '#fffbe8', seed: 8 },
  ],
};
