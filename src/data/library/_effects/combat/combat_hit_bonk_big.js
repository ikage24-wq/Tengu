// Hit, bonk (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_bonk_big',
  name: 'Hit, bonk (big)',
  dur: 0.89,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'hit', 'bonk', 'big'],
  family: 'hit',
  seed: 7,
  opts: { size: 'big', style: 'bonk' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.16, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' },
    { id: 'l2', name: 'Star', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'star', t0: 0, t1: 0.67, y: -22, s0: 4.92, s1: 18.06, wobble: 12, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Little stars', kind: 'icons', t0: 0.04, t1: 0.89, y: -22, n: 8, s0: 4.92, s1: 4.27, a0: 1, a1: 0.5, cone: 160, aim: -90, spread0: 3, spread1: 32.83, rise: 16.41, fall: 36.11, spin: 1, shape: 'star', colors: ['#ffe08a', '#ffc0d8'], core: '#ffffff', seed: 96 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.55, y: -22, s0: 4.92, s1: 36.11, a0: 0.9, a1: 0, thick: 6.57, color: '#ffc0d8', core: '#ffffff' },
    { id: 'l5', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.89, y: -22, n: 6, s0: 4.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 32.83, color: '#ffc0d8', core: '#ffffff', seed: 58 },
    { id: 'l6', name: 'Second ring', kind: 'ring', t0: 0.13, t1: 0.76, y: -22, s0: 6.57, s1: 52.52, a0: 0.7, a1: 0, thick: 4.92, color: '#ffe08a', core: '#ffffff' },
    { id: 'l7', name: 'Shards', kind: 'shards', t0: 0, t1: 0.45, y: -22, n: 9, s0: 9.85, s1: 42.68, a0: 1, a1: 0, thick: 4.92, color: '#ffc0d8', seed: 74 },
  ],
};
