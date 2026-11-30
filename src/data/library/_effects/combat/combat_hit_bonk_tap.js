// Hit, bonk (tap): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// hit, seed 7) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_hit_bonk_tap',
  name: 'Hit, bonk (tap)',
  dur: 0.36,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'tap',
  loop: false,
  tags: ['combat', 'hit', 'bonk', 'tap'],
  family: 'hit',
  seed: 7,
  opts: { size: 'tap', style: 'bonk' },
  layers: [
    { id: 'l1', name: 'Star', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'star', t0: 0, t1: 0.27, y: -22, s0: 1.91, s1: 7, wobble: 12, color: '#ffe08a', core: '#ffffff' },
    { id: 'l2', name: 'Little stars', kind: 'icons', t0: 0.01, t1: 0.36, y: -22, n: 3, s0: 1.91, s1: 1.65, a0: 1, a1: 0.5, cone: 160, aim: -90, spread0: 3, spread1: 12.72, rise: 6.36, fall: 13.99, spin: 1, shape: 'star', colors: ['#ffe08a', '#ffc0d8'], core: '#ffffff', seed: 96 },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.01, t1: 0.22, y: -22, s0: 1.91, s1: 13.99, a0: 0.9, a1: 0, thick: 2.54, color: '#ffc0d8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.36, y: -22, n: 2, s0: 2, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 12.72, color: '#ffc0d8', core: '#ffffff', seed: 58 },
  ],
};
