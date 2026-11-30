// Shield breaks: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// shield, seed 15) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_shield_break',
  name: 'Shield breaks',
  dur: 0.84,
  theme: 'shared',
  group: 'status',
  cat: 'shield',
  loop: false,
  tags: ['status', 'shield', 'break'],
  family: 'shield',
  seed: 15,
  opts: { mode: 'break' },
  layers: [
    { id: 'l1', name: 'Bubble', kind: 'dome', t0: 0, t1: 0.38, y: -20, s0: 24, s1: 30, a0: 0.9, a1: 0, squash: 1.15, color: '#9fd0f5', core: '#ffffff' },
    { id: 'l2', name: 'Shards', kind: 'shards', t0: 0, t1: 0.5, y: -20, n: 11, s0: 14, s1: 38, a0: 1, a1: 0, thick: 4, color: '#9fd0f5', seed: 53 },
    { id: 'l3', name: 'Pieces', kind: 'icons', t0: 0, t1: 0.84, y: -20, n: 7, s0: 3.4, s1: 3, a0: 1, a1: 0.5, spread0: 16, spread1: 36, fall: 24, aimed: 90, spin: 0.5, shape: 'crystal', colors: ['#9fd0f5', '#d4f2ff'], core: '#ffffff', seed: 4 },
    { id: 'l4', name: 'Star', kind: 'star', t0: 0, t1: 0.25, y: -20, n: 6, s0: 6, s1: 22, a0: 1, a1: 0, color: '#ffffff', core: '#ffffff' },
  ],
};
