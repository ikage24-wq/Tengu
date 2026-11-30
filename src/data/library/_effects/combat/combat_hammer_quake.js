// Hammer quake: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_hammer, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hammer_quake',
  name: 'Hammer quake',
  dur: 1.09,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'big',
  loop: false,
  tags: ['combat', 'hammer', 'quake'],
  family: 'weapon_hammer',
  seed: 13,
  opts: { style: 'quake' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.46, x: 6, y: -20, s0: 25.4, s1: 26.92, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -132, to: 78, n: 1, thick: 15.23, gap: 12.29, sweep: 2.4, len: 0.66, soft: 0.34, r0: 0, r1: 0, color: '#d4c4ff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Flash', kind: 'flash', t0: 0.08, t1: 0.22, s0: 1, s1: 1, a0: 0.14, a1: 0, color: '#fffbe8' },
    { id: 'l3', name: 'Ground ring', kind: 'ring', t0: 0.08, t1: 0.68, x: 30, y: 0, squash: 0.3, s0: 4, s1: 52, a0: 0.95, a1: 0, thick: 6, color: '#d4c4ff', core: '#ffffff' },
    { id: 'l4', name: 'Second ring', kind: 'ring', t0: 0.18, t1: 1.09, x: 30, y: 0, squash: 0.3, s0: 4, s1: 40, a0: 0.75, a1: 0, thick: 4, color: '#ffd66b', core: '#ffffff' },
    { id: 'l5', name: 'Spikes', kind: 'spikes', t0: 0.08, t1: 0.63, x: 30, y: 0, n: 7, s0: 2, s1: 18, w: 26, a0: 1, a1: 0, color: '#ecd4b4', core: '#fff6e8' },
    { id: 'l6', name: 'Pow', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'pow', t0: 0.06, t1: 0.44, x: 30, y: -9, s0: 3, s1: 15, color: '#ffd66b', core: '#ffffff' },
    { id: 'l7', name: 'Dust', kind: 'icons', shape: 'cloud', color: '#efe2d2', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.08, t1: 1.09, x: 30, y: -2, n: 7, s0: 3.4, s1: 5.4, cone: 160, aim: -90, spread0: 3, spread1: 34, rise: 6, seed: 59 },
    { id: 'l8', name: 'Pebbles', kind: 'icons', t0: 0.08, t1: 1.09, x: 30, y: -4, n: 5, s0: 3.8, s1: 3.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: 26, rise: 14, fall: 40, spin: 1, shape: 'rock', colors: ['#f2dcc0', '#ead0b0'], core: '#fff6e8', seed: 86 },
    { id: 'l9', name: 'Shards', kind: 'shards', t0: 0.08, t1: 0.48, x: 30, y: -10, n: 10, s0: 6, s1: 32, a0: 1, a1: 0, thick: 4, color: '#ffd66b', seed: 26 },
  ],
};
