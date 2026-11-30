// Fist smash: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_fist, seed 14) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_fist_smash',
  name: 'Fist smash',
  dur: 0.76,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'fist', 'smash'],
  family: 'weapon_fist',
  seed: 14,
  opts: { style: 'smash' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.14, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' },
    { id: 'l2', name: 'Lines', kind: 'thrust', t0: 0, t1: 0.46, x: 0, y: -22, s0: 35.2, s1: 38.4, a0: 0.85, a1: 0.85, fadeOut: 0.3, n: 5, gap: 6, thick: 2, sweep: 1.6, len: 0.7, color: '#ffe08a', core: '#ffffff', seed: 16, ease: 'out' },
    { id: 'l3', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.05, t1: 0.57, x: 18, y: -22, s0: 3, s1: 16, color: '#ffb898', core: '#ffffff' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.06, t1: 0.53, x: 18, y: -22, s0: 3, s1: 28.8, a0: 0.9, a1: 0, thick: 5.6, color: '#ffe08a', core: '#ffffff' },
    { id: 'l5', name: 'Sparks', kind: 'needles', t0: 0.06, t1: 0.46, x: 18, y: -22, n: 6, s0: 12.8, s1: 4, a0: 1, a1: 0, spread0: 4, spread1: 32, thick: 2, color: '#ffe08a', core: '#ffffff', seed: 13 },
    { id: 'l6', name: 'Second ring', kind: 'ring', t0: 0.14, t1: 0.68, x: 18, y: -22, s0: 4, s1: 34, a0: 0.7, a1: 0, thick: 4, color: '#ffb898', core: '#ffffff' },
    { id: 'l7', name: 'Stars', kind: 'icons', t0: 0.08, t1: 0.76, x: 18, y: -22, n: 6, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 32, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e0', '#ffd8b8'], core: '#ffffff', seed: 84 },
    { id: 'l8', name: 'Sparkles', kind: 'sparkles', t0: 0.09, t1: 0.76, x: 18, y: -22, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 28.8, color: '#ffe08a', core: '#ffffff', seed: 23 },
  ],
};
