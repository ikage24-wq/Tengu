// Achievement: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// achievement, seed 25) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_achievement_big',
  name: 'Achievement',
  dur: 1.62,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'big',
  loop: false,
  tags: ['feedback', 'achievement', 'big'],
  family: 'achievement',
  seed: 25,
  opts: { style: 'big' },
  layers: [
    { id: 'l1', name: 'Sunburst', kind: 'star', t0: 0, t1: 1.62, y: -36, n: 10, s0: 8, s1: 34, a0: 0.5, a1: 0, r0: 0, r1: 45, ease: 'smooth', color: '#fff2c0', core: '#ffffff' },
    { id: 'l2', name: 'Medal', kind: 'glyph', t0: 0, t1: 1.62, y: -36, s0: 2, s1: 10, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'medal', wobble: 8, wobK: 2, color: '#ffd66b', core: '#ffffff', alt: '#ff9ec0' },
    { id: 'l3', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.13, t1: 1.62, y: -36, n: 9, s0: 2.8, s1: 1.6, spread0: 6, spread1: 30, rise: 6, seed: 84 },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.06, t1: 0.89, y: -36, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 4, color: '#ffd66b', core: '#ffffff' },
    { id: 'l5', name: 'Confetti', kind: 'icons', shape: 'confetti', colors: ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff', '#b8ecb0'], core: '#ffffff', a0: 1, a1: 0.7, flip: 3, sway: 4, t0: 0.13, t1: 1.62, y: -36, n: 14, s0: 2.6, s1: 2.4, spread0: 6, spread1: 46, fall: 44, seed: 11 },
    { id: 'l6', name: 'Word', kind: 'text', t0: 0.29, t1: 1.62, y: -60, dy: -5, s0: 5, s1: 9, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'Achievement!', wave: 2, waveK: 2, color: '#ffc04a', core: '#fffbe8' },
  ],
};
