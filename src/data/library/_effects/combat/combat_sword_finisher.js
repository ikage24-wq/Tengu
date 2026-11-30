// Sword finisher: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_sword, seed 14) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_sword_finisher',
  name: 'Sword finisher',
  dur: 0.92,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'big',
  loop: false,
  tags: ['combat', 'sword', 'finisher'],
  family: 'weapon_sword',
  seed: 14,
  opts: { style: 'finisher' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.51, x: 6, y: -20, s0: 27, s1: 28.62, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -130, to: 72, n: 3, thick: 12.33, gap: 6.5, sweep: 1.9, len: 0.72, soft: 0.34, r0: 0, r1: 0, color: '#c8d6ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Glint', kind: 'star', t0: 0.09, t1: 0.29, x: 14.34, y: 5.68, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: '#d8c0ff', core: '#ffffff' },
    { id: 'l3', name: 'Cross swing', kind: 'slash', t0: 0.17, t1: 0.66, x: 6, y: -20, s0: 25, s1: 26.5, a0: 1, a1: 1, fadeOut: 0.3, squash: 0.9, from: 84, to: -98, n: 2, thick: 11.6, gap: 6.5, sweep: 1.9, len: 0.72, soft: 0.28, r0: 20, r1: 20, color: '#c8d6ff', core: '#ffffff', ease: 'out' },
    { id: 'l4', name: 'Flash', kind: 'flash', t0: 0.28, t1: 0.42, s0: 1, s1: 1, a0: 0.14, a1: 0, color: '#ffffff' },
    { id: 'l5', name: 'Impact', kind: 'star', t0: 0.24, t1: 0.58, x: 24, y: -22, n: 8, s0: 6, s1: 30, a0: 1, a1: 0, r1: 25, color: '#d8c0ff', core: '#ffffff' },
    { id: 'l6', name: 'Ring', kind: 'ring', t0: 0.26, t1: 0.7, x: 24, y: -22, s0: 5, s1: 36, a0: 0.9, a1: 0, thick: 5, color: '#c8d6ff', core: '#ffffff' },
    { id: 'l7', name: 'Shards', kind: 'shards', t0: 0.28, t1: 0.64, x: 24, y: -22, n: 10, s0: 8, s1: 34, a0: 1, a1: 0, thick: 4, color: '#d8c0ff', seed: 16 },
    { id: 'l8', name: 'Stars', kind: 'icons', t0: 0.28, t1: 0.92, x: 24, y: -22, n: 6, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 34, spin: 1, shape: 'star', colors: ['#ffe9a8', '#d8c0ff', '#ffd0e0'], core: '#ffffff', seed: 13 },
    { id: 'l9', name: 'Sparkles', kind: 'sparkles', t0: 0.32, t1: 0.92, x: 24, y: -22, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 6, spread1: 30, rise: 6, color: '#ffe9a8', core: '#ffffff', seed: 84 },
  ],
};
