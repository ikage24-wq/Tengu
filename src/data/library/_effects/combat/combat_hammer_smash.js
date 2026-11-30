// Hammer smash: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_hammer, seed 11) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hammer_smash',
  name: 'Hammer smash',
  dur: 0.74,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'hit',
  loop: false,
  tags: ['combat', 'hammer', 'smash'],
  family: 'weapon_hammer',
  seed: 11,
  opts: { style: 'smash' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.41, x: 6, y: -20, s0: 22.71, s1: 24.07, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -132, to: 78, n: 1, thick: 13.05, gap: 10.53, sweep: 2.4, len: 0.66, soft: 0.34, r0: 0, r1: 0, color: '#d4c4ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Ground ring', kind: 'ring', t0: 0.07, t1: 0.49, x: 28, y: 0, squash: 0.3, s0: 4, s1: 30, a0: 0.95, a1: 0, thick: 5, color: '#d4c4ff', core: '#ffffff' },
    { id: 'l3', name: 'Spikes', kind: 'spikes', t0: 0.07, t1: 0.47, x: 28, y: 0, n: 5, s0: 2, s1: 13, w: 16, a0: 1, a1: 0, color: '#ecd4b4', core: '#fff6e8' },
    { id: 'l4', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.05, t1: 0.43, x: 28, y: -9, s0: 3, s1: 11, color: '#ffd66b', core: '#ffffff' },
    { id: 'l5', name: 'Dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.07, t1: 0.74, x: 28, y: -2, n: 4, s0: 3.4, s1: 5.4, cone: 160, aim: -90, spread0: 3, spread1: 20, rise: 6, seed: 89 },
    { id: 'l6', name: 'Pebbles', kind: 'icons', t0: 0.07, t1: 0.74, x: 28, y: -4, n: 3, s0: 3.8, s1: 3.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: 20, rise: 14, fall: 40, spin: 1, shape: 'rock', colors: ['#f2dcc0', '#ead0b0'], core: '#fff6e8', seed: 39 },
  ],
};
