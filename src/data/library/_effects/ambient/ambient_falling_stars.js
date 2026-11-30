// Falling stars: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// falling_stars, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_falling_stars',
  name: 'Falling stars',
  dur: 4,
  theme: 'shared',
  group: 'ambient',
  cat: 'ambient',
  loop: true,
  tags: ['ambient', 'sky', 'falling stars', 'night'],
  family: 'falling_stars',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Starry sky', kind: 'drift', t0: 0, t1: 4, ease: 'linear', a0: 1, a1: 1, w: 600, h: 300, n: 9, s0: 2.4, s1: 2.4, cycles: 0, xcycles: 0, twinkle: 0.8, twK: 2, shape: 'twinkle', color: '#fff8e0', core: '#ffffff', seed: 97 },
    { id: 'l2', name: 'Star 1', kind: 'comet', t0: 0.3, t1: 1.1, x: -200, y: -130, dx: 200, dy: 110, go: 1, ease: 'linear', s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, len: 46, glow: 1.6, shape: 'star', head: 1.2, spin: 1, color: '#fff2c0', core: '#ffffff', add: true },
    { id: 'l3', name: 'Dust 1', kind: 'trail', t0: 0.3, t1: 1.35, x: -200, y: -130, dx: 200, dy: 110, go: 0.76, ease: 'linear', n: 6, life: 0.4, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, fall: 4, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: 40 },
    { id: 'l4', name: 'Star 2', kind: 'comet', t0: 1.7, t1: 2.5, x: -40, y: -150, dx: 200, dy: 110, go: 1, ease: 'linear', s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, len: 46, glow: 1.6, shape: 'star', head: 1.2, spin: 1, color: '#fff2c0', core: '#ffffff', add: true },
    { id: 'l5', name: 'Dust 2', kind: 'trail', t0: 1.7, t1: 2.75, x: -40, y: -150, dx: 200, dy: 110, go: 0.76, ease: 'linear', n: 6, life: 0.4, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, fall: 4, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: 38 },
    { id: 'l6', name: 'Star 3', kind: 'comet', t0: 2.9, t1: 3.7, x: 90, y: -110, dx: 200, dy: 110, go: 1, ease: 'linear', s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, len: 46, glow: 1.6, shape: 'star', head: 1.2, spin: 1, color: '#fff2c0', core: '#ffffff', add: true },
    { id: 'l7', name: 'Dust 3', kind: 'trail', t0: 2.9, t1: 3.95, x: 90, y: -110, dx: 200, dy: 110, go: 0.76, ease: 'linear', n: 6, life: 0.4, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, fall: 4, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: 85 },
  ],
};
