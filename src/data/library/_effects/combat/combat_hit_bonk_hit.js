// Hit, bonk (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_bonk_hit',
  name: 'Hit, bonk (hit)',
  dur: 0.54,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'hit', 'bonk', 'hit'],
  family: 'hit',
  seed: 7,
  opts: { size: 'hit', style: 'bonk' },
  layers: [
    { id: 'l1', name: 'Star', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'star', t0: 0, t1: 0.41, y: -22, s0: 3.08, s1: 11.28, wobble: 12, color: '#ffe08a', core: '#ffffff' },
    { id: 'l2', name: 'Little stars', kind: 'icons', t0: 0.02, t1: 0.54, y: -22, n: 5, s0: 3.08, s1: 2.67, a0: 1, a1: 0.5, cone: 160, aim: -90, spread0: 3, spread1: 20.52, rise: 10.26, fall: 22.57, spin: 1, shape: 'star', colors: ['#ffe08a', '#ffc0d8'], core: '#ffffff', seed: 96 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.02, t1: 0.33, y: -22, s0: 3.08, s1: 22.57, a0: 0.9, a1: 0, thick: 4.1, color: '#ffc0d8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.04, t1: 0.54, y: -22, n: 4, s0: 2.87, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 20.52, color: '#ffc0d8', core: '#ffffff', seed: 58 },
  ],
};
