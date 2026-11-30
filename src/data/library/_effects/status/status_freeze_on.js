// Freeze, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_freeze_on',
  name: 'Freeze, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'freeze', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'freeze', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#9fdcf5', core: '#9fdcf5' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#9fdcf5', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'crystal', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#9fdcf5', core: '#ffffff', alt: '#d4f2ff', turn: 1 },
    { id: 'l4', name: 'Frost', kind: 'spikes', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, y: 0, n: 7, s0: 9, s1: 9, w: 16, color: '#d4f2ff', core: '#ffffff' },
    { id: 'l5', name: 'Flakes', kind: 'emit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, cycles: 2, once: true, shape: 'flake', color: '#9fdcf5', core: '#ffffff', seed: 8, y: -20, n: 4, w: 30, h: 34, s0: 3, s1: 2.6, rise: -10, sway: 3, spin: 0.3, colors: ['#9fdcf5', '#d4f2ff'] },
    { id: 'l6', name: 'Crystals', kind: 'icons', t0: 0, t1: 0.9, y: -22, n: 6, s0: 4, s1: 3.4, a0: 1, a1: 0.5, spread0: 4, spread1: 22, aimed: 90, shape: 'crystal', colors: ['#9fdcf5', '#d4f2ff'], core: '#ffffff', seed: 26 },
    { id: 'l7', name: 'Shards', kind: 'shards', t0: 0, t1: 0.45, y: -22, n: 9, s0: 6, s1: 26, a0: 1, a1: 0, thick: 3.5, color: '#d4f2ff', seed: 66 },
  ],
};
