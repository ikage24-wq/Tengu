// Achievement (small): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// achievement, seed 25) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_achievement_small',
  name: 'Achievement (small)',
  dur: 1.01,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'hit',
  loop: false,
  tags: ['feedback', 'achievement', 'small'],
  family: 'achievement',
  seed: 25,
  opts: { style: 'small' },
  layers: [
    { id: 'l1', name: 'Sunburst', kind: 'star', t0: 0, t1: 1.01, y: -36, n: 10, s0: 8, s1: 22, a0: 0.5, a1: 0, r0: 0, r1: 45, ease: 'smooth', color: '#fff2c0', core: '#ffffff' },
    { id: 'l2', name: 'Medal', kind: 'glyph', t0: 0, t1: 1.01, y: -36, s0: 2, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'medal', wobble: 8, wobK: 2, color: '#ffd66b', core: '#ffffff', alt: '#ff9ec0' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.08, t1: 1.01, y: -36, n: 5, s0: 2.8, s1: 1.6, spread0: 6, spread1: 20, rise: 6, seed: 84 },
  ],
};
