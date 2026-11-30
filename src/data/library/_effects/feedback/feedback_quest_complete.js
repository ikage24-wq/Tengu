// Quest complete: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// quest, seed 24) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'feedback_quest_complete',
  name: 'Quest complete',
  dur: 1.5,
  theme: 'shared',
  group: 'feedback',
  cat: 'feedback',
  size: 'big',
  loop: false,
  tags: ['feedback', 'quest', 'complete'],
  family: 'quest',
  seed: 24,
  opts: { style: 'complete' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'halo', t0: 0, t1: 1.5, y: -50, s0: 4, s1: 14, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#ffe9a8', core: '#ffffff', add: true },
    { id: 'l2', name: 'Sign', kind: 'glyph', t0: 0, t1: 1.5, y: -50, s0: 2, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'check', bob: 0, bobK: 3, color: '#8ee0a0', core: '#ffffff' },
    { id: 'l3', name: 'Ring', kind: 'ring', t0: 0.08, t1: 0.83, y: -50, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l4', name: 'Sparkles', kind: 'sparkles', a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', t0: 0.12, t1: 1.5, y: -50, n: 8, s0: 2.8, s1: 1.6, spread0: 4, spread1: 26, rise: 6, seed: 60 },
    { id: 'l5', name: 'Star', kind: 'star', t0: 0, t1: 0.45, y: -50, n: 8, s0: 4, s1: 22, a0: 1, a1: 0, color: '#ffe9a8', core: '#ffffff' },
    { id: 'l6', name: 'Confetti', kind: 'icons', shape: 'confetti', colors: ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff', '#b8ecb0'], core: '#ffffff', a0: 1, a1: 0.7, flip: 3, sway: 4, t0: 0.12, t1: 1.5, y: -50, n: 12, s0: 2.6, s1: 2.4, spread0: 6, spread1: 40, fall: 40, seed: 37 },
    { id: 'l7', name: 'Word', kind: 'text', t0: 0.22, t1: 1.5, y: -68, dy: -5, s0: 5, s1: 9, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'Complete!', wave: 2, waveK: 2, color: '#6ccf8a', core: '#f4fff4' },
  ],
};
